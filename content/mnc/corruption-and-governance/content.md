---
title: "Corruption & Governance"
path: mnc
topic_order: 3
author: "Andy Cao"
status: draft
ai_use: "Claude (Anthropic) used to help structure and draft; reviewed and edited by the author"
---

```figure
kind: art
title: "Who can alter or delete the audit log?"
art: audit-log-erased
alt: "Pixel art: a monitor at night showing an audit log, line after line of timestamps and entries. A pink eraser lies across one line, which is half rubbed out, with crumbs below it."
```

## Introduction

**Corruption** is "the abuse of public power for private gain" [1]. It shows up in many different forms, some of which include:

```figure
kind: cards
columns: 2
cards:
  - { symbol: coins, title: "Bribery or extortion", text: "A permit officer asks for an unofficial payment" }
  - { symbol: briefcase, title: "Embezzlement", text: "An official moves public money into their own account" }
  - { symbol: founders, title: "Favouritism", text: "A contract goes to a friend's company that put in a weaker bid" }
  - { symbol: scales, title: "State capture", text: "Powerful interests shape the rules for their own benefit" }
```

**Governance** is the rules and checks that make these hard to do and easy to catch.

At an MNC this isn't only for lawyers. Your company will operate where officials expect bribes, sell to governments and sit close to political power. Think of the tech CEOs at the January 2025 US inauguration: *who gets in the room when the rules are written?*

You probably won't be offered a bribe. You're more likely to **build the system** (the approval workflow, the audit log, the supplier database) that either makes corruption hard or makes it invisible.

---

## Key Concepts

### 1. "Grease" or "sand" in the wheels?

Some argue a bribe "greases the wheels" where regulation is slow. Others say corruption is sand in the wheels, adding cost and uncertainty and destroying trust [2]. The evidence mostly supports sand. More corrupt countries grow more slowly because they attract less investment [3]. A study of Ugandan firms found that bribes held back growth more than taxes did [4].

**In practice:** your company needs a permit to open a new data centre abroad. A local agent offers to speed it up with a "facilitation payment" (a small bribe for a routine step). That isn't a shortcut. Once paid, it's expected every time. It can also break the law at home (see Concept 4).

### 2. Political connections have a price

* When rumours spread that Indonesia's President Suharto was ill, the share prices of firms with ties to him dropped more than other firms' prices did. For the best-connected firms, around a quarter of their value came from those ties [5].
* After South Korea's 2007 election, state firms run by people in the president's network handed more contracts to firms in that same network. These contracts delivered worse results and were more often renegotiated upward [6].

**In practice:** a ministry gives its new tax system to a supplier whose owner is a friend of the minister. Another bid was better. The ministry gets worse software at a higher price. The price keeps rising after the contract is signed.

### 3. Corruption costs lives

A bribe often buys a way past a safety check, such as a building inspection or a factory visit. The cost shows up in death rates.

* Over a 30-year period, 83% of deaths from building collapses in earthquakes happened in countries more corrupt than their income would predict [7].
* Politically connected Chinese firms had 2 to 3 times the worker death rate of firms without those ties [8].

**In practice:** a hospital's software blocks any drug dose above a safe limit. If an administrator can quietly switch that check off, it fails the same way a bought building inspection does. That's why Concept 6 asks who can override a check.

### 4. The law follows MNCs across borders

An MNC can be prosecuted at home for a bribe paid abroad:

| Law | Why an MNC engineer should know it |
|---|---|
| **US Foreign Corrupt Practices Act (FCPA)** [9] | Requires **accurate books and internal controls**, so a system that hides payments is itself a violation |
| **UK Bribery Act 2010** [10, s. 7] | A company is guilty if it **fails to prevent** bribery, unless it had "adequate procedures" |
| **Ireland: Criminal Justice (Corruption Offences) Act 2018** [11, s. 18] | A company is liable for staff or agents' corruption, unless it took **all reasonable steps and exercised all due diligence** |

The company must **prove it had working controls**. Most of those are software. They include approval flows, segregation of duties (no one person can both make and approve a payment), audit logs and vendor checks.

### 5. What actually reduces corruption

```figure
kind: cards
title: "Approach and what it changes"
columns: 2
cards:
  - { symbol: door, title: "Reduce opportunities", text: "Less hidden discretion", label: "The engineering version", more: "Fewer manual overrides and readable rules" }
  - { symbol: eye, title: "Detect and respond", text: "Records, audits, consequences", label: "The engineering version", more: "Append-only logs, anomaly alerts" }
  - { symbol: talk, title: "Change expectations", text: "Professional norms", label: "The engineering version", more: "Code review culture" }
  - { symbol: shield, title: "Protect people", text: "Safe reporting", label: "The engineering version", more: "Fallbacks, appeals, anonymous channels" }
```

*(Adapted from [2].)*

**Audits work if they are credible.** In over 600 Indonesian village road projects, raising the audit probability from 4% to 100% cut missing spending by about **8 percentage points** [12].

### 6. Technology helps, but only if you design it carefully

Digital systems remove bargaining at the desk but create new risks, such as an administrator quietly changing the record. India's biometric smartcards made welfare payments **faster and less corrupt** [13]. But when the state of Jharkhand made people pass a fingerprint check to collect their food rations, **1.5 to 2 million people** who were entitled to them were cut off, at least for a while [14]. **Fallbacks and appeals are part of the design.**

Before shipping a system that handles money, permits or contracts, ask [2]:

1. Who can edit the eligibility rules?
2. Who can override a rejected application?
3. Who can alter or delete the audit log?
4. Who investigates the person with administrator access?

---

## Case Study

### Siemens: bribery as a business process

In December 2008, Siemens AG settled bribery charges for about **US$1.6 billion** across the US and Germany, then the largest penalty ever for foreign bribery. The SEC (the US Securities and Exchange Commission) found that between 2001 and 2007 Siemens made **4,283 payments totalling about US$1.4 billion** to government officials, winning work such as metro lines in Venezuela and national ID cards in Argentina [15].

The bribes were **built into everyday business processes**:

```figure
kind: cards
columns: 3
cards:
  - { symbol: coins, title: "Slush funds", text: 'Off-the-books "slush funds" (secret pots of cash).' }
  - { symbol: clipboard, title: "Sham consultants", text: 'Sham "consultants" paid on invented invoices.' }
  - { symbol: postit-approval, title: "Post-it approvals", text: "Approvals signed on removable Post-it notes, so no record showed who approved them." }
```

```figure
kind: cards
columns: 2
cards:
  - { symbol: notebook, title: "Lesson", text: "Each of these is a **failed governance control**. The controls that failed were vendor onboarding, invoice matching and audit trails. At MNC scale, corruption runs through systems. The same systems, designed well, are how it gets caught." }
```

---

## Put it into Practice

<!-- interactive: who-controls-the-audit-log -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: flag, title: "1. Your flags", text: "Which flag do you think is the weakest evidence? Why?" }
  - { symbol: snip-scope, title: "2. The checker", text: "The checker has three rules. What kind of bribe would pass all three?" }
  - { symbol: talk, title: "3. With a partner", text: "Compare your three decisions with a partner's. Where did you disagree?" }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md). The
     exercise's tenders and the two decisions now live in the game
     (interactive/who-controls-the-audit-log.yaml). In December 2026 the game was reworked to be
     simpler: one tender at a time (Clear it or Flag it, with the three rules shown first), a
     near-miss tender F, a decision about the Kestrel pattern, then the two system decisions.
     The original Exercise and Interactive Element, kept for the team:

## Exercise

### Spot the red flags

A sample from a public tender dataset:

| Tender | Bidders | Bidding period | Winner | Amendments after award |
|---|---|---|---|---|
| A | 6 | 30 days | NorthGrid Ltd | +3% |
| B | 1 | 4 days | Kestrel Systems | +0% |
| C | 5 | 28 days | Kestrel Systems | +62% |
| D | 1 | 35 days | MedScan GmbH | +2% |
| E | 2 | 3 days | Kestrel Systems | +41% |

1. Which tenders would you flag, and why?
2. For each flag, give **one innocent explanation**.
3. Write a rule (pseudo-code, SQL or Python) that flags tenders automatically.

<details>
<summary><strong>Click to reveal a suggested answer</strong></summary>

Based on the Open Contracting Partnership's *Red Flags* guide (2024):

* **B:** single bidder, very short period. *Innocent:* a genuine emergency.
* **C:** +62% amendment. *Innocent:* requirements changed.
* **E:** short period, large amendment. *Innocent:* Kestrel is the best supplier.
* **D:** single bidder only. *Innocent:* specialist work. A weak flag.
* **Pattern:** Kestrel wins 3 of 5. **Several flags on one supplier** justifies a closer look.

```python
def red_flags(t):
    flags = []
    if t.bidders == 1:            flags.append("single bidder")
    if t.bid_days < 7:            flags.append("short bidding period")
    if t.amendment_pct > 25:      flags.append("large amendment")
    return flags
```

A flag is a **reason to look**, not proof; send it to a human.

</details>


## Interactive Element (optional)

### Who controls the audit log?

**Scenario.** Your MNC is building a grants-approval platform for a government department. Applications are scored automatically.

**Decision 1. A senior official wants an "admin override" to approve applications below the threshold.**
A) Build it as requested.
B) Build it with a written reason, a second approver and a log the official can't edit.
C) Refuse any override.

<details>
<summary><strong>Reveal feedback</strong></summary>

**B.** A ban pushes exceptions into email; an unchecked override is hidden discretion. **Two people plus a permanent record** makes it auditable.

</details>

**Decision 2. The client wants fingerprint-only identity checks, with no other way to apply.**
A) Ship it; biometrics stop fraud.
B) Ship it with a staffed fallback, an appeal route and monitoring of false rejections.

<details>
<summary><strong>Reveal feedback</strong></summary>

**B.** See Key Concept 6: 1.5–2 million legitimate people were locked out in India.

</details>

### Idea for the web team

One decision at a time, ending with Key Concept 6's four questions as a checklist. Make the red-flag table tickable.
-->

## Additional Resources

```figure
kind: cards
columns: 3
cards:
  - { symbol: gauge, title: "[Corruption Perceptions Index](https://www.transparency.org/en/cpi)", text: "Country scores to check before entering a market.", cite: 'Transparency International, "Corruption perceptions index." Accessed: Nov. 13, 2026. [Online]. Available: [https://www.transparency.org/en/cpi](https://www.transparency.org/en/cpi)' }
  - { symbol: flag, title: "[Red Flags in Public Procurement](https://www.open-contracting.org/resources/red-flags-in-public-procurement-a-guide-to-using-data-to-detect-and-mitigate-risks/)", text: "Detecting risk from tender data.", cite: 'Open Contracting Partnership, "Red flags in public procurement: A guide to using data to detect and mitigate risks," Open Contracting Partnership, 2024. Accessed: Nov. 15, 2026. [Online]. Available: [https://www.open-contracting.org/resources/red-flags-in-public-procurement-a-guide-to-using-data-to-detect-and-mitigate-risks/](https://www.open-contracting.org/resources/red-flags-in-public-procurement-a-guide-to-using-data-to-detect-and-mitigate-risks/)' }
  - { symbol: play, title: "[Meet global corruption's hidden players](https://www.ted.com/talks/charmian_gooch_meet_global_corruption_s_hidden_players)", text: "A TED talk by a co-founder of Global Witness. She follows a president's son's mansions and sports cars back to the anonymous companies that hid the money.", cite: 'C. Gooch, *Meet Global Corruption''s Hidden Players*. (2013). TED. Accessed: Nov. 13, 2026. [Online Video]. Available: [https://www.ted.com/talks/charmian_gooch_meet_global_corruption_s_hidden_players](https://www.ted.com/talks/charmian_gooch_meet_global_corruption_s_hidden_players)' }
```

## References

1. World Bank, *Helping Countries Combat Corruption: The Role of the World Bank*. Washington, DC, USA: World Bank, 1997.
2. R. Gillanders, "Corruption: Why it matters, what we can do about it," presented at the Enterprise II Masterclass, Immersive Software Engineering, Univ. of Limerick, Limerick, Ireland, 2026.
3. P. Mauro, "Corruption and growth," *Quarterly Journal of Economics*, vol. 110, no. 3, pp. 681–712, 1995, doi: [10.2307/2946696](https://doi.org/10.2307/2946696).
4. R. Fisman and J. Svensson, "Are corruption and taxation really harmful to growth? Firm level evidence," *Journal of Development Economics*, vol. 83, no. 1, pp. 63–75, 2007, doi: [10.1016/j.jdeveco.2005.09.009](https://doi.org/10.1016/j.jdeveco.2005.09.009).
5. R. Fisman, "Estimating the value of political connections," *American Economic Review*, vol. 91, no. 4, pp. 1095–1102, 2001, doi: [10.1257/aer.91.4.1095](https://doi.org/10.1257/aer.91.4.1095).
6. D. Schoenherr, "Political connections and allocative distortions," *Journal of Finance*, vol. 74, no. 2, pp. 543–586, 2019, doi: [10.1111/jofi.12751](https://doi.org/10.1111/jofi.12751).
7. N. Ambraseys and R. Bilham, "Corruption kills," *Nature*, vol. 469, pp. 153–155, 2011, doi: [10.1038/469153a](https://doi.org/10.1038/469153a).
8. R. Fisman and Y. Wang, "The mortality cost of political connections," *Review of Economic Studies*, vol. 82, no. 4, pp. 1346–1382, 2015, doi: [10.1093/restud/rdv020](https://doi.org/10.1093/restud/rdv020).
9. *Foreign Corrupt Practices Act of 1977*, 15 U.S.C. §§ 78dd-1 et seq. and § 78m(b) (USA). Accessed: Nov. 18, 2026. [Online]. Available: <https://www.justice.gov/criminal/criminal-fraud/foreign-corrupt-practices-act>
10. *Bribery Act 2010*, c. 23 (UK). Accessed: Nov. 17, 2026. [Online]. Available: <https://www.legislation.gov.uk/ukpga/2010/23>
11. *Criminal Justice (Corruption Offences) Act 2018*, No. 9 of 2018 (Ireland). Accessed: Nov. 16, 2026. [Online]. Available: <https://www.irishstatutebook.ie/eli/2018/act/9/enacted/en/html>
12. B. A. Olken, "Monitoring corruption: Evidence from a field experiment in Indonesia," *Journal of Political Economy*, vol. 115, no. 2, pp. 200–249, 2007, doi: [10.1086/517935](https://doi.org/10.1086/517935).
13. K. Muralidharan, P. Niehaus, and S. Sukhtankar, "Building state capacity: Evidence from biometric smartcards in India," *American Economic Review*, vol. 106, no. 10, pp. 2895–2929, 2016, doi: [10.1257/aer.20141346](https://doi.org/10.1257/aer.20141346).
14. K. Muralidharan, P. Niehaus, and S. Sukhtankar, "Identity verification standards in welfare programs: Experimental evidence from India," *Review of Economics and Statistics*, vol. 107, no. 2, pp. 372–392, 2025, doi: [10.1162/rest_a_01296](https://doi.org/10.1162/rest_a_01296).
15. U.S. Securities and Exchange Commission, "SEC charges Siemens AG for engaging in worldwide bribery," press release 2008-294, Dec. 15, 2008. Accessed: Nov. 16, 2026. [Online]. Available: <https://www.sec.gov/newsroom/press-releases/2008-294-sec-charges-siemens-ag-engaging-worldwide-bribery>

<!-- Cited only in the old exercise kept in the Practice comment, and linked in Additional Resources: Open Contracting Partnership (2024) Red flags in public procurement: a guide to using data to detect and mitigate risks. -->
