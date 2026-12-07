import { money, runway } from "../../../../lib/sim/finance";

/** The simulator's horizon, in months. */
export const MONTHS = 36;

/**
 * The exercise's numbers, straight from the page: a post-money SAFE, a Series A,
 * and the $5.2M / $350k / 100k gross profit / 12% growth runway check.
 */
export const DEFAULTS = {
  safeRaise: 1_000_000,
  safeCap: 10_000_000,
  seriesARaise: 5_000_000,
  seriesAPreMoney: 20_000_000,
  optionPoolPct: 10,
  startingCash: 5_200_000,
  monthlyBurn: 350_000,
  startingMrr: 125_000,
  grossMarginPct: 80,
  growthPct: 12,
  fcf10: 50_000_000,
  ratePct: 40,
};

export type Plan = typeof DEFAULTS;

/** The runway half of the exercise, for the "load the NexusAI check" button. */
export const NEXUS_RUN = {
  startingCash: 5_200_000,
  monthlyBurn: 350_000,
  startingMrr: 125_000,
  grossMarginPct: 80,
  growthPct: 12,
};

/** The month the ride stops: breakeven if alive, the empty bank if dead. */
export function finalMonthFor(run: ReturnType<typeof runway>): number {
  return run.defaultAlive ? MONTHS : (run.zeroCashMonth ?? MONTHS);
}

/** Why the plan won or lost, in words. */
export function verdictFor(run: ReturnType<typeof runway>): string {
  if (run.defaultAlive) {
    return `Gross profit covers your costs in month ${run.breakevenMonth}, with ${money(run.cashAtBreakeven ?? 0)} still in the bank.`;
  }
  if (run.zeroCashMonth !== null) {
    return run.breakevenMonth !== null
      ? `Cash runs out in month ${run.zeroCashMonth}, before gross profit covers costs in month ${run.breakevenMonth}. This is the Fatal Pinch.`
      : `Cash runs out in month ${run.zeroCashMonth}, and gross profit never covers your costs in three years. This is the Fatal Pinch.`;
  }
  return "Gross profit never covers your costs within three years.";
}
