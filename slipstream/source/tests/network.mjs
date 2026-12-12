// Run with node tests/network.mjs. The test process owns an ephemeral port.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'
import { Network } from '../src/network.js'

const server = spawn(process.execPath, ['server.mjs', '--production'], {
  cwd: new URL('../', import.meta.url),
  env: { ...process.env, PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit']
})
const clients = []
let url
function client() {
  const errors = []
  const net = new Network({
    url,
    onError: error => errors.push(error),
    onFrame: players => { net.frame = players },
    onClose: () => { net.closed = true }
  })
  net.errors = errors
  clients.push(net)
  return net
}
async function until(predicate, timeout = 2000) {
  const end = Date.now() + timeout
  while (!predicate()) {
    if (Date.now() > end) assert.fail('Timeout waiting for ' + predicate.toString())
    await wait(10)
  }
}
const profile = { name: '飞手', color: '#ff5900' }
const config = { ...profile, mode: 'race', scene: 'ridge' }
const pose = { x: 10, y: 23, z: -28, yaw: 0.1, pitch: 0.2, roll: -0.1, battery: 93.4, progress: 3.2 }

try {
  const [startup] = await once(server.stdout, 'data', { signal: AbortSignal.timeout(5000) })
  const port = startup.toString().match(/localhost:(\d+)/)[1]
  url = 'ws://127.0.0.1:' + port + '/ws'
  const host = client(), guest = client(), other = client()
  await assert.rejects(host.create({ ...config, mode: 'bogus' }), /模式/)
  await assert.rejects(guest.create({ ...config, name: '<b>' }), /昵称/)
  await assert.rejects(other.join('000000', profile), /不存在/)
  const { code } = await host.create(config)
  assert.match(code, /^[A-Z2-9]{6}$/)
  assert.equal(host.id, host.room.host)
  host.start()
  await until(() => host.errors.at(-1).includes('至少'))
  await guest.join(' ' + code.toLowerCase(), { ...profile, name: 'B' })
  assert.equal(guest.room.mode, 'race')
  assert.equal(guest.room.scene, 'ridge')
  assert.equal(guest.room.phase, 'lobby')
  guest.start()
  await until(() => guest.errors.at(-1).includes('房主'))
  const extras = Array.from({ length: 4 }, () => client())
  await Promise.all(extras.map(net => net.join(code, profile)))
  await until(() => host.room.players.length === 6)
  await assert.rejects(other.join(code, profile), /已满/)
  assert.deepEqual(host.room.players.map(p => p.seat), [0, 1, 2, 3, 4, 5])
  extras.forEach(net => net.leave())
  await until(() => host.room.players.length === 2)

  host.start()
  await until(() => guest.room.phase === 'playing' && host.room.phase === 'playing')
  assert.equal(host.room.startAt, guest.room.startAt)
  assert.ok(Math.abs(host.now() - guest.now()) < 100)
  assert.ok(host.room.startAt - host.now() > 2500)
  await assert.rejects(other.join(code, profile), /已开始/)
  guest.socket.send('hello')
  await until(() => guest.errors.at(-1).includes('格式'))
  guest.update({ ...pose, battery: -1 })
  await until(() => guest.errors.at(-1).includes('飞行数据'))
  guest.finish()
  await until(() => guest.errors.at(-1).includes('倒数'))
  host.update(pose)
  await until(() => guest.frame?.[0].x === pose.x)
  assert.equal(guest.frame[0].progress, 0)
  await wait(Math.max(0, guest.room.startAt - guest.now() + 100))
  guest.update(pose)
  await until(() => host.frame?.[0].id === guest.id)
  assert.equal(host.frame[0].pitch, pose.pitch)
  assert.equal(host.frame[0].progress, pose.progress)
  assert.equal(host.frame[0].battery, pose.battery)
  host.finish({ ...pose, progress: 10 })
  await until(() => guest.room.players[0].time !== null)
  assert.equal(guest.room.phase, 'playing')
  assert.equal(guest.room.players[0].id, host.id)
  guest.finish({ ...pose, progress: 10 })
  await until(() => host.room.phase === 'finished')
  const [first, second] = host.room.players
  assert.ok(first.time > 0 && first.time < second.time)
  assert.equal(first.id, host.id)

  host.start()
  await until(() => guest.room.phase === 'playing')
  assert.ok(guest.room.players.every(p => p.time === null && p.progress === 0))
  host.socket.close()
  await until(() => host.closed && guest.room.host === guest.id)
  assert.equal(guest.room.players.length, 1)
  guest.lobby()
  await until(() => guest.room.phase === 'lobby')
  await other.join(code, profile)
  assert.equal(other.room.host, guest.id)
  assert.equal(other.room.players.length, 2)
  other.leave()
  guest.leave()
  await wait(50)
  await assert.rejects(other.join(code, profile), /不存在/)
  console.log('PASS 6 clients, validation, countdown, telemetry, results, restart, host transfer and cleanup')
} finally {
  clients.forEach(net => net.leave())
  server.kill()
}
