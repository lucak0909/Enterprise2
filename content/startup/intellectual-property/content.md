---
title: "Intellectual Property in a Software Start-up"
path: startup
topic_order: 4
author: "Óran"
status: draft
ai_use: "AI adapted the original IP draft, revised the layout and diagrams, and drafted the interview exercise from an author-provided scenario."
---

```figure
kind: art
art: ip-prototype-bench
alt: "Pixel art: a workbench at night under a desk lamp. A laptop shows a curve with two dotted markers. A battery pack is clipped by red and grey leads to a small green circuit board. An open notebook of dated notes lies in front. Rain runs down the window behind, over Dublin rooftops."
```

## Introduction

You’re about to join a software start-up. You’ve already built a prototype that you think contains a new technical method. The founders want to use it in the product and show it to a customer. Who has rights to it? What can you safely share?

This chapter uses Ireland and the EU as its starting point.

## Key Concepts

Ask three questions when you bring something into a product or share it outside the team. What can be protected? Who owns it and what can you do with it? What can you share?

### What is IP?

One product can involve several kinds of intellectual property (IP). For a battery diagnostics product, copyright can protect original code and documentation. A patent may protect a qualifying technical invention. A trade mark may protect the product name. A commercially valuable calibration process may qualify as a trade secret if the company takes reasonable steps to keep it confidential. [WIPO guide to IP for start-ups](https://www.wipo.int/publications/en/details.jsp?id=4545)

```figure
kind: cards
title: "I have a product. What might I protect?"
columns: 2
cards:
  - { symbol: notebook, title: "Copyright", text: "Original code, graphics or documentation can qualify for copyright." }
  - { symbol: bolt, title: "Patent", text: "A new technical solution is worth checking for patent eligibility." }
  - { symbol: flag, title: "Trade mark", text: "A name or logo may qualify for trade mark protection." }
  - { symbol: cipher-lock, title: "Trade secret", text: "Valuable know-how kept secret may qualify as a trade secret." }
caption: "Start with your product and ask all four questions. Several answers can be yes."
```

#### Could the invention qualify for a European patent?

Patent examiners assess the specific invention described in the claims (the numbered statements in a patent application that set out exactly what it protects). For example, a method that measures battery health.

```figure
kind: cards
title: "European patent checks"
columns: 3
cards:
  - { symbol: bolt, title: "1. Eligible subject matter", text: "Does it qualify as a technical invention? For software, it needs a further technical effect (a real-world technical result beyond running on a computer). Controlling how a battery is charged is an example of a technical purpose. [European Patent Convention, Article 52](https://www.epo.org/en/legal/epc/2020/a52.html) · [EPO guidance on computer programs](https://www.epo.org/en/legal/guidelines-epc/2026/g_ii_3_6.html)" }
  - { symbol: books, title: "2. Novelty", text: "Was the same claimed method already disclosed? An earlier paper or patent publication describing the full method could defeat novelty. [Article 54](https://www.epo.org/en/legal/epc/2020/a54.html)" }
  - { symbol: thought, title: "3. Inventive step", text: "Would the method have been obvious to a skilled person given what was already known? A method can be new and still be obvious if it follows from a routine change a battery engineer would have made. [Article 56](https://www.epo.org/en/legal/epc/2020/a56.html)" }
  - { symbol: spanner, title: "4. Industrial applicability", text: "Can the invention be made or used in an industry? A method that can be used to test battery packs is one example. [Article 57](https://www.epo.org/en/legal/epc/2020/a57.html)" }
  - { symbol: notebook, title: "5. Sufficient disclosure", text: "Does the application explain the method clearly and completely enough for a skilled person to carry it out? For the battery method, that might mean explaining the measurements and how they are used. [Article 83](https://www.epo.org/en/legal/epc/2020/a83.html)" }
caption: "The invention needs a yes to all five checks. A no at any step means it can't be patented."
```

### How do you handle IP in a start-up?

```figure
kind: road
phases:
  - title: "Permission check"
    text: ""
    tone: green
    steps:
      - { symbol: user, title: "Trace the origin", text: "First trace who wrote, supplied or licensed the work." }
      - { symbol: eye, title: "Check your intended use", text: "Then check whether you can modify, ship or share it." }
      - { symbol: clipboard, title: "Record the decision", text: "Finally, record the permission or ask before proceeding." }
```

#### Before you bring in your own work

- **Check what you can bring with you.** Before merging a side project, university project or pre-employment prototype, check who has rights to it and agree in writing what the company can use.
- **Check your employment agreement.** In Ireland, an employer generally owns copyright in work created in the course of employment, subject to any agreement to the contrary. Aoife’s case below shows how to clarify rights to an existing prototype and later improvements. [Irish Copyright and Related Rights Act, section 23](https://www.irishstatutebook.ie/eli/2000/act/28/section/23/enacted/en/html)

#### Before you add someone else’s work

- **Freelance work.** Check whether the company has a licence for the intended use or a signed written assignment transferring copyright. A freelancer generally owns their copyright initially. [Irish Copyright and Related Rights Act, section 23](https://www.irishstatutebook.ie/eli/2000/act/28/section/23/enacted/en/html) · [Section 120](https://www.irishstatutebook.ie/eli/2000/act/28/section/120/enacted/en/html)
- **Libraries and other third-party material.** Record the version and licence, including for indirect dependencies. Check the terms against how you plan to deliver the product. Shipping an installer and running a hosted service can trigger different obligations. Apply the same check to copied snippets, datasets and commercial SDKs. [GNU GPL FAQ](https://www.gnu.org/licenses/gpl-faq.html) · [GNU AGPL, section 13](https://www.gnu.org/licenses/agpl-3.0.en.html#section13)

#### Before you share anything externally

- **Technical details.** Raise potentially patentable work with the team before a public demo, article or repository release. Public disclosure before filing can affect novelty. Keep confidential files in approved systems and check what the team has cleared for sharing. [European Patent Convention, Article 54](https://www.epo.org/en/legal/epc/2020/a54.html) · [WIPO IP strategy checklist](https://www.wipo.int/en/web/business/checklist)
- **Customer data and branding.** Check the customer agreement and your team’s data protection process before reusing customer material. Before putting a product name in public materials, check for similar trade marks covering relevant goods or services. [Startup Data Protection chapter](/startup/data-protection) · [Intellectual Property Office of Ireland trade mark search](https://ipoi.gov.ie/en/ip-search-tools/trademark-search)

## Case Study

Aoife built a battery calibration prototype before joining a start-up. She thinks the method might be patentable. The company wants to integrate it. A colleague has since suggested an improvement.

### How to protect your own IP in a start-up

```figure
kind: cards
columns: 3
cards:
  - { symbol: calendar, title: "1. Record what existed before the job", text: "Aoife keeps dated notes and version history for the original prototype and records who contributed to the later improvement. Those records help establish the timeline and contributions. Who can apply for the patent depends on the law and on her agreements. [Irish Patents Act, section 16](https://www.irishstatutebook.ie/eli/1992/act/1/section/16/enacted/en/html) · [European Patent Convention, Article 60](https://www.epo.org/en/legal/epc/2020/a60.html)" }
  - { symbol: scales, title: "2. Check the agreement before integrating the prototype", text: "Aoife reviews the IP and invention disclosure clauses. She asks for written confirmation of how the pre-existing prototype will be treated. It should say what the company can use and who would have rights to improvements made at work. If ownership is unclear or the company asks for an assignment (a written transfer of ownership), she gets independent advice from a patent attorney before signing or filing." }
  - { symbol: cipher-lock, title: "3. Raise the invention confidentially", text: "Aoife follows the agreed disclosure process. She documents the contribution she believes is new and lets the patent attorney assess prior art (anything already public that describes the same idea), who counts as an inventor and who is entitled to apply. An inventor can be named on a patent application even when someone else is entitled to apply for or own the patent. [European Patent Convention, Article 60](https://www.epo.org/en/legal/epc/2020/a60.html) · [Article 62](https://www.epo.org/en/legal/epc/2020/a62.html)" }
```

## Put it into Practice

<!-- interactive: on-the-record -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: notebook, title: "1. Your headline", text: "Which of your answers decided the headline your article got?" }
  - { symbol: thought, title: "2. Your hardest question", text: "Which question was hardest to answer without giving the method away?" }
  - { symbol: talk, title: "3. With a partner", text: "Compare your notebook with a partner's. Which answer did you disagree on?" }
```

<!-- The Exercise and the game were merged into this Put it into Practice section (see CLAUDE.md).
     The interview's scenario, questions, answers and feedback now live in the game
     (interactive/on-the-record.yaml). The Week 1 list was taken off the page; the
     original is kept below.
     The page's original diagrams, replaced by the figures above:
     ![I have a product. What might I protect?](/startup/intellectual-property/ip-protection.png)
     ![European patent checks.](/startup/intellectual-property/patent-criteria.png)
     ![Permission check.](/startup/intellectual-property/permission-check.png)
     The original Exercise, kept for the team:

## Exercise

### Case study — The tech magazine interview

The founders send you to represent the start-up in an interview. You’re cleared to use the company’s public product description and an approved demo screenshot made with synthetic data. The team is still considering patent protection for its calibration method and hasn’t filed. Pick one answer for each question before reading the feedback.

**1. “I take it the clever bit is the calibration. Can you walk me through exactly how it works?”**

- **A.** Explain the sequence of measurements and how the software uses them to flag a weak battery.
- **B.** Explain the problem it solves and show what the approved demo reports to a technician.
- **C.** Give the full explanation and ask the reporter to paraphrase it in the article.

**2. “The interview’s done. Could you send me the source file privately so I can check I’ve got the technical details right?”**

- **A.** Send the file with “confidential” in the subject line.
- **B.** Give the reporter a link that expires after an hour.
- **C.** Offer to check the technical summary against the approved material and refer any request for deeper detail to the team.

**3. “So who is actually going to use this? I’m guessing it’s aimed at battery manufacturers.”**

- **A.** Explain the publicly announced use case. It’s for service technicians deciding which battery packs need further testing.
- **B.** Agree that it’s for manufacturers. It sounds like a bigger market.
- **C.** Say you can only answer after the patent application has been filed.

**4. “We’ve already got the approved screenshot. Can we use this cleaner crop from your slides? It only shows a chart.”**

The crop includes two labelled markers from the internal calibration run.

- **A.** Approve the crop because it leaves out the source code and customer names.
- **B.** Offer the approved screenshot or ask the team to review a replacement before the magazine uses it.
- **C.** Approve the crop if they remove the company logo and credit it as an illustration.

#### Answer feedback

1. **B.** Describe the outcome a reader cares about. The measurement sequence could reveal how the invention works, even if the reporter puts it in their own words.
2. **C.** A private email, confidentiality label or expiring link gives you limited control over what happens next. Check what the team has approved and whether any confidentiality terms are in place before sharing technical material.
3. **A.** You can discuss the published use case. Technical confidentiality still leaves plenty to say about who the product helps and what it does for them.
4. **B.** The labelled markers show when the prototype takes its calibration measurements. That timing reveals part of the method the team is keeping confidential. Check what the image communicates before approving it for publication. [European Patent Convention, Article 54](https://www.epo.org/en/legal/epc/2020/a54.html)

### Week 1 — What do I need to establish?

Ask your placement supervisor to show you where the team keeps its guidance and who to contact for each decision. In a small start-up, the same person may handle several of these.

- **A possible invention.** Who should you tell confidentially, and where should you record the idea and each person’s contribution?
- **Code or material you want to bring in.** Who approves a dependency, a code snippet or a side project? Where do you record the licence or permission?
- **Something you want to share.** Who clears demos, screenshots, blog posts or placement reports? Which channels and tools are approved for sharing code, customer data or internal documents?
- **An accidental disclosure.** Who should you contact straight away if you send a file to the wrong person or publish something by mistake?

Keep the contact names and links in your onboarding notes so you can find them before your first pull request, demo or placement report.
-->

## Additional Resources

```figure
kind: cards
columns: 3
cards:
  - { symbol: clipboard, title: "[WIPO IP strategy checklist for small businesses](https://www.wipo.int/en/web/business/checklist)", text: "A step-by-step list of IP questions for a small business to work through." }
  - { symbol: books, title: "[European Patent Office guidance on computer programs](https://www.epo.org/en/legal/guidelines-epc/2026/g_ii_3_6.html)", text: "How European patent examiners decide when software counts as a technical invention." }
  - { symbol: flag, title: "[Intellectual Property Office of Ireland trade mark search](https://ipoi.gov.ie/en/ip-search-tools/trademark-search)", text: "Search the Irish register for trade marks like your product name before you use it." }
```

## References

- European Patent Office (2020) *European Patent Convention*. Articles used on this page: [Article 52](https://www.epo.org/en/legal/epc/2020/a52.html) (patentable inventions), [Article 54](https://www.epo.org/en/legal/epc/2020/a54.html) (novelty), [Article 56](https://www.epo.org/en/legal/epc/2020/a56.html) (inventive step), [Article 57](https://www.epo.org/en/legal/epc/2020/a57.html) (industrial application), [Article 60](https://www.epo.org/en/legal/epc/2020/a60.html) (right to a patent), [Article 62](https://www.epo.org/en/legal/epc/2020/a62.html) (right to be named as inventor) and [Article 83](https://www.epo.org/en/legal/epc/2020/a83.html) (disclosure of the invention).
- European Patent Office (2026) *Guidelines for Examination*, G-II, 3.6: Programs for computers. https://www.epo.org/en/legal/guidelines-epc/2026/g_ii_3_6.html
- Free Software Foundation (n.d.) *Frequently Asked Questions about the GNU Licenses*. https://www.gnu.org/licenses/gpl-faq.html
- Free Software Foundation (2007) *GNU Affero General Public License*, version 3, section 13. https://www.gnu.org/licenses/agpl-3.0.en.html#section13
- Intellectual Property Office of Ireland (n.d.) *Trade mark search*. https://ipoi.gov.ie/en/ip-search-tools/trademark-search
- Ireland (1992) *Patents Act 1992*, section 16. https://www.irishstatutebook.ie/eli/1992/act/1/section/16/enacted/en/html
- Ireland (2000) *Copyright and Related Rights Act 2000*, [section 23](https://www.irishstatutebook.ie/eli/2000/act/28/section/23/enacted/en/html) (ownership of work made in employment) and [section 120](https://www.irishstatutebook.ie/eli/2000/act/28/section/120/enacted/en/html) (assignment of copyright).
- WIPO (n.d.) *IP strategy checklist for small businesses*. https://www.wipo.int/en/web/business/checklist
- WIPO (n.d.) *Intellectual property for start-ups* (guide). https://www.wipo.int/publications/en/details.jsp?id=4545
