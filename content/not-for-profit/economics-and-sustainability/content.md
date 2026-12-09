---
title: "Not-for-Profit Economics and Sustainable Software"
path: not-for-profit
topic_order: 4
author: "Eoin"
status: draft
ai_use: "OpenAI Codex was used to help structure and draft content; reviewed and edited by the author."
---

```figure
kind: art
art: lakeside-town
alt: "A small town on a lake at dusk, with mountains behind. Half its windows and street lights are on; the rest are dark. A water tower stands at the edge of town, and a coloured pipe with a padlock runs to one building."
```

## Introduction

At twenty to five on Friday, Mae looks up the local advice desk on a library computer. It closes at six. She has twelve minutes to catch the bus. The address on her screen is already out of date. The desk moved on Monday.

In this example, a small not-for-profit called CivicCode runs the directory. Anyone can use it for free. On Friday its figures will show that someone searched for the desk and found an address. The librarian is the one who can tell the team where that search nearly sent Mae.

In Ireland, **not-for-profit** is a broad description, while **charity** is a regulated status. A registered charity must have an eligible charitable purpose and provide public benefit. A community technology group can be not-for-profit without automatically being a registered charity (Charities Regulator n.d.-b, p.7).

CivicCode still has a hosting bill and developers to pay. It can earn a surplus and put that money back into the service. Deciding where to spend it means working out what went wrong for people like Mae.

**Central question**

> How can CivicCode keep the directory running and tell whether people actually reach the help they need?

---

## Key Concepts

### 1. Mission, legal form and software licence are different choices

Three ideas are often confused:

```figure
kind: cards
columns: 3
cards:
  - { symbol: target, title: "Mission", text: "The social outcome the organisation exists to create." }
  - { symbol: scales, title: "Legal and governance structure", text: "Who controls the organisation and what may happen to its assets or surplus." }
  - { symbol: notebook, title: "Software licence", text: "The permissions users have to run, inspect, modify and redistribute code." }
```

A charity can build closed-source software. A profit-seeking company can publish open-source software. The Open Source Initiative's definition concerns distribution rights, not whether the developer is a charity. Engineers should therefore avoid treating "open source", "free to use" and "not-for-profit" as synonyms (Open Source Initiative 2007).

### 2. Where does the money come from?

```figure
kind: cards
columns: 3
caption: "Each card: the income source and its benefit, then its economic risk."
cards:
  - { symbol: heart, title: "Individual donations", text: "Builds a broad community of supporters", label: "Economic risk", more: "Can be seasonal and unpredictable" }
  - { symbol: ring-fence, title: "Grants", text: "Can fund a major feature or programme", label: "Economic risk", more: "Often restricted, competitive and time-limited" }
  - { symbol: founders, title: "Memberships", text: "More predictable recurring income", label: "Economic risk", more: "Members expect continuing value and influence" }
  - { symbol: briefcase, title: "Service contracts", text: "Connects income to useful work", label: "Economic risk", more: "Contract work can pull staff away from the core mission" }
  - { symbol: books, title: "Training, support or enterprise services", text: "Earned income can subsidise free public access", label: "Economic risk", more: "A paid tier can create tension with equal access" }
  - { symbol: bars, title: "Endowment or investment income", text: "Supports long-term resilience", label: "Economic risk", more: "Takes time and capital to build and still carries risk" }
```

Depending on one grant or one major donor creates **concentration risk**. If that funder leaves, the software may lose maintenance, security updates or hosting even when users still depend on it. Diversification is not automatically safer, however. Research indicates that its effect depends on the organisation's overall income and the particular mix of revenue sources (Guan et al. 2021). Teams should model the reliability, restrictions and full cost of each source rather than simply counting how many sources they have.

### 3. Restricted money is not the same as available cash

A funder may give €30,000 specifically for Irish-language localisation or an accessibility feature. That money cannot simply be moved to an unrelated server bill.

```figure
kind: cards
columns: 2
caption: "The two kinds of funds, as the Charities Regulator defines them (Charities Regulator n.d.-a, p.5)."
cards:
  - { symbol: ring-fence, title: "Restricted funds", text: "Must be used in the specified way." }
  - { symbol: coins, title: "Unrestricted funds", text: "Can support day-to-day operations and other activities within the organisation's purpose." }
```

Suppose the database needs replacing the week the grant arrives. The bank balance looks healthy. The first question for the developer is how much of that balance can actually pay for the migration.

### 4. Surplus, reserves and runway protect the mission

A surplus is the amount left when income exceeds expenditure over a period. In a not-for-profit, it can be retained for the mission rather than paid to owners. The Charities Regulator explains that unrestricted surpluses can build reserves which help an organisation meet commitments and continue services when income falls or unexpected costs arise (Charities Regulator n.d.-a, pp.6-7).

Useful measures include:

```figure
kind: cards
columns: 2
cards:
  - { symbol: scales, title: "Annual surplus or deficit", text: "Total income minus total expenditure." }
  - { symbol: till, title: "Monthly net burn", text: "Monthly expenditure minus monthly income, when expenditure is higher." }
  - { symbol: calendar, title: "Runway", text: "Unrestricted cash available divided by monthly net burn." }
  - { symbol: reserve-tank, title: "Months of reserves", text: "Unrestricted reserves divided by average monthly unrestricted expenditure." }
```

Holding no reserve makes a service vulnerable. Holding an unnecessarily large reserve without explaining why can also be inconsistent with using resources for the mission. The board should agree a reserve policy based on risks such as grant gaps, security incidents, supplier price increases and essential maintenance (Charities Regulator n.d.-a, pp.7-10).

### 5. Measure outcomes as well as output

Mae could visit the directory three times in one afternoon because she keeps getting lost. A better question for CivicCode is how many people who use its directions reach the right desk while it is open. The advice workers could ask visitors how they found the building. The library could help the team hear from people who gave up along the way.

The answers matter for the next release. If people reach the hall but cannot find the side entrance, adding the entrance to the listing might do more good than rebuilding the search page. The team could also test whether someone using a screen reader can find the opening hours, or whether the Irish directions give the same landmarks as the English ones.

### 6. Mission drift is an economic risk

Earned income can make an organisation more resilient, but it may also redirect effort toward customers who can pay. This is **mission drift**: activity gradually moves away from the organisation's stated purpose because funding incentives are stronger elsewhere (Klein et al. 2021).

A useful decision test is:

1. Does the work advance or enable the mission?
2. Are restricted funds being used only for their agreed purpose?
3. Does the work cover its full cost, including support and future maintenance?
4. What mission work will be delayed if the team accepts it?
5. Can the decision and its trade-offs be explained to users, donors and trustees?

---

## Case Study

### Wikimedia Foundation: free access still has a cost

A student opens Wikipedia to check a claim, follows a citation and closes the tab. A short visit may be exactly what the reader wanted.

The Wikimedia Foundation supports Wikipedia and other Wikimedia projects. Readers can use Wikipedia without a subscription. Much of the money that keeps it running comes from small donations by individual donors (Wikimedia Foundation n.d.).

For its 2024–25 financial year, the Board approved a balanced plan with **US$188.75 million in revenue and US$188.75 million in expenditure**. Planned expenditure included **US$145.04 million for programme activity**, **US$21.43 million for fundraising** and **US$22.28 million for general and administrative costs** (Wikimedia Foundation Board of Trustees 2024).

Take the US$21.43 million for fundraising. Asking readers for donations and processing their payments both cost money. A cut to that line would make the budget look leaner, but how much income would the Foundation then have for the following year?

Engineers face a smaller version of that decision when they choose how to host a service. A cheaper host might take more staff time to maintain. For a team with one developer, an afternoon spent keeping the server running is an afternoon someone waits for a fix.

---

## Put it into Practice

### Build a sustainable budget for CivicCode

**CivicCode** maintains a free web service that helps people find local support services. It expects the following income next year:

* €50,000 in unrestricted donations
* €30,000 from a grant restricted to accessibility and Irish-language localisation
* €20,000 from training and support services

It begins the year with €20,000 in unrestricted reserves. Allocate the **€100,000 income** while meeting these minimum commitments:

| Area | Minimum | Why it matters |
|---|---:|---|
| Core development and maintenance | €35,000 | Keeps the existing service useful and maintainable |
| Hosting, security and incident response | €20,000 | Protects availability and user data |
| Accessibility and localisation | €30,000 | Required by the restricted grant |
| Fundraising and administration | €10,000 | Supports future income and accountable governance |

Answer these questions:

1. Mae wants directions she can trust before boarding the bus. The board wants enough in reserve to keep the directory online next winter. Where will you put the final €5,000? Whose experience would you check before deciding?
2. What happens if unrestricted donations fall by 20%?
3. Would you accept a €25,000 commercial contract that requires two months of developer time but does not directly serve CivicCode's users?
4. Which three measures would show whether your budget created public benefit?

<details>
<summary><strong>Click to reveal one reasoned approach</strong></summary>

There is no single correct allocation. One defensible choice is to put the remaining **€5,000 into unrestricted reserves**. The organisation then plans a €5,000 annual surplus and ends with €25,000 of unrestricted reserves.

The €30,000 restricted grant is fully matched to accessibility and localisation. It cannot be counted as cover for an unrelated emergency. The other €70,000 of income covers €65,000 of unrestricted expenditure, so the planned surplus is unrestricted.

If donations fall by 20%, income falls by €10,000. The planned €5,000 surplus becomes a €5,000 deficit, reducing reserves to €15,000 unless the team changes its plan. The team should identify reductions before the loss occurs rather than assuming restricted grant money can fill the gap.

Before saying yes to the €25,000, ask the developer what would slip by two months. Then work out how much the contract leaves after wages and support. Is that enough to justify the wait for residents?

For three measures, try the share of referrals that reach an open desk, the share of screen-reader users who can find the opening hours in a task test and the cost per completed referral.

</details>

### Mission and Runway Simulator

<!-- interactive: mission-runway -->

### Last Bus to the Advice Desk

[Take the Friday shift at CivicCode](/not-for-profit/economics-and-sustainability/last-bus)

If you're playing in a group, try different opening moves. One person rings the desk with Mae and someone else updates the directory. Compare notes at closing time.

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: reserve-tank, title: "1. Your reserve", text: "Where did you put the final €5,000? Would the simulator's year change your mind?" }
  - { symbol: tickets, title: "2. Your Friday", text: "Which opening move did you make for Mae? What would you try instead?" }
  - { symbol: phone, title: "3. On Monday", text: "Who would you ring on Monday to find out how your decision worked out?" }
```

<!-- The Exercise and the games were merged into this Practice section (see CLAUDE.md). The
     simulators can't ask the budget questions, so the worked exercise comes first, then the
     games, then "Talk it through" (as on founder/finance-valuation). The intro's own link to
     Last Bus was removed, because it's here. -->

## Additional Resources

```figure
kind: cards
columns: 3
cards:
  - { symbol: scales, title: "[Charities Regulator: What is a Charity?](https://www.charitiesregulator.ie/media/eqvh32ky/what-is-a-charity-rev-001.pdf)", text: "Explains charitable purpose, public benefit and the Irish Charity Test." }
  - { symbol: reserve-tank, title: "[Charities Regulator: Guidance on Charity Reserves](https://www.charitiesregulator.ie/media/1919/guidance-on-charity-reserves-final.pdf)", text: "Distinguishes restricted funds, unrestricted funds and reserves and explains why reserve policies matter." }
  - { symbol: books, title: "[Wikimedia Foundation: Key Reports](https://wikimediafoundation.org/who-we-are/reports/)", text: "Annual, financial and transparency reporting from a large technology nonprofit." }
  - { symbol: coins, title: "[Wikimedia Foundation: 2024 to 2025 Annual Plan and Budget](https://foundation.wikimedia.org/wiki/Resolution:Approving_the_Wikimedia_Foundation_2024-2025_Annual_Plan_and_Budget)", text: "The source for the case-study budget figures." }
  - { symbol: notebook, title: "[Open Source Initiative: The Open Source Definition](https://opensource.org/osd)", text: "Clarifies that open source describes licence and distribution conditions, not an organisation's profit status." }
```

### References

Charities Regulator (n.d.-a) *Guidance on Charity Reserves*, available: https://www.charitiesregulator.ie/media/1919/guidance-on-charity-reserves-final.pdf [accessed 20 Nov 2026].

Charities Regulator (n.d.-b) *What is a charity?*, available: https://www.charitiesregulator.ie/media/eqvh32ky/what-is-a-charity-rev-001.pdf [accessed 20 Nov 2026].

Guan, S., Tian, S. and Deng, G. (2021) ‘Revenue diversification or revenue concentration? Impact on financial health of social enterprises’, *Public Management Review*, 23(5), 754-774, available: https://doi.org/10.1080/14719037.2020.1865439.

Klein, S., Schneider, S. and Spieth, P. (2021) ‘How to stay on the road? A business model perspective on mission drift in social purpose organizations’, *Journal of Business Research*, 125, 658-671, available: https://doi.org/10.1016/j.jbusres.2020.01.053.

Open Source Initiative (2007) *The Open Source Definition*, version 1.9, available: https://opensource.org/osd [accessed 20 Nov 2026].

Wikimedia Foundation (n.d.) *Key reports*, available: https://wikimediafoundation.org/who-we-are/reports/ [accessed 20 Nov 2026].

Wikimedia Foundation Board of Trustees (2024) *Resolution: Approving the Wikimedia Foundation 2024–2025 Annual Plan and Budget*, 20 Jun, available: https://foundation.wikimedia.org/wiki/Resolution:Approving_the_Wikimedia_Foundation_2024-2025_Annual_Plan_and_Budget [accessed 20 Nov 2026].
