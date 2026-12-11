---
title: "Joining an MNC"
path: mnc # founder | startup | mnc | not-for-profit
author: "Peter Kennedy (Path Lead)"
status: draft # draft | review | final
ai_use: "Claude (AI assistant) drafted the Before you read and Finish line questions and the Additional resources list; the author reviewed them." # declare any AI use here, or "none"
---

<!--
HOW THIS FILE MAPS TO THE PATH PAGE

The path page shows its sections in this order. This file holds the parts marked [home.md];
the parts marked [world.yaml] live in content/<path>/world.yaml, in the field named.
Comments like this one never appear on the site.

  Page title, tagline, city banner   [world.yaml]  world: path_label, tagline
  1. Before you read                 [home.md]     "## Before you read" below
  2. Overview                        [world.yaml]  what:
  3. Imagine yourself                [world.yaml]  imagine: and racer_profile:
  4. Choose a topic                  [world.yaml]  checkpoint_icons: (title, icon, topic folder)
  5. Quiz                            [world.yaml]  fit_check:
  6. Finish line                     [home.md]     "## Finish line" below
  7. Additional resources            [home.md]     "## Real-world stories" and
                                                   "## Additional resources" below
  8. Sources                         [world.yaml]  sources:

Section headings on the page come from content/_site/path-page.yaml, so keep the "##"
headings below exactly as they are. A section left empty shows "coming soon" on the page.
-->

## Before you read

<!--
Questions to think about before starting the topics. Readers don't type answers: these are
food for thought, and the Finish line brings them back at the end.
Write one short line to introduce them, then a numbered list. For example:

Have a think about these before you start. You'll come back to them at the end.

1. If you started a company with two friends tomorrow, how would you split the ownership?
2. Think of a product you pay for. Why do you pay for it, and what would make you stop?
-->

<!-- draft_by: claude. Questions 2 and 6 echo the "Imagine yourself" scenario in world.yaml.
     If that scenario changes, update them and Finish line question 1. -->

Have a think about these before you start. You'll come back to them at the end.

1. Would you rather own a small part of a product used by a billion people, or all of a
   product used by a thousand?
2. Your first change touches a service that handles 80,000 requests a second. It needs two
   reviews and a staged rollout. Is that sensible caution or wasted time?
3. Your team is told to ship a big feature by a fixed date. Halfway through, it's clearly
   behind. What would you give up first: features, quality or the date?
4. Think of an app you use every day. What do you think it knows about you? How would you
   find out?
5. A sales manager in another country says a "fee" to a local official is how business works
   there. Is it your problem if you only write the code?
6. Your manager asks you to ship something you think could hurt some users. What would you do?

<!-- 2. Overview, 3. Imagine yourself, 4. Choose a topic and 5. Quiz: see world.yaml. -->

## Finish line

<!--
Questions to think over once the reader has finished all four topics. They unlock on the
page when every topic has been opened. Again, nothing to type: questions to reflect on,
ideally looking back at the "Before you read" ones.
Write one short line to introduce them, then a numbered list. For example:

Think these over once you've finished all four topics.

1. Go back to how you'd split the company between three friends. Would you change it now?
2. Which topic changed your mind the most, and what did you believe before?
-->

<!-- draft_by: claude. Questions 2, 4 and 5 refer to the topic case studies (HealthCare.gov,
     Siemens, Microsoft's Tay). If a case study changes, update its question. -->

Think these over once you've finished all four topics.

1. Back to the billion users or the thousand. Has your answer changed now that you've seen
   how much process comes with scale?
2. HealthCare.gov had a fixed date, 33 contractors and no one in charge. If you'd been one of
   its engineers, what would you have raised, and with whom?
3. Go back to the app you use every day. Which piece of data it collects would you cut if you
   were designing it?
4. Siemens treated bribery as a business process. What would have made it easier for one
   engineer to refuse?
5. Tay went live without anyone asking "who might this hurt?". Where in your team's process
   would you put that question?
6. Which topic changed your mind the most? Did your quiz result feel right by the end?

## Real-world stories

<!--
Short true stories that bring this path to life. Each one is its own paragraph and starts
with a bold title, which becomes the title of its card on the page. For example:

**The video that sold the product before it worked (Dropbox, 2007).** Drew Houston made a
short demo video before the product was finished, and the beta waiting list went from
5,000 to 75,000 sign-ups overnight. *Links to: Commercialisation.*

Put the sources for each story in a comment under it, and check every figure.
If you quote a seminar leader, get their written consent first and note it here.
-->

## Additional resources

<!--
Optional: anything else worth reading or watching, e.g. a short list of links:

- [The Lean Startup, Eric Ries](https://theleanstartup.com/): why to test demand early.
-->

<!-- draft_by: claude. None of these repeat a topic page's resources. Check every link opens
     before publishing. -->

```figure
kind: cards
columns: 3
cards:
  - { symbol: books, title: "[Software Engineering at Google](https://abseil.io/resources/swe-book)", text: "Free book on how Google runs code review, testing and large teams.", cite: 'T. Winters, T. Manshreck, and H. Wright, Eds., *Software Engineering at Google: Lessons Learned from Programming Over Time*. Sebastopol, CA, USA: O''Reilly Media, 2020. Accessed: Dec. 4, 2026. [Online]. Available: [https://abseil.io/resources/swe-book](https://abseil.io/resources/swe-book)' }
  - { symbol: servers, title: "[Google SRE books](https://sre.google/books/)", text: "Free books on keeping huge services running, including on-call and postmortems.", cite: 'Google, "Site reliability engineering books." Accessed: Dec. 6, 2026. [Online]. Available: [https://sre.google/books/](https://sre.google/books/)' }
  - { symbol: notebook, title: "[The Pragmatic Engineer](https://newsletter.pragmaticengineer.com)", text: "Gergely Orosz: how big tech companies hire, promote and organise engineers.", cite: 'G. Orosz, "The Pragmatic Engineer." Accessed: Dec. 5, 2026. [Online]. Available: [https://newsletter.pragmaticengineer.com](https://newsletter.pragmaticengineer.com)' }
  - { symbol: coins, title: "[Levels.fyi](https://www.levels.fyi)", text: "Real salaries and job levels at large tech companies, shared by their engineers.", cite: 'Levels.fyi, "Levels.fyi." Accessed: Dec. 7, 2026. [Online]. Available: [https://www.levels.fyi](https://www.levels.fyi)' }
  - { symbol: thought, title: "[StaffEng](https://staffeng.com)", text: "Will Larson: what growing past senior engineer looks like at a large company.", cite: 'W. Larson, "StaffEng." Accessed: Dec. 8, 2026. [Online]. Available: [https://staffeng.com](https://staffeng.com)' }
  - { symbol: notebook, title: "*The Manager's Path*", text: "Camille Fournier: what to expect from a manager, and what being one involves.", cite: 'C. Fournier, *The Manager''s Path: A Guide for Tech Leaders Navigating Growth and Change*. Sebastopol, CA, USA: O''Reilly Media, 2017.' }
```

<!-- 8. Sources: see world.yaml (sources:). Cite them in world.yaml text as [1], [2], ... -->
