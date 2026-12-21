"use client";

import { useState } from "react";

import { useThread } from "@openuidev/react-ui";

const SAMPLES = [
  {
    label: "Google L5",
    text: "Review my offer: Senior Software Engineer at Google, Mountain View, L5. Base $229k, bonus 15%, equity $154k per year, $30k sign-on.",
  },
  {
    label: "Compare two",
    text: "Compare these two offers: Offer A - Senior Product Engineer at Linear, San Francisco, L5, base $210k, bonus 15%, equity $180k over 4 years, $20k sign-on. Offer B - Senior Product Engineer at Notion, San Francisco, L5, base $205k, bonus 10%, equity $240k over 4 years, no sign-on. Which one is better and what should I counter?",
  },
  {
    label: "Counter room",
    text: "Plan my counter for this offer: Senior Product Engineer at Linear, San Francisco, L5. Base $210k, bonus 15%, equity $180k over 4 years, $20k sign-on. I want a template email too.",
  },
];

/**
 * The first screen is the room itself, not a chat welcome: paste the offer,
 * or open a sample, and the negotiation starts from here.
 */
export function IntakeRoom() {
  const processMessage = useThread((s) => s.processMessage);
  const isRunning = useThread((s) => s.isRunning);
  const [text, setText] = useState("");

  async function open(value: string) {
    const content = value.trim();
    if (!content || isRunning) return;
    await processMessage({ role: "user", content });
    setText("");
  }

  return (
    <div className="or-intake">
      <div className="or-eyebrow">OfferRoom · negotiation desk</div>
      <h1 className="or-intake-title">What are we negotiating?</h1>
      <p className="or-intake-lede">
        Paste the offer letter, the recruiter email, or the two offers you are choosing between. The
        room comes back with your market position, a counter plan and the email that asks.
      </p>

      <form
        className="or-intake-form"
        onSubmit={(event) => {
          event.preventDefault();
          void open(text);
        }}
      >
        <textarea
          className="or-intake-input"
          rows={4}
          value={text}
          placeholder="e.g. Senior Software Engineer at Google, L5, base $229k, bonus 15%, equity $154k/yr, $30k sign-on…"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              void open(text);
            }
          }}
        />
        <div className="or-intake-actions">
          <button type="submit" className="or-intake-submit" disabled={!text.trim() || isRunning}>
            {isRunning ? "Opening…" : "Open the room"}
          </button>
          <span className="or-intake-hint">⌘↵ to send</span>
        </div>
      </form>

      <div className="or-intake-samples">
        <span className="or-label">Or open a sample room</span>
        <div className="or-intake-chips">
          {SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              className="or-chip-btn"
              disabled={isRunning}
              onClick={() => void open(sample.text)}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <p className="or-intake-foot">
        Market numbers come from Monid and are cited on every screen. Without a key the room uses
        clearly labeled sample data.
      </p>
    </div>
  );
}
