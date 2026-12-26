// Companion locomotion, contact and attack timing live on the simulation clock.
// The camera may look at the companion but never moves it.
const Companions = (() => {
  const alive = (f) => f && !f.paired && f.hp > 0 && !f.flying && !f.juggle;
  const approach = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-dt * k));
  const size = (g) => 0.97 + g.tier * 0.056;
  const homePose = () => ({
    heading: 0.86,
    walk: 0,
    phase: 0,
    sit: 0,
    look: 0,
    pitch: 0,
    bank: 0,
    load: 0,
    strike: 0,
    reach: 0,
    land: 0,
    flight: 0,
    flap: 0,
    swish: 0,
    aim: 0,
    sniff: 0,
    wave: 0,
    paws: null,
    recoil: 0,
    brace: 0,
    fold: null,
  });
  function reset(g) {
    const seed = (g.seed ^ (g.round * 38136)) >>> 0;
    Object.assign(g.buddy, {
      x: -75,
      y: -69,
      z: g.pet === 2 ? 37 : 0,
      roll: null,
      rollCD: 0,
      fire: 0.42,
      power: 0,
      face: 1,
      attacks: 0,
      assists: 0,
      link: null,
      vx: 0,
      vy: 0,
      vz: 0,
      h: 0.82,
      slow: 0,
      closing: false,
      pose: homePose(),
      state: 'arrive',
      idle: 0,
      order: null,
      foe: null,
      cast: null,
      noise: randomSeed(seed),
      turnIn: 0,
      side: -1,
      waypoint: null,
      stride: 0,
      latches: [],
      landTime: 0,
      hopTime: 0,
      seekTime: 0,
      hover: 0,
      footfalls: 0,
    });
  }
  // Plant in world space. The sole keeps both its position and its heading
  // through stance. A turning shoulder can start a swing before the body moves.
  function paws(g, b, dt) {
    const s = size(g), p = b.pose, fox = g.pet === 1;
    const speed = hypot(b.vx, b.vy), pace = clamp(42 / (speed + 12), 0.12, 0.44);
    b.stride += dt * mix(0.09, 1 / pace, smooth(1, 43, speed));
    p.phase = b.stride * TAU;
    let idx = 0;
    for (const j of [1, -1]) for (const k of [-1, 1]) {
      const x = k * 6.12 * s, z = j * (j > 0 ? (fox ? 10 : 8.6) : (fox ? 10.6 : 9)) * s;
      const wx = b.x + x * sin(b.h) + z * cos(b.h), wy = b.y - x * cos(b.h) + z * sin(b.h);
      const foot = b.latches[idx++] ??= { x: wx, y: wy, h: b.h, yUp: 0, u: 1, stance: 0 };
      const lag = hypot(wx - foot.x, wy - foot.y);
      const dx = (foot.x - b.x) / s, dy = (foot.y - b.y) / s;
      const cross = (dx * sin(b.h) - dy * cos(b.h)) * k;
      const along = (dx * cos(b.h) + dy * sin(b.h)) * j;
      const beyond = cross < 2.95 || cross > 11.4 || along < 2.7 || along > 21.8;
      const group = (b.stride + (j * k === 1 ? 0.5 : 0)) % 1;
      foot.stance += dt;
      if (p.flight > 0.14) {
        Object.assign(foot, { x: wx, y: wy, h: b.h, u: 1, yUp: 0, stance: 0 });
        continue;
      }
      if (foot.u === 1 && lag > 1.7 &&
          (beyond || lag > 10.8 || (foot.stance >= min(0.39 * pace, 0.079, 12 / (speed + 1)) &&
          (lag > 7.5 || (group < 0.34 && speed > 9) || (lag > 2.9 && group < 0.5))))) {
        foot.u = 0;
        foot.ox = foot.x; foot.oy = foot.y; foot.oh = foot.h;
        foot.duration = clamp(pace * 0.44, 0.051, 0.18);
      }
      if (foot.u < 1) {
        foot.u = min(1, foot.u + dt / foot.duration);
        const u = smooth(0, 1, foot.u), lead = min(0.24 * pace, 6.4 * s / max(1, speed));
        // Recompute the touchdown prediction throughout a turn. A stale
        // velocity at liftoff previously placed a paw across the opposite leg.
        const left = (1 - foot.u) * foot.duration;
        const forward = (b.vx * cos(b.h) + b.vy * sin(b.h)) * lead;
        const side = clamp((b.vx * sin(b.h) - b.vy * cos(b.h)) * lead, -2.4*s, 2.4*s);
        foot.x = mix(foot.ox, wx + b.vx * left + forward * cos(b.h) + side * sin(b.h), u);
        foot.y = mix(foot.oy, wy + b.vy * left + forward * sin(b.h) - side * cos(b.h), u);
        foot.h = foot.oh + wrap(b.h - foot.oh) * u;
        foot.yUp = sin(PI * foot.u) * (2.1 + 3.5 * p.walk);
        if (foot.u === 1) {
          b.footfalls++;
          foot.stance = foot.yUp = 0;
        }
      }
    }
    localPaws(b, s);
  }
  function localPaws(b, s) {
    const u = sin(b.h), v = cos(b.h);
    // A snapshot may reach the client before the interpolated body catches
    // up. Preserve the host-space contacts independently of that visual lag.
    b.pose.plant = [b.x, b.y];
    b.pose.paws = b.latches.map((foot, j) => {
      const x = (foot.x - b.x) / s, z = (foot.y - b.y) / s, k = j % 2 ? 1 : -1;
      const side = clamp((x * u - z * v) * k, 2.95, 11.4);
      const along = clamp(x * v + z * u, j < 2 ? 2.7 : -21.8, j < 2 ? 21.8 : -2.7);
      return [side*k, 2.65 + foot.yUp, along, clamp(wrap(b.h - foot.h), -.55, .55),
        sin(TAU * foot.u) * min(.41, .095 * foot.yUp)];
    });
  }
  function release(g, b, target) {
    if (!alive(target) || dist(b, target) > 627) return;
    const a = angle(b, target),
      dmg = petDamage(),
      id = g.pet;
    const start = at(b, a, min(dist(b, target) * 0.39, [22, 18, 16][id] * size(g)));
    start.z = b.z + [23, 20, 18][id];
    b.attacks++;
    b.power = max(b.power, 0.23);
    if (id === 0) launch(start, a, 'flame', dmg * 1.36, 418, 710, { r: 11, target, originHeight: start.z });
    if (id === 1) sparkChain(start, 3 + g.tier, dmg * 0.93, 618, target);
    if (id === 2) {
      for (let i = -1 - g.tier; i <= 1 + g.tier; i++)
        launch(start, a + i * 0.19, 'feather', dmg * 0.8, 565, 530, {
          r: 8,
          pierce: 1,
          originHeight: start.z,
        });
      if (b.attacks % 5 === 0) heal(4 + g.tier);
    }
    fx('burst', start, 0.16, { z: start.z, r: 14, col: pets[id].color });
  }
  function choose(g, b) {
    if (alive(b.order?.target) && dist(b, b.order.target) < 600) return b.order.target;
    let best = null,
      score = Infinity;
    for (const f of g.foes) {
      if (!alive(f)) continue;
      const d = dist(f, b),
        r = dist(f, g.p);
      if (d > 555 || r > 656) continue;
      const cost = d * 0.61 + r * 0.39 - (b.foe === f ? 59 : 0) - (f.kind === 'archer' ? 24 : 0);
      if (cost < score) {
        score = cost;
        best = f;
      }
    }
    return best;
  }
  function press(g, b, f) {
    if (
      !alive(f) ||
      b.fire > 0 ||
      b.cast ||
      dist(b, f) > 554 ||
      b.closing ||
      (b.order?.recall && dist(b, b.order) > 38)
    )
      return;
    const wind = [0.236, 0.272, 0.204][g.pet];
    b.cast = { target: f, t: 0, wind, sent: false };
    b.fire = (g.pet === 1 ? 1.38 : 0.99) / (1 + g.tier * 0.2);
    if (b.noise() < 0.49) b.side *= -1;
  }
  function destination(g, b, dt) {
    const p = g.p,
      t = g.time,
      a = b.cast,
      d = dist(p, b),
      id = g.pet;
    const foe = alive(a?.target) ? a.target : alive(b.foe) ? b.foe : null;
    const moving = p.walk > 0.23 || p.dash > 0;
    const follow = p.dash > 0 ? p.dashDir : (p.strideDir ?? p.heading ?? p.aim);
    const uz = smooth(0.25, 1.39, b.power);
    if (
      b.order &&
      ((b.order.life -= dt) <= 0 || dist(b.order, p) > 550 || (b.order.target && !alive(b.order.target)))
    )
      b.order = null;
    if (d > 384) b.closing = true;
    if (d < 148) b.closing = false;
    if (!b.order && b.closing) {
      b.state = 'return';
      return at(p, follow + b.side * 0.77, 71);
    }
    if (b.order) {
      b.state = b.order.recall ? 'recall' : 'command';
      return alive(b.order.target)
        ? at(b.order.target, angle(b.order.target, b), id === 1 ? 118 : 60)
        : b.order;
    }
    if (uz > 0.16) {
      const h = angle(p, b) + dt * 3.35;
      b.state = 'ultimate';
      return at(p, h + 0.74, id === 2 ? 166 : 126);
    }
    if (g.training) {
      b.state = 'watch';
      const sign = p.pid === 2 ? -1 : 1;
      return at(p, g.training.heading + sign * (1.04 + 0.14 * sin(t * 0.97)), 138 + 19 * cos(t * 1.32));
    }
    if (foe && (!moving || dist(p, foe) < 305 || a)) {
      const h = angle(p, foe),
        r = dist(p, foe);
      if (id === 0) {
        b.state = a ? 'pounce' : 'stalk';
        const off = a?.sent ? 0.07 : 0.34;
        return at(p, h + b.side * off, clamp(r - (a?.sent ? 32 : 89), 75, 217));
      }
      if (id === 1) {
        b.state = a ? 'cast' : 'flank';
        return at(p, h + b.side * (0.75 + 0.37 * sin(t * 2.2)), clamp(r * 0.72, 111, 202));
      }
      b.state = a ? 'dive' : 'circle';
      const sweep = sin(t * 2.7);
      return at(p, h + 0.98 * sweep, 139 + 52 * cos(t * 2.7));
    }
    if (moving) {
      b.state = 'follow';
      b.idle = 0;
      b.waypoint = null;
      const ahead = [72, 86, 123][id] + (p.dash > 0 ? 58 : 0);
      return at(p, follow + b.side * (0.6 + sin(t * 2.1) * 0.26), ahead);
    }
    if (id === 2) {
      b.state = 'soar';
      return { x: p.x + 138 * sin(t * 1.42 - 1), y: p.y + 95 * sin(t * 2.84) * 0.78 - 63 };
    }
    if (!b.waypoint || (b.idle -= dt) <= 0 || dist(b.waypoint, p) > 211) {
      b.idle = 1.48 + b.noise() * 1.21;
      b.waypoint = at(p, angle(p, b) + (0.97 + b.noise()) * b.side, 61 + 62 * b.noise());
      if (b.noise() < 0.28) b.side *= -1;
    }
    b.state = dist(b, b.waypoint) < 13 ? 'rest' : 'explore';
    return b.waypoint;
  }
  function steer(g, b, dest, dt) {
    const p = g.p,
      d = dist(b, dest),
      id = g.pet,
      pose = b.pose,
      fly = id === 2;
    const speed = min([327, 376, 432][id] + max(0, dist(p, b) - 220) * 1.35, d * (fly ? 5.6 : 5.9));
    const dir = angle(b, dest);
    let vx = cos(dir) * speed,
      vy = sin(dir) * speed;
    const avoid = (o, r) => {
      const dx = b.x - o.x,
        dy = b.y - o.y;
      if (abs(dx) > r || abs(dy) > r) return;
      const len = hypot(dx, dy) || 1,
        w = (r - len) / r;
      if (w <= 0) return;
      const dot = (vx * dx + vy * dy) / len;
      const push = w * (343 - min(0, dot) * 2.32),
        side = b.side * max(0, -dot) * w * 1.41;
      vx += (dx * push - dy * side) / len;
      vy += (dy * push + dx * side) / len;
    };
    avoid(p, fly ? 56 : 48);
    if (g.team && alive(g.boss) && dist(b, g.boss) < 510) {
      avoid(g.boss, b.link ? 154 : 201);
      for (const other of g.team)
        if (other.p !== p) {
          avoid(other.p, fly ? 81 : 67);
          avoid(other.buddy, 85);
        }
    }
    if (!fly && b.z < 13) {
      for (const o of g.props) if (!o.broken) avoid(o, o.r + 31);
      for (const o of g.land)
        if (abs(b.x - o.x) < 90 && abs(b.y - o.y) < 90)
          avoid(o, min(80, 15 + o.size * (o.kind === 3 ? 0.19 : 0.09)));
    }
    if (b.cast && !fly && b.state !== 'command') {
      const a = b.cast;
      if (!a.sent) {
        vx *= 0.18;
        vy *= 0.18;
      } else if (id === 1) {
        vx *= 0.08;
        vy *= 0.08;
      }
    }
    const cap = fly ? 1760 : id === 1 ? 2680 : 2380,
      gain = fly ? 7 : 12,
      k = min(1 - Math.exp(-dt * gain), (dt * cap) / max(0.1, hypot(vx - b.vx, vy - b.vy)));
    b.vx += k * (vx - b.vx);
    b.vy += k * (vy - b.vy);
    if (d < 2 && hypot(b.vx, b.vy) < 12) {
      b.vx = 0;
      b.vy = 0;
    }
    b.x = clamp(b.x + b.vx * dt, -RADIUS, RADIUS);
    b.y = clamp(b.y + b.vy * dt, -RADIUS, RADIUS);
    const pace = hypot(b.vx, b.vy);
    let focus = alive(b.cast?.target) ? b.cast.target : alive(b.foe) ? b.foe : p;
    const gaze = angle(b, focus);
    const travel = pace > 12 ? atan2(b.vy, b.vx) : gaze;
    let goal = travel;
    if (b.cast && b.state !== 'return' && (b.state !== 'recall' || pace < 62)) {
      const q = b.cast.t - b.cast.wind;
      goal = travel + wrap(gaze - travel) * (1 - smooth(0.068, 0.34, q));
    }
    const delta = wrap(goal - b.h),
      maxRate = fly ? 9.4 : 13.5;
    const rate = clamp(delta * (b.cast ? 17 : 11), -maxRate, maxRate);
    b.h = wrap(b.h + dt * rate);
    pose.heading = b.h;
    pose.look = approach(pose.look, clamp(wrap(b.h - gaze), -0.84, 0.84), 11, dt);
    pose.pitch = approach(
      pose.pitch,
      clamp(atan2(b.z + 26 - (focus === p ? 56 : focus.r * 2), max(31, dist(b, focus))), -0.43, 0.53),
      11,
      dt,
    );
    pose.walk = approach(pose.walk, smooth(4, 194, pace), 14, dt);
    pose.bank = approach(pose.bank, clamp(-rate * 0.071, -0.66, 0.66) * smooth(37, 215, pace), 8, dt);
    pose.swish = approach(pose.swish, clamp(rate * 0.1, -1, 1), 5, dt);
    pose.sit = approach(pose.sit, Number(!fly && pace < 10 && b.state === 'rest'), 6, dt);
    pose.sniff = approach(pose.sniff, Number(b.state === 'explore' && pace < 96), 7, dt);
    if (abs(cos(b.h)) > 0.14) b.face = cos(b.h) > 0 ? 1 : -1;
  }
  // Anchor pets outside their owner's approach lane, then let them cut in
  // between the weapons. Keep the wheel's rear sector clear on the way in.
  function assist(g, b, dt, r) {
    const p = g.p,
      f = g.boss,
      id = g.pet,
      o = b.pose,
      a = p.airAction;
    const lane = a.lane ?? p.pid,
      h = angle(f, b),
      slot = a.slot ?? angle(f, p);
    const side = wrap(slot - r.dir) < 0 ? -1 : 1;
    const paired = r.kind === 'chain' && r.pid === p.pid;
    const finish = r.kind === 'finish';
    const firing = paired || finish;
    if (b.link?.since !== r.since) b.link = { since: r.since, sent: false };
    const l = b.link,
      t = g.time - r.since;
    // Load before the human swing. Only a confirmed weapon hit can release
    // the companion projectile; a miss is a feint, never a free execution.
    const mark = firing && r.points.find((q) => q.pid === p.pid);
    const beat = mark ? mark.t - r.since : finish ? 0.76 : 0.26;
    const dtHit = t - beat;
    const ready = firing ? smooth(-0.235, -0.025, dtHit) * (1 - smooth(-0.02, 0.107, dtHit)) : 0;
    const active = mark ? smooth(-0.038, 0.076, dtHit) * (1 - smooth(0.115, 0.276, dtHit)) : 0;
    const s = side * [0.45, 0.4, 0.49, 0.52][p.weapon];
    const line = r.dir + clamp(wrap(slot - r.dir) + s, -1.86, 1.86);
    const reach = [31, 8, 50][id];
    const radius =
      [188, 194, 201][id] +
      (p.weapon === 2 ? 13 : 0) +
      (r.kind === 'fall' ? 45 * smooth(0, 0.41, t) : 0) -
      active * reach;
    const dest = at(f, h + clamp(wrap(line - h), -0.63, 0.63), radius);
    b.cast = b.order = null;
    b.foe = f;
    b.power = max(0, b.power - dt, 0.55 * active);
    b.fire = max(0.22, b.fire - dt);
    b.state = firing ? ['spring', 'channel', 'stoop'][id] : 'cover';
    steer(g, b, dest, dt);
    const gaze = angle(b, f);
    const turn = clamp(wrap(gaze - b.h), -dt * 16, dt * 16);
    b.h = wrap(b.h + turn * (firing ? 1 : 1 - smooth(54, 246, hypot(b.vx, b.vy))));
    o.heading = b.h;
    o.look = approach(o.look, 0, 16, dt);
    o.load = approach(o.load, ready, 32, dt);
    o.strike = approach(o.strike, active, 34, dt);
    o.reach = approach(o.reach, max(active, 0.52 * ready), 22, dt);
    if (id === 2) {
      // Bank out, climb and dive with folded primaries. The banking side
      // mirrors the weapon lane so the wing never sweeps over the carrier.
      o.flight = 1;
      o.flap += dt * (11 + 7 * ready - 4.5 * active);
      o.bank = approach(o.bank, side * (0.47 * ready - 0.89 * active), 19, dt);
      const height = 79 + 12 * sin(4 * g.time + lane) + 32 * ready - 46 * active;
      b.vz += dt * (246 * (height - b.z) - 21 * b.vz);
      b.z = clamp(b.z + dt * b.vz, 17, 127);
    } else {
      if (id === 0 && firing && !l.jumped && dtHit >= -0.084 && b.z < 1) {
        b.vz = finish ? 244 : 198;
        l.jumped = true;
      }
      if (id === 1) o.swish = approach(o.swish, side * (ready - active), 19, dt);
      feet(g, b, dt);
    }
    o.lift = clamp(b.vz / 260, -1, 1);
    o.brace = approach(o.brace, firing ? max(active, ready) : 0, 26, dt);
    if (mark && !l.sent && dtHit >= 0.02 + 0.014 * id && dist(b, f) < 369) {
      l.sent = true;
      const a = at(b, b.h, [23, 26, 22][id] * size(g));
      const from = [a.x, b.z + size(g) * [25, 26, 23][id], a.y];
      // Synchronize all visuals from this one compact, host-owned arc.
      o.recoil = 1;
      l.bolt = { from, at: g.time, span: [0.166, 0.09, 0.149][id], u: 0, tip: from, side };
    }
    if (l.bolt) trace(g, b, r, l);
  }
  function feet(g, b, dt) {
    const o = b.pose;
    if (b.vz !== 0 || b.z > 0) {
      b.z += b.vz * dt - 0.5 * 1080 * dt * dt;
      b.vz -= 1080 * dt;
      if (b.z <= 0) {
        b.z = 0;
        b.vz = 0;
        b.landTime = 0.17;
      }
    }
    b.landTime = max(0, b.landTime - dt);
    o.land = sin((b.landTime / 0.17) * PI);
    o.flight = smooth(0.2, 12, b.z);
    paws(g, b, dt);
  }
  function onArc(v, id, u) {
    const point = Ink3.blend(v.from, v.to, u);
    const bend = 4 * u * (1 - u);
    point[1] += [21, 6, 19][id] * bend;
    point[0] += v.side * [0, 4, 18][id] * bend;
    return point;
  }
  function trace(g, b, r, l) {
    const v = l.bolt,
      id = g.pet,
      p = g.p,
      f = g.boss;
    if (v.stop != null) {
      if (g.time - v.stop > 0.145) l.bolt = null;
      return;
    }
    const [hip, chest] = Clash.body(f, p, Duel.motion(f))[0];
    v.to = Ink3.blend(hip, chest, [0.27, 0.54, 0.87][id]);
    v.u = clamp((g.time - v.at) / v.span);
    const end = onArc(v, id, v.u);
    const contact = Clash.contact(v.tip, end, [4.1, 2.5, 3.3][id], f, p);
    v.tip = end;
    if (!contact) {
      if (v.u >= 1) l.bolt = null;
      return;
    }
    v.stop = g.time;
    b.pose.recoil = max(b.pose.recoil, 0.43);
    v.tip = [contact.x, contact.z, contact.y];
    b.assists++;
    // The human chain owns the phase transition and the execution. Companions
    // can lower the first health bar but cannot authorize a lethal strike.
    const floor = r.finishing ? 1 : f.maxhp * 0.523;
    const damage = petDamage() * [1.2, 0.54, 0.37][id];
    f.hp = max(min(f.hp, floor), f.hp - damage);
    for (const seat of g.team) {
      if (seat.p.hp <= 0 || !r.members.includes(seat.id)) continue;
      if (id === 1) seat.p.charge = min(100, seat.p.charge + 4);
      if (id === 2) seat.p.hp = min(seat.p.maxhp, seat.p.hp + 2);
    }
    fx('burst', contact, 0.136, { col: pets[id].color, z: contact.z, r: 16 });
    if (id === 0 && r.kind === 'chain') wave(contact, 39, '#ff702a', 0.25);
    if (r.kind === 'chain') playSound(['splat', 'ping', 'swish'][id], 0.26, [1.18, 1.33, 1.48][id]);
  }
  // Use the identical arc and hit endpoint for all clients. Render inside
  // the scene depth test, so a trail behind the fighters cannot mask them.
  function drawAssist(g) {
    if (!g.bossShot?.shared) return;
    const { I, stick, ball, blend } = Ink3;
    const current = Ink3.fade;
    for (const { buddy: b, pet: id } of g.party || []) {
      const v = b.link?.bolt;
      if (!v || !v.to) continue;
      Ink3.fade = v.stop == null ? 1 : 1 - smooth(0, 0.145, g.time - v.stop);
      const primary = [0xff4819, 0x00ccb8, 0xffac1d][id];
      const edge = [0xffdf78, 0xc2fff8, 0xfff6b2][id];
      const count = id === 1 ? 9 : 6;
      let prev = v.tip;
      if (id === 0) ball(I, prev, [5, 5, 5], edge, 2, 0);
      for (let j = 1; j <= count; j++) {
        const u = clamp(v.u - (j * (id === 1 ? v.u : 0.42)) / count);
        if (!u && j > 1 && prev === v.from) break;
        const q = u === 0 ? v.from : onArc(v, id, u);
        if (id === 1 && u > 0) {
          q[1] += sin(j * 2.66) * 7;
          q[2] += cos(j * 2.1) * 4;
        }
        const width = (1 - j / (count + 1)) * [4.6, 2.2, 3.4][id] + 0.48;
        if (hypot(...Ink3.D(q, prev)) > 0.28) {
          stick(I, prev, q, width, primary, 2, 0.035, id === 2 ? 'blade' : 'rod');
          if (id !== 0) stick(I, prev, q, width * 0.44, edge, 2, 0);
          if (id === 2 && j <= 4)
            for (const side of [-1, 1]) {
              const feather = blend(q, prev, -0.65);
              feather[0] += side * (8 - j);
              stick(I, prev, feather, 1.43, edge, 2, 0.06, 'blade');
            }
        }
        prev = q;
      }
    }
    Ink3.fade = current;
  }
  // Reconcile the whole formation once the host has advanced every fighter.
  // A pet has a longitudinal capsule through its haunches and skull. Solve
  // clearance against the actual pole (including butt), not just its wielder.
  function separate(g, r, dt) {
    const { I, pt, frame, blend } = Ink3;
    const f = g.boss,
      m = Duel.motion(f);
    const bodies = Clash.body(f, g.p, m),
      scale = Clash.scale(f);
    if (f.arm && m?.weight > 0.48) {
      const palm = frame(I, bodies[bodies.length - 1][1], PI / 2 - Clash.facing(f, g.p), 0, 0, scale);
      const shaft = Clash.shaftFrame(palm, Ink3.zero, m, f.arm);
      bodies.push([pt(shaft, [0, -Arms.butt[f.arm], 0]), pt(shaft, [0, Arms.reach(f.arm), 0]), scale * 3.2]);
    }
    for (const { p } of g.team) {
      const a = Acro.pose(p) || Duel.guardPose(p) || Technique.state(p);
      bodies.push(...Clash.hurtboxes(p, a));
      if (!a || a.leg || a.weight < 0.47) continue;
      const root = frame(I, [p.x, p.form.z, p.y], PI / 2 - p.heading, 0, 0, 1.08);
      const pole = Technique.weapon(a, p.form.z);
      const wrist = pt(root, pole.wrist),
        tip = pt(root, pole.tip);
      bodies.push([blend(wrist, tip, -(Arms.butt[p.weapon] + (a.slide || 0)) / pole.length), tip, 4.1]);
    }
    for (const { p, buddy: b, pet: id } of g.team) {
      if (p.hp <= 0 || dist(b, f) > 510) continue;
      const k = size(g);
      const lo = [b.x - 10 * k * cos(b.h), b.z + 14 * k, b.y - 10 * k * sin(b.h)];
      const hi = [b.x + 14 * k * cos(b.h), b.z + 25 * k, b.y + 14 * k * sin(b.h)];
      const radius = k * (id === 2 ? 26 : 18);
      // Ease the enlarged back-wheel margin as the boss turns. Actual
      // contact constraints below still take priority, including mid-roll.
      const front = r?.dir ?? Clash.facing(f, g.p);
      const path = wrap(angle(f, b) - front);
      const rear = smooth(1.5, 2.2, abs(path));
      const frontGap = b.roll ? 32 : 104;
      const standOff = min(dist(b, f) + 5, mix(frontGap, 207, rear) + radius);
      for (let n = 0; n < 6; n++) {
        let x = 0,
          y = 0,
          deep = 0;
        const gap = standOff - dist(b, f);
        if (gap > 0) {
          x = cos(front + path);
          y = sin(front + path);
          deep = gap;
        }
        for (const [a, c, width] of bodies) {
          const d = Clash.nearest(lo, hi, a, c);
          const depth = radius + width - d.gap;
          if (depth <= deep) continue;
          const nx = d.x[0] - d.y[0],
            ny = d.x[2] - d.y[2];
          const len = hypot(nx, ny);
          if (len < 0.001) continue;
          x = nx / len;
          y = ny / len;
          deep = depth;
        }
        if (deep < 0.01) break;
        const vx = x * deep,
          vy = y * deep;
        b.x += vx;
        b.y += vy;
        for (const point of [lo, hi]) {
          point[0] += vx;
          point[2] += vy;
        }
        const into = min(0, x * b.vx + y * b.vy);
        b.vx -= into * x;
        b.vy -= into * y;
      }
      if (b.pose.paws && b.latches.length === 4) localPaws(b, k);
      // Sweep only appendages. This clearance pass never moves a body or a
      // projectile. The host transmits the three fold weights with the pose.
      const local = frame(I, [b.x, b.z, b.y], PI/2 - b.h, 0, 0, k);
      const wings = id === 2, span = wings ? 43 : id === 1 ? 25 : 15;
      const origin = pt(local, [0, 17, -8]);
      const probes = [[-span, 18, wings ? -14 : -36], [span, 18, wings ? -14 : -36], [0, 23, -45]];
      const fold = b.pose.fold ??= [0,0,0];
      for (let j = 0; j < probes.length; j++) {
        const end = pt(local, probes[j]);
        let gap = 80;
        for (const [a, c, width] of bodies) gap = min(gap, Clash.nearest(origin, end, a, c).gap - width);
        for (const seat of g.team) if (seat.buddy !== b) {
          const buddy = seat.buddy, mid = [buddy.x, buddy.z + 20*k, buddy.y];
          gap = min(gap, Clash.nearest(origin, end, mid, mid).gap - 19*k);
        }
        const target = 1 - smooth(7*k, 27*k, gap);
        fold[j] = approach(fold[j], target, target > fold[j] ? 36 : 8, dt);
      }
      bodies.push([lo, hi, radius]);
    }
  }
  function step(g, dt) {
    const r = g.bossShot,
      b = g.buddy,
      p = g.p;
    b.pose.recoil *= Math.exp(-13 * dt);
    if (!alive(g.boss) || !g.team || dist(b, g.boss) > 510) b.pose.fold = null;
    if (r?.shared && g.boss && p.airAction?.siege && r.members.includes(p.pid) && !b.roll) {
      b.rollCD = max(0, b.rollCD - dt);
      assist(g, b, dt, r);
    } else {
      if (b.link) {
        b.link = null;
        b.seekTime = 0;
        b.hopTime = 0.26;
      }
      roam(g, dt);
    }
    if (alive(g.boss) && g.team && g.team.findLast((s) => s.p.hp > 0)?.p === p) separate(g, r, dt);
  }

  function roam(g, dt) {
    const b = g.buddy,
      o = b.pose,
      id = g.pet,
      t = g.time;
    o.brace = approach(o.brace, 0, 12, dt);
    if (Stunts.step(g, b, dt)) return;
    b.fire -= dt;
    b.power = max(0, b.power - dt);
    b.seekTime -= dt;
    if (!alive(b.foe) || b.seekTime <= 0) {
      b.foe = choose(g, b);
      b.seekTime = 0.19;
    }
    press(g, b, b.foe);
    let a = b.cast;
    if (a) {
      a.t += dt;
      if (!a.sent && !alive(a.target)) {
        a.target = choose(g, b);
        if (!a.target) a = b.cast = null;
      }
    }
    const u = a ? a.t - a.wind : -1;
    o.load = a ? smooth(-a.wind, -0.04, u) * (1 - smooth(-0.04, 0.076, u)) : 0;
    o.strike = a ? smooth(-0.074, 0.065, u) * (1 - smooth(0.074, 0.29, u)) : 0;
    o.reach = a ? smooth(-0.07, 0.083, u) * (1 - smooth(0.17, 0.39, u)) : 0;
    if (a && !a.sent && u >= 0) {
      a.sent = true;
      if (alive(a.target) && id === 0 && dist(a.target, b) > 71 && b.z <= 0.1 && !b.order) {
        const h = angle(b, a.target),
          l = min(356, (dist(a.target, b) - 34) * 3.7);
        b.vx = cos(h) * l;
        b.vy = sin(h) * l;
        b.vz = 218;
      }
      if (alive(a.target) && dist(b, a.target) <= 627) o.recoil = 1;
      release(g, b, a.target);
    }
    if (a && u > 0.405) b.cast = null;
    steer(g, b, destination(g, b, dt), dt);
    const power = smooth(0.22, 1.28, b.power);
    if (id === 2) {
      o.flap += dt * (10.1 + 6 * o.strike + 3.8 * power + o.walk * 2.2);
      const desired = 42 + 14 * sin(t * 3.75) + 14 * o.load - 31 * o.strike + 22 * power;
      b.vz += dt * (143 * (desired - b.z) - 18 * b.vz);
      b.z = clamp(b.z + dt * b.vz, 7, 93);
      o.flight = 1;
    } else {
      b.hopTime -= dt;
      if (b.z <= 0 && b.hopTime < 0 && (b.power > 1.53 || (g.p.form.z > 34 && dist(g.p, b) < 166 && !a))) {
        b.vz = b.power > 1.53 ? 306 : 196;
        b.hopTime = 0.78;
      }
      feet(g, b, dt);
    }
    o.lift = clamp(b.vz / 260, -1, 1);
  }

  function command(event = null) {
    if (!playing() || G.p.airAction?.siege) return;
    const g = G,
      p = g.p,
      b = g.buddy;
    let point,
      foe = null;
    if (!event) {
      const dir = g.fp ? g.yaw - PI / 2 : (p.heading ?? p.aim);
      point = at(p, dir - 0.35, g.fp ? 121 : 62);
    } else {
      if (g.paper) eye = Doodle.view(g);
      else frameCamera();
      let box = world.getBoundingClientRect(),
        x = ((event.clientX - box.left) * W) / box.width,
        y = ((event.clientY - box.top) * H) / box.height;
      let best = Infinity;
      for (const f of g.foes) {
        if (!alive(f)) continue;
        const q = screenPoint(f, f.r * 2),
          diff = hypot(q.x - x, (q.y - y) * 0.63);
        if (q.den > 24 && diff < max(27, 1.75 * f.r * q.k) && diff < best) {
          best = diff;
          foe = f;
        }
      }
      if (foe) point = { x: foe.x, y: foe.y };
      else {
        const e = eye,
          v = (e.cy - y) / e.focal;
        const d = clamp(
          (v * e.dist + e.h * (e.co + v * e.pv * e.s)) / max(0.07, e.s - v * e.pv * e.co),
          -510,
          510,
        );
        const lateral = ((x - e.cx) * (e.dist + e.pv * (e.co * d + e.h * e.s))) / e.focal;
        point = { x: e.px + e.cs * lateral + e.si * d, y: e.py + e.si * lateral - e.cs * d };
      }
      if (dist(p, point) > 408) point = at(p, angle(p, point), 408);
    }
    if (Net.action('pet', { ...point, uid: foe?.uid, recall: !event })) return;
    b.order = {
      x: clamp(point.x, -RADIUS, RADIUS),
      y: clamp(point.y, -RADIUS, RADIUS),
      life: event ? 3.12 : 1.67,
      target: foe,
      recall: !event,
    };
    b.seekTime = 0;
    if (foe && b.cast && !b.cast.sent) b.cast.target = foe;
    playSound(g.pet === 0 ? 'cat' : 'ping', 0.58, 1.08);
    wave(b.order, 44, pets[g.pet].color, 0.34);
  }
  function drawOrder() {
    const b = G.buddy,
      o = b.order;
    if (!o) return;
    const pos = alive(o.target) ? o.target : o,
      q = screenPoint(pos, 4);
    if (!visible(q, 20) || q.den < 24) return;
    const s = clamp(q.k * 0.76, 0.67, 1.34),
      color = pets[G.pet].color;
    c.save();
    c.globalAlpha = clamp(o.life * 3) * 0.91;
    groundArc(pos, 27 + 3 * sin(G.time * 8), color, 2, TAU, 0, 2);
    c.translate(q.x, q.y - 16 * s);
    c.scale(s, s);
    disc(0, 0, 13, pale(), color, 1.5);
    disc(0, 3, 5, color, null, 0, 3.7);
    for (let i = -1; i <= 1; i++) disc(i * 5, -5 + i * i * 2, 2.1, color, null, 0, 2.8);
    c.restore();
  }
  function pale() {
    return '#fff8e8';
  }
  // Gallery and prologue are staged on the same plane as the feet.
  function exhibit(id, t, act, solo = false) {
    const fox = id === 1,
      bird = id === 2,
      v = homePose(),
      clock = t % 2.33;
    const run = act === 1,
      attack = act === 2,
      bound = act === 5 || act === 6,
      spin = act === 4;
    const antic = smooth(0.23, 0.61, clock) * (1 - smooth(0.61, 0.78, clock));
    const thrust = smooth(0.58, 0.85, clock) * (1 - smooth(0.95, 1.39, clock));
    const stop = sin(PI * clamp((clock - 1.2) / 0.25));
    const q = clamp((clock - 0.64) / 0.56),
      height = 4 * q * (1 - q);
    let x = solo ? 0 : act === 6 ? 39 : 29,
      z = solo ? 0 : -1,
      y = 0;
    let yaw = (solo ? -0.5 : -0.41) + 0.18 * sin(2.3 * t);
    v.sit = !attack && !bound && !run && !bird ? 0.48 + 0.45 * cos(t * 2.33) : 0;
    v.sniff = !attack && !bound && !run && !bird ? smooth(0.14, 0.54, sin(2.33 * t - 1.6)) * 0.78 : 0;
    v.wave =
      !run && !attack && !bound && !bird ? smooth(0.48, 0.94, cos(2.33 * t - 0.61)) * (1 - v.sniff) : 0;
    v.look = 0.35 * sin(2 * t) + 0.12;
    v.pitch = 0.065 - 0.075 * v.wave;
    v.walk = run ? 1 : 0;
    v.phase = t * (fox ? 13.4 : 11.5);
    v.flap = 9.2 * t;
    if (attack || bound) {
      v.load = antic;
      v.strike = thrust;
      v.reach = thrust;
      v.land = stop;
      v.recoil = smooth(.622,.675,clock) * (1 - smooth(.675, .92, clock));
      v.brace = max(antic, thrust);
      v.sit = 0;
      v.lift = (1 - 2 * q) * sin(PI * q);
      const air = bound || id === 0;
      if (air) {
        y = height * (solo ? 22 : 18);
        v.flight = smooth(0, 8, y);
      }
      const travel = smooth(0.61, 1.2, clock) - smooth(1.36, 2.33, clock);
      z += travel * (solo ? 15 : 10);
      x -= travel * (solo ? 12 : 5);
      v.walk = smooth(1.3, 1.66, clock) * (1 - smooth(1.96, 2.33, clock));
      yaw -= 0.24 * thrust;
    }
    if (bird) {
      v.flight = 1;
      y = (solo ? 22 : 12) + 7 * sin(t * 3.66) + v.load * 6 - 10 * v.reach;
      v.bank = 0.31 * sin(t * 2.73);
      z += 9 * sin(t * 2);
      x += sin(t * 2.17) * (solo ? 12 : 4.8);
    }
    if (spin) v.look -= 0.51;
    if (run) {
      yaw -= 0.39;
      z += 3 * sin(t * 3.42);
    }
    if (solo && act === 3) {
      const u = clamp((clock - 0.32) / 1.25);
      y = Stunts.pose(v, u, id) * 0.71;
      z = 19 * sin(PI * (u - 0.5));
      x = 10 - 20 * u;
    }
    return { pose: v, pos: [x, y, z], yaw };
  }
  return { reset, step, size, command, drawOrder, drawAssist, exhibit, homePose };
})();
