---
title: "Project Management in a Startup"
path: startup # founder | startup | mnc | not-for-profit
topic_order: 3 # 1-4, sets this topic's position within the path
author: "Patrick O'Shea"
status: final # draft | review | final
ai_use: "Claude (Anthropic) used for research, structure and drafting, including a rewrite into plainer language. To be reviewed and edited by the author before review." # update once you've edited it
---

```figure
kind: art
art: grid-trailer
alt: "Pixel art: a red kart on the starting grid under five red start lights, towing a trailer of four wooden crates. Behind it, a milking parlour, dairy cows in the fields and the co-op's shed and silo."
```

## Introduction

In a big company there's usually a project manager who owns the plan and a roadmap that sets the
dates. In a startup with five people, that person doesn't exist. The founders decide what the
company needs and the engineers end up deciding how much of it gets built and in what order.
You'll be scoping features, turning down ideas that are good but not urgent and telling the
founders when something won't fit in the time available. That is project management, even if it
never appears in your job title.

The other big difference is the deadline. At a startup, the date that matters most is the day the
money runs out. Every week the team spends on something brings that date closer.

The MNC path's Project Management topic already covers the iron triangle, agile and why estimates
go wrong, so this page doesn't repeat them. It looks at what changes when the team is small and
every week of work comes out of the runway.

## Key Concepts

### 1. Runway is the real deadline

Runway is explained in the Founder path's Finance and Valuation topic: cash in the bank divided by
monthly net burn. For an engineer, it's more useful to think about what one week of the team's time
costs.

Say your startup has 5 people and spends €100,000 a month. One week of the whole team costs roughly
€23,000. If a feature takes everyone two weeks, it has used about €46,000 of runway, whether
customers end up using it or not. So when a new feature comes up, "how long will this take?" is only
half the question. The other half is whether it's worth that much of the company's remaining money.

### 2. Fix the time, flex the scope

Basecamp's Shape Up method [1] turns the usual planning question around. Normally you
design a feature and then estimate how long it will take. In Shape Up you first decide how much time
the feature is worth, which Singer calls the **appetite**, then design a version that fits
inside it. In his words, "An appetite is completely different from an estimate."

```figure
kind: road
title: "Bets, not backlogs"
phases:
  - title: "One cycle"
    under: "8 weeks: 6 to build, 2 to cool down"
    tone: green
    steps:
      - { symbol: notebook, title: "Shape", text: "Rough solution + appetite: 2 or 6 weeks" }
      - { symbol: coins, title: "Betting table", text: "Which pitches get this cycle? **Bet** or **not this time**. A pitch that isn't picked is dropped. *No backlog to rot in.*" }
      - { symbol: calendar, title: "Build", text: "6 weeks, no interruptions. *Scope flexes, date doesn't.*", focus: true }
      - { symbol: trip-switch, title: "Shipped by week 6?", text: "**Yes:** it ships. **No:** the circuit breaker trips. Not finished = not extended." }
      - { symbol: spanner, title: "Cool-down", text: "2 weeks: bugs, debt, shape the next pitches" }
back: "Next cycle: back to Shape"
```

> **Final edit:** a loop titled *"Bets, not backlogs"*. "Build cycle" is highlighted. The
> circuit-breaker arrow is red and labelled "not finished = not extended".

The main parts of the method are:

```figure
kind: cards
columns: 3
cards:
  - { symbol: calendar, title: "Six-week cycles", text: "Work happens in six-week cycles. After each one there are two weeks of cool-down for fixing bugs, paying off small bits of debt and preparing the next pitches." }
  - { symbol: coins, title: "The betting table", text: "The founders pick which pitches get the next cycle. Pitches that aren't picked are dropped rather than left sitting in a backlog." }
  - { symbol: trip-switch, title: "The circuit breaker", text: "If a project isn't finished by the end of its cycle, it doesn't automatically get more time. When time is running out, the team cuts scope rather than quality." }
```

You don't need to run Shape Up exactly the way Basecamp does. The useful part for a startup is the
attitude behind it. Keep the date and the quality fixed. Treat scope as the thing you can change.

### 3. Prioritise with numbers, then question the numbers

A startup always has more good ideas than people to build them. Intercom, the customer messaging
company founded in Dublin, came up with a scoring model called **RICE** so that very different
projects could be compared on one scale [2]:

`RICE score = (Reach × Impact × Confidence) ÷ Effort`

| Factor | Question it answers | Intercom's scale |
| --- | --- | --- |
| **Reach** | How many people will this affect in a set period? | Real numbers, e.g. customers per quarter |
| **Impact** | How much will it help each of them? | 3 massive, 2 high, 1 medium, 0.5 low, 0.25 minimal |
| **Confidence** | How sure are we about the other numbers? | 100% high, 80% medium, 50% low |
| **Effort** | How much work will it take? | Person-months across design and engineering |

The score works out as impact per unit of work, which ties back to the runway question in concept 1.
It has two weak spots to watch for:

- Confidence is easy to inflate. A project that only scores well because someone guessed a big
  impact should get a low confidence value. Usually the way to raise confidence is a small, cheap
  test rather than building the whole thing (see the validation ladder in the Commercialisation
  topic).
- RICE scores enabling work badly. Paying off technical debt or speeding up deployments doesn't
  directly reach any customers, so it always ends up near the bottom of the list. That work needs
  its own protected time, like the cool-down in Shape Up.

### 4. Finish things: limit work in progress

A small team can feel very busy when it has lots of tasks on the go, but it only delivers value when
things get finished. Little's Law from queueing theory [3] shows why:

`Average cycle time = Work in progress ÷ Throughput`

Take a team of 3 with 9 tickets in progress, finishing 3 tickets a week. On average each ticket
takes 3 weeks from start to finish. If the team limits itself to 3 tickets in progress, one each,
and finishes at the same rate, the average drops to 1 week. Nobody is working any harder. They've
stopped switching between tasks.

Finishing small pieces of work also means releasing small changes often. Google's DORA research has
found that speed and stability go together. Teams that deploy more often also tend to have fewer
failures, not more [4]. For a startup, shipping quickly and shipping safely aren't
competing goals.

### 5. Technical debt is a loan, so take it on purpose

Ward Cunningham [5] compared shortcuts in code to borrowing money. You get speed now and you pay
interest later every time the messy code slows you down. Startups often should borrow, because
launching a month earlier can be the difference between finding customers and running out of money.
What matters is the kind of debt you take on. Martin Fowler [6] splits it along two axes:
reckless or prudent, and deliberate or inadvertent.

```figure
kind: cards
title: "Which kind of tech debt are you taking on?"
columns: 2
cards:
  - { symbol: thought, title: "Prudent + inadvertent", text: "Learned a better data model later" }
  - { symbol: notebook, title: "Prudent + deliberate", text: "Hard-coded config for first customer" }
  - { symbol: bug, title: "Reckless + inadvertent", text: "Copy-pasted the auth logic everywhere" }
  - { symbol: warn, title: "Reckless + deliberate", text: "Skipping tests on payments code" }
caption: "Across: Inadvertent → Deliberate. Up: Reckless → Prudent."
```

> **Final edit:** a 2×2 titled *"Borrow on purpose"*. Top-right (prudent + deliberate) is green,
> bottom-right (reckless + deliberate) red, the other two grey. Each example is a sticky note.

Prudent, deliberate debt is the kind worth taking. You know you're cutting a corner, you've decided
that launching sooner is worth fixing it later and you've noted how you'll fix it. Reckless,
deliberate debt, like rushing something in because there's "no time for design", usually costs more
than it saved. It also comes due sooner than you'd expect.

One simple habit helps: keep a short debt register. For each shortcut you take on purpose, write
down what it is and what should trigger fixing it, for example "replace the hard-coded pricing table
when we sign a second customer". That way the shortcut stays a decision the team made, instead of
something that catches you out six months later.

## Case Study

### Instagram: eight weeks, three features, one server

In 2010 Kevin Systrom and Mike Krieger were working on Burbn, a location check-in app with a lot of
features. They decided to focus on one of them, photo sharing. The way they went about it lines up
closely with the ideas on this page.

```figure
kind: cards
columns: 3
cards:
  - { symbol: snip-scope, title: "They fixed the time and cut the scope.", text: "Over about eight weeks they stripped Burbn back to photos, comments and likes [7] and launched it as Instagram on 6 October 2010." }
  - { symbol: spanner, title: "They did the simple thing first.", text: "With two engineers and nobody working on operations full time, they picked the most important problem each time and went with the simplest fix, instead of trying to plan for every future need [8]." }
  - { symbol: servers, title: "They took on debt knowingly and paid it back.", text: "On launch day 25,000 people signed up, ten times what Systrom had guessed. Everything ran on a single rented server in Los Angeles. When their hosting company said it would take four days to add a second server, they moved to Amazon Web Services instead. For months afterwards, server alerts at 3 a.m. were normal [8]." }
```

When Facebook bought Instagram for $1 billion in April 2012, the company had 13 employees
[9], [10].

```figure
kind: cards
columns: 2
cards:
  - { symbol: notebook, title: "Lesson", text: "Instagram didn't have a better plan than everyone else. They chose a very small scope, shipped it on a fixed timeline, accepted shortcuts they knew about and fixed them as they grew." }
  - { symbol: talk, title: "Discuss", text: "At what point would running everything on one server have stopped being a sensible shortcut and become a reckless one?" }
```

## Put it into Practice

<!-- interactive: six-week-bet -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: clipboard, title: "1. Your cuts", text: "Which project was hardest to leave off your plan? Defend that cut in two sentences." }
  - { symbol: thought, title: "2. Your numbers", text: "Which RICE score did you trust that you would now question?" }
  - { symbol: talk, title: "3. With a partner", text: "Compare your plan with a partner's. Where did you disagree? That's the conversation to have *before* the cycle starts." }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md).
     The exercise's scenario and projects now live in the game's intro and betting table
     (interactive/six-week-bet.yaml). The original Exercise and spec, kept for the team:

## Exercise

### Plan the next six-week bet

You're one of 3 engineers at FarmLink, an Irish agritech startup with an app that lets dairy farmers
log milk yields on their phones. About 900 farms use it. The next cycle is 6 weeks long, so the team
has 18 person-weeks to spend. The founders give you this list:

| | Project | Reach (farms/quarter) | Impact | Confidence | Effort (person-weeks) |
| --- | --- | --- | --- | --- | --- |
| A | Offline mode for milking parlours with no signal | 400 | 2 | 80% | 8 |
| B | Automatic yield upload to the farmer's co-op | 600 | 3 | 50% | 12 |
| C | Dark mode | 900 | 0.25 | 100% | 2 |
| D | Fix the sync bug that loses about 1 in 50 entries | 900 | 1 | 100% | 3 |
| E | Rewrite the backend in Rust (the CTO's idea) | 900 | 0.25 | 50% | 15 |
| F | Herd-health alerts (your biggest customer is asking) | 150 | 3 | 80% | 5 |

1. Work out the RICE score for each project.
2. Fill the 18 person-weeks in RICE order. What gets built, and what doesn't?
3. Dark mode scores higher than offline mode. Do you trust that result?
4. The co-op upload (B) could have the biggest impact, but confidence is only 50%. What could you do
   during the cool-down to raise that confidence before committing 12 person-weeks to it?

### Answers

1. A = 400 × 2 × 0.8 ÷ 8 = **80**; B = 600 × 3 × 0.5 ÷ 12 = **75**; C = 900 × 0.25 × 1.0 ÷ 2 =
   **112.5**; D = 900 × 1 × 1.0 ÷ 3 = **300**; E = 900 × 0.25 × 0.5 ÷ 15 = **7.5**;
   F = 150 × 3 × 0.8 ÷ 5 = **72**.
2. Going in order: D (3) + C (2) + A (8) = 13 person-weeks. B (12) doesn't fit in the 5 that are
   left, so skip it; F (5) fits exactly. You build **D, C, A and F**, and B and E wait.
3. Not without questioning it. Dark mode only scores well because everyone gets it and you're sure
   it will work, but it barely helps anyone. RICE is a starting point for the discussion, not the
   final answer. Dropping C and keeping that time spare would be a reasonable call.
4. Shape it before you bet on it. You could ask two co-ops what format they accept, send a CSV by
   hand for five farms, or spend three days on a technical spike. Any of these raises your
   confidence for a small fraction of the 12 person-weeks.

> **Final edit:** hide the answers behind a "Show answers" toggle so readers try the exercise first.

## Interactive Element (optional)

### The Six-Week Bet

A five-minute planning game built on the FarmLink exercise, in
`interactive/six-week-bet.yaml`. The six-week cycle is a six-lap race and the team's 18
person-weeks are the fuel:

- **Cool-down:** scout one pitch with a cheap test (call two co-ops, visit three farms, or let the
  CTO run a one-day spike). Each one changes that pitch's RICE score.
- **Betting table:** load projects onto the plan until the 18 person-weeks run out.
- **Six laps:** how the team starts (work in progress), the CTO's Rust pitch, the biggest customer's
  ultimatum, the sync bug, an overrun, and the circuit breaker in week 6.
- **Podium:** gold, silver or bronze, with a scorecard graded against each Key Concept.

A good run fixes the sync bug, keeps the rewrite out, only bets big on shaped work, limits work in
progress and cuts scope instead of extending.
-->

## Additional Resources

```figure
kind: cards
columns: 2
cards:
  - { symbol: notebook, title: "[Shape Up](https://basecamp.com/shapeup)", text: "Ryan Singer: the whole book, free online. Start with \"Set Boundaries\" (appetite) and \"The Betting Table\"." }
  - { symbol: target, title: "[RICE: Simple prioritization for product managers](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/)", text: "Intercom: the original RICE post, with worked examples." }
  - { symbol: thought, title: "[Technical Debt Quadrant](https://martinfowler.com/bliki/TechnicalDebtQuadrant.html)", text: "Martin Fowler: a short read on the idea behind concept 5." }
  - { symbol: servers, title: "[Five Years of Building Instagram](https://medium.com/backchannel/war-stories-3696d00207ff)", text: "Mike Krieger: the case study in the co-founder's own words." }
```

## References

1. R. Singer, *Shape Up: Stop Running in Circles and Ship Work that Matters*. Chicago, IL, USA: Basecamp, 2019. Accessed: Nov. 13, 2026. [Online]. Available: <https://basecamp.com/shapeup>
2. S. McBride, "RICE: Simple prioritization for product managers," *Intercom Blog*, 2018. Accessed: Nov. 18, 2026. [Online]. Available: <https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/>
3. J. D. C. Little, "A proof for the queuing formula: L = λW," *Operations Research*, vol. 9, no. 3, pp. 383–387, 1961, doi: [10.1287/opre.9.3.383](https://doi.org/10.1287/opre.9.3.383).
4. DORA, "DORA's software delivery performance metrics." Accessed: Nov. 13, 2026. [Online]. Available: <https://dora.dev/guides/dora-metrics-four-keys/>
5. W. Cunningham, "The WyCash portfolio management system," in *Addendum to the Proc. Object-Oriented Programming Systems, Languages, and Applications (OOPSLA '92)*, Vancouver, BC, Canada, 1992, pp. 29–30, doi: [10.1145/157709.157715](https://doi.org/10.1145/157709.157715).
6. M. Fowler, "Technical debt quadrant," Oct. 14, 2009. Accessed: Nov. 13, 2026. [Online]. Available: <https://martinfowler.com/bliki/TechnicalDebtQuadrant.html>
7. E. Markowitz, "Life and times of Instagram: The complete original story," *Inc.*, 2012. Accessed: Nov. 16, 2026. [Online]. Available: <https://inc.com/eric-markowitz/life-and-times-of-instagram-the-complete-original-story.html>
8. M. Krieger, "Five years of building Instagram," *Backchannel*, 2015. Accessed: Nov. 18, 2026. [Online]. Available: <https://medium.com/backchannel/war-stories-3696d00207ff>
9. "From 0 to $1 billion in two years: Instagram's rose-tinted ride to glory," *TechCrunch*, Apr. 9, 2012. Accessed: Nov. 10, 2026. [Online]. Available: <https://techcrunch.com/2012/04/09/instagram-story-facebook-acquisition/>
10. "Instagram only had 13 employees when it was bought by Facebook for $1 billion," *Business Insider*, 2020. Accessed: Nov. 18, 2026. [Online]. Available: <https://www.businessinsider.com/instagram-first-13-employees-full-list-2020-4>
