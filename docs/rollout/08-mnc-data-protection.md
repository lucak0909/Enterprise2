# 8. MNC data protection: Defuse the Device

Read `docs/topic-page-guide.md` first. It has the rules, the skills to use and the checks.

| | |
|---|---|
| World | Zurich (multinational) |
| Page | `/mnc/data-protection-and-compliance` |
| Author | Sarah |
| Files | `content/mnc/data-protection-and-compliance/` |
| Game | `defuse-the-device` (story) |

## What the player should learn

Once the company knows about a breach, the 72-hour clock is running. Report it, find out what was accessed
and notify in time.

## The game

A sealed incident case sits on your desk with a clock on the lid reading 72:00. It has three modules, one
for each of Sarah's decisions. Make the right call and the module goes safe. It isn't built yet: make
`interactive/72-hour-clock.yaml` from "The 72-Hour Clock" in `content.md`, titled "The 72-Hour Clock",
with `device: defuse-the-device`.

| Module | Looks like | Sarah's decision |
|---|---|---|
| 1 | A phone, a chat window and a quiet "fix" switch | What do you do first? |
| 2 | A log screen with three cables | What to check first |
| 3 | A hotline to the DPC | Notify the DPC? |

1. **Read the module,** then cut one of three wires. Each wire is a real button with Sarah's option on it.
2. **See what happens.** Right: a green light, and her explanation. Wrong: a warning light and a buzz of
   the case, then the same explanation. The player carries on either way, and the module stays amber.
3. **The clock shows story time only.** It reads 72:00 on Tuesday at 10:00, and 25:00 at decision 3
   (Thursday 09:00, 47 hours in). It jumps between modules and never ticks while someone is reading.
   Those are the only times in her text, so don't invent others.
4. **Result:** the case opens on a timeline of what you did, from Tuesday 10:00 to the Friday 10:00
   deadline, with the modules you got right.

Don't invent consequences. Her outcome notes are the feedback for every option in that decision.

**Keep it a piece of incident kit, not a bomb:** no explosives, fuses or explosions. Getting it wrong trips an
alarm light. The tension comes from the clock on the lid.

**Draw:** the case closed and open, three modules, wires whole and cut, lights, big clock digits, a desk in a
Zurich office at night.

## The page

- Opening picture: an open storage bucket, spilling papers.
- Good candidates for figures: Meta's two fines as `cards`; lawful bases as `cards`; the Article 5 table
  as `cards`, or left as a table. Keep the sign-up form exercise as it is.
