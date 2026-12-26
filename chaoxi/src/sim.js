import { kitFor, primary } from './deploy';
// Shared centimetre-independent simulation. x east, z south, yaw zero looks north.
import { weapons } from './arms';
import { decorate } from './obstacles.js';

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function dice(seed) {
  let n = 12345;
  for (let c of seed) n = (Math.imul(31, n) + c.charCodeAt(0)) | 0;
  return () =>
    ((n = (Math.imul(n, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
}
export function layout(c) {
  const rand = dice(c.id),
    blocks = [],
    sea = c.terrain === 'sea',
    town = c.terrain === 'city',
    hills = ['snow', 'hill'].includes(c.terrain);
  const river =
      c.mode !== 'record' &&
      (c.terrain === 'river' || c.id === 'sihang' || c.id === 'taierzhuang'),
    port = c.mode !== 'record' && c.terrain === 'port';
  const add = (x, z, w, d, type, h = 1) => blocks.push({ x, z, w, d, type, h });
  if (c.mode === 'record') {
    for (let k of [-1, 1]) add(k * 26, 0, 38, 98, 'gallery', 6);
  } else if (!sea) {
    if (river) {
      for (let i of [-1, 1]) add(i * 30, 0, 49, 9, 'water', 0);
    }
    if (port) add(40, 0, 19, 110, 'water', 0);
    for (let s of [-1, 1])
      for (let i of [-39, -23, -9, 10, 24, 39]) {
        if (c.id === 'sihang' && s < 0 && [-23, -9].includes(i)) continue;
        let x = (17 + rand() * 9) * s;
        if (s > 0 && port) x = 21;
        let type = town
          ? 'house'
          : hills
            ? 'rock'
            : rand() < 0.43
              ? 'house'
              : 'trees';
        add(
          x,
          i,
          7 + rand() * 4,
          7 + rand() * 2,
          type,
          type === 'house' ? 4 + Math.floor(rand() * 2) * 3 : 3 + rand() * 4,
        );
        if (!port || s < 0)
          add(
            s * (36 + rand() * 4),
            i,
            8,
            9,
            hills ? 'rock' : town ? 'house' : 'trees',
            6 + rand() * 5,
          );
      }
    if (c.id === 'sihang') add(-20, -13, 23.1, 11.9, 'warehouse', 9);
    for (let i of [-30, -14, 13, 32])
      for (let s of [-1, 1])
        add((8.8 + rand() * 3) * s, i + rand() * 3, 3.8, 1.15, 'bag', 0.89);
  }
  const truck = +c.date?.slice(0, 4) >= 1935;
  return decorate({ sea, blocks, river, port, hills, town, truck }, c);
}
function inside(x, z, b, r = 0.5) {
  return Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r;
}
export function clear(map, a, b, padding = 0) {
  // The segment and each expanded box separate along X, Z or the normal of
  // the segment. This test also handles exactly vertical or horizontal paths.
  const x = (a.x + b.x) / 2,
    z = (a.z + b.z) / 2;
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const sx = Math.abs(dx),
    sz = Math.abs(dz);
  const margin = padding ? padding - 1e-7 : 0;
  for (const o of map.blocks) {
    const rx = x - o.x,
      w = o.w / 2 + margin;
    if (Math.abs(rx) >= sx / 2 + w) continue;
    const rz = z - o.z,
      d = o.d / 2 + margin;
    if (
      Math.abs(rz) >= sz / 2 + d ||
      (!padding && o.h < 1.4) ||
      o.type === 'trees'
    )
      continue;
    if ((!sx && !sz) || Math.abs(dx * rz - dz * rx) < sx * d + sz * w)
      return false;
  }
  return true;
}
export function create(c, rule = 'story', difficulty = 1, pvp = false) {
  const m = rule === 'story' ? c.mode : rule,
    sea = c.terrain === 'sea',
    hold = m === 'hold' || m === 'tower';
  const s = {
    id: c.id,
    m,
    rule,
    difficulty,
    pvp,
    sea,
    reserve: [40, 40],
    rank: [0, 0],
    t: 0,
    units: [],
    next: 0,
    base: 100,
    supply: m === 'tower' ? 95 : 50,
    score: 0,
    defeated: 0,
    step: 0,
    shots: [],
    rounds: [],
    impacts: [],
    impactSerial: 0,
    serial: 0,
    wave: 0,
    spawn: 2,
    done: '',
    duration: m === 'tower' ? 90 : hold ? 60 : m === 'free' ? 110 : 135,
  };
  s.points =
    m === 'record'
      ? [
          { x: -4, z: 16 },
          { x: 3, z: -4 },
          { x: -3, z: -23 },
        ]
      : [{ x: 0, z: hold ? 16 : m === 'free' ? 0 : -26 }];
  if (c.id === 'sihang' && hold) s.points[0] = { x: -4, z: -10 };
  s.go = s.points[0];
  if (m === 'charge') {
    s.go.z = -24;
    s.duration = 90;
    s.spawn = 5.5;
    s.pvp = false;
    assaultGroup(s, 0, 30, 17.5);
    assaultGroup(s, 1, 26, -26);
    return s;
  }
  if (m === 'practice') {
    for (let i = -2; i <= 2; i++)
      spawn(s, 'target', 1, i * 1.94, 13 - Math.abs(i) * 3, 15);
    s.duration = 100;
    s.go = { x: 0, z: 13 };
  }
  if (m === 'escort') spawn(s, 'escort', 0, 0, 31, 155);
  if (m !== 'record' && m !== 'practice') {
    if (m !== 'free')
      for (let j of [-1, 1])
        spawn(
          s,
          'ally',
          0,
          sea ? j * 12 : j * 4,
          hold ? 11 : 23,
          sea ? 170 : 105,
        );
    if (m === 'free') {
      for (let j of [-1, 0, 1])
        for (let side of [0, 1])
          spawn(s, 'ally', side, j * (sea ? 13 : 4), (side ? -1 : 1) * 23, 130);
      if (!pvp) spawn(s, 'ally', 1, 0, -29, 145);
    }
    if (!hold && m !== 'free')
      for (let j of [-1, 0, 1]) spawn(s, 'foe', 1, j * 4, -19, 64);
  }
  return s;
}
function spawn(s, type, team, x, z, hp) {
  const a = {
    id: ++s.next,
    type,
    team,
    x,
    z,
    hp,
    max: hp,
    yaw: team ? Math.PI : 0,
    cool: 0.35,
    moving: false,
    ammo: 5,
  };
  s.units.push(a);
  return a;
}

// The central alley stays clear for the player. Staggered ranks and separate
// destinations keep the formation wide, even while approaching the river.
const lanes = [-8.6, -6.2, -4.25, -2.85, -1.35, 1.35, 2.85, 4.25, 6.2, 8.6];
function assaultGroup(s, team, count, start, map) {
  const dir = team ? -1 : 1;
  for (let i = 0; i < count; i++) {
    const lane = (i + (count < 10 ? Math.floor((10 - count) / 2) : 0)) % 10;
    const x = lanes[lane] + 0.19 * Math.sin(i * 23 + s.wave);
    const z =
      start +
      dir * (4.1 * Math.floor(i / 10) + Math.sin(i * 3.8 + s.wave) * 1.15);
    const a = spawn(s, team ? 'foe' : 'ally', team, x, z, team ? 63 : 82);
    a.lane = lane;
    a.assault = a.moving = true;
    a.cool = 0.15 + (a.id % 7) * 0.1;
    if (map) settle(map, a);
  }
}
function assaultReserves(s, map) {
  const team = s.wave % 2;
  const active = s.units.filter(
    (a) => a.assault && a.team === team && !a.user && a.hp > 0,
  ).length;
  const count = Math.min(10, (team ? 35 : 40) - active);
  if (count > 0) assaultGroup(s, team, count, team ? -41 : 39, map);
  s.wave++;
  s.spawn = s.wave < 3 ? 2.9 : 5.3;
}
function advanceAssault(a, target, map, dt) {
  const lane = lanes[a.lane];
  const approach = !a.team && map.river ? clamp((16 - a.z) / 10, 0, 1) : 0;
  const bridgeLane = clamp(lane, -4.4, 4.4);
  const x = lane + (bridgeLane - lane) * approach;
  const line = a.team ? -14 - (a.id % 5) * 1.3 : -9 + (a.id % 4) * 1.6;
  const z = target ? line : a.team ? -10 : -26;
  if (a.to) {
    walk(a, a.to, 5.1, dt, map);
    return;
  }
  if ((a.team ? a.z >= z : a.z <= z) || (target && dist(a, target) < 5.8))
    return;
  const speed = (a.team ? 1.62 : 4.65) + (a.id % 7) * 0.12;
  const dx = clamp(x - a.x, -1.9, 1.9);
  const dz = (a.team ? 1 : -1) * (target && !a.team ? 2.6 : speed);
  const ox = a.x,
    oz = a.z;
  const obstacle = move(a, dx * dt, dz * dt, map);
  if (obstacle && Math.abs(a.z - oz) < dt * 0.3) {
    const side = obstacle.x > a.x ? -1 : 1;
    move(a, side * dt * 2.5, 0, map);
  }
  a.moving = Math.hypot(a.x - ox, a.z - oz) > 1e-5;
  if (!target && a.moving) a.yaw = Math.atan2(a.x - ox, oz - a.z);
}
function chargeProgress(s) {
  const heroes = s.units.filter((a) => a.user && a.hp > 0);
  const advance = Math.max(0, ...heroes.map((a) => 30 - a.z));
  s.score = Math.max(
    s.score,
    Math.floor(advance) + Math.min(70, 2 * s.defeated),
  );
  if (s.score >= 100 || heroes.some((a) => dist(a, s.go) < 5.5)) {
    s.score = 100;
    s.done = 'win';
  } else if (s.t >= s.duration) s.done = 'lose';
}
export function players(s, ids) {
  s.units = s.units.filter((a) => !a.user || ids.includes(a.user));
  ids.forEach((id, i) => {
    if (s.units.some((a) => a.user === id)) return;
    const side =
      s.pvp &&
      s.units.filter((a) => a.user && !a.team).length >
        s.units.filter((a) => a.user && a.team).length
        ? 1
        : 0;
    const u = spawn(
      s,
      'hero',
      side,
      [0, -1, 1, -2][i] * (s.sea ? 11 : 2.2),
      side ? -31 : 30,
      s.sea ? 235 : 160,
    );
    u.user = id;
    if (s.m === 'charge') u.assault = true;
    u.cool = 0;
  });
}
// Half-width and half-length in the local frame. A turret may rotate independently.
const footprints = {
  dingyuan: [1.06, 5.1],
  cruiser: [0.89, 5.1],
  launch: [0.63, 3.01],
  truck: [1.24, 2.98],
  hago: [1.15, 2.26],
  tower: [1.1, 1.1],
  foot: [0.43, 0.43],
};
function body(map, a) {
  if (a.type === 'tower') return map.sea ? 'launch' : 'tower';
  if (a.vehicle) return a.vehicle;
  if (map.sea) return a.team ? 'cruiser' : 'dingyuan';
  if (a.type === 'tank') return 'hago';
  if (a.type === 'escort' && map.truck) return 'truck';
  return 'foot';
}
function frame(map, a, heading = a.heading ?? a.yaw ?? 0) {
  const name = body(map, a);
  const [w, d] = footprints[name] || footprints.foot;
  const c = w === d ? 1 : Math.cos(heading),
    s = w === d ? 0 : Math.sin(heading);
  const ex = Math.abs(w * c) + Math.abs(d * s);
  const ez = Math.abs(w * s) + Math.abs(d * c);
  return { w, d, c, s, ex, ez };
}

// Continuous separating-axis test. The two rectangles overlap only during the
// intersection of the four time intervals projected onto their local axes.
function sweepFootprint(hit, a, x, z, dx, dz, b, w, d, c, s) {
  const rx = x - b.x,
    rz = z - b.z;
  const cos = Math.abs(a.c * c + a.s * s),
    sin = Math.abs(a.c * s - a.s * c);
  let enter = -Infinity,
    leave = hit.f,
    nx = 0,
    nz = 0;
  let depth = Infinity,
    separating = false;
  function axis(u, v, radius) {
    const p = rx * u + rz * v,
      delta = dx * u + dz * v;
    const overlap = radius - Math.abs(p);
    if (overlap < depth) {
      depth = overlap;
      separating = p * delta >= 0;
    }
    if (Math.abs(delta) < 1e-10) return overlap > 1e-8;
    const sign = -Math.sign(delta);
    const start = (sign * radius - p) / delta;
    if (start > enter) {
      enter = start;
      nx = u * sign;
      nz = v * sign;
    }
    leave = Math.min(leave, (-sign * radius - p) / delta);
    return enter < leave;
  }
  if (
    !axis(c, s, w + a.w * cos + a.d * sin) ||
    !axis(-s, c, d + a.w * sin + a.d * cos)
  )
    return;
  if (
    sin > 1e-9 &&
    cos > 1e-9 &&
    (!axis(a.c, a.s, a.w + w * cos + d * sin) ||
      !axis(-a.s, a.c, a.d + w * sin + d * cos))
  )
    return;
  if (leave <= 1e-9 || enter >= hit.f) return;
  // Existing overlaps (e.g. an old save) may separate, but never move deeper.
  if (enter < -1e-8 && (dx || dz) && separating) return;
  hit.f = Math.max(0, enter);
  hit.nx = nx;
  hit.nz = nz;
  hit.blocker = b;
}
function traceMove(map, actor, a, x, z, dx, dz) {
  const hit = { f: 1 };
  const ex = a.ex + Math.abs(dx),
    ez = a.ez + Math.abs(dz);
  function solid(b) {
    if (b.solid === false || b.type === 'trees' || b.y > 2.8) return;
    const c = b.yaw ? Math.cos(b.yaw) : 1,
      s = b.yaw ? Math.sin(b.yaw) : 0;
    const w = b.w / 2,
      d = b.d / 2;
    if (
      Math.abs(x - b.x) > ex + Math.abs(w * c) + Math.abs(d * s) ||
      Math.abs(z - b.z) > ez + Math.abs(w * s) + Math.abs(d * c)
    )
      return;
    sweepFootprint(hit, a, x, z, dx, dz, b, w, d, c, s);
  }
  for (const b of map.blocks) solid(b);
  if (map.cover) for (const b of map.cover) solid(b);
  if (map.units)
    for (const b of map.units) {
      if (
        b === actor ||
        (actor.id != null && b.id === actor.id) ||
        b.hp <= 0 ||
        Math.abs(x - b.x) > ex + 5.3 ||
        Math.abs(z - b.z) > ez + 5.3
      )
        continue;
      const q = frame(map, b);
      if (Math.abs(x - b.x) <= ex + q.ex && Math.abs(z - b.z) <= ez + q.ez)
        sweepFootprint(hit, a, x, z, dx, dz, b, q.w, q.d, q.c, q.s);
    }
  return hit;
}
export function canPlace(map, a, x, z, heading) {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(z) ||
    Math.abs(x) > 44 ||
    Math.abs(z) > 47
  )
    return false;
  return traceMove(map, a, frame(map, a, heading), x, z, 0, 0).f === 1;
}
export function move(a, dx, dz, map) {
  const shape = frame(map, a);
  let blocker;
  for (let i = 0; i < 3 && dx * dx + dz * dz > 1e-14; i++) {
    dx = clamp(a.x + dx, -44, 44) - a.x;
    dz = clamp(a.z + dz, -47, 47) - a.z;
    const hit = traceMove(map, a, shape, a.x, a.z, dx, dz);
    a.x += dx * hit.f;
    a.z += dz * hit.f;
    if (hit.f === 1) break;
    blocker = hit.blocker;
    // Continue along the contact plane, testing the remaining motion again.
    const normal = dx * hit.nx + dz * hit.nz;
    dx = (dx - normal * hit.nx) * (1 - hit.f);
    dz = (dz - normal * hit.nz) * (1 - hit.f);
  }
  return blocker;
}
// Waypoints stay local to the simulation. They can be rebuilt after host migration.
const graphs = new WeakMap(),
  routes = new WeakMap();
function valid(map, p) {
  return (
    Math.abs(p.x) <= 44 &&
    Math.abs(p.z) <= 47 &&
    !map.blocks.some((b) => b.type !== 'trees' && inside(p.x, p.z, b, 0.43))
  );
}
function destination(map, to) {
  const p = { x: clamp(to.x, -44, 44), z: clamp(to.z, -47, 47) };
  if (valid(map, p)) return p;
  // A click on a facade or in the river selects the closest walkable edge.
  let best = null,
    minimum = Infinity;
  for (const b of map.blocks) {
    if (b.type === 'trees') continue;
    for (const side of [-1, 1]) {
      const x = b.x + side * (b.w / 2 + 0.55),
        z = b.z + side * (b.d / 2 + 0.55);
      for (const q of [
        { x, z: p.z },
        { x: p.x, z },
        { x, z },
      ]) {
        const d = dist(p, q);
        if (d < minimum && valid(map, q)) {
          best = q;
          minimum = d;
        }
      }
    }
  }
  return best || { x: 0, z: 0 };
}
function graph(map) {
  if (graphs.has(map)) return graphs.get(map);
  let nodes = [];
  for (const b of map.blocks)
    if (b.type !== 'trees') {
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          const p = {
            x: b.x + sx * (b.w / 2 + 0.51),
            z: b.z + sz * (b.d / 2 + 0.51),
            edges: [],
          };
          if (!valid(map, p)) continue;
          for (let i = 0; i < nodes.length; i++)
            if (clear(map, nodes[i], p, 0.43)) {
              const d = dist(nodes[i], p);
              nodes[i].edges.push([nodes.length, d]);
              p.edges.push([i, d]);
            }
          nodes.push(p);
        }
    }
  graphs.set(map, nodes);
  return nodes;
}
function route(map, a, g) {
  const nodes = graph(map),
    cost = nodes.map((p) => (clear(map, a, p, 0.43) ? dist(a, p) : Infinity));
  const prev = nodes.map(() => -1),
    closed = new Set(),
    path = [];
  const h = nodes.map((p) => dist(p, g));
  while (true) {
    let i = -1,
      best = Infinity;
    for (let j = 0; j < nodes.length; j++)
      if (!closed.has(j) && cost[j] + h[j] < best) {
        best = cost[j] + h[j];
        i = j;
      }
    if (i === -1) return [];
    if (clear(map, nodes[i], g, 0.43)) {
      while (i !== -1) {
        path.push(nodes[i]);
        i = prev[i];
      }
      return path;
    }
    closed.add(i);
    for (const [j, d] of nodes[i].edges)
      if (cost[i] + d < cost[j]) {
        cost[j] = cost[i] + d;
        prev[j] = i;
      }
  }
}
function walk(a, to, speed, dt, map) {
  if (!to) return;
  const goal = valid(map, to) ? to : destination(map, to);
  let q = goal;
  if (!clear(map, a, goal, 0.43)) {
    let cache = routes.get(a);
    if (
      !cache ||
      dist(cache.goal, goal) > 0.6 ||
      !cache.path.length ||
      !clear(map, a, cache.path.at(-1), 0.43)
    ) {
      cache = { goal, path: route(map, a, goal) };
      routes.set(a, cache);
    }
    q = cache.path.at(-1);
    if (!q) {
      a.to = null;
      return;
    }
    if (dist(a, q) < 0.001) {
      cache.path.pop();
      return;
    }
  } else routes.delete(a);
  let d = dist(a, q);
  if (d < 0.001) {
    if (to === a.to) a.to = null;
    return;
  }
  a.yaw = Math.atan2(q.x - a.x, a.z - q.z);
  const k = Math.min(1, (speed * dt) / d);
  if (body(map, a) !== 'foot') {
    a.heading ??= a.yaw;
    const delta = a.yaw - a.heading;
    const turn = clamp(
      Math.atan2(Math.sin(delta), Math.cos(delta)),
      -dt * 2.5,
      dt * 2.5,
    );
    const steps = Math.max(1, Math.ceil(Math.abs(turn) / 0.025));
    for (let i = 0; i < steps; i++) {
      const next = a.heading + turn / steps;
      if (!canPlace(map, a, a.x, a.z, next)) break;
      a.heading = next;
    }
  }
  const x = a.x,
    z = a.z,
    dx = (q.x - x) * k,
    dz = (q.z - z) * k;
  const obstacle = move(a, dx, dz, map);
  // Leave room for the convoy or another unit passing in the opposite direction.
  if (obstacle && d > 0.9 && Math.hypot(a.x - x, a.z - z) < k * d * 0.3) {
    const side = (obstacle.x - x) * dz - (obstacle.z - z) * dx > 0 ? 1 : -1;
    const step = k * d * 0.85;
    const sx = -side * dz * 0.85,
      sz = side * dx * 0.85;
    if (canPlace(map, a, a.x + sx, a.z + sz)) move(a, sx, sz, map);
    else if (step > 0) move(a, -sx, -sz, map);
  }
  a.moving = Math.abs(a.x - x) + Math.abs(a.z - z) > 1e-6;
}
const FALL = 9.81;
const previousVelocity = new WeakMap();

function weaponKey(a, sea) {
  if (a.type === 'tank' || a.vehicle === 'hago') return 'hago';
  if (a.vehicle === 'dingyuan') return 'krupp';
  if (a.vehicle === 'cruiser') return 'cruiser';
  if (Object.hasOwn(weapons, a.weapon)) return a.weapon;
  return sea ? (a.team ? 'cruiser' : 'krupp') : 'rifle';
}
function viewHeight(kind) {
  return kind === 'naval' ? 1.78 : kind === 'tank' ? 2.12 : 1.59;
}

function shoot(s, a, b, manual) {
  if (a.vehicle === 'truck' || a.type === 'parked' || a.reload > 0) return;
  const weapon = weaponKey(a, s.sea);
  const spec = weapons[weapon],
    { kind, speed } = spec;
  const gun = a.type === 'tower',
    tank = kind === 'tank';
  // Old saves and AI use the original single-shell cadence and difficulty curve.
  const selected = a.user && (a.weapon || a.vehicle);
  const barrels = selected ? spec.barrels : 1;
  if (selected) {
    a.ammo = Math.min(a.ammo ?? spec.capacity, spec.capacity);
    if (a.ammo <= 0) {
      a.cool = a.reload = spec.reload;
      return;
    }
    a.cool = spec.interval;
    if (--a.ammo === 0) a.cool = a.reload = spec.reload;
  } else {
    a.cool = a.user
      ? s.sea
        ? 1.22
        : 0.54
      : tank
        ? 2
        : gun
          ? 0.61
          : s.sea
            ? 2.6
            : 1.65 + (a.id % 4) * 0.22;
    if (a.user && !s.sea && --a.ammo <= 0) a.cool = a.reload = 2;
  }
  let damage = selected
    ? spec.damage
    : a.user
      ? s.sea
        ? 67
        : 43
      : gun
        ? 25
        : tank || s.sea
          ? 19
          : 12;
  if (a.assault && !a.user) {
    a.cool = 0.88 + (a.id % 9) * 0.066;
    damage = 7.5;
  }
  if (a.team && s.m !== 'free') damage *= s.difficulty * 0.82;
  if (s.m === 'free') damage *= 1 + s.rank[a.team] * 0.12;
  const y = manual
    ? viewHeight(kind)
    : s.sea
      ? gun
        ? 0.49
        : 0.84
      : tank
        ? 2
        : gun
          ? 3.21
          : 1.46;
  let yaw = a.yaw,
    pitch,
    X,
    Z;
  if (manual) {
    pitch = Number.isFinite(manual.pitch) ? clamp(manual.pitch, -1.5, 1.5) : 0;
    X = a.x + Math.sin(yaw) * speed * 0.24;
    Z = a.z - Math.cos(yaw) * speed * 0.24;
  } else {
    const prior = previousVelocity.get(b);
    const flight = dist(a, b) / speed;
    X = b.x + (prior?.x || 0) * flight;
    Z = b.z + (prior?.z || 0) * flight;
    const d = Math.hypot(X - a.x, Z - a.z);
    const Y = s.sea
      ? b.type === 'tower'
        ? 0.2
        : 0.37
      : b.type === 'tower'
        ? 2.6
        : 1.17;
    yaw = Math.atan2(X - a.x, a.z - Z);
    pitch = Math.atan2(
      Y - y + FALL * 0.5 * (d / speed) ** 2,
      Math.max(0.01, d),
    );
  }
  const key = ++s.serial,
    rand = dice(s.id + '/' + a.id + '/' + key);
  const spread = manual
    ? (manual.aim ? spec.aim : spec.spread) * (a.moving ? 1.7 : 1)
    : a.team && !s.pvp
      ? 0.007
      : 0.0028;
  const event = {
    key,
    a: a.id,
    team: a.team,
    kind,
    weapon,
    x: a.x,
    y,
    z: a.z,
    t: s.t,
  };
  for (let i = 0; i < barrels; i++) {
    const angle = rand() * 2 * Math.PI,
      radius = Math.sqrt(rand()) * spread;
    const az = yaw + Math.cos(angle) * radius,
      el = pitch + Math.sin(angle) * radius;
    const vx = Math.sin(az) * Math.cos(el) * speed,
      vy = Math.sin(el) * speed,
      vz = -Math.cos(az) * Math.cos(el) * speed;
    const offset = (i - (barrels - 1) / 2) * 0.36;
    if (!i) s.shots.push({ ...event, X, Z, yaw: az, pitch: el, barrels });
    s.rounds.push({
      ...event,
      x: a.x + offset * Math.cos(yaw),
      z: a.z + offset * Math.sin(yaw),
      vx,
      vy,
      vz,
      damage,
    });
  }
}

// Sweep one segment against a local box, retaining only the earliest impact.
// Subtracting the target displacement tests both paths in the same time interval.
function sweep(
  hit,
  p,
  path,
  x,
  y,
  z,
  halfW,
  halfH,
  halfD,
  surface,
  yaw = 0,
  unit = null,
  zone = '',
  moveX = 0,
  moveZ = 0,
) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  const rx = p.x - x,
    rz = p.z - z,
    dx = path.x - moveX,
    dz = path.z - moveZ;
  const pos = [rx * c + rz * s, p.y - y, rz * c - rx * s];
  const dir = [dx * c + dz * s, path.y, dz * c - dx * s];
  const bounds = [halfW, halfH, halfD];
  let enter = 0,
    exit = hit.f,
    axis = -1;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dir[i]) < 1e-9) {
      if (Math.abs(pos[i]) > bounds[i]) return;
      continue;
    }
    const t1 = (-bounds[i] - pos[i]) / dir[i],
      t2 = (bounds[i] - pos[i]) / dir[i];
    const lo = Math.min(t1, t2),
      hi = Math.max(t1, t2);
    if (lo > enter) {
      enter = lo;
      axis = i;
    }
    exit = Math.min(exit, hi);
    if (enter > exit) return;
  }
  if (enter >= hit.f) return;
  const sign = axis === -1 ? 1 : -Math.sign(dir[axis]);
  hit.f = enter;
  hit.surface = surface;
  hit.unit = unit;
  hit.zone = zone;
  hit.nx = sign * (axis === 0 ? c : axis === 2 ? -s : 0);
  hit.ny = axis === 1 || axis === -1 ? sign : 0;
  hit.nz = sign * (axis === 0 ? s : axis === 2 ? c : 0);
}

function sweepWorld(hit, p, path, map) {
  if (path.y < 0 && p.y + path.y <= 0.1) {
    const f = clamp(-p.y / path.y, 0, 1);
    const x = p.x + path.x * f,
      z = p.z + path.z * f;
    const water =
      map.sea ||
      map.blocks.some((b) => b.type === 'water' && inside(x, z, b, 0));
    const bridge = map.river && Math.abs(x) <= 5.5 && Math.abs(z) <= 5;
    const ground = water ? (map.sea ? 0 : 0.08) : bridge ? 0.1 : 0;
    if (p.y + path.y <= ground) {
      hit.f = clamp((ground - p.y) / path.y, 0, 1);
      hit.nx = hit.nz = 0;
      hit.ny = 1;
      hit.surface = water
        ? 'water'
        : bridge || (map.town && Math.abs(x) < 5.6)
          ? 'stone'
          : 'earth';
    }
  }
  for (const b of map.blocks) {
    if (b.type === 'trees' || b.type === 'water' || b.kind === 'rail') continue;
    const h = b.h + (b.type === 'house' ? 0.72 : 0);
    if (
      Math.min(p.y, p.y + path.y) > h ||
      Math.abs(p.x - b.x) > b.w / 2 + Math.abs(path.x) ||
      Math.abs(p.z - b.z) > b.d / 2 + Math.abs(path.z)
    )
      continue;
    const material =
      b.surface ||
      (b.type === 'bag' ? 'earth' : b.type === 'house' ? 'wood' : 'stone');
    sweep(hit, p, path, b.x, h / 2, b.z, b.w / 2, h / 2, b.d / 2, material);
  }
  if (map.cover)
    for (const b of map.cover)
      sweep(
        hit,
        p,
        path,
        b.x,
        (b.y || 0) + b.h * 0.5,
        b.z,
        b.w * 0.5,
        b.h * 0.5,
        b.d * 0.5,
        b.surface || 'stone',
        b.yaw,
      );
}

function sweepActor(hit, p, path, b, from, sea, truck) {
  const dx = b.x - from.x,
    dz = b.z - from.z,
    heading = b.heading ?? b.yaw;
  const part = (bottom, top, w, d, surface, zone = '', yaw = 0) => {
    sweep(
      hit,
      p,
      path,
      from.x,
      (bottom + top) / 2,
      from.z,
      w / 2,
      (top - bottom) / 2,
      d / 2,
      surface,
      yaw,
      b,
      zone,
      dx,
      dz,
    );
  };
  if (sea) {
    const k = b.type === 'tower' ? 0.59 : 1;
    const width =
      b.vehicle === 'cruiser' || (!b.vehicle && b.team) ? 1.5 : 1.86;
    part(0, 0.52 * k, width * k, 9.5 * k, 'metal', 'hull', heading);
    part(0.52 * k, 1.23 * k, 1.25 * k, 4.6 * k, 'metal', 'deck', heading);
    part(1.23 * k, 1.9 * k, 0.54 * k, 1.92 * k, 'metal', 'stack', heading);
  } else if (b.type === 'tank' || b.vehicle === 'hago') {
    part(0.12, 1.67, 2.13, 4.23, 'metal', 'hull', heading);
    part(1.67, 2.4, 1.36, 1.63, 'metal', 'turret', b.yaw);
  } else if ((b.type === 'escort' && truck) || b.vehicle === 'truck') {
    part(0.35, 2.64, 2.15, 5.46, 'metal', 'truck', heading);
  } else if (b.type === 'target') {
    part(0.82, 1.92, 1.04, 0.14, 'wood', 'target', heading);
  } else if (b.type === 'tower') {
    part(0, 3.95, 2.2, 2.2, 'wood', 'tower');
  } else {
    part(0.025, 0.89, 0.41, 0.36, 'body', 'legs');
    part(0.89, 1.46, 0.57, 0.43, 'body', 'torso');
    part(1.46, 1.76, 0.32, 0.32, 'body', 'head');
  }
}
export function muzzleBlocked(map, a, yaw = a.yaw, pitch = 0) {
  const p = {
    x: a.x,
    y: viewHeight(weapons[weaponKey(a, map.sea)].kind),
    z: a.z,
  };
  const reach = a.weapon === 'zb26' ? 1.5 : 1.32;
  const path = {
    x: Math.sin(yaw) * Math.cos(pitch) * reach,
    y: Math.sin(pitch) * reach,
    z: -Math.cos(yaw) * Math.cos(pitch) * reach,
  };
  const hit = { f: 1 };
  sweepWorld(hit, p, path, map);
  if (map.units)
    for (const b of map.units) {
      if (b === a || (a.id != null && b.id === a.id) || b.hp <= 0) continue;
      sweepActor(hit, p, path, b, b, map.sea, map.truck);
    }
  return clamp((1 - hit.f) * 1.65, 0, 1);
}
function wound(s, p, b, damage) {
  if (b.hp <= 0 || b.type === 'parked') return false;
  b.hp -= damage;
  if (b.hp > 0) return false;
  if (b.team) {
    s.defeated++;
    s.supply = Math.min(150, s.supply + 9);
  }
  if (s.m === 'free') {
    s.score += b.team ? 3 : -3;
    s.reserve[p.team] = Math.min(99, s.reserve[p.team] + 6);
  }
  b.dead = 5;
  return true;
}
function impact(s, p, hit, map) {
  const b = hit.unit,
    blast = weapons[p.weapon]?.blast || 0;
  const damage =
    p.damage * (hit.zone === 'head' ? 1.75 : hit.zone === 'legs' ? 0.76 : 1);
  let killed = !!b && wound(s, p, b, damage);
  const e = {
    key: ++s.impactSerial,
    shot: p.key,
    a: p.a,
    team: p.team,
    kind: p.kind,
    weapon: p.weapon,
    t: s.t,
    x: p.x,
    y: p.y,
    z: p.z,
    surface: hit.surface,
    nx: hit.nx,
    ny: hit.ny,
    nz: hit.nz,
    target: b?.type === 'parked' ? null : (b?.id ?? null),
    killed,
    zone: hit.zone || null,
  };
  if (blast) {
    const center = { x: p.x + hit.nx * 0.03, z: p.z + hit.nz * 0.03 };
    for (const u of s.units) {
      if (u.hp <= 0 || u.type === 'parked' || u.team === p.team || u === b)
        continue;
      const d = Math.hypot(u.x - p.x, u.z - p.z, (s.sea ? 0.54 : 1) - p.y);
      if (d >= blast || !clear(map, center, u)) continue;
      const dead = wound(s, p, u, p.damage * 0.68 * (1 - d / blast));
      if (!e.splash) e.splash = [];
      e.splash.push(u.id);
      if (dead) e.killed = true;
    }
  }
  s.impacts.push(e);
}
function fly(s, c, map, before, dt) {
  const truck = +c.date.slice(0, 4) >= 1935;
  const next = [];
  for (const p of s.rounds) {
    // New launches originate at this tick's end and must not be integrated twice.
    if (p.t === s.t) {
      next.push(p);
      continue;
    }
    const path = {
      x: p.vx * dt,
      y: p.vy * dt - FALL * dt * dt * 0.5,
      z: p.vz * dt,
    };
    const hit = { f: 1.0000001 };
    sweepWorld(hit, p, path, map);
    for (const b of s.units) {
      if (b.hp <= 0 || (b.team === p.team && b.type !== 'parked')) continue;
      const from = before[b.id] || b;
      if (
        Math.abs(p.x - from.x) > 6 + Math.abs(path.x) ||
        Math.abs(p.z - from.z) > 6 + Math.abs(path.z)
      )
        continue;
      sweepActor(hit, p, path, b, from, s.sea, truck);
    }
    const t = Math.min(hit.f, 1);
    p.x += path.x * t;
    p.y += path.y * t;
    p.z += path.z * t;
    p.vy -= FALL * dt * t;
    if (hit.f <= 1) impact(s, p, hit, map);
    else if (
      s.t - p.t < (weapons[p.weapon]?.lifetime ?? 2) &&
      Math.max(Math.abs(p.x), Math.abs(p.z)) < 130
    )
      next.push(p);
  }
  s.rounds = next;
  // Transient event histories share the network snapshot. Never grow without bound.
  if (s.impacts.length > 56) s.impacts.splice(0, s.impacts.length - 56);
  if (s.shots.length > 40) s.shots.splice(0, s.shots.length - 40);
}

// Ground vehicle and ship state lives with the authoritative player, not the local camera.
const placed = new WeakSet();
function settle(map, a) {
  if (a.hp <= 0) return false;
  a.heading ??= a.yaw;
  if (!a.vehicle && !map.sea && a.type !== 'tank' && a.type !== 'escort')
    delete a.heading;
  if (!canPlace(map, a, a.x, a.z, a.heading)) {
    let found = false;
    for (let r = 0.55; r < 27 && !found; r += 0.55) {
      for (let i = 0; i < 24; i++) {
        const x = a.x + r * Math.cos((i * Math.PI) / 12),
          z = a.z + r * Math.sin((i * Math.PI) / 12);
        if (canPlace(map, a, x, z, a.heading)) {
          a.x = x;
          a.z = z;
          found = true;
          break;
        }
      }
    }
    if (!found) return false;
  }
  placed.add(a);
  return true;
}
function equip(a, kit) {
  const fraction = a.hp / a.max;
  a.role = kit.role;
  a.gun = kit.gun;
  a.vehicle = kit.vehicle;
  a.weapon = primary(kit);
  a.max =
    { hago: 310, truck: 180, dingyuan: 235, cruiser: 190 }[a.vehicle] || 160;
  a.hp = Math.ceil(a.max * fraction);
  a.ammo = weapons[a.weapon]?.capacity || 0;
  a.cool = a.reload = a.drive = a.steer = a.blocked = 0;
  a.driver = a.vehicle === 'truck';
  a.bridge = false;
  a.heading = a.yaw;
  a.to = null;
  if (!a.vehicle) delete a.heading;
}
export function deploy(s, c, map, kit) {
  map.units = s.units;
  const issued = kitFor(c, kit, true);
  s.issued = issued;
  for (const a of s.units) if (a.user && !a.role) equip(a, issued);
  for (const a of s.units) if (!placed.has(a)) settle(map, a);
}
function switchStation(s, map, a, v) {
  if (v.seat && a.vehicle && a.vehicle !== 'truck') {
    a.bridge = false;
    a.driver = !a.driver;
    a.yaw = a.heading;
    a.to = null;
    return;
  }
  if (!v.enter) return;
  if (s.sea) {
    a.bridge = !a.bridge;
    a.driver = false;
    a.yaw = a.heading;
    a.to = null;
    a.drive = 0;
    return;
  }
  if (a.vehicle) {
    if (Math.abs(a.drive) > 0.8) {
      a.notice = '停车后再下车';
      return;
    }
    let h = a.heading;
    for (let side of [1, -1])
      for (let d of [0, 1.28, -1.28]) {
        const x = a.x + side * 2.08 * Math.cos(h) + d * Math.sin(h),
          z = a.z + side * 2.08 * Math.sin(h) - d * Math.cos(h);
        if (
          !canPlace(map, { type: 'hero', yaw: h, id: -1 }, x, z, h) ||
          !clear(map, a, { x, z }, 0.22)
        )
          continue;
        const veh = spawn(s, 'parked', a.team, a.x, a.z, a.max);
        Object.assign(veh, {
          hp: a.hp,
          vehicle: a.vehicle,
          heading: h,
          yaw: a.yaw,
          weapon: a.weapon,
          ammo: a.ammo,
          reload: a.reload,
          cool: a.cool,
        });
        placed.add(veh);
        const state = a.infantry || {
          hp: 160,
          ammo: weapons[a.gun]?.capacity || 5,
          reload: 0,
          cool: 0,
        };
        equip(a, { role: a.role, gun: a.gun, vehicle: '' });
        Object.assign(a, state, {
          x,
          z,
          disembarked: true,
          infantry: null,
          notice: '已下车',
          yaw: h,
        });
        return;
      }
    a.notice = '两侧空间不足';
    return;
  }
  const nearby = s.units
    .filter(
      (b) =>
        b.type === 'parked' &&
        b.hp > 0 &&
        dist(a, b) < 4.4 &&
        clear(map, a, b, 0.15),
    )
    .sort((x, y) => dist(a, x) - dist(a, y))[0];
  if (!nearby) {
    a.notice = '靠近停放的载具再上车';
    return;
  }
  a.infantry = { hp: a.hp, ammo: a.ammo, reload: a.reload, cool: a.cool };
  equip(a, { role: a.role, gun: a.gun, vehicle: nearby.vehicle });
  const { x, z, hp, heading, ammo, reload, cool } = nearby;
  Object.assign(a, {
    x,
    z,
    hp,
    heading,
    yaw: heading,
    ammo,
    reload,
    cool,
    driver: true,
    notice: '已进入驾驶席',
  });
  nearby.hp = 0;
  nearby.removed = true;
}
function drive(a, v, map, dt) {
  const ship = map.sea,
    truck = a.vehicle === 'truck',
    speed = ship ? (a.vehicle === 'dingyuan' ? 5.6 : 7.1) : truck ? 10.8 : 6.45;
  let t = clamp(Number(v.throttle) || 0, -1, 1),
    dir = clamp(Number(v.steer) || 0, -1, 1);
  if (a.bridge) t = dir = 0;
  let wanted = t * speed * (t < 0 ? 0.53 : 1),
    force = (t === 0 || a.drive * t < 0 ? 10 : ship ? 3 : 6.7) * dt;
  a.drive += clamp(wanted - a.drive, -force, force);
  a.steer += clamp(dir - a.steer, -6 * dt, 6 * dt);
  const angle =
    a.steer *
    dt *
    (ship ? 0.57 : truck ? 1.18 : 1.44) *
    (truck ? clamp(a.drive / 1.8, -1, 1) : 1);
  const steps = Math.ceil(Math.abs(angle) / 0.015);
  for (let i = 0; i < steps; i++) {
    const h = a.heading + angle / steps;
    if (!canPlace(map, a, a.x, a.z, h)) break;
    a.heading = h;
  }
  const startX = a.x,
    startZ = a.z;
  let obstacle = move(
    a,
    Math.sin(a.heading) * a.drive * dt,
    -Math.cos(a.heading) * a.drive * dt,
    map,
  );
  const d = Math.hypot(startX - a.x, startZ - a.z);
  if (obstacle && d < Math.abs(a.drive * dt) * 0.35) a.drive = 0;
  a.moving = d > 0.00001;
  a.to = null;
  if (a.driver || a.bridge) a.yaw = a.heading;
}
export function tick(s, c, map, inputs, dt) {
  if (s.done) return;
  s.t += dt;
  map.units = s.units;
  const rangeOnly = s.m === 'practice';
  for (const a of s.units) if (!placed.has(a) && a.hp > 0) settle(map, a);
  s.impacts = s.impacts.filter((e) => s.t - e.t < 1);
  const before = Object.create(null);
  for (const u of s.units) if (u.hp > 0) before[u.id] = { x: u.x, z: u.z };
  s.shots = s.shots.filter((b) => s.t - b.t < 0.58);
  let hold = ['hold', 'tower'].includes(s.m),
    free = s.m === 'free',
    charge = s.m === 'charge',
    record = s.m === 'record',
    g = s.go;
  if (charge && (s.spawn -= dt) <= 0 && s.duration - s.t > 8)
    assaultReserves(s, map);
  if (
    !charge &&
    !record &&
    !free &&
    !rangeOnly &&
    (s.spawn -= dt) <= 0 &&
    s.duration - s.t > 3
  ) {
    s.wave++;
    const teamSize = s.units.filter((u) => u.user).length;
    let amount = (s.sea ? 2 : hold ? 4 : 2) + Math.max(0, teamSize - 1);
    if (s.m === 'tower') amount += s.wave > 4 ? 2 : 1;
    for (let i = 0; i < amount; i++) {
      let tank =
        +c.date.slice(0, 4) >= 1937 && !s.sea && i === 0 && s.wave % 3 === 0;
      const spacing = Math.min(
        s.sea ? 19 : 3.5,
        (s.sea ? 77 : 18) / (amount - 1),
      );
      let a = spawn(
        s,
        tank ? 'tank' : 'foe',
        1,
        (i - (amount - 1) / 2) * spacing + Math.sin(s.wave * 4) * 1.6,
        -43 + (i % 2) * 5,
        tank ? 162 : s.sea ? 130 : 68,
      );
      settle(map, a);
      a.lane = a.x * 0.7;
    }
    s.spawn = s.m === 'tower' ? 8 : hold ? 9 : 16;
  }
  const alive = s.units.filter((a) => a.hp > 0);
  for (let a of s.units) {
    a.moving = false;
    if (a.removed || a.type === 'target') continue;
    if (a.hp <= 0) {
      if ((a.dead -= dt) <= 0 && (a.user || free)) {
        a.hp = a.max;
        a.x = ((a.id % 3) - 1) * (s.sea ? 11 : 3);
        a.z = a.team ? -38 : 36;
        a.to = null;
        a.cool = 0.5;
        a.ammo = weapons[a.weapon]?.capacity || 5;
        a.reload = 0;
        a.yaw = a.team ? Math.PI : 0;
        if (a.vehicle) {
          a.heading = a.yaw;
          a.drive = a.steer = 0;
        }
        a.dead = 0;
        settle(map, a);
        routes.delete(a);
      }
      continue;
    }
    a.cool -= dt;
    if (a.reload > 0 && (a.reload -= dt) <= 0) {
      a.ammo = weapons[a.weapon]?.capacity || 5;
      a.reload = 0;
    }
    if (a.type === 'parked') continue;
    if (a.type === 'escort') {
      if (alive.some((u) => u.user && u.hp > 0 && dist(a, u) < 13))
        walk(a, g, 2.5, dt, map);
      if (dist(a, g) < 2) s.done = 'win';
      continue;
    }
    let fire = true,
      manual = false,
      aim = null;
    if (a.user) {
      let v = inputs[a.user] || {};
      manual = !!v.fps;
      if (v.seq && a.seq !== v.seq) {
        a.notice = '';
        if (v.kit && a.role) {
          const next = kitFor(c, v.kit, true);
          if (next.vehicle === a.vehicle || (!a.vehicle && !next.vehicle)) {
            a.role = next.role;
            if (next.gun !== a.gun && !a.vehicle) {
              a.gun = next.gun;
              a.weapon = a.gun;
              a.ammo = 0;
              a.cool =
                a.reload =
                a.reloadDuration =
                  weapons[a.weapon]?.reload || 0;
            }
          } else if (
            !a.disembarked &&
            s.t < 12 &&
            s.m !== 'record' &&
            Math.abs(a.z) > 22
          ) {
            const prev = { ...a };
            equip(a, next);
            if (!settle(map, a)) {
              Object.assign(a, prev);
              a.notice = '部署位置不足';
            }
          } else a.notice = '请在任务准备时选择载具';
        }
        switchStation(s, map, a, v);
      }
      if (v.x || v.z || v.fire || v.to || v.build || v.focus) a.engaged = true;
      fire = manual ? !!v.fire : a.engaged;
      if (v.seq && v.seq !== a.seq) {
        a.seq = v.seq;
        if (v.to && Number.isFinite(v.to.x) && Number.isFinite(v.to.z)) {
          a.to = destination(map, v.to);
          if (v.order && !record)
            for (let u of alive)
              if (u.type === 'ally' && u.team === a.team) {
                u.to = destination(map, {
                  x:
                    a.to.x +
                    (charge
                      ? lanes[u.lane]
                      : (u.id % 2 ? 1 : -1) * (s.sea ? 8 : 2)),
                  z:
                    a.to.z +
                    (charge ? (Math.floor((u.id - 1) / 10) % 4) * 1.8 : 0),
                });
              }
        }
        if (
          free &&
          v.build &&
          s.reserve[a.team] >= 35 &&
          s.units.filter((b) => b.team === a.team && b.type === 'ally').length <
            6
        ) {
          s.reserve[a.team] -= 35;
          let u = spawn(
            s,
            'ally',
            a.team,
            ((s.next % 3) - 1) * (s.sea ? 10 : 3),
            a.team ? -33 : 33,
            s.sea ? 134 : 105,
          );
          settle(map, u);
          u.to = { x: a.x, z: a.z };
        }
        if (free && v.heal && s.reserve[a.team] >= 30 && s.rank[a.team] < 3) {
          s.reserve[a.team] -= 30;
          s.rank[a.team]++;
        }
        if (
          v.build &&
          !record &&
          !free &&
          !charge &&
          s.supply >= 30 &&
          !s.units.some((u) => u.hp > 0 && u.type === 'tower' && dist(u, a) < 4)
        ) {
          const tower = spawn(s, 'tower', 0, a.x, a.z, 125);
          if (settle(map, tower)) s.supply -= 30;
          else s.units.pop();
        }
        if (
          v.heal &&
          s.supply >= 18 &&
          !record &&
          !free &&
          (a.hp < a.max || s.base < 100)
        ) {
          a.hp = Math.min(a.max, a.hp + 70);
          s.base = Math.min(100, s.base + 20);
          s.supply -= 18;
        }
        const gun = weapons[a.weapon];
        if (
          v.reload &&
          !a.vehicle &&
          !record &&
          !a.reload &&
          a.ammo < (gun?.capacity || 5)
        ) {
          a.reloadDuration = a.reload = a.cool = gun ? gun.reload : 1.4;
        }
      }
      let x = Number.isFinite(v.x) ? clamp(v.x, -1, 1) : 0,
        z = Number.isFinite(v.z) ? clamp(v.z, -1, 1) : 0;
      const speed = s.sea ? 5.8 : v.sprint ? 9 : 6.2;
      if (a.vehicle && manual) {
        drive(a, v, map, dt);
      } else if (x || z) {
        let k = (dt * speed) / Math.max(1, Math.hypot(x, z));
        const startX = a.x,
          startZ = a.z;
        move(a, x * k, z * k, map);
        a.moving = !charge || Math.hypot(a.x - startX, a.z - startZ) > 1e-5;
        a.to = null;
        a.yaw = Math.atan2(x, -z);
      } else if (manual) a.to = null;
      else walk(a, a.to, speed, dt, map);
      if (manual && !a.driver && !a.bridge && Number.isFinite(v.yaw))
        a.yaw = v.yaw;
      if (!manual && a.vehicle) {
        a.drive = a.steer = 0;
      }
      if (
        (manual && a.vehicle && (a.driver || a.bridge)) ||
        a.vehicle === 'truck'
      )
        fire = false;
      a.blocked =
        manual && !s.sea && a.weapon && a.weapon !== 'truck'
          ? muzzleBlocked(map, a, a.yaw, Number.isFinite(v.pitch) ? v.pitch : 0)
          : 0;
      if (a.blocked > 0.05) fire = false;
      if (record && dist(a, g) < 3.1 && !s.done && s.go === g) {
        s.step++;
        if (s.step === 3) s.done = 'win';
        else s.go = s.points[s.step];
      }
      if (!manual && Number.isInteger(v.focus))
        aim = alive.find((b) => b.id === v.focus);
    }
    if (record || a.vehicle === 'truck') continue;
    let range =
      charge && !a.user
        ? 18.5
        : s.sea
          ? 46
          : a.type === 'tower'
            ? 32
            : a.user
              ? 39
              : a.type === 'tank'
                ? 27
                : a.type === 'ally'
                  ? 23
                  : 19;
    let best = Infinity,
      target = null;
    if (!manual)
      for (let b of alive) {
        if (a.team === b.team || b.hp <= 0 || b.type === 'parked') continue;
        const d = dist(a, b);
        if (d > range) continue;
        let score = b === aim ? -10 : d;
        if (charge && !a.user) score += (a.id * 11 + b.id * 17) % 9;
        if (score < best && clear(map, a, b)) {
          best = score;
          target = b;
        }
      }
    if (charge && !a.user) {
      advanceAssault(a, target, map, dt);
    } else if (!a.user && a.type !== 'tower') {
      let q = a.to || {
        x:
          hold && a.team && Math.abs(a.z - g.z) > 7 && !map.river
            ? a.lane
            : free
              ? ((a.id % 3) - 1) * 2
              : 0,
        z: g.z,
      };
      // Defenders occupy different positions inside the capture circle. Sending
      // all waves to its exact centre causes endless shuffling between bodies.
      const defending = a.team && !hold && !free && !s.sea && !a.to;
      if (defending) {
        q.x += ((a.id % 3) - 1) * 2.85;
        q.z += ((Math.floor(a.id / 3) % 4) - 1.5) * 2.4;
      }
      if (a.type === 'ally' && !free && !a.to) {
        let p = alive.find((b) => b.user && b.hp > 0 && b.team === a.team);
        q = hold
          ? { x: (a.id % 2 ? 1 : -1) * (s.sea ? 11 : 4), z: g.z - 8 }
          : p
            ? { x: p.x + (a.id % 2 ? 2 : -2), z: p.z - 2 }
            : g;
      }
      const inPosition = defending && dist(a, g) < 5.4 && dist(a, q) < 1.65;
      if (
        !inPosition &&
        (a.to ||
          !target ||
          (hold && a.team) ||
          free ||
          dist(a, target) > range * 0.74)
      )
        walk(
          a,
          q,
          a.type === 'tank' ? 2.25 : a.team && !free ? 3.15 : 4.45,
          dt,
          map,
        );
    }
    if (target && !manual) a.yaw = Math.atan2(target.x - a.x, a.z - target.z);
    if (fire && !a.reload && a.cool <= 0 && (target || manual)) {
      shoot(s, a, target, manual ? inputs[a.user] : null);
      if (a.reload) a.reloadDuration = a.reload;
    }
  }
  if (!record) {
    fly(s, c, map, before, dt);
    if (dt > 0)
      for (const u of s.units) {
        let previous = before[u.id];
        if (!previous || u.hp <= 0) {
          previousVelocity.delete(u);
          continue;
        }
        previousVelocity.set(u, {
          x: (u.x - previous.x) / dt,
          z: (u.z - previous.z) / dt,
        });
      }
  }
  s.units = s.units.filter(
    (a) =>
      !a.removed &&
      (a.hp > 0 ||
        a.user ||
        (free && a.type !== 'parked') ||
        a.type === 'escort' ||
        a.dead > 4.45),
  );
  if (rangeOnly) {
    if (s.defeated >= 5) s.done = 'win';
    else if (s.t >= s.duration) s.done = 'lose';
    return;
  }
  if (charge) {
    chargeProgress(s);
    return;
  }
  if (record) return;
  let near = alive.filter(
      (a) => a.hp > 0 && a.type !== 'parked' && dist(a, g) < (s.sea ? 9 : 6.5),
    ),
    blue = near.filter((a) => !a.team).length,
    red = near.length - blue;
  if (hold) {
    s.base = Math.max(0, s.base - red * dt * 4.3 * s.difficulty);
    if (s.base <= 0) s.done = 'lose';
    else if (s.t >= s.duration) s.done = 'win';
  } else if (s.m === 'capture') {
    s.score = clamp(s.score + dt * (blue > 0 && red === 0 ? 10 : -3), 0, 100);
    if (s.score >= 100) s.done = 'win';
  } else if (free) {
    s.score += Math.sign(blue - red) * dt * 2;
    for (let i = 0; i < 2; i++)
      s.reserve[i] = Math.min(
        99,
        s.reserve[i] + dt * ((i === 0 ? blue : red) > 0 ? 1.25 : 0.34),
      );
    if (
      !s.pvp &&
      Math.floor(s.t / 23) > s.rank[1] &&
      s.rank[1] < 3 &&
      s.reserve[1] >= 30
    ) {
      s.reserve[1] -= 30;
      s.rank[1]++;
    }
    if (Math.abs(s.score) >= 100 || s.t >= s.duration)
      s.done = s.score > 0 ? 'win' : 'lose';
  } else if (s.units[0].hp <= 0) s.done = 'lose';
  if (!s.done && s.t >= s.duration) s.done = 'lose';
}
