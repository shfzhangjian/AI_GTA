// Camera frustum smoothly changes from a parallel projection to the hero's view.
// The same ground coordinates, heights and occlusion ordering serve both views.
let eye = null;
function changeView(initial = false) {
  const g = G;
  if (!g) return;
  if (g.paper) Doodle.toggle(true);
  g.fp = !g.fp;
  if (g.fp && g.view < 0.06) {
    const focus =
      g.training?.foe ||
      g.waypoint ||
      g.boss ||
      g.seals
        .filter((o) => !o.done)
        .sort((a, b) => {
          const cost = (o) => abs(wrap(angle(g.p, o) + PI / 2)) + dist(g.p, o) / 1742;
          return cost(a) - cost(b);
        })[0];
    g.yaw = focus ? wrap(angle(g.p, focus) + PI / 2) : 0;
    g.tilt = 0;
    // A trial starts on the entrance shot. There is no previous overhead
    // shot to dissolve from here. Manual changes of view always interpolate.
    if (initial && g.trial) g.view = 1;
  }
  g.turn = null;
  g.lock = g.fp && g.training?.foe?.hp > 0 ? g.training.foe : initial && g.trial && g.fp ? g.boss : null;
  if (!g.training) {
    preferences.view = g.fp;
    save();
  }
  if (!initial) {
    playSound('hit', 0.59, 0.9);
    notice(g.fp ? '第三人称  ·  拖动环绕' : '俯视战场  ·  自由移动', 1.7);
  }
  updateHUD();
}
// g.fp is the saved perspective slot. Its endpoint is a third-person boom.
function switchTarget() {
  const g = G;
  if (!g?.fp) return;
  if (g.lock) {
    g.lock = null;
    g.turn = null;
    return;
  }
  let best = null,
    cost = Infinity;
  for (const f of g.foes) {
    if (f.hp <= 0 || f.flying || dist(g.p, f) > 775) continue;
    const yaw = angle(g.p, f) + PI * 0.5;
    const rank = dist(g.p, f) + abs(wrap(yaw - g.yaw)) * 168 - (f.kind === 'boss' ? 114 : 0);
    if (rank < cost) {
      cost = rank;
      best = f;
    }
  }
  g.lock = best;
  g.tilt = 0;
  const goal = best || seekGoal();
  if (goal) g.turn = angle(g.p, goal) + PI * 0.5;
}
function cameraMove(dt) {
  const g = G,
    p = g.p;
  if (!g.fp && g.view === 1) g.yaw = wrap(g.yaw);
  g.view = clamp(g.view + (g.fp ? dt : -dt) / 1.46);
  const ease = (k) => 1 - Math.exp(-k * dt);
  if (g.lock && (!g.fp || g.lock.hp <= 0 || g.lock.flying || dist(p, g.lock) > 835)) {
    g.lock = null;
    g.turn = null;
  }
  if (g.fp) {
    const h = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
    if (h) {
      g.turn = null;
      g.lock = null;
    }
    g.yaw += dt * h * 2.38;
    if (g.lock) {
      const sep = dist(p, g.lock);
      const coupled = p.acro?.mate && p.acro.t < 0.47;
      // Keep the sparring partner on the same side of the screen after
      // the counter. The ordinary lock-on approaches from the other side.
      const drill = g.training?.paired && g.training.foe === g.lock;
      const line = (drill ? g.exchangePair?.dir : null) ?? angle(p, g.lock);
      g.turn = coupled ? g.yaw : line + PI / 2 + (drill ? 1.28 : -1.06 * smooth(232, 49, sep));
    }
    if (g.turn != null) {
      const delta = wrap(g.turn - g.yaw);
      g.yaw += clamp(delta * ease(g.lock ? 9 : 7), -dt * 4.6, dt * 4.6);
      if (abs(delta) < 0.012 && !g.lock) g.turn = null;
    }
  } else if (!g.view) g.yaw = 0;
  let count = 0,
    overlap = 0;
  for (const f of g.foes) {
    if (f.hp <= 0 || f.flying || dist(p, f) > 172) continue;
    count++;
    const a = abs(wrap(angle(p, f) - g.yaw + PI * 0.5));
    overlap = max(overlap, smooth(143, 55, dist(p, f)) * (1 - smooth(0.19, 0.75, a)));
  }
  g.framing = mix(g.framing || 0, g.fp && !g.lock ? overlap : 0, ease(overlap > 0.4 ? 5.6 : 3.1));
  const boss = g.boss && g.boss.hp > 0 ? smooth(535, 130, dist(p, g.boss)) : 0;
  const group =
    g.party?.reduce((total, s) => total + (s.p === p ? 0 : 0.17 * smooth(265, 65, dist(p, s.p))), 0) || 0;
  g.pull = mix(
    g.pull || 0,
    clamp((count - 1) * 0.17 + group + boss * 0.72 + p.form.air * 0.21 + p.form.tuck * 0.29),
    ease(4),
  );
  g.lookAhead = mix(g.lookAhead || 0, p.walk * 15 + p.form.tuck * 8, ease(5));
  g.high = mix(g.high || 0, p.form.z * 0.49, ease(8));
  g.lockWeight = mix(g.lockWeight || 0, g.lock ? 1 : 0, ease(8));
  if (p.silk || g.silkZoom) {
    const catchZoom = !g.paper && p.silk ? (p.silk.kind === 'throw' ? 0 : 0.042) : 0;
    g.silkZoom = mix(g.silkZoom || 0, catchZoom, ease(12));
    if (!catchZoom && g.silkZoom < 0.0001) g.silkZoom = 0;
  }
  airCamera(g, dt);
  actionCamera(g, dt);
}
// The orbit belongs to this spectator only. Never send it as a movement or aim
// angle. Offsets spring back even if a partner disappears mid-flight.
function airCamera(g, dt) {
  const p = g.p,
    a = p.acro;
  if (g.paper || g.view === 0 || g.airShot?.round !== g.round) g.airShot = null;
  if (g.paper || !g.view || (!a && !g.airShot)) return;
  const s = (g.airShot ??= { round: g.round, orbit: 0, close: 0, x: 0, y: 0, height: 0, dolly: 0 });
  let orbit = 0,
    close = 0,
    x = 0,
    y = 0,
    height = 0,
    dolly = 0;
  if (a && !g.won) {
    const mate = g.party?.find((q) => q.id === a.mate)?.p;
    const base = a.kind === 'base',
      flip = a.kind === 'flip',
      lead = base ? mate?.acro || a : a,
      t = a.t;
    const direction = lead.flight?.dir ?? lead.dir,
      front = direction + PI / 2,
      follow = g.yaw - (g.framing || 0) * 0.84;
    if (s.kind !== a.kind || t < s.t) {
      // A teammate can approach from behind or from either flank. Aim across
      // the support axis so the brace and the sole don't hide behind a head.
      const axis = (lead.baseDir ?? direction) - (lead.pole ? 0 : PI / 2),
        skew = lead.pole ? 0.43 : 0.12,
        left = axis - skew,
        right = axis + PI + skew;
      s.plant = abs(wrap(left - follow)) < abs(wrap(right - follow)) ? left : right;
      const side = flip ? 1.26 : 0.83;
      s.side = abs(wrap(front + side - follow)) < abs(wrap(front - side - follow)) ? side : -side;
    }
    s.kind = a.kind;
    s.t = t;
    const weight = smooth(0, 0.145, t) * (1 - smooth(base ? 0.4 : 0.46, base ? 0.6 : 0.87, t));
    const framing = clamp(wrap(front + s.side - follow), -1.23, 1.23),
      profile = clamp(wrap(s.plant - follow), -1.23, 1.23);
    orbit = weight * (flip ? 0.32 * framing : mix(profile, framing, smooth(0.35, 0.75, t)));
    if (flip) {
      close = weight * 0.32;
      dolly = weight * (a.counter ? -12 : 9);
    } else {
      // Start as a low two-shot. Follow the contact patch while it compresses,
      // then give the attacker room to cross the frame towards the opponent.
      close = weight * (1 - smooth(0.36, 0.535, t));
      const ahead = base ? 0 : smooth(0.33, 0.6, t) * (1 - smooth(0.75, 1, t));
      x = ((mate?.x ?? p.x) - p.x) * 0.5 * close + 34 * cos(direction) * ahead;
      y = ((mate?.y ?? p.y) - p.y) * 0.5 * close + 34 * sin(direction) * ahead;
      height = (-g.high - 16) * close + 10 * ahead;
      dolly = -(45 + 44 * g.pull) * close + 23 * ahead;
    }
  } else s.kind = '';
  const fade = 1 - Math.exp(-dt * 16);
  s.orbit += clamp((orbit - s.orbit) * fade, -4.75 * dt, 4.75 * dt);
  s.close = mix(s.close, close, fade);
  s.height = mix(s.height, height, fade);
  s.dolly = mix(s.dolly, dolly, fade);
  s.x = mix(s.x, x, fade);
  s.y = mix(s.y, y, fade);
  if (!a && abs(s.orbit) + abs(s.close) + hypot(s.x, s.y, s.height, s.dolly) < 0.001) g.airShot = null;
}
// A player owns their camera even during a shared hit stop. The server sends
// the action and the contact point. All lens and orbit state stays local.
function localRelay(g) {
  const r = g.relay,
    id = g.p.pid;
  return r && id != null && (g.training?.trio || id === r.by || id === r.assist || id === r.finisher)
    ? r
    : null;
}
const revealLength = { guard: 0.37, parry: 0.56, counter: 0.68, ultimate: 1.18 };
function localReveal(g) {
  const a = g.p.reveal || g.showcase;
  return a && a.pid === g.p.pid && g.time - a.since < revealLength[a.kind] ? a : null;
}
// During an exchange the outgoing fighter's reaction is part of the shot.
// Keep the original contact and both ends of every participating body in
// the final, damped frustum. All of this state belongs to the local camera.
function stageGroup(s, actors, points, age, point) {
  s.principals = actors.map((p) => p.pid);
  s.fitPoints = points;
  s.impact = 1 - smooth(0.015, 0.115, age);
  for (const p of actors) {
    const z = p.form.z;
    points.push([p.x, p.y, z, 10], [p.x, p.y, z + 76, 10]);
  }
  if (point && age < 0.16) {
    s.contact = [point.x, point.z, point.y];
    points.push([point.x, point.y, point.z, 14]);
  }
}
// Reserve headroom for the next few frames of flight. Recenter the group
// along the screen axis without dragging the camera toward the back row.
function groupAim(points, x, y, h, yaw, climb) {
  const cs = cos(yaw),
    sn = sin(yaw);
  let left = 0,
    right = 0,
    top = h,
    bottom = h;
  for (const [px, py, pz] of points) {
    const u = (px - x) * cs + (py - y) * sn;
    left = min(left, u);
    right = max(right, u);
    top = max(top, pz);
    bottom = min(bottom, pz);
  }
  const shift = (left + right) * mix(0.23, 0.44, smooth(135, 278, ((right - left) * H) / W));
  return [
    x + cs * shift,
    y + sn * shift,
    mix(h, (bottom + top) * 0.5, smooth(109, 231, top - bottom) * 0.86) + clamp(climb * 0.037, -17, 16),
  ];
}
// The pair clock can be replicated, but the viewing side and manual
// override belong to this player. Do not follow a remote seat's exchange.
function localExchange(g, base) {
  const r = g.exchangePair;
  if (!r || r.pid !== (g.p.pid || 1) || !g.fp || g.won) {
    g.exchangeLook = null;
    return null;
  }
  const f = g.foes.find((o) => o.uid === r.uid && o.hp > 0);
  if (!f) return null;
  let c = g.exchangeLook;
  if (!c || c.uid !== r.uid || r.age < c.age) {
    const d = wrap(base + (g.take?.orbit || 0) - r.dir - PI / 2);
    c = g.exchangeLook = { uid: r.uid, side: d < 0 ? -1 : 1, reserve: 0 };
  }
  if (
    keys.has('ArrowLeft') ||
    keys.has('ArrowRight') ||
    (c.locked && !g.lock) ||
    (g.lock && g.lock.uid !== r.uid) ||
    (c.age != null && (g.tilt !== c.tilt || (!g.lock && abs(wrap(g.yaw - c.yaw)) > 0.0001)))
  )
    c.manual = true;
  Object.assign(c, { age: r.age, yaw: g.yaw, tilt: g.tilt, locked: !!g.lock });
  return c.manual ? null : { r, f, c };
}
// One continuous rail per weapon. Knots are keyed to the host's beat
// clock, not the video frame rate. Fields: beat, side angle, pitch, boom,
// lens shift. A hold on the second or fourth beat also holds the rail.
const exchangeRails = {
  // Staff: descend across the guard, crane up to read the sidestep.
  1: [
    [0, 1.28, 0.42, 214, 0],
    [1.24, 1.78, 0.13, 168, 0.04],
    [2.7, 2.02, 0.48, 201, 0],
    [3.92, 1.56, 0.21, 178, 0.03],
    [4.59, 1.25, 0.065, 152, 0.06],
    [5, 1.28, 0.19, 186, 0.02],
  ],
  // Spear: travel alongside the thrust before looking down the shaft.
  2: [
    [0, 1.28, 0.18, 232, 0.02],
    [1.6, 0.98, 0.075, 201, 0.06],
    [2.66, 1.65, 0.37, 228, 0],
    [3.48, 1.96, 0.28, 197, 0.02],
    [4.57, 1.72, 0.09, 165, 0.03],
    [5, 1.49, 0.18, 208, 0],
  ],
  // Baton: a shorter, closer pass with a low return under the check.
  3: [
    [0, 1.28, 0.23, 176, 0],
    [0.61, 1.62, 0.14, 141, 0.03],
    [1.83, 2.1, 0.33, 172, 0.01],
    [2.75, 1.8, 0.42, 158, 0],
    [3.6, 1.43, 0.18, 143, 0.03],
    [4.56, 1.1, 0.045, 129, 0.04],
    [5, 1.31, 0.17, 167, 0],
  ],
};
function exchangeDirection(g, { r, f, c }, s, base, dt) {
  const t = r.beat + clamp(r.u),
    rail = exchangeRails[r.weapon];
  let i = 1;
  while (i < rail.length - 1 && t > rail[i][0]) i++;
  const a = rail[i - 1],
    b = rail[i],
    u = smooth(a[0], b[0], t);
  const yaw = r.dir + PI / 2 + c.side * mix(a[1], b[1], u);
  const pitch = mix(a[2], b[2], u),
    focus = mix(a[4], b[4], u);
  const p = g.p,
    points = [],
    age = r.point ? max(0, g.time - r.at) : Infinity;
  stageGroup(s, [p], points, age, r.point);
  s.subjects = [r.uid];
  // Compute the view bounds from the solved grips, including the back end
  // of a sliding spear and the variable length of the opening baton.
  for (const o of [p, f]) {
    const m = o.paired;
    if (!m) {
      points.push([o.x, o.y, 0, 13], [o.x, o.y, 71 * PairRig.size(o), 12]);
      continue;
    }
    const rod = PairRig.rod(o, m);
    const torso = Ink3.frame(rod.b, m.hip, m.twist, m.lean, m.bank);
    const head = Ink3.pt(torso, [0, 30.8, 0]);
    points.push([head[0], head[2], head[1], 16 * PairRig.size(o)]);
    for (const foot of m.feet) {
      const v = Ink3.pt(rod.b, foot);
      points.push([v[0], v[2], v[1], 10]);
    }
    for (const v of [rod.a, rod.tip]) points.push([v[0], v[2], v[1], 5]);
  }
  // The mark is the last verified contact, never an inferred hit on a miss.
  const pull = 1 - smooth(0.035, 0.24, age);
  const lead = 0.47 + 0.09 * smooth(1.5, 2.5, t) - 0.09 * smooth(2.8, 3.5, t) + 0.1 * smooth(3.7, 4.55, t);
  let x = mix(p.x, f.x, lead),
    y = mix(p.y, f.y, lead),
    h = 38;
  if (pull) {
    x += clamp(r.point.x - x, -26, 26) * 0.28 * pull;
    y += clamp(r.point.y - y, -26, 26) * 0.28 * pull;
    h += clamp(r.point.z - h, -14, 14) * 0.3 * pull;
  }
  [x, y, h] = groupAim(points, x, y, h, yaw, 0);
  const focal = H * (0.68 + 0.23 * smooth(0.58, 1.32, W / H)) * (1 + focus);
  const fit = safeBoom(points, x, y, h, cos(yaw), sin(yaw), cos(pitch), sin(pitch), focal);
  // Release extra headroom slowly so a blade passing the camera does not
  // cause a one-frame zoom. The final damped frustum gets checked again.
  c.reserve = max(fit, c.reserve - dt * 64);
  const boom = max(c.reserve, mix(a[3], b[3], u) - pull * (r.beat === 4 ? 10 : 5));
  return { x, y, h, pitch, boom, focus, orbit: wrap(yaw - base), weight: 1, speed: 12, arc: 1.75 };
}
// See the two outside parries and their counters in the same frame. Use
// the centre fighter's line to carry the shot into the airborne exchange.
function troupeDirection(g, troupe, s, base) {
  const push = smooth(0.18, 2.8, troupe.t);
  const actors = (g.party || g.team).map((q) => q.p);
  const foes = g.foes.filter((f) => f.hp > 0);
  s.subjects = foes.map((f) => f.uid);
  const points = [];
  for (const f of foes) {
    const h = f.juggle?.z || 0;
    points.push([f.x, f.y, h, 17], [f.x, f.y, h + 77 * Clash.scale(f), 17]);
  }
  stageGroup(s, actors, points, Infinity, null);
  const yaw = -2.27 - 0.23 * push;
  // A high, oblique reverse of the same formation keeps crossed poles apart.
  // It stays on the same side of the axis when lift takes over.
  const pitch = g.training.highAngle ? 1.01 - 0.12 * push : 0.51 - 0.14 * push;
  const [x, y, h] = groupAim(points, 0, -84 + 12 * push, 44, yaw, 0);
  const focal = H * (0.68 + 0.23 * smooth(0.58, 1.32, W / H));
  const boom = max(
    358 - 17 * push,
    safeBoom(points, x, y, h, cos(yaw), sin(yaw), cos(pitch), sin(pitch), focal),
  );
  return { x, y, h, pitch, boom, weight: 1, orbit: wrap(yaw - base), speed: 11, arc: 1.38 };
}
function relayDirection(g, r, opening, opener, s, base) {
  const uid = (r || opening).uid;
  const victim = g.foes.find((f) => f.uid === uid);
  s.subjects = [uid];
  const f = r || victim || at(opener, opening.dir, opening.radius);
  const follow = base + s.orbit;
  const t = r ? max(0, g.time - r.since) : opening.t;
  const rise = r?.stage === 'rise',
    air = r?.stage === 'air',
    smash = r?.stage === 'smash';
  const land = r?.stage === 'land',
    fall = r?.stage === 'fall';
  const id = opening ? opener.pid : rise ? r.by : air ? r.assist : r.finisher;
  const party = g.party || g.team || [];
  const ids = r ? [r.by, r.assist, r.finisher] : [opener.pid];
  // Establish the line only once. The two incoming fighters can arrive
  // from opposite sides; a new profile for each one would reverse motion.
  const fresh =
    s.relayUid !== uid ||
    (opening ? s.launch != null || t < s.windup : s.launch != null && s.launch !== r.started);
  if (fresh) {
    s.relayUid = uid;
    s.wings = party.filter((q) => q.p.hp > 0 && (g.training?.trio || dist(f, q.p) < 182)).map((q) => q.id);
  }
  s.windup = opening?.t;
  s.launch = r?.started;
  const actors = party
    .filter((q) => q.p.hp > 0 && (ids.includes(q.id) || s.wings.includes(q.id)))
    .map((q) => q.p);
  const actor = actors.find((p) => p.pid === id);
  if (fresh) {
    const dir = (r || opening).dir;
    const axis = dir + (cos(dir - follow) < 0 ? PI : 0);
    const lane = openLane(f, actors, actor, axis, follow, 0.63);
    // A camera already watching the wings has a clear line down the
    // centre. Stay with that line as they trade places on the launch.
    s.profile = s.troupe ? follow - 0.16 : follow + clamp(wrap(lane - follow), -1.49, 1.49);
    s.sideOn = cos(axis - dir) < 0 ? -1 : 1;
  }
  const age = r ? max(0, g.time - r.last) : Infinity;
  const level = r?.z || 0,
    top = level + (victim ? 82 * Clash.scale(victim) : 84);
  stageGroup(
    s,
    actors,
    [
      [f.x, f.y, level, 11],
      [f.x, f.y, top, 12],
    ],
    age,
    r?.point,
  );
  const lift = r ? smooth(0, 0.27, g.time - r.started) : 0;
  const pass = air ? smooth(0, 0.29, t) : smash || fall || land ? 1 : 0;
  const press = smash ? smooth(0, 0.34, t) : fall || land ? 1 : 0;
  const drop = land ? 1 : fall ? smooth(0.02, 0.21, t) : 0;
  const settle = land ? smooth(0, 0.38, t) : 0;
  const reaction = 1 - smooth(0.035, 0.18, age);
  const aim = actor ? (0.39 - 0.12 * lift + 0.11 * pass) * (1 - drop) : 0;
  let x = mix(f.x, actor?.x ?? f.x, aim),
    y = mix(f.y, actor?.y ?? f.y, aim);
  let h = mix(level + 44, (actor?.form.z || 0) + 41, aim);
  if (reaction && r?.point) {
    x = mix(x, r.point.x, 0.28 * reaction);
    y = mix(y, r.point.y, 0.28 * reaction);
    h = mix(h, r.point.z, 0.19 * reaction);
  }
  [x, y, h] = groupAim(s.fitPoints, x, y, h, follow, victim?.juggle?.vz || 0);
  const yaw =
    s.profile +
    s.sideOn * (0.11 - 0.19 * lift - 0.13 * pass + 0.19 * press + 0.21 * drop) +
    (s.troupe ? 0.48 * settle : 0);
  const pitch = g.training?.highAngle
    ? 0.89 - 0.28 * lift - 0.05 * pass + 0.15 * drop - 0.22 * settle
    : 0.39 - 0.25 * lift + 0.06 * pass + 0.08 * press + 0.34 * drop - 0.17 * settle;
  const focus = 0.042 * pass * (1 - drop) + 0.024 * reaction;
  const focal = H * (0.68 + 0.23 * smooth(0.58, 1.32, W / H)) * (1 + focus);
  const weight = opening
    ? s.troupe
      ? 1
      : smooth(0, 0.16, t)
    : (land ? 1 - smooth(0.31, 0.84, t) : 1) * smooth(390, 306, dist(r, g.p));
  const boom = max(
    313 + 23 * lift - 68 * pass + 54 * press + 111 * drop - 24 * settle,
    safeBoom(s.fitPoints, x, y, h, cos(follow), sin(follow), cos(pitch), sin(pitch), focal),
  );
  return {
    x,
    y,
    h,
    boom,
    pitch,
    focus,
    weight,
    orbit: wrap(yaw - base),
    speed: fall ? 28 : 16,
    arc: opening || rise ? 2.52 : 1.54,
  };
}
// Each row gives game time, orbit on the chosen flank, pitch, distance and
// aim height. Solo shots use the boss's scale and a height offset. A full
// party needs an absolute distance and height independent of boss size.
const bossCues = [
  {
    // Infinity. Keep the hands centred on the wheel as the seal opens.
    enter: [
      [0, 0.18, -0.32, 198, 1],
      [0.66, 0.03, -0.14, 112, 1],
      [1.07, 0, 0.31, 145, -6],
      [1.51, 0.09, 0.09, 121, 0],
    ],
    morph: [
      [0, 0.61, 0.27, 153, 1],
      [0.5, 0.13, 0.03, 111, 0],
      [0.98, 0, -0.185, 121, 4],
      [1.26, 0.08, -0.02, 186, 1],
    ],
    cast: [
      [0, 0.48, 0.12, 148, 0],
      [0.48, 0.16, -0.11, 117, 1],
      [0.77, 0.22, -0.06, 149, 3],
      [1.03, 0.54, 0.19, 204, 0],
    ],
    finish: [
      [0, -0.12, 0.33, 406, 79],
      [0.74, 0, -0.124, 277, 92],
      [0.88, 0, -0.08, 288, 90],
      [1.23, 0.09, 0.21, 407, 68],
    ],
    fall: [
      [0, 0, 0.21, 407, 68],
      [0.42, -0.08, 0.56, 449, 46],
      [0.8, -0.21, 0.82, 523, 38],
    ],
  },
  {
    // Frost. Follow the lifted spear to the ice, then travel parallel to
    // its thrust. Keep the shaft clear of the face through the kneel.
    enter: [
      [0, 1.08, 0.39, 225, 5],
      [0.7, 0.57, -0.05, 156, 0],
      [1.12, 0.33, -0.14, 183, -5],
      [1.48, 0.24, 0.14, 155, 0],
    ],
    morph: [
      [0, 0.97, 0.19, 182, 0],
      [0.68, 0.53, -0.13, 153, 2],
      [1.105, 0.74, 0.54, 217, -7],
      [1.35, 0.88, 0.6, 225, -6],
    ],
    cast: [
      [0, 0.6, 0.32, 179, 1],
      [0.46, 0.94, 0.09, 153, 2],
      [0.87, 1.27, 0.055, 171, -1],
      [1.09, 1.24, 0.24, 191, 0],
    ],
    finish: [
      [0, -0.29, 0.23, 397, 78],
      [0.42, -0.22, 0.08, 352, 85],
      [0.8, 0, 0.025, 306, 102],
      [1.27, 0.27, 0.26, 405, 73],
    ],
    fall: [
      [0, 0, 0.26, 405, 73],
      [0.47, 0.32, 0.39, 446, 49],
      [0.82, 0.52, 0.36, 473, 51],
    ],
  },
  {
    // Ember. See the stone under the staff on entry. Reverse the crane
    // move when the boss raises it, then follow the weight into the crater.
    enter: [
      [0, 0.86, 0.84, 212, -12],
      [0.65, 0.48, 0.35, 148, -1],
      [1.04, 0.57, 0.085, 137, -6],
      [1.3, 0.81, 0.25, 182, -1],
    ],
    morph: [
      [0, 1.04, 0.62, 181, -3],
      [0.57, 0.74, 0.23, 142, 1],
      [0.97, 0.4, -0.18, 145, 4],
      [1.29, 0.36, -0.025, 188, 4],
    ],
    cast: [
      [0, 0.44, -0.12, 147, 1],
      [0.48, 0.65, -0.16, 142, 2],
      [0.87, 0.95, 0.61, 202, -6],
      [1.04, 1, 0.78, 221, -6],
    ],
    finish: [
      [0, 0.21, 0.48, 421, 82],
      [0.7, 0.03, 0.079, 305, 104],
      [0.82, 0, 0.14, 310, 102],
      [1.18, -0.11, 0.63, 429, 63],
    ],
    fall: [
      [0, 0, 0.63, 429, 63],
      [0.48, 0.15, 1.02, 512, 29],
      [0.83, 0.24, 0.96, 558, 27],
    ],
  },
  {
    // Jade. Cross the flight path of the blades, allowing space at both
    // shoulders for the doubles. Follow through as the wings scatter.
    enter: [
      [0, 1.04, -0.03, 202, 0],
      [0.49, 0.51, 0.22, 151, 0],
      [1.06, -0.36, 0.06, 138, -2],
      [1.48, -0.54, -0.065, 161, 0],
    ],
    morph: [
      [0, 0.98, -0.08, 146, 1],
      [0.5, 0.64, 0.11, 153, 2],
      [1.02, -0.19, 0.35, 211, -4],
      [1.32, -0.47, 0.29, 193, -3],
    ],
    cast: [
      [0, 1.03, 0.47, 189, -3],
      [0.46, 0.62, 0.22, 147, 1],
      [0.84, -0.095, 0.12, 186, 1],
      [1.09, -0.44, 0.27, 215, 0],
    ],
    finish: [
      [0, -0.59, 0.31, 415, 74],
      [0.52, -0.26, 0.18, 343, 85],
      [0.79, 0, 0.06, 281, 90],
      [1.27, 0.42, 0.31, 397, 67],
    ],
    fall: [
      [0, 0, 0.31, 397, 67],
      [0.46, 0.41, 0.61, 466, 46],
      [0.82, 0.73, 0.51, 492, 39],
    ],
  },
];
// Monotone Hermite curves keep the crane moving through intermediate keys
// without overshooting a change of direction at a contact or a landing.
function lensCue(keys, t) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] < t) i++;
  const a = keys[i],
    b = keys[i + 1],
    dt = b[0] - a[0],
    k = clamp((t - a[0]) / dt);
  function channel(n) {
    const slope = (i) => (keys[i + 1][n] - keys[i][n]) / (keys[i + 1][0] - keys[i][0]);
    const tangent = (i) => {
      if (i === 0 || i === keys.length - 1) return 0;
      const l = slope(i - 1),
        r = slope(i);
      return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
    };
    return (
      mix(a[n], b[n], k * k * (3 - 2 * k)) + dt * k * (1 - k) * ((1 - k) * tangent(i) - k * tangent(i + 1))
    );
  }
  return { orbit: channel(1), pitch: channel(2), distance: channel(3), aim: channel(4) };
}
// The lens first rides beside the captured shaft. Once the other fighter
// closes, both clients stay on one side of the pair's line of action.
function pinShot(g) {
  const f = g.boss,
    b = f?.bind;
  if (!b || g.won || dist(g.p, f) > 580) return null;
  const ids = [b.pid, b.partner].filter(Boolean);
  return {
    kind: 'bind',
    uid: f.uid,
    x: f.x,
    y: f.y,
    dir: f.heading,
    bind: b,
    members: ids,
    bound: true,
    shared: true,
    pid: b.partner || b.pid,
    since: g.time - b.t,
    duration: b.duration,
    binder: b.pid,
    breaker: b.partner,
  };
}
// Score the projected positions, not the order of the seats. A different
// party, reach or side of attack can change which shoulder is exposed.
function openLane(f, players, lead, axis, follow, limit) {
  let best = -Infinity,
    choice = axis;
  for (let i = -13; i <= 13; i++) {
    const a = axis + (i * limit) / 13;
    const lanes = [];
    let score = -1.38 * abs(wrap(a - follow)) - 0.48 * abs(wrap(a - axis));
    for (const p of players) {
      const dir = p.airAction?.slot ?? angle(f, p);
      const lane = dir - a;
      const reach = min(134, max(66, dist(f, p)));
      const x = (cos(lane) * reach) / (1 - (sin(lane) * reach) / 394);
      score += (p === lead ? 3 : 1.4) * smooth(8, 61, abs(x));
      for (const l of lanes) score += 1.45 * smooth(10, 52, abs(x - l));
      lanes.push(x);
    }
    if (score > best) {
      choice = a;
      best = score;
    }
  }
  return choice;
}
// Fit the heads, heels, and moving knot again in the *damped* camera frame.
// This catches abrupt vertical acceleration and lost snapshots without
// making the camera lag behind both attacker and victim while they descend.
function safeBoom(points, x, y, z, cs, si, co, s, focal) {
  let need = 0;
  for (const [px, py, pz, radius] of points) {
    const dx = px - x,
      dy = py - y,
      dz = pz - z;
    const across = dx * cs + dy * si,
      depth = dx * si - dy * cs;
    const vertical = depth * s + dz * co;
    const span = max(
      (abs(across) + radius) / (0.444 * W),
      (abs(vertical) + radius) / ((vertical > 0 ? 0.398 : 0.413) * H),
    );
    need = max(need, focal * span + dz * s - depth * co);
  }
  return need;
}
function boundDirection(g, r, s, base) {
  const f = g.boss,
    b = r.bind,
    kind = r.kind,
    scale = Clash.scale(f);
  const party = g.party || g.team || [];
  const players = party
    .filter((v) => r.members.includes(v.id) && v.p.hp > 0 && dist(v.p, f) < 385)
    .map((v) => v.p);
  const player = (id) => players.find((p) => p.pid === id);
  const binder = player(r.binder),
    other = player(r.breaker),
    lead = player(r.pid);
  const t = max(0, g.time - r.since),
    u = clamp(t / r.duration);
  const follow = base + s.orbit;
  const pose = Duel.motion(f),
    lift = (pose?.lift || 0) * scale;
  const crown = Clash.body(f, g.p, pose)[1][0];
  const head = crown[1] + (f.variant === 2 ? 28 : 24) * scale;
  const center = (lift + head) / 2;
  const front = (r.dir ?? f.heading ?? angle(f, g.p)) - PI / 2;
  const point = b?.point || binder?.silk?.anchor;
  const down = kind === 'fall',
    end = kind === 'finish';
  const first =
    !s.bound ||
    s.boss !== kind ||
    (kind === 'chain' && s.slate !== r.since) ||
    (b && b.partner !== s.partner);
  if (first) {
    const axis = b && binder ? angle(f, binder) - PI / 2 : front;
    const lane = openLane(f, players, lead, axis, follow, b ? 1.54 : end ? 0.57 : 1.04);
    // A new strike may change the subject, but it must not whip the lens
    // through the boss. Handoffs are limited to a short arc.
    const crop = !s.bound ? 1.4 : down ? 0.12 : kind === 'chain' ? 0.29 : 0.49;
    s.pairAxis = follow + clamp(wrap(lane - follow), -crop, crop);
    if (!s.bound) s.pairSide = sin(s.pairAxis - axis) >= 0 ? 1 : -1;
    s.slate = r.since;
    s.partner = b?.partner;
  }
  const sign = s.pairSide;
  const points = [
    [crown[0], crown[2], head, 4],
    [f.x, f.y, lift, 8],
  ];
  const hit = r.points?.at(-1);
  const age = b?.point ? b.impact : hit ? max(0, g.time - hit.t) : Infinity;
  stageGroup(s, players, points, age, hit);
  let x = f.x,
    y = f.y,
    h = center,
    yaw = s.pairAxis,
    pitch = 0.2,
    boom = 294,
    weight = 1,
    speed = 19,
    arc = 2.5,
    focus = 0;
  s.silkPoint = null;
  if (b) {
    const stretch = smooth(0, 0.33, t),
      wind = smooth(0.02, 0.42, b.wind || 0);
    const snap = b.point ? smooth(0, 0.157, b.impact || 0) : 0;
    const target = binder || g.p;
    const ally = other || target;
    const handover = 0.42 * smooth(0, 0.38, b.wind || 0) + 0.58 * smooth(0.026, 0.24, b.impact || 0);
    const pull = 0.49 - 0.19 * handover;
    x = mix(f.x, mix(target.x, ally.x, handover), pull);
    y = mix(f.y, mix(target.y, ally.y, handover), pull);
    h = mix(center, 43, pull);
    pitch = 0.3 - 0.208 * stretch + 0.19 * wind - 0.13 * snap;
    yaw += sign * (0.14 - 0.23 * stretch + 0.24 * wind - 0.21 * snap);
    boom = 346 - 96 * stretch + 64 * wind - 32 * snap;
    speed = 20;
    focus = 0.059 * stretch + 0.048 * snap;
    if (point?.length === 3) {
      const [gx, gz, gy] = point;
      const aim = b.point ? 0.41 : 0.26 * stretch * (1 - 0.5 * wind);
      x = mix(x, gx, aim);
      y = mix(y, gy, aim);
      h = mix(h, gz, 0.61 * aim);
      s.silkPoint = point;
      points.push([gx, gy, gz, 15]);
    }
  } else if (kind === 'break') {
    // Widen as the formation opens, descend to the launcher’s shoulder.
    const pull = smooth(0, 0.7, t);
    yaw += sign * (0.19 - 0.37 * pull);
    pitch = 0.24 - 0.21 * pull;
    boom = 277 + 75 * sin(PI * pull);
    h = center - 8 * pull;
  } else if (kind === 'chain') {
    const drive = smooth(0.04, 0.29, t);
    const release = hit ? smooth(0.075, 0.29, age) : 0;
    const launch = r.index === 0;
    const climb = launch && hit ? smooth(0.005, 0.24, age) : 0;
    const next = player(r.members[(r.index + 1) % r.members.length]);
    yaw += sign * (0.188 - 0.286 * drive + 0.046 * release);
    pitch = launch ? 0.087 - 0.18 * climb : 0.035 + 0.05 * r.index - 0.07 * drive;
    boom = 322 - 61 * drive + 47 * release + climb * 35;
    speed = 23;
    arc = 1.52;
    if (lead) {
      const weight = 0.19 + 0.19 * drive - 0.13 * release;
      x = mix(f.x, lead.x, weight);
      y = mix(f.y, lead.y, weight);
      h = mix(center, lead.form.z + 42, 0.29) + climb * 14;
      if (next && r.index < 3) {
        x = mix(x, next.x, 0.19 * release);
        y = mix(y, next.y, 0.19 * release);
      }
    }
    focus = 0.068 * sin(PI * u);
  } else if (end) {
    const dive = hit ? smooth(0.062, 0.36, age) : 0,
      press = smooth(0.27, 0.794, t);
    yaw += sign * (-0.23 + 0.26 * press + 0.17 * dive);
    pitch = 0.166 - 0.256 * press + 0.51 * dive;
    boom = 357 - 77 * press + 108 * dive;
    focus = 0.085 * press * (1 - dive);
    h = mix(center, 0.5 * (head + min(lift, ...players.map((p) => p.form.z))), 0.89) + 7 * press - 9 * dive;
    speed = 21;
  } else if (down) {
    // Travel with the falling boss, looking down past the shoulders, then
    // settle at a wide angle as the fragments hit the ground.
    const snap = smooth(0.006, 0.426, t);
    pitch = 0.42 + [0.33, 0.24, 0.61, 0.41][f.variant || 0] * snap - 0.098 * smooth(0.58, 0.96, t);
    yaw += sign * (0.39 * snap + 0.13 * smooth(0.53, 1, t));
    boom = 369 + 135 * snap;
    h = mix(center, max(28, lift + 32), 0.68 * snap);
    speed = 31;
    weight = 1 - smooth(0.73, 1, u);
  }
  if (hit && s.impact) {
    x = mix(x, hit.x, 0.24 * s.impact);
    y = mix(y, hit.y, 0.24 * s.impact);
    h = mix(h, hit.z, 0.18 * s.impact);
  }
  const climb = r.flight ? r.flight.speed - r.flight.gravity * (g.time - r.flight.at) : 0;
  [x, y, h] = groupAim(points, x, y, h, follow, climb);
  const focal = H * (0.68 + 0.23 * smooth(0.58, 1.32, W / H)) * (1 + focus);
  boom = max(boom, safeBoom(points, x, y, h, cos(follow), sin(follow), cos(pitch), sin(pitch), focal));
  return { x, y, h, boom, weight, pitch, orbit: wrap(yaw - base), arc, speed, focus };
}
// Look along the attack axis from the boss's side of the arena. Camera
// movement lives entirely on this client and never contributes to aim.
function bossDirection(g, shot, s, base) {
  const { kind, since, duration, dir } = shot;
  const t = max(0, g.time - since),
    u = clamp(t / duration);
  const f = g.boss || shot,
    scale = f.r ? Clash.scale(f) : 2.2;
  const variant = f.variant || 0;
  const keys = bossCues[variant]?.[kind];
  const cue = keys && lensCue(keys, t);
  const follow = base + s.orbit,
    front = dir - PI / 2;
  const party = g.party || g.team || [];
  const actor = party.find((q) => q.id === shot.pid)?.p;
  const group = party.filter((q) => shot.members?.includes(q.id) && q.p.hp > 0 && dist(q.p, f) < 385);
  const first = s.slate !== since || s.boss !== kind;
  const hit = shot.points?.at(-1);
  const age = hit ? max(0, g.time - hit.t) : Infinity;
  if (first) {
    const delta = wrap(follow - front);
    s.flank = abs(delta) < 0.18 ? (f.arm ? 1 : -1) : Math.sign(delta);
    s.axis = front;
    if (kind === 'repulse') {
      // Choose a common camera side for both kicks so the second attacker
      // can enter the shot without a reverse cut across the line of action.
      const [first, next] = shot.targets || [];
      const profile = (direction, yaw) => {
        const front = direction - PI / 2;
        return front + (wrap(yaw - front) < 0 ? -1 : 1) * 1.18;
      };
      s.axis = shot.blast ? follow : profile(first?.dir ?? dir, follow);
      s.nextKick = next ? clamp(wrap(profile(next.dir, s.axis) - s.axis), -0.65, 0.65) : 0;
    }
    if (kind === 'chain' && actor) {
      // A head-on camera puts the middle fighter in front of the boss.
      // A pure profile instead hides the far partner behind the middle
      // fighter. Track the occupied lane from a three-quarter angle.
      const side = wrap(angle(f, actor) - dir);
      const offset = abs(side) < 0.4 ? s.flank * 0.67 : Math.sign(side) * 0.26;
      s.axis = front + offset;
      s.flank = Math.sign(offset);
    }
    if (kind === 'finish') {
      // Estimate the projected shoulder positions at contact using the
      // same weapon lengths as the attack. Foreshorten the back row.
      const impact = lensCue(keys, 0.8);
      const lanes = group.map(({ p }) => ({
        angle: (p.airAction?.slot ?? angle(f, p)) - PI / 2,
        reach: max(12 + scale * 16.5, 0.91 * Arms.reach(p.weapon) + scale * 6),
      }));
      let best = -Infinity;
      for (let i = -9; i <= 9; i++) {
        const a = front + 0.101 * i;
        const cols = lanes.map((l) => {
          const d = a - l.angle;
          return (l.reach * sin(d)) / (1 - (l.reach * cos(d) * cos(impact.pitch)) / impact.distance);
        });
        let score = -0.32 * abs(wrap(a - follow)) + 1.4 * cos(a - front);
        for (let j = 0; j < cols.length; j++) {
          score += smooth(5, 35, abs(cols[j]));
          for (let k = 0; k < j; k++) score += 1.37 * smooth(10, 49, abs(cols[j] - cols[k]));
        }
        if (score > best) {
          best = score;
          s.axis = a;
        }
      }
      s.flank = wrap(s.axis - front) < 0 ? -1 : 1;
    }
    if (kind === 'fall') s.axis = follow;
    if (kind === 'chain' || kind === 'finish') {
      const range = kind === 'chain' ? 0.31 : 0.49;
      s.axis = follow + clamp(wrap(s.axis - follow), -range, range);
    }
    s.slate = since;
  }
  const sign = s.flank;
  const pose = f.r && f.hp > 0 ? Duel.motion(f) : null;
  const lift = (pose?.lift || 0) * scale;
  const bones = pose && f.r && Clash.body(f, g.p, pose);
  const crown = bones?.[1][0] || [f.x, lift + 58 * scale, f.y];
  const height = crown[1] + (f.variant === 2 ? 31 : 27) * scale;
  // A long spear can project higher than the crown or reach far in front of
  // it. Reuse the posed wrist and the same floor-constrained grip as Rigs.
  let tip;
  if (f.arm && pose?.weight > 0.48 && ['enter', 'morph', 'cast', 'repulse', 'fall'].includes(kind)) {
    const wrist = bones.at(-1)[1];
    const root = Ink3.frame(Ink3.I, wrist, PI / 2 - Clash.facing(f, g.p), 0, 0, scale);
    const shaft = Clash.shaftFrame(root, Ink3.zero, pose, f.arm);
    tip = Ink3.pt(shaft, [0, Arms.reach(f.arm, pose.weight), 0]);
  }
  let h = mix(lift, height, 0.5),
    x = f.x,
    y = f.y;
  if (tip) h += max(0, tip[1] - height) * 0.42;
  let yaw = s.axis,
    pitch = 0.12,
    boom = scale * 124,
    weight = 1,
    speed = 14;
  let actors = [],
    arc = 2.35;
  const exit = (a, b) => 1 - smooth(a, b, u);
  if (cue) {
    const ensemble = kind === 'finish' || kind === 'fall';
    yaw += sign * cue.orbit;
    pitch = cue.pitch;
    boom = ensemble ? cue.distance : scale * cue.distance;
    h = ensemble ? cue.aim : h + scale * cue.aim;
  }
  if (kind === 'enter') {
    const approach = smooth(0.69, 1.08, t) * smooth(300, 124, dist(g.p, f));
    pitch = mix(pitch, max(0.35, pitch), approach);
    boom = mix(boom, max(boom, 366), approach);
    speed = 19;
    weight = exit(0.718, 1);
  } else if (kind === 'morph') {
    weight = exit(0.762, 1);
  } else if (kind === 'cast') {
    const reveal = smooth(0.49, 0.929, t);
    // Open the frame before projectiles leave the hand. Keep both the hero
    // and the anticipated landing zone in view as player control takes over.
    const lead = [0.27, 0.45, 0.38, 0.3][variant] * reveal;
    x = mix(x, g.p.x, lead);
    y = mix(y, g.p.y, lead);
    h = mix(h, 55, lead);
    actors = [g.p];
    weight = exit(0.695, 1);
  } else if (kind === 'repulse') {
    const targets = shot.targets || [];
    const player = (id) => party.find((q) => q.id === id)?.p;
    const a = player(targets[0]?.id) || g.p,
      b = player(targets[1]?.id) || a;
    const when = shot.blast ? 0.67 : (targets.at(-1)?.when ?? 0.42);
    // Wait for the deflected body to react before following a second kick.
    const last = shot.points?.find((q) => q.pid === targets.at(-1)?.id);
    const toss = last ? smooth(0, 0.33, g.time - last.t) : 0;
    const first = shot.points?.find((q) => q.pid === targets[0]?.id);
    const link = first && b !== a ? smooth(0.067, 0.326, g.time - first.t) : 0;
    if (shot.blast) {
      const load = smooth(0, 0.44, t);
      yaw += sign * (0.25 * load + 0.22 * toss);
      pitch = 0.37 - 0.27 * load + 0.72 * toss;
      h = mix(h, 65, toss);
      boom = 383 - 76 * load + 354 * toss;
      actors = party.filter((q) => q.p.hp > 0 && targets.some((t) => t.id === q.id)).map((q) => q.p);
    } else {
      yaw += s.nextKick * link;
      pitch = 0.28 - 0.195 * smooth(0.07, 0.4, t) + 0.2 * link + 0.14 * toss;
      const lead = 0.33 + 0.09 * toss;
      x = mix(x, mix(a.x, b.x, link), lead);
      y = mix(y, mix(a.y, b.y, link), lead);
      h = mix(h, mix(a.form.z, b.form.z, link) + 45, f.arm ? 0.25 : 0.41);
      boom = 312 + 46 * link + 96 * toss;
      actors = a === b ? [a] : [a, b];
    }
    // Pass the focus to the local player while their normal airborne
    // camera is tracking the remainder of the ballistic arc.
    const home = smooth(when + 0.06, duration, t) * 0.56;
    x = mix(x, g.p.x, home);
    y = mix(y, g.p.y, home);
    weight = 1 - smooth(when + 0.09, duration, t);
    speed = 17;
  } else if (kind === 'break') {
    pitch = 0.16 + 0.24 * smooth(0.05, 0.64, t);
    yaw += sign * (0.94 - (shot.formed ? 0.32 : 0));
    boom = scale * (155 - 32 * smooth(0, 0.35, t));
    if (group.length) {
      actors = group.map((q) => q.p);
      if (f.arm) h += scale * 6;
    }
    weight = shot.members?.length ? 1 : 1 - smooth(0.36, 0.96, t);
  } else if (kind === 'chain') {
    const drive = smooth(0.07, 0.36, t);
    const armed = f.arm === 2 || f.arm === 1;
    pitch = 0.282 - 0.174 * drive;
    boom = scale * ((armed ? 161 : 135) - 23 * drive);
    yaw += sign * (0.09 - 0.18 * drive);
    arc = 2.04;
    speed = 17;
    if (actor) {
      x = mix(x, actor.x, 0.24);
      y = mix(y, actor.y, 0.24);
      h = mix(h, actor.form.z + 42, 0.34);
      if (armed) h += scale * 7;
      actors = group.map((q) => q.p);
    }
  } else if (kind === 'finish') {
    const strike = smooth(0.772, 1.09, t);
    actors = group.map((q) => q.p);
    if (!shot.finishing) {
      boom *= 1.06;
      weight = exit(0.74, 1);
    }
    if (shot.points?.length) {
      const mid = shot.points.reduce((z, q) => z + q.z, 0) / shot.points.length;
      h = mix(h, mid, 0.26 * strike);
    }
  } else if (kind === 'fall') {
    speed = 17;
    actors = group.map((q) => q.p);
    weight = exit(0.73, 1);
  }
  if (actors.length && kind !== 'cast') {
    const points = [
      [crown[0], crown[2], height, 5],
      [f.x, f.y, lift, 9],
    ];
    if (tip) points.push([tip[0], tip[2], tip[1], 8]);
    stageGroup(s, actors, points, age, hit);
    if (hit && s.impact && !shot.blast) {
      x = mix(x, hit.x, 0.15 * s.impact);
      y = mix(y, hit.y, 0.15 * s.impact);
      h = mix(h, hit.z, 0.13 * s.impact);
    }
    [x, y, h] = groupAim(points, x, y, h, follow, 0);
  }
  // Fit endpoints, not a single point at the feet. Use the current orbit
  // while turning, so the height solve also works on tall phone screens.
  const view = s.weight > 0.3 ? follow : yaw;
  const co = cos(pitch),
    si = sin(pitch),
    cs = cos(view),
    sn = sin(view);
  const focal = H * (0.68 + 0.23 * smooth(0.58, 1.32, W / H));
  function fit(px, py, z, pad = 0) {
    const dx = px - x,
      dy = py - y,
      dz = z - h;
    const fwd = dx * sn - dy * cs;
    const span = max(
      (abs(dx * cs + dy * sn) + pad) / (0.44 * W),
      (abs(dz * co + fwd * si) + pad) / (0.409 * H),
    );
    return span * focal - fwd * co + dz * si;
  }
  const floor = fit(f.x, f.y, lift, scale * 4);
  const top = fit(crown[0], crown[2], height, scale * 2);
  boom = max(boom, floor, top, fit(f.x, f.y, mix(lift, height, 0.56), scale * 43));
  if (variant === 3 && (kind === 'cast' || kind === 'morph')) {
    boom = max(boom, fit(f.x, f.y, lift + scale * 41, scale * 62));
  }
  if (tip) boom = max(boom, fit(tip[0], tip[2], tip[1], scale * 4));
  for (const p of actors) {
    const need = max(fit(p.x, p.y, p.form.z, 15), fit(p.x, p.y, p.form.z + 76, 14));
    boom = mix(boom, max(boom, need), kind === 'cast' ? smooth(0.51, 0.85, t) : 1);
  }
  // Keep nearby companions in the ensemble. A distant pet returning to its
  // owner should not pull the lens away from an actual hit.
  const limit = boom + (kind === 'fall' ? 95 : 54);
  for (const { buddy: b } of group) {
    if (!b) continue;
    const near = smooth(258, 181, dist(b, f));
    if (!near) continue;
    const need = fit(b.x, b.y, (b.z || 0) + 19, 24);
    boom = mix(boom, clamp(need, boom, limit), near);
  }
  return { x, y, h, boom, weight, pitch, orbit: wrap(yaw - base), arc, speed };
}
// Local shots for a single cloth combo. Keys use normalized phase time,
// offset from the chosen profile, pitch, dolly distance and grip emphasis.
// The catch lingers at the bind. A palm drives in, a kick drops the camera
// beneath the leg and a long weapon gets room to follow through.
const silkCues = {
  parry: [
    [0, 0.48, 0.31, 250, 0.12],
    [0.33, 0.36, 0.16, 205, 0.28],
    [1, 0.25, 0.12, 213, 0.22],
  ],
  catch: [
    [0, 0.34, 0.27, 221, 0.14],
    [0.56, 0.16, 0.096, 145, 0.65],
    [1, 0.055, 0.074, 151, 0.55],
  ],
  palm: [
    [0, 0.05, 0.09, 154, 0.38],
    [0.48, -0.06, 0.065, 134, 0.46],
    [1, -0.12, 0.16, 174, 0.18],
  ],
  kick: [
    [0, 0.06, 0.14, 171, 0.19],
    [0.54, -0.14, -0.035, 153, 0.28],
    [1, -0.16, 0.12, 192, 0.12],
  ],
  weapon: [
    [0, 0.04, 0.095, 177, 0.23],
    [0.48, -0.09, 0.15, 182, 0.38],
    [1, 0.06, 0.285, 203, 0.14],
  ],
  seize: [
    [0, 0.078, 0.12, 163, 0.28],
    [0.265, 0.31, 0.186, 174, 0.39],
    [0.49, 0.135, 0.305, 194, 0.53],
    [0.744, -0.185, 0.083, 155, 0.64],
    [0.89, -0.213, 0.023, 169, 0.31],
    [1, -0.136, 0.182, 228, 0.12],
  ],
  throw: [
    [0, 0.07, 0.19, 194, 0.27],
    [0.41, 0.22, 0.56, 211, 0.24],
    [0.82, 0.42, 0.38, 234, 0.12],
    [1, 0.45, 0.21, 254, 0.08],
  ],
  flight: [
    [0, 0, 0.21, 254, 0],
    [0.41, 0.16, 0.056, 285, 0],
    [0.68, 0.27, 0.17, 325, 0],
    [1, 0.38, 0.59, 399, 0],
  ],
  land: [
    [0, 0.38, 0.59, 399, 0],
    [0.43, 0.44, 0.69, 455, 0],
    [1, 0.47, 0.52, 435, 0],
  ],
};
function silkTarget(g, prior) {
  const act = g.p.silk;
  const uid = act?.uid ?? prior?.silkUid;
  const foe = uid != null ? g.foes.find((f) => f.uid === uid) : null;
  // A throw outlives the caster's recovery. Only track a victim whose
  // release we saw on this client, never a different player's launch.
  const toss = foe?.toss;
  if (toss && (act?.kind === 'throw' || (!act && prior?.silk)) && dist(foe, g.p) < 760) {
    const flight = max(0.01, toss.flight);
    return {
      foe,
      uid,
      act,
      toss,
      kind: toss.t < flight ? 'flight' : 'land',
      u: toss.t < flight ? toss.t / flight : clamp((toss.t - flight) / 0.32),
    };
  }
  if (!act || !silkCues[act.kind]) return null;
  const end = act.kind === 'throw' ? 0.435 : act.duration;
  return { foe, uid, act, kind: act.kind, u: clamp(act.t / max(0.01, end)) };
}
// Choose a single unobstructed side at the bind. Evaluating the whole
// camera corridor once avoids alternating sides as the fighters turn.
function silkProfile(g, foe, dir, follow, side) {
  const p = g.p,
    x = mix(p.x, foe?.x ?? p.x, 0.48),
    y = mix(p.y, foe?.y ?? p.y, 0.48);
  let axis = dir,
    best = Infinity;
  for (const sideView of [dir, dir + PI]) {
    for (const turn of [0, -0.29, 0.29, -0.54, 0.54]) {
      const yaw = sideView + turn,
        si = sin(yaw),
        cs = cos(yaw);
      let cost = abs(wrap(yaw - follow)) * 0.81 + abs(turn) * 0.64;
      cost += side * cos(yaw - dir) * 0.055;
      function block(q, r, strength) {
        const dx = q.x - x,
          dy = q.y - y;
        const forward = dy * cs - dx * si;
        if (forward < -r * 0.33 || forward > 267 + r) return;
        const lane = abs(dx * cs + dy * si);
        cost += strength * smooth(r + 48, r * 0.47, lane) * smooth(-r * 0.33, 32, forward);
      }
      for (const o of g.land || []) block(o, o.size * (o.kind === 3 ? 0.65 : 0.36), 1.3);
      for (const o of g.props || []) if (!o.broken) block(o, o.r || 24, 0.89);
      for (const o of g.foes) if (o !== foe && o.hp > 0) block(o, o.r + 15, 0.84);
      if (cost < best) {
        best = cost;
        axis = yaw;
      }
    }
  }
  return axis;
}
function silkDirection(g, m, s, base) {
  const { act, foe: f, toss, kind, u } = m,
    p = g.p,
    follow = base + s.orbit;
  const cue = lensCue(silkCues[kind], u);
  if (!s.silk || (act && (s.silkSerial !== act.serial || s.silkUid !== m.uid))) {
    const dir = f && dist(p, f) > 15 ? angle(p, f) : (act?.dir ?? p.heading);
    s.silkAxis = silkProfile(g, f, dir, follow, act?.side || 1);
    s.silkSide = cos(s.silkAxis - dir) > 0 ? 1 : -1;
    s.silkSerial = act?.serial;
    s.releaseAxis = null;
  }
  s.silkUid = m.uid;
  const scale = f ? Clash.scale(f) : 1;
  const z = toss?.z ?? f?.juggle?.z ?? 0;
  const lift = p.form.z,
    head = lift + (act && !toss ? [97, 96, 112, 85][p.weapon] : 85);
  const top = z + (toss ? 72 : 77) * scale;
  const grip = act?.landed && act.last?.kind === kind ? act.last.point : act?.anchor;
  const target = f || at(p, act?.dir ?? p.heading, 75);
  const height = mix(lift + 41, (z + top) / 2, 0.55);
  let x = mix(p.x, target.x, 0.49),
    y = mix(p.y, target.y, 0.49),
    h = height;
  let weight = 1,
    speed = 18,
    arc = 2.85,
    boom = cue.distance;
  // Open out on long weapons, look down on the staff sweep and come
  // back to the shared release axis before the wide landing shot.
  const track =
    toss || kind === 'parry'
      ? 0
      : kind === 'catch'
        ? smooth(0, 0.86, u)
        : kind === 'seize'
          ? 1 - smooth(0.01, 0.34, u)
          : kind === 'throw'
            ? 1 - smooth(0, 0.52, u)
            : 1;
  const bend = [-0.24, 0.36, -0.34, 0.22][p.weapon] * track;
  let yaw = s.silkAxis + s.silkSide * (cue.orbit + bend);
  const pitch =
    cue.pitch +
    track * ([-0.025, 0.19, 0.088, 0.03][p.weapon] + (kind === 'weapon' ? 0.06 * sin(PI * u) : 0));
  let focus = 0,
    keep = 1;
  s.silkPoint = null;
  if (toss) {
    if (s.releaseAxis == null) {
      let a = atan2(toss.vy || 0, toss.vx || 0);
      if (cos(a - follow) < 0) a += PI;
      s.releaseAxis = follow + clamp(wrap(a - follow), -0.69, 0.69);
    }
    const down = kind === 'land';
    const flight = down ? 1 : u;
    const chase = smooth(0.05, 0.69, flight);
    const lead = mix(0.51, 0.78, chase);
    const ahead = down ? 0 : 0.044 * sin(PI * flight);
    x = mix(p.x, f.x + (toss.vx || 0) * ahead, lead);
    y = mix(p.y, f.y + (toss.vy || 0) * ahead, lead);
    h = mix(lift + 40, z + 32 * scale, lead);
    yaw = s.releaseAxis + s.silkSide * cue.orbit;
    arc = 2.38;
    keep = 1 - smooth(0.24, 0.79, flight);
    // Lead the descent into the breakable floor. Hold through the first
    // fragments, then release to the ordinary shoulder boom.
    if (down) weight = 1 - smooth(0.36, 1, u);
    speed = down ? 14 : 23;
    focus = -0.055 * chase;
  } else {
    // Lead the turn into the release, on the same side as the bind. A full
    // two-radian spin would outrun the camera and reverse screen direction.
    if (kind === 'seize') {
      const draw = smooth(0.28, 0.755, u);
      x = mix(x, p.x, 0.51 * draw);
      y = mix(y, p.y, 0.51 * draw);
      h += 6 * sin(PI * draw);
      boom += max(0, Arms.reach(act.arm || 1) - 49) * draw;
      speed = 22;
      arc = 2.75;
    }
    if (kind === 'throw') {
      const axis = act.dir + (cos(act.dir - s.silkAxis) < 0 ? PI : 0);
      const pivot = axis + (act.side || 1) * 1.22 * smooth(0.02, 0.91, u);
      yaw += wrap(pivot - yaw) * smooth(0.01, 0.48, u);
      arc = 3.12;
    }
    if (grip?.length === 3 && grip.every(Number.isFinite)) {
      const [gx, gz, gy] = grip;
      const strength = cue.aim * smooth(205, 135, hypot(gx - p.x, gy - p.y));
      x = mix(x, gx, strength);
      y = mix(y, gy, strength);
      h = mix(height, clamp(gz, lift + 23, top - 8), strength);
      s.silkPoint = grip;
    }
    if (kind === 'parry' && !f) weight = 0.65;
    focus = cue.aim * 0.17;
    if (kind === 'kick') h -= 3 * sin(PI * u);
    if (kind === 'weapon') boom += max(0, Arms.reach(p.weapon) - 55) * 0.69;
  }
  // The opponent's spear sweeps overhead just before release. Open the
  // frame in advance, then coast over the apex instead of chasing the tip.
  if (f?.arm && (kind === 'throw' || kind === 'flight')) {
    const pole = Arms.reach(f.arm) * scale;
    const rise = kind === 'throw' ? smooth(0.31, 0.87, u) : 1 - smooth(0.12, 0.4, u);
    h += rise * pole * 0.38;
    boom = mix(boom, max(boom, 148 + 1.36 * pole), rise);
  }
  // Fit both figures in the current frustum through the wind-up and the
  // start of flight. After separation give the moving actor the frame.
  const lens = H * (0.68 + 0.23 * smooth(0.58, 1.32, W / H)) * (1 + focus);
  const si = sin(follow),
    cs = cos(follow),
    sn = sin(pitch),
    co = cos(pitch);
  function fit(q, level, r) {
    const dx = q.x - x,
      dy = q.y - y,
      dz = level - h;
    const forward = dx * si - dy * cs,
      across = dx * cs + dy * si;
    return (
      lens * max((abs(across) + r) / (0.42 * W), (abs(dz * co + forward * sn) + r * 0.31) / (0.406 * H)) -
      forward * co +
      dz * sn
    );
  }
  boom = max(boom, fit(target, top, 20 * scale), fit(target, z, 18 * scale));
  boom = mix(boom, max(boom, fit(p, head, 21), fit(p, lift, 22)), keep);
  if (s.silkPoint) {
    const [x, z, y] = s.silkPoint;
    boom = max(boom, fit({ x, y }, z, 19));
  }
  return { x, y, h, boom, pitch, weight, speed, arc, orbit: wrap(yaw - base), focus };
}

function actionCamera(g, dt) {
  if (g.paper || !g.view || g.take?.round !== g.round) g.take = null;
  if (g.paper || !g.view) {
    g.exchangeLook = null;
    return;
  }
  const p = g.p,
    opener = g.training?.trio ? g.team.find((s) => s.p.airAction?.role === 1)?.p || p : p,
    r = !g.won && localRelay(g),
    troupe = g.training?.troupe && !g.relay && !g.training.troupe.cancelled && g.training.troupe,
    opening =
      !g.won &&
      !r &&
      opener.airAction?.role === 1 &&
      !opener.airAction.siege &&
      !opener.airAction.hit &&
      opener.airAction,
    a = !r && !opening && !g.won && !p.acro && localReveal(g),
    base = g.yaw - (g.framing || 0) * 0.84;
  const b = pinShot(g) || g.bossShot;
  const shot =
    b &&
    g.time >= b.since - 0.02 &&
    g.time - b.since < b.duration &&
    (b.kind === 'fall' || !g.won) &&
    dist(p, b) < 825 &&
    (!a || b.members?.length || !['break', 'cast'].includes(b.kind)) &&
    !r &&
    !opening &&
    b;
  const silk =
    !shot && !opening && !r && !g.won && !p.acro && a?.kind !== 'ultimate' && silkTarget(g, g.take);
  const pass = g.cross,
    age = pass ? g.time - pass.since : Infinity;
  const pair =
    age < 1.16 && !g.won && [pass.wing, pass.guard].includes(p.pid)
      ? (g.party || g.team || []).filter((q) => q.id === pass.guard || q.id === pass.wing).map((q) => q.p)
      : [];
  const exchange = localExchange(g, base);
  if (!a && !r && !opening && !shot && !silk && !troupe && !exchange && !g.take && pair.length !== 2) return;
  const s = (g.take ??= {
    round: g.round,
    weight: 0,
    orbit: 0,
    x: p.x,
    y: p.y,
    h: 70 + (g.high || 0),
    pitch: 0.3,
    dist: 268,
  });
  let x = s.x,
    y = s.y,
    h = s.h,
    pitch = s.pitch,
    boom = s.dist,
    weight = 0,
    orbit = 0,
    speed = 15,
    arc = 3.6,
    focus = 0;
  if ((s.boss || s.silk || s.principals) && s.base != null && !g.exchangeLook?.manual)
    s.orbit = wrap(s.orbit + s.base - base);
  s.base = base;
  s.fitPoints = s.principals = s.contact = s.subjects = null;
  if (troupe) s.troupe = true;
  else if (!opening && !r) s.troupe = false;
  s.impact = 0;
  if (!r && !opening) s.relayUid = null;
  if (troupe) {
    ({ x, y, h, pitch, boom, weight, orbit, speed, arc } = troupeDirection(g, troupe, s, base));
    if (!s.weight) Object.assign(s, { x, y, h, pitch, orbit, weight, dist: boom });
    s.reveal = null;
  } else if (shot) {
    if (shot.bound && g.boss) {
      ({ x, y, h, pitch, boom, weight, orbit, speed, arc, focus } = boundDirection(g, shot, s, base));
    } else ({ x, y, h, pitch, boom, weight, orbit, speed, arc } = bossDirection(g, shot, s, base));
    if (!s.boss && g.trial && g.time < 0.2 && shot.kind === 'enter' && !s.weight) {
      Object.assign(s, { x, y, h, pitch, weight, orbit, dist: boom });
    }
    s.reveal = null;
  } else if (silk) {
    ({ x, y, h, boom, pitch, weight, speed, arc, orbit, focus } = silkDirection(g, silk, s, base));
    s.reveal = null;
  } else if (opening || r) {
    ({ x, y, h, pitch, boom, weight, orbit, speed, arc, focus } = relayDirection(
      g,
      r,
      opening,
      opener,
      s,
      base,
    ));
    s.reveal = null;
  } else if (exchange) {
    ({ x, y, h, pitch, boom, weight, orbit, speed, arc, focus } = exchangeDirection(g, exchange, s, base, dt));
    if (!s.weight && g.training?.paired && g.time < 0.2)
      Object.assign(s, { x, y, h, pitch, orbit, weight, dist: boom, lens: focus });
    s.pairExit = 0;
    s.reveal = null;
  } else if (pair.length === 2 && a?.kind !== 'ultimate') {
    // Track the flank in a single plane. Let the exchange pull focus to
    // the real collision point without crossing the guard's line of sight.
    const foe = g.foes.find((f) => f.uid === pass.uid);
    const at = foe || pass;
    const rush = smooth(0.06, 0.56, age),
      hitAge = pass.hit ? g.time - pass.hit : Infinity;
    const points = [
      [at.x, at.y, 0, 15],
      [at.x, at.y, foe ? 76 * Clash.scale(foe) : 78, 16],
    ];
    s.subjects = [pass.uid];
    stageGroup(s, pair, points, hitAge, pass);
    orbit = pass.side * (p.pid === pass.wing ? -1 : 1) * (0.38 + 0.38 * rush);
    const yaw = base + orbit;
    [x, y, h] = groupAim(points, at.x, at.y, 40, yaw, 0);
    pitch = 0.5 - 0.25 * rush;
    boom = max(
      238 - 38 * rush,
      safeBoom(points, x, y, h, cos(yaw), sin(yaw), cos(pitch), sin(pitch), H * 0.94),
    );
    weight = 0.92 * (1 - smooth(pass.committed ? 0.81 : 0.54, 1.16, age));
    speed = 14;
    arc = 2.6;
    s.reveal = null;
  } else if (a) {
    const t = g.time - a.since,
      duration = revealLength[a.kind],
      ult = a.kind === 'ultimate',
      block = a.kind === 'guard',
      open = ult ? smooth(0.16, 0.64, t) : 0,
      front = a.dir + PI / 2;
    if (s.reveal !== a.since) {
      const d = wrap(base + s.orbit - front);
      if (!s.side || abs(d) > 0.16) s.side = d < 0 ? -1 : 1;
      s.reveal = a.since;
    }
    const reach = min(0.61, 44 / max(1, dist(a, p)));
    x = ult ? mix(p.x, a.x, 0.14 * open) : mix(p.x, a.x, reach);
    y = ult ? mix(p.y, a.y, 0.14 * open) : mix(p.y, a.y, reach);
    weight = (block ? 0.73 : 1) * (1 - smooth(duration * 0.47, duration, t));
    orbit = clamp(
      wrap(front + s.side * (ult ? 1.58 + open * 0.38 : block ? 1.19 : 1.63) - base),
      block ? -0.48 : -1.54,
      block ? 0.48 : 1.54,
    );
    h = p.form.z + (ult ? 53 + open * 36 : 43);
    pitch = ult ? 0.052 + open * 0.4 : block ? 0.18 : 0.09;
    boom = ult ? 167 + open * 231 : block ? 191 : a.kind === 'parry' ? 151 : 178 + 39 * smooth(0.16, 0.42, t);
    speed = block || a.kind === 'parry' ? 24 : 16;
  }
  // During hit stop the pose clock is stationary, but the dolly still moves.
  // Rate limits also absorb skipped or late snapshots on LAN.
  s.bound = !!(shot?.bound && g.boss);
  s.boss = shot?.kind || null;
  if (!shot && !silk && !r && !opening && !a && !exchange && s.silkSerial != null) {
    arc = 2.48;
    speed = 8;
  }
  // Let the last thrust settle before handing back the ordinary boom.
  // A drag, camera key or new action takes precedence immediately.
  if (!exchange && s.pairExit != null) {
    if (weight || g.exchangeLook?.manual || !g.fp) s.pairExit = null;
    else {
      s.pairExit += dt;
      speed = 2.5 + 12.5 * smooth(0.035, 0.43, s.pairExit);
      arc = 1.8;
    }
  }
  s.silk = silk?.kind || null;
  if (s.principals) {
    // A real contact slows the orbit while the recoil stays readable.
    arc *= 1 - 0.79 * s.impact;
    pitch = s.pitch + clamp(pitch - s.pitch, -dt * 4.4, dt * 4.4);
  }
  const k = 1 - Math.exp(-dt * speed);
  s.weight = mix(s.weight, weight, k);
  s.lens = mix(s.lens || 0, focus, k);
  const target = weight ? s.orbit + wrap(orbit - s.orbit) : 0;
  const turn = (silk || s.principals) && weight === 1 ? target : weight * clamp(target, -2.31, 2.31);
  s.orbit += clamp((turn - s.orbit) * k, -dt * arc, dt * arc);
  s.x = mix(s.x, x, k);
  s.y = mix(s.y, y, k);
  s.h = mix(s.h, h, k);
  s.pitch = mix(s.pitch, pitch, k);
  s.dist += clamp((boom - s.dist) * k, -dt * 810, dt * 980);
  if (shot || silk || s.principals) s.pitch = max(s.pitch, atan2(17 - s.h, s.dist));
  if (!shot && !silk && !r && !a && !opening && s.weight < 0.001 && abs(s.orbit) < 0.001) g.take = null;
}
function battleYaw(g) {
  return g.yaw * smooth(0, 0.78, g.view);
}
function frameCamera() {
  const g = G,
    p = g.p,
    u = g.view,
    v = smooth(0, 1, u),
    shot = g.airShot,
    take = g.take,
    focus = v * (take?.weight || 0),
    close = shot?.close || 0,
    yaw =
      battleYaw(g) + v * ((shot?.orbit || 0) * (1 - focus) + (take?.orbit || 0) - (g.framing || 0) * 0.84);
  // Swing down around an elevated focus. A little framing room above the
  // shoulders keeps both combatants and the feet visible at arm's length.
  const pv = smooth(0, 0.74, u),
    shoulder = smooth(0.29, 0.98, u),
    pull = g.pull || 0,
    lock = g.lockWeight || 0;
  const aspect = W / H,
    narrow = 1 - smooth(0.58, 1.32, aspect);
  const followPitch = mix(
    0.874,
    mix(
      clamp(0.208 + pull * 0.117 + g.tilt + 0.069 * (g.framing || 0) + 0.072 * lock, 0.075, 0.67),
      0.115,
      close,
    ),
    smooth(0.05, 1, u),
  );
  const pitch = mix(followPitch, take?.pitch || 0, focus),
    s = sin(pitch),
    co = cos(pitch),
    cs = cos(yaw),
    si = sin(yaw);
  const beating = Technique.reaction(g, yaw);
  const focal =
    H * mix(0.84, 0.91 - 0.23 * narrow, v) * (1 - 0.041 * p.form.tuck) * (1 + focus * (take?.lens || 0));
  const steady = take?.principals ? focus : 0;
  const zoom =
    1 +
    (beating?.zoom || 0) * (take?.silk ? 1 - 0.65 * focus : 1 - 0.78 * steady) +
    (1 - v) * (g.silkZoom || 0);
  const scale = clamp(W / 1080, 0.91, 1.35) * min(1, H / 816) * zoom;
  const counter = Duel.riposteWeight(p);
  const boom = (229 + 69 * pull + 19 * narrow + lock * 12 + (g.lookAhead || 0) - counter * 19) / zoom;
  const followDist = mix(focal / scale, max(180, boom + (shot?.dolly || 0)), v);
  const followZ = mix(
    24,
    69 + (g.high || 0) + pull * 11 - 3.6 * p.form.brace + counter * 3 + (shot?.height || 0),
    shoulder,
  );
  // In the drill the opponent finishes on screen left. The normal
  // over-shoulder offset would crop the spear partner on portrait phones.
  const drill = g.training?.paired && g.lock && g.training.foe === g.lock;
  const offset = drill
    ? shoulder * clamp((g.lock.x - p.x) * cs + (g.lock.y - p.y) * si, -142, 142) * 0.5
    : shoulder * mix(37, 15, narrow) * (1 - lock * 0.22) * (1 - close);
  const x = mix(p.x + cs * offset + v * (shot?.x || 0), take?.x || 0, focus),
    y = mix(p.y + si * offset + v * (shot?.y || 0), take?.y || 0, focus),
    z = mix(followZ, take?.h || 0, focus);
  let dolly = mix(followDist, ((take?.dist || 0) + 30 * narrow) / zoom, focus);
  if (take?.fitPoints && focus > 0.15) {
    const safe = safeBoom(take.fitPoints, x, y, z, cs, si, co, s, focal);
    dolly = mix(
      dolly,
      max(dolly, safe),
      take.principals ? smooth(0, 0.83, focus) : smooth(0.15, 0.44, focus),
    );
  }
  const shake =
    g.intensity *
    min(W / 1150, 1) *
    mix(1, 0.57, v) *
    (take?.principals ? 1 - 0.78 * steady : take?.boss || take?.silk ? 1 - 0.5 * focus : 1);
  let cx = W * 0.5 + shake * sin(g.time * 152.4),
    cy = H * (0.5 + 0.033 * shoulder) + shake * cos(g.time * 124);
  if (beating) {
    cx += beating.x * (1 - v * 0.36) * (1 - 0.66 * steady);
    cy += beating.y * (1 - v * 0.36) * (1 - 0.66 * steady);
  }
  eye = {
    v,
    u,
    pv,
    yaw,
    pitch,
    cx,
    cy,
    px: x,
    py: y,
    h: z,
    dist: dolly,
    s,
    co,
    si,
    cs,
    focal,
    horizon: pv > 0.01 ? cy - (focal * s) / (pv * max(co, 0.05)) : -10000,
  };
  const view = Ink3.camera([eye.px, z, eye.py], -yaw, pitch, dolly, focal, cx, cy);
  view.pv = pv;
  view.fog = 0.85;
  eye.view = view;
}
function project(x, y, z = 0) {
  const e = eye,
    dx = x - e.px,
    dy = y - e.py,
    u = dx * e.cs + dy * e.si,
    forward = dx * e.si - dy * e.cs;
  // The board frame is fixed. Foreshorten high arcs near its upper edge
  // without moving the floor, pointer coordinates or physical ring-out line.
  if (e.rect && z > 0 && G?.relay) {
    const room = max(24, (e.cy - e.rect.t) / e.rect.k + dy + e.h - 112),
      knee = room * 0.64;
    if (z > knee) z = room - (room - knee) / (1 + (z - knee) / (room - knee));
  }
  const dh = z - e.h;
  const depth = forward * e.co - dh * e.s,
    den = e.dist + depth * e.pv,
    k = e.focal / max(8, den);
  return { x: e.cx + u * k, y: e.cy - (e.s * forward + dh * e.co) * k, k, d: forward, den };
}
function screenPoint(pos, z = 0) {
  return project(pos.x, pos.y, z);
}
function visible(a, m = 90) {
  return a.den > 14 && a.x > -m * a.k && a.x < W + m * a.k && a.y > -m * a.k && a.y < H + m * a.k;
}
function groundLine(x1, y1, x2, y2, col, w, z = 0) {
  let a = project(x1, y1, z),
    b = project(x2, y2, z);
  if (a.den < 12 && b.den < 12) return;
  if (a.den < 12) {
    let t = (12 - a.den) / (b.den - a.den);
    a = project(mix(x1, x2, t), mix(y1, y2, t), z);
  }
  if (b.den < 12) {
    let t = (12 - b.den) / (a.den - b.den);
    b = project(mix(x2, x1, t), mix(y2, y1, t), z);
  }
  if (max(a.x, b.x) < 0 || min(a.x, b.x) > W || max(a.y, b.y) < 0 || min(a.y, b.y) > H) return;
  line([a.x, a.y, b.x, b.y], col, w);
}
function groundArc(o, r, col, width = 2, end = TAU, from = 0, z = 0, fill = null, rough = 0) {
  let steps = max(10, Math.ceil((54 * (end - from)) / TAU)),
    continuous = false,
    broken = false;
  c.beginPath();
  for (let j = 0; j <= steps; j++) {
    let a = mix(from, end, j / steps),
      radius = r + sin(a * 17 + 2) * rough + sin(a * 9) * rough;
    let q = project(o.x + radius * cos(a), o.y + radius * sin(a), z);
    if (q.den < 9) {
      continuous = false;
      broken = true;
      continue;
    }
    if (!continuous) c.moveTo(q.x, q.y);
    else c.lineTo(q.x, q.y);
    continuous = true;
  }
  if (fill && !broken) {
    c.fillStyle = fill;
    c.fill();
  }
  c.strokeStyle = col;
  c.lineWidth = width;
  c.stroke();
}
function groundShadow(o, r) {
  let q = screenPoint(o);
  if (!visible(q, r * 2)) return;
  disc(q.x, q.y + 1, r * q.k, '#41291534', null, 0, r * q.k * (0.32 - eye.v * 0.22));
  disc(q.x, q.y, 7 * q.k, '#261f193e', null, 0, 2.5 * q.k);
}
function backgroundWorld() {
  const g = G,
    e = eye,
    v = e.v,
    h = e.horizon;
  const wash = c.createRadialGradient(W * 0.52, H * 0.49, 0, W * 0.52, H * 0.48, hypot(W, H) * 0.62);
  const palette = Realms.current();
  wash.addColorStop(0, palette.ground[0]);
  wash.addColorStop(0.62, palette.ground[1]);
  wash.addColorStop(1, palette.ground[2]);
  c.fillStyle = wash;
  c.fillRect(0, 0, W, H);
  if (h > -H * 0.28) {
    const sun = h - H * 0.171;
    c.save();
    c.beginPath();
    c.rect(0, 0, W, max(0, h + H * 0.105));
    c.clip();
    Garden.sky(W * 0.5 + Math.tan(clamp(wrap(-0.36 - e.yaw), -1.49, 1.49)) * e.focal, sun, H * 0.106, g.time);
    c.restore();
  }
  const R = RADIUS + 6;
  c.save();
  c.globalAlpha = 0.81;
  for (let j = -28; j <= 28; j++) {
    const coord = j * 72,
      k = j % 5 === 0 ? '#8e6b463c' : '#997e5c26';
    groundLine(-R, coord, R, coord, k, j % 5 ? 0.85 : 1.35);
    groundLine(coord, -R, coord, R, k, j % 5 ? 0.85 : 1.35);
  }
  for (let j = -1; j <= 1; j += 2) {
    groundLine(j * R, -R, j * R, R, ink, 6);
    groundLine(-R, j * R, R, j * R, ink, 6);
    groundLine(j * (R - 13), -R, j * (R - 13), R, scarlet, 2);
    groundLine(-R, j * (R - 13), R, j * (R - 13), scarlet, 2);
  }
  c.restore();
  for (let b of g.bits) {
    let a = screenPoint(b);
    if (!visible(a, b.kind === 'equation' ? 120 : 22) || a.d > 1580 || a.k > 19) continue;
    let s = a.k,
      alpha = 1 - smooth(586, 1480, a.d);
    c.save();
    c.translate(a.x, a.y);
    c.globalAlpha = alpha;
    if (b.kind === 'equation') {
      c.scale(s, s * mix(0.88, 0.31, v));
      c.rotate(b.turn - e.yaw);
      c.font = 'italic 700 ' + b.size + 'px "Bradley Hand","Comic Sans MS",cursive';
      c.fillStyle = '#8063474d';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(b.text, 0, 0);
    } else if (b.kind === 'dot') {
      c.rotate(b.turn * 8 + g.time * 0.02);
      disc(0, 0, b.size * s * 0.114, b.turn > 0.1 ? '#d8391f9b' : '#3c2d224d', null, 0, b.size * s * 0.051);
    } else {
      const u = (b.size / 25) * s;
      c.scale(u, u);
      c.rotate(0.08 * sin(g.time + b.x));
      shape([-9, 0, -24, -3, 0, -1, 18, 1, 6, 3], '#66442730');
      shape([-5, 0, -13, -8, -3, -2, -5, -12, 0, -2, 6, -11, 3, 0, 14, -6, 8, 1], '#60533c83');
    }
    c.restore();
  }
  for (const s of g.stains) {
    let q = screenPoint(s);
    if (!visible(q, s.size * 2)) continue;
    c.save();
    c.translate(q.x, q.y);
    c.scale(s.size * q.k, s.size * q.k * mix(0.58, 0.22, v));
    c.rotate(s.rot);
    c.globalAlpha = clamp(0.37 - s.age * 0.017);
    path(
      'M-1.4 0 L-.6 -.25 -.88 -.7 0 -.36 .3 -.85 .46 -.44 1.4 -.5 .7 -.17 1.2 .5 .1 .34 -.7 .73 -.6 .35Z',
      ink,
    );
    disc(1, 0.6, 0.16, ink);
    disc(-1.1, -0.7, 0.08, ink);
    disc(-0.83, 0.84, 0.13, ink);
    c.restore();
  }
  if (h > -H * 0.22) {
    const fog = c.createLinearGradient(0, h - H * 0.11, 0, h + H * 0.23);
    fog.addColorStop(0, palette.fog + '00');
    fog.addColorStop(0.34, palette.fog + 'f5');
    fog.addColorStop(0.55, palette.fog + 'ca');
    fog.addColorStop(1, palette.fog + '00');
    c.fillStyle = fog;
    c.fillRect(0, h - H * 0.11, W, 0.35 * H);
  }
}
function drawSealFloor(s) {
  let q = screenPoint(s),
    t = G.time;
  if ((q.d < -400 && eye.v > 0.8) || q.d > 1800) return;
  c.save();
  c.globalAlpha = s.done ? 0.24 : 1;
  groundArc(s, 165, s.col, 2.1, TAU, 0, 0, s.col + '14', 1.6);
  groundArc(s, 156, s.col, 1.1);
  groundArc(s, 145, '#67371866', 1);
  groundArc(s, 49, s.col, 2);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6 + t * 0.08,
      q = at(s, a, 145),
      n = at(s, a, i % 3 ? 155 : 163);
    groundLine(q.x, q.y, n.x, n.y, s.col, i % 3 ? 2 : 4);
    let m = at(s, a, 124),
      b = screenPoint(m);
    if (visible(b, 24)) {
      c.save();
      c.translate(b.x, b.y);
      c.scale(b.k, b.k * mix(0.78, 0.24, eye.v));
      c.rotate(a - eye.yaw + PI * 0.5);
      label(['＋', '−', '×', '÷', '∞', 'π'][i % 6], 0, 0, 18, s.col);
      c.restore();
    }
  }
  if (s.hold > 0) groundArc(s, 160, s.col, 6, -PI / 2 + (s.hold / 6) * TAU, -PI / 2);
  c.restore();
}
// Project each rotating octahedron by depth-sorting its triangular faces.
function crystal(o, z, r, t, col, sign = '') {
  const top = screenPoint(o, z + r * 1.29),
    bottom = screenPoint(o, z - r * 1.24);
  if (top.den < 16 || bottom.den < 16) return;
  let ring = [];
  for (let j = 0; j < 4; j++) ring.push(screenPoint(at(o, t + (j * PI) / 2, r * 0.83), z));
  if (ring.some((v) => v.den < 14)) return;
  let faces = [];
  for (let j = 0; j < 4; j++)
    for (let b of [top, bottom]) {
      let a = ring[j],
        n = ring[(j + 1) % 4];
      faces.push({
        depth: a.den + n.den + b.den,
        points: [b.x, b.y, a.x, a.y, n.x, n.y],
        col: b === top ? [col, '#fff5d7', col, '#ffdf94'][j] : [ink, col, '#7c523a', col][j],
      });
    }
  faces.sort((a, b) => b.depth - a.depth);
  for (let f of faces) shape(f.points, f.col, ink, clamp(r * top.k * 0.063, 0.65, 3));
  if (sign) {
    let b = screenPoint(o, z);
    disc(b.x, b.y, r * 0.61 * b.k, cream, ink, 1.3 * b.k);
    label(sign, b.x, b.y, r * 0.89 * b.k, col);
  }
}
function drawSeal(s) {
  let t = G.time,
    q = screenPoint(s, 64);
  if (!visible(q, 130)) return;
  c.save();
  c.globalAlpha *= (s.done ? 0.33 : 1) * (0.08 + 0.92 * smooth(55, 140, dist(s, G.p)));
  let f = clamp((q.d - 10) / 121);
  if (eye.v > 0.65) c.globalAlpha *= mix(1, f, eye.v);
  let z = 69 + 7 * sin(t * 2.4),
    a = screenPoint(s, z);
  glow(a.x, a.y, 79 * q.k, s.col, 0.32);
  crystal(s, z, 31, t * 0.9, s.col, s.done ? '✓' : s.icon);
  for (let j = 0; j < 11; j++) {
    const o = at(s, t * 0.57 + j * 2.39, 43 + 7 * sin(4 * j));
    let l = screenPoint(o, (t * 43 + 33 * j) % 128);
    if (visible(l)) flare(l.x, l.y, 2.8 * l.k, s.col);
  }
  const p = screenPoint(s, 142);
  if (p.den > 22 && q.k < 3.7 && dist(s, G.p) > 166)
    label(s.name, p.x, p.y, clamp(19 * q.k, 14, 29), s.col, cream);
  c.restore();
}
function drawLoot(v) {
  let t = G.time,
    a = screenPoint(v, 24 + sin(t * 2.6 + v.x) * 4),
    k = a.k;
  if (!visible(a, 44) || k > 14) return;
  c.save();
  c.globalAlpha *= 0.16 + 0.84 * smooth(45, 100, dist(v, G.p));
  let col = v.type === 'heal' ? jade : v.type === 'mystery' ? scarlet : gold;
  glow(a.x, a.y, 37 * k, col, 0.38);
  if (v.type === 'ink') crystal(v, 24 + sin(t * 3) * 6, 13, t * 2, gold);
  else {
    c.save();
    c.translate(a.x, a.y);
    c.scale(k, k);
    c.rotate(0.15 * sin(t * 2 + v.x));
    if (v.type === 'mystery') {
      disc(0, 0, 23, '#fff1d7', ink, 2.4);
      disc(0, 0, 20, '#fff1d7', scarlet, 1.3);
      label('?', 0, 2, 34, scarlet, null, '"Bradley Hand","Comic Sans MS",serif');
      c.rotate(t);
      for (let i = 0; i < 4; i++) {
        c.rotate(PI / 2);
        shape([0, -35, -4, -26, 0, -27, 4, -26], ink);
      }
    } else if (v.type === 'heal') {
      path('M-6 -19 H6 V-10 Q22 7 10 13 Q0 18 -10 10 Q-22 7 -6 -10Z', cream, ink, 2.5);
      line([-6, -15, 6, -15], jade, 5);
      line([0, -4, 0, 8], jade, 4);
      line([-6, 2, 6, 2], jade, 4);
    } else {
      c.rotate(-0.26);
      shape([-13, -17, 13, -17, 13, 17, -13, 17], cream, ink, 2);
      for (let i of [-1, 1]) line([-16, 17 * i, 16, 17 * i], ink, 5);
      line([-11, -9, 6, -9], gold, 1.7);
      label('秘', 0, 3, 18, scarlet);
    }
    c.restore();
  }
  flare(a.x + 15 * k, a.y - 15 * k, (3 + sin(t * 5) * 2) * k, '#ffca57');
  c.restore();
}
