import { mkdirSync } from 'node:fs';
mkdirSync('work', { recursive: true });
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { trail, advance, fresh, rise } from '../src/drive.js';
const levels = JSON.parse(fs.readFileSync('src/levels.json'));
for (const [i, l] of levels.entries()) {
  const t = trail(l, i),
    car = fresh(l);
  let winds = 0;
  for (const loaded of [false, true]) {
    const [x, z] = loaded ? l.droppoint : l.patient;
    const pts = t.route(car.x, car.z, x, z);
    assert.ok(pts.length, 'Unreachable landmark');
    let winding = false;
    for (let j = 0; j < 3600; j++) {
      if (Math.hypot(car.x - x, car.z - z) < (loaded ? 1.28 : 1.79)) break;
      while (pts.length > 1 && Math.hypot(pts[0][0] - car.x, pts[0][1] - car.z) < 1.1) pts.shift();
      const [gx, gz] = pts[0];
      const d = Math.hypot(gx - car.x, gz - car.z);
      if (car.empty && !winding) {
        winds++;
        winding = true;
      }
      if (car.charge >= 1) winding = false;
      const oldPower = car.charge;
      advance(
        car,
        t,
        i,
        loaded,
        { x: gx - car.x, z: gz - car.z, force: Math.min(1, d), wind: winding, slow: false },
        1 / 90,
      );
      assert.ok(winding ? car.charge >= oldPower : car.charge <= oldPower);
      assert.ok(car.charge >= 0 && car.charge <= 1);
    }
    assert.ok(Math.hypot(car.x - x, car.z - z) < (loaded ? 1.28 : 1.79), 'Failed to reach ' + l.name);
    console.log(l.name, loaded ? 'hospital' : 'patient', car.distance.toFixed(2), 'units', winds, 'rewinds');
    car.vx = car.vz = car.speed = 0;
  }
  if (i > 0) assert.ok(winds > 0, 'Missing winding challenge');
  if (i === 1) for (const [x, z] of l.puddles) assert.ok(t.surface(x, z).wet);
  if (i === 2) assert.ok(rise(2, 5, -2) > rise(2, 5, 4));
}
// Compare acceleration, grip and energy cost under identical controls.
function bench(cargo, wet, grass, grade = 0, slow = false) {
  const car = fresh(levels[0]);
  car.yaw = Math.PI / 2;
  const track = { surface: () => ({ grass, wet, grade }), constrain: (x, z) => [x, z] };
  for (let frame = 0; frame < 90; frame++) advance(car, track, 2, cargo, { x: 1, z: 0, slow }, 1 / 90);
  return car;
}
const road = bench(false, false, 0);
assert.ok(road.speed > bench(true, false, 0).speed);
assert.ok(road.speed > bench(false, true, 0).speed);
assert.ok(road.speed > bench(false, false, 1).speed);
assert.ok(road.speed > bench(false, false, 0, 0, true).speed);
assert.ok(bench(true, false, 0, 0.57).speed < bench(true, false, 0).speed);
console.log('Traction, slopes, cargo and slow driving passed');
