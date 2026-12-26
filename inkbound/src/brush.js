// Flexible calligraphy tuft on a rigid, balanced rotating shaft. Each camera
// has its own acceleration history; a discontinuity must never launch the hairs.
const Quill = (() => {
  const { A, D, M, unit, pt, frame, dot } = Ink3;
  const tracks = new Map();
  // Integrated, asymmetric angular-velocity ramps. The spear takes one
  // broad circle and brakes early; the baton snaps through three flourishes.
  // These are presentation curves; deflection still uses the same clock.
  const spins = [
    { turns: 2, start: 0.135, brake: 0.182, shift: 11, cant: 0.17 },
    { turns: 2, start: 0.2, brake: 0.285, shift: 12.5, cant: -0.32 },
    { turns: 1, start: 0.185, brake: 0.355, shift: 27, cant: -0.234 },
    { turns: 3, start: 0.092, brake: 0.11, shift: 6, cant: 0.14 },
  ];
  function spinCurve(u, arm = 0) {
    const { turns, start, brake, shift, cant } = spins[arm] || spins[0];
    u = clamp(u);
    const weight = smooth(0, 0.154, u) * (1 - smooth(0.835, 1, u));
    const q = clamp((u - 0.079) / 0.842),
      total = 1 - (start + brake) * 0.5;
    const area =
      q < start
        ? (q * q) / (2 * start)
        : q > 1 - brake
          ? total - (1 - q) ** 2 / (2 * brake)
          : q - start * 0.5;
    const theta = TAU * turns * (area / total);
    const braking = smooth(1 - brake, 1, q);
    // A slight loaded wrist rotation follows the arrest. The pole rolls
    // around the fingers without reversing its angular travel.
    const catching = (braking - smooth(0.922, 1, u)) * (1 + 0.45 * (arm === 1 || arm === 2));
    // Feed more shaft through the fingers on the downstroke. The lower
    // end shortens while the other extends by exactly the same amount.
    const slide =
      arm === 2 ? -12 * weight * cos(theta + 0.44) : arm === 1 ? -5 * weight * cos(theta + 0.44) : 0;
    return { weight, theta, roll: sin(theta) * weight, catching, shift: shift + slide, cant };
  }
  function poseSpin(u, form, arm = 0) {
    const s = spinCurve(u, arm);
    if (!form?.caught || form.turn >= PI) return s;
    const w = 1 - smooth(0, 1, form.tuck);
    s.theta = wrap(form.caught.theta) * w;
    s.weight = form.caught.weight * w;
    s.roll = sin(s.theta) * s.weight;
    return s;
  }
  function cut(u) {
    const wind = smooth(0.001, 0.16, u) * (1 - smooth(0.16, 0.34, u));
    const snap = smooth(0.125, 0.54, u) * (1 - smooth(0.596, 0.992, u));
    const hips = smooth(0, 0.116, u) * 0.69 - smooth(0.125, 0.465, u) * 1.59 + 0.9 * smooth(0.51, 1, u);
    return { wind, snap, hips, kick: sin(PI * clamp((u - 0.55) / 0.448)) };
  }
  function mount(palm, spin, scale, spine, arm = 0, limbs) {
    const { theta, weight, roll, catching } = spin;
    if (!weight) return scale === 1 ? palm : frame(palm, Ink3.zero, 0, 0, 0, scale);
    // The longer pole slides to its midpoint before the turn. Tilt its
    // orbit away from the shins instead of clipping the tip at each nadir.
    const socket = frame(
      palm,
      [1.69 * roll, 0.97 * weight * cos(theta) - 1.26 * catching, 3.16 * weight],
      -0.244 * weight + 0.065 * roll,
      (spin.cant ?? 0.17) * weight - 0.12 * catching,
      theta + 0.057 * catching,
    );
    const shift = (spin.shift ?? 11) * weight;
    if (spine && scale > 0.5) {
      const size = hypot(...socket[1]) * scale,
        pivot = socket[3];
      const front = Arms.reach(arm) - shift,
        rear = Arms.butt[arm] + shift;
      const radii = arm === 0 ? 4.9 : 3.5;
      let axis = unit(socket[1]);
      const iron = typeof Forge !== 'undefined' && Forge.active();
      const head = pt(spine, [0, iron ? 27.8 : 30.8, 0]);
      const obstacles = [
        [head, (iron ? 10.3 : 14.45) + radii],
        [pt(spine, [0, 15.5, 0]), 9 + radii],
        [spine[3], 7.2 + radii],
      ];
      // An oblique sweep can miss the face yet graze the brim. Cover
      // the full cap in the tangent test, including its upper front edge.
      if (iron) obstacles.push([pt(spine, [0, 33.4, -0.7]), 15.6 + radii]);
      // Resolve around the fingertip pivot. Rotate onto a tangent of the
      // helmet and cuirass; translating the shaft would break the grip.
      for (let k = 0; k < 3; k++) {
        const blockers = obstacles.slice();
        if (limbs?.length) {
          const a = D(pivot, M(axis, rear * size)),
            b = A(pivot, M(axis, front * size));
          // Last capsule is the gripping forearm, in contact by design.
          for (let i = 0; i < limbs.length - 1; i++) {
            const [x, y, r] = limbs[i];
            const q = Clash.nearest(a, b, x, y);
            if (q.gap < r + radii * size) blockers.push([q.y, r / size + radii]);
          }
        }
        for (const [center, radius] of blockers) {
          const v = D(center, pivot),
            length = hypot(...v);
          const n = unit(v),
            c = dot(axis, n);
          const limit = sqrt(max(0, 1 - ((radius * size) / length) ** 2));
          if (abs(c) <= limit) continue;
          let tangent = unit(D(axis, M(n, c)));
          if (dot(tangent, tangent) < 0.5) tangent = unit(Ink3.cross(n, abs(n[1]) > 0.9 ? Ink3.X : Ink3.Y));
          axis = A(M(n, Math.sign(c) * limit), M(tangent, sqrt(max(0, 1 - limit * limit))));
        }
        const clearance = max(0.01, (pivot[1] - 3.5) / size);
        const y = clamp(axis[1], -clearance / front, clearance / rear);
        if (y !== axis[1]) {
          const u = unit([axis[0], 0, axis[2]]);
          axis = A(M(u, sqrt(max(0, 1 - y * y))), [0, y, 0]);
        }
      }
      const z = unit(Ink3.cross(socket[0], axis)),
        sc = size / scale;
      socket[0] = M(Ink3.cross(axis, z), sc);
      socket[1] = M(axis, sc);
      socket[2] = M(z, sc);
    }
    return frame(socket, [0, -shift, 0], 0, 0, 0, scale);
  }
  function advance(f, t, key, show, spinning, rigidLength = 0) {
    const rigid = pt(f, [0, rigidLength || 57, 0]),
      sc = max(0.01, hypot(...f[1]));
    let s = tracks.get(key);
    if (!s || t < s.t || t - s.t > 0.14 || hypot(...D(rigid, s.anchor)) > 130) {
      s = { anchor: rigid, t, vel: null, bend: [0, 0], rate: [0, 0], history: [], sc };
      tracks.set(key, s);
    }
    const dt = t - s.t;
    if (dt > 0.00001) {
      const vel = M(D(rigid, s.anchor), 1 / dt),
        acc = M(D(vel, s.vel || vel), 1 / dt);
      const force = D([0, -158, 0], M(A(M(acc, 0.436), M(vel, 6.82)), 1 / sc));
      const steps = Math.ceil(dt * 240),
        h = dt / steps;
      const axes = [unit(f[0]), unit(f[2])];
      // The tuft lags in space. Transport both spring states into the
      // current ferrule frame before adding acceleration and air drag.
      if (s.axes && !rigidLength) {
        const project = (v) => {
          const world = A(M(s.axes[0], v[0]), M(s.axes[1], v[1]));
          return axes.map((n) => dot(world, n));
        };
        s.bend = project(s.bend);
        s.rate = project(s.rate);
      }
      s.axes = axes;
      for (let k = 0; k < steps; k++) {
        for (let j = 0; j < 2; j++) {
          let x = s.bend[j],
            v = s.rate[j],
            external = clamp(dot(axes[j], force), -14800, 14800);
          // Semi-implicit, damped spring with nonlinear stiffening near its limit.
          const accel = external - (1444 + 13 * x * x) * x - 35.6 * v;
          s.rate[j] += h * accel;
          s.bend[j] += h * s.rate[j];
        }
        let length = hypot(...s.bend);
        if (length > 7.8) {
          s.bend = s.bend.map((n) => (n * 7.8) / length);
          const u = s.bend.map((n) => n / 7.8),
            d = max(0, u[0] * s.rate[0] + u[1] * s.rate[1]);
          s.rate = s.rate.map((n, i) => n - 1.12 * d * u[i]);
        }
      }
      if (!rigidLength && rigid[1] < 10 * sc && rigid[1] > 0) {
        // Bend toward the surface tangent on contact. Cap outward bend
        // rather than moving the tip separately from the rendered tuft.
        const drop = s.bend[0] * f[0][1] + s.bend[1] * f[2][1];
        if (drop < 0 && rigid[1] + drop < 0.9 * sc) {
          const k = clamp((rigid[1] - 0.9 * sc) / -drop);
          s.bend = s.bend.map((v) => v * k);
          s.rate = s.rate.map((v) => v * 0.46);
        }
      }
      s.vel = vel;
      s.t = t;
      s.anchor = rigid;
    }
    const [x, z] = rigidLength ? [0, 0] : s.bend;
    if (key !== 'marker') Ink3.bristles(x, z);
    const tip = rigidLength ? rigid : pt(f, [x, 57 - (0.71176 * (x * x + z * z)) / 24, z]);
    const belly = pt(f, [0.2 * x, rigidLength ? rigidLength - 12 : 43.1, 0.2 * z]);
    s.tip = tip;
    s.history = s.history.filter((p) => t - p.t < 0.159);
    if (show && s.history.at(-1)?.t !== t) {
      if (s.history.length && t - s.history.at(-1).t > 0.083) s.history.length = 0;
      const tail = rigidLength === 64 && spinning ? pt(f, [0, -39, 0]) : null;
      s.history.push({ tip, belly, t, spinning, tail });
    }
    return tip;
  }
  function ribbon(key, view, t, arm = 0) {
    let path = tracks.get(key)?.history;
    if (!path || path.length < 2 || abs(t - path.at(-1).t) > 0.115) return;
    let pairs = [];
    for (const sample of path) {
      const head = Ink3.scope(sample.tip, view),
        root = Ink3.scope(sample.belly, view);
      if (head.den < 12 || root.den < 12) return;
      if (pairs.length && hypot(head.x - pairs.at(-1).x, head.y - pairs.at(-1).y) > min(H, W) * 0.72) return;
      pairs.push({
        x: head.x,
        y: head.y,
        dx: root.x - head.x,
        dy: root.y - head.y,
        f: clamp(1 - (t - sample.t) / 0.159),
      });
    }
    // A smooth, tapered ribbon through the measured positions of the nib.
    function curve(points) {
      c.moveTo(...points[0]);
      for (let i = 1; i < points.length; i++) {
        let a = points[i - 2] || points[0],
          b = points[i - 1],
          d = points[i],
          e = points[i + 1] || d;
        c.bezierCurveTo(
          b[0] + (d[0] - a[0]) / 6,
          b[1] + (d[1] - a[1]) / 6,
          d[0] - (e[0] - b[0]) / 6,
          d[1] - (e[1] - b[1]) / 6,
          ...d,
        );
      }
    }
    c.save();
    const tones = [
      ['#4415198a', '#ec3216d4', '#ff9a35ec'],
      ['#4a20198a', '#f48020db', '#ffdc55ec'],
      ['#8915548a', '#fa2349d4', '#ffd18cec'],
      ['#2421818a', '#337fe8d4', '#95f6ffec'],
    ][arm];
    for (const [w, col] of [
      [0.82, tones[0]],
      [0.54, tones[1]],
      [0.21, tones[2]],
      [0.056, '#ffffe9'],
    ]) {
      const pts = pairs.map((p, i) => {
        let k = w * p.f ** 1.5 * smooth(-1, 2, i);
        return [p.x + k * p.dx, p.y + k * p.dy];
      });
      const other = pairs.map((p) => [p.x, p.y]).reverse();
      c.globalAlpha = pairs.at(-1).f * 0.9;
      c.beginPath();
      curve(pts);
      c.lineTo(...other[0]);
      for (let i = 1; i < other.length; i++) {
        let p = other[i],
          b = other[i - 1];
        c.quadraticCurveTo(...b, (b[0] + p[0]) * 0.5, (b[1] + p[1]) * 0.5);
      }
      c.lineTo(...other.at(-1));
      c.closePath();
      c.fillStyle = col;
      c.fill();
    }
    // The staff's counterweight traces a second, shorter arc. The tip
    // ribbon and the rear arc fade independently on the same pose clock.
    if (arm === 1 && path.at(-1).tail) {
      const rear = path.filter((q) => q.tail && t - q.t < 0.105).map((q) => Ink3.scope(q.tail, view));
      if (rear.length > 1 && rear.every((q) => q.den > 12)) {
        c.globalAlpha = pairs.at(-1).f * 0.6;
        c.strokeStyle = '#ffe5a1';
        c.lineWidth = clamp(hypot(pairs.at(-1).dx, pairs.at(-1).dy) * 0.094, 0.8, 3.8);
        c.beginPath();
        curve(rear.map((q) => [q.x, q.y]));
        c.stroke();
      }
    }
    const end = pairs.at(-1);
    flare(end.x, end.y, min(15, hypot(end.dx, end.dy) * 0.31) * end.f, tones[2].slice(0, 7));
    c.restore();
  }
  const duration = 1.06,
    cooldown = 2.8;
  const spinOf = (p) => (p.spin > 0 ? clamp(1 - p.spin / duration) : 0);
  function twirl() {
    if (Net.action('spin')) return;
    if (!playing() || G.p.airAction || G.p.acro || G.p.spinCD > 0) return;
    const p = G.p;
    if (p.pendingSmash || p.dash > 0) {
      p.queueSpin = true;
      return;
    }
    if (p.tech) Technique.clear(p);
    Duel.resetHold(p);
    p.spin = duration;
    p.spinCD = cooldown;
    p.spinCount = (p.spinCount || 0) + 1;
    p.lockHeading = p.heading ?? p.aim;
    playSound('swish', 0.79, 0.73);
  }
  function tick(g, dt) {
    const p = g.p,
      old = p.spin;
    p.spin = max(0, p.spin - dt);
    p.spinCD = max(0, p.spinCD - dt);
    if (!old) return;
    if (old > 0.55 && p.spin <= 0.55) playSound('swish', 0.73, 1.14);
    if (p.spin <= 0) {
      // Allow the tip to settle before the automatic guard raises the grip.
      // This only delays idle posture. Player input remains immediate.
      p.calm = -0.21;
      playSound('click', 0.61, 0.97);
      if (p.queueHeavy != null) {
        const a = p.queueHeavy;
        p.queueHeavy = null;
        Fracture.strike(a);
      }
      return;
    }
    const u = spinOf(p);
    if (u < 0.08 || u > 0.94) return;
    for (const s of g.shots) {
      if (!s.evil || p.form.z > 49 || dist(s, p) > 103) continue;
      const target = closest(p, 630);
      s.evil = false;
      s.returned = true;
      s.pid = p.pid;
      s.target = null;
      s.dir = target ? angle(s, target) : s.dir + PI;
      s.dmg = heroDamage() * 1.26;
      s.v = 615;
      s.kind = 'blade';
      s.dist = 575;
      s.hits = [];
      s.r = 15;
      s.pierce = 1;
      p.parries = (p.parries || 0) + 1;
      fx('burst', s, 0.21, { z: 37, r: 32, col: '#ffa91b' });
      charge(6);
      playSound('ping', 0.73, 1.4);
    }
    if (old > 0.52 && p.spin <= 0.52 && p.form.z < 43) {
      Fracture.impact(p, 75, null, 190, 2);
      if (g.paper)
        for (const f of g.foes)
          if (dist(f, p) < 124 + f.r) hurtEnemy(f, heroDamage() * 1.34, 180, p, false, 1590);
    }
  }
  return { advance, mount, cut, poseSpin, spinCurve, ribbon, spinOf, twirl, tick, cooldown, tracks };
})();
