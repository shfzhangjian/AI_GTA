// Run with node checks/infantry.mjs. Isolate combat and mission rules on a
// level field. The campaign and duel suites cover the actual terrain.
import assert from 'node:assert/strict'
import test from 'node:test'
import { MAPS } from '../src/terrain.js'
import { Match, TYPES, TASKS, DROP_COST, DROP_COOLDOWN, dist } from '../src/sim.js'

function field() {
  const w = { m: MAPS[0], heightAt: () => 0, road: () => 1, forest: { obstacles: [] } }
  const missions = []
  const g = new Match(
    w,
    (type, data) => {
      if (type === 'mission') missions.push(data)
    },
    1,
    true,
  )
  g.units = []
  g.grid.rebuild(g.units)
  g.updateEconomy()
  g.running = true
  g.missionLog = missions
  return g
}

function advance(g, seconds) {
  for (let i = 0; i < Math.round(seconds * 30); i++) g.tick(1 / 30)
}

// Resolve a single shot without letting nearby units shoot back.
function hit(g, shooter, target) {
  const hp = target.hp
  g.fire(shooter, target, target)
  assert.equal(g.shots.length, 1)
  const shot = g.shots.pop()
  g.impact(shot)
  return { damage: hp - target.hp, cycle: shooter.cd, empowered: shot.empowered }
}

test('步兵斜向冲刺速度受限，移动方向跟随视线', () => {
  const g = field()
  const u = g.spawn('rifle', 0, 40, 40)
  const start = { ...u }
  g.walk(u, 1, 1, 1, 0, 0.2, true)
  assert.ok(u.x > start.x && u.z < start.z)
  assert.ok(Math.abs(dist(start, u) - u.def.speed) < 1e-6)
  assert.equal(u.pitch, 0.2)
  const turn = { ...u }
  g.walk(u, 1, 1, 0, Math.PI / 2, 0, false)
  assert.ok(u.x < turn.x && Math.abs(u.z - turn.z) < 1e-6)
  assert.ok(dist(turn, u) < u.def.speed)
  assert.equal(u.yaw, u.aim)
})

test('突击兵压制加快射击并减伤，技能冷却和命中奖励独立结算', () => {
  const g = field()
  const rifle = g.spawn('rifle', 0, 0, 30)
  const rival = g.spawn('rifle', 1, 0, 10)
  const cash = g.money
  const normal = hit(g, rifle, rival)
  assert.equal(g.money, cash + TASKS.attack.reward)
  assert.equal(g.bank.missions.attack, 1)
  assert.equal(g.banks[1].missions.attack, 0)
  rifle.cd = 0
  assert.equal(g.skill([rifle, rival]), true)
  assert.equal(rival.skillTime, 0)
  const active = hit(g, rifle, rival)
  assert.ok(active.cycle < normal.cycle)
  assert.equal(g.money, cash + TASKS.attack.reward)
  assert.ok(hit(g, rival, rifle).damage < normal.damage)
  rival.z = -130
  advance(g, rifle.def.duration + 0.1)
  assert.equal(rifle.skillTime, 0)
  assert.ok(rifle.skillCD > 0)
  assert.equal(g.skill([rifle]), false)
  advance(g, rifle.def.cooldown - rifle.def.duration)
  assert.equal(g.skill([rifle]), true)
})

test('破甲技能立即装填且仅增强下一发，过期后恢复普通伤害', () => {
  const g = field()
  const at = g.spawn('at', 0, 0, 20)
  const tank = g.spawn('tank', 1, 0, -20)
  const normal = hit(g, at, tank)
  assert.ok(at.cd > 0)
  assert.equal(g.skill([at]), true)
  assert.equal(at.cd, 0)
  const boosted = hit(g, at, tank)
  assert.ok(boosted.empowered && boosted.damage > 2 * normal.damage)
  assert.equal(at.skillTime, 0)
  at.cd = 0
  assert.equal(hit(g, at, tank).damage, normal.damage)
  tank.z = -150
  advance(g, at.def.cooldown + 0.1)
  assert.equal(g.skill([at]), true)
  advance(g, at.def.duration + 0.1)
  tank.z = -20
  tank.hp = tank.def.hp
  assert.equal(hit(g, at, tank).damage, normal.damage)
})

test('工兵优先维修受损比例最高的车辆，战地抢修扩大范围并治疗步兵', () => {
  const g = field()
  const engineer = g.spawn('engineer', 0, 0, 0)
  const critical = g.spawn('ifv', 0, 6, 0)
  const damaged = g.spawn('tank', 0, -4, 0)
  const distant = g.spawn('tank', 0, 0, 13)
  const rifle = g.spawn('rifle', 0, 0, 4)
  const enemy = g.spawn('tank', 1, 0, -6)
  const flying = g.spawn('heli', 0, 5, 5)
  const unfinished = g.spawn('bunker', 0, -8, -8)
  unfinished.work = 2
  critical.hp = 80
  damaged.hp = 300
  rifle.hp -= 3
  for (const u of [distant, enemy, flying, unfinished]) u.hp = 100
  g.support(engineer, 1)
  assert.equal(engineer.repairing, critical.id)
  assert.ok(critical.hp > 80)
  assert.equal(damaged.hp, 300)
  assert.equal(distant.hp, 100)
  assert.equal(rifle.hp, rifle.def.hp - 3)
  assert.equal(g.skill([engineer]), true)
  g.support(engineer, 1)
  assert.ok(damaged.hp > 300 && distant.hp > 100)
  assert.equal(rifle.hp, rifle.def.hp)
  for (const u of [enemy, flying, unfinished]) assert.equal(u.hp, 100)
  engineer.x = 50
  g.support(engineer, 1)
  assert.equal(engineer.repairing, 0)
})

test('碉堡对地，防空导弹可拦截飞机和伞兵，断电时停火', () => {
  const g = field()
  const power = g.spawn('power', 0, 60, 60)
  const bunker = g.spawn('bunker', 0, 0, 40)
  const sam = g.spawn('sam', 0, 0, 25)
  g.updateEconomy()
  const ground = g.spawn('tank', 1, 0, 0)
  const target = (defense) => {
    defense.cd = 0
    g.ai(defense, 1 / 30)
    return g.shots.pop()?.target
  }
  assert.equal(target(sam), undefined)
  assert.equal(target(bunker), ground)
  const jet = g.spawn('jet', 1, 0, 10, 0, 10)
  assert.equal(target(bunker), ground)
  assert.equal(target(sam), jet)
  ground.z = -160
  assert.equal(target(bunker), undefined)
  jet.z = -160
  const chute = g.spawn('rifle', 1, 0, 10, 0, 15)
  assert.equal(target(sam), chute)
  assert.equal(target(bunker), undefined)
  chute.alt = chute.y = 0
  assert.equal(target(sam), undefined)
  assert.equal(target(bunker), chute)
  power.hp = 0
  jet.z = 10
  g.updateEconomy()
  assert.equal(g.low, true)
  for (const defense of [bunker, sam]) assert.equal(target(defense), undefined)
})

test('防御工事预留电力，发电站竣工前不能透支', () => {
  const g = field()
  g.spawn('hq', 0, 0, 110)
  g.updateEconomy()
  assert.equal(g.build('sam', { x: 20, z: 110 }), true)
  assert.equal(g.build('bunker', { x: -20, z: 110 }), true)
  const p = { x: 40, z: 110 }
  const cash = g.money
  assert.equal(g.build('sam', p), false)
  assert.equal(g.money, cash)
  assert.equal(g.canBuild('bunker', p), '')
  assert.equal(g.build('power', { x: 0, z: 140 }), true)
  assert.equal(g.build('sam', p), false)
  advance(g, TYPES.power.secs + 0.1)
  assert.equal(g.build('sam', p), true)
})

test('空降验证场地、设施、资金和名额，受阻时不扣费', () => {
  const g = field()
  const node = g.nodes[0]
  const reject = (p) => {
    const before = [g.money, g.units.length, g.bank.dropCD]
    assert.equal(g.drop(p), false)
    assert.deepEqual([g.money, g.units.length, g.bank.dropCD], before)
  }
  reject(node)
  const airport = g.spawn('airfield', 0, 0, 140)
  g.updateEconomy()
  reject(node)
  const barracks = g.spawn('barracks', 0, 40, 110)
  barracks.work = 1
  g.spawn('power', 0, 60, 110)
  g.updateEconomy()
  reject(node)
  barracks.work = 0
  airport.work = 1
  reject(node)
  airport.work = 0
  assert.equal(g.canDrop(node), '')
  reject(airport)
  reject({ x: 170, z: 0 })
  for (const p of [null, {}, { x: NaN, z: 0 }, { x: 0, z: NaN }, { x: Infinity, z: 2 }]) reject(p)
  g.money = DROP_COST - 1
  reject(node)
  g.money = DROP_COST + TYPES.rifle.cost
  g.grid.solid.push({ x: node.x, z: node.z, r: 15 })
  reject(node)
  g.grid.solid.pop()
  for (let i = 0; i < 28; i++) g.spawn('rifle', 0, 10 + i * 2, 60)
  g.updateEconomy()
  g.buy('rifle')
  reject(node)
  g.cancel(0)
  const before = g.money
  const squad = g.drop(node)
  assert.equal(squad.length, 4)
  assert.equal(g.money, before - DROP_COST)
  assert.equal(g.bank.dropCD, DROP_COOLDOWN)
  // A purchase in the same simulation frame cannot take a 33rd unit slot.
  assert.equal(g.mobile.length, 32)
  assert.equal(g.money, TYPES.rifle.cost)
  g.buy('rifle')
  assert.equal(g.queue.length, 0)
  assert.equal(g.money, TYPES.rifle.cost)
  assert.equal(g.skill(squad), false)
  g.fire(squad[0], node, null)
  assert.equal(g.shots.length, 0)
  advance(g, 3)
  assert.ok(squad.every((u) => u.alt > 0))
  assert.equal(node.control, 0)
  advance(g, 7)
  assert.ok(squad.every((u) => u.alt === 0 && dist(u, node) < 15))
  assert.equal(node.owner, 0)
})

test('争夺冻结占领进度并打断驻守，连续守满 12 秒只结算一次', () => {
  const g = field()
  const node = g.nodes[0]
  const rifle = g.spawn('rifle', 0, node.x - 5, node.z)
  const enemy = g.spawn('tank', 1, node.x + 50, node.z)
  rifle.cd = enemy.cd = 100
  const contest = (active) => {
    enemy.x = node.x + (active ? 5 : 50)
  }
  advance(g, 1)
  const initial = node.control
  assert.ok(initial > 0 && initial < 1)
  contest(true)
  advance(g, 1)
  assert.equal(node.control, initial)
  contest(false)
  advance(g, 4)
  assert.equal(g.bank.missions.capture, 1)
  assert.ok(g.bank.missions.defense > 0)
  contest(true)
  advance(g, 0.2)
  assert.equal(g.bank.missions.defense, 0)
  contest(false)
  advance(g, 11.5)
  assert.ok(g.bank.missions.defense < 1)
  advance(g, 0.6)
  assert.equal(g.bank.missions.defense, 1)
  contest(true)
  advance(g, 1)
  contest(false)
  advance(g, 13)
  assert.equal(g.bank.missions.defense, 1)
  assert.equal(g.missionLog.filter((m) => m.text.includes(TASKS.defense.title)).length, 1)
})
