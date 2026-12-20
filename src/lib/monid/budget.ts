/**
 * In-process spend guard so a runaway agent cannot drain the Monid wallet.
 * MONID_SESSION_BUDGET (USD) is the cap for this server process;
 * MONID_MAX_COST_PER_RUN caps each call.
 */

type SpendState = { spent: number; calls: number };

const state: SpendState = { spent: 0, calls: 0 };

export function sessionBudget(): number {
  return Number(process.env.MONID_SESSION_BUDGET || 1);
}

export function maxCostPerRun(): number {
  return Number(process.env.MONID_MAX_COST_PER_RUN || 0.05);
}

export function remainingBudget(): number {
  return Math.max(0, sessionBudget() - state.spent);
}

/** Throws when the next call could exceed the session budget. */
export function assertBudget(nextMaxCost = maxCostPerRun()): void {
  if (nextMaxCost > remainingBudget()) {
    throw new Error(
      `Monid session budget reached ($${state.spent.toFixed(3)} of $${sessionBudget().toFixed(2)}). ` +
        "Raise MONID_SESSION_BUDGET to keep going.",
    );
  }
}

export function recordSpend(cost: number | undefined): void {
  state.calls += 1;
  state.spent += Number.isFinite(cost) ? Number(cost) : 0;
}

export function spendReport() {
  return { ...state, budget: sessionBudget(), remaining: remainingBudget() };
}
