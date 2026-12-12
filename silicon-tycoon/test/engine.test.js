import test from 'node:test'
import assert from 'node:assert/strict'
import {
  action, assets, capacity, estimate, forecast, fresh, goals, goods, nextDay, overhead, payout, phase,
  projectCost, projectPoints, quality, rawPrice, repairCost, research, reward, salvage, stockValue,
  total
} from '../src/engine.js'

const round = n => Math.round(n * 100) / 100
function run(s, ...args) {
  const result = action(s, ...args)
  assert.equal(typeof result, 'object', JSON.stringify([args, result]))
  assert.ok(result.msg)
}

function reject(s, ...args) {
  const before = structuredClone(s)
  assert.equal(typeof action(s, ...args), 'string')
  assert.deepEqual(s, before, 'Rejected operation must leave the game unchanged')
}

function advance(s, days) {
  for (let i = 0; i < days; i++) nextDay(s)
}

test('opening work in progress ships once, in stages, and pays the agreed price', () => {
  const s = fresh()
  const initial = structuredClone(s.orders)
  assert.equal(estimate(s, s.orders[0]).material, 25)
  const remaining = initial.reduce((sum, o) => sum + o.qty - o.ship, 0)
  const expectedCash = s.cash + initial.reduce((sum, o) => sum + o.price, 0)
  nextDay(s)
  assert.equal(s.orders[0].ship, initial[0].pack)
  assert.equal(s.orders[0].pack, initial[0].fab)
  assert.ok(s.orders[0].fab > initial[0].fab)
  assert.equal(s.done, 0)
  advance(s, 24)
  assert.equal(s.done, 2)
  assert.equal(s.onTime, 2)
  assert.equal(s.orders.length, 0)
  assert.equal(s.shipped, remaining)
  assert.equal(s.archive.length, 2)
  for (const o of s.archive) {
    assert.equal(o.ship, o.qty)
    assert.equal(o.amount, initial.find(i => i.id === o.id).price)
  }
  const costs = s.ledger.filter(row => row.delta < 0).reduce((sum, row) => sum + row.delta, 0)
  assert.equal(s.cash, round(expectedCash + costs))
})

test('contract signing enforces one acceptance, valid plans, deadlines and six queue slots', () => {
  const s = fresh()
  const [a, b, c, d, e] = s.market
  reject(s, 'accept', a.id, 3)
  run(s, 'accept', a.id, 2)
  assert.equal(a.due, s.day + a.term)
  assert.equal(a.plan, 2)
  assert.equal(phase(a), 'design')
  assert.ok(!s.market.includes(a))
  reject(s, 'accept', a.id, 0)
  for (const o of [b, c, d]) run(s, 'accept', o.id, 0)
  reject(s, 'accept', e.id, 0)
  advance(s, e.expires - s.day)
  assert.ok(!s.market.some(o => o.id === e.id))
  reject(s, 'accept', e.id, 0)
  assert.ok(s.market.length)
})

test('priority redirects limited fab capacity and pausing freezes only that contract', () => {
  const s = fresh()
  const [a, b] = s.orders
  run(s, 'first', b.id)
  assert.equal(s.orders[0].id, b.id)
  run(s, 'plan', b.id, 1)
  const before = structuredClone(b)
  nextDay(s)
  assert.ok(b.fab > before.fab)
  assert.equal(a.fab, 58)
  run(s, 'pause', b.id)
  const paused = structuredClone(b)
  advance(s, 2)
  assert.deepEqual(b, paused)
  assert.ok(a.fab > 58)
  run(s, 'pause', b.id)
  const oldYield = quality(s, b)
  run(s, 'plan', b.id, 2)
  assert.ok(quality(s, b) > oldYield)
  nextDay(s)
  assert.ok(b.fab > paused.fab)
})

test('raw supply, silicon, fab, packaging and shipping run on separate days', () => {
  const s = fresh()
  s.orders = []
  s.raw = s.wafer = 0
  run(s, 'auto')
  const o = s.market[0]
  run(s, 'accept', o.id, 0)
  advance(s, 5)
  assert.equal(o.design, goods[o.g][3])
  assert.equal(phase(o), 'fab')
  assert.equal(o.fab, 0)
  const cash = s.cash
  run(s, 'material', 4)
  assert.equal(s.cash, round(cash - rawPrice(s) * 4))
  nextDay(s)
  assert.deepEqual([s.raw, s.wafer, o.fab], [0, 4, 0])
  nextDay(s)
  assert.deepEqual([s.wafer, o.fab, o.pack, o.ship], [0, 3, 0, 0])
  run(s, 'auto')
  nextDay(s)
  assert.ok(s.wafer > 0)
  assert.deepEqual([o.pack, o.ship], [3, 0])
  nextDay(s)
  assert.equal(o.ship, 3)
  advance(s, 20)
  assert.equal(s.done, 1)
  assert.equal(s.shipped, o.qty)
})

test('deadline day pays in full, delays reduce revenue and reputation but have a penalty cap', () => {
  for (const delay of [0, 1, 21]) {
    const s = fresh()
    const o = s.orders[0]
    o.fab = o.pack = o.qty
    o.ship = o.qty - 1
    s.day = o.due + delay
    const expected = Math.round(o.price * (1 - Math.min(.45, delay * .03)))
    assert.equal(payout(s, o), expected)
    const rep = s.rep
    nextDay(s)
    assert.equal(s.archive[0].amount, expected)
    assert.equal(s.onTime, delay ? 0 : 1)
    assert.equal(s.rep, rep + (delay ? -6 : 3))
    reject(s, 'pause', o.id)
  }
})

test('construction and machine upgrades take cash, respect space and affect capacity and upkeep', () => {
  const s = fresh()
  const f = s.lots[4]
  const original = total(s, 'fab')
  const net = assets(s)
  reject(s, 'build', 4, 'fab')
  reject(s, 'build', s.lots.length, 'fab')
  reject(s, 'build', 5, 'unknown')
  run(s, 'build', 5, 'fab')
  assert.equal(total(s, 'fab'), original * 2)
  run(s, 'buyGear', 4, 0)
  run(s, 'buyGear', 4, 1)
  assert.equal(assets(s), net)
  assert.equal(capacity(s, f), original + 10)
  const normalCost = overhead(s)
  run(s, 'shift', 4, 2)
  assert.ok(overhead(s) > normalCost)
  nextDay(s)
  assert.equal(f.hp, 97)
  const beforeRepair = round(s.cash - repairCost(f))
  run(s, 'repair', 4)
  assert.equal(s.cash, beforeRepair)
  assert.equal(f.hp, 100)
  reject(s, 'repair', 4)
  run(s, 'shift', 4, 0)
  assert.equal(total(s, 'fab'), original)
  for (let i = 0; i < 2; i++) run(s, 'buyGear', 4, 0)
  reject(s, 'buyGear', 4, 1)
  assert.equal(s.gearCount, 4)
})

test('selling an expansion recovers 60% of building and equipment value and frees a full campus', () => {
  const s = fresh()
  for (let i = 0; i < 5; i++) reject(s, 'sellLot', i)
  reject(s, 'sellLot', 5)
  for (let i = 6; i < s.lots.length; i++) run(s, 'build', i, 'storage')
  const cash = s.cash
  const net = assets(s)
  const base = total(s, 'storage')
  run(s, 'build', 5, 'storage')
  run(s, 'buyGear', 5, 0)
  run(s, 'buyGear', 5, 1)
  assert.ok(s.lots.every(Boolean))
  const cost = cash - s.cash
  const recovery = Math.round(cost * .6)
  assert.equal(salvage(s.lots[5]), recovery)
  run(s, 'sellLot', 5)
  assert.equal(s.lots[5], null)
  assert.equal(s.cash, cash - cost + recovery)
  assert.equal(assets(s), net - cost + recovery)
  assert.equal(total(s, 'storage'), base)
  assert.equal(s.profit, 0)
  reject(s, 'sellLot', 5)
  run(s, 'build', 5, 'research')
  assert.ok(total(s, 'research') > 0)
})

test('selling the only research lab suspends the funded project until a replacement opens', () => {
  const s = fresh()
  run(s, 'build', 5, 'research')
  run(s, 'study', 0)
  nextDay(s)
  const progress = structuredClone(s.project)
  run(s, 'sellLot', 5)
  advance(s, 3)
  assert.deepEqual(s.project, progress)
  run(s, 'build', 6, 'research')
  nextDay(s)
  assert.ok(s.project.p > progress.p)
})

test('remaining duration ignores completed or stocked stages, but blocks on required idle stages', () => {
  const s = fresh()
  const [a, b] = s.orders
  const days = estimate(s, a).days
  run(s, 'shift', 0, 0)
  run(s, 'shift', 3, 0)
  assert.equal(estimate(s, a).days, days)
  assert.equal(estimate(s, b).days, Infinity)
  assert.equal(estimate(s, s.market[0]).days, Infinity)
  run(s, 'shift', 4, 0)
  assert.equal(estimate(s, a).days, Infinity)
  a.fab = a.qty
  a.pack = a.ship = a.qty - 1
  assert.equal(estimate(s, a).days, 2)
  run(s, 'shift', 1, 0)
  assert.equal(estimate(s, a).days, Infinity)
  a.pack = a.qty
  assert.equal(estimate(s, a).days, 1)
  a.ship = a.qty
  run(s, 'shift', 2, 0)
  assert.deepEqual(estimate(s, a), { days: 0, material: 0, expense: 0 })
})

test('lean technology and priority plans do not discount or inflate raw supply prices', () => {
  const s = fresh()
  s.tech[2] = 2
  const o = s.market[0]
  for (const plan of [0, 1, 2]) {
    o.plan = plan
    const before = estimate(s, o)
    s.stocks[0].price += 8
    assert.equal(round(estimate(s, o).expense - before.expense), before.material)
  }
})

test('forecast previews a contested queue, research and wear without modifying the saved state', () => {
  const s = fresh()
  run(s, 'build', 5, 'research')
  run(s, 'study', 1)
  run(s, 'shift', 4, 2)
  advance(s, 2)
  for (const o of s.market.slice(0, 3)) run(s, 'accept', o.id, 2)
  const offer = { ...s.market[0], plan: 2 }
  const before = structuredClone(s)
  const eta = forecast(s, offer)
  assert.deepEqual(s, before)
  assert.ok(eta[offer.id] > estimate(s, offer).days)
  run(s, 'accept', offer.id, offer.plan)
  assert.deepEqual(forecast(s), eta)
  const firstDay = s.day
  advance(s, 120)
  assert.equal(s.done, 6)
  for (const o of s.archive) assert.equal(eta[o.id], o.end - firstDay + 1)
})

test('forecast distinguishes paused, starved and same-day deliveries', () => {
  const s = fresh()
  const [a, b] = s.orders
  run(s, 'pause', a.id)
  assert.deepEqual(forecast(s), { [b.id]: estimate(s, b).days })
  run(s, 'auto')
  s.raw = s.wafer = 0
  assert.deepEqual(forecast(s), {})
  run(s, 'pause', a.id)
  for (const o of s.orders) {
    o.fab = o.pack = o.qty
    o.ship = o.qty - 1
  }
  assert.deepEqual(forecast(s), { [a.id]: 1, [b.id]: 1 })
})

test('previewing a bid uses the same market prices as signing when supply purchases are cash-limited', () => {
  const s = fresh()
  nextDay(s)
  s.orders = []
  s.raw = 36
  s.wafer = 0
  s.cash = 770
  const offer = s.market.find(o => o.id === 105)
  const preview = forecast(s, offer)
  run(s, 'accept', offer.id, offer.plan)
  advance(s, 30)
  assert.equal(s.done, 1)
  assert.equal(preview[offer.id], s.archive[0].end - 1)
})

test('cash, ledger and daily operating profit agree through fractional precision charges', () => {
  const s = fresh()
  s.orders = []
  run(s, 'accept', s.market[0].id, 2)
  for (let day = 1; day <= 15; day++) {
    const before = s.cash
    nextDay(s)
    const entries = s.ledger.filter(row => row.day === day)
    const delta = round(entries.reduce((sum, row) => sum + row.delta, 0))
    assert.equal(s.cash, round(before + delta))
    assert.equal(s.records.at(-1).profit, delta)
  }
})

test('research requires active labs, pauses without points and unlocks advanced offers in order', () => {
  const s = fresh()
  reject(s, 'study', 0)
  run(s, 'build', 5, 'research')
  assert.ok(s.market.every(o => o.g < 4))
  for (let level = 1; level <= research[0][4]; level++) {
    const cash = s.cash
    const price = projectCost(s, 0)
    const points = projectPoints(s, 0)
    run(s, 'study', 0)
    assert.equal(s.cash, round(cash - price))
    reject(s, 'study', 1)
    run(s, 'shift', 5, 0)
    advance(s, 2)
    assert.equal(s.project.p, 0)
    run(s, 'shift', 5, 1)
    advance(s, Math.ceil(points / total(s, 'research')) - 1)
    assert.equal(s.tech[0], level - 1)
    nextDay(s)
    assert.equal(s.project, null)
    assert.equal(s.tech[0], level)
    assert.ok(s.market.some(o => o.g === 3 + level))
  }
  reject(s, 'study', 0)
})

test('yield, lean processing and automation research change the corresponding factory metrics', () => {
  for (const i of [1, 2, 3]) {
    const s = fresh()
    run(s, 'build', 5, 'research')
    const probe = structuredClone(s.market[1])
    const starting = { quality: quality(s, probe), fab: total(s, 'fab') }
    for (let level = 1; level <= research[i][4]; level++) {
      run(s, 'study', i)
      for (let t = 0; s.project && t < 40; t++) nextDay(s)
      assert.equal(s.tech[i], level)
    }
    reject(s, 'study', i)
    if (i === 1) {
      assert.ok(quality(s, probe) > starting.quality)
      probe.plan = 2
      assert.equal(quality(s, probe), .99)
    } else if (i === 2) {
      const baseline = structuredClone(s)
      baseline.tech[i] = 0
      for (const state of [s, baseline]) {
        run(state, 'accept', state.market[0].id, 0)
        nextDay(state)
      }
      assert.deepEqual(s.orders, baseline.orders)
      assert.ok(s.cash > baseline.cash)
    } else {
      assert.ok(total(s, 'fab') > starting.fab)
    }
  }
})

test('worn equipment slows production and maintenance restores full throughput', () => {
  const s = fresh()
  const f = s.lots[4]
  const normal = capacity(s, f)
  f.hp = 25
  nextDay(s)
  assert.ok(capacity(s, f) < normal)
  run(s, 'repair', 4)
  assert.equal(capacity(s, f), normal)
  run(s, 'shift', 4, 0)
  nextDay(s)
  assert.equal(f.used, 0)
  assert.equal(f.hp, 100)
})

test('trading realizes only gains, reweights cost basis, rejects short sales and clears closed positions', () => {
  const s = fresh()
  const c = s.stocks[0]
  const initial = assets(s)
  const first = c.price
  run(s, 'stock', 0, 10)
  assert.equal(assets(s), initial)
  assert.equal(s.profit, 0)
  assert.equal(stockValue(s), round(10 * first))
  nextDay(s)
  const second = c.price
  assert.equal(rawPrice(s), round(second / 8))
  run(s, 'stock', 0, 5)
  assert.equal(c.avg, (10 * first + 5 * second) / 15)
  const cash = s.cash
  const avg = c.avg
  run(s, 'stock', 0, -6)
  assert.equal(s.profit, round(6 * (second - avg)))
  assert.equal(c.held, 9)
  assert.equal(c.avg, avg)
  reject(s, 'stock', 0, -10)
  run(s, 'stock', 0, -9)
  assert.equal(s.cash, round(cash + 15 * second))
  assert.equal(c.held, 0)
  assert.equal(c.avg, 0)
  assert.equal(stockValue(s), 0)
})

test('insufficient funds, invalid quantities, credit limit, loan interest and repayment', () => {
  const s = fresh()
  s.cash = 0
  const net = assets(s)
  const operating = overhead(s)
  reject(s, 'stock', 0, 1)
  reject(s, 'material', 1)
  reject(s, 'buyGear', 4, 0)
  reject(s, 'build', 5, 'research')
  reject(s, 'debt', -1000)
  for (let i = 0; i < 5; i++) run(s, 'debt', 1000)
  assert.equal(s.cash, 5000)
  assert.equal(s.debt, 5000)
  assert.equal(assets(s), net)
  assert.equal(overhead(s), operating + 5)
  reject(s, 'debt', 1000)
  for (const amount of [0, -1, .5, NaN, Infinity]) {
    reject(s, 'material', amount)
    reject(s, 'stock', 0, amount)
  }
  run(s, 'debt', -1000)
  assert.equal(s.debt, 4000)
  assert.equal(s.cash, 4000)
  assert.equal(s.profit, 0)
  s.cash = 1
  s.raw = s.wafer = 0
  reject(s, 'debt', -1000)
  nextDay(s)
  assert.equal(s.wafer, 0)
  assert.equal(s.raw, 0)
})

test('save and reload preserves market randomness, queue progress and bounded histories', () => {
  const s = fresh()
  run(s, 'accept', s.market[1].id, 2)
  run(s, 'stock', 0, 10)
  advance(s, 5)
  const copy = JSON.parse(JSON.stringify(s))
  advance(s, 200)
  advance(copy, 200)
  assert.deepEqual(s, copy)
  assert.equal(s.records.length, 90)
  assert.ok(s.news.length <= 55 && s.ledger.length <= 140)
  for (const c of s.stocks) {
    assert.equal(c.history.length, 90)
    assert.equal(c.history.at(-1), c.price)
    assert.ok(c.history.every(n => Number.isFinite(n) && n > 0))
  }
})

test('a legal mixed production campaign can earn every milestone and deliver all six chip types', () => {
  const s = fresh()
  reject(s, 'reward')
  run(s, 'build', 5, 'research')
  run(s, 'study', 0)
  run(s, 'buyGear', 4, 1)
  run(s, 'buyGear', 1, 1)
  for (let i = 0; i < 6; i++) run(s, 'shift', i, 2)

  const signed = new Set(s.orders.map(o => o.g))
  for (let t = 0; t < 180 && s.goal < goals.length; t++) {
    while (reward(s)) {
      const previous = s.goal
      const before = s.cash
      run(s, 'reward')
      assert.equal(s.goal, previous + 1)
      assert.equal(s.cash, round(before + goals[previous][3]))
    }
    if (s.tech[0] < 2 && !s.project) run(s, 'study', 0)
    const offer = s.market.find(o => !signed.has(o.g)) || s.market[0]
    if (s.orders.length < 2 && offer) {
      run(s, 'accept', offer.id, s.done % 3)
      signed.add(offer.g)
    }
    for (let i = 0; i < 6; i++) if (s.lots[i].hp < 30) run(s, 'repair', i)
    nextDay(s)
    assert.ok(s.raw >= 0 && s.wafer >= 0 && s.cash > 0)
    for (const o of s.orders) {
      assert.ok(0 <= o.ship && o.ship <= o.pack && o.pack <= o.fab && o.fab <= o.qty)
      assert.ok(o.residue >= 0 && o.residue < 1)
    }
  }
  assert.equal(s.goal, goals.length)
  reject(s, 'reward')
  assert.equal(new Set(s.archive.map(o => o.g)).size, goods.length)
  assert.ok(s.shipped >= 1000)
  assert.ok(s.onTime >= 8)
})
