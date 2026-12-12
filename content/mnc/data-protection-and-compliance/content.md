---
title: "Data Protection & Compliance"
path: mnc
topic_order: 2
author: "Sarah"
status: final
ai_use: "Claude (Anthropic) helped structure the page and drafted the game's feedback and the code example. Reviewed and edited by the author."
---
 
```figure
kind: art
art: open-bucket-spill
alt: "Pixel art: a blue storage bucket with its lid off and leaning beside it. Sheets of data, each a small grid like a spreadsheet, spill out of its open top and scatter across the floor."
```
 
## Introduction
 
Data protection law sets the rules for what you can do with information about people: what you collect, why, where you store it, who can see it and when you delete it. In the EU that law is the **General Data Protection Regulation (GDPR)**. It applies to anyone handling EU residents' data, wherever they are based [1, Art. 3].
 
For engineers joining an MNC, Ireland is a special case. Meta, Google, TikTok, LinkedIn and Apple run their EU operations from Dublin, so under the "one-stop-shop" rule (a company deals with the regulator where its main EU base is) [1, Art. 56], Ireland's **Data Protection Commission (DPC)** leads most big tech cases. Fines can reach **€20 million or 4% of worldwide annual turnover, whichever is higher** [1, Art. 83(5)].
 
At an MNC you'll meet GDPR as privacy reviews, data classification, retention jobs and deletion tickets. Developers often equate privacy with security and struggle to put GDPR into code [2], [3].
 
---
 
## Key Concepts
 
### 1. Personal data: wider than you think
 
```figure
kind: cards
columns: 3
cards:
  - { symbol: user, title: "Personal data", text: "**Personal data** is any information relating to an identifiable living person [1, Art. 4(1)]. That includes names and emails, but also IP addresses, device IDs, cookie IDs, location and internal user IDs." }
  - { symbol: heart, title: "Special category data", text: "**Special category data** [1, Art. 9], such as health, biometrics, religion and sexual orientation, is prohibited by default unless a specific exception applies." }
  - { symbol: cipher-lock, title: "Pseudonymised", text: "**Pseudonymised** data, like a hashed email, can be linked back to a person, so it **is still personal data** [1, Recital 26]. Only truly anonymised data falls outside GDPR." }
```
 
### 2. The principles as design constraints [1, Art. 5]
 
| Principle | What it means in code |
|---|---|
| Purpose limitation | A table collected for fraud detection isn't reused for ad targeting |
| Data minimisation | Store "over 18: yes/no" instead of a full date of birth if that's all you need |
| Storage limitation | TTLs (time-to-live settings that expire stored data), retention jobs and log expiry |
| Integrity and confidentiality | Encryption, least-privilege access, nothing sensitive in logs |
| Accountability | Design docs, audit logs and DPIAs (Data Protection Impact Assessments) that prove the above |
 
### 3. Lawful bases [1, Art. 6]
 
Every activity needs one of six bases: **consent, contract, legal obligation, vital interests, public task** or **legitimate interests**. Consent is often not the right one. A delivery address falls under **contract** and security logging under **legitimate interests**. Where consent is used, pre-ticked boxes don't count [1, Art. 4(11)].
 
### 4. Privacy by design, rights and breaches
 
* **Privacy by design and by default** [1, Art. 25]: build protection in from the start and make the most private option the default.
* **DPIAs** [1, Art. 35]: high-risk processing needs a Data Protection Impact Assessment before launch. Many teams use **LINDDUN** [4], a privacy version of STRIDE, a common method for listing security threats.
* **Data subject rights** [1, Arts. 15–22]: access, rectification, erasure, portability and objection, normally answered **within one month** [1, Art. 12(3)]. The hard part is finding every copy: caches, warehouses, backups, logs.
* **Breaches** [1, Arts. 33–34]: notify the regulator **within 72 hours** of becoming aware and tell affected users if the risk is high. Accidental internal exposure counts.

---
 
## Case Study
 
### Meta
 
```figure
kind: cards
columns: 2
cards:
  - { symbol: servers, title: "The architecture problem: €1.2 billion (2023)", text: "In May 2023 the DPC fined Meta Platforms Ireland **€1.2 billion**, the largest GDPR fine to date. It also ordered Meta to suspend transfers of EU users' data to the US. Its contractual safeguards didn't protect EU users from US surveillance [5]." }
  - { symbol: access-key, title: "The logging problem: €91 million (2024)", text: "In 2019 Meta discovered that hundreds of millions of Facebook and Instagram passwords had been stored in **plaintext** on internal systems, largely through logging, searchable by thousands of staff. No outsider saw them, but in 2024 the DPC fined Meta **€91 million** for weak security and failing to report the breach [1, Arts. 32, 33], [6]." }
```
 
```figure
kind: cards
columns: 2
cards:
  - { symbol: notebook, title: "Lesson", text: "A region setting or a single log line can cost millions, with no attacker needed." }
```
 
---
 
## Put it into Practice

### Trim the sign-up form

<!-- no checklist -->

A music streaming MNC's free sign-up form asks for:

```ts
// Saved for every new user
interface SignUp {
  fullName: string;
  email: string;
  password: string;
  dateOfBirth: string;
  gender: string;
  phoneNumber: string;
  homeAddress: string;
  favouriteGenres: string[];
  // Irish national ID number
  ppsNumber: string;
  profilePhoto: File;
}
```

1. Which fields would you remove, make optional or change? Why?
2. For each field you keep, which lawful basis applies?

<details>
<summary><strong>Click to reveal a suggested answer</strong></summary>

* **Keep:** email and password (**contract**: needed to run the account).
* **Change:** date of birth to a simple age check, if that's all the service needs (**data minimisation**).
* **Make optional:** gender, favourite genres and profile photo, with **consent** for any use beyond the core service, such as recommendations or marketing.
* **Remove:** phone number and home address, unless a specific feature needs them.
* **Remove completely:** the PPS number. A streaming service has no reason to collect a national ID number.

</details>

### The 72-Hour Clock

<!-- interactive: 72-hour-clock -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: warn, title: "1. Your first move", text: "What did you do when you found the bucket? What would make you hesitate to report it in real life?" }
  - { symbol: clipboard, title: "2. Your form", text: "Which field from the sign-up form did you find hardest to decide on?" }
  - { symbol: talk, title: "3. With a partner", text: "Compare your trimmed form with a partner's. Which lawful bases did you disagree on?" }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md). The
     72-Hour Clock asks a different question from the sign-up form, so the worked exercise stays
     first, then the game. The original Interactive Element text, kept for the team:

## Interactive Element (optional)
 
### The 72-Hour Clock
 
**Tuesday, 10:00.** While debugging, you find a storage bucket that has been publicly readable for two weeks. It contains CSV exports of names, emails and order histories for about 40,000 EU customers. Make three decisions.
 
**Decision 1. What do you do first?**
A) Quietly fix it. B) Fix it and report it via the incident channel. C) Post it in team Slack.
 
**Decision 2. The incident team asks what to check first.**
A) Access logs: was it downloaded? B) Who wrote the config. C) File sizes.
 
**Decision 3. Thursday 09:00 (47 hours in). Logs show unknown IPs downloaded the files. Notify the DPC?**
A) No, since there were no passwords or card details. B) Yes, before Friday 10:00. C) Wait until the investigation is fully finished.
 
<details>
<summary><strong>Click to reveal the outcome</strong></summary>
* **1: B.** Hiding it turns a mistake into a cover-up; the 72-hour clock may already be running.
* **2: A.** Risk depends on whether data was accessed. Incident reviews are blameless.
* **3: B.** The clock started when the company became aware (Tuesday 10:00). Names and emails enable phishing, so this is a risk to people's rights. You can notify in phases if facts are still missing (Art. 33(4)).
</details>
---
-->

## Additional Resources
 
```figure
kind: cards
columns: 2
cards:
  - { symbol: scales, title: "[Data Protection Commission (Ireland)](https://www.dataprotection.ie)", text: "Guidance for organisations and published decisions.", cite: 'Data Protection Commission, "Data Protection Commission (Ireland)." Accessed: Nov. 18, 2026. [Online]. Available: [https://www.dataprotection.ie](https://www.dataprotection.ie)' }
  - { symbol: shield, title: "[LINDDUN](https://linddun.org)", text: "Free privacy threat modelling cards and tutorials.", cite: 'DistriNet, KU Leuven, "LINDDUN privacy threat modeling." Accessed: Nov. 12, 2026. [Online]. Available: [https://linddun.org](https://linddun.org)' }
  - { symbol: clipboard, title: "[OWASP Top 10 Privacy Risks](https://owasp.org/www-project-top-10-privacy-risks/)", text: "An engineering checklist of the biggest privacy risks.", cite: 'OWASP Foundation, "OWASP Top 10 privacy risks." Accessed: Nov. 17, 2026. [Online]. Available: [https://owasp.org/www-project-top-10-privacy-risks/](https://owasp.org/www-project-top-10-privacy-risks/)' }
  - { symbol: scrub-log, title: "[OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)", text: "What never to log.", cite: 'OWASP Foundation, "Logging cheat sheet," *OWASP Cheat Sheet Series*. Accessed: Nov. 17, 2026. [Online]. Available: [https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)' }
```


## References

1. European Parliament and Council of the European Union, *Regulation (EU) 2016/679 (General Data Protection Regulation)*, Official Journal of the European Union, vol. L 119, pp. 1–88, May 4, 2016. Accessed: Nov. 12, 2026. [Online]. Available: <https://eur-lex.europa.eu/eli/reg/2016/679/oj>
2. I. Hadar et al., "Privacy by designers: Software developers' privacy mindset," *Empirical Software Engineering*, vol. 23, no. 1, pp. 259–289, 2018, doi: [10.1007/s10664-017-9517-1](https://doi.org/10.1007/s10664-017-9517-1).
3. A. Alhazmi and N. A. G. Arachchilage, "I'm all ears! Listening to software developers on putting GDPR principles into software development practice," *Personal and Ubiquitous Computing*, vol. 25, no. 5, pp. 879–892, 2021, doi: [10.1007/s00779-021-01544-1](https://doi.org/10.1007/s00779-021-01544-1).
4. M. Deng, K. Wuyts, R. Scandariato, B. Preneel, and W. Joosen, "A privacy threat analysis framework: Supporting the elicitation and fulfillment of privacy requirements," *Requirements Engineering*, vol. 16, no. 1, pp. 3–32, 2011, doi: [10.1007/s00766-010-0115-7](https://doi.org/10.1007/s00766-010-0115-7).
5. Data Protection Commission, "Data Protection Commission announces conclusion of inquiry into Meta Ireland," press release, May 22, 2023. Accessed: Nov. 16, 2026. [Online]. Available: <https://www.dataprotection.ie/en/news-media/press-releases/Data-Protection-Commission-announces-conclusion-of-inquiry-into-Meta-Ireland>
6. Data Protection Commission, "Irish Data Protection Commission fines Meta Ireland €91 million," press release, Sep. 27, 2024. Accessed: Nov. 15, 2026. [Online]. Available: <https://www.dataprotection.ie/en/news-media/press-releases/DPC-announces-91-million-fine-of-Meta>
