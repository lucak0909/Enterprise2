import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { describe, expect, it } from "vitest";
import { schema } from "../components/interactive/games/too-many-cooks/data";
import {
  DAYS,
  WORK,
  allowed,
  answerFor,
  done,
  ending,
  pairs,
  play,
  run,
  start,
  totalWork,
  type Move,
} from "../components/interactive/games/too-many-cooks/logic";

const MOVES: Move[] = ["cut", "add", "date", "rush", "cook"];
const week = (...moves: Move[]) => [...moves, ...Array<Move>(DAYS - moves.length).fill("cook")];

describe("Too Many Cooks", () => {
  it("has its words in the topic's YAML, and they fit the schema", () => {
    const file = path.join(process.cwd(), "content", "mnc", "project-management", "interactive", "too-many-cooks.yaml");
    const game = YAML.parse(fs.readFileSync(file, "utf8"));
    expect(game.device).toBe("too-many-cooks");
    expect(game.draft_by).toBe("claude");
    const data = schema.parse(game.data);
    expect(data.moves.map((m) => m.id)).toEqual(MOVES);
  });

  it("counts pairs with n(n−1)/2", () => {
    expect([4, 6, 8, 16].map(pairs)).toEqual([6, 15, 28, 120]);
  });

  it("starts a week of 60 person-days with a team of four", () => {
    expect(WORK.email + WORK.google).toBe(60);
    expect(start().joined).toHaveLength(4);
    expect(totalWork(run(week()))).toBe(20);
  });

  it("splits the team evenly until a dish is cut", () => {
    const s = run(week());
    expect(s.email).toBe(10);
    expect(s.google).toBe(10);
    expect(ending(s)).toBe("late");
  });

  it("finishes email login cleanly when you cut on day 1 or 2", () => {
    for (const moves of [week("cut"), week("cook", "cut")]) {
      const s = run(moves);
      expect(done(s, "email")).toBe(true);
      expect(s.bugs).toBe(0);
      expect(ending(s)).toBe("smaller");
      expect(answerFor(s)).toBe("B");
    }
  });

  it("counts a cut from the same day", () => {
    expect(play(start(), "cut").email).toBe(4);
  });

  it("is too late to cut on day 3 without a rush", () => {
    const late = run(week("cook", "cook", "cut"));
    expect(late.email).toBe(16);
    expect(ending(late)).toBe("late");
    const rushed = run(week("cook", "cook", "cut", "rush"));
    expect(done(rushed, "email")).toBe(true);
    expect(ending(rushed)).toBe("unsafe");
    expect(answerFor(rushed)).toBe("C");
  });

  it("gets less done by Friday if you add two cooks on day 1", () => {
    const added = run(week("add"));
    expect(totalWork(added)).toBeLessThan(totalWork(run(week())));
    expect(totalWork(added)).toBe(17.5);
    // Monday: two new cooks learn, two of the team show them round, 15 pairs cost 0.9.
    expect(added.log[0]).toMatchObject({ cooks: 6, learning: 2, showing: 2, pairs: 15, drag: 0.9, work: 1.1 });
    expect(added.log[2]).toMatchObject({ learning: 0, work: 5.1 });
    expect(answerFor(added)).toBe("A");
  });

  it("rushes 1.5 times the work and adds a bug each time", () => {
    const s = play(start(), "rush");
    expect(s.log[0]!.work).toBe(6);
    expect(s.bugs).toBe(1);
  });

  it("asks to move the date, but the date doesn't move and the team still cooks", () => {
    const s = play(start(), "date");
    expect(s.asks).toBe(1);
    expect(s.day).toBe(1);
    expect(s.log[0]!.work).toBe(4);
  });

  it("only cuts once and stops at eight cooks", () => {
    const s = run(["cut", "add", "add"]);
    expect(allowed(s, "cut")).toBe(false);
    expect(allowed(s, "add")).toBe(false);
    expect(s.joined).toHaveLength(8);
    expect(play(s, "add")).toBe(s);
  });

  it("never ships both dishes, whatever mix of moves you pick", () => {
    // Every week you can actually play: a dish is cut at most once, and cooks stop at eight.
    let weeks = [start()];
    for (let d = 0; d < DAYS; d++) weeks = weeks.flatMap((s) => MOVES.filter((m) => allowed(s, m)).map((m) => play(s, m)));
    expect(weeks.length).toBeGreaterThan(1000);
    for (const s of weeks) {
      const w = s.log.map((x) => x.move);
      expect(done(s, "email") && done(s, "google"), w.join(",")).toBe(false);
      expect(ending(s)).not.toBeNull();
    }
  });
});
