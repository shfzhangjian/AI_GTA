import { HEROES as H, KEYS, SHOP, buildFor, STATS, LANES, timeText, buffNames, clamp } from './data.js'
import { d, obstacles } from './nav.js'
import { gem, icon } from './icons.js'
const $ = (s) => document.querySelector(s)
const team = ['#58ddff', '#ff6577', '#ffc853']
const hot = (key, name, art, color, n) =>
  '<button class="ability" data-act="' +
  n +
  '" aria-label="' +
  name +
  '" title="' +
  name +
  '">' +
  gem(art, color) +
  '<span class="timer"></span><kbd>' +
  key +
  '</kbd><em>' +
  name +
  '</em></button>'
const shorthand = (v, k) => STATS[k] + ' +' + (v < 1 && k !== 'speed' ? Math.round(v * 100) + '%' : v)
export const perks = (i) =>
  Object.entries(SHOP[i][3])
    .map(([k, v]) => shorthand(v, k))
    .join('　')
export const itemGem = (i) =>
  gem(
    SHOP[i][1],
    [
      '#46abe4',
      '#eb6a30',
      '#33cebd',
      '#65c94b',
      '#ffe06f',
      '#dd4054',
      '#a779ff',
      '#34d58b',
      '#34d0de',
      '#ff8149',
      '#d85eff',
      '#ff689c',
    ][i],
  )
const mini = (n = 0) => 256 + n * 5
export class Hud {
  constructor(view, match, pic, skillColors) {
    this.v = view
    this.m = match
    this.u = match.me
    this.labels=[]
    this.combos=0;this.total=0;this.lastHit=-9;this.trail=new WeakMap()
    this.pic = pic
    this.ctx = $('#overlay').getContext('2d')
    this.mc = $('#minimap').getContext('2d')
    this.mc.canvas.width = this.mc.canvas.height = 512
    this.mapBg()
    let u = this.u,
      h = H[u.kind]
    $('#score').innerHTML = '<button data-go="stats" title="战绩 Tab"><b></b><time></time><b></b></button>'
    $('#tools').innerHTML =
      '<button data-go="rally" title="召集两名队友前来支援 G"><strong></strong><kbd>G</kbd></button><span></span><button data-go="stats" aria-label="战绩">' +
      icon('trophy') +
      '</button><button data-go="pause" title="暂停 Esc" aria-label="暂停">' +
      icon('pause') +
      '</button>'
    $('#quick').innerHTML =
      '<button data-go="shop" title="装备商店 X">' +
      icon('shop') +
      '<strong></strong><kbd>X</kbd></button><button data-go="buy" hidden></button>'
    $('#actions').innerHTML =
      hot('B', '回城', 'home', '#299dfc', 'home') +
      hot('F', '恢复', 'potion', '#39d876', 'potion') +
      h.skills.map(([n, k], i) => hot(KEYS[i], n, k, skillColors(i), i)).join('') +
      hot('␣', '普攻', 'attack', '#efb143', 'attack')
    this.buttons = [...document.querySelectorAll('.ability')]
    $('#status').innerHTML =
      '<div class="portrait">' +
      pic(u.kind) +
      '<b>1</b></div><div class="vitals"><div class="who">' +
      u.name +
      '<span></span></div><div class="health"><i></i><small></small></div><div class="exp"><i></i></div></div>'
    $('#buffs').innerHTML = $('#feed').innerHTML = ''
    $('#banner').hidden = $('#death').hidden = true
    this.oldBuy = -1
    this.bannerTime = 0
    this.fadeTime = 0
    this.resize()
  }
  resize() {
    let c = this.ctx,
      s = Math.min(devicePixelRatio, 2)
    c.canvas.width = innerWidth * s
    c.canvas.height = innerHeight * s
    c.scale(s, s)
    this.scale = clamp(Math.min(innerWidth / 1350, innerHeight / 800), 0.68, 1.61)
  }
  mapBg() {
    this.bg = document.createElement('canvas')
    this.bg.width = this.bg.height = 512
    const c = this.bg.getContext('2d')
    c.fillStyle = '#122735'
    c.fillRect(0, 0, 512, 512)
    if (this.m.bridge) {
      c.lineWidth = 92
      c.strokeStyle = '#254765'
      c.beginPath()
      c.moveTo(45, 467)
      c.lineTo(467, 45)
      c.stroke()
    } else {
      c.strokeStyle = '#1a4a60'
      c.lineWidth = 40
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(512, 512)
      c.stroke()
      for (let [x, z, r] of obstacles) {
        c.beginPath()
        c.arc(mini(x), mini(z), r * 7, 0, Math.PI * 2)
        c.fillStyle = '#34585b'
        c.fill()
      }
    }
    for (let path of this.m.bridge ? [LANES[1]] : LANES) {
      c.beginPath()
      for (let [x, z] of path) c.lineTo(mini(x), mini(z))
      c.lineJoin = 'round'
      c.lineWidth = 32
      c.strokeStyle = '#061c2d'
      c.stroke()
      c.lineWidth = 23
      c.strokeStyle = '#566273'
      c.stroke()
    }
  }
  map() {
    const c = this.mc,
      m = this.m,
      u = m.me
    c.drawImage(this.bg, 0, 0)
    if (m.call) {
      c.strokeStyle = '#ffde6c'
      c.lineWidth = 5
      c.beginPath()
      c.arc(mini(m.call.x), mini(m.call.z), 22 + Math.sin(m.t * 6) * 6, 0, Math.PI * 2)
      c.stroke()
    }
    for (let pad of m.shrines)
      if (pad.cd <= 0) {
        let x = mini(pad.x),
          z = mini(pad.z)
        c.fillStyle = '#48ffac'
        c.fillRect(x - 3, z - 9, 6, 18)
        c.fillRect(x - 9, z - 3, 18, 6)
      }
    for (let o of [...m.units, u]) {
      if (o.hp <= 0) continue
      let hero = o.hero,
        structure = o.structure,
        fort = o.kind === 'core'
      let x = mini(o.x),
        z = mini(o.z),
        r = hero ? (o === u ? 15 : 12) : structure ? (fort ? 19 : 12) : o.boss ? 12 : o.neutral ? 6 : 4
      let hue = o === u ? '#ffe899' : team[o.team]
      if (o === u) {
        c.save()
        c.translate(x, z)
        c.rotate(-u.angle)
        c.fillStyle = '#fff1a5'
        c.beginPath()
        c.moveTo(-9, 15)
        c.lineTo(0, 31)
        c.lineTo(9, 15)
        c.fill()
        c.restore()
      }
      c.fillStyle = hue
      c.strokeStyle = '#071528'
      c.lineWidth = o.creep ? 1 : 3
      c.beginPath()
      if (structure || o.boss) {
        c.moveTo(x - r, z)
        c.lineTo(x, z - r)
        c.lineTo(x + r, z)
        c.lineTo(x, z + r)
        c.closePath()
      } else c.arc(x, z, r, 0, Math.PI * 2)
      c.fill()
      c.stroke()
      if (o.boss || hero || fort) {
        c.fillStyle = '#102331'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = 'bold ' + (o === u ? 22 : 18) + 'px sans-serif'
        c.fillText(o === u ? '我' : o.name[0], x, z)
      }
    }
    let w = innerWidth,
      h = innerHeight
    c.lineWidth = 2
    c.strokeStyle = '#e7ffffd8'
    c.beginPath()
    for (let [x, z] of [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ]) {
      let p = this.v.groundPoint(x, z)
      c.lineTo(mini(p.x), mini(p.z))
    }
    c.closePath()
    c.stroke()
  }
  label(u, text, color, big = false) {
    this.labels.push({ x: u.x + (Math.random() - 0.5) * 1.3, y: u.top, z: u.z, t: 0, text, color, big })
  }
  event(e) {
    let { m, u } = this
    if (e.type === 'damage') {
      if(e.a===u&&e.amt>0){
        if(m.t-this.lastHit>1.85){this.combos=0;this.total=0}
        this.combos++;this.total+=Math.round(e.amt);this.lastHit=m.t
      }
      this.label(
        e.b,
        (e.crit ? '暴击 ' : '') + (Math.round(e.amt) || '格挡'),
        e.b === u ? '#ff7a76' : e.crit ? '#ffe056' : e.skill ? '#89efff' : '#fff3c2',
        e.crit,
      )
      if (e.b === u) this.fadeTime = 0.28
    }
    if (e.type === 'label') this.label(e.u, e.text, e.color)
    if (e.type === 'kill') {
      let line = document.createElement('div')
      line.className = e.b.team!==u.team ? 'good' : 'bad'
      line.innerHTML =
        (e.a.hero ? this.pic(e.a.kind) : '') + e.a.name + icon('dagger') + this.pic(e.b.kind) + e.b.name
      line.dataset.die = m.t + 4.5
      $('#feed').prepend(line)
      if ($('#feed').children.length > 4) $('#feed').lastChild.remove()
      if (e.a === u)
        this.event({
          type: 'banner',
          title: '击败 ' + e.b.name,
          sub: '累计击败 ' + u.kills + ' 名敌方英雄',
        })
    }
    if (e.type === 'banner') {
      this.bannerTime = m.t + 2.9
      let el = $('#banner')
      el.hidden = false
      el.innerHTML = '<b>' + e.title + '</b><small>' + e.sub + '</small>'
      el.style.color = e.bad ? '#ffb0a5' : '#ffe39e'
    }
  }
  interface() {
    let m = this.m,
      u = this.u
    const content = (q, s) => {
      let el = $(q)
      if (el.textContent !== String(s)) el.textContent = s
    }
    content('#score b:first-child', m.score[0])
    content('#score b:last-child', m.score[1])
    content('#score time', timeText(m.t) + (m.bridge ? ' · 目标35' : ''))
    content('#status b', u.lv)
    content(
      '#tools strong',
      m.call
        ? '支援 ' + Math.ceil(m.call.until - m.t)
        : m.signalAt > m.t
          ? '集结 ' + Math.ceil(m.signalAt - m.t)
          : '集结',
    )
    content('#tools span', u.kills + ' / ' + u.deaths + ' / ' + u.assists)
    content('.health small', Math.ceil(u.hp) + '  /  ' + u.max)
    content(
      '.who span',
      u.recall > 0
        ? '回城 ' + u.recall.toFixed(1) + 's'
        : u.stun > 0
          ? '眩晕'
          : u.slow > 0
            ? '减速'
            : u.shield > 0
              ? '护盾 +' + ~~u.shield
              : '',
    )
    $('.health i').style.width = (u.hp / u.max) * 100 + '%'
    $('.exp i').style.width = (u.lv === 12 ? 100 : (100 * u.xp) / u.required) + '%'
    content('#quick strong', Math.floor(u.gold))
    let next =
      u.bag.length >= 6
        ? -1
        : (buildFor(u.kind).find((i) => !u.bag.includes(i) && u.gold >= SHOP[i][2]) ?? -1)
    let buy = $('#quick [data-go="buy"]')
    if (next !== this.oldBuy) {
      this.oldBuy = next
      buy.hidden = next === -1
      if (next !== -1)
        buy.innerHTML =
          itemGem(next) +
          '<span>' +
          SHOP[next][0] +
          '<small>' +
          icon('coin') +
          SHOP[next][2] +
          '</small></span>'
    }
    $('#banner').hidden = m.t >= this.bannerTime
    for (let l of [...$('#feed').children]) if (m.t > +l.dataset.die) l.remove()
    $('#death').hidden = u.hp > 0
    if (u.hp <= 0) content('#death', '等待复活　' + Math.ceil(u.respawn) + ' s')
    let text = m.buffs[u.team]
      .map((n, i) => (n > 0 ? buffNames[i] + ' ' + Math.ceil(n) + 's' : ''))
      .filter(Boolean)
      .join('　')
    content('#buffs', text)
    for (let i = 0; i < this.buttons.length; i++) {
      let el = this.buttons[i],
        cd = [u.recall, u.heal, ...u.cd, u.attack][i],
        locked = i === 4 && u.lv < 3
      let mask = el.querySelector('.timer')
      mask.hidden = !locked && cd <= 0
      mask.textContent = locked ? '3 级' : i === 5 ? '' : cd > 3 ? Math.ceil(cd) : cd.toFixed(1)
      el.classList.toggle('locked', locked)
    }
    this.map()
  }
  paint(dt) {
    let c = this.ctx,
      w = innerWidth,
      h = innerHeight,
      m = this.m,
      me = this.u,
      s = this.scale
    c.clearRect(0, 0, w, h)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (this.fadeTime > 0 || (me.hp < me.max * 0.25 && me.hp > 0)) {
      this.fadeTime -= dt
      let g = c.createRadialGradient(w * 0.5, h * 0.5, h * 0.33, w * 0.5, h * 0.5, w * 0.58)
      g.addColorStop(0, 'transparent')
      g.addColorStop(1, 'rgba(255,12,25,' + Math.max(0.18, this.fadeTime * 1.72) + ')')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }
    let occupied = []
    for (let p of m.shrines) {
      let [x, y] = this.v.screen(p.x, 1.4, p.z)
      c.fillStyle = p.cd > 0 ? '#a6bfcf' : '#68ffc4'
      c.lineWidth = 3 * s
      c.strokeStyle = '#132238'
      c.font = 'bold ' + (p.cd > 0 ? 16 : 26) * s + 'px sans-serif'
      let str = p.cd > 0 ? Math.ceil(p.cd) + 's' : '✚'
      c.strokeText(str, x, y)
      c.fillText(str, x, y)
    }
    for (let u of [me, ...m.units.filter((o) => o !== me)]) {
      if (u.hp <= 0 || Math.abs(u.x - this.v.center.x) > 32 || Math.abs(u.z - this.v.center.z) > 24)
        continue
      let [x, y] = this.v.screen(u.x, u.top, u.z)
      if (y < 0 || x < -75 || x > w + 75 || y > h + 90) continue
      let own = me === u,
        hero = u.hero,
        fort = u.structure || u.boss
      let bw = (fort ? 113 : hero ? 86 : u.creep ? 32 : 52) * s,
        bh = (hero ? 8 : fort ? 8 : 5) * s,
        l = x - bw / 2
      let tint = own ? '#48f7a2' : team[u.team]
      if (hero || fort) {
        for (let j = 0; j < 5; j++) {
          let hit = occupied.find(
            (b) => Math.abs(b.x - x) < (bw + b.bw) / 2 + 15 * s && Math.abs(y - b.y) < 30 * s,
          )
          if (!hit) break
          y = hit.y - 31 * s
        }
        occupied.push({ x, y, bw })
      } else if (
        occupied.some(
          (b) => Math.abs(b.x - x) < (bw + b.bw) / 2 + 9 * s && y > b.y - 20 * s && y < b.y + 10 * s,
        )
      )
        continue
      if (u.structure && u.team !== me.team && d(me, u) < u.range + 6) {
        c.beginPath()
        for (let i = 0; i <= 80; i++)
          c.lineTo(
            ...this.v.screen(
              u.x + Math.sin((i * Math.PI) / 40) * u.range,
              0.1,
              u.z + Math.cos((i * Math.PI) / 40) * u.range,
            ),
          )
        c.strokeStyle = u.focus === me ? '#ff1834' : '#ff515399'
        c.lineWidth = 2 * s
        c.stroke()
      }
      if (own && m.input.fire) {
        c.beginPath()
        for (let i = 0; i <= 72; i++)
          c.lineTo(
            ...this.v.screen(
              u.x + Math.sin((i * Math.PI) / 36) * u.range,
              0.1,
              u.z + Math.cos((i * Math.PI) / 36) * u.range,
            ),
          )
        c.strokeStyle = '#baffecba'
        c.lineWidth = 1.3 * s
        c.stroke()
      }
      c.fillStyle = '#0c1721e6'
      c.fillRect(l - 1.5, y - 1.5, bw + 3, bh + 3)
      let trailing=this.trail.get(u)||u.hp
      trailing=Math.max(u.hp,trailing-dt*u.max*.55)
      this.trail.set(u,trailing)
      c.fillStyle='#ff9c59';c.fillRect(l,y,bw*trailing/u.max,bh)
      c.fillStyle = u.hit > .08 ? '#fff7e3' : tint
      c.fillRect(l, y, (bw * u.hp) / u.max, bh)
      if (u.shield > 0) {
        c.fillStyle = '#fcfcf3'
        c.fillRect(l, y, bw * Math.min(1, u.shield / u.max), bh * 0.45)
      }
      if (hero || fort) {
        for (let j = 1; j < 8; j++) {
          c.fillStyle = '#01122650'
          c.fillRect(l + (j * bw) / 8, y, 0.8, bh)
        }
        let label = hero ? (u.stun > 0 ? '眩晕' : (u.nick || u.name)) : u.name + (u.locked ? ' · 保护' : '')
        c.lineJoin = 'round'
        c.lineWidth = 3 * s
        c.font = '700 ' + 14 * s + 'px "PingFang SC", sans-serif'
        c.strokeStyle = '#0c1724e6'
        c.strokeText(label, x, y - 10 * s)
        c.fillStyle = own ? '#fff5bf' : '#fff'
        c.fillText(label, x, y - 10 * s)
        if (hero) {
          c.fillStyle = '#061525'
          c.strokeStyle = tint
          c.lineWidth = 1.45 * s
          c.beginPath()
          c.arc(l - 6 * s, y + 0.45 * bh, 10 * s, 0, Math.PI * 2)
          c.fill()
          c.stroke()
          c.font = 'bold ' + 12 * s + 'px sans-serif'
          c.fillStyle = 'white'
          c.fillText(u.lv, l - 6 * s, y + 0.49 * bh)
        }
      }
    }
    for (let l of this.labels) {
      let t = (l.t += dt)
      let [x, y] = this.v.screen(l.x, l.y + t * 1.62, l.z)
      y -= (18 + 27 * Math.sin(t * 2.6)) * s
      x+=19*s*t*Math.sin(13*l.z)
      const pop=1+.33*Math.sin(22*t)*Math.exp(-8*t)
      c.font = '900 ' + (l.big ? 29 : 20) * s*pop + 'px "PingFang SC",sans-serif'
      c.lineWidth = 3 * s
      c.globalAlpha = clamp((0.86 - t) * 3.5, 0, 1)
      c.strokeStyle = '#081222b9'
      c.strokeText(l.text, x, y)
      c.fillStyle = l.color
      c.fillText(l.text, x, y)
    }
    c.globalAlpha = 1
    let since=m.t-this.lastHit
    if(this.combos>=2&&since<1.85){
      c.save()
      c.translate(w*.846,h*.39)
      let pulse=s*(1+.18*Math.exp(-12*since))
      c.scale(pulse,pulse);c.globalAlpha=Math.min(1,(1.85-since)*3)
      c.shadowBlur=10;c.shadowColor='#301113';c.fillStyle='#ffeaab';c.lineWidth=4;c.strokeStyle='#251520cc'
      c.font='italic 900 40px Georgia,serif'
      c.strokeText(this.combos+'×',0,0);c.fillText(this.combos+'×',0,0)
      c.font='bold 13px "PingFang SC", sans-serif';c.fillStyle='#fff2ce'
      let tx='连击  ·  '+this.total
      c.strokeText(tx,0,31);c.fillText(tx,0,31);c.restore()
    }
    this.labels = this.labels.filter((l) => l.t < 0.86)
    this.interface()
  }
}
