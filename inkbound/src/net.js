// Browser input, snapshot interpolation, ally rendering and invitation UI.
// A single HTML file remains fully playable without a network or local server.
const Net = (() => {
  const room = new URLSearchParams(location.search).get('room');
  const linked = location.protocol === 'http:' && /^[a-f0-9]{20}$/.test(room || '');
  const colors = ['', '#ee4b27', '#00918b', '#a568cf', '#dc9312'];
  const scarves = [
    null,
    [0xf4341c, 0xa31611],
    [0x0cbba8, 0x035756],
    [0xa672fc, 0x4a2477],
    [0xffbd24, 0x9b540c],
  ];
  let socket = null,
    self = 0,
    invite = '',
    status = '',
    online = false,
    lastSend = 0,
    lastFrameAt = 0;
  let pet = preferences.selected,
    loadout = Arms.valid(preferences.weapon) ? preferences.weapon : 0,
    realm = preferences.realm || 0,
    trial = 0;
  const tracks = [],
    binds = [];
  function init() {
    if (linked) {
      home();
      openPanel('lan');
    }
  }
  function choices(name, labels, selected) {
    return (
      '<div class="plan">' +
      labels
        .map(
          (s, i) =>
            `<button data-act="${name}" data-id="${i}" class="${selected === i ? 'on' : ''}">${s}</button>`,
        )
        .join('') +
      '</div>'
    );
  }
  function lobby() {
    let html = title('LAN  /  01 — 04', '四人同卷');
    if (!linked) {
      return (
        html +
        '<p>与同一局域网的伙伴一起闯关。每人带一只灵宠，共享武学和封印进度。</p><div class="lan-help"><b>房主</b><p>在游戏文件夹双击「启动联机.command」。房间页会自动打开，终端窗口保持开启。</p><b>队友</b><p>在同一网络打开房主的邀请链接，选好灵宠即可加入。手机也能参战。</p></div><p>按住 L 托举，队友按 J 踩肩或踏杆。空中接力时，依次按 U 挑飞、追击、重砸。</p><div class="actions">' +
        smallBtn('close', '返回') +
        bigBtn('trio', '三人合练') +
        bigBtn('duo', '双人合练') +
        '</div>'
      );
    }
    html += '<p>先入场的玩家选择关卡。按住格挡托举，队友靠近按跳跃，可踩肩或踏杆突进。</p>';
    html +=
      '<div class="lan-choices"><b>同行灵宠</b>' +
      choices(
        'netpet',
        pets.map((p) => p.name),
        pet,
      );
    html += '<b>起始兵器</b>' + choices('netarm', ['自动', ...Arms.playable.map((id) => Arms.names[id])], loadout);
    html += '<b>旅程</b>' + choices('netmode', ['自由探索', '首领试炼'], trial);
    html +=
      '<b>起始场景</b>' +
      choices(
        'netrealm',
        Realms.list.map((r) => r.name),
        realm,
      ) +
      '</div>';
    html += '<p class="lan-state">' + (status || '队友倒地后，靠近 1.5 秒即可救起。') + '</p>';
    return (
      html +
      '<div class="actions"><button class="swipe" data-act="join" ' +
      (socket ? 'disabled' : '') +
      '>' +
      (socket ? '连接中…' : '加入战局') +
      icon('arrow') +
      '</button></div>'
    );
  }
  function choose(key, i) {
    if (key === 'netpet') pet = i;
    if (key === 'netarm') loadout = Arms.valid(i) ? i : 0;
    if (key === 'netmode') trial = i;
    if (key === 'netrealm') realm = i;
    renderPanel();
  }
  function pause() {
    return (
      title('LAN  /  P' + self, '同行队伍') +
      '<p>联机时战斗会继续。队长可按 N 切换场景。</p>' +
      '<div class="lan-invite"><input id="addr" aria-label="邀请链接" readonly><button data-act="copy">复制邀请</button></div>' +
      '<p>将链接发给同一局域网的可信队友。链接包含开场白板照片。</p>' +
      '<div class="actions">' +
      smallBtn('sound', muted ? '开启声音' : '关闭声音', muted ? 'muted' : 'sound') +
      smallBtn('full', '全屏', 'full') +
      '</div>' +
      '<div class="actions">' +
      smallBtn('disconnect', '离开房间', 'x') +
      bigBtn('close', '继续战斗') +
      '</div>'
    );
  }
  async function copy() {
    const input = $('#addr');
    input.focus();
    input.select();
    let ok = false;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(invite);
        ok = true;
      } else ok = document.execCommand('copy');
    } catch {}
    const b = $('[data-act=copy]');
    if (b) b.textContent = ok ? '已复制' : '请手动复制';
  }
  function stop() {
    const ws = socket;
    socket = null;
    online = false;
    self = 0;
    lastSend = 0;
    status = '';
    tracks.length = binds.length = 0;
    if (ws) ws.close();
    $('#roster').replaceChildren();
    hud.classList.remove('online');
  }
  function leave() {
    stop();
    home();
    if (linked) openPanel('lan');
  }
  function join() {
    if (!linked || socket) return;
    const ws = (socket = new WebSocket('ws://' + location.host + '/play?room=' + room));
    status = '正在连接房间';
    renderPanel();
    const timeout = setTimeout(() => {
      if (!online && socket === ws) ws.close();
    }, 9000);
    ws.onopen = () => {
      const weapon = loadout || undefined;
      ws.send(JSON.stringify({ key: 'join', pet, realm, trial: !!trial, weapon }));
    };
    ws.onmessage = (e) => {
      if (ws !== socket) return;
      const data = JSON.parse(e.data);
      if (data.hello) {
        self = data.hello;
        invite = data.invite;
        return;
      }
      if (self) receive(data);
    };
    ws.onclose = (e) => {
      clearTimeout(timeout);
      if (ws !== socket) return;
      const count = G?.kills || 0;
      stop();
      home();
      status =
        e.code === 4001
          ? '房间已满或正在结算，请稍后再试。'
          : e.code === 4002
            ? '队伍全员倒地 · 本局击倒 ' + count + ' 名敌人'
            : '连接已断开，请检查房主窗口和局域网。';
      openPanel('lan');
    };
  }
  function send(key, val) {
    if (!online || !G || socket?.readyState !== 1) return;
    const m = panel || focusHold || key === 'cancel' ? { x: 0, y: 0 } : motionVector();
    socket.send(JSON.stringify({ key, val, x: m.x, y: m.y, fp: G.fp, yaw: G.yaw, lock: G.lock?.uid }));
    lastSend = performance.now();
  }
  function action(key, val) {
    if (!online) return false;
    if (key === 'realm' && G?.party?.[0].id !== self) {
      notice('由队长切换场景', 1.5);
      return true;
    }
    if (!panel || key === 'cancel' || key === 'way') send(key, val);
    return true;
  }
  function track(prev, next) {
    if (!prev || !next || dist(prev, next) > 115) return;
    tracks.push([next, prev.x, prev.y, next.x, next.y]);
  }
  function receive(data) {
    const me = data.party.find((s) => s.id === self);
    if (!me) return;
    const fresh = !online || !G || G.seed !== data.seed || G.round !== data.round;
    if (fresh) {
      online = false;
      newGame(me.pet, false, data.realm, data.trial, data);
      online = true;
      hud.classList.add('online');
      G.toast = 0;
    }
    const g = G,
      locked = g.lock?.uid,
      prevHP = g.p.hp;
    tracks.length = binds.length = 0;
    if (!fresh) {
      const previous = new Map(g.foes.map((f) => [f.uid, f]));
      for (const f of data.foes) {
        const old = previous.get(f.uid);
        if (f.snare || f.bind) {
          // Interpolate the pivot, never the target independently. A straight
          // chord across the arc would shorten the shaft-to-shoulder distance.
          const p = data.party.find((x) => x.id === (f.snare || f.bind).pid)?.p;
          if (p?.silk?.uid === f.uid) {
            const prior = g.party.find((x) => x.id === p.pid)?.p;
            const dir = angle(p, f);
            const delta =
              prior && (old?.snare || old?.bind)?.pid === p.pid ? wrap(angle(prior, old) - dir) : 0;
            binds.push({ p, foe: f, dir, delta, r: dist(p, f), actor: p.heading, heading: f.heading });
          }
        } else track(old, f);
        if (f.juggle && old?.juggle) tracks.push([f.juggle, old.juggle.z, 'z', f.juggle.z]);
      }
      if (data.relay && data.relay.uid === g.relay?.uid && data.relay.stage !== 'land') {
        track(g.relay, data.relay);
        tracks.push([data.relay, g.relay.z, 'z', data.relay.z]);
      }
      for (const s of data.party) {
        const old = g.party.find((b) => s.id === b.id);
        track(old?.p, s.p);
        if (s.p.airAction && old?.p.airAction) {
          for (const k of ['z', 'air', 'brace']) tracks.push([s.p.form, old.p.form[k], k, s.p.form[k]]);
          if (
            s.p.tech?.relayStep &&
            s.p.tech.relayStep === old.p.tech?.relayStep &&
            s.p.tech.stopped === old.p.tech.stopped
          )
            tracks.push([s.p, old.p.swing, 'swing', s.p.swing]);
        }
        const a = s.p.acro;
        if (a && a.kind === old?.p.acro?.kind) {
          // Keep vertically moving feet and the helper on one snapshot clock.
          const fields = [
            [a, old.p.acro, 't'],
            ...['z', 'air', 'turn', 'tuck', 'brace'].map((k) => [s.p.form, old.p.form, k]),
          ];
          for (const [o, b, k] of fields) tracks.push([o, b[k], k, o[k]]);
        }
        track(old?.buddy, s.buddy);
        if (old?.p.weapon !== s.p.weapon) Quill.tracks.delete(s.id === self ? 'avatar' : 'ally' + s.id);
      }
    }
    lastFrameAt = performance.now();
    data.flash = prevHP > me.p.hp ? 0.38 : g.flash;
    if (data.contact?.pid !== self) {
      data.contact = null;
      if (prevHP <= me.p.hp) data.intensity *= 0.29;
    }
    if (me.p.reveal && me.p.reveal.since > data.time - 1.2) data.showcase = me.p.reveal;
    Object.assign(g, data);
    g.p = me.p;
    g.pet = me.pet;
    g.buddy = me.buddy;
    g.waypoint = me.waypoint;
    g.boss = g.foes.find((f) => f.kind === 'boss') || null;
    g.lock = (fresh && g.trial && g.fp ? g.boss : g.foes.find((f) => f.uid === locked)) || null;
    g.here = g.seals.find((s) => !s.done && dist(s, me.p) < 165);
    for (const n of data.destroyed) if (g.props[n]) g.props[n].broken = true;
    g.broken = data.destroyed.length;
    if (data.message) notice(...data.message);
    for (const sound of data.sounds) if (cues[sound[0]]) playSound(...sound);
    if (fresh) {
      send();
      updateHUD();
      roster();
    }
  }
  function roster() {
    const rows = G.party
      .map((s) => {
        const p = s.p;
        const who = 'P' + s.id + (s.id === self ? ' 我' : '') + (s === G.party[0] ? ' · 队长' : '');
        const status =
          p.hp <= 0
            ? s.revive
              ? '救援 ' + round(100 * s.revive) + '%'
              : '待救援'
            : Arms.names[p.weapon] + ' · ' + Math.ceil(p.hp);
        return `<span style="--player:${colors[s.id]}">${who}　${status}</span>`;
      })
      .join('');
    const el = $('#roster');
    if (el.innerHTML !== rows) el.innerHTML = rows;
  }
  function draw(dt, now) {
    const f = clamp((performance.now() - lastFrameAt) / 33);
    for (const [o, x, y, u, v] of tracks) {
      if (typeof y === 'string') {
        o[y] = mix(x, u, f);
        continue;
      }
      o.x = mix(x, u, f);
      o.y = mix(y, v, f);
    }
    for (const { p, foe, dir, delta, r, actor, heading } of binds) {
      const turn = delta * (1 - f);
      foe.x = p.x + r * cos(dir + turn);
      foe.y = p.y + r * sin(dir + turn);
      foe.heading = heading + turn;
      p.heading = actor + turn;
      Silk.anchor(foe, p.silk);
    }
    G.toast = max(0, G.toast - dt);
    G.flash = max(0, G.flash - dt);
    if (!panel && !focusHold) cameraMove(dt);
    if (performance.now() - lastSend > 35) send();
    if (now > paintHud) {
      updateHUD();
      roster();
      paintHud = now + 75;
      if (panel === 'map') paintMap();
    }
  }
  function labels(g) {
    if (!g.party) return;
    c.save();
    c.font = 'bold 16px system-ui';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const s of g.party) {
      const p = s.p,
        dead = p.hp <= 0;
      if (!dead && (p === g.p || (p.acro?.kind === 'base' && p.acro.t < 0.51))) continue;
      const q = screenPoint(p, dead ? 55 : 89 + p.form.z),
        col = dead ? '#ba371b' : colors[s.id];
      let x = q.x,
        y = q.y;
      if (q.den < 23 || !visible(q, -30)) {
        if (!dead) continue;
        const a = angle(g.p, p) - eye.yaw;
        x = W * (0.5 + 0.34 * cos(a));
        y = H * (0.5 + 0.29 * sin(a));
      }
      const center = screenPoint(g.p, 57 + g.p.form.z);
      if (s.id !== self && abs(x - center.x) < 24 * center.k && abs(y - center.y) < 23 * center.k) {
        y = center.y - 21 * center.k - 16;
      }
      const name = dead
        ? 'P' + s.id + (s.revive ? ' · 救援 ' + round(100 * s.revive) + '%' : ' · 待救援')
        : Acro.helper(g) === p
          ? (Acro.poleArm(p) ? '踏杆' : '踩肩') + (touch ? '' : ' J')
          : 'P' + s.id;
      const w = c.measureText(name).width + 19;
      c.fillStyle = '#211b1fe0';
      c.fillRect(x - w / 2, y - 12, w, 24);
      c.fillStyle = '#fff5da';
      c.fillText(name, x, y);
      c.fillStyle = col;
      c.fillRect(x - w / 2, y + 11, w * (dead ? 1 : p.hp / p.maxhp), 4);
    }
    c.restore();
  }
  return {
    get active() {
      return online;
    },
    get id() {
      return self;
    },
    get invite() {
      return invite;
    },
    init,
    action,
    draw,
    lobby,
    join,
    stop,
    leave,
    labels,
    choose,
    pause,
    copy,
    scarves,
    colors,
  };
})();
