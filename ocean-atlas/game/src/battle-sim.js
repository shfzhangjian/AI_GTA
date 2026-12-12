// Fixed-size fleets. Power influences outgoing damage, hull integrity is persistent
// across battles. The optional event sink is also used to time visual impacts.
export const ORDERS = [
  { key: 'q', title: '集中齐射', desc: '全队对选中目标发动强攻', cd: 8.5 },
  { key: 'w', title: '紧急规避', desc: '4 秒内所受伤害降低 85%', cd: 10.5 },
  { key: 'e', title: '应急抢修', desc: '恢复所有在役舰船 14% 耐久', cd: 24 },
  { key: 'r', title: '空中支援', desc: '呼叫机群支援，打击指定目标', cd: 18 },
]
export const MODEL_IDS = [
  ['junk', 'galleon'],
  ['clipper', 'ironclad'],
  ['freighter', 'carrier'],
  ['container', 'cruiser'],
  ['skimmer', 'dreadnought'],
]
const OPPONENTS = [
  ['赤潮号', '灰鸥号', '逐浪号', '海雾号'],
  ['海狼号', '破风号', '北辰号', '铁礁号'],
  ['风暴号', '海隼号', '无畏号', '晨曦号'],
  ['雷霆号', '飞鱼号', '暗礁号', '海鹰号'],
  ['黑曜号', '天穹号', '赤焰号', '流星号'],
]
export function engagement(ships, era, difficulty, emit = () => {}) {
  const friendly = ships.map((s, i) => ({
    ...s,
    initialHp: s.hp,
    ally: true,
    index: i,
    next: 1.3 + i * 0.45,
  }))
  const live = (fleet) => fleet.filter((s) => s.hp > 0)
  const n = Math.max(1, live(friendly).length)
  const tier = { easy: 0, normal: 1, hard: 2 }[difficulty] ?? 1
  const foeCount = Math.min(4, 1 + Math.floor(n / 2) + (tier === 2 ? 1 : 0))
  const baseHull = [100, 135, 175, 225, 255][era]
  const basePower = [22, 38, 59, 93, 126][era]
  const health = Math.round(
    (basePower * 4.2 * (1 + (n - 1) * 0.8) * [0.86, 1, 1.24][tier] * (era >= 2 ? 1.23 : 1)) / foeCount
  )
  const pressure = (baseHull * (1 + (n - 1) * 0.73) * [0.012, 0.024, 0.036][tier]) / foeCount
  const enemies = Array.from({ length: foeCount }, (_, i) => ({
    id: MODEL_IDS[era][(i + 1) % 2],
    name: OPPONENTS[era][i],
    hp: health,
    maxHp: health,
    ally: false,
    index: i,
    next: 3.5 + i * 0.65,
  }))
  const cooldown = [0, 0, 0, 0]
  const state = {
    friendly,
    enemies,
    now: 0,
    selected: enemies[0],
    result: null,
    cooldown,
    air: era >= 2,
    dodgeUntil: 0,
    nextRaid: 10.5,
    warning: false,
    airRaid: era >= 2,
    order,
    tick,
    report,
  }
  let raidCount = 0
  const pending = []
  function shot(from, to, amount, kind = 'fire', duration = 1.12) {
    if (!to || !from) return
    const impact = { from, to, amount, kind, duration, arrival: state.now + duration }
    pending.push(impact)
    emit('launch', impact)
  }
  function order(i) {
    if (state.result || cooldown[i] > state.now || i < 0 || i > (state.air ? 3 : 2)) return false
    const team = live(friendly)
    if (i === 0) team.forEach((s) => shot(s, state.selected, s.power * 0.37, 'burst', 0.92))
    if (i === 1) state.dodgeUntil = state.now + 4
    if (i === 2) {
      if (team.every((s) => s.hp >= s.maxHp)) return false
      for (const s of team) {
        const amount = Math.min(s.maxHp - s.hp, s.maxHp * 0.14)
        s.hp += amount
        if (amount > 0) emit('repair', { to: s, amount })
      }
    }
    if (i === 3)
      shot(
        team.find((s) => s.id === 'carrier') || team[0],
        state.selected,
        team.reduce((total, s) => total + s.power * 0.58, 0),
        'air',
        2.95
      )
    cooldown[i] = state.now + ORDERS[i].cd
    emit('order', i)
    return true
  }
  function tick(dt) {
    if (state.result) return
    state.now += dt
    for (let i = pending.length - 1; i >= 0; i--) {
      const hit = pending[i]
      if (hit.arrival > state.now) continue
      pending.splice(i, 1)
      const target = hit.to
      if (target.hp <= 0) continue
      const dodged = target.ally && state.dodgeUntil > state.now
      const amount = Math.min(target.hp, hit.amount * (dodged ? 0.15 : 1))
      target.hp = Math.max(0, target.hp - amount)
      emit('impact', { ...hit, amount, dodged })
      if (target.hp === 0) {
        emit('sink', target)
        if (state.selected === target) state.selected = live(enemies)[0]
      }
    }
    const team = live(friendly),
      foes = live(enemies)
    if (!team.length || !foes.length) {
      state.result = team.length ? 'win' : 'loss'
      return
    }
    for (const s of team)
      if (s.next <= state.now) {
        shot(s, state.selected, s.power * 0.327)
        s.next += 4.35
      }
    for (const s of foes)
      if (s.next <= state.now) {
        const t = team[(s.index + Math.floor(s.next / 4.85)) % team.length]
        shot(s, t, pressure * 2.57, 'fire', 1.25)
        s.next += 4.85
      }
    if (!state.warning && state.now >= state.nextRaid - 3.45) {
      state.warning = true
      emit('warn', state.airRaid)
      foes.forEach((s, i) =>
        shot(
          s,
          team[(i + raidCount) % team.length],
          pressure * 6.11,
          state.airRaid ? 'air' : 'burst',
          state.nextRaid - state.now
        )
      )
    }
    if (state.now >= state.nextRaid) {
      state.warning = false
      state.nextRaid += 13
      raidCount++
      state.airRaid = state.air && raidCount % 2 === 0
    }
  }
  function report(result = state.result) {
    return {
      result,
      damage: friendly.map((s) => Math.max(0, Math.round(s.initialHp - s.hp))),
      kills: enemies.filter((s) => s.hp <= 0).length,
    }
  }
  return state
}
