---
title: "Corruption & Governance"
path: founder # founder | startup | mnc | not-for-profit
topic_order: 4 # 1-4, sets this topic's position within the path (per founder home.md; confirm with Path Lead)
author: "Rory Linnane"
status: final # draft | review | final
ai_use: "Claude (AI assistant) used to plan the section structure and produce a first draft; content to be reviewed and fact-checked by the author." # update once you've rewritten it
---

<!--
A4 PLAN (~600-700 words of body text total)
  Introduction ............ ~80 words
  Key Concepts ............ ~300 words (5 short concepts)
  Case Study .............. ~130 words
  Exercise ................ ~100 words
  Interactive Element ..... note for devs (doesn't count toward the page)
  Additional Resources .... 4-5 links
-->

```figure
kind: art
title: "A startup's cash box"
art: cash-box
alt: "Pixel art of a small startup desk with one locked cash box and two keys."
```

## Introduction

Governance sounds like something just for big companies with boardrooms and compliance teams.
It isn't. The habits you set as a three-person startup (who can move money, who checks
the numbers, what you will and won't do to win a deal) become the culture of the company.
Most corporate scandals don't start with a villain. They start with a founder under
pressure, no one checking their work and one small shortcut that goes unchallenged.
This section covers what good governance looks like at startup scale and how to spot
corruption before it becomes your problem.

## Key Concepts

```figure
kind: cards
columns: 2
cards:
  - symbol: scales
    title: "1. Corporate governance."
    text: "This is the rules for who controls the company and who checks them. In Ireland, the **Companies Act 2014 (s.228)** [1, s. 228] sets out duties every company director must follow by law, founders included. Act honestly in the company's interest. Avoid conflicts of interest (where what is good for you pulls against what is good for the company). Take real care over every decision."
  - symbol: warn
    title: "2. Bribery and corruption."
    text: "Offering, giving or accepting anything of value to improperly influence a decision. This includes cash, gifts, \"consulting fees\" or a job for someone's relative. Under Ireland's **Criminal Justice (Corruption Offences) Act 2018** [2], a *company* can be liable for bribes paid by its employees or agents, unless it can show it took **all reasonable steps** to prevent them. Penalties include unlimited fines and up to 10 years' imprisonment."
  - symbol: founders
    title: "3. Conflicts of interest."
    text: "When a founder's personal interests clash with the company's. For example, hiring a partner's firm or trading with another company you own. These aren't automatically illegal, but they must be **disclosed and approved** by someone independent. Hidden conflicts are where fraud begins."
  - symbol: shield
    title: "4. Internal controls."
    text: "Simple checks that stop one person acting alone. *Separation of duties* means the person who approves a payment isn't the person who makes it. For example, any payment over €1,000 needs two founders to sign off or the bank account is reconciled monthly by someone who didn't spend the money."
  - symbol: talk
    title: "5. Honest reporting and speaking up."
    text: "Inflating user numbers or revenue to investors isn't \"fake it till you make it\", it's fraud. Ireland's **Protected Disclosures Act 2014** [3] protects workers who report wrongdoing. A startup where nobody can question the founder has no early-warning system."
```

## Case Study

**FTX (2019–2022).** FTX grew into one of the world's largest crypto exchanges, valued at
$32 billion in early 2022 [4]. Its founder, Sam Bankman-Fried, also controlled a trading
firm, Alameda Research. There was no independent board. Expenses were reportedly
approved over chat messages [5]. Customer deposits were quietly moved to Alameda and used for
trading, loans and property [6]. When customers rushed to withdraw in November 2022, roughly
**$8 billion** was missing and FTX collapsed into bankruptcy within days [5]. The new CEO,
John J. Ray III, who had overseen the Enron clean-up, told the court he had *"never in my
career seen such a complete failure of corporate controls."* [5] Bankman-Fried was convicted
of fraud in 2023 and sentenced to **25 years** [6].

```figure
kind: cards
columns: 2
cards:
  - { symbol: notebook, title: "Lesson", text: "An undisclosed related-party relationship (a deal with a company the founder also controls), no separation of duties and no independent oversight let one person's decisions go unchecked until it was too late." }
```

## Put it into Practice

<!-- interactive: red-flag-or-fine -->

```figure
kind: cards
title: "Talk it through"
columns: 2
cards:
  - { symbol: clipboard, title: "1. Your policy", text: "Write a three-rule governance policy your team could adopt *today*." }
  - { symbol: talk, title: "2. With a partner", text: "Compare it with a partner's. Which rule would have prevented the most damage at FTX?" }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md).
     The exercise's scenario and situations now live in the game (interactive/red-flag-or-fine.yaml).
     The original Exercise and spec, kept for the team:

## Exercise

You're the CTO of an ISE startup about to sign your first big public-sector contract.
Decide whether each situation is **Fine**, **Disclose it** or **Red flag**, and explain why
in one sentence:

1. The client's procurement officer suggests you hire their cousin as a "local consultant".
2. Your co-founder wants to rent office space from their parents at market rate.
3. A supplier sends the team a €40 box of chocolates at Christmas.
4. Your CEO wants to report "10,000 users" to investors. 10,000 have signed up; 900 are active.
5. Your CEO is the only person with access to the company bank account.

Then write a three-rule governance policy your team could adopt *today*. Compare it with a
partner's. Which rule would have prevented the most damage at FTX?

## Interactive Element (optional)

### Red Flag or Fine?

A swipe-card quiz based on the Exercise. Each card shows a short startup scenario; the
reader taps **Fine**, **Disclose it** or **Red flag**, then sees the answer and a one-line
reason.

**Suggested answers:**

- Hire the procurement officer's cousin → **Red flag**: a classic disguised bribe; the
  company is liable under the 2018 Act.
- Rent from a co-founder's parents at market rate → **Disclose it**: a conflict of interest
  that's fine if declared and approved.
- €40 Christmas chocolates → **Fine**: modest, open and not tied to a decision. (Flip to
  **Red flag** if it arrives mid-tender, or is a €400 hamper.)
- Report 10,000 "users" → **Red flag**: misleading investors; report active users.
- CEO is sole bank signatory → **Red flag**: no separation of duties.
- Bonus cards: a founder pays a "speed-up fee" to get a permit faster (**Red flag**: a
  facilitation payment, illegal in Ireland and the UK); a board adviser invests in your
  round (**Disclose it**).

**Result:** score out of 7, plus a "governance health" meter. Ending line: *"FTX lost $8
billion with no one checking the founder."*

**Accessibility:** keyboard-friendly cards; answers stated in text, not just colour.
-->

## Additional Resources

```figure
kind: cards
columns: 3
cards:
  - { symbol: ear, title: "[Transparency International Ireland](https://www.transparency.ie)", text: "Anti-corruption guidance and the Speak Up helpline.", cite: 'Transparency International Ireland, "Transparency International Ireland." Accessed: Nov. 16, 2026. [Online]. Available: [https://www.transparency.ie](https://www.transparency.ie)' }
  - { symbol: scales, title: "[Criminal Justice (Corruption Offences) Act 2018](https://www.irishstatutebook.ie/eli/2018/act/9/enacted/en/html)", text: "The Act itself, on the Irish Statute Book.", cite: '*Criminal Justice (Corruption Offences) Act 2018*, No. 9 of 2018 (Ireland). Accessed: Nov. 16, 2026. [Online]. Available: [https://www.irishstatutebook.ie/eli/2018/act/9/enacted/en/html](https://www.irishstatutebook.ie/eli/2018/act/9/enacted/en/html)' }
  - { symbol: briefcase, title: "[Corporate Enforcement Authority (Ireland)](https://cea.gov.ie)", text: "Guidance on directors' duties.", cite: 'Corporate Enforcement Authority, "Corporate Enforcement Authority (Ireland)." Accessed: Nov. 13, 2026. [Online]. Available: [https://cea.gov.ie](https://cea.gov.ie)' }
  - { symbol: warn, title: "[Bribery Act 2010 guidance](https://www.gov.uk/government/publications/bribery-act-2010-guidance)", text: "UK Ministry of Justice guidance on \"adequate procedures\".", cite: 'U.K. Ministry of Justice, "The Bribery Act 2010: Guidance," Ministry of Justice, London, U.K., Mar. 2011. Accessed: Nov. 16, 2026. [Online]. Available: [https://www.gov.uk/government/publications/bribery-act-2010-guidance](https://www.gov.uk/government/publications/bribery-act-2010-guidance)' }
  - { symbol: books, title: "[Institute of Directors Ireland](https://www.iodireland.ie)", text: "Governance resources for small companies.", cite: 'Institute of Directors Ireland, "Institute of Directors Ireland." Accessed: Nov. 18, 2026. [Online]. Available: [https://www.iodireland.ie](https://www.iodireland.ie)' }
```

## References

1. *Companies Act 2014*, No. 38 of 2014 (Ireland). Accessed: Nov. 17, 2026. [Online]. Available: <https://www.irishstatutebook.ie/eli/2014/act/38/enacted/en/html>
2. *Criminal Justice (Corruption Offences) Act 2018*, No. 9 of 2018 (Ireland). Accessed: Nov. 16, 2026. [Online]. Available: <https://www.irishstatutebook.ie/eli/2018/act/9/enacted/en/html>
3. *Protected Disclosures Act 2014*, No. 14 of 2014 (Ireland). Accessed: Nov. 16, 2026. [Online]. Available: <https://www.irishstatutebook.ie/eli/2014/act/14/enacted/en/html>
4. R. Browne, "Cryptocurrency exchange FTX hits $32 billion valuation despite bear market fears," *CNBC*, Jan. 31, 2022. Accessed: Nov. 16, 2026. [Online]. Available: <https://www.cnbc.com/2022/01/31/crypto-exchange-ftx-valued-at-32-billion-amid-bitcoin-price-plunge.html>
5. R. Goswami, "Emoji for expenses, penthouses and slipshod accounting: The most damning details from new FTX CEO's report," *CNBC*, Nov. 17, 2022. Accessed: Nov. 18, 2026. [Online]. Available: <https://www.cnbc.com/2022/11/17/ftx-filing-reveals-slipshod-accounting-freewheeling-expenses-perks.html>
6. U.S. Attorney's Office, Southern District of New York, "Samuel Bankman-Fried sentenced to 25 years in prison," press release 24-106, Mar. 28, 2024. Accessed: Nov. 17, 2026. [Online]. Available: <https://www.justice.gov/usao-sdny/pr/samuel-bankman-fried-sentenced-25-years-prison>
