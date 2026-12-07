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
