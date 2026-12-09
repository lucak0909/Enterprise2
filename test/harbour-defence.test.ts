import { describe, expect, it } from "vitest";
import { BOATS, BUILDINGS, CONTROLS, INCIDENTS, PIER, cost, firstOnPier, playYear, BUDGET, type ControlId } from "../components/interactive/protectTheCharity.data";

const ids = CONTROLS.map((c) => c.id);
const affordable: ControlId[][] = [];
for (let mask = 0; mask < 1 << ids.length; mask++) {
  const s = ids.filter((_, i) => mask & (1 << i));
  if (cost(s) <= BUDGET) affordable.push(s);
}

describe("Harbour Tower Defence: the pier", () => {
  it("has one plot and one building per control, and one boat per incident", () => {
    expect([...PIER].sort()).toEqual([...ids].sort());
    expect(Object.keys(BUILDINGS).sort()).toEqual([...ids].sort());
    expect(BOATS).toHaveLength(INCIDENTS.length);
    expect(new Set(BOATS.map((b) => b.sprite)).size).toBe(BOATS.length);
  });

  it("puts the lighthouse at the end, out in open water", () => {
    expect(PIER.at(-1)).toBe("external-audit");
  });

  it("stops every boat at the building playYear names, for every affordable plan", () => {
    for (const picks of affordable) {
      playYear(picks).forEach((r) => {
        expect(firstOnPier(picks, r.incident), picks.join("+")).toBe(r.caughtWith?.control);
      });
    }
  });
});
