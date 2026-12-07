---
title: "Corruption & Governance in Not-for-Profits"
path: not-for-profit # founder | startup | mnc | not-for-profit
topic_order: 3 # 
author: "Rosie McInerney"
status: draft # draft | review | final
ai_use: "Claude used to research sources and to draft and edit the text and quiz."
---

## Introduction

**What governance and corruption mean.** *Governance* is how an organisation is directed and held to account: who makes decisions, and who checks them. *Corruption* is "the abuse of entrusted power for private gain" ([Transparency International][ti]). The two are linked. Weak governance is usually what lets corruption happen, and what keeps it hidden.

**Why not-for-profits are different.** A company has owners watching the money. A not-for-profit has none. Donors and funders give on trust, and the people it serves rarely have a say in how it is run. Oversight therefore has to come from the board, internal controls and the regulator.

When that oversight fails, the damage spreads beyond one organisation. In 2013 it emerged that the Central Remedial Clinic, a Dublin charity, had used donations to top up senior salaries. Its public collections that year fell from over €400,000 to €190,000 ([UK Fundraising][crc]).

**Why it matters to you.** Many of these controls now live in the systems engineers build and run: donation platforms, donor databases, finance tools and case records about the people the organisation helps. Those systems decide who can approve a payment, who can edit a record and what gets logged. In a small team, the engineer may also be the person who decides who gets access to what. If you build those systems, you are part of the organisation's governance, whether or not anyone tells you so.

**The scale in Ireland.** In 2025, the Charities Regulator received 681 concerns about the country's 11,466 registered charities, up 38% on 2024 ([Irish Examiner][ie-2025], [Law Society Gazette][lsg-2026]). Governance was the most common type of concern ([QIDN][qidn]).

## Key Concepts

### Why are not-for-profits vulnerable to corruption?

One of the biggest threats to not-for-profits is *insider fraud*, committed by someone inside the organisation: a trustee, an employee or a volunteer. A 2018 study of insider fraud in charities by the Charity Commission for England and Wales found ([Charity Commission][cc-insider]):

- **Missing controls** were the main enabler in 19 of 20 cases examined.
- **Too much trust** in one person, or a lack of challenge and oversight, enabled nearly 70% of frauds in its survey.
- **Small teams** make it hard to separate duties. Typical failures were a single signatory on the bank account and bank statements nobody reconciled.
- **Insiders at every level** were responsible: employees in 43% of cases, trustees in 33% and volunteers in 10%.

Ireland's Charities Regulator sees the same pattern of one individual taking excessive control of a charity ([Law Society Gazette][lsg-2026]).

Six ideas from charity governance, anti-corruption law and fraud prevention explain most of what goes wrong, including in the case study.

### Trustee oversight

- The board of trustees is legally responsible for overseeing the CEO and protecting the charity's assets.
- Irish charities must follow the [Charities Governance Code][code]. Its six principles include *behaving with integrity*, *exercising control* and *being accountable and transparent*. A charity that does not meet one of the Code's standards must explain why.

### Conflicts of interest

- A conflict arises when a personal interest could influence a decision you make for the charity. For example, a trustee's company bids for the charity's IT contract.
- The Charities Regulator says conflicts are not the problem in themselves; failing to manage them is ([Charities Regulator][cr-coi]).
- **In software:** a conflicts register, and checks that flag a supplier whose bank details or address match a staff member's or trustee's.

### Bribery and the Criminal Justice (Corruption Offences) Act 2018

- **Bribery** means offering, giving, asking for or accepting a gift or advantage to influence how someone does their job. In a not-for-profit, it could be a supplier offering the person choosing a new donor database a free trip or a "consultancy fee", or a staff member taking cash to move someone up a housing list.
- The [Criminal Justice (Corruption Offences) Act 2018][cjcoa] is Ireland's main law on bribery and corruption. It covers the private sector as well as public officials, and its explanatory memorandum says it is meant to reach voluntary bodies such as charities ([Legal 500][l500]).
- It works both ways. *Active corruption* is offering or giving a bribe; *passive corruption* is asking for or accepting one. Most offences carry up to 10 years in prison and an unlimited fine ([gov.ie][govie-cjcoa]).
- **The organisation can be guilty too.** Under section 18, a body corporate, such as a charity set up as a company, can be convicted if anyone acting on its behalf commits a corruption offence. Its only defence is to prove it took all reasonable steps and exercised all due diligence to prevent the offence ([gov.ie][govie-cjcoa]).
- **It happens in tech.** A Twitter manager took bribes from Saudi officials in exchange for private details of the kingdom's critics, and was jailed for 42 months ([US DOJ][doj-twitter]). At AT&T, a fraudster paid call-centre staff more than $1 million in bribes to unlock phones, and later to install malware on the company's network ([The Record][record-att]). Engineers hold exactly this kind of access; in a not-for-profit, it could be records about vulnerable service users or donors.

### Segregation of duties

- No one person should control a transaction from start to finish, for example by requesting, approving and paying the same invoice.
- **In software:** approval workflows that block self-approval, and role-based access so no single account can do everything.

### The fraud triangle

Fraud usually needs three things at once:

![The fraud triangle: fraud needs pressure (a financial need or target), opportunity (a weakness that makes fraud possible) and rationalisation (an excuse), all at once.](/diagrams/fraud-triangle.svg)

Opportunity is the easiest of the three to control ([AGA][aga]), and many of those controls are built into software.

### Whistleblowing

- Tips are the most common way fraud is detected. They uncovered 43% of the cases in the Association of Certified Fraud Examiners' 2024 global study ([ACFE][acfe]).
- In Ireland, organisations with 50 or more employees must have internal channels for reporting wrongdoing, and the law protects workers who use them ([WRC][wrc]).
- **In software:** a reporting tool that keeps the reporter's identity confidential, including from IT admins.

## Case Study

### Console, an Irish charity wound up in 2016

Console was a suicide bereavement charity founded by Paul Kelly in 2002. It was funded in part by the HSE. An HSE audit of its 2012 to 2014 finances found serious governance failures.

**Before you read on:** Console had 20 charity credit cards. Can you guess how many were held by the founder's family, and what share of all card spending went through them?

<!-- Interactive idea: let the reader type or pick a guess before the audit findings are revealed (11 of 20 cards; 63% of card spending). -->

**What the audit found** ([RTÉ][rte-audit]):

- **One person in control.** Paul Kelly ran the charity entirely. He kept acting as a shadow director after resigning as a director in 2013.
- **No approval for payments.** Payments to him and his wife had no contracts and no board approval.
- **Credit cards.** The Kelly family held 11 of the charity's 20 cards. Those cards accounted for 63% of card spending, or €464,777.
- **Cash.** There were no records of how €87,027 in cash withdrawals was used.
- **Records.** A clothing-allowance policy dated 2010 appeared to have been created only hours before it was emailed to the auditors.

Console went into liquidation in July 2016, a few weeks after RTÉ broadcast the audit findings ([RTÉ][rte-video]).

**Watch:** [Console: The inside story of a con that shook the nation][rte-video] (RTÉ Prime Time, 2024). The investigation began in 2012 with a phone call from a member of the public, and it took about four years to gather the evidence. It is a reminder that tips are how most fraud comes to light.

<!-- Interactive idea: embed "Console: The inside story of a con that shook the nation" if RTÉ allows embedding; otherwise show a link card. -->

### Which controls would have prevented these failures?

| Failure at Console | Governance concept | Control that would have helped |
| --- | --- | --- |
| One person in control | Trustee oversight | Board-approved roles; system access granted by role and reviewed by the board |
| Payments to family with no approval | Conflicts of interest | Payments to related parties sent to the board for approval |
| Family cards, 63% of spending | Segregation of duties | Card limits; statements checked by someone other than the cardholder |
| Undocumented cash | Segregation of duties | Receipt required before a withdrawal is reconciled |
| Policy apparently created just before the audit | Accountability and transparency | Document version history that the author cannot edit |

## Exercise

### Protect the charity

You are the only software engineer at Harbour Light, a fictional Dublin charity with 30 staff. The board gives you **10 points** of time and money to spend on controls for the coming year. You can't afford everything, so choose carefully.

1. Pick your controls. Their costs add up to 18 points, so you can only afford some of them.
2. Read what happens during the year, and check which incidents your controls would have caught.

| Control | Cost |
| --- | --- |
| Two-person approval for payments over €2,000 | 3 |
| Monthly card statements checked by someone other than the cardholder | 2 |
| A conflicts-of-interest register, checked when a new supplier is added | 2 |
| A gifts and hospitality log | 1 |
| A confidential reporting channel for staff (required by law at 50 or more employees) | 2 |
| An automatic check that supplier bank details don't match staff records | 2 |
| Role-based access to donor data, reviewed every quarter | 3 |
| An annual external audit | 3 |

**The year's incidents**

1. The CEO's family uses charity credit cards for personal shopping.
2. The finance officer sets up a fake supplier, paid into their own bank account, and pays it invoices of €2,500.
3. Someone offers a fundraising assistant cash for a copy of the donor list.
4. A trustee's company wins the IT contract without declaring the trustee's interest.
5. A database vendor offers the staff member choosing a new system a free trip to a conference abroad.

<details>
<summary>Check your year</summary>

| Incident | Caught by |
| --- | --- |
| 1. Family card spending | Monthly card statement check, or a colleague using the reporting channel |
| 2. Fake supplier | Supplier bank-detail check, or two-person approval |
| 3. Bribe for the donor list | Role-based access to donor data, or a colleague using the reporting channel |
| 4. Trustee's undeclared interest | Conflicts-of-interest register |
| 5. Vendor's free trip | Gifts and hospitality log, or a colleague using the reporting channel |

The annual audit catches none of these in time: it reviews the accounts after the year has ended, so it can't stop a problem while it's happening. The cheapest strong combination is the reporting channel, the bank-detail check and the conflicts register: 6 points, and all five incidents are caught. This is why tips matter so much, and why controls that look small often do the most work.

</details>

<!--
MINI-GAME PLACEHOLDER: "Protect the charity" (not built yet)

The text above is the reading version and stays on the page. The game is built
on the UI branch (it needs a custom component; it doesn't fit the decision-game
engine). Prompt for Claude Code, to use once on the UI branch:

  Build the "Protect the charity" mini-game for content/not-for-profit/corruption-and-governance,
  as a custom component game like components/interactive/MissionRunwaySim.tsx.
  - Register it in components/interactive/InteractiveView.tsx, add
    content/not-for-profit/corruption-and-governance/interactive/protect-the-charity.yaml
    (id, title, component), and replace this whole comment with an
    "interactive: protect-the-charity" marker comment (the format is in
    content/README.md) so the game appears here.
    Prompt to actually make the game work:
  - Use only the controls, costs, incidents and catch rules in this Exercise
    section's tables. Don't add new ones. Component games keep their data in
    the component (the YAML only names it), so copy the tables into a small
    typed data file next to the component, and keep it word-for-word.
  - Call the onComplete prop when the results screen appears, so finishing
    the game clears this topic's checkpoint (see MissionRunwaySim).
  Two screens only:
  1. Pick: all eight controls as a checklist that stays visible, each with its
     cost. A "Points left: X / 10" counter updates as you tick. A control you
     can't afford is disabled and says why. Ticking never goes over 10.
     Button: "Start the year".
  2. Results, on one screen: "X of 5 caught" at the top, then each incident with
     CAUGHT or MISSED and one line naming the control of yours that caught it,
     or the control that would have. Then the controls you picked and the points
     you spent, and a short message that depends on the score. Anyone who didn't
     catch all five for 6 points is told the cheapest full combination (reporting
     channel + bank-detail check + conflicts register = 6 points). If they bought
     the audit, say in one line why it caught nothing in time. "Try again" goes
     back to the pick screen with their picks still ticked.
  No "You: ..." lines, no per-pick feedback, no references to the case study.
  Accessibility: native checkboxes in a fieldset with a legend; the points-left
  counter in an aria-live="polite" region; disabled controls explain why in
  text, not colour alone; focus moves to the results heading when the year
  starts, and back to the pick heading on "Try again"; CAUGHT/MISSED are words,
  not just colours. Use the accessibility and mobile-native skills, and keep to
  the Arcade CRT look in docs/ui-design.md.
  Add tests for the catch rules (every affordable combination) next to the
  existing ones in test/.
-->

## Additional Resources

- [Charities Governance Code][code]: the standards Irish charities must meet, with a checklist.
- [Focus on insider fraud in charities][cc-insider]: the Charity Commission's research on how and why insider fraud happens.
- [Red Flags in Public Procurement][ocp]: how to detect corruption risks in data, with indicators you can build into software.
- [Criminal Justice (Corruption Offences) Act 2018][cjcoa]: the full text of Ireland's anti-corruption law, on the Irish Statute Book.


**Sources:**

- [Transparency International: What is corruption?][ti]
- [UK Fundraising: Central Remedial Clinic donations fall][crc]
- [Irish Examiner: Charities Regulator received 681 complaints][ie-2025]
- [Law Society Gazette: Governance issues linger at some charities][lsg-2026]
- [QIDN: Charities Regulator 2025 annual report][qidn]
- [Charity Commission: Focus on insider fraud in charities][cc-insider]
- [Charities Regulator: Charities Governance Code][code]
- [Charities Regulator: Guide to managing conflicts of interest][cr-coi]
- [Irish Statute Book: Criminal Justice (Corruption Offences) Act 2018][cjcoa]
- [Legal 500: Anti-corruption legislation passed][l500]
- [gov.ie: Commencement of the Criminal Justice (Corruption Offences) Act 2018][govie-cjcoa]
- [US DOJ: Former Twitter employee sentenced to 42 months][doj-twitter]
- [The Record: Man who bribed AT&T employees to install malware gets 12 years][record-att]
- [AGA: The fraud triangle][aga]
- [ACFE: Occupational Fraud 2024, A Report to the Nations][acfe]
- [WRC: Obligations under the Protected Disclosures (Amendment) Act 2022][wrc]
- [RTÉ: Interim report raises concerns over Console][rte-audit]
- [RTÉ Prime Time: Console, the inside story of a con that shook the nation][rte-video]

<!-- Reference link definitions used throughout the page. -->

[ti]: https://www.transparency.org/en/what-is-corruption
[crc]: https://fundraising.co.uk/?p=205309
[ie-2025]: https://www.irishexaminer.com/news/arid-41882842.html
[lsg-2026]: https://production.lawsociety.ie/gazette/top-stories/2026/july/governance-issues-linger-at-some-charities/
[qidn]: https://qidn.ie/?p=3095
[cc-insider]: https://www.gov.uk/government/publications/focus-on-insider-fraud-in-charities/focus-on-insider-fraud-research-report
[code]: https://www.charitiesregulator.ie/en/information-for-charities/charities-governance-code
[cr-coi]: https://www.charitiesregulator.ie/ga/faisnéis-don-phobal/ár-nuacht/2018/may/charities-regulator-launches-guide-to-help-charity-trustees-manage-conflicts-of-interest
[cjcoa]: https://www.irishstatutebook.ie/eli/2018/act/9/enacted/en
[l500]: https://www.legal500.com/intelligence/ireland/criminal-law/anti-corruption-legislation-passed
[govie-cjcoa]: https://www.gov.ie/en/department-of-justice-home-affairs-and-migration/press-releases/minister-flanagan-announces-commencement-of-criminal-justice-corruption-offences-act-2018/
[doj-twitter]: https://www.justice.gov/opa/pr/former-twitter-employee-sentenced-42-months-federal-prison-acting-foreign-agent
[record-att]: https://therecord.media/man-who-bribed-att-employees-to-install-malware-on-the-companys-network-gets-12-years-in-prison/
[aga]: https://www.agacgfm.org/resource/the-fraud-triangle/
[acfe]: https://legacy.acfe.com/report-to-the-nations/2024/
[wrc]: https://workplacerelations.ie/en/what_you_should_know/employer-obligations/protection-of-whistleblowers/new-obligations-under-the-protected-disclosures-amendment-act-2022/
[rte-audit]: https://www.rte.ie/news/2016/0628/798832-console-investigations
[rte-video]: https://www.rte.ie/news/primetime/2024/0222/1433824-console-inside-story/
[ocp]: https://open-contracting.org/redflags
 