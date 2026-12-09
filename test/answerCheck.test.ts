import { describe, expect, it } from "vitest";
import { isCorrect, parseNumber, showAnswer, type AnswerSpec } from "../lib/answerCheck";

const pct = (answer: string): AnswerSpec => ({ answer, unit: "%" });
const usd = (answer: string, display?: string): AnswerSpec => ({ answer, unit: "$", display });

describe("parseNumber", () => {
  it("reads plain numbers, commas, currency and scale words", () => {
    expect(parseNumber("31.5")).toBe(31.5);
    expect(parseNumber("31.5%")).toBe(31.5);
    expect(parseNumber("$25,000,000")).toBe(25_000_000);
    expect(parseNumber("$25M")).toBe(25_000_000);
    expect(parseNumber("25 million")).toBe(25_000_000);
    expect(parseNumber("€2.5bn")).toBe(2_500_000_000);
  });
  it("rejects words and unknown suffixes", () => {
    expect(parseNumber("about ten")).toBeNull();
    expect(parseNumber("10x")).toBeNull();
    expect(parseNumber("")).toBeNull();
  });
});

describe("isCorrect", () => {
  it("accepts percentages with or without the sign, and as a fraction", () => {
    expect(isCorrect("31.5", pct("31.5"))).toBe(true);
    expect(isCorrect("31.5%", pct("31.5"))).toBe(true);
    expect(isCorrect("0.315", pct("31.5"))).toBe(true);
    expect(isCorrect("30", pct("31.5"))).toBe(false);
    expect(isCorrect("10", pct("10"))).toBe(true);
  });
  it("accepts money written any common way, within half a percent", () => {
    const spec = usd("25000000");
    for (const s of ["25000000", "$25,000,000", "25M", "$25m", "25 million"]) expect(isCorrect(s, spec)).toBe(true);
    expect(isCorrect("20M", spec)).toBe(false);
  });
  it("matches pick-one answers by text", () => {
    const spec: AnswerSpec = { answer: "Default Alive", unit: "", choices: ["Default Alive", "Default Dead"] };
    expect(isCorrect("Default Alive", spec)).toBe(true);
    expect(isCorrect("Default Dead", spec)).toBe(false);
  });
});

describe("showAnswer", () => {
  it("writes the answer the way the page does", () => {
    expect(showAnswer(pct("31.5"))).toBe("31.5%");
    expect(showAnswer(usd("25000000", "$25,000,000"))).toBe("$25,000,000");
  });
});
