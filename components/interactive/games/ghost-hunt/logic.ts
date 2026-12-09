import MAZE from "./maze.json";

/**
 * The maze's own rules: walls, steps, the wisps' drift and the walk to the nearest one. The story
 * (screens, answers, score, endings) stays in lib/game/engine.ts. Everything here is pure, so a
 * test can play it with a fixed random source.
 */

export type Pos = readonly [x: number, y: number];
export type Dir = "up" | "down" | "left" | "right";

export const TILE: number = MAZE.tile;
export const ROWS: readonly string[] = MAZE.rows;
export const WIDTH = ROWS[0]?.length ?? 0;
export const HEIGHT = ROWS.length;

export const STEP: Record<Dir, Pos> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

const at = (x: number, y: number) => ROWS[y]?.[x] ?? "#";
export const isFloor = (x: number, y: number) => at(x, y) === "." || at(x, y) === "S";
const same = (a: Pos, b: Pos) => a[0] === b[0] && a[1] === b[1];
const key = (p: Pos) => `${p[0]},${p[1]}`;
const near = (a: Pos, b: Pos) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;

function find(ch: string): Pos[] {
  return ROWS.flatMap((row, y) => [...row].flatMap((c, x) => (c === ch ? [[x, y] as Pos] : [])));
}

export const START: Pos = find("S")[0] ?? [1, 1];
/** The haunted desks, top to bottom, left to right. Each one has its wisp. */
export const DESKS: readonly Pos[] = find("D");

/** The floor round a desk, where its wisp drifts. */
export function haunt(desk: Pos): Pos[] {
  const out: Pos[] = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) if (isFloor(desk[0] + dx, desk[1] + dy)) out.push([desk[0] + dx, desk[1] + dy]);
  return out;
}

export interface Wisp {
  /** Which desk it haunts, and which picture it uses: 0-5. */
  id: number;
  at: Pos;
  /** Still in the office. A caught wisp is no longer in the maze, whatever its screen turned out to be. */
  loose: boolean;
}

export interface Maze {
  you: Pos;
  facing: Dir;
  wisps: Wisp[];
  /** Floor still holding a dot of stray data. Only for fun: nothing counts them. */
  dots: Set<string>;
}

export function newMaze(): Maze {
  const wisps = DESKS.map((d, id) => ({ id, at: (haunt(d).find((p) => p[1] > d[1]) ?? haunt(d)[0] ?? d) as Pos, loose: true }));
  const dots = new Set<string>();
  ROWS.forEach((row, y) => [...row].forEach((c, x) => c === "." && dots.add(key([x, y]))));
  return { you: START, facing: "down", wisps, dots };
}

/** The loose wisp beside you, if there is one: stepping next to a wisp catches it. */
export function caught(m: Maze): Wisp | undefined {
  return m.wisps.find((w) => w.loose && near(w.at, m.you));
}

const blocked = (m: Maze, p: Pos) => !isFloor(p[0], p[1]) || m.wisps.some((w) => w.loose && same(w.at, p));

/** Each loose wisp drifts one tile round its desk, or stays put, never onto you or another wisp. */
function drift(m: Maze, rng: () => number): Wisp[] {
  const wisps = m.wisps.map((w) => ({ ...w }));
  for (const w of wisps) {
    if (!w.loose) continue;
    const home = haunt(DESKS[w.id] ?? w.at);
    const options = [w.at, ...Object.values(STEP).map(([dx, dy]) => [w.at[0] + dx, w.at[1] + dy] as Pos)].filter(
      (p) => home.some((h) => same(h, p)) && !same(p, m.you) && !wisps.some((o) => o !== w && o.loose && same(o.at, p)),
    );
    w.at = options[Math.floor(rng() * options.length)] ?? w.at;
  }
  return wisps;
}

/**
 * One step. A wall or a wisp in the way turns you to face it and nothing else moves. Otherwise you
 * step, pick up the dot, and, unless that put you next to a wisp, every wisp drifts once.
 */
export function move(m: Maze, dir: Dir, rng: () => number = Math.random): Maze {
  const [dx, dy] = STEP[dir];
  const to: Pos = [m.you[0] + dx, m.you[1] + dy];
  if (blocked(m, to)) return { ...m, facing: dir };
  const dots = new Set(m.dots);
  dots.delete(key(to));
  const next: Maze = { ...m, you: to, facing: dir, dots };
  return caught(next) ? next : { ...next, wisps: drift(next, rng) };
}

/** The first step on the shortest way to the nearest loose wisp, or null when there's none to reach. */
export function towardNearest(m: Maze): Dir | null {
  if (caught(m)) return null;
  const goals = new Set(m.wisps.filter((w) => w.loose).flatMap((w) => Object.values(STEP).map(([dx, dy]) => key([w.at[0] + dx, w.at[1] + dy]))));
  const first = new Map<string, Dir>();
  const queue: Pos[] = [m.you];
  const seen = new Set([key(m.you)]);
  while (queue.length) {
    const p = queue.shift() as Pos;
    for (const [dir, [dx, dy]] of Object.entries(STEP) as Array<[Dir, Pos]>) {
      const q: Pos = [p[0] + dx, p[1] + dy];
      if (seen.has(key(q)) || blocked(m, q)) continue;
      seen.add(key(q));
      const via = first.get(key(p)) ?? dir;
      if (goals.has(key(q))) return via;
      first.set(key(q), via);
      queue.push(q);
    }
  }
  return null;
}

/** Steps to the nearest loose wisp, for the words beside the maze. */
export function distanceToNearest(m: Maze): number | null {
  if (caught(m)) return 0;
  let n = 0;
  let probe = m;
  // Walk a copy without letting the wisps drift, so the count is what you'd see if you stood still.
  while (n < WIDTH * HEIGHT) {
    const dir = towardNearest(probe);
    if (!dir) return null;
    const [dx, dy] = STEP[dir];
    probe = { ...probe, you: [probe.you[0] + dx, probe.you[1] + dy] };
    n++;
    if (caught(probe)) return n;
  }
  return null;
}

/** A tap on a tile: one step towards it, along whichever way is further. */
export function dirToward(from: Pos, to: Pos): Dir | null {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  if (dx === 0 && dy === 0) return null;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? "right" : "left";
  return dy > 0 ? "down" : "up";
}

/** Takes the caught wisp out of the maze. */
export function release(m: Maze, id: number): Maze {
  return { ...m, wisps: m.wisps.map((w) => (w.id === id ? { ...w, loose: false } : w)) };
}

/** A seeded random source, so a test can replay a game. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}
