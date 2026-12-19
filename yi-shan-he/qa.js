import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { strict as assert } from "node:assert";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--disable-dev-shm-usage"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1536, height: 864 } });
  p.on("pageerror", (e) => console.log("ERROR", e.message, e.stack));
  p.on("console", (m) => console.log(m.text().slice(0, 300)));
  const faults = [];
  p.on("pageerror", (err) => faults.push(err.message));
  await p.context().setOffline(true);
  await p.addInitScript(() => {
    const start = OscillatorNode.prototype.start;
    window.notes = 0;
    OscillatorNode.prototype.start = function (...args) {
      window.notes++;
      return start.apply(this, args);
    };
  });
  await p.goto(pathToFileURL("index.html").href + "#qa");
  await p.waitForFunction(() => window.qa, null, { timeout: 10000 });
  const snap = async (f) => {
    await p.waitForTimeout(350);
    await p.screenshot({ path: "art/" + f + ".jpg", quality: 92 });
  };
  const move = async (i) => {
    let point = await p.evaluate((i) => qa.pos(i), i);
    await p.mouse.click(...point);
  };
  const state = () => p.evaluate(() => qa.state());
  const wait = async (n) =>
    p.waitForFunction(
      (n) => qa.state().hist === n && !qa.state().busy && !qa.state().thinking,
      n,
      { timeout: 18000 },
    );
  const click = (i) => p.locator(i).click({ timeout: 3500 });
  await snap("desktop");
  await click("#duo");
  await move(64);
  await move(1);
  await p.waitForTimeout(615);
  await snap("capture");
  await wait(1);
  await click("#undo");
  await click("#computer");
  await move(67 - 3);
  await move(67);
  await wait(2);
  await snap("ai");
  await click("#undo");
  await wait(0);
  await click("#battle");
  await p.locator(".choice").nth(1).click();
  await click("#view");
  await click("#flip");
  await snap("fire");
  await click("#duo");
  await move(64);
  await move(1);
  await p.waitForTimeout(607);
  await snap("flames");
  await wait(1);
  await move(0);
  await move(1);
  await wait(2);
  await click("#battle");
  await p.locator(".choice").nth(2).click();
  await click("#agree");
  await click("#view");
  await snap("snow");
  await move(64);
  await move(1);
  await p.waitForTimeout(670);
  await snap("ice");
  await wait(1);
  await click("#undo");
  await click("#view");
  await click("#flip");
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("mobile");
  await move(54);
  await move(45);
  await wait(1);
  await click("#hint");
  await wait(1);
  assert((await state()).sel >= 0);
  await click("#battle");
  await click("#challenge");
  await p.locator(".choice").nth(1).click();
  await click("#agree");
  await move(45);
  await move(49);
  await wait(1);
  assert((await state()).end.includes("将死"));
  await click("#again");
  await click("#computer");
  await click("#battle");
  await click("#classic");
  await p.locator(".choice").nth(0).click();
  await move(54);
  await move(45);
  await p.waitForFunction(() => qa.state().thinking);
  await click("#undo");
  await p.waitForTimeout(1200);
  await wait(0);
  const notes = await p.evaluate(() => window.notes);
  assert(notes > 30);
  await click("#sound");
  await move(54);
  assert.equal(await p.evaluate(() => window.notes), notes);
  assert.deepEqual(faults, []);
  console.log("QA OK. Oscillators started:", notes);
} finally {
  await browser.close();
}
