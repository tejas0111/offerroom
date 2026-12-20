# Burn the Chat - competitive sweep (OfferRoom)

Compiled 2026-12-20 from the public leaderboard API (`burnthechat.com/api/leaderboard`, paginated), the
campaign API (`/api/campaign`), the site's own `leaderboard.js`/`api.js`, web search (YouTube hashtag,
X, LinkedIn, GitHub, dev.to) and the burnthechat.com pages that search engines indexed.

Field size at time of writing: **373 public entries** (Application 219, Renderer 101, Wildcard 53),
**230 eligible makers**, **1,060 participants**. Vote spread is extreme: 30 entries have 100+ upvotes,
53 have 10+, **187 have zero**. The top-25 API page is all most visitors see.

Two things that shape the threat model:

- Upvotes only decide the community **Hottest Build** award (PS5 bundle). The three track prizes are
  judged separately. Application is judged on **usefulness, interface fit and UX polish**
  (campaign API), so a low-vote entry can still be dangerous.
- Every entry below is from the public board unless marked otherwise. Depth is *verified* only where
  I inspected the GitHub repo (stars, size, last push); otherwise it is inferred from the submission
  text and is labelled as such.

Legend - Rating: **strong** = product-grade or exceptional craft; **medium** = working demo with a real
idea; **weak** = thin demo, duplicated idea, or placeholder.

## Head of the leaderboard (ranks 1-25, all tracks)

1. **Wat** - Chloe Valesquez - Application - `wat` after a terminal failure opens a one-screen repair panel with real buttons; nothing changes until you click.
   Depth: verified, 302 MB TS repo, 10 stars, pushed today. Rating: **strong** - huge vote lead (1,630) and a genuinely useful, approval-gated tool. https://github.com/ChloeVPin/Wat
2. **openui-solid** - Sid - Renderer - Solid 2 renderer for OpenUI Lang, all 82 standard components, passes 12 conformance cases.
   Depth: inferred from submission. Rating: **strong** - conformance-complete renderer, 1,309 votes. https://github.com/MandalorianBatman/openui-solid
3. **Simulation Lab** - Zed - Application - any science question becomes a runnable physics experiment with sliders, challenges, XP and badges.
   Depth: verified, 35 MB TS repo, 3 stars. Rating: **strong** - real interactive product, not a chat wrapper (584 votes). https://github.com/harshkasat/simulation-lab
4. **OpenUi-Texual** - Varun Singh - Renderer - pure-Python Textual renderer; charts, tables, forms streaming in a terminal, 100% conformance.
   Depth: inferred. Rating: **strong** - rare non-JS stack with claimed full conformance (491). https://github.com/ivarunchaudhary/openui-textual
5. **RackSmith** - Pranav Karra - Application - natural language into live WebAudio 500-series racks and procedural beats, tweakable while playing.
   Depth: verified, 10 MB TS repo with live demo, 2 stars. Rating: **strong** - real audio engine behind the UI (438). https://github.com/Pranav-Karra-3301/racksmith
6. **PorchLight** - Raditsss - Application - photo of a hospital medication sheet becomes a checked, tick-to-confirm dose list, refill warnings and a doctor brief.
   Depth: verified, 1.2 MB TS repo. Rating: **strong** - high-stakes real-world utility plus a personal story; never guesses a dose (394). https://github.com/Nalen518/PorchLight
7. **Sensei** - Shreyash Mandlapure - Application - AI tutor that streams an illustrated manga/professional/storybook lesson instead of text.
   Depth: verified, 2 MB TS repo, 1 star. Rating: **medium-strong** - clear niche and polished concept (393). https://github.com/MShreyash09/Sensei/tree/main/sensei
8. **Austere-axi** - Sid - Application - coding agents emit review pages in OpenUI Lang; you annotate in the browser and notes route back to the agent.
   Depth: verified, 57 MB TS repo, 14 stars, pushed minutes ago. Rating: **strong** - real workflow tool with the most active repo among top apps (390). https://github.com/MandalorianBatman/austere-axi
9. **Burn The Cartridge (openui-gb)** - Mevlana Yalcin - Wildcard - OpenUI Lang over a Game Boy link cable into a 32 KB DMG ROM (8 KB WRAM, 160x144, chiptune).
   Depth: inferred. Rating: **strong** - hardware constraint demo of the year (373). https://github.com/mevlanayalcin/openui-gb
10. **RedlineBench** - M. Rizki Algipari - Application - direct-manipulation contract redline workbench.
    Depth: verified, 221 KB TS repo, no stars. Rating: **medium** - closest problem space to OfferRoom but repo looks demo-sized (350 votes carries it). https://github.com/Ridzz05/redlinebench
11. **OpenUI/FX** - Aniruddh - Renderer - native JavaFX renderer on Maven Central, all 82 components, 3,531 tests, a cost-receipt desk on Monid.
    Depth: inferred. Rating: **strong** - unusually rigorous engineering claims (328). https://github.com/icantcodefyi/openui-javafx
12. **openui-go** - Jasmin Thakor - Renderer - native Go TUI renderer.
    Depth: inferred. Rating: **medium** - useful stack, but one of several near-identical ports by the same maker (304). https://github.com/Nirikshak01/openui-go
13. **Where Science Happens** - Novita Komalasari - Application - OpenAlex research maps/profiles in English and Bahasa Indonesia, with Monid live web and per-card receipts, cost-pinned.
    Depth: verified, 7.7 MB TS repo, 1 star. Rating: **medium-strong** - real data source, bilingual, explicit cost engineering (282). https://github.com/novitakomalasari09-glitch/where-science-happens
14. **kui** - Overless - Wildcard - an x86-64 OS in Rust where a model writes OpenUI Lang and the OS draws windows on its own desktop, with approval per change.
    Depth: inferred. Rating: **strong** - absurdly deep stack, bootable ISO (282). https://github.com/zeyadhost/kui
15. **openui-vi** - Jasmin Thakor - Renderer - Vim-native terminal renderer.
    Depth: inferred. Rating: **medium** - same maker's fourth port; novelty over depth (269). https://github.com/Nirikshak01/openui-vi
16. **Sensei Ink** - Shreyash Mandlapure - Wildcard - Chrome extension turns web pages into interactive manga / handwritten journals.
    Depth: inferred. Rating: **medium-strong** - unusual distribution surface, same maker as #7 (218). https://github.com/MShreyash09/sensei-ink
17. **OpenUI Phosphor** - Jaw Gattus - Wildcard - analogue CRT oscilloscope and modular Web Audio synth as an OpenUI renderer.
    Depth: inferred. Rating: **strong** - genuinely original rendering target (205). https://github.com/Haseo97/openui-phosphor
18. **Agent Fleet** - Sameer B - Application - overnight coding-agent output becomes a Morning Brief with Monid captures, scoped fix requests and recorded human decisions.
    Depth: verified, 93 MB TS repo with live Vercel demo. Rating: **strong** - product-shaped workflow and Monid integration (203). https://github.com/sameerbandaru/agent-fleet
19. **harmony-openui** - yulong he - Renderer - OpenUI adapter for HarmonyOS ArkUI.
    Depth: inferred. Rating: **medium** - new platform, small community reach (202). https://github.com/hreyulog/harmony-openui
20. **CalmOS on Kindle** - Harsh Agrawal - Wildcard - a 10-year-old Kindle becomes an app-less home controller and reader, screens generated live and wired to devices via Monid.
    Depth: inferred. Rating: **strong** - real hardware, real devices, calm-design thesis (202). https://github.com/HarshAgrawal04/calm-os
21. **Splitwire** - Pranav Karra - Wildcard - split-screen co-op heist where one live OpenUI doc drives both consoles and an AST verifier stops a cheating AI.
    Depth: inferred. Rating: **medium-strong** - clever adversarial-AI angle (199). https://github.com/Pranav-Karra-3301/splitwire
22. **Screenless Computer** - Nikhil Tirumalasetty - Wildcard - voice-first computer that builds its interface while you speak.
    Depth: inferred. Rating: **medium-strong** - strong thesis, demo-dependent (176). https://github.com/ThinkWithNikhil/screenless-buildathon
23. **VoxelForge** - Jasmin Thakor - Application - streaming 3D voxel studio with sculpt/paint/shatter and `.openui`/`.obj` export.
    Depth: inferred. Rating: **medium** - impressive visual, but another multi-entry portfolio from the same maker (175). https://github.com/Nirikshak01/voxelforge
24. **Wayfare** - Syeed Talha - Application - trip planner where answers are live itineraries, day routes with swap, self-adding budgets and one-tap replanning.
    Depth: verified, 1.9 MB TS repo, 1 star. Rating: **medium** - solid consumer app, generic travel niche (147). https://github.com/Syeed-MD-Talha/Wayfare-trip-planner
25. **HOLOLAB** - Jasmin Thakor - Application - 3D holographic CAD workbench streaming Three.js scenes with drag controls.
    Depth: verified, 2.7 MB TS repo. Rating: **medium** - spectacle-first; depth of the CAD model is unproven (146). https://github.com/Nirikshak01/hololab

## Application track - notable entries below the top 25

- **ActionBox** (#27, Amit) - action items from Gmail/GitHub/Calendar as one-tap cards; live at actionbox.tech. Depth: verified 10 MB repo. Rating: **medium-strong** - real integrations and a shipped domain. https://github.com/amit-ksh/actionbox
- **Repo Studio** (#30, Tushar Agarwal) - turns any repo, agent skill or MCP server into a live OpenUI interface. Depth: verified 344 KB repo. Rating: **medium** - good premise, thin codebase. https://github.com/Tushar6809/Repo-Studio
- **Line** (#31, unwinned) - AI places a phone call, you steer with taps, nothing is agreed until you tap. Depth: verified 445 KB repo. Rating: **medium** - approval-gated agent, demo-scale. https://github.com/nightloom-dev/line
- **ArTee** (#32, Abhay Kulkarni / rtCamp) - AI concierge for websites streaming comparison, case-study and plan cards; live production site. Depth: verified 20 MB repo. Rating: **medium-strong** - real company product. https://github.com/rtCamp/artee-openui
- **LightMatch** (#118, Udbhav Yadav) - downlight fit checks, scaled cutout drawings and running-cost calculators for electricians. Depth: inferred. Rating: **weak-medium** - narrow, single-purpose (2 votes). https://github.com/udbhav22549/LightMatch
- **Accord** (#127, Dele Alufe) - invoice discrepancy review: supplier conversations vs invoices, Monid PDF extraction, OpenUI review screens. Depth: verified 11 MB JS repo. Rating: **medium** - solid B2B idea, low visibility. https://github.com/ometere123/accord
- **Nixsites** (#136, Osinachi Nwagboso) - self-hosted workspace where companions answer with decision tables, calculators saved as artifacts and custom views. Depth: inferred. Rating: **medium** - ambitious platform, one vote. https://github.com/sianachi/nixsites
- **Second Source** (#185, Tarik Moody) - map-first money-in-politics investigation tool. Depth: inferred. Rating: **medium** - serious civic topic, little traction. https://github.com/tmoody1973/second-source
- **StudyFlow** (#201, Wallyson Lopes) - study workspace streaming roadmaps, quizzes, concept guides and adaptive schedules; live site. Depth: inferred. Rating: **medium** - crowded education space. https://github.com/Wallysondevs/studyflow
- **Incident Screen Copilot** (#283, Toni Adreal) - error log or incident note becomes severity, timeline, root cause, fix diff and runbook. Depth: inferred. Rating: **medium** - practical ops niche. https://github.com/ToniAdreal/incident-screen-copilot
- **FinePrint** (#205, Chintey Ley) - "zero-chat contract, lease and **job-offer negotiator**": risk gauge, redline diffs with Collaborative/Balanced/Firm dial, statutory citations, cash-saved sliders; live at fineprint-openui.vercel.app. Depth: inferred (repo exists, 0 votes). Rating: **medium** - the single most direct overlap with OfferRoom; weak distribution so far. https://github.com/Chinteyley/fineprint
- **ClauseForge** (#305, Kushagra) - contract negotiation workbench: adjust terms, financial impact, risk scores, counteroffers with live redlines, PDF/DOCX upload, saved scenarios. Depth: inferred. Rating: **medium** - direct negotiation adjacency, zero votes. https://github.com/kb231000/clauseforge
- **Mandate Console** (#106, George Agbe) - agents propose payments, deterministic code enforces the mandate (claims 12/12 adversarial blocks, 0 false blocks); live demo. Depth: inferred. Rating: **medium-strong** - verification-first framing is exactly the "don't trust the model" story judges like. https://github.com/georgeonweb3/mandate-console
- **Signet** (#74, Success Aje) - wallet/signature requests become approval screens, token-flow diagrams and plain-language permission slips; code decodes, model only lays out. Depth: inferred. Rating: **medium-strong** - same trustworthy-computation pattern. https://github.com/successaje/signet
- **PitchPerfect** (#71, Ryan Fernandes) - interview/viva/pitch practice with adaptive follow-ups and feedback on pace, clarity, posture. Depth: inferred. Rating: **medium** - closest to a career-adjacent coaching app. https://github.com/ryanfer123/pitchperfect
- **LubDub** (#60, Asish Kumar) - simulated patients to treat before the real one. Depth: inferred. Rating: **medium** - strong training niche. https://github.com/officialasishkumar/lubdub

The rest of the Application long tail (roughly 180 entries) is dominated by: AI tutors/study
tools (Learnify, KnoMi, Explain Anything, Ask Study OS, ScholarFlow...), dev/ops review desks
(QueryCanvas, OpsDeck, ThreatCanvas, CI Autopsy, Backlog Triage), finance/legal utilities
(LedgerLine, Pink Cloud Ledger Live, Switchwise, Decision Desk), consumer helpers (Design your
room, Cozytopia, BrickBuddy, Cook with me, Jejak) and many single-screen calculators or boards.
Most are one-session demos with 0-2 votes; the meaningful differentiator is a real data source,
a real workflow, or a live URL, not the idea.

## Renderer track - the pattern, not the entries

101 entries, heavily saturated with framework ports of the same 82 components:
terminal/TUI (openui-terminal, openui-tui x2, openui-vi, openui-go, textual-openui, OpenUi-Texual,
openui-nsh, openui-htmx), game engines (Godot x4+, Unity x2, Minecraft x2-3, Roblox, Luanti,
Love2D, Blender x2, Three.js, RollerCoaster Tycoon), desktop toolkits (JavaFX x2, Qt x3, GPUI x3,
GTK, Tkinter, Avalonia, DearPyGui, WPF, HarmonyOS, PowerShell), and editor/app surfaces (Figma x2,
Excel x2, Obsidian, Notion, Jupyter, Streamlit, Neovim, Emacs, Raycast, Drupal, WordPress,
Home Assistant x2, PDF, voice, notification, XR, Spatial, 3DS, Pico).

Standouts beyond the top 25:
- **gpui-openui** (#26, Sameer B) / **openui-gpui** (#29, Jimmy Yao) - two independent GPUI ports; the duplication itself shows how crowded the space is. Rating: **medium** each.
- **openui-godot** (#33, Pranav Karra) - 34 votes, best of the Godot cluster. Rating: **medium**.
- **OpenUI for Minecraft Servers** (#50, Frederick Hörner) - in-world UI for a multiplayer server; also covered on dev.to. Rating: **medium-strong** - genuinely surprising surface.
- **OpenUI for LVGL** (#212, Aswin Vinod) and **Glint - OpenUI for LVGL** (#244, William Bannatyne) - duplicated MCU/LCD idea. Rating: **medium**.
- **openui-qt** (#61, olaph) and **openui-qt** (#156, Rifqi Haikal) - again duplicated names/ideas. Rating: **medium**.
- **openui-custom-elements-lang** (#39, Mathijs Provoost) - framework-free web-components renderer; likely the "plain web-components" entry named in the brief. Rating: **medium**.
- **OpenUI Exact** (#56, Gabriel Moncea; brief spells "Moncha") - one Expo Exact renderer across platforms. Rating: **medium** - strategic multi-platform bet, only 8 votes.
- **openui-rune** (#70, Aniket Pawar) and **openui-rune** (#239, Anibal Angulo) - two different people with the same name and target; treat the brief's "openui-rune" as ambiguous. Rating: **medium**.
- **openui-terminal** (#93, Assomption phileas) - terminal agent dashboards/forms/diffs/video. Rating: **medium**.

## Wildcard track - small field, high originality bar

53 entries. The ones that matter are hardware, OS-level or game experiments:
- **Clamshell** (#28, Shaheer) - 131 votes, second wildcard after the Game Boy; lid-shaped interface concept. Rating: **medium-strong**.
- **RollerCoaster Tycoon: BurnTheChat Edition** (#52, Rajdeepsinh Jadeja) - modding an old game with OpenUI. Rating: **medium**.
- **OpenUI runs DOOM** (#117, Depa Panjie Purnama) - exactly what it says. Rating: **medium** - great one-liner, demo depth unclear.
- **Silicrew** (#240, Amit) - one desktop character per PC part on Windows, clicks open interactive OpenUI screens. Rating: **medium** - named in the brief, zero votes.
- **Blip** (#55, Prit Patel) - desktop pet that draws your day. Rating: **medium**.
- **object witness** (#54, Agastya) - 9 votes; artifact/history interface. Rating: **medium**.
- **Flint** (#324, Aniruddh) - iPhone keyboard that turns into an app. Rating: **medium-strong** - distribution insight.
- **Revive** (#294, Tofarati Farinu) - AI on a dumb phone. Rating: **medium** - shares the retro-hardware lane with the Game Boy and Kindle.
- **plotwist** (#318, Papa Jams) - AI pitch gauntlet that turns on its user. Rating: **medium**.
- **PaperOS Duet** (#278, Max) - e-paper interface. Rating: **medium**.

## Brief-named submissions - what they actually are

| Brief name | Board entry | Reality |
|---|---|---|
| terminal "wat" demo | **Wat** #1, Chloe Valesquez | Not a demo - 1,630 votes, 302 MB repo, real product. Most dangerous overall. |
| openui-exact (Expo Exact, Gabriel Moncha) | **OpenUI Exact** #56, Gabriel Moncea | Renderer, 8 votes. Name spelling differs on the board. |
| plain web-components renderer | **openui-custom-elements-lang** #39, Mathijs Provoost | Likely match; framework-free custom elements, 22 votes. |
| Accord (invoice review, Monid) | **Accord** #127, Dele Alufe | Monid is the extraction tool, not the author. 2 votes. |
| Where Science Happens | #13, Novita Komalasari | Real OpenAlex + Monid app, 282 votes. |
| Silicrew | #240, Amit | Wildcard, Windows desktop characters, 0 votes. |
| LightMatch | #118, Udbhav Yadav | Application, lighting fit checks, 2 votes. |
| Nixsites | #136, Osinachi Nwagboso | Application, self-hosted AI workspace, 1 vote. |
| openui-rune | #70 Aniket Pawar / #239 Anibal Angulo | Two separate entries share the name. |

Not a competitor: `thesysdev/burn-the-chat-cookbook` is the official OpenUI cookbook repo.

## How crowded each track looks

- **Renderer - saturated.** 101 entries and the ideas repeat (Godot, Qt, GPUI, Figma, Excel, rune
  all have duplicates). Differentiation now requires either a genuinely new surface or provable
  conformance depth. The top two are conformance-complete renderers.
- **Application - by far the largest (219) but top-heavy.** A handful of product-grade apps
  (Wat, Simulation Lab, RackSmith, PorchLight, Austere-axi, Agent Fleet) sit above a very long tail
  of thin, single-screen demos. "AI X but each answer is a screen" is the default pattern; the
  judges' criteria (usefulness, interface fit, polish) reward the few that solve a real workflow.
- **Wildcard - least crowded (53), highest originality bar.** Hardware, OS and game entries dominate
  attention; a normal web app in this track reads as miscategorised.

## The 3 most dangerous competitors for OfferRoom (Application)

1. **Wat** (Chloe Valesquez, #1, 1,630 votes) - the vote gap is a chasm and it is a polished,
   approval-gated terminal assistant. It wins the community award unless something changes, and it
   demonstrates the exact "show a screen, act only on click" interaction OfferRoom should own.
2. **PorchLight** (Raditsss, #6, 394) - the strongest "real person, real stakes" story in the track:
   medication reconciliation from a photo, tick-to-confirm, refill warnings, doctor brief. It is the
   benchmark for usefulness plus trust, which is precisely how OfferRoom will be judged.
3. **FinePrint** (Chintey Ley, #205, 0 votes) - the only entry that explicitly negotiates
   **job offers**, with redline diffs, a firmness dial, statutory citations and cash-saved sliders.
   Low votes today, but it is the closest head-to-head on problem, audience and interaction model.

Close behind: **Austere-axi** (#8, active repo, review-and-annotate workflow), **RedlineBench** (#10,
contract redline), **Agent Fleet** (#18, Monid-backed decision record), **ClauseForge** (#305,
counteroffer generation) and **Accord** (#127, document discrepancy review).

## Gaps nobody seems to be filling (where OfferRoom can own)

- **Two-party negotiation with a human decision record.** Most entries are single-user generators.
  Only a few gate actions on human approval (Wat, PorchLight, Line, Mandate Console, Signet).
  OfferRoom can make "the model proposes, the candidate approves, every number traceable" the core.
- **Compensation-literate math.** No entry on the board does equity/vesting/bonus/relocation/COL
  modelling for a job offer. FinePrint and ClauseForge handle legal terms and cash impact on
  contracts, not offer packages.
- **Counter-offer drafting from structured inputs.** ClauseForge generates counteroffers for vendor
  contracts; nothing does the candidate-side email + redline + priority ranking for an offer.
- **Career-decision support.** PitchPerfect coaches interviews; nothing compares offers, models
  risk, or tracks deadlines alongside the negotiation.
- **Persistent, revisit-able state.** Very few apps keep a session you return to (ActionBox, Nixsites,
  Agent Fleet). A saved negotiation workspace (offers, deadlines, versions of the counter) is rare.
- **Trustworthy numbers.** The best entries separate deterministic computation from model layout
  (BurocracIA, Mandate Console, Signet, Where Science Happens receipts, PorchLight "never guesses").
  OfferRoom should show the arithmetic and cite the source of every clause.
- **Accessibility and bilingual UI.** Only Where Science Happens visibly ships two languages; almost
  nothing mentions a11y. Low-cost differentiation.
- **Mobile / installable surface.** The field is overwhelmingly web desktop demos; a real PWA or
  mobile-first offer workspace would stand out without competing in the renderer arms race.

## Uncertainty notes

- Depth ratings for entries without a repo inspection are inferred from submission text, demo link
  presence and repo size metadata; they are not code reviews.
- Maker names are exactly as on the board; several people submitted multiple entries
  (Jasmin Thakor appears ~10 times, Xuefeng Zhu and Ahmad Othman Adi also submit many).
- Votes are one-per-person-per-build and were still accumulating when this was written
  (voting closes Dec 22, 07:59 UTC), so ranks will shift.
- Some brief-named projects (e.g. "plain web-components renderer", "openui-rune") map to more than
  one board entry; those matches are marked likely, not certain.
