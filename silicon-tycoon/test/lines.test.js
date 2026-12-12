import test from 'node:test'
import assert from 'node:assert/strict'
import {
  action, assets, capacity, estimate, forecast, fresh, goals, nextDay, overhead, quality,
  rawPrice, salvage, total, works
} from '../src/engine.js'
import {
  cellCapacity, effectiveShift, groupCaps, hpCost, lines, migrate, pilotReservation,
  queued, researchFee, researchRuns, researchWork, sampleCost, settings, siliconWip,
  stageAssets, stageWip, stations, wip
} from '../src/lines.js'

const round = n => Math.round(n * 100) / 100
const litho = lines.fab.find(d => d.key === 'litho')
const process = (d, value) => ({ j: d.j, value })
function run(s, ...args) {
  const result = action(s, ...args)
  assert.ok(result?.msg, JSON.stringify([args, result]))
}
function reject(s, ...args) {
  const snapshot = structuredClone(s)
  assert.equal(typeof action(s, ...args), 'string')
  assert.deepEqual(s, snapshot)
}
function days(s, n) {
  for (let i = 0; i < n; i++) nextDay(s)
}
const shift = (s, lot, j, value) => run(s, 'cellShift', lot, { j, value })
function solo() {
  const s = fresh()
  s.orders.length = 1
  return s
}

test('v1 saves migrate without rebilling work, resetting upgrades or overwriting research', () => {
  const s = fresh()
  run(s, 'build', 5, 'research')
  run(s, 'study', 0)
  s.project.p = 15
  run(s, 'buyGear', 4, 1)
  s.lots[4].hp = 73
  const old = structuredClone(s)
  old.version = 1
  delete old.qualified
  delete old.siliconFlow
  for (const l of old.lots) if (l) delete l.cells
  assert.deepEqual(migrate(old), s)
  assert.equal(old.version, 2)
  assert.equal(new Set(stations.map(d => d.key)).size, stations.length)
  shift(old, 4, litho.j, 0)
  nextDay(old)
  assert.ok(wip(old.orders[0], 'fab') > 0)
  const restored = migrate(JSON.parse(JSON.stringify(old)))
  assert.deepEqual(restored, old)
  for (const state of [old, restored]) {
    shift(state, 4, litho.j, -1)
    days(state, 25)
  }
  assert.deepEqual(restored, old)
  assert.equal(restored.done, 2)
  assert.equal(restored.tech[0], 1)
})

test('blocked lithography holds material once; downstream work drains without an active inlet', () => {
  const s = solo(), o = s.orders[0]
  const start = { wafer: s.wafer, raw: s.raw, fab: o.fab }
  const demand = estimate(s, o).material
  shift(s, 4, litho.j, 0)
  days(s, 4)
  assert.equal(queued(o, 'fab', litho.j), demand)
  assert.equal(stageWip(s, 'fab', litho.j), demand)
  assert.equal(o.fab, start.fab)
  assert.equal(o.input, demand)
  assert.equal(o.tested, 0)
  assert.equal(estimate(s, o).material, 0)
  assert.equal(s.wafer, start.wafer - demand)
  assert.equal(s.raw, start.raw)
  assert.equal(s.lots[4].cells[litho.j].hp, 100)
  assert.equal(s.lots[4].cells[litho.j].history.at(-1).wait, demand)
  shift(s, 4, 0, 0)
  shift(s, 4, litho.j, -1)
  const eta = forecast(s)[o.id]
  assert.ok(eta > 0)
  days(s, eta)
  assert.equal(s.done, 1)
  assert.equal(o.input, demand)
  assert.equal(o.tested, demand)
  assert.equal(o.fab, o.qty)
  assert.equal(wip(o, 'fab'), 0)
  assert.equal(s.wafer, start.wafer - demand)
})

test('a frozen order retains WIP and defect exposure while another uses the same machines', () => {
  const s = fresh(), [a, b] = s.orders
  shift(s, 4, litho.j, 0)
  nextDay(s)
  run(s, 'pause', a.id)
  const snapshot = structuredClone(a)
  assert.ok(snapshot.flow.fab[litho.j].loss > 0)
  shift(s, 4, litho.j, 1)
  const before = b.fab
  days(s, 2)
  assert.ok(b.fab > before)
  assert.deepEqual(a, snapshot)
  assert.ok(s.lots[4].cells[litho.j].jobs.every(job => job.id === b.id))
  run(s, 'pause', a.id)
  nextDay(s)
  assert.ok(a.fab > snapshot.fab)
  assert.equal(a.input, a.tested + wip(a, 'fab'))
})

test('silicon already in process prevents repeat automatic procurement, then feeds finished wafers', () => {
  const s = solo(), o = s.orders[0]
  s.wafer = s.raw = 0
  const need = estimate(s, o).material
  shift(s, 3, 2, 0)
  days(s, 5)
  assert.equal(siliconWip(s), need)
  assert.equal(s.raw, 0)
  assert.equal(s.wafer, 0)
  assert.equal(s.ledger.filter(x => x.item === '自动采购硅料').length, 1)
  shift(s, 3, 0, 0)
  shift(s, 3, 2, -1)
  nextDay(s)
  assert.ok(s.wafer > 0)
  assert.equal(s.wafer + siliconWip(s), need)
  days(s, 12)
  assert.equal(s.done, 1)
  assert.equal(o.input, need)
  assert.equal(siliconWip(s) + s.raw + s.wafer, 0)
})

test('design, packaging and shipping queues preserve the chain and never settle partial shipments', () => {
  const s = fresh()
  s.orders.length = 0
  const o = s.market[0]
  run(s, 'accept', o.id, 0)
  for (const lot of [0, 1, 2]) shift(s, lot, 1, 0)
  days(s, 2)
  assert.ok(wip(o, 'design') > 0)
  assert.equal(o.design, 0)
  assert.equal(o.input, 0)
  shift(s, 0, 1, -1)
  days(s, 6)
  assert.equal(wip(o, 'design'), 0)
  assert.ok(wip(o, 'pack') > 0)
  assert.equal(o.pack, 0)
  shift(s, 1, 1, -1)
  days(s, 8)
  assert.equal(wip(o, 'storage'), o.qty)
  assert.equal(o.ship, 0)
  assert.equal(s.done, 0)
  shift(s, 2, 1, -1)
  nextDay(s)
  assert.ok(o.ship > 0 && o.ship < o.qty)
  assert.equal(s.done, 0)
  days(s, 6)
  assert.equal(s.shipped, o.qty)
  assert.equal(s.done, 1)
  for (const type of Object.keys(lines)) assert.equal(wip(o, type), 0)
})

test('two complementary half-lines pool capacity and carry work between locations', () => {
  const s = solo(), o = s.orders[0]
  const base = total(s, 'fab')
  run(s, 'build', 5, 'fab')
  for (const d of lines.fab) shift(s, d.j < 3 ? 5 : 4, d.j, 0)
  assert.equal(capacity(s, s.lots[4]), 0)
  assert.equal(capacity(s, s.lots[5]), 0)
  assert.equal(total(s, 'fab'), base)
  assert.deepEqual(groupCaps(s, 'fab'), lines.fab.map(d => d.base))
  nextDay(s)
  assert.equal(o.tested, base)
  assert.ok(s.lots[4].cells[0].out > 0)
  assert.equal(s.lots[4].cells.at(-1).out, 0)
  assert.equal(s.lots[5].cells.at(-1).out, base)
  days(s, 8)
  assert.equal(s.done, 1)
})

test('station upgrades buy local capacity, increase upkeep and enter salvage once', () => {
  const s = fresh(), j = litho.j, net = assets(s)
  run(s, 'build', 5, 'fab')
  const l = s.lots[5], before = s.cash, upkeep = overhead(s)
  const previous = cellCapacity(s, l, j), adjacent = cellCapacity(s, l, j + 1)
  for (let i = 1; i <= 3; i++) {
    run(s, 'machine', 5, { j })
    assert.equal(stageAssets(l), i * litho.price)
    assert.equal(s.cash, before - i * litho.price)
    assert.equal(s.gearCount, i)
    assert.equal(cellCapacity(s, l, j), previous + i * 3)
    assert.equal(cellCapacity(s, l, j + 1), adjacent)
    assert.equal(assets(s), net)
  }
  assert.ok(overhead(s) > upkeep)
  reject(s, 'machine', 5, { j })
  reject(s, 'machine', 5, { j: -1 })
  const proceeds = Math.round(.6 * (works.fab.price + 3 * litho.price))
  assert.equal(salvage(l), proceeds)
  run(s, 'sellLot', 5)
  assert.equal(s.cash, before - 3 * litho.price + proceeds)
  reject(s, 'machine', 5, { j })
})

test('local pace, shift, wear, bounded history and station service are independent of plant repair', () => {
  const s = fresh(), l = s.lots[4], j = litho.j, c = l.cells[j]
  const baseline = cellCapacity(s, l, j)
  reject(s, 'service', 4, { j })
  reject(s, 'pace', 4, { j, value: 3 })
  run(s, 'pace', 4, { j, value: 2 })
  shift(s, 4, j, 2)
  assert.ok(cellCapacity(s, l, j) > baseline)
  run(s, 'shift', 4, 0)
  assert.equal(effectiveShift(l, c), 0)
  const stopped = overhead(s)
  shift(s, 4, j, -1)
  assert.equal(overhead(s), stopped)
  shift(s, 4, j, 2)
  nextDay(s)
  assert.equal(c.hp, 100)
  run(s, 'shift', 4, 1)
  nextDay(s)
  assert.equal(c.hp, 97)
  assert.ok(c.out > 0 && c.fee > 0)
  shift(s, 4, j, -1)
  run(s, 'pace', 4, { j, value: 1 })
  c.hp = 24
  assert.ok(cellCapacity(s, l, j) < baseline)
  assert.ok(settings(l, j).loss > litho.loss)
  const [cash, fee, plantHealth] = [s.cash, hpCost(c), l.hp]
  run(s, 'service', 4, { j })
  assert.equal(s.cash, round(cash - fee))
  assert.equal(c.hp, 100)
  assert.equal(l.hp, plantHealth)
  assert.equal(cellCapacity(s, l, j), baseline)
  days(s, 8)
  assert.equal(c.history.length, 7)
  assert.equal(c.history.at(-1).day, s.day - 1)
  assert.ok(c.history.every(e => e.used <= e.cap && e.wait >= 0))
})

test('development, pilot reservation, qualification and cross-site deployment are separate steps', () => {
  const s = fresh(), choice = process(litho, 2)
  s.orders = []
  reject(s, 'develop', 4, choice)
  reject(s, 'deploy', 4, choice)
  run(s, 'build', 5, 'research')
  run(s, 'build', 6, 'fab')
  const cash = s.cash
  run(s, 'develop', 4, choice)
  assert.equal(s.cash, cash - researchFee(litho, 2))
  assert.equal(s.project.status, 'study')
  reject(s, 'study', 0)
  reject(s, 'pilot', 4, choice)
  run(s, 'shift', 5, 0)
  nextDay(s)
  assert.equal(s.project.p, 0)
  run(s, 'shift', 5, 1)
  days(s, Math.ceil(researchWork(litho, 2) / total(s, 'research')))
  assert.equal(s.project.status, 'ready')
  assert.equal(s.project.p, researchWork(litho, 2))
  reject(s, 'deploy', 4, choice)
  reject(s, 'pilot', 4, process(litho, 1))
  shift(s, 6, litho.j, 0)
  reject(s, 'pilot', 6, choice)
  shift(s, 6, litho.j, -1)
  const [pilotCash, wafers] = [s.cash, s.wafer]
  run(s, 'pilot', 6, choice)
  assert.equal(s.cash, round(pilotCash - 48))
  assert.equal(s.wafer, wafers - sampleCost(litho))
  reject(s, 'sellLot', 6)
  const cell = s.lots[6].cells[litho.j]
  assert.equal(pilotReservation(s, s.lots[4], litho.j), 0)
  assert.ok(pilotReservation(s, s.lots[6], litho.j) > 0)
  nextDay(s)
  assert.ok(s.project.runs > 0 && s.project.runs < researchRuns)
  assert.equal(cell.pilot, s.project.runs)
  assert.equal(cell.used, cell.pilot)
  assert.equal(cell.out, 0)
  run(s, 'shift', 5, 0)
  const progress = s.project.runs
  nextDay(s)
  assert.equal(s.project.runs, progress)
  run(s, 'shift', 5, 1)
  nextDay(s)
  assert.equal(s.project, null)
  assert.deepEqual(s.qualified[litho.key], [2])
  assert.equal(goals[3][4](s), 1)
  assert.equal(cell.recipe, 0)
  reject(s, 'develop', 6, choice)
  reject(s, 'deploy', 4, process(lines.fab[0], 2))
  run(s, 'deploy', 4, choice)
  assert.equal(s.lots[4].cells[litho.j].recipe, 2)
  assert.equal(cell.recipe, 0)
  run(s, 'sellLot', 6)
})

test('pilot samples, concurrent production and abandonment cannot grant free qualifications', () => {
  const s = fresh(), choice = process(litho, 1)
  for (const o of s.orders) run(s, 'pause', o.id)
  run(s, 'build', 5, 'research')
  run(s, 'develop', 4, choice)
  days(s, 10)
  s.wafer = 0
  reject(s, 'pilot', 4, choice)
  reject(s, 'waferBuy', 1)
  const price = round(rawPrice(s) * 5 * 2.1)
  const cash = s.cash
  run(s, 'waferBuy', 5)
  assert.equal(s.cash, round(cash - price))
  run(s, 'pilot', 4, choice)
  reject(s, 'pilot', 4, choice)
  run(s, 'pause', s.orders[0].id)
  run(s, 'waferBuy', 10)
  const station = s.lots[4].cells[litho.j]
  const capacity = cellCapacity(s, s.lots[4], litho.j)
  nextDay(s)
  assert.ok(station.pilot > 0 && station.out > 0)
  assert.equal(station.out + station.pilot, capacity)
  assert.equal(station.used, capacity)
  const remaining = s.wafer
  const balance = s.cash
  run(s, 'abandon', 4, choice)
  assert.equal(s.wafer, remaining)
  assert.equal(s.cash, balance)
  assert.equal(s.project, null)
  assert.equal(s.qualified[litho.key], undefined)
  reject(s, 'deploy', 4, choice)
})

test('pilot materials reflect the station and rejected pilots preserve the ready project', () => {
  for (const [type, lot, raw, wafer] of [
    ['silicon', 3, 4, 0], ['design', 0, 0, 0], ['storage', 2, 0, 0], ['pack', 1, 0, 3]
  ]) {
    const s = fresh(), choice = process(lines[type][0], 1)
    s.orders = []
    run(s, 'build', 5, 'research')
    run(s, 'develop', lot, choice)
    days(s, 10)
    assert.equal(s.project.status, 'ready')
    s.raw = s.wafer = 0
    if (raw || wafer) reject(s, 'pilot', lot, choice)
    s.raw = raw
    s.wafer = wafer
    run(s, 'pilot', lot, choice)
    assert.equal(s.raw + s.wafer, 0)
    days(s, 3)
    assert.equal(s.project, null)
    run(s, 'deploy', lot, choice)
    assert.equal(s.lots[lot].cells[0].recipe, 1)
  }
})

test('calibrated process routes trade speed, yield and fee at the selected station alone', () => {
  const s = solo()
  s.qualified[litho.key] = [1, 2]
  const samples = [0, 1, 2].map(value => {
    const sim = structuredClone(s)
    run(sim, 'deploy', 4, process(litho, value))
    const l = sim.lots[4], o = sim.orders[0]
    const yieldRate = quality(sim, o)
    nextDay(sim)
    const c = l.cells[litho.j]
    assert.equal(o.tested, c.out)
    assert.equal(round((o.good + o.residue) * 10000), round(o.tested * yieldRate * 10000))
    assert.equal(l.cells[litho.j - 1].recipe, 0)
    return { rate: yieldRate, tested: o.tested, price: c.fee / c.out }
  })
  const [standard, fast, precise] = samples
  assert.ok(fast.tested > standard.tested && fast.rate < standard.rate)
  assert.ok(precise.rate > standard.rate)
  assert.ok(fast.price > standard.price && precise.price > standard.price)
})

test('a recipe change cannot retroactively improve wafers that already passed that station', () => {
  const s = solo(), o = s.orders[0]
  s.qualified[litho.key] = [1, 2]
  s.raw = 0
  s.wafer = 7
  run(s, 'auto')
  run(s, 'deploy', 4, process(litho, 1))
  shift(s, 4, litho.j + 1, 0)
  const originalYield = quality(s, o)
  nextDay(s)
  assert.equal(queued(o, 'fab', litho.j + 1), 7)
  assert.equal(o.tested, 0)
  run(s, 'deploy', 4, process(litho, 2))
  shift(s, 4, litho.j + 1, -1)
  assert.ok(quality(s, o) > originalYield)
  nextDay(s)
  assert.equal(o.tested, 7)
  assert.equal(wip(o, 'fab'), 0)
  assert.ok(Math.abs(o.good + o.residue - 7 * originalYield) < 1e-8)
})

test('a daily input limit throttles new material but does not hold existing batches',()=>{
  const s=solo(),o=s.orders[0]
  shift(s,4,litho.j,0)
  nextDay(s)
  const input=o.input,waiting=wip(o,'fab')
  assert.ok(waiting>3)
  run(s,'feedLimit',o.id,3)
  shift(s,4,litho.j,1)
  nextDay(s)
  assert.equal(o.input-input,3)
  assert.ok(o.tested>3)
  assert.equal(o.input,wip(o,'fab')+o.tested)
  reject(s,'feedLimit',o.id,-1)
  run(s,'feedLimit',o.id,0)
  days(s,12)
  assert.equal(s.done,1)
})

test('a stopped pilot tool does not drain research machine life',()=>{
  const s=solo(),choice=process(litho,2)
  run(s,'build',5,'research')
  run(s,'develop',4,choice)
  days(s,9)
  run(s,'pilot',4,choice)
  shift(s,4,litho.j,0)
  const hp=s.lots[5].hp
  nextDay(s)
  assert.equal(s.lots[5].hp,hp)
  assert.equal(s.project.runs,0)
  shift(s,4,litho.j,1)
  nextDay(s)
  assert.equal(s.project.runs,3)
})
