import { describe, expect, it } from "vitest";
import {
  DESKS,
  HEIGHT,
  ROWS,
  START,
  WIDTH,
  caught,
  dirToward,
  distanceToNearest,
  haunt,
  isFloor,
  move,
  newMaze,
  release,
  seeded,
  towardNearest,
  type Maze,
} from "../components/interactive/games/ghost-hunt/logic";

/** Walks to the nearest wisp until one is caught; returns the maze then and the steps taken. */
function walk(m: Maze, rng: () => number): { m: Maze; steps: number } {
  let steps = 0;
  while (!caught(m)) {
    const dir = towardNearest(m);
    if (!dir) throw new Error("no way to a wisp");
    m = move(m, dir, rng);
    if (++steps > 200) throw new Error("never caught one");
  }
  return { m, steps };
}

describe("the office maze", () => {
  it("is a closed rectangle with six haunted desks", () => {
    expect(ROWS.every((r) => r.length === WIDTH)).toBe(true);
    expect(ROWS[0]).toMatch(/^#+$/);
    expect(ROWS[HEIGHT - 1]).toMatch(/^#+$/);
    expect(ROWS.every((r) => r.startsWith("#") && r.endsWith("#"))).toBe(true);
    expect(DESKS).toHaveLength(6);
  });

  it("has every floor tile reachable from the start", () => {
    const seen = new Set([START.join()]);
    const queue = [START];
    while (queue.length) {
      const [x, y] = queue.shift()!;
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) {
        const k = `${x + dx},${y + dy}`;
        if (!seen.has(k) && isFloor(x + dx, y + dy)) {
          seen.add(k);
          queue.push([x + dx, y + dy]);
        }
      }
    }
    const floor = ROWS.flatMap((r, y) => [...r].flatMap((c, x) => (isFloor(x, y) ? [`${x},${y}`] : [])));
    expect(floor.every((k) => seen.has(k))).toBe(true);
  });

  it("gives each wisp its own patch of floor", () => {
    const all = DESKS.flatMap((d) => haunt(d).map((p) => p.join()));
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("moving", () => {
  it("stops at walls, facing them, and nothing else moves", () => {
    const m = newMaze();
    const after = move(m, "up", seeded(1)); // the wall above the start
    expect(after.you).toEqual(m.you);
    expect(after.facing).toBe("up");
    expect(after.wisps).toEqual(m.wisps);
  });

  it("picks up the dot it steps on", () => {
    const m = newMaze();
    const after = move(m, "left", seeded(1));
    expect(m.dots.has(after.you.join())).toBe(true);
    expect(after.dots.has(after.you.join())).toBe(false);
  });

  it("lets wisps drift only round their own desk, and never onto you", () => {
    let m = newMaze();
    const rng = seeded(7);
    for (let i = 0; i < 60; i++) {
      const dir = (["left", "right", "down", "up"] as const)[i % 4]!;
      m = move(m, dir, rng);
      for (const w of m.wisps) {
        expect(haunt(DESKS[w.id]!).some((p) => p[0] === w.at[0] && p[1] === w.at[1])).toBe(true);
        expect(w.at).not.toEqual(m.you);
      }
      if (caught(m)) m = release(m, caught(m)!.id);
    }
  });
});

describe("going to the nearest ghost", () => {
  it("catches all six from the start, whatever the wisps do", () => {
    for (let seed = 1; seed <= 25; seed++) {
      const rng = seeded(seed);
      let m = newMaze();
      for (let i = 0; i < 6; i++) {
        const got = walk(m, rng);
        expect(got.steps).toBeLessThan(40);
        m = release(got.m, caught(got.m)!.id);
      }
      expect(m.wisps.every((w) => !w.loose)).toBe(true);
      expect(towardNearest(m)).toBeNull();
    }
  });

  it("counts the steps to the nearest wisp", () => {
    const m = newMaze();
    expect(distanceToNearest(m)).toBeGreaterThan(0);
    expect(distanceToNearest({ ...m, wisps: m.wisps.map((w) => ({ ...w, loose: false })) })).toBeNull();
  });
});

describe("tapping a tile", () => {
  it("steps along the longer way towards it", () => {
    expect(dirToward([5, 5], [9, 6])).toBe("right");
    expect(dirToward([5, 5], [5, 1])).toBe("up");
    expect(dirToward([5, 5], [5, 5])).toBeNull();
  });
});
