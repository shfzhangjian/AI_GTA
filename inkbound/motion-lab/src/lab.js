import { create } from './studio.js';
import { run, videoTrack, clamp, strides, hz, length, tip, skinPoints } from './motion.js';
import { unlock, cue, silence } from './foley.js';
import { capture } from './mocap.js';
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const icons = {
  split: 'M3 4h18v16H3zM12 4v16',
  expand: 'M8 4H4v4m0 8v4h4m8 0h4v-4m0-8V4h-4',
  upload: 'M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
  audio: 'M3 9h4l5-4v14l-5-4H3zM15.5 8a5 5 0 010 8M18 5a9 9 0 010 14',
  spark: 'm10 3 2.3 6.7L19 12l-6.7 2.3L10 21l-2.3-6.7L1 12l6.7-2.3zM19 2v5m-2.5-2.5h5M20 16v4m-2-2h4',
  scope: 'M12 4a8 8 0 1 1-.01 0M12 2v5m0 10v5M2 12h5m10 0h5m-10-1a1 1 0 1 0 .001 0',
  bone: 'M12 2a2 2 0 1 1-.01 0M5 7l7 2 7-2M12 6v8M4 12l1-5m14 0 1 5M12 14l-4 2-2 6m6-8 4 2 2 6',
  camera: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  frame: 'M3 8V4h5m8 0h5v4M3 16v4h5m13-4v4h-5M7 12h10',
  orbit: 'M15 6a6 6 0 1 1-6 0M4 10c-8 9 21 9 17 1m-3-1 3 1 1-3',
  reset: 'M4 5v5h5M4 10a8 8 0 1 1 1 7',
  prev: 'M6 5v14M18 5 8 12l10 7z',
  next: 'M18 5v14M6 5l10 7-10 7z',
  play: 'M6 4v16l13-8z',
  pause: 'M6 4h4v16H6zm8 0h4v16h-4z',
  loop: 'M4 12V9a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M20 12v3a3 3 0 0 1-3 3H5m3-3-3 3 3 3',
};
function icon(e, k) {
  e.innerHTML =
    '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85" fill="' +
    (['play', 'pause', 'next', 'prev'].includes(k) ? 'currentColor' : 'none') +
    '"><path d="' +
    icons[k] +
    '"/></svg>';
}
for (const i of all('[data-i]')) icon(i, i.dataset.i);
function show(e, yes) {
  e.hidden = !yes;
}
const toggle = (e, yes) => {
  e.classList.toggle('on', yes);
  e.setAttribute('aria-pressed', yes);
};
const active = (key, v) => all('[data-' + key + ']').forEach((b) => toggle(b, b.dataset[key] == v));
let timer;
function message(text, duration = 2100) {
  clearTimeout(timer);
  $('#toast').textContent = text;
  $('#toast').classList.add('active');
  if (duration) timer = setTimeout(() => $('#toast').classList.remove('active'), duration);
}
const canvas = $('#scene');
let studio;
try {
  studio = create(canvas);
} catch (err) {
  message('无法载入三维场景。请使用支持 WebGL 2 的 Chrome 或 Edge。', 0);
  throw err;
}
const counts = studio.counts,
  original = [run(0), run(1)];
let inBattle = false;
const state = {
  mode: 1,
  t: 1.46,
  clip: 'all',
  speed: 1,
  playing: true,
  loop: true,
  audio: false,
  analysis: false,
  manual: false,
  zoom: 1,
  camera: 'film',
  inspect: false,
  fx: true,
  spin: 0.26,
  external: false,
  yaw: 0.28,
  elev: 0.135,
};
const ranges = { all: [0, length], walk: [0, 1.51], punch: [1.51, 2.82], kick: [2.82, 4.84] };
let seq = original,
  video = null,
  events = [],
  dirty = true,
  start = 0,
  end = length;
const support = (record, start, end, side) => {
  const points = record.list.filter((p) => p.t >= start && p.t <= end).map((p) => p.pos['foot' + side]);
  let diff = 0;
  for (let i = 0; i < points.length; i++)
    for (let j = 0; j < i; j++) {
      diff = Math.max(diff, Math.hypot(points[i].x - points[j].x, points[i].z - points[j].z));
    }
  return diff * 100;
};
for (const s of original) s.drift = support(s, 3.38, 4.27, 'R');
const fmt = (t) => t.toFixed(2);
function sound(id) {
  const list = seq[id].events;
  const cues = state.external
    ? []
    : [
        ...strides.flatMap(([t], i) => [
          [t - 0.028, 'step', i === 2 ? 0.98 : 0.76, i % 2 ? 0.96 : 1.03],
          [t - 0.277, 'servo', 0.28, i % 2 ? 1.23 : 1.06],
        ]),
        [1.71, 'servo', 0.57, 0.9],
        [2.32, 'servo', 0.49, 1.1],
        [3.285, 'servo', 0.74, 0.85],
        [3.995, 'servo', 0.46, 0.93],
        [4.412, 'step', 1, 0.89],
        ...list.flatMap(({ move, t }) => [
          [t - 0.1, 'sweep', move === 'kick' ? 1 : 0.81, move === 'kick' ? 0.95 : 1.14],
          [t, move === 'kick' ? 'heavy' : 'hit', 1, 1],
        ]),
      ];
  return cues.sort((a, b) => a[0] - b[0]);
}
function setup() {
  const ext = state.external;
  seq = ext ? video : original;
  const main = state.mode === 0 ? 0 : 1;
  events = sound(main);
  const double = state.mode === 2;
  document.body.classList.toggle('both', double);
  document.body.classList.toggle('stacked', double && canvas.clientWidth < canvas.clientHeight);
  show($('#left'), state.mode !== 1);
  show($('#right'), state.mode !== 0);
  $('#left .tag span').textContent = ext ? '视频重定向' : '原版动作';
  $('#right .tag span').textContent = ext ? '支撑脚锁定' : '动力学重构';
  active('clip', state.clip);
  active('mode', state.mode);
  active('camera', state.manual ? 'manual' : state.camera);
  active('speed', state.speed);
  for (const id of ['fx', 'loop', 'audio', 'analysis']) toggle($('#' + id), state[id]);
  toggle($('#bones'), state.inspect);
  icon($('#audio i'), state.audio ? 'audio' : 'mute');
  $('#audio').title = state.audio ? '关闭声音' : '开启声音';
  $('#audio').setAttribute('aria-label', $('#audio').title);
  [start, end] = ranges[state.clip];
  state.t = clamp(state.t, start, end);
  $('#end').textContent = fmt(end - start) + ' s';
  const track = $('#marks');
  track.replaceChildren();
  for (let i = 0; i <= 80; i++) {
    const line = document.createElement('i');
    line.style.left = i * 1.25 + '%';
    line.style.height = (i % 5 ? 3 : 6) + 'px';
    track.appendChild(line);
  }
  for (const e of seq[main].events) {
    if (e.t < start || e.t > end) continue;
    const line = document.createElement('i');
    line.className = 'event';
    line.style.left = ((e.t - start) / (end - start)) * 100 + '%';
    line.textContent = e.move === 'kick' ? '前蹬' : '冲拳';
    line.title = '定位命中帧';
    line.onclick = () => seek(e.t);
    track.appendChild(line);
  }
  playing(state.playing);
  dirty = true;
}
function playing(play) {
  if (play && state.t >= end) state.t = start;
  state.playing = play;
  if (!play) silence();
  icon($('#play i'), play ? 'pause' : 'play');
  dirty = true;
}
function seek(t) {
  playing(false);
  state.t = clamp(t, start, end);
  draw();
}
function setClip(k) {
  state.clip = k;
  state.external = k === 'video';
  state.t = ranges[k][0];
  state.playing = true;
  if (state.camera === 'turn') state.camera = 'film';
  silence();
  setup();
}
function measure(p, s) {
  const foot = (k) => Math.min(...skinPoints(p, k).map((a) => a.y));
  const support =
    ['L', 'R']
      .filter((k) => foot(k) < 0.017)
      .map((k) => (k === 'L' ? '左' : '右'))
      .join(' + ') || '腾空';
  const event = s.events.filter((e) => e.t <= state.t && e.t >= start).at(-1);
  const rows = [
    ['重心高度', Math.round(p.com.y * 100) + ' cm'],
    ['支撑脚', support],
  ];
  if (!state.external)
    rows.push(
      ['前蹬支撑脚漂移', s.drift.toFixed(1) + ' cm'],
      ['估算冲量', event ? event.impulse.toFixed(1) + ' N·s' : '—'],
      ['靶体倾角', ((Math.abs(p.theta) * 180) / Math.PI).toFixed(1) + '°'],
    );
  if (state.mode === 2 && !state.external)
    return (
      '<div><em>' +
      s.drift.toFixed(1) +
      ' cm</em>支撑脚漂移</div><div><em>' +
      (event ? event.impulse.toFixed(1) + ' N·s' : '—') +
      '</em>估算冲量</div>'
    );
  return (
    '<b>' +
    counts.bones +
    ' 骨 · ' +
    counts.triangles.toLocaleString('en-US') +
    ' 面</b>' +
    rows.map(([k, v]) => '<div><em>' + v + '</em>' + k + '</div>').join('')
  );
}
function draw() {
  const t = state.t,
    ps = studio.draw(seq, t, state.mode, state);
  const u = clamp((t - start) / (end - start));
  $('#seek').value = u;
  $('.scrub').style.setProperty('--p', u * 100 + '%');
  $('#current').textContent = fmt(t - start);
  const ev = seq[state.mode === 0 ? 0 : 1].events.find((e) => t >= e.t && t - e.t < 0.32);
  $('#hitlabel').textContent =
    ev && state.camera !== 'turn' && state.mode !== 2
      ? (ev.move === 'kick' ? '前蹬' : '冲拳') + '  /  命中'
      : '';
  for (let i = 0; i < 2; i++) {
    const e = $(i ? '#right .stats' : '#left .stats');
    if (state.mode === 1 - i) continue;
    const text = state.analysis ? measure(ps[state.mode === 2 ? i : 0], seq[i]) : '';
    if (e.innerHTML !== text) e.innerHTML = text;
  }
  dirty = false;
}
let last = performance.now();
function tick(now) {
  const dt = clamp((now - last) * 0.001, 0, 0.075);
  last = now;
  if (!document.hidden && !inBattle) {
    if (state.playing) {
      const prev = state.t;
      state.t += dt * state.speed;
      for (const [at, id, g, r] of events)
        if (state.audio && state.camera !== 'turn' && at > prev && at <= state.t && at <= end)
          cue(id, g, r * Math.pow(state.speed, 0.245));
      if (state.t > end) {
        if (state.loop) state.t = start + (state.t - end);
        else {
          state.t = end;
          playing(false);
        }
      }
      dirty = true;
    }
    if (state.camera === 'turn' && !state.manual) {
      state.spin += dt * 0.71;
      dirty = true;
    }
    if (dirty) draw();
  }
  requestAnimationFrame(tick);
}
function bind(id, fn) {
  $('#' + id).onclick = fn;
}
bind('play', () => playing(!state.playing));
bind('prev', () => seek(state.t - 1 / 60));
bind('next', () => seek(state.t + 1 / 60));
bind('reset', () => {
  state.zoom = 1;
  state.manual = false;
  state.camera = 'film';
  setup();
});
bind('fullscreen', async () => {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  } catch {
    message('当前窗口不支持全屏');
  }
});
bind('audio', async () => {
  if (state.audio) {
    state.audio = false;
    silence();
  } else {
    state.audio = await unlock();
    if (!state.audio) message('浏览器未能启动音频');
    else if (!state.playing) playing(true);
  }
  setup();
});
for (const id of ['analysis', 'bones', 'fx', 'loop'])
  bind(id, () => {
    const k = id === 'bones' ? 'inspect' : id;
    state[k] = !state[k];
    setup();
    if (state[k] && k === 'inspect') message('青色为左侧，橙色为右侧。金线标记重心和击打轨迹。', 3100);
    if (state[k] && k === 'analysis' && !state.external)
      message('支撑脚漂移取前蹬期间右踝的最大水平位移，冲量为模型估算。', 3700);
  });
for (const b of all('[data-camera]'))
  b.onclick = () => {
    state.camera = b.dataset.camera;
    state.spin = 0.26;
    state.manual = false;
    state.zoom = 1;
    setup();
  };
for (const b of all('[data-mode]'))
  b.onclick = () => {
    if (inBattle) closeBattle();
    state.mode = +b.dataset.mode;
    setup();
  };
for (const b of all('[data-speed]'))
  b.onclick = () => {
    state.speed = +b.dataset.speed;
    setup();
  };
for (const b of all('[data-clip]')) b.onclick = () => setClip(b.dataset.clip);
$('#seek').oninput = (e) => seek(mixTime(+e.target.value));
const mixTime = (t) => start + (end - start) * t;
window.addEventListener('keydown', (e) => {
  if (inBattle || $('#guide').open || e.altKey || e.ctrlKey || e.metaKey) return;
  const k = e.code,
    fn = {
      KeyA: '[data-mode="0"]',
      KeyB: '[data-mode="1"]',
      KeyC: '[data-mode="2"]',
      KeyS: '#bones',
      KeyM: '#audio',
      Space: '#play',
      ArrowLeft: '#prev',
      ArrowRight: '#next',
      KeyR: '#reset',
    }[k];
  if (!fn) return;
  e.preventDefault();
  if (e.repeat && !k.startsWith('Arrow')) return;
  $(fn).click();
});
let drag;
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = {
    x: e.clientX,
    y: e.clientY,
    a: state.manual ? state.yaw : state.camera === 'turn' ? state.spin : state.camera === 'side' ? 0 : 0.27,
    b: state.manual ? state.elev : 0.13,
  };
};
canvas.onpointermove = (e) => {
  if (!drag) return;
  state.yaw = drag.a - (e.clientX - drag.x) * 0.009;
  state.elev = clamp(drag.b + (e.clientY - drag.y) * 0.007, -0.037, 1.17);
  state.manual = true;
  active('camera', 'manual');
  dirty = true;
};
canvas.onpointerup = canvas.onpointercancel = () => (drag = null);
canvas.ondblclick = () => $('#reset').click();
canvas.onwheel = (e) => {
  e.preventDefault();
  state.zoom = clamp(state.zoom * Math.exp(e.deltaY * 0.001), 0.49, 1.64);
  dirty = true;
};
bind('import', () => $('#guide').showModal());
$('#guide .close').onclick = () => $('#guide').close();
bind('pick', () => {
  $('#guide').close();
  $('#file').click();
});
$('#file').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = '';
  playing(false);
  $('#import').disabled = true;
  message('载入本地动捕模型…', 0);
  try {
    const data = await capture(f, (u) => message('正在本机提取动作  ' + Math.round(100 * u) + '%', 0));
    video = [videoTrack(data, false), videoTrack(data, true)];
    ranges.video = [0, Math.min(data.duration, (video[0].list.length - 1) / hz)];
    show($('[data-clip=video]'), true);
    setClip('video');
    message('动作已载入 · 按 A / B 比较脚步锁定');
  } catch (e) {
    message(e.message, 5400);
  } finally {
    $('#import').disabled = false;
  }
};
document.addEventListener('visibilitychange', () => {
  last = performance.now();
  if (document.hidden) silence();
});
window.addEventListener('resize', setup);
setup();
draw();
if (new URLSearchParams(location.search).has('capture')) {
  window.lab = {
    frame: (t, opts = {}) => {
      Object.assign(state, opts);
      state.t = t;
      state.playing = false;
      setup();
      draw();
    },
    sound,
    counts,
    stats: seq.map((s) => [s.events, s.drift]),
    state,
    studio,
  };
} else requestAnimationFrame(tick);

const arena = $('#arena'),
  battle = $('#battle');
let speed = 1,
  paused = false,
  lastScene = ['troupe'],
  wasPlaying = false;
function send(op, arg) {
  return arena.contentWindow?.forgeScene?.(op, arg);
}
function reviewRate(rate) {
  paused = rate === 0;
  if (!paused) speed = rate;
  for (const b of all('[data-rate]')) b.classList.toggle('on', +b.dataset.rate === rate);
  $('#freeze').textContent = paused ? '继续' : '暂停';
  send('rate', rate);
  arena.focus();
}
function launch(scene, arg) {
  lastScene = [scene, arg];
  $('#metal').hidden = scene === 'troupe' || scene === 'overhead';
  for (const b of all('[data-scene]')) b.classList.toggle('on', b.dataset.scene === scene);
  $('#bosses').value = scene === 'boss' ? String(arg) : '';
  if (!send(scene, arg)) return false;
  reviewRate(speed);
  return true;
}
function closeBattle() {
  inBattle = false;
  arena.srcdoc = '<!doctype html><title>待机</title>';
  document.body.classList.remove('inbattle');
  $('#warroom').hidden = true;
  battle.classList.remove('on');
  playing(wasPlaying);
  window.dispatchEvent(new Event('resize'));
}
function openBattle() {
  if (inBattle) {
    arena.focus();
    return;
  }
  inBattle = true;
  wasPlaying = state.playing;
  playing(false);
  document.body.classList.add('inbattle');
  $('#warroom').hidden = false;
  active('mode', -1);
  battle.classList.add('on');
  const code = $('#gameFile').textContent.trim();
  if (code) arena.srcdoc = new TextDecoder().decode(Uint8Array.from(atob(code), (c) => c.charCodeAt(0)));
  else {
    arena.removeAttribute('srcdoc');
    arena.src = '../index.html';
  }
  const start = performance.now();
  const tryStart = () => {
    if (!inBattle || launch(...lastScene)) return;
    if (performance.now() - start < 30000) setTimeout(tryStart, 40);
  };
  tryStart();
}
battle.onclick = openBattle;
for (const b of all('[data-scene]')) b.onclick = () => launch(b.dataset.scene);
$('#bosses').onchange = (e) => launch('boss', Number(e.target.value));
for (const b of all('[data-rate]')) b.onclick = () => reviewRate(+b.dataset.rate);
$('#freeze').onclick = () => reviewRate(paused ? speed : 0);
$('#single').onclick = () => {
  if (!paused) reviewRate(0);
  send('step');
  arena.focus();
};
$('#repeat').onclick = () => launch(...lastScene);
$('#metal').onclick = () => {
  send('forge');
  if (paused) send('step');
  arena.focus();
};
if (location.hash === '#battle') openBattle();
