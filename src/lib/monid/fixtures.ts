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
  const rows = [
    { level: "L3", base: 155000, bonus: 16000, equity: 41000, total: 212000, count: 28 },
    { level: "L4", base: 190000, bonus: 27000, equity: 98000, total: 315000, count: 30 },
    { level: "L5", base: 229000, bonus: 34000, equity: 154000, total: 417000, count: 24 },
    { level: "L6", base: 273000, bonus: 46000, equity: 315000, total: 634000, count: 9 },
  ];
  return {
    source: "sample" as const,
    query,
    currency: "USD",
    basis: "sample total-compensation rows",
    rows,
    summary: { count: 91, p25: 280000, p50: 330000, p75: 420000, p90: 560000 },
    match: rows[2],
    percentiles: null,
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
