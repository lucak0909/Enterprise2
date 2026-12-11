---
title: "Data Protection in a Startup"
path: startup
topic_order: 2
author: "Luca"
status: draft
ai_use: "First draft generated with AI (Claude) from my outline and sources; needs my review/editing pass before it's marked ready, and the final ai_use line should describe what actually changed."
---

```figure
kind: art
art: haunted-office
alt: "Pixel art: an empty open-plan office at night, with rain on the windows and the Poolbeg chimneys far off. Every monitor is dark except one, where a small ghost made of a browser window is climbing out of the glowing screen."
```

## Introduction

At a large company, data protection is somebody else's job. There's a Data Protection
Officer, a legal team and a privacy review before anything ships. At a startup, there
usually isn't. The first few engineers *are* the privacy team, whether they've been told
that or not. Every signup form, analytics event and third-party SDK (software development
kit: code from another company that you add to your app) you wire up is a decision about
someone else's personal data. It's often made under deadline pressure with no one checking
your work.

This matters for two reasons that are specific to startups. First, the cost of getting it
wrong compounds. A data protection problem found at 50,000 users is far cheaper to fix than
one found at 5 million. A breach or regulatory fine early on can kill a company that doesn't
have the cash or reputation to absorb it. Second, investors and enterprise customers
increasingly check this before they invest or sign a contract. "How do you handle user
data?" is now a standard due-diligence question and a vague answer is a red flag.

## Key Concepts

**Personal data is broader than you think.** Under GDPR (the EU's General Data Protection
Regulation) and similar laws like the UK GDPR and California's privacy laws (CCPA/CPRA) [1],
personal data isn't only names and emails. It's anything that can identify a person,
directly or indirectly [2, Art. 4(1)]. That includes an IP address [3], a device ID, a behavioural analytics
trail and even a hashed user ID if it can be linked back to someone. Most startups collect
far more of this than they realise, often by default, through analytics and crash-reporting
SDKs.

**Privacy by design.** This is the core engineering principle. Privacy isn't a feature you
bolt on before launch. It's a default you build in from the first schema [2, Art. 25]. In practice this
means [2, Art. 5]:

```figure
kind: cards
columns: 3
cards:
  - { symbol: min-funnel, title: "Data minimisation", text: "Collect only the fields you need right now, not the ones you might want for a feature you haven't built yet." }
  - { symbol: target, title: "Purpose limitation", text: "Data collected for one reason (such as fraud detection) shouldn't quietly get reused for another (such as ad targeting) without telling users." }
  - { symbol: calendar, title: "Storage limits", text: "Delete or anonymise data once it's no longer needed, rather than keeping everything forever \"in case\"." }
```

**Legal basis and consent.** You need a lawful reason to process personal data [2, Art. 6]. Consent is
one, but not the only one. Others include "necessary to perform the contract" and
"legitimate interest". When you do rely on consent, it has to be a genuine opt-in.
Pre-ticked boxes and checkboxes buried in a 40-page terms of service don't count [2, Recital 32], [4]. This is
one of the most common things regulators fine companies for.

**Engineering responsibilities in practice:**

```figure
kind: cards
columns: 3
cards:
  - { symbol: cipher-lock, title: "Encrypt personal data", text: "In transit (TLS, the encryption behind https) and at rest [2, Art. 32]." }
  - { symbol: access-key, title: "Keep access controls tight", text: "Not every engineer needs production database access to the full users table." }
  - { symbol: scrub-log, title: "Scrub personal data from logs", text: "A stack trace with a user's email and password reset token in it is a breach waiting to happen." }
  - { symbol: parcel, title: "Know what your vendors do with the data you send them", text: "Analytics, crash reporting and email providers all count. You're still responsible for the data once it leaves your servers. GDPR calls these vendors \"processors\" [2, Art. 28]." }
  - { symbol: erase-bin, title: "Build a way to delete a user's data on request", text: "The \"right to erasure\" isn't optional [2, Art. 17]. Adding deletion later to a system that assumes data is permanent is expensive." }
```

**Do you need a Data Protection Officer?** Formally, only if you process data at scale or process sensitive
categories (such as health or biometrics) as a core activity [2, Art. 37]. Most early-stage startups
don't hit that threshold. But *someone* on the team should own privacy decisions, even
informally, because "nobody owns it" is how mistakes happen.

## Case Study

**Clearview AI** is a useful warning because it was a startup, not an established tech
giant, when its core data protection failure happened. The company built facial
recognition software by scraping billions of photos from public social media profiles. It
didn't ask the platforms or the people in the photos for permission. Then it sold access to
the database to law enforcement.

From an engineering point of view, nothing about the scraper was remarkable. It's the kind
of project a small, capable team can build in weeks. The failure was in the data protection
reasoning that didn't happen. No one asked whether "the data is publicly visible" is the
same as "we have a lawful basis to collect and reuse it". Under GDPR it isn't. No one built
a way for a person to find out they were in the database or ask to be removed.

The consequences were severe and fast once regulators caught up. Data protection
authorities in the UK [5], Italy [6], France [7], Greece [8] and elsewhere fined Clearview. The penalties in
the UK and Italy alone ran to millions of pounds and euros. Clearview was ordered to delete
data and stop processing EU and UK residents' data. It also faced ongoing lawsuits in the
US. For a startup, an order to delete your core dataset can end the company. It's not a
fine you budget for. It's a product you may no longer be legally allowed to run.

```figure
kind: cards
columns: 2
cards:
  - { symbol: notebook, title: "Lesson", text: "Don't stop building ambitious data products. Ask the privacy by design questions *before* the pipeline ships: what's our legal basis, did we tell people and can someone opt out? Otherwise a journalist or regulator will ask them for you." }
```

## Put it into Practice

<!-- interactive: spot-the-mistake -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: bug, title: "1. Your misses", text: "Which screen did you get wrong? Which rule from this page would have caught it?" }
  - { symbol: erase-bin, title: "2. Your deletion", text: "A user asks you to delete their account and all their data. Where would your own project get stuck?" }
  - { symbol: talk, title: "3. With a partner", text: "List the personal data your habit app's signup would collect. Which fields would a partner cut?" }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md). The
     game's intro now sets the exercise's habit-tracking app, and its screens cover consent,
     the analytics vendor and deletion. The original Exercise and game spec, kept for the team:

## Exercise

You're the first engineer at a startup building a mobile app that tracks users' daily
habits (sleep, exercise, mood) to give personalised recommendations. In pairs or small
groups:

1. List the personal data fields your signup and tracking flow would actually collect.
   Which of these count as "special category" data under GDPR (health data does)?
2. Sketch the consent flow a user would see. What's the minimum you need to ask, and
   where would a pre-ticked box or buried checkbox be tempting to use, and why is that
   a problem?
3. Your analytics vendor's free tier requires sending full event payloads to their
   servers. What would you check before wiring that up, and what would make you say no?
4. A user emails asking you to delete their account and all their data. Walk through
   what your system would actually need to do to fulfil that request today. Where would
   it get stuck?

## Interactive Element (optional)

A short "spot the data protection mistake" game: show 5-6 real-looking signup screens or
code snippets (a pre-ticked marketing opt-in, a log statement printing a password reset
token, an analytics SDK call sending a full name and precise GPS location for a
step-counter app) and have the reader tag which ones are violations and why, with a
one-line explanation revealed after each guess.
-->

## Additional Resources

```figure
kind: cards
columns: 3
cards:
  - { symbol: books, title: "[Guide to the UK GDPR](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/)", text: "The UK Information Commissioner's Office (ICO): plain-language guidance for organisations, including startups.", cite: 'Information Commissioner''s Office, "Guide to the UK GDPR." Accessed: Nov. 18, 2026. [Online]. Available: [https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/)' }
  - { symbol: books, title: "[GDPR.eu](https://gdpr.eu/)", text: "Plain-English GDPR explainers for startups and small businesses.", cite: 'Proton AG, "GDPR.eu." Accessed: Nov. 11, 2026. [Online]. Available: [https://gdpr.eu/](https://gdpr.eu/)' }
  - { symbol: scales, title: "[ICO fine notice: Clearview AI Inc.](https://ico.org.uk/media2/migrated/4020436/clearview-ai-inc-mpn-20220518.pdf)", text: "The UK regulator's full reasons for fining Clearview (the case study above)." }
  - { symbol: clipboard, title: "[OWASP Top 10 Privacy Risks](https://owasp.org/www-project-top-10-privacy-risks/)", text: "An engineering-focused checklist.", cite: 'OWASP Foundation, "OWASP Top 10 privacy risks." Accessed: Nov. 17, 2026. [Online]. Available: [https://owasp.org/www-project-top-10-privacy-risks/](https://owasp.org/www-project-top-10-privacy-risks/)' }
  - { symbol: notebook, title: "[Article 25 GDPR](https://gdpr-info.eu/art-25-gdpr/)", text: "\"Data protection by design and by default\": the legal text behind privacy by design.", cite: 'Intersoft Consulting, "Art. 25 GDPR: Data protection by design and by default," *GDPR-Info.eu*. Accessed: Nov. 18, 2026. [Online]. Available: [https://gdpr-info.eu/art-25-gdpr/](https://gdpr-info.eu/art-25-gdpr/)' }
```

## References

1. State of California Department of Justice, Office of the Attorney General, "California Consumer Privacy Act (CCPA)." Accessed: Nov. 17, 2026. [Online]. Available: <https://oag.ca.gov/privacy/ccpa>
2. European Parliament and Council of the European Union, *Regulation (EU) 2016/679 (General Data Protection Regulation)*, Official Journal of the European Union, vol. L 119, pp. 1–88, May 4, 2016. Accessed: Nov. 15, 2026. [Online]. Available: <https://eur-lex.europa.eu/eli/reg/2016/679/oj>
3. *Breyer v Bundesrepublik Deutschland*, Case C-582/14, Court of Justice of the European Union, Oct. 19, 2016. Accessed: Nov. 14, 2026. [Online]. Available: <https://curia.europa.eu/juris/liste.jsf?num=C-582/14>
4. *Bundesverband der Verbraucherzentralen und Verbraucherverbände v Planet49 GmbH*, Case C-673/17, Court of Justice of the European Union, Oct. 1, 2019. Accessed: Nov. 18, 2026. [Online]. Available: <https://curia.europa.eu/juris/liste.jsf?num=C-673/17>
5. Information Commissioner's Office, "Monetary penalty notice: Clearview AI Inc.," ICO, Wilmslow, U.K., May 2022. Accessed: Nov. 9, 2026. [Online]. Available: <https://ico.org.uk/media2/migrated/4020436/clearview-ai-inc-mpn-20220518.pdf>
6. European Data Protection Board, "Facial recognition: Italian SA fines Clearview AI EUR 20 million," 2022. Accessed: Nov. 17, 2026. [Online]. Available: <https://www.edpb.europa.eu/news/national-news/2022/facial-recognition-italian-sa-fines-clearview-ai-eur-20-million_en>
7. Commission Nationale de l'Informatique et des Libertés (CNIL), "Facial recognition: 20 million euros penalty against Clearview AI," 2022. Accessed: Nov. 16, 2026. [Online]. Available: <https://www.cnil.fr/en/facial-recognition-20-million-euros-penalty-against-clearview-ai>
8. European Data Protection Board, "Hellenic DPA fines Clearview AI 20 million euros," 2022. Accessed: Nov. 14, 2026. [Online]. Available: <https://www.edpb.europa.eu/news/national-news/2022/hellenic-dpa-fines-clearview-ai-20-million-euros_en>
