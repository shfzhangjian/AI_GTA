import { worldThemes, loadArt, defaultLook, petNames, animals, palettes, clamp } from './assets.js';
import { Stage } from './stage.js';
import { songs, Music } from './music.js';
import { icon, logo } from './ui.js';
import { Run, maxLife } from './game.js';
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const music = new Music(),
  storageKey = 'melody-hop.v1';
const cfg = {
  theme: 0,
  music: 0,
  pet: 0,
  looks: animals.map(defaultLook),
  scores: [0, 0, 0],
  muted: false,
  volume: 0.72,
  effects: 0.85,
};
try {
  const p = JSON.parse(localStorage.getItem(storageKey));
  if (p?.looks?.length === 3 && p.scores?.length === 3 && songs[p.music] && worldThemes[p.theme] && animals[p.pet])
    Object.assign(cfg, p);
} catch {}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cfg));
  } catch {}
}
let stage,
  screen = 'home',
  last = 0,
  time = 0,
  race,
  dialog = '',
  preview = -1,
  look,
  drafts,
  petId,
  until = 0,
  spin = null,
  swipe = null;
const sheet = $('.modal'),
  home = $('#home'),
  raceUI = $('#race'),
  layer = $('#overlay');
const fmt = (n) => Math.round(n).toLocaleString('en-US');
function audio() {
  music.setVolume(cfg.muted ? 0 : cfg.volume, cfg.muted ? 0 : cfg.effects);
  $('#mute').innerHTML = icon(cfg.muted ? 'silent' : 'sound');
  $('#mute').ariaLabel = cfg.muted ? '开启声音' : '静音';
}
function paint() {
  for (const key of ['theme', 'music', 'pet']) {
    const id = cfg[key];
    $('.choice.' + key + ' img').src = stage.icons.icon(key, id, key === 'pet' ? cfg.looks[id] : undefined);
    $('.choice.' + key + ' strong').textContent = [
      worldThemes[cfg.theme].title,
      songs[cfg.music].title,
      petNames[cfg.pet],
    ][['theme', 'music', 'pet'].indexOf(key)];
  }
  audio();
  $('#best').textContent = fmt(Math.max(...cfg.scores));
}
function close() {
  if (preview !== -1) {
    music.stop();
    preview = -1;
  }
  if (stage.icons.pet) stage.icons.closePreview();
  const was = dialog;
  dialog = '';
  layer.hidden = true;
  sheet.innerHTML = '';
  home.inert = false;
  raceUI.inert = false;
  if (screen === 'home')
    $('.top [data-action="' + was + '"], .dock [data-action="' + was + '"]')?.focus({ preventScroll: true });
}
function panel(id, title, content, canClose = true) {
  dialog = id;
  home.inert = true;
  raceUI.inert = true;
  sheet.className = 'modal ' + id + '-panel';
  sheet.innerHTML =
    '<header><h1 id="heading">' +
    title +
    '</h1>' +
    (canClose
      ? '<button class="circle" data-action="close" aria-label="关闭">' + icon('close') + '</button>'
      : '') +
    '</header>' +
    content;
  layer.hidden = false;
  sheet.scrollTop = 0;
  (sheet.querySelector(canClose ? 'header button' : 'footer .gold') || sheet.querySelector('button'))?.focus({
    preventScroll: true,
  });
}
const check = '<i class="selected">' + icon('tick') + '</i>';
const picture = (key, i, l) => '<img alt="" src="' + stage.icons.icon(key, i, l) + '">';
const songTime = (s) => {
  const t = Math.round((60 * s.beats) / s.bpm);
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
};
function scenes() {
  panel(
    'theme',
    '选择场景',
    '<div class="themes">' +
      worldThemes
        .map(
          (w, i) =>
            '<button class="tile ' +
            (cfg.theme === i ? 'active' : '') +
            '" data-action="selectTheme" data-id="' +
            i +
            '" style="--tile:' +
            w.sky[1] +
            '">' +
            picture('theme', i) +
            w.title +
            (i === cfg.theme ? check : '') +
            '</button>',
        )
        .join('') +
      '</div>',
  );
}
function tracks() {
  panel(
    'music',
    '选择音乐',
    '<div class="tracks">' +
      songs
        .map(
          (s, i) =>
            '<div class="track ' +
            (i === cfg.music ? 'active' : '') +
            '"><button data-action="selectMusic" data-id="' +
            i +
            '">' +
            picture('music', i) +
            '<span>' +
            s.title +
            '<small>' +
            s.bpm +
            ' BPM　' +
            songTime(s) +
            '</small></span>' +
            (i === cfg.music ? check : '') +
            '</button><button class="listen" data-action="preview" data-id="' +
            i +
            '">' +
            icon('play') +
            '试听</button></div>',
        )
        .join('') +
      '</div>',
  );
}
function chooseAnimal(id) {
  petId = id;
  look = drafts[id];
  $$('.faces button').forEach((el, i) => el.classList.toggle('active', i === id));
  stage.icons.showPreview(id, look, $('#turn'));
  syncLook();
}
function syncLook() {
  for (const k of ['head', 'eyes', 'ears']) $('#' + k).value = look[k] * 100;
  $$('.swatches button').forEach((el) => el.classList.toggle('on', look[el.dataset.key] === +el.dataset.id));
  $('#headset').ariaPressed = String(look.accessory);
  $('#headset').textContent = look.accessory ? '已佩戴' : '未佩戴';
  stage.icons.pet.apply(look);
}
function closet() {
  drafts = cfg.looks.map((l) => ({ ...l }));
  const row = (k, label, body) => '<div class="edit-row"><span>' + label + '</span>' + body + '</div>';
  const sizes = [
    ['head', '脸型', 86, 113],
    ['eyes', '眼睛', 75, 128],
    ['ears', '耳朵', 67, 119],
  ]
    .map(([k, txt, min, max]) =>
      row(
        k,
        txt,
        '<input type="range" aria-label="' +
          txt +
          '" id="' +
          k +
          '" data-look="' +
          k +
          '" min="' +
          min +
          '" max="' +
          max +
          '">',
      ),
    )
    .join('');
  const colors = [
    ['fur', '毛色'],
    ['cloth', '上衣'],
    ['phones', '耳机'],
  ]
    .map(([k, label]) =>
      row(
        k,
        label,
        '<div class="swatches">' +
          palettes[k]
            .map(
              (v, i) =>
                '<button aria-label="' +
                label +
                '配色 ' +
                (i + 1) +
                '" data-action="paint" data-key="' +
                k +
                '" data-id="' +
                i +
                '" style="background:' +
                v +
                '">' +
                icon('tick') +
                '</button>',
            )
            .join('') +
          '</div>',
      ),
    )
    .join('');
  panel(
    'pet',
    '我的角色',
    '<div class="faces">' +
      petNames
        .map(
          (n, i) =>
            '<button data-action="animal" data-id="' +
            i +
            '">' +
            picture('pet', i, cfg.looks[i]) +
            n +
            '</button>',
        )
        .join('') +
      '</div><div class="closet"><div class="model"><div id="turn" aria-label="拖动旋转角色"></div><small>拖动旋转</small></div><div class="tuning">' +
      sizes +
      colors +
      row('佩戴', '耳机开关', '<button id="headset" data-action="headset"></button>') +
      '</div></div><footer><button class="soft" data-action="resetLook">' +
      icon('reset') +
      '还原</button><button class="gold" data-action="saveLook">' +
      icon('tick') +
      '选好啦</button></footer>',
  );
  chooseAnimal(cfg.pet);
}
function scores() {
  panel(
    'scores',
    '最高分',
    '<div class="scores">' +
      songs
        .map(
          (s, i) =>
            '<div>' + picture('music', i) + '<span>' + s.title + '</span><b>' + fmt(cfg.scores[i]) + '</b></div>',
        )
        .join('') +
      '</div>',
  );
}
function help() {
  panel(
    'help',
    '怎么玩',
    '<div class="instructions"><p><b>左右换道</b>　按 ← → 或 A D，也可以左右滑动。</p><p><b>跳过障碍</b>　按空格、↑ 或 W，触屏上滑或轻点。看准红色横杆提前起跳。</p><p><b>跟着旋律收集</b>　星星加分，棒棒糖补充更多能量，热气球让你弹起并回复一颗爱心。</p><p><b>满能量冲刺</b>　自动加速 8 拍，吸附道具、撞碎障碍，拾取分数翻倍。</p><p><b>躲开蝙蝠王</b>　每首歌有两次突袭。避开紫色路障，或跳过横杆。保留爱心跑完全曲就能通关。</p></div><footer><button class="gold" data-action="close">知道啦</button></footer>',
  );
}
function settings() {
  panel(
    'settings',
    '游戏设置',
    '<div class="volume">' +
      [
        ['volume', '音乐'],
        ['effects', '音效'],
      ]
        .map(
          ([k, l]) =>
            '<label>' +
            l +
            '<input type="range" data-volume="' +
            k +
            '" value="' +
            Math.round(cfg[k] * 100) +
            '" min="0" max="100"><output>' +
            Math.round(cfg[k] * 100) +
            '</output></label>',
        )
        .join('') +
      '</div><footer><button class="soft" data-action="test">' +
      icon('sound') +
      '试听</button><button class="gold" data-action="close">' +
      icon('tick') +
      '完成</button></footer>',
  );
}
function start() {
  close();
  screen = 'run';
  home.hidden = true;
  raceUI.hidden = false;
  until = 0;
  race = new Run(cfg.music, event);
  stage.setHome(false);
  $('#notice').textContent = '';
  $('#count').textContent = '';
  $('#transport span').textContent = race.song.title;
  $('#progress').innerHTML =
    '<b></b>' +
    race.song.bosses.map((b) => '<em style="left:' + (100 * b) / race.song.beats + '%"></em>').join('');
  raceUI.className = '';
  hud();
  music.start(cfg.music);
}
function pause() {
  if (screen !== 'run') return;
  screen = 'pause';
  music.pause();
  panel(
    'pause',
    '暂停中',
    '<div class="pause-line">' +
      race.song.title +
      '　·　' +
      worldThemes[cfg.theme].title +
      '</div><footer><button class="soft" data-action="home" aria-label="回到主页">' +
      icon('home') +
      '</button><button class="soft" data-action="start" aria-label="重新开始">' +
      icon('reset') +
      '</button><button class="gold" data-action="resume">' +
      icon('play') +
      '继续</button></footer>',
    false,
  );
}
function finish(cleared) {
  screen = 'result';
  music.stop();
  music.fx(cleared ? 'finish' : 'hit');
  const record = cfg.scores[cfg.music] < race.score;
  cfg.scores[cfg.music] = Math.max(cfg.scores[cfg.music], race.score);
  save();
  panel(
    'result',
    cleared ? '完美冲线！' : '再试一次吧',
    '<div class="pause-line">' +
      race.song.title +
      '　·　' +
      worldThemes[cfg.theme].title +
      '</div><div id="total">' +
      icon('star') +
      fmt(race.score) +
      '</div>' +
      (record ? '<div class="record">新纪录！</div>' : '') +
      '<div class="stats"><div><b>' +
      Math.floor((Math.max(0, race.beat) / race.song.beats) * 100) +
      '%</b>歌曲进度</div><div><b>' +
      race.got +
      '</b>拾取道具</div><div><b>' +
      race.bestCombo +
      '</b>最高连击</div></div><footer><button class="soft" data-action="home">' +
      icon('home') +
      '主页</button><button class="gold" data-action="start">' +
      icon('reset') +
      '再来一局</button></footer>',
    false,
  );
}
function notice(str, duration = 0.95) {
  $('#notice').textContent = str;
  until = time + duration;
  $('#notice').animate(
    [
      { transform: 'translate(-50%,10px) scale(.6)', opacity: 0 },
      { transform: 'translate(-50%,0) scale(1)', opacity: 1 },
    ],
    { duration: 170, easing: 'ease-out' },
  );
}
function event(type, payload) {
  const x = race.shift * 1.72;
  switch (type) {
    case 'pickup':
      music.fx({ Star: 'pickup', Candy: 'candy', Balloon: 'balloon' }[payload.type], payload.note);
      stage.burst(
        x,
        payload.y,
        payload.type === 'Star' ? 0xffd732 : payload.type === 'Candy' ? 0xff69ac : 0x67ffef,
        payload.type === 'Star' ? 11 : 24,
      );
      if (payload.type === 'Balloon') notice('弹跳！', 0.54);
      break;
    case 'count':
      music.fx('count');
      $('#count').textContent = payload === -4 ? '准备' : payload === 0 ? 'GO!' : Math.abs(payload);
      $('#count').animate(
        [{ transform: 'translate(-50%,-50%) scale(1.24)' }, { transform: 'translate(-50%,-50%) scale(.95)' }],
        { duration: 280 },
      );
      break;
    case 'boost':
      music.fx('boost');
      stage.burst(x, 1, null, 58);
      notice('冲刺 ×2', 1.2);
      break;
    case 'smash':
      stage.burst(x, 1, null, 39);
      music.fx('candy');
      break;
    case 'dodge':
      notice('漂亮！', 0.59);
      break;
    case 'boss':
      music.fx('boss');
      notice('蝙蝠王来袭！', 1.55);
      break;
    case 'clear':
      notice('突围成功！');
      break;
    case 'hit':
      music.fx('hit');
      notice('爱心 −1');
      break;
    case 'jump':
      music.fx('jump');
      stage.burst(x, 0.1, 0xffffff, 9);
      break;
    case 'finish':
      finish(payload);
      break;
  }
}
function hud() {
  const r = race,
    pct = clamp((r.beat / r.song.beats) * 100, 0, 100);
  $('#points span').textContent = fmt(r.score);
  $('#progress b').style.width = pct + '%';
  if ($('#hearts').dataset.val !== String(r.heart)) {
    $('#hearts').dataset.val = String(r.heart);
    $('#hearts').innerHTML = Array.from(
      { length: maxLife },
      (_, i) => '<i class="' + (i < r.heart ? 'full' : 'empty') + '">' + icon('heart') + '</i>',
    ).join('');
  }
  const combo = $('#combo');
  if (combo.dataset.n !== String(r.combo)) {
    combo.dataset.n = String(r.combo);
    combo.innerHTML = r.combo >= 3 ? '<b>' + r.combo + '</b> COMBO' : '';
  }
  $('#boost b').style.width = (r.boost ? (r.boostEnd - r.beat) * 12.5 : r.energy) + '%';
  $('#boost span').textContent = r.boost ? '加速中 ×2' : '冲刺能量';
  raceUI.classList.toggle('turbo', r.boost);
  raceUI.classList.toggle('boss', r.boss !== null);
  if (time > until) $('#notice').textContent = '';
  if (r.beat > 0.87) $('#count').textContent = '';
  const next = r.hazards.find((h) => h.lane === null && !h.checked);
  $('#tips').textContent =
    r.beat < 4
      ? matchMedia('(pointer:coarse)').matches
        ? '左右滑动换道　轻点跳跃'
        : '← → 换道　空格跳跃'
      : next && next.beat - r.beat < (0.65 * r.song.bpm) / 60 && !r.boost
        ? '跳跃 ↑'
        : r.boss !== null
          ? '躲避紫色障碍'
          : '';
}
function act(name, id, el) {
  if (!stage) return;
  if (['left', 'right', 'jump'].includes(name)) {
    if (screen === 'run') name === 'jump' ? race.leap() : race.move(name === 'left' ? -1 : 1);
    return;
  }
  if (!['preview', 'start', 'audio', 'test'].includes(name)) music.fx('click');
  switch (name) {
    case 'theme':
      scenes();
      break;
    case 'music':
      tracks();
      break;
    case 'pet':
      closet();
      break;
    case 'scores':
      scores();
      break;
    case 'settings':
      settings();
      break;
    case 'help':
      help();
      break;
    case 'audio':
      cfg.muted = !cfg.muted;
      audio();
      music.fx('click');
      save();
      break;
    case 'selectTheme':
      cfg.theme = id;
      stage.reset();
      save();
      close();
      paint();
      break;
    case 'selectMusic':
      cfg.music = id;
      save();
      close();
      paint();
      break;
    case 'preview':
      if (cfg.muted) {
        cfg.muted = false;
        audio();
        save();
      }
      music.stop();
      preview = preview === id ? -1 : id;
      if (preview >= 0) music.start(id, true);
      $$('.listen').forEach((e, i) => {
        e.innerHTML = preview === i ? icon('pause') + '停止' : icon('play') + '试听';
        e.classList.toggle('playing', preview === i);
      });
      break;
    case 'test':
      cfg.muted = false;
      audio();
      save();
      if (preview === -1) {
        preview = cfg.music;
        music.start(cfg.music, true);
        el.innerHTML = icon('pause') + '停止';
      } else {
        music.stop();
        preview = -1;
        el.innerHTML = icon('sound') + '试听';
      }
      music.fx('pickup');
      break;
    case 'animal':
      chooseAnimal(id);
      break;
    case 'paint':
      look[el.dataset.key] = id;
      syncLook();
      break;
    case 'headset':
      look.accessory = !look.accessory;
      syncLook();
      break;
    case 'resetLook':
      look = drafts[petId] = defaultLook();
      stage.icons.turn = 0;
      syncLook();
      break;
    case 'saveLook':
      cfg.pet = petId;
      cfg.looks = drafts;
      save();
      close();
      stage.setPlayer();
      paint();
      break;
    case 'close':
      close();
      break;
    case 'pause':
      pause();
      break;
    case 'resume':
      close();
      screen = 'run';
      music.resume();
      break;
    case 'home':
      music.stop();
      close();
      screen = 'home';
      raceUI.hidden = true;
      home.hidden = false;
      race = null;
      stage.setHome(true);
      paint();
      break;
    case 'start':
      start();
      break;
  }
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (el) {
    if (el.closest('#touch') && e.detail) return;
    act(el.dataset.action, Number(el.dataset.id), el);
  } else if (e.target === layer && screen === 'home') close();
});
document.addEventListener('input', (e) => {
  const k = e.target.dataset.look,
    v = e.target.dataset.volume;
  if (k) {
    look[k] = +e.target.value / 100;
    syncLook();
  }
  if (v) {
    cfg[v] = +e.target.value / 100;
    cfg.muted = false;
    audio();
    save();
    e.target.nextElementSibling.textContent = e.target.value;
  }
});
document.addEventListener('pointerdown', (e) => {
  if (!stage) return;
  const control = e.target.closest('#touch button');
  if (control) {
    act(control.dataset.action);
    return;
  }
  if (e.target.closest('#turn')) {
    spin = [e.clientX, stage.icons.turn];
    e.target.setPointerCapture(e.pointerId);
    return;
  }
  if (e.target.id !== 'world' || dialog) return;
  if (screen === 'home') {
    stage.jumpAt = time;
    stage.burst(0, 0.7, null, 34);
    music.fx('jump');
    return;
  }
  if (screen === 'run') swipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
});
document.addEventListener('pointermove', (e) => {
  if (spin && dialog === 'pet') {
    stage.icons.turn = spin[1] + (e.clientX - spin[0]) * 0.019;
    return;
  }
  if (!swipe || swipe.id !== e.pointerId || screen !== 'run') return;
  const dx = e.clientX - swipe.x,
    dy = e.clientY - swipe.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
    if (Math.abs(dx) > Math.abs(dy)) race.move(Math.sign(dx));
    else if (dy < 0) race.leap();
    swipe = null;
  }
});
document.addEventListener('pointerup', (e) => {
  if (swipe && swipe.id === e.pointerId && screen === 'run') race.leap();
  spin = swipe = null;
});
document.addEventListener('pointercancel', () => {
  spin = swipe = null;
});
document.addEventListener('keydown', (e) => {
  if (!stage || e.repeat) return;
  const k = e.code;
  if (k === 'Escape' || k === 'KeyP') {
    if (screen === 'run') pause();
    else if (screen === 'pause') act('resume');
    else if (screen === 'home' && dialog) act('close');
    return;
  }
  if (dialog) return;
  if (screen === 'home' && (k === 'Space' || (k === 'Enter' && !e.target.closest('button')))) {
    e.preventDefault();
    start();
    return;
  }
  if (screen !== 'run') return;
  const cmd = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    Space: 'jump',
    KeyW: 'jump',
    ArrowUp: 'jump',
  }[k];
  if (cmd) {
    e.preventDefault();
    act(cmd);
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (screen === 'run') pause();
    if (preview >= 0) close();
  }
});
function frame(now) {
  const dt = Math.min(0.07, (now - last) * 0.001);
  last = now;
  if (screen === 'home' || screen === 'run') {
    time += dt;
    if (screen === 'run') {
      race.update(music.beat());
      hud();
    }
    if (!dialog || screen !== 'home' || stage.dirty) stage.frame(time, dt, race);
    if (dialog === 'pet') stage.icons.preview(time);
  } else if (stage.dirty) stage.frame(time, 0, race);
  stage.dirty = false;
  requestAnimationFrame(frame);
}
async function init() {
  $$('[data-icon]').forEach((e) => (e.innerHTML = icon(e.dataset.icon)));
  $('#cup').innerHTML = icon('cup');
  $('#logo').innerHTML = logo();
  stage = new Stage(await loadArt(), cfg);
  paint();
  await document.fonts.ready;
  frame(performance.now());
  $('#loading').hidden = true;
  home.hidden = false;
}
init().catch((e) => {
  $('#loading p').textContent = '启动失败，请使用支持 WebGL 2 的浏览器打开';
  console.error(e);
});
