const icons = {
  link: '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M10 7 6 15m8-8 4 8M8 18h8"/>',
  shield:
    '<path d="M12 2 3 6v5q1 7 9 11 8-4 9-11V6z"/><path d="m7 14 9-7-4 5h4l-8 6 3-5z" fill="currentColor" stroke-width="1"/>',
  lock: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  skip: '<path d="m4 5 10 7-10 7z" fill="currentColor"/><path d="M19 5v14"/>',
  sound:
    '<path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M15.5 8.5q3.6 3.5 0 7M18.8 5q7 7 0 14"/>',
  muted: '<path d="M2 9v6h4l5 4V5L6 9z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
  full: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
  shrink: '<path d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6"/>',
  paw: '<g fill="currentColor" stroke="none" transform="rotate(-10 12 12)"><ellipse cx="3.6" cy="10" rx="2.6" ry="3.4" transform="rotate(-26 4 10)"/><ellipse cx="9" cy="5.8" rx="2.7" ry="3.8"/><ellipse cx="15.9" cy="6" rx="2.7" ry="3.75" transform="rotate(12 16 6)"/><ellipse cx="21" cy="10.8" rx="2.5" ry="3.4" transform="rotate(28 21 11)"/><path d="M12 11q3 0 4.8 2.5 4.6 4.4 2.2 7-1.4 1.7-4 .8-3.2-1.2-6.4-.1-4.8 1.4-5-2.7Q3 16 7.4 13q1.8-2 4.6-2Z"/></g>',
  arrow:
    '<path d="m1 12 16-.9L12 4l11 7.5-13 9 6.7-7-15.7 1Z" fill="currentColor" stroke="none"/><path d="M4 10.5 17 11" stroke-width=".8"/>',
  book: '<path d="M2 5q5-2.3 10 1 5-3.3 10-1v14q-5-2.3-10 1-5-3.3-10-1zM12 6v14M5 9l3.5.6M5 12l3.5.6m7-3 3.5-.8m-3.5 4L19 12" stroke-width="1.85"/>',
  replay:
    '<path d="M4 9a9 9 0 1 1-.3 6M3.5 3v6H9"/><path d="M10 8v8l6-4z" fill="currentColor" stroke-width="1"/>',
  swap: '<path d="M4 7h16l-4-4m4 14H4l4 4"/>',
  x: '<path d="M5 5l14 14M19 5 5 19"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  map: '<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  kick: '<circle cx="7.4" cy="5.1" r="1.8" fill="currentColor"/><path d="M4 15l1-5 4-2 3 5 8-6 1-3M9 8l4 1 2-3M12 13 8 20H4" stroke-width="2.4"/>',
  jump: '<path d="M5 14 12 5l7 9M12 5v14M3 20h3m12 0h3"/>',
  pen: '<path d="m5 16 11-12q1.8-2 4 0t0 4L8 19l-5 2zM13 7l4 4M5 16l3 3M13 21h8"/>',
  spin: '<path d="M3 10a9 9 0 0 1 15-4l2 2m0-4v4h-4M21 14a9 9 0 0 1-15 4l-2-2m0 4v-4h4" stroke-width="1.8"/><path d="M8 16l6-6m1-1 2-2" stroke-width="2.9"/><path d="M6 18q3-1 3-3"/>',
  dash: '<path d="m8 4 7 8-7 8 11-8Z" fill="currentColor"/><path d="M2 7h7m-9 5h10m-7 5h4" stroke-width="1.6"/>',
  home: '<path d="M3 11 12 3l9 8m-2-1v10h-5v-6h-4v6H5V10"/>',
  sword: '<path d="M3 21l6-6m-5-2 7 7m-4-5L17 4l4-1-1 5L9 18"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16 7-2 7-7 3 3-7Z"/>',
  eye: '<path d="M2 12q10-16 20 0-10 16-20 0z"/><circle cx="12" cy="12" r="3"/>',
};
function svg(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}
function icon(name) {
  return '<i>' + svg(name) + '</i>';
}
$$('[data-icon]').forEach((i) => (i.innerHTML = svg(i.dataset.icon)));
const layer = $('#layer'),
  hud = $('#hud'),
  touch = matchMedia('(pointer:coarse)').matches;
if (!(stage.requestFullscreen || stage.webkitRequestFullscreen)) stage.classList.add('nofull');
const keys = new Set();
let stick = null,
  look = null,
  chosen = preferences.selected,
  previous = '',
  lastHud = '';
const playing = () => mode === 'play' && !panel && !G?.won;
function clearInput() {
  keys.clear();
  if (!Net.action('cancel')) {
    Duel.resetHold(G?.p);
    if (G?.p.acro?.kind === 'base') G.p.acro.held = false;
  }
  guardPointer = null;
  stick = null;
  look = null;
}
function displayMode() {
  stage.dataset.screen = mode;
  $('#cinema').hidden = mode !== 'intro';
  $('#painting').hidden = $('#menu').hidden = mode !== 'menu';
  hud.hidden = mode !== 'play';
  clearInput();
  renderPanel();
  updateAudio();
  if (mode === 'play') {
    hud.style.setProperty('--face', G.pet * 50 + '%');
    hud.style.setProperty('--accent', pets[G.pet].color);
  }
}
function home() {
  if (Net.active) Net.stop();
  G = null;
  titleTime = 0;
  mode = 'menu';
  panel = '';
  displayMode();
  c.clearRect(0, 0, W, H);
  menuFrame(0);
}
function notice(s, t = 2) {
  $('#notice').textContent = s;
  G.toast = t;
}
function flashScreen() {
  $('#fade').animate([{ opacity: 0.94 }, { opacity: 0 }], { duration: 590, easing: 'ease-out' });
}
function updateHUD() {
  if (!G) return;
  const g = G,
    p = g.p,
    m = g.here,
    b = g.boss;
  const gear = $$('#gear button span'),
    cd = g.buddy.rollCD || 0;
  const hand = Arms.valid(p.weapon) ? p.weapon : Arms.preferred();
  if (gear[0].dataset.arm !== String(hand)) {
    gear[0].dataset.arm = hand;
    gear[0].parentElement.querySelector('i').innerHTML = Arms.emblem(hand);
    $('[data-act=spin]').title = Arms.spins[hand] + '格挡 R';
  }
  gear[0].textContent =
    Arms.valid(p.nextArm) && p.nextArm !== hand
      ? (innerWidth > 470 ? Arms.names[hand] + ' ' : '') + '› ' + Arms.names[p.nextArm]
      : Arms.names[hand];
  const canTake =
    p.silk && !p.silk.bossBind && !p.silk.seek && ['catch', 'kick', 'palm', 'weapon'].includes(p.silk.kind);
  if (canTake) gear[0].textContent = p.silk.queue.includes('seize') ? '夺取中' : '夺兵';
  gear[0].parentElement.title = canTake ? 'Z 卷走兵器' : 'Z 循环 · 1–3 选兵器 · F ' + Arms.moves[hand];
  gear[0].parentElement.classList.toggle('cue', !!canTake);
  gear[1].textContent = cd > 0.05 ? cd.toFixed(1) + 's' : Stunts.names[g.pet];
  gear[1].parentElement.classList.toggle('cool', cd > 0.05);
  gear[2].textContent = Realms.current().name;
  const cloth = gear[4];
  cloth.textContent = p.silk
    ? p.silk.bossBind
      ? '牵制'
      : p.silk.kind === 'seize'
        ? '夺兵'
        : p.silk.kind === 'parry'
          ? '迎击'
          : p.silk.kind === 'throw'
            ? '甩投'
            : '甩出'
    : p.hemCD > 0.04
      ? p.hemCD.toFixed(1) + 's'
      : Duel.active(p)
        ? '袍挡'
        : p.cloak
          ? '旋袍'
          : '披风';
  cloth.parentElement.classList.toggle('cool', !p.silk && p.hemCD > 0.04);
  cloth.parentElement.title = touch ? '轻点旋袍，长按穿脱斗篷' : '旋袍 I · 穿脱斗篷 Y';
  const relayButton = gear[3].parentElement;
  relayButton.hidden = !(g.party?.length >= 2);
  if (!relayButton.hidden) {
    const next = Relay.label(g, p);
    gear[3].textContent = next;
    relayButton.classList.toggle('cue', ['追击', '重砸', '合击', '处决', '破势'].includes(next));
  }
  const guard = p.block,
    action = $('[data-act=block]'),
    lock = $('[data-act=lock]');
  lock.hidden = !g.fp;
  lock.classList.toggle('on', !!g.lock);
  lock.setAttribute('aria-pressed', String(!!g.lock));
  action.classList.toggle('low', guard.broken > 0);
  action.classList.toggle('active', guard.opening > 0);
  action.style.setProperty('--charge', guard.posture + '%');
  const note =
    guard.broken > 0
      ? '破势'
      : guard.opening > 0
        ? guard.perfect
          ? '弹反'
          : '反击'
        : guard.held
          ? '架势'
          : '格挡';
  if (action.dataset.now !== note) {
    action.dataset.now = note;
    action.querySelector('b').innerHTML = note + ' <kbd>L</kbd>';
  }
  $('#level').textContent = 'LV. ' + String(g.level).padStart(2, '0');
  $('#hptext').textContent = Math.ceil(p.hp) + ' / ' + p.maxhp;
  $('#life').style.width = (p.hp / p.maxhp) * 100 + '%';
  $('#exp').style.width = clamp(g.exp / g.need) * 100 + '%';
  $('#objective').textContent = b
    ? Realms.bossName(b) + (b.enraged ? ' Ⅱ  ' : ' Ⅰ  ') + Math.ceil((100 * max(0, b.hp)) / b.maxhp) + '%'
    : m
      ? m.name + '  ·  ' + (m.hold < 6 ? '守阵 ' + Math.ceil(6 - m.hold) + ' 秒' : '击败守卫')
      : '解除封印   ' + g.captured + ' / 3';
  if (b?.rite?.kind === 'repulse')
    $('#objective').textContent = b.rite.blast ? '震地 · 跳跃躲避' : '连踢 · 格挡或侧闪';
  if (b && g.bossShot?.shared) {
    const r = g.bossShot,
      ready = r.members.includes(p.pid);
    $('#objective').textContent =
      r.kind === 'break'
        ? r.formed
          ? '合围 · ' + r.members.length + ' 人'
          : ready
            ? '已就位 · ' + r.members.length + ' 人'
            : dist(p, b) > 464
              ? '破防 · 靠近首领'
              : (touch ? '点' : 'U ') + (r.finishing ? '合力处决' : '破防合击')
        : r.kind === 'chain'
          ? 'P' + r.pid + ' ' + Ensemble.labels[r.arm] + ' · ' + r.links + ' 击'
          : r.kind === 'finish'
            ? '合刃 · ' + r.members.length + ' 人'
            : '终式 · 断章';
  }
  $('#progress').style.display = b || m ? 'block' : 'none';
  $('#progress').style.setProperty('--fill', (b ? clamp(b.hp / b.maxhp) : m ? m.hold / 6 : 0) * 100 + '%');
  if (b && g.bossShot?.kind === 'break' && g.bossShot.shared && !g.bossShot.formed) {
    const r = g.bossShot;
    $('#progress').style.setProperty('--fill', clamp(1 - (g.time - r.since) / r.duration) * 100 + '%');
  }
  const mark = $('#book small'),
    pending = g.credits + g.secrets.length;
  mark.hidden = !pending;
  if (mark.textContent !== String(pending)) mark.textContent = String(pending);
  hud.classList.toggle('sketch', g.paper);
  $('#paper-button').setAttribute('aria-pressed', String(g.paper));
  $('#paper-button').title = g.paper ? '回到立体世界 T' : '手绘白板 T';
  $('#clock').textContent =
    timeText(g.time) + '　/　击倒 ' + g.kills + (g.paper ? '　/　击出 ' + g.ringouts : '');
  $('#notice').style.opacity = g.toast > 0 ? '1' : '0';
  const foot = $('[data-act=kick]');
  foot.style.setProperty('--charge', 100 * clamp(1 - p.legCD / 0.74) + '%');
  foot.classList.toggle('low', p.legCD > 0.01);
  foot.classList.toggle('active', !!p.tech?.leg);
  const jump = $('[data-act=jump]');
  jump.style.setProperty(
    '--charge',
    p.form.age >= 0 ? clamp(p.form.age / 0.88) * 100 + '%' : p.form.landing >= 0 ? '87%' : '100%',
  );
  const support = Acro.helper(g),
    setup = p.acro,
    flip = guard.held && !setup;
  const follow = setup && setup.kind !== 'base' && !setup.sent && !setup.counter && setup.t < 0.815;
  const move = follow
    ? setup.kind === 'vault'
      ? '下劈'
      : setup.t < 0.3
        ? '飞踢'
        : setup.t < 0.535
          ? '下劈'
          : '扫腿'
    : flip
      ? '后空翻'
      : support
        ? Acro.poleArm(support)
          ? '踏杆'
          : '踩肩'
        : '跳跃';
  if (jump.dataset.label !== move) {
    jump.dataset.label = move;
    jump.querySelector('b').innerHTML = move + ' <kbd>J</kbd>';
    jump.title = move + ' J · 后空翻 H · 格挡＋跳跃';
    jump.ariaLabel = move;
  }
  jump.classList.toggle('active', Boolean(support || follow || flip));
  jump.classList.toggle('low', !follow && (p.form.age >= 0 || p.form.landing >= 0 || (flip && p.cd > 0)));
  const spin = $('[data-act=spin]');
  spin.style.setProperty('--charge', 100 * (1 - p.spinCD / Quill.cooldown) + '%');
  spin.classList.toggle('low', p.spinCD > 0.02);
  spin.classList.toggle('active', p.spin > 0);
  spin.querySelector('b').innerHTML =
    p.spin > 0 ? '格挡中' : p.spinCD > 0.02 ? p.spinCD.toFixed(1) + ' s' : Arms.spins[hand] + ' <kbd>R</kbd>';
  const dash = $('[data-act=dash]'),
    ult = $('[data-act=ult]');
  dash.style.setProperty('--charge', 100 * (1 - p.cd / (p.cdMax || 2)) + '%');
  dash.classList.toggle('low', p.cd > 0.02);
  ult.classList.toggle('active', p.charge >= 100);
  ult.style.setProperty('--charge', floor(p.charge) + '%');
  ult.classList.toggle('low', p.charge < 100);
  dash.querySelector('b').innerHTML = p.cd > 0.02 ? p.cd.toFixed(1) + ' s' : '翻滚 <kbd>空格</kbd>';
  ult.querySelector('b').innerHTML =
    p.charge > 99.99 ? '绝技 <kbd>E</kbd>' : floor(p.charge) + '% <kbd>E</kbd>';
  hud.classList.toggle('practicing', !!g.training);
  $('#paper-button').hidden = !!(g.training?.duo || g.support);
  $('#switch-role').hidden = !g.training?.trio;
  if (g.training) {
    $('#objective').textContent = (g.training.live ? '拆招　' : '对练　') + g.training.label;
    $('#clock').textContent = '格挡 ' + guard.blocks + '　弹反 ' + guard.parries + '　反击 ' + guard.counters;
  }
  if (g.training?.live)
    $('#clock').textContent =
      '敌挡 ' + g.exchange.blocks + '　敌闪 ' + g.exchange.dodges + '　破势 ' + g.exchange.breaks;
  if (g.training?.duo) {
    $('#objective').textContent =
      '双人合练 · ' +
      (setup?.kind === 'base'
        ? '托举'
        : setup?.kind === 'vault'
          ? setup.pole
            ? '踏杆'
            : '踩肩'
          : setup?.kind === 'flip'
            ? '后空翻'
            : g.training.label);
    $('#clock').textContent =
      p.linkCD > 0
        ? '借力 ' + p.linkCD.toFixed(1) + ' s'
        : touch
          ? '点跳跃借力 · 按住格挡托举'
          : 'J 借力　L 托举　H 后空翻';
  }
  if (g.training?.trio) {
    const role = ['挑飞', '追击', '重砸'][g.training.slot || 0],
      next = Relay.label(g, p);
    $('#objective').textContent =
      (g.training.company ? '三兵合演 · ' : '三人合练 · ') + (Relay.steps[g.relay?.stage] || role);
    const prompt = touch ? '点' : '按 U ';
    $('#clock').textContent = g.relay
      ? g.relay.hits +
        ' 击　' +
        (g.relay.stage === 'land' ? '落地' : ['追击', '重砸'].includes(next) ? prompt + next : '连携中')
      : g.training.slot
        ? prompt + '起招 · 等待' + role
        : '靠近敌人' + prompt + '挑飞';
  }
  if (g.training?.troupe && !g.training.troupe.cancelled) {
    $('#objective').textContent = '三兵合演 · ' + (g.training.troupe.t < 1.5 ? '双翼分击' : '中路格反');
    $('#clock').textContent = touch ? '轻触接管' : '演示中 · 操作即可接管';
  }
  if (p.silk || g.training?.silk) {
    const s = p.silk;
    const label = {
      bind: '金丝锁兵',
      seize: '卷刃夺兵',
      parry: '披风迎击',
      catch: '金丝缠兵',
      palm: '寸劲崩拳',
      kick: '蹬云踢',
      weapon: ['落墨', '横江扫', '穿云刺', '挑腕'][hand],
      throw: '借力甩投',
    };
    if (g.training?.silk) $('#objective').textContent = '缠兵演武　' + g.training.label;
    if (s)
      $('#clock').textContent =
        label[s.kind] +
        '　·　' +
        (s.kind === 'parry'
          ? '待招'
          : s.hits + ' 击' + (s.queue.length ? '　› ' + s.queue.map((k) => label[k]).join(' › ') : ''));
    else if (g.training?.silk)
      $('#clock').textContent = g.training.foe?.toss
        ? '借力摔　·　破地'
        : touch
          ? '来招时点旋袍'
          : '来招时按 I 迎击';
  }
  if (p.lastSeize && g.time - p.lastSeize.t < 1.12 && !p.silk)
    $('#clock').textContent = '已夺得　' + Arms.names[p.lastSeize.arm];
  if (b?.bind) {
    const lock = b.bind,
      holder = lock.pid === p.pid;
    $('#objective').textContent = lock.point
      ? '破势 · 挑空'
      : lock.partner
        ? 'P' + lock.partner + ' · 破势突进'
        : 'P' + lock.pid + ' · ' + (b.arm ? '缠住' + Arms.names[b.arm] : '锁臂');
    $('#clock').textContent = lock.point
      ? '空中接力'
      : lock.partner
        ? 'P' + lock.pid + ' 牵制　·　P' + lock.partner + ' 破势'
        : holder
          ? g.support
            ? '搭档接应中'
            : '等待队友破势'
          : (touch ? '点破势' : '按 U 或 F 破势') + '　' + max(0, lock.duration - lock.t).toFixed(1) + 's';
    $('#progress').style.setProperty('--fill', clamp(1 - lock.t / lock.duration) * 100 + '%');
  } else if (g.bossShot?.bound) {
    const r = g.bossShot;
    $('#clock').textContent =
      r.kind === 'break'
        ? '合围　·　挑空'
        : r.kind === 'chain'
          ? '凌空接力　·　' + r.links + ' 击'
          : r.kind === 'finish'
            ? r.finishing
              ? '合力处决'
              : '合力重砸'
            : '破地';
  } else if (
    b &&
    g.party?.length > 1 &&
    !b.rite &&
    !p.airAction &&
    !p.hemCD &&
    !(b.bindCD > g.time) &&
    dist(p, b) < 166
  )
    $('#clock').textContent = (touch ? '点旋袍' : '按 I') + (b.arm ? '缠住首领兵器' : '锁住首领前臂');
  if (g.training?.cross) {
    $('#objective').textContent = '侧翼拆招 · ' + Arms.names[p.weapon];
    $('#clock').textContent = g.cross?.hit
      ? '合击命中'
      : g.cross?.committed
        ? '接应中'
        : '等搭档格挡 · 从侧面接招';
  }
  if (p.paired || g.training?.paired) {
    $('#objective').textContent = '双人拆招 · ' + Arms.names[p.weapon]+(g.training?.paired?'　1 / 2 / 3 换兵器':'');
    $('#clock').textContent = Paired.hint(g,touch);
  }
  if (g.cross && !g.relay && !g.bossShot && !b?.bind && !g.cross.hit && Crossing.offered(g, p)) {
    $('#clock').textContent = touch ? '侧翼接应 · 轻触出招' : '侧翼接应 · 按 F 合击';
  }
  const state = [
    !!b?.bind,
    !!g.training?.silk,
    !!p.silk,
    !!g.training?.trio,
    !!g.training?.company,
    !!g.training?.highAngle,
    hand,
    !!g.training?.duo,
    !!g.party,
    !!g.training?.live,
    g.paper,
    g.fp,
    g.waypoint != null,
    p.charge === 100,
    mode,
    !!g.training,
  ].join('-');
  if (state !== lastHud) {
    lastHud = state;
    $('#toggle-view span').textContent = g.paper ? '3D' : g.fp ? '3D' : '2D';
    $('#toggle-view').title = g.fp ? '回到俯视视角 V' : '进入第三人称 V';
    let text = touch
      ? g.fp
        ? '左移右转　轻点重劈'
        : '拖动移动　轻点重劈'
      : g.fp
        ? '<kbd>WASD</kbd> 移动　拖动转向　<kbd>Q</kbd> 锁定敌人　<kbd>L</kbd> 格挡　<kbd>F</kbd> 重劈'
        : '<kbd>WASD</kbd> 移动　<kbd>F</kbd> 重劈　<kbd>V</kbd> 第三人称';
    if (g.paper)
      text = touch ? '轻点击飞敌人' : '<kbd>WASD</kbd> 移动　点击或 <kbd>F</kbd> 击飞　<kbd>T</kbd> 切回立体';
    if (g.party)
      text = touch
        ? '按住格挡托举 · 队友架势时点跳跃借力'
        : '<kbd>L</kbd> 托举　<kbd>J</kbd> 借力　<kbd>H</kbd> 后空翻　<kbd>F</kbd> 反击';
    else if (!touch && !g.paper) text += '　<kbd>H</kbd> 后空翻';
    if (g.party?.length > 1 && !touch) text += '<span>　<kbd>U</kbd> 接力</span>';
    $('#controls').innerHTML = b?.bind
      ? touch
        ? '队友点破势突进'
        : '队友按 <kbd>U</kbd> 或 <kbd>F</kbd> 破势'
      : p.silk || g.training?.silk
        ? touch
          ? '点兵器夺兵　盾牌出拳　点战场追击　旋袍甩出'
          : '<kbd>I</kbd> 缠兵 / 甩出　<kbd>Z</kbd> 夺兵　<kbd>L</kbd> 出拳　<kbd>K</kbd> 踢击　<kbd>F</kbd> 兵器'
        : g.training?.trio
          ? touch
            ? '右上角换位 · 按金色提示接招'
            : g.training.company
              ? '<kbd>O</kbd> 重演　<kbd>B</kbd> ' +
                (g.training.highAngle ? '跟拍' : '俯拍') +
                '　<kbd>T</kbd> 换位　<kbd>U</kbd> 接力　<kbd>1–3</kbd> 换武器'
              : '<kbd>T</kbd> 换位　<kbd>U</kbd> 起招或接力　<kbd>L</kbd> 格挡　<kbd>E</kbd> 绝技'
          : g.training?.cross
            ? touch
              ? '轻触战场接应 · 点击兵器换招'
              : '<kbd>F</kbd> 接应　<kbd>1–3</kbd> 换兵器　<kbd>O</kbd> 重练'
            : g.training?.duo
              ? touch
                ? '翻身时点跳跃反击 · 长按格挡再跳跃后翻'
                : '腾空时 <kbd>F</kbd> 下劈　<kbd>K</kbd> 飞踢　<kbd>Esc</kbd> 退出'
              : g.training?.live
                ? touch
                  ? '轻点出招　盾牌弹反　踢击破势'
                  : '<kbd>F</kbd> 出招　<kbd>L</kbd> 拆招　<kbd>K</kbd> 破势'
                : g.training
                  ? touch
                    ? '金光时按住盾牌，松开反击'
                    : '金光时按住 <kbd>L</kbd>　挡住后松开反击'
                  : g.waypoint
                    ? '自动赶路中　移动可取消'
                    : text.replace('重劈', Arms.moves[hand]);
  }
}
const title = (en, cn) => `<div class="sub">${en}</div><h2 id="sheet-title">${cn}</h2>`;
const smallBtn = (key, name, ico = '') =>
  `<button class="text-btn" data-act="${key}">${ico ? icon(ico) : ''}${name}</button>`;
const bigBtn = (key, name) => `<button class="swipe" data-act="${key}">${name}${icon('arrow')}</button>`;
function openPanel(name) {
  if (name === 'guide') previous = panel === 'pause' ? 'pause' : '';
  panel = name;
  clearInput();
  renderPanel();
  updateAudio();
}
function closePanel() {
  if (panel === 'lan' && !Net.active) Net.stop();
  if (['curio', 'upgrade'].includes(panel)) {
    G.event = null;
    panel = 'book';
  } else if (panel === 'guide' && previous) {
    panel = previous;
    previous = '';
  } else panel = '';
  clearInput();
  renderPanel();
  updateAudio();
}
function results(g) {
  return (
    (g.ringouts ? '<p>打出白板 ' + g.ringouts + ' 名</p>' : '') +
    `<div class="readout"><div><b>${g.round}</b><small>画卷</small></div><div><b>${g.kills}</b><small>击倒</small></div><div><b>${g.level}</b><small>等级</small></div><div><b>${timeText(g.time)}</b><small>战斗时间</small></div></div>`
  );
}
function collection() {
  const vows = curios
    .filter((u, i) => G.vows[i])
    .map((u) => '<span style="color:#ab2513">' + u.name + '</span>')
    .join('');
  const sync = pairs
    .filter((u, i) => paired(i))
    .map((u) => '<span style="color:#006c63">' + u.name + '</span>')
    .join('');
  return `<div class="pills">${vows}${sync}${
    upgrades
      .filter((u) => stat(u.id))
      .map((u) => '<span>' + u.name + ' × ' + stat(u.id) + '</span>')
      .join('') || '<span>拾取金色墨晶，升级武学</span>'
  }</div>`;
}
function renderPanel() {
  const exhibit = panel === 'studio';
  $('#menu').hidden = mode !== 'menu' || exhibit;
  $('.studio-link').hidden = !Ink3.enabled;
  layer.classList.toggle('gallery', exhibit);
  layer.hidden = !panel;
  layer.innerHTML = '';
  $('#menu').inert = hud.inert = !!panel;
  if (!panel) return;
  const g = G;
  let html = '',
    narrow = false,
    closable = true;
  if (exhibit) {
    layer.innerHTML = `<div id="rotate" aria-label="拖动旋转视角"></div>
    <header class="studio-head"><div><span>MODEL STUDIO</span><h2>立体鉴赏</h2></div><div class="spar-entry"><button data-act="forge" title="按 0 切换造型">${preferences.forge === false ? '换机关甲' : '换墨绘装'}</button><button data-act="silk-duel" title="斗篷缠兵演武 O">缠兵演武</button><button data-act="live">自由拆招</button><button data-act="practice">${icon('shield')}攻防对练</button><button class="round" data-act="close" aria-label="返回">${icon('x')}</button></div></header>
    ${gallery.solo ? '' : `<div class="rack">${Arms.playable.map((i) => `<button data-act="showarm" data-id="${i}" title="按 ${i} 选择${Arms.names[i]}" class="${gallery.arm === i ? 'on' : ''}">${Arms.emblem(i)}<span>${Arms.names[i]}</span></button>`).join('')}</div>`}
    <div class="gallery-controls"><div class="barline">${pets.map((p, i) => '<button data-act="pet" data-id="' + i + '" class="' + (chosen === i ? 'on' : '') + '">' + p.name + '</button>').join('')}</div>
    <div class="barline">${(gallery.solo ? ['观察', chosen === 2 ? '掠飞' : '奔跑', ['扑击', '蓄雷', '俯冲'][chosen], Stunts.names[chosen]] : ['待机', '疾跑', Arms.moves[gallery.arm], '拉弓', Arms.spins[gallery.arm], '跳跃', '翻滚', '腿法']).map((n, i) => '<button data-act="motion" data-id="' + i + '" class="' + (gallery.act === i ? 'on' : '') + '">' + n + '</button>').join('')}</div>
    <div class="barline"><button data-act="solo" class="${gallery.solo ? 'on' : ''}">${gallery.solo ? '双人同台' : '灵宠特写'}</button><button data-act="rotate" class="${gallery.auto ? 'on' : ''}">${icon('replay')} 环绕</button><button data-act="slow" class="${gallery.speed === 1 ? '' : 'on'}">慢动作</button></div></div>
    <div class="gallery-hint">拖动旋转视角</div>`;
    attachGallery();
    return;
  }
  if (panel === 'realms') {
    html =
      title('BOSS TRIALS', '首领试炼') +
      `<p><label style="cursor:pointer"><input type="checkbox" id="with-allies" style="accent-color:#ca3d1b"> 三人讨伐 · ${touch ? '贴近点旋袍' : '近身按 I'}，搭档接力破势</label></p><div class="realm-grid">` +
      Realms.list
        .map(
          (r, i) =>
            `<button data-act="trial" data-id="${i}" style="--tone:${r.sky[0]}"><em>${r.sign}</em><small>${r.name}</small><b>${r.boss}</b><span>${r.hint}</span></button>`,
        )
        .join('') +
      '</div>';
  } else if (panel === 'lan') {
    html = Net.lobby();
    narrow = true;
  } else if (panel === 'pets') {
    html = title('Spirit companions', '选择灵宠') + '<p>带一位伙伴出战。达到 4 级和 7 级时，灵宠会进化。</p>';
    html +=
      '<div class="cardline">' +
      pets
        .map(
          (
            p,
            i,
          ) => `<button class="card ${i === chosen ? 'chosen' : ''}" style="--accent:${p.color};--face:${50 * i}%" data-act="pet" data-id="${i}" aria-pressed="${i === chosen}">
    <i class="face"></i><h3>${p.name}</h3><div class="chip">${p.type}　·　${p.attr}</div><p>${p.basic}</p><small>并肩击倒 ${preferences.bond[i]} 名敌人</small></button>`,
        )
        .join('') +
      '</div>';
    const p = pets[chosen];
    html += `<p><b style="color:${p.color}">${p.ult}</b>　${p.detail}</p><div class="actions">${bigBtn('bring', '携伴出战')}</div>`;
  } else if (panel === 'guide') {
    html =
      title('Field notes', '玩法指南') +
      `<div class="rulebook">
      <div><h3>${icon('map')}解开三处封印</h3><p>自由选择 ＋、×、π 的顺序。走进圈内累计 6 秒，击败守卫。三处全亮后击败本境首领，可带着全部武学进入下一卷。</p></div>
      <div><h3>${icon('sword')}腾跃与翻滚</h3><p>${touch ? '拖动移动，翻滚躲闪。跳起后轻点下劈。' : 'WASD 移动，空格翻滚，J 跳跃。空中 F 下劈。'}自动变招，${touch ? '点踢击' : '按 K'}前蹬、扫腿或飞踢。按 Z 或点兵器切换武器，F 使出专属招式。按 H 或按住格挡再跳跃后空翻，翻身中按 F 或再点跳跃可接飞踢、下劈或扫腿。队友按住格挡时靠近按 J 踩肩或踏杆。按 X 让灵宠翻滚出击。${touch ? '点旋转格挡' : '按 R 旋转兵器'}反弹近身飞弹。</p></div>
      <div><h3>${icon('swap')}旋袍扫击</h3><p>${touch ? '轻点「旋袍」扫击，长按约半秒穿脱斗篷。' : '按 I 旋袍，按 Y 穿脱斗篷。'}对方挥棍或出枪时旋袍，缠住后借力甩出。也可先按住格挡再旋袍。${touch ? '缠住后点盾牌出拳，点踢击出腿，点战场接兵器，再点旋袍甩出。' : '缠住后 L 出拳、K 踢击、F 接兵器，最多三段。再按 I 甩出。'}缠住普通敌人后${touch ? '点兵器' : '按 Z'}夺兵。多人近身缠住首领，队友${touch ? '点「破势」' : '按 U 或 F'}，命中后挑空接力。变身后半血以内可以合力处决。</p></div>
      <div><h3>${icon('shield')}格挡反击</h3><p>${touch ? '按住盾牌' : '按住 L'}挡正面，临近命中出现金光时按下可精准格挡。挡住后松开反击。队友精准格挡后，绕到侧方按 F 或点战场接应。</p></div>
      <div><h3>${icon('paw')}灵宠与武学</h3><p>${touch ? '长按地面或敌人指挥灵宠，头像亮起时点按释放绝技。' : '右键指挥灵宠前往或集火，C 召回，E 施放绝技。'}默认自动学习武学，点书本可切换手选和查看奇遇。</p></div>
      <div><h3>${icon('cube')}视角与画风</h3><p>${touch ? '点画笔切换手绘白板，重击能把小怪打出板外。点右上角切换视角，拖动右半屏转向，点准星锁定。' : 'T 切换手绘白板，重击能把小怪打出板外。V 切换第三人称，拖动转向，Q 锁定敌人。M 地图，Esc 暂停。'}</p></div>
      <div><h3>${icon('sword')}兵器与特技</h3><p>${touch ? '点兵器、爪印、地图小签' : '1 齐眉棍、2 红缨枪、3 甩棍，Z 循环换兵器，0 切换造型，X 灵宠特技，N 切换场景'}。靠近持械敌人，按 O 或格挡时出招。按住 L 连挡，第二、三次挡住时分别按 F 变招、反击。</p></div>
    </div><div class="actions">${mode === 'menu' ? bigBtn('pairs','双人拆招 · D','alt')+bigBtn('cross', '侧翼拆招', 'alt') : ''}${bigBtn('close', '知道了')}</div>`;
  } else if (panel === 'book') {
    narrow = true;
    html =
      title('Field journal', '武学与奇遇') +
      '<div class="plan">' +
      plans
        .map(
          (p, i) =>
            '<button data-act="strategy" data-id="' +
            i +
            '" class="' +
            (g.strategy === i ? 'on' : '') +
            '">' +
            p.name +
            '</button>',
        )
        .join('') +
      '</div>' +
      '<p>' +
      [
        '自动兼顾输出与生存',
        '自动优先多重劲气、攻速和伤害',
        '自动优先强化灵宠、环刃和回复',
        '升级机会保留在书中，随时回来挑选',
      ][g.strategy] +
      '</p>' +
      (g.credits ? '<div class="actions">' + bigBtn('study', '选择武学 × ' + g.credits) + '</div>' : '') +
      collection() +
      (g.secrets.length
        ? '<div class="curios">' +
          g.secrets
            .map(
              (n) =>
                '<button data-act="secret" data-id="' +
                n +
                '"><strong>' +
                curios[n].title +
                '</strong><span>' +
                curios[n].name +
                '</span>' +
                icon('arrow') +
                '</button>',
            )
            .join('') +
          '</div>'
        : '<p>拾取问号后，可在这里改写算式。</p>') +
      '<div class="actions">' +
      bigBtn('close', '继续游戏') +
      '</div>';
  } else if (panel === 'curio') {
    narrow = true;
    const event = curios[g.event];
    html =
      title('Whiteboard anomaly', '白板奇遇') +
      `<h3 class="equation">${event.title}</h3><p>${event.text}</p>
    <div class="pills"><span style="color:#03695c">${event.gift}</span><span style="color:#bc2816">${event.cost}</span></div>
    <p>这次改写会一直持续到本卷结束。</p>
    <div class="actions">${smallBtn('decline', '擦掉算式')}${bigBtn('agree', '改写规则')}</div>`;
  } else if (panel === 'upgrade') {
    html = title('Level ' + String(g.level).padStart(2, '0'), '选择武学');
    html += `<p>剩余 ${g.credits} 次选择，可叠加　·　${pets[g.pet].name} ${g.tier + 1} 阶</p>`;
    html +=
      '<div class="cardline">' +
      g.offer
        .map(
          (
            u,
            i,
          ) => `<button class="card upgrade" data-act="learn" data-id="${i}" style="--accent:${{ 武学: '#c0311d', 灵契: '#b96c16', 阵法: '#49342c', 身法: '#9c561f', 生机: '#15796f' }[u.tag]}">
      <strong>0${i + 1}</strong><div class="mark">${u.mark}</div><h3>${u.name}</h3><div class="chip">${u.tag} · ${stat(u.id) ? '升至 ' + (stat(u.id) + 1) + ' 阶' : '新武学'}</div><p>${u.info}</p>${pairs
        .filter((a) => !stat(u.id) && ((a.a === u.id && stat(a.b)) || (a.b === u.id && stat(a.a))))
        .map((a) => '<small style="color:#076c64">合式 · ' + a.name + '<br>' + a.text + '</small>')
        .join('')}</button>`,
        )
        .join('') +
      '</div>';
    html += `<button class="text-btn" data-act="reroll" ${g.rerolls ? '' : 'disabled'}>${icon('replay')}重抽 · 剩余 ${g.rerolls} 次</button>`;
  } else if (panel === 'pause' && Net.active) {
    narrow = true;
    html = Net.pause();
  } else if (panel === 'pause' && g.training) {
    narrow = true;
    const b = g.p.block;
    html =
      title('Sparring', '攻防对练') +
      `<p>格挡 ${b.blocks}　精准 ${b.parries}　反击 ${b.counters}</p>
      <p>${touch ? '按住盾牌' : '按住 L'}挡正面来招，闪金光时架起兵器可以弹反。挡住后松开反击。卸下架势能恢复脚下的青色量条。</p>
      <div class="actions">${smallBtn('sound', muted ? '开启声音' : '关闭声音', muted ? 'muted' : 'sound')}${smallBtn('full', '全屏', 'full')}</div>
      <div class="actions">${smallBtn('exit-spar', '退出对练', 'x')}${bigBtn('close', '继续对练')}</div>`;
  } else if (panel === 'pause') {
    narrow = true;
    html =
      title('Intermission', '暂停') +
      results(g) +
      `<p>${pets[g.pet].name} ${g.tier + 1} 阶　·　${pets[g.pet].ult}　·　封印 ${g.captured}/3</p>` +
      collection();
    html += `<div class="actions">${smallBtn('guide', '玩法', 'book')}${smallBtn('sound', muted ? '开启声音' : '关闭声音', muted ? 'muted' : 'sound')}${smallBtn('full', '全屏', 'full')}</div>
    <div class="actions">${smallBtn('abandon', '结束本局', 'home')}${bigBtn('close', '继续游戏')}</div>`;
  } else if (panel === 'abandon') {
    narrow = true;
    closable = false;
    html =
      title('Return', '结束本局？') +
      `<p>本局武学会清空，击倒纪录会保留。</p><div class="actions">${smallBtn('pause', '继续留在这里')}${bigBtn('leave', '返回主页')}</div>`;
  } else if (panel === 'map') {
    narrow = true;
    html =
      title('Map  /  ' + g.round, '白板全图') +
      `<p>点选任意位置自动赶路，手动移动可中断。</p><canvas id="chart" width="800" height="800"></canvas><p>黑点是你　◆ 秘卷　? 奇遇　<span style="color:#13796b">✚ 补给</span>　<span style="color:#be3120">● 敌人</span></p>`;
  } else if (panel === 'win' || panel === 'lose') {
    narrow = true;
    closable = false;
    const win = panel === 'win';
    html =
      title(win ? 'Chapter cleared' : 'Run complete', win ? Realms.bossName(g.boss) + '已破' : '墨尽收势') +
      results(g) +
      collection();
    html += `<p>${win ? (g.support ? '搭档将随你挑战下一位首领。' : '下一卷会重绘地图，恢复全部生命，保留已学武学。') : '最佳击倒 ' + preferences.record + '　·　已通关 ' + preferences.loops + ' 卷'}</p>`;
    html += `<div class="actions">${smallBtn('home', '返回主页', 'home')}${bigBtn(win ? 'next' : 'again', win ? (g.support ? '挑战下一位' : '再闯一卷') : '再来一局')}</div>`;
  }
  layer.innerHTML = `<div class="sheet ${narrow ? 'narrow' : ''}" role="dialog" aria-modal="true" aria-labelledby="sheet-title">${closable ? '<button class="close" aria-label="关闭" data-act="close">' + icon('x') + '</button>' : ''}${html}</div>`;
  if (panel === 'map') paintMap();
  if (panel === 'pause') {
    fsIcon();
    if (Net.active) $('#addr').value = Net.invite;
  }
}
function paintMap() {
  const chart = $('#chart'),
    p = chart.getContext('2d'),
    g = G,
    r = 368 / RADIUS;
  p.translate(400, 400);
  p.lineJoin = p.lineCap = 'round';
  p.fillStyle = '#ece0c9';
  p.fillRect(-370, -370, 740, 740);
  for (let i = -4; i <= 4; i++) {
    const j = i * 74;
    line([j, -370, j, 370], '#907a552e', 2, p);
    line([-370, j, 370, j], '#907a552e', 2, p);
  }
  p.lineWidth = 4;
  p.strokeStyle = ink;
  p.strokeRect(-370, -370, 740, 740);
  p.textAlign = 'center';
  p.textBaseline = 'middle';
  for (let a of g.land) disc(a.x * r, a.y * r, 5, '#66583921', null, 1, 4, p);
  for (let a of g.items)
    if (!a.used) {
      p.fillStyle =
        a.type === 'heal' ? jade : a.type === 'chest' ? ink : a.type === 'mystery' ? '#80381d' : gold;
      p.font = a.type === 'mystery' ? '900 38px Arial' : 'bold 26px Arial';
      p.fillText(
        a.type === 'heal' ? '✚' : a.type === 'chest' ? '◆' : a.type === 'mystery' ? '?' : '✦',
        a.x * r,
        a.y * r,
      );
    }
  for (let f of g.foes)
    disc(f.x * r, f.y * r, f === g.boss ? 24 : 4.7, scarlet, null, 1, f === g.boss ? 24 : 4.7, p);
  for (let s of g.seals) {
    const x = s.x * r,
      y = s.y * r;
    disc(x, y, 35, cream, s.col, 5, 35, p);
    p.fillStyle = s.col;
    p.font = 'bold 40px Arial';
    p.fillText(s.done ? '✓' : s.icon, x, y);
    p.font = 'bold 25px sans-serif';
    p.lineWidth = 6;
    p.strokeStyle = cream;
    p.strokeText(s.name, x, y + 55);
    p.fillText(s.name, x, y + 55);
  }
  if (g.party)
    for (const s of g.party)
      if (s.id !== Net.id) {
        disc(s.p.x * r, s.p.y * r, 15, Net.colors[s.id], cream, 3, 15, p);
        p.font = 'bold 17px Arial';
        p.fillStyle = cream;
        p.fillText(s.p.hp > 0 ? 'P' + s.id : '+', s.p.x * r, s.p.y * r);
      }
  disc(g.p.x * r, g.p.y * r, 14, ink, cream, 4, 14, p);
  if (g.boss) {
    p.fillStyle = cream;
    p.font = 'bold 31px Arial';
    p.fillText('∞', g.boss.x * r, g.boss.y * r);
  }
  chart.onpointerdown = (e) => {
    const box = chart.getBoundingClientRect(),
      side = min(box.width, box.height),
      s = (RADIUS * 800) / 368 / side;
    g.waypoint = {
      x: clamp((e.clientX - box.x - box.width / 2) * s, -RADIUS, RADIUS),
      y: clamp((e.clientY - box.y - box.height / 2) * s, -RADIUS, RADIUS),
    };
    const near = g.seals.find((v) => dist(v, g.waypoint) < 185);
    if (near) g.waypoint = { x: near.x, y: near.y };
    if (g.fp) {
      g.lock = null;
      g.turn = angle(g.p, g.waypoint) + PI / 2;
    }
    playSound('click');
    closePanel();
    Net.action('way', g.waypoint);
  };
}

function motionVector() {
  if ((G.training?.duo || G.support) && G.activeSeat?.id > 1) return G.activeSeat.move;
  const down = (...codes) => (codes.some((k) => keys.has(k)) ? 1 : 0);
  const fp = G.fp;
  const u =
    (fp ? down('KeyD') - down('KeyA') : down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')) +
    (stick?.u || 0);
  const v = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') + (stick?.v || 0);
  const a = G.fp && G.lock ? angle(G.p, G.lock) + PI / 2 : battleYaw(G),
    m = hypot(u, v);
  return {
    x: (u * cos(a) - v * sin(a)) / max(1, m),
    y: (v * cos(a) + u * sin(a)) / max(1, m),
    mag: min(m, 1),
  };
}
function full() {
  const isFull = document.fullscreenElement || document.webkitFullscreenElement;
  try {
    const fn = isFull
      ? document.exitFullscreen || document.webkitExitFullscreen
      : stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (fn) {
      const r = fn.call(isFull ? document : stage);
      if (r) r.catch(() => {});
    } else {
      stage.classList.toggle('fit');
      resize();
    }
  } catch {}
}
function fsIcon() {
  const on = document.fullscreenElement || document.webkitFullscreenElement;
  const other = $('#layer [data-act=full]');
  if (other) other.innerHTML = icon(on ? 'shrink' : 'full') + (on ? '退出全屏' : '全屏');
  let b = $('#menu [data-act=full]');
  b.innerHTML = icon(on ? 'shrink' : 'full');
  b.title = b.ariaLabel = on ? '退出全屏' : '全屏';
}
document.addEventListener('fullscreenchange', fsIcon);
document.addEventListener('webkitfullscreenchange', fsIcon);
function runAction(key, i) {
  if (!ready) return;
  if (G?.won && !G.ended) return;
  if (key === 'sound') {
    if (!unlocked) muted = false;
    else muted = !muted;
    preferences.mute = muted;
    save();
    unlock();
    updateAudio();
    playSound('click');
    return;
  }
  unlock();
  if (!['block', 'spin', 'kick', 'dash', 'ult', 'view', 'learn'].includes(key)) playSound('click', 0.72);
  switch (key) {
    case 'book':
      openPanel('book');
      break;
    case 'strategy':
      G.strategy = i;
      preferences.strategy = i;
      save();
      if (i !== 3) resolveCredits();
      renderPanel();
      updateHUD();
      break;
    case 'study':
      offer();
      break;
    case 'secret':
      if (G.secrets.includes(i)) {
        G.event = i;
        openPanel('curio');
      }
      break;
    case 'realms':
    case 'lan':
      openPanel(key);
      break;
    case 'join':
      Net.join();
      break;
    case 'netmode':
    case 'netrealm':
    case 'netpet':
    case 'netarm':
      Net.choose(key, i);
      break;
    case 'disconnect':
      Net.leave();
      break;
    case 'copy':
      Net.copy();
      break;
    case 'trial':
      if ($('#with-allies')?.checked) {
        Crown.party(i);
        break;
      }
      newGame(preferences.selected, false, i, true);
      G.lock = G.boss;
      break;
    case 'mantle':
      Mantle.use();
      break;
    case 'weapon':
      Arms.equip();
      break;
    case 'stunt':
      Stunts.trigger();
      break;
    case 'realm':
      Realms.change();
      break;
    case 'relay':
      Relay.request();
      break;
    case 'switch-role':
      Relay.rotate();
      break;
    case 'pairs':Paired.practice(1);break;
    case 'cross':
      Crossing.practice();
      break;
    case 'troupe':
      Troupe.start();
      break;
    case 'trio':
      Team.practice(true);
      break;
    case 'duo':
      Team.practice();
      break;
    case 'silk-duel':
      Duel.practice('silk');
      break;
    case 'live':
      Duel.practice(true);
      break;
    case 'practice':
      Duel.practice();
      break;
    case 'exit-spar': {
      const duo = G.training?.duo;
      home();
      if (!duo) runAction('studio');
      break;
    }
    case 'forge':
      if (G?.training?.company) break;
      preferences.forge = preferences.forge === false;
      save();
      if (panel === 'studio') renderPanel();
      else if (G) notice(preferences.forge ? '机关武者' : '墨绘武者', 1.1);
      break;
    case 'studio':
      chosen = preferences.selected;
      gallery.arm = Arms.preferred();
      gallery.yaw = 0;
      gallery.time = 0;
      gallery.auto = true;
      gallery.solo = false;
      gallery.act = 0;
      gallery.pitch = 0.12;
      gallery.speed = 1;
      openPanel(key);
      break;
    case 'showarm':
      if (!Arms.valid(i)) break;
      gallery.arm = i;
      preferences.weapon = i;
      save();
      gallery.act = 2;
      gallery.time = 0.08;
      Quill.tracks.delete('gallery');
      renderPanel();
      break;
    case 'solo':
      gallery.solo = !gallery.solo;
      gallery.act = 0;
      gallery.time = 0;
      gallery.arm = Arms.preferred();
      gallery.yaw = 0;
      Quill.tracks.delete('gallery');
      renderPanel();
      break;
    case 'rotate':
      gallery.auto = !gallery.auto;
      renderPanel();
      break;
    case 'motion':
      Quill.tracks.delete('gallery');
      const nextAct = gallery.solo && i > 3 ? 3 : i;
      gallery.time =
        !gallery.solo && gallery.act === nextAct && [2, 7].includes(nextAct)
          ? (floor(gallery.time / 2.33) + 1) * 2.33 + 0.001
          : 0;
      gallery.act = nextAct;
      renderPanel();
      break;
    case 'slow':
      gallery.speed = gallery.speed === 1 ? 0.28 : 1;
      renderPanel();
      break;
    case 'paper':
      if (mode === 'menu') newGame(preferences.selected, true);
      else if (playing()) Doodle.toggle();
      break;
    case 'start':
    case 'again':
      if (key === 'again' && G?.support) {
        Crown.party(G.realm);
        break;
      }
      if (key === 'again' && G?.trial) newGame(preferences.selected, false, G.realm, true);
      else newGame(preferences.selected, key === 'again' && G?.paper);
      break;
    case 'bring':
      preferences.selected = chosen;
      save();
      newGame(chosen);
      break;
    case 'next':
      if (G.support) {
        Crown.party((G.realm + 1) % 4);
        break;
      }
      G.rerolls += 2;
      nextBoard();
      updateAudio();
      flashScreen();
      break;
    case 'pet':
      chosen = i;
      renderPanel();
      playSound(i === 0 ? 'cat' : 'ping', 0.71);
      break;
    case 'pets':
      chosen = preferences.selected;
      openPanel(key);
      break;
    case 'replay':
      startIntro();
      break;
    case 'skip':
    case 'home':
      home();
      break;
    case 'pause':
    case 'map':
    case 'guide':
    case 'abandon':
      openPanel(key);
      break;
    case 'leave':
      finish(false);
      home();
      break;
    case 'agree':
    case 'decline': {
      let g = G,
        i = g.event;
      if (key === 'agree') {
        g.vows[i] = true;
        if (i === 0) {
          g.p.maxhp -= 18;
          g.p.hp = min(g.p.hp, g.p.maxhp);
        }
        notice('算式改写  ·  ' + curios[i].name, 2.5);
        playSound('quake', 0.66);
        wave(g.p, 214, scarlet, 0.76);
      }
      g.secrets = g.secrets.filter((n) => n !== i);
      g.event = null;
      g.p.inv = max(0.85, g.p.inv);
      panel = 'book';
      closePanel();
      break;
    }
    case 'learn':
      learn(i);
      break;
    case 'reroll':
      if (G.rerolls > 0) {
        G.rerolls--;
        if (deal(G.reward)) renderPanel();
      }
      break;
    case 'full':
      full();
      break;
    case 'close':
      closePanel();
      break;
    case 'lock':
      switchTarget();
      break;
    case 'block':
      break;
    case 'kick':
      Technique.kick();
      break;
    case 'jump':
      Martial.jump();
      break;
    case 'spin':
      Quill.twirl();
      break;
    case 'dash':
      doDash();
      break;
    case 'view':
      changeView();
      break;
    case 'ult':
      castPet();
      break;
  }
}
// Secondary touches (for example, when a thumb is holding the stick or
// shield) need not generate a click. Act on contact, consume the matching click.
const touchActions = new WeakMap();
// The second thumb can flick the cloak while the first continues steering.
// Resolve on release so a long press never spends the attack cooldown.
const robeButton = $('#gear [data-act=mantle]');
let robePointer = null;
robeButton.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch' || !playing() || robePointer != null) return;
  e.preventDefault();
  robePointer = e.pointerId;
  touchActions.set(robeButton, e.timeStamp);
  robeButton.setPointerCapture(robePointer);
});
robeButton.addEventListener('pointerup', (e) => {
  if (e.pointerId !== robePointer) return;
  robePointer = null;
  const toggle = e.timeStamp - touchActions.get(robeButton) >= 450;
  touchActions.set(robeButton, e.timeStamp);
  if (playing()) Mantle.use(toggle);
});
robeButton.addEventListener('lostpointercapture', (e) => {
  if (e.pointerId === robePointer) robePointer = null;
});
for (const button of $$('.moves button:not([data-act=block]),#gear button[data-act=relay]')) {
  button.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || !playing()) return;
    e.preventDefault();
    touchActions.set(button, e.timeStamp);
    button.setPointerCapture(e.pointerId);
    runAction(button.dataset.act);
  });
}
stage.addEventListener('click', (e) => {
  const target = e.target.closest('button');
  if (target && !target.disabled) {
    if (
      e.detail &&
      touchActions.has(target) &&
      (e.pointerType === 'touch' || e.timeStamp - touchActions.get(target) < 750)
    ) {
      touchActions.delete(target);
      return;
    }
    target.blur();
    runAction(target.dataset.act, Number(target.dataset.id));
  } else if (e.target === layer && ['map', 'guide', 'pets', 'pause'].includes(panel)) closePanel();
  else if (!unlocked) unlock();
});
window.addEventListener('keydown', (e) => {
  if (!ready || e.metaKey || e.ctrlKey || e.altKey) return;
  if (['Space', 'Enter'].includes(e.code) && document.activeElement.tagName === 'BUTTON') return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  unlock();
  let code = e.code;
  if (mode === 'intro') {
    if (['Escape', 'Space', 'Enter'].includes(code)) home();
    return;
  }
  if (code === 'Digit0' && G?.training?.company) return;
  if (code === 'Digit0' && (panel === 'studio' || playing())) return runAction('forge');
  if (panel) {
    if (panel === 'studio' && code === 'KeyO') runAction('silk-duel');
    else if (panel === 'lan' && code === 'Enter') runAction('join');
    else if (panel === 'studio' && code === 'KeyZ' && !gallery.solo)
      runAction('showarm', Arms.cycle(gallery.arm));
    else if (panel === 'studio' && !gallery.solo && /^Digit[123]$/.test(code))
      runAction('showarm', Number(code.slice(-1)));
    else if (panel === 'studio' && code === 'KeyK') runAction('motion', 7);
    else if (panel === 'studio' && code === 'KeyR') runAction('motion', 4);
    else if (panel === 'studio' && code === 'KeyJ') runAction('motion', 5);
    else if (panel === 'studio' && code === 'Space') runAction('motion', 6);
    else if (panel === 'upgrade' && /^Digit[123]$/.test(code)) learn(Number(code.slice(-1)) - 1);
    else if (['pets', 'studio'].includes(panel) && /^Digit[123]$/.test(code))
      runAction('pet', Number(code.slice(-1)) - 1);
    else if (code === 'Enter' && panel === 'pets') runAction('bring');
    else if (code === 'KeyB' && ['upgrade', 'book', 'curio'].includes(panel)) {
      G.event = null;
      panel = 'book';
      closePanel();
    } else if (code === 'KeyM' && panel === 'map') closePanel();
    else if (code === 'Escape') {
      if (['win', 'lose'].includes(panel)) return;
      if (panel === 'abandon') openPanel('pause');
      else closePanel();
    }
    return;
  }
  if (mode === 'menu') {
    if (code === 'KeyD') runAction('pairs');
    if (code === 'KeyG') runAction('cross');
    if (code === 'KeyO') runAction('silk-duel');
    if (code === 'KeyT') runAction('paper');
    if (code === 'Enter' || code === 'Space') runAction('start');
    return;
  }
  if (!playing()) return;
  if (G.training?.cross && code === 'KeyO') return Crossing.practice();
  if (G.training?.company && code === 'KeyO') return Troupe.start(G.training.highAngle);
  if (code==='KeyO')return Paired.request();
  if (G.training?.company && code === 'KeyB') {
    G.training.highAngle = !G.training.highAngle;
    updateHUD();
    return;
  }
  if (G.training && code === 'Escape') {
    runAction('exit-spar');
    return;
  }
  if (Net.active && ['KeyB', 'KeyT'].includes(code)) {
    notice(code === 'KeyT' ? '联机按 V 切换俯视和第三人称' : '联机时队伍自动学习武学', 1.6);
    return;
  }
  if (G.training && ['KeyB', 'KeyM'].includes(code)) return;
  if (G.support && code === 'KeyT') return;
  if (G.training?.duo && code === 'KeyT') return Relay.rotate();
  keys.add(code);
  if (code === 'KeyZ') Arms.equip();
  if (/^Digit[123]$/.test(code)) Arms.equip(Number(code.slice(-1)));
  if (code === 'KeyN') Realms.change();
  if (code === 'KeyI') Mantle.use();
  if (code === 'KeyY') Mantle.use(true);
  if (code === 'KeyX') Stunts.trigger();
  if (code === 'Space' || code === 'ShiftLeft') doDash();
  if (code === 'KeyL' || code === 'KeyG') Duel.press();
  if (code === 'KeyC') Companions.command();
  if (code === 'KeyU') Relay.request();
  if (code === 'KeyJ') Martial.jump();
  if (code === 'KeyH') Acro.flip();
  if (code === 'KeyK') Technique.kick();
  if (code === 'KeyT') Doodle.toggle();
  if (code === 'KeyR') Quill.twirl();
  if (code === 'KeyF') Fracture.strike();
  if (code === 'KeyE') castPet();
  if (code === 'KeyV') changeView();
  if (code === 'KeyQ' && G.fp) switchTarget();
  if (code === 'KeyB') openPanel('book');
  if (code === 'KeyM') openPanel('map');
  if (code === 'Escape' || code === 'KeyP') openPanel('pause');
});
let guardPointer = null;
const guardButton = $('[data-act=block]');
const holding = () => keys.has('KeyL') || keys.has('KeyG') || guardPointer != null;
window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if ((e.code === 'KeyL' || e.code === 'KeyG') && !holding()) Duel.release();
});
guardButton.addEventListener('pointerdown', (e) => {
  if (!playing() || guardPointer != null) return;
  unlock();
  guardPointer = e.pointerId;
  guardButton.setPointerCapture(e.pointerId);
  Duel.press();
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
  guardButton.addEventListener(type, (e) => {
    if (e.pointerId !== guardPointer) return;
    guardPointer = null;
    if (holding()) return;
    if (type === 'pointerup') Duel.release();
    else if (!Net.action('cancel')) Duel.resetHold(G?.p);
  });
let tapStart = null;
world.addEventListener('pointerdown', (e) => {
  unlock();
  if (!playing()) return;
  if (e.button === 2) {
    e.preventDefault();
    Companions.command(e);
    return;
  }
  world.setPointerCapture(e.pointerId);
  tapStart = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
  const k = W / world.clientWidth;
  if (G.fp && (e.pointerType === 'mouse' || e.clientX > world.clientWidth * 0.48)) {
    look = { id: e.pointerId, x: e.clientX, y: e.clientY };
    G.turn = null;
  } else {
    stick = { id: e.pointerId, x: e.clientX * k, y: e.clientY * k, u: 0, v: 0 };
  }
});
world.addEventListener('pointermove', (e) => {
  if (!playing()) return;
  if (look?.id === e.pointerId) {
    if (abs(e.clientX - look.x) > 1) G.lock = null;
    G.yaw += (e.clientX - look.x) * 0.006;
    G.tilt = clamp(G.tilt + (e.clientY - look.y) * 0.003, -0.108, 0.38);
    look.x = e.clientX;
    look.y = e.clientY;
    G.turn = null;
  }
  if (stick?.id === e.pointerId) {
    const dx = (e.clientX * W) / world.clientWidth - stick.x,
      dy = (e.clientY * H) / world.clientHeight - stick.y;
    const n = max(45, hypot(dx, dy));
    stick.u = dx / n;
    stick.v = dy / n;
  }
});
function release(e) {
  if (tapStart?.id === e.pointerId) {
    if (
      e.type === 'pointerup' &&
      playing() &&
      hypot(e.clientX - tapStart.x, e.clientY - tapStart.y) < 8 &&
      performance.now() - tapStart.t >= 380
    ) {
      Companions.command(e);
    } else if (
      e.type === 'pointerup' &&
      playing() &&
      hypot(e.clientX - tapStart.x, e.clientY - tapStart.y) < 8 &&
      performance.now() - tapStart.t < 325
    ) {
      const rect = world.getBoundingClientRect();
      Fracture.strike(
        G.paper
          ? Doodle.pointer(e, rect)
          : atan2(
              (e.clientY - rect.top - rect.height * 0.52) / 0.76,
              e.clientX - rect.left - rect.width * 0.5,
            ),
      );
    }
    tapStart = null;
  }
  if (look?.id === e.pointerId) look = null;
  if (stick?.id === e.pointerId) stick = null;
}
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
  world.addEventListener(name, release);
world.addEventListener('contextmenu', (e) => e.preventDefault());
let focusHold = false;
window.addEventListener('blur', () => {
  clearInput();
  focusHold = true;
});
window.addEventListener('focus', () => {
  lastFrame = performance.now();
  focusHold = false;
});
document.addEventListener('visibilitychange', () => {
  clearInput();
  updateAudio();
  lastFrame = performance.now();
});
let lastFrame = 0,
  paintHud = 0;
// Exposed to the local motion lab only. A step advances the actual simulation.
const labPlayback = { rate: 1, steps: 0 };
if (window.parent !== window)
  window.forgeScene = (scene, arg) => {
    if (!ready) return false;
    if (scene === 'rate') {
      labPlayback.rate = arg;
      labPlayback.steps = 0;
      return true;
    }
    if (scene === 'step') {
      labPlayback.rate = 0;
      labPlayback.steps++;
      return true;
    }
    if (scene === 'forge') {
      runAction('forge');
      return true;
    }
    if (scene === 'sound') {
      runAction('sound');
      return true;
    }
    if (scene === 'resume') {
      unlock();
      updateAudio();
      return true;
    }
    home();
    keys.clear();
    if (scene === 'boss') {
      unlock();
      Crown.party(arg);
    } else if (scene === 'overhead') Troupe.start(true);
    else if (scene === 'intro') startIntro();
    else if (scene === 'pet') {
      runAction('studio');
      runAction('solo');
      runAction('motion', 3);
    } else if (scene === 'arm') {
      runAction('studio');
      runAction('motion', 2);
    } else if (scene === 'menu') return true;
    else if (
      [
        'live',
        'practice',
        'silk-duel',
        'duo',
        'troupe',
        'pairs',
        'cross',
        'trio',
        'start',
        'paper',
        'studio',
      ].includes(scene)
    )
      runAction(scene);
    return true;
  };
function frame(now) {
  let dt = clamp((now - lastFrame) / 1000, 0, 0.065);
  if (!Net.active) {
    if (labPlayback.steps > 0) {
      dt = 1 / 60;
      labPlayback.steps--;
    } else if (labPlayback.rate === 0) {
      lastFrame = now;
      requestAnimationFrame(frame);
      return;
    } else dt *= labPlayback.rate;
  }
  lastFrame = now;
  if (!document.hidden) {
    elapsed += dt;
    soundtrack.advance(dt);
    c.setTransform(px, 0, 0, px, 0, 0);
    c.globalAlpha = 1;
    if (mode === 'intro') {
      introTime += dt;
      introFrame(introTime);
    } else if (mode === 'menu') {
      menuFrame(dt);
    } else if (G) {
      if (Net.active) Net.draw(dt, now);
      else if (!panel && !focusHold) {
        const g = G;
        cameraMove(dt);
        g.slow = max(0, g.slow - dt);
        const held = min(dt, g.hitStop);
        g.hitStop -= held;
        let remain = (dt - held) * (g.slow > 0 ? 0.42 : 1);
        while (remain > 0.000001 && !panel) {
          const d = min(1 / 60, remain);
          simulate(d);
          remain -= d;
        }
        if (now > paintHud) {
          updateHUD();
          paintHud = now + 70;
        }
      }
      playFrame();
    }
  }
  requestAnimationFrame(frame);
}
Promise.all(resources)
  .then(() => {
    artMaterials();
    ready = true;
    lastFrame = performance.now();
    displayMode();
    Net.init();
    if (location.hash === '#pairs' && !Net.active) Paired.practice(1);
    else if (location.hash === '#cross' && !Net.active) Crossing.practice();
    else if ((location.hash === '#troupe' || window.troupeStart) && !Net.active) Troupe.start();
    requestAnimationFrame(frame);
  })
  .catch((err) => {
    console.error(err);
    $('#cinema').innerHTML = '<p>图像载入失败，请重新打开游戏文件。</p>';
  });
