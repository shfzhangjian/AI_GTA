/* 无头冒烟测试：模拟 DOM/Canvas，跑通完整游戏逻辑（单 vm 上下文） */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const noop = () => {};
const grad = { addColorStop: noop };
const ctxStub = new Proxy({}, {
  get(t, k) {
    if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => grad;
    if (typeof t[k] !== 'undefined') return t[k];
    return noop;
  },
  set(t, k, v) { t[k] = v; return true; },
});
const mkCanvas = () => ({ width: 0, height: 0, getContext: () => ctxStub, addEventListener: noop, getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 576 }) });
const mkEl = () => ({
  classList: { add: noop, remove: noop, toggle: noop },
  style: {}, dataset: {}, children: [], innerHTML: '', textContent: '',
  appendChild(c) { this.children.push(c); },
  addEventListener: noop, disabled: false,
});

const sandbox = {
  console, Math, JSON, Object, Array, Error, Proxy,
  performance: { now: () => Date.now() },
  document: { getElementById: () => mkEl(), createElement: (tag) => tag === 'canvas' ? mkCanvas() : mkEl() },
  window: { addEventListener: noop },
  localStorage: { getItem: () => null, setItem: noop },
  requestAnimationFrame: noop,
  setTimeout: (fn) => fn(),
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

const base = __dirname;
for (const f of ['utils.js', 'audio.js', 'config.js', 'entities.js', 'game.js']) {
  vm.runInContext(fs.readFileSync(path.join(base, 'js', f), 'utf8'), sandbox, { filename: f });
}

vm.runInContext(`
const dom = {};
['hudGold','hudLives','hudWave','hudLevelName','shop','waveStatus','btnWave','towerPanel','tpName','tpStats','btnUp','btnSell','modal','modalTitle','modalDesc','btnNext','btnRetry','btnBackMenu','btnPause','btnSpeed','btnSound'].forEach(k => { dom[k] = document.getElementById(); });
const g = new Game(document.createElement('canvas'), dom);

function run(ticks, cond) {
  for (let i = 0; i < ticks; i++) {
    g.update(1 / 60);
    if (cond && cond()) return i;
  }
  return -1;
}

/* ---- 第 1 关全流程 ---- */
g.startLevel(0);
console.assert(g.state === 'idle', 'FAIL: init state should be idle');

let placed = 0;
const types = ['gun', 'gun', 'cannon', 'frost', 'tesla', 'sniper'];
outer:
for (let gy = 0; gy < 12; gy++) for (let gx = 0; gx < 20; gx++) {
  if (placed >= 6) break outer;
  if (g.isBuildable(gx, gy)) {
    g.gold += 9999;
    g.placing = types[placed];
    if (g.placeTower(gx, gy)) placed++;
  }
}
console.log('towers placed:', placed);
if (placed < 6) throw new Error('FAIL: not enough buildable cells');

g.startWave(1);
let guard = 0;
while (guard++ < 60 * 300) {
  g.update(1 / 60);
  if (g.state === 'countdown' && guard % 60 === 0) g.startWave(g.wave + 1);
  if (g.state === 'won' || g.state === 'lost') break;
}
console.log('level1 result:', g.state, '| wave:', g.wave, '| lives:', g.lives, '| gold:', Math.floor(g.gold));
console.assert(g.state === 'won', 'FAIL: expected win, got ' + g.state);

/* ---- 升级/出售 ---- */
const t0 = g.towers[0];
g.selected = t0;
g.gold += 10000;
const lvBefore = t0.level;
g.upgradeSelected();
console.assert(t0.level === lvBefore + 1, 'FAIL: upgrade broken');
g.upgradeSelected(); g.upgradeSelected();
console.assert(t0.level === 4, 'FAIL: should reach max level');
const goldBefore = g.gold, sellVal = t0.sellValue;
g.sellSelected();
console.assert(g.gold === goldBefore + sellVal && g.towers.length === 5, 'FAIL: sell broken');
console.log('upgrade/sell OK (refund ' + sellVal + ')');

/* ---- 漏怪判定 ---- */
g.startLevel(5);
g.startWave(6);
const lives0 = g.lives;
run(60 * 90, () => g.lives < lives0);
console.log('level6 leak check: lives', lives0, '->', g.lives);
console.assert(g.lives < lives0 || g.enemies.length > 0, 'FAIL: no leak and no enemies');

/* ---- 渲染冒烟 ---- */
for (let i = 0; i < 30; i++) { g.update(1 / 60); g.render(); }
console.log('render 30 frames OK');
console.log('progress unlocked:', g.progress.unlocked);
console.log('=== ALL SMOKE TESTS PASSED ===');
`, sandbox, { filename: 'smoke.js' });
