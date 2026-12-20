import { z } from "zod";

import { reserveBudget } from "./budget";
import { costValue, discover, monidEnabled, run, type MonidRun } from "./client";
import { sampleCompany, sampleComps, sampleCostOfLiving, sampleOpenRoles } from "./fixtures";

/**
 * Monid-backed tools for the negotiation agent.
 *
 * The model writes the interface; these tools feed it real market data in the
 * research pass. Every result carries `source`: "monid" for a real gateway
 * call, "sample" when the app runs without a key or the call failed. The model
 * labels sample data in the interface.
 */

const cache = new Map<string, { at: number; value: unknown }>();
const TTL_MS = 10 * 60 * 1000;

async function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value as T;
  const value = await fn();
  cache.set(key, { at: Date.now(), value });
  return value;
}

async function paidRun(provider: string, endpoint: string, input: Record<string, unknown>): Promise<MonidRun> {
  // Reserve before awaiting so parallel runs cannot all pass the same check.
  const settle = reserveBudget();
  try {
    const result = await run(provider, endpoint, input);
    settle(costValue(result.cost));
    if (result.status === "BLOCKED") throw new Error(`Monid blocked the run: ${JSON.stringify(result).slice(0, 300)}`);
    if (result.status !== "COMPLETED") throw new Error(`Monid run ${result.status}`);
    // A completed run can still carry the upstream provider's error.
    if (result.providerResponse?.error) {
      throw new Error(`Monid provider error: ${JSON.stringify(result.providerResponse.error).slice(0, 200)}`);
    }
    return result;
  } catch (error) {
    settle(0);
    throw error;
  }
}

/** Try a known endpoint, then fall back to the best discover hit for the query. */
async function runWithFallback(
  preferred: { provider: string; endpoint: string },
  query: string,
  input: Record<string, unknown>,
): Promise<MonidRun> {
  try {
    return await paidRun(preferred.provider, preferred.endpoint, input);
  } catch (error) {
    const cards = await discover(query, { limit: 3 });
    const next = cards.find((c) => !(c.provider === preferred.provider && c.endpoint === preferred.endpoint));
    if (!next) throw error;
    return await paidRun(next.provider, next.endpoint, input);
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function collectObjects(value: unknown, out: Record<string, unknown>[] = [], depth = 0): Record<string, unknown>[] {
  if (depth > 6 || out.length > 400) return out;
  if (Array.isArray(value)) {
    for (const item of value) {
      if (isObject(item)) out.push(item);
      collectObjects(item, out, depth + 1);
    }
  } else if (isObject(value)) {
    for (const item of Object.values(value)) collectObjects(item, out, depth + 1);
  }
  return out;
}

const num = (v: unknown): number | undefined => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v.replace(/[$,\s]/g, ""));
    if (Number.isFinite(n)) return n;
  }
  return undefined;
};

function pick(obj: Record<string, unknown>, pattern: RegExp): number | undefined {
  for (const [k, v] of Object.entries(obj)) {
    if (pattern.test(k.toLowerCase())) {
      const n = num(v);
      if (n !== undefined) return n;
    }
  }
  return undefined;
}

/** A URL-safe slug, as Monid's search endpoints expect ("San Francisco, CA" -> "san-francisco"). */
function slug(value?: string): string | undefined {
  const s = value
    ?.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return s || undefined;
}

function percentiles(values: number[]) {
  const sorted = [...values].filter((v) => v > 0).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const at = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
  return { count: sorted.length, p25: at(25), p50: at(50), p75: at(75), p90: at(90) };
}

/** Levels.fyi job postings -> comparable rows with a midpoint per posting. */
function normalizeLevelsSearch(output: unknown) {
  const jobs = collectObjects(output).filter((o) => o.salary || o.compensation || o.title);
  const rows = jobs
    .map((o) => {
      const salary = isObject(o.salary) ? o.salary : {};
      const comp = isObject(o.compensation) ? o.compensation : {};
      const min = num(salary.minimum) ?? num(comp.minimum);
      const max = num(salary.maximum) ?? num(comp.maximum);
      const mid = min && max ? Math.round((min + max) / 2) : (max ?? min);
      if (!mid) return null;
      return {
        company: String(o.company_name ?? o.company ?? ""),
        title: String(o.title ?? ""),
        location: String(o.location ?? ""),
        min: min ?? null,
        max: max ?? null,
        mid,
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .slice(0, 12);
  return rows;
}


type Family = { slug: string; name: string; titles: string[] };

/** Levels.fyi job families, fetched once per process (10 min cache). */
async function jobFamilies(): Promise<Family[]> {
  return cached("levels:job-families", async () => {
    const res = await paidRun("levels.fyi", "/get_job_families", { queryParams: {} });
    const list = collectObjects(res.output)
      .filter((o) => typeof o.slug === "string")
      .map((o) => ({
        slug: String(o.slug),
        name: String(o.name ?? o.jobFamily ?? ""),
        titles: Array.isArray(o.titles) ? o.titles.map(String) : [],
      }));
    return list;
  });
}

function matchFamily(families: Family[], role: string): string {
  const words = role.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2);
  let best = "software-engineer";
  let bestScore = 0;
  for (const f of families) {
    const hay = `${f.name} ${f.slug.replace(/-/g, " ")} ${f.titles.join(" ")}`.toLowerCase();
    const score = words.reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = f.slug;
    }
  }
  return best;
}

/** Levels.fyi salary payload -> per-level rows plus a percentile summary at the offer's level. */
function normalizeSalaryData(output: unknown, level?: string) {
  const data = (isObject(output) && isObject(output.data) ? output.data : output) as Record<string, unknown>;
  const averages = Array.isArray(data?.averages) ? data.averages : [];
  const rows = averages
    .filter(isObject)
    .map((e) => ({
      level: String(e.primaryLevelName ?? e.shortestLevelName ?? e.level ?? ""),
      base: num(e.base) ?? null,
      bonus: num(e.bonus) ?? null,
      equity: num(e.stock) ?? null,
      total: num(e.total) ?? null,
      count: num(e.count) ?? null,
    }))
    .filter((r) => r.total);

  const samplesAt = (match?: string) =>
    averages
      .filter(isObject)
      .filter((e) => !match || String(e.level ?? "").toLowerCase() === match.toLowerCase())
      .flatMap((e) => (Array.isArray(e.samples) ? e.samples : []))
      .map((sm) => (isObject(sm) ? num(sm.totalCompensation) : undefined))
      .filter((n): n is number => Boolean(n));

  const wanted = level?.toLowerCase();
  const matched = wanted ? rows.find((r) => r.level.toLowerCase() === wanted) : undefined;
  let samples = wanted ? samplesAt(wanted) : [];
  if (samples.length < 5) samples = samplesAt();
  const summary = percentiles(samples);
  return {
    rows,
    summary,
    match: matched ?? null,
    percentiles: isObject(data?.percentiles) ? data.percentiles : null,
  };
}

export const monidSchemas = {
  market_comps: z.object({
    company: z.string(),
    role: z.string(),
    location: z.string().optional(),
    level: z.string().optional(),
  }),
  company_snapshot: z.object({ company: z.string(), domain: z.string().optional() }),
  cost_of_living: z.object({ city: z.string() }),
  open_roles: z.object({ company: z.string(), role: z.string(), location: z.string().optional() }),
};

export const monidExecutors: Record<string, (args: unknown) => Promise<unknown>> = {
  market_comps: async (args) =>
    cached(`comps:${JSON.stringify(args)}`, async () => {
      const query = monidSchemas.market_comps.parse(args);
      if (!monidEnabled()) return sampleComps(query);

      // Primary: Levels.fyi salary data (per-level samples, real totals).
      try {
        const families = await jobFamilies();
        const family = matchFamily(families, query.role);
        const res = await paidRun("levels.fyi", "/get_salary_data", {
          queryParams: { company_slug: slug(query.company), job_family_slug: family },
        });
        const normalized = normalizeSalaryData(res.output, query.level);
        if (!normalized.summary) throw new Error("Levels.fyi returned no samples");
        return {
          source: "monid" as const,
          provider: res.provider,
          endpoint: res.endpoint,
          query,
          currency: "USD",
          basis: "Levels.fyi total-compensation samples",
          jobFamily: family,
          ...normalized,
          fetchedAt: new Date().toISOString(),
        };
      } catch (primaryError) {
        // Fallback: posted salary ranges from Levels.fyi job listings.
        try {
          const res = await paidRun("litescrape", "/levels/search", {
            queryParams: { q: query.role, company: slug(query.company), limit: 10 },
          });
          const rows = normalizeLevelsSearch(res.output);
          const summary = percentiles(rows.map((r) => r.mid));
          if (!summary) throw new Error("no posted ranges");
          return {
            source: "monid" as const,
            provider: res.provider,
            endpoint: res.endpoint,
            query,
            currency: "USD",
            basis: "midpoint of each posting's posted salary range",
            rows,
            summary,
            fetchedAt: new Date().toISOString(),
          };
        } catch (fallbackError) {
          console.error("[monid] market_comps failed:", primaryError, fallbackError);
          return {
            ...sampleComps(query),
            note: `Monid call failed: ${primaryError instanceof Error ? primaryError.message : String(primaryError)}`,
          };
        }
      }
    }),

  company_snapshot: async (args) =>
    cached(`company:${JSON.stringify(args)}`, async () => {
      const { company, domain } = monidSchemas.company_snapshot.parse(args);
      if (!monidEnabled()) return sampleCompany(company);
      try {
        const res = await runWithFallback(
          { provider: "the-companies-api", endpoint: "/enrich_company_from_domain" },
          "company profile funding headcount",
          { queryParams: { domain: domain ?? "" } },
        );
        const o = collectObjects(res.output)[0] ?? {};
        return {
          source: "monid" as const,
          provider: res.provider,
          endpoint: res.endpoint,
          name: String(o.name ?? o.companyName ?? company),
          domain: String(o.domain ?? domain ?? ""),
          industry: String(o.industry ?? o.sector ?? ""),
          headcount: String(o.employeeCount ?? o.headcount ?? o.size ?? ""),
          founded: o.founded ?? o.foundedYear ?? null,
          hq: String(o.location ?? o.hq ?? o.city ?? ""),
          funding: { total: pick(o, /funding|raised/) ?? null, lastRound: String(o.lastRound ?? o.stage ?? "") },
          fetchedAt: new Date().toISOString(),
        };
      } catch {
        return sampleCompany(company);
      }
    }),

  cost_of_living: async (args) =>
    cached(`col:${JSON.stringify(args)}`, async () => {
      const { city } = monidSchemas.cost_of_living.parse(args);
      if (!monidEnabled()) return sampleCostOfLiving(city);
      try {
        const res = await runWithFallback(
          { provider: "censusdata.xyz", endpoint: "/query" },
          "US census demographics income rent by city",
          { queryParams: { location: slug(city) } },
        );
        const o = collectObjects(res.output)[0] ?? {};
        return {
          source: "monid" as const,
          provider: res.provider,
          endpoint: res.endpoint,
          city,
          colIndex: num(o.colIndex ?? o.costIndex) ?? null,
          medianHouseholdIncome: pick(o, /income/) ?? null,
          medianRent: pick(o, /rent/) ?? null,
          fetchedAt: new Date().toISOString(),
        };
      } catch {
        return sampleCostOfLiving(city);
      }
    }),

  open_roles: async (args) =>
    cached(`roles:${JSON.stringify(args)}`, async () => {
      const { company, role, location } = monidSchemas.open_roles.parse(args);
      if (!monidEnabled()) return sampleOpenRoles(company, role);
      try {
        const res = await runWithFallback(
          { provider: "litescrape", endpoint: "/linkedin/jobs" },
          "job postings salary range by company and role",
          { queryParams: { keywords: role, company: slug(company), location: slug(location) } },
        );
        const rows = collectObjects(res.output)
          .map((o) => ({
            title: String(o.title ?? o.jobTitle ?? ""),
            location: String(o.location ?? ""),
            salaryMin: pick(o, /salary.?min|min.?salary/) ?? null,
            salaryMax: pick(o, /salary.?max|max.?salary/) ?? null,
            posted: String(o.posted ?? o.date ?? ""),
          }))
          .filter((r) => r.title)
          .slice(0, 20);
        if (!rows.length) throw new Error("no roles in payload");
        return {
          source: "monid" as const,
          provider: res.provider,
          endpoint: res.endpoint,
          company,
          rows,
          fetchedAt: new Date().toISOString(),
        };
      } catch {
        return sampleOpenRoles(company, role);
      }
    }),
};
