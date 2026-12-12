---
title: "Contract & Founder Team Negotiations"
path: founder # founder | startup | mnc | not-for-profit
topic_order: 1 # 1-4, sets this topic's position within the path
author: "Ciarán Lynch"
status: final # draft | review | final
ai_use: "Claude (AI assistant) used to plan the section structure and produce a first draft; content reviewed and fact-checked by the author." # update once you've rewritten it
---

<!--
A4 PLAN (~600-700 words of body text total)
  Introduction ............ ~80 words
  Key Concepts ............ ~280 words (5 short concepts)
  Case Study .............. ~120 words
  Exercise ................ ~100 words
  Interactive Element ..... note for devs (doesn't count toward the page)
  Additional Resources .... 4-5 links
-->

```figure
kind: art
art: founders-signing
alt: "Pixel art: three founders lean over one desk in a small room at dusk. One signs a single sheet of paper while the other two watch, each holding a pen."
```

## Introduction

When you start a company with classmates, everything feels equal and informal. That
is exactly the moment to write things down. A founders' agreement is a short, uncomfortable
conversation now that saves you a long, expensive one later. This section covers what to
agree on, how to split ownership fairly and what protects you if a co-founder walks away.

## Key Concepts

```figure
kind: cards
columns: 3
cards:
  - { symbol: coins, title: "1. Equity split.", text: "Who owns what percentage of the company. An equal split is simple and signals trust, but it should reflect future contribution, not just who had the idea. Ideas are cheap. Four years of execution is not. Discuss time commitment, skills and who is going full-time first." }
  - { symbol: calendar, title: "2. Vesting and the cliff.", text: "Founders earn their shares over time: typically **4 years with a 1-year cliff** (the cliff is a waiting period: no shares are yours until you reach it). Leave before 12 months and you keep nothing. After that shares vest monthly. *Example:* a co-founder with 30% leaves at month 16. That's 16 of 48 months, a third of the way through, so they keep a third of their shares (10% of the company) and the other 20% returns to the company." }
  - { symbol: scales, title: "3. Roles and decision-making.", text: "Agree who is CEO, who owns the product/tech and how deadlocks are broken. A 50/50 company with no tie-break rule can grind to a halt." }
  - { symbol: proto, title: "4. IP assignment.", text: "All code, designs and inventions created for the company must be legally owned by the company, not by individual founders. Investors check this first. As ISE students, also check whether anything was built during placements or university projects, since employers and the university may have IP policies that apply." }
  - { symbol: door, title: "5. Leaver provisions.", text: "What happens to shares when someone leaves. A *good leaver* (illness, mutual agreement) usually keeps vested shares. A *bad leaver* (misconduct, joining a competitor) may have to sell them back at a low price." }
```

<!-- Optional extra if space allows: founders' agreement vs. shareholders' agreement,
     and registering an Irish LTD with the CRO. -->

## Case Study

```figure
kind: road
title: "Snapchat (2011–2014)"
phases:
  - title: "Nothing about ownership was ever signed."
    text: ""
    tone: amber
    steps:
      - { symbol: talk, title: "April 2011", text: "Stanford student Reggie Brown pitched Evan Spiegel the idea for a disappearing-photo app. Spiegel brought in Bobby Murphy to code it [1]." }
      - { symbol: door, title: "Four months later", text: "Brown says there was a verbal deal. The others denied it. Brown was locked out [1]." }
      - { symbol: scales, title: "He sued in 2013", text: "claiming he was a co-founder owed equity [1]" }
      - { symbol: briefcase, title: "2014", text: "Snapchat settled, crediting him with the original idea [2]" }
      - { symbol: coins, title: "Snap's 2017 IPO filing", text: "revealed the payout: $157.5 million [3]", focus: "the payout" }
```

```figure
kind: cards
columns: 2
cards:
  - { symbol: notebook, title: "Lesson", text: "Draft a one-page agreement signed at the start. This should cover equity, vesting and IP. In Snapchat's case this would have made ownership far clearer and likely avoided a long, costly lawsuit." }
  - { symbol: play, title: "Watch", text: "[How Much Equity to Give Your Cofounder: Michael Seibel, Y Combinator](https://www.youtube.com/watch?v=9NhEBVPlJs4) (~9 min). Why near-equal splits are usually right and why vesting with a cliff is your main safety net if a co-founder leaves [4]." }
```

## Put it into Practice

<!-- interactive: founders-agreement -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: coins, title: "1. Your split", text: "Justify your equity split in two sentences." }
  - { symbol: clipboard, title: "2. Your clauses", text: "How many events did your agreement survive and which clauses would you change?" }
  - { symbol: talk, title: "3. With a partner", text: "Compare your answers with a partner. Where did you disagree? That's the conversation to have *before* you incorporate." }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md).
     The original exercise questions now live in the game's briefing and clauses
     (interactive/founders-agreement.yaml). The original Exercise and spec, kept for the team:

## Exercise

You and two ISE classmates are starting a company. One (the Builder) wrote the prototype,
one (the Connector) has industry contacts, and one (the Part-Timer) can only work part-time
until graduation.

```figure
kind: cards
columns: 3
cards:
  - { symbol: spanner, title: "the Builder", text: "wrote the prototype" }
  - { symbol: phone, title: "the Connector", text: "has industry contacts" }
  - { symbol: books, title: "the Part-Timer", text: "can only work part-time until graduation" }
```

1. Propose an equity split and justify it in two sentences.
2. Set a vesting schedule. What happens if the Part-Timer leaves at month 9? Month 24?
3. Who makes the final call on a disagreement about the product?
4. Who currently owns the prototype code — and how do you transfer it to the company?
5. Turn your answers into a one-page founders' agreement, adding what happens if someone
   leaves on bad terms. Then enter your draft into the **Founders' Agreement Stress Test**
   below and fast-forward 3 years. How many events did it survive, and which clauses would
   you change?

Compare your answers with a partner. Where did you disagree? That's the conversation to
have *before* you incorporate.

## Interactive Element (optional)

### Founders' Agreement Stress Test

The reader drafts an agreement for the Exercise trio (Builder, Connector, Part-Timer),
then fast-forwards 3 years to see if it holds up.

**1. Draft:** tap one option per clause.

- *Split:* 33/33/33 | 40/35/25 | 50/30/20 | custom
- *Vesting:* none | 4 yrs | 4 yrs + 1-yr cliff
- *Tie-break:* none | CEO decides | outside adviser
- *IP:* "sort it later" | assigned to company
- *Leaver terms:* none | good/bad leaver clause

**2. Events:** each shows PROTECTED or EXPOSED with a one-line reason.

- Month 9, the Part-Timer quits → needs a cliff (keeps 0%)
- Month 24, the Connector joins a competitor → needs a leaver clause
- The Builder and Connector deadlock on a pivot → needs a tie-break
- An investor asks who owns the code → needs IP assignment
- An ex-collaborator claims equity (the Reggie Brown event) → needs signed vesting + IP

**Vesting:** kept = 0 if month < 12, else equity × month / 48. Show ownership with the
cap-table bar from the Runway & Dilution Simulator (Finance and Valuation topic).

**Result:** X/5 survived, plus the clauses to fix. The split doesn't affect the score.
Ending line: *"Snapchat settled for $157.5M because none of this was signed."*

**Accessibility:** keyboard-friendly cards; results stated in text, not just colour.
-->

## Additional Resources

```figure
kind: cards
columns: 3
cards:
  - { symbol: books, title: "[Y Combinator Startup Library](https://www.ycombinator.com/library)", text: "Co-founder and equity guides.", cite: 'Y Combinator, "Startup library." Accessed: Nov. 11, 2026. [Online]. Available: [https://www.ycombinator.com/library](https://www.ycombinator.com/library)' }
  - { symbol: notebook, title: "*The Founder's Dilemmas*", text: "Noam Wasserman (Princeton University Press, 2012).", cite: 'N. Wasserman, *The Founder''s Dilemmas: Anticipating and Avoiding the Pitfalls That Can Sink a Startup*. Princeton, NJ, USA: Princeton Univ. Press, 2012.' }
  - { symbol: calendar, title: "[Carta](https://carta.com/learn/equity/stock-options/vesting/)", text: "Guide to vesting schedules and cliffs.", cite: 'Carta, "Vesting schedules and cliffs." Accessed: Nov. 9, 2026. [Online]. Available: [https://carta.com/learn/equity/stock-options/vesting/](https://carta.com/learn/equity/stock-options/vesting/)' }
  - { symbol: talk, title: "[Local Enterprise Office (Ireland)](https://www.localenterprise.ie)", text: "Free advice for early-stage founders.", cite: 'Local Enterprise Office, "Local Enterprise Office (Ireland)." Accessed: Nov. 17, 2026. [Online]. Available: [https://www.localenterprise.ie](https://www.localenterprise.ie)' }
  - { symbol: briefcase, title: "[Companies Registration Office (CRO)](https://cro.ie)", text: "Registering an Irish company.", cite: 'Companies Registration Office, "Companies Registration Office (CRO)." Accessed: Nov. 13, 2026. [Online]. Available: [https://cro.ie](https://cro.ie)' }
```

## References

1. B. Gallagher, "Evan Spiegel and Bobby Murphy say alleged Snapchat co-founder never had equity," *TechCrunch*, Jul. 31, 2013. Accessed: Nov. 15, 2026. [Online]. Available: <https://techcrunch.com/2013/07/31/spiegel-murphy-say-alleged-snapchat-co-founder-never-had-equity>
2. "Snapchat settles Reggie Brown suit, credits him with original idea," *Bloomberg*, Sep. 9, 2014. Accessed: Nov. 17, 2026. [Online]. Available: <https://www.bloomberg.com/news/articles/2014-09-09/snapchat-settles-reggie-brown-suit-credits-him-with-original-idea>
3. I. Lunden, "Snapchat paid Reggie Brown $157.5M to settle his 'ousted founder' lawsuit," *TechCrunch*, Feb. 2, 2017. Accessed: Nov. 12, 2026. [Online]. Available: <https://techcrunch.com/2017/02/02/snapchat-reggie-brown/>
4. M. Seibel, *How Much Equity to Give Your Cofounder*. Y Combinator. Accessed: Nov. 18, 2026. [Online Video]. Available: <https://www.youtube.com/watch?v=9NhEBVPlJs4>
