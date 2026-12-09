import type { Decision, FlagId, Rule, Tender } from "./data";

/**
 * The Detective's Pinboard's rules. Andy's `red_flags` decides which pins are right; the rest is the
 * order the player goes through the board, the two system decisions and the checklist.
 */

export const FLAG_ORDER: readonly FlagId[] = ["single", "short", "large"];

/** "30 days" -> 30 */
export const bidDays = (t: Tender): number => Number.parseInt(t.period, 10);
/** "+62%" -> 62 */
export const amendmentPct = (t: Tender): number => Number.parseFloat(t.amendment.replace("%", ""));

/** Andy's rule, flag for flag: exactly one bidder, under the short period, over the large amendment. */
export function redFlags(t: Tender, rule: Rule): FlagId[] {
  const flags: FlagId[] = [];
  if (t.bidders === rule.single_bidder) flags.push("single");
  if (bidDays(t) < rule.short_days) flags.push("short");
  if (amendmentPct(t) > rule.large_pct) flags.push("large");
  return flags;
}

export type Pins = Record<string, FlagId[]>;

/** What one pin (or empty spot) turned out to be once the board is checked. */
export type Mark = "pinned-right" | "pinned-wrong" | "missed" | "clear";

export function markFlag(pinned: boolean, flagged: boolean): Mark {
  if (pinned) return flagged ? "pinned-right" : "pinned-wrong";
  return flagged ? "missed" : "clear";
}

export function marks(tenders: Tender[], pins: Pins, rule: Rule): Record<string, Record<FlagId, Mark>> {
  return Object.fromEntries(
    tenders.map((t) => {
      const want = redFlags(t, rule);
      const have = pins[t.id] ?? [];
      return [t.id, Object.fromEntries(FLAG_ORDER.map((f) => [f, markFlag(have.includes(f), want.includes(f))])) as Record<FlagId, Mark>];
    }),
  );
}

/** Each card has three calls (pin or leave each flag): how many the player got right. */
export function score(tenders: Tender[], pins: Pins, rule: Rule): { right: number; total: number } {
  const m = marks(tenders, pins, rule);
  let right = 0;
  for (const t of tenders) for (const f of FLAG_ORDER) if (m[t.id]?.[f] === "pinned-right" || m[t.id]?.[f] === "clear") right++;
  return { right, total: tenders.length * FLAG_ORDER.length };
}

/** The red string: the supplier that wins more than one tender, and the tenders it won, in board order. */
export function sameWinner(tenders: Tender[]): { winner: string; ids: string[] } | null {
  const by = new Map<string, string[]>();
  for (const t of tenders) by.set(t.winner, [...(by.get(t.winner) ?? []), t.id]);
  let best: { winner: string; ids: string[] } | null = null;
  for (const [winner, ids] of by) if (ids.length > 1 && (!best || ids.length > best.ids.length)) best = { winner, ids };
  return best;
}

/** Tenders with at least one flag: these turn over to show the innocent explanation. */
export const flagged = (tenders: Tender[], rule: Rule): string[] => tenders.filter((t) => redFlags(t, rule).length > 0).map((t) => t.id);

// ---------- the order of play ----------

export type Stage =
  | { at: "board" }
  | { at: "checked" }
  | { at: "flipped" }
  | { at: "decision"; index: number }
  | { at: "end" }
  | { at: "filed" };

export interface State {
  stage: Stage;
  pins: Pins;
  /** Decision id -> the option the player picked. */
  choices: Record<string, string>;
  /** The end checklist, one tick per question. */
  ticks: boolean[];
}

export type Action =
  | { type: "pin"; tender: string; flag: FlagId }
  | { type: "check" }
  | { type: "flip" }
  | { type: "choose"; decision: string; option: string }
  | { type: "next" }
  | { type: "tick"; index: number }
  | { type: "file" }
  | { type: "reset" };

export const start = (questions: number): State => ({ stage: { at: "board" }, pins: {}, choices: {}, ticks: Array(questions).fill(false) });

export const allTicked = (s: State): boolean => s.ticks.every(Boolean);

export function reduce(s: State, a: Action, decisions: Decision[]): State {
  switch (a.type) {
    case "pin": {
      if (s.stage.at !== "board") return s;
      const have = s.pins[a.tender] ?? [];
      const next = have.includes(a.flag) ? have.filter((f) => f !== a.flag) : FLAG_ORDER.filter((f) => f === a.flag || have.includes(f));
      return { ...s, pins: { ...s.pins, [a.tender]: next } };
    }
    case "check":
      return s.stage.at === "board" ? { ...s, stage: { at: "checked" } } : s;
    case "flip":
      return s.stage.at === "checked" ? { ...s, stage: { at: "flipped" } } : s;
    case "choose": {
      if (s.stage.at !== "decision") return s;
      const d = decisions[s.stage.index];
      // One pick per decision: the feedback is about that pick.
      if (!d || d.id !== a.decision || s.choices[d.id] || !d.options.some((o) => o.id === a.option)) return s;
      return { ...s, choices: { ...s.choices, [d.id]: a.option } };
    }
    case "next": {
      if (s.stage.at === "flipped") return decisions.length ? { ...s, stage: { at: "decision", index: 0 } } : { ...s, stage: { at: "end" } };
      if (s.stage.at === "decision") {
        const d = decisions[s.stage.index];
        if (!d || !s.choices[d.id]) return s;
        const index = s.stage.index + 1;
        return { ...s, stage: index < decisions.length ? { at: "decision", index } : { at: "end" } };
      }
      return s;
    }
    case "tick":
      if (s.stage.at !== "end" || a.index < 0 || a.index >= s.ticks.length) return s;
      return { ...s, ticks: s.ticks.map((t, i) => (i === a.index ? !t : t)) };
    case "file":
      return s.stage.at === "end" && allTicked(s) ? { ...s, stage: { at: "filed" } } : s;
    case "reset":
      return start(s.ticks.length);
  }
}

/** Which part of the game the player is in, for the progress line. */
export function part(stage: Stage): 0 | 1 | 2 {
  if (stage.at === "decision") return 1;
  if (stage.at === "end" || stage.at === "filed") return 2;
  return 0;
}
