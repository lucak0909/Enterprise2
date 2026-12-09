# 2. Commercialisation: Café Rush

Read `docs/topic-page-guide.md` first. It has the rules, the skills to use and the checks.

| | |
|---|---|
| World | San Francisco (founder) |
| Page | `/founder/commercialisation` |
| Author | Cian |
| Files | `content/founder/commercialisation/` |
| Game | `cafe-rush` (story) |

## What the player should learn

Compliments aren't evidence. Ask about what people have already done, not what they might do.

## The game

You interview Gráinne across the counter of her busy café in Limerick. It plays
`interactive/customer-interview.yaml`: add `device: cafe-rush` and change nothing else in it.

Each of the six rounds has three beats:

1. **Ask.** Pick one of the three questions. Gráinne answers in a speech bubble while she works.
2. **File it.** Her answer prints as a till receipt. Before you're told anything, put it on one of two
   spikes: **Evidence** or **Just being nice**.
3. **Find out.** The author's feedback appears, with whether you filed it correctly.

- An answer is evidence if its choice raises the `evidence` meter. Everything else is "just being nice",
  including "Will do!" in round six.
- Filing has its own count, shown at the end as "Receipts filed correctly". The meters and endings stay
  exactly as the engine works them out.
- At the end, show both spikes with every receipt, so the player sees how much real evidence they left
  with.
- The rush is scenery: the queue gets one customer shorter each round, so it doubles as the progress
  bar. Nothing is timed.

**Draw:** the counter, coffee machine, till and window in evening sun; Gráinne (friendly, busy, a few
moods); a queue of customers; receipts and two spikes.

## The page

- Opening picture: a founder with a notebook at a café counter.
- Good candidates for figures: good and bad interview questions as a `swap`, if the page pairs them.
  Stages from prototype to paying customer as a `road`.
