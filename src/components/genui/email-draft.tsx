"use client";

import { useState } from "react";

type Props = { subject: string; body: string; recipient?: string | null };

export function EmailDraft({ subject, body, recipient }: Props) {
  const [copied, setCopied] = useState(false);
  const text = `Subject: ${subject}\n\n${body}`;
  const mailto = `mailto:${recipient ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="or-email">
      <header className="or-email-head">
        <div>
          <span className="or-label">To</span>
          <span>{recipient || "Hiring manager"}</span>
        </div>
        <div>
          <span className="or-label">Subject</span>
          <span>{subject}</span>
        </div>
      </header>
      <pre className="or-email-body">{body}</pre>
      <footer className="or-email-foot">
        <button type="button" className="or-btn" onClick={copy}>
          {copied ? "Copied" : "Copy email"}
        </button>
        <a className="or-btn or-btn-ghost" href={mailto}>
          Open in mail
        </a>
      </footer>
    </section>
  );
}
