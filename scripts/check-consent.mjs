import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  let requests = 0;
  await context.route("**/*", async route => {
    const target = new URL(route.request().url());
    if (target.origin === url) return route.continue();
    if (target.hostname === "connect.facebook.net" && target.pathname.endsWith("/fbevents.js")) {
      requests++;
      return route.fulfill({
        contentType: "application/javascript",
        body: "window.pixelTestCalls=[]; window.fbq.callMethod=(...args)=>window.pixelTestCalls.push(args);",
      });
    }
    return route.abort();
  });
  const page = await context.newPage();
  const events = () => page.evaluate(() => (window.pixelTestCalls ?? []).filter(e => e[0] === "trackSingle"));
  await page.goto(url);
  const preference = page.getByRole("region", { name: "Preferenze cookie" });
  await preference.waitFor();
  assert.equal(requests, 0, "Meta script requested before consent");
  const details = preference.getByText("Dettagli", { exact: true });
  assert.equal(await details.count(), 2);
  assert.equal(await preference.getByRole("link", { name: "Informativa Meta" }).isVisible(), false);
  await details.nth(1).click();
  assert.equal(await preference.getByRole("link", { name: "Informativa Meta" }).isVisible(), true);
  assert.equal(await preference.getByRole("checkbox", { name: /Meta Pixel/ }).isChecked(), false);
  await details.nth(1).click();

  assert.equal(await preference.getByRole("checkbox", { name: /Meta Pixel/ }).isChecked(), false);
  await preference.getByRole("checkbox", { name: /Google Analytics/ }).check();
  await preference.getByRole("button", { name: "Salva preferenze" }).click();
  await page.getByRole("button", { name: "Preferenze cookie" }).waitFor();
  assert.equal(requests, 0, "Analytics-only consent requested Meta");
  await page.getByRole("button", { name: "Preferenze cookie" }).click();
  await preference.getByRole("checkbox", { name: /Meta Pixel/ }).check();
  await preference.getByRole("button", { name: "Salva preferenze" }).click();
  await page.waitForFunction(() => window.pixelTestCalls?.some(e => e[0] === "trackSingle"));
  assert.equal(requests, 1, "Meta script not loaded once");
  assert.deepEqual(await events(), [["trackSingle", "1360444565884530", "PageView"]]);
  await page.getByRole("button", { name: "Preferenze cookie" }).click();
  await preference.getByRole("button", { name: "Rifiuta tutti" }).click();
  await page.waitForFunction(() => window.pixelTestCalls?.some(e => e[0] === "consent" && e[1] === "revoke"));
  await page.reload();
  await page.getByRole("button", { name: "Preferenze cookie" }).waitFor();
  assert.equal(requests, 1, "Meta script requested after refusal");
  await page.getByRole("button", { name: "Preferenze cookie" }).click();
  await preference.getByRole("checkbox", { name: /Meta Pixel/ }).check();
  await preference.getByRole("button", { name: "Salva preferenze" }).click();
  await page.waitForFunction(() => window.pixelTestCalls?.some(e => e[0] === "trackSingle"));
  assert.equal(requests, 2);
  await page.goto(url + "/contatti/");
  await page.getByRole("button", { name: "Preferenze cookie" }).waitFor();
  assert.equal(requests, 2, "Meta loaded on excluded contact page");
  assert.deepEqual(await events(), []);
  console.log("Consent smoke test passed: before consent, analytics-only, Meta opt-in, revocation and excluded route.");
} finally {
  await browser.close();
}
