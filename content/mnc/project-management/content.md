---
title: "Project Management"
path: mnc # founder | startup | mnc | not-for-profit
topic_order: 1 # 1-4, sets this topic's position within the path
author: "Peter"
status: draft # draft | review | final
ai_use: "Used Claude for topic research (verified sources myself) and draft structure" # declare any AI use here, or "none"
---

## Introduction

Project management is how a group of people gets a defined piece of work done. It means agreeing what will be built, by when and for how much. It also means deciding who settles it when those things collide.

At a startup, project management can be a whiteboard and a group chat. At an MNC it is an entire system of its own.
You probably won't be the project manager in your first role. But you will estimate work, flag risks and attend stand-ups and planning. You'll also feel the consequences when a plan is wrong. Engineers who understand how the plan works get listened to when they say it won't.

## Key Concepts

### 1. The iron triangle: you can't fix everything

Every project is shaped by three things: scope (what you're building), time (when it's due) and cost (money and people). These three are linked, so changing one affects the others. If you try to lock all three in place, something else has to give, and that's usually quality.

```figure
kind: art
art: iron-triangle-kitchen
alt: "Pixel art: a triangle of steel rails. At its top corner is a stack of order tickets, at the bottom left a clock and at the bottom right a stack of coins. Squeezed in the middle is a cracked white plate in a violet glow."
layout: triangle
key:
  - { tone: green, title: "Scope" }
  - { tone: amber, title: "Time" }
  - { tone: blue, title: "Cost" }
  - { tone: violet, title: "Quality" }
```

If the deadline is fixed and you're behind, you have four options. Each one costs something.

```figure
kind: cards
columns: 2
cards:
  - { symbol: snip-scope, title: "Cut scope", text: "This moves features to a later release." }
  - { symbol: user, title: "Add people", text: "This costs money now and often causes more delay." }
  - { symbol: calendar, title: "Move the date", text: "This costs trust with customers or other teams." }
  - { symbol: hurt, title: "Work harder", text: "This costs quality, testing and weekends. It leaves you with tech debt and burnout." }
```

### 2. Plan-driven vs. agile

Plan-driven ("waterfall") work moves through fixed phases: requirements, design, build, test, release. Ironically, Royce's 1970 paper, usually cited as its origin, called the one-pass version "risky and invites failure" [1].

Agile delivers in short cycles and adjusts the plan as you learn. It values working software and responding to change over heavy documentation and fixed plans [2]. Scrum, the most common framework, uses fixed-length sprints, a prioritised backlog, daily stand-ups and retrospectives.

At an MNC you'll usually see a hybrid: agile teams running sprints inside annual budgets, quarterly roadmaps and release gates. Your "agile" team will probably still have a Gantt chart somewhere above it.

### 3. Agile at scale

SAFe (the Scaled Agile Framework) groups teams into "release trains" that plan together every 8 to 12 weeks [3]. The "Spotify model" uses autonomous squads grouped into tribes [4]. A former Spotify engineer later wrote that the model was never fully implemented even at Spotify [5]. Copying an org chart doesn't copy the culture.

### 4. Estimation is hard and adding people makes it worse

- **Planning fallacy:** people underestimate how long their own tasks will take, even when they know similar tasks overran before [6].
- **Cone of uncertainty:** early estimates are mostly guesses, because so much is still undecided. At the very start, a project you estimate at 6 months could really take anywhere from about 6 weeks to 2 years (up to 4 times shorter or longer). The range narrows as requirements, design and other decisions get settled, so estimates get more reliable as the project goes on [7], [8].
- **Brooks's law:** "adding manpower to a late software project makes it later" [9]. New people need onboarding. Every extra person also adds communication paths: n people have n(n−1)/2 possible pairs.

```figure
kind: art
title: "That number grows much faster than the team."
art: team-pairs-kitchen
alt: "Three rings of cooks' heads with a line between every pair. Four cooks are joined by 6 lines, eight cooks by a web of 28, and sixteen cooks by 120 lines so dense the ring is nearly solid."
layout: below
key:
  - { tone: green, title: "4 people", value: "6 pairs" }
  - { tone: amber, title: "8 people", value: "28 pairs" }
  - { tone: violet, title: "16 people", value: "120 pairs" }
caption: "Doubling the team more than quadruples the number of conversations that can go wrong."
```

## Case Study

### HealthCare.gov: a fixed date, 33 contractors and no one in charge

On 1 October 2013 the US government launched HealthCare.gov, its new health insurance marketplace. Users hit outages and technical failures at launch and for weeks after [10]. The roots were in project management:

```figure
kind: cards
columns: 2
cards:
  - { symbol: calendar, title: "A fixed, political deadline", text: "The scope and funding were uncertain, so the risk of failure was high from the start." }
  - { symbol: briefcase, title: "Fragmented delivery", text: "CMS (the Centers for Medicare & Medicaid Services), the agency in charge, managed 60 contracts awarded to 33 companies. They included the MNCs CGI Federal and Accenture." }
  - { symbol: warn, title: "Unclear authority", text: "The GAO (Government Accountability Office, the US audit office) found confusion over who could make contracting decisions in the days before launch [11]." }
  - { symbol: bug, title: "Weak requirements and testing", text: "Requirements were not managed well and testing was incomplete. A month before launch, CMS raised concerns about the main contractor's code quality, testing and missing features, but launched anyway." }
```

```figure
kind: cards
columns: 2
cards:
  - { symbol: notebook, title: "Lesson", text: "Software projects rarely fail because of one line of bad code. More often, nobody has the authority, information or courage to say \"this isn't ready, here is what we need to cut\"." }
```

## Put it into Practice

<!-- interactive: too-many-cooks -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: calendar, title: "1. Your week", text: "Which move did you make on Monday? Would you make it again?" }
  - { symbol: talk, title: "2. Your manager", text: "The date can't move. What would you say to your manager to get Google sign-in moved to the next release?" }
  - { symbol: user, title: "3. With a partner", text: "Compare your weeks with a partner's. Whose login page was on time and safe to serve?" }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md). The
     exercise's scenario, options and answers now live in the game
     (interactive/too-many-cooks.yaml). The original Exercise, kept for the team:

## Exercise

### Name the trade-off

Your team has promised a new login page in 2 weeks. With one week left, you realise the remaining work will take about 3 more weeks. Your manager says the date can't move.

Which option would you choose, and what does it cost?

- A) Ask for two more engineers to join for the last week.
- B) Launch with email login now and add Google sign-in in the next release.
- C) Have everyone work late every night until it's done.

### Answers:

B. If the date is fixed, cut scope . The cost is that one feature arrives later, but users still get a working login page on time.

A usually makes things later. New people need time to get up to speed, and that time comes from the team that's already behind.

C gives up quality and testing to save the date. Bugs in a login page are a security risk, and a tired team makes more of them.


## Interactive Element (optional)

<!--
Describe anything you'd like turned into an interactive component:
quiz, game, video embed, interview clip, etc. The Creative Lead and
devs will take it from here, but the more detail you give (what it
asks, what "correct" looks like), the closer the build will match
what you had in mind.
->
-->

## Additional Resources

```figure
kind: cards
columns: 3
cards:
  - { symbol: books, title: "[The Scrum Guide](https://scrumguides.org/scrum-guide.html)", text: "The official, 13-page definition of Scrum.", cite: 'K. Schwaber and J. Sutherland, "The Scrum guide," Nov. 2020. Accessed: Nov. 12, 2026. [Online]. Available: [https://scrumguides.org/scrum-guide.html](https://scrumguides.org/scrum-guide.html)' }
  - { symbol: clipboard, title: "[Manifesto for Agile Software Development](https://agilemanifesto.org/)", text: "The four values and twelve principles." }
  - { symbol: scales, title: "[GAO-14-694: HealthCare.gov](https://www.gao.gov/products/gao-14-694)", text: "The full report behind the case study." }
  - { symbol: thought, title: "[Spotify's Failed #SquadGoals](https://www.jeremiahlee.com/posts/failed-squad-goals/)", text: "Why copying another company's org chart doesn't work." }
  - { symbol: notebook, title: "*The Mythical Man-Month*", text: "Frederick Brooks (1975). Recommended by John Savage.", cite: 'F. P. Brooks, Jr., *The Mythical Man-Month: Essays on Software Engineering*. Reading, MA, USA: Addison-Wesley, 1975.' }
```

## References

1. W. W. Royce, "Managing the development of large software systems," in *Proc. IEEE WESCON*, Los Angeles, CA, USA, Aug. 1970, pp. 1–9. Accessed: Nov. 16, 2026. [Online]. Available: <https://www.praxisframework.org/files/royce1970.pdf>
2. K. Beck et al., "Manifesto for Agile Software Development," 2001. Accessed: Nov. 15, 2026. [Online]. Available: <https://agilemanifesto.org/>
3. Scaled Agile, Inc., "Planning interval," *SAFe Framework*. Accessed: Nov. 18, 2026. [Online]. Available: <https://framework.scaledagile.com/planning-interval>
4. H. Kniberg and A. Ivarsson, "Scaling Agile @ Spotify with tribes, squads, chapters & guilds," Crisp, Stockholm, Sweden, 2012. Accessed: Nov. 16, 2026. [Online]. Available: <https://blog.crisp.se/wp-content/uploads/2012/11/SpotifyScaling.pdf>
5. J. Lee, "Spotify's failed #SquadGoals," 2020. Accessed: Nov. 17, 2026. [Online]. Available: <https://www.jeremiahlee.com/posts/failed-squad-goals/>
6. D. Kahneman and A. Tversky, "Intuitive prediction: Biases and corrective procedures," *TIMS Studies in Management Science*, vol. 12, pp. 313–327, 1979.
7. B. W. Boehm, *Software Engineering Economics*. Englewood Cliffs, NJ, USA: Prentice-Hall, 1981.
8. S. McConnell, *Software Estimation: Demystifying the Black Art*. Redmond, WA, USA: Microsoft Press, 2006.
9. F. P. Brooks, Jr., *The Mythical Man-Month: Essays on Software Engineering*. Reading, MA, USA: Addison-Wesley, 1975.
10. U.S. Department of Health and Human Services, Office of Inspector General, "HealthCare.gov: CMS management of the federal marketplace: An OIG case study," HHS OIG, Washington, DC, USA, Rep. OEI-06-14-00350, Feb. 2016. Accessed: Nov. 14, 2026. [Online]. Available: <https://oig.hhs.gov/oei/reports/oei-06-14-00350.pdf>
11. U.S. Government Accountability Office, "Healthcare.gov: Ineffective planning and oversight practices underscore the need for improved contract management," GAO, Washington, DC, USA, Rep. GAO-14-694, Jul. 2014. Accessed: Nov. 18, 2026. [Online]. Available: <https://www.gao.gov/products/gao-14-694>
