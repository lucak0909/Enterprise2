---
title: "Corruption & Governance in Not-for-Profits"
path: not-for-profit # founder | startup | mnc | not-for-profit
topic_order: 3 # 
author: "Rosie McInerney"
status: final # draft | review | final
ai_use: "Claude used to research sources and to draft and edit the text and quiz."
---

```figure
kind: art
art: harbour-one-light
alt: "Pixel art: a small harbour on a lake at dusk, with a fountain's tall jet in the distance. Boats lie moored along a stone breakwater and on the quay stands a dark harbour house with one lit window."
```

## Introduction

**What governance and corruption mean.** *Governance* is how an organisation is directed and held to account: who makes decisions and who checks them. *Corruption* is "the abuse of entrusted power for private gain" [1]. The two are linked. Weak governance is usually what lets corruption happen and what keeps it hidden.

**Why not-for-profits are different.** A company has owners watching the money. A not-for-profit has none. Donors and funders give on trust. The people it serves rarely have a say in how it is run. Oversight therefore has to come from the board, internal controls and the regulator.

When that oversight fails, the damage spreads beyond one organisation. In 2013 it emerged that the Central Remedial Clinic, a Dublin charity, had used donations to top up senior salaries. Its public collections that year fell from over €400,000 to €190,000 [2].

**Why it matters to you.** Many of these controls now live in the systems engineers build and run: donation platforms, donor databases, finance tools and case records about the people the organisation helps. Those systems decide who can approve a payment, who can edit a record and what gets logged. In a small team, the engineer may also be the person who decides who gets access to what. If you build those systems, you are part of the organisation's governance, whether or not anyone tells you so.

**The scale in Ireland.** In 2025, the Charities Regulator received 681 concerns about the country's 11,466 registered charities, up 38% on 2024 [3], [4]. Governance was the most common type of concern [5].

## Key Concepts

### Why are not-for-profits vulnerable to corruption?

One of the biggest threats to not-for-profits is *insider fraud*, committed by someone inside the organisation: a trustee, an employee or a volunteer. A 2018 study of insider fraud in charities by the Charity Commission for England and Wales found [6]:

- **Missing controls** were the main enabler in 19 of 20 cases examined.
- **Too much trust** in one person or a lack of challenge and oversight enabled nearly 70% of frauds in its survey.
- **Small teams** make it hard to separate duties. Typical failures were a single signatory on the bank account and bank statements nobody reconciled.
- **Insiders at every level** were responsible: employees in 43% of cases, trustees in 33% and volunteers in 10%.

Ireland's Charities Regulator sees the same pattern of one individual taking excessive control of a charity [4].

Six ideas from charity governance, anti-corruption law and fraud prevention explain most of what goes wrong, including in the case study.

### Trustee oversight

- The board of trustees is legally responsible for overseeing the CEO and protecting the charity's assets.
- Irish charities must follow the [Charities Governance Code][code] [7]. Its six principles include *behaving with integrity*, *exercising control* and *being accountable and transparent*. A charity that does not meet one of the Code's standards must explain why.

### Conflicts of interest

- A conflict arises when a personal interest could influence a decision you make for the charity. For example, a trustee's company bids for the charity's IT contract.
- The Charities Regulator says conflicts are not the problem in themselves. Failing to manage them is [8].
- **In software:** a conflicts register and checks that flag a supplier whose bank details or address match a staff member's or trustee's.

### Bribery and the Criminal Justice (Corruption Offences) Act 2018

- **Bribery** means offering, giving, asking for or accepting a gift or advantage to influence how someone does their job. In a not-for-profit, it could be a supplier offering the person choosing a new donor database a free trip or a "consultancy fee". Or a staff member could take cash to move someone up a housing list.
- The [Criminal Justice (Corruption Offences) Act 2018][cjcoa] [9] is Ireland's main law on bribery and corruption. It covers the private sector as well as public officials. Its explanatory memorandum says it is meant to reach voluntary bodies such as charities [10].
- It works both ways. *Active corruption* is offering or giving a bribe. *Passive corruption* is asking for or accepting one. Most offences carry up to 10 years in prison and an unlimited fine [11].
- **The organisation can be guilty too.** Under section 18, a body corporate, such as a charity set up as a company, can be convicted if anyone acting on its behalf commits a corruption offence. Its only defence is to prove it took all reasonable steps and exercised all due diligence to prevent the offence [11].
- **It happens in tech.** A Twitter manager took bribes from Saudi officials in exchange for private details of the kingdom's critics and was jailed for 42 months [12]. At AT&T, a fraudster paid call-centre staff more than $1 million in bribes to unlock phones and later to install malware on the company's network [13]. Engineers hold exactly this kind of access. In a not-for-profit, it could be records about vulnerable service users or donors.

### Segregation of duties

- No one person should control a transaction from start to finish, for example by requesting, approving and paying the same invoice.
- **In software:** approval workflows that block self-approval and role-based access so no single account can do everything.

### The fraud triangle

Fraud usually needs three things at once:

```figure
kind: art
art: fraud-triangle-corners
alt: "Pixel art: a triangle with an iron weight at the top corner, an open padlock at the bottom left and a thought bubble at the bottom right."
layout: triangle
key:
  - { tone: amber, title: "Pressure", text: "A financial need or target" }
  - { tone: blue, title: "Opportunity", text: "A weakness that makes fraud possible" }
  - { tone: violet, title: "Rationalisation", text: "An excuse" }
  - { tone: grey, title: "Fraud" }
```

Opportunity is the easiest of the three to control [14]. Many of those controls are built into software.

### Whistleblowing

- Tips are the most common way fraud is detected. They uncovered 43% of the cases in the Association of Certified Fraud Examiners' 2024 global study [15].
- In Ireland, organisations with 50 or more employees must have internal channels for reporting wrongdoing. The law protects workers who use them [16].
- **In software:** a reporting tool that keeps the reporter's identity confidential, including from IT admins.

## Case Study

### Console, an Irish charity wound up in 2016

Console was a suicide bereavement charity founded by Paul Kelly in 2002. It was funded in part by the HSE. An HSE audit of its 2012 to 2014 finances found serious governance failures.

**Before you read on:** Console had 20 charity credit cards. Can you guess how many were held by the founder's family?

<!-- Interactive idea: let the reader type or pick a guess before the audit findings are revealed (11 of 20 cards; 63% of card spending). -->

**What the audit found** [17]:

```figure
kind: cards
columns: 3
cards:
  - { symbol: user, title: "One person in control", text: "Paul Kelly ran the charity entirely. He kept acting as a shadow director after resigning as a director in 2013." }
  - { symbol: postit-approval, title: "No approval for payments", text: "Payments to him and his wife had no contracts and no board approval." }
  - { symbol: coin, title: "Credit cards", text: "The Kelly family held 11 of the charity's 20 cards. Those cards accounted for 63% of card spending, or €464,777." }
  - { symbol: coins, title: "Cash", text: "There were no records of how €87,027 in cash withdrawals was used." }
  - { symbol: clipboard, title: "Records", text: "A clothing-allowance policy dated 2010 appeared to have been created only hours before it was emailed to the auditors." }
```

Console went into liquidation in July 2016, a few weeks after RTÉ broadcast the audit findings [18].

```figure
kind: cards
columns: 2
cards:
  - { symbol: play, title: "Watch", text: "[Console: The inside story of a con that shook the nation](https://www.rte.ie/news/primetime/2024/0222/1433824-console-inside-story/) [18]. The investigation began in 2012 with a phone call from a member of the public. It took about four years to gather the evidence. It is a reminder that tips are how most fraud comes to light." }
```

<!-- Interactive idea: embed "Console: The inside story of a con that shook the nation" if RTÉ allows embedding; otherwise show a link card. -->

### Which controls would have prevented these failures?

| Failure at Console | Governance concept | Control that would have helped |
| --- | --- | --- |
| One person in control | Trustee oversight | Board-approved roles, with system access granted by role and reviewed by the board |
| Payments to family with no approval | Conflicts of interest | Payments to related parties sent to the board for approval |
| Family cards, 63% of spending | Segregation of duties | Card limits and statements checked by someone other than the cardholder |
| Undocumented cash | Segregation of duties | Receipt required before a withdrawal is reconciled |
| Policy apparently created just before the audit | Accountability and transparency | Document version history that the author cannot edit |

## Put it into Practice

<!-- interactive: protect-the-charity -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: shield, title: "1. Your controls", text: "Which control did you leave out? Which incident got through because of it?" }
  - { symbol: founders, title: "2. A small team", text: "Which of your controls would be hardest to set up in a charity of five people?" }
  - { symbol: talk, title: "3. With a partner", text: "Compare your harbour with a partner's. Who spent their points better?" }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md). The
     game's intro sets the scenario, so the page no longer introduces it. The old lead-in,
     kept for the team: "You are the only software engineer at a small charity, with 10 points
     to spend on controls for the year. Pick your controls, then watch the year play out and
     see which incidents they catch." -->

### Quick check

Pick an answer to see if you're right.

**1. A software vendor bidding for a charity's new donor database offers the charity's IT lead a free trip to a conference abroad if she recommends their product. Under the Criminal Justice (Corruption Offences) Act 2018, which is true?**

- a) The Act doesn't apply, because it only covers bribes to public officials
- b) Both people commit an offence and the vendor's company can be liable too
- c) It's allowed if the IT lead declares the trip once the contract is signed
- d) Only the vendor's rep commits an offence, because he made the offer

<details>
<summary>Show answer</summary>

**Answer: b)** Both people commit an offence and the vendor's company can be liable too.

The Act covers the private sector and charities, not only public officials. Offering a bribe and accepting one are both offences. Under section 18 a company can be liable for what someone does on its behalf.

</details>

**2. A charity's board wants to reduce fraud risk. Which measure reduces opportunity rather than pressure or rationalisation?**

- a) A financial wellbeing programme for staff
- b) Ethics training on the charity's code of conduct
- c) A pay rise for the finance team
- d) Requiring two people to approve payments over €2,000

<details>
<summary>Show answer</summary>

**Answer: d)** Requiring two people to approve payments over €2,000.

A second approver removes the chance to act alone, which is the opportunity. The wellbeing programme and the pay rise address pressure. Ethics training addresses rationalisation.

</details>

**3. At a small charity, the finance officer can add new suppliers, approve invoices and release payments. She has worked there for 15 years and nothing has gone wrong. What is the main problem?**

- a) There is no problem, because she is trusted and the books balance
- b) It is a conflict of interest
- c) There is no segregation of duties: one person controls a payment from start to finish
- d) It only becomes a problem once a fraud is found

<details>
<summary>Show answer</summary>

**Answer: c)** There is no segregation of duties: one person controls a payment from start to finish.

The risk exists before anything goes wrong. In the Charity Commission's study, missing controls were the main enabler in 19 of 20 insider fraud cases. Too much trust in one person was the most common factor in its survey.

</details>

**4. A Twitter manager took bribes from Saudi officials. AT&T call-centre staff took more than $1 million in bribes from a fraudster. What were they being paid for?**

- a) Their access to systems and data
- b) Their seniority in the company
- c) Their control over the company's budget
- d) Their influence over which suppliers got contracts

<details>
<summary>Show answer</summary>

**Answer: a)** Their access to systems and data.

The bribes paid for what their logins let them do: look up private user details, unlock phones and install malware on the network. In a not-for-profit, the same goes for anyone with access to donor or service-user records, including engineers.

</details>

## Additional Resources

```figure
kind: cards
columns: 2
cards:
  - { symbol: clipboard, title: "[Charities Governance Code](https://www.charitiesregulator.ie/en/information-for-charities/charities-governance-code)", text: "The standards Irish charities must meet, with a checklist." }
  - { symbol: books, title: "[Focus on insider fraud in charities](https://www.gov.uk/government/publications/focus-on-insider-fraud-in-charities/focus-on-insider-fraud-research-report)", text: "The Charity Commission's research on how and why insider fraud happens." }
  - { symbol: flag, title: "[Red Flags in Public Procurement](https://open-contracting.org/redflags)", text: "How to detect corruption risks in data, with indicators you can build into software.", cite: 'Open Contracting Partnership, "Red flags in public procurement: A guide to using data to detect and mitigate risks," Open Contracting Partnership, 2024. Accessed: Nov. 9, 2026. [Online]. Available: [https://open-contracting.org/redflags](https://open-contracting.org/redflags)' }
  - { symbol: scales, title: "[Criminal Justice (Corruption Offences) Act 2018](https://www.irishstatutebook.ie/eli/2018/act/9/enacted/en)", text: "The full text of Ireland's anti-corruption law, on the Irish Statute Book." }
```


## References

1. Transparency International, "What is corruption?" Accessed: Nov. 15, 2026. [Online]. Available: <https://www.transparency.org/en/what-is-corruption>
2. "Irish charity controversy reduces income by 50 percent," *UK Fundraising*, Jun. 26, 2014. Accessed: Nov. 18, 2026. [Online]. Available: <https://fundraising.co.uk/?p=205309>
3. "Charities Regulator received 681 complaints about charities operating in Ireland last year," *Irish Examiner*, Jul. 20, 2026. Accessed: Nov. 12, 2026. [Online]. Available: <https://www.irishexaminer.com/news/arid-41882842.html>
4. "Governance issues linger at some charities," *Law Society Gazette*, Jul. 2026. Accessed: Nov. 18, 2026. [Online]. Available: <https://www.lawsociety.ie/gazette/top-stories/2026/july/governance-issues-linger-at-some-charities/>
5. "Charities Regulator's annual report highlights pattern of trustees not in control of their charity," *QIDN*. Accessed: Nov. 18, 2026. [Online]. Available: <https://qidn.ie/?p=3095>
6. Charity Commission for England and Wales, "Focus on insider fraud: Research report," Charity Commission, London, U.K., Apr. 26, 2018. Accessed: Nov. 18, 2026. [Online]. Available: <https://www.gov.uk/government/publications/focus-on-insider-fraud-in-charities/focus-on-insider-fraud-research-report>
7. Charities Regulator, *Charities Governance Code*. Dublin, Ireland: Charities Regulator, 2018. Accessed: Nov. 11, 2026. [Online]. Available: <https://www.charitiesregulator.ie/en/information-for-charities/charities-governance-code>
8. Charities Regulator, "Charities Regulator launches guide to help charity trustees manage conflicts of interest," press release, May 2018. Accessed: Nov. 17, 2026. [Online]. Available: <https://www.charitiesregulator.ie/en/information-for-the-public/press-releases-and-public-notices/2018/may/charities-regulator-launches-guide-to-help-charity-trustees-manage-conflicts-of-interest>
9. *Criminal Justice (Corruption Offences) Act 2018*, No. 9 of 2018 (Ireland). Accessed: Nov. 16, 2026. [Online]. Available: <https://www.irishstatutebook.ie/eli/2018/act/9/enacted/en>
10. "Anti-corruption legislation passed," *Legal 500*, Jun. 19, 2018. Accessed: Nov. 18, 2026. [Online]. Available: <https://www.legal500.com/intelligence/ireland/criminal-law/anti-corruption-legislation-passed>
11. Department of Justice (Ireland), "Minister Flanagan announces commencement of Criminal Justice (Corruption Offences) Act 2018," press release, Jul. 30, 2018. Accessed: Nov. 14, 2026. [Online]. Available: <https://www.gov.ie/en/department-of-justice-home-affairs-and-migration/press-releases/minister-flanagan-announces-commencement-of-criminal-justice-corruption-offences-act-2018/>
12. U.S. Department of Justice, "Former Twitter employee sentenced to 42 months in federal prison for acting as a foreign agent," press release, Dec. 2022. Accessed: Nov. 15, 2026. [Online]. Available: <https://www.justice.gov/opa/pr/former-twitter-employee-sentenced-42-months-federal-prison-acting-foreign-agent>
13. "Man who bribed AT&T employees to install malware on the company's network gets 12 years in prison," *The Record*, Dec. 13, 2022. Accessed: Nov. 18, 2026. [Online]. Available: <https://therecord.media/man-who-bribed-att-employees-to-install-malware-on-the-companys-network-gets-12-years-in-prison/>
14. Association of Government Accountants, "The fraud triangle." Accessed: Nov. 12, 2026. [Online]. Available: <https://www.agacgfm.org/resource/the-fraud-triangle/>
15. Association of Certified Fraud Examiners, "Occupational fraud 2024: A report to the nations," ACFE, Austin, TX, USA, 2024. Accessed: Nov. 15, 2026. [Online]. Available: <https://legacy.acfe.com/report-to-the-nations/2024/>
16. Workplace Relations Commission, "Important information for employers about new obligations under the Protected Disclosures (Amendment) Act 2022." Accessed: Nov. 16, 2026. [Online]. Available: <https://workplacerelations.ie/en/what_you_should_know/employer-obligations/protection-of-whistleblowers/new-obligations-under-the-protected-disclosures-amendment-act-2022/>
17. "Interim report raises concerns over Console," *RTÉ News*, Jun. 28, 2016. Accessed: Nov. 13, 2026. [Online]. Available: <https://www.rte.ie/news/2016/0628/798832-console-investigations>
18. RTÉ Prime Time, *Console: The Inside Story of a Con That Shook the Nation*. (Feb. 22, 2024). Accessed: Nov. 9, 2026. [Online Video]. Available: <https://www.rte.ie/news/primetime/2024/0222/1433824-console-inside-story/>


[code]: https://www.charitiesregulator.ie/en/information-for-charities/charities-governance-code
[cjcoa]: https://www.irishstatutebook.ie/eli/2018/act/9/enacted/en
 
