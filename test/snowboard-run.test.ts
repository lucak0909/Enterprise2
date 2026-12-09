import { describe, expect, it } from "vitest";
import { DEFAULTS, MONTHS, NEXUS_RUN, finalMonthFor, verdictFor } from "../components/interactive/games/snowboard-run/logic";
import { runway } from "../lib/sim/finance";

const run = (plan: typeof DEFAULTS) =>
  runway({
    startingCash: plan.startingCash,
    monthlyBurn: plan.monthlyBurn,
    startingMrr: plan.startingMrr,
    grossMargin: plan.grossMarginPct / 100,
    growth: plan.growthPct / 100,
    months: MONTHS,
  });

describe("Snowboard Run", () => {
  it("makes the exercise's runway check Default Alive, with the flag in month 12", () => {
    const r = run(DEFAULTS);
    expect(r.defaultAlive).toBe(true);
    expect(r.breakevenMonth).toBe(12);
    expect(r.zeroCashMonth).toBeNull();
    expect(r.cashAtBreakeven).toBeCloseTo(3_413_000, -3);
    expect(finalMonthFor(r)).toBe(MONTHS);
  });

  it("stops at the month the bank empties, before breakeven", () => {
    const r = run({ ...DEFAULTS, startingCash: 1_000_000 });
    expect(r.defaultAlive).toBe(false);
    expect(r.zeroCashMonth).toBe(5);
    expect(r.breakevenMonth).toBe(12);
    expect(finalMonthFor(r)).toBe(5);
  });

  it("says the result in words", () => {
    const alive = verdictFor(run(DEFAULTS));
    expect(alive).toContain("month 12");
    expect(alive).toContain("$3.41M");

    const dead = verdictFor(run({ ...DEFAULTS, startingCash: 1_000_000 }));
    expect(dead).toContain("month 5");
    expect(dead).toContain("Fatal Pinch");
  });

  it("loads the same runway numbers as the exercise", () => {
    expect(NEXUS_RUN).toMatchObject({
      startingCash: DEFAULTS.startingCash,
      monthlyBurn: DEFAULTS.monthlyBurn,
      startingMrr: DEFAULTS.startingMrr,
      grossMarginPct: DEFAULTS.grossMarginPct,
      growthPct: DEFAULTS.growthPct,
    });
  });
});
