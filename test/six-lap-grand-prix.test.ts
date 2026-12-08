import { describe, expect, it } from "vitest";
import { getInteractives } from "../lib/content";
import { availableChoices, choose, currentScene, newGame, skip, type GameState } from "../lib/game/engine";
import type { DecisionGame } from "../lib/game/schema";
import { crates, lapOf, placements, readPitch, SLOTS } from "../components/interactive/games/six-lap-grand-prix/logic";

const game = getInteractives("startup", "project-management").find((g) => g.id === "six-week-bet") as DecisionGame;
const table = game.scenes.find((s) => s.id === "table")!;

const at = (ids: string[]): GameState => {
  let s = newGame(game);
  for (const id of ids) s = choose(game, s, id);
  return s;
};

describe("Six-Lap Grand Prix", () => {
  it("plays the six-week bet", () => {
    expect(game.device).toBe("six-lap-grand-prix");
  });

  it("finds a lap number on every race scene, and none before the race", () => {
    for (const s of game.scenes) {
      const lap = lapOf(s);
      if (s.id === "cooldown" || s.id === "table") expect(lap).toBeNull();
      else expect(lap, s.id).toBeGreaterThanOrEqual(1);
    }
    expect(lapOf({ stage: "Lap 3 of 6 · Pit radio" })).toBe(3);
  });

  it("reads every pitch's name, effort and score from its label", () => {
    if (table.kind !== "choice") throw new Error("table is a choice scene");
    for (const c of table.choices) {
      const p = readPitch(c);
      expect(p.effort, c.id).toBeGreaterThan(0);
      expect(p.effort, c.id).toBeLessThanOrEqual(SLOTS);
      expect(p.riceText, c.id).toMatch(/^RICE /);
      expect([p.name, p.effortText, p.riceText].join(" · ")).toBe(c.label);
    }
  });

  it("shows one crate per pitch, the scouted version once you've scouted it", () => {
    const plain = crates(table, at(["scout-none"]), []);
    expect(plain.map((c) => c.key)).toEqual(["d", "c", "a", "b", "e", "f"]);
    const scouted = crates(table, at(["scout-a"]), []);
    expect(scouted.find((c) => c.key === "a")?.id).toBe("plan-a-scouted");
  });

  it("greys out what no longer fits, with the reason", () => {
    const s = at(["scout-none", "plan-b"]); // 12 of 18 gone
    const list = crates(table, s, ["plan-b"]);
    expect(list.find((c) => c.key === "b")?.reason).toBe("On the trailer");
    expect(list.find((c) => c.key === "a")?.reason).toBe("Needs 8 person-weeks, 6 left");
    expect(list.find((c) => c.key === "f")?.reason).toBe("");
    // the engine agrees about what can still be loaded
    const offered = new Set(availableChoices(game, s).map((c) => c.id));
    for (const c of list) expect(offered.has(c.id), c.id).toBe(c.reason === "");
  });

  it("packs loaded crates end to end, never past the 18th slot", () => {
    const all = table.kind === "choice" ? table.choices.map(readPitch) : [];
    const spots = placements(all, ["plan-d", "plan-c", "plan-a", "plan-f"]);
    expect(spots.map((p) => p.slot)).toEqual([0, 3, 5, 13]);
    const last = spots[spots.length - 1]!;
    expect(last.slot + last.effort).toBe(SLOTS);
  });

  it("moves on to lap 1 when the plan is locked or full", () => {
    expect(currentScene(game, skip(game, at(["scout-none"])))?.id).toBe("lights");
    expect(currentScene(game, at(["scout-none", "plan-d", "plan-c", "plan-a", "plan-f"]))?.id).toBe("lights");
  });
});
