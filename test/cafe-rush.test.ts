import { describe, expect, it } from "vitest";
import { filedRight, receiptFor, roundsOf, truthOf } from "../components/interactive/games/cafe-rush/logic";
import { getInteractives } from "../lib/content";
import { choose, newGame } from "../lib/game/engine";
import type { DecisionGame } from "../lib/game/schema";

const game = getInteractives("founder", "commercialisation").find((g) => g.id === "customer-interview") as DecisionGame;
const rounds = roundsOf(game);
const choice = (id: string) => rounds.flatMap((r) => r.choices).find((c) => c.id === id)!;
const play = (...ids: string[]) => ids.reduce((s, id) => choose(game, s, id), newGame(game));

describe("Café Rush", () => {
  it("plays at the café", () => {
    expect(game.device).toBe("cafe-rush");
  });

  it("has six rounds of three questions", () => {
    expect(rounds).toHaveLength(6);
    for (const r of rounds) expect(r.choices).toHaveLength(3);
  });

  it("counts an answer as evidence only when it raises the evidence meter", () => {
    expect(rounds.map((r) => r.choices.filter((c) => truthOf(game, c) === "evidence").map((c) => c.id))).toEqual([
      ["r1-good"],
      ["r2-good"],
      ["r3-good"],
      ["r4-good"],
      ["r5-good"],
      ["ask-commit"],
    ]);
  });

  it("files “Will do!” as just being nice", () => {
    expect(choice("ask-vague").say).toBe("Will do!");
    expect(truthOf(game, choice("ask-vague"))).toBe("nice");
  });

  it("counts receipts filed correctly, apart from the engine's meters", () => {
    const receipts = [
      receiptFor(game, rounds[0]!, choice("r1-good"), "evidence"),
      receiptFor(game, rounds[1]!, choice("r2-hypo"), "evidence"),
      receiptFor(game, rounds[5]!, choice("ask-vague"), "nice"),
    ];
    expect(filedRight(receipts)).toBe(2);
    expect(receipts[0]).toMatchObject({ asked: choice("r1-good").label, said: "Last Saturday, I spent an hour ringing staff and closed early." });
  });

  it("keeps the engine's endings", () => {
    expect(play("r1-good", "r2-good", "r3-good", "r4-good", "r5-good", "ask-commit").ending).toBe("validated");
    expect(play("r1-hypo", "r2-pitch", "r3-hypo", "r4-free", "r5-demo", "ask-vague").ending).toBe("fooled");
    expect(play("r1-good", "r2-good", "r3-good", "r4-good", "r5-good", "ask-vague").ending).toBe("inconclusive");
  });
});
