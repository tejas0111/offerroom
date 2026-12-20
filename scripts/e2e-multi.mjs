import { chromium } from "playwright-core";

// Two-turn conversation: first screen, then a follow-up counter plan.
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

page.on("console", (m) => {
  const text = m.text();
  if (m.type() === "error" || text.includes("[openui]")) console.log("console:", m.type(), text.slice(0, 400));
});
page.on("pageerror", (e) => console.log("pageerror:", e.message.slice(0, 400)));

await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.getByText("Review my offer", { exact: true }).first().click();
await page.waitForSelector(".or-hero", { timeout: 240000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: "/data/tmp/opencode/shots/multi-1.png" });

const composer = page.getByRole("textbox").last();
await composer.fill("Now plan my counter and draft the email. Aim 8% higher on base and 20k more equity.");
await composer.press("Enter");

await page.waitForSelector(".or-email", { timeout: 240000 });
await page.waitForTimeout(6000);
await page.locator(".or-email").last().scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await page.screenshot({ path: "/data/tmp/opencode/shots/multi-2.png" });
const fs = await import("node:fs");
fs.writeFileSync("/data/tmp/opencode/multi-2.txt", await page.evaluate(() => document.body.innerText));
console.log("saved multi-1.png and multi-2.png");
await browser.close();
