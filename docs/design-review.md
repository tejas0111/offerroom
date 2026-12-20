# Design review - OfferRoom

Read: README, `src/lib/library.tsx`, the six `src/components/genui` components, `src/app/genui.css`,
`docs/iui-components.md`, `docs/screens`. Also rendered `/preview` and `/` at 1120px in Chromium to
check what the CSS actually produces. Base system prompt measured: **12,113 chars**.

## 1. Visual identity

### Reads as intentional (keep, extend)
- Paper/ink palette, hairline rules, 2px radii, top-rule hero. It reads as a term sheet, not a dashboard.
- Mono micro-labels (`MARKET POSITION`, `ANNUAL TOTAL`, `BASE`) and tabular figures. That is the provenance voice.
- `CompBand`: a ruler, ticks and a black pin chip. The one element that could be a screenshot in the pitch.
- `EmailDraft` as a letter: To/Subject key-value header, pre-wrapped body, ink buttons. Best-crafted surface in the app.
- `Verdict`'s grade box, and the `role="img"` / `aria-label` care on the band.

### Reads as generic OpenUI
- **The shell is untouched `AgentInterface`**: white canvas, the openui dog mascot, three lightbulb starter
  cards, pill composer, black bubble. The dossier starts only after the first generated card, and the
  welcome screen is the first thing a judge sees. The "Monid sample data" pill wraps onto three lines in the corner.
- **`Table`**: default white rounded card, sans headers, `220,000` instead of `$220k`, no level chip, no
  "you" row, no delta column. The most generic block on screen is the one carrying the evidence.
- **`Slider`**: default gray track and black thumb. No min/max, no market marker, no marks. The negotiation
  control is the least designed control.
- **`Title("Counter plan")` and `Divider`**: default weight and color; the divider is the only section hierarchy.
- **Loading**: "Working" plus spinner. Two of the four stills in `docs/screens` (`deal.png`, `counter.png`) are
  loading frames, so the documented "deal sheet" and "counter plan" show nothing yet.

### Where the identity breaks
- **One accent is not doing one job.** `#e8b931` appears only on the sample dot, the mid-grade rule and the
  Monid dot; money green does all the color work. Spend the highlighter on exactly one thing per screen (the
  pin, the ask, the verdict phrase) and demote green to positive deltas only.
- **The serif is a number style, not a voice.** It is only on amounts and the grade; the percentile, verdict
  headline and section titles are grotesk. Put Fraunces on section titles and the verdict headline.
- **The serif has no real fallback.** In the rendered build `--font-fraunces` is empty, the whole
  `font-family` declaration becomes invalid, and every amount silently renders in Inter. A typographic
  identity should degrade to Georgia, not to the body sans.
- **Mixed radii.** Custom blocks are 2px; base blocks (Table, Slider, starter cards) are rounded/pill. The app
  looks assembled from two products.

### Bugs worth fixing
- `CompBand` scale labels do not sit on their ticks (`genui.css:191-217`): the spans are static flex items
  with an inert `left`. Measured: p25 label at x=202 vs its tick at x=415; p90 label at x=887 vs tick at x=749.
  The ruler currently mislabels the market.
- `CounterDelta` bar is `share * 4` (`counter-delta.tsx:10`): 14% fills 56%, 25% fills 100%. Decoration, not scale.
- `OfferHero`'s "annual total" includes bonus and equity but excludes sign-on, which is shown in the grid.
  Either include it tagged one-time, or call the total "recurring".
- In `/preview` the pin says `$306.5k` while the hero says `$286,500`: two totals for one offer.
- p25/p90 scale labels are 9px `#9a9184` on `#f6f2ea` (~2.6:1 contrast).

## 2. Interface fit

Six components, one line each:
- `OfferHero` - right; it is the artifact.
- `CompBand` - right, and the signature. Add `target?` so the counter draws a second pin: one optional prop
  turns two disconnected blocks into one screen.
- `Verdict` - right, but it is a grade, not a decision: it does not change when the sliders move, so the
  judgment is static while the numbers move.
- `CounterDelta` - weak: no reference (market median, current total) and an arbitrary bar.
- `EmailDraft` - right, but not editable. `TextArea` is not in the kept vocabulary, so the "email that asks" cannot be tweaked.
- `SourceLine` - right, but parked at the bottom, far from the numbers it sources.

Missing vocabulary that matters more than new components: `SegmentedControl` (+ conditional components via
`cond ? a : b`) would give one screen modes (Market / Counter / Email) without a longer page; `List` would
give the model a non-prose way to rank asks; `Grid` would let two offers sit side by side. Cheapest: re-add
`SegmentedControl` and `List` (~250 chars of spec).

### Three proposed components
All use object arrays, which the grammar already allows (`Slider` marks), and every optional prop is last.

| Name | Signature (positional) | One line | Replaces |
| --- | --- | --- | --- |
| `AskList` | `AskList(asks: {ask: string, amount: number, why?: string}[], target?: number)` | Ranked counter asks with amounts and a one-line rationale, total in the header. | Freeform `Text` prose and the unlabeled slider stack as the "plan". |
| `CompsTable` | `CompsTable(rows: {company: string, level?: string, base?: number, equity?: number, total: number}[], you?: number)` | Comps with money formatting, a highlighted "you" row and a per-row delta. | Base `Table` for comps (the most generic surface). |
| `OfferCompare` | `OfferCompare(offers: {company: string, role: string, total: number, base: number, equity: number, signOn?: number}[], pick?: number)` | 2-3 offers on the lines that differ, recommended one marked. | The improvised two-heroes-plus-table answer to the "Compare two offers" starter. |

Do not add a fourth. Re-add `SegmentedControl` instead.

## 3. Composition

How answers are paced now (from the preamble, the two examples and `/preview`):
- The preamble asks for "a complete screen: artifact, evidence, Verdict, action" and the deal example is
  exactly five blocks. Nothing caps length, so "complete" beats "one idea per screen".
- A typical deal screen is ~1,500px at 1120 wide (well over 2,000px in the chat column): hero, band, verdict,
  table, source, divider, title, two sliders, delta, email. Only the sliders are interactive, and they start
  at ~70% depth.
- Every turn reuses the same five-beat template, so turn 2 looks like turn 1 scrolled.
- The email is rendered before anyone has touched a slider: 20% of the page, the only sendable artifact.
- `docs/screens` documents the first ten seconds instead of the result.

Prompt-rule changes (against ~887 chars of headroom with max research):

| Change | Cost |
| --- | --- |
| Replace "Every answer is a complete screen..." with "A screen is 2-4 blocks and one job. If you need more, render the first screen and end with one Button for the next." | -40 net |
| "Never repeat OfferHero on a follow-up; refer to it in one Caption line." | +70 |
| "CompBand's offer is exactly the OfferHero annual total." | +58 |
| "Verdict before Table; one Table, at most 4 rows." | +51 |
| "Put SourceLine directly under the block it sources." | +52 |
| "Sliders sit directly above the CounterDelta they drive, and the Verdict reads them." | +88 |
| "Email only when asked; otherwise end with Button('Draft the email', @ToAssistant(...))." | +91 |

Net ~+370. Reclaim it: merge the two examples into one (-550), drop `Input` if unused (-193), trim the
OfferHero/CompBand/EmailDraft descriptions (-200). Budget map of the 12,113: components 3,531, functions
1,274, examples 1,137, preamble 856, rules 693, grammar/scaffolding ~4,600.

The worst case is already over the limit: 12,113 + 3,000 research + 6,000 pasted offer = ~21k against 16k
(`route.ts:55,70`). Clamp the sum, not each part.

## 4. Three cheapest changes

1. **Paint the base vocabulary and the shell with the dossier system.** Override `Table`, `Slider`, `Title`,
   `Divider`, `Card`, the starter cards and the page background in `genui.css` (paper, ink, 2px radius, mono
   uppercase table headers, tabular money, highlighter-filled slider range). ~40 lines of CSS, no prompt
   cost, and it removes the white-rounded-card vs paper-square-card split.
2. **Make `CompBand` honest.** Position the scale labels on their ticks (`position: relative` plus absolute
   labels), put the percentile next to the pin, and add `target?` so the counter slider moves a second pin.
   The signature component currently mislabels the market and disagrees with the hero.
3. **Turn the monologue into a sequence with two prompt lines.** Cap a screen at 3 sections, end with one
   Button for the next screen, and render the email only on request. ~150 chars, halves the page, puts the
   action above the fold, and makes turn 2 look different from turn 1.
