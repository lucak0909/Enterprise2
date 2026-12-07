# 12. GDPR: Parcel Depot

Read `docs/topic-page-guide.md` first. It has the rules, the skills to use and the checks.

| | |
|---|---|
| World | Geneva (not-for-profit) |
| Page | `/not-for-profit/gdpr` |
| Author | Hugh |
| Files | `content/not-for-profit/gdpr/` |
| Game | `parcel-depot` (story) |

## What the player should learn

"Fix it" is often better than "Block it". Most GDPR failures are small decisions at review time.

## The game

You run the dispatch bench at a small charity. Five requests come down the conveyor belt as parcels. It
plays `interactive/ship-it-or-block-it.yaml`: add `device: parcel-depot` and change nothing else in it.

1. **A parcel arrives** and opens on the bench: the ticket or pull request, with its code in real
   monospace text.
2. **Pull one of three levers:** Ship it, Block it or Fix it. Each is a large button with Hugh's full
   wording, and its type comes from the choice's id (`-ship`, `-block`, `-fix`). Always put the levers in
   the same order, so the answer is in the reading and not the position.
3. **Watch it go.** Ship: into the van. Block: onto the shelf. Fix: through the repair bench, and out to
   the van with a seal on it. Then his feedback, and the change in public trust.
4. **The morning after.** The van leaves, and the front page comes off the press with the ending as its
   headline. Below it, list the five parcels, where each went, and why.

- Public trust runs from -5 to 5. Show it as a gauge with zero in the middle, and say the number.
- Blocking isn't free: the shelf fills up with work people needed.
- The subject is vulnerable young people's data, so keep the jokes to the depot and never the requests.

**Draw:** conveyor, parcels (plain, sealed, open), three levers, repair bench, shelf, van, printing press and
front page, with Geneva's lake through the loading door.

## The page

- Opening picture: a charity worker holding a parcel marked private.
- Each key concept has an "In software" line, so those work well as `cards`. Keep every article number and
  link. Leave the table as a table if readers compare its rows.
