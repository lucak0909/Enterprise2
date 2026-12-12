# 14. Economics: Town Builder

Read `docs/topic-page-guide.md` first. It has the rules, the skills to use and the checks.

| | |
|---|---|
| World | Geneva (not-for-profit) |
| Page | `/not-for-profit/economics-and-sustainability` |
| Author | Eoin |
| Files | `content/not-for-profit/economics-and-sustainability/` |
| Game | `town-builder` (own rules) |

## What the player should learn

A charity's money isn't all the same. A restricted grant can't pay for everything, and reserves are what
get you through a shock.

## The game

CivicCode's budget is a small lakeside town at night. Money keeps the lights on. It replaces the sliders in
`components/interactive/MissionRunwaySim.tsx`. All the maths, events and responses stay in
`lib/sim/mission.ts`, which you use and don't edit.

Change `interactive/mission-runway.yaml` to `device: town-builder` with `data: {}`, keeping its id and title.

| Budget line | Part of town |
|---|---|
| Development | The workshop quarter |
| Infrastructure and security | The power station and street lights |
| Accessibility and localisation | The community centre, with ramps and signs |
| Fundraising and administration | The town hall |
| Reserve | The water tower: its level is the months of reserves |

1. **Set the budget.** Use a labelled slider or plus and minus buttons for each line. Buildings grow,
   shrink and go dark as you change them. Show mission delivery, service risk and months of reserves in
   words and numbers.
2. **The locked pipe.** The €30,000 grant arrives by its own pipe, painted a different colour, with a
   padlock. It only runs to the community centre. Trying to send it anywhere else is refused, using the
   old simulator's explanation.
3. **The year's events.** Each of the four arrives as a scene in the town: fewer donations, higher hosting
   prices, the security incident, the council's contract. Pick a response, read the feedback, then
   adjust the budget and watch the lights.
4. **Year end.** The town as you leave it, with the results and warnings in words, and "Run another year".

Keep every event, response, warning and result of the old simulator. This is a planning tool with a view,
so keep the numbers easy to read and the town calm.

**Leave Last Bus alone.** It stays on its own page, and the two links to it in `content.md` stay as they are.

**Draw:** the town in layers, each quarter at three sizes, lit and dark; the pipes and padlock; the water tower;
the lake and mountains behind.

## The page

- Opening picture: the town at dusk with half its lights on.
- Good candidates for figures: restricted and unrestricted money as `cards`. It has two tables: turn one
  into a figure if it fits, and keep the budget figures as a table.
