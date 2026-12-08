import { check, type GameState } from "../../../../lib/game/engine";
import type { Choice, Scene } from "../../../../lib/game/schema";

/**
 * The small rules the Six-Lap Grand Prix adds on top of lib/game/engine.ts: which lap a scene is on,
 * what each pitch on the betting table looks like as a crate, and why a crate won't load.
 * Every word shown comes from the YAML; these only read it.
 */

export const SLOTS = 18;
export const LAPS = 6;

/** "Lap 3 of 6 · Pit radio" → 3. Scenes before the race (cool-down, betting table) have no lap. */
export function lapOf(scene: Pick<Scene, "stage"> | null | undefined): number | null {
  const m = scene?.stage?.match(/\bLap (\d+) of \d+/);
  return m ? Number(m[1]) : null;
}

export interface Pitch {
  /** The choice the engine knows it by. */
  id: string;
  /** a–f: which pitch it is, whichever version (scouted or not) is on offer. */
  key: string;
  /** The author's label, split at its "·": name, effort, RICE score. */
  name: string;
  effortText: string;
  riceText: string;
  effort: number;
}

/** "plan-a-scouted" → "a". */
export const pitchKey = (id: string) => id.replace(/^plan-/, "").charAt(0);

export function readPitch(c: Choice): Pitch {
  const [name = c.label, effortText = "", riceText = ""] = c.label.split(" · ");
  const effort = Number(effortText.match(/\d+/)?.[0] ?? 0);
  return { id: c.id, key: pitchKey(c.id), name, effortText, riceText, effort };
}

/** The state with plenty of person-weeks: shows which version of a pitch applies, whatever is left. */
const roomy = (state: GameState): GameState => ({ ...state, meters: { ...state.meters, capacity: Infinity } });

export interface Crate extends Pitch {
  loaded: boolean;
  /** Why it can't go on the trailer now, in plain words; empty when it can. */
  reason: string;
}

/**
 * One crate per pitch, in the author's order: the version that applies now (after scouting), whether it
 * is already loaded, and, if it won't fit, why. `loaded` holds the choice ids picked so far.
 */
export function crates(scene: Scene, state: GameState, loaded: readonly string[]): Crate[] {
  if (scene.kind !== "choice") return [];
  const left = state.meters.capacity ?? 0;
  const seen = new Set<string>();
  const out: Crate[] = [];
  for (const c of scene.choices) {
    const key = pitchKey(c.id);
    const isLoaded = loaded.includes(c.id);
    if (seen.has(key)) continue;
    if (!isLoaded && !check(c.requires, roomy(state))) continue;
    if (!isLoaded && scene.choices.some((x) => x !== c && pitchKey(x.id) === key && loaded.includes(x.id))) continue;
    seen.add(key);
    const p = readPitch(c);
    const fits = check(c.requires, state);
    const reason = isLoaded ? "On the trailer" : fits ? "" : `Needs ${p.effort} person-weeks, ${left} left`;
    out.push({ ...p, loaded: isLoaded, reason });
  }
  return out;
}

/** Where each loaded crate sits on the trailer: its first slot, in loading order. */
export function placements(all: readonly Pitch[], loaded: readonly string[]): { id: string; key: string; slot: number; effort: number }[] {
  let slot = 0;
  return loaded.flatMap((id) => {
    const p = all.find((x) => x.id === id);
    if (!p) return [];
    const at = { id, key: p.key, slot, effort: p.effort };
    slot += p.effort;
    return [at];
  });
}
