import { describe, expect, it } from "vitest";
import { schema, type PinboardData } from "../components/interactive/games/detectives-pinboard/data";
import { part, reduce, redFlags, rightCall, sameWinner, score, start, type Action, type Plan, type State } from "../components/interactive/games/detectives-pinboard/logic";
import { getInteractives } from "../lib/content";
import { isCustomGame } from "../lib/game/schema";

const game = getInteractives("mnc", "corruption-and-governance").find((g) => g.id === "who-controls-the-audit-log");
if (!game || !isCustomGame(game)) throw new Error("who-controls-the-audit-log.yaml is missing or not a custom game");
const data: PinboardData = schema.parse(game.data);
const { list: tenders, rule } = data.tenders;
const plan: Plan = { tenders, decisions: [data.pattern, ...data.system.decisions] };

const play = (actions: Action[], from: State = start()) => actions.reduce((s, a) => reduce(s, a, plan), from);
const callAll = (pick: (id: string) => "clear" | "flag"): Action[] =>
  tenders.flatMap((t) => [{ type: "call", tender: t.id, call: pick(t.id) } as Action, { type: "next" } as Action]);

describe("The Detective's Pinboard", () => {
  it("runs on the device in its own folder", () => {
    expect(game.device).toBe("detectives-pinboard");
    expect(game.title).toBe("Who controls the audit log?");
  });

  it("flags what the checker's three rules say, and F is a near miss", () => {
    const answers = Object.fromEntries(tenders.map((t) => [t.id, redFlags(t, rule)]));
    expect(answers).toEqual({ A: [], B: ["single", "short"], C: ["large"], D: ["single"], E: ["short", "large"], F: [] });
    expect(tenders.map((t) => rightCall(t, rule))).toEqual(["clear", "flag", "flag", "flag", "flag", "clear"]);
  });

  it("joins Kestrel Systems' three tenders with the string, as the pattern question says", () => {
    expect(sameWinner(tenders)).toEqual({ winner: "Kestrel Systems", ids: ["B", "C", "E"] });
    expect(data.pattern.ask).toContain("B, C and E");
  });

  it("takes one call per tender and won't move on without one", () => {
    let s = play([{ type: "next" }]);
    expect(s.stage).toEqual({ at: "tender", index: 0 });
    s = play([{ type: "call", tender: "A", call: "flag" }, { type: "call", tender: "A", call: "clear" }], s);
    expect(s.calls).toEqual({ A: "flag" });
    // A call on a tender that isn't on the desk is ignored.
    s = play([{ type: "call", tender: "C", call: "flag" }], s);
    expect(s.calls.C).toBeUndefined();
  });

  it("goes tenders, the pattern, both system decisions, then the end", () => {
    let s = play(callAll((id) => (id === "A" || id === "F" ? "clear" : "flag")));
    expect(s.stage).toEqual({ at: "decision", index: 0 });
    expect(part(s.stage)).toBe(1);
    expect(play([{ type: "next" }], s).stage).toEqual({ at: "decision", index: 0 });
    s = play([{ type: "choose", decision: "pattern", option: "A" }, { type: "choose", decision: "pattern", option: "C" }, { type: "next" }], s);
    expect(s.choices).toEqual({ pattern: "A" });
    expect(part(s.stage)).toBe(2);
    s = play([{ type: "choose", decision: "override", option: "B" }, { type: "next" }, { type: "choose", decision: "fingerprint", option: "B" }, { type: "next" }], s);
    expect(s.stage).toEqual({ at: "end" });
    expect(score(s, plan, rule)).toEqual({ tenders: 6, tenderTotal: 6, decisions: 2, decisionTotal: 3 });
  });

  it("scores only the calls that matter", () => {
    const s = play(callAll(() => "flag"));
    expect(score(s, plan, rule).tenders).toBe(4);
  });

  it("Play again resets everything", () => {
    const s = play([...callAll(() => "clear"), { type: "reset" }]);
    expect(s).toEqual(start());
  });
});
