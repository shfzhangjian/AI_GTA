// Off-road vehicle dynamics, contact shadow, tyre dust, audio and collision debug.
//
// Single frame convention (everything below goes through basis()):
//   s = -z, +X is right. heading h = 0 looks down -Z; h > 0 is turned right.
//   forward = (sin h, 0, -cos h), right = (cos h, 0, sin h), Object3D yaw = -h.
//   steer > 0 turns right. Positive pitch = nose up, positive roll = right side up.
import * as THREE from 'three';
import { roadX, roadY, LENGTH } from './route.js';
import { heightAt } from './terrain.js';

const ROAD_HALF = 3.8;
const TRACK = 1.65, WHEELBASE = 2.78;
const HALF_W = 1.0, HALF_L = 2.35;      // collision box
const BOUND_LAT = 11;
const S_MIN = -8, S_MAX = LENGTH + 6;
const V_MAX = 31.2;                     // ~110 km/h
const V_OFF = 12;                       // shoulder cruising limit
const V_REV = 8;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function basis(h) {
  const sn = Math.sin(h), cs = Math.cos(h);
  return { fx: sn, fz: -cs, rx: cs, rz: sn };
}
const roadSlope = (s) => (roadX(s + 0.75) - roadX(s - 0.75)) / 1.5;      // dx/ds
const roadHeading = (s) => Math.atan(roadSlope(s));                      // forward ∝ (dx/ds, -1)
const ground = (x, z) => {
  const y = heightAt(x, z);
  return Number.isFinite(y) ? y : roadY(-z);
};

export function createDrive(scene, car, obstacles = []) {
  let x = 0, z = 0, h = 0;
  let vLat = 0, yawRate = 0, throttle = 0, time = 0;
  let freeTime = 0, offAmt = 0, impact = 0, wasHit = false;
  const spring = { heave: 0, heaveV: 0, pitch: 0, pitchV: 0, roll: 0, rollV: 0 };

  // Optional: if the main program sets car.userData.body (a child holding the shell but
  // not the wheels), visible suspension travel goes there and the root stays on the ground.
  let bodyNode = null;
  const bodyBase = { y: 0, q: new THREE.Quaternion() };
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const tmpQ = new THREE.Quaternion();

  const dust = createDust(scene);
  const shadow = createContactShadow(scene);
  const audio = createAudio();
  let debugGroup = null, debugCar = null, debugOn = false;

  // ---------- obstacle buckets (static data) ----------
  const CELL = 8;
  let buckets = new Map(), indexed = -1, maxR = 0;
  function indexObstacles() {
    buckets = new Map();
    maxR = 0;
    for (const o of obstacles) {
      if (!o || !Number.isFinite(o.x + o.z + o.r)) continue;
      const k = Math.floor(o.z / CELL);
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(o);
      maxR = Math.max(maxR, o.r);
    }
    indexed = obstacles.length;
  }

  function collide() {
    if (indexed !== obstacles.length) indexObstacles();
    const reach = HALF_L + HALF_W + maxR;
    for (let iter = 0; iter < 4; iter++) {
      let touched = false;
      const k0 = Math.floor((z - reach) / CELL), k1 = Math.floor((z + reach) / CELL);
      for (let k = k0; k <= k1; k++) {
        const list = buckets.get(k);
        if (!list) continue;
        for (const o of list) {
          const b = basis(h);
          const dx = o.x - x, dz = o.z - z;
          const lr = dx * b.rx + dz * b.rz;          // obstacle in car frame
          const lf = dx * b.fx + dz * b.fz;
          const cr = clamp(lr, -HALF_W, HALF_W), cf = clamp(lf, -HALF_L, HALF_L);
          let nr = lr - cr, nf = lf - cf;            // car -> obstacle
          const d = Math.hypot(nr, nf);
          let pen;
          if (d > 1e-6) {
            if (d >= o.r) continue;
            pen = o.r - d; nr /= d; nf /= d;
          } else {                                   // centre inside the box
            const pr = HALF_W - Math.abs(lr), pf = HALF_L - Math.abs(lf);
            if (pr < pf) { nr = Math.sign(lr) || 1; nf = 0; pen = pr + o.r; }
            else { nf = Math.sign(lf) || 1; nr = 0; pen = pf + o.r; }
          }
          touched = true;
          const nx = b.rx * nr + b.fx * nf, nz = b.rz * nr + b.fz * nf;
          x -= nx * (pen + 0.002);
          z -= nz * (pen + 0.002);
          const into = removeVelocity(nx, nz, 0.18);
          if (into > 1) {
            impact = Math.max(impact, clamp(into / 14, 0, 1));
            // glance off: corner hits nudge the nose away from the obstacle
            yawRate += clamp(-nr * Math.sign(cf) * into * 0.07, -0.8, 0.8);
            drive.speed *= 1 - clamp(into * 0.008, 0, 0.2);
          }
        }
      }
      if (!touched) break;
    }
  }

  // Cancel velocity along outward world normal (nx,nz). Returns the closing speed.
  function removeVelocity(nx, nz, bounce) {
    const b = basis(h);
    let vx = b.fx * drive.speed + b.rx * vLat;
    let vz = b.fz * drive.speed + b.rz * vLat;
    const into = vx * nx + vz * nz;
    if (into <= 0) return 0;
    const k = into * (1 + (into > 2 ? bounce : 0));
    vx -= nx * k; vz -= nz * k;
    drive.speed = vx * b.fx + vz * b.fz;
    vLat = vx * b.rx + vz * b.rz;
    return into;
  }

  function bounds(dt) {
    const s = -z;
    if (s < S_MIN) { z = -S_MIN; removeVelocity(0, 1, 0); }
    else if (s > S_MAX) { z = -S_MAX; removeVelocity(0, -1, 0); }
    const center = roadX(-z), off = x - center;
    if (Math.abs(off) > BOUND_LAT) {
      const side = Math.sign(off), m = roadSlope(-z), len = Math.hypot(1, m);
      x = center + side * BOUND_LAT;
      // outward normal of the boundary curve x = roadX(-z) ± 11
      removeVelocity(side / len, side * m / len, 0);
      // soft guard: ease the nose back toward the road direction
      const err = wrap(roadHeading(-z) - h);
      if (err * side < 0 && Math.abs(err) < 1.8) h += clamp(err, -dt, dt) * 0.9;
    }
  }

  // ---------- simulation ----------
  function physics(dt, input) {
    const gas = !!input.gas, back = !!input.back, hand = !!input.hand;
    const want = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let v = drive.speed;

    // steering: quick turn-in, quicker self-centre and counter-steer
    const rate = want === 0 ? 8 : (want * drive.steer < 0 ? 10 : 4.8 - 1.6 * smooth(8, 28, Math.abs(v)));
    drive.steer = damp(drive.steer, want, rate, dt);
    if (want === 0 && Math.abs(drive.steer) < 0.004) drive.steer = 0;

    const s = -z;
    const offDist = Math.abs(x - roadX(s)) / Math.hypot(1, roadSlope(s));
    offAmt = damp(offAmt, smooth(ROAD_HALF - 0.8, ROAD_HALF + 0.9, offDist), 9, dt);
    drive.offroad = offDist > ROAD_HALF - 0.25;

    // longitudinal
    let braking = false, target = 0;
    if (gas && back) braking = Math.abs(v) > 0.05;
    else if (gas) { if (v < -0.4) braking = true; else target = 1; }
    else if (back) { if (v > 0.4) braking = true; else target = -1; }
    drive.brake = braking || hand;
    throttle = damp(throttle, target, target === 0 ? 18 : 11, dt);

    let a = 0, resist = 0.6 + 0.0011 * v * v;
    if (throttle > 0.001 && !braking) a += throttle * 8.0 * Math.max(0, 1 - Math.pow(Math.max(0, v) / V_MAX, 2.6));
    if (throttle < -0.001 && !braking) a += throttle * 4.6 * Math.max(0, 1 - Math.pow(Math.max(0, -v) / V_REV, 2));
    if (Math.abs(throttle) > 0.2 && !braking) resist *= 0.3;
    if (braking) resist += 11.5;
    if (hand) { resist += 6.5; a *= 0.3; }
    resist += offAmt * (0.9 + Math.max(0, Math.abs(v) - V_OFF) * 0.55);

    const b = basis(h);
    const grade = (ground(x + b.fx * 1.4, z + b.fz * 1.4) - ground(x - b.fx * 1.4, z - b.fz * 1.4)) / 2.8;
    const moving = target !== 0 || Math.abs(v) > 0.35;
    if (moving) a -= clamp(grade, -0.3, 0.3) * 3.2;

    const prev = v;
    v += a * dt;
    v = v > 0 ? Math.max(0, v - resist * dt) : Math.min(0, v + resist * dt);
    if (braking && prev * v < 0) v = 0;
    if (!moving && Math.abs(v) < 0.35) v = 0;
    v = clamp(v, -V_REV, V_MAX);
    drive.speed = v;

    // yaw: bicycle model limited by lateral grip
    const av = Math.abs(v);
    const aLat = lerp(9.2, 6.5, offAmt);
    const maxAngle = Math.min(0.56, Math.atan(WHEELBASE * aLat / Math.max(1, v * v)));
    drive.wheelAngle = drive.steer * lerp(maxAngle, 0.5, hand ? 0.35 : 0);
    let yawTarget = v / WHEELBASE * Math.tan(drive.steer * maxAngle);
    if (hand && av > 5) yawTarget *= 1.55;

    // gentle road-following help: heading only (never pulls to the centre line),
    // capped rate, only with hands off the direction keys and already roughly aligned.
    freeTime = want === 0 && !hand && v > 3 ? freeTime + dt : 0;
    if (freeTime > 0 && offDist < ROAD_HALF + 1.2) {
      const err = wrap(roadHeading(s + clamp(v * 0.3, 2, 9)) - h);
      if (Math.abs(err) < 0.42) {
        yawTarget += clamp(err * 1.1, -0.15, 0.15) * smooth(0.08, 0.5, freeTime) * smooth(3, 10, v) * (1 - offAmt * 0.7);
      }
    }
    yawRate = damp(yawRate, yawTarget, hand ? 5 : 12, dt);
    h = wrap(h + yawRate * dt);

    // lateral slip: inertia pushes outward, tyres recover it
    const grip = hand ? 2.1 : lerp(9.5, 5.5, offAmt);
    vLat -= yawRate * v * dt * (hand ? 0.75 : 0.42);
    vLat *= Math.exp(-grip * dt);
    vLat = clamp(vLat, -7, 7);
    if (av < 0.1) vLat *= Math.exp(-12 * dt);

    // integrate with sweeps short enough that thin poles cannot be skipped
    const travel = Math.hypot(drive.speed, vLat) * dt;
    const n = Math.max(1, Math.ceil(travel / 0.18));
    let hit = false;
    for (let i = 0; i < n; i++) {
      const bb = basis(h);
      x += (bb.fx * drive.speed + bb.rx * vLat) * dt / n;
      z += (bb.fz * drive.speed + bb.rz * vLat) * dt / n;
      const before = impact;
      collide();
      bounds(dt / n);
      collide();
      if (impact > before) hit = true;
    }

    // body springs
    const accel = clamp((drive.speed - prev) / dt, -14, 9);
    const rough = smooth(0.5, 14, Math.abs(drive.speed)) * (0.12 + offAmt);
    const pos = x * 0.9 - z * 1.7;
    const bumpA = Math.sin(pos * 2.3) * 0.6 + Math.sin(pos * 5.1 + 1.7) * 0.4;
    const bumpB = Math.sin(pos * 1.7 + x * 3.1) * 0.7 + Math.sin(pos * 4.3) * 0.3;
    if (hit && !wasHit) {
      spring.heaveV += impact * 0.7;
      spring.pitchV += impact * 0.45 * (drive.speed >= 0 ? -1 : 1);
      audio.thud(impact);
    }
    wasHit = hit;
    stepSpring('heave', bumpA * rough * 0.028, 150, 13, dt);
    stepSpring('pitch', clamp(accel * 0.0047, -0.055, 0.034) + bumpB * rough * 0.012, 95, 11, dt);
    stepSpring('roll', clamp(drive.speed * yawRate * 0.0058, -0.06, 0.06) + bumpA * rough * 0.016, 85, 10.5, dt);
    impact *= Math.exp(-5 * dt);
  }

  function stepSpring(key, target, k, c, dt) {
    spring[key + 'V'] += ((target - spring[key]) * k - spring[key + 'V'] * c) * dt;
    spring[key] += spring[key + 'V'] * dt;
  }

  function pose() {
    const b = basis(h);
    const at = (r, f) => ground(x + b.rx * r + b.fx * f, z + b.rz * r + b.fz * f);
    const t = TRACK / 2, w = WHEELBASE / 2;
    const fl = at(-t, w), fr = at(t, w), rl = at(-t, -w), rr = at(t, -w);
    const mean = (fl + fr + rl + rr) / 4;
    const slopeF = (fl + fr - rl - rr) / (2 * WHEELBASE);
    const slopeR = (fr + rr - fl - rl) / (2 * TRACK);
    // a rigid plane cannot touch a twisted patch with all four tyres: split the error
    const twist = Math.abs(fl - fr - rl + rr) / 4;
    const groundPitch = Math.atan(slopeF);
    const groundRoll = Math.atan(slopeR * Math.cos(groundPitch));
    let y = mean + twist * 0.5;

    const node = car.userData.body && car.userData.body.isObject3D ? car.userData.body : null;
    if (node !== bodyNode) {
      if (bodyNode) { bodyNode.position.y = bodyBase.y; bodyNode.quaternion.copy(bodyBase.q); }
      bodyNode = node;
      if (node) { bodyBase.y = node.position.y; bodyBase.q.copy(node.quaternion); }
    }
    let pitch = groundPitch, roll = groundRoll;
    if (node) {
      node.position.y = bodyBase.y + clamp(spring.heave, -0.07, 0.07);
      euler.set(spring.pitch, 0, spring.roll);
      node.quaternion.copy(tmpQ.setFromEuler(euler)).multiply(bodyBase.q);
    } else {
      // whole rig moves, tyres included: keep travel small so they stay planted
      const dp = clamp(spring.pitch * 0.45, -0.018, 0.018);
      const dr = clamp(spring.roll * 0.5, -0.025, 0.025);
      pitch += dp; roll += dr;
      y += clamp(spring.heave * 0.5, -0.012, 0.022) + (Math.abs(dp) * w + Math.abs(dr) * t) * 0.5;
    }
    car.position.set(x, y, z);
    euler.set(pitch, -h, roll);
    car.quaternion.setFromEuler(euler);

    drive.s = -z;
    drive.lean.pitch = spring.pitch; drive.lean.roll = spring.roll; drive.lean.heave = spring.heave;
  }

  function step(dt, input = {}) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.05);
    time += dt;
    const n = Math.ceil(dt * 60 - 1e-6) || 1;
    for (let i = 0; i < n; i++) physics(dt / n, input);
    pose();
    drive.wheelSpin = (drive.wheelSpin + drive.speed * dt / 0.42) % (Math.PI * 2);
    const slip = Math.max(Math.abs(vLat), input.hand && Math.abs(drive.speed) > 2 ? 3 : 0);
    const launch = input.gas && drive.speed >= 0 && drive.speed < 7 ? Math.max(0, throttle) * (1 - drive.speed / 7) : 0;
    dust.emit(dt, { x, z, b: basis(h), speed: drive.speed, vLat, slip, off: offAmt, launch });
    dust.update(dt);
    shadow.update(x, z, basis(h));
    audio.update(dt, { speed: drive.speed, throttle: Math.abs(throttle), off: offAmt, slip, launch });
    updateDebug();
  }

  function reset(s = 0) {
    s = clamp(Number.isFinite(s) ? s : 0, S_MIN, S_MAX);
    x = roadX(s); z = -s; h = roadHeading(s);
    vLat = yawRate = throttle = freeTime = offAmt = impact = 0;
    wasHit = false;
    for (const k in spring) spring[k] = 0;
    drive.speed = drive.steer = drive.wheelAngle = drive.wheelSpin = 0;
    drive.brake = drive.offroad = false;
    dust.clear();
    indexObstacles();
    pose();
    shadow.update(x, z, basis(h), true);
    updateDebug();
  }

  // ---------- debug wireframes ----------
  function buildDebug() {
    debugGroup = new THREE.Group();
    debugGroup.name = 'drive-debug';
    const line = (pts, color) => {
      const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true, toneMapped: false, fog: false }));
      l.renderOrder = 999; l.frustumCulled = false;
      debugGroup.add(l);
      return l;
    };
    const rings = [];
    for (const o of obstacles) {
      const y = ground(o.x, o.z);
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, c = (i + 1) / 16 * Math.PI * 2;
        const ax = o.x + Math.cos(a) * o.r, az = o.z + Math.sin(a) * o.r;
        const cx = o.x + Math.cos(c) * o.r, cz = o.z + Math.sin(c) * o.r;
        rings.push(ax, y + 0.1, az, cx, y + 0.1, cz, ax, y + 1.4, az, cx, y + 1.4, cz);
        if (i % 4 === 0) rings.push(ax, y + 0.1, az, ax, y + 1.4, az);
      }
    }
    line(rings, 0xff3344);
    const edges = [], limits = [];
    for (let s = S_MIN; s < S_MAX; s += 4) {
      const s1 = Math.min(S_MAX, s + 4);
      for (const [off, out] of [[-ROAD_HALF, edges], [ROAD_HALF, edges], [-BOUND_LAT, limits], [BOUND_LAT, limits]]) {
        const ax = roadX(s) + off, bx = roadX(s1) + off;
        out.push(ax, ground(ax, -s) + 0.12, -s, bx, ground(bx, -s1) + 0.12, -s1);
      }
    }
    line(edges, 0x44ff88);
    line(limits, 0xffcc22);
    const boxGeo = new THREE.BoxGeometry(HALF_W * 2, 1.5, HALF_L * 2);
    debugCar = new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo),
      new THREE.LineBasicMaterial({ color: 0x33ddff, depthTest: false, transparent: true, toneMapped: false, fog: false }));
    boxGeo.dispose();
    debugCar.renderOrder = 999;
    debugGroup.add(debugCar);
    scene.add(debugGroup);
  }
  function updateDebug() {
    if (!debugOn) return;
    debugCar.position.set(x, car.position.y + 0.85, z);
    debugCar.rotation.y = -h;
  }

  const drive = {
    speed: 0, steer: 0, brake: false, s: 0, offroad: false,
    // extras for the main program's wheel models (radians)
    wheelAngle: 0,   // front wheels, positive = right -> wheel.rotation.y = -wheelAngle
    wheelSpin: 0,    // rolling angle, positive = forward -> wheel.rotation.x = -wheelSpin
    lean: { pitch: 0, roll: 0, heave: 0 },
    reset,
    step,
    sound(enabled) { audio.enable(!!enabled); },
    debug(show) {
      debugOn = !!show;
      if (debugOn && !debugGroup) buildDebug();
      if (debugGroup) debugGroup.visible = debugOn;
      updateDebug();
    },
  };
  reset(0);
  return drive;
}

// ============================ contact shadow ============================
function createContactShadow(scene) {
  const W = 3.1, L = 5.7, NX = 11, NZ = 19;
  const TW = 64, TH = 128;
  const data = new Uint8Array(TW * TH * 4);
  for (let j = 0; j < TH; j++) {
    for (let i = 0; i < TW; i++) {
      const lx = ((i + 0.5) / TW - 0.5) * W, lz = ((j + 0.5) / TH - 0.5) * L;
      // rounded-rectangle soft occlusion under the chassis
      const qx = Math.abs(lx) - 0.55, qz = Math.abs(lz) - 1.75;
      const d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - 0.35;
      let a = 0.5 * (1 - smooth(-0.35, 0.55, d));
      for (const wx of [-TRACK / 2, TRACK / 2]) {
        for (const wz of [-WHEELBASE / 2, WHEELBASE / 2]) {
          const t = Math.hypot((lx - wx) / 0.3, (lz - wz) / 0.46);
          a = 1 - (1 - a) * (1 - 0.6 * Math.exp(-t * t * 1.5));
        }
      }
      const edge = smooth(0, 0.2, Math.min(W / 2 - Math.abs(lx), L / 2 - Math.abs(lz)));
      data[(j * TW + i) * 4 + 3] = Math.round(a * edge * 255);
    }
  }
  const map = new THREE.DataTexture(data, TW, TH, THREE.RGBAFormat);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;

  const geo = new THREE.PlaneGeometry(1, 1, NX - 1, NZ - 1);
  const pos = geo.getAttribute('position'), uv = geo.getAttribute('uv');
  const local = [];
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    local.push((u - 0.5) * W, (v - 0.5) * L);       // right, texture row (symmetric fore/aft)
  }
  pos.setUsage(THREE.DynamicDrawUsage);
  const mat = new THREE.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'drive-contact-shadow';
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  scene.add(mesh);
  let lastKey = '';
  return {
    update(x, z, b, force) {
      const key = `${x.toFixed(3)},${z.toFixed(3)},${b.fx.toFixed(3)},${b.fz.toFixed(3)}`;
      if (!force && key === lastKey) return;
      lastKey = key;
      for (let i = 0; i < pos.count; i++) {
        const r = local[i * 2], f = local[i * 2 + 1];
        const wx = x + b.rx * r + b.fx * f, wz = z + b.rz * r + b.fz * f;
        pos.setXYZ(i, wx, ground(wx, wz) + 0.028, wz);
      }
      pos.needsUpdate = true;
    },
  };
}

// ================================ dust ================================
function createDust(scene) {
  const N = 900;
  const position = new Float32Array(N * 3);
  const info = new Float32Array(N * 4);             // size, alpha, seed, kind
  const floor = new Float32Array(N);
  const vel = new Float32Array(N * 3);
  const age = new Float32Array(N), life = new Float32Array(N);
  const size0 = new Float32Array(N), alpha0 = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  const attr = (arr, n) => new THREE.BufferAttribute(arr, n).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', attr(position, 3));
  geo.setAttribute('info', attr(info, 4));
  geo.setAttribute('floorY', attr(floor, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { viewH: { value: 800 } }]),
    vertexShader: /* glsl */`
      attribute vec4 info;
      attribute float floorY;
      uniform float viewH;
      varying vec4 vInfo;
      varying float vHeight;
      varying float vSize;
      varying float vNear;
      #include <common>
      #include <fog_pars_vertex>
      #include <logdepthbuf_pars_vertex>
      void main() {
        vInfo = info;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        float px = info.x * projectionMatrix[1][1] * viewH * 0.5 / max(0.1, -mvPosition.z);
        gl_PointSize = min(px, 320.0);
        vSize = info.x;
        vHeight = position.y - floorY;
        vNear = smoothstep(1.0, 4.0, -mvPosition.z);
        #include <logdepthbuf_vertex>
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      varying vec4 vInfo;
      varying float vHeight;
      varying float vSize;
      varying float vNear;
      #include <common>
      #include <fog_pars_fragment>
      #include <logdepthbuf_pars_fragment>
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        #include <logdepthbuf_fragment>
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float a;
        vec3 col;
        if (vInfo.w > 0.5) {
          a = smoothstep(1.0, 0.65, r) * vInfo.y;
          col = mix(vec3(0.16, 0.105, 0.065), vec3(0.42, 0.29, 0.17), vInfo.z);
        } else {
          vec2 q = p * 2.2 + vInfo.z * 37.0;
          float n = noise(q) * 0.65 + noise(q * 2.7) * 0.35;
          a = smoothstep(1.0, 0.15, r + (0.5 - n) * 0.7) * vInfo.y * (0.55 + 0.7 * n);
          float lit = clamp(0.55 - p.x * 0.3 - p.y * 0.35 + (n - 0.5) * 0.5, 0.0, 1.0);
          col = mix(vec3(0.27, 0.18, 0.11), vec3(0.74, 0.54, 0.34), lit);
          a *= smoothstep(-0.02, 0.3, vHeight - p.y * vSize * 0.5);
        }
        a *= vNear;
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.name = 'drive-dust';
  points.frustumCulled = false;
  points.renderOrder = 2;
  const vp = new THREE.Vector4();
  points.onBeforeRender = (renderer) => { renderer.getCurrentViewport(vp); mat.uniforms.viewH.value = vp.w; };
  scene.add(points);

  let next = 0, acc = 0, gritAcc = 0, live = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function spawn(e, side, kind, strength) {
    const i = next; next = (next + 1) % N;
    if (life[i] <= 0) live++;
    const f = e.speed >= -0.3 ? -WHEELBASE / 2 - 0.38 : WHEELBASE / 2 + 0.38;
    const r = side * TRACK / 2 + rnd(-0.18, 0.18);
    const { b } = e;
    const px = e.x + b.rx * r + b.fx * f, pz = e.z + b.rz * r + b.fz * f;
    const gy = ground(px, pz);
    position[i * 3] = px; position[i * 3 + 1] = gy + (kind ? 0.08 : 0.22); position[i * 3 + 2] = pz;
    floor[i] = gy;
    const carry = e.speed * (kind ? 0.45 : 0.16);
    const wake = kind ? 0 : smooth(8, 29, Math.abs(e.speed));
    const out = side * rnd(0.05, 0.8 + 1.6 * wake) - e.vLat * 0.2;
    vel[i * 3] = b.fx * carry + b.rx * out + rnd(-0.4, 0.4);
    vel[i * 3 + 1] = kind ? rnd(1.2, 3.2) : rnd(0.25, 1.0) * (0.6 + strength);
    vel[i * 3 + 2] = b.fz * carry + b.rz * out + rnd(-0.4, 0.4);
    age[i] = 0;
    life[i] = kind ? rnd(0.35, 0.8) : rnd(0.9, 2.3);
    size0[i] = kind ? rnd(0.025, 0.07) : rnd(0.35, 0.65) * (1 + 0.35 * wake);
    alpha0[i] = kind ? 0.9 : rnd(0.18, 0.32) * (0.5 + 0.5 * Math.min(1, strength)) * (1 + 0.45 * wake);
    info[i * 4 + 2] = Math.random();
    info[i * 4 + 3] = kind;
  }

  return {
    emit(dt, e) {
      const av = Math.abs(e.speed);
      const strength = clamp(smooth(1.5, 24, av) * (0.75 + e.off * 0.8) + smooth(1, 4, e.slip) * 0.7 + e.launch * 0.8, 0, 1.6);
      if (strength < 0.02) return;
      acc += dt * strength * 190;
      gritAcc += dt * strength * (30 + e.off * 80);
      while (acc >= 1) { acc -= 1; spawn(e, Math.random() < 0.5 ? -1 : 1, 0, strength); }
      while (gritAcc >= 1) { gritAcc -= 1; spawn(e, Math.random() < 0.5 ? -1 : 1, 1, strength); }
    },
    update(dt) {
      if (!live) return;
      const drag = Math.exp(-1.8 * dt), gritDrag = Math.exp(-0.5 * dt);
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) continue;
        age[i] += dt;
        const t = age[i] / life[i];
        if (t >= 1) { life[i] = 0; info[i * 4] = info[i * 4 + 1] = 0; live--; continue; }
        const kind = info[i * 4 + 3], j = i * 3;
        if (kind) {
          vel[j] *= gritDrag; vel[j + 2] *= gritDrag; vel[j + 1] -= 9.8 * dt;
        } else {
          vel[j] = vel[j] * drag + 0.8 * (1 - drag);          // high-plateau crosswind
          vel[j + 2] = vel[j + 2] * drag + 0.25 * (1 - drag);
          vel[j + 1] *= drag;
        }
        position[j] += vel[j] * dt;
        position[j + 1] = Math.max(floor[i] + 0.02, position[j + 1] + vel[j + 1] * dt);
        position[j + 2] += vel[j + 2] * dt;
        info[i * 4] = size0[i] * (kind ? 1 : 1 + 3.6 * Math.sqrt(t));
        info[i * 4 + 1] = alpha0[i] * (kind ? 1 - t * t : smooth(0, 0.08, t) * (1 - t) * (1 - t * 0.4));
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.info.needsUpdate = true;
      geo.attributes.floorY.needsUpdate = true;
    },
    clear() {
      life.fill(0); info.fill(0); live = 0; acc = gritAcc = 0;
      geo.attributes.info.needsUpdate = true;
    },
  };
}

// ================================ audio ================================
function createAudio() {
  let ctx = null, n = null, on = false, timer = 0;
  let gear = 0, rpm = 850, shift = 0, clock = 0;
  const TOPS = [6.5, 12.5, 18.5, 24.5, 33];

  function noiseBuffer(seconds, fill) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    fill(buf.getChannelData(0));
    return buf;
  }
  function node(type, props = {}) {
    const x = ctx[type]();
    for (const [k, v] of Object.entries(props)) {
      if (x[k] && typeof x[k] === 'object' && 'value' in x[k]) x[k].value = v;
      else x[k] = v;
    }
    return x;
  }
  const chain = (...a) => { for (let i = 0; i < a.length - 1; i++) a[i].connect(a[i + 1]); };

  function build() {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const master = node('createGain', { gain: 0 });
    const comp = node('createDynamicsCompressor', { threshold: -14, ratio: 5 });
    chain(master, comp, ctx.destination);

    const engFilter = node('createBiquadFilter', { type: 'lowpass', frequency: 260, Q: 1.1 });
    const shaper = node('createWaveShaper');
    const curve = new Float32Array(512);
    for (let i = 0; i < 512; i++) curve[i] = Math.tanh((i / 255.5 - 1) * 2.4);
    shaper.curve = curve;
    const engGain = node('createGain', { gain: 0.08 });
    const mix = node('createGain', { gain: 0.6 });
    chain(mix, shaper, engFilter, engGain, master);
    const osc = [['sawtooth', 1, 0.42], ['square', 0.5, 0.28], ['sine', 0.5, 0.75], ['triangle', 2.01, 0.14]].map(([type, ratio, level]) => {
      const o = node('createOscillator', { type, frequency: 28 * ratio });
      const g = node('createGain', { gain: level });
      chain(o, g, mix);
      o.start();
      return { o, ratio };
    });

    const white = noiseBuffer(2, (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
    const stones = noiseBuffer(3, (d) => {
      let e = 0;
      for (let i = 0; i < d.length; i++) {
        if (Math.random() < 0.0012) e = Math.random();
        e *= 0.985;
        d[i] = (Math.random() * 2 - 1) * e;
      }
    });
    const brown = noiseBuffer(5, (d) => {
      let v = 0;
      for (let i = 0; i < d.length; i++) { v = (v + (Math.random() * 2 - 1) * 0.03) / 1.012; d[i] = v * 2.5; }
      const fade = Math.floor(ctx.sampleRate * 0.05);       // seamless loop
      for (let i = 0; i < fade; i++) { const t = i / fade; d[i] *= t; d[d.length - 1 - i] *= t; }
    });
    const loop = (buffer, type, frequency, Q) => {
      const src = node('createBufferSource', { buffer, loop: true });
      const f = node('createBiquadFilter', { type, frequency, Q });
      const g = node('createGain', { gain: 0 });
      chain(src, f, g, master);
      src.start();
      return { src, f, g };
    };
    n = {
      master, engFilter, engGain, osc, white,
      road: loop(white, 'bandpass', 650, 0.6),
      stones: loop(stones, 'highpass', 900, 0.5),
      wind: loop(brown, 'bandpass', 380, 0.55),
      hiss: loop(white, 'bandpass', 1500, 1.8),
    };
    return true;
  }

  const to = (param, v, tau = 0.05) => param.setTargetAtTime(v, ctx.currentTime, tau);

  return {
    enable(v) {
      on = v;
      clearTimeout(timer);
      if (v) {
        if (!ctx && !build()) return;
        ctx.resume()?.catch(() => {});
        n.master.gain.cancelScheduledValues(ctx.currentTime);
        to(n.master.gain, 0.7, 0.12);
        to(n.wind.g.gain, 0.09, 0.4);
      } else if (ctx) {
        n.master.gain.cancelScheduledValues(ctx.currentTime);
        to(n.master.gain, 0, 0.04);
        timer = setTimeout(() => { if (!on) ctx.suspend()?.catch(() => {}); }, 300);
      }
    },
    update(dt, s) {
      clock += dt;
      if (!on || !ctx) return;
      const av = Math.abs(s.speed);
      shift = Math.max(0, shift - dt);
      if (s.speed < -0.2) gear = 0;
      else if (!shift) {
        if (gear < TOPS.length - 1 && av > TOPS[gear]) { gear++; shift = 0.22; }
        else if (gear > 0 && av < TOPS[gear - 1] - 1.8) { gear--; shift = 0.16; }
      }
      const low = gear ? TOPS[gear - 1] * 0.55 : 0;
      let target = 850 + clamp((av - low) / (TOPS[gear] - low), 0, 1.05) * 3000;
      target = Math.max(target, 850 + s.throttle * (gear === 0 ? 1100 : 500), 850 + s.launch * 1500);
      rpm = damp(rpm, target, shift ? 14 : 9, dt);
      const f = rpm / 30;                                    // four-cylinder firing rate
      for (const { o, ratio } of n.osc) to(o.frequency, f * ratio, 0.025);
      const load = shift ? s.throttle * 0.25 : s.throttle;
      to(n.engFilter.frequency, 170 + rpm * 0.12 + load * 520);
      to(n.engGain.gain, 0.085 + load * 0.11 + rpm * 0.000012, 0.04);
      const roll = smooth(0.3, 24, av);
      to(n.road.g.gain, roll * (0.11 + s.off * 0.14));
      to(n.road.f.frequency, 420 + av * 18 - s.off * 150);
      to(n.stones.g.gain, roll * (0.22 + s.off * 0.55));
      to(n.stones.src.playbackRate, 0.55 + av / 28);
      const gust = 0.75 + 0.18 * Math.sin(clock * 0.43) + 0.07 * Math.sin(clock * 1.31 + 2);
      to(n.wind.g.gain, (0.09 + smooth(5, 30, av) * 0.2) * gust, 0.25);
      to(n.wind.f.frequency, 300 + av * 16 + gust * 90, 0.3);
      to(n.hiss.g.gain, smooth(1.2, 5, s.slip) * smooth(2, 8, av) * 0.13);
    },
    thud(strength) {
      if (!on || !ctx || strength < 0.06) return;
      const src = node('createBufferSource', { buffer: n.white });
      const f = node('createBiquadFilter', { type: 'lowpass', frequency: 190 });
      const g = node('createGain', { gain: 0 });
      chain(src, f, g, n.master);
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0.2 + strength * 0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      src.onended = () => { src.disconnect(); f.disconnect(); g.disconnect(); };
      src.start(t, Math.random());
      src.stop(t + 0.3);
    },
  };
}
