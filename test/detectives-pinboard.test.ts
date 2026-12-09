import { describe, expect, it } from "vitest";
import { schema, type PinboardData } from "../components/interactive/games/detectives-pinboard/data";
import {
  flagged,
  marks,
  reduce,
  redFlags,
  sameWinner,
  score,
  start,
  type Action,
  type State,
} from "../components/interactive/games/detectives-pinboard/logic";
import { getInteractives } from "../lib/content";
import { isCustomGame } from "../lib/game/schema";

const game = getInteractives("mnc", "corruption-and-governance").find((g) => g.id === "who-controls-the-audit-log");
if (!game || !isCustomGame(game)) throw new Error("who-controls-the-audit-log.yaml is missing or not a custom game");
const data: PinboardData = schema.parse(game.data);
const { tenders, rule } = data.board;
const decisions = data.system.decisions;

const play = (actions: Action[], from: State = start(data.end.questions.length)) => actions.reduce((s, a) => reduce(s, a, decisions), from);

describe("The Detective's Pinboard", () => {
  it("runs on the device in its own folder", () => {
    expect(game.device).toBe("detectives-pinboard");
    expect(game.title).toBe("Who controls the audit log?");
  });

  it("flags exactly what the suggested answer flags (Andy's rule and thresholds)", () => {
    const answers = Object.fromEntries(tenders.map((t) => [t.id, redFlags(t, rule)]));
    expect(answers).toEqual({ A: [], B: ["single", "short"], C: ["large"], D: ["single"], E: ["short", "large"] });
  });

  it("gives every flagged card, and only those, an innocent explanation to turn over", () => {
    const withReading = tenders.filter((t) => t.found && t.innocent).map((t) => t.id);
    expect(flagged(tenders, rule)).toEqual(withReading);
  });

  it("joins Kestrel Systems' three tenders with the string", () => {
    expect(sameWinner(tenders)).toEqual({ winner: "Kestrel Systems", ids: ["B", "C", "E"] });
  });

  it("marks each pin: right, wrong, missed or correctly left clear", () => {
    const pins = { A: ["short" as const], B: ["single" as const] };
    const m = marks(tenders, pins, rule);
    expect(m.A).toEqual({ single: "clear", short: "pinned-wrong", large: "clear" });
    expect(m.B).toEqual({ single: "pinned-right", short: "missed", large: "clear" });
    // Wrong calls: A short (pinned), then missed B short, C large, D single, E short and E large.
    expect(score(tenders, pins, rule)).toEqual({ right: 9, total: 15 });
    const perfect = Object.fromEntries(tenders.map((t) => [t.id, redFlags(t, rule)]));
    expect(score(tenders, perfect, rule)).toEqual({ right: 15, total: 15 });
  });

  it("toggles pins only while the board is open", () => {
    let s = play([{ type: "pin", tender: "B", flag: "short" }, { type: "pin", tender: "B", flag: "single" }]);
    expect(s.pins.B).toEqual(["single", "short"]);
    s = play([{ type: "pin", tender: "B", flag: "short" }], s);
    expect(s.pins.B).toEqual(["single"]);
    s = play([{ type: "check" }, { type: "pin", tender: "A", flag: "large" }], s);
    expect(s.pins.A).toBeUndefined();
  });

  it("goes board, check, flip, both decisions, checklist, then the file goes to a person", () => {
    let s = play([{ type: "check" }, { type: "flip" }, { type: "next" }]);
    expect(s.stage).toEqual({ at: "decision", index: 0 });
    // Can't move on without choosing, and the first pick stands.
    expect(play([{ type: "next" }], s).stage).toEqual({ at: "decision", index: 0 });
    s = play([{ type: "choose", decision: "override", option: "A" }, { type: "choose", decision: "override", option: "B" }, { type: "next" }], s);
    expect(s.choices).toEqual({ override: "A" });
    expect(s.stage).toEqual({ at: "decision", index: 1 });
    s = play([{ type: "choose", decision: "fingerprint", option: "B" }, { type: "next" }], s);
    expect(s.stage).toEqual({ at: "end" });
    // The file is passed on only once every question is ticked.
    expect(play([{ type: "file" }], s).stage).toEqual({ at: "end" });
    s = play([0, 1, 2, 3].map((index) => ({ type: "tick", index }) as Action), s);
    s = play([{ type: "file" }], s);
    expect(s.stage).toEqual({ at: "filed" });
  });

  it("Play again resets everything", () => {
    const s = play([{ type: "pin", tender: "C", flag: "large" }, { type: "check" }, { type: "reset" }]);
    expect(s).toEqual(start(data.end.questions.length));
  });
});
