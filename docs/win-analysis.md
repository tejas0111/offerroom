# Can OfferRoom win? An honest read

Written 2026-12-20, from the public leaderboard API (373 entries), the judging rules, and our own
QA. No guarantees - judges score 1-5 on three equally weighted criteria and scores stay private -
but this is where we are strong, where we are weak, and what would move the odds.

## The field in one line

373 public entries (Application 219, Renderer 101, Wildcard 53). Most are single-screen demos with
0-2 votes; a handful are product-grade. Votes only decide Hottest Build (PS5), not the track prizes.

## Scorecard against the Application rubric

| Criterion | Us | The bar | Read |
| --- | --- | --- | --- |
| Usefulness | Real problem at a real moment (an offer in hand), real market data, a workflow that ends in an email. Saved threads, multiple offers, a reason to return. | Wat (approval-gated repair), PorchLight (medication reconciliation), Simulation Lab | **Strong.** Our data is real and cited; the workflow is complete. |
| Interface fit | Every answer is a screen: hero, band, verdict, table, counter with live bindings, email. Follow-ups mutate the screen. The shell is still a chat composer. | "The right screen for each answer, not a chat with a few components dropped in" | **Medium-strong.** The generated screens are excellent; the shell is the deduction. |
| UX polish | Distinct dossier identity, styled base components, labeled sample data, budget/timeout guards, persisted threads. | "It feels finished" | **Medium-strong.** Few rough states left; the demo is the proof. |

Closest head-to-head: **FinePrint** (job-offer/lease negotiator, 0 votes) and **ClauseForge**
(contract counteroffers, 0 votes). Neither has our compensation math or live comps.

## Best Use of Monid ($1,500 cash)

Sponsor-judged from the demo, so visible Monid use matters more than internal elegance. Ours:
Levels.fyi per-level total-comp samples with a computed p25-p90 at your level, company profile,
cost of living, posted roles - each cached, capped per run and per session, with provenance in
the UI (`Monid · Levels.fyi · 24 samples`) and labeled sample fallback. Competitors using Monid:
Where Science Happens (282 votes, OpenAlex receipts), Agent Fleet (203), CalmOS (202), Accord (127).
Our integration is among the deepest; the risk is that the demo doesn't *show* it.

## Hottest Build (PS5)

Not winnable for us without distribution: Wat sits at 1,630 upvotes, we have none. Deprioritized.

## What would raise the odds (in order)

1. **Interface fit:** open on a room (offer intake + deal sheet) rather than a chat welcome, and make
   every follow-up an operable screen change. This is the single rubric point where we lose most.
2. **The 60-second demo:** problem -> paste -> streaming screen -> slider -> email -> compare,
   with Monid visible on screen. Most judges will only see this.
3. **Breadth of archetypes:** review, counter, compare, raise - four screens that each own a moment.
4. **Trust details:** arithmetic shown, sources cited, price meter, no hallucinated numbers.
5. **A live link** (optional bonus) - currently blocked: no deploy account.

## Bottom line

We are a credible track contender and a strong Monid contender - roughly "top decile of the
Application field on merit", not a guaranteed win. The remaining gap is interface fit and the demo,
both of which are in our hands today.
