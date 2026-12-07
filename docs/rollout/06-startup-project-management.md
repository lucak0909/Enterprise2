# 6. Startup project management: Six-Lap Grand Prix

Read `docs/topic-page-guide.md` first. It has the rules, the skills to use and the checks.

| | |
|---|---|
| World | Dublin (startup) |
| Page | `/startup/project-management` |
| Author | Patrick |
| Files | `content/startup/project-management/` |
| Game | `six-lap-grand-prix` (story) |

## What the player should learn

Six weeks is a fixed budget. Choose what's worth it, limit what's in progress, and cut scope before you
move the date.

## The game

Patrick's game is already written as a race, so now it looks like one. It plays
`interactive/six-week-bet.yaml`: add `device: six-lap-grand-prix` and change nothing else in it.

1. **Cool-down.** The pit garage at night. The four choices are a phone, a pair of wellies, a laptop and
   the garage door.
2. **The betting table is your trailer:** 18 slots, one per person-week. Each pitch is a crate as long
   as its effort, labelled with its name, effort and RICE score. Tap a crate to load it. What no longer
   fits is greyed out, with the reason. "Lock the plan" shuts the doors. The engine does the rules
   (`pick`, `requires`, `skip`).
3. **Six laps.** The player's own kart (`components/KartSprite.tsx`, with their saved colours) drives a
   lap between scenes, then stops for the next event: pit radio, a call from the stands, a warning
   light. Some laps have more than one possible scene, so take the lap number from the scene's `stage`.
4. **The dashboard** shows the four meters: value, person-weeks, runway and tech debt. Tech debt also
   shows as smoke from the kart.
5. **Podium** for gold, silver or bronze, with the full scorecard.

Driving between laps is a two-second cutscene with a skip button, not a driving game. The decisions are
the game. There is a lot of text in this one, so test the longest scenes at 390px early.

**Draw:** the garage, trailer and crates, a circuit through Irish farmland (dairy cows, a milking parlour,
a co-op), pit wall, three engineers and the CTO, start lights, podium.

## The page

- Opening picture: the kart on the grid with a trailer of crates.
- It has two Mermaid diagrams. Redraw them as figures where a kind fits and every label survives. Leave
  the RICE table in the exercise as a table, because readers compare its rows.
