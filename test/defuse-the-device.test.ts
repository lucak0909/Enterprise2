import { describe, expect, it } from "vitest";
import { getInteractives } from "../lib/content";
import { choose, newGame } from "../lib/game/engine";
import type { DecisionGame } from "../lib/game/schema";

const game = getInteractives("mnc", "data-protection-and-compliance").find((g) => g.id === "72-hour-clock") as DecisionGame;
const play = (...ids: string[]) => ids.reduce((s, id) => choose(game, s, id), newGame(game));

describe("Defuse the Device", () => {
  it("plays on the incident case", () => {
    expect(game.device).toBe("defuse-the-device");
    expect(game.title).toBe("The 72-Hour Clock");
  });
  it("turns a module safe only for Sarah's answer, and carries on either way", () => {
    expect(play("report", "access-logs", "before-friday").meters).toMatchObject({ m1: 1, m2: 1, m3: 1 });
    const wrong = play("quiet-fix", "file-sizes", "wait");
    expect(wrong.meters).toMatchObject({ m1: 0, m2: 0, m3: 0 });
    expect(wrong.history).toHaveLength(3);
    expect(wrong.ending).toBe("open");
  });
  it("shows only the times in her text: 72 hours left on Tuesday, 25 on Thursday", () => {
    expect(newGame(game).meters.clock).toBe(72);
    expect(play("slack").meters.clock).toBe(72);
    for (const second of ["access-logs", "who-wrote", "file-sizes"]) {
      const s = play("report", second);
      expect(s.scene).toBe("d3");
      expect(s.meters.clock).toBe(25);
    }
  });
  it("explains every option in a decision, with one right answer", () => {
    for (const scene of game.scenes) {
      if (scene.kind !== "choice") continue;
      expect(scene.choices).toHaveLength(3);
      for (const c of scene.choices) expect(c.feedback?.length).toBeGreaterThan(20);
      expect(scene.choices.filter((c) => c.feedback?.startsWith("Right.")).length).toBe(1);
    }
  });
});
