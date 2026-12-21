# Contender check - OfferRoom

Adversarial triage, 2026-12-21. Evidence: the listed docs and source, 19 frames extracted from
`docs/demo.mp4` (37 s) with the static ffmpeg, `marks.json` from the final recording, a read-only
`/v1/wallet/balance` check, and a measured system-prompt length. No source files edited.

## 0. The finding that drives everything

`src/app/api/chat/route.ts`: `REQUEST_BUDGET = 14500`, `room = 14500 - basePrompt.length`,
`context = researchJson.slice(0, room - 3000)`. Measured with `generateSystemPrompt` on
`src/generated/spec.json`: **basePrompt = 12,773 chars**, so room = 1,727 and **the research
context is sliced to 0 characters on every turn**. The deal line survives; no Monid payload ever
reaches the model. The app still pays for the calls. That is why the demo's first screen says
"Market position is not scored: no live compensation comps were included in the research
context" and why no CompBand can render. The Monid key is live: `.env.local` has a `monid_` key
that authenticated (wallet $0.8994); `.env`'s `MONID_API_KEY` is empty. So this is not a key problem.

## 1. Application track (1-5 each, 15 max)

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | **3** | Real user and moment (an offer in hand), real package math ($417,350 recurring, year-one $447,350, equity 36.9%), saved threads and three starters. But the market-position promise - the reason this app exists - never appears; the demo shows the app admitting it has no comps, and a "Fetch live market comps" button that is never clicked and cannot succeed while the context cap is 0. Thread JSON in `.data/threads.json` has `messages: []` for all 7 threads, so "a saved room" is unproven. |
| Interface fit | **2** | The generated screens are genuine (OfferHero, Verdict, Slider + CounterDelta that moves: +$41,068 / +9.8%). But the shell is `AgentInterface` chat: black user bubble, "Ask anything..." composer, starter cards - the brief's explicit anti-pattern. Follow-up repeats OfferHero against its own rule, pushes the counter down, the composer clips the delta's target/current line, and the requested email draft is not on screen. No distinct screen per intent: review and counter share one scrolling transcript. |
| UX polish | **3** | Strong identity (title card, term-sheet type, tabular money, hero card). Weak states: 10-20 s blank canvas with "Working" and a lone dot, no skeleton; a B verdict that reads "market fit is unverified"; clipped content under the header; no Monid provenance or spend meter (`spendReport()`/`balance()` exist, unused in UI). 37 s demo vs a 100-120 s script: it shows neither compare-two-offers nor the email, and captions ("Market position you can point at", "Every number traceable", "the draft that asks") describe screens that are not there. |
| **Total** | **8/15** | Not top decile on this evidence. |

## 2. Best Use of Monid ($1,500)

- **Depth (code): 4/5.** discover/inspect/run client, four tools (comps, company, COL, roles),
  Levels.fyi per-level samples with computed p25-p90, 10-min cache, in-process reserve/settle
  budget, labeled sample fallback, `SourceLine` component, timeouts and retry.
- **Visibility in the demo: 1/5.** No Monid number, source, endpoint or receipt appears in 37 s.
  The end card names MONID; the screens do not.
- **Real calls: 3/5.** Yes - code and live wallet - but the results are discarded by the context
  cap, and the demo never shows one.
- **Budget/provenance: 3/5.** Per-run and per-session caps, but in-process only (resets on
  restart), no wallet check, no cost shown to the user, silent sample fallback for company/COL/
  roles.
- **Best-use score: 2/5.** Judged from the demo, this is a Monid integration the judge cannot see.

## 3. Competitors that would beat it (from docs/competitors.md, not invented)

Application, on merit against an 8/15 demo: **Wat** (#1 - approval-gated repair panel, polished),
**PorchLight** (#6 - medication reconciliation, tick-to-confirm, never guesses), **Simulation Lab**
(#3 - runnable experiments with sliders), **RackSmith** (#5 - live audio engine), **Austere-axi**
(#8 - annotate-and-route-back review workflow), **RedlineBench** (#10 - contract redline
workbench), **Where Science Happens** (#13 - Monid + OpenAlex receipts), **Agent Fleet** (#18 -
Monid-backed Morning Brief), **Wayfare** (#24 - live itinerary with swap/replan), **HOLOLAB**
(#25), **ActionBox** (#27 - real integrations, shipped domain), **ArTee** (#32 - production
product), **FinePrint** (#205 - the direct overlap: job-offer negotiator, redline diffs, firmness
dial, statutory citations, cash-saved sliders, live URL), **ClauseForge** (#305 - counteroffers
with live redlines), **Mandate Console** (#106 - deterministic enforcement), **Signet** (#74 -
approval screens), **Accord** (#127 - Monid PDF extraction), **PitchPerfect** (#71), **LubDub**
(#60).

Monid: **Where Science Happens** (per-card receipts, cost-pinned), **Agent Fleet** (Monid
captures), **CalmOS on Kindle** (#20 - Monid wired to devices), **Accord** (extraction), **OpenUI/FX**
(#11 - cost-receipt desk).

## 4. First 60 seconds a judge marks down

1. A chat welcome - composer, starter cards - after the brief said "burn the chat".
2. The blank runway with "Working" before the first screen; no skeleton or stage labels.
3. No CompBand, no percentile, no Monid source line on the first screen.
4. On-screen self-diagnosis: "no live compensation comps were included in the research context",
   under the caption "Market position you can point at."
5. A "Fetch live market comps" button left unclicked - and broken by the context cap.
6. Counter screen repeats the hero, clips the delta, and shows no email though the prompt asked
   for it and the caption claims it.
7. 37 s total: no compare flow, no Monid, no outcome beyond a slider.

## 5. Cheapest fixes that move a score a full point (ranked)

| # | Fix | Effort | Moves |
|---|---|---|---|
| 1 | Stop truncating research: reserve research budget before the prompt (or trim rules/examples, or make the budget model-aware). Verify `context.length > 0` and a rendered CompBand. | 15-25 min | Usefulness 3->4, Interface fit 2->3, Monid visibility 1->3 |
| 2 | Force a receipt `SourceLine("Monid · levels.fyi · N samples · $0.0x")` under every market block; add a spend meter from `spendReport()`. | 25-40 min | Monid 2->3 |
| 3 | Skeleton deal sheet while streaming (hero frame, band placeholder), never a blank canvas. | 30-45 min | Polish 3->4 |
| 4 | Follow-up discipline: never repeat OfferHero, never re-ask for company/base; deterministic Slider + CounterDelta + EmailDraft fallback when the model returns Inputs. | 45-75 min | Interface fit 2->3 |
| 5 | Re-record 60-75 s: fetch comps, band, drag slider, email on screen, Monid receipt visible. | 60-90 min | Polish, Monid |
| 6 | Open on a room: intake card (paste offer + fields), samples inside it, composer hidden until a thread exists. | 90-180 min | Interface fit (the rubric's explicit standard) |
| 7 | Send the counter via Monid `agentmail /create-drafts` (free) instead of mailto. | 60-90 min | Monid depth |

## 6. Verdict

- **Application: CONTENDER - 5-10%.** Craft and a real workflow put it above the long tail, but
  8/15 with a chat shell and zero market data on screen is not a winning demo; fix #1 is the line
  between contender and also-ran.
- **Best Use of Monid: NOT CONTENDER - 5-10% as submitted.** The integration is deep in code and
  invisible in the demo; with #1, #2 and #5 (about 2 hours) it becomes a real contender, 20-30%.
