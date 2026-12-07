import { describe, expect, it } from "vitest";
import {
  BUDGET,
  CHEAPEST_FULL,
  CONTROLS,
  INCIDENTS,
  canAfford,
  caughtCount,
  cost,
  isPerfect,
  playYear,
  type ControlId,
} from "../components/interactive/protectTheCharity.data";

// The answer table from the original reading version, written out independently of the data file.
const CATCHES: Record<number, ControlId[]> = {
  0: ["card-statement-check", "reporting-channel"], // 1. Family card spending
  1: ["bank-detail-check", "two-person-approval"], // 2. Fake supplier
  2: ["donor-data-access", "reporting-channel"], // 3. Bribe for the donor list
  3: ["conflicts-register"], // 4. Trustee's undeclared interest
  4: ["gifts-log", "reporting-channel"], // 5. Vendor's free trip
};

/** Every subset of the eight controls. */
function allSubsets(): ControlId[][] {
  const ids = CONTROLS.map((c) => c.id);
  const out: ControlId[][] = [];
  for (let mask = 0; mask < 1 << ids.length; mask++) {
    out.push(ids.filter((_, i) => mask & (1 << i)));
  }
  return out;
}

const affordable = allSubsets().filter((s) => cost(s) <= BUDGET);

describe("Protect the charity: the exercise's numbers", () => {
  it("has eight controls costing 18 points and five incidents", () => {
    expect(CONTROLS).toHaveLength(8);
    expect(cost(CONTROLS.map((c) => c.id))).toBe(18);
    expect(INCIDENTS).toHaveLength(5);
  });

  it("names the catchers in the same order as the 'Caught by' column", () => {
    INCIDENTS.forEach((inc, i) => {
      expect(inc.catchers.map((c) => c.control)).toEqual(CATCHES[i]);
      for (const c of inc.catchers) expect(inc.caughtBy.toLowerCase()).toContain(c.name.toLowerCase());
    });
  });
});

describe("Protect the charity: catch rules for every affordable combination", () => {
  it("covers a lot of combinations", () => {
    expect(affordable.length).toBeGreaterThan(100);
  });

  it("catches an incident exactly when a listed control was bought", () => {
    for (const picks of affordable) {
      playYear(picks).forEach((r, i) => {
        const expected = CATCHES[i]!.some((id) => picks.includes(id));
        expect(r.caught, `${picks.join("+") || "nothing"}, incident ${i + 1}`).toBe(expected);
        if (r.caught) {
          // Names the first of the player's controls from the column.
          expect(r.caughtWith?.control).toBe(CATCHES[i]!.find((id) => picks.includes(id)));
        } else {
          expect(r.caughtWith).toBeUndefined();
        }
      });
    }
  });

  it("the audit never catches anything on its own", () => {
    expect(caughtCount(["external-audit"])).toBe(0);
    for (const picks of affordable) {
      expect(caughtCount([...picks.filter((p) => p !== "external-audit"), "external-audit"]))
        .toBe(caughtCount(picks.filter((p) => p !== "external-audit")));
    }
  });

  it("reporting channel + bank-detail check + conflicts register is the only full set for 6, and nothing cheaper works", () => {
    expect(cost(CHEAPEST_FULL)).toBe(6);
    expect(caughtCount(CHEAPEST_FULL)).toBe(5);
    const full = affordable.filter((s) => caughtCount(s) === 5);
    const cheapest = Math.min(...full.map(cost));
    expect(cheapest).toBe(6);
    const atSix = full.filter((s) => cost(s) === 6);
    expect(atSix).toHaveLength(1);
    expect([...atSix[0]!].sort()).toEqual([...CHEAPEST_FULL].sort());
  });

  it("calls only the cheapest full set perfect", () => {
    for (const picks of affordable) {
      expect(isPerfect(picks)).toBe(caughtCount(picks) === 5 && cost(picks) === 6);
    }
  });
});

describe("Protect the charity: the 10-point budget", () => {
  it("never lets ticking go over 10", () => {
    for (const picks of affordable) {
      for (const c of CONTROLS) {
        if (picks.includes(c.id)) continue;
        expect(canAfford(picks, c.id)).toBe(cost(picks) + c.cost <= BUDGET);
      }
    }
  });

  it("always lets a ticked control be unticked", () => {
    const full: ControlId[] = ["two-person-approval", "donor-data-access", "external-audit", "gifts-log"];
    expect(cost(full)).toBe(10);
    for (const id of full) expect(canAfford(full, id)).toBe(true);
  });
});
