import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ports, route } from '../src/routes.js'

const position = (p) => [p.lon, p.lat]
const rad = Math.PI / 180

// Independent spherical cosine formula for distances in nautical miles.
function distance([x, y], [u, v]) {
  const cos =
    Math.sin(y * rad) * Math.sin(v * rad) +
    Math.cos(y * rad) * Math.cos(v * rad) * Math.cos((u - x) * rad)
  return (Math.acos(Math.min(1, cos)) * 6371.0088) / 1.852
}

test('All port pairs are reachable in every era, with continuous, correctly measured routes', () => {
  assert.equal(new Set(ports.map((p) => p.id)).size, ports.length)
  for (const a of ports) {
    assert.deepEqual(route(a.id, a.id), { nm: 0, points: [position(a)] })
    for (const b of ports) {
      if (a.id === b.id) continue
      let previous = Infinity
      for (let era = 0; era < 5; era++) {
        const { points, nm } = route(a.id, b.id, era)
        assert.deepEqual(points[0], position(a))
        assert.deepEqual(points.at(-1), position(b))
        assert.ok(Number.isInteger(nm) && nm > 0 && nm <= previous)
        assert.equal(nm, route(b.id, a.id, era).nm)
        assert.ok(nm >= Math.round(distance(position(a), position(b))))
        let measured = 0
        for (let i = 1; i < points.length; i++) {
          const [lon, lat] = points[i]
          assert.ok(Math.abs(lon) <= 180 && Math.abs(lat) <= 90)
          const step = distance(points[i - 1], points[i])
          assert.ok(step > 0 && step <= 60.05)
          measured += step
        }
        assert.equal(Math.round(measured), nm)
        previous = nm
      }
    }
  }
})

test('Suez opens with steam and Panama with aviation', () => {
  const oldSuez = route('aden', 'alexandria')
  const newSuez = route('aden', 'alexandria', 1)
  assert.ok(oldSuez.points.some(([, lat]) => lat < -34))
  assert.ok(newSuez.points.some(([lon, lat]) => lon > 32 && lon < 33 && lat > 30 && lat < 31))
  assert.ok(newSuez.nm < 1800 && oldSuez.nm > 10000)

  const oldPanama = route('sf', 'boston', 1)
  const newPanama = route('sf', 'boston', 2)
  assert.ok(oldPanama.points.some(([, lat]) => lat < -55))
  assert.ok(newPanama.points.some(([lon, lat]) => lon > -80 && lon < -79 && lat > 9 && lat < 9.4))
  assert.ok(newPanama.nm < 6200 && oldPanama.nm > 12000)
})

test('Pacific crossing stays near the date line and route results can be mutated safely', () => {
  const voyage = route('nagasaki', 'honolulu')
  assert.ok(voyage.points.every(([lon]) => Math.abs(lon) > 120))
  assert.ok(voyage.points.some(([lon]) => Math.abs(lon) > 179))
  voyage.points[0][0] = 0
  assert.deepEqual(
    route('nagasaki', 'honolulu').points[0],
    position(ports.find((p) => p.id === 'nagasaki'))
  )
  assert.throws(() => route('unknown', 'sf'), RangeError)
})
