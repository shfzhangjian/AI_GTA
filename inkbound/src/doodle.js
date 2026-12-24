// A scrolling, dry-erase drawing. The rim is a physical knockout boundary.
// Projection, aiming, launched enemies and the visible board all share one aperture.
const Doodle = (() => {
  let wipeFrame = null;
  const chalk = '#242525',
    red = '#d53125',
    blue = '#37638e',
    pale = '#f8faf6';
  function layout() {
    const vertical = W < H,
      l = min(W * 0.046, 70),
      t = H * (vertical ? 0.178 : 0.137),
      b = H * (vertical ? 0.816 : 0.83);
    const w = W - l * 2,
      h = b - t,
      k = clamp(min(w / 686, h / 610), 0.665, 1.27);
    return { l, t, r: W - l, b, w, h, k };
  }
  function view(g) {
    const r = layout(),
      v = g.doodleCenter || g.p;
    return {
      rect: r,
      px: v.x,
      py: v.y,
      h: 31,
      cx: W / 2,
      cy: (r.t + r.b) * 0.5,
      u: 0,
      v: 0,
      cs: 1,
      si: 0,
      s: 1,
      co: 1,
      dist: 1000,
      pv: 0,
      focal: 1000 * r.k,
      yaw: 0,
    };
  }
  const toScreen = (o, e, h = 0) => ({
    x: e.cx + (o.x - e.px) * e.rect.k,
    y: e.cy + (o.y - e.py + e.h - h) * e.rect.k,
  });
  const inside = (q, b, pad = 0) =>
    q.x >= b.l + pad && q.x <= b.r - pad && q.y >= b.t + pad && q.y <= b.b - pad;
  function toggle(toEye = false) {
    const g = G;
    wipeFrame = surface(world.width, world.height);
    wipeFrame.getContext('2d').drawImage(world, 0, 0);
    g.wipeStart = g.time;
    g.paper = !g.paper;
    if (g.paper) {
      g.restoreView = g.fp;
      g.storedYaw = g.yaw;
      g.storedTilt = g.tilt;
      g.lock = null;
      g.fp = false;
      g.view = 0;
      g.turn = null;
      g.tilt = 0;
      g.yaw = 0;
      g.doodleCenter = { x: g.p.x, y: g.p.y };
      notice(touch ? '点敌人，把它打出白板' : '点击或按 F，把敌人打出白板', 1.75);
    } else {
      g.fp = !toEye && !!g.restoreView;
      g.view = Number(g.fp);
      g.toast = 0;
      if (g.fp) {
        g.yaw = g.storedYaw ?? 0;
        g.tilt = g.storedTilt ?? 0;
      }
      for (const a of g.flights) {
        a.f.flying = false;
        if (a.f.hp > 0) a.f.knock = 0;
      }
      g.flights = [];
      g.falls = [];
      g.erasures = [];
    }
    look = null;
    tapStart = null;
    updateHUD();
    playSound('swish', 0.55, 0.93);
  }
  function wipe(g) {
    if (!wipeFrame) return;
    const v = smooth(0, 0.51, g.time - (g.wipeStart ?? -1));
    if (v >= 1) {
      wipeFrame = null;
      return;
    }
    c.save();
    c.beginPath();
    c.moveTo(W, 0);
    const edge = (y) =>
      mix(-0.16, 1.15, v) * W + (0.5 - y / H) * 0.19 * W + sin(y * 8.2) * 13 + cos(y * 5.91) * 7;
    for (let i = 0; i <= H + 5; i += 4) c.lineTo(edge(i), i);
    c.lineTo(W, H);
    c.closePath();
    c.clip();
    c.drawImage(wipeFrame, 0, 0, W, H);
    for (let j = 0; j < 2; j++) {
      const l = [];
      for (let i = 0; i <= H + 5; i += 4) l.push(edge(i) + 2 + j * 13, i);
      line(l, j ? '#fee7bbbe' : ink, j ? 6 : 19);
    }
    c.restore();
  }
  // Tapping the head should have the same result as tapping the foot.
  function pointer(event, rect) {
    const e = view(G),
      x = ((event.clientX - rect.left) * W) / rect.width,
      y = ((event.clientY - rect.top) * H) / rect.height;
    let best = Infinity,
      chosen = null;
    for (const f of G.foes) {
      if (f.hp <= 0 || f.flying) continue;
      const q = toScreen(f, e, 1.91 * f.r),
        d = hypot(q.x - x, (q.y - y) * 0.65);
      if (d < max(32, f.r * e.rect.k * 1.8) && d < best) {
        chosen = f;
        best = d;
      }
    }
    if (chosen) return angle(G.p, chosen);
    const start = toScreen(G.p, e, 31);
    return atan2(y - start.y, x - start.x);
  }
  function aim(target) {
    if (target != null) return target;
    const e = view(G);
    let best = 652,
      theta = G.p.aim;
    for (const f of G.foes) {
      let d = dist(f, G.p);
      if (f.hp > 0 && !f.flying && d < best && inside(toScreen(f, e, f.r * 2), e.rect)) {
        best = d;
        theta = angle(G.p, f);
      }
    }
    return theta;
  }
  function erase(f) {
    G.erasures.push({ x: f.x, y: f.y, t: 0, r: f.r, phase: f.phase, kind: f.kind });
  }
  function knock(f, from, impulse, crit) {
    if (!impulse || f.kind === 'guard' || f.kind === 'boss') return false;
    const g = G,
      e = view(g),
      pt = toScreen(f, e, f.r * 1.9);
    if (!inside(pt, e.rect)) return false;
    const a = angle(from, f);
    // A heavy opponent with full health is harder to launch beyond the rail.
    const speed = impulse * (f.kind === 'brute' && f.hp > 0 ? 0.43 : 1) * (crit ? 1.14 : 1);
    const body = {
      f,
      t: 0,
      x: f.x,
      y: f.y,
      origin: { x: f.x, y: f.y },
      vx: speed * cos(a),
      vy: speed * sin(a),
      z: 0,
      vz: 241,
      spin: cos(a) < 0 ? -1 : 1,
      tilt: 0,
      collided: new Set(),
    };
    g.flights.push(body);
    f.flying = true;
    f.knock = 0;
    f.cast = 0;
    if (f.hp <= 0) defeat(f);
    punch(3.3);
    return true;
  }
  function fall(g, b, q, e) {
    const f = b.f,
      k = e.rect.k,
      r = e.rect;
    f.flying = false;
    if (f.hp > 0) {
      // Credit the elimination and spawn its reward once, on playable ground.
      f.hp = 0;
      f.x = clamp(b.origin.x, -RADIUS, RADIUS);
      f.y = clamp(b.origin.y, -RADIUS, RADIUS);
      defeat(f);
    }
    g.ringouts++;
    charge(6);
    let x = clamp(q.x, r.l, r.r),
      y = clamp(q.y, r.t, r.b);
    const side = x === r.l || x === r.r;
    g.falls.push({
      x,
      y,
      wallX: x,
      wallY: y,
      t: 0,
      k,
      kind: f.kind,
      r: f.r,
      side,
      spin: b.spin,
      tilt: b.tilt,
      vx: side ? Math.sign(b.vx) * 138 : b.vx * 0.29,
      vy: side ? -216 : y === r.t ? -432 : 108,
    });
    punch(5);
    playSound('hit', 0.76, 1.29);
    playSound('ping', 0.59, 1.32);
  }
  function tick(g, dt) {
    const p = g.p;
    g.doodleCenter ??= { x: p.x, y: p.y };
    const r = layout();
    for (const axis of ['x', 'y']) {
      const limit = ((axis === 'x' ? r.w : r.h) * 0.172) / r.k;
      const d = p[axis] - g.doodleCenter[axis];
      g.doodleCenter[axis] += d - clamp(d, -limit, limit) * Math.exp(-dt * 4.1);
    }
    const e = view(g);
    for (const b of g.flights) {
      const f = b.f;
      b.t += dt;
      const decay = Math.exp(-1.46 * dt);
      b.x += (b.vx * (1 - decay)) / 1.46;
      b.y += (b.vy * (1 - decay)) / 1.46;
      b.vx *= decay;
      b.vy *= decay;
      b.vz -= 611 * dt;
      b.z += b.vz * dt;
      b.tilt += b.spin * dt * (10.6 + abs(b.vx) * 0.004);
      f.x = b.x;
      f.y = b.y;
      const q = toScreen(b, e, f.r * 1.9);
      if (b.z < 43) Fracture.impact(b, 17, atan2(b.vy, b.vx), 195, 2, b);
      if (!inside(q, r)) {
        fall(g, b, q, e);
        b.done = true;
      } else if (b.z <= 0) {
        b.done = true;
        f.flying = false;
        if (f.hp <= 0) erase(f);
        else {
          f.hurt = 0.26;
          f.cold = 0.55;
          f.x = clamp(f.x, -RADIUS, RADIUS);
          f.y = clamp(f.y, -RADIUS, RADIUS);
        }
      }
    }
    g.flights = g.flights.filter((b) => !b.done);
    for (const a of g.falls) {
      a.t += dt;
      a.vy += 1340 * dt;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.tilt += a.spin * dt * 8.9;
    }
    g.falls = g.falls.filter((a) => a.t < 0.91);
    for (const a of g.erasures) a.t += dt;
    g.erasures = g.erasures.filter((a) => a.t < 0.41);
  }
  // Marker strokes have a repeatable broad core, a dry trailing edge and
  // a faint second line where the nib overlapped its previous stroke.
  function mark(pts, col = chalk, width = 2) {
    line(pts, col, width);
    if (width < 1.9) return;
    c.save();
    c.globalAlpha *= 0.46;
    line(
      pts.map((n, i) => n + (0.13 + 0.42 * sin(i * 19.1 + n)) * width),
      col,
      width * 0.41,
    );
    c.restore();
  }
  function oval(x, y, w, h, col, width, phase = 0) {
    const pts = [];
    for (let i = 0; i < 35; i++) {
      let a = i * 0.191 + phase;
      pts.push(x + w * (cos(a) + sin(a * 3 + phase) * 0.022), y + h * (sin(a) + 0.037 * cos(a * 4.1)));
    }
    mark(pts, col, width);
  }
  const alphabet = {
    0: 'M4 1Q0 1 0 6Q0 11 4 10Q8 9 7 3Q6 0 3 1',
    1: 'M1 3L5 0 4 10M1 10L7 10',
    2: 'M0 2Q7 -2 6 3L1 10 8 9',
    3: 'M0 0L7 0 3 4Q9 5 6 9Q3 12 0 9',
    4: 'M5 0L0 6 8 6M6 0L6 10',
    5: 'M7 0L1 1 1 4Q9 3 7 8Q6 11 0 10',
    6: 'M5 0Q-1 4 1 9Q4 12 7 8Q8 4 1 6',
    8: 'M4 4Q0 1 3 0Q9 0 5 4Q-2 8 1 10Q8 11 7 7L4 4',
    9: 'M5 10L7 2Q5 -1 2 1Q-2 6 4 5L6 4',
    '+': 'M4 1L4 9M0 5L8 5',
    '-': 'M0 5L7 5',
    '=': 'M0 3L7 3M1 7L8 6.5',
    x: 'M0 2L7 9M7 1L1 9',
    π: 'M0 3L9 2M3 3L2 10M7 3L6 10 9 9',
    i: 'M4 3L3 10M4 0L4.5 0',
    '?': 'M0 3Q3 -1 7 1Q9 4 4 6L4 7M4 10L4 10.2',
    e: 'M1 6Q10 4 6 2Q1 0 0 7Q0 12 8 8',
    '²': 'M0 -2Q5 -5 4 -2L1 2 5 2',
    '√': 'M0 5L3 9 5 -2 11 -3',
    '∞': 'M4 5C10 -2 10 14 4 5C-2 -2 -2 13 4 5',
  };
  const glyphs = Object.fromEntries(Object.entries(alphabet).map(([k, d]) => [k, new Path2D(d)]));
  function math(s, x, y, size, angle, col) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.transform(size / 10, 0, -size / 95, size / 10, 0, 0);
    c.strokeStyle = col;
    for (let i = 0; i < s.length; i++) {
      const path = glyphs[s[i]];
      if (path) {
        c.save();
        c.translate(0, 0.64 * cos(i * 33 + y));
        c.rotate(0.1 * sin(i * 49 + x));
        c.lineWidth = 1.62 + 0.34 * cos(i * 57);
        c.stroke(path);
        c.restore();
      }
      c.translate(s[i] === 'i' ? 6 : 10.6, 0);
    }
    c.restore();
  }
  const formulas = [
    '1+1=2',
    '10-2-2=6',
    '1+2+2=5',
    'π²=?',
    '10x10=100',
    '√-1=i',
    'e²=?',
    'x²+1=0',
    '1+1+1=3',
    'i²=-1',
    '1=1',
    '1+2+3=6',
    '∞',
  ];
  function student(x, y, s, kind, t, col) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    const d = sin(t * 3 + kind);
    if (kind % 3 === 0) {
      mark([-8, 0, 0, -23, 12, 0], col, 3.9);
      mark([0, -23, 2, -42, -8, -29], col, 3.6);
      mark([1, -39, 11, -32, 16, -40 - d * 4], col, 3.5);
    } else if (kind % 3 === 1) {
      mark([-17, 0, -3, -8, 1, -20, 16, -9, 26, -8], col, 4);
      mark([1, -20, -3, -40, -17, -26], col, 3.6);
      mark([-3, -38, 18, -38], col, 3.8);
      mark([15, -55, 23, -44, 23, -31, 14, -16, -8, -37, 15, -55], col, 2.2);
      mark([-11, -36, 33, -39], col, 1.8);
    } else {
      mark([-13, 0, -4, -9, -7, -24, 9, -20, 8, -5], col, 4);
      mark([-7, -24, 2, -40, 13, -32, 20, -32], col, 4);
      mark([1, -40, -11, -40, -21, -34 + d * 3], col, 4);
    }
    oval(kind % 3 === 1 ? -4 : 3, -50, 9.8, 9, col, 3.7, kind);
    c.restore();
  }

  function rect(x, y, w, h, r, fill, border, line = 1) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = line;
      c.stroke();
    }
  }
  function board(r) {
    const { l, t, w, h } = r;
    const b = c.createLinearGradient(0, 0, 0, H);
    b.addColorStop(0, '#394e52');
    b.addColorStop(0.36, '#81918c');
    b.addColorStop(1, '#263938');
    c.fillStyle = b;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 21; i++) {
      let x = -112 + ((i * 109) % W);
      line([x, 0, x + 35, H], '#e4f3e806', 1 + (i % 6));
    }
    c.save();
    c.shadowColor = '#0b131c92';
    c.shadowBlur = 13;
    c.shadowOffsetY = 12;
    rect(l - 16, t - 16, w + 32, h + 32, 19, '#222829');
    c.restore();
    rect(l - 13, t - 14, w + 26, h + 27, 18, '#dedfda', '#1b2024', 1.55);
    rect(l - 10, t - 10, w + 20, h + 21, 15, '#8c9598', '#fffded', 2);
    rect(l - 7, t - 7, w + 14, h + 16, 12, '#ced0ce', '#575f62', 1.37);
    const surf = c.createLinearGradient(l, t, l + w, t + h);
    surf.addColorStop(0, '#e3e4e2');
    surf.addColorStop(0.18, '#f7f7f4');
    surf.addColorStop(0.53, '#fffffd');
    surf.addColorStop(1, '#e9ebe8');
    rect(l - 1, t - 2, w + 2, h + 4, 7, surf, '#595c5b', 3);
    for (const x of [l, l + w])
      for (const y of [t, t + h]) {
        c.save();
        c.translate(x, y);
        c.scale(x === l ? 1 : -1, y === t ? 1 : -1);
        path('M-16 21V-1 Q-16 -16 -1 -16 H29V-5 H0 Q-5 -5 -5 2V21Z', '#3c464a', '#1f292c', 1.6);
        line([-13, 17, -13, -5, -5, -13, 24, -13], '#85949a', 1.5);
        disc(-8, -8, 2.9, '#bec5c3', chalk, 1);
        c.restore();
      }
  }
  function dressing(r) {
    const { l, t, w, h, b } = r;
    const small = W < H;
    c.save();
    c.translate(l + 32, t + h * 0.26);
    c.rotate(-0.19);
    if (!small) {
      c.save();
      c.shadowColor = '#54493966';
      c.shadowBlur = 6;
      c.shadowOffsetY = 6;
      shape([-31, -15, 50, -15, 50, 55, 36, 65, -31, 65], '#ffe88e', '#dabc69', 1);
      c.restore();
      line([-25, 4, 45, 4], '#dd9b51', 1);
      student(7, 51, 0.72, 1, 0.1, chalk);
      line([28, 27, 33, 33, 45, 19], red, 3.2);
      shape([36, 65, 38, 53, 50, 55], '#ffca57');
    }
    for (let i = 0; i < (small ? 1 : 2); i++) {
      let x = i * 37 - 19,
        y = i ? -4 : -12;
      disc(x + 2, y + 5, 15, '#20141338');
      disc(x, y, 15, i ? '#e17a0b' : '#ef9613', '#ad5e16', 1.8);
      disc(x, y - 2, 12.7, i ? '#ff9516' : '#ffb718');
      disc(x - 3, y - 8, 4.5, '#ffe29a', null, 0, 2.6);
    }
    c.restore();
    c.save();
    c.translate(W * (small ? 0.32 : 0.575), b + 12);
    const sc = small ? 0.62 : 1;
    c.scale(sc, sc);
    rect(-193, -4, 386, 30, 6, '#727a7e', '#232a2b', 1.7);
    rect(-187, -1, 374, 16, 4, '#bdc1c0', '#f9fbf2', 2);
    for (let i = 0; i < 2; i++) {
      const color = i ? red : chalk;
      c.save();
      c.translate(-180 + 139 * i, -4);
      c.rotate(i ? 0.038 : -0.027);
      rect(0, -6, 126, 15, 3, '#f4f6ef', '#4b4e4e', 1.7);
      rect(0, -6, 35, 15, 2, color);
      rect(110, -6, 16, 15, 1.5, color);
      line([9, -1, 32, -1], '#fff6e677', 1.6);
      line([44, -1, 67, -1], color, 2.1);
      line([44, 3, 87, 3], color, 1.5);
      line([91, -2, 95, 4, 100, -1], color, 2.6);
      c.restore();
    }
    rect(97, -21, 76, 29, 4, '#31393b', chalk, 1.9);
    rect(97, -23, 76, 22, 5, '#3f7aa0', '#234361', 1.4);
    line([106, -19, 166, -19], '#93cbe5', 2);
    c.restore();
  }
  function underlay(g, e) {
    const { l, t, w, h } = e.rect;
    c.save();
    const R = randomSeed(49);
    for (let i = 0; i < 74; i++) {
      let x = l + w * R(),
        y = t + h * R(),
        z = R() * 138 + 36;
      for (let j = 0; j < 4; j++)
        line([x, y + j * 4, x + z * 0.6, y - 6 + j * 4, x + z, y - 16 + j * 5], '#38485006', R() * 5 + 0.8);
    }
    for (let i = 0; i < 336; i++) {
      const x = l + R() * w,
        y = t + R() * h;
      disc(x, y, R() * 1.44, '#21273814');
    }
    for (const bit of g.bits) {
      if (bit.kind !== 'equation') continue;
      const q = screenPoint(bit);
      if (!visible(q, 233)) continue;
      c.globalAlpha = 0.16;
      math(formulas[floor(bit.size * 12) % formulas.length], q.x, q.y, bit.size * q.k * 0.73, bit.turn, chalk);
    }
    c.globalAlpha = 1;
    const small = W < H,
      count = small ? 5 : 14;
    for (let i = 0; i < count; i++) {
      const x = l + 20 + ((i + 0.5) * (w - 36)) / count;
      for (let k = 0; k < 2; k++) {
        const j = i + count * k,
          y = t + (k ? h - 14 : 55) + 4 * sin(j * 17);
        c.globalAlpha = 0.23 + 0.15 * (1 + cos(j * 12));
        const left = (i + k) % 4 === 1 ? -1 : 1;
        c.save();
        c.translate(x, y);
        c.scale(left, 1);
        if (j % 5 !== 4) student(0, 0, 0.61 + 0.16 * sin(j * 2.49), j, g.time, '#272e2c');
        c.restore();
        if (i % 3 === 1)
          math(
            formulas[(j * 5) % formulas.length],
            x - 42,
            y + (k ? -59 : 9),
            12 + 3 * cos(j),
            0.03 * sin(j),
            chalk,
          );
      }
    }
    c.globalAlpha = 0.52;
    math('1+1=?', l + w * 0.065, t + h * 0.37, 17, -0.1, blue);
    math('10x10=100', l + w * 0.775, t + h * 0.61, small ? 9 : 18, 0.055, chalk);
    math('i²=-1', l + w * 0.17, t + h * 0.795, 20, 0.05, chalk);
    c.restore();
    for (let f of g.stains) {
      const q = screenPoint(f);
      if (!visible(q, 33) || f.age > 10) continue;
      c.save();
      c.translate(q.x, q.y);
      c.rotate(f.rot);
      c.globalAlpha = 0.14 * (1 - f.age / 10);
      for (let i = 0; i < 7; i++) mark([-17 + i * 4, -8 + 3 * sin(i), i * 4 - 6, 10 - 3 * cos(i)], chalk, 1.8);
      c.restore();
    }
  }
  function props(g) {
    for (const o of g.props) {
      let q = screenPoint(o);
      if (o.broken || !visible(q, 64)) continue;
      const col = o.hit > 0 ? red : '#514e48';
      c.save();
      c.translate(q.x, q.y);
      c.scale(q.k, q.k);
      c.rotate(0.047 * sin(o.x));
      if (o.type === 0) {
        path('M-18 -31 L14 -32 17 0 -17 -1Z', '#f8f8f2');
        mark([-18, -31, 14, -32, 17, 0, -17, -1, -18, -31, -9, -32], col, 2.6);
        mark([-16, -28, 13, -3, -15, -4, 12, -29], col, 2.4);
        mark([-18, -31, -13, -37, 21, -37, 22, -5, 17, 0], col, 2);
        mark([14, -31, 21, -37], col, 2);
        for (let i = 0; i < 5; i++) mark([16, -27 + i * 5, 21, -31 + i * 5], col, 1.22);
      } else if (o.type === 1) {
        mark([-11, 0, 13, -1, 6, -5, 5, -23, 12, -25, -12, -24, -6, -22, -5, -4, -11, 0], col, 2.4);
        path('M-8 -25L-9 -39H8L9 -26Z', '#ffd975', col, 2.23);
        mark([-16, -40, 0, -52, 16, -40, -16, -40], col, 3);
        mark([-8, -40, 8, -44, 0, -46], col, 1.4);
      } else if (o.type === 2) {
        for (let j = -1; j <= 1; j++) {
          mark([5 * j, 0, 9 * j, -45, 12 * j, -60 + 8 * j], '#477260', 4.9);
          for (let i = 1; i < 4; i++) mark([j * 8 - 4, -i * 13, 8 * j + 3, -i * 13 - 2], chalk, 1.47);
        }
        mark([-12, -18, 12, -21, -11, -23], red, 3.06);
      } else {
        mark([-18, 0, -11, -25, 10, -26, 17, -2], col, 3);
        disc(0, -32, 18, pale);
        oval(0, -32, 18, 18, col, 2.5);
        oval(0, -32, 12, 12, red, 2.8);
        disc(0, -32, 5, red);
      }
      c.restore();
    }
    for (const s of g.debris) {
      const q = project(s.p[0], s.p[2], s.p[1]);
      if (!visible(q, 28)) continue;
      c.save();
      c.translate(q.x, q.y);
      c.rotate(s.rot[1] + s.rot[2]);
      c.globalAlpha = smooth(0, 0.64, s.life - s.age);
      const u = min(14, max(...s.d) * q.k);
      mark([-u, 0, u, 0], s.mat === 2 ? red : chalk, 1 + 3 * abs(cos(s.rot[0])));
      c.restore();
    }
  }
  function ragdoll(x, y, kind, r, tilt, t, scale, falling = false) {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    const size = scale * (r / 18);
    c.scale(size, size);
    if (falling) {
      c.shadowColor = '#141c20ad';
      c.shadowBlur = 4;
      c.shadowOffsetY = 6;
    }
    const pts = [
      [0, -14, 2, 7],
      [-1, -12, -13, -17 - 7 * sin(t * 9), -19, -4 - 10 * sin(t * 11)],
      [0, -11, 13, -4, 21, -18 + 12 * cos(t * 12)],
      [2, 7, -11, 16, -6 + 10 * sin(t * 8), 30],
      [1, 7, 14, 14, 24, 5 + 13 * cos(t * 14)],
    ];
    if (falling) for (const a of pts) mark(a, '#f0eee1', 8);
    for (const p of pts) mark(p, chalk, 4.7);
    disc(0, -26, 12, pale);
    oval(0, -26, 12.1, 11.7, chalk, 3.5);
    if (kind === 'archer') mark([-11, -33, 0, -42, 11, -32, -11, -33], chalk, 4.6);
    if (kind === 'brute') mark([-10, -35, -15, -42, -6, -39, 1, -46, 5, -38, 15, -41, 9, -34], red, 3.3);
    for (const d of [-5, 5]) {
      mark([d - 2, -28, d + 2, -24], chalk, 1.75);
      mark([d - 2, -24, d + 2, -28], chalk, 1.75);
    }
    c.restore();
  }
  function flight(g, e) {
    for (const a of g.flights) {
      const f = a.f,
        q = toScreen(a, e, f.r * 1.9 + 0.57 * a.z),
        v = atan2(a.vy, a.vx);
      c.save();
      c.translate(q.x, q.y);
      c.rotate(v);
      for (let j = -2; j <= 2; j++)
        mark([-35, j * 7, -(abs(j) % 2 ? 64 : 99), j * 7 + 2], j ? chalk : red, j ? 1.46 : 3);
      c.restore();
      ragdoll(q.x, q.y, f.kind, f.r, a.tilt, a.t, e.rect.k * (1 + a.z * 0.005));
    }
    for (const b of g.erasures) {
      const q = screenPoint(b, b.r * 1.73),
        u = b.t / 0.41;
      c.save();
      c.translate(q.x, q.y);
      c.rotate(-0.78);
      c.globalAlpha = 1 - u;
      for (let i = -4; i <= 4; i++) {
        const w = b.r * (1.75 - 0.046 * i * i) * (1 - u),
          x = sin(i * 7) * 17 * u;
        mark([x - w, 5 * i, x + w, 5 * i], i % 3 ? chalk : red, 1 + 3 * (1 - u));
      }
      c.restore();
    }
  }
  function overEdge(g, e) {
    const r = e.rect;
    for (const a of g.falls) {
      c.save();
      const u = clamp(a.t / 0.73);
      c.globalAlpha = 1 - smooth(0.39, 0.82, a.t);
      const sy = a.side ? 0 : a.wallY === r.t ? 1 : -1,
        sx = a.side ? (a.wallX === r.l ? 1 : -1) : 0;
      const size = 1.18 + 0.22 * sin(u * PI);
      c.save();
      c.translate(a.wallX, a.wallY);
      for (let i = 0; i < 13; i++) {
        const d = i * 2.39,
          z = (17 + 19 * abs(cos(9 * i))) * (1 + u * 0.84);
        line([cos(d) * z, sin(d) * z, cos(d) * z * 1.35, sin(d) * z * 1.35], i % 2 ? red : chalk, 2.4);
      }
      c.restore();
      const x = clamp(a.wallX + sx * 71, r.l + 50, r.r - 49),
        y = clamp(a.wallY + sy * 41 - u * 19, r.t + 30, r.b - 22);
      c.save();
      c.translate(x, y);
      c.rotate(-0.18);
      label('出界!', 0, 0, 24 * size, red, pale, '"STKaiti","Kaiti SC",sans-serif');
      c.restore();
      const cropped = a.y < r.t || a.y > r.b || a.side;
      if (cropped) ragdoll(a.x, a.y, a.kind, a.r, a.tilt, a.t, a.k * size, true);
      c.restore();
    }
  }
  function outline(r, col, phase) {
    c.save();
    c.globalAlpha *= 0.67;
    oval(0.47, 0.3, r * 1.053, r * 0.984, col, 1.29, 0.3 * sin(phase));
    c.restore();
  }
  function brush(t, spin, slash) {
    const m = c.getTransform(),
      s = 1 / px;
    const f = [
      [m.c * s, -m.d * s, 0],
      [m.a * s, -m.b * s, 0],
      [0, 0, 1],
      [m.e * s, -m.f * s, 0],
    ];
    Quill.advance(f, t, 'marker', spin || slash, spin);
    const state = Quill.tracks.get('marker'),
      x = state.bend[0],
      end = 57 - (0.71176 * x * x) / 24;
    c.save();
    c.setTransform(px, 0, 0, px, 0, 0);
    Quill.ribbon('marker', { ...Ink3.camera(Ink3.zero, 0, 0, 200, 200, 0, 0), pv: 0 }, t);
    c.restore();
    mark([-28, 0, 32, 0], chalk, 5.22);
    mark([-24, -0.55, 19, -0.47], '#ae693a', 2.4);
    line([19, 0, 33, 0], chalk, 9);
    for (const x of [-25, 12, 19, 22, 29, 32]) line([x, x < 19 ? -2 : -4, x, x < 19 ? 2 : 4], '#ffc849', 1.8);
    path(`M33 -4 Q42 -8 ${end} ${x} Q39 9 33 4Z`, '#fffbe9', chalk, 1.58);
    path(`M41 -4 L44 -.5 L43 3 Q50 ${3 + x * 0.21} ${end} ${x} Q49 ${-3 + x * 0.36} 41 -4`, red);
  }
  function draw(g) {
    const e = (eye = view(g)),
      r = e.rect,
      t = g.time;
    const shake = min(7, g.intensity);
    c.save();
    board(r);
    c.save();
    c.beginPath();
    c.rect(r.l, r.t, r.w, r.h);
    c.clip();
    const contact = Technique.reaction(g);
    c.translate(shake * sin(t * 145) + (contact?.x || 0), shake * cos(t * 161) + (contact?.y || 0));
    underlay(g, e);
    props(g);
    drawActors();
    flight(g, e);
    Duel.overlay(g);
    if (g.flash > 0) {
      c.fillStyle = 'rgba(220,45,20,' + g.flash * 0.25 + ')';
      c.fillRect(r.l, r.t, r.w, r.h);
    }
    if (!g.won) navigation();
    c.restore();
    dressing(r);
    overEdge(g, e);
    c.restore();
  }
  return { toggle, wipe, draw, brush, outline, pointer, aim, knock, erase, tick, view, inside, toScreen };
})();
