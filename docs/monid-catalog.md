# Monid API catalog for OfferRoom (job-offer negotiation)

Sources: `monid.ai/docs/llms.txt`, `monid.ai/docs/api/overview`, the API-reference pages for
discover / inspect / run / runs / wallet, the Levels.fyi, Compensation, Company Enrichment,
Demographics, Jobs, Equities and Agentic Email tool pages, plus the company-research and
agent-email tutorials. Retrieved 2026-12-20.

> **Verification note.** The public docs do not publish per-endpoint input schemas or provider
> output shapes. They are returned by `POST /v1/inspect` at runtime (free). Anything below not
> quoted from the docs is marked **UNVERIFIED**. No endpoint was invented.

---

## 1. Auth and core request shapes

**Base URL** (docs: API Overview)

```text
https://api.monid.ai
```

**Auth header** (all `/v1/*` routes)

```text
Authorization: Bearer monid_live_...
```

- Keys are created at `https://app.monid.ai/access/api-keys`. The docs say the key is shown once.
- The workspace is bound to the key. `x-workspace-id: org_abc123` is only needed with an OAuth/JWT
  token that has no organization context (docs: API Overview).
- Optional `X-Monid-Tenant` header selects a tenant; omit it for the workspace level.
- Request bodies are JSON with `Content-Type: application/json`.

### 1.1 Discover

Newer route: **`POST /v1/discover/endpoints`** (docs: "Semantic endpoint search (ranked cards)").

```json
{ "q": "salary by company and level", "limit": 5, "category": "compensation",
  "minScore": 0.2, "includeUnavailable": false, "readonly": true,
  "tags": ["free"], "excludeTags": ["promotion"], "flatten": false }
```

Body schema: `q` (required, 1-1000 chars), `limit` (default 5), `category`, `minScore` (0-2),
`includeUnavailable`, `supportsX402`, `x402Network`, `readonly`, `effects`, `tags`,
`excludeTags`, `flatten`.

Response `200`: `{ items: DiscoverEndpointCard[], total: number }`, where each card has
`provider`, `providerDisplayName`, `endpoint`, `displayName`, `displayDescription`, `price`,
`tags`, `categories`, `offer`, `alternatives`, `supportedX402Networks`, `metrics`
(`status`, `runTimeMs.p50/p95`) and `score` (opaque reranker score).

Legacy route used in the Overview and quickstart: **`POST /v1/discover`**

```bash
curl -X POST https://api.monid.ai/v1/discover \
  -H "Authorization: Bearer monid_live_..." \
  -H "Content-Type: application/json" \
  -d '{"query": "twitter posts"}'
```

The docs mark it deprecated in favour of `/v1/discover/endpoints`. Its remaining body fields are
**UNVERIFIED** (the endpoint page only says `minScore` has "same semantics as the legacy
POST /v1/discover body field").

### 1.2 Inspect (free)

**`POST /v1/inspect`**

```json
{ "provider": "levels.fyi", "endpoint": "/get_salary_data" }
```

Response `200` fields: `provider`, `providerName`, `endpoint`, `description`, `summary`,
`method`, `price`, `docUrl`, `notes[]`, `offer`, `alternatives`, `tags`, `categories`,
`metrics`, `deprecation`, `hints`, and `input`:

- `input.pathParams` - JSON Schema per URL path parameter
- `input.queryParams` - JSON Schema per query parameter
- `input.body` - JSON Schema for the request body
- `input.bodyType` - `json | form | multipart`

### 1.3 Run

**`POST /v1/run`** (scope `runs:create`)

```json
{ "provider": "apify", "endpoint": "/apidojo/tweet-scraper",
  "maxCost": 0.05, "tag": "offer-123",
  "input": { "body": {}, "queryParams": {}, "pathParams": {} } }
```

- `provider`, `endpoint` required; `input` is composite (`body`, `queryParams`, `pathParams`);
  `maxCost` caps the **estimated** cost; `tag` groups runs for `GET /v1/runs?tag=`.
- Optional query `output=inline|omit|slice|link` (+ `outputMaxBytes`).
- Optional header `idempotency-key` (same key = same run, no second charge; keys last 7 days).

The quickstart shows a flatter legacy form:
`{"provider":"apify","endpoint":"/apidojo/tweet-scraper","input":{"searchTerms":["AI"],"maxItems":10}}`.
Whether flat input is still accepted is **UNVERIFIED**; use the composite form from the schema.

Responses:

- `200` finished run: `RunCompleted` (`runId`, `provider`, `endpoint`, `status`, `output`,
  `outputSizeBytes`, `providerResponse.httpStatus/error`, `price`, `cost`, `billing`,
  `resultCount`, `billedUnits`, `tenantId`, `tag`, `createdAt`, `completedAt`) or `RunBlocked`
  (`status: "BLOCKED"`, `reason`, `controls`).
- `202` accepted async run: `RunAccepted` (`runId`, `provider`, `endpoint`, `status`, `price`,
  `createdAt`) - poll `GET /v1/runs/{runId}`.
- `408` timed out (`TIMED_OUT`, not charged, body is the full run).
- `400` validation or `MAX_COST_EXCEEDED`; `402` wallet too low (`WALLET_INSUFFICIENT_FUNDS`);
  `404` unknown endpoint; `409`/`422` idempotency conflicts; `429` rate limited; `502` the
  upstream provider returned 402.

`status` values: `READY`, `RUNNING`, `STOPPING`, `COMPLETED`, `FAILED`, `BLOCKED`, `STOPPED`,
`TIMED_OUT` (uppercase, compare case-sensitively).

### 1.4 Runs (poll / history)

- **`GET /v1/runs/{runId}`** (scope `runs:get`) - same `Run` shape; poll for async runs.
  Query: `output=inline|omit|slice|link`, `outputOffset`, `outputMaxBytes`.
- **`GET /v1/runs`** (scope `runs:list`) - query `limit` (max 100), `cursor`, `status`, `tag`.
  Response `{ items: RunListItem[], cursor? }`, newest first.
- **`POST /v1/runs/{runId}/stop`** - stops a run with `stoppable: true`.

### 1.5 Wallet

- **`GET /v1/wallet/balance`** (scope `wallet:read`) - live balance, never cached:

```json
{ "balance": { "value": 25.5, "currency": "USD" },
  "held": { "value": 0, "currency": "USD" },
  "topup": { "stripe": "/v1/wallet/topup/sessions", "dashboard": "https://app.monid.ai/wallet", "docs": "..." } }
```

`balance` is the live amount minus `held` (money reserved by runs in progress) and never goes below 0.

- `GET /v1/wallet/activities` - wallet transactions (cursor paginated).
- `POST /v1/wallet/topup/sessions` - Stripe checkout URL for a human to add funds.
- `GET /v1/auth/whoami`, `GET /v1/auth/workspaces` - check key / workspace.

---

## 2. Use-case catalog

Prices are the docs' listed price for one unit. `PER_RESULT` endpoints can bill more than the
estimate. `tools/<category>.md` pages show only endpoint names, one-line descriptions and prices;
input/output details come from `inspect`.

### 2.1 Salary comps by company / role / level / location

| Provider | Endpoint | Price | Notes |
| --- | --- | --- | --- |
| litescrape | `/levels/search` | $0.00015/call | "Search Levels.fyi jobs by company, location, level and pay." Cheapest comp signal. |
| levels.fyi | `/get_salary_data` | $0.01/call | Verified comp by company/role/level. Primary source. |
| levels.fyi | `/get_salary_summary_md` | $0.01/call | Markdown salary summary, good for an LLM prompt. |
| levels.fyi | `/get_h1b_salaries` | $0.01/call | H-1B salary filings - second source when Levels.fyi has no level match. |
| levels.fyi | `/get_company_overview` | $0.01/call | Company profile + comp context. |
| levels.fyi | `/get_job_families` | $0.01/call | Role taxonomy lookup (for normalizing titles). |
| levels.fyi | `/get_popular_companies` | $0.01/call | Name -> company resolution helper. |

Input schema: **UNVERIFIED** - not published. The levels.fyi endpoints are described collectively
as covering "compensation data, benefits packages, and salary trends across tech companies and
job levels... internship pay, H-1B visa salary records, company profiles, and detailed
breakdowns by role and level." Run `inspect` for exact field names.

Output shape: provider payload under `run.output`; fields **UNVERIFIED**. The run envelope is
documented (section 1.3).

### 2.2 Company profile: funding, headcount, industry, website

| Provider | Endpoint | Price | Notes |
| --- | --- | --- | --- |
| the-companies-api | `/enrich_company_from_domain` | $0.01/call | Cheapest full profile by domain ("80+ data points"). |
| datalegion | `/company/enrich/base` | $0.01/call | Name, domain, industry, size, type, founding year. |
| crunchbase | `/get_organization_profile` | $0.02/call | Organization details + funding history. |
| crunchbase | `/get_company_funding_rounds` | $0.02/call | Per-round funding (listed in the company-research tutorial). |
| akta | `/v1/company/enrichment` | $0.025/result | Enrich by domain or uuid, choose profile sections. |
| akta | `/v1/company/enrichment/funding_detail/{company}` | $0.15/call | Funding stage, total raised, latest rounds. |
| akta | `/v1/company/enrichment/firmographic/{company}` | $0.10/call | Legal name, type, founding year, headcount range, status. |
| apollo | `/organizations/enrich` | $0.026/call | Tutorial's pick: industry, headcount, location, description in one payload. |
| pdl | `/v5/company/enrich` | $0.10/call | Alternative; pricier. |
| context.dev | `/brand/retrieve` | $0.002/credit (10 credits = $0.02)/call | Brand profile. Tutorial quotes $0.02533 - price discrepancy **UNVERIFIED**. |

Input schema: **UNVERIFIED**. Known hints: akta takes a domain or uuid plus chosen sections;
the-companies-api takes a domain; crunchbase "search and retrieve" implies a name/domain lookup.
Output shape: **UNVERIFIED** (provider payload inside `run.output`).

### 2.3 Cost of living / demographics by city or ZIP

| Provider | Endpoint | Price | Notes |
| --- | --- | --- | --- |
| censusdata.xyz | `/query` | $0.01/call | "Ask any US Census question in plain English for a state, county, city, metro area, or ZIP code." |
| censusdata.xyz | `/explore-variables` | Free | Discover which Census variables exist for a topic keyword. |

Input schema: **UNVERIFIED** - the description implies a natural-language question plus a
location. Note: this is Census demographics (income, rent, population), not a curated
cost-of-living index; deriving a COL index is app-side logic.
Output shape: **UNVERIFIED**.

### 2.4 Open job postings with salary ranges for a role at a company

| Provider | Endpoint | Price | Notes |
| --- | --- | --- | --- |
| litescrape | `/linkedin/jobs` | $0.00015/call | Search public LinkedIn jobs by keywords, location, workplace type. |
| litescrape | `/linkedin/job` | $0.00015/call | One job's description, salary, applicant count. |
| litescrape | `/indeed/search` | $0.00015/call | Indeed search with salary/experience/remote filters. |
| litescrape | `/google/jobs` | $0.00015/call | Google Jobs by query and location. |
| litescrape | `/greenhouse/jobs` (also `/workday/jobs`, `/ashby/search`, `/lever/jobs`) | $0.00015/call | Employer career boards - best for a specific company. |
| dataforseo | `/serp/google-jobs` | $0.0012/call | Google Jobs with employer and location. |
| serpapi | `/google/jobs` | $0.015/call | Google Jobs aggregation. |
| indeed | `/search_jobs` | $0.10/call | Full Indeed API; expensive. |
| indeed | `/get_salary_info` | $0.02/call | Salary insights for a role/company. |
| wellfound | `/search_jobs` / `/get_company_jobs` | $0.03 / $0.02 | Startup jobs. |
| akta | `/v1/company/jobs` | $0.2 per 10 results | Company posts from LinkedIn, Indeed and others. |
| apollo | `/organizations/{organization_id}/job_postings` | $0.026/call | Active postings by Apollo org id. |

Input schema: **UNVERIFIED**; descriptions name the dimensions (keywords, location, company).
Output shape: **UNVERIFIED**.

### 2.5 Stock quote for public-company equity

| Provider | Endpoint | Price | Notes |
| --- | --- | --- | --- |
| defillama | `/equities/v1/summary` | $0.0006/call | "Get live market summary for a company" - cheapest quote. |
| dataforseo | `/serp/google-finance-quote` | $0.002/call | Google Finance quote page. |
| nasdaq | `/get_stock_quote` | $0.01/call | Real-time quote. |
| nasdaq | `/search_symbols` | $0.01/call | Ticker resolution by name. |
| yahoo-finance | `/get_historical_data` | $0.05/call | OHLCV history; pricey. |

Use only for public companies; for private-company equity (options/RSUs) there is no quote - use
the company profile and funding valuation instead.
Input schema: **UNVERIFIED** (presumably ticker; exact field names unknown). Output: **UNVERIFIED**.

### 2.6 Send an email (AgentMail)

| Provider | Endpoint | Price | Notes |
| --- | --- | --- | --- |
| agentmail | `/send-messages` | $0.001/result | "Send an email from an inbox you own; returns the new message and thread ids." Bills **per recipient**. |
| agentmail | `/reply-messages/{id}` | $0.001/result | Reply in-thread; `replyAll` option. |
| agentmail | `/send-drafts/{id}` | $0.001/result | Send an approved draft. |
| agentmail | `/create-drafts` | Free | Compose without sending - use for human approval. |
| agentmail | `/list-inboxes` | Free | Which inbox you own. |
| agentmail | `/create-inboxes` | $1.00/call, then $1.00/month renewal | Needed once: a real inbox. The catalog shows only the per-call price; the monthly renewal appears in the inbox's renewal block. |

Required input: **exact schema UNVERIFIED**; the docs say a send needs an inbox you own, plus
recipients, subject and body. Known gotchas from the official tutorial:

- Charged per address: "a draft to five people is $0.005 rather than $0.001".
- `inReplyTo` can only be set when a draft is created; the update endpoint rejects it.
- The thread id is local to the inbox - the sender and receiver see different thread ids for the
  same message; the message id is identical on both sides.
- Subject filters are tokenized and multiple terms are ANDed.

Output: `output.email` for a created inbox; `message_id` and `thread_id` for a send.

---

## 3. Recommended minimal set

Six endpoints, roughly **$0.05 per negotiation** (excluding the one-time email inbox):

| # | Provider + endpoint | Est. price | Why |
| --- | --- | --- | --- |
| 1 | `litescrape /levels/search` | $0.00015 | Cheapest salary + posting signal for a role/company. |
| 2 | `levels.fyi /get_salary_data` | $0.010 | Authoritative comps by company/role/level. |
| 3 | `censusdata.xyz /query` | $0.010 | Cost-of-living adjustment for the offer's city/ZIP. |
| 4 | `akta /v1/company/enrichment` | $0.025 | Company funding, headcount, industry in one call (swap for `the-companies-api /enrich_company_from_domain` at $0.01 to save $0.015). |
| 5 | `nasdaq /get_stock_quote` | $0.010 | Equity value for a public-company offer (swap for `defillama /equities/v1/summary` at $0.0006). |
| 6 | `agentmail /send-messages` (+ `/create-inboxes`) | $0.001/recipient (+$1 once, $1/month) | Actually sends the counter-offer, after a free draft. |

Optional seventh: `levels.fyi /get_h1b_salaries` ($0.01) as a second comps source when the
Levels.fyi match is thin.

Budget math: 1-2 runs of each of #1-#5 is about **$0.05-$0.10**; the email inbox ($1/month) is
the dominant fixed cost.

---

## 4. Gotchas

**Billing and credits**

- Discovery and inspection are free; only `POST /v1/run` is billed. New accounts get **$1 free
  credit**, no card required.
- Two price models: `PER_CALL` (flat) and `PER_RESULT` (per item, optional `flatFee`). `maxCost`
  gates only the *estimate*: "Metered and per-result endpoints are billed on actual usage and can
  end above it."
- Runs can be blocked: a workspace budget/run cap/wallet gate returns HTTP 200 with
  `status: "BLOCKED"` and a `reason` - check the status, not just the HTTP code.
- Wallet funds are held while a run is in progress (`held`); check `GET /v1/wallet/balance`
  before a batch.

**Rate limits**

- `429` with `Retry-After`, plus `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`
  headers. Exact numeric limits are not published - **UNVERIFIED**.
- Free tiers and promotions have tighter per-workspace limits (`offer.limits`, e.g.
  "30/min, 500/hour per workspace").

**Response envelopes**

- Errors are `{ "code": 400, "message": "Descriptive error message", "errorCode": "...", "hints": {...} }`.
  `errorCode` is the machine-readable field (e.g. `WALLET_INSUFFICIENT_FUNDS`, `MAX_COST_EXCEEDED`,
  `RATE_LIMITED`, `ENDPOINT_RETIRED`).
- Lists paginate with `{ "items": [], "cursor": "eyJsYXN0..." }`; a missing/null cursor ends it.
- Provider output is nested under `run.output`, and the provider's own HTTP status is in
  `providerResponse.httpStatus` - a `COMPLETED` run can still carry a provider error. Read
  `providerResponse.error` too.
- Provider 402 becomes Monid `502`; provider 429/410 are returned as a completed run body, not
  as Monid errors.
- Large outputs: use `output=slice` / `output=link` on run and get, or `output=omit`.

**Async runs**

- Async endpoints return `202` with a `runId`; poll `GET /v1/runs/{runId}` until `status` is
  terminal. Webhooks (`run.completed`, `run.failed`, etc.) can replace polling.
- Synchronous runs that exceed their time budget return `408` (`TIMED_OUT`) and are not charged.
- `idempotency-key` prevents double charges on retries; reuse the same key for the same logical
  call, a new key after a failure.

**Catalog quirks**

- Prices are "the listed price for one unit"; tiered endpoints have a full rate card only in
  `inspect`.
- Endpoints can be grouped with free tiers or promotions: one discover card may represent a
  group - read `offer` / `alternatives`, or set `flatten: true`.
- Some endpoints are hidden from listings and only reachable by id; `GET /public/v1/endpoints`
  browses the public catalog.
- Input schemas are per-endpoint and dynamic: always `inspect` before `run`; a validation error
  is `400` with the field named in `message`.
- Tool pages describe providers collectively ("Access real compensation data..."), so a specific
  endpoint's capabilities must be confirmed with `inspect` or a small test run.
