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

await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForSelector("text=Review my offer");
mark("welcome");
await page.waitForTimeout(2600);

await page.getByText("Review my offer", { exact: true }).first().click();
mark("clicked");
await page.waitForSelector(".or-hero", { timeout: 240000 });
mark("screen1");
await page.waitForTimeout(2500);

await page.mouse.move(720, 500);
await page.mouse.wheel(0, 650);
await page.waitForTimeout(1400);
await page.mouse.wheel(0, 650);
await page.waitForTimeout(1400);
mark("scrolled");

const composer = page.getByRole("textbox").last();
await composer.click();
await page.keyboard.type("Plan my counter: 8% more base, 20k more equity, and draft the email.", { delay: 18 });
mark("typed");
await page.keyboard.press("Enter");

// The first screen can already contain an email draft, so wait for the
// second one, which belongs to the follow-up answer.
await page.waitForFunction(() => document.querySelectorAll(".or-email").length >= 2, null, { timeout: 240000 });
mark("screen2");
await page.waitForTimeout(2500);
await page.locator(".or-email").last().scrollIntoViewIfNeeded();
await page.waitForTimeout(800);

const slider = page.locator('input[type="range"], [role="slider"]').last();
await slider.waitFor({ timeout: 30000 });
const box = await slider.boundingBox();
if (box) {
  await page.mouse.move(box.x + box.width * 0.35, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 14 });
  await page.mouse.up();
}
mark("slider");
await page.waitForTimeout(3000);
mark("end");

await context.close();
await browser.close();

const video = fs.readdirSync(OUT).find((f) => f.endsWith(".webm"));
fs.writeFileSync(`${OUT}/marks.json`, JSON.stringify({ video, marks }, null, 2));
console.log("video:", video);
