<p align="center">
  <img src="public/offerroom-logo.svg" width="72" height="72" alt="OfferRoom" />
</p>

<h1 align="center">OfferRoom</h1>

<p align="center"><strong>The negotiation room for your job offer.</strong><br/>
Paste an offer. Get the screen that decides your counter - not another wall of text.</p>

<p align="center">
  <a href="https://github.com/tejas0111/offerroom/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/tejas0111/offerroom/actions/workflows/ci.yml/badge.svg" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="OpenUI" src="https://img.shields.io/badge/OpenUI-generative%20UI-17140F" />
  <img alt="Monid" src="https://img.shields.io/badge/Monid-live%20market%20data-E8B931" />
  <img alt="MIT" src="https://img.shields.io/badge/license-MIT-0E6B4C" />
</p>

<p align="center">
  <a href="docs/demo.mp4"><strong>Watch the demo</strong></a> ·
  <a href="https://tejas0111.github.io/offerroom/">Website</a> ·
  <a href="https://www.burnthechat.com/">Burn the Chat buildathon</a> ·
  <a href="https://x.com/tejas_yank/status/2134908303406756169">Announcement</a>
</p>

Most AI answers about a job offer are essays: "consider these factors". OfferRoom answers with an interface you operate. Every reply is a working screen generated in OpenUI Lang: the deal sheet, your market percentile, a stamped verdict, a counter whose sliders move the package, and the email that asks - all backed by live compensation data from Monid.

## Why it is not a chat app

| Chatbot | OfferRoom |
| --- | --- |
| A paragraph about leverage | A deal sheet with the actual numbers |
| "You might be underpaid" | `CompBand`: your offer on a p25-p90 ruler with your percentile |
| "Consider negotiating equity" | Sliders bound to `$variables`; the email rewrites itself as you move them |
| Advice you forget | A saved negotiation thread you come back to |

The generated screen owns the answer. OpenUI renders it as it streams, and the components are built for one job each: a term sheet, not a dashboard.

## Architecture

```mermaid
flowchart LR
    A["Offer letter<br/>or follow-up"] --> B["parseOffer()<br/>deterministic, no extra model call"]
    B --> C["Monid research<br/>comps · company · cost of living · open roles"]
    C --> D["RESEARCH CONTEXT<br/>+ OpenUI system prompt"]
    D --> E["LLM<br/>any OpenAI-compatible endpoint"]
    E --> F["OpenUI Lang<br/>streamed"]
    F --> G["Renderer<br/>OfferRoom component library"]
    G --> H["Deal sheet · CompBand<br/>Verdict · Counter · Email draft"]
    C -.-> I["Budget guard<br/>cache · per-run + per-session caps"]
    H -.-> J["Thread store<br/>saved negotiations"]
```

- The **research pass** is deterministic: the offer is parsed with regexes, then Monid is queried for market data. No second model call.
- The **prompt** is generated from the same component library the browser renders with, so the model can only write UI the app can draw.
- The **request budget** is enforced: prompt, offer and research share one character budget, and old turns are dropped until the request fits.

## Live data, honestly labelled

| Need | Monid source | Shown as |
| --- | --- | --- |
| Market comps | Levels.fyi salary samples by company, level and family | `CompBand` + comps table, with the sample count |
| Company profile | Company enrichment | Context for the verdict |
| Cost of living | US Census demographics | Location adjustment |
| Posted ranges | Levels.fyi job listings | A negotiation anchor |

Every number carries provenance (`SourceLine`) and the app never invents a market figure. Without a `MONID_API_KEY` the same screens render with clearly labelled sample data. Calls are cached for 10 minutes, capped per run and per session, bounded by a timeout, and degrade to samples instead of breaking the screen.

## Quick start

```bash
git clone https://github.com/tejas0111/offerroom
cd offerroom
npm install
cp .env.example .env    # defaults run with no keys
npm run dev            # http://localhost:3000
```

| Variable | What it does | Default |
| --- | --- | --- |
| `LLM_BASE_URL` | OpenAI-compatible endpoint | keyless demo endpoint |
| `LLM_API_KEY` | Key for that endpoint | `none` |
| `LLM_MODEL` | Model id | `openai` |
| `MONID_API_KEY` | Monid key from [app.monid.ai](https://app.monid.ai/access/api-keys) | empty → labeled sample data |
| `MONID_MAX_COST_PER_RUN` | Per-call cap (USD) | `0.05` |
| `MONID_SESSION_BUDGET` | Per-process cap (USD) | `1.00` |

## The component library

`OfferHero` · `CompBand` · `Verdict` · `CounterDelta` · `EmailDraft` · `SourceLine`, plus a focused subset of layout, text, input and table components. The library is deliberately small so the model stays reliable and the prompt stays inside a keyless endpoint's request limit.

```bash
npm run generate   # regenerate the spec the server prompts from
```

`/preview` renders a hand-written program without a model call; pass `?p=<url-encoded program>` to render any other program.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` | Regenerate the spec and start / production build (typechecked) |
| `node scripts/validate-program.mjs [file]` | Parse an OpenUI Lang program against the library |
| `node scripts/qa-suite.mjs` | Run several prompts through the live route and validate each answer |
| `node scripts/mock-monid.mjs` | A Monid-shaped mock gateway for integration tests |
| `node scripts/e2e-chat.mjs` | Browser smoke test |
| `node scripts/record-demo.mjs` + `python3 scripts/edit-demo.py` | Record and cut the demo |
| `scripts/publish.sh` | Create the GitHub repo, push, and print the post link |

## Design notes

The interface is a negotiation dossier: warm paper, ink, one highlighter accent, tabular figures, a serif for money and a mono for provenance. The comp band is the signature: four numbers become a position you can point at. Light theme only, by design - the dossier is paper.

## License

[MIT](LICENSE)
