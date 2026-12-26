'use strict';
// Two independent Chromium processes on the same machine. Observe the real SSE
// stream via DevTools without adding a third player or injecting game state.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { createRoomServer } = require('../server.cjs');
const logfile = path.join(__dirname, 'coop.log');
fs.writeFileSync(logfile, '');
function log(message) {
  console.log(message);
  fs.appendFileSync(logfile, message + '\n');
}
const browsers = [],
  errors = [];
const server = createRoomServer({ lan: true });
const timeout = 30000;
async function waitFor(predicate, detail) {
  const end = Date.now() + timeout;
  while (!predicate()) {
    if (errors.length) throw Error(errors[0]);
    if (Date.now() > end) throw Error('Timed out: ' + detail);
    await delay(40);
  }
}
async function openPlayer(role, url) {
  const browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH ||
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: [
      '--enable-unsafe-swiftshader',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
  });
  browsers.push(browser);
  const page = await browser.newPage({
    viewport: { width: 1240, height: 720 },
  });
  page.setDefaultTimeout(timeout);
  const client = { page, role, updates: 0, moved: false, stopped: false };
  client.act = (action) =>
    page
      .locator('[data-act="' + action + '"]:visible')
      .first()
      .click();
  page.on('pageerror', (e) => errors.push(role + ' page error ' + e.message));
  page.on('response', (r) => {
    if (/\/(events|send)$/.test(r.url()) && !r.ok())
      errors.push(role + ' HTTP ' + r.status());
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  cdp.on('Network.eventSourceMessageReceived', ({ data }) => {
    const packet = JSON.parse(data);
    switch (packet.type) {
      case 'welcome':
        client.id = packet.id;
        client.host = packet.host;
        break;
      case 'start':
        client.start = packet.data.id;
        break;
      case 'state':
        client.latest = packet.data;
        client.updates++;
        break;
      case 'input':
        if (packet.data.x > 0) client.moved = true;
        break;
      case 'stop':
        client.stopped = true;
        break;
    }
  });
  await page.goto(url);
  await page.locator('#home h1').waitFor();
  return client;
}

async function run() {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  const [host, guest] = await Promise.all([
    openPlayer('host', url),
    openPlayer('guest', url),
  ]);
  const both = (fn) => Promise.all([host, guest].map(fn));
  log(
    'Opened the bundled game in two independent headless browsers on loopback.',
  );
  for (const client of [host, guest]) {
    await client.act('net');
    await client.act('connect');
    await client.page.locator('#dialog .gold').waitFor();
    await waitFor(() => client.id, client.role + ' welcome');
  }
  assert.equal(host.id, host.host);
  assert.equal(guest.host, host.id);
  assert.notEqual(guest.id, host.id);
  await both(async (player) => {
    await player.page
      .locator('#dialog .gold')
      .filter({ hasText: '2 / 4' })
      .waitFor();
    await player.page
      .locator('#dialog button.primary[data-act="close"]')
      .click();
  });
  log('Joined one room, verified two distinct players and one shared host.');
  await host.act('setup');
  await host.act('start');
  await both(({ page }) =>
    page.locator('#cinema h2').filter({ hasText: '黄海海战' }).waitFor(),
  );
  await host.act('skip');
  await both(({ page }) =>
    page.locator('#hudTitle').filter({ hasText: '2 人联机' }).waitFor(),
  );
  await waitFor(
    () =>
      guest.latest?.s?.units?.filter((u) => u.user).length === 2 &&
      !guest.latest.intro,
    'two hero units',
  );
  assert.equal(guest.start, guest.latest.s.id);
  const unit = (player) =>
    guest.latest.s.units.find((u) => u.user === player.id);
  assert.equal(unit(host).team, unit(guest).team);
  const z0 = unit(host).z,
    x0 = unit(guest).x;
  log('Co-op battle started. Both HUDs show two players on the same side.');
  await Promise.all([
    host.page.keyboard.down('w'),
    guest.page.keyboard.down('d'),
  ]);
  await waitFor(
    () => host.moved && unit(host).z < z0 - 0.3 && unit(guest).x > x0 + 0.3,
    'bidirectional movement',
  );
  await Promise.all([host.page.keyboard.up('w'), guest.page.keyboard.up('d')]);
  log(
    'Observed guest input on host and both movements in guest state. Host dz=' +
      (unit(host).z - z0).toFixed(2) +
      ', guest dx=' +
      (unit(guest).x - x0).toFixed(2) +
      '.',
  );
  await host.page.keyboard.press('p');
  await guest.page
    .locator('#direction')
    .filter({ hasText: '房主已暂停' })
    .waitFor();
  assert.equal(guest.latest.paused, true);
  await host.act('leave');
  await both(({ page }) => page.locator('#home h1').waitFor());
  assert.equal(guest.stopped, true);
  assert.deepEqual(errors, []);
  log(
    'Host pause propagated. Host ended the session, both menus returned. Received ' +
      guest.updates +
      ' state frames. PASS.',
  );
}
run()
  .catch((e) => {
    log(e.stack || e.message);
    for (const error of errors) log(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.allSettled(browsers.map((b) => b.close()));
    server.closeAllConnections();
    server.close();
  });
