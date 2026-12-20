import { execFileSync } from "node:child_process";
import fs from "node:fs";

// Runs several prompts through the live chat route, validates each OpenUI Lang
// program and writes a pass/fail summary. Needs the dev server on :3000.
const OUT = "/data/tmp/opencode/qa";
fs.mkdirSync(OUT, { recursive: true });

const PROMPTS = [
  { name: "review", text: "Review my offer: Senior Product Engineer at Linear, San Francisco, L5. Base $210k, bonus 15%, equity $180k over 4 years, $20k sign-on." },
  { name: "counter", text: "Plan my counter for this offer: Senior Product Engineer at Linear, San Francisco, L5. Base $210k, bonus 15%, equity $180k over 4 years, $20k sign-on. Draft the email too." },
  { name: "compare", text: "Compare these two offers: Offer A - Senior Product Engineer at Linear, San Francisco, L5, base $210k, bonus 15%, equity $180k over 4 years, $20k sign-on. Offer B - Senior Product Engineer at Notion, San Francisco, L5, base $205k, bonus 10%, equity $240k over 4 years, no sign-on. Which is better?" },
  { name: "stripe", text: "Is this offer good? Stripe, L4, Seattle, base 180k, bonus 20k, equity 120k over 4 years, no sign-on." },
  { name: "raise", text: "I am already employed: Senior Product Engineer at Vercel, Austin, making 185k base, 10% bonus, 40k equity a year. How do I ask for a raise?" },
];

const results = [];
for (const prompt of PROMPTS) {
  const started = Date.now();
  const res = await fetch("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [{ id: String(Date.now()), role: "user", parts: [{ type: "text", text: prompt.text }] }] }),
  });

  let program = "";
  let error = "";
  const reader = res.body?.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      try {
        const event = JSON.parse(line.slice(6));
        if (event.type === "text-delta") program += event.delta ?? "";
        if (event.type === "error") error = event.errorText ?? "error";
      } catch {}
    }
  }

  fs.writeFileSync(`${OUT}/${prompt.name}.openui`, program);
  let valid = false;
  let detail = "";
  try {
    detail = execFileSync("node", ["scripts/validate-program.mjs", `${OUT}/${prompt.name}.openui`], { encoding: "utf8" });
    valid = detail.includes("errors: []");
  } catch (e) {
    detail = String(e.stdout ?? e);
  }
  const secs = Math.round((Date.now() - started) / 1000);
  results.push({ name: prompt.name, secs, valid, error, chars: program.length });
  console.log(`${prompt.name}: ${valid ? "VALID" : "INVALID"} (${program.length} chars, ${secs}s)${error ? ` error=${error}` : ""}`);
  if (!valid) console.log(detail.slice(0, 500));
  await new Promise((r) => setTimeout(r, 5000));
}

fs.writeFileSync(`${OUT}/summary.json`, JSON.stringify(results, null, 2));
console.log("\nsummary:", results.map((r) => `${r.name}=${r.valid ? "ok" : "fail"}`).join(" "));
