---
title: "Commercialisation: From Prototype to Paying Customers"
path: founder # founder | startup | mnc | not-for-profit
topic_order: 2 # 1-4, sets this topic's position within the path (confirm with Path Lead)
author: "Cian McNamara"
status: final # draft | review | final
ai_use: "Claude (AI assistant) used to plan the section structure and produce a first draft; content reviewed and fact-checked by the author." # update once you've rewritten it
---

<!--
A4 PLAN (~650-700 words of body text total)
  Introduction ............ ~80 words
  Key Concepts ............ ~300 words (5 short concepts)
  Case Study .............. ~130 words
  Exercise ................ ~110 words
  Interactive Element ..... note for devs (doesn't count toward the page)
  Additional Resources .... 5-6 links

OVERLAP CHECK: Finance & Valuation covers burn, unit economics and moats; Contract
Negotiations covers IP assignment. This topic stays on "will anyone pay for it, and how
do we reach them?" and points to those topics rather than repeating them.
-->

```figure
kind: art
art: cafe-founder-notebook
alt: "Pixel art: a founder leans on a café counter with an open notebook and a pen while the manager, behind the counter, talks and works the coffee machine. Evening sun comes through the window."
```

## Introduction

As engineers we're trained to ask "can we build it?" but as a founder the question that
actually matters is "will anyone pay for it?". Commercialisation is pretty much everything
between having a working prototype and having customers who keep paying you for it.
This is exactly where a lot of technically strong startups quietly die. When CB Insights
went through 101 startup post-mortems in 2014, the most common reason founders gave for the
failure was **no market need** (42%) [1]. That basically means they built something nobody
wanted. Their 2021 update still had a lack of market need near the top of causes of failure
at 35%, just behind running out of cash [2]. This section
covers how to test demand before you sink months into building, how to tell if you've
actually found product-market fit and how to get your first few customers in the door.

```figure
kind: road
phases:
  - title: "Test demand"
    text: ""
    tone: amber
    steps:
      - { symbol: talk, title: "Problem before product", text: "Customer discovery interviews" }
      - { symbol: proto, title: "Minimum viable product (MVP)", text: "Tests the assumptions you're least certain about" }
      - { symbol: gauge, title: "Product-market fit (PMF)", text: "People stick around, come back and tell their friends about it", focus: "the 40% check" }
  - title: "Your first few customers"
    text: ""
    tone: green
    steps:
      - { symbol: till, title: "Business model and pricing", text: "Who pays for it" }
      - { symbol: flag, title: "Go-to-market (GTM)", text: "How you get the product in front of customers" }
```

## Key Concepts

```figure
kind: cards
columns: 3
cards:
  - symbol: talk
    title: "1. Problem before product."
    text: >-
      Start with a problem that a specific group of people already faces, not a cool bit of tech you're trying to find a use for. The way you check this is with **customer discovery** interviews. Use *The Mom Test* as a guide [3]. The idea is simple enough: listen a lot more than you talk and ask about their experiences, not your idea. If someone says "that sounds great!" they're just being nice to you. It isn't evidence.
  - symbol: proto
    title: "2. Minimum viable product (MVP)."
    text: >-
      Your MVP is the smallest thing you can make that tests the assumption you're least sure about. It doesn't even need to be software. A landing page, a spreadsheet or just doing the job by hand for your first few customers (a "concierge" MVP) can prove people want something in a few days instead of a few months.
  - symbol: gauge
    title: "3. Product-market fit (PMF)."
    text: >-
      This is when people want your product without you having to push it on them. They keep using it, come back and tell their friends about it. A common way to check is the **Sean Ellis test**: ask users how they'd feel if they couldn't use your product anymore. If more than 40% say they'd be "very disappointed" that's a strong sign you're there [4]. Sign-ups are nice to look at but whether people actually stay is what matters.
  - symbol: till
    title: "4. Business model and pricing."
    text: >-
      You need to work out *who* pays and *how*, whether that's a subscription, paying per use, a cut of each transaction or a licence. In B2B (selling to businesses) the person **using** your product (a nurse, a developer) usually isn't the person **buying** it (a manager with a budget), so you have to win over both. Price on the value you're giving people rather than what it costs you to run. Start charging early: someone actually handing over money is the one bit of validation you can't fake.
  - symbol: flag
    title: "5. Go-to-market (GTM)."
    text: >-
      This is how you get the product in front of customers. Pick a small **beachhead** market (a first foothold) you can properly own first and expand out from there. You also need to decide how you sell. **Self-serve** means a low price and lots of users signing up online by themselves. **Sales-led** means a high price, a handful of big customers, long sales cycles and a pile of procurement paperwork. Ireland is a small market so it's worth planning to sell abroad from early on.
```

<!-- Optional extra if space allows: Irish supports for this stage. New Frontiers
     (Enterprise Ireland, delivered in Limerick at TUS's Hartnett Centre) offers a
     tax-free stipend (€15,000 in the 2026 Limerick call, and some centres now list
     €17,500 for newer intakes) with no equity taken. Knowledge Transfer Ireland
     supports the university tech transfer offices that handle licensing and spin-outs
     of university research. -->

## Case Study

**Stripe (2010 to now).** Patrick and John Collison grew up in Dromineer in Co.
Tipperary [5] and went to secondary school in Castletroy College in Limerick [6]. Back in 2010,
taking payments online meant weeks of paperwork with banks and integrations that were a
pain to set up. Stripe picked a very specific beachhead, **developers**. It made
accepting payments a matter of a few lines of code.

Getting the first users was done completely by hand. Y Combinator calls what they did a
**"Collison installation"** [7]. Most founders would say "we'll send you a link". The
brothers would ask for the person's laptop and set Stripe up for them there and then. It
didn't scale at all, but it got people actually using Stripe and gave the brothers a
direct line for feedback. In 2025 alone, businesses on Stripe took **$1.9 trillion** in
payments from their customers [8].

*In contrast:* Quibi raised **$1.75 billion** before it launched in April 2020. About six months
later it announced it was shutting down, because not enough people would pay for it [9].
Its own founders admitted the idea might not have been strong enough [10]. They scaled up
before they'd checked that anyone actually wanted it.

```figure
kind: cards
columns: 2
cards:
  - { symbol: notebook, title: "Lesson", text: "Find a small group of people with a real problem and win them over one at a time." }
  - { symbol: play, title: "Watch", text: "[How to Talk to Users (Eric Migicovsky, Y Combinator)](https://www.youtube.com/watch?v=MT4Ig2uqjTc) (~32 min). A practical script for interviewing users that draws on *The Mom Test*, plus the 40% check for product-market fit [11]." }
```

<!-- For the optional New Frontiers note above: New Frontiers TUS 2026 call (€15,000): https://tus.submit.com//show/87 -->

## Put it into Practice

<!-- interactive: customer-interview -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: talk, title: "1. Your questions", text: "Which of your questions got real evidence and which got false positives? Write one bad question you would've asked before reading this." }
  - { symbol: till, title: "2. Your price", text: "Pick a pricing model and a price for ShiftSwap and justify it in two sentences." }
  - { symbol: flag, title: "3. Your beachhead", text: "Pick your beachhead (cafés in Limerick city, for example) and list how you'd get your first ten customers. What's *your* version of the Collison installation? Compare with another group: usually the narrower beachhead wins." }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md).
     The exercise's scenario and questions now live in the game (interactive/customer-interview.yaml)
     and the cards above. The original Exercise and spec, kept for the team:

## Exercise

Your group has built **ShiftSwap**, an app that lets part-time hospitality staff swap
shifts without having to go through a 50-message WhatsApp group.

1. Write out the problem in one sentence. Whose problem is it and how are they dealing
   with it right now?
2. Write three *Mom Test* questions, and one bad question you would've asked before
   reading this.
3. Who's the user and who's the buyer here, the staff member or the restaurant manager?
4. Pick a pricing model and a price and justify it in two sentences.
5. Pick your beachhead (cafés in Limerick city, for example) and list how you'd get your
   first ten customers. What's *your* version of the Collison installation?
6. Try your questions in the **Customer Interview Simulator** below. How much real
   evidence did you get, and how many false positives?

Compare your answers with another group and see whose beachhead is narrower. Usually
the narrower one wins.

## Interactive Element (optional)

### Customer Interview Simulator

The reader interviews "Gráinne", who manages a café in Limerick, about the ShiftSwap idea
and learns how to tell real evidence apart from people just being polite.

**1. Interview:** 6 rounds. Each round, tap one of three questions (one good, two bad).

- *Good (past, specific):* "Tell me about the last time a shift fell through." → reveals a
  fact (e.g. "Last Saturday, I spent an hour ringing staff and closed early.") → **+1 Evidence**
- *Bad (hypothetical):* "Would you use an app for shift swaps?" → "Ah yeah, sounds handy!"
  → **+1 False Positive**
- *Bad (pitching):* "Our app uses AI to match shifts. Cool, right?" → "Very clever!"
  → **+1 False Positive**

**2. The ask:** final round, choose how to close.

- "Let me know if you're interested." → nothing happens
- "Would you pay for this someday?" → "Maybe!" (worthless)
- "Can I set it up for your team on Friday, free for a month, then €30/month?" → real
  commitment → **Evidence ×2**

**Result:** Evidence vs. False Positives bar, a verdict (*Validated / Inconclusive / Fooled
by compliments*), and the questions to rephrase. Ending line: *"Stripe didn't send a link.
They asked for your laptop."*

**Accessibility:** keyboard-friendly cards; results stated in text, not just colour. Reuse
the card style from the Founders' Agreement Stress Test (Contract Negotiations topic).
-->

## Additional Resources

```figure
kind: cards
columns: 3
cards:
  - { symbol: notebook, title: "*The Mom Test*", text: "Rob Fitzpatrick (2013): how to talk to customers without being lied to.", cite: 'R. Fitzpatrick, *The Mom Test: How to Talk to Customers and Learn If Your Business Is a Good Idea When Everyone Is Lying to You*. Scotts Valley, CA, USA: CreateSpace, 2013.' }
  - { symbol: thought, title: "[Do Things That Don't Scale](https://paulgraham.com/ds.html)", text: "Paul Graham (2013).", cite: 'P. Graham, "Do things that don''t scale," Jul. 2013. Accessed: Nov. 14, 2026. [Online]. Available: [https://paulgraham.com/ds.html](https://paulgraham.com/ds.html)' }
  - { symbol: notebook, title: "*The Four Steps to the Epiphany*", text: "Steve Blank (2005): where customer development started.", cite: 'S. G. Blank, *The Four Steps to the Epiphany*. Foster City, CA, USA: Cafepress.com, 2005.' }
  - { symbol: books, title: "[Y Combinator Startup Library](https://www.ycombinator.com/library)", text: "PMF, pricing and sales guides.", cite: 'Y Combinator, "Startup library." Accessed: Nov. 16, 2026. [Online]. Available: [https://www.ycombinator.com/library](https://www.ycombinator.com/library)' }
  - { symbol: coins, title: "[Enterprise Ireland](https://www.enterprise-ireland.com)", text: "New Frontiers and Pre-Seed Start Fund.", cite: 'Enterprise Ireland, "Enterprise Ireland." Accessed: Nov. 18, 2026. [Online]. Available: [https://www.enterprise-ireland.com](https://www.enterprise-ireland.com)' }
  - { symbol: proto, title: "[Knowledge Transfer Ireland](https://www.enterprise-ireland.com/en/kti)", text: "Commercialising university research.", cite: 'Enterprise Ireland, "Knowledge Transfer Ireland." Accessed: Nov. 11, 2026. [Online]. Available: [https://www.enterprise-ireland.com/en/kti](https://www.enterprise-ireland.com/en/kti)' }
```

## References

1. E. Griffith, "Why startups fail, according to their founders," *Fortune*, Sep. 25, 2014. Accessed: Nov. 16, 2026. [Online]. Available: <https://fortune.com/2014/09/25/why-startups-fail-according-to-their-founders/>
2. S. Palmer-Derrien, "Startup founders give 12 reasons they think ventures fail. Here's why they actually do," *SmartCompany*, Aug. 2021. Accessed: Nov. 17, 2026. [Online]. Available: <https://www.smartcompany.com.au/startupsmart/analysis/startups-fail-founders-capital/>
3. R. Fitzpatrick, *The Mom Test: How to Talk to Customers and Learn If Your Business Is a Good Idea When Everyone Is Lying to You*. Scotts Valley, CA, USA: CreateSpace, 2013.
4. R. Vohra, "How Superhuman built an engine to find product market fit," *First Round Review*, Nov. 12, 2018. Accessed: Nov. 16, 2026. [Online]. Available: <https://review.firstround.com/how-superhuman-built-an-engine-to-find-product-market-fit>
5. A. Vance, "How two brothers turned seven lines of code into a $9.2 billion startup," *Bloomberg Businessweek*, Aug. 1, 2017. Accessed: Nov. 18, 2026. [Online]. Available: <https://www.bloomberg.com/news/features/2017-08-01/how-two-brothers-turned-seven-lines-of-code-into-a-9-2-billion-startup>
6. "Maths project wins Young Scientist," *RTÉ News*, Jan. 9, 2004. Accessed: Nov. 14, 2026. [Online]. Available: <https://www.rte.ie/news/2004/0109/scientist.html>
7. P. Graham, "Do things that don't scale," Jul. 2013. Accessed: Nov. 12, 2026. [Online]. Available: <https://paulgraham.com/ds.html>
8. Stripe, "Stripe publishes 2025 annual letter and announces tender offer to provide liquidity to current and former employees," press release, Feb. 24, 2026. Accessed: Nov. 17, 2026. [Online]. Available: <https://stripe.com/newsroom/news/stripe-2025-update>
9. A. García-Hodges, "Quibi is shutting down just months after launching," *NBC News*, Oct. 21, 2020. Accessed: Nov. 17, 2026. [Online]. Available: <https://www.nbcnews.com/news/all/quibi-shutting-down-just-months-after-launching-n1244215>
10. J. Katzenberg and M. Whitman, "An open letter from Quibi," *Medium*, Oct. 21, 2020. Accessed: Nov. 18, 2026. [Online]. Available: <https://quibi-hq.medium.com/an-open-letter-from-quibi-8af6b415377f>
11. E. Migicovsky, *How to Talk to Users*. Y Combinator. Accessed: Nov. 12, 2026. [Online Video]. Available: <https://www.youtube.com/watch?v=MT4Ig2uqjTc>
