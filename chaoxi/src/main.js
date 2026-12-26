import {
  kitFor,
  mission,
  catalog,
  roleNames,
  vehicleNames,
  selectItem,
  ships,
  primary,
  describeKit,
} from './deploy';
import { weapons } from './arms';
import { sfx, score, menuMix, muteSound, musicVolume } from './sound';
import { archive } from './archive';
import { layout, create, players, tick, clamp, dist, deploy } from './sim';
import { paint, hookMap } from './map';
import { world, prepare, inspectModels } from './view';
const $ = (x) => document.getElementById(x),
  all = [...window.CAMPAIGNS, ...window.SURRENDERS, ...window.MILESTONES].sort(
    (a, b) => a.date.localeCompare(b.date),
  );
const icons = {
  left: 'M15 5L8 12 15 19',
  right: 'M9 5L16 12 9 19',
  go: 'M3 12H21M15 6l6 6-6 6',
  pin: 'M12 22Q4 14 4 10a8 8 0 0116 0Q20 14 12 22ZM15 10a3 3 0 11-6 0 3 3 0 016 0',
  help: 'M22 12A10 10 0 112 12a10 10 0 0120 0M9 9a3 3 0 116 0c0 2-3 2-3 5M12 17h.01',
  full: 'M8 3H3v5M16 3h5v5M3 16v5h5M16 21h5v-5',
  sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q6 7 0 14',
  silent: 'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
  compass:
    'M21 12a9 9 0 11-18 0 9 9 0 0118 0M16 8l-3 5-5 3 3-5ZM12 1v3M12 20v3M1 12h3M20 12h3',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  list: 'M7 5h15M7 12h15M7 19h15M2 5h.7M2 12h.7M2 19h.7',
  x: 'M5 5l14 14M19 5L5 19',
  expand: 'M4 14v6h6M14 4h6v6M20 4l-6 6M4 20l6-6',
  pause: 'M8 5v14m8-14v14',
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  icons[k] +
  '"/></svg>';
document
  .querySelectorAll('[data-icon]')
  .forEach((e) => (e.innerHTML = icon(e.dataset.icon)));
let muted = false;
$('sound').innerHTML = icon('sound');
const ranks = [
  ['yalu', '1894', '甲午战事'],
  ['beidaying', '1931', '局部抗战'],
  ['lugou', '1937', '全面抗战'],
  ['taierzhuang', '1938', '徐州战场'],
  ['hundred', '1940', '敌后战场'],
  ['toungoo', '1942', '远征入缅'],
  ['yuzhong', '1944', '豫湘桂战事'],
  ['broadcast', '1945.08', '抗战胜利'],
  ['jn1945', '1945.12', '各地受降'],
].map(([id, y, n]) => [all.findIndex((c) => c.id === id), y, n]);
const pad = (n) => String(n).padStart(2, '0'),
  stamp = (c) => c.date.replaceAll('-', ' . '),
  rec = (c) => c.mode === 'record';
const modeTitle = {
  charge: '集团冲锋',
  hold: '坚守阵地',
  capture: '夺取据点',
  escort: '护送撤离',
  record: '现场记录',
  practice: '独立靶场',
  free: '自由对战',
  tower: '守塔挑战',
};
let idx = 0,
  c = all[idx],
  atlas = false,
  filter = '全部',
  readSet = [],
  won = [];
try {
  readSet = JSON.parse(localStorage.chaoRead || '[]');
  won = JSON.parse(localStorage.chaoWon || '[]');
} catch {}
function mark(collection, id) {
  if (!collection.includes(id)) collection.push(id);
  try {
    localStorage[collection === readSet ? 'chaoRead' : 'chaoWon'] =
      JSON.stringify(collection);
  } catch {}
}
const part = (i) => ranks.findLastIndex((r) => i >= r[0]);
const percent = (i) => {
  let n = part(i),
    j = ranks[n][0];
  return (
    ((n + (i - j) / ((ranks[n + 1]?.[0] ?? all.length) - j)) * 100) /
    (ranks.length - 1)
  );
};
const position = (i) => percent(i) + '%';
const art = (c) =>
  c.terrain === 'sea'
    ? 'sea'
    : rec(c)
      ? 'record'
      : c.terrain === 'snow' || c.id === 'beidaying'
        ? 'train'
        : ['city', 'port'].includes(c.terrain)
          ? 'city'
          : 'hill';
$('ticks').innerHTML = all
  .map(
    (e, i) =>
      '<i style="left:' +
      position(i) +
      '" title="' +
      e.date +
      ' ' +
      e.title +
      '"></i>',
  )
  .join('');
$('chapters').innerHTML = ranks
  .map(
    ([i, y, n]) =>
      '<button data-i="' +
      i +
      '" style="left:' +
      position(i) +
      '"><b>' +
      y +
      '</b><span>' +
      n +
      '</span></button>',
  )
  .join('');
function filtered() {
  let q = $('search').value.trim().toLowerCase();
  return all.filter(
    (e) =>
      (filter === '全部' ||
        (filter === '战役'
          ? !rec(e)
          : filter === '受降'
            ? rec(e)
            : won.includes(e.id))) &&
      (!q ||
        [e.title, e.date, e.place, e.region, e.summary]
          .join('')
          .toLowerCase()
          .includes(q)),
  );
}
const item = (e, css = '') =>
  '<button class="' +
  css +
  '" data-i="' +
  all.indexOf(e) +
  '"><small>' +
  e.date +
  '　' +
  modeTitle[e.mode] +
  '</small>' +
  e.title +
  (won.includes(e.id) ? '　✓' : '') +
  '</button>';
function list(scroll) {
  $('filters').innerHTML = ['全部', '战役', '受降', '已完成']
    .map(
      (v) =>
        '<button data-filter="' +
        v +
        '" class="' +
        (filter === v ? 'active' : '') +
        '">' +
        v +
        '</button>',
    )
    .join('');
  let shown = filtered();
  $('list').innerHTML =
    shown.map((e) => item(e, e.id === c.id ? 'chosen' : '')).join('') ||
    '<p class="muted">暂无匹配的事件</p>';
  if (scroll)
    $('list').querySelector('.chosen')?.scrollIntoView({ block: 'nearest' });
  return shown;
}
function show(i = idx, scroll = true) {
  idx = clamp(i, 0, all.length - 1);
  c = all[idx];
  $('home').classList.toggle('atlas', atlas);
  for (let n of document.querySelectorAll('nav button'))
    n.classList.toggle('active', n.dataset.act === (atlas ? 'atlas' : 'home'));
  $('art').className = art(c);
  let title = c.title,
    era = rec(c)
      ? c.region.split(' · ')[0]
      : c.date < '1900'
        ? '甲午战事'
        : c.date < '1937-07'
          ? '局部抗战'
          : '全面抗战';
  $('brief').innerHTML =
    '<div class="date">' +
    stamp(c) +
    '<b>' +
    era +
    '</b></div><h1 class="' +
    (title.length > 7 ? 'long' : title.length > 4 ? 'medium' : '') +
    '">' +
    title +
    '</h1><div class="meta">' +
    icon('pin') +
    c.place +
    (won.includes(c.id) ? '　✓ 已完成' : '') +
    '</div><p>' +
    c.summary +
    '</p>' +
    (atlas ? '<p class="gold">任务 · ' + c.objective + '</p>' : '') +
    '<div class="cta"><button class="primary" data-act="setup">' +
    (rec(c) ? '进入展厅' : '进入战役') +
    icon('go') +
    '</button><button class="outline" data-act="source">' +
    icon('book') +
    '史料档案</button></div>';
  $('number').innerHTML =
    pad(idx + 1) + ' <small> / ' + all.length + '</small>';
  $('track').style.setProperty('--pos', position(idx));
  $('head').dataset.tip = c.date + '　' + c.title;
  $('head').className = idx < 3 ? 'start' : idx > all.length - 12 ? 'end' : '';
  Array.from($('chapters').children).forEach((e, i) =>
    e.classList.toggle('current', part(idx) === i),
  );
  Array.from($('ticks').children).forEach((e, i) =>
    e.classList.toggle('past', i <= idx),
  );
  $('prev').disabled = idx === 0;
  $('next').disabled = idx === all.length - 1;
  $('all').innerHTML =
    icon(atlas ? 'left' : 'list') + (atlas ? '返回时间轴' : '全部事件');
  $('expand').innerHTML = atlas ? '收起 ' + icon('x') : icon('expand');
  let group = atlas ? list(scroll) : all;
  paint(c, group, atlas);
}
function pick(i) {
  if (i !== idx) sfx();
  if (atlas && !filtered().includes(all[i])) {
    filter = '全部';
    $('search').value = '';
  }
  show(i);
}
function search() {
  let results = filtered();
  show(
    results.includes(c) || !results.length ? idx : all.indexOf(results[0]),
    false,
  );
  $('list').scrollTop = 0;
}
$('search').oninput = search;
hookMap((es) => {
  if (!es.length) {
    if (!atlas) {
      atlas = true;
      show();
    }
    return;
  }
  if (es.length === 1) return pick(all.indexOf(es[0]));
  popup('同一地区的事件', es.map((v) => item(v, 'entry')).join(''));
});
let dragging = false;
function scrub(e) {
  let b = $('track').getBoundingClientRect(),
    p = clamp((e.clientX - b.left) / b.width, 0, 1) * (ranks.length - 1),
    n = Math.floor(p);
  let i = ranks[n][0],
    dest = Math.round(i + (p - n) * ((ranks[n + 1]?.[0] || i) - i));
  if (idx !== dest) pick(dest);
}
$('track').onpointerdown = (e) => {
  if (e.target.closest('button')) return;
  dragging = true;
  $('track').setPointerCapture(e.pointerId);
  scrub(e);
};
$('track').onpointermove = (e) => {
  if (dragging) scrub(e);
};
$('track').onlostpointercapture = () => (dragging = false);
let lastWheel = 0;
$('track').onwheel = (e) => {
  if (performance.now() - lastWheel > 130) {
    pick(idx + Math.sign(e.deltaY || e.deltaX));
    lastWheel = performance.now();
  }
};
window.onresize = () => {
  if (!game) paint(c, atlas ? filtered() : all, atlas);
};
function popup(title, html, dismiss = true) {
  document.exitPointerLock?.();
  $('dialog').innerHTML =
    (dismiss
      ? '<button class="close" data-act="close" aria-label="关闭">' +
        icon('x') +
        '</button>'
      : '') +
    '<h2>' +
    title +
    '</h2>' +
    html;
  $('back').hidden = false;
  $('dialog').scrollTop = 0;
}
let disposeModels, returnTo;
function sceneModels() {
  returnTo = game ? pause : setup;
  popup(
    c.title + ' · 本场图鉴',
    '<div class="caseHead"><button data-act="close">‹　返回' +
      (game ? '暂停菜单' : '任务准备') +
      '</button><span>' +
      c.date +
      '　/　' +
      c.place +
      '</span><a href="' +
      c.source +
      '" target="_blank" rel="noopener noreferrer">事件史料 ↗</a></div><div id="models" class="regional"></div><p class="caseNote">' +
      c.summary +
      '</p>',
  );
  try {
    disposeModels = inspectModels(
      $('models'),
      0,
      c.origin || c,
      game ? myUnit() : chosen(),
    );
  } catch {
    popup(c.title, '立体展柜需要 WebGL 2。');
  }
}
function close() {
  disposeModels?.();
  disposeModels = returnTo = null;
  $('back').hidden = true;
}
function models() {
  popup('模型图鉴', '<div id="models"></div>');
  try {
    disposeModels = inspectModels(
      $('models'),
      rec(c)
        ? 11
        : c.terrain === 'sea'
          ? 0
          : c.id === 'sihang'
            ? 10
            : c.date < '1900'
              ? 2
              : 5,
    );
  } catch (e) {
    popup('模型图鉴', '请使用支持 WebGL 2 的浏览器查看模型。');
  }
}
let timer;
function toast(t) {
  clearTimeout(timer);
  $('toast').hidden = false;
  $('toast').textContent = t;
  timer = setTimeout(() => ($('toast').hidden = true), 2600);
}
function family(c) {
  if (c.date < '1900')
    return [
      '沈砚舟',
      '一代 · 随船报务员',
      '墨迹一沾海水就散了。今晚起，每封电文我要再抄一遍，托上岸的人带回家。',
    ];
  if (c.date < '1941')
    return [
      '沈明远',
      '二代 · 报馆记者',
      '父亲留下的本子里夹着一张旧海图。我沿着新的铁路线走，把一路遇到的人名写在背面。',
    ];
  return [
    '沈秋禾',
    '三代 · 档案整理员',
    rec(c)
      ? '这几个月，签字的日期、缴械的地点和城里人听到消息的那一天，常常各不相同。我要把它们分开记。'
      : '祖父的电文，父亲的地图，轮到我保管了。纸上有些字已经模糊，我要找到还记得这些事的人。',
  ];
}
function book() {
  popup(
    '沈家手记',
    '<p class="muted">虚构家族叙事　·　史料已收录 ' +
      readSet.length +
      ' / ' +
      all.length +
      '　·　剧情完成 ' +
      won.length +
      '</p>' +
      [all[0], all.find((v) => v.id === 'beidaying'), all.at(-1)]
        .map((e) => {
          let [who, role, story] = family(e);
          return '<h3>' + who + '　' + role + '</h3><p>' + story + '</p>';
        })
        .join('') +
      '<hr><h3>收录档案</h3>' +
      (all
        .filter((e) => readSet.includes(e.id))
        .map((e) => item(e, 'entry'))
        .join('') ||
        '<p>打开事件的史料档案可收录原始出处，剧情通关也会自动收录。</p>'),
  );
}
function source() {
  mark(readSet, c.id);
  popup(
    c.title,
    '<div class="gold">' +
      c.date +
      (c.end && c.end !== c.date ? ' 至 ' + c.end : '') +
      '　' +
      c.place +
      '</div><p>' +
      c.summary +
      '</p><p><a href="' +
      c.source +
      '" target="_blank" rel="noopener noreferrer">' +
      c.sourceName +
      ' ↗</a></p><h3>' +
      (c.region || '任务推演') +
      '</h3><p>' +
      c.objective +
      '</p><p class="muted">已存入沈家手记。链接需联网查看。地图为现代自然地理底图，坐标指示大致区域。插画、角色、任务路线和游戏结局为创作。</p><button class="primary" data-act="setup">任务准备 ' +
      icon('go') +
      '</button>',
  );
}
const help =
  '<p>拖动时间轴、滚动滚轮或按 ← → 逐项浏览。战史地图可搜索年份、地点，也可以点地图上的圆点选事件。</p><h3>指挥视角</h3><p>左键移动，右键带队前往，滚轮缩放。点敌人集火。下达首次指令后自动射击。金色是自己和任务区，青色是友军，红色是敌军。</p><h3>第一人称</h3><p>V 切换视角，WASD 移动，Shift 快跑。点战场锁定鼠标，按住右键或 Q 举枪瞄准，左键开火，R 换弹。C 切换跟随镜头，瞄准时回到第一人称。I 隐藏或恢复界面。载具用 W / S 进退，A / D 转向，F 切换驾驶和炮位，E 上下车或进出舰桥。P 暂停后能打开本场图鉴，单独调整配乐音量。不能锁定时按住右键拖动转向，也可用方向键转向和空格开火。Esc 释放鼠标，P 暂停或返回。</p><h3>支援与记录</h3><p>B 消耗 30 补给在当前位置部署火力点，H 消耗 18 修复自身与防线。自由对战改为 B 召集援军、H 升级全队火力。受降任务依序前往三个金色标记，自动采集。进度只保存在当前浏览器。</p>';
let rule = 'story',
  fps = false,
  difficulty = 1,
  versus = false;
const guide = {
  charge:
    '随冲锋队向前推进。抵达前沿或累积 100 分。击破敌军和向前推进都能得分。',
  practice: '打倒前方五块靶牌。按住右键瞄准，左键开火。',
  hold: '守住金色区域 60 秒。敌军进入区域会消耗防线耐久。',
  capture: '进入金色区域并肃清区内敌军，持续控制 10 秒。',
  escort: '靠近护送对象，跟随其前进至金色接应点。走得太远时队伍会停下。',
  record: '在虚构的档案展厅依序走到三张记录桌旁，收集线索。本段没有交火。',
  free: '争夺中央据点，先取得 100 分优势或在时间结束时领先的队伍获胜。驻守获得补给，B 召援，H 升级全队火力。',
  tower: '守住阵地 90 秒，按 B 建造火力点，按 H 修复防线。',
};
function choices(k, opts, sel) {
  return (
    '<div class="row">' +
    opts
      .map(
        ([id, t]) =>
          '<button data-opt="' +
          k +
          '" data-value="' +
          id +
          '" class="choice ' +
          (sel === id ? 'active' : '') +
          '">' +
          t +
          '</button>',
      )
      .join('') +
    '</div>'
  );
}
const plans = new Map();
const chosen = () => kitFor(c, plans.get(c.id));
function assignLoadout(key) {
  let before = game ? myUnit() : chosen();
  if (!before) return;
  const next = kitFor(c, selectItem(c, before, key));
  if (game) {
    let changed = before.vehicle !== next.vehicle;
    if (
      changed &&
      (before.disembarked ||
        game.s.t >= 12 ||
        Math.abs(before.z) <= 22 ||
        !!ships.includes(next.vehicle) !== game.s.sea)
    ) {
      if (!amHost()) {
        toast('载具部署需在开局区域完成');
        return;
      }
      plans.set(c.id, next);
      resume();
      toast('已存为下次出发的配置，本局继续');
      return;
    }
    order({ kit: next });
    game.cfg.kit = next;
    plans.set(c.id, next);
    resume();
    toast('已选择　' + describeKit(next));
  } else {
    plans.set(c.id, next);
    if (next.vehicle || key !== next.role) fps = true;
    close();
    setup();
  }
}
function setup() {
  if (net && !amHost()) return room();
  const kit = chosen(),
    { roles, arms, vehicles, seaOnly, items } = catalog(c);
  if (rule === 'charge' && (seaOnly || ships.includes(kit.vehicle)))
    rule = 'story';
  if (rec(c) && rule !== 'practice') rule = 'story';
  if (!rec(c) && rule === 'practice') rule = 'story';
  const area = mission(c, kit, rule),
    m = rule === 'story' ? area.mode : rule;
  const naval = ships.includes(kit.vehicle),
    drill = m === 'practice';
  const gun = weapons[primary(kit)];
  const row = (title, html) =>
    '<div class="pick-row"><span>' + title + '</span>' + html + '</div>';
  const current = kit.vehicle ? vehicleNames[kit.vehicle] : '步行';
  popup(
    c.title,
    '<div class="muted">' +
      c.date +
      '　·　' +
      c.place +
      '　·　' +
      (net ? '联机 ' + net.members.length + ' 人' : '单人') +
      '</div>' +
      '<div class="deploy"><div class="orders"><h3>任务模式</h3>' +
      choices(
        'rule',
        rec(c)
          ? [
              ['story', '胜利纪事'],
              ['practice', '自由演练'],
            ]
          : [
              ['story', '史实剧情'],
              ['free', '自由对战'],
              ['tower', '守塔模式'],
              ...(!naval ? [['charge', '集团冲锋']] : []),
            ],
        rule,
      ) +
      '<p>' +
      (rule === 'story'
        ? area.objective
        : drill
          ? '独立演练，不计入史实记录。'
          : '架空推演。') +
      guide[m] +
      '</p><h3>起始视角</h3>' +
      choices(
        'fps',
        [
          [false, '指挥视角'],
          [true, '第一人称'],
        ],
        fps,
      ) +
      (rec(c) || m === 'free'
        ? ''
        : '<h3>难度</h3>' +
          choices(
            'difficulty',
            [
              [0.68, '见习'],
              [1, '标准'],
              [1.36, '艰难'],
            ],
            difficulty,
          )) +
      (net && rule === 'free'
        ? '<h3>联机分组</h3>' +
          choices(
            'versus',
            [
              [false, '协作对抗电脑'],
              [true, '玩家分队对战'],
            ],
            versus,
          )
        : '') +
      '</div><div class="issue"><button class="open-case" data-act="sceneModels"><strong>本场图鉴</strong><span>' +
      items.length +
      ' 件 · 查看模型与史料</span>' +
      icon('go') +
      '</button>' +
      row(
        '人物',
        choices(
          'role',
          roles.map((k) => [k, roleNames[k]]),
          kit.role,
        ),
      ) +
      (arms.length
        ? row(
            rec(c) && !drill ? '查验枪械' : '随身武器',
            choices(
              'gun',
              arms.map((k) => [k, weapons[k].label]),
              kit.gun,
            ),
          )
        : '') +
      (vehicles.length
        ? row(
            '部署方式',
            choices(
              'vehicle',
              [
                ...(seaOnly ? [] : [['', '步行']]),
                ...vehicles.map((k) => [k, vehicleNames[k]]),
              ],
              kit.vehicle,
            ),
          )
        : '') +
      '<div class="issueStats">' +
      (rec(c) && !drill
        ? '展厅禁火 · 右键查看所选枪械'
        : gun
          ? gun.label +
            '　/　' +
            (gun.capacity === 1 ? '自动装填' : gun.capacity + ' 发') +
            '　/　' +
            gun.reload +
            ' 秒'
          : '运输车 · 无车载武器') +
      '<br>' +
      (kit.vehicle
        ? naval
          ? 'W/S 车钟　A/D 转舵　F 驾驶 / 炮位　E 舰桥'
          : kit.vehicle === 'truck'
            ? 'W/S 进退　A/D 转向　E 上下车'
            : 'W/S 进退　A/D 转向　F 驾驶 / 炮位　E 上下车'
        : '拖动鼠标转向　右键瞄准　V 切换视角') +
      '</div></div></div>' +
      '<div class="deployFoot"><span>' +
      roleNames[kit.role] +
      '　/　' +
      current +
      '<small>角色决定外观，阵营跟随任务分组。装备搭配为游戏推演。</small></span><button class="primary" data-act="start">' +
      (drill ? '进入靶场' : '开始任务 ') +
      icon('go') +
      '</button></div>',
  );
}
let net = null,
  es = null,
  game = null,
  inputs = {},
  lastNet = 0,
  fetching = false,
  roomOpen = false;
const amHost = () => !net || net.id === net.host;
const self = () => net?.id || 'local';
async function send(type, data) {
  if (!net) return;
  try {
    let res = await fetch('/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: net.id, token: net.token, type, data }),
    });
    if (!res.ok) throw Error('HTTP ' + res.status);
  } catch (e) {
    toast('联机消息发送失败，请检查房间连接');
  }
}
function room() {
  roomOpen = true;
  popup(
    '多人联机',
    net
      ? '<p class="gold">房间内 ' +
          net.members.length +
          ' / 4 人　·　你是' +
          (amHost() ? '房主' : '队员') +
          '</p><p>房主从时间轴选择任务，开始后所有队员一起进入。自由对战可按加入顺序交替分为两队。</p><div class="row"><button class="primary" data-act="close">' +
          (amHost() ? '选择战役' : '等待开局') +
          '</button><button class="outline" data-act="disconnect">离开房间</button></div>'
      : '<p>支持 2 至 4 人协作或分队对战。房主运行游戏目录的「联机启动.cmd」，安装 Node.js 18 或更高版本即可使用。</p><p>房主在本机打开控制台显示的本机地址，队友在同一可信局域网内打开控制台显示的局域网地址。双方选择「连接房间」。</p>' +
          (location.protocol === 'file:'
            ? '<p class="muted">此页处于离线模式。运行启动器后，<a target="_blank" rel="noopener" href="http://127.0.0.1:8787/">打开本机联机版 ↗</a></p>'
            : '<button class="primary" data-act="connect">连接房间</button>'),
  );
}
function connect() {
  if (es) return;
  es = new EventSource('/events');
  es.onmessage = ({ data }) => {
    let m = JSON.parse(data);
    if (m.type === 'full') {
      disconnect();
      toast('房间已满');
      return;
    }
    if (m.type === 'welcome') net = m;
    if (!net) return;
    if (m.type === 'roster' || m.type === 'welcome') {
      net.members = m.members;
      net.host = m.host;
      if (game && amHost()) {
        players(game.s, net.members);
        deploy(game.s, c, game.map, game.cfg.kit);
        if (game.paused && $('back').hidden) game.paused = false;
      }
      if (!game && roomOpen && !$('back').hidden) room();
    }
    if (m.type === 'input' && amHost() && m.data && typeof m.data === 'object')
      inputs[m.id] = { ...m.data, at: performance.now() };
    if (
      m.type === 'start' &&
      !amHost() &&
      m.data &&
      all.some((e) => e.id === m.data.id)
    )
      begin(m.data);
    if (m.type === 'state' && !amHost() && game && m.data?.s?.id === c.id) {
      game.s = m.data.s;
      game.intro = m.data.intro;
      game.paused = m.data.paused;
    }
    if (m.type === 'stop' && !amHost()) leave(false);
  };
  es.onerror = () => {
    disconnect();
    toast('房间连接断开');
  };
}
function disconnect() {
  es?.close();
  es = null;
  if (game) leave(false);
  net = null;
  roomOpen = false;
  close();
}
let keys = {},
  down = false,
  queuedFire = false,
  rotating = false,
  seq = 0,
  command = {},
  focus = null,
  raf = 0,
  prevTime = 0;
function order(data) {
  command = { seq: ++seq, ...data };
  if (data.to) focus = null;
}
function resetKeys() {
  keys = {};
  down = rotating = queuedFire = false;
}
const myUnit = () => game?.s.units.find((a) => a.user === self());
async function begin(cfg) {
  close();
  roomOpen = false;
  resetKeys();
  inputs = {};
  focus = null;
  command = {};
  cancelAnimationFrame(raf);
  game?.world?.dispose();
  idx = all.findIndex((e) => e.id === cfg.id);
  c = mission(all[idx], kitFor(all[idx], cfg.kit), cfg.rule);
  let s = create(c, cfg.rule, cfg.difficulty, cfg.versus);
  players(s, net?.members || [self()]);
  let g = (game = {
    s,
    map: layout(c),
    intro: 9,
    paused: false,
    view: { fps: cfg.fps, yaw: myTeam(s) ? Math.PI : 0, pitch: 0 },
    cfg,
    finished: false,
    step: 0,
  });
  deploy(s, c, g.map, cfg.kit);
  $('home').hidden = true;
  $('battle').hidden = false;
  $('hud').hidden = true;
  $('cinema').hidden = false;
  let [name, role, note] = family(c);
  note =
    {
      jiulian:
        '河对岸的烽烟还没有散。随船带来的纸已经不够用了，我把地名写到了旧信封背面。',
      weihai:
        '从海上认得的那些山头，如今是在岸上看的。给家里的信又多压了一封。',
      lugou:
        '桥石上昨夜落的灰，清早叫人踩成了一层黑泥。我把宛平两个字写得格外大。',
      shanghai:
        '报馆的窗玻璃碎了。把胶卷包进布里送走之前，我又在封套上添了一行街名。',
      sihang:
        '隔着苏州河看过去，仓库的外墙一片斑驳。我把快门线攥在手里，等烟散开一点。',
      pingxingguan:
        '从沟口仰起头，只看得见一窄条天。地图上一弯细线，竟然这样深。',
      taierzhuang:
        '先是街口的门牌不见了，接着连门也找不到。我只好照着河道和巷子重新画路。',
      hundred:
        '父亲留下的那卷海图已被我画满了铁路线。煤灰落在正太路三个字上，怎么也擦不净。',
      nj1945:
        '我把八月的广播记录和今天的会场记录分开装好。家里的老木匣，终于又多了一页。',
      tw1945:
        '祖父的信里写着乙未年，封口处已泛黄。我把它和今天收到的台北消息并排摊在桌上。',
      cqpeace: '听见长音，身边的人都抬起头。这一次，我们没有往防空洞里跑。',
      broadcast:
        '收音机旁围满了人。我才写下日期，便有人问，家乡的那支队伍什么时候才能回来。',
      tokyo:
        '八月十五日那一页后面，我特地留了空白。今天终于可以把签字的地点也添上了。',
    }[c.id] || note;
  $('cinema').innerHTML =
    '<div class="date">' +
    stamp(c) +
    '</div><h2>' +
    c.title +
    '</h2><p>' +
    c.summary +
    '</p><div class="gold">' +
    name +
    '　·　' +
    role +
    '　/　虚构手记</div><p>' +
    note +
    '</p>' +
    (amHost()
      ? '<button data-act="skip" class="primary">跳过序章　›</button>'
      : '');
  if (net && amHost()) send('start', cfg);
  try {
    await prepare($('render'), c);
    if (game !== g) return;
    g.world = world(c, g.map, $('render'), $('marks'), sfx);
    prevTime = performance.now();
    raf = requestAnimationFrame(loop);
  } catch (e) {
    console.error(e);
    leave();
    popup(
      '无法启动战场',
      '<p>请用启用硬件加速与 WebGL 2 的新版 Edge 或 Chrome 打开。</p>',
    );
  }
}
function myTeam(s) {
  return s.units.find((a) => a.user === self())?.team;
}
function leave(notify = true) {
  menuMix();
  if (notify && net && amHost()) send('stop', null);
  document.exitPointerLock?.();
  cancelAnimationFrame(raf);
  game?.world?.dispose();
  game = null;
  resetKeys();
  close();
  $('home').hidden = false;
  $('battle').hidden = true;
  $('hud').hidden = true;
  show();
}
function toggle() {
  if (!game) return;
  let v = game.view;
  if (!v.fps) {
    v.yaw = myUnit()?.yaw || 0;
    v.pitch = 0;
  } else document.exitPointerLock?.();
  v.fps = !v.fps;
  v.chase = false;
  down = rotating = queuedFire = false;
  command = {};
  focus = null;
}
function pause() {
  if (!game || game.finished) return;
  if (returnTo) return acts.close();
  if (!$('back').hidden) {
    resume();
    return;
  }
  resetKeys();
  if (amHost()) game.paused = true;
  popup(
    amHost() ? '已暂停' : '联机对局进行中',
    '<div class="row"><button class="primary" data-act="resume">继续</button><button class="outline" data-act="sceneModels">本场图鉴</button><button class="outline" data-act="leave">' +
      (amHost() ? '返回时间轴' : '退出联机') +
      '</button></div>' +
      '<div class="mix"><label for="ostLevel">背景音乐</label><input id="ostLevel" type="range" min="0" max="100" value="' +
      musicVolume() +
      '"><output id="volume">' +
      musicVolume() +
      '%</output><button data-act="sound" id="allSound">' +
      (muted ? '开启声音' : '全部静音') +
      '</button></div>' +
      help,
    false,
  );
}
function resume() {
  close();
  if (amHost()) game.paused = false;
}
function result() {
  disposeModels?.();
  disposeModels = returnTo = null;
  menuMix();
  let s = game.s,
    win = myTeam(s) ? s.done === 'lose' : s.done === 'win';
  game.finished = true;
  if (win && s.rule === 'story') {
    mark(readSet, c.id);
    mark(won, c.id);
  }
  let desc =
    s.rule === 'story'
      ? '<h3>史实回看</h3><p>' +
        c.summary +
        '</p><a href="' +
        c.source +
        '" rel="noopener noreferrer" target="_blank">' +
        c.sourceName +
        ' ↗</a>'
      : '<p>本局为架空推演，结果不计入剧情。</p>';
  popup(
    win ? (rec(c) ? '现场记录完成' : '任务完成') : '任务未完成',
    '<div class="gold">' +
      c.title +
      '　·　' +
      Math.ceil(s.t) +
      ' 秒</div><p>' +
      (rec(c) ? c.stops.join('　／　') : guide[s.m]) +
      '</p>' +
      desc +
      '<div class="row">' +
      (amHost()
        ? '<button class="primary" data-act="retry">再次挑战</button>' +
          (idx < all.length - 1
            ? '<button class="outline" data-act="advance">下一事件</button>'
            : '')
        : '') +
      '<button class="outline" data-act="leave">' +
      (amHost() ? '时间轴' : '退出联机') +
      '</button></div>',
    false,
  );
}
function key(k) {
  return +!!keys[k];
}
function getInput(dt) {
  let v = game.view,
    u = myUnit();
  if (u && v.fps) {
    let seat = [u.driver, u.bridge, u.vehicle, u.role, u.weapon].join('/');
    if (v.station !== seat) {
      v.station = seat;
      v.yaw = u.yaw;
      v.pitch = 0;
    }
    if (u.driver) {
      v.yaw = u.heading;
      v.pitch = 0;
    }
    if (u.vehicle && !u.bridge) v.pitch = clamp(v.pitch, -0.33, 0.58);
  }
  if (v.fps && !u?.driver) {
    v.yaw += dt * (key('ArrowRight') - key('ArrowLeft')) * 1.94;
    v.pitch = clamp(
      v.pitch + dt * (key('ArrowUp') - key('ArrowDown')),
      -1.23,
      1.23,
    );
  }
  v.aim = v.fps && (rotating || !!keys.KeyQ) && !u?.driver && !u?.bridge;
  v.sprint = !!keys.ShiftLeft && !v.aim;
  let a = v.fps ? v.yaw : 0,
    x = key('KeyD') - key('KeyA'),
    z = key('KeyS') - key('KeyW');
  return {
    ...command,
    ...v,
    throttle: -z,
    steer: x,
    x: x * Math.cos(a) - z * Math.sin(a),
    z: z * Math.cos(a) + x * Math.sin(a),

    fire: queuedFire || down || !!keys.Space,
    focus,
  };
}
function set(id, t) {
  if ($(id).innerHTML !== t) $(id).innerHTML = t;
}
function hud(s, v) {
  let a = myUnit();
  if (!a) return;
  let m = s.m,
    remaining = Math.max(0, Math.ceil(s.duration - s.t));
  set(
    'hudTitle',
    '<b>' +
      c.title +
      '</b>' +
      modeTitle[m] +
      (net
        ? '　·　' +
          (a.team ? '红方' : '青方') +
          ' ' +
          net.members.length +
          ' 人联机'
        : ''),
  );
  let escort = s.units.find((u) => u.type === 'escort');
  set(
    'progress',
    m === 'charge'
      ? '突破前沿　' + Math.floor(s.score) + ' / 100　｜　' + remaining + ' s'
      : m === 'practice'
        ? '击倒木靶　' + s.defeated + ' / 5　｜　' + remaining + ' s'
        : rec(c)
          ? '采集 ' + s.step + ' / 3　·　' + c.stops[Math.min(2, s.step)]
          : s.paused
            ? '已暂停'
            : (m === 'free'
                ? (s.score >= 0 ? '青方' : '红方') +
                  '领先 ' +
                  Math.round(Math.abs(s.score))
                : m === 'escort'
                  ? '护送对象 ' +
                    Math.max(0, Math.ceil((escort.hp / escort.max) * 100)) +
                    '%'
                  : m === 'capture'
                    ? '控制 ' + Math.floor(s.score) + '%'
                    : (s.wave ? '第 ' + s.wave + ' 波' : '敌军接近') +
                      '　防线 ' +
                      Math.ceil(s.base) +
                      '%') +
              '　｜　' +
              pad(Math.floor(remaining / 60)) +
              '∶' +
              pad(remaining % 60),
  );
  set(
    'direction',
    a.hp <= 0
      ? '重新部署　' + Math.ceil(a.dead) + ' 秒'
      : game.paused
        ? '房主已暂停'
        : v.fps && a.blocked > 0.05
          ? '前方受阻 · 退后再开火'
          : v.fps && !v.aim && s.t < 5 && !document.pointerLockElement
            ? '点击战场锁定鼠标'
            : '',
  );
  set(
    'view',
    (v.fps ? (v.chase && !v.aim ? '跟随镜头' : '第一人称') : '指挥视角') +
      '　V',
  );
  $('cross').hidden =
    !v.fps ||
    rec(c) ||
    v.aim ||
    a.hp <= 0 ||
    a.driver ||
    a.bridge ||
    a.blocked > 0.05;
  $('hud').classList.toggle('first', v.fps);
  $('hud').classList.toggle('sight', v.aim);

  let gun = weapons[a.weapon],
    name = roleNames[a.role] || '步兵';
  let seat = a.bridge
    ? '舰桥观察'
    : a.driver
      ? '驾驶席'
      : a.vehicle
        ? '炮手席'
        : '';
  let status = a.vehicle
    ? vehicleNames[a.vehicle] +
      ' · ' +
      seat +
      '　' +
      ((a.drive || 0) * 3.6).toFixed(0) +
      ' km/h'
    : name;
  set(
    'health',
    rec(c)
      ? name + '　/　战地记录'
      : (s.sea ? '舰体' : a.vehicle ? '耐久' : '生命') +
          ' <b>' +
          Math.max(0, Math.ceil(a.hp)) +
          '</b> / ' +
          a.max +
          (gun
            ? '　·　' +
              (a.reload > 0
                ? '装填中 ' + a.reload.toFixed(1) + 's'
                : gun.capacity === 1
                  ? '主炮就绪'
                  : '弹药 ' + a.ammo + ' / ' + gun.capacity)
            : ''),
  );
  set(
    'issued',
    status + (!a.driver && !a.bridge && gun ? '　 /　' + gun.label : ''),
  );
  if (a.vehicle && v.fps) {
    set(
      'bearing',
      '航向　' +
        String(
          ((Math.round((a.heading * 180) / Math.PI) % 360) + 360) % 360,
        ).padStart(3, '0') +
        '°' +
        (!a.driver && !a.bridge
          ? '　　炮向　' +
            String(
              ((Math.round((a.yaw * 180) / Math.PI) % 360) + 360) % 360,
            ).padStart(3, '0') +
            '°'
          : ''),
    );
  } else set('bearing', '');
  set(
    'actions',
    rec(c) || m === 'practice' || m === 'charge'
      ? ''
      : m === 'free'
        ? '补给 ' +
          Math.floor(s.reserve[a.team]) +
          '　<button data-act="build">增援 B · 35</button><button data-act="heal">火力 ' +
          s.rank[a.team] +
          '/3　H · 30</button>'
        : '补给 ' +
          s.supply +
          '　<button data-act="build">' +
          (s.sea ? '支援舰' : '火力点') +
          ' B · 30</button><button data-act="heal">修复 H · 18</button>',
  );
  set(
    'tip',
    a.vehicle && v.fps
      ? a.bridge
        ? 'E 回到炮位　F 驾驶'
        : a.vehicle === 'truck'
          ? 'W/S 进退　A/D 转向　E 下车'
          : (a.driver
              ? 'W/S 进退　A/D 转向　F 炮位'
              : 'F 驾驶　右键瞄准　左键开火') +
            (s.sea ? '　E 舰桥' : '　E 下车')
      : v.fps && s.units.some((b) => b.type === 'parked' && dist(a, b) < 4.4)
        ? 'E 登车　│　WASD 移动'
        : v.fps
          ? rec(c)
            ? 'WASD 移动　按住 Q 查验枪械　P 暂停'
            : '左键开火　右键 / Q 瞄准　P 暂停'
          : rec(c)
            ? '点击金色标记前往记录　·　V 切换视角'
            : m === 'escort'
              ? '跟随护送对象，保持在附近'
              : '左键移动或集火　右键带队　滚轮缩放',
  );
}
function loop(now) {
  let g = game;
  if (!g) return;
  let dt = clamp((now - prevTime) * 0.001, 0, 0.15);
  prevTime = now;
  let s = g.s,
    v = g.view,
    local = getInput(dt);
  if (amHost()) {
    if (!g.paused) {
      if (g.intro > 0) g.intro = Math.max(0, g.intro - dt);
      else {
        inputs[self()] = local;
        queuedFire = false;
        for (let id of Object.keys(inputs))
          if (inputs[id].at && now - inputs[id].at > 800) delete inputs[id];
        for (let d = dt; d > 0; d -= 0.035)
          tick(s, c, g.map, inputs, Math.min(d, 0.035));
      }
    }
  }
  if (net && !fetching && (now - lastNet > 65 || s.done)) {
    lastNet = now;
    if (!amHost()) queuedFire = false;
    fetching = true;
    const msg = amHost()
      ? send('state', { s, intro: g.intro, paused: g.paused })
      : send('input', local);
    msg.finally(() => (fetching = false));
  }
  $('hud').hidden = !!g.intro || !!v.clean;
  $('cinema').hidden = !g.intro;
  const unit = myUnit();
  if (unit?.notice && unit.seq !== g.notified) {
    g.notified = unit.seq;
    toast(unit.notice);
  }
  if (unit?.driver) {
    v.yaw = unit.heading;
    v.pitch = 0;
  }
  score(s, myUnit(), v, g.intro, g.paused);
  if (!g.intro) hud(s, v);
  if (s.step > g.step) {
    g.step = s.step;
    toast('已记录　' + c.stops[g.step - 1]);
    sfx();
  }
  if (!g.paused || !g.drawn) {
    g.world.draw(s, self(), v, dt, g.intro / 9);
    g.drawn = true;
  }
  if (s.done) {
    if (net && amHost()) send('state', { s, intro: 0, paused: false });
    if (!g.finished) result();
    return;
  }
  raf = requestAnimationFrame(loop);
}

const acts = {
  home() {
    atlas = false;
    show();
  },
  atlas() {
    atlas = !atlas;
    show();
  },
  prev: () => pick(idx - 1),
  next: () => pick(idx + 1),
  sceneModels,
  close: () => {
    roomOpen = false;
    let back = returnTo;
    close();
    back?.();
  },
  setup,
  source,
  book,
  models,
  net: room,
  connect,
  disconnect,
  clear() {
    $('search').value = '';
    search();
  },
  sound() {
    muted = !muted;
    muteSound(muted);
    $('sound').innerHTML = icon(muted ? 'silent' : 'sound');
    if ($('allSound'))
      $('allSound').textContent = muted ? '开启声音' : '全部静音';
    toast(muted ? '已静音' : '声音已开启');
  },
  full() {
    if (document.fullscreenElement) document.exitFullscreen();
    else
      document.documentElement
        .requestFullscreen?.()
        .catch(() => toast('当前浏览器未允许全屏'));
  },
  help: () => popup('操作说明', help),
  start() {
    if (amHost())
      begin({
        id: c.id,
        kit: chosen(),
        rule,
        difficulty,
        fps,
        versus: !!net && rule === 'free' && versus,
      });
  },
  skip() {
    if (game && amHost()) game.intro = 0;
  },
  view: toggle,
  pause,
  resume,
  leave() {
    if (amHost()) leave();
    else disconnect();
  },
  retry: () => begin(game.cfg),
  advance() {
    leave();
    pick(idx + 1);
    rule = 'story';
    setup();
  },
  build: () => order({ build: true }),
  heal: () => order({ heal: true }),
};
document.addEventListener('input', (e) => {
  if (e.target.id === 'ostLevel')
    $('volume').textContent = musicVolume(+e.target.value / 100) + '%';
});
document.onclick = (e) => {
  let b = e.target.closest('button');
  if (!b) {
    if (e.target === $('back') && !game) acts.close();
    return;
  }
  sfx();
  let { act, i, opt, value, filter: f } = b.dataset;
  if (b.dataset.equip) return assignLoadout(b.dataset.equip);
  if (act) {
    if (act === 'setup') rule = 'story';
    acts[act]?.();
    return;
  }
  if (i !== undefined) {
    close();
    pick(+i);
  }
  if (f) {
    filter = f;
    search();
  }
  if (opt) {
    if (['vehicle', 'gun', 'role'].includes(opt)) {
      let next = chosen();
      next[opt] = value;
      plans.set(c.id, next);
      if (opt === 'vehicle' || opt === 'gun') fps = true;
    }
    if (opt === 'rule') {
      rule = value;
      if (rule === 'practice' || rule === 'charge') fps = true;
    }
    if (opt === 'fps') fps = value === 'true';
    if (opt === 'difficulty') difficulty = Number(value);
    if (opt === 'versus') versus = value === 'true';
    setup();
  }
};
document.onkeydown = (e) => {
  if (e.target.tagName === 'INPUT') {
    if (e.key === 'Escape') e.target.blur();
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!game) {
    if (e.key === 'Escape') {
      $('back').hidden ? acts.home() : acts.close();
      return;
    }
    if (!$('back').hidden) return;
    if (e.key === 'ArrowRight') acts.next();
    if (e.key === 'ArrowLeft') acts.prev();
    return;
  }
  if (game.finished) return;
  if (!e.repeat && (e.code === 'KeyP' || e.code === 'Escape')) {
    pause();
    return;
  }
  if (!$('back').hidden) return;
  if (e.code === 'Space') e.preventDefault();
  if (game.intro) {
    if (e.code === 'Space' || e.code === 'Enter') acts.skip();
    return;
  }
  keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === 'Space' && game.view.fps) queuedFire = true;
  if (e.code === 'KeyC') {
    if (!game.view.fps) toggle();
    game.view.chase = !game.view.chase;
  }
  if (e.code === 'KeyI') game.view.clean = !game.view.clean;
  if (e.code === 'KeyV') toggle();
  if (e.code === 'KeyF' || e.code === 'KeyE') {
    if (!game.view.fps) toggle();
    game.view.chase = false;
    resetKeys();
    order(e.code === 'KeyF' ? { seat: true } : { enter: true });
  }
  if (
    ['charge', 'practice'].includes(game.s.m) &&
    ['KeyB', 'KeyH'].includes(e.code)
  )
    return;
  if (e.code === 'KeyB') acts.build();
  if (e.code === 'KeyH') acts.heal();
  if (e.code === 'KeyR') order({ reload: true });
};
document.onkeyup = (e) => {
  delete keys[e.code];
};
window.onblur = () => {
  resetKeys();
  if (game && !net && !game.paused && !game.finished) pause();
};
const field = $('marks');
field.oncontextmenu = (e) => e.preventDefault();
field.onwheel = (e) => game?.world?.zoom(e.deltaY < 0 ? 0.25 : -0.25);
field.onmousedown = (e) => {
  if (!game?.world || game.intro || game.paused) return;
  if (game.view.fps) {
    if (e.button === 2) rotating = true;
    if (e.button === 0) {
      queuedFire = down = true;
      if (!document.pointerLockElement)
        field.requestPointerLock?.()?.catch(() => {});
    }
  } else {
    const q = game.world.pick(e.clientX, e.clientY);
    if (!q) return;
    const a = myUnit(),
      enemy = game.s.units.find(
        (b) =>
          b.team !== a?.team && b.hp > 0 && dist(b, q) < (game.s.sea ? 4 : 2.2),
      );
    if (enemy && e.button === 0) {
      focus = enemy.id;
      order({});
      toast('集火目标已标记');
    } else order({ to: q, order: e.button === 2 });
  }
};
document.onmouseup = (e) => {
  if (e.button === 0) down = false;
  if (e.button === 2) rotating = false;
};
document.onmousemove = (e) => {
  let v = game?.view;
  if (v?.fps && (rotating || document.pointerLockElement === field)) {
    v.yaw += e.movementX * (v.aim ? 0.00136 : 0.0026);
    v.pitch = clamp(
      v.pitch - e.movementY * (v.aim ? 0.00136 : 0.0026),
      -1.23,
      1.23,
    );
  }
};
// A shared demo link opens the normal loadout screen. Starting the mission
// still takes a user gesture so the player controls audio and mouse capture.
const demoCharge = new URLSearchParams(location.search).get('demo') === 'charge';
const demoStage = demoCharge ? all.findIndex((e) => e.id === 'shanghai') : -1;
if (demoStage >= 0) {
  show(demoStage);
  rule = 'charge';
  fps = true;
  plans.set(c.id, kitFor(c, { gun: 'zb26', role: 'chinese' }));
  setup();
} else {
  show();
}
document.fonts.ready.then(() => {
  if (!game) paint(c, atlas ? filtered() : all, atlas);
});
