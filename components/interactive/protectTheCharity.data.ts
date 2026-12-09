/**
 * "Protect the charity" (not-for-profit / Corruption & Governance, Interactive Element section).
 *
 * The controls, costs, incidents and catch rules came word-for-word from the reading
 * version of the exercise that used to sit in
 * content/not-for-profit/corruption-and-governance/content.md. That text has gone,
 * so this file is now the source: edit the wording here, and keep
 * test/protectTheCharity.test.ts in step.
 */

export const BUDGET = 10;

export type ControlId =
  | "two-person-approval"
  | "card-statement-check"
  | "conflicts-register"
  | "gifts-log"
  | "reporting-channel"
  | "bank-detail-check"
  | "donor-data-access"
  | "external-audit";

export type Control = {
  id: ControlId;
  /** The control, as the reader sees it. */
  label: string;
  cost: number;
};

export const CONTROLS: readonly Control[] = [
  { id: "two-person-approval", label: "Two-person approval for payments over €2,000", cost: 3 },
  { id: "card-statement-check", label: "Monthly card statements checked by someone other than the cardholder", cost: 2 },
  { id: "conflicts-register", label: "A conflicts-of-interest register, checked when a new supplier is added", cost: 2 },
  { id: "gifts-log", label: "A gifts and hospitality log", cost: 1 },
  { id: "reporting-channel", label: "A confidential reporting channel for staff (required by law at 50 or more employees)", cost: 2 },
  { id: "bank-detail-check", label: "An automatic check that supplier bank details don't match staff records", cost: 2 },
  { id: "donor-data-access", label: "Role-based access to donor data, reviewed every quarter", cost: 3 },
  { id: "external-audit", label: "An annual external audit", cost: 3 },
];

export type Catcher = {
  control: ControlId;
  /** How the "Caught by" column names this control. */
  name: string;
};

export type Incident = {
  /** The incident, in full. */
  text: string;
  /** Short name for the results list. */
  short: string;
  /** Every control that catches it, in words. */
  caughtBy: string;
  /** The same controls, in the same order. */
  catchers: readonly Catcher[];
};

export const INCIDENTS: readonly Incident[] = [
  {
    text: "The CEO's family uses charity credit cards for personal shopping.",
    short: "Family card spending",
    caughtBy: "Monthly card statement check, or a colleague using the reporting channel",
    catchers: [
      { control: "card-statement-check", name: "Monthly card statement check" },
      { control: "reporting-channel", name: "a colleague using the reporting channel" },
    ],
  },
  {
    text: "The finance officer sets up a fake supplier, paid into their own bank account, and pays it invoices of €2,500.",
    short: "Fake supplier",
    caughtBy: "Supplier bank-detail check, or two-person approval",
    catchers: [
      { control: "bank-detail-check", name: "Supplier bank-detail check" },
      { control: "two-person-approval", name: "two-person approval" },
    ],
  },
  {
    text: "Someone offers a fundraising assistant cash for a copy of the donor list.",
    short: "Bribe for the donor list",
    caughtBy: "Role-based access to donor data, or a colleague using the reporting channel",
    catchers: [
      { control: "donor-data-access", name: "Role-based access to donor data" },
      { control: "reporting-channel", name: "a colleague using the reporting channel" },
    ],
  },
  {
    text: "A trustee's company wins the IT contract without declaring the trustee's interest.",
    short: "Trustee's undeclared interest",
    caughtBy: "Conflicts-of-interest register",
    catchers: [{ control: "conflicts-register", name: "Conflicts-of-interest register" }],
  },
  {
    text: "A database vendor offers the staff member choosing a new system a free trip to a conference abroad.",
    short: "Vendor's free trip",
    caughtBy: "Gifts and hospitality log, or a colleague using the reporting channel",
    catchers: [
      { control: "gifts-log", name: "Gifts and hospitality log" },
      { control: "reporting-channel", name: "a colleague using the reporting channel" },
    ],
  },
];

/** Why the audit catches nothing in time. */
export const AUDIT_NOTE =
  "The annual audit catches none of these in time: it reviews the accounts after the year has ended, so it can't stop a problem while it's happening.";

/** The cheapest set of controls that catches all five incidents. */
export const CHEAPEST_FULL: readonly ControlId[] = ["reporting-channel", "bank-detail-check", "conflicts-register"];
export const CHEAPEST_FULL_NAMES = "the reporting channel, the bank-detail check and the conflicts register";

const byId = new Map(CONTROLS.map((c) => [c.id, c]));

export function control(id: ControlId): Control {
  const c = byId.get(id);
  if (!c) throw new Error(`Unknown control: ${id}`);
  return c;
}

export function cost(picks: Iterable<ControlId>): number {
  let total = 0;
  for (const id of new Set(picks)) total += control(id).cost;
  return total;
}

export function pointsLeft(picks: Iterable<ControlId>): number {
  return BUDGET - cost(picks);
}

/** A control can be ticked if it's already ticked or its cost fits in what's left. */
export function canAfford(picks: readonly ControlId[], id: ControlId): boolean {
  return picks.includes(id) || control(id).cost <= pointsLeft(picks);
}

export type IncidentResult = {
  incident: Incident;
  caught: boolean;
  /** The first of the player's controls that caught it, if any. */
  caughtWith?: Catcher;
};

export function playYear(picks: readonly ControlId[]): IncidentResult[] {
  return INCIDENTS.map((incident) => {
    const caughtWith = incident.catchers.find((c) => picks.includes(c.control));
    return { incident, caught: caughtWith !== undefined, caughtWith };
  });
}

export function caughtCount(picks: readonly ControlId[]): number {
  return playYear(picks).filter((r) => r.caught).length;
}

/** Caught all five, for the cheapest possible cost. */
export function isPerfect(picks: readonly ControlId[]): boolean {
  return caughtCount(picks) === INCIDENTS.length && cost(picks) === cost(CHEAPEST_FULL);
}

// ---------- Words on the game's screens ----------
// The first ones came from the old checklist game (ProtectTheCharityGame.tsx). Harbour Tower Defence
// (components/interactive/games/harbour-defence) reads all of them from here.

export const INTRO = `You are the only software engineer at Harbour Light, a fictional Dublin charity with 30 staff. The board gives you ${BUDGET} points to spend on controls for the coming year. They cost 18 in total, so choose carefully.`;

export const pointsWord = (n: number) => `${n} ${n === 1 ? "point" : "points"}`;

/** Why a control can't be bought. */
export const cantAfford = (c: Control, left: number) => `Can't afford: costs ${c.cost}, you have ${left} left.`;

export const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** What the player hears about one incident, caught or not. */
export function incidentLine(r: IncidentResult): string {
  if (!r.caughtWith) return `Would have been caught by: ${lowerFirst(r.incident.caughtBy)}.`;
  const name = lowerFirst(r.caughtWith.name);
  // "a colleague using the reporting channel" is already a person, not one of "your" controls.
  return name.startsWith("a ") ? `Caught by ${name}.` : `Caught by your ${name}.`;
}

/** The verdict on a whole year. */
export function scoreMessage(picks: readonly ControlId[]): string {
  const caught = caughtCount(picks);
  const total = INCIDENTS.length;
  if (isPerfect(picks)) return "A clean year. Three small controls did all the work.";
  if (caught === total) return `You caught everything, but spent ${cost(picks)} points doing it.`;
  if (caught >= 3) return `${total - caught === 1 ? "One incident" : "Two incidents"} got through. Look at which controls would have caught them.`;
  return "Most of the year's incidents went unnoticed. Look at which controls would have caught them.";
}

export const cheapestLine = () => `The cheapest way to catch all five is ${CHEAPEST_FULL_NAMES}: ${cost(CHEAPEST_FULL)} points.`;

// ---------- Harbour Tower Defence: the harbour (drafted by Claude) ----------

/** The building that stands for each control on the pier. */
export const BUILDINGS: Record<ControlId, string> = {
  "two-person-approval": "A gate with two keyholes",
  "card-statement-check": "A clerk's kiosk",
  "conflicts-register": "A harbour office with a big ledger",
  "gifts-log": "A customs table",
  "reporting-channel": "A signal bell",
  "bank-detail-check": "A scanner arch",
  "donor-data-access": "A vault",
  "external-audit": "A lighthouse that only lights up after the year ends",
};

/**
 * The plots along the pier, from the harbour wall out to open water. Boats come in from the open
 * water, so the first building a boat passes that can catch it is the one playYear names.
 */
export const PIER: readonly ControlId[] = [
  "reporting-channel",
  "conflicts-register",
  "gifts-log",
  "donor-data-access",
  "card-statement-check",
  "two-person-approval",
  "bank-detail-check",
  "external-audit",
];

/** The first of the player's buildings a boat passes, coming in from open water, that catches it. */
export function firstOnPier(picks: readonly ControlId[], incident: Incident): ControlId | undefined {
  const catchers = new Set(incident.catchers.map((c) => c.control));
  return [...PIER].reverse().find((id) => picks.includes(id) && catchers.has(id));
}

/** One ordinary boat per incident, in the same order. */
export const BOATS = [
  { sprite: "cruiser", name: "a green cabin cruiser" },
  { sprite: "launch", name: "a white motor launch" },
  { sprite: "rowing", name: "a rowing boat with an outboard" },
  { sprite: "fishing", name: "a red fishing boat" },
  { sprite: "sailboat", name: "a sailing dinghy" },
] as const;

export const BUILD_HINT = "Pick a plot to build it. Pick it again to remove it and get the points back.";
export const SLIPPED = "It slipped past the pier into the harbour.";
export const LIGHTHOUSE_ON = "The lighthouse comes on, too late.";
export const NO_LIGHTHOUSE = "No lighthouse on the pier this year.";
