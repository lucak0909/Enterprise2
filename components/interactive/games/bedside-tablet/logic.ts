import { check, choose, currentScene, newGame, submitMulti, type GameState } from "../../../../lib/game/engine";
import type { DecisionGame } from "../../../../lib/game/schema";

/**
 * The Bedside Tablet's bookkeeping on top of the engine. The engine plays the scenes and keeps
 * Good Calls (the multi scene's `scoreMeter`); this adds what the tablet shows around them:
 * how many categories have been checked (so Bad Calls = checked - good), which roles were tried,
 * and the verdict on each category for the role just checked.
 */

export interface Call {
  id: string;
  label: string;
  feedback?: string;
  ticked: boolean;
  /** Whether this role should see it, in this educational scenario. */
  should: boolean;
  good: boolean;
  /** The engine's words for the verdict. */
  verdict: "Right to include" | "Right to leave out" | "Shouldn't be included" | "Missed";
}

export interface Run {
  state: GameState;
  /** The role being looked at, from the role scene's choice ids. */
  role: string | null;
  /** Categories checked so far this run, one per category per submitted role. */
  checked: number;
  /** Roles already checked this run, in order. */
  tried: string[];
  /** The verdicts for the role just checked, until the player moves on. */
  calls: Call[] | null;
}

export function startRun(game: DecisionGame): Run {
  return { state: newGame(game), role: null, checked: 0, tried: [], calls: null };
}

/** The meter that holds Good Calls: the first multi scene's `scoreMeter`. */
export function scoreMeter(game: DecisionGame): string {
  const multi = game.scenes.find((s) => s.kind === "multi");
  return (multi?.kind === "multi" && multi.scoreMeter) || "score";
}

export const goodCalls = (game: DecisionGame, run: Run): number => run.state.meters[scoreMeter(game)] ?? 0;
export const badCalls = (game: DecisionGame, run: Run): number => run.checked - goodCalls(game, run);

export function pickRole(game: DecisionGame, run: Run, role: string): Run {
  return { ...run, state: choose(game, run.state, role), role, calls: null };
}

/** "Check my choices": a verdict for every category, then the engine scores and moves on. */
export function checkChoices(game: DecisionGame, run: Run, ticked: string[]): Run {
  const scene = currentScene(game, run.state);
  if (scene?.kind !== "multi") throw new Error("Not on the access screen");
  const calls: Call[] = scene.choices
    .filter((c) => check(c.requires, run.state))
    .map((c) => {
      const on = ticked.includes(c.id);
      const should = c.should === undefined ? on : typeof c.should === "boolean" ? c.should : check(c.should, run.state);
      const good = on === should;
      const verdict = good ? (on ? "Right to include" : "Right to leave out") : on ? "Shouldn't be included" : "Missed";
      return { id: c.id, label: c.label, feedback: c.feedback, ticked: on, should, good, verdict };
    });
  const role = run.role;
  return {
    state: submitMulti(game, run.state, ticked),
    role,
    checked: run.checked + calls.length,
    tried: role && !run.tried.includes(role) ? [...run.tried, role] : run.tried,
    calls,
  };
}

/** Take one of the choices after the feedback ("Try a different role" or "Finish"). Counters carry over. */
export function moveOn(game: DecisionGame, run: Run, choiceId: string): Run {
  return { ...run, state: choose(game, run.state, choiceId), role: null, calls: null };
}
