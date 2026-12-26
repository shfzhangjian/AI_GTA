export const S = 0.65,
  C = Math.sqrt(1 - S * S);
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
export const delta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const { sin, cos, hypot, abs } = Math;
export function rise(stage, x, z) {
  if (stage !== 2) return 0;
  let w = clamp((z - 0.18) / 3.1);
  w = w * w * (3 - 2 * w);
  let t = clamp((x - 3.13 - 0.38 * w) / (3.2 + 2.96 * w));
  return 1.74 * (t * 0.72 + t * t * (3 - 2 * t) * 0.28);
}
function spline(points) {
  const a = [points[0], ...points, points.at(-1)],
    pts = [];
  for (let i = 1; i < a.length - 2; i++)
    for (let n = 0; n < 10; n++) {
      const t = n * 0.1;
      pts.push(
        [0, 1].map((k) => {
          const p = a[i - 1][k],
            q = a[i][k],
            r = a[i + 1][k],
            s = a[i + 2][k];
          return (
            0.5 *
            (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (-p + 3 * q - 3 * r + s) * t * t * t)
          );
        }),
      );
    }
  return pts.concat([points.at(-1)]);
}
function project(x, z, segments) {
  let d = 1e8,
    X,
    Z,
    seg;
  for (const a of segments) {
    const u = clamp(((x - a.x) * a.dx + (z - a.z) * a.dz) * a.inv);
    const m = a.x + a.dx * u,
      n = a.z + a.dz * u;
    const r = (x - m) ** 2 + (z - n) ** 2;
    if (r < d) {
      X = m;
      Z = n;
      d = r;
      seg = a;
    }
  }
  return { d: Math.sqrt(d), x: X, z: Z, seg };
}
export function trail(level, stage) {
  const paths = level.paths.map(spline),
    segments = [];
  for (const path of paths)
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        dx = path[i][0] - x,
        dz = path[i][1] - z;
      segments.push({ x, z, dx, dz, inv: 1 / (dx * dx + dz * dz) });
    }
  const [bx, bz, k, r] = level.river,
    mag = hypot(1, k);
  const [hx, hz, angle] = level.home;
  function bridge(x, z) {
    const a = (x - bx - k * (z - bz)) / mag,
      b = (z - bz + k * (x - bx)) / mag;
    const ramp = Math.max(0, 1 - (a / (r + 0.75)) ** 2);
    return { a, b, deck: abs(a) < r + 0.81 && abs(b) < 1.62, height: abs(b) < 1.62 ? 0.204 * ramp : 0 };
  }
  function river(z) {
    let d = z - bz;
    if (stage === 1) d = Math.min(d, 2.1) + 0.12 * Math.max(d - 2.1, 0);
    if (stage === 2) d = Math.max(d, -2.54) + 0.185 * Math.min(d + 2.54, 0);
    return bx + k * d + sin(d * 0.77) * clamp((abs(d) - 2.5) * 0.6) * 0.81;
  }
  function height(x, z) {
    return rise(stage, x, z) + bridge(x, z).height - 0.026;
  }
  function surface(x, z) {
    const p = project(x, z, segments),
      br = bridge(x, z);
    const puddle = level.puddles?.some(([px, pz, u, v, a]) => {
      const l = (x - px) * cos(a) + (z - pz) * sin(a),
        m = (z - pz) * cos(a) - (x - px) * sin(a);
      return (l / u) ** 2 + (m / v) ** 2 < 1.06;
    });
    const h = height(x, z);
    return {
      h,
      edge: p.d,
      grass: clamp((p.d - 0.86) * 1.9),
      deck: br.deck,
      wet: puddle || false,
      grade: (height(x + 0.22, z) - height(x - 0.22, z)) / 0.44,
    };
  }
  function constrain(x, z, previousX, previousZ) {
    const p = project(x, z, segments),
      b = bridge(x, z);
    const width = 1.69;
    if (p.d > width) {
      x = p.x + ((x - p.x) * width) / p.d;
      z = p.z + ((z - p.z) * width) / p.d;
    }
    for (let [kind, tx, tz, radius] of level.props) {
      let l = hypot(x - tx, z - tz) || 0.001;
      const d =
        (kind === 'tree' ? 1.18 : kind === 'stump' ? 1 : kind === 'sign' ? 0.26 : 0.49) * radius + 0.782;
      if (l < d) {
        x = tx + ((x - tx) * d) / l;
        z = tz + ((z - tz) * d) / l;
      }
    }
    // Oriented clinic walls, with enough room for the van to reach its steps.
    const xx = (x - hx) * cos(angle) + (z - hz) * sin(angle),
      zz = (z - hz) * cos(angle) - (x - hx) * sin(angle);
    if (abs(xx) < 2.81 && abs(zz) < 2.53) {
      const diff = 2.53 - abs(zz);
      if (diff < 2.81 - abs(xx)) {
        x -= Math.sign(zz) * sin(angle) * diff;
        z += Math.sign(zz) * cos(angle) * diff;
      } else {
        x += Math.sign(xx) * cos(angle) * (2.81 - abs(xx));
        z += Math.sign(xx) * sin(angle) * (2.81 - abs(xx));
      }
    }
    // Allow a little steering on deck, sliding the wheels along its low rails.
    if (abs(b.a) < r + 0.89 && abs(b.b) < 1.69) {
      const adj = clamp(b.b, -0.509, 0.509) - b.b;
      x += (k * adj) / mag;
      z += adj / mag;
    } else if (abs(x - river(z)) / mag < r + 0.64) {
      x = river(z) + (previousX < river(previousZ) ? -1 : 1) * (r + 0.64) * mag;
    }
    return [x, z];
  }
  // A sparse graph for tap-to-drive follows the same splines as the painted paths.
  const nodes = paths.flatMap((line) => line.filter((_, i) => i % 2 === 0));
  function nearest(x, z) {
    let best = 1e9,
      found = -1;
    nodes.forEach(([a, b], i) => {
      const d = (a - x) ** 2 + (b - z) ** 2;
      if (d < best) {
        best = d;
        found = i;
      }
    });
    return found;
  }
  const edges = nodes.map(([x, z]) =>
    nodes.map(([a, b], j) => [j, hypot(x - a, z - b)]).filter(([, d]) => d < 1.46 && d > 0.001),
  );
  function route(x, z, gx, gz) {
    const start = nearest(x, z),
      goal = nearest(gx, gz);
    const costs = nodes.map(() => Infinity),
      visited = new Set(),
      previous = [];
    costs[start] = 0;
    while (true) {
      let i = -1;
      for (let j = 0; j < nodes.length; j++)
        if (!visited.has(j) && costs[j] < (i < 0 ? Infinity : costs[i])) i = j;
      if (i === -1 || i === goal) break;
      visited.add(i);
      for (const [j, d] of edges[i])
        if (costs[i] + d < costs[j]) {
          costs[j] = costs[i] + d;
          previous[j] = i;
        }
    }
    let path = [];
    if (Number.isFinite(costs[goal])) {
      for (let i = goal; i !== start; i = previous[i]) path.unshift(nodes[i]);
      const q = project(gx, gz, segments);
      if (q.d < 1.59) path.push([gx, gz]);
      else if (!path.length) path.push([q.x, q.z]);
    }
    return path;
  }
  return { height, surface, constrain, bridge, river, route, paths };
}

export function fresh(level) {
  const [x, z, yaw] = level.start;
  return {
    x,
    z,
    yaw,
    vx: 0,
    vz: 0,
    speed: 0,
    charge: 1,
    wind: 0,
    keyAngle: -yaw - 0.24,
    lean: 0,
    pitch: 0,
    jolts: 0,
    cool: 0,
    turn: 0,
    distance: 0,
    ground: {},
    empty: false,
    blocked: 0,
  };
}
export function advance(car, track, stage, loaded, input, dt) {
  const { x, z, yaw } = car,
    ground = track.surface(x, z);
  const { grass, wet, grade, deck } = ground,
    rain = stage === 1;
  const weight = loaded ? [1.15, 1.32, 1.64][stage] : 1;
  const moving = hypot(input.x, input.z) > 0.05;
  const relative = moving ? delta(Math.atan2(input.x, input.z) - yaw) : 0;
  const power = car.charge > 0.00001 && !input.wind;
  const rate = ((moving ? 1 : 0.5) * (wet ? 4 : 7.9)) / Math.sqrt(weight);
  car.turn = clamp(relative * rate, -4.9, 4.9);
  car.yaw += dt * car.turn;
  const sx = sin(car.yaw),
    sz = cos(car.yaw);
  const uphill = stage === 2 ? clamp(grade * sx, -0.75, 0.75) : 0;
  const top =
    ((input.slow ? 2.48 : 6.18) * (1 - grass * 0.53) * (1 - uphill * 0.79)) / (1 + (weight - 1) * 0.36);
  const want = moving && power ? top * clamp(input.force ?? 1) * clamp(1.23 - abs(relative) * 0.72) : 0;
  const grip = ((wet ? 1.72 : rain ? 4.43 : 7.45) * (input.slow ? 1.92 : 1)) / weight;
  const ac = damp(input.wind ? 10 : !moving || !power ? grip * 1.07 : grip, dt);
  car.vx = mix(car.vx, want * sx, ac);
  car.vz = mix(car.vz, want * sz, ac);
  const dx = car.vx * dt,
    dz = car.vz * dt;
  const [nx, nz] = track.constrain(x + dx, z + dz, x, z);
  const hit = hypot(nx - x - dx, nz - z - dz) / dt;
  if (hit > 0.004) {
    car.vx = mix(car.vx, (nx - x) / dt, 0.7);
    car.vz = mix(car.vz, (nz - z) / dt, 0.7);
  }
  const distance = hypot(nx - x, nz - z);
  car.x = nx;
  car.z = nz;
  car.distance += distance;
  car.speed = mix(car.speed, distance / dt, damp(13, dt));
  const resistance = (1 + grass * 1.08 + (wet ? 0.32 : 0) + Math.max(0, uphill) * 2.65) * weight;
  if (input.wind) {
    car.wind = clamp(car.wind + dt * 6);
    car.charge = clamp(car.charge + dt * 0.65);
    if (car.charge < 1) car.keyAngle += dt * 8.65;
  } else {
    car.charge = clamp(car.charge - (distance * resistance) / 22.4);
    car.keyAngle -= distance * 0.61;
    car.wind = clamp(car.wind - dt * 5);
  }
  car.empty = car.charge < 0.00002;
  car.lean = mix(car.lean, clamp(car.speed * car.turn * 0.009, -0.168, 0.168), damp(8, dt));
  car.pitch = mix(car.pitch, clamp((car.speed - want) * 0.025, -0.092, 0.105), damp(7, dt));
  car.ground = ground;
  car.cool = Math.max(0, car.cool - dt);
  car.blocked = moving && power && car.speed < 0.41 && abs(relative) < 0.6 ? car.blocked + dt : 0;
  if (loaded && !input.slow && !car.cool && (hit > 3.15 || (car.speed > 4.2 && abs(car.turn) > 4.6 && wet))) {
    car.cool = 1.65;
    car.jolts++;
    return 'bump';
  }
}
