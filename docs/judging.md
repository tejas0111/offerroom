# Judging: Burn the Chat (OpenUI buildathon)

Extracted Dec 20 from burnthechat.com (home, track panels, FAQ, rules, prizes, dates),
the leaderboard, and openui.com/docs. Quotes are the site's exact wording.

## 1. How each track is judged

Every track card says **"Judged on"** three things. The panel adds: **"Judges score
each from 1 to 5. Every point counts the same."** The FAQ: *"Judges score each track on
three things, 1 to 5 each, and may move a build to the track it fits best."* Each
criterion is one third; a track score is out of 15.

### Renderer - "Firestarter" - *"Make OpenUI render somewhere it doesn't run yet."*

> Judged on: 1. Spec coverage 2. Streaming quality 3. The code

- **"Spec coverage. How much of OpenUI Lang works."** **"Streaming. It renders live as
  the answer arrives."** **"Code quality. Native to the platform and easy to pick up."**

A FAQ confirms the weight (*"spec coverage is a third of the score"*). It needs install
steps and a working example.

### Application - "Slow Burn" - *"Build something useful that people come back to."*

> Judged on: 1. Usefulness 2. Interface fit 3. UX polish

- **"Usefulness. It solves a real problem."** **"Interface fit. The right screen for
  each answer."** **"Polish. It feels finished."**

Standard: *"Each answer is the right screen, not a chat with a few components dropped
in."* It counts if it *"solves a real problem for real people"*, *"each answer is the
right screen for that moment"*, and *"you tap and click through it, not just type."*

### Wildcard - "Playing with Fire" - *"Put OpenUI somewhere surprising."*

> Judged on: 1. Originality 2. Real demo 3. Audience reaction

- **"Originality. How unexpected it is."** **"Real demo. On the actual thing, no
  mockups."** **"Reaction. 'Why would you even do that?'"**

It counts if *"OpenUI is in the loop: it draws the interface, or it's the format the
model answers in"* and *"it works live, with no mockups."*

## 2. Who decides each prize

| Prize | Decided by | Basis |
|---|---|---|
| Best Renderer - Mac Studio M5 Max ($3,799) | Judges | spec coverage, streaming, code |
| Best Application - 14" MacBook Pro M5 Max ($3,599) | Judges | usefulness, interface fit, polish |
| Best Wildcard - Apple Vision Pro M5 ($3,699) | Judges | originality, real demo, reaction |
| **Hottest Build** - PS5 Pro bundle | **Public upvotes** | most valid upvotes, all tracks |
| Best Use of Monid - $1,500 cash | Not stated | sponsor bonus, from your demo |
| $100 OpenUI Cloud credits | Acceptance order | first 150 accepted builds |

**Hottest Build** is the leaderboard prize, not a track: *"Keep Leaderboard selected on
your entry to compete. The build with the most valid upvotes across all tracks when
voting closes wins. Anyone can sign in to vote on the leaderboard. One vote per person
per build. Downvotes never lower the score."* Prizes panel: *"The most upvoted build
when voting closes on Dec 21 wins it, on top of any track prize."* Rules: *"Bought or
fake votes get you disqualified."* Bundle: PS5 Pro, 65" LG C5 OLED, extra DualSense
Edge, GTA VI Ultimate Edition, GTA V, GTA Trilogy, 12 months PS Plus Premium.

**Monid:** a *"Bonus award"*, *"Best use of Monid in any track."* You *"select Best Use
of Monid on your entry and show how you use Monid in your demo"* and *"can win the
$1,500 cash bonus alongside a track prize."* The site never says who judges it and
mentions no public vote - treat it as a sponsor-side call from the demo, with Monid
usage visible on screen.

## 3. Eligibility and submission mechanics

- **Who:** *"18 or older"*, free, *"Solo or a team"*, *"Online, from anywhere"*, and
  *"Old projects Welcome"* - *"as long as OpenUI does real work in it."*
- **Teams and limits:** *"The team lead submits and gets any prize to share with the
  team"*; name teammates in the description and tag them in the post. *"No build limit"*,
  but each build needs its own post - *"Reusing the same source or demo doesn't count
  twice."*
- **What you submit:** *"A name and one line on what it does, your track, a repo or
  package link and a demo video of about a minute (YouTube or Loom)."* Renderer adds
  install steps and a working example; Wildcard adds *"a video of it running on the
  real thing."*
- **Then post it:** *"Post it on X or LinkedIn tagging @openuidev / OpenUI, with a link
  to your build. The post has to be public: we check it."* *"Clicking Share isn't
  enough: the post has to be live."* The post proves authorship and *"enters you for
  Hottest Build and brings in voters."*
- **Deployment:** not required. *"A demo video is enough for every track. If your app is
  live, add a link so people can try it, but it's optional."*
- **Deadlines** (*"All times are Pacific (PT)"*): Dec 8, 9:00 AM PT entries open;
  **Dec 20, 11:59 PM PT submissions close** (edits stop); **Dec 21, 11:59 PM PT voting
  closes**, judging wraps; **Dec 22 winners announced.**
- **Edits:** allowed until close. *"Only changing the repo or package link requires a
  new post and another review."*

## 4. Tie-breakers and hidden constraints

- **No tie-breaker is published.** None appears in the rules, FAQ, track panels or dates
  panel; *"Only winners are announced; scores stay private."* Maximize the 15-point total.
- **The one stated discretion:** judges *"may move a build to the track it fits best."*
- **Equal weights:** three criteria, 1-5: your weakest criterion hurts as much as your best.
- **Renderer stack must be new:** *"Anything on openui.com/integrations, official or community, is taken."* A better React or Vue renderer still does not count.
- **Voting is opt-in and gated:** keep Leaderboard selected; voters sign in (Google or
  emailed code); one vote per person per build; downvotes never lower the score.
- **Prizes:** one track prize per build; Hottest Build and Best Use of Monid can stack.
  Unavailable prizes are swapped for a similar item or equal-value gift card;
  *"Winners reply within 14 days."* Cheating, harassment, bought or fake votes disqualify.
  Credits: one $100 per maker, first 150 accepted builds; a withdrawn or rejected build
  hands the credit to your next accepted build.

## 5. Application rubric as a weighted checklist

The site weights each criterion equally (33.3%, 1-5); sub-weights below are my
inference, not site text.

**Usefulness - 33%** (*"It solves a real problem."*)
- [ ] A named user and moment, not "developers" (30%) - e.g. "the hour you get an offer"
- [ ] The answer replaces a task - decide, compare, draft, act - not just explains (25%)
- [ ] A reason to return: follow-ups, multiple offers, a saved room (20%)
- [ ] Data the user could not assemble alone, with provenance; runs first try,
      no key needed, samples labeled (25%)

**Interface fit - 33%** (*"The right screen for each answer."*)
- [ ] Each intent maps to a distinct screen: parse -> deal sheet, position -> comp band,
      plan -> counter controls, send -> email draft (30%)
- [ ] The screen is operable: sliders, buttons, forms change state and re-render the
      answer, not just a typed chat (25%)
- [ ] The generated screen owns the layout - *not* a chat bubble with components
      dropped in (20%)
- [ ] Progressive streaming: skeleton -> partial -> final, stable layout, no jump (15%)
- [ ] OpenUI Lang produces the layout against a focused component library (10%)

**UX polish - 33%** (*"It feels finished."*)
- [ ] Empty, loading, partial, error and sample-data states all designed (25%)
- [ ] Consistent type, spacing, color and number formatting; nothing overflows (20%)
- [ ] Sensible defaults, reset, disabled states, tap targets, keyboard path, and
      accessible contrast, labels and focus (25%)
- [ ] Fast: cached research, no dead air while streaming (10%)
- [ ] The demo: ~60s, problem -> input -> streaming screen -> interaction -> outcome,
      captions, no mockups, Monid visible (20%)

**Most likely winner:** one sharp job, 3-5 reusable answer archetypes that are all
operable, a 60-second demo where the interface talks, and no rough state on screen.

## Weakest criterion for OfferRoom

**Interface fit.** The generated answers are strong screens, but the shell is OpenUI's
`AgentInterface` chat (`src/components/offer-room-chat.tsx`) with a chat composer and
starter cards, and follow-ups are typed. The Application standard explicitly rejects
*"a chat window with a few components dropped in."* Fix: open on a room (offer intake
plus deal sheet), and make every follow-up an operable screen change, so a judge's
first impression is a screen, not a chat.
