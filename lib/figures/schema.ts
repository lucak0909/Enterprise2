import { z } from "zod";

/**
 * ```figure blocks in a topic's content.md: YAML that names a kind of figure and holds its words.
 * lib/figures/render.ts turns each one into pixel-styled HTML at build time.
 * `symbol` is a file in public/pixel/symbols, `art` one in public/pixel/figures.
 * Text fields take **bold**, *italics*, `code` and [links](https://...).
 */

const tone = z.enum(["green", "amber", "blue", "violet", "grey"]);

const base = z.object({ title: z.string().optional(), caption: z.string().optional() });

/**
 * A picture, with an optional key: colour swatches explained beside or below it.
 * `layout: pick` makes each key entry a choice: click its part of the picture (`x`, from and to as
 * percentages of the picture's width) or its name below, and its `text` shows under the picture.
 */
const art = base.extend({
  kind: z.literal("art"),
  art: z.string(),
  alt: z.string(),
  /** triangle: the key's first three entries label the top, bottom-left and bottom-right corners; a fourth sits in the middle. */
  layout: z.enum(["wide", "side", "below", "pick", "triangle"]).default("wide"),
  prompt: z.string().optional(),
  key: z
    .array(
      z
        .object({ tone, title: z.string(), value: z.string().optional(), text: z.string().optional(), x: z.tuple([z.number(), z.number()]).optional() })
        .strict(),
    )
    .default([]),
});

/** `focus` highlights a step: a string adds a flag with those words, `true` only highlights it. */
const step = z.object({ symbol: z.string(), title: z.string(), text: z.string(), focus: z.union([z.string(), z.literal(true)]).optional() }).strict();

/** Stages along a road, in phases, with a way back from the end of the first phase. */
const road = base.extend({
  kind: z.literal("road"),
  /** A phase's `text` follows its title on the same line; `under` goes on a line of its own below it. */
  phases: z
    .array(z.object({ title: z.string(), text: z.string().default(""), under: z.string().optional(), tone, steps: z.array(step).min(1) }).strict())
    .min(1),
  back: z.string().optional(),
});

/** A staircase: each step higher than the last. */
const stairs = base.extend({ kind: z.literal("stairs"), up: z.string(), along: z.string(), steps: z.array(step).min(2) });

/** A pull request's checks panel. */
const checks = base.extend({
  kind: z.literal("checks"),
  checks: z.array(z.object({ name: z.string(), pass: z.boolean(), means: z.string(), build: z.string() }).strict()).min(1),
  verdict: z.string(),
  text: z.string().default(""),
});

/** What each group tells you, you in the middle, and what you give back. */
const signals = base.extend({
  kind: z.literal("signals"),
  left: z.string(),
  right: z.string(),
  you: z.string(),
  rows: z
    .array(z.object({ symbol: z.string(), who: z.string(), says: z.string(), gives: z.string(), text: z.string() }).strict())
    .min(1),
});

/** Cards with a symbol, two or more to a row. */
const cards = base.extend({
  kind: z.literal("cards"),
  columns: z.number().int().min(2).max(5).default(2),
  cards: z
    .array(
      z
        .object({
          symbol: z.string(),
          title: z.string(),
          text: z.string(),
          label: z.string().optional(),
          more: z.string().optional(),
          /** The card's source as an IEEE reference, for the sources list on /about. Not shown on the card. */
          cite: z.string().optional(),
        })
        .strict(),
    )
    .min(1),
});

/** Say this, not that: pairs of speech bubbles. */
const swap = base.extend({
  kind: z.literal("swap"),
  left: z.string(),
  right: z.string(),
  rows: z.array(z.object({ not: z.string(), but: z.string() }).strict()).min(1),
});

export const figure = z.discriminatedUnion("kind", [
  art.strict(),
  road.strict(),
  stairs.strict(),
  checks.strict(),
  signals.strict(),
  cards.strict(),
  swap.strict(),
]);

export type Figure = z.infer<typeof figure>;
