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

**There's no sales team yet. There's you.** As a founding engineer in a startup, you'll both ship the product *and* help prove anyone wants it. That matters, because your equity is only worth something if the company finds a market. The top reason startups fail isn't bad code. It's that there is "no market need". 42% of 101 failed startups gave this reason [1]. Without a market, even perfect code is dead code. It might compile and pass every test, but no user will ever call it.

## Key concepts: where you fit in

```figure
kind: road
title: "Your job changes at every stage of the product cycle"
phases:
  - title: "Search for a Product"
    under: "Test cheaply and expect to be wrong"
    tone: amber
    steps:
      - { symbol: talk, title: "Problem", text: "Join user calls" }
      - { symbol: parcel, title: "Validate", text: "Ship MVPs fast" }
      - { symbol: gauge, title: "Is it a market fit?", text: "Track the metrics", focus: true }
  - title: "Execute"
    under: "Spend to Grow"
    tone: green
    steps:
      - { symbol: till, title: "Go to market", text: "Billing + APIs" }
      - { symbol: servers, title: "Scale", text: "Fix the shortcuts you took to ship fast" }
back: "No fit? Pivot."
```

> **You are your company's experiment engine.** In a trial of 116 startups, teams that followed an almost scientific method to test hypotheses performed better [2]. Treat every feature like a pull request against reality. Ship it small, log everything and let the data review it.

### Who are you building for and who's next?

Your backlog is a market decision in disguise. These two models inform you on who to build for now and what engineering it'll take to win the next share of the market.

```figure
kind: art
title: "1. Who your backlog should serve"
art: market
alt: "Three nested circles. The smallest, inside the other two, is lit gold with a flag planted in it."
layout: side
key:
  - { tone: violet, title: "TAM", text: "Total Addressable Market: everyone who could buy." }
  - { tone: blue, title: "SAM", text: "Serviceable Addressable Market: who you can reach." }
  - { tone: amber, title: "SOM: build here", text: "Serviceable Obtainable Market: the small group you can realistically sign this year. Ignore features for the giant market you *might* reach one day." }
```

```figure
kind: art
title: "2. What each group needs from your code"
art: adoption
alt: "A crowd stacked into a bell curve, in five coloured groups. A river, the chasm, splits the Early Adopters from the Early Majority. The bridge across it is only half built."
layout: pick
prompt: "Click a group in the picture or its name to see what it needs from your code."
key:
  - { tone: green, title: "Innovators", value: "2.5%", x: [1, 12.5], text: "Try new technology for the fun of it. They put up with bugs and missing features, and tell you exactly what broke." }
  - { tone: amber, title: "Early Adopters", value: "13.5%", x: [12.5, 28], text: "Want speed and access to you. They'll accept rough edges if the product solves their problem first." }
  - { tone: blue, title: "Early Majority", value: "34%", x: [38, 53], text: "Need uptime, docs and single sign-on. They buy what already works for companies like theirs." }
  - { tone: violet, title: "Late Majority", value: "34%", x: [53, 68], text: "Need it to be the safe, standard choice. Easy setup, clear pricing and support when something breaks." }
  - { tone: grey, title: "Laggards", value: "16%", x: [68, 99], text: "Switch only when their old tool stops working. They need an easy import from it and very little to learn." }
caption: "The groups come from Everett Rogers [3]. Each one buys for different reasons. Geoffrey Moore found the biggest gap sits between the Early Adopters and the Early Majority. He called it the **chasm** [4]."
```

```figure
kind: cards
title: "Getting across the chasm"
columns: 3
cards:
  - { symbol: bolt, title: "Before: Early Adopters", text: "They want speed and access to you. Rough edges, hacky fixes and a direct line to the engineer are fine." }
  - { symbol: bridge, title: "Crossing the chasm", text: "The founders sell the vision. You build the reliability that lets a cautious buyer say yes." }
  - { symbol: shield, title: "After: Early Majority", text: "They want a *whole product*: uptime, docs, integrations, security, single sign-on, data export." }
```

### Why some products spread and others don't

Sociologist Everett Rogers found five factors that decide how fast a new technology spreads [3]. Every one of them is something you build. Think of them as checks that have to pass before your product can "merge" into people's lives.

```figure
kind: checks
title: "PR #1: make people actually use the product"
checks:
  - { name: relative-advantage, pass: true, means: "Clearly better than what they use now", build: "Benchmarks vs the tool they use now" }
  - { name: compatibility, pass: true, means: "Fits their existing tools and habits", build: "Integrations, import from competitors" }
  - { name: low-complexity, pass: true, means: "Simple to understand and start using", build: "Onboarding that delivers value in minutes" }
  - { name: trialability, pass: true, means: "Easy to try with little commitment", build: "Free tier, sandbox, one-line install" }
  - { name: observability, pass: true, means: "Others can see the benefit", build: 'Shareable outputs, "made with" footers' }
verdict: "5 of 5 checks passed. Ready to merge."
```

> **Try it:** Run the pipeline on your current project or your company's product. Which check would fail today?

## Your new job: researcher, interviewer, experimenter

At a small startup, nobody hands you a spec. There's no product manager or research team. You'll find the problem, talk to the customer, build the feature and prove it worked, end to end.

```figure
kind: signals
left: "The Stakeholder and what they tell you"
right: "What you give back"
you: "Turn signals into decisions and shipped code"
rows:
  - { symbol: user, who: "Users", says: "Pain points, workarounds", gives: "Fixes for the real problem", text: "Validated, not guessed" }
  - { symbol: coin, who: "Paying buyer (B2B)", says: "Budget, ROI, who signs off", gives: "Proof it pays", text: "Numbers for their ROI case" }
  - { symbol: inbox, who: "Support inbox", says: "Bugs, feature requests", gives: "Patterns, not patches", text: "Group tickets into themes" }
  - { symbol: founders, who: "Founders", says: "Vision, priorities, runway", gives: "Options and trade-offs", text: "What it costs, what slips as a result" }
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

People are polite, so they'll say your idea is great. Rob Fitzpatrick's book *The Mom Test* gives three rules for questions even your mum can't lie to you about [5]:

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

> A feature request is a bug report with the stack trace missing. Keep asking "why?" until you find the root cause. Often the fix is different from what they asked for.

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

Climb the ladder one rung at a time. Each rung costs more to build and gives you stronger evidence. Decide what number counts as success *before* you ship. For example, "30% of users click the button in the first week." If you pick the number afterwards, it's too easy to choose one that makes the feature look good.

```figure
kind: stairs
title: "Climb from cheap tests to real code"
up: "Stronger evidence"
along: "More time and code"
steps:
  - { symbol: talk, title: "Interviews", text: "Mom Test", focus: "Start here" }
  - { symbol: door, title: "Fake door", text: "Add a feature, show “coming soon” and count the clicks" }
  - { symbol: proto, title: "Prototype", text: "A clickable mock" }
  - { symbol: wizard, title: "Wizard of Oz", text: "It looks real, but a human does the work by hand" }
  - { symbol: flag, title: "Feature flag", text: "Ship real code to 10% of users. Check if they use the product more than everyone else" }
```

One founder's lesson, in *Forbes*: "shipping fast, listening early and iterating often beats perfection" [6].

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
  - { symbol: thought, title: "[The Product-Minded Software Engineer](https://blog.pragmaticengineer.com/the-product-minded-engineer/)", text: "Gergely Orosz.", cite: 'G. Orosz, "The product-minded software engineer," *The Pragmatic Engineer*, 2019. Accessed: Nov. 16, 2026. [Online]. Available: [https://blog.pragmaticengineer.com/the-product-minded-engineer/](https://blog.pragmaticengineer.com/the-product-minded-engineer/)' }
  - { symbol: thought, title: "[Do Things That Don't Scale](https://paulgraham.com/ds.html)", text: "Paul Graham.", cite: 'P. Graham, "Do things that don''t scale," Jul. 2013. Accessed: Nov. 15, 2026. [Online]. Available: [https://paulgraham.com/ds.html](https://paulgraham.com/ds.html)' }
  - { symbol: notebook, title: "[Why the Lean Start-Up Changes Everything](https://hbr.org/2013/05/why-the-lean-start-up-changes-everything)", text: "Steve Blank, *Harvard Business Review*.", cite: 'S. Blank, "Why the lean start-up changes everything," *Harvard Business Review*, vol. 91, no. 5, pp. 63–72, May 2013. Accessed: Nov. 16, 2026. [Online]. Available: [https://hbr.org/2013/05/why-the-lean-start-up-changes-everything](https://hbr.org/2013/05/why-the-lean-start-up-changes-everything)' }
  - { symbol: books, title: "[TechIreland](https://techireland.org/)", text: "Look up a startup's funding and team before your interview.", cite: 'TechIreland, "TechIreland." Accessed: Nov. 18, 2026. [Online]. Available: [https://techireland.org/](https://techireland.org/)' }
```

## References

1. E. Griffith, "Why startups fail, according to their founders," *Fortune*, Sep. 25, 2014. Accessed: Nov. 10, 2026. [Online]. Available: <https://fortune.com/2014/09/25/why-startups-fail-according-to-their-founders/>
2. A. Camuffo, A. Cordova, A. Gambardella, and C. Spina, "A scientific approach to entrepreneurial decision making: Evidence from a randomized control trial," *Management Science*, vol. 66, no. 2, pp. 564–586, 2020, doi: [10.1287/mnsc.2018.3249](https://doi.org/10.1287/mnsc.2018.3249).
3. E. M. Rogers, *Diffusion of Innovations*. New York, NY, USA: Free Press, 1962.
4. G. A. Moore, *Crossing the Chasm*. New York, NY, USA: HarperBusiness, 1991.
5. R. Fitzpatrick, *The Mom Test: How to Talk to Customers and Learn If Your Business Is a Good Idea When Everyone Is Lying to You*. Scotts Valley, CA, USA: CreateSpace, 2013.
6. Forbes Technology Council, "What 20 successful tech founders learned from startup mistakes," *Forbes*, Aug. 8, 2025. Accessed: Nov. 18, 2026. [Online]. Available: <https://www.forbes.com/councils/forbestechcouncil/2025/08/08/what-20-successful-tech-founders-learned-from-startup-mistakes/>
