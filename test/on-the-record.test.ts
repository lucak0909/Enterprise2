import { describe, expect, it } from "vitest";
import { choose, evaluateEnding, newGame } from "../lib/game/engine";
import type { DecisionGame } from "../lib/game/schema";
import { getInteractives } from "../lib/content";

const game = getInteractives("startup", "intellectual-property").find((g) => g.id === "on-the-record") as DecisionGame;
/** One answer letter per question, e.g. play("b", "c", "a", "b"). */
const play = (...letters: string[]) =>
  game.scenes.reduce((s, scene, i) => (s.scene ? choose(game, s, `${scene.id}-${letters[i]}`) : s), newGame(game));

describe("On the Record", () => {
  it("plays the magazine interview in the café", () => {
    expect(game.device).toBe("on-the-record");
    expect(game.scenes).toHaveLength(4);
  });

  it("gives every answer a reason, a notebook line and a picture of how it went", () => {
    for (const scene of game.scenes) {
      if (scene.kind !== "choice") throw new Error(`${scene.id} is not a choice`);
      expect(scene.choices).toHaveLength(3);
      for (const c of scene.choices) {
        expect(c.feedback, c.id).toBeTruthy();
        expect(c.say, c.id).toBeTruthy();
        expect(["cafe-safe", "cafe-leak"]).toContain(c.picture);
      }
    }
  });

  it("prints the clean article for the author's answers (B, C, A, B)", () => {
    const s = play("b", "c", "a", "b");
    expect(s.meters.good).toBe(4);
    expect(evaluateEnding(game, s).id).toBe("clean");
  });

  it("prints the method if any answer gives it away, whatever else you said", () => {
    expect(evaluateEnding(game, play("a", "c", "a", "b")).id).toBe("method-out");
    expect(evaluateEnding(game, play("b", "c", "a", "c")).id).toBe("method-out");
    expect(play("b", "c", "a", "a").flags).toContain("chart-out");
  });

  it("tells you when the file is out of your hands", () => {
    expect(evaluateEnding(game, play("b", "b", "a", "b")).id).toBe("file-out");
  });

  it("calls out the wrong market and the refusal to say who it's for", () => {
    expect(evaluateEnding(game, play("b", "c", "b", "b")).id).toBe("wrong-market");
    expect(evaluateEnding(game, play("b", "c", "c", "b")).id).toBe("clammed");
  });
});
