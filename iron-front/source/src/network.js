import { SIZES, sizeLabel, DEFAULT_SIZE } from './sizes.js'
import { MAPS } from './terrain.js'
import { TYPES, wrap } from './sim.js'
import { normalizeMap } from './customMaps.js'
import { icon } from './icons.js'
const $ = (s) => document.querySelector(s)
const head = (t) =>
  '<h2>' + t + '<small>LAN　/　2P</small><button data-close aria-label="关闭">' + icon('close') + '</button></h2>'
export class Network {
  constructor(app) {
    this.app = app
    this.live = false
    this.socket = null
    this.sent = 0
    $('#lan').onclick = () => app.dialog(this.live ? 'pause' : 'lan')
  }
  get team() {
    return this.coop ? 0 : this.seat || 0
  }
  disconnect() {
    const ws = this.socket
    this.socket = null
    this.live = false
    this.ready = false
    this.room = ''
    this.coop = false
    this.partnerId = 0
    this.seat = 0
    ws?.close()
    $('#lan span').textContent = '局域网'
  }
  show(modal) {
    this.disconnect()
    if (location.hostname.endsWith('.github.io') || document.querySelector('meta[name="ironfront-static"]')) {
      modal.innerHTML =
        '<article class="panel narrow lanbox">' +
        head('局域网联机') +
        '<p>网页版可直接挑战电脑。双人合作或 1 对 1 对抗，只需房主在电脑上下载联机版，其他玩家用浏览器加入。</p>' +
        '<a class="lanAction" href="./IronFront-LAN.zip" download>下载离线与局域网版 ↓</a>' +
        '<p>房主安装 Node.js 18 或更高版本，解压后打开 IronFront 文件夹。Mac 可双击「启动局域网.command」，其他系统在此目录运行 <code>node lan/ironfront.cjs</code>。</p>' +
        '<p>房主打开终端显示的网址，点「局域网」创建房间。另一位玩家连上同一局域网，打开房主分享的地址并输入四位房间码。</p>' +
        '<footer><button data-close>返回人机对战</button></footer></article>'
      return
    }
    const hosted = ['http:', 'https:'].includes(location.protocol) && !import.meta.env.DEV
    modal.innerHTML =
      '<article class="panel narrow lanbox">' +
      head('局域网对战') +
      (hosted
        ? '<section style="display:grid;gap:9px">' +
          '<label>联机模式<select id="lanMode"><option value="duel">双人对抗 · 1 对 1</option><option value="coop">双人合作 · 对战电脑</option></select></label>' +
          '<label>选择战区<select id="battleMap"></select></label>' +
          '<label>战场尺寸<select id="lanSize"></select></label>' +
          '<label>初始资金<input id="lanCash" style="width:65%;user-select:text" required type="number" min="0" max="99999" step="1" inputmode="numeric"></label>' +
          '<label id="aiLevel">电脑难度<select id="lanLevel"><option value="0">新兵</option><option value="1">标准</option><option value="2">精锐</option></select></label>' +
          '</section><p id="lanHint" style="font-size:13px"></p>' +
          '<button class="primary lanAction" id="host">创建房间</button><div class="join"><input id="roomCode" aria-label="房间码" maxlength="4" spellcheck="false" placeholder="四位房间码"><button id="join">加入房间</button></div><p id="netStatus">开始联机将替换当前单人对局。</p>'
        : '<p>请在房主电脑上双击游戏文件夹内的 <b>启动局域网.command</b>。保持终端窗口打开，再从联机页面创建房间。</p><p>第二位玩家在同一网络的浏览器中打开房主提供的网址，输入房间码即可加入。</p><a class="lanAction" href="http://127.0.0.1:8787/" target="_blank" rel="noopener">打开本机联机页面 ↗</a>') +
      '<footer><button data-close>返回人机对战</button></footer></article>'
    if (hosted) {
      const a = this.app,
        selected = a.lobbyMap || a.mapInfo
      const custom = [selected, a.mapInfo, a.customMap].find((m) => m?.i === -1)
      const extra = custom && normalizeMap(custom)
      const choose = $('#battleMap'),
        cash = $('#lanCash')
      for (const m of extra ? [...MAPS, extra] : MAPS) {
        const option = document.createElement('option')
        option.value = m.i
        option.textContent = m.name + (m.i === -1 ? ' · 自定义' : '')
        option.selected = m.i === selected?.i
        choose.add(option)
      }
      const sizes = $('#lanSize')
      for (const n of SIZES) sizes.add(new Option(sizeLabel(n), String(n)))
      sizes.value = String(a.lobbySize ?? a.mapSize)
      cash.value = a.lobbyCash ?? a.startCash ?? 4800
      $('#lanLevel').value = a.lobbyLevel ?? a.level ?? 1
      const coop = () => $('#lanMode').value === 'coop'
      $('#lanMode').onchange = () => {
        $('#aiLevel').style.display = coop() ? 'flex' : 'none'
        $('#lanHint').textContent = coop()
          ? '共同指挥南方基地，共享部队、资金和视野。蓝色标记表示队友正在操控。'
          : '分别指挥南北两座基地，摧毁对方的指挥中心获胜。'
      }
      $('#lanMode').onchange()
      $('#host').onclick = () => {
        if (!cash.reportValidity()) return
        this.connect({
          type: 'create',
          map: choose.value === '-1' ? extra : Number(choose.value),
          size: +$('#lanSize').value,
          cash: cash.valueAsNumber,
          coop: coop(),
          difficulty: +$('#lanLevel').value,
        })
      }
      const join = () => {
        const code = $('#roomCode').value.toUpperCase().trim()
        if (code.length !== 4) {
          $('#netStatus').textContent = '请填写四位房间码'
          return
        }
        this.connect({ type: 'join', code })
      }
      $('#join').onclick = join
      $('#roomCode').onkeydown = (e) => {
        if (e.key === 'Enter') join()
      }
    }
  }
  connect(action) {
    this.disconnect()
    const status = (text) => {
      if ($('#netStatus')) $('#netStatus').textContent = text
    }
    status('正在连接房间…')
    const ws = (this.socket = new WebSocket(
      (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/play',
    ))
    ws.onopen = () => ws.send(JSON.stringify(action))
    ws.onclose = () => {
      if (ws !== this.socket) return
      if (this.live) this.left('与房间的连接已断开')
      else if (!this.error) this.left('无法连接，请确认房主已运行局域网服务')
    }
    this.error = false
    ws.onmessage = (e) => {
      if (ws !== this.socket) return
      const m = JSON.parse(e.data),
        a = this.app
      if (m.type === 'error') {
        this.error = true
        status(m.message)
        return
      }
      if (m.type === 'left') {
        this.left(this.coop ? '队友已离开房间' : '对方已离开房间')
        return
      }
      if (m.type === 'room') {
        $('#modal article').innerHTML =
          head(m.coop ? '等待队友加入' : '等待对手加入') +
          '<p id="roomSettings"></p><p>请另一位玩家在同一局域网打开以下网址，点击「局域网」并输入房间码。</p><div id="addresses"></div><div id="code"></div><p id="netStatus">双方就绪后自动开始。</p><footer><button data-close>退出房间</button></footer>'
        const title = typeof m.map === 'number' ? MAPS[m.map].name : m.map.name
        const mode = m.coop ? '合作 · ' + ['新兵', '标准', '精锐'][m.difficulty] : '双人对抗'
        $('#roomSettings').textContent =
          mode + '　/　' + title + '　/　' + sizeLabel(m.size) + '　/　初始资金 ' + m.cash
        $('#addresses').textContent = (m.urls?.length ? m.urls : [location.origin]).join('\n')
        $('#code').textContent = m.code
        this.room = m.code
      }
      if (m.type === 'start') {
        this.seat = m.seat
        this.coop = m.coop
        this.cash = m.cash
        this.room = m.code
        this.live = true
        this.ready = false
        this.sent = 0
        this.partnerId = 0
        a.start(m.map, m.difficulty, true, { size: m.size ?? DEFAULT_SIZE, cash: m.cash, coop: m.coop, fog: true })
        $('#lan span').textContent = (this.coop ? '合作 ' : '联机 ') + m.code
        a.toast('双方已加入  ·  正在同步战场')
        ws.send(JSON.stringify({ type: 'ready' }))
      }
      if (m.type === 'busy' && a.driver?.id === m.id) {
        this.partnerId = m.id
        a.switch(1)
        a.toast('队友正在操控该单位，请选择其他单位。')
      }
      if (m.type === 'state') this.receive(m)
      if (m.type === 'note') a.toast(m.message)
      if (m.type === 'hit') a.event('hit')
    }
  }
  left(message) {
    const active = this.live
    this.disconnect()
    const a = this.app
    if (a.game.finished) return
    if (active) {
      a.game.finished = 'disconnect'
      a.interruption = message
      a.dialog('offline')
    } else {
      a.dialog('lan')
      if ($('#netStatus')) $('#netStatus').textContent = message
    }
  }
  send(op, fields = {}) {
    if (this.socket?.readyState === 1 && this.ready)
      this.socket.send(JSON.stringify({ type: 'cmd', op, ...fields }))
  }
  receive(m) {
    const a = this.app,
      g = a.game
    this.partnerId = m.partnerId || 0
    if (!this.ready) {
      this.ready = true
      a.toast(
        this.coop
          ? '合作作战开始  ·  共同指挥南方基地'
          : '联机作战开始  ·  ' + (this.team ? '北方基地' : '南方基地'),
      )
    }
    const index = new Map(g.units.map((u) => [u.id, u])),
      alive = new Set()
    for (const row of m.units) {
      const [
        id,
        kind,
        side,
        x,
        y,
        z,
        yaw,
        aim,
        speed,
        alt,
        roll,
        pitch,
        hp,
        work,
        cd,
        flash,
        kick,
        dest,
        capture = null,
        repairing = 0,
        skillCD = 0,
        skillTime = 0,
        cargo = 0,
        mining = null,
        mineId = null,
        coverId = 0,
        enterId = 0,
        attackCoverId = 0,
      ] = row
      let u = index.get(id)
      alive.add(id)
      if (!u) {
        // Revealing a previously hidden unit restores its original ID. It
        // must not advance the high-water mark used to select new drops.
        const lastId = g.seq
        u = g.spawn(kind, side ^ this.team, x, z, yaw, alt)
        u.id = id
        g.seq = Math.max(lastId, id)
        index.set(id, u)
        if (u.def.building) g.w.forest.clearArea(x, z, u.r + 1)
      }
      u.next = { x, y, z, yaw, aim, roll, pitch, alt }
      // A leave order places the soldier outside the gate in one simulation
      // step. Do not interpolate their first-person camera through a wall.
      if (u.coverId && u.coverId !== coverId) Object.assign(u, { x, y, z })
      // At touchdown interpolation alone would leave a tiny positive altitude
      // and keep the player locked out of manual control.
      if (u.def.foot && !alt) u.alt = 0
      Object.assign(u, {
        hp,
        work,
        cd,
        flash,
        kick,
        speed,
        capture,
        repairing,
        skillCD,
        skillTime,
        cargo,
        mining,
        mineId,
        coverId,
        enterId,
        attackCoverId,
        path: dest ? [dest] : [],
      })
    }
    g.time = m.time
    g.banks[0] = m.bank
    // Retain the last known state of cover outside the team's field of view.
    m.covers.forEach((hp, i) => {
      if (hp !== null) g.covers[i].hp = hp
    })
    for (const change of m.changes) {
      const [key, payload] = change
      if (['raid', 'bomb', 'scan', 'airlift', 'intercept'].includes(key)) {
        a.event(key, { ...payload, team: payload.team ^ this.team })
        continue
      }
      if (key === 'launch' || key === 'detonate') {
        const missile = { ...payload, team: payload.team ^ this.team }
        if (key === 'launch') (g.strikes ??= []).push(missile)
        else g.strikes = (g.strikes || []).filter((s) => s.id !== missile.id)
        a.event(key, missile)
        continue
      }
      if (key === 'collapse') {
        const cover = g.covers.find((c) => c.id === payload)
        if (cover) {
          cover.hp = 0
          a.event('collapse', cover)
        }
        continue
      }
      const [, serial, id, x, y, z, t, kind, empowered, side] = change
      const u = index.get(id) || { x, y, z, kind, def: TYPES[kind], team: side ^ this.team }
      const s = { serial, u, x, y, z, t, left: t, empowered }
      if (key === 'fire') {
        g.shots.push(s)
        a.event('fire', s)
      } else {
        g.shots = g.shots.filter((v) => v.serial !== serial)
        a.event('impact', s)
      }
    }
    const dead = new Set(m.dead)
    for (const u of g.units)
      if (!alive.has(u.id)) {
        u.hp = 0
        a.event(!u.team || dead.has(u.id) ? 'destroy' : 'hide', u)
      }
    g.units = g.units.filter((u) => u.hp > 0)
    m.nodes.forEach(([owner, control, contested], i) => {
      const n = g.nodes[i],
        side = owner === -1 ? -1 : owner ^ this.team
      if (side !== n.owner) a.toast(n.id + ' 区补给站  ·  ' + (side ? '被敌军占领' : '已占领  +25/秒'))
      n.owner = side
      n.control = control * (this.team ? -1 : 1)
      n.contested = !!contested
    })
    m.mines.forEach((reading, i) => {
      if (reading) Object.assign(g.mines[i], { ore: reading[0], regen: reading[1] })
    })
    g.wave = m.wave
    g.waveIn = m.waveIn
    g.running = true
    g.updateEconomy()
    if (m.result && !g.finished) {
      g.finished = m.result
      a.event('end', m.result)
    }
  }
  update(dt) {
    const a = this.app,
      g = a.game
    if (!this.ready || g.finished) return
    for (const u of g.units)
      if (u.next) {
        const t = 1 - Math.exp(-dt * 29)
        for (const key of ['x', 'y', 'z', 'roll', 'pitch', 'alt']) u[key] += (u.next[key] - u[key]) * t
        for (const key of ['yaw', 'aim']) u[key] += wrap(u.next[key] - u[key]) * t
      }
    // A projectile can pass into fog without a visible impact event.
    for (const s of g.shots) s.left = Math.max(0, s.left - dt)
    g.shots = g.shots.filter((s) => s.left > 0)
    if (!a.driver || a.paused || (a.driver.def.foot && a.driver.alt > 0)) return
    const u = a.driver,
      input = a.control(dt)
    if (!u.def.foot && input.steer) a.look = wrap(a.look + input.steer * dt * u.def.turn)
    this.sent -= dt
    if (this.sent <= 0 || input.tap || this.firing !== input.fire) {
      this.firing = input.fire
      this.sent = 1 / 35
      const { p, e, coverId } = input.fire ? a.view.target() : {}
      this.send('drive', {
        id: u.id,
        ...input,
        look: a.look,
        pitch: a.pitch,
        x: p?.x,
        y: p?.y,
        z: p?.z,
        enemy: e?.id,
        coverId: coverId ?? p?.coverId,
      })
    }
  }
}
