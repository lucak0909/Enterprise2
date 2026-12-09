import { describe, expect, it } from "vitest";
import { getInteractives } from "../lib/content";
import { choose, evaluateEnding, newGame } from "../lib/game/engine";
import type { DecisionGame } from "../lib/game/schema";

const game = getInteractives("not-for-profit", "gdpr").find((g) => g.id === "ship-it-or-block-it") as DecisionGame;
/** Pull the same lever on every parcel, or one lever per parcel. */
const play = (...kinds: string[]) =>
  game.scenes.reduce((s, scene, i) => {
    const kind = kinds[i] ?? kinds[0];
    return s.scene ? choose(game, s, `${scene.id}-${kind}`) : s;
  }, newGame(game));

describe("Parcel Depot", () => {
  it("plays Ship It or Block It at the depot", () => {
    expect(game.device).toBe("parcel-depot");
    expect(game.scenes).toHaveLength(5);
  });
  it("has one Ship, one Block and one Fix lever on every parcel", () => {
    for (const scene of game.scenes) {
      if (scene.kind !== "choice") throw new Error(`${scene.id} is not a choice`);
      const kinds = scene.choices.map((c) => c.id.slice(c.id.lastIndexOf("-") + 1)).sort();
      expect(kinds).toEqual(["block", "fix", "ship"]);
    }
  });
  it("keeps public trust between -5 and 5", () => {
    const trust = game.meters.find((m) => m.id === "trust");
    expect(trust).toMatchObject({ min: -5, max: 5, start: 0 });
  });
  it("prints the praise headline when every parcel is fixed", () => {
    const s = play("fix");
    expect(s.meters.trust).toBe(5);
    expect(evaluateEnding(game, s).id).toBe("praised");
  });
  it("blocking everything is safe but not praised", () => {
    const s = play("block");
    expect(s.meters.trust).toBe(0);
    expect(evaluateEnding(game, s).id).toBe("mixed");
  });
  it("shipping the public folder makes the front page, whatever else you did", () => {
    expect(evaluateEnding(game, play("fix", "fix", "fix", "fix", "ship")).id).toBe("exposed-folder");
    expect(evaluateEnding(game, play("ship")).id).toBe("exposed-folder");
  });
});
