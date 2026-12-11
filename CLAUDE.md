# CLAUDE.md

## Skills

Project skills live in `.claude/skills/`. Use the matching skill whenever a task fits it, and
invoke it before starting the work, not after. If two fit, use the narrower one.

### Pixel art and game feel

- `codixel`: use for any pixel art design work: sprites, characters, icons, banners, scenes,
  tiles, effects or animations.
- `game-art`: art direction, palettes, sprite scale and asset organisation.
- `game-design`: the race/lap/checkpoint/coin mechanics, progression, rewards and difficulty.
- `quiz`: writing or reviewing any quiz content or quiz UI: the fit check (`fit_check` in
  `world.yaml`), knowledge checks, decision-game choices and their feedback. Every question
  must test something the page teaches, and every factual claim still needs a source link.

The site's pixel art is generated from text maps in `scripts/pixel/maps/` by `npm run pixel`.
Never edit `public/pixel/` by hand. Art made with codixel should end up as a map (or a source
the build reads), not a hand-placed file in `public/pixel/`. See `docs/ui-design.md`, "Pixel art".

### Topic pages

Restyling a topic page or building its game: follow `docs/topic-page-guide.md` and the page's brief in
`docs/rollout/`. Never change the author's words.

**The founder path is final** (signed off by Julia, December 2026): `content/founder/` and its
games. Don't change its wording, figures or games unless Julia asks for that page by name.
Use it as the model for the other paths.

### Editing pages: the house style

When Julia asks for edits to a page, apply these everywhere on it, not only where she points.
They are her recurring comments from the founder path (home, contracts, commercialisation,
finance and governance pages).

- **No unnecessary commas before "and" or "or".** No Oxford comma in lists ("skills and who is
  going full-time"), and none when "and" joins two parts of a sentence ("hard to build and Drew
  Houston didn't want...", "decides it in a week and you ship").
- **Short sentences, one idea each.** Split a sentence held together by a semicolon or a dash:
  "Leave before 12 months and you keep nothing. After that shares vest monthly."
- **One question per question.** Cut a tacked-on second half ("...and which topic explains it
  best?"), or make it its own question.
- **Say it once.** If a paragraph and a figure say the same thing, keep the figure and move any
  detail only the paragraph had into it. Don't introduce a scenario on the page and again in
  the game.
- **Nothing gets lost under a figure.** A lesson, a "Watch" link or discussion questions that
  follow a figure or game go in a `cards` figure of their own, not loose paragraphs.
- **Explain a term the first time**, in a short bracket: "a 1-year cliff (the cliff is a
  waiting period: no shares are yours until you reach it)".
- **Numbers a reader can follow.** Prefer round fractions and percentages to raw ratios ("a
  third of their shares", not "18/48"), and pick example numbers that make that work.
- **Cut what contradicts the rest of the page**, and filler lines that tell the reader nothing
  ("About one minute. A fun self-check").
- **Grammar:** "one in five businesses close"; plural verbs for plural meanings.
- **No long dashes (—).** Use a colon, a comma or a full stop.
- **Capitalise what an acronym stands for:** "CFO (Chief Financial Officer)", "MRR (Monthly
  Recurring Revenue)". Each step or card text in a figure starts with a capital letter.
- **Plain words over legal or formal ones.** Not "directors owe statutory duties to act in good
  faith and exercise care, skill and diligence" but "duties every director must follow by law.
  Act honestly in the company's interest. Take real care over every decision."
- **No colon before a list or an example inside a sentence.** Make it its own sentence: "...a
  decision. This includes cash, gifts..." and "...clash with the company's. For example,
  hiring...".
- **Say what a big number counts.** Not "$1.9 trillion in total volume" but "took $1.9
  trillion in payments from their customers".
- **No drama or filler words.** Cut "just", "from the trenches" and the like.
- **Every figure must make sense on its own.** If a diagram only repeats the paragraph or can't
  be read without it (the FTX money-flow diagram), cut it. A hero image shows the page's own
  topic and lines up with the text column.
- **Check the sums.** A worked answer must follow from the question's own numbers. If it
  doesn't, fix the working, ask Julia which answer to keep and flag it for the author.

### Exercises with calculations

- **Answer boxes, not tick boxes.** A question with one right answer gets an answer-box marker
  (see `content/README.md`) so the reader can check it. A list with answer boxes gets no quest
  tick boxes.
- **No LaTeX on pages.** KaTeX renders badly beside the site font. Write sums as plain text:
  "$1M ÷ $10M = **10%**", "$100,000 × 1.12<sup>n</sup> ≥ $350,000".
- **Name every letter in a formula** ("Let *n* be the number of months from now").
- **Hints are hidden** behind a "Need a hint?" link (`<details class="hint">`), so the reader
  tries first.
- **Worked solutions start with the answer**, in the bold line ("**SAFE ownership: 10%.**"),
  then give the steps in short sentences.

### Games

- Cut any feature that doesn't change what the player decides or learns ("Inspect a detail" in
  the inspector's booth) and filler footers ("No sound. Keyboard, tap or sliders...").
- Button labels match the words the intro uses for them ("stamp it as either **Fine**,
  **Disclose** or **Red flag**").

### AI-use declarations

Path and topic pages don't show their `ai_use` declaration at the bottom. The site has one
declaration for the whole project, on `/about` ("AI use and sources", linked in the site footer
beside Credits); its wording is in `content/_site/shared.yaml` under `about:`. Authors still fill
in `ai_use` in their frontmatter for the team's records. Don't add an AI-use line back to a page.

`/about` also lists every source on the site, read from each page by `lib/sources.ts`: the items
under a "References" heading, every "Additional Resources" card and any other external link. So a
source added to a page shows up there without editing `/about`.

### Put it into Practice: one section for the exercise and the game

Every topic page has one `## Put it into Practice` section (the lap bar shortens it to
"Practice") in place of the separate "Exercise" and
"Interactive Element" sections, because the two asked much the same thing. In it:

1. The game, placed with `<!-- interactive: <id> -->`. The game is the exercise: its intro sets
   the exercise's scenario, each exercise question becomes a step in it, and each step's text and
   every choice's feedback explain why, using the page's own key concepts. No one should need
   the page beside them to understand a step.
2. "Talk it through": two or three questions for a partner or seminar, about the player's own
   result (which choices, what they'd change), as a `cards` figure with `title: "Talk it
   through"`, one numbered card per question, so it doesn't get lost under the game. Don't
   repeat what the game already asked.

Don't introduce the scenario on the page as well; the game's intro does it. The exception is a
free-play simulator that can't ask the exercise's questions (`founder/finance-valuation`): there
the worked exercise comes first, then the simulator to check answers, then "Talk it through". Keep the author's
old Exercise and game spec in an HTML comment at the end of the section, for the team. Game
wording Claude writes keeps `draft_by: claude` so the author checks it.
`content/founder/contract-negotiations/` is the example.

### Additional resources

Every topic's "Additional Resources" section is a `cards` figure, not a bullet list of links.
One card per resource: the title is the resource's name, linked to it (a book with no link is
the name in italics); the text is the author's one-line description. Pick a symbol that says what
it is, for example `books` for a library or set of guides, `notebook` for a book, `play` for a
video, `talk` for an advice service. Use `columns: 3`, or 2 when there are only two or four.

### References

Every topic page cites its sources in IEEE style, the same `[n]` the path home pages use.

- **In the text:** `[3]`, numbered in the order sources are first cited. A source cited again
  keeps its number. Several at once: `[2], [3]`. The renderer turns each one into a link to the
  entry (`rehypeCitations` in `lib/markdown/plugins.ts`). It works in figure text too.
- **Pinpoints go inside the bracket.** Legislation is one source with the article or section in
  the citation: `[1, Art. 4(11)]`, `[1, Arts. 15–22]`, `[1, Recital 26]`, `[4, s. 23]`. A page in
  a book or report is `[4, p. 5]`.
- **A link that reads as part of the sentence stays**, with the number after it: "The
  [IEEE/ACM Software Engineering Code of Ethics](...) [1] encourages...". A bare citation link
  ("([Fortune](...))", "([Royce, 1970](...))") becomes just `[n]`, and the link moves to the entry.
  Links to other pages on this site aren't references.
- **The list:** a `## References` heading (last on the page) with a numbered list, one entry per
  source, in full IEEE format (it overrides the house style here: authors take the serial comma,
  "A. Author, B. Author, and C. Author"; quoted titles are sentence case). Titles aren't linked.
  - Paper: `A. Author, "Title," *Journal*, vol. 1, no. 2, pp. 3–4, 2026, doi: [10.x/y](https://doi.org/10.x/y).`
  - Book: `A. Author, *Title*. City, State, Country: Publisher, 2026.`
  - Report: `Org, "Title," Org, City, Country, Rep. no., Mon. 2026.`
  - Act or case: `*Data Protection Act 2018*, No. 7 of 2018 (Ireland).` / `*Case name*, Case C-1/23, Court, Mon. D, 2026.`
  - News: `A. Author, "Title," *Outlet*, Mon. D, 2026.` With no author, start with the title.
  - Video: `A. Author, *Title*. (2026). Channel.` and `[Online Video]` below.
  - Anything read online that has no DOI ends `Accessed: Nov. 16, 2026. [Online]. Available: <https://...>`.
    Accessed dates: content pages, Nov. 9 to 18, 2026; path home pages, Dec. 2 to 8, 2026.
- **Only cited sources go in the list.** Further reading belongs in Additional Resources.
- **Every resource card has its IEEE entry** in `cite:` (hidden on the card; `/about` lists it),
  unless its link is already in the page's References. The same goes for a "Watch" card.
- **Path home pages** (`sources:` in `world.yaml`) use the same IEEE format as plain text (`*italics*`
  work), ending in `doi: 10.xxxx/...` or `Available: https://...` so the site links it.
- **Exceptions:** game text (the interactive YAML) has no reference list, so it names a source in
  words if it needs one ("(European Patent Convention, Art. 54)"), not a link.
- `test/citations.test.ts` fails if a page cites a number it doesn't list, lists a source it
  never cites, or shows `/about` a source that isn't an IEEE entry.
`content/mnc/corruption-and-governance/content.md` is the example.

### UI design and polish

- `frontend-design`: new pages or components, or reshaping an existing one. Keep to the
  Arcade CRT look in `docs/ui-design.md`; don't replace it with a generic style.
- `emil-design-eng`: interaction polish (hover/press states, transitions, small details).
- `web-design-guidelines`: reviewing UI code against the Web Interface Guidelines.
- `accessibility`: keyboard, focus, contrast, screen readers. The pixel font and CRT effects
  make this easy to get wrong, so check it on any UI change.
- `mobile-native`: anything that should feel right on a phone.
- `break-ui`: stress-testing a component with worst-case content (long titles, empty lists).

### Animation

- `animate`: building a new animation. `choreograph`: several elements moving together.
- `vercel-react-view-transitions`: page/route transitions in the Next.js app.
- `animation-performance`: janky or dropped-frame motion. `fix-layout-shift`: content that jumps.
- `find-animation-opportunities`, `improve-animations`, `remove-animations`: audits.
- `animation-vocabulary`: naming a motion effect.
- Typed by the user only: `/review-animations`, `/prototype`, `/pick-ui-library`,
  `/learn-taste`, `/ask-emil`.

### Code and testing

- `vercel-react-best-practices`: when writing or reviewing React components and Next.js pages.
- `webapp-testing`: checking a change in the running app with Playwright (screenshots,
  console errors, clicking through a flow).
