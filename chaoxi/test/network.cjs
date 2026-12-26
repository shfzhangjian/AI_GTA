'use strict';
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createRoomServer } = require('../server.cjs');

async function run() {
  const server = createRoomServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const origin = 'http://127.0.0.1:' + server.address().port;
  const clients = [];
  function connect() {
    const messages = [];
    const req = http.get(origin + '/events', (res) => {
      assert.equal(res.statusCode, 200);
      let buffer = '';
      res.setEncoding('utf8');
      res.on('data', (text) => {
        buffer += text;
        const frames = buffer.split('\n\n');
        buffer = frames.pop();
        for (const frame of frames) {
          if (frame.startsWith('data: '))
            messages.push(JSON.parse(frame.slice(6)));
        }
      });
    });
    req.on('error', (err) => {
      if (!req.destroyed) throw err;
    });
    const client = {
      messages,
      close: () => req.destroy(),
      async wait(type, condition = () => true) {
        for (let i = 0; i < 300; i++) {
          const result = messages.find(
            (item) => item.type === type && condition(item),
          );
          if (result) return result;
          await new Promise((done) => setTimeout(done, 10));
        }
        throw new Error('Missing event ' + type);
      },
    };
    clients.push(client);
    return client;
  }
  async function post(text) {
    const response = await fetch(origin + '/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin },
      body: text,
    });
    return response.status;
  }
  const send = ({ id, token }, type, data = {}) =>
    post(JSON.stringify({ id, token, type, data }));
  try {
    for (const p of [
      '/server.cjs',
      '/data/surrenders.js',
      '/docs/network.md',
      '/send',
      '/.git/config',
    ]) {
      assert.equal((await fetch(origin + p)).status, 404);
    }
    assert.equal(
      (
        await fetch(origin + '/events', {
          headers: { Origin: 'https://example.com' },
        })
      ).status,
      403,
    );
    if (fs.existsSync(path.join(__dirname, '../index.html'))) {
      for (const p of ['/', '/index.html']) {
        const response = await fetch(origin + p);
        assert.equal(response.status, 200);
        assert.match(response.headers.get('content-type'), /text\/html/);
        await response.body.cancel();
      }
    }
    const a = connect(),
      A = await a.wait('welcome');
    assert.equal(A.host, A.id);
    const b = connect(),
      B = await b.wait('welcome');
    assert.deepEqual(B.members, [A.id, B.id]);
    assert.notEqual(A.token, B.token);
    assert.equal(await post('{'), 400);
    assert.equal(await send(B, 'fake'), 400);
    assert.equal(await send({ ...B, token: A.token }, 'input'), 403);
    for (const type of ['state', 'start', 'stop'])
      assert.equal(await send(B, type), 403);
    assert.equal(await send(A, 'state', '物'.repeat(22000)), 413);
    assert.equal(await send(A, 'start', { map: 'nj1945' }), 204);
    assert.equal((await b.wait('start')).data.map, 'nj1945');
    assert.equal(await send(A, 'state', { turn: 23 }), 204);
    assert.equal(await send(B, 'input', { action: 'observe' }), 204);
    assert.deepEqual(await a.wait('input'), {
      type: 'input',
      id: B.id,
      data: { action: 'observe' },
    });
    const c = connect(),
      C = await c.wait('welcome');
    assert.equal((await c.wait('start')).id, A.id);
    assert.equal((await c.wait('state')).data.turn, 23);
    const d = connect(),
      D = await d.wait('welcome');
    await b.wait('roster', (event) => event.members.length === 4);
    await connect().wait('full');
    assert.ok(!b.messages.some((m) => m.type === 'input'));
    assert.ok(
      !a.messages.some((m) => m.type === 'start' || m.type === 'state'),
    );
    assert.ok(!JSON.stringify(b.messages).includes(A.token));
    a.close();
    const roster = await b.wait('roster', (event) => event.host === B.id);
    assert.deepEqual(roster.members, [B.id, C.id, D.id]);
    assert.equal(await send(A, 'state'), 403);
    assert.equal(await send(B, 'stop', null), 204);
    await c.wait('stop');
    const e = connect();
    await e.wait('roster');
    assert.deepEqual(
      e.messages.map((m) => m.type),
      ['welcome', 'roster'],
    );
    assert.equal(await send(C, 'input', 'move'), 204);
    assert.equal((await b.wait('input')).id, C.id);
    console.log(
      'OK: room capacity, credentials, input routing, state replay, host change, reset, HTTP boundaries',
    );
  } finally {
    for (const client of clients) client.close();
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
}
run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
