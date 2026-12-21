import fs from "node:fs";

import { chromium } from "playwright-core";

// Records the demo flow and writes phase timestamps next to the video, so
// scripts/edit-demo.py can speed up the model waits and keep the rest 1x.
const OUT = "/data/tmp/opencode/video";
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const marks = [];
const mark = (name) => {
  marks.push({ name, ms: Date.now() - t0 });
  console.log(name, marks.at(-1).ms);
};

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });

// Warm the dev server first so compilation does not eat the first seconds of the video.
const warm = await browser.newPage();
await warm.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await warm.close();

const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: OUT, size: { width: 1440, height: 900 } },
});
const page = await context.newPage();

// A visible cursor, since Playwright videos do not draw one.
await page.addInitScript(() => {
  window.addEventListener(
    "mousemove",
    (e) => {
      let c = document.getElementById("__cursor");
      if (!c) {
        c = document.createElement("div");
        c.id = "__cursor";
        c.style.cssText =
          "position:fixed;z-index:2147483647;width:16px;height:16px;border-radius:50%;background:rgba(23,20,15,.8);border:2px solid #fff;pointer-events:none;transform:translate(-50%,-50%);box-shadow:0 1px 5px rgba(0,0,0,.35)";
        document.body.appendChild(c);
      }
      c.style.left = `${e.clientX}px`;
      c.style.top = `${e.clientY}px`;
    },
    true,
  );
});

// Captions are drawn into the page, so the video needs no ffmpeg text filter.
const caption = (text) =>
  page.evaluate((t) => {
    let c = document.getElementById("__caption");
    if (!c) {
      c = document.createElement("div");
      c.id = "__caption";
      c.style.cssText =
        "position:fixed;left:24px;bottom:92px;z-index:2147483646;font-family:Georgia,serif;font-size:17px;line-height:1.3;color:#17140F;background:rgba(246,242,234,.96);border:1px solid #DED6C7;border-left:3px solid #E8B931;padding:8px 14px;max-width:520px;box-shadow:0 2px 10px rgba(0,0,0,.08)";
      document.body.appendChild(c);
    }
    c.textContent = t;
  }, text);

await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForSelector("text=Review my offer");
mark("welcome");
await caption("Paste an offer. Get the room, not a paragraph.");
await page.waitForTimeout(2600);

await page.getByText("Open a room: Google L5 offer", { exact: true }).first().click();
await caption("OpenUI streams the screen while the model writes it.");
mark("clicked");
await page.waitForSelector(".or-hero", { timeout: 240000 });
mark("screen1");
await caption("Market position you can point at.");
await page.waitForTimeout(2500);

await page.mouse.move(720, 500);
await page.mouse.wheel(0, 650);
await page.waitForTimeout(1400);
await page.mouse.wheel(0, 650);
await page.waitForTimeout(1400);
mark("scrolled");
await caption("Every number traceable to its source.");

const composer = page.getByRole("textbox").last();
await composer.click();
await page.keyboard.type("Plan my counter: base 229k plus 8%, equity 154k plus 20k, keep the 15% bonus and 30k sign-on. Draft the email.", { delay: 14 });
mark("typed");
await caption("Ask for the counter.");
const beforeLen = (await page.evaluate(() => document.body.innerText)).length;
await page.keyboard.press("Enter");

// Wait for the follow-up answer to stream and settle.
await page.waitForFunction((n) => document.body.innerText.length > n + 200, beforeLen, { timeout: 240000 });
let lastLen = -1;
let stable = 0;
for (let i = 0; i < 80; i++) {
  const len = await page.evaluate(() => document.body.innerText.length);
  stable = len === lastLen ? stable + 1 : 0;
  lastLen = len;
  if (stable >= 2) break; // 8s without growth
  await page.waitForTimeout(4000);
}
mark("screen2");
await caption("The counter, and the draft that asks.");
await page.waitForTimeout(2500);

await caption("OfferRoom · Burn the Chat");
await page.waitForTimeout(2600);
mark("end");

await context.close();
await browser.close();

const video = fs.readdirSync(OUT).find((f) => f.endsWith(".webm"));
fs.writeFileSync(`${OUT}/marks.json`, JSON.stringify({ video, marks }, null, 2));
console.log("video:", video);
