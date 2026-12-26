// Breakable props are assemblies of the very solids that become debris.
// Simulation units are the same as the combat plane. Y in rendering is height.
const Fracture = (() => {
  const { A, D, M, frame, pt, I, solid, unit, dot, cross } = Ink3;
  function build(g) {
    g.debris = [];
    g.craters = [];
    g.props = [];
    g.broken = 0;
    g.bounces = 0;
    g.p.smash = 0;
    const R = randomSeed(g.seed + 3667 * g.round + 1);
    function prop(x, y, type) {
      let yaw = R() * PI,
        parts = [],
        r = [23, 17, 15, 24][type],
        mass = [1, 3, 0.62, 1.1][type];
      const local = frame(I, [x, 0, y], yaw);
      function piece(x, h, z, a, b, c, col, kind = 'box', t = 0, mat = 3, rx = 0) {
        let q = frame(local, [x, h, z], 0, rx, t);
        parts.push({ p: q[3], rot: [yaw, rx, t], d: [a, b, c], kind, col, mat });
      }
      if (type === 0) {
        for (let k of [-1, 1]) {
          for (let j = -1; j < 2; j++) {
            piece(j * 10, 15, k * 15, 4.86, 14, 1.1, j + 1 ? 0xb5602e : 0x9b4729);
            piece(k * 15, 15, j * 10, 1, 14, 4.94, j ? 0xd88238 : 0xaf5025);
            if (k === 1) piece(j * 10, 30, 0, 4.85, 0.96, 15, 0xc77537);
          }
          for (let l of [2, 28]) {
            piece(0, l, k * 16, 16, 1.86, 1.6, 0x552921);
            piece(k * 16, l, 0, 1.67, 1.86, 15, 0x552921);
          }
          piece(0, 15, k * 17, 1.94, 18.5, 1.08, 0xf99e45, 'box', 0.81 * k);
          piece(k * 17, 15, 0, 1.04, 18, 1.74, 0xe1a058, 'box', 0, 3, -k * 0.81);
        }
      } else if (type === 1) {
        for (let [h, a, b, col] of [
          [3, 15, 3, 0x514c4c],
          [7.6, 11.6, 1.6, 0x81746b],
          [17, 6.8, 8.2, 0x79685b],
          [27, 12, 2.1, 0x514c4c],
          [35.2, 7, 6.8, 0xff9329],
          [44, 14.6, 2, 0x433b39],
          [48.4, 10, 2.7, 0x5b5753],
          [54, 4, 3.2, 0x715f4c],
        ]) {
          piece(0, h, 0, a, b, a, col, 'box', 0, h === 35.2 ? 2 : 4);
        }
        for (let i of [-1, 1]) for (let j of [-1, 1]) piece(i * 7.5, 35.3, j * 7.5, 1.22, 7, 1.22, 0x2d2524);
      } else if (type === 2) {
        for (let k = 0; k < 4; k++)
          for (let i = 0; i < 4 + (k % 2); i++) {
            let a = 1.57 * k;
            piece(cos(a) * 6, 7.6 + 15.4 * i, sin(a) * 6, 2.7, 7.5, 2.8, i % 2 ? 0x4e6f48 : 0x708450);
          }
        for (let i = 0; i < 2; i++) piece(0, 28 + i * 5, 9.6, 1.5, 9.3, 9.6, 0x953321, 'box', 1.57, 3, 1.57);
      } else {
        for (let k of [-1, 1]) {
          piece(k * 12, 22, 0, 2, 22, 2, 0x54271e);
          piece(k * 12, 2, 0, 4, 2, 11, 0x4c3529);
          for (let j = 0; j < 5; j++)
            piece(0, 18 + 7 * j, k * 2, 19, 3.49, 1.65, j % 2 ? 0xb54227 : 0xde703e);
          piece(0, 32, k * 4, 9, 9, 0.6, 0xfae4bd, 'box', PI / 4);
          piece(0, 32, k * 5, 4.7, 4.7, 0.8, 0xe7250b, 'box', PI / 4);
        }
      }
      g.props.push({ x, y, type, r, mass, parts, yaw, hp: 1 + Number(type === 1), hit: 0 });
    }
    for (let [x, y, type] of [
      [0, -134, 0],
      [96, -145, 1],
      [-135, -100, 2],
      [175, 51, 3],
      [-106, 121, 1],
      [-175, 95, 0],
    ])
      prop(x, y, type);
    for (let i = 0; i < 114; i++) {
      let x = (R() - 0.5) * 3100,
        y = (R() - 0.5) * 3100,
        p = { x, y };
      if (
        hypot(x, y) < 238 ||
        g.land.some((v) => dist(v, p) < v.size * 0.27) ||
        g.items.some((v) => dist(v, p) < 53) ||
        g.props.some((v) => dist(v, p) < 75)
      )
        continue;
      prop(x, y, i % 4);
    }
    for (let s of g.seals)
      for (let i = 0; i < 5; i++) {
        let p = at(s, (i * TAU) / 5, 182 + R() * 24);
        prop(p.x, p.y, i % 4);
      }
  }
  function shatter(o, a, strength) {
    const g = G;
    o.broken = true;
    g.broken++;
    const R = randomSeed(g.seed + g.broken * 7);
    for (let part of o.parts) {
      const [x, h, z] = part.p,
        r = part.d,
        ang = a + (R() - 0.5) * 1.9;
      const speed = ((0.36 + R() * 0.84) * strength) / sqrt(o.mass);
      const vel = [
        cos(ang) * speed + (x - o.x) * 5,
        76 + speed * (0.34 + R() * 0.68) + h,
        sin(ang) * speed + (z - o.y) * 5,
      ];
      const axis = cross(unit([x - o.x, h - 23, z - o.y]), unit(vel));
      const torque = axis.map((n) => n * 16 + (R() - 0.5) * 13);
      g.debris.push({
        ...part,
        p: part.p.slice(),
        rot: part.rot.slice(),
        w: [torque[1], torque[0], torque[2]],
        v: vel,
        age: 0,
        rad: clamp(Math.cbrt(r[0] * r[1] * r[2]), 1, 6),
        mass: o.mass,
        life: 3.8 + R() * 2.55,
        rest: false,
      });
    }
    if (g.debris.length > 410) g.debris.splice(0, g.debris.length - 410);
    spray(o, o.type === 2 ? jade : '#f2942b', 9, 149);
    wave(o, o.r * 2.34, '#e99423', 0.26);
    fx('burst', o, 0.33, { z: 25, r: 49, col: '#f38921' });
    if (g.broken % 3 === 1) makeOrb(o, 1);
    if (g.time - (g.debrisSound ?? -1) > 0.09) {
      playSound(o.mass > 2 ? 'hit' : 'splitWood', 0.73, o.mass > 2 ? 0.71 : 1.05);
      g.debrisSound = g.time;
      punch(3.6);
    }
  }
  function impact(pos, reach, a, speed, damage = 1, source = null) {
    for (const o of G.props) {
      if (o.broken || abs(o.x - pos.x) > o.r + reach || dist(o, pos) > o.r + reach) continue;
      if (source) {
        source.collided ??= new Set();
        if (source.collided.has(o)) continue;
        source.collided.add(o);
      }
      o.hp -= damage;
      o.hit = 0.18;
      if (o.hp <= 0) shatter(o, a ?? angle(pos, o), speed);
      else {
        spray(o, ink, 6, 85);
        playSound('hit', 0.4, 0.73);
      }
    }
  }
  // The host sends a contact, direction and seed, not a mesh every tick.
  // The broken lip has real height. Both the renderer and falling fragments
  // sample the same triangles, including their motion during hit stop.
  const stone = [
    [0x33212a, 0x654039, 0x9b6750, 0xc89672, 0xe8c39b, 0xffdfbc],
    [0x1c2d4a, 0x2c587e, 0x508ab1, 0x75b4d8, 0xb1e3ff, 0xe7ffff],
    [0x281a34, 0x503454, 0x855169, 0xad7172, 0xd79b83, 0xffc6a4],
    [0x152e31, 0x245349, 0x548374, 0x7fa590, 0xacc6a1, 0xdde4b7],
  ];
  const fields = new Map();
  const duration = 26,
    deflectTime = 1.95,
    speed = 1080,
    gravity = 659;
  const bias = (c, a) => sqrt(c.power) * (1 + 0.17 * cos(a - c.a));
  function fractureField(c) {
    const key = c.seed + '/' + c.x + '/' + c.y;
    if (fields.has(key)) return fields.get(key);
    const R = randomSeed(c.seed),
      vertices = [],
      faces = [],
      cracks = [];
    function point(a, r) {
      const q = at(c, a, r * bias(c, a));
      const lip = smooth(18, 48, r) * smooth(77, 54, r);
      const v = {
        ...q,
        a,
        t: r / speed,
        level: 0.2 * R() + lip * (0.6 + R() * 6.9),
        kick: lip * (72 + R() * 101),
        h: 0,
      };
      vertices.push(v);
      return v;
    }
    // Store the inverse of each planar triangle for cheap support queries.
    function plate(a, b, d) {
      const x = b.x - a.x,
        y = b.y - a.y,
        u = d.x - a.x,
        v = d.y - a.y;
      const area = x * v - y * u;
      if (area < 0) return plate(a, d, b);
      const ox = (a.x + b.x + d.x) / 3,
        oy = (a.y + b.y + d.y) / 3;
      const axes = [
        [a.x - ox, 0, a.y - oy],
        Ink3.Y,
        [(b.x - d.x) / sqrt(3), 0, (b.y - d.y) / sqrt(3)],
        [ox, 0, oy],
      ];
      faces.push({
        a,
        b,
        d,
        axes,
        x: x / area,
        y: y / area,
        u: u / area,
        v: v / area,
        sub: [1.003, 1, 1.003],
        scale: [1, 1, 1],
        gap: 0.04 + R() * 0.16,
        // Open the contact patch on the hit-stop frame itself.
        t: min(a.t, b.t, d.t) - 0.024,
        shade: clamp(round(((a.t + b.t + d.t) * speed) / 39 + R() * 2.6 - 1.8), 0, 5),
      });
    }
    function branch(q, a, n, w, t) {
      for (let j = 0; j < n; j++) {
        const d = 9 + R() * 20,
          end = at(q, a + (R() - 0.5) * 1.35, d);
        cracks.push({
          p: [q.x, 0.08, q.y],
          end: [end.x, 0.08, end.y],
          w: w * (1 - j / n),
          tip: j === n - 1,
          t,
          len: d / speed,
        });
        t += d / speed;
        q = end;
        if (j === 1 && n >= 4) branch(q, a + (R() > 0.5 ? 1 : -1) * 0.99, 2, w * 0.48, t);
      }
    }
    // Stitch irregular contours in angular order. Different vertex counts
    // prevent cracks from turning into perfectly straight spokes.
    let inner;
    const mid = (ring, i) => ring[i].a + (ring[i + 1]?.a ?? ring[0].a + TAU);
    for (const [n, base, range] of [
      [4, 7, 5],
      [9, 21, 11],
      [15, 41, 13],
      [20, 66, 19],
    ]) {
      const outer = Array.from({ length: n }, (_, i) =>
        point(c.a + (TAU * (i + R() * 0.51)) / n, base + R() * range),
      );
      if (!inner) {
        plate(outer[0], outer[1], outer[2]);
        plate(outer[2], outer[3], outer[0]);
      } else {
        let i = 0,
          j = 0;
        while (i < inner.length || j < n) {
          const a = inner[i % inner.length],
            b = outer[j % n];
          if (j === n || (i < inner.length && mid(inner, i) < mid(outer, j)))
            plate(a, b, inner[++i % inner.length]);
          else plate(a, b, outer[++j % n]);
        }
      }
      inner = outer;
    }
    for (const rim of inner) {
      if (R() < 0.63) branch(rim, rim.a, 3 + floor(R() * 4), 1.0 + R(), rim.t);
    }
    const field = { vertices, faces, cracks };
    if (fields.size >= 6) fields.delete(fields.keys().next().value);
    fields.set(key, field);
    return field;
  }
  function surfaceAt(g, c) {
    const field = fractureField(c);
    const age = g.time - c.t;
    if (field.age === age) return field;
    field.age = age;
    const feet = [];
    function foot(actor, z, r) {
      if (z < 28 && abs(actor.x - c.x) < 180 && abs(actor.y - c.y) < 180) feet.push({ actor, z, r });
    }
    for (const s of g.team || g.party || [g]) {
      foot(s.p, s.p.form.z, 21);
      foot(s.buddy, s.buddy.z, 15);
    }
    for (const f of g.foes) if (!f.flying && f.hp > 0) foot(f, f.juggle?.z || 0, f.r);
    for (const v of field.vertices) {
      const t = max(0, age - v.t);
      // Slabs hinge up from the blow. A planted foot pins the nearby lip.
      let h = v.level * smooth(0, 0.08, t) + max(0, t * (v.kick - 0.5 * gravity * t)) * sqrt(c.power);
      for (const { actor, z, r } of feet) {
        if (h > z) h = mix(z, h, smooth(r + 9, r + 31, dist(actor, v)));
      }
      v.h = 0.15 + h;
    }
    return field;
  }
  function floorAt(g, x, y) {
    let top = 0;
    for (const c of g.craters) {
      if (abs(c.x - x) > 132 || abs(c.y - y) > 132) continue;
      for (const f of surfaceAt(g, c).faces) {
        const dx = x - f.a.x,
          dy = y - f.a.y;
        const b = dx * f.v - dy * f.u,
          d = dy * f.x - dx * f.y;
        if (b < 0 || d < 0 || b + d > 1) continue;
        top = max(top, f.a.h * (1 - b - d) + f.b.h * b + f.d.h * d);
        break;
      }
    }
    return top;
  }
  function spread(g, c) {
    const radius = min(147, speed * (g.time - c.t));
    for (const o of g.props) {
      if (o.broken || abs(o.x - c.x) > radius * 1.6 + o.r) continue;
      const a = angle(c, o),
        d = (dist(c, o) - o.r) / bias(c, a);
      if (d <= radius) shatter(o, a, (338 - 1.12 * max(0, d)) * sqrt(c.power));
    }
  }
  function slam(g, f, power = 1, a = angle(g.p, f)) {
    power = clamp(power, 0.7, 1.6);
    const seed = (g.seed ^ Math.imul(65537, round(g.time * 1000)) ^ round(37 * f.x + 11 * f.y)) >>> 0;
    const c = { x: f.x, y: f.y, a, t: g.time, power, seed };
    g.craters = g.craters.filter((old) => dist(c, old) > 45).slice(-4);
    g.craters.push(c);
    playSound('quake', 0.95, 0.86 / sqrt(power));
    spread(g, c);
    const R = randomSeed(seed + 417),
      colors = stone[g.realm || 0];
    const count = round(38 * sqrt(power));
    for (let i = 0; i < count; i++) {
      const h = a + (TAU * (i + R())) / count,
        force = bias(c, h);
      const heavy = i % 4 === 0,
        hot = !heavy && i % 3 === 0;
      const r = (heavy ? 8 + R() * 6 : 1.2 + R() * 2.8) * sqrt(power);
      const d = [r, r * (heavy ? 0.26 : 0.69), r * (0.41 + R() * 0.6)];
      const q = at(c, h, (33 + R() * 21) * force);
      const launch = (heavy ? 0.72 : 1) * force,
        speed = (108 + R() * 215) * launch;
      const dir = h + (R() - 0.5) * 0.51;
      g.debris.push({
        p: [q.x, d[1], q.y],
        d,
        rot: [-h, 0, 0],
        kind: heavy ? 'slab' : hot ? 'chip' : 'rock',
        col: hot ? Realms.current().col : colors[floor(R() * colors.length)],
        mat: hot ? 2 : 4,
        v: [cos(dir) * speed, (154 + R() * 220) * launch, sin(dir) * speed],
        w: [(R() - 0.5) * 20, (R() - 0.5) * 23, (R() - 0.5) * 32],
        mass: heavy ? 2.2 : 0.65,
        rad: r * 0.78,
        age: 0,
        life: hot ? 1.1 + R() * 0.53 : 4.3 + R() * 3.3,
        rest: false,
      });
    }
    if (g.debris.length > 410) g.debris.splice(0, g.debris.length - 410);
  }
  function step(g, dt, extra = false) {
    const p = g.p;
    p.smash = max(0, p.smash - dt);
    if (p.pendingSmash && (p.pendingSmash.delay -= dt) <= 0) {
      const { a, act } = p.pendingSmash;
      p.pendingSmash = null;
      launch(p, a, 'blade', heroDamage() * 1.46 * Arms.force[p.weapon || 0], 840, 654, {
        r: 28,
        pierce: 3,
        smash: true,
        act,
      });
      if (!Ink3.enabled) fx('sweep', p, 0.32, { col: '#fc641b', dir: a, r: 115 });
      wave(p, 83, scarlet, 0.24);
      playSound('swish', 0.9, 0.72);
      punch(4);
      if (p.queueSpin) {
        p.queueSpin = false;
        Quill.twirl();
      }
    }
    if (p.dash > 0 && p.form.z < 31) impact(p, 35, p.dashDir, 315, 5);
    for (let o of g.props) {
      if (o.broken) continue;
      if (!extra) o.hit = max(0, o.hit - dt);
      if (p.form.z < [31, 57, 66, 46][o.type] && dist(o, p) < o.r + 12) shatter(o, angle(p, o), 132);
    }
    if (extra) return;
    settle(g, dt);
  }
  // Only active on the authoritative simulation during the ejection. Build
  // capsules lazily, once per rig per tick, when a nearby stone needs them.
  function bodyGrid(g) {
    const grid = new Map();
    function add(actor, reach, bones) {
      const entry = { actor, reach, bones };
      for (let x = floor((actor.x - reach) / 96); x <= floor((actor.x + reach) / 96); x++) {
        for (let y = floor((actor.y - reach) / 96); y <= floor((actor.y + reach) / 96); y++) {
          const key = x * 256 + y;
          if (!grid.has(key)) grid.set(key, []);
          grid.get(key).push(entry);
        }
      }
    }
    for (const { p, buddy } of g.team || [g]) {
      add(p, 60, () => Clash.hurtboxes(p));
      add(buddy, 36, () => {
        const center = [buddy.x, buddy.z + 13, buddy.y];
        return [[center, center, 15]];
      });
    }
    for (const f of g.foes) {
      if (f.hp <= 0 || f.flying || !g.craters.some((c) => abs(c.x - f.x) < 395 && abs(c.y - f.y) < 395))
        continue;
      add(f, 20 + 43 * Clash.scale(f), () => Clash.body(f, Team.target(f), Duel.motion(f)));
    }
    return grid;
  }
  function deflect(grid, s) {
    const { p, v } = s,
      group = grid.get(floor(p[0] / 96) * 256 + floor(p[2] / 96));
    if (!group) return;
    for (const entry of group) {
      if (abs(p[0] - entry.actor.x) > entry.reach || abs(p[2] - entry.actor.y) > entry.reach) continue;
      const bones = (entry.cached ??= entry.bones());
      for (const [a, b, r] of bones) {
        const radius = r + s.d[0] * 1.04;
        if (p[1] > max(a[1], b[1]) + radius || p[1] < min(a[1], b[1]) - radius) continue;
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          dz = b[2] - a[2];
        const t = clamp(
          ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy + (p[2] - a[2]) * dz) /
            max(0.0001, dx * dx + dy * dy + dz * dz),
        );
        const x = p[0] - a[0] - dx * t,
          y = p[1] - a[1] - dy * t,
          z = p[2] - a[2] - dz * t;
        const d2 = x * x + y * y + z * z;
        if (d2 >= radius * radius || d2 < 0.0001) continue;
        const len = sqrt(d2),
          normal = [x / len, y / len, z / len];
        const impulse = -1.26 * min(0, dot(v, normal));
        for (let k = 0; k < 3; k++) {
          p[k] += normal[k] * (radius - len);
          v[k] += normal[k] * impulse;
        }
      }
    }
  }
  function settle(g, dt) {
    if (g.craters.length) {
      g.craters = g.craters.filter((c) => g.time - c.t < duration);
      for (const c of g.craters) if (g.time - c.t < 147 / speed + dt) spread(g, c);
    }
    const grid = new Map();
    const bodies = g.craters.some((c) => g.time - c.t < deflectTime) && g.debris.length ? bodyGrid(g) : null;
    for (let s of g.debris) {
      s.age += dt;
      if (s.rest) {
        if (g.craters.length) s.p[1] = floorAt(g, s.p[0], s.p[2]) + min(...s.d);
        continue;
      }
      const { p, v, w, rot, d } = s;
      v[1] -= gravity * dt;
      for (let i = 0; i < 3; i++) {
        p[i] += v[i] * dt;
        rot[i] += w[i] * dt;
        w[i] *= 1 - 0.8 * dt;
      }
      if (bodies && s.age < deflectTime && s.kind !== 'box') deflect(bodies, s);
      // OBB support distance gives first corner contact, even on a long tumbling stave.
      const axes = frame(I, p, ...rot);
      const elevation = p[1] < 54 && g.craters.length ? floorAt(g, p[0], p[2]) : 0;
      const x = axes[0][1] * d[0],
        z = axes[2][1] * d[2];
      const support = s.kind === 'slab' ? max(-x, 0.5 * x + sqrt(0.75) * abs(z)) : abs(x) + abs(z);
      const bottom = elevation + abs(axes[1][1]) * d[1] + support;
      if (p[1] < bottom) {
        p[1] = bottom;
        if (v[1] < -18) {
          g.bounces++;
          v[1] *= -(s.mass > 1.5 ? 0.26 : 0.42);
          w[1] -= v[2] * 0.018;
          w[2] += v[0] * 0.018;
        } else v[1] = 0;
        const friction = Math.exp(-dt * 14);
        v[0] *= friction;
        v[2] *= friction;
        for (let i = 0; i < 3; i++) w[i] *= friction;
        if (dot(v, v) < 38 && dot(w, w) < 0.84) {
          const narrow = d.indexOf(min(...d));
          rot[1] = narrow === 2 ? PI * 0.5 : 0;
          rot[2] = narrow === 0 ? PI * 0.5 : 0;
          p[1] = elevation + d[narrow];
          s.rest = true;
        }
      }
      if (s.age < 1.9) {
        let code = (floor(p[0] / 12) * 500 + floor(p[2] / 12)) * 500 + floor(p[1] / 12),
          other = grid.get(code);
        if (other) {
          const r = D(p, other.p),
            len = hypot(...r);
          if (len > 0.001 && len < s.rad + other.rad) {
            const n = M(r, 1 / len),
              speed = dot(D(v, other.v), n);
            if (speed < 0) {
              const impulse = (-1.28 * speed) / (1 / s.mass + 1 / other.mass);
              for (let k = 0; k < 3; k++) {
                v[k] += (n[k] * impulse) / s.mass;
                other.v[k] -= (n[k] * impulse) / other.mass;
              }
            }
          }
        }
        grid.set(code, s);
      }
    }
    g.debris = g.debris.filter((s) => s.age < s.life);
  }
  function drawImpact(g, c) {
    const q = Ink3.scope([c.x, 0, c.y]),
      margin = 300 * q.k;
    if (
      q.den < -250 ||
      q.den > 1620 ||
      q.x < -margin ||
      q.x > W + margin ||
      q.y < -margin ||
      q.y > H + margin
    )
      return;
    const { faces, cracks, age } = surfaceAt(g, c),
      colors = stone[g.realm || 0];
    const strength = smooth(duration, duration - 1.7, age);
    const heat = smooth(0.84, 0.16, age),
      accent = Realms.current().col;
    const channel = (n) => round(mix((0x25181e >> n) & 255, (accent >> n) & 255, heat));
    const seam = (channel(16) << 16) | (channel(8) << 8) | channel(0);
    for (const f of faces) {
      const t = age - f.t;
      if (t < 0) continue;
      Ink3.fade = strength * smooth(-0.014, 0.037, t);
      const { a, b, d, axes, scale } = f;
      // The top vertices of the unit prism are (1,0), (-.5,±√3/2).
      // Changing three Y entries of the frame fits their displaced heights.
      axes[0][1] = axes[2][1] = 0;
      axes[3][1] = 0.064;
      Ink3.emit('slab', axes, f.sub, seam, 2, 0, 0);
      const h = (a.h + b.h + d.h) / 3;
      axes[0][1] = a.h - h;
      axes[2][1] = (b.h - d.h) / sqrt(3);
      axes[3][1] = h;
      scale[0] = scale[2] = 1 - f.gap * (1 + 0.63 * heat);
      scale[1] = max(a.h, b.h, d.h) + 0.1;
      Ink3.emit('slab', axes, scale, colors[f.shade], 4, 0, 0);
    }
    Ink3.fade = strength;
    for (const r of cracks) {
      const growth = clamp((age - r.t) / r.len);
      if (growth <= 0) continue;
      const end = growth >= 1 ? r.end : Ink3.blend(r.p, r.end, growth);
      Ink3.stick(I, r.p, end, 0.064, seam, 2, 0, r.tip ? 'tip' : 'rod', r.w, Ink3.Y);
    }
    Ink3.fade = 1;
  }
  function draw(g) {
    for (const c of g.craters) drawImpact(g, c);
    for (let o of g.props) {
      if (o.broken) continue;
      let q = Ink3.scope([o.x, 28, o.y]);
      if (
        q.den < 8 ||
        q.den > 1520 ||
        q.x < -q.k * 30 ||
        q.x > W + q.k * 30 ||
        q.y < -q.k * 46 ||
        q.y > H + q.k * 46
      )
        continue;
      if (eye.v > 0.8 && q.den < 52) Ink3.fade = smooth(21, 52, q.den);
      for (let s of o.parts) solid(I, s.kind, s.p, s.d, o.hit > 0.1 ? 0xffb434 : s.col, s.mat, 0.19, s.rot);
      Ink3.fade = 1;
    }
    for (let s of g.debris) {
      const q = Ink3.scope(s.p);
      if (q.den < 17 || q.den > 1630 || q.x < -150 || q.x > W + 150) continue;
      const scale = smooth(0, 0.75, s.life - s.age);
      Ink3.fade = smooth(18, 77, q.den);
      if (s.kind === 'slab') {
        const axes = frame(I, s.p, ...s.rot),
          d = M(s.d, scale);
        axes[3] = A(s.p, M(axes[1], d[1]));
        d[1] *= 2;
        Ink3.emit('slab', axes, d, s.col, s.mat, 0.12);
      } else solid(I, s.kind, s.p, M(s.d, scale), s.col, s.mat, 0.11, s.rot);
      Ink3.fade = 1;
    }
  }
  // Aimed, short-cooldown heavy brushstroke, also useful without an enemy lock.
  function strike(target = null) {
    if (Net.action('strike', target)) return;
    if(playing() && (Paired.input(G,G.p,'strike') || (G.p.block.held && !G.p.block.opening && Paired.begin(G,G.p)))) return;
    if (Silk.follow('weapon')) return;
    if (playing() && G.boss?.bind && dist(G.p, G.boss) < 264 && BossBind.request(G, G.p)) return;
    if (!playing() || G.p.airAction || Acro.counter(false) || Duel.counter() || G.p.smash > 0) return;
    if (Crossing.answer(G, G.p)) return;
    Duel.resetHold(G.p);
    const p = G.p,
      a = G.paper
        ? Doodle.aim(target)
        : G.lock?.hp > 0
          ? angle(p, G.lock)
          : G.view > 0.5
            ? G.yaw - PI / 2
            : (target ?? p.aim);
    if (p.spin > 0 || p.dash > 0) {
      p.queueHeavy = a;
      return;
    }
    if (p.form.z > 16) {
      p.form.dive = true;
      p.form.vz = min(-294, p.form.vz);
    }
    Technique.clear(p);
    p.smash = 0.74;
    const act = Technique.create(
      p.weapon === 2 ? 'thrust' : p.weapon === 1 ? 'sweep' : p.weapon === 3 ? 'short' : 'heavy',
      1,
      a,
      p.heading,
    );
    act.damage = 1.46;
    act.heavy = true;
    Technique.commit(p, act, 0.46 * Arms.speed[p.weapon || 0]);
    p.aim = a;
    if (G.paper) p.face = cos(a) >= 0 ? 1 : -1;
    p.fire = max(p.swingTime, p.fire);
    p.pendingSmash = { a, act, delay: p.swingTime * act.hit };
  }
  return { build, step, settle, draw, impact, strike, slam };
})();
