import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FieldOps, findFront } from '../src/fieldOps.js'
const unit = (id, x, extra = {}) => ({
  id,
  x,
  z: 0,
  team: 0,
  kind: 'rifle',
  hp: 100,
  def: { damage: 20, foot: true, name: '突击兵' },
  ...extra,
})
const center = { x: 0, z: 0 }
function fixture() {
  const near = unit(1, 2),
    front = unit(2, 130)
  const mobile = [
    near,
    front,
    unit(3, 131, { alt: 10 }),
    unit(4, 129, { hp: 0 }),
    unit(5, 128, { kind: 'miner', def: {} }),
    unit(6, 120, { kind: 'tank', def: { damage: 80 } }),
  ]
  const enemy = unit(7, 138, { team: 1 }),
    hidden = unit(8, 250, { team: 1 })
  const game = { time: 20, units: [...mobile, enemy, hidden], mobile, nodes: [] }
  return { near, front, enemy, game, contact: { x: 130, z: 0, time: 17 } }
}
test('交火 9 秒内选最近可接管单位，避开队友、空降途中、非战斗和已阵亡单位', () => {
  const { near, front, enemy, game, contact } = fixture()
  const f = findFront(game, contact, center)
  assert.equal(f.unit, front)
  assert.equal(f.target, enemy)
  assert.equal(findFront(game, contact, center, front.id).unit.kind, 'tank')
  assert.equal(findFront(game, null, center).unit, near)
  game.time = 26
  assert.deepEqual(findFront(game, contact, center), { active: false, unit: near, target: null })
  game.mobile.length = 0
  assert.equal(findFront(game, contact, center), null)
})
test('只记录可见交火位置，敌人离开视野后不再锁定', () => {
  const { game, enemy } = fixture(),
    ops = Object.assign(Object.create(FieldOps.prototype), { a: { game } })
  ops.observe('fire', { u: game.mobile[0], x: 4, z: 0 })
  assert.equal(ops.contact, undefined)
  ops.observe('impact', { u: enemy, x: 128, z: 0 })
  assert.deepEqual(ops.contact, { time: 20, x: 128, z: 0 })
  enemy.x = 248
  ops.observe('impact', { u: enemy, x: 230, z: 0 })
  assert.equal(ops.contact.x, 128)
  assert.ok(!findFront(game, ops.contact, center).target)
})
test('同类选择覆盖屏幕外单位，Shift 去重追加，并跳过合作玩家和已阵亡单位', () => {
  const { game, front, near } = fixture(),
    tank = game.mobile[5]
  const a = {
    game,
    net: { partnerId: 3 },
    selection: [tank, game.mobile[2]],
    guide() {},
    toast() {},
    select(list, append) {
      this.selection = append ? [...new Set([...this.selection, ...list])] : list
    },
  }
  const op = Object.assign(Object.create(FieldOps.prototype), { a })
  assert.equal(op.clickUnit(near, 90, 90, true), false)
  assert.equal(op.clickUnit(near, 94, 90, true), true)
  assert.deepEqual(a.selection, [tank, near, front])
  op.selectType(near, true)
  assert.deepEqual(a.selection, [tank, near, front])
  op.selectType(front, false)
  assert.deepEqual(a.selection, [front, near])
  assert.equal(op.clickUnit(front, 90, 90, false), false)
  assert.equal(op.clickUnit(tank, 90, 90, false), false)
  assert.equal(op.clickUnit(tank, 105, 145, false), false)
  op.lastClick.at -= 1000
  assert.equal(op.clickUnit(tank, 105, 145, false), false)
})
