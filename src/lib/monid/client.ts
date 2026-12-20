/**
 * Monid gateway client: discover -> inspect -> run, plus wallet balance.
 *
 * Docs: https://monid.ai/docs/api/overview
 * Auth: Authorization: Bearer monid_live_...
 */

const BASE_URL = process.env.MONID_BASE_URL || "https://api.monid.ai";

const TERMINAL = new Set(["COMPLETED", "FAILED", "BLOCKED", "STOPPED", "TIMED_OUT"]);

export class MonidError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = "MonidError";
  }
}

export type MonidEndpointCard = {
  provider: string;
  endpoint: string;
  displayName?: string;
  displayDescription?: string;
  price?: unknown;
  score?: number;
};

export function costValue(cost: MonidRun["cost"]): number | undefined {
  if (typeof cost === "number") return cost;
  if (cost && typeof cost === "object" && typeof cost.value === "number") return cost.value;
  return undefined;
}

export type MonidRun = {
  runId: string;
  provider: string;
  endpoint: string;
  status: string;
  output?: unknown;
  price?: unknown;
  /** The API returns { value, currency } here; some endpoints send a plain number. */
  cost?: number | { value?: number; currency?: string };
  resultCount?: number;
  providerResponse?: { httpStatus?: number; error?: unknown };
  createdAt?: string;
  completedAt?: string;
};

export function monidKey(): string {
  return process.env.MONID_API_KEY?.trim() ?? "";
}

export function monidEnabled(): boolean {
  return monidKey().length > 0;
}

/** A hung provider must never hang the turn: every request is bounded. */
const TIMEOUT_MS = 25_000;

async function call<T>(path: string, init?: { body?: unknown; method?: string; signal?: AbortSignal }): Promise<T> {
  const key = monidKey();
  if (!key) throw new MonidError("MONID_API_KEY is not set");
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;

  const res = await fetch(`${BASE_URL}${path}`, {
    method: init?.method ?? (init?.body ? "POST" : "GET"),
    headers: {
      Authorization: `Bearer ${key}`,
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    signal,
  });

  const text = await res.text();
  let payload: unknown = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = text;
  }

  if (!res.ok) {
    // Monid errors are { code, message, errorCode, hints }.
    const err = payload as
      | { message?: string; errorCode?: string; error?: { message?: string; code?: string } }
      | null;
    throw new MonidError(
      err?.message || err?.error?.message || `Monid ${path} failed (${res.status}): ${text.slice(0, 200)}`,
      res.status,
      err?.errorCode || err?.error?.code,
    );
  }
  return payload as T;
}

/** One retry for transient gateway/provider failures. */
async function callWithRetry<T>(path: string, init?: { body?: unknown; method?: string; signal?: AbortSignal }): Promise<T> {
  try {
    return await call<T>(path, init);
  } catch (error) {
    if (error instanceof MonidError && (error.status === 429 || error.status === 503)) {
      await new Promise((resolve) => setTimeout(resolve, 900));
      return call<T>(path, init);
    }
    throw error;
  }
}

/** Semantic endpoint search. */
export async function discover(q: string, opts?: { limit?: number; signal?: AbortSignal }) {
  const res = await callWithRetry<{ items?: MonidEndpointCard[]; total?: number }>("/v1/discover/endpoints", {
    body: { q, limit: opts?.limit ?? 5 },
    signal: opts?.signal,
  });
  return res.items ?? [];
}

/** Free schema/price lookup for one endpoint. */
export async function inspect(provider: string, endpoint: string, signal?: AbortSignal) {
  return call<{
    provider: string;
    endpoint: string;
    description?: string;
    price?: unknown;
    input?: unknown;
    hints?: unknown;
  }>("/v1/inspect", { body: { provider, endpoint }, signal });
}

async function poll(runId: string, signal?: AbortSignal): Promise<MonidRun> {
  for (let i = 0; i < 30; i++) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const run = await call<MonidRun>(`/v1/runs/${encodeURIComponent(runId)}`, { signal });
    if (TERMINAL.has(run.status)) return run;
  }
  throw new MonidError(`Monid run ${runId} did not finish within 60s`);
}

/** Execute one endpoint. maxCost caps the estimated charge. Accepts async runs (202). */
export async function run(
  provider: string,
  endpoint: string,
  input: Record<string, unknown>,
  opts?: { maxCost?: number; tag?: string; signal?: AbortSignal },
): Promise<MonidRun> {
  const maxCost = opts?.maxCost ?? Number(process.env.MONID_MAX_COST_PER_RUN || 0.05);
  const first = await callWithRetry<MonidRun>("/v1/run", {
    body: { provider, endpoint, input, maxCost, tag: opts?.tag },
    signal: opts?.signal,
  });
  // Async endpoints answer 202 with a runId; poll until terminal.
  if (first.runId && !TERMINAL.has(first.status)) return poll(first.runId, opts?.signal);
  return first;
}

export async function balance(signal?: AbortSignal) {
  return call<{ balance?: { value: number; currency: string } }>("/v1/wallet/balance", { signal });
}
