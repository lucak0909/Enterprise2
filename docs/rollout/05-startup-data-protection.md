# 5. Startup data protection: Ghost Hunt

Read `docs/topic-page-guide.md` first. It has the rules, the skills to use and the checks.

| | |
|---|---|
| World | Dublin (startup) |
| Page | `/startup/data-protection` |
| Author | Luca |
| Files | `content/startup/data-protection/` |
| Game | `ghost-hunt` (story) |

## What the player should learn

Data protection mistakes hide in ordinary screens and code. Some things that look scary are fine.

## The game

A top-down maze with the feel of a classic arcade dot-muncher. It's midnight in a Dublin startup's office.
You walk the corridors with a torch, picking up dots of stray data and catching the six ghosts that
haunt the screens. It plays `interactive/spot-the-mistake.yaml`: add `device: ghost-hunt` and change
nothing else in it.

1. **Move** one tile at a time with the arrow keys, by tapping a neighbouring tile, or with an on-screen
   pad. Ghosts move one tile each time you do, and stand still when you do. Nothing is timed, and a
   ghost can't hurt you.
2. **Catch a ghost** by stepping next to it. Whichever one you catch opens the next scene: a monitor
   shows the form, log line or code, in real monospace text.
3. **Decide.** The two answers are the author's: "Data protection problem" traps the ghost, and "Looks
   fine" lets it go. Then his feedback appears.
   - Right about a problem: the ghost goes in the trap.
   - Right that it's fine: it turns out to be a harmless one, and drifts off.
   - Wrong: it slips away through the wall. The feedback still explains why.
4. **Result.** The office lights come on, with the score, the ending, and the six screens listed with
   what each one was.

- Always offer "Go to the nearest ghost", so nobody has to steer to play.
- The dots are only for fun, and aren't scored.
- **Keep it original.** No yellow circle with a mouth, no set of four red, pink, cyan and orange ghosts, no
  skirted ghost shape, and your own maze. Ours is an engineer with a torch, and the ghosts are wisps made
  of browser windows, cookies and envelopes.

**Draw:** floor and wall tiles in night blues and Dublin green, desks, glowing screens, the engineer in four
directions, six wisps with two frames, a trap.

## The page

- Opening picture: an empty office at night, with one screen glowing and something in it.
- Good candidates for figures: the engineering responsibilities as `checks` or `cards`; privacy by
  design's three principles as `cards`.
