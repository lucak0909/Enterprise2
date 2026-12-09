import { describe, expect, it } from "vitest";
import { getInteractives } from "../lib/content";
import { choose, newGame } from "../lib/game/engine";
import type { DecisionGame } from "../lib/game/schema";

const game = getInteractives("mnc", "ethics").find((g) => g.id === "choose-your-next-step") as DecisionGame;
const play = (...ids: string[]) => ids.reduce((s, id) => choose(game, s, id), newGame(game));

describe("Raise a Bot", () => {
  it("launches steady when all three decisions are right", () => {
    expect(play("record", "raise", "keep-checking").ending).toBe("steady");
  });
  it("launches shaky with two right", () => {
    expect(play("ignore", "raise", "keep-checking").ending).toBe("shaky");
    expect(play("record", "delete", "keep-checking").ending).toBe("shaky");
  });
  it("pauses the bot with one or none right, and never ends early", () => {
    const s = play("post", "quiet", "keep-checking");
    expect(s.ending).toBe("paused");
    expect(s.history).toHaveLength(3);
    expect(play("ignore", "delete", "done").ending).toBe("paused");
  });
  it("fills one meter per right answer", () => {
    expect(play("record", "quiet", "done").meters).toEqual({ recorded: 1, raised: 0, monitored: 0 });
  });
});
