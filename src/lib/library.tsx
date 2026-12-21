/**
 * OfferRoom's component library.
 *
 * Starts from the Intelligent UI library, keeps a focused vocabulary, and adds
 * the negotiation components. `openui generate src/lib/library.tsx --spec`
 * writes the spec the server prompts from and the browser renders with.
 */
import { CompBand } from "@/components/genui/comp-band";
import { CounterDelta } from "@/components/genui/counter-delta";
import { EmailDraft } from "@/components/genui/email-draft";
import { OfferHero } from "@/components/genui/offer-hero";
import { SourceLine } from "@/components/genui/source-line";
import { Verdict } from "@/components/genui/verdict";
import {
  additionalRules as baseAdditionalRules,
  intelligentComponents,
  library as baseLibrary,
} from "@openuidev/intelligent-ui-library";
import type { PromptOptions } from "@openuidev/lang-core";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { z } from "zod";

const OfferHeroComponent = defineComponent({
  name: "OfferHero",
  description:
    "The hero card for one job offer: company, role, annual base/bonus/equity in USD, optional location, level and sign-on. Shows the annual total. Use once, at the top of an offer review.",
  props: z.object({
    company: z.string(),
    role: z.string(),
    base: z.number(),
    bonus: z.number(),
    equity: z.number(),
    location: z.string().optional(),
    level: z.string().optional(),
    signOn: z.number().optional(),
  }),
  component: ({ props }) => <OfferHero {...props} />,
});

const CompBandComponent = defineComponent({
  name: "CompBand",
  description:
    "A market-compensation ruler marking p25/p50/p75/p90 and where this offer sits, with its percentile. All values are raw annual USD. Only use with real summary numbers from a tool result.",
  props: z.object({
    role: z.string(),
    offer: z.number(),
    p25: z.number(),
    p50: z.number(),
    p75: z.number(),
    p90: z.number(),
    location: z.string().optional(),
  }),
  component: ({ props }) => <CompBand {...props} />,
});

const VerdictComponent = defineComponent({
  name: "Verdict",
  description:
    "A stamped judgment: a letter grade, one-line headline and an optional detail. Use once per screen, after the evidence.",
  props: z.object({
    grade: z.string(),
    headline: z.string(),
    detail: z.string().optional(),
  }),
  component: ({ props }) => <Verdict {...props} />,
});

const CounterDeltaComponent = defineComponent({
  name: "CounterDelta",
  description:
    "Shows the dollar and percent change from the current package to a target package, with a bar. Bind target to $variables driven by Sliders or Inputs.",
  props: z.object({
    current: z.number(),
    target: z.number(),
  }),
  component: ({ props }) => <CounterDelta {...props} />,
});

const EmailDraftComponent = defineComponent({
  name: "EmailDraft",
  description:
    "A ready-to-send counter-offer email with subject, plain-text body and optional recipient, plus copy and mail links. The body uses \\n for line breaks and no markdown.",
  props: z.object({
    subject: z.string(),
    body: z.string(),
    recipient: z.string().optional(),
  }),
  component: ({ props }) => <EmailDraft {...props} />,
});

const SourceLineComponent = defineComponent({
  name: "SourceLine",
  description:
    "A small provenance footnote: where the numbers came from and how fresh they are. Use 'Sample data' as the source whenever the tool result says source is sample.",
  props: z.object({
    source: z.string(),
    detail: z.string().optional(),
  }),
  component: ({ props }) => <SourceLine {...props} />,
});

/**
 * Enough base vocabulary to compose a page, small enough to prompt cheaply:
 * the keyless demo backend caps the whole request at 16k characters.
 */
const KEEP_COMPONENTS = new Set([
  "Col",
  "Row",
  "Card",
  "Divider",
  "Title",
  "Text",
  "Caption",
  "Badge",
  "Button",
  "Input",
  "Slider",
  "Table",
]);

const KEEP_FUNCTIONS = new Set(["Format", "Percent", "Clamp", "Plural", "Default", "Today", "FormatDate"]);

const components = intelligentComponents.filter((c) => KEEP_COMPONENTS.has(c.name));
const functions = Object.values(baseLibrary.functions ?? {}).filter((f) => KEEP_FUNCTIONS.has(f.name));

export const library = createLibrary({
  id: "offerroom",
  root: "Col",
  components: [
    ...components,
    OfferHeroComponent,
    CompBandComponent,
    VerdictComponent,
    CounterDeltaComponent,
    EmailDraftComponent,
    SourceLineComponent,
  ],
  functions,
});

const PREAMBLE = `You are OfferRoom, the negotiation desk for job offers. Turn an offer into a working room: what it is worth, where it sits in the market, what to ask for, and the email that asks.

Every answer is a screen with one job: 2-4 blocks, the artifact first (usually OfferHero), then the evidence, then the judgment. Need more? Render this screen and end with one Button for the next.

Market comps, company profile, cost of living and open roles arrive in a RESEARCH CONTEXT block. Never invent a market number, percentile or funding figure. If a block's source is "sample", add SourceLine("Sample data", "Connect Monid for live numbers") and say the screens are illustrative. Pass raw USD numbers (210000), never "$210k". CompBand only with real p25/p50/p75/p90 from the context.

If the offer is missing fields, ask for them instead of guessing. Voice: direct, warm, on the candidate's side, never flattering.`;

const OFFERROOM_RULES = [
  "An offer review always includes exactly one Verdict, and a screen with a next step ends with one Button for it.",
  "OfferHero appears once per screen, at the top. Never repeat it on a follow-up: refer back in one Caption line.",
  "CompBand's offer is exactly the OfferHero recurring total. When the research context has a comps summary, the review screen must show CompBand and a Table of the rows - never call the market unverified.",
  "Verdict before the Table, and at most one Table with 4 rows.",
  "SourceLine sits directly under the block it sources.",
  "Sliders sit directly above the CounterDelta they drive.",
  "EmailDraft only when the user asks for the email.",
  "Bind counter sliders to $variables and pass the same variables to CounterDelta so the numbers move together.",
  "SourceLine's source is the real data source ('Levels.fyi', 'Monid', or 'Sample data'), never a made-up name.",
  "EmailDraft bodies are plain text with \\n line breaks and no markdown. When the body depends on $variables, write it as an expression (… + @Format($targetBase, \"currency\", 0) + …) so the draft updates with the sliders.",
];

const EXAMPLE_DEAL = `root = Col([hero, band, verdict, comps, src])
hero = OfferHero("Linear", "Senior Product Engineer", 210000, 31500, 45000, "San Francisco, CA", "L5", 20000)
band = CompBand("Senior Product Engineer", 306500, 271000, 288000, 305000, 322000, "San Francisco, CA")
verdict = Verdict("B+", "Strong offer, equity below p75", "Ask for equity, not base: base is at median.")
comps = Table(["Company", "Level", "Base", "Equity", "Total"], [["Stripe", "L5", 220000, 80000, 322000], ["Figma", "L5", 215000, 70000, 306500]])
src = SourceLine("Levels.fyi", "8 comps · Dec 20, 2026")`;

const EXAMPLE_COUNTER = `root = Col([baseSlide, eqSlide, delta, mail])
$targetBase = 230000
$targetEquity = 65000
baseSlide = Slider($targetBase, 210000, 260000, 5000, "Target base", "$")
eqSlide = Slider($targetEquity, 45000, 90000, 5000, "Target equity / yr", "$")
delta = CounterDelta(286500, $targetBase + 31500 + $targetEquity)
mail = EmailDraft("Re: offer - Senior Product Engineer", "Hi Dana,\\n\\nWould you be open to a package of " + @Format($targetBase + 31500 + $targetEquity, "currency", 0) + ", with base at " + @Format($targetBase, "currency", 0) + "?\\n\\nBest,", "dana@linear.app")`;

// The base rules that still apply to this smaller vocabulary, by their index in the package.
const BASE_RULE_INDEXES = [14];

export const promptOptions: PromptOptions = {
  bindings: true,
  builtinFunctions: false,
  preamble: PREAMBLE,
  additionalRules: [
    ...BASE_RULE_INDEXES.map((i) => baseAdditionalRules[i]).filter(Boolean),
    ...OFFERROOM_RULES,
  ],
  examples: [EXAMPLE_DEAL, EXAMPLE_COUNTER],
};
