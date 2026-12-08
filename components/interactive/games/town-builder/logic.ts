// The Town Builder's rules: how a budget from lib/sim/mission.ts looks as a town, and the order of the
// year. All the money maths (results, warnings, events) stays in lib/sim/mission.ts.

import { CATEGORIES, EVENTS, START, evaluate, type Budget, type BudgetResult, type Category } from "../../../../lib/sim/mission";

/** The same range and step as the old simulator's sliders. */
export const MAX = 60_000;
export const STEP = 1_000;
/** The water tower's tank: 2 art pixels a month of reserves, full at 7 months. */
export const TANK_ROWS = 14;

export type Size = 0 | 1 | 2;
export interface Quarter {
  size: Size;
  lit: boolean;
}
export interface Town {
  development: Quarter;
  infrastructure: Quarter;
  accessibility: Quarter;
  fundraising: Quarter;
  lights: "on" | "half" | "off";
  /** Rows of water in the tank, 0 to TANK_ROWS. */
  water: number;
}

const sized = (n: number, small: number, large: number): Size => (n < small ? 0 : n < large ? 1 : 2);

export function setLine(b: Budget, c: Category, n: number): Budget {
  const v = Math.min(MAX, Math.max(0, Math.round(n / STEP) * STEP));
  return { ...b, allocation: { ...b.allocation, [c]: v } };
}

/** The town for a budget. Buildings go dark exactly where lib/sim/mission.ts raises a warning. */
export function townOf(b: Budget, r: BudgetResult = evaluate(b)): Town {
  const a = b.allocation;
  const gap = 15_000 + b.infrastructureUplift - a.infrastructure;
  const months = r.closingReserve < 0 ? 0 : r.monthsOfReserves;
  return {
    development: { size: sized(a.development, 20_000, 30_000), lit: a.development >= 10_000 },
    infrastructure: { size: sized(a.infrastructure, 15_000, 25_000), lit: gap <= 5_000 },
    accessibility: { size: sized(r.accessibilityTotal, 45_000, 55_000), lit: true },
    fundraising: { size: sized(a.fundraising, 10_000, 20_000), lit: a.fundraising >= 5_000 },
    lights: gap <= 0 ? "on" : gap <= 5_000 ? "half" : "off",
    water: Number.isFinite(months) ? Math.min(TANK_ROWS, Math.round(months * 2)) : TANK_ROWS,
  };
}

export const PLACE_NAMES: Record<Category, string> = {
  development: "The workshop quarter",
  infrastructure: "The power station and street lights",
  accessibility: "The community centre",
  fundraising: "The town hall",
};

const SIZE_WORDS = ["small", "a good size", "large"] as const;

/** The picture in words, for screen readers and anyone who can't make out the art. */
export function describe(t: Town, months: number): string {
  const q = (c: Category) => `${PLACE_NAMES[c]} is ${SIZE_WORDS[t[c].size]} and ${t[c].lit ? "lit" : "dark"}.`;
  const lights = { on: "Every street light is on.", half: "Half the street lights are on.", off: "The street lights are off." }[t.lights];
  const tank = t.water === 0 ? "The water tower is empty." : `The water tower holds ${Number.isFinite(months) ? months.toFixed(1) : "many"} months of reserves.`;
  return [...CATEGORIES.map(q), lights, tank, "The grant's own pipe, with its padlock, runs only to the community centre."].join(" ");
}

/** The grant only ever goes to accessibility and localisation. */
export const grantCanGo = (c: Category) => c === "accessibility";

// ---------- the year ----------
export type Phase = { kind: "plan" } | { kind: "event"; index: number } | { kind: "end" };
export interface Year {
  budget: Budget;
  phase: Phase;
  /** The response picked for each event, by event id. */
  responses: Record<string, string>;
}

export const newYear = (): Year => ({ budget: START, phase: { kind: "plan" }, responses: {} });

/** Starts the year: the first event arrives and changes the budget, as the old scenario card did. */
export function openYear(y: Year): Year {
  return { ...y, phase: { kind: "event", index: 0 }, budget: EVENTS[0]!.apply(y.budget) };
}

export function respond(y: Year, responseId: string): Year {
  if (y.phase.kind !== "event") return y;
  const e = EVENTS[y.phase.index]!;
  if (!e.responses.some((r) => r.id === responseId)) return y;
  return { ...y, responses: { ...y.responses, [e.id]: responseId } };
}

/** On to the next event (once this one has a response), or to the year's end after the last. */
export function next(y: Year): Year {
  if (y.phase.kind !== "event") return y;
  const e = EVENTS[y.phase.index]!;
  if (!y.responses[e.id]) return y;
  const i = y.phase.index + 1;
  if (i >= EVENTS.length) return { ...y, phase: { kind: "end" } };
  return { ...y, phase: { kind: "event", index: i }, budget: EVENTS[i]!.apply(y.budget) };
}

export const unallocated = (b: Budget) =>
  b.unrestrictedIncome - CATEGORIES.reduce((s, c) => s + b.allocation[c], 0) - b.oneOffCosts;
