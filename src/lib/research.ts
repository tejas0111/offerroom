import { monidExecutors } from "./monid/tools";

/**
 * One research pass per turn, without an extra model call:
 *  1. parse the offer facts from the latest message,
 *  2. fetch market comps / company profile / cost of living from Monid,
 *  3. the route appends the compact result to the system prompt as RESEARCH CONTEXT.
 *
 * The main OpenUI prompt stays small, and the generated screen gets real data.
 */

export type OfferFacts = {
  company?: string;
  role?: string;
  location?: string;
  level?: string;
  base?: number;
  bonus?: number;
  equity?: number;
  signOn?: number;
};

const STOP_COMPANIES = new Set(["the", "a", "an", "this", "that"]);

function amount(raw: string, unit?: string): number | undefined {
  let n = Number(raw.replace(/[,$\s]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return undefined;
  const u = (unit ?? "").toLowerCase();
  if (u === "k") n *= 1_000;
  else if (u === "m") n *= 1_000_000;
  else if (!raw.includes(".") && n < 1000) n *= 1000; // "210" in an offer means 210k
  return Math.round(n);
}

// Rejects "401(k)" and "15%": those are not money in an offer.
const MONEY = String.raw`\$?\s?([\d][\d,.]*)\s?([kKmM])?(?!\s?[(%])`;

function near(text: string, keyword: RegExp): { value: number; unit?: string } | null {
  const re = new RegExp(`(?:${keyword.source})[^\\n$%]{0,24}?${MONEY}`, "i");
  const m = text.match(re);
  if (!m) return null;
  const value = amount(m[1], m[2]);
  return value ? { value, unit: m[2] } : null;
}

function percentNear(text: string, keyword: RegExp): number | null {
  const re = new RegExp(`(?:${keyword.source})[^\\n]{0,20}?(\\d{1,2}(?:\\.\\d+)?)\\s?%`, "i");
  const m = text.match(re);
  return m ? Number(m[1]) : null;
}

export function parseOffer(text: string): OfferFacts | null {
  const facts: OfferFacts = {};

  const company =
    text.match(/(?:company|employer)\s*:\s*([^\n,]+)/i)?.[1]?.trim() ??
    text.match(/\b(?:at|from|with)\s+([A-Z][A-Za-z0-9&.\-]+(?:\s+[A-Z][A-Za-z0-9&.\-]+){0,2})/)?.[1]?.trim() ??
    text.match(/^\s*([A-Z][A-Za-z0-9&.\-]+)\s+offer\b/)?.[1]?.trim();
  const cleanCompany = company?.replace(/[.,;:!?]+$/, "").split(/\.\s/)[0]?.trim();
  if (cleanCompany && !STOP_COMPANIES.has(cleanCompany.toLowerCase())) facts.company = cleanCompany.slice(0, 80);

  const role = text.match(
    /\b((?:Senior|Staff|Principal|Lead|Junior|Associate)?\s*(?:Product|Software|Data|Machine Learning|ML|AI|Frontend|Backend|Full[- ]?Stack|Platform|Infrastructure|Security|Design|Growth)?\s*(?:Engineer|Designer|Manager|Scientist|Analyst|Developer|Researcher|PM))\b/i,
  )?.[1];
  if (role) facts.role = role.trim().replace(/\s+/g, " ");

  const location =
    text.match(/\bin\s+([A-Z][A-Za-z.]+(?:\s[A-Z][A-Za-z.]+)?,\s?[A-Z]{2})\b/)?.[1] ??
    text.match(/\b([A-Z][A-Za-z.]+(?:\s[A-Z][A-Za-z.]+)?,\s?[A-Z]{2})\b/)?.[1];
  if (location) facts.location = location;

  const level =
    text.match(/\b([Ll]\d{1,2})\b/)?.[1] ??
    text.match(/\b([A-Z]{1,2}\d{1,2}|IC\d)\b/)?.[1] ??
    text.match(/\b(Senior|Staff|Principal|Junior)\b/)?.[1];
  if (level) facts.level = level;

  const base = near(text, /base|salary/);
  // Largest plausible figure when no salary keyword is present.
  const allMoney = [...text.matchAll(new RegExp(MONEY, "g"))]
    .map((m) => amount(m[1], m[2]) ?? 0)
    .filter((n) => n >= 10000);
  facts.base = base?.value ?? (allMoney.length ? Math.max(...allMoney) : undefined);

  const bonus = near(text, /bonus/);
  const bonusPct = percentNear(text, /bonus/);
  if (bonusPct && facts.base) facts.bonus = Math.round((facts.base * bonusPct) / 100);
  else if (bonus) facts.bonus = bonus.value;

  const equity = near(text, /equity|rsu|stock|options/);
  if (equity) {
    // Only a multi-year grant gets divided; "vests quarterly" does not mean 4 years.
    const fourYear = /over\s+4\s+years|4[- ]?year|four[- ]years?/i.test(text);
    facts.equity = fourYear ? Math.round(equity.value / 4) : equity.value;
  }

  const signOn = near(text, /sign[- ]?on|signing/);
  if (signOn) facts.signOn = signOn.value;

  return facts.company || facts.role ? facts : null;
}

export type ResearchContext = {
  offer: OfferFacts;
  market_comps?: unknown;
  company?: unknown;
  cost_of_living?: unknown;
  open_roles?: unknown;
};

/** Try the newest message first, then earlier turns, so follow-ups keep the offer. */
export async function researchForTurn(texts: string[]): Promise<ResearchContext | null> {
  let offer: OfferFacts | null = null;
  for (const text of texts) {
    offer = parseOffer(text);
    if (offer?.company && offer?.role) break;
  }
  if (!offer?.company || !offer?.role) return null;

  const [comps, company, col, roles] = await Promise.allSettled([
    monidExecutors.market_comps({
      company: offer.company,
      role: offer.role,
      location: offer.location,
      level: offer.level,
    }),
    monidExecutors.company_snapshot({ company: offer.company }),
    offer.location ? monidExecutors.cost_of_living({ city: offer.location }) : Promise.resolve(undefined),
    monidExecutors.open_roles({ company: offer.company, role: offer.role, location: offer.location }),
  ]);

  // Keep the context compact: the request limit on the demo backend is ~16k chars.
  const trimRows = (value: unknown) => {
    const v = value as { rows?: Array<Record<string, unknown>> } | undefined;
    if (v && Array.isArray(v.rows)) {
      return {
        ...v,
        rows: v.rows.slice(0, 5).map(({ company, title, mid }) => ({ company, title, mid })),
      };
    }
    return value;
  };

  const trimRoles = (value: unknown) => {
    const v = value as { rows?: unknown[] } | undefined;
    if (v && Array.isArray(v.rows)) return { ...v, rows: v.rows.slice(0, 2) };
    return value;
  };

  return {
    offer,
    market_comps: trimRows(comps.status === "fulfilled" ? comps.value : undefined),
    company: company.status === "fulfilled" ? company.value : undefined,
    cost_of_living: col.status === "fulfilled" ? col.value : undefined,
    open_roles: trimRoles(roles.status === "fulfilled" ? roles.value : undefined),
  };
}
