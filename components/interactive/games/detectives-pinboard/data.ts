import { z } from "zod";

/** The words and numbers for The Detective's Pinboard, from the topic's interactive YAML. */

const flag = z.object({ id: z.enum(["single", "short", "large"]), label: z.string() }).strict();

const tender = z
  .object({
    id: z.string(),
    bidders: z.number().int().positive(),
    /** As written in the table, e.g. "30 days". */
    period: z.string().regex(/^\d+ days?$/),
    winner: z.string(),
    /** As written in the table, e.g. "+62%". */
    amendment: z.string().regex(/^[+-]?\d+(\.\d+)?%$/),
    /** The suggested answer's reading of a flagged tender, and its innocent explanation. */
    found: z.string().optional(),
    innocent: z.string().optional(),
  })
  .strict();

const option = z.object({ id: z.string(), text: z.string() }).strict();

const decision = z
  .object({ id: z.string(), ask: z.string(), options: z.array(option).min(2), answer: z.string(), feedback: z.string() })
  .strict()
  .refine((d) => d.options.some((o) => o.id === d.answer), { message: "answer must be one of the options" });

export const schema = z
  .object({
    intro: z.string(),
    board: z
      .object({
        sample: z.string(),
        ask: z.string(),
        explain: z.string(),
        rule_ask: z.string(),
        columns: z.object({ bidders: z.string(), period: z.string(), winner: z.string(), amendment: z.string() }).strict(),
        rule: z.object({ single_bidder: z.number(), short_days: z.number(), large_pct: z.number() }).strict(),
        flags: z.array(flag).length(3),
        tenders: z.array(tender).min(2),
        source: z.string(),
        pattern: z.string(),
        code: z.string(),
        verdict: z.string(),
      })
      .strict(),
    system: z.object({ scenario: z.string(), decisions: z.array(decision).min(1) }).strict(),
    end: z.object({ ask: z.string(), questions: z.array(z.string()).min(1) }).strict(),
  })
  .strict();

export type PinboardData = z.infer<typeof schema>;
export type Tender = PinboardData["board"]["tenders"][number];
export type FlagId = z.infer<typeof flag>["id"];
export type Rule = PinboardData["board"]["rule"];
export type Decision = PinboardData["system"]["decisions"][number];
