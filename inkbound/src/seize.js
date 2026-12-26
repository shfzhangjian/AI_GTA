// A trapped weapon has exactly one mount. Its coordinates are carried in
// the wearer's frame between release and the catch so a LAN pivot or a
// camera change cannot leave it behind the moving fighters.
const Seize = (() => {
  const { A, D, M, pt, blend, frame, I, dot, unit } = Ink3;
  const split = 0.3,
    take = 0.74;
  const root = (p) => frame(I, [p.x, p.form.z, p.y], PI / 2 - p.heading, 0, 0, 1.08);
  const local = (r, x) => [0, 1, 2].map((k) => dot(D(x, r[3]), r[k]) / dot(r[k], r[k]));
  function begin(p, f, s) {
    s.duration = 1.14;
    s.arm = f.snare.arm = f.arm;
    s.oldArm = p.weapon;
    p.nextArm = null;
    s.queue = [];
    playSound('swish', 0.61, 0.77);
  }
  function spark(v, n, colour = gold) {
    const o = { x: v[0], y: v[2], z: v[1] };
    fx('spark', o, 0.27, { z: v[1], r: n * 2.2, col: colour });
    spray(o, colour, n, 157, v[1]);
  }
  function detach(g, p, f, s) {
    const m = Snared.pose(f);
    const [a, b] = Snared.shaft(f, m);
    const tr = root(p),
      start = local(tr, a),
      end = local(tr, b);
    const id = s.arm,
      axis = unit(D(end, start));
    const scale = hypot(...D(end, start)) / (Arms.butt[id] + Arms.reach(id));
    s.launch = {
      origin: A(start, M(axis, scale * Arms.butt[id])),
      yaw: atan2(axis[0], axis[2]),
      pitch: atan2(hypot(axis[0], axis[2]), axis[1]),
      scale,
    };
    s.releasedPole = true;
    f.arm = 0;
    f.disarmed = true;
    f.combo = 0;
    f.follow = f.returnMove = null;
    spark(blend(a, b, (Arms.butt[id] + (m.slide || 0)) / (Arms.butt[id] + Arms.reach(id))), 13);
    playSound('whip', 0.9, 1.2);
    g.hitStop = max(g.hitStop, 0.052);
    g.slow = max(g.slow, 0.32);
    punch(4.6);
  }
  function mount(r, o) {
    return Arms.mount(frame(r, o.origin, o.yaw, o.pitch, 0, o.scale), o.id, 1);
  }
  function ends(r, o) {
    const shaft = mount(r, o);
    return [pt(shaft, [0, -Arms.butt[o.id], 0]), pt(shaft, [0, Arms.reach(o.id), 0])];
  }
  function anchor(p, s) {
    const o = s.motion.transfer;
    if (!o) return;
    const [a, b] = ends(root(p), o);
    s.anchor = blend(a, b, s.grip);
    s.axis = unit(D(b, a));
  }
  // The catch transfers load from the bracing foot, through the hip,
  // to the weapon hand. The short baton rolls back under the elbow, the
  // staff settles across both palms, and the spear checks higher and later.
  function receive(m, id, u) {
    const baton = id === 3,
      spear = id === 2,
      inertia = spear ? 1 : baton ? 0.48 : 0.8;
    const brace = smooth(0.53, take, u);
    const plant = smooth(0.36, 0.685, u);
    const step = smooth(0.643, 0.837, u);
    const arrest = sin(PI * smooth(take, baton ? 0.888 : 0.955, u));
    const set = smooth(0.715, 0.97, u);
    const sink = arrest * inertia;
    m.feet = [
      [-12 - 3 * step, 2.77 + 3.8 * sin(PI * step), 10 + 4 * step],
      [12 + 3 * plant, 2.77 + 7 * sin(PI * plant), -11 - 2.1 * plant],
    ];
    m.hip[0] += 2.1 * brace - 1.7 * sink;
    m.hip[1] -= 3.5 * sink;
    m.hip[2] += 3.8 * set - 2.2 * sink;
    m.twist += 0.12 * brace - 0.23 * sink - (spear ? 0.46 : 0.32) * set;
    m.lean -= 0.13 * sink;
    m.bank -= 0.14 * sink;
    m.wrist = blend(m.wrist, baton ? [-13, 4, 15] : [-13, -7 + 4 * spear, 13], set);
    m.wrist[1] -= 3.9 * sink;
    m.wrist[2] += baton ? -2.8 * sink : 6 * brace * (1 - set) + 3.4 * arrest;
    const roll = smooth(0.47, 0.748, u);
    const check = smooth(0.734, 0.988, u);
    m.up = baton
      ? mix(m.up, 0.46, set) - 0.09 * sink
      : mix(mix(m.up, 0.87, brace), spear ? 0.22 : 0.11, check);
    m.lat = mix(m.lat, baton ? -1.44 : spear ? -1.64 : -1.73, roll);
    m.flat = -m.up;
    m.guard = blend(m.guard, [11, 5, 13], brace);
    m.trail = u >= take && u < 0.96;
  }
  function guide(m, id, u) {
    if (id === 3) return;
    const w = Technique.weapon(m);
    const shoulder = pt(frame(I, m.hip, m.twist, m.lean, m.bank), [3.31, 15, 0]);
    const grip = blend(w.wrist, w.tip, -(id === 2 ? 17 : 15) / w.length);
    const target = D(grip, shoulder);
    const support = smooth(0.8, 0.966, u) * (1 - smooth(23.5, 28, hypot(...target)));
    m.guard = blend(m.guard, target, support);
  }
  // The gameplay hurtboxes omit the gripping arm. Add the plated shoulder
  // and upper arm as blockers for the flying part of the handoff only.
  function shoulders(p, m) {
    const spine = frame(I, m.hip, m.twist, m.lean, m.bank),
      r = root(p);
    const out = [];
    for (const k of [-1, 1]) {
      const start = pt(spine, [k * 3.31, 15, 0]);
      const aim = [k * 0.54, -0.8, -1];
      const [elbow, wrist] = Ink3.bend(start, A(start, k < 0 ? m.wrist : m.guard), aim, 12.35, 11.62);
      // Match Forge.shoulder's sliding clavicle, even on the headless host.
      const v = D(pt(spine, [k * 6.53, 15.25, 0]), wrist);
      const socket = A(wrist, M(v, min(1, 23.94 / max(0.01, hypot(...v)))));
      const joint = Ink3.bend(socket, wrist, A(aim, M(D(socket, start), 0.091)), 12.35, 11.62)[0];
      out.push(
        [pt(r, start), pt(r, elbow), 3.65],
        [pt(r, socket), pt(r, blend(socket, joint, 0.32)), 5.41],
        [pt(r, socket), pt(r, joint), 3.77],
      );
    }
    return out;
  }
  // Turn the head of the weapon up on the outside of the left shoulder.
  // The path, extended end caps and ground clamp are shared with rendering.
  function flight(p, f, s, m, u) {
    const prev = s.launch,
      t = clamp((u - split) / (take - split)),
      h = smooth(0, 1, t);
    const lift = sin(PI * h),
      chord = Technique.weapon(m);
    const origin = blend(prev.origin, chord.wrist, h);
    origin[0] -= 15 * lift;
    origin[1] += 18 * lift;
    const yaw = prev.yaw + wrap(m.lat - prev.yaw) * h;
    const pitch = mix(prev.pitch, PI / 2 - chord.up, h) - 0.92 * lift;
    const item = { id: s.arm, origin, yaw, pitch, scale: mix(prev.scale, 1, h) };
    const r = root(p);
    const own = Clash.hurtboxes(p, m).concat(shoulders(p, m)),
      other = Clash.body(f, p, Snared.pose(f));
    const avoid = own.concat(t < 0.2 ? other.slice(0, -1) : other);
    const margin = () => Silk.nearest([...ends(r, item), 3.42 * item.scale], avoid).d;
    for (let i = 0; i < 8 && t > 0 && t < 1; i++) {
      const gap = margin();
      if (gap >= 0.26) break;
      origin[0] -= min(5, 0.45 - gap);
    }
    return item;
  }
  function catchPole(g, p, f, s, m) {
    p.weapon = s.arm;
    p.nextArm = null;
    p.lastSeize = { arm: s.arm, uid: f.uid, t: g.time, old: s.oldArm };
    s.taken = true;
    charge(14);
    if (s.counter && !s.hits) p.block.counters++;
    const palm = pt(root(p), Technique.weapon(m).wrist);
    spark(palm, 17);
    if (!g.team) Quill.tracks.delete('avatar');
    g.hitStop = max(g.hitStop, 0.064);
    g.slow = max(g.slow, 0.136);
    playSound('ping', 0.93, 1.14);
    punch(5);
  }
  function tick(g, p, f, s, dt) {
    const u = clamp(s.t / s.duration),
      lunge = smooth(0.03, split, u),
      win = smooth(split, take, u);
    const recoil = sin(PI * smooth(0.25, 0.74, u)),
      swing = sin(PI * smooth(0.68, 1, u));
    const size = Clash.scale(f),
      h = s.dir;
    const r = s.radius + 12 * lunge + (11 + 7 * size) * win;
    f.x = clamp(p.x + cos(h) * r, -RADIUS, RADIUS);
    f.y = clamp(p.y + sin(h) * r, -RADIUS, RADIUS);
    p.x = f.x - cos(h) * r;
    p.y = f.y - sin(h) * r;
    f.heading = h + PI;
    p.aim = p.heading = h;
    p.airAction.dir = h;
    const b = f.snare;
    b.t = s.t;
    b.trim *= Math.exp(-12 * dt);
    s.tension = 1 - smooth(0.64, 0.845, u);
    let m = {
      kind: 'silk',
      s: 1,
      weight: 1,
      leg: false,
      hip: [-2 - 2.5 * win, 24 - 6 * lunge + 8 * win - 4 * swing, 3 + 3 * lunge - 6 * win],
      wrist: [-19.5, -4 - 5 * lunge + 14 * win, 6 - 16 * lunge + 20 * win + 3 * swing],
      guard: [8 + 8 * recoil, 2 - 9 * recoil, 18 - 26 * win + 7 * swing],
      feet: [
        [-12, 2.77, 10 + 2 * win],
        [12, 2.77 + 6 * recoil, -11 - 5 * win],
      ],
      twist: 0.15 + 0.52 * lunge - 0.79 * win + 0.61 * swing,
      lean: 0.14 + 0.23 * lunge - 0.52 * recoil - 0.16 * win + 0.17 * swing,
      bank: 0.07 + 0.16 * lunge - 0.29 * win,
      lat: -0.11 - 0.37 * swing,
      up: 1.42 - 0.37 * win - 0.56 * swing,
      drive: 0,
      step: 0,
      clearance: 4.1,
      flat: -1.12 + 0.6 * swing,
      ext: 1,
      weapon: u >= split ? s.arm : p.weapon,
      trail: u >= take && swing > 0.17,
      stash: 1 - smooth(0.04, 0.245, u),
    };
    receive(m, s.arm, u);
    m = Silk.mixPose(s.from, m, smooth(0, 0.19, u));
    if (u < split) {
      m = Silk.clearPole(p, m, Clash.body(f, p, Snared.pose(f)));
      s.motion = m;
      Silk.separate(p, f, s);
      Silk.anchor(f, s);
    } else {
      if (!s.releasedPole) detach(g, p, f, s);
      if (u >= take) {
        m = Silk.clearPole(
          { ...p, weapon: s.arm },
          m,
          Clash.body(f, p, Snared.pose(f)).concat(shoulders(p, m)),
        );
        guide(m, s.arm, u);
        if (!s.taken) catchPole(g, p, f, s, m);
        m.stash = 1;
      }
      m.transfer = flight(p, f, s, m, u);
      m.loose = !s.taken;
      s.motion = m;
      anchor(p, s);
    }
    if (u >= 1) {
      f.snare = f.juggle = null;
      f.breath = 0.62;
      f.readCD = g.time + 0.74;
      f.stun = 0.43;
      Silk.end(p);
      hurtEnemy(f, s.damage + heroDamage() * (s.perfect ? 1.32 : 0.93), 147, p);
      if (g.training?.silk && g.training.foe === f) g.training.bout = f.uid;
    }
  }
  return { begin, tick, mount, ends, anchor };
})();
