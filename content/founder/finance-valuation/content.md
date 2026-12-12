---
title: Finance and Valuation for Startups
path: founder
topic_order: 3
author: Nathan Dobbyn
status: final
ai_use: claude-sonnet-5.5 (Anthropic) used for content structure and information retrieval. Reviewed and refined by author
---

## Introduction

```figure
kind: art
art: finance-hero
alt: "Pixel art: a founder's desk at dusk. On the whiteboard, a pie chart of who owns the company and a chart where falling cash meets rising profit. Coin stacks grow along the desk beside a laptop and a calculator and the sun sets over the city through the window."
```

Most software engineers treat finance as something to hand off to a CFO (Chief Financial Officer) once the product works. As a founder, that mindset will kill your company. Finance is the operating system of your business. If you do not understand how cash flows, how equity dilutes and how markets price future growth, you can build great software and still run out of money or lose control of what you built.

Peter Thiel argues in *Zero to One* that startups exist to create something genuinely new rather than copy what already works. Yet creating value for users does nothing for you unless your company captures a piece of it as durable profit. Paul Graham looks at the same problem in more practical terms with one brutal question: are you **Default Alive or Default Dead**? In other words, on your current spending and real revenue growth, will you reach profitability before your bank account hits zero?

Whether you bootstrap, use non-dilutive grants (grants that don't cost you any ownership) or raise venture capital, combining Thiel's long-term monopoly thinking with Graham's cash-survival discipline gives you a clear decision framework. You build for a ten-year moat while managing cash like the market could freeze tomorrow.

---

## Key Concepts

### 1. Value Capture vs. Competition
In a crowded market, competition eats your profits. If you build an undifferentiated SaaS tool or a thin wrapper around someone else's API, you end up competing on price and spending every spare dollar on customer acquisition. Thiel's core rule is that **capitalism and competition are opposites**. Your goal as a founder is to escape competition through proprietary technology, network effects, economies of scale or brand. Only a business with a real moat (something competitors can't easily copy) generates the margins needed to fund long-term R&D instead of fighting for daily survival.

### 2. Long-Horizon Value
A company's value today is simply the total cash it will generate over its lifetime, adjusted for the risk that it fails along the way. A local restaurant makes steady cash in years one through three. A high-growth tech startup usually loses money early on while building infrastructure and capturing a market. That means 75% to 85% of its value sits 10 to 15 years in the future. 

For a founder, this explains why early-stage valuations look disconnected from current revenue. It also highlights your main job: reducing existential risk. If you run out of cash in year two, all of that future value drops to zero.

### 3. Default Alive, Burn Rate and Real Margins
Ignore vanity metrics like waitlists and press. Track three numbers every month:

```figure
kind: cards
columns: 3
cards:
  - symbol: coin
    title: "Gross Burn"
    text: "Total cash leaving your bank account (salaries, servers, GPUs, software)."
  - symbol: coins
    title: "Net Burn"
    text: "Monthly expenses minus monthly gross profit."
  - symbol: gauge
    title: "Runway"
    text: "Cash in the bank divided by monthly net burn."
```

A classic founder trap is confusing top-line revenue with gross profit (revenue minus the direct cost of delivering it). If your compute or API costs are higher than what you charge, every new user accelerates your death. If your current growth rate lets gross profit overtake expenses before cash runs out, you are **Default Alive**. If not, you are **Default Dead**. You need to cut burn, raise prices or pivot before you hit what Graham calls the **Fatal Pinch** (low runway, slow growth and no time left to fix the product).

### 4. Choosing Your Capital Path
Venture capital is not the default path for every startup. Early customer revenue, bootstrapping and non-dilutive grants let you build leverage without giving up ownership. 

If you do raise VC, understand the **Power Law**. Most startups in a VC fund fail, so investors need one or two 100x winners to return the entire fund. As Marc Andreessen points out, modern tech winners can capture massive global markets, which justifies big upfront bets. Just know the trade-off: taking VC money means you are signing up to swing for a massive outcome, not a comfortable, steady business.

### 5. Cap Tables, SAFEs and Dilution
```figure
kind: road
title: "How a round dilutes you"
phases:
  - title: "Equity maths"
    text: "Keep the math simple"
    tone: amber
    steps:
      - symbol: coin
        title: "Pre-Money + Investment = Post-Money"
        text: "If you raise $2M at an $8M pre-money valuation, your post-money valuation is $10M and the investor owns 20% ($2M / $10M)."
      - symbol: shield
        title: "Post-Money SAFE"
        text: "A Simple Agreement for Future Equity: the standard early-stage contract. Instead of setting a share price today, the investor buys the right to a fixed percentage of your company at your next priced round, protected by a maximum price called a **Valuation Cap**."
      - symbol: founders
        title: "Dilution"
        text: "Every funding round and every employee option pool (usually 10% to 15% set aside for hires) shrinks your ownership percentage. Do not obsess over keeping 100% of a tiny pie. Do not chase a vanity valuation with bad terms. Only take dilution when the money helps you grow the pie much faster than your slice shrinks."
```

---

## Case Study

**PayPal in the Dot-Com Bust**
In early 2000, PayPal was burning cash fast, paying $10 to $20 referral bonuses while losing money on credit card fees and fraud. When the market crashed in March 2000, funding dried up overnight. Competitors died because they were Default Dead with no path to positive unit economics (making money on each customer).

PayPal survived and later sold to eBay for $1.5B because the founders made two disciplined moves:
1. **Fixed unit economics immediately:** They raised a $100M cushion right before the crash, then broke down every transaction to its core costs. By pushing users from expensive credit cards to bank transfers (ACH) and adding merchant fees, they turned negative margins positive.
2. **Locked in a monopoly:** While rivals pulled back, PayPal dominated eBay payments, hitting roughly 70% market share on the platform. Buyers needed PayPal because sellers required it, creating a network effect no competitor could break.

**The 2026 Parallel: AI Wrappers vs. Frontier Labs**
The exact same split is playing out in AI today:
* **The Wrapper Trap:** Thousands of AI startups launched as thin UI layers over third-party APIs. Even with fast early revenue, they suffer from high token costs, low switching costs and brutal price competition. When growth slows, they hit the Fatal Pinch.
* **The Long-Horizon Bet:** Frontier labs like Anthropic and OpenAI burn billions of dollars a year on compute and research while raising at massive valuations. Investors back these numbers using Thiel's long-horizon logic. They are betting that proprietary models, deep enterprise integration and developer lock-in will eventually produce decades of high-margin, monopolistic cash flow once training costs stabilise relative to usage.

---

## Put it into Practice

### Cap Table Dilution & Runway Modelling

You and your co-founder incorporate **NexusAI**, splitting **8,000,000** common shares 50/50 (4,000,000 shares each).

```figure
kind: cards
columns: 2
cards:
  - symbol: coins
    title: "Stage 1: Pre-Seed (Post-Money SAFE)"
    text: "You raise **$1,000,000** from an angel syndicate on a Y Combinator Post-Money SAFE with a **$10,000,000 Valuation Cap**."
  - symbol: briefcase
    title: "Stage 2: Series A (Priced Round)"
    text: "18 months later, your product hits $100k MRR (Monthly Recurring Revenue). A Tier-1 VC offers a **$5,000,000** investment at a **$20,000,000 Pre-Money Valuation**. As a condition of the term sheet, the VC requires creating an unallocated **10% Post-Money Employee Option Pool** before its money goes in (see below)."
```

```figure
kind: road
title: "What happens when the Series A closes"
phases:
  - title: "Three things, in this order"
    text: ""
    tone: amber
    steps:
      - { symbol: coins, title: "1. The SAFE converts", text: "Until now the angels hold a promise of shares, not shares. The Series A turns that promise into real shares. The VC values the company at $20M, above the $10M cap, so the SAFE converts at the cap: the angels get 10% of the company as it stands just before the round." }
      - { symbol: user, title: "2. The option pool is created", text: "The VC wants 10% of the company set aside for future hires. Nobody owns these shares yet (that's what *unallocated* means). They're created before the VC's money goes in, so they come out of everyone already there: you, your co-founder and the SAFE investors." }
      - { symbol: briefcase, title: "3. The VC invests", text: "$5M at a $20M pre-money valuation makes the company worth $25M post-money, so the VC owns 20%. The pool was sized to be 10% after this, so it isn't diluted. The VC's 20% also comes out of you and the SAFE investors." }
```

**Calculate the following:**
1. What percentage of the company do the Pre-Seed SAFE investors own immediately upon conversion? <span data-answer="10" data-unit="%"></span>
2. What is the Post-Money Valuation of the Series A? <span data-answer="25000000" data-unit="$" data-display="$25,000,000"></span>
3. What percentage does the Series A VC own? <span data-answer="20" data-unit="%"></span>
4. What is your individual founder ownership percentage after the Series A closes? <span data-answer="31.5" data-unit="%"></span>
5. **Runway Check:** Post-Series A, your total cash in the bank is $5,200,000. Your monthly expenses are $350,000 and your current gross profit is $100,000/month, growing at **12% month-over-month**. Are you currently *Default Alive* or *Default Dead*? <details class="hint"><summary>Need a hint?</summary>Let <em>n</em> be the number of months from now. Find the smallest <em>n</em> where gross profit reaches $350,000, using $100,000 × 1.12<sup>n</sup> ≥ $350,000. Then add up your net burn over those months and compare it with your $5.2M cash balance.</details> <span data-answer="Default Alive" data-choices="Default Alive|Default Dead"></span>

<details>
<summary><strong>Click to verify your solutions</strong></summary>

1. **SAFE ownership: 10%.** The Series A pre-money valuation ($20M) is above the $10M cap, so the SAFE converts at the cap. $1M ÷ $10M = **10%**.
2. **Series A post-money valuation: $25,000,000.** Pre-money plus the new investment: $20M + $5M = **$25M**.
3. **Series A VC ownership: 20%.** $5M ÷ $25M = **20%**.
4. **Your ownership: 31.5%.**
   * The VC takes 20% and the new option pool takes 10%. That leaves 70% for the founders and the SAFE holders.
   * The SAFE holders own 10% of that 70%, which is 7%. The founders keep the other 63%.
   * Split equally between two co-founders, that is **31.5% each** (worth $7.875M on paper).
5. **Default Alive or Default Dead: Default Alive.**
   * Gross profit grows by 12% a month: $100,000, then $112,000, then $125,440 and so on. After 11 months it is $347,855, still just short of your $350,000 of monthly expenses. It passes them after 12 months, at $389,598 (so *n* = 12).
   * Your net burn (expenses minus gross profit) starts at $250,000 a month and shrinks every month. Over those 12 months it adds up to about $1.8M.
   * You become profitable with about $3.4M still in the bank. **You are Default Alive.**
</details>

Check your answers and try your own numbers in the **Runway & Dilution Simulator**.

<!-- interactive: runway-dilution -->

```figure
kind: cards
title: "Talk it through"
columns: 3
cards:
  - { symbol: gauge, title: "1. What flips it", text: "Starting from the NexusAI numbers, which single change turns Default Alive into Default Dead?" }
  - { symbol: coins, title: "2. Your stake", text: "How big an option pool or Series A could you accept before your own stake drops below 25%?" }
  - { symbol: talk, title: "3. With a partner", text: "Would you take the Series A on these terms? Compare your reasons with a partner." }
```

<!-- The Exercise and the game were merged into this Practice section (see CLAUDE.md). The
     simulator can't ask the calculation questions, so the worked exercise stays first and the
     simulator follows it, starting from the same numbers. Original spec, kept for the team:

## Interactive Element (Optional)

### Conceptual Spec: *Runway & Dilution Simulator*

**Objective:** Allow engineering founders to visualize how early equity decisions and unit economics compound over a 36-month horizon.

* **Input Panel (Sliders & Toggles):**
  * *Capital & Equity:* Pre-Seed SAFE Raise ($), SAFE Valuation Cap ($), Series A Raise ($), Series A Pre-Money ($), Option Pool (%).
  * *Operations (Graham Mode):* Starting Cash ($), Monthly Fixed Burn ($), Starting MRR ($), Gross Margin (%), Monthly Revenue Growth Rate (%).
  * *Long-Horizon Valuation (Thiel Mode):* Terminal Year-10 Free Cash Flow ($), Discount Rate / Survival Risk $r$ (%).
* **Real-Time Visualizations:**
  1. **Dynamic Cap Table Stacked Bar:** Shows exact founder ownership erosion across Pre-Seed, Option Pool creation, and Series A, alongside the dollar value of the founder's stake.
  2. **Cash vs. Burn Trajectory Chart:** Plots monthly cash balance against monthly gross profit. Dynamically flags the exact month of breakeven (**Default Alive** in green) or the exact month cash hits $0 (**Default Dead / Fatal Pinch** in red).
  3. **DCF Sensitivity Curve:** Graphs present Enterprise Value against the discount rate ($r$), demonstrating visually why cutting survival risk early dramatically increases company valuation today.
-->

---

## Additional Resources

```figure
kind: cards
columns: 3
cards:
  - { symbol: notebook, title: "*Zero to One*", text: "Peter Thiel & Blake Masters (2014). Specifically Chapters 3 (*All Happy Companies Are Different*), 4 (*The Ideology of Competition*), 5 (*Last Mover Advantage*) and 6 (*You Are Not a Lottery Ticket*).", cite: 'P. Thiel and B. Masters, *Zero to One: Notes on Startups, or How to Build the Future*. New York, NY, USA: Crown Business, 2014.' }
  - { symbol: thought, title: "[Default Alive or Default Dead?](https://paulgraham.com/aord.html)", text: "Paul Graham (2015). Essential reading on calculating startup survival trajectories and avoiding premature hiring before product-market fit.", cite: 'P. Graham, "Default alive or default dead?" Oct. 2015. Accessed: Nov. 15, 2026. [Online]. Available: [https://paulgraham.com/aord.html](https://paulgraham.com/aord.html)' }
  - { symbol: books, title: "*The PMARCA Guide to Startups* & *The Case for Scaling Venture*", text: "Marc Andreessen (a16z). Deep dives into Product-Market Fit (\"The Only Thing That Matters\"), the \"Idea Maze\" and why modern category winners require scaled capital deployment.", cite: 'M. Andreessen, "The Pmarca guide to startups," *Pmarca Blog*, 2007.' }
  - { symbol: notebook, title: "*Startup Playbook*", text: "Sam Altman (Equity & Fundraising Sections). Practical heuristics on why founders should never optimise for valuation over momentum and how dilution rules of thumb work from Seed to Series B.", cite: 'S. Altman, "Startup playbook," 2015. Accessed: Nov. 14, 2026. [Online]. Available: [https://playbook.samaltman.com/](https://playbook.samaltman.com/)' }
  - { symbol: clipboard, title: "*SAFE User Guide & Cap Table Templates*", text: "Y Combinator. The official mathematical mechanics and post-money SAFE spreadsheet models used across Silicon Valley.", cite: 'Y Combinator, "Post-money SAFE user guide," Y Combinator, 2018. Accessed: Nov. 18, 2026. [Online]. Available: [https://www.ycombinator.com/documents](https://www.ycombinator.com/documents)' }
```
