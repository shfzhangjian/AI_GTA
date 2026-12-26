// The board uses integer coordinates. HP and AP are the source of truth for
// destruction and exhaustion so the renderer can defer removal until impact.
export const WIDTH = 13
export const HEIGHT = 9
export const MAX_AP = 2
export const COVER_BONUS = 6
export const HOLD_TO_WIN = 2
export const BEACON = { x: 6, z: 4 }
export const ROCKS = [
  { x: 3, z: 2 }, { x: 9, z: 2 },
  { x: 4, z: 3 }, { x: 8, z: 3 },
  { x: 4, z: 5 }, { x: 8, z: 5 },
  { x: 3, z: 6 }, { x: 9, z: 6 },
  { x: 6, z: 1 }, { x: 6, z: 7 },
]

const form = (mode, weapon, move, minRange, range, attack, armor, traversal) => ({
  mode, weapon, move, minRange, range, attack, armor,
  flying: traversal === 'air', burrowing: traversal === 'underground',
})

export const TYPES = {
  bastion: {
    name: '砾盾', maxHp: 128,
    forms: [
      form('双足突击', '突击步枪', 4, 1, 3, 34, 6),
      form('履带重坦', '破甲主炮', 3, 2, 4, 40, 12),
    ],
  },
  falcon: {
    name: '飞隼', maxHp: 84,
    forms: [
      form('双足近战', '等离子光刃', 4, 1, 1, 50, 4),
      form('高速战机', '追踪导弹', 6, 1, 3, 26, 0, 'air'),
    ],
  },
  lancer: {
    name: '长钉', maxHp: 92,
    forms: [
      form('双足射击', '脉冲步枪', 4, 1, 4, 32, 2),
      form('架设重炮', '轨道重炮', 0, 3, 8, 44, 5),
    ],
  },
  viper: {
    name: '迅影', maxHp: 80,
    forms: [
      form('双足游击', '双联短铳', 5, 1, 2, 36, 3),
      form('突击摩托', '突击霰炮', 7, 1, 2, 32, 1),
    ],
  },
  atlas: {
    name: '震岳', maxHp: 144,
    forms: [
      form('重装双足', '震荡重锤', 3, 1, 2, 42, 10),
      form('钻地战车', '螺旋钻头', 5, 1, 1, 56, 7, 'underground'),
    ],
  },
  mantis: {
    name: '螳刃', maxHp: 100,
    forms: [
      form('光镰双足', '弧光战镰', 4, 1, 2, 44, 4),
      form('六足机械蛛', '粒子连炮', 5, 2, 4, 34, 5),
    ],
  },
}

const deployment = [
  ['bastion', 2, 4], ['falcon', 2, 1], ['lancer', 2, 7],
  ['viper', 0, 2], ['atlas', 0, 5], ['mantis', 0, 8],
]

export function createGame() {
  const units = []
  for (const team of ['blue', 'red']) {
    for (const [type, x, z] of deployment) {
      const { maxHp } = TYPES[type]
      units.push({
        id: team + '-' + type,
        team, type, x: team === 'blue' ? x : WIDTH - x - 1, z,
        hp: maxHp, maxHp, form: 0, ap: team === 'blue' ? MAX_AP : 0,
        attacked: false, transformed: false,
      })
    }
  }
  return { round: 1, turn: 'blue', winner: null, reason: null, hold: { blue: 0, red: 0 }, units }
}

export function getStats(unit) {
  const { name, maxHp, forms } = TYPES[unit.type]
  return { name, maxHp, ...forms[unit.form] }
}

export const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.z - b.z)
const onBeacon = u => distance(u, BEACON) === 0
const other = team => team === 'blue' ? 'red' : 'blue'
const canAct = (state, u) => !state.winner && u?.team === state.turn && u.hp > 0 && u.ap > 0
export const canTransform = (state, u) => canAct(state, u) && !u.transformed
export const inCover = (_state, u) => ROCKS.some(rock => distance(u, rock) === 1)

export function damage(state, attacker, target) {
  const reduction = getStats(target).armor + (inCover(state, target) ? COVER_BONUS : 0)
  return Math.max(1, getStats(attacker).attack - reduction)
}

function inRange(attacker, target) {
  const d = distance(attacker, target)
  const { minRange, range } = getStats(attacker)
  return d >= minRange && d <= range
}

export function targets(state, unit) {
  if (!canAct(state, unit) || unit.attacked) return []
  return state.units.filter(u => u.hp > 0 && u.team !== unit.team && inRange(unit, u))
}

const cell = p => p.z * WIDTH + p.x
const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]]

// Aircraft and drills cross blocked cells but need an open destination.
export function reachable(state, unit) {
  if (!canAct(state, unit)) return []
  const { move, flying, burrowing } = getStats(unit)
  const blocked = new Set([...ROCKS, ...state.units.filter(u => u.hp > 0)].map(cell))
  const visited = new Set([cell(unit)])
  const queue = [{ x: unit.x, z: unit.z, path: [] }]
  const result = []
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i]
    if (p.path.length >= move) continue
    for (const [dx, dz] of directions) {
      const q = { x: p.x + dx, z: p.z + dz }
      if (q.x < 0 || q.x >= WIDTH || q.z < 0 || q.z >= HEIGHT) continue
      const key = cell(q)
      if (visited.has(key)) continue
      visited.add(key)
      const occupied = blocked.has(key)
      if (occupied && !flying && !burrowing) continue
      const next = { ...q, path: [...p.path, q] }
      queue.push(next)
      if (!occupied) result.push(next)
    }
  }
  return result
}

function win(state, team, reason) {
  state.winner = team
  state.reason = reason
}

// Return null without mutating on an illegal command. A legal command returns
// a compact animation event independent of the mutated unit's old position.
export function apply(state, action) {
  const unit = state.units.find(u => u.id === action?.id)
  if (!canAct(state, unit)) return null
  const event = { ...action }
  switch (action.type) {
    case 'move': {
      const dest = reachable(state, unit).find(p => p.x === action.x && p.z === action.z)
      if (!dest) return null
      event.from = { x: unit.x, z: unit.z }
      event.path = dest.path
      if (onBeacon(unit)) state.hold[unit.team] = 0
      unit.x = dest.x
      unit.z = dest.z
      unit.ap--
      break
    }
    case 'attack': {
      const target = targets(state, unit).find(u => u.id === action.target)
      if (!target) return null
      event.damage = damage(state, unit, target)
      target.hp = Math.max(0, target.hp - event.damage)
      event.killed = !target.hp
      unit.ap--
      unit.attacked = true
      if (event.killed) {
        target.ap = 0
        if (onBeacon(target)) state.hold[target.team] = 0
        if (!state.units.some(u => u.team === target.team && u.hp > 0)) {
          win(state, unit.team, 'elimination')
        }
      }
      break
    }
    case 'transform':
      if (!canTransform(state, unit)) return null
      unit.form = 1 - unit.form
      unit.transformed = true
      event.form = unit.form
      break
    case 'pass':
      unit.ap = 0
      break
    default:
      return null
  }
  return event
}

export function endTurn(state) {
  if (state.winner) return state
  const incoming = other(state.turn)
  // Only score a control point when its occupant has survived a full enemy turn.
  const survived = state.units.some(u => u.team === incoming && u.hp > 0 && onBeacon(u))
  state.hold[incoming] = survived ? state.hold[incoming] + 1 : 0
  if (state.hold[incoming] >= HOLD_TO_WIN) {
    win(state, incoming, 'beacon')
    return state
  }
  state.turn = incoming
  if (incoming === 'blue') state.round++
  for (const u of state.units) {
    u.ap = incoming === u.team && u.hp > 0 ? MAX_AP : 0
    if (u.ap > 0) u.attacked = u.transformed = false
  }
  return state
}

// Evaluate positioning with the same terrain and range rules as the player.
// An entrenched unit must defend the beacon. Others seek cover and their
// preferred range, with the heavy unit taking priority for the objective.
function posture(state, unit, enemies) {
  const stats = getStats(unit)
  const nearest = Math.min(...enemies.map(enemy => distance(unit, enemy)))
  const incoming = enemies.reduce((total, enemy) =>
    total + (inRange(enemy, unit) ? damage(state, enemy, unit) : 0), 0)
  const heavy = unit.type === 'bastion' || unit.type === 'atlas'
  const ranged = unit.type === 'lancer' || (unit.type === 'mantis' && unit.form)
  const ideal = ranged ? stats.range - 1 : unit.type === 'viper' ? stats.range : stats.minRange
  let score = stats.armor * 0.5 - Math.abs(nearest - ideal) * 2
  score += inCover(state, unit) ? 4 : 0
  score -= incoming * 0.14 + (incoming >= unit.hp ? 8 : 0)
  if (onBeacon(unit)) score += heavy ? 65 : 29
  else score -= distance(unit, BEACON) * (heavy ? 5 : 1)
  if (!stats.move && !enemies.some(enemy => inRange(unit, enemy))) score -= 12
  return score
}

// Try transform → move → fire and move → transform → fire, including every
// shorter sequence. Execute one legal step, then reassess after its animation.
export function aiAction(state) {
  let best = null
  let bestScore = -Infinity
  const enemies = state.units.filter(u => u.team !== state.turn && u.hp > 0)
  if (!enemies.length) return null
  // Keep a single machine in focus while resolving a planned multi-step order.
  const ready = state.units.filter(u => canAct(state, u))
  const active = ready.find(u => u.ap < MAX_AP || u.transformed)
  for (const unit of active ? [active] : ready) {
    const { id } = unit
    const transform = { type: 'transform', id }
    const consider = (me, first, cost) => {
      const score = posture(state, me, enemies) - cost
      if (score > bestScore) {
        bestScore = score
        best = first || { type: 'pass', id }
      }
      for (const enemy of targets(state, me)) {
        const hit = damage(state, me, enemy)
        const kill = hit >= enemy.hp
        // Pick off exposed enemies early, but break an imminent hold at all costs.
        const objective = onBeacon(enemy) ? (state.hold[enemy.team] ? 260 : 65) : 0
        const attackScore = score + 45 + Math.min(hit, enemy.hp)
          + (kill ? 85 : 0) + objective
          + (1 - enemy.hp / enemy.maxHp) * 18
        if (attackScore > bestScore) {
          bestScore = attackScore
          best = first || { type: 'attack', id, target: enemy.id }
        }
      }
    }
    const shifted = u => ({ ...u, form: 1 - u.form, transformed: true })
    const tryMoves = (start, first, cost) => {
      consider(start, first, cost)
      if (onBeacon(start)) return
      for (const { x, z, path } of reachable(state, start)) {
        const moved = { ...start, x, z, ap: start.ap - 1 }
        const action = first || { type: 'move', id, x, z }
        const moveCost = cost + 0.3 * path.length
        consider(moved, action, moveCost)
        if (canTransform(state, moved)) consider(shifted(moved), action, moveCost + 1)
      }
    }
    tryMoves(unit, null, 0)
    if (canTransform(state, unit)) tryMoves(shifted(unit), transform, 1)
  }
  return best
}
