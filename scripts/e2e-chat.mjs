import { chromium } from "playwright-core";

const starter = process.argv[2] ?? "Open a room: Google L5 offer";
const shot = process.argv[3] ?? "/data/tmp/opencode/shots/chat.png";

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });

page.on("console", (m) => {
  const text = m.text();
  if (m.type() === "error" || text.includes("[openui]")) console.log("console:", m.type(), text.slice(0, 500));
});
page.on("pageerror", (e) => console.log("pageerror:", e.message.slice(0, 500)));

await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.getByText(starter, { exact: true }).first().click();
await page.waitForSelector(".or-hero", { timeout: 240000 });
await page.waitForTimeout(2500);
await page.screenshot({ path: shot, fullPage: false });
console.log("saved", shot);
await browser.close();
