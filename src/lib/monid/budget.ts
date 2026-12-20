/**
 * In-process spend guard so a runaway agent cannot drain the Monid wallet.
 * A call reserves its maximum cost before it starts and reconciles with the
 * real cost after, so concurrent calls cannot all pass the same check.
 */

type SpendState = { spent: number; reserved: number; calls: number };

const state: SpendState = { spent: 0, reserved: 0, calls: 0 };

function envNumber(name: string, fallback: number): number {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function sessionBudget(): number {
  return envNumber("MONID_SESSION_BUDGET", 1);
}

export function maxCostPerRun(): number {
  return envNumber("MONID_MAX_COST_PER_RUN", 0.05);
}

export function remainingBudget(): number {
  return Math.max(0, sessionBudget() - state.spent - state.reserved);
}

/**
 * Reserve room for one call. Returns a settle function: call it with the real
 * cost (or nothing when the run never happened).
 */
export function reserveBudget(maxCost = maxCostPerRun()): (actualCost?: number) => void {
  if (maxCost > remainingBudget()) {
    throw new Error(
      `Monid session budget reached ($${state.spent.toFixed(3)} spent of $${sessionBudget().toFixed(2)}). ` +
        "Raise MONID_SESSION_BUDGET to keep going.",
    );
  }
  state.reserved += maxCost;
  let settled = false;
  return (actualCost?: number) => {
    if (settled) return;
    settled = true;
    state.reserved = Math.max(0, state.reserved - maxCost);
    state.calls += 1;
    // No reported cost still consumed the reservation: count it conservatively.
    state.spent += Number.isFinite(actualCost) ? Math.max(0, Number(actualCost)) : maxCost;
  };
}

export function spendReport() {
  return { ...state, budget: sessionBudget(), remaining: remainingBudget() };
}
