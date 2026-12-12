import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  byId,
  date,
  depart,
  dock,
  eras,
  fleet,
  goods,
  hulls,
  initial,
  limit,
  plan,
  quote,
  repairCost,
  research,
  resolveBattle,
  reward,
  salvage,
  tick,
  trade,
} from '../src/sim.js'
import { engagement } from '../src/battle-sim.js'

test('Market orders respect stock, funds, capacity, weighted costs and port-specific supply recovery', () => {
  const s = initial()
  const first = quote(s, s.port, 'silk')
  const away = quote(s, 'manila', 'silk')
  const original = structuredClone(s)
  for (const invalid of [0, -1, 1.5, '1', NaN, Infinity, fleet(s).cap + 1]) {
    assert.equal(trade(s, 'silk', 'buy', invalid), false)
  }
  assert.equal(trade(s, 'silver', 'buy', quote(s, s.port, 'silver').stock + 1), false)
  assert.equal(trade(s, 'silk', 'sell', 1), false)
  assert.equal(trade(s, 'missing', 'buy', 1), false)
  assert.deepEqual(s, original)

  assert.ok(trade(s, 'silk', 'buy', 30))
  const second = quote(s, s.port, 'silk')
  assert.equal(second.stock, first.stock - 30)
  assert.ok(second.buy > first.buy)
  assert.deepEqual(quote(s, 'manila', 'silk'), away)
  assert.ok(trade(s, 'silk', 'buy', 50))
  const spent = first.buy * 30 + second.buy * 50
  assert.equal(s.cash, original.cash - spent)
  assert.equal(s.average.silk, spent / 80)
  assert.equal(limit(s, 'silk', 'sell'), 80)
  assert.equal(limit(s, 'tea', 'buy'), 0)
  const dayZero = quote(s, s.port, 'silk')
  const later = quote(s, s.port, 'silk', 15)
  assert.ok(later.stock > dayZero.stock && later.stock <= first.stock)
  assert.ok(trade(s, 'silk', 'sell', 40))
  assert.equal(s.profit, Math.round(dayZero.sell * 40 - spent / 2))
  assert.equal(fleet(s).load, 40)
  s.cash = quote(s, s.port, 'tea').buy - 1
  assert.equal(limit(s, 'tea', 'buy'), 0)
  assert.equal(trade(s, 'tea', 'buy', 1), false)
})

test('A large same-day round trip cannot generate money or fame from its own price impact', () => {
  for (const { id } of goods) {
    const s = initial()
    s.era = 4
    s.cash = 400000
    assert.ok(dock(s, 'build', 'skimmer'))
    const n = limit(s, id, 'buy')
    assert.ok(n >= 150)
    const cash = s.cash
    assert.ok(trade(s, id, 'buy', n))
    assert.ok(trade(s, id, 'sell', n))
    assert.ok(s.cash < cash)
    assert.equal(s.profit, s.cash - cash)
    assert.equal(s.fame, 0)

    // A trader holding imported goods also cannot profit by depressing
    // today's market with a sale and immediately buying the stock back.
    s.cargo[id] = n
    const after = s.cash
    assert.ok(trade(s, id, 'sell', n))
    assert.ok(trade(s, id, 'buy', n))
    assert.ok(s.cash < after)
  }
})

test('Departure charges once, locks port actions, and encounter resolution resumes the same trip', () => {
  const s = initial()
  assert.equal(depart(s, s.port), false)
  assert.equal(depart(s, 'missing'), false)
  const outbound = plan(s, 'manila')
  assert.equal(depart({ ...s, cash: outbound.fee - 1 }, 'manila'), false)
  const cash = s.cash,
    tech = s.tech
  assert.ok(depart(s, 'manila', () => 0))
  assert.equal(s.cash, cash - outbound.fee)
  assert.equal(depart(s, 'nagasaki'), false)
  assert.equal(trade(s, 'tea', 'buy', 1), false)
  assert.equal(dock(s, 'build', 'galleon'), false)
  assert.equal(tick(s, outbound.seconds, outbound), 'arrived') // First voyage is safe.
  assert.equal(s.tech, tech + outbound.science)
  assert.equal(s.miles, outbound.nm)
  assert.equal(s.day, outbound.days)

  const back = plan(s, 'guangzhou')
  assert.equal(back.fresh, false)
  assert.ok(back.science < outbound.science)
  assert.ok(depart(s, back.to, () => 0))
  assert.equal(research(s, 0), false)
  assert.equal(tick(s, back.seconds, back), 'danger')
  const paused = structuredClone(s)
  tick(s, back.seconds * 3, back)
  assert.deepEqual(s, paused)
  resolveBattle(s, 'normal', { result: 'retreat', damage: [8] })
  assert.equal(s.cash, paused.cash)
  assert.equal(s.tech, paused.tech)
  assert.equal(s.ships[0].hp, paused.ships[0].hp - 8)
  assert.equal(tick(s, back.seconds, back), 'arrived')
  assert.equal(s.port, back.to)
  assert.equal(s.day, outbound.days + back.days)
  assert.equal(s.voyages, 2)
  assert.deepEqual(s.visits, ['guangzhou', 'manila'])
  const arrived = structuredClone(s)
  tick(s, back.seconds, back)
  assert.deepEqual(s, arrived)
})

test('Shipyard enforces era, budget, fleet size, cargo space and numeric sale indices from UI', () => {
  const s = initial()
  s.cash = 100000
  assert.equal(dock(s, 'build', 'carrier'), false)
  assert.equal(dock(s, 'sell', 0), false)
  assert.ok(dock(s, 'build', 'galleon'))
  assert.ok(trade(s, 'silk', 'buy', 60))
  assert.equal(dock(s, 'sell', '0'), false) // The galleon alone holds 52.
  assert.ok(trade(s, 'silk', 'sell', 60))
  const before = s.cash,
    resale = salvage(fleet(s).ships[0])
  assert.ok(dock(s, 'sell', '0'))
  assert.deepEqual(
    s.ships.map((ship) => ship.id),
    ['galleon']
  )
  assert.equal(dock(s, 'sell', '0'), false)
  assert.equal(s.cash, before + resale)
  for (let i = 0; i < 3; i++) assert.ok(dock(s, 'build', 'junk'))
  assert.equal(dock(s, 'build', 'junk'), false)
  assert.equal(fleet(s).speed, hulls.junk.speed)
  assert.equal(fleet(s).cap, hulls.galleon.cap + 3 * hulls.junk.cap)
  s.cash = 0
  assert.equal(dock({ ...s, ships: s.ships.slice(0, 1) }, 'build', 'junk'), false)
})

test('Research requires funds and science, applies all three upgrade levels and respects the cap', () => {
  const s = initial()
  assert.equal(research(s, 'era'), false)
  assert.equal(research(s, 0), false)
  s.tech = 360
  assert.equal(research({ ...s, cash: eras[1].price - 1 }, 'era'), false)
  for (const [i, stat] of ['cap', 'speed', 'power'].entries()) {
    for (let level = 1; level <= 3; level++) {
      const prev = fleet(s)[stat],
        science = s.tech
      assert.ok(research(s, i))
      assert.equal(s.tech, science - level * 20)
      assert.ok(fleet(s)[stat] > prev)
    }
    assert.equal(research(s, i), false)
  }
  assert.deepEqual(s.upgrades, [3, 3, 3])
  assert.equal(s.tech, 0)
})

test('Defeat leaves recoverable hulls and repairs consume the displayed fee once', () => {
  const s = initial()
  assert.ok(dock(s, 'build', 'galleon'))
  const cash = s.cash,
    tech = s.tech
  resolveBattle(s, 'hard', { result: 'loss', damage: [500, 25] })
  assert.equal(s.cash, cash - Math.ceil(cash * 0.06))
  assert.equal(s.tech, tech)
  assert.equal(s.wins, 0)
  assert.deepEqual(
    s.ships.map((t) => t.hp),
    [1, hulls.galleon.maxHp - 25]
  )
  const repair = repairCost(s),
    before = s.cash
  assert.equal(dock({ ...s, cash: repair - 1 }, 'repair'), false)
  assert.ok(dock(s, 'repair'))
  assert.equal(s.cash, before - repair)
  assert.equal(repairCost(s), 0)
  assert.equal(fleet(s).hp, fleet(s).maxHp)
  assert.equal(dock(s, 'repair'), false)
})

test('The starting ship and an aviation-era carrier can win and receive the displayed reward', () => {
  for (const id of ['junk', 'carrier']) {
    const s = initial()
    s.era = hulls[id].era
    s.ships = [{ id, hp: hulls[id].maxHp }]
    const match = engagement(fleet(s).ships, s.era, 'normal')
    assert.equal(match.order(2), false) // No damage to repair yet.
    assert.equal(match.order(3), id === 'carrier')
    let repaired = false
    for (let frame = 0; frame < 1800 && !match.result; frame++) {
      match.order(0)
      if (match.warning && match.nextRaid - match.now < 2) match.order(1)
      if (match.friendly[0].hp < 0.9 * hulls[id].maxHp && match.order(2)) repaired = true
      if (match.air) match.order(3)
      match.tick(0.1)
    }
    const report = match.report()
    assert.ok(repaired)
    assert.equal(report.result, 'win')
    assert.ok(report.kills >= 1)
    const expected = reward(s, 'normal')
    const before = structuredClone(s)
    assert.deepEqual(resolveBattle(s, 'normal', report), expected)
    assert.equal(s.wins, 1)
    for (const key of ['cash', 'tech', 'fame']) assert.equal(s[key], before[key] + expected[key])
    assert.equal(s.ships[0].hp, before.ships[0].hp - report.damage[0])
  }
})

test('Trade and exploration alone finance a voyage from the opening junk to the future fleet', () => {
  // No state editing, grants, combat rewards or restored saves. Avoid random
  // encounters in this run to establish feasibility for trading-only play.
  const s = initial()
  const path = [
    'manila',
    'nagasaki',
    'honolulu',
    'sf',
    'acapulco',
    'lima',
    'valparaiso',
    'auckland',
    'sydney',
    'batavia',
    'malacca',
    'calcutta',
    'colombo',
    'goa',
    'muscat',
    'aden',
    'alexandria',
    'venice',
    'lisbon',
    'london',
    'amsterdam',
    'reykjavik',
    'boston',
    'havana',
    'cartagena',
    'rio',
    'buenos',
    'dakar',
    'accra',
    'cape',
    'zanzibar',
    'guangzhou',
  ]
  const upgrades = ['junk', 'clipper', 'freighter', 'container', 'skimmer']
  let earned = s.tech,
    spent = 0
  for (const to of path) {
    const p = plan(s, to)
    const good = byId[s.port].goods.find((g) => !byId[to].goods.includes(g)) ?? byId[s.port].goods[0]
    const price = quote(s, s.port, good).buy
    const quantity = Math.min(limit(s, good, 'buy'), Math.floor((s.cash - p.fee) / price))
    assert.ok(trade(s, good, 'buy', quantity))
    assert.ok(depart(s, to, () => 0.99))
    assert.equal(tick(s, p.seconds, p), 'arrived')
    assert.ok(trade(s, good, 'sell', quantity))
    assert.ok(s.cash >= 0)
    assert.equal(fleet(s).load, 0)
    earned += p.science
    if (research(s, 'era')) {
      const next = eras[s.era]
      spent += next.cost
      assert.equal(date(s), next.year + '.01.01')
      assert.ok(dock(s, 'build', upgrades[s.era]))
      assert.ok(dock(s, 'sell', 0))
      assert.equal(s.ships[0].id, upgrades[s.era])
    }
    assert.equal(s.tech, earned - spent)
    if (s.era === eras.length - 1) break
  }
  assert.equal(s.era, 4)
  assert.equal(research(s, 'era'), false)
  assert.equal(s.wins, 0)
  assert.ok(s.profit > 0)
  assert.ok(dock(s, 'build', 'dreadnought'))
  assert.deepEqual(
    s.ships.map((ship) => ship.id),
    ['skimmer', 'dreadnought']
  )
  assert.ok(s.logs.length <= 80)
})
import { achievements, relief, rank, claim } from '../src/sim.js'
test('Awards are one-time, reputation reduces cost, and a stranded crew can recover', () => {
  const s = initial()
  const cost = plan(s, 'manila').fee
  assert.equal(claim(s, 0), false)
  assert.equal(relief(s), false)
  s.fame = 180
  assert.equal(rank(s).savings, 20)
  assert.ok(plan(s, 'manila').fee < cost)
  s.profit = 1099
  const { cash, tech } = s
  assert.equal(claim(s, 0), true)
  assert.equal(s.cash, cash + achievements(s)[0].cash)
  assert.equal(s.tech, tech + achievements(s)[0].tech)
  assert.equal(claim(s, 0), false)
  s.cash = 0
  assert.ok(relief(s))
  assert.equal(s.day, 7)
  assert.ok(depart(s, 'manila'))
  assert.equal(relief(s), false)
})
