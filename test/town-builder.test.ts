import { describe, expect, it } from "vitest";
import { EVENTS, START, evaluate } from "../lib/sim/mission";
import { MAX, TANK_ROWS, describe as describeTown, grantCanGo, newYear, next, openYear, respond, setLine, townOf, unallocated } from "../components/interactive/games/town-builder/logic";

describe("Town Builder", () => {
  it("keeps each budget line between €0 and €60,000 in €1,000 steps", () => {
    expect(setLine(START, "development", -5_000).allocation.development).toBe(0);
    expect(setLine(START, "development", 99_000).allocation.development).toBe(MAX);
    expect(setLine(START, "fundraising", 12_400).allocation.fundraising).toBe(12_000);
  });

  it("turns lights off where the simulator warns", () => {
    const t = townOf(START);
    expect(t.lights).toBe("on");
    expect(t.development.lit).toBe(true);
    const starved = setLine(setLine(START, "development", 5_000), "fundraising", 2_000);
    expect(evaluate(starved).warnings.some((w) => w.startsWith("Development is too low"))).toBe(true);
    expect(townOf(starved).development.lit).toBe(false);
    expect(townOf(starved).fundraising.lit).toBe(false);
    expect(townOf(setLine(START, "infrastructure", 12_000)).lights).toBe("half");
    const dark = townOf(setLine(START, "infrastructure", 8_000));
    expect(dark.lights).toBe("off");
    expect(dark.infrastructure.lit).toBe(false);
  });

  it("grows buildings with their money", () => {
    expect(townOf(setLine(START, "development", 5_000)).development.size).toBe(0);
    expect(townOf(setLine(START, "development", 25_000)).development.size).toBe(1);
    expect(townOf(setLine(START, "development", 40_000)).development.size).toBe(2);
    // The grant alone keeps the community centre lit and standing.
    expect(townOf(setLine(START, "accessibility", 0)).accessibility).toEqual({ size: 0, lit: true });
  });

  it("fills the water tower with months of reserves, and empties it in deficit", () => {
    const r = evaluate(START);
    expect(townOf(START).water).toBe(Math.round(r.monthsOfReserves * 2));
    expect(townOf(setLine(START, "development", 60_000)).water).toBe(0);
    expect(townOf({ ...START, allocation: { development: 0, infrastructure: 0, accessibility: 0, fundraising: 0 } }).water).toBe(TANK_ROWS);
  });

  it("sends the grant only to the community centre", () => {
    expect(grantCanGo("accessibility")).toBe(true);
    for (const c of ["development", "infrastructure", "fundraising"] as const) expect(grantCanGo(c)).toBe(false);
  });

  it("plays all four events in order, each needing a response, then ends", () => {
    let y = openYear(newYear());
    expect(y.budget.unrestrictedIncome).toBe(56_000); // donations fall by 20%
    for (const [i, e] of EVENTS.entries()) {
      expect(y.phase).toEqual({ kind: "event", index: i });
      expect(next(y)).toBe(y); // no response yet
      expect(respond(y, "not-a-response")).toBe(y);
      y = next(respond(y, e.responses[0]!.id));
    }
    expect(y.phase.kind).toBe("end");
    expect(Object.keys(y.responses)).toEqual(EVENTS.map((e) => e.id));
    expect(y.budget.infrastructureUplift).toBe(6_000);
    expect(y.budget.oneOffCosts).toBe(8_000);
    expect(y.budget.unrestrictedIncome).toBe(56_000 + 25_000);
    expect(newYear()).toEqual({ budget: START, phase: { kind: "plan" }, responses: {} });
  });

  it("describes the town in words", () => {
    const words = describeTown(townOf(START), evaluate(START).monthsOfReserves);
    expect(words).toContain("The workshop quarter is a good size and lit.");
    expect(words).toContain("padlock");
    expect(unallocated(START)).toBe(5_000);
  });
});
