import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(3500);
// expand the sidebar
const buttons = await page.locator("button").all();
for (const b of buttons) {
  const label = (await b.getAttribute("aria-label")) ?? (await b.innerText().catch(() => ""));
  if (/sidebar|expand|open/i.test(label ?? "")) { await b.click({ force: true }); break; }
}
await page.waitForTimeout(1200);
const titles = await page.evaluate(() => Array.from(document.querySelectorAll("[class*=thread]")).map((e) => e.className).slice(0, 8));
console.log("thread classes:", JSON.stringify(titles).slice(0, 400));
const item = page.getByText("Review my offer: Senior Software Engineer", { exact: false }).first();
if (await item.count()) { await item.click(); await page.waitForTimeout(2500); }
const classes = await page.evaluate(() => Array.from(document.querySelectorAll("[class*=message]")).map((e) => `${e.tagName}.${e.className}`).slice(0, 20));
console.log("message nodes:", JSON.stringify(classes, null, 1).slice(0, 1200));
await page.screenshot({ path: "/data/tmp/opencode/shots/thread.png" });
await browser.close();
