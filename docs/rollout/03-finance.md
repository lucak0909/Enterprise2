# 3. Finance: Snowboard Run

Read `docs/topic-page-guide.md` first. It has the rules, the skills to use and the checks.

| | |
|---|---|
| World | San Francisco (founder) |
| Page | `/founder/finance-valuation` |
| Author | Nathan |
| Files | `content/founder/finance-valuation/` |
| Game | `snowboard-run` (own rules) |

## What the player should learn

Whether a startup is "default alive" depends on burn, margin and growth together, and every round of
funding costs you ownership.

## The game

Your cash is the snow under your board. Ride 36 months of it and see whether you reach the lift or run out
of mountain. It replaces the sliders in `components/interactive/RunwayDilutionSim.tsx`. All the maths
stays in `lib/sim/finance.ts`, which you use and don't edit.

Change `interactive/runway-dilution.yaml` to `device: snowboard-run` with `data: {}`, keeping its id and
title.

1. **The lodge: raise money.** Set the funding inputs. Your board's deck is the cap table: coloured bands
   for founders, SAFE investors, option pool and Series A, sized by `capTable()`, with the percentages
   and each founder's stake in words.
2. **The slope: set the run.** Set starting cash, burn, starting MRR, margin and growth. The mountain
   redraws as you change them: its height each month is the cash from `runway()`. The rocks at the bottom
   are $0.
3. **Ride.** Press "Drop in". The rider follows the line month by month, with cash and gross profit
   shown. A flag marks the breakeven month, where the slope turns upwards. If cash hits zero, the rider
   stops at the rocks and the month is named. Add "Next month" and "Skip to the end" buttons.
4. **The verdict.** Default Alive or Default Dead, the month, and the cash left. Then "Change the plan"
   goes back with the numbers kept, because trying again is how this one teaches.
5. **The long view.** Keep the year-10 valuation inputs and curve from the old version as a lookout point
   after the ride.

Keep every input, range, result and sentence of the old simulator. Start with its default values, and add
a button that loads the page's NexusAI runway check if the old one doesn't have it ($5.2M cash, $350k
costs, $100k gross profit, 12% growth), which must come out Default Alive. Use real sliders with labels.
The rest of the story must also make sense as numbers for someone who can't see the mountain.

**Draw:** a snowy Sierra mountain at sunrise, the lodge, rider (carving, cheering, stopped), flags, pines,
rocks, a chairlift. Draw the slope itself from the numbers with SVG or canvas in stepped pixels.

## The page

- Opening picture: a rider at the top of a long run, looking down.
- Good candidates for figures: funding stages as a `road` or `stairs`; the exercise's two funding stages
  as `cards`. Leave all the formulas as they are.
