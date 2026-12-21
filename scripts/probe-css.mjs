import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(3000);
await page.locator("button").first().click({ force: true });
await page.waitForTimeout(1000);
await page.getByText("Review my offer: Senior Software Engineer", { exact: false }).first().click();
await page.waitForTimeout(2000);
const out = await page.evaluate(() => {
  const sels = [".openui-shell-thread-message-user", ".openui-genui-user-message", ".openui-shell-thread-message-user__content", ".openui-shell-thread-message-assistant__content"];
  return sels.map((sel) => {
    const el = document.querySelector(sel);
    if (!el) return `${sel}: absent`;
    const cs = getComputedStyle(el);
    return `${sel}: bg=${cs.backgroundColor} color=${cs.color} radius=${cs.borderRadius} font=${cs.fontFamily.slice(0,40)} maxw=${cs.maxWidth} pad=${cs.padding}`;
  });
});
console.log(out.join("\n"));
await browser.close();
