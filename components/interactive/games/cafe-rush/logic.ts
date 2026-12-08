import type { Choice, DecisionGame, Scene } from "../../../../lib/game/schema";

/**
 * Café Rush's own rule on top of the story engine: after each answer the player files the receipt on
 * one of two spikes. An answer is evidence when its choice raises the evidence meter; everything else
 * (compliments, guesses, "Will do!") is just being nice. The engine still keeps the meters and endings.
 */

export type Spike = "evidence" | "nice";

export interface Receipt {
  round: string;
  /** What you asked, and what she said. */
  asked: string;
  said: string;
  truth: Spike;
  filed: Spike;
}

export type Round = Scene & { kind: "choice" };

/** The meter that counts evidence: the one called "evidence", or failing that the first. */
export function evidenceMeter(game: DecisionGame): string | undefined {
  return (game.meters.find((m) => m.id === "evidence") ?? game.meters[0])?.id;
}

export function roundsOf(game: DecisionGame): Round[] {
  return game.scenes.filter((s): s is Round => s.kind === "choice");
}

export function truthOf(game: DecisionGame, choice: Choice): Spike {
  const meter = evidenceMeter(game);
  return meter && (choice.effects[meter] ?? 0) > 0 ? "evidence" : "nice";
}

export function receiptFor(game: DecisionGame, round: Round, choice: Choice, filed: Spike): Receipt {
  return { round: round.id, asked: choice.label, said: choice.say ?? "", truth: truthOf(game, choice), filed };
}

export const filedRight = (receipts: Receipt[]) => receipts.filter((r) => r.filed === r.truth).length;
