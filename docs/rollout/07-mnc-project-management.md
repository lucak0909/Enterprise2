# 7. MNC project management: Too Many Cooks

Read `docs/topic-page-guide.md` first. It has the rules, the skills to use and the checks.

| | |
|---|---|
| World | Zurich (multinational) |
| Page | `/mnc/project-management` |
| Author | Peter |
| Files | `content/mnc/project-management/` |
| Game | `too-many-cooks` (own rules) |

## What the player should learn

When the date is fixed and you're behind, cutting scope is usually the honest answer. Adding people to a
late project makes it later (Brooks's law).

## The game

Peter's login-page exercise, run as a restaurant kitchen. The order tickets are software: the dishes are
"Email login" and "Google sign-in". Nothing is written yet, so you write
`interactive/too-many-cooks.yaml` (`device: too-many-cooks`, with `data`). Add `draft_by: claude`.

**The set-up** comes from the exercise: one week left, about three weeks of work, and the date can't move.
That's five turns, one per working day, with a team of four.

**Each day, pick one move:**

| Move | What you see | What it costs (from the page) |
|---|---|---|
| Cook on | Steady work | Nothing, but you're behind |
| Cut a dish | "Google sign-in" moves to the next release | One feature arrives later |
| Add two cooks | The newcomers stand about, and two of the team stop to show them round | Onboarding time, and more pairs |
| Rush | Faster, messier, plates cracked | Quality and testing: bugs in a login page are a security risk |
| Ask to move the date | The manager says no | The date can't move, so it costs you a day's trust and nothing changes |

**Brooks's law has to be visible.** Draw a line between every pair of cooks. Show the count with Peter's
formula, n(n−1)/2: 4 people is 6 pairs, 6 is 15, 8 is 28. More lines, more bumping into each other.

**The numbers** go in `logic.ts` with tests, and the game says it's a simplified model:

- Work is in person-days: 60 in total (three weeks for four people), 18 for email login and 42 for Google
  sign-in. Until you cut a dish, the team splits its time evenly between the two.
- The team cooks every day, whatever you pick. A cut, new cooks or a rush counts from that same day.
- Each cook does 1 a day. A new cook does 0 for their first two days, and takes one existing cook away from
  their work while they learn. Above 6 pairs, every extra pair costs the team 0.1 a day.
- Rushing gives 1.5 times the work that day, and adds 1 to "bugs on the plate".
- Tests must show that cutting on day 1 or 2 finishes email login cleanly, cutting on day 3 is too late
  without a rush, adding two cooks on day 1 gets less done by Friday than adding none, and no mix of
  moves ships both dishes.

**Endings:** on time with a smaller menu; on time but unsafe; late. Use Peter's answers A, B and C for the
explanations, word for word. Then invite the player to try another way, and show their runs side by side.

Keep it a professional kitchen under pressure, not a children's cooking game.

**Draw:** a Zurich hotel kitchen, cooks (up to eight), ticket rail, stove, plates, a wall calendar for
Monday to Friday, the manager at the pass.

## The page

- The text has lost its formatting: "1. The iron triangle..." should be a heading, the "•" lines a
  list, the A/B/C options and resources separate lines. Fix the markup and keep the words.
- Opening picture: the iron triangle, with quality in the middle.
- Good candidates for figures: the four options when you're behind as `cards`; the team-of-4, 8 and 16
  pairs as an `art` diagram; HealthCare.gov's four causes as `cards`.
