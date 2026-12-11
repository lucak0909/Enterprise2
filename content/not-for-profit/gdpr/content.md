---
title: "GDPR for Not-for-Profits and Research Centres"
path: not-for-profit
topic_order: 2
author: "Hugh Feehan"
status: draft # draft | review | final
ai_use: "Planning and source research. All outputs reviewed by Author" # declare any AI use here, or "none"
---

```figure
kind: art
art: private-parcel-worker
alt: "Pixel art: a charity worker in a violet hoodie stands in a depot between shelves of ordinary parcels, holding one parcel at their chest. It is bound in red tape both ways, with a gold padlock where the tape crosses."
```

## Introduction

Not-for-profits are not exempt from GDPR. They often hold the most sensitive data there is: health records, sexuality, details about children and people at risk. Yet they are usually small teams with no Data Protection Officer and no legal team.

Research centres face the same law from a different angle. A university lab or publicly funded research centre may hold interview recordings, health data or large datasets about thousands of people. It shares that data with collaborators, funders and other institutions.

This means that for an engineer working in either, GDPR becomes a requirement for every part of the infrastructure: the schema, the forms, the email tool, the backups, the logs and the research data pipeline.

The Ethics section covers *why* privacy matters, including data minimisation and privacy by design. The Startup path's Data Protection topic covers the GDPR basics. This topic covers what is *different* about not-for-profits and research centres and what the law makes you build.

**By the end of this section, you should be able to** recognise the GDPR risks that are specific to charities and research centres, explain what each one means for a system's design and judge whether a feature request can ship as written.

## Key Concepts

### 1. Special category data and vulnerable people

- Processing health, sexuality, religion or ethnicity data is banned unless an exception applies, such as explicit consent [1, Art. 9].
- One exception is written for this sector. A not-for-profit with a political, philosophical, religious or trade union aim may process its members' special category data, as long as it is not shared outside without consent [1, Art. 9(2)(d)].
- In Ireland, under-16s need a parent's consent for online services [2, s. 31].

### 2. Consent and donors

- Consent must be provable. Withdrawing it must be as easy as giving it [1, Art. 7].
- Email and SMS marketing generally need prior consent [3]. Postal fundraising to existing supporters can rely on *legitimate interests* instead, but people can always object to direct marketing [1, Art. 21].
- Donor data is a known risk area. In 2016, the UK regulator fined the RSPCA and the British Heart Foundation for secretly "wealth screening" supporters to estimate how much more they could be persuaded to give [4].

### 3. People's rights

- People can ask to see, correct or delete their data, or to stop marketing. Most of the time, you have **one month** to respond.

### 4. Third-party tools and volunteers

- Your email platform and CRM (customer relationship management system, the database of supporters) are processors: companies that handle personal data on your behalf. You stay responsible for them and need a contract with each.

### 5. Security and breaches

- Security must match the risk [1, Art. 32]. For special category data, that bar is high.
- A breach must be reported to the Data Protection Commission (DPC) within **72 hours** where feasible [5].

### 6. Research centres

Research has its own rules under GDPR. Some are more flexible and some are stricter:

- **More flexible.** Data collected for one purpose can be reused for research [1, Art. 5(1)(b)], kept longer [1, Art. 5(1)(e)] and in some cases exempted from the right to erasure where deletion would seriously impair the research [1, Art. 17(3)(d)].
- **The condition.** That flexibility only applies with "appropriate safeguards", such as pseudonymisation and data minimisation [1, Art. 89].
- **Stricter in Ireland.** Under the Health Research Regulations 2018, explicit consent is the default for using identifiable data in health research. The only alternative is a consent declaration from a national committee, granted only when getting consent is not possible and the public interest clearly outweighs it [6].
- **Before you collect.** High-risk processing, such as large-scale health data, needs a Data Protection Impact Assessment before it starts [1, Art. 35]. Research centres usually also need approval from a research ethics committee.

```figure
kind: cards
title: "In software"
columns: 3
cards:
  - { symbol: heart, title: "1. Special category data and vulnerable people", text: "Separate, role-restricted storage and age checks on sign-up." }
  - { symbol: postit-approval, title: "2. Consent and donors", text: "A consent record (who, when, which wording, which channel), not an `opted_in` column." }
  - { symbol: user, title: "3. People's rights", text: "A full data export, deletion that reaches every tool and a \"do not contact\" list." }
  - { symbol: servers, title: "4. Third-party tools and volunteers", text: "A list of every tool that touches personal data. Approved tools easy enough that volunteers don't need workarounds." }
  - { symbol: shield, title: "5. Security and breaches", text: "Encryption, access control and audit logs, so you can answer the regulator's first question: *whose data was affected?*" }
  - { symbol: cipher-lock, title: "6. Research centres", text: "A pseudonymisation step with the re-identification key stored separately. Consent records that track exactly which studies a participant agreed to. Synthetic or pseudonymised data for development and testing, never real participant records." }
```

## Case Study

### Mermaids: one wrong setting

Mermaids, a UK charity supporting transgender children, set up an internal email group in 2016. The CEO created it with the least secure settings by mistake, so it was listed publicly and indexed by Google [7].

- About 780 pages of emails, including 550 names and details of mental health and sexuality, stayed public for **almost three years**.
- A journalist found it, not the charity.
- In 2021 the UK regulator fined Mermaids £25,000, saying encryption or pseudonymisation could have protected the data.

**Closer to home:** the DPC fined MOVE Ireland, a domestic violence charity, €1,500 after it lost SD cards that may have held recordings of group sessions [8]. Small charities are not off the regulator's radar.

### In research: Royal Free and DeepMind

In 2015, the Royal Free NHS Foundation Trust in London gave Google DeepMind 1.6 million partial patient records to test *Streams*, an app to detect acute kidney injury. In 2017 the UK regulator ruled that the trust had broken data protection law [9]:

- It was not persuaded that 1.6 million records were **necessary and proportionate** only to test an app.
- Patients were **not told** their data was being used this way.
- There was no fine. The trust had to commit to changes, including a proper privacy impact assessment and an independent audit.

The app had a genuine health purpose. The failure was in the engineering process: real patient data was used for testing and the risk assessment came too late.

### Which controls would have prevented these failures?

```figure
kind: swap
left: "Failure"
right: "Control that would have helped"
rows:
  - { not: "Public-by-default settings (Mermaids)", but: "Private by default, checked by a second person" }
  - { not: "Unnoticed for three years (Mermaids)", but: "Regular review of what each tool exposes" }
  - { not: "Sensitive data in group email (Mermaids)", but: "Kept in an encrypted, access-controlled system" }
  - { not: "Real patient records used for testing (Royal Free)", but: "Synthetic or pseudonymised test data and a DPIA before any real data is shared" }
  - { not: "Patients not told (Royal Free)", but: "A clear privacy notice before the data is used for a new purpose" }
```

```figure
kind: cards
columns: 2
cards:
  - { symbol: notebook, title: "What these cases have in common", text: "None of the organisations set out to cause harm. Each failure came from a default, a shortcut or a step done too late. Those are exactly the decisions an engineer makes." }
```

## Put it into Practice

<!-- interactive: ship-it-or-block-it -->

```figure
kind: cards
title: "Ask these at code review"
columns: 3
cards:
  - { symbol: heart, title: "Sensitive?", text: "Is this sensitive data? Who can see it?" }
  - { symbol: postit-approval, title: "Agreed?", text: "Can we prove the person agreed to this?" }
  - { symbol: user, title: "Rights?", text: "Could we export, correct or delete it if someone asked?" }
  - { symbol: servers, title: "Tools?", text: "Which third-party tool does it end up in?" }
  - { symbol: shield, title: "Breach?", text: "If it leaked, would we know whose data it was?" }
```

### After you play

<!-- no checklist -->

Imagine you move from the charity to a university research centre. Its team asks you to build a dashboard for a mental health study. To speed things up, they want you to develop it against a copy of the live participant data.

1. What would you say to the request to use live data?
2. What would need to exist before any real participant data reaches your system?

<details>
<summary><strong>Click to reveal one reasoned approach</strong></summary>

Develop against synthetic or pseudonymised data instead. The Royal Free case shows that a good purpose does not make it necessary or proportionate to use real records for testing. Before real data arrives, the study should have ethics approval, a DPIA and explicit consent from participants that covers this use, as the Health Research Regulations require for health research in Ireland.

</details>

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: flag, title: "1. Your headline", text: "Which headline did you get? Which request decided it?" }
  - { symbol: spanner, title: "2. Your fixes", text: "Which request did you block that you could have fixed instead?" }
  - { symbol: talk, title: "3. With a partner", text: "Compare your answers about the live participant data with a partner. Where did you disagree?" }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md). The
     game's intro sets the scenario, so the page no longer introduces it. The original
     Exercise intro and Interactive Element notes, kept for the team:

## Exercise

### Ship It or Block It

You play the only engineer at a small Irish charity. Feature requests and pull requests arrive one at a time, and for each one you decide whether to **Ship** it, **Block** it or **Fix** it. Every request touches one of the Key Concepts above. Once all the requests are done, a journalist reviews what you shipped and publishes a story about the charity. That story is your final rating.

## Interactive Element (optional)

**Ship It or Block It (Exercise section).** A simple card-based game that can share a format with the other not-for-profit exercises. Each request appears as a card with three buttons: **Ship**, **Block** or **Fix**. A short explanation is shown after each choice.

At the end, a news outlet "finds the code" and publishes a headline based on the reader's choices. The headline is the score, from *"Small charity praised for protecting young people's data"* to *"Charity exposes service users' health details online"*.

**How it helps decision-making.** In a not-for-profit or research centre there is rarely a legal team checking your work, so GDPR decisions are made at code review. The game practises that moment. Instead of memorising articles, the reader learns to ask a few quick questions about any change:

- *Is this sensitive data, and who can see it?*
- *Can we prove the person agreed to this?*
- *Could we export, correct or delete it if someone asked?*
- *Which third-party tool does it end up in?*
- *If it leaked, would we know whose data it was?*

**Key takeaways:**

- GDPR is part of the engineer's job, not just the lawyers'.
- Most failures come from defaults and small decisions, like one wrong setting, not from deliberate wrongdoing.
- "Fix" is often a better answer than "Block": features can usually be built in a way that complies.
- The public judges a charity or research centre on how it treats people's data, and that trust is hard to win back.
-->

## Additional Resources

```figure
kind: cards
columns: 3
cards:
  - { symbol: notebook, title: "[GDPR full text](https://eur-lex.europa.eu/eli/reg/2016/679/oj)", text: "The regulation itself. Articles 5, 9, 17, 28, 32 and 89 are the most relevant to this topic." }
  - { symbol: books, title: "[Health Research Board: Health Research Regulations 2018](https://www.hrb.ie/funding/gdpr-guidance-for-researchers/health-research-regulations-2018/)", text: "The Irish rules on consent for health research, written for researchers." }
  - { symbol: warn, title: "[DPC: Breach notification](https://www.dataprotection.ie/organisations/know-your-obligations/breach-notification)", text: "What to do and by when if personal data is exposed." }
```

## References

1. European Parliament and Council of the European Union, *Regulation (EU) 2016/679 (General Data Protection Regulation)*, Official Journal of the European Union, vol. L 119, pp. 1–88, May 4, 2016. Accessed: Nov. 15, 2026. [Online]. Available: <https://eur-lex.europa.eu/eli/reg/2016/679/oj>
2. *Data Protection Act 2018*, No. 7 of 2018 (Ireland). Accessed: Nov. 17, 2026. [Online]. Available: <https://www.irishstatutebook.ie/eli/2018/act/7/section/31/enacted/en/html>
3. *European Communities (Electronic Communications Networks and Services) (Privacy and Electronic Communications) Regulations 2011*, S.I. No. 336 of 2011 (Ireland). Accessed: Nov. 15, 2026. [Online]. Available: <https://www.irishstatutebook.ie/eli/2011/si/336/made/en/print>
4. "ICO fines RSPCA and British Heart Foundation after Daily Mail exposé," *Civil Society*, 2016. Accessed: Nov. 12, 2026. [Online]. Available: <https://civilsociety.co.uk/news/ico-fines-rspca-and-british-heart-foundation-after-daily-mail-expose.html>
5. Data Protection Commission, "Breach notification." Accessed: Nov. 17, 2026. [Online]. Available: <https://www.dataprotection.ie/organisations/know-your-obligations/breach-notification>
6. Health Research Board, "Health Research Regulations 2018." Accessed: Nov. 17, 2026. [Online]. Available: <https://www.hrb.ie/funding/gdpr-guidance-for-researchers/health-research-regulations-2018/>
7. "ICO fines charity £25,000 for failing to keep hundreds of users' data safe," *Charity Times*, 2023. Accessed: Nov. 18, 2026. [Online]. Available: <https://www.charitytimes.com/ct/ICO-fines-charity-25000-for-failing-to-keep-hundreds-of-users-data-safe.php>
8. Data Protection Commission, "Inquiry into MOVE (Men Overcoming Violence) Ireland." Accessed: Nov. 12, 2026. [Online]. Available: <https://dataprotection.ie/en/dpc-guidance/decisions/inquiry-move-men-overcoming-violence-ireland>
9. "ICO rules UK hospital-DeepMind trial failed to comply with UK data protection law," *Inside Privacy*, Jul. 4, 2017. Accessed: Nov. 12, 2026. [Online]. Available: <https://www.insideprivacy.com/health-privacy/uk-hospital-deepmind-trial-failed-to-comply-with-uk-data-protection-law/>
