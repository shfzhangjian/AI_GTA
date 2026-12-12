import { ports, route } from './routes.js'
export const byId = Object.fromEntries(ports.map((p) => [p.id, p]))
export const goods = [
  ['silk', '丝绸', 168],
  ['tea', '茶叶', 86],
  ['spice', '香料', 134],
  ['porcelain', '瓷器', 210],
  ['wood', '木材', 65],
  ['cotton', '棉花', 72],
  ['coffee', '咖啡', 113],
  ['silver', '白银', 245],
].map(([id, name, base], slot) => ({ id, name, base, slot }))
export const ware = Object.fromEntries(goods.map((g) => [g.id, g]))
export const eras = [
  ['大航海时代', 1500, 0, 0, '季风帆船开辟远洋商路'],
  ['蒸汽时代', 1870, 85, 4500, '苏伊士运河通航，蒸汽动力缩短航期'],
  ['航空时代', 1935, 150, 9200, '巴拿马运河通航，解锁舰载机支援'],
  ['信息时代', 2000, 235, 17800, '集装箱运输和喷气式舰载机投入使用'],
  ['星海时代', 2150, 340, 32500, '高速水翼船与未来旗舰投入服役'],
].map(([name, year, cost, price, desc], level) => ({ name, year, cost, price, desc, level }))
export const shipTypes = [
  ['junk', '广式福船', 80, 9, 100, 20, 4800],
  ['galleon', '远洋大帆船', 52, 10, 140, 39, 8200],
  ['clipper', '飞剪商船', 135, 16, 126, 31, 11500],
  ['ironclad', '蒸汽铁甲舰', 65, 14, 179, 58, 14300],
  ['freighter', '远洋货轮', 210, 18, 170, 47, 17500],
  ['carrier', '舰队航母', 108, 22, 226, 78, 22800],
  ['container', '集装箱船', 335, 25, 203, 68, 29500],
  ['cruiser', '远洋巡洋舰', 120, 34, 253, 115, 34600],
  ['skimmer', '极光水翼船', 480, 52, 235, 103, 45000],
  ['dreadnought', '星穹旗舰', 210, 48, 300, 170, 62000],
].map(([id, name, cap, speed, maxHp, power, price], i) => ({
  id,
  name,
  cap,
  speed,
  maxHp,
  power,
  price,
  era: Math.floor(i / 2),
}))
export const hulls = Object.fromEntries(shipTypes.map((t) => [t.id, t]))
export const risks = { low: '低', medium: '中', high: '高' }
export const fmt = (n) => Math.round(n).toLocaleString('en-US')
export function initial() {
  return {
    version: 1,
    port: 'guangzhou',
    cash: 12800,
    tech: 10,
    fame: 0,
    era: 0,
    day: 0,
    eraStart: 0,
    ships: [{ id: 'junk', hp: 100 }],
    cargo: {},
    average: {},
    volume: {},
    visits: ['guangzhou'],
    voyage: null,
    voyages: 0,
    wins: 0,
    miles: 0,
    profit: 0,
    claimed: [],
    logs: [{ text: '商会在广州成立，首艘广式福船已备妥。', date: '1500.01.01' }],
    upgrades: [0, 0, 0],
  }
}
export function date(s) {
  const d = new Date(Date.UTC(eras[s.era].year, 0, 1 + s.day - s.eraStart))
  return d.toISOString().slice(0, 10).replaceAll('-', '.')
}
export function record(s, text) {
  s.logs.unshift({ date: date(s), text })
  s.logs.length = Math.min(80, s.logs.length)
}
export function fleet(s) {
  const ships = s.ships.map(({ id, hp }) => ({
    ...hulls[id],
    hp,
    power: Math.round(hulls[id].power * (1 + s.upgrades[2] * 0.18)),
  }))
  const sum = (k) => ships.reduce((n, p) => n + p[k], 0)
  return {
    ships,
    cap: Math.round(sum('cap') * (1 + s.upgrades[0] * 0.15)),
    power: sum('power'),
    hp: sum('hp'),
    maxHp: sum('maxHp'),
    speed: Math.round(Math.min(...ships.map((t) => t.speed)) * (1 + s.upgrades[1] * 0.15)),
    load: Object.values(s.cargo).reduce((a, b) => a + b, 0),
  }
}
// Bid and ask share one underlying price. A port's net supply replenishes with time.
export function quote(s, id, good, day = s.day) {
  const p = byId[id],
    g = ware[good],
    slot = p.goods.indexOf(good)
  const seed = ports.indexOf(p) * 5.178 + g.slot * 3.411
  const entry = s.volume[id + good] || [day, 0]
  const flow = entry[1] * Math.pow(0.9, Math.max(0, day - entry[0]))
  const scarcity = slot === 0 ? 0.61 : slot === 1 ? 0.69 : 1.14 + 0.15 * Math.sin(seed * 0.79)
  const wave = 0.083 * Math.sin(day * 0.48 + seed * 2) + 0.064 * Math.sin(day * 0.17 + seed)
  const price = g.base * scarcity * (1 + wave),
    impact = g.base * scarcity * Math.max(-0.16, Math.min(0.18, flow * 0.001))
  const stock = Math.max(
    0,
    Math.floor((slot === 0 ? 94 : slot === 1 ? 112 : 32) * [1, 1.45, 2.3, 3.4, 5][s.era] - flow)
  )
  return {
    buy: Math.ceil((price + Math.max(0, impact)) * 1.06),
    sell: Math.floor((price + Math.min(0, impact)) * 0.94),
    stock,
    flow,
  }
}
export function limit(s, id, side) {
  if (side === 'sell') return s.cargo[id] || 0
  const { cap, load } = fleet(s),
    q = quote(s, s.port, id)
  return Math.min(cap - load, q.stock, Math.floor(s.cash / q.buy))
}
export function trade(s, id, side, n) {
  if (
    s.voyage ||
    !ware[id] ||
    !['buy', 'sell'].includes(side) ||
    !Number.isInteger(n) ||
    n <= 0 ||
    n > limit(s, id, side)
  )
    return false
  const q = quote(s, s.port, id),
    buy = side === 'buy',
    prev = s.cargo[id] || 0,
    value = q[side] * n
  if (buy) s.average[id] = ((s.average[id] || 0) * prev + value) / (prev + n)
  else {
    const gain = Math.round(value - s.average[id] * n)
    s.profit += gain
    s.fame += Math.max(0, Math.floor(gain / 500))
  }
  s.cash += buy ? -value : value
  s.cargo[id] = prev + (buy ? n : -n)
  s.volume[s.port + id] = [s.day, q.flow + (buy ? n : -n)]
  record(
    s,
    byId[s.port].name +
      ' · ' +
      (buy ? '购入' : '售出') +
      ware[id].name +
      ' × ' +
      n +
      '，' +
      (buy ? '−' : '+') +
      fmt(value) +
      ' 金币'
  )
  return true
}
export function plan(s, to) {
  const f = fleet(s),
    r = route(s.port, to, s.era)
  const days = Math.max(1, Math.ceil(r.nm / (f.speed * 24)))
  const fee = Math.ceil(
    (r.nm * (0.075 + 0.019 * f.ships.length) + days * 6) * (1 - rank(s).savings / 100)
  )
  const fresh = !s.visits.includes(to)
  return {
    ...r,
    to,
    fee,
    days,
    fresh,
    seconds: Math.min(27, 4 + Math.sqrt(days) * 1.9),
    science: (fresh ? 24 : 9) + Math.min(38, Math.floor(r.nm / 350)),
  }
}
export function depart(s, to, random = Math.random) {
  if (s.voyage || !byId[to] || s.port === to) return false
  const p = plan(s, to)
  if (s.cash < p.fee) return false
  s.cash -= p.fee
  const hazard = s.voyages > 0 && random() < { low: 0.08, medium: 0.32, high: 0.58 }[byId[to].risk]
  s.voyage = { to, progress: 0, start: s.day, hazard, alert: false }
  record(s, '起航前往' + byId[to].name + '，补给支出 ' + fmt(p.fee) + ' 金币')
  return true
}
export function tick(s, dt, p) {
  const v = s.voyage
  if (!v || v.alert) return
  v.progress = Math.min(1, v.progress + dt / p.seconds)
  if (v.hazard && v.progress >= 0.48) {
    v.progress = 0.48
    v.alert = true
    v.hazard = false
  }
  s.day = v.start + Math.floor(v.progress * p.days)
  if (v.alert) return 'danger'
  if (v.progress < 1) return
  s.voyage = null
  s.port = p.to
  s.voyages++
  s.miles += p.nm
  if (p.fresh) s.visits.push(p.to)
  s.tech += p.science
  s.fame += p.fresh ? 12 : 4
  record(s, '抵达' + byId[p.to].name + '，累计航行 ' + fmt(s.miles) + ' 海里，科研 +' + p.science)
  return 'arrived'
}
export function dock(s, action, i) {
  if (s.voyage) return false
  if (action === 'sell') {
    i = Number(i)
    if (!Number.isInteger(i)) return false
  }
  const f = fleet(s),
    t = hulls[i],
    current = f.ships[i]
  if (action === 'build' && t && s.ships.length < 4 && t.era <= s.era && s.cash >= t.price) {
    s.cash -= t.price
    s.ships.push({ id: i, hp: t.maxHp })
    record(s, '新船入列 · ' + t.name + '，−' + fmt(t.price) + ' 金币')
  } else if (action === 'sell' && current && s.ships.length > 1) {
    const smaller = s.ships.filter((_, index) => index !== i)
    if (fleet({ ...s, ships: smaller }).cap < f.load) return false
    s.ships = smaller
    s.cash += salvage(current)
    record(s, '转售' + current.name + '，+' + fmt(salvage(current)) + ' 金币')
  } else if (action === 'repair' && f.hp < f.maxHp && s.cash >= repairCost(s)) {
    s.cash -= repairCost(s)
    s.ships.forEach((x) => (x.hp = hulls[x.id].maxHp))
    record(s, '船队修整完毕')
  } else return false
  return true
}
export const salvage = (t) => Math.floor((t.price * 0.6 * t.hp) / t.maxHp)
export const repairCost = (s) => Math.ceil((fleet(s).maxHp - fleet(s).hp) * (4 + s.era))
export const improvements = ['扩充货舱', '改良动力', '协同作战']
export function research(s, k) {
  if (s.voyage) return false
  if (k === 'era') {
    const e = eras[s.era + 1]
    if (!e || s.tech < e.cost || s.cash < e.price) return false
    s.tech -= e.cost
    s.cash -= e.price
    s.era++
    s.eraStart = s.day
    record(s, '迈入' + e.name + '，' + e.desc)
  } else {
    if (!(k in improvements) || s.upgrades[k] >= 3) return false
    const cost = (s.upgrades[k] + 1) * 20
    if (s.tech < cost) return false
    s.tech -= cost
    s.upgrades[k]++
    record(s, improvements[k] + '升至 ' + s.upgrades[k] + ' 级')
  }
  return true
}
export const ranks = [
  { name: '港口行商', min: 0, savings: 0 },
  { name: '远洋船主', min: 60, savings: 10 },
  { name: '商会会长', min: 180, savings: 20 },
  { name: '四海巨商', min: 500, savings: 30 },
]
export const rank = (s) => ranks.filter((r) => s.fame >= r.min).at(-1)
const goals = [
  ['首笔盈利', '贸易毛利达到 1,000 金币', (s) => s.profit >= 1000, 650, 8],
  ['开辟商路', '访问 5 座不同的港口', (s) => s.visits.length >= 5, 2000, 20],
  ['扬帆出战', '赢得 1 场实战', (s) => s.wins >= 1, 1200, 20],
  ['纵横四海', '累计航行 30,000 海里', (s) => s.miles >= 30000, 4300, 40],
  ['空海协同', '建造一艘舰队航母', (s) => s.ships.some((x) => x.id === 'carrier'), 7200, 55],
  ['四海巨商', '获得 500 声望', (s) => s.fame >= 500, 12000, 90],
  [
    '远洋纪元',
    '进入星海时代并到访全球 32 港',
    (s) => s.era === 4 && s.visits.length === ports.length,
    88000,
    200,
  ],
]
export const achievements = (s) =>
  goals.map(([name, desc, test, cash, tech], i) => ({
    name,
    desc,
    cash,
    tech,
    i,
    done: s.claimed?.includes(i),
    ready: test(s),
  }))
export function claim(s, i) {
  const g = achievements(s)[i]
  if (!g || s.voyage || g.done || !g.ready) return false
  s.claimed ??= []
  s.claimed.push(i)
  s.cash += g.cash
  s.tech += g.tech
  record(s, '达成「' + g.name + '」，领取 ' + fmt(g.cash) + ' 金币，科研 +' + g.tech)
  return true
}
export function relief(s) {
  if (s.voyage || s.cash >= 1500 || fleet(s).load) return false
  s.cash += 1500
  s.day += 7
  record(s, '完成 7 天港内运输，酬金 +1,500 金币')
  return true
}
export function reward(s, difficulty) {
  const n = ['easy', 'normal', 'hard'].indexOf(difficulty)
  return { cash: [1400, 2850, 5150][n] * (1 + s.era), tech: [18, 32, 55][n], fame: [6, 15, 30][n] }
}
export function resolveBattle(s, difficulty, report) {
  const { damage, result } = report
  s.ships.forEach((u, i) => (u.hp = Math.max(1, u.hp - Math.round(damage[i] || 0))))
  const payout =
    result === 'win'
      ? reward(s, difficulty)
      : { cash: result === 'loss' ? -Math.ceil(s.cash * 0.06) : 0, tech: 0, fame: 0 }
  s.cash += payout.cash
  s.tech += payout.tech
  s.fame += payout.fame
  if (result === 'win') s.wins++
  if (s.voyage) s.voyage.alert = false
  record(
    s,
    { win: '海战告捷', loss: '失利，船队获救', retreat: '主动撤离' }[result] +
      ' · 战果 ' +
      fmt(payout.cash) +
      ' 金币'
  )
  return payout
}
