# Submission - Burn the Chat

**Track:** Application (also entering for Best Use of Monid)

**One-liner:** OfferRoom turns a job offer into a negotiation room you operate: where you sit in the market, what to counter, and the email that asks.

**Link:** repo + deployed preview (optional)

## Post copy

> Most AI advice about a job offer is a wall of text. I built OfferRoom for @openuidev's #BurnTheChat: paste an offer and it answers with a working room - your market percentile, a counter plan whose sliders move the total, and the email that asks.
>
> Every answer is a screen, not a paragraph: deal sheet, comp band, verdict, counter, draft.
>
> Market numbers come from @monidai (comps, company profile, cost of living), with per-run and per-session spend caps. OpenUI renders the whole room as you type.
>
> Burn the chat. Negotiate in the room.

## Demo script (target 100-120s)

| Time | On screen | Voice / caption |
| --- | --- | --- |
| 0-6s | Welcome, three starter cards | "The most valuable hour of your career is the one where you negotiate an offer. Most people bring a chatbot." |
| 6-14s | Click "Review my offer" | "OfferRoom starts from the letter you actually got." |
| 14-35s | Screen streams: OfferHero, CompBand, Verdict | "This isn't an answer. It's the room: what it's worth, where it sits, and the call." |
| 35-48s | Scroll: comps table, SourceLine | "Every number is traceable - comps, company, cost of living - and labeled when it is sample data." |
| 48-70s | Follow-up "Plan my counter", sliders move, CounterDelta changes, EmailDraft appears | "Now the counter. The sliders are the negotiation: the delta moves with them, and the email writes itself." |
| 70-90s | Compare two offers | "Two offers? One table, one decision." |
| 90-100s | Close on the wordmark | "OfferRoom. Burn the chat." |

## Judge notes

- The interface is generated per answer by OpenUI Lang against a focused library: `OfferHero`, `CompBand`, `Verdict`, `CounterDelta`, `EmailDraft`, `SourceLine`, plus a trimmed set of layout, text, input and table components.
- No invented market numbers: the prompt only allows `CompBand` values that came from a research result, and sample data must be labeled with `SourceLine("Sample data", …)`.
- Monid calls are cached for 10 minutes, capped per run (`MONID_MAX_COST_PER_RUN`) and per session (`MONID_SESSION_BUDGET`), and degrade to labeled samples instead of breaking the screen.
- Runs with any OpenAI-compatible model endpoint; defaults to a keyless demo endpoint.

## Entry copy (leaderboard form)

**Title:** OfferRoom

**Tagline:** The negotiation room for your job offer.

**Description:**
Most AI answers about a job offer are walls of text. OfferRoom answers with the interface you actually need to negotiate: a deal sheet with the real numbers, a market band that shows your percentile, a counter builder whose sliders move the package, and the email that asks - all rendered live by OpenUI.

Market data comes from Monid (compensation by company/role/level, company profile, cost of living), cached and capped per run and per session, with clearly labeled sample data when no key is present. The generated screens never invent a market number: the band only takes values that came from a research result.

**Track:** Application · **Best Use of Monid**

**Stack:** Next.js 16, React 19, OpenUI (`react-ui`, `react-lang`, `lang-core`), Monid, any OpenAI-compatible model endpoint.
