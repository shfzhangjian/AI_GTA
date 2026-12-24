// Silk catches a piece of the shaft, not the centre of an enemy.
// Everything through release is authoritative on the simulation clock.
const Silk = (() => {
  const { A, D, M, pt, blend, frame, I, unit, dot, bend } = Ink3;
  const release = 0.435,
    snap = (v) => ({ x: v[0], z: v[1], y: v[2] });
  const owner = (g, id) => (g.team ? g.team.find((s) => s.id === id)?.p : g.p);
  const armed = (f) =>
    f.hp > 0 && f.arm && f.kind !== 'boss' && !f.rite && !f.juggle && !f.flying && !f.ward && !(f.cold > 0);
  const find = (g, s) => g.foes.find((f) => f.uid === s.uid && f.hp > 0);
  const incoming = (f) => armed(f) && f.art && !f.art.sent && ['staff', 'thrust'].includes(f.art.kind);
  const basis = (p) => frame(I, [p.x, p.form.z, p.y], PI / 2 - p.heading, 0, 0, 1.08);
  const local = (r, v) => [0, 1, 2].map((k) => dot(r[k], D(v, r[3])) / dot(r[k], r[k]));
  const radial = (p, a, d, h) => [p.x + cos(a) * d, h, p.y + sin(a) * d];
  const anchor = (f, s) => {
    // Clients may interpolate the pair after a packet. Use the loose
    // weapon in the wearer's moving frame, never the opponent's empty hand.
    if (s.releasedPole) {
      const p = G.party?.find((seat) => seat.id === f.snare?.pid)?.p || owner(G, f.snare?.pid);
      if (p) Seize.anchor(p, s);
      return;
    }
    const [a, b] = Snared.shaft(f, Duel.motion(f));
    s.axis = unit(D(b, a));
    s.anchor = blend(a, b, s.grip);
  };
  const repeated = (x) => x === 'weapon' || x === 'kick' || x === 'palm';
  function follow(kind) {
    const s = G?.p.silk;
    if (!s || !playing()) return false;
    if (s.bossBind || s.kind === 'throw' || s.kind === 'seize') return true;
    if (kind === 'seize') {
      s.queue = ['seize'];
      return true;
    }
    if (s.queue[0] === 'seize') return true;
    // Queue up to three distinct blows per bind. I immediately closes the
    // queue, so a second tap is also a reliable way to request a quick throw.
    if (kind === 'throw') s.queue = ['throw'];
    else if (
      s.queue.at(-1) !== 'throw' &&
      s.chain + s.queue.length < 3 &&
      (s.queue.at(-1) || s.kind) !== kind
    )
      s.queue.push(kind);
    return true;
  }
  function start(g, p, dir, side) {
    const s = (p.silk = {
      kind: 'parry',
      dir,
      side,
      uid: 0,
      t: 0,
      duration: 0.86,
      queue: [],
      serial: (p.silkCount || 0) + 1,
      chain: 0,
      hits: 0,
      damage: 0,
      tension: 0,
      start: p.heading,
      grip: 0.6,
      axis: [sin(dir), 0, -cos(dir)],
      anchor: radial(p, dir, 26, 36),
    });
    p.silkCount = s.serial;
    p.cloak = true;
    p.mantle = null;
    p.airAction = { silk: true, dir, t: 0 };
    p.calm = p.watch = p.walk = 0;
    p.sector = null;
    p.fire = 0.23;
    p.pendingSmash = p.salute = p.reveal = null;
    p.queueKick = p.queueSpin = false;
    p.queueHeavy = null;
    p.hemCD = 2.35;
    Technique.clear(p);
    Duel.resetHold(p);
    if (!g.team) g.showcase = null;
    return s;
  }
  function brace(g, p) {
    if (
      p.hemCD > 0 ||
      p.spin ||
      p.dash ||
      p.acro ||
      p.airAction ||
      p.form.age >= 0 ||
      p.form.z > 1 ||
      p.block.broken > 0 ||
      p.pendingSmash
    )
      return false;
    const held = Duel.active(p),
      forward = held ? p.block.dir : p.heading;
    const target = g.foes
      .filter(
        (f) =>
          f.hp > 0 &&
          f.art &&
          !f.art.sent &&
          !f.flying &&
          !f.juggle &&
          !f.rite &&
          f.art.kind !== 'wheel' &&
          dist(f, p) < 170 &&
          (!f.pursuit || f.pursuit === p.pid) &&
          abs(wrap(angle(p, f) - forward)) < (held ? 1.42 : 1.96),
      )
      .sort((a, b) => a.art.wind - a.art.t - b.art.wind + b.art.t)[0];
    if (!held && !target) return false;
    const dir = target ? angle(p, target) : forward;
    const s = start(g, p, dir, target?.art.sign || p.lastHem || 1);
    s.uid = target?.uid || 0;
    playSound('swish', 0.52, 0.79);
    return true;
  }
  function flash(g, p, v, kind, scale = 1) {
    const pos = snap(v),
      s = p.silk,
      kick = kind === 'kick',
      w = kind === 'weapon';
    const colors = ['#37efde', '#ffb228', '#ff5638', '#bb86ff'];
    const hue = w ? colors[p.weapon] : kick ? '#ff622a' : gold;
    fx('spark', pos, 0.212, { z: pos.z, col: hue, r: (kick ? 28 : 21) * scale });
    spray(pos, hue, kick ? 13 : 9, 171 * scale, pos.z);
    const hold =
      kind === 'catch'
        ? s.perfect
          ? 0.078
          : 0.049
        : kick
          ? 0.064
          : w
            ? [0.055, 0.079, 0.047, 0.034][p.weapon]
            : 0.039;
    g.contact = {
      pid: p.pid,
      start: g.time,
      strength: 3.8 * scale,
      heading: p.heading,
      kind: kick ? 'push' : kind,
      sign: s.side,
    };
    g.hitStop = max(g.hitStop, hold);
    punch(scale * (w ? 5.6 : 4.3));
    playSound(
      kick ? 'landKick' : w ? ['splat', 'splitWood', 'ping', 'crack'][p.weapon] : 'hit',
      0.89,
      kick ? 0.84 : w ? [0.89, 0.83, 1.24, 1.22][p.weapon] : 0.93,
    );
  }
  function bind(g, p, f, near, counter, startingPose) {
    const dir = angle(p, f),
      shaft = Snared.shaft(f, startingPose);
    const previous = p.mantle ? Cloak.pose(p) : pose(p),
      spin = p.mantle;
    const sweep = spin && Cloak.hem(p);
    const s = p.silk || start(g, p, dir, spin?.side || 1);
    if (sweep) s.sweep = sweep;
    const was = s.t;
    s.uid = f.uid;
    s.kind = 'catch';
    s.duration = 0.46;
    s.t = 0;
    s.from = previous;
    s.motion = previous;
    s.start = p.heading;
    s.dir = dir;
    s.radius = dist(p, f);
    s.original = s.radius;
    s.grip = near.v;
    s.anchor = near.y;
    s.axis = unit(D(shaft[1], shaft[0]));
    s.tension0 = counter ? s.tension : 0;
    s.perfect = counter && was < 0.33;
    s.counter = counter;
    s.momentum = counter ? clamp((f.art?.stride || 0) / 20 + 0.52) : 0.21;
    const heading = Clash.facing(f, p);
    s.enemyHeading = heading;
    f.snare = {
      pid: p.pid,
      kind: s.kind,
      t: 0,
      duration: s.duration,
      dir,
      side: s.side,
      from: Snared.capture(f, startingPose),
      release,
    };
    f.juggle = { silk: true, z: 0 };
    f.art = f.defense = f.follow = f.returnMove = f.repel = f.reaction = null;
    f.stun = f.walk = f.cast = f.knock = f.hurt = 0;
    f.heading = heading;
    p.airAction.dir = dir;
    p.lastActionAt = g.time;
    p.hemCD = 3.2;
    p.lastHem = s.side;
    if (counter) {
      p.block.blocks++;
      p.block.perfect = s.perfect;
      if (s.perfect) p.block.parries++;
      fx('parry', snap(near.y), 0.32, { dir, z: near.y[1], col: gold, broken: false, perfect: s.perfect });
      charge(s.perfect ? 13 : 7);
    }
    flash(g, p, near.y, 'catch', 1.1);
    playSound('ping', 0.86, s.perfect ? 1.3 : 1.09);
    g.slow = max(g.slow, counter ? 0.32 : 0.19);
    return true;
  }
  // The leading corner of a free sweep can pick up a resting weapon too.
  function hook(g, p, f, lines) {
    if (f === g.boss) return BossBind.hook(g, p, f, lines);
    if (!armed(f) || dist(p, f) > 143 || f.art?.kind === 'leap') return false;
    const initial = Duel.motion(f),
      [a, b] = Snared.shaft(f, initial);
    let best;
    for (const [x, y] of lines) {
      const q = Clash.nearest(x, y, a, b);
      if (
        q.gap > 3.5 + 2.6 * Clash.scale(f) ||
        q.v < 0.045 ||
        q.v > 0.984 ||
        hypot(q.y[0] - p.x, q.y[2] - p.y) < 22
      )
        continue;
      if (!best || q.gap < best.gap) best = q;
    }
    return best ? bind(g, p, f, best, false, initial) : false;
  }
  // A braced cloak has a finite front edge. Test the advancing weapon
  // after the enemy lunge, before that same attack can hit the body.
  function intercept(g, p, f) {
    const s = p.silk;
    if (
      !s ||
      s.kind !== 'parry' ||
      f.art?.sent ||
      s.tension < 0.62 ||
      f.art.wind - f.art.t > 0.205 ||
      abs(wrap(angle(p, f) - s.dir)) > 1.15 ||
      dist(f, p) > 165
    )
      return false;
    if (f === g.boss && BossBind.intercept(g, p, f, s)) return true;
    if (!incoming(f)) {
      // A fist or an anchored boss weapon can be turned aside. It cannot
      // supply a free shaft to take hold of. Pass a real contact to Duel.
      const action = f.art;
      if (action.kind === 'wheel' || action.wind - action.t > 0.084) return false;
      const motion = Duel.motion(f),
        body = Clash.body(f, p, motion);
      const segments = motion.leg ? [body[motion.s === 1 ? 4 : 2]] : body.slice(-2);
      if (f.arm && ['staff', 'thrust'].includes(action.kind))
        segments.push([...Snared.shaft(f, motion), 3 * Clash.scale(f)]);
      const bar = M(s.axis, 17);
      const q = nearest([D(s.anchor, bar), A(s.anchor, bar), 8.25], segments);
      if (q.d > 0) return false;
      const b = p.block;
      end(p);
      b.dir = s.dir;
      b.brace = 0.19;
      b.precise = b.cool <= 0 || s.t < 0.31;
      b.age = max(0, s.t - 0.094);
      b.raise = 1;
      b.recent = 0;
      const ok = Duel.defend(f, null, f.power, snap(q.v));
      if (ok) {
        action.blocked = action.sent = true;
        b.held = false;
        return true;
      }
      return false;
    }
    const m = Duel.motion(f),
      [a, b] = Snared.shaft(f, m);
    const c = s.anchor,
      d = M(s.axis, 17 * s.tension);
    let best;
    for (let i = -2; i <= 2; i++) {
      const o = A(c, [0, i * 5, 0]);
      const q = Clash.nearest(D(o, d), A(o, d), a, b);
      if (q.gap <= 3.05 + Clash.scale(f) * 2.7 && q.v > 0.22 && (!best || q.gap < best.gap)) best = q;
    }
    return best ? bind(g, p, f, best, true, m) : false;
  }
  function end(p) {
    if (!p) return;
    p.silk = null;
    if (p.airAction?.silk) p.airAction = null;
    p.fire = 0.23;
    p.calm = -0.08;
  }
  function next(g, p, f, s) {
    const kind =
      s.queue.shift() ||
      (s.counter && s.chain === 0
        ? 'palm'
        : s.counter && s.chain === 1 && s.kind === 'palm'
          ? 'weapon'
          : 'throw');
    s.from = pose(p);
    delete s.sweep;
    f.snare.from = Snared.pose(f);
    s.t = 0;
    s.radius = dist(p, f);
    s.dir = angle(p, f);
    s.kind = kind;
    s.landed = false;
    s.swing = false;
    s.duration =
      kind === 'throw'
        ? 0.824
        : kind === 'palm'
          ? 0.423
          : kind === 'kick'
            ? 0.554
            : [0.57, 0.61, 0.513, 0.397][p.weapon];
    if (kind === 'seize') Seize.begin(p, f, s);
    if (repeated(kind)) s.chain++;
    Object.assign(f.snare, {
      kind,
      trim: 0,
      t: 0,
      struck: null,
      duration: s.duration,
      dir: s.dir,
      release: kind === 'throw' ? release : s.duration * 0.465,
    });
    if (kind === 'throw') playSound('sweep', 0.83, 0.75);
    s.side = s.side || 1;
  }
  function stage(p, f, s, u) {
    const kind = s.kind;
    const size = Clash.scale(f);
    const resting = 42 + 12 * size;
    const close = 33.8 + 6.5 * size;
    const thrust = [61, 65, 82, 49][p.weapon] + 6 * size;
    let radius = s.radius,
      dir = s.dir;
    if (kind === 'catch') {
      s.tension = mix(s.tension0, 1, smooth(0, 0.102, s.t));
      radius = mix(radius, resting, smooth(0.065, 0.97, u));
    } else if (kind === 'throw') {
      const q = clamp(s.t / release);
      dir += s.side * (2.04 * q * q - 0.21 * sin(PI * q));
      radius = mix(radius, resting - 6, smooth(0, 0.39, q)) + 17 * smooth(0.45, 1, q);
      s.tension = 1 - smooth(release - 0.085, release + 0.016, s.t);
    } else {
      const r = kind === 'weapon' ? thrust : kind === 'palm' ? close : close + 4;
      radius = mix(radius, r, smooth(0.012, 0.46, u));
      radius = mix(radius, resting, smooth(0.595, 0.98, u));
      dir += s.side * (kind === 'kick' ? 0.29 : kind === 'palm' ? -0.17 : 0.21) * smooth(0.08, 0.9, u);
    }
    // Translate the pivot away from the rail as a pair. Clamping the
    // victim alone shortens the lever and can put two heads in one place.
    const old = { x: f.x, y: f.y };
    const dx = radius * cos(dir),
      dy = radius * sin(dir);
    const tx = p.x + dx,
      ty = p.y + dy;
    f.x = clamp(tx, -RADIUS, RADIUS);
    f.y = clamp(ty, -RADIUS, RADIUS);
    p.x += f.x - tx;
    p.y += f.y - ty;
    const turn = smooth(0, 0.126, s.t);
    f.heading = kind === 'catch' ? s.enemyHeading + wrap(dir + PI - s.enemyHeading) * turn : dir + PI;
    p.heading = kind === 'catch' ? s.start + wrap(dir - s.start) * turn : dir;
    p.aim = p.heading;
    p.face = cos(dir) < 0 ? -1 : 1;
    p.airAction.dir = p.heading;
    f.snare.t = s.t;
    if (kind === 'throw' && s.t > 0.14) Fracture.impact(f, 13 * size, angle(old, f), 208, 1.5, s);
    anchor(f, s);
  }

  // Measured after IK, including the marker's counterweight and the
  // projected toe. A common solver supplies both the renderer and damage.
  function striker(p, m, kind) {
    const b = basis(p);
    if (kind === 'kick') {
      const leg = Technique.legs(m, m.s, m.hip, 0);
      return [pt(b, leg.toe), pt(b, leg.point), 3.78];
    }
    if (kind === 'palm') {
      const shoulder = pt(frame(I, m.hip, m.twist, m.lean, m.bank), [3.31, 15, 0]);
      const [elbow, wrist] = bend(shoulder, A(shoulder, m.guard), [0.54, -0.8, -1], 12.35, 11.62);
      return [pt(b, blend(elbow, wrist, 0.85)), pt(b, wrist), 4.66];
    }
    const rod = Technique.weapon(m),
      a = pt(b, rod.wrist),
      tip = pt(b, rod.tip);
    return [
      blend(a, tip, -(Arms.butt[p.weapon] + (m.slide || 0)) / rod.length),
      tip,
      m.clearance ?? [3.4, 3.27, 2.71, 2.4][p.weapon],
    ];
  }
  function nearest(line, bones) {
    const [a, b, w] = line;
    let best;
    for (const [x, y, r] of bones) {
      const q = Clash.nearest(a, b, x, y);
      const d = q.gap - r - w;
      if (!best || d < best.d) best = { d, v: blend(q.x, q.y, w / (w + r)), axis: q.x };
    }
    return best;
  }
  function mixPose(a, b, l) {
    if (!a || l >= 1) return b;
    for (const k of ['wrist', 'guard', 'hip']) if (a[k]) b[k] = blend(a[k], b[k], l);
    for (const k of ['twist', 'lean', 'bank', 'up', 'flat', 'lat', 'weight']) b[k] = mix(a[k] || 0, b[k], l);
    if (b.feet && a.feet) b.feet = b.feet.map((v, k) => blend(a.feet[k], v, l));
    return b;
  }
  // The butt and front of the pole move in opposite directions about
  // the grip. Resolve both, limiting the wrist to a real two-link reach.
  function clearPole(p, m, bodies) {
    if (m.weight < 0.54) return m;
    const own = Clash.hurtboxes(p, m);
    const all = bodies ? own.concat(bodies) : own;
    const base = basis(p),
      out = { ...m };
    for (let i = 0; i < 12; i++) {
      const [a, b, r] = striker(p, out, 'weapon');
      let worst = 0.002,
        delta,
        lever;
      for (const [x, y, width] of all) {
        const q = Clash.nearest(a, b, x, y);
        const error = width + r + 0.022 - q.gap;
        if (error > worst) {
          worst = error;
          delta = unit(D(q.x, q.y));
          lever = q.u * (Arms.butt[p.weapon] + Arms.reach(p.weapon, out.ext)) - Arms.butt[p.weapon];
        }
      }
      if (!delta) return out;
      const n = local(base, A(base[3], delta));
      const length = max(1, abs(lever)),
        h = out.lat,
        v = out.up;
      const k = clamp(0.38 + length / 120, 0.36, 0.82);
      const step = clamp(worst / length, -0.23, 0.23) * Math.sign(lever) * k;
      out.lat += (step * (n[0] * cos(h) - n[2] * sin(h))) / max(0.35, abs(cos(v)));
      out.up += step * (n[1] * cos(v) - sin(v) * (n[0] * sin(h) + n[2] * cos(h)));
      const w = A(out.wrist, M(n, worst * (1 - k * 0.66)));
      out.wrist = M(w, min(1, 23.89 / max(0.01, hypot(...w))));
      out.up = Technique.weapon(out).up;
    }
    // At full reach the elbow has no freedom left. Roll the grip
    // outside the knee instead of continuing to stretch the forearm.
    const score = (a) => nearest(striker(p, a, 'weapon'), all).d;
    let margin = score(out),
      best = out;
    if (margin < -0.01) {
      for (const x of [-0.14, 0.14, -0.32, 0.32, -0.62, 0.62]) {
        for (const y of [0, -0.23, 0.24, -0.57, 0.69]) {
          const test = { ...out, lat: out.lat + y, up: out.up + x };
          const gap = score(test);
          if (gap > 0) return test;
          if (gap > margin) {
            margin = gap;
            best = test;
          }
        }
      }
    }
    if (margin < 0) {
      for (const w of [
        [-20, 1, -7],
        [-20, 3, 6],
        [-17, 10, -7],
        [-15, 13, 7],
      ]) {
        for (const lat of [-2.82, -2.13, -0.08, 0.52, 1.34]) {
          const a = { ...out, wrist: w, lat, up: 1.19 };
          if (score(a) > 0.1) return a;
        }
      }
    }
    return best;
  }
  function attack(p, f, m, u, k) {
    const s = p.silk,
      id = p.weapon;
    const b = basis(p);
    const bones = Clash.body(f, p, Snared.pose(f));
    const centre = local(b, blend(...bones[0].slice(0, 2), id === 1 ? 0.24 : 0.55));
    const pulse = smooth(0.16, 0.535, u) * (1 - smooth(0.57, 0.93, u));

    const shape = (alpha) => {
      const h = alpha * pulse;
      const a = { ...m };
      if (k === 'kick') {
        a.extend = h;
        a.lean -= 0.5 * h;
        a.foot = blend([7, 2.6, -4.2], [clamp(centre[0], -4, 4), clamp(centre[1] - 5, 24, 41), 42], h);
        a.foot[1] += 12 * sin(PI * h);
      } else if (k === 'palm') {
        const shoulder = pt(frame(I, a.hip, a.twist, a.lean, a.bank), [3.31, 15, 0]);
        a.guard = blend(m.guard, D(centre, shoulder), h);
      } else {
        const wrist = Technique.weapon(a).wrist;
        const [x, y, z] = D(centre, wrist);
        const lat = atan2(x, z),
          up = atan2(y, hypot(x, z));
        a.lat = mix(m.lat, lat, h);
        a.up = mix(m.up, up, h);
        a.flat = -a.up;
      }
      return clearPole(p, a, k === 'weapon' ? null : bones);
    };
    let out = shape(1),
      q = nearest(striker(p, out, k), bones);
    if (q.d < 0 && pulse > 0.001) {
      let lo = 0,
        hi = 1;
      for (let i = 0; i < 10; i++) {
        const mid = (lo + hi) / 2;
        const pose = shape(mid);
        if (nearest(striker(p, pose, k), bones).d < 0.02) hi = mid;
        else lo = mid;
      }
      out = shape(lo);
      q = nearest(striker(p, out, k), bones);
    }
    if (k === 'weapon' && q.d < 0) {
      out = clearPole(p, out, bones);
      q = nearest(striker(p, out, k), bones);
    }
    if (!s.landed && u > 0.22 && u < 0.625 && q.d <= 0.68 && q.d >= -1.6) {
      s.landed = true;
      s.hits++;
      s.last = { kind: k, d: q.d, point: q.v, t: s.t };
      f.snare.struck = s.t;
      const power = k === 'kick' ? 1.29 : k === 'palm' ? 0.78 : [1.69, 1.95, 2.15, 1.47][id];
      const dmg = heroDamage() * power * (s.perfect ? 1.22 : 1);
      // Reserve the lethal part until the fall. Non-lethal hits show on
      // the bar now, and only an actually connected attack contributes.
      const immediate = min(dmg, max(0, f.hp - 1));
      f.hp -= immediate;
      s.damage += dmg - immediate;
      f.hurt = 0.082;
      charge(k === 'weapon' ? 8 : 4);
      if (s.counter && s.hits === 1) p.block.counters++;
      flash(G, p, q.v, k, power ** 0.46);
      if (k === 'weapon') gild(G, p, f, q.v, id);
    }
    return out;
  }
  function gild(g, p, f, v, id) {
    const o = snap(v);
    if (id === 0) {
      wave(o, 62, '#31dcd1', 0.19);
      charge(6);
    }
    if (id === 1) Fracture.impact(o, 61, p.heading, 245, 2.5);
    if (id === 2) fx('spark', o, 0.23, { z: o.z, r: 32, col: scarlet });
    if (id === 3) g.slow = max(g.slow, 0.159);
  }
  function solve(p, f, s) {
    const t = s.t,
      u = clamp(t / s.duration),
      side = s.side,
      kind = s.kind;
    const parry = kind === 'parry',
      pull = kind === 'throw',
      hit = kind === 'weapon',
      leg = kind === 'kick',
      hand = kind === 'palm';
    const lunge = sin(PI * smooth(0.08, 0.94, u)),
      extend = smooth(0.12, 0.46, u) * (1 - smooth(0.58, 0.94, u));
    const coil = sin(PI * smooth(0, 0.51, u)),
      turn = smooth(0.18, 0.56, u) * (1 - smooth(0.65, 1, u));
    const lower = pull
      ? 7 * coil
      : hand
        ? 2 * extend
        : hit
          ? [4, 7, 2, 3][p.weapon] * extend
          : leg
            ? -5 * extend
            : 0;
    const draw = local(basis(p), s.anchor);
    let m = {
      kind: 'silk',
      s: 1,
      weight: parry ? s.tension : pull ? 1 - smooth(0.78, 1, u) : 1,
      hip: [-2 * side - (leg ? 2 * extend : 0), 24.7 - lower, 2 + extend * (hand ? 6 : leg ? 4 : 1.3)],
      twist:
        side *
        (pull
          ? 0.61 * coil - 1.09 * turn
          : leg
            ? -0.69 * extend
            : hand
              ? -0.71 * extend
              : hit
                ? -0.47 * coil + 0.63 * turn
                : 0.31 * lunge),
      bank: side * (pull ? 0.41 * turn : leg ? 0.22 * extend : 0.106 * lunge),
      lean: 0.145 + (hand ? 0.39 * extend : pull ? 0.43 * turn : hit ? 0.21 * extend : 0),
      wrist: [-19, -1, 7],
      guard: [14, 2, 12],
      lat: -0.01,
      up: 1.51,
      flat: -1.19,
      step: 5,
      drive: lunge,
      weapon: p.weapon,
      ext: p.weapon === 3 ? clamp(0.14 + extend + 0.45 * turn) : 1,
      trail: hit && extend > 0.3,
      leg,
      low: false,
      fly: false,
      arc: 0,
      extend: 0,
    };
    if (leg) m.foot = [7, 2.6, -4.2];
    else
      m.feet = [-1, 1].map((k) => [
        k * (10.6 + 3 * coil),
        2.72 + (k === side ? 6 * coil : pull ? 8 * sin(PI * turn) : 0),
        k * (9 - 16 * turn),
      ]);
    if (hit) {
      const w = p.weapon;
      m.wrist = blend(
        m.wrist,
        [
          [-14, 12, 11],
          [-16, -9, 9],
          [-10, 0, 20],
          [-14, -11, 14],
        ][w],
        lunge,
      );
      m.lat = mix(-0.32, [-0.28, -1.31, -0.29, -0.55][w], lunge);
      m.up = mix(1.38, [1.19, 0.09, 0.24, -0.94][w], lunge);
    }
    if (pull) m.wrist = blend(m.wrist, [-20, 2, -8], turn);
    const sh = pt(frame(I, m.hip, m.twist, m.lean, m.bank), [3.31, 15, 0]);
    const point = D(draw, sh);
    m.guard = M(point, min(1, (parry ? 21 : 17) / max(0.1, hypot(...point))));
    m.guard[0] = max(6, m.guard[0]);
    if (hand) m.guard = blend(m.guard, [11, -7, 3], lunge);
    if (pull) m.guard = blend(m.guard, [19, 8, 5], turn);
    mixPose(s.from, m, smooth(0, 0.119, t));
    if (s.from?.spinYaw && t < 0.135) m.spinYaw = wrap(s.from.spinYaw) * (1 - smooth(0, 0.135, t));
    if (f && repeated(kind)) return attack(p, f, m, u, kind);
    return clearPole(p, m, f && f.snare ? Clash.body(f, p, Snared.pose(f)) : null);
  }
  function pose(p) {
    return p.silk?.motion || null;
  }

  function toss(g, p, f, s) {
    const r = dist(p, f);
    // Extract the tangential velocity from the actual pivot radius, then
    // release along the tangent with an outward component from extending
    // the arms. Heavy guards travel less than a light staff fighter.
    const mass = clamp(1 / (0.74 + 0.27 * Clash.scale(f)), 0.7, 1.1);
    const h = p.heading + s.side * (0.97 + 0.07 * s.hits);
    const speed = clamp(r * 6.13, 274, 410) * (1 + 0.17 * s.momentum) * mass;
    const flight = (0.661 + 0.037 * s.hits + 0.038 * s.momentum) * mass;
    const from = Snared.pose(f);
    f.toss = {
      pid: p.pid,
      t: 0,
      z: 0,
      flight,
      side: s.side,
      from,
      dir: h,
      vx: cos(h) * speed,
      vy: sin(h) * speed,
      power: 0.88 + 0.12 * s.hits + 0.08 * s.momentum,
      damage: s.damage + heroDamage() * (1.64 + 0.35 * s.hits + 0.46 * s.momentum) * mass,
    };
    f.snare = null;
    s.tension = 0;
    s.released = true;
    g.slow = max(g.slow, 0.222);
    if (s.counter && !s.hits) p.block.counters++;
    playSound('whip', 0.92, 0.73);
    spray(snap(s.anchor), gold, 9, 115, s.anchor[1]);
  }
  // A lever can cross the defender even after the hand has cleared them.
  // Turn the captive wrist just far enough, then relax on the next beats.
  // Keep the knot on the same material point throughout that correction.
  function separate(p, f, s) {
    const b = f.snare,
      base = Snared.pose(f),
      own = Clash.hurtboxes(p, s.motion);
    const gap = (delta) =>
      nearest([...Snared.shaft(f, { ...base, arc: base.arc + delta }), 2.1 * Clash.scale(f)], own).d;
    let best = gap(0),
      bias = 0;
    if (best >= 0.42) return;
    for (let i = 1; i <= 18 && best < 0.42; i++) {
      for (const sign of [1, -1]) {
        const d = i * 0.032 * sign,
          q = gap(d);
        if (q > best) {
          bias = d;
          best = q;
        }
        if (best >= 0.42) break;
      }
    }
    if (bias) {
      b.trim += bias;
      anchor(f, s);
    }
  }
  function tick(g, p, dt) {
    const s = p.silk;
    if (!s) {
      end(p);
      return;
    }
    if (s.bossBind) return BossBind.player(g, p, dt);
    const f = find(g, s);
    s.t = min(s.t + dt, s.duration);
    p.fire = 0.24;
    p.walk = 0;
    p.airAction.t = s.t;
    if (s.kind === 'parry') {
      p.aim = p.heading = s.start + wrap(s.dir - s.start) * smooth(0, 0.115, s.t);
      p.airAction.dir = p.heading;
      s.tension = smooth(0, 0.102, s.t) * (1 - smooth(0.685, 0.858, s.t));
      s.anchor = radial(p, p.heading, 24 + 8 * s.tension, 35.6);
      s.axis = [sin(p.heading), 0, -cos(p.heading)];
      if (s.seek && BossBind.extend(g, p, s)) return;
      s.motion = solve(p, null, s);
      if (s.tension > 0.58) {
        for (const shot of g.shots)
          if (shot.evil && shot.dist > 0 && dist(p, shot) < 67)
            Mantle.reflect(g, p, shot, D(s.anchor, M(s.axis, 17)), A(s.anchor, M(s.axis, 17)));
      }
      if (s.t >= s.duration) end(p);
      return;
    }
    if (s.released) {
      s.motion = solve(p, null, s);
      if (s.t >= s.duration) end(p);
      return;
    }
    if (!f || !f.snare || f.snare.pid !== p.pid) {
      end(p);
      return;
    }
    if (s.kind === 'seize') return Seize.tick(g, p, f, s, dt);
    f.snare.trim = (f.snare.trim || 0) * Math.exp(-13 * dt);
    stage(p, f, s, s.t / s.duration);
    s.motion = solve(p, f, s);
    if (f.arm) separate(p, f, s);
    if (repeated(s.kind) && !s.swing && s.t / s.duration > 0.28) {
      playSound(s.kind === 'weapon' ? 'sweep' : 'swish', 0.63, s.kind === 'kick' ? 0.78 : 1.21);
      s.swing = true;
    }
    if (s.kind === 'throw' && s.t >= release) {
      toss(g, p, f, s);
      return;
    }
    if (s.t >= s.duration || (s.kind === 'catch' && s.queue[0] === 'throw' && s.t > 0.245)) next(g, p, f, s);
  }
  function free(f) {
    f.snare = f.toss = f.juggle = null;
    f.breath = 0.46;
    f.readCD = G.time + 0.42;
    f.stun = 0.13;
  }
  function step(g, dt) {
    for (const f of g.foes) {
      if (f.snare) {
        const p = owner(g, f.snare.pid);
        if (!p || p.hp <= 0 || p.silk?.uid !== f.uid || !p.airAction?.silk) free(f);
        else f.hurt = max(0, f.hurt - dt);
      }
      const a = f.toss;
      if (!a) continue;
      const p = owner(g, a.pid) || g.p;
      const elapsed = a.t;
      a.t += dt;
      if (!a.landed) {
        const h = min(a.flight, a.t) - elapsed;
        const z = 674 * (elapsed + h) * (a.flight - elapsed - h);
        const x = f.x + a.vx * h,
          y = f.y + a.vy * h;
        if (abs(x) > RADIUS) a.vx *= -0.24;
        if (abs(y) > RADIUS) a.vy *= -0.24;
        f.x = clamp(x, -RADIUS, RADIUS);
        f.y = clamp(y, -RADIUS, RADIUS);
        a.z = f.juggle.z = max(0, z);
        if (z < 39) Fracture.impact(f, 12 * Clash.scale(f), a.dir, 301, 2, a);
        if (a.t >= a.flight) {
          a.z = f.juggle.z = 0;
          a.landed = true;
          Fracture.slam(g, f, a.power, a.dir);
          Fracture.impact(f, 76, a.dir, 318, 4);
          punch(9);
          g.hitStop = max(g.hitStop, 0.08);
          g.slow = max(g.slow, 0.179);
          wave(f, 133, gold, 0.295);
          for (const other of g.foes) {
            if (other === f || other.hp <= 0 || other.juggle || other.flying || dist(other, f) > 69 + other.r)
              continue;
            hurtEnemy(other, a.damage * 0.41, 246, f);
          }
          // Keep the downed fighter in the landing shot long enough to
          // transfer momentum to the stones before a lethal hit clears it.
          if (!g.paper && a.damage * (g.vows[2] ? 1.3 : 1) >= f.hp) {
            a.lethal = true;
            continue;
          }
          f.juggle = null;
          hurtEnemy(f, a.damage, 0, p, false, g.paper ? 1420 : 0);
          if (f.hp <= 0 || f.flying) {
            f.toss = null;
            continue;
          }
          f.juggle = { silk: true, z: 0 };
          f.reaction = null;
        }
      } else if (a.lethal && a.t >= a.flight + 0.185) {
        free(f);
        hurtEnemy(f, a.damage, 0, p);
      } else if (a.t >= a.flight + 0.32) free(f);
    }
  }
  return {
    tick,
    step,
    hook,
    brace,
    intercept,
    pose,
    follow,
    striker,
    nearest,
    anchor,
    start,
    end,
    solve,
    separate,
    clearPole,
    mixPose,
  };
})();
