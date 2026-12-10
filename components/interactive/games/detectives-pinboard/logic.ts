import type { Decision, FlagId, Rule, Tender } from "./data";

/**
 * The Detective's Pinboard's rules. One tender at a time: clear it or flag it, by the checker's three
 * rules. Then one decision about the pattern, the system decisions and the end.
 */

export const FLAG_ORDER: readonly FlagId[] = ["single", "short", "large"];

/** "30 days" -> 30 */
export const bidDays = (t: Tender): number => Number.parseInt(t.period, 10);
/** "+62%" -> 62 */
export const amendmentPct = (t: Tender): number => Number.parseFloat(t.amendment.replace("%", ""));

/** The checker, flag for flag: exactly one bidder, under the short period, over the large amendment. */
export function redFlags(t: Tender, rule: Rule): FlagId[] {
  const flags: FlagId[] = [];
  if (t.bidders === rule.single_bidder) flags.push("single");
  if (bidDays(t) < rule.short_days) flags.push("short");
  if (amendmentPct(t) > rule.large_pct) flags.push("large");
  return flags;
}

export type Call = "clear" | "flag";

/** The right call for a tender: flag it if any rule applies. */
export const rightCall = (t: Tender, rule: Rule): Call => (redFlags(t, rule).length ? "flag" : "clear");

/** The red string: the supplier that wins more than one tender, and the tenders it won, in board order. */
export function sameWinner(tenders: Tender[]): { winner: string; ids: string[] } | null {
  const by = new Map<string, string[]>();
  for (const t of tenders) by.set(t.winner, [...(by.get(t.winner) ?? []), t.id]);
  let best: { winner: string; ids: string[] } | null = null;
  for (const [winner, ids] of by) if (ids.length > 1 && (!best || ids.length > best.ids.length)) best = { winner, ids };
  return best;
}

// ---------- the order of play ----------

export type Stage = { at: "tender"; index: number } | { at: "decision"; index: number } | { at: "end" };

export interface State {
  stage: Stage;
  /** Tender id -> the player's call. */
  calls: Record<string, Call>;
  /** Decision id -> the option the player picked. The pattern decision comes first. */
  choices: Record<string, string>;
}

export type Action =
  | { type: "call"; tender: string; call: Call }
  | { type: "choose"; decision: string; option: string }
  | { type: "next" }
  | { type: "reset" };

export const start = (): State => ({ stage: { at: "tender", index: 0 }, calls: {}, choices: {} });

/** All the decisions in order: the pattern, then the system. */
export interface Plan {
  tenders: Tender[];
  decisions: Decision[];
}

export function reduce(s: State, a: Action, plan: Plan): State {
  switch (a.type) {
    case "call": {
      if (s.stage.at !== "tender") return s;
      const t = plan.tenders[s.stage.index];
      // One call per tender: the feedback is about that call.
      if (!t || t.id !== a.tender || s.calls[t.id]) return s;
      return { ...s, calls: { ...s.calls, [t.id]: a.call } };
    }
    case "choose": {
      if (s.stage.at !== "decision") return s;
      const d = plan.decisions[s.stage.index];
      if (!d || d.id !== a.decision || s.choices[d.id] || !d.options.some((o) => o.id === a.option)) return s;
      return { ...s, choices: { ...s.choices, [d.id]: a.option } };
    }
    case "next": {
      if (s.stage.at === "tender") {
        const t = plan.tenders[s.stage.index];
        if (!t || !s.calls[t.id]) return s;
        const index = s.stage.index + 1;
        if (index < plan.tenders.length) return { ...s, stage: { at: "tender", index } };
        return { ...s, stage: plan.decisions.length ? { at: "decision", index: 0 } : { at: "end" } };
      }
      if (s.stage.at === "decision") {
        const d = plan.decisions[s.stage.index];
        if (!d || !s.choices[d.id]) return s;
        const index = s.stage.index + 1;
        return { ...s, stage: index < plan.decisions.length ? { at: "decision", index } : { at: "end" } };
      }
      return s;
    }
    case "reset":
      return start();
  }
}

/** How many tenders and decisions the player got right. */
export function score(s: State, plan: Plan, rule: Rule) {
  return {
    tenders: plan.tenders.filter((t) => s.calls[t.id] === rightCall(t, rule)).length,
    tenderTotal: plan.tenders.length,
    decisions: plan.decisions.filter((d) => s.choices[d.id] === d.answer).length,
    decisionTotal: plan.decisions.length,
  };
}

/** Which part of the game the player is in, for the progress line: tenders, pattern, system, end. */
export function part(stage: Stage): 0 | 1 | 2 | 3 {
  if (stage.at === "tender") return 0;
  if (stage.at === "decision") return stage.index === 0 ? 1 : 2;
  return 3;
}
