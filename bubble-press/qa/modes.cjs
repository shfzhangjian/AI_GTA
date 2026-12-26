// Run with node qa/modes.cjs [path-or-url]. Uses the real 30-second countdown.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const target = process.argv[2] || path.join(__dirname, '..', 'index.html');
const url = /^(file|https?):/i.test(target) ? target : pathToFileURL(path.resolve(target)).href;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function test(browser) {
  const page = await browser.newPage({ viewport: {width: 1280, height: 720}, locale: 'zh-CN' });
  page.setDefaultTimeout(6000);
  const errors = [];
  const logError = message => { errors.push(message); console.error(message); };
  page.on('pageerror', e => logError(e.stack || e.message));
  page.on('console', msg => { if (msg.type() === 'error') logError(msg.text()); });
  await page.goto(url+'?qa', {waitUntil: 'load', timeout: 20000});
  await page.waitForFunction(() => window.__ready === true, null, {timeout: 15000});
  const canvas = page.locator('#wrap'), go = page.locator('#go'), complete = page.locator('#complete');
  const read = () => page.evaluate(() => ({
    score: Number(document.querySelector('#count').textContent),
    cells: JSON.parse(document.querySelector('#wrap').dataset.pockets),
  }));
  const live = s => s.cells.filter(c => c.goal && !c.broken);
  const misses = s => s.cells.filter(c => !c.goal && !c.broken);
  const at = (s, p) => s.cells.find(c => c.x === p.x && c.y === p.y);
  const onBoard = c => c.x > 0 && c.x < 1 && c.y > 0 && c.y < 1;
  const until = async (label, predicate, timeout = 4000) => {
    const end = Date.now() + timeout;
    let s;
    do {
      s = await read();
      if (predicate(s)) return s;
      await wait(45);
    } while (Date.now() < end);
    assert.fail(label + ' (score=' + s.score + ', lit=' + live(s).length +
      ', popped=' + s.cells.filter(c => c.broken).length + ')');
  };
  async function choose(mode) {
    await page.locator('button[data-mode="' + mode + '"]').click();
    await wait(400);
    const s = await read();
    assert.ok(s.cells.length > 5 && s.cells.every(onBoard), mode + ' missing or invalid positions');
    assert.equal(s.score, 0, mode + ' score was not reset');
    assert.ok(s.cells.every(c => !c.broken), mode + ' reused the previous sheet');
    assert.ok(await complete.isHidden(), mode + ' left a stale completion banner');
    return s;
  }
  async function pop(cell) {
    assert.ok(cell && onBoard(cell), 'missing pocket');
    const box = await canvas.boundingBox();
    await page.mouse.click(box.x + box.width * cell.x, box.y + box.height * cell.y);
  }
  async function wrong(cell) {
    const before = await read();
    await pop(cell);
    await wait(420);
    const after = await read();
    assert.equal(after.score, before.score, 'a wrong choice changed the score');
    assert.ok(at(after, cell) && !at(after, cell).broken, 'a wrong pocket was broken');
  }

  let s = await choose('shape');
  assert.ok(live(s).length > 0 && live(s).every(c => c.kind === 1), 'first goal must be hearts');
  await wrong(misses(s)[0]);
  const seen = new Set();
  for (let round = 0; round < 5; ++round) {
    s = await until('next shape did not appear', state =>
      live(state).length > 0 && live(state).every(c => !seen.has(c.kind)));
    const group = live(s), kind = group[0].kind;
    assert.ok(s.cells.every(c => c.broken || c.goal === (c.kind === kind)), 'shape goal mask is inconsistent');
    seen.add(kind);
    for (const cell of group) await pop(cell);
    await until('shape group did not finish', state => group.every(c => at(state, c)?.broken));
  }
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4]);
  await complete.waitFor({state: 'visible'});
  assert.ok((await read()).cells.every(c => c.broken), 'shape completion left intact bubbles');
  console.log('PASS shape: rejected a wrong choice, cleared all five shapes');

  await choose('memory');
  await go.click();
  s = await until('memory preview missing', state => live(state).length > 0);
  const memory = live(s);
  await wait(2700);
  await wrong(misses(s)[0]);
  await wait(2600);
  for (const cell of memory) await pop(cell);
  await go.waitFor({state: 'visible'});
  await go.click();
  s = await until('memory level two did not start', state =>
    state.cells.every(c => !c.broken) && live(state).length > 0);
  console.log('PASS memory: recovered from a miss, finished a level, started another', memory.length, live(s).length);
  await choose('free');
  await wait(2600);
  assert.ok(await go.isHidden(), 'memory preview timer leaked into free play');
  s = await read();
  await pop(s.cells[0]);
  await until('free play not interactive after memory', state => state.score === 1);

  await choose('timed');
  await go.click();
  const start = Date.now();
  await go.waitFor({state:'hidden'});
  s = await until('timed mode lit no targets', state => live(state).length > 0);
  const lit = live(s), hit = lit[0];
  await pop(hit);
  s = await until('successful hit did not light a new target', state =>
    state.score === 1 && live(state).some(c => !lit.some(old => old.x === c.x && old.y === c.y)));
  // Three separate misses give a clear margin over browser timer jitter.
  for (let i = 0; i < 3; ++i) {
    await wrong(misses(await read())[i]);
    await wait(260);
  }
  await go.waitFor({state: 'visible', timeout: 33000});
  const elapsed = (Date.now() - start) / 1000;
  assert.ok(elapsed >= 25.7 && elapsed < 28.6, 'expected 30s minus three penalties, got ' + elapsed + 's');
  await go.click();
  await go.waitFor({state: 'hidden'});
  s = await until('timed restart failed', state => state.score === 0 && live(state).length > 0);
  await pop(live(s)[0]);
  await until('timed restart did not accept a hit', state => state.score === 1);
  console.log('PASS timed: hit, relight, three penalties, timeout and restart', elapsed + 's');
  s = await choose('free');
  await pop(s.cells[0]);
  await wait(1400);
  assert.equal((await read()).score, 1, 'free play score lost after timed mode');
  assert.ok(await go.isHidden() && await complete.isHidden(), 'stale overlay in free play');
  assert.deepEqual(errors, []);
  console.log('PASS free play and mode changes');
}

(async () => {
  const options = {args: ['--enable-unsafe-swiftshader']};
  const browser = await chromium.launch(options).catch(() => chromium.launch({...options, channel: 'chrome'}));
  try { await test(browser); } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
