import { z } from "zod";

import type { ToolDescriptor } from "@openuidev/lang-core";

import { reserveBudget } from "./budget";
import { discover, monidEnabled, run, type MonidRun } from "./client";
import { sampleCompany, sampleComps, sampleCostOfLiving, sampleOpenRoles } from "./fixtures";

/**
 * Monid-backed tools for the negotiation agent.
 *
 * The model writes `Query("market_comps", {...})` in OpenUI Lang; the browser
 * runs it through the renderer's toolProvider, which posts to
 * /api/tools/[name]. The data never enters the conversation.
 *
 * Every result carries `source`: "monid" for a real gateway call, "sample"
 * when the app runs without a key or the call failed. The model is instructed
 * to label sample data in the interface.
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
    settle(result.cost);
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

/** Best-effort normalization of an unknown provider payload into comp rows. */
function normalizeComps(output: unknown, query: { company: string; role: string; location?: string }) {
  const objects = collectObjects(output);
  const rows = objects
    .map((o) => {
      const total = pick(o, /^(total|tc|totalcomp|total_comp|total_compensation|compensation)$/);
      const base = pick(o, /base|salary/);
      const equity = pick(o, /equity|stock|rsu/);
      const bonus = pick(o, /bonus/);
      if (total === undefined && base === undefined) return null;
      const rowTotal = total ?? (base ?? 0) + (bonus ?? 0) + (equity ?? 0);
      if (rowTotal <= 0) return null;
      return {
        company: String(o.company ?? o.employer ?? query.company),
        level: String(o.level ?? o.title ?? ""),
        role: String(o.role ?? o.jobTitle ?? query.role),
        location: String(o.location ?? o.city ?? query.location ?? ""),
        base: base ?? 0,
        bonus: bonus ?? 0,
        equity: equity ?? 0,
        total: rowTotal,
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .slice(0, 40);

  if (!rows.length) return null;
  const totals = rows.map((r) => r.total).sort((a, b) => a - b);
  const at = (p: number) => totals[Math.min(totals.length - 1, Math.floor((p / 100) * totals.length))];
  return {
    rows,
    summary: { count: rows.length, p25: at(25), p50: at(50), p75: at(75), p90: at(90) },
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
      try {
        const res = await runWithFallback(
          { provider: "levels.fyi", endpoint: "/get_salary_data" },
          "salary compensation by company role level",
          { body: query },
        );
        const normalized = normalizeComps(res.output, query);
        if (!normalized) throw new Error("Monid comp payload did not contain recognizable rows");
        return { source: "monid" as const, query, currency: "USD", ...normalized, fetchedAt: new Date().toISOString() };
      } catch {
        return sampleComps(query);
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
          { body: { domain: domain ?? "", company } },
        );
        const o = collectObjects(res.output)[0] ?? {};
        return {
          source: "monid" as const,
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
          { body: { location: city } },
        );
        const o = collectObjects(res.output)[0] ?? {};
        return {
          source: "monid" as const,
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
          { provider: "linkedin", endpoint: "/jobs/search" },
          "job postings salary range by company and role",
          { body: { company, role, location } },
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
        return { source: "monid" as const, company, rows, fetchedAt: new Date().toISOString() };
      } catch {
        return sampleOpenRoles(company, role);
      }
    }),
};

export const monidToolDescriptors: ToolDescriptor[] = [
  {
    name: "market_comps",
    description:
      "Real market compensation for a company/role/level/location. Call before any market comparison or CompBand. Returns rows (company, level, base, bonus, equity, total) plus p25/p50/p75/p90 summary and a source field.",
    inputSchema: {
      type: "object",
      properties: {
        company: { type: "string" },
        role: { type: "string" },
        location: { type: "string" },
        level: { type: "string" },
      },
      required: ["company", "role"],
    },
    outputSchema: {
      type: "object",
      properties: {
        source: { type: "string", enum: ["monid", "sample"] },
        rows: { type: "array", items: { type: "object" } },
        summary: {
          type: "object",
          properties: {
            count: { type: "number" },
            p25: { type: "number" },
            p50: { type: "number" },
            p75: { type: "number" },
            p90: { type: "number" },
          },
        },
      },
    },
  },
  {
    name: "company_snapshot",
    description: "Company profile: industry, headcount, funding, HQ, founding year. Use for stability or leverage.",
    inputSchema: {
      type: "object",
      properties: { company: { type: "string" }, domain: { type: "string" } },
      required: ["company"],
    },
    outputSchema: { type: "object", properties: { source: { type: "string" }, name: { type: "string" } } },
  },
  {
    name: "cost_of_living",
    description: "Cost-of-living context for a city: median income, median rent, index.",
    inputSchema: {
      type: "object",
      properties: { city: { type: "string" } },
      required: ["city"],
    },
    outputSchema: { type: "object", properties: { source: { type: "string" }, city: { type: "string" } } },
  },
  {
    name: "open_roles",
    description: "Open job postings at a company with posted salary ranges - a strong anchor for negotiation.",
    inputSchema: {
      type: "object",
      properties: { company: { type: "string" }, role: { type: "string" }, location: { type: "string" } },
      required: ["company", "role"],
    },
    outputSchema: { type: "object", properties: { source: { type: "string" }, rows: { type: "array", items: { type: "object" } } } },
  },
];
