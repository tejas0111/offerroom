"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { library } from "@/lib/library";
import { ThemeProvider } from "@openuidev/intelligent-ui-library";
import { Renderer } from "@openuidev/react-lang";

// A hand-written OpenUI Lang program for eyeballing the components without a
// model call: http://localhost:3000/preview
// Pass ?p=<url-encoded program> to render any other program.
const PROGRAM = `root = Col([hero, band, verdict, comps, src, divider, title, baseSlide, eqSlide, delta, mail])
hero = OfferHero("Linear", "Senior Product Engineer", 210000, 31500, 45000, "San Francisco, CA", "L5", 20000)
band = CompBand("Senior Product Engineer", 286500, 271000, 288000, 305000, 322000, "San Francisco, CA")
verdict = Verdict("B+", "Strong offer, equity below p75", "Ask for equity, not base: base is already at market median.")
comps = Table(["Company", "Level", "Base", "Equity", "Total"], [["Stripe", "L5", 220000, 80000, 322000], ["Figma", "L5", 215000, 70000, 306500], ["Notion", "L5", 205000, 60000, 285000]])
src = SourceLine("Levels.fyi", "8 comps · Dec 20, 2026")
divider = Divider()
title = Title("Counter plan", "lg")
$targetBase = 230000
$targetEquity = 65000
baseSlide = Slider($targetBase, 210000, 260000, 5000, "Target base", "$")
eqSlide = Slider($targetEquity, 45000, 90000, 5000, "Target equity / yr", "$")
delta = CounterDelta(286500, $targetBase + 31500 + $targetEquity)
mail = EmailDraft("Re: offer - Senior Product Engineer", "Hi Dana,\\n\\nThank you for the offer - I am excited about Linear.\\n\\nWould you be open to revisiting equity? I am targeting 65k/year.", "dana@linear.app")`;

function Preview() {
  const params = useSearchParams();
  const custom = params.get("p");
  return (
    <Renderer response={custom ? decodeURIComponent(custom) : PROGRAM} library={library} />
  );
}

export default function PreviewPage() {
  return (
    <ThemeProvider mode="light">
      <main style={{ maxWidth: 760, margin: "0 auto", padding: "40px 20px" }}>
        <Suspense>
          <Preview />
        </Suspense>
      </main>
    </ThemeProvider>
  );
}
