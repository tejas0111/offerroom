# OfferRoom

**The negotiation room for your job offer.** Paste an offer; get the screen that decides your counter: where you sit in the market, what to ask for, and the email that asks.

Built for the [Burn the Chat](https://www.burnthechat.com/) buildathon (OpenUI) with real data from [Monid](https://monid.ai).

**Demo:** [docs/demo.mp4](docs/demo.mp4) (41s) · **Screens:** [title](docs/screens/title.png) ·
[deal sheet](docs/screens/deal.png) · [counter plan](docs/screens/counter.png)

## Why it is not a chat app

Most AI answers about an offer are walls of text: "here are some things to consider". OfferRoom answers with an interface you operate: a deal sheet with the numbers, a market band with your percentile, a counter builder whose sliders move the total, and a ready-to-send email. Every answer is a screen, not a paragraph.

## Stack

- Next.js 16 (App Router) + React 19
- OpenUI (`@openuidev/react-ui`, `@openuidev/react-lang`, `@openuidev/lang-core`) for generative UI
- Monid for live market compensation, company, cost-of-living and open-role data
- Any OpenAI-compatible model endpoint

## Run it

```bash
npm install
cp .env.example .env   # or edit .env
npm run dev
```

Open http://localhost:3000 and paste an offer, or click a starter.

### Environment

| Variable | What it does | Default |
| --- | --- | --- |
| `LLM_BASE_URL` | OpenAI-compatible endpoint | `https://text.pollinations.ai/openai` (keyless demo) |
| `LLM_API_KEY` | Key for that endpoint | `none` |
| `LLM_MODEL` | Model id | `openai` |
| `MONID_API_KEY` | Monid key ([app.monid.ai](https://app.monid.ai/access/api-keys)) | empty: labeled sample data |
| `MONID_MAX_COST_PER_RUN` | Per-call cap in USD | `0.05` |
| `MONID_SESSION_BUDGET` | Per-process spend cap in USD | `1.00` |

Without a Monid key the app still works, on clearly labeled sample data.

## How it works

```
offer letter
   │  parseOffer()  (deterministic, no extra model call)
   ▼
company / role / location / base / bonus / equity / sign-on
   │  Monid: market_comps · company_snapshot · cost_of_living
   ▼
RESEARCH CONTEXT appended to the OpenUI system prompt
   │  model writes OpenUI Lang against OfferRoom's component library
   ▼
streamed screen: OfferHero · CompBand · Verdict · CounterDelta · EmailDraft · SourceLine
```

- `src/lib/library.tsx` - the component library, the negotiation preamble, rules and examples.
- `src/components/genui/` - the six OfferRoom components.
- `src/lib/monid/` - the gateway client, spend guard, tools and sample fixtures.
- `src/lib/research.ts` - offer parsing and the per-turn research pass.
- `src/app/api/chat/route.ts` - the streaming route.

## Monid usage

Every market number in the interface comes from a Monid call: compensation by company/role/level, company profile, and cost of living. Calls are cached for 10 minutes, capped per run and per session, and fall back to labeled sample data instead of failing the screen. Research data is injected per turn and never stored in the conversation.

## Development scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Regenerates the library spec, then starts Next on :3000 |
| `npm run build` | Production build (typechecked) |
| `node scripts/validate-program.mjs [file]` | Parses an OpenUI Lang program against the library and prints errors |
| `node scripts/e2e-chat.mjs` | Browser test: sends a starter, waits for the generated screen |
| `node scripts/record-demo.mjs` | Records the demo flow to webm with phase marks |
| `python3 scripts/edit-demo.py` | Cuts the recording, speeds up model waits, burns captions |

`/preview` renders a hand-written program without a model call; pass `?p=<url-encoded program>` to render any other program.

## Design notes

- The interface is a negotiation dossier: warm paper, ink, one highlighter accent, tabular figures, a serif for money. It should feel like a term sheet, not a dashboard.
- The component library is deliberately small (23 components) so the model stays reliable and the prompt stays under the keyless demo endpoint's request limit.
- `CompBand` is the signature component: it turns four numbers into a position you can point at.
