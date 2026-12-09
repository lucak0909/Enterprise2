/**
 * Typed answers for worked exercises. A question in content.md carries its answer in a marker:
 *
 *   1. What percentage do the SAFE investors own? <span data-answer="10" data-unit="%"></span>
 *   2. What is the post-money valuation? <span data-answer="25000000" data-unit="$"></span>
 *   5. Alive or dead? <span data-answer="Default Alive" data-choices="Default Alive|Default Dead"></span>
 *
 * Article.tsx turns each marker into an answer box (components/AnswerCheck.tsx).
 */

export type Unit = "%" | "$" | "";

export interface AnswerSpec {
  answer: string;
  unit: Unit;
  /** Set for pick-one questions: the options to show as buttons. */
  choices?: string[];
  /** How to show the answer when revealing it, e.g. "$25,000,000". */
  display?: string;
}

const SCALE: Record<string, number> = { k: 1e3, m: 1e6, mn: 1e6, million: 1e6, b: 1e9, bn: 1e9, billion: 1e9 };

/** Reads a typed number: "31.5", "31.5%", "$25M", "25,000,000", "€2.5 million". Null if it isn't one. */
export function parseNumber(raw: string): number | null {
  const s = raw.trim().toLowerCase().replace(/[$€£,\s]/g, "").replace(/%$/, "");
  const m = /^(-?\d*\.?\d+)([a-z]*)$/.exec(s);
  if (!m) return null;
  const scale = m[2] ? SCALE[m[2]] : 1;
  if (scale === undefined) return null;
  return Number(m[1]) * scale;
}

/** Whether a typed answer matches. Percentages allow ±0.05 points; money allows 0.5%. */
export function isCorrect(raw: string, spec: AnswerSpec): boolean {
  if (spec.choices) return raw.trim().toLowerCase() === spec.answer.trim().toLowerCase();
  const want = Number(spec.answer);
  let got = parseNumber(raw);
  if (got === null || Number.isNaN(want)) return false;
  if (spec.unit === "%") {
    // "0.315" for 31.5%: someone answered as a fraction.
    if (want > 1 && got > 0 && got <= 1 && !/%/.test(raw)) got *= 100;
    return Math.abs(got - want) <= 0.05;
  }
  return Math.abs(got - want) <= Math.abs(want) * 0.005;
}

/** The answer as a reader would write it. */
export function showAnswer(spec: AnswerSpec): string {
  if (spec.display) return spec.display;
  if (spec.choices) return spec.answer;
  const n = Number(spec.answer);
  if (spec.unit === "%") return `${n}%`;
  if (spec.unit === "$") return `$${n.toLocaleString("en-IE")}`;
  return n.toLocaleString("en-IE");
}

/** Reads a marker element's data attributes. Null when it has no answer. */
export function readSpec(el: HTMLElement): AnswerSpec | null {
  const { answer, unit, choices, display } = el.dataset;
  if (!answer) return null;
  return {
    answer,
    unit: unit === "%" || unit === "$" ? unit : "",
    choices: choices ? choices.split("|").map((c) => c.trim()).filter(Boolean) : undefined,
    display: display || undefined,
  };
}
