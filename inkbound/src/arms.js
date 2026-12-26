// Lengths are measured from the dominant grip. The renderer, guard solve and
// the swept contact test use these same extents, including the moving baton.
const Arms = (() => {
  const { frame, pt, stick, ball, solid } = Ink3;
  // Slot 0 denotes unarmed enemies. Keep numeric IDs stable in saves and packets.
  const names = ['', '齐眉棍', '红缨枪', '甩棍'];
  const playable = Object.freeze([1, 2, 3]);
  const valid = (id) => playable.includes(id);
  const preferred = () => (valid(preferences.weapon) ? preferences.weapon : playable[0]);
  const cycle = (id, step = 1) => playable[(playable.indexOf(id) + step) % playable.length];
  if ('weapon' in preferences && !valid(preferences.weapon)) {
    // No explicit preference lets the host distribute weapons by seat.
    delete preferences.weapon;
    save();
  }
  const speed = [1, 1.12, 1.07, 0.71],
    force = [1, 1.23, 1.34, 0.83],
    butt = [29, 39, 30, 8];
  const reach = (id, extension = 1) => [57, 64, 84, 14 + 27 * extension][id] || 57;
  const extension = (u = 0) => smooth(0.03, 0.225, u) * (1 - smooth(0.82, 0.99, u));
  const deploy = (p) => p.paired ? p.paired.ext :
    p.weapon !== 3
      ? 1
      : Math.max(
          p.silk?.motion?.ext || 0,
          p.block?.raise || 0,
          p.spin > 0 ? 1 : 0,
          p.tech?.leg
            ? 0
            : p.tech?.link
              ? 1 - smooth(0.76, 1, Technique.part(p))
              : p.tech?.heavy
                ? smooth(0.03, 0.225, Technique.part(p))
                : extension(Technique.part(p)),
        );
  function equip(id) {
    if (!playing()) return;
    if (id != null && !valid(id)) return;
    if (Net.action('weapon', id)) return;
    if (G.training?.paired) return Paired.practice(id || cycle(G.p.weapon));
    if (G.p.paired) Paired.stop(G);
    const p = G.p;
    if (id == null && p.silk && Silk.follow('seize')) return;
    if (id == null) id = cycle(p.nextArm ?? p.weapon);
    if (p.silk || p.airAction || p.acro || p.spin > 0 || p.tech || p.dash > 0 || p.pendingSmash || Duel.active(p)) {
      p.nextArm = id;
      return;
    }
    p.nextArm = null;
    if (id === p.weapon) return;
    p.weapon = id;
    p.swap = 0.23;
    p.fire = max(p.fire, 0.19);
    Quill.tracks.delete('avatar');
    playSound('click', 0.76, id === 3 ? 1.6 : 1.03);
    if (!G.team) {
      preferences.weapon = id;
      save();
    }
  }
  function tick(p, dt) {
    p.swap = max(0, (p.swap || 0) - dt);
    if (
      p.nextArm != null &&
      !p.silk &&
      !p.airAction &&
      !p.acro &&
      !p.spin &&
      !p.tech &&
      !p.dash &&
      !p.pendingSmash &&
      !Duel.active(p)
    )
      equip(p.nextArm);
  }
  // Rotate around the hand when a shaft would go below the ground. Sliding
  // a pole back through the grip trades forward reach for an equal rear length.
  function mount(hand, id, ext = 1, slide = 0) {
    const { A, M, D, unit, dot, cross } = Ink3;
    const size = hypot(...hand[1]) || 1,
      h = max(0, hand[3][1] - 2.9) / size;
    const back = butt[id] + slide,
      front = reach(id, ext) - slide;
    const axis = unit(hand[1]),
      y = clamp(axis[1], -h / front, h / back);
    let shaft = hand;
    if (abs(y - axis[1]) > 1e-6) {
      const k = sqrt(max(0, 1 - y * y)),
        horizontal = unit([axis[0], 0, axis[2]]);
      const u = hypot(...horizontal) < 0.1 ? [0, y, k] : [k * horizontal[0], y, k * horizontal[2]];
      const oldX = unit(hand[0]),
        x = unit(D(oldX, M(A(axis, u), dot(oldX, u) / max(0.0001, 1 + dot(axis, u)))));
      shaft = [M(x, size), M(u, size), M(cross(x, u), size), hand[3]];
    }
    return slide ? frame(shaft, [0, -slide, 0]) : shaft;
  }
  const tassels = new Map();
  function tassel(f, t, key) {
    const { dot, unit, M, D, A } = Ink3;
    const origin = pt(f, [0, 61, 0]),
      scale = hypot(...f[1]) || 1;
    let old = tassels.get(key),
      dt = old ? t - old.t : 0;
    const reset = dt < 0 || dt > 0.18 || !old || hypot(...D(origin, old.origin)) > 140 * scale;
    if (reset || dt > 0.0001) {
      const v = reset ? [0, 0, 0] : M(D(origin, old.origin), 1 / (dt * scale));
      // Each spear carries its own plume. Velocity creates drag during
      // thrust; the end keeps travelling when the head is abruptly checked.
      const acceleration = reset ? [0, 0, 0] : M(D(v, old.v), 1 / dt);
      const wanted = unit(D([0, -318, 0], A(v, M(acceleration, 0.028))));
      const pull = reset ? wanted : old.pull.slice(),
        rate = reset ? [0, 0, 0] : old.rate.slice();
      const n = Math.ceil(dt * 180);
      for (let i = 0; i < n; i++)
        for (let axis = 0; axis < 3; axis++) {
          const h = dt / n;
          rate[axis] += h * (505 * (wanted[axis] - pull[axis]) - 28 * rate[axis]);
          pull[axis] += h * rate[axis];
        }
      old = { origin, pull, rate, v, t };
      if (tassels.size > 110) tassels.clear();
      tassels.set(key, old);
    }
    return f.slice(0, 3).map((v) => dot(unit(v), old.pull));
  }
  function rig(f, id, t, ext = 1, key = null, show = false, spin = false, clothKey = key) {
    const L = reach(id, ext),
      wood = 0x70351e,
      ink = 0x1b202a,
      gold = 0xffba48,
      silver = 0xb8d9ea,
      red = 0xd11c21;
    function rod(from, to, r, c, mat = 1) {
      if (to > from + 0.01) stick(f, [0, from, 0], [0, to, 0], r, c, mat, 0.095);
    }
    rod(
      -butt[id],
      id === 3 ? 13 : id === 2 ? 63 : L,
      id === 1 ? 2.55 : id === 2 ? 1.93 : 2.52,
      id === 3 ? ink : wood,
      id === 3 ? 1 : 3,
    );
    rod(-7, 8, 2.76, ink, 0);
    for (let j = -6; j < 8; j += 2) rod(j, j + 0.45, 2.88, 0x56535a);
    for (let j of [-7, 8]) rod(j - 0.6, j + 0.55, 2.91, gold);
    if (id === 1) {
      for (const k of [-1, 1]) {
        const cap = frame(f, [0, k > 0 ? L : -butt[id], 0], 0, 0, k > 0 ? PI : 0);
        stick(cap, [0, 0, 0], [0, 13, 0], 2.9, ink, 1, 0.1);
        for (const j of [0, 2, 10, 12]) stick(cap, [0, j, 0], [0, j + 0.91, 0], 3.1, gold, 1, 0.06);
        ball(cap, [0, 0, 0], [2.89, 1.24, 2.89], gold, 1, 0.08);
      }
      for (const j of [-23, 44]) rod(j, j + 3, 2.66, red, 0);
    } else if (id === 2) {
      rod(-30, -25, 2.32, gold);
      rod(58, 65, 2.85, ink);
      rod(60, 64, 3.1, gold);
      const drag = tassel(f, t, clothKey);
      const localUp = f.slice(0, 3).map((a) => a[1] / Ink3.dot(a, a));
      for (let i = 0; i < 8; i++) {
        const ang = (i * TAU) / 8,
          dx = cos(ang),
          dz = sin(ang);
        let a = [2.5 * dx, 61, 2.5 * dz];
        for (let j = 1; j < 6; j++) {
          const w = j / 5,
            splay = 0.63 - 0.33 * w;
          const dir = Ink3.unit([
            dx * splay + w * drag[0] * 2,
            -1 + 0.87 * w * drag[1],
            dz * splay + w * drag[2] * 2 + 0.22 * sin(8 * t + i + j * 0.36),
          ]);
          let b = Ink3.A(a, Ink3.M(dir, 4 + 0.35 * sin(ang)));
          // Do not let the red cords tunnel through the spear when they
          // swing back, or fall below the floor on a low lunge.
          for (let pass = 0; pass < 2; pass++) {
            const radial = b[0] * dx + b[2] * dz;
            if (radial < 3.43) {
              b[0] += dx * (3.43 - radial);
              b[2] += dz * (3.43 - radial);
            }
            const floor = 1.82 - pt(f, b)[1];
            if (floor > 0) b = Ink3.A(b, Ink3.M(localUp, floor));
          }
          stick(f, a, b, 1.94 - 0.222 * j, i % 2 ? red : 0xff3930, 5, 0.04);
          a = b;
        }
      }
      stick(f, [0, 63, 0], [0, 69, 0], 3.68, silver, 1, 0.1, 'blade', 1.28);
      stick(f, [0, 68, 0], [0, L, 0], 3.62, 0xe6f7ff, 1, 0.18, 'tip');
      stick(f, [0, 65, -1], [0, 81, 0], 0.63, ink, 1, 0.05);
    } else {
      rod(11, 14, 2.59, gold);
      rod(14, 14 + ext * 13, 1.94, 0x656c7e);
      rod(14 + ext * 13, L, 1.28, silver);
      ball(f, [0, L, 0], [1.98, 1.75, 1.98], gold, 1, 0.15);
      ball(f, [0, -8, 0], [2.91, 2.3, 2.91], ink);
    }
    if (typeof Forge !== 'undefined' && Forge.active()) {
      // Recessed alloy ribs, not floating trails. Lobes terminate inside
      // the cap, ferrule or sliding sleeve so the contact lengths stay fixed.
      const blue = 0x57dfff,
        ember = 0xff632b,
        gunmetal = 0x3b424c;
      if (id === 1) {
        for (const side of [-1, 1]) {
          const end = side === 1 ? L : -butt[id],
            sleeve = frame(f, [0, end, 0], 0, 0, side === 1 ? PI : 0);
          for (let i = 0; i < 4; i++) {
            const seat = frame(sleeve, [0, 0, 0], i * PI * 0.5);
            solid(seat, 'box', [0, 6.4, 2.8], [0.72, 3.55, 0.29], gunmetal, 1, 0.046);
            solid(seat, 'box', [0, 6.4, 3.09], [0.27, 2.83, 0.11], 0xffbb48, 2, 0);
          }
        }
      } else if (id === 2) {
        for (const side of [-1, 1]) {
          const face = frame(f, [0, 0, 0], side > 0 ? 0 : PI);
          stick(face, [0, 65, 1.31], [0, 79, 0.61], 0.46, ember, 2, 0);
          stick(face, [0, 41, 1.82], [0, 55, 1.82], 0.37, gold, 1, 0.035);
        }
        rod(54, 58, 2.51, gunmetal);
        rod(56, 57, 2.53, ember, 2);
      } else {
        rod(9, 11, 2.72, gunmetal);
        rod(9.45, 10.46, 2.81, blue, 2);
        if (ext > 0.09) {
          const lock = 14 + ext * 13;
          rod(lock - 1, lock, 2.12, ink);
          rod(lock - 0.75, lock - 0.28, 2.2, blue, 2);
          rod(L - min(3, ext * 9), L, 1.43, blue, 2);
        }
      }
    }
    return key ? Quill.advance(f, t, key, show, spin, L) : pt(f, [0, L, 0]);
  }
  function flat(id, ext, t) {
    const end = reach(id, ext);
    line([-butt[id], 0, end, 0], '#171820', id === 1 ? 6 : 4);
    line([-butt[id] + 1, -0.5, end, -0.5], id === 3 ? '#adc4d0' : '#a3532e', 2);
    line([-7, 0, 7, 0], ink, 6);
    for (const i of [-7, 7, end - 4]) line([i, -2.2, i, 2.2], '#edac41', 2);
    if (id === 2) {
      shape([62, 0, 68, -4, 84, 0, 68, 4], '#d8f4f8', ink, 1.7);
      for (let j = 0; j < 4; j++) line([62, 0, 55, j * 3 - 3, 40, 6 * sin(j + t * 13) + j * 2], scarlet, 2.5);
    }
    if (id === 3) disc(end, 0, 2.5, '#ffbc58', ink, 1);
  }
  const moves = ['重劈', '横扫', '突刺', '短打'];
  const icons = [
    '<path d="m5 17 11-13 4 3L8 19M5 17q-3 0-3 6 5 0 6-4" stroke-linejoin="round"/>',
    '<path d="M3 19 18 3l3 2L6 21zM6 16l3 2m6-12 3 2"/>',
    '<path d="m3 21 14-14m5-5-7 2-1 6 6-2z"/><path d="M13 10q5 1 1 7m-2-6q0 3-5 3" stroke="#f33e24"/>',
    '<path d="M4 18 18 4m-4 8-2-2-9 9 2 2zM18 3l2 2M9 14l2 2"/>',
  ];
  function emblem(i) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${icons[i]}</svg>`;
  }
  const spins = ['', '舞棍', '转枪', '甩花'];
  return {
    playable,
    valid,
    preferred,
    cycle,
    names,
    moves,
    spins,
    emblem,
    speed,
    force,
    butt,
    reach,
    extension,
    deploy,
    equip,
    tick,
    rig,
    flat,
    mount,
  };
})();
