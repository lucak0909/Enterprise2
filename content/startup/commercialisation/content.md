---
title: "Commercialisation for Founding Engineers"
path: startup
topic_order: 1
author: "Julia Hooper"
status: draft # draft | review | final
ai_use: "TODO: declare AI use" # declare any AI use here, or "none"
---

# Commercialisation for Founding Engineers

```figure
kind: art
title: "Get out of the repo and into the room."
art: hero
alt: "Pixel art: an empty desk with two monitors of code in a dark room. Through a lit doorway, the engineer arrives in a bright room where three customers are talking."
caption: "The bugs that kill startups aren't in your code. They're in the gap between what you built and what anyone will pay for."
```

**There's no sales team yet. There's you.** As a founding engineer in a startup, you'll both ship the product *and* help prove anyone wants it. That matters, because your equity is only worth something if the company finds a market. The top reason startups fail isn't bad code. It's "no market need" ([Fortune](https://fortune.com/2014/09/25/why-startups-fail-according-to-their-founders/)). Without a market, even perfect code is dead code. It might compile and pass every test, but nothing will ever call it.

```figure
kind: art
title: "Why 101 startups failed"
art: shops
alt: "101 closed shops in a grid. 42 of them are lit in amber."
layout: side
key:
  - { tone: amber, title: "No market need", value: "42%", text: "The top reason. Nobody wanted what they built." }
  - { tone: grey, title: "The rest", text: "Gave other reasons." }
```

## Key concepts: where you fit in

```figure
kind: road
title: "Your job changes at every stage of the loop"
phases:
  - title: "Search"
    text: "Test cheaply, expect to be wrong"
    tone: amber
    steps:
      - { symbol: talk, title: "Problem", text: "Join user calls" }
      - { symbol: parcel, title: "Validate", text: "Ship MVPs fast" }
      - { symbol: gauge, title: "Market fit?", text: "Track the metrics", focus: "The big question" }
  - title: "Execute"
    text: "Now spend to grow"
    tone: green
    steps:
      - { symbol: till, title: "Go to market", text: "Billing + APIs" }
      - { symbol: servers, title: "Scale", text: "Pay down tech debt" }
back: "No fit? Pivot: throw code away, fast"
```

> **You are the experiment engine.** In a trial of 116 startups, teams that tested hypotheses like scientists performed better ([Camuffo et al., 2020](https://pubsonline.informs.org/doi/10.1287/mnsc.2018.3249)). Treat every feature like a pull request against reality: ship it small, log everything and let the data review it.

### Who are you building for and who's next?

Your backlog is a market decision in disguise. Every sprint, you're choosing *which customers* your code serves. These two models tell you who to build for now and what engineering it'll take to win the next group.

```figure
kind: art
title: "1. Who your backlog should serve"
art: market
alt: "Three nested circles. The smallest, inside the other two, is lit gold with a flag planted in it."
layout: side
key:
  - { tone: violet, title: "TAM", text: "Total addressable market: everyone who could buy." }
  - { tone: blue, title: "SAM", text: "Serviceable addressable market: who you can reach." }
  - { tone: amber, title: "SOM: build here", text: "Serviceable obtainable market: the small group you can realistically sign this year. Ignore features for the giant market you *might* reach one day." }
```

```figure
kind: art
title: "2. What each group needs from your code"
art: adoption
alt: "A crowd stacked into a bell curve. A river, the chasm, splits the early adopters from the early majority, and the bridge across it is only half built."
layout: below
key:
  - { tone: green, title: "Innovators", value: "2.5%" }
  - { tone: amber, title: "Early adopters", value: "13.5%", text: "Want speed and access to you" }
  - { tone: blue, title: "Early majority", value: "34%", text: "Need uptime, docs, single sign-on" }
  - { tone: violet, title: "Late majority", value: "34%" }
  - { tone: grey, title: "Laggards", value: "16%" }
caption: "The groups come from Everett Rogers. The gap between them, the **chasm**, comes from Geoffrey Moore."
```

```figure
kind: cards
title: "Getting across the chasm"
columns: 3
cards:
  - { symbol: bolt, title: "Before: early adopters", text: "They want speed and access to you. Rough edges, hacky fixes and a direct line to the engineer are fine." }
  - { symbol: bridge, title: "Crossing the chasm", text: "The founders sell the vision. You build the reliability that lets a cautious buyer say yes." }
  - { symbol: shield, title: "After: early majority", text: "They want a *whole product*: uptime, docs, integrations, security, single sign-on, data export." }
```

### Why some products spread and others don't

Sociologist Everett Rogers found five factors that decide how fast a new technology spreads (*Diffusion of Innovations*, 1962). Every one of them is something you build. Think of them as checks that have to pass before your product can "merge" into people's lives:

```figure
kind: checks
title: "PR #1: make people actually use this"
checks:
  - { name: relative-advantage, pass: true, means: "Clearly better than what they use now", build: "Benchmarks vs the tool they use now" }
  - { name: compatibility, pass: true, means: "Fits their existing tools and habits", build: "Integrations, import from competitors" }
  - { name: low-complexity, pass: true, means: "Simple to understand and start using", build: "Onboarding that delivers value in minutes" }
  - { name: trialability, pass: true, means: "Easy to try with little commitment", build: "Free tier, sandbox, one-line install" }
  - { name: observability, pass: false, means: "Others can see the benefit", build: 'Shareable outputs, "made with" footers' }
verdict: "4 of 5 checks passed. Merge blocked."
text: "Users love it, but nobody else can see it, so word of mouth never starts."
```

> **Try it:** run the pipeline on your current project or your company's product. Which check would fail today? What's the smallest thing you could ship this week to turn it green?

## Your new job: researcher, interviewer, experimenter

At a small startup, nobody hands you a spec. There's no product manager or research team. You'll find the problem, talk to the customer, build the feature and prove it worked, end to end.

```figure
kind: signals
title: "Signals come in, decisions go out"
left: "Who and what they tell you"
right: "What you give back"
you: "Turn signals into decisions and shipped code"
rows:
  - { symbol: user, who: "Users", says: "Pain points, workarounds", gives: "Fixes for the real problem", text: "Validated, not guessed" }
  - { symbol: coin, who: "Paying buyer (B2B)", says: "Budget, ROI, who signs off", gives: "Proof it pays", text: "Numbers for their ROI case" }
  - { symbol: inbox, who: "Support inbox", says: "Bugs, feature requests", gives: "Patterns, not patches", text: "Group tickets into themes" }
  - { symbol: founders, who: "Founders", says: "Vision, priorities, runway", gives: "Options and trade-offs", text: "What it costs, what slips" }
  - { symbol: briefcase, who: "Investors", says: "Growth targets, milestones", gives: "Metrics you can trust", text: "Instrumented from day one" }
```

### 1. Do your own market research

```figure
kind: cards
columns: 5
cards:
  - { symbol: ear, title: "Social listening", text: "What users complain about unprompted", label: "Start with", more: "Reddit, Discord, app-store reviews, your support inbox" }
  - { symbol: bars, title: "Usage data", text: "What people *do*, not what they say", label: "Start with", more: "Product analytics, logs, signup funnels" }
  - { symbol: spanner, title: "Competitor teardown", text: "Gaps, pricing and positioning", label: "Start with", more: "Competitors' changelogs and pricing pages, [TechIreland](https://techireland.org/)" }
  - { symbol: books, title: "Desk research", text: "Where the market is heading", label: "Start with", more: "Google Trends, Gartner, industry reports through your university library" }
  - { symbol: phone, title: "Customer calls", text: "*Why* they behave that way", label: "Start with", more: "A few calls every week" }
```

### 2. Talk to customers without fooling yourself

People are polite, so they'll say your idea is great. Rob Fitzpatrick's book *The Mom Test* gives three rules for questions even your mum can't lie to you about ([summary](https://mtlynch.io/book-reports/the-mom-test/)):

1. Talk about their life, not your idea.
2. Ask about specific things that happened in the past, not opinions about the future.
3. Talk less, listen more.

```figure
kind: swap
left: "Instead of"
right: "Ask"
rows:
  - { not: "“Would you use a feature that does X?”", but: "“When did this last happen? What did you do?”" }
  - { not: "“Do you like our dashboard?”", but: "“What did you try before us? Why did you switch?”" }
  - { not: "“We'll add export, sound good?”", but: "“Why do you want that?”" }
```

> **Debugging metaphor.** A feature request is a bug report with the stack trace missing. Keep asking "why?" until you find the root cause. Often the fix is different from what they asked for.

After each call, spend two minutes on an **empathy map**, a design-thinking tool for capturing a customer's world on one page:

```figure
kind: cards
columns: 2
cards:
  - { symbol: thought, title: "Thinks and feels", text: "Worries, goals, frustrations" }
  - { symbol: eye, title: "Hears and sees", text: "What their boss, peers and competitors are telling them" }
  - { symbol: hurt, title: "Pains", text: "Obstacles, costs, wasted time" }
  - { symbol: gem, title: "Gains", text: "What success would look like for them" }
```

### 3. Validate features before you build them

Climb the ladder one rung at a time. Each rung costs more to build and gives you stronger evidence. Set the success metric *before* you ship, so you can't move the goalposts afterwards.

```figure
kind: stairs
title: "Climb from cheap tests to real code"
up: "Stronger evidence"
along: "More time and code"
steps:
  - { symbol: talk, title: "Interviews", text: "Mom Test calls", focus: "Start here" }
  - { symbol: door, title: "Fake door", text: "Add the button, show “coming soon” and count the clicks" }
  - { symbol: proto, title: "Prototype", text: "A clickable mock" }
  - { symbol: wizard, title: "Wizard of Oz", text: "It looks real, but a human (probably you) does the work by hand" }
  - { symbol: flag, title: "Feature flag", text: "Ship real code to 10% of users and compare their metrics" }
```

One founder's lesson, in *Forbes*: "shipping fast, listening early and iterating often beats perfection" ([Forbes Tech Council, 2025](https://www.forbes.com/councils/forbestechcouncil/2025/08/08/what-20-successful-tech-founders-learned-from-startup-mistakes/)).

## Put it into Practice

<!-- interactive: slotbook -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: flag, title: "1. Your evidence", text: "Which rung of the validation ladder did you reach before you pitched?" }
  - { symbol: calendar, title: "2. Your days", text: "Which choice cost you the most days? What would you do instead next time?" }
  - { symbol: talk, title: "3. With a partner", text: "Compare your pitch with a partner's. Which one would the founders back?" }
```

<!-- The SlotBook Simulator is this page's exercise (see CLAUDE.md, "Practice"). Its intro sets
     the scenario, so the page no longer introduces it. The old lead-in, kept for the team:
     "Put this page into practice. You're the founding engineer at a gym-booking startup with
     one support ticket and 20 days until the founders' planning meeting. Research the problem,
     build and test a fix, then pitch it, and watch every choice move your runway, evidence and
     founder trust." -->

## Additional Resources

```figure
kind: cards
columns: 2
cards:
  - { symbol: thought, title: "[The Product-Minded Software Engineer](https://blog.pragmaticengineer.com/the-product-minded-engineer/)", text: "Gergely Orosz." }
  - { symbol: thought, title: "[Do Things That Don't Scale](https://paulgraham.com/ds.html)", text: "Paul Graham." }
  - { symbol: notebook, title: "[Why the Lean Start-Up Changes Everything](https://hbr.org/2013/05/why-the-lean-start-up-changes-everything)", text: "Steve Blank, *Harvard Business Review*." }
  - { symbol: books, title: "[TechIreland](https://techireland.org/)", text: "Look up a startup's funding and team before your interview." }
```

## References

- Camuffo, A., Cordova, A., Gambardella, A. and Spina, C. (2020) 'A Scientific Approach to Entrepreneurial Decision Making: Evidence from a Randomized Control Trial', *Management Science*, 66(2), pp. 564–586. https://doi.org/10.1287/mnsc.2018.3249
- Fitzpatrick, R. (2013) *The Mom Test*. Summary: https://mtlynch.io/book-reports/the-mom-test/
- Forbes Technology Council (2025) 'What 20 Successful Tech Founders Learned From Startup Mistakes', *Forbes*. https://www.forbes.com/councils/forbestechcouncil/2025/08/08/what-20-successful-tech-founders-learned-from-startup-mistakes/
- Griffith, E. (2014) 'Why startups fail, according to their founders', *Fortune*. https://fortune.com/2014/09/25/why-startups-fail-according-to-their-founders/
- Moore, G. A. (1991) *Crossing the Chasm*. HarperBusiness.
- Rogers, E. M. (1962) *Diffusion of Innovations*. Free Press.
