# Topic page guide

How to give a topic page the same look as `/startup/commercialisation`, and build its game. Each page
has a brief in `docs/rollout/`. Do one page per session, start to finish.

`CLAUDE.md` still applies in full. This guide says how to apply it to these pages.

## The rules that matter most

1. **Never change the author's words.** Restyle them: turn tables, lists and diagrams into figures,
   but keep every sentence, number, link and source exactly as written. Don't rewrite, shorten,
   correct or add to the text. If something looks wrong, say so in the PR and leave it.
   - Allowed: markup (a line that is clearly a heading becomes a `###`, loose lines become a list),
     and moving a table's cells into a figure.
   - The details at the top of `content.md` (title, author, `ai_use`) are the author's too.
   - `npm run check:text -- content/<path>/<topic>` must pass before you push.
2. **The game teaches the page.** Every choice and result comes from the topic. If a mechanic doesn't
   help someone understand the idea, leave it out.
3. **Write and design for a graduate.** The player is in their twenties and about to start work. Dry
   humour is welcome. Baby talk, cartoon praise, confetti for nothing and "Great job!" are not.
4. **Take the mechanic, not the brand.** A nod to a classic is fine. Don't copy its characters,
   names, logos, maps, sounds or exact shapes, and don't name it on the site.
5. **Don't ask questions unless you are blocked.** The brief has already answered them.

## 1. Set up

```bash
git fetch --all
git switch -c page/<game> <remote>/main   # <remote> is the one pointing at lucak0909/Enterprise2
npm ci
npm run dev
```

**Skills.** They come with the repo, in `.claude/skills/`, so there is nothing to download. Check these
are there: `codixel`, `game-art`, `game-design`, `quiz`, `frontend-design`, `emil-design-eng`,
`animate`, `accessibility`, `mobile-native`, `break-ui`, `vercel-react-best-practices`,
`webapp-testing`. If any are missing, run `git checkout <remote>/main -- .claude/skills`. If the Skill
tool doesn't list one, read its `.claude/skills/<name>/SKILL.md` and follow that.

Invoke each skill **before** the step it belongs to:

| Step | Skill |
|---|---|
| Plan the game loop | `game-design` |
| Choices, answers and feedback | `quiz` |
| Page and game layout | `frontend-design` |
| Any drawing | `game-art`, then `codixel` |
| React code | `vercel-react-best-practices` |
| Movement | `animate` |
| Buttons, hover and press | `emil-design-eng` |
| Checking | `webapp-testing`, `accessibility`, `mobile-native`, `break-ui` |

Two skills expect a conversation, and the brief replaces it. `codixel` asks for a reference picture and
for approval of a preview: draw in code instead, and the PR is the approval. `frontend-design` asks for
a fresh visual direction: ours is set in `docs/ui-design.md`.

**Read only these** to start: the brief, the topic's `content.md` and `interactive/` files, and
`content/startup/commercialisation/content.md` (the finished example). Open the rest when you need it.
Don't start subagents.

## 2. Restyle the page

Look at `/startup/commercialisation` in the browser first. The title, colours, kerb, tables and emoji
symbols are already done for every page. Your job is the diagrams, tables and lists.

- **Figures** are ` ```figure ` blocks of YAML. `lib/figures/schema.ts` lists the fields.

  | Kind | Good for |
  |---|---|
  | `cards` | a list or small table of separate ideas |
  | `road` | stages in order |
  | `stairs` | steps that build on each other |
  | `signals` | who tells you what, and what you do with it |
  | `swap` | "not this, but this" pairs |
  | `checks` | things that pass or fail |
  | `art` | a picture or diagram, with an optional key |

- Use the author's own words in every field. If a kind needs words the page doesn't have, pick another
  kind, or draw an `art` figure. Only `alt` text is yours to write.
- Open with one picture of the topic, drawn for this page, as the finished example does.
- Aim for three to five figures. Leave paragraphs as paragraphs, and leave a table alone when people
  need to compare its rows.
- Use the existing symbols in `public/pixel/symbols/`. A new one is a text map in
  `scripts/pixel/maps/symbols/` with a name no other page is likely to pick.
- Don't add figure kinds or edit `lib/figures/`.

## 3. Build the game

Everything for a game has the same name, the one in the brief:

| What | Where |
|---|---|
| Words and numbers | `content/<path>/<topic>/interactive/*.yaml` |
| The game | `components/interactive/games/<game>/index.tsx` (default export) |
| Its styles | `components/interactive/games/<game>/<game>.module.css` |
| Rules, if it has its own | `components/interactive/games/<game>/logic.ts`, with `test/<game>.test.ts` |
| Art | `scripts/pixel/scenes/games/<game>.mjs`, then `npm run pixel` |

Setting `device: <game>` in the YAML is all it takes to load the folder. The game gets `game` and
`onComplete` (`DeviceProps` in `InteractiveView.tsx`). Call `onComplete()` at the end, because that
clears the checkpoint.

**Two kinds of game.** The brief says which.

- **Story:** the YAML has `scenes`. Use `lib/game/engine.ts` for all the rules and only draw the
  result. `components/interactive/games/handheld/` is the example.
- **Own rules:** the YAML has `id`, `title`, `device` and `data`. Add a `data.ts` that exports a zod
  `schema` for `data` (use `data: {}` and `z.object({})` if the words already live in `lib/` or a data
  file). Import only its type in the component.

**The player's loop:** make one clear choice, see what happened in the picture, read why, go on. The
player should know what to do within five seconds. One play takes three to five minutes.

**Art.** In `scenes/games/<game>.mjs`, export `SPRITES` for the game and `FIGURES` for the page. Both map
a name to a function that returns `canvas.px`:

```js
import { Canvas } from "../kit.mjs";
import { box, WOOD } from "../slotbook.mjs";

export const SPRITES = { crate: () => { const c = new Canvas(24, 24); box(c, 2, 2, 20, 20, WOOD); return c.px; } };
export const FIGURES = {};
```

- Sprites are saved to `/pixel/games/<game>/<name>.png`, and page figures to `/pixel/figures/<name>.png`.
- Figures are shown at 3x. Show a game's sprites at 2x, 3x or 4x, always whole numbers, with
  `className="pixelated"`.
- Light comes from the top left. Use the ramps in `slotbook.mjs` and the city's colours. Give people
  their own look by passing `person()` (in `people.mjs`) your own character.
- Look at every picture you draw before you use it. Redraw anything you can't recognise at a glance.
- Text is real HTML on top of the art, never drawn into it.

**Every game must:**

- work with the keyboard alone, and by tap. Dragging always has a button that does the same.
- never rush the player: no countdowns in real seconds, no reflexes, no lives lost to slow fingers
- say results in words as well as colour, and announce them to screen readers
- sit still under `prefers-reduced-motion`, and stop idle movement after about five seconds
- fit a 390px phone with no sideways scroll, text of at least 11px in the pixel font (16px to read),
  and buttons at least 44px tall
- have a "Play again" that resets everything
- make no sound

**New words** are for buttons, labels and anything the brief asks you to write. If you write scenarios,
feedback or numbers the author didn't, add `draft_by: claude` to the YAML and list them in the PR. Any
fact must already be on the page.

## 4. Stay out of each other's way

Fourteen people are doing this at once. Only touch your topic's folder and your game's files. Don't edit
`app/globals.css`, `InteractiveView.tsx`, `world.yaml`, `lib/`, `docs/`, `CLAUDE.md` or another topic,
unless the brief says so. If your game replaces an older React one, leave the old file there; they will
all be removed together at the end. If an existing test describes the old version of your game, update it.

## 5. Mistakes already made once

- **Page styles leak into games.** The game sits inside `.prose`, which styles `p`, `ul`, `li`, `h3`,
  `a` and `table`. Reset margins, bullets and colours in your module.
- **Nothing shows on the phone.** Build the phone layout first. Meters, long titles and long answers
  break first.
- **The page jumps between turns.** Keep the game's height steady, and move focus to the new heading.
- **The answer is always the second or longest one.** Keep the author's order, but check.
- **A symbol named in YAML doesn't exist.** The build stops and names it.
- **Art looks stale.** Hard refresh after `npm run pixel`.

## 6. Finish

```bash
npm run pixel
npm run check:text -- content/<path>/<topic>
npm run lint && npm run typecheck && npm test && npm run build
python scripts/check-page.py /<path>/<topic>
```

Stop `npm run dev` before the build and start it again for the last check. Look at both screenshots, and
two or three more as you work. Then play the game to the end twice, once with only the keyboard and once
at 390px.

- [ ] `check:text` passes, and anything new on the page is only a heading or label
- [ ] It looks like it belongs beside `/startup/commercialisation`
- [ ] Someone who skipped the reading would learn the topic's main point from the game
- [ ] Every item under "Every game must" is true
- [ ] `git status` shows only your topic and your game

Commit, push and open a PR to `main` (or give the link to open one). In it, put a screenshot or two,
anything you drafted, anything in the text that looked wrong, and ask the topic's author to review it
and update their `ai_use`. Don't merge it yourself.
