import levels from './levels.json';
import { fresh, trail, advance, clamp, S, rise, mix, delta } from './drive.js';
import { view } from './view.js';
import { effects } from './effects.js';
const $ = (id) => document.getElementById(id);
const asset = (name) => EMBED[name] || 'assets/' + name;
const { sin, hypot, atan2, abs } = Math;
const icons = ['sun', 'rain', 'leaf'];
const loading = $('startup'),
  canvas = $('game'),
  target = $('target'),
  meter = $('meter');
const buttons = [...meter.querySelectorAll('i')],
  keys = new Set();
const touch = matchMedia('(pointer:coarse)').matches;
let stationRight = 0,
  actionsLeft = Infinity;
function measure() {
  stationRight = $('station').getBoundingClientRect().right;
  actionsLeft = $('actions').getBoundingClientRect().left;
}
let V,
  F,
  g,
  paused = false,
  busy = true,
  drag = null,
  windFinger = null,
  last = 0,
  muted = false,
  activated = false;
const clips = {};
for (const [name, volume, loop] of [
  ['grove', 0.75, true],
  ['bell', 0.36, false],
  ['winder', 0.31, true],
]) {
  const sound = new Audio(asset(name + '.mp3'));
  sound.volume = volume;
  sound.loop = loop;
  clips[name] = sound;
}
function play(key, rewind = false) {
  if (!activated || muted || paused) return;
  const a = clips[key];
  if (rewind) a.currentTime = 0;
  if (a.paused || rewind) a.play().catch(() => {});
}
function unlock() {
  if (!activated) {
    activated = true;
    play('grove');
  }
}
function audioState() {
  if (muted || paused) Object.values(clips).forEach((a) => a.pause());
  else play('grove');
  $('speaker').setAttribute('href', muted ? '#muted' : '#sound');
  $('audio').setAttribute('aria-label', ($('audio').title = muted ? '开启声音' : '关闭声音'));
}
function toggleAudio() {
  muted = !muted;
  audioState();
}
$('audio').onclick = toggleAudio;

function toast(msg, seconds = 2.2) {
  g.message = msg;
  g.until = g.t + seconds;
}
function setObjective() {
  const txt = g.carry ? '送往医院' : '接上' + g.level.animal;
  target.setAttribute('aria-label', (target.title = txt));
  $('target-icon').setAttribute('href', g.carry ? '#flag' : '#heart');
}
function clearInput() {
  keys.clear();
  drag = null;
  windFinger = null;
  $('joystick').style.display = 'none';
  clips.winder.pause();
}
async function start(index = 0) {
  busy = true;
  clearInput();
  paused = false;
  $('shade').hidden = true;
  $('hud').hidden = true;
  loading.hidden = false;
  loading.style.opacity = 1;
  const level = levels[index];
  g = {
    stage: index,
    level,
    track: trail(level, index),
    car: fresh(level),
    t: 0,
    timer: 0,
    travel: 0,
    phase: 'driving',
    carry: false,
    message: '',
    until: 0,
    zoom: 1,
    waypoints: [],
    flat: false,
    low: false,
    rough: false,
    wind: false,
    skipHint: false,
  };
  await V.install(index);
  F.reset();
  $('number').textContent = '0' + (index + 1);
  $('location').textContent = level.name;
  $('weather-icon').setAttribute('href', '#' + icons[index]);
  setObjective();
  V.draw(g, 0, true);
  if (index === 1) toast('路面积水，慢一点转弯', 3.3);
  if (index === 2) toast('小熊比较重，上坡前记得上满发条', 3.4);
  $('hud').hidden = false;
  measure();
  updateHUD();
  loading.style.opacity = 0;
  const levelState = g;
  setTimeout(() => {
    if (g === levelState) {
      loading.hidden = true;
      canvas.focus({ preventScroll: true });
    }
  }, 430);
  if (index < 2) setTimeout(() => V.prepare(index + 1).catch(() => {}), 1200);
  busy = false;
  last = performance.now();
  window.ready = true;
  audioState();
}
function showMenu(complete = false) {
  if (busy) return;
  clearInput();
  paused = true;
  audioState();
  $('hud').hidden = true;
  const { stage, level, car } = g,
    lastStage = stage === 2;
  const stars = Math.max(1, 3 - Math.min(2, car.jolts));
  $('badge')
    .querySelector('use')
    .setAttribute('href', complete ? '#heart' : '#key');
  $('chapter').textContent = '0' + (stage + 1) + '  ·  ' + level.name;
  $('title').textContent = complete ? (lastStage ? '森林救援完成' : level.animal + '已平安到达') : '休息一下';
  const line = lastStage ? '小熊已平安到达红顶医院。' : '下一站 · ' + levels[(stage + 1) % 3].name;
  const help = touch
    ? '拖动屏幕驾驶，按住钥匙上发条。'
    : '方向键或 WASD 驾驶，Shift 慢行。\n按住空格上发条，也可以点按小路。';
  const objective = g.carry
    ? '送' + level.animal + '去红顶医院。'
    : '接上' + level.animal + '，再送到红顶医院。';
  const tip = ['草地更费劲，尽量沿小路开。', '积水容易打滑，转弯前减速。', '上坡耗力，南边的缓坡更好走。'][
    stage
  ];
  $('desc').textContent = complete
    ? line +
      '\n' +
      (car.jolts ? '途中颠簸 ' + car.jolts + ' 次，转弯可以再慢些。' : '一路平稳，乘客睡得很香。')
    : objective + '\n' + help + '\n' + tip;
  $('medals').replaceChildren();
  $('selector').replaceChildren();
  if (complete) {
    for (let j = 0; j < 3; j++)
      $('medals').insertAdjacentHTML(
        'beforeend',
        '<svg style="opacity:' + (j < stars ? 1 : 0.22) + '"><use href="#heart"/></svg>',
      );
  } else
    for (const [i, l] of levels.entries()) {
      let b = document.createElement('button');
      b.className = i === stage ? 'current' : '';
      b.setAttribute('aria-label', (b.title = '第' + (i + 1) + '关 · ' + l.name));
      b.innerHTML = '<svg><use href="#' + icons[i] + '"/></svg>';
      b.onclick = () => (i === stage ? resume() : start(i));
      $('selector').append(b);
    }
  $('continue').textContent = complete ? (lastStage ? '再跑一轮' : '前往下一站') : '继续驾驶';
  $('continue').onclick = complete ? () => start((stage + 1) % 3) : resume;
  $('restart').textContent = complete ? '再玩本关' : '重新开始本关';
  $('restart').onclick = () => start(stage);
  $('shade').hidden = false;
  $('continue').focus({ preventScroll: true });
}
function resume() {
  if (g.phase === 'done') return;
  paused = false;
  last = performance.now();
  $('shade').hidden = true;
  $('hud').hidden = false;
  measure();
  canvas.focus({ preventScroll: true });
  audioState();
}
function togglePause() {
  if (!busy) {
    if (paused) resume();
    else showMenu();
  }
}
$('pause-button').onclick = togglePause;
$('shade').addEventListener('pointerdown', (e) => {
  if (e.target === $('shade')) resume();
});
window.addEventListener('blur', clearInput);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !busy && !paused) showMenu();
});
window.addEventListener('resize', () => {
  if (!V || !F) return;
  V.resize();
  F.resize();
  if (!paused) measure();
  if (!busy) {
    V.draw(g, 0, true);
    F.draw(g, 0);
    updateHUD();
  }
});
const drivingKeys = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ShiftLeft',
  'ShiftRight',
  'Space',
]);
const down = (...codes) => codes.some((k) => keys.has(k));
window.addEventListener('keydown', (e) => {
  unlock();
  if (e.metaKey || e.ctrlKey || e.altKey || busy) return;
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    e.preventDefault();
    togglePause();
    return;
  }
  if (e.code === 'KeyM' && !e.repeat) {
    toggleAudio();
    return;
  }
  if (paused) return;
  if (e.code === 'KeyC' && !e.repeat) {
    g.zoom = g.zoom === 1 ? 0.8 : 1;
    return;
  }
  if (drivingKeys.has(e.code)) {
    e.preventDefault();
    keys.add(e.code);
    if (e.code !== 'Space' && !e.code.includes('Shift')) {
      g.waypoints = [];
      g.skipHint = true;
    }
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
function plot(x, z) {
  if (paused || busy || g.phase !== 'driving') return;
  g.waypoints = g.track.route(g.car.x, g.car.z, x, z);
  g.skipHint = true;
}
function goal() {
  return g.carry ? g.level.droppoint : g.level.patient;
}
target.onclick = () => plot(...goal());
window.addEventListener('pointerdown', unlock, true);
meter.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  meter.setPointerCapture(e.pointerId);
  windFinger = e.pointerId;
});
canvas.addEventListener('pointerdown', (e) => {
  if (paused || busy || e.button !== 0 || drag) return;
  e.preventDefault();
  canvas.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, mx: 0, my: 0, moved: false };
  g.waypoints = [];
});
canvas.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  drag.mx = e.clientX - drag.x;
  drag.my = e.clientY - drag.y;
  const r = hypot(drag.mx, drag.my);
  if (r > 8) drag.moved = true;
  if (drag.moved) {
    const s = $('joystick'),
      k = Math.min(1, 38 / Math.max(0.1, r));
    Object.assign(s.style, { display: 'block', left: drag.x + 'px', top: drag.y + 'px' });
    s.firstElementChild.style.transform = 'translate(' + drag.mx * k + 'px,' + drag.my * k + 'px)';
    g.skipHint = true;
  }
});
function release(e) {
  if (e.pointerId === windFinger) windFinger = null;
  if (drag?.id !== e.pointerId) return;
  if (e.type === 'pointerup' && !drag.moved && !busy && !paused) {
    const [gx, gz] = goal(),
      [px, py] = V.screen(gx, gz, g.track.height(gx, gz) + 1.23);
    const [hx, hz] = g.level.home,
      [ux, uy] = V.screen(hx, hz, rise(g.stage, hx, hz) + 1.97);
    if (
      hypot(e.clientX - px, e.clientY - py) < V.cam.scale * 1.43 ||
      (g.carry && hypot(e.clientX - ux, e.clientY - uy) < V.cam.scale * 2.7)
    )
      plot(gx, gz);
    else plot(...V.groundPoint(e.clientX, e.clientY));
  }
  drag = null;
  $('joystick').style.display = 'none';
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
canvas.oncontextmenu = (e) => e.preventDefault();
function input() {
  const wind = down('Space') || windFinger != null,
    slow = down('ShiftLeft', 'ShiftRight');
  let x = +down('ArrowRight', 'KeyD') - down('ArrowLeft', 'KeyA');
  let z = +down('ArrowDown', 'KeyS') - down('ArrowUp', 'KeyW');
  let force = 1;
  if (drag?.moved) {
    x = drag.mx;
    z = drag.my / S;
    force = clamp((hypot(drag.mx, drag.my) - 4) / 44);
  } else if (g.waypoints.length) {
    const a = g.car,
      dist = ([u, v]) => hypot(u - a.x, v - a.z);
    while (g.waypoints.length > 1 && dist(g.waypoints[0]) < 1.1) g.waypoints.shift();
    const d = dist(g.waypoints[0]);
    if (d < 0.285 || a.blocked > 1.25) {
      g.waypoints = [];
    } else {
      x = g.waypoints[0][0] - a.x;
      z = g.waypoints[0][1] - a.z;
      force = clamp(d, 0.265, 1);
    }
  }
  return { x, z, wind, force, slow: slow || (drag?.moved && force < 0.55) };
}
function change(phase) {
  g.phase = phase;
  g.timer = 0;
  g.waypoints = [];
  const a = g.car;
  a.speed = a.vx = a.vz = a.turn = a.lean = a.pitch = a.wind = 0;
  g.wind = false;
  clips.winder.pause();
}
function tick(dt) {
  const a = g.car;
  g.t += dt;
  g.timer += dt;
  if (g.phase === 'loading') {
    if (g.timer > 0.88) {
      change('driving');
      toast('已接上' + g.level.animal + '，送往红顶医院', 1.95);
    }
    return;
  }
  if (g.phase === 'delivering') {
    const [x, z, yaw, nx, nz, heading] = g.park;
    const u = clamp(g.timer / 0.89),
      f = 1 - (1 - u) ** 2;
    const oldX = a.x,
      oldZ = a.z;
    a.x = mix(x, nx, f);
    a.z = mix(z, nz, f);
    a.yaw = yaw + delta(heading - yaw) * f;
    a.distance += hypot(a.x - oldX, a.z - oldZ);
    a.ground = g.track.surface(a.x, a.z);
    if (g.timer > 1.52 && !g.celebrate) {
      g.celebrate = true;
      const [dx, dz] = g.level.droppoint;
      F.burst(dx, dz, g.track.height(dx, dz) + 1.56, true);
      play('bell', true);
    }
    if (g.timer > 2.65) {
      change('done');
      showMenu(true);
    }
    return;
  }
  if (g.phase !== 'driving') return;
  const current = input();
  const event = advance(a, g.track, g.stage, g.carry, current, dt);
  g.travel = a.distance;
  if (current.wind && !g.wind) play('winder', true);
  if (!current.wind || a.charge > 0.998) clips.winder.pause();
  if (current.wind && a.charge >= 0.998 && !g.full) {
    toast('发条已上满', 0.95);
    g.full = true;
  }
  if (a.charge < 0.95) g.full = false;
  g.wind = current.wind;
  if (g.wind && a.charge > 0.997) a.wind = 0;
  if (event === 'bump') toast('有点颠，转弯前慢下来', 1.38);
  if (
    a.charge < 0.22 &&
    !g.low &&
    g.phase === 'driving' &&
    (!g.carry || hypot(a.x - g.level.droppoint[0], a.z - g.level.droppoint[1]) > 1.98)
  ) {
    g.low = true;
    toast(touch ? '按住左下角的钥匙上发条' : '按住空格，给车上发条', 2.65);
  }
  if (a.charge > 0.51) g.low = false;
  if (a.ground.grass > 0.6 && !g.rough && g.travel > 1) {
    g.rough = true;
    toast('草地费力，沿小路走更省发条', 1.64);
  }
  const [x, z] = goal();
  if (hypot(a.x - x, a.z - z) < (g.carry ? 1.28 : 1.79)) {
    if (g.carry) {
      change('delivering');
      const parking = [
        [8.57, 0.813, 1.18],
        [-10.63, 4.658, -1.38],
        [10.42, -2.91, 1.14],
      ][g.stage];
      g.park = [a.x, a.z, a.yaw, ...parking];
      g.until = 0;
    } else {
      g.carry = true;
      change('loading');
      setObjective();
      g.until = 0;
      F.burst(x, z, g.track.height(x, z) + 1.28, false);
      play('bell', true);
    }
  }
}
function updateHUD() {
  const a = g.car,
    v = V.cam;
  const hint = g.skipHint || g.stage !== 0 || g.travel > 1 || g.wind;
  $('hint').style.opacity = $('touch-hint').style.opacity = hint ? 0 : 1;
  const count = Math.ceil(a.charge * 8);
  buttons.forEach((b, i) => b.classList.toggle('used', i >= count));
  meter.classList.toggle('low', a.charge <= 0.22);
  meter.classList.toggle('winding', g.wind && a.charge < 0.998);
  const [, vanY] = V.screen(a.x, a.z, g.track.height(a.x, a.z) + 1.36);
  $('toast').classList.toggle('above', v.height < 550 || vanY > v.height * 0.65);
  const msg =
    a.empty && !g.wind
      ? touch
        ? '按住左下角的钥匙上发条'
        : '按住空格，给车上发条'
      : g.t < g.until
        ? g.message
        : '';
  if ($('toast').textContent !== msg) $('toast').textContent = msg;
  $('toast').classList.toggle('active', !!msg);
  target.hidden = g.phase !== 'driving';
  if (!target.hidden) {
    let [px, pz] = goal();
    const [sx, sy] = V.screen(
      px,
      pz,
      g.track.height(px, pz) + (g.carry ? 1.32 : [3.42, 3.19, 2.96][g.stage]),
    );
    const topInset =
      sx < stationRight + 32 || sx > actionsLeft - 32 ? (v.width < 590 || v.height < 540 ? 116 : 158) : 65;
    const x = clamp(sx, 36, v.width - 36),
      y = clamp(sy, topInset, v.height - 74);
    const away = abs(x - sx) + abs(y - sy) > 1;
    target.classList.toggle('away', away);
    let ty = y + (away ? 0 : sin(g.t * 2.7) * 4);
    let tx = x;
    if (away) {
      ty = clamp(ty, Math.min(v.height * 0.26, 110), v.height - 92);
      if (sy > 0 && sy < topInset && sx > 0 && sx < v.width) {
        tx = clamp(sx + (sx > v.width * 0.5 ? -1 : 1) * Math.max(65, 1.22 * v.scale), 38, v.width - 38);
      }
      target.style.setProperty('--angle', atan2(tx - sx, sy - ty) + 'rad');
    }
    target.style.top = ty + 'px';
    target.style.left = tx + 'px';
  }
}
function frame(ms) {
  let dt = clamp((ms - last) / 1000, 0, 0.083);
  last = ms;
  if (!busy && !paused) {
    let rest = dt;
    while (rest > 1e-6 && !paused) {
      const step = Math.min(1 / 90, rest);
      tick(step);
      rest -= step;
    }
    V.draw(g, dt);
    F.draw(g, dt);
    updateHUD();
  }
  requestAnimationFrame(frame);
}
async function boot() {
  V = view(canvas, asset);
  F = effects($('fx'), V);
  const selected = new URLSearchParams(location.search).get('level');
  const initialLevel = Number(selected) - 1;
  await start(Number.isInteger(initialLevel) && levels[initialLevel] ? initialLevel : 0);
  if (__CHECK__)
    window.__play = {
      get state() {
        return g;
      },
      view: V,
      start,
      plot,
      advance: (t) => {
        for (let i = 0; i < t * 90 && !paused; i++) tick(1 / 90);
      },
      get paused() {
        return paused;
      },
    };
  requestAnimationFrame(frame);
}
boot().catch((err) => {
  console.error(err);
  loading.querySelector('p').textContent = '林地加载失败，请用支持 WebGL 2 的新版 Chrome 或 Safari 打开。';
});
