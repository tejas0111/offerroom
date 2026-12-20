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
  if ((unit ?? "").toLowerCase() === "k") n *= 1000;
  else if (n < 1000) n *= 1000; // "210" in an offer means 210k
  return Math.round(n);
}

const MONEY = String.raw`\$?\s?([\d][\d,.]*)\s?([kK])?`;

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
    text.match(/\bat\s+([A-Z][A-Za-z0-9&.\-]+(?:\s+[A-Z][A-Za-z0-9&.\-]+){0,2})/)?.[1]?.trim();
  if (company && !STOP_COMPANIES.has(company.toLowerCase())) facts.company = company.slice(0, 80);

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
  const firstMoney = text.match(new RegExp(MONEY));
  facts.base = base?.value ?? (firstMoney ? amount(firstMoney[1], firstMoney[2]) : undefined);

  const bonus = near(text, /bonus/);
  const bonusPct = percentNear(text, /bonus/);
  if (bonusPct && facts.base) facts.bonus = Math.round((facts.base * bonusPct) / 100);
  else if (bonus) facts.bonus = bonus.value;

  const equity = near(text, /equity|rsu|stock|options/);
  if (equity) {
    const fourYear = /over\s+4\s+years|4[- ]?year|four[- ]years?|vest/i.test(text);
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
};

export async function researchForTurn(text: string): Promise<ResearchContext | null> {
  const offer = parseOffer(text);
  if (!offer?.company || !offer?.role) return null;

  const [comps, company, col] = await Promise.allSettled([
    monidExecutors.market_comps({
      company: offer.company,
      role: offer.role,
      location: offer.location,
      level: offer.level,
    }),
    monidExecutors.company_snapshot({ company: offer.company }),
    offer.location ? monidExecutors.cost_of_living({ city: offer.location }) : Promise.resolve(undefined),
  ]);

  // Keep the context compact: the request limit on the demo backend is ~16k chars.
  const trimRows = (value: unknown) => {
    const v = value as { rows?: Array<Record<string, unknown>> } | undefined;
    if (v && Array.isArray(v.rows)) {
      return {
        ...v,
        rows: v.rows.slice(0, 5).map(({ company, level, base, bonus, equity, total }) => ({
          company,
          level,
          base,
          bonus,
          equity,
          total,
        })),
      };
    }
    return value;
  };

  return {
    offer,
    market_comps: trimRows(comps.status === "fulfilled" ? comps.value : undefined),
    company: company.status === "fulfilled" ? company.value : undefined,
    cost_of_living: col.status === "fulfilled" ? col.value : undefined,
  };
}
