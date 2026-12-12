import * as T from 'three'
import { scenery, cos, sin, clamp, terrain } from './world.mjs'
import { mesh } from './meshes.mjs'

export function powers(scene, cam, state, audio, tell, save) {
  const { p } = state,
    V = T.Vector3,
    airborne = [],
    bursts = [],
    drops = [],
    traps = new Map()
  state.palms ??= {}
  const palms = scenery.filter((a) => a.name === 'Palm' || a.name === 'PalmTall')
  const pearl = new T.IcosahedronGeometry(1, 2)
  const membrane = new T.MeshBasicMaterial({
    color: 0x34f2ff,
    transparent: true,
    opacity: 0.31,
    depthWrite: false,
  })
  const shine = new T.MeshBasicMaterial({ color: 0xafffff, transparent: true, opacity: 0.83, depthWrite: false })
  const ring = new T.TorusGeometry(1, 0.027, 6, 40)
  const chip = new T.IcosahedronGeometry(0.044, 0)
  const stone = mesh('Stone').geometry
  const sand = new T.MeshBasicMaterial({ color: 0xffdc82 })
  const rock = new T.MeshLambertMaterial({ color: 0x797880 })
  let cool = 0
  function bubble() {
    const g = new T.Group()
    g.add(new T.Mesh(pearl, membrane), new T.Mesh(ring, shine))
    const fleck = new T.Mesh(pearl, shine)
    fleck.scale.set(0.18, 0.084, 0.08)
    fleck.position.set(-0.39, 0.64, 0.6)
    g.add(fleck)
    scene.add(g)
    return g
  }
  function burst(pos, wet) {
    for (let i = 0; i < 12; i++) {
      const o = new T.Mesh(chip, wet ? shine : sand)
      o.position.copy(pos)
      scene.add(o)
      bursts.push({ o, age: 0, v: new V(cos(i * 2.4), 0.65 + (i % 4) * 0.49, sin(i * 2.4)) })
    }
  }
  // Follow the same bowed trunk used by the Blender palm generator.
  function trunk({ name, x, y, z, s, r }, f) {
    const lean = s * (name === 'Palm' ? 1.88 : 0.87) * (0.18 * f + 0.41 * (1 - cos(f * Math.PI)))
    const sway = 0.18 * s * sin(4 * f)
    return new V(
      x + cos(r) * lean - sin(r) * sway,
      y + s * (name === 'Palm' ? 6 : 8) * f,
      z - sin(r) * lean - cos(r) * sway,
    )
  }
  function drop(id) {
    const pos = trunk(palms[id], 0.94),
      o = mesh('Coconut')
    o.position.copy(pos)
    o.scale.setScalar(0.78)
    scene.add(o)
    drops.push({ o, pos, age: 0, floor: terrain(pos.x, pos.z) + 0.18 })
  }
  function use(fish, u = 0, v = 0) {
    const water = p.under
    if (cool > 0 || (p.swimming && !water) || state.riding >= 0) return false
    if (!water && state.inv.Stone < 1) {
      tell('先在沙滩拾取石块')
      return false
    }
    if (water && !state.gear) return false
    cam.updateMatrixWorld()
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: u, y: v }, cam)
    const start = new V(p.x, p.y + (water ? 0.15 : 0.45), p.z)
    const forward = cam.getWorldDirection(new V()),
      side = new V(1, 0, 0).applyQuaternion(cam.quaternion)
    start.addScaledVector(side, 0.26).addScaledVector(forward, 0.4)
    let score = Infinity,
      goal,
      fishId = -1,
      palmId = -1
    const target = (pos, radius) => {
      const d = pos.distanceTo(start)
      if (d > (water ? 19 : 15) || forward.dot(pos.clone().sub(cam.position)) < 0) return false
      const dd = ray.ray.distanceToPoint(pos) / (radius + 0.038 * d)
      if (dd > 1 || dd >= score) return false
      score = dd
      goal = pos
      return true
    }
    if (water) {
      fish.forEach((f, i) => {
        if (!f.body.visible || traps.has(f) || ['Turtle', 'Manta'].includes(f.name)) return
        if (target(f.body.position.clone(), f.name === 'Shark' ? 1.32 : 0.55)) fishId = i
      })
    } else {
      palms.forEach((tree, i) => {
        if (Math.hypot(tree.x - p.x, tree.z - p.z) > 18) return
        for (let k = 1; k <= 10; k++) {
          if (target(trunk(tree, k / 10), k > 8 ? 1.02 : 0.5)) palmId = i
        }
      })
      state.inv.Stone--
    }
    if (!goal) {
      const point = new V()
      for (let d = cam.position.distanceTo(start) + 1; d < 36; d += 0.24) {
        ray.ray.at(d, point)
        if (point.distanceTo(start) > (water ? 17 : 12) || point.y <= terrain(point.x, point.z)) break
      }
      goal = point.clone()
      if (!water) goal.y = Math.max(0.02, terrain(goal.x, goal.z) + 0.06)
    }
    const o = water ? bubble() : new T.Mesh(stone, rock)
    o.scale.setScalar(water ? 0.22 : 0.46)
    o.position.copy(start)
    scene.add(o)
    airborne.push({
      o,
      water,
      start,
      goal,
      fishId,
      palmId,
      age: 0,
      duration: clamp(goal.distanceTo(start) * 0.074, 0.36, 1.32),
    })
    audio.play(water ? 'bubble' : 'toss')
    cool = water ? 0.82 : 0.54
    save()
    return true
  }
  function update(dt, t, fish) {
    cool = Math.max(0, cool - dt)
    for (let [f, g] of traps) {
      if (t >= f.boundUntil) {
        scene.remove(g)
        traps.delete(f)
        continue
      }
      g.visible = f.body.visible
      g.position.copy(f.body.position)
      g.quaternion.copy(cam.quaternion)
      g.scale.setScalar((f.name === 'Shark' ? 1.69 : 0.76) * (1 + 0.045 * sin(t * 4)))
    }
    for (let i = airborne.length - 1; i >= 0; i--) {
      const a = airborne[i],
        f = fish[a.fishId],
        k = clamp((a.age += dt) / a.duration)
      if (f?.body.visible) a.goal.copy(f.body.position)
      a.o.position.lerpVectors(a.start, a.goal, k)
      a.o.position.y += sin(k * Math.PI) * (a.water ? 0.06 : 1.58)
      if (a.water) {
        a.o.quaternion.copy(cam.quaternion)
        a.o.scale.setScalar(0.15 + 0.26 * k)
      } else a.o.rotation.set(k * 9, k * 5, 0)
      if (k < 1) continue
      airborne.splice(i, 1)
      scene.remove(a.o)
      burst(a.goal, a.water || a.goal.y < 0.05)
      if (a.palmId !== -1) {
        if ((state.palms[a.palmId] || 0) <= state.hour) {
          state.palms[a.palmId] = state.hour + 12
          drop(a.palmId)
          state.inv.Coconut++
          tell('椰子落下，已拾取 +1')
          audio.play('gather')
        } else tell('这棵树的椰子还没长好')
      } else if (f?.body.visible && !(state.catchTimes[a.fishId] > state.hour)) {
        if (['Shark', 'Jellyfish'].includes(f.name)) {
          if (!traps.has(f)) traps.set(f, bubble())
          f.boundUntil = t + 8
          tell('气泡困住了' + (f.name === 'Shark' ? '礁鲨' : '水母') + '　8 秒')
          audio.play('bubble')
        } else {
          state.catchTimes[a.fishId] = state.hour + 6
          f.body.visible = false
          state.inv.Fish++
          tell('气泡捕获鲜鱼 +1')
          audio.play('gather')
        }
      } else audio.play(a.water ? 'bubble' : a.goal.y < 0.06 ? 'surface' : 'clack')
      save()
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const b = drops[i],
        o = b.o
      b.age += dt
      o.visible = !p.under
      o.rotation.z = b.age * 5
      o.position.y = Math.max(b.floor, b.pos.y - 5.6 * b.age * b.age)
      if (o.position.y <= b.floor) {
        burst(o.position, false)
        scene.remove(o)
        drops.splice(i, 1)
      }
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]
      b.age += dt
      b.o.position.addScaledVector(b.v, dt)
      b.o.scale.setScalar(Math.max(0, 1.1 - 2 * b.age))
      if (b.age > 0.55) {
        scene.remove(b.o)
        bursts.splice(i, 1)
      }
    }
  }
  return {
    use,
    update,
    get cool() {
      return cool
    },
  }
}
