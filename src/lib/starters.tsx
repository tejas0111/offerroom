// One mark for both themes: the mascot reads on light and dark surfaces.
export const OPENUI_LOGO = "/offerroom-logo.svg";

const SAMPLE_OFFER =
  "Review my offer: Senior Software Engineer at Google, Mountain View, L5. Base $229k, bonus 15%, equity $154k per year, $30k sign-on.";

const SAMPLE_COMPARE =
  "Compare these two offers: Offer A - Senior Product Engineer at Linear, San Francisco, L5, base $210k, bonus 15%, equity $180k over 4 years, $20k sign-on. Offer B - Senior Product Engineer at Notion, San Francisco, L5, base $205k, bonus 10%, equity $240k over 4 years, no sign-on. Which one is better and what should I counter?";

const SAMPLE_COUNTER =
  "Plan my counter for this offer: Senior Product Engineer at Linear, San Francisco, L5. Base $210k, bonus 15%, equity $180k over 4 years, $20k sign-on. I want a template email too.";

// No icon: starters show the default lightbulb.
export const STARTERS = [
  { displayText: "Open a room: Google L5 offer", prompt: SAMPLE_OFFER },
  { displayText: "Compare: Linear vs Notion", prompt: SAMPLE_COMPARE },
  { displayText: "Counter room", prompt: SAMPLE_COUNTER },
];
