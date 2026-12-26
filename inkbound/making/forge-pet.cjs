// Usage: node making/forge-pet.cjs [--render=/path/to/preview.png]
'use strict';
const fs = require('node:fs'),
  vm = require('node:vm');
const { engine } = require('../lan.cjs');
const assert = require('node:assert/strict');
const src = (name) => fs.readFileSync(require.resolve('../src/' + name + '.js'), 'utf8');
function trial(id) {
  Math.random = randomSeed(7743);
  newGame(id, false);
  const g = G,
    b = g.buddy;
  g.props = [];
  g.land = [];
  g.foes = [];
  g.spawn = 100;
  g.p.fire = 100;
  g.p.heading = g.p.aim = 0;
  b.fire = 100;
  const releases = [],
    checkpoints = [];
  let pins = 0,
    maxSlip = 0,
    target;
  for (let i = 0; i < 855; i++) {
    if (i === 541) {
      target = spawn('walker', { x: 123, y: 31 });
      target.hp = target.maxhp = 5000;
      target.speed = 0.01;
      b.fire = 0;
    }
    if (i === 704) Stunts.trigger();
    const prev = b.latches.map((f) => ({ ...f })),
      count = b.attacks;
    simulate(1 / 60);
    if (count !== b.attacks) releases.push(i);
    if (i % 97 === 0) checkpoints.push([b.x, b.y, b.z, b.h, b.rollCD, target?.hp]);
    if (b.pose.paws && !b.pose.flight && !b.roll)
      b.latches.forEach((f, j) => {
        if (prev[j]?.u !== 1 || f.u !== 1 || dist(f, prev[j]) > 0.001) return;
        const [x, y, z] = b.pose.paws[j],
          k = Companions.size(g);
        const wx = b.x + (x * sin(b.h) + z * cos(b.h)) * k,
          wy = b.y + (-x * cos(b.h) + z * sin(b.h)) * k;
        const slip = hypot(wx - f.x, wy - f.y, y - 2.65);
        if (!Number.isFinite(slip)) throw Error('invalid paw');
        if (slip < 0.001) pins++;
        maxSlip = max(maxSlip, slip);
      });
  }
  return { logic: [releases, checkpoints, b.noise(), Math.random(), target?.hp, b.rollCD], pins, maxSlip };
}
// Captured before the rig change. Combat timings and both random streams
// must be unaffected by pose sampling and appendage clearance.
const expected = [
  [[555, 615, 675, 762, 822], 0.44921799725852907, 0.25896316627040505, 4843.84],
  [[557, 640, 765, 848], 0.8343048095703125, 0.6976381232962012, 4896.8],
  [[553, 613, 673, 764, 824], 0.11575599364005029, 0.2955988384783268, 4786.24],
];
for (let id = 0; id < 3; id++) {
  const { ctx } = engine();
  const result = vm.runInContext('(' + trial + ')(' + id + ')', ctx);
  const [hits, route, buddyRandom, globalRandom, hp, cooldown] = result.logic;
  assert.deepEqual([Array.from(hits), buddyRandom, globalRandom, +hp.toFixed(2)], expected[id]);
  assert(route.every(([x, y, z, h]) => [x, y, z, h].every(Number.isFinite)));
  assert(Math.abs(cooldown - 0.6833333333333333) < 1e-9);
  if (id < 2) {
    assert(result.pins > 100);
    assert(result.maxSlip < 1e-7, 'foot moved while planted');
  }
  console.log({ id, attacks: hits.length, hp, pins: result.pins, maxSlip: result.maxSlip });
}

const output = process.argv.find((v) => v.startsWith('--render='))?.slice(9);
async function render() {
  const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1560, height: 1220 }, offline: true });
    page.on('pageerror', (e) => {
      throw e;
    });
    await page.setContent(
      '<body style="margin:0;background:#cbc9bd"><canvas id="pets" width="1560" height="1220"></canvas></body>',
    );
    await page.addScriptTag({
      content: [
        src('base').split('const stage =')[0],
        'const W=520,H=305,G=null,surface=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h}),world=surface(W,H),c=world.getContext("2d");',
        src('volume').replace(
          '    board,',
          '    clearInstances(){ for(const a of Object.values(bank)) a.n=0; }, board,',
        ),
        ...['companions', 'stunts', 'rigs'].map(src),
      ].join('\n;\n'),
    });
    console.log(
      await page.evaluate(() => {
        const view = document.querySelector('#pets').getContext('2d');
        const count = [];
        for (let id = 0; id < 3; id++) {
          for (let j = 0; j < 4; j++) {
            const t = [0.66, 1.52, 0.873, 0.947][j],
              act = [0, 1, 2, 3][j];
            const { pose, pos } = Companions.exhibit(id, t, act, true);
            const sample = JSON.parse(
              JSON.stringify(pose, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)),
            );
            const eye = Ink3.camera(
              [0, 23, 0],
              [0.42, 1.99, 0.84, 1.19][j],
              0.25,
              230,
              j === 1 ? 870 : 942,
              W / 2,
              H / 2,
            );
            Ink3.begin(eye, t);
            c.clearRect(0, 0, W, H);
            const face = Rigs.animal(Ink3.I, id, t, j === 2 ? 0.91 : 0, 0, sample);
            if (!face.every(Number.isFinite)) throw Error('Non-finite pose');
            Ink3.flush(false);
            Ink3.paint();
            if (Ink3.gl.getError()) throw Error('WebGL render failed');
            view.drawImage(world, id * W, j * H);
            count.push(Ink3.stats.parts);
          }
        }
        const clearance = {};
        for (let id = 0; id < 3; id++)
          for (let act = 0; act < 7; act++) {
            let low = 1e4,
              high = -1e4,
              peak = -1e4;
            for (let n = 0; n < 140; n++) {
              const t = n / 60,
                { pose, pos } = Companions.exhibit(id, t, act, true);
              const support = Ink3.support();
              const face = Rigs.animal(Ink3.frame(Ink3.I, pos), id, t, 0, 0, pose);
              if (!face.every(Number.isFinite)) throw Error('invalid gallery pose');
              const y = -support(0);
              if (!(y >= -0.01)) throw Error('support below floor ' + [id, act, n, y]);
              if (y < low) {
                low = y;
                peak = n;
              }
              high = Math.max(high, y);
              Ink3.clearInstances();
            }
            clearance['pet' + id + 'act' + act] = [low.toFixed(2), high.toFixed(2), peak];
          }
        return { count, clearance };
      }),
    );
    await page.screenshot({ path: output });
  } finally {
    await browser.close();
  }
}
if (output)
  render().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
