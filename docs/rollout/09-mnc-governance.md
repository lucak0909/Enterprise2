# 9. MNC governance: The Detective's Pinboard

Read `docs/topic-page-guide.md` first. It has the rules, the skills to use and the checks.

| | |
|---|---|
| World | Zurich (multinational) |
| Page | `/mnc/corruption-and-governance` |
| Author | Andy |
| Files | `content/mnc/corruption-and-governance/` |
| Game | `detectives-pinboard` (own rules) |

## What the player should learn

One red flag proves nothing. Several flags on one supplier is a reason to look closer, and good systems
make that possible.

## The game

You're an engineer with five tenders, a corkboard and some red string. It isn't built yet: make
`interactive/who-controls-the-audit-log.yaml` (`device: detectives-pinboard`, with `data`), titled "Who
controls the audit log?", from Andy's exercise and interactive notes.

**Part 1: the board.** Five case cards, A to E, each with its row from the table.

1. Open a card and pin any flags that apply: **single bidder**, **short bidding period**, **large
   amendment**. The thresholds are in Andy's code: 1 bidder, under 7 days, over 25%.
2. "Check the board" marks each pin. The answers are A none, B single bidder and short period, C large
   amendment, D single bidder, E short period and large amendment.
3. Red string joins cards with the same winner. Kestrel Systems lights up across B, C and E: the pattern.
4. Each flagged card flips over to show Andy's innocent explanation. Then his line: a flag is a reason to
   look, not proof; send it to a human.

**Part 2: the system.** Two decision cards are pinned next: the admin override, and fingerprint-only checks.
Use his options and feedback word for word.

**The end:** his four questions from Key Concept 6 as a checklist, and the finished board.

Nobody is found guilty. The player ends by passing the file to a person, not by making an arrest.

Pinning is picking from a list on the card, so it works by keyboard and tap. Draw the string with SVG
between the cards. On a phone, stack the cards in one column and run the string down the side.

**Draw:** corkboard, paper cards, pins, a desk lamp, a coffee cup, a folder stamped for review, and a window on
Zurich in the rain.

## The page

- Adding the game hides the "Interactive Element" section, so everything in it that readers need must be
  in the game.
- Opening picture: an audit log on a screen, with one line being rubbed out.
- Good candidates for figures: the four forms of corruption as `cards`; Siemens's three methods as
  `cards`; the four approaches that reduce corruption as `cards`. Leave the tender table and the table
  of laws as tables.
