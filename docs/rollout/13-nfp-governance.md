# 13. Not-for-profit governance: Harbour Tower Defence

Read `docs/topic-page-guide.md` first. It has the rules, the skills to use and the checks.

| | |
|---|---|
| World | Geneva (not-for-profit) |
| Page | `/not-for-profit/corruption-and-governance` |
| Author | Rosie |
| Files | `content/not-for-profit/corruption-and-governance/` |
| Game | `harbour-defence` (own rules) |

## What the player should learn

A small budget can cover a lot if each control matches a real risk. An annual audit comes too late to stop
anything.

## The game

Harbour Light is the charity, so defend the harbour. Spend 10 points on controls along the pier, then
watch the year's five incidents sail in. It replaces `components/interactive/ProtectTheCharityGame.tsx`.
Keep all the words and rules in `components/interactive/protectTheCharity.data.ts`, and import them from
there. Its tests must still pass.

Change `interactive/protect-the-charity.yaml` to `device: harbour-defence` with `data: {}`, keeping its id and
title. Keep the old game's other text too.

1. **Build.** Eight plots on the pier, one per control, each with its full name and cost. Pick one to
   build it, and again to remove it and get the points back. Ones you can't afford say why.

   | Control | Building |
   |---|---|
   | Two-person approval | A gate with two keyholes |
   | Card statement check | A clerk's kiosk |
   | Conflicts register | A harbour office with a big ledger |
   | Gifts log | A customs table |
   | Reporting channel | A signal bell |
   | Bank-detail check | A scanner arch |
   | Donor data access | A vault |
   | External audit | A lighthouse that only lights up after the year ends |

2. **Start the year.** Five boats come in one at a time, when the player presses the button. The incident's
   full text appears, then the first building that catches it lights up and stops the boat, or the boat
   slips past into the harbour. Say which controls would have caught it.
3. **Year end.** The lighthouse comes on, too late, with the audit note. Then the results, the cheapest set
   that catches all five, and "Try a different plan".

No waves, no speed, no shooting. Choosing well is the whole game. The boats are ordinary boats, because
the people in these incidents look ordinary.

**Draw:** the pier and harbour at dusk, eight buildings (unbuilt, built, lit), five different boats, the Jet
d'Eau in the distance.

## The page

- Leave the Quick check quiz exactly as it is.
- Opening picture: a small harbour with one lit window.
- Good candidates for figures: the fraud triangle redrawn as an `art` figure, with every label; the Console
  findings as `cards`. Keep the "Which controls" table as a table.
