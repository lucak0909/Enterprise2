import { z } from "zod";

/** The words and numbers for The Detective's Pinboard, from the topic's interactive YAML. */

const flag = z.object({ id: z.enum(["single", "short", "large"]), label: z.string() }).strict();

const tender = z
  .object({
    id: z.string(),
    bidders: z.number().int().positive(),
    /** As shown on the card, e.g. "30 days". */
    period: z.string().regex(/^\d+ days?$/),
    winner: z.string(),
    /** As shown on the card, e.g. "+62%". */
    amendment: z.string().regex(/^[+-]?\d+(\.\d+)?%$/),
    /** Shown after the player decides: an innocent explanation for a flag, or why a clear tender is clear. */
    note: z.string(),
  })
  .strict();

const option = z.object({ id: z.string(), text: z.string() }).strict();

const decision = z
  .object({ id: z.string(), ask: z.string(), options: z.array(option).min(2), answer: z.string(), feedback: z.string() })
  .strict()
  .refine((d) => d.options.some((o) => o.id === d.answer), { message: "answer must be one of the options" });

export const schema = z
  .object({
    /** One or two short paragraphs, shown above the first tender. */
    intro: z.array(z.string()).min(1),
    tenders: z
      .object({
        /** Heading over the rules key, e.g. "Your checker flags a tender with:". */
        rules_title: z.string(),
        columns: z.object({ bidders: z.string(), period: z.string(), winner: z.string(), amendment: z.string() }).strict(),
        /** The checker's thresholds: exactly this many bidders, under this many days, over this percentage. */
        rule: z.object({ single_bidder: z.number(), short_days: z.number(), large_pct: z.number() }).strict(),
        flags: z.array(flag).length(3),
        list: z.array(tender).min(2),
        /** The rule in code, behind a "See it in code" link. */
        code: z.string(),
      })
      .strict(),
    /** The decision about the supplier that won several flagged tenders. */
    pattern: decision,
    system: z.object({ scenario: z.string(), decisions: z.array(decision).min(1) }).strict(),
    end: z.object({ verdict: z.string(), ask: z.string(), questions: z.array(z.string()).min(1) }).strict(),
  })
  .strict();

export type PinboardData = z.infer<typeof schema>;
export type Tender = PinboardData["tenders"]["list"][number];
export type FlagId = z.infer<typeof flag>["id"];
export type Rule = PinboardData["tenders"]["rule"];
export type Decision = PinboardData["pattern"];
