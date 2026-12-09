import { describe, expect, it } from "vitest";
import { badCalls, checkChoices, goodCalls, moveOn, pickRole, startRun, type Run } from "../components/interactive/games/bedside-tablet/logic";
import { getInteractives } from "../lib/content";
import { currentScene } from "../lib/game/engine";
import type { DecisionGame } from "../lib/game/schema";

const game = getInteractives("not-for-profit", "ethics").find((g) => g.id === "who-should-have-access") as DecisionGame;
const CATEGORIES = ["name", "allergies", "diet", "mobility", "conditions", "medications", "next-of-kin"];
const check = (run: Run, role: string, ticked: string[]) => checkChoices(game, pickRole(game, run, role), ticked);

describe("The Bedside Tablet", () => {
  it("plays on the bedside tablet, with the requested role prompt", () => {
    expect(game.device).toBe("bedside-tablet");
    const run = startRun(game);
    const scene = currentScene(game, run.state);
    expect(scene?.title).toBe("Choose a role: Who is looking at the patient's tablet?");
    expect(scene?.kind === "choice" && scene.choices.map((c) => c.label)).toEqual([
      "Doctor",
      "Nurse",
      "Catering staff",
      "Visitor",
    ]);
  });

  it("counts each of the seven categories once per checked role, omissions included", () => {
    // The issue's example: catering staff with dietary requirements and medical history, allergies left out.
    const run = check(startRun(game), "catering", ["diet", "conditions"]);
    const by = Object.fromEntries((run.calls ?? []).map((c) => [c.id, c]));
    expect(run.calls?.map((c) => c.id)).toEqual(CATEGORIES);
    expect(by.diet).toMatchObject({ good: true, verdict: "Right to include" });
    expect(by.conditions).toMatchObject({ good: false, verdict: "Shouldn't be included" });
    expect(by.allergies).toMatchObject({ good: false, verdict: "Missed" });
    expect(by.medications).toMatchObject({ good: true, verdict: "Right to leave out" });
    expect(goodCalls(game, run)).toBe(4); // diet, mobility, medications and next of kin
    expect(badCalls(game, run)).toBe(3); // name and allergies missed, history shown
  });

  it("changes the counters only on Check my choices, not on picking a role", () => {
    const picked = pickRole(game, startRun(game), "doctor");
    expect([goodCalls(game, picked), badCalls(game, picked)]).toEqual([0, 0]);
    const all = checkChoices(game, picked, CATEGORIES);
    expect([goodCalls(game, all), badCalls(game, all)]).toEqual([7, 0]);
  });

  it("carries the counters over to the next role, and only Play again resets them", () => {
    const first = check(startRun(game), "visitor", ["name"]); // 6 good, 1 bad
    const again = moveOn(game, first, "retry");
    expect(currentScene(game, again.state)?.id).toBe("role");
    expect(again.calls).toBeNull();
    expect([goodCalls(game, again), badCalls(game, again)]).toEqual([6, 1]);
    const second = check(again, "nurse", CATEGORIES); // 7 good
    expect([goodCalls(game, second), badCalls(game, second)]).toEqual([13, 1]);
    expect(second.tried).toEqual(["visitor", "nurse"]);
    const fresh = startRun(game);
    expect([goodCalls(game, fresh), badCalls(game, fresh), fresh.tried.length, fresh.checked]).toEqual([0, 0, 0, 0]);
  });

  it("has feedback for every category, for every role, and ends on Finish", () => {
    for (const role of ["doctor", "nurse", "catering", "visitor"]) {
      const run = check(startRun(game), role, []);
      expect(run.calls?.every((c) => c.feedback)).toBe(true);
    }
    const done = moveOn(game, check(startRun(game), "doctor", []), "finish");
    expect(done.state.ending).toBe("done");
  });
});
