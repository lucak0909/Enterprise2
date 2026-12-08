import { check, type GameState } from "../../../../lib/game/engine";
import type { Choice, Condition, DecisionGame, Scene } from "../../../../lib/game/schema";

/**
 * Tower Stacker's own reading of a story game: each choice scene is a floor of the tower, and each
 * item in the outcomes scene is an event that tests the floors whose flags its condition names.
 * The engine still decides everything (flags, score, ending); this only says which floor is which.
 */

/** How well a clause holds up: every event that tests its floor, some of them, or none. */
export type Strength = "solid" | "part" | "hollow" | "ground";

export interface Floor {
  scene: Scene & { kind: "choice" };
  /** The scene title without its bracket, e.g. "Equity split". */
  name: string;
}

type Outcomes = Scene & { kind: "outcomes" };

/** The choice scenes, bottom floor first. */
export function floorsOf(game: DecisionGame): Floor[] {
  return game.scenes
    .filter((s): s is Floor["scene"] => s.kind === "choice")
    .map((scene) => ({ scene, name: scene.title.replace(/\s*\(.*\)\s*$/, "") }));
}

export function eventsScene(game: DecisionGame): Outcomes | undefined {
  return game.scenes.find((s): s is Outcomes => s.kind === "outcomes");
}

/** Every flag a condition looks at. */
export function flagsIn(cond: Condition): string[] {
  if ("flag" in cond) return [cond.flag];
  if ("notFlag" in cond) return [cond.notFlag];
  if ("all" in cond) return cond.all.flatMap(flagsIn);
  if ("any" in cond) return cond.any.flatMap(flagsIn);
  if ("not" in cond) return flagsIn(cond.not);
  return [];
}

const settable = (floor: Floor) => new Set(floor.scene.choices.flatMap((c) => c.set));

/** The floors an event tests: those whose choices set a flag its condition looks at. */
export function testedFloors(floors: Floor[], when: Condition): Floor[] {
  const flags = flagsIn(when);
  return floors.filter((f) => flags.some((x) => settable(f).has(x)));
}

/** Does `when` hold if this floor's flags are `own`, and every other floor is as good as it can be? */
function holdsWith(floors: Floor[], floor: Floor, own: string[], when: Condition): boolean {
  const mine = settable(floor);
  const others = floors.filter((f) => f.scene.id !== floor.scene.id).flatMap((f) => [...settable(f)]);
  const flags = [...own, ...others.filter((x) => !mine.has(x))];
  return check(when, { flags, history: [], meters: {} } as unknown as GameState);
}

/** How strong a clause makes its floor, judged by the events that will test it. */
export function strengthOf(game: DecisionGame, floor: Floor, choice: Choice): Strength {
  const floors = floorsOf(game);
  const items = (eventsScene(game)?.items ?? []).filter((i) => testedFloors(floors, i.when).some((f) => f.scene.id === floor.scene.id));
  if (items.length === 0) return "ground";
  const held = items.filter((i) => holdsWith(floors, floor, choice.set, i.when)).length;
  return held === items.length ? "solid" : held === 0 ? "hollow" : "part";
}

/** The floors to blame when an event goes wrong: tested, and the event fails on their clause alone. */
export function crackedBy(game: DecisionGame, state: GameState, when: Condition): Floor[] {
  if (check(when, state)) return [];
  const floors = floorsOf(game);
  return testedFloors(floors, when).filter((f) => {
    const own = state.flags.filter((x) => settable(f).has(x));
    return !holdsWith(floors, f, own, when);
  });
}

/** The choice the player made on a floor, if they have built it yet. */
export function builtWith(floor: Floor, state: GameState): Choice | undefined {
  const made = state.history.find((h) => h.scene === floor.scene.id);
  return made && floor.scene.choices.find((c) => c.id === made.choice);
}

/** "40 / 35 / 25" → [40, 35, 25], scaled to add up to 100. Anything else gives no rooms. */
export function sharesOf(label: string): number[] {
  const parts = label.split("/").map((p) => Number(p.trim()));
  if (parts.length < 2 || parts.some((n) => !Number.isFinite(n) || n <= 0)) return [];
  const total = parts.reduce((a, b) => a + b, 0);
  return parts.map((n) => (n / total) * 100);
}

/** "Equity split (Builder / Connector / Part-Timer)" → ["Builder", "Connector", "Part-Timer"]. */
export function roomsOf(title: string): string[] {
  const inside = /\(([^)]*)\)/.exec(title)?.[1];
  return inside ? inside.split("/").map((n) => n.trim()) : [];
}
