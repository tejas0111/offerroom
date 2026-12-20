/**
 * Labeled sample data for development and for demos without a Monid key.
 * Every consumer surfaces `source: "sample"` in the UI, never as real data.
 */

const now = () => new Date().toISOString();

export type CompRow = {
  company: string;
  level: string;
  role: string;
  location: string;
  base: number;
  bonus: number;
  equity: number;
  total: number;
};

export function sampleComps(query: { company: string; role: string; location?: string }) {
  const rows: CompRow[] = [
    { company: "Linear", level: "L4", role: "Product Engineer", location: "San Francisco, CA", base: 190000, bonus: 25000, equity: 35000, total: 250000 },
    { company: "Linear", level: "L5", role: "Senior Product Engineer", location: "San Francisco, CA", base: 210000, bonus: 31500, equity: 45000, total: 286500 },
    { company: "Notion", level: "L5", role: "Senior Product Engineer", location: "San Francisco, CA", base: 205000, bonus: 20000, equity: 60000, total: 285000 },
    { company: "Figma", level: "L5", role: "Senior Product Engineer", location: "San Francisco, CA", base: 215000, bonus: 21500, equity: 70000, total: 306500 },
    { company: "Vercel", level: "L5", role: "Senior Product Engineer", location: "San Francisco, CA", base: 200000, bonus: 15000, equity: 50000, total: 265000 },
    { company: "Stripe", level: "L5", role: "Senior Product Engineer", location: "San Francisco, CA", base: 220000, bonus: 22000, equity: 80000, total: 322000 },
    { company: "Ramp", level: "L5", role: "Senior Product Engineer", location: "San Francisco, CA", base: 210000, bonus: 25000, equity: 55000, total: 290000 },
    { company: "Airbnb", level: "L5", role: "Senior Product Engineer", location: "San Francisco, CA", base: 195000, bonus: 19500, equity: 65000, total: 279500 },
  ];
  const totals = rows.map((r) => r.total).sort((a, b) => a - b);
  const at = (p: number) => totals[Math.min(totals.length - 1, Math.floor((p / 100) * totals.length))];
  return {
    source: "sample" as const,
    query,
    currency: "USD",
    rows,
    summary: { count: rows.length, p25: at(25), p50: at(50), p75: at(75), p90: at(90) },
    fetchedAt: now(),
  };
}

export function sampleCompany(company: string) {
  return {
    source: "sample" as const,
    name: company || "Linear",
    domain: "linear.app",
    industry: "Software · Developer tools",
    headcount: "201–500",
    founded: 2019,
    hq: "San Francisco, CA",
    funding: { total: 52000000, lastRound: "Series B", investors: 4 },
    note: "Sample profile. Connect Monid for live company data.",
    fetchedAt: now(),
  };
}

export function sampleCostOfLiving(city: string) {
  return {
    source: "sample" as const,
    city: city || "San Francisco, CA",
    colIndex: 100,
    medianHouseholdIncome: 136000,
    medianRent: 2950,
    comparison: [
      { city: "Austin, TX", colIndex: 71 },
      { city: "New York, NY", colIndex: 112 },
      { city: "Seattle, WA", colIndex: 89 },
    ],
    fetchedAt: now(),
  };
}

export function sampleOpenRoles(company: string, role: string) {
  return {
    source: "sample" as const,
    company: company || "Linear",
    rows: [
      { title: `Senior ${role || "Product Engineer"}`, location: "San Francisco, CA", salaryMin: 190000, salaryMax: 230000, posted: "2026-12-02" },
      { title: role || "Product Engineer", location: "New York, NY", salaryMin: 180000, salaryMax: 215000, posted: "2026-12-11" },
    ],
    fetchedAt: now(),
  };
}
