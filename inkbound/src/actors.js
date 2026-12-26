// All character poses are evaluated in local space, with the origin between the feet.
function paintBrush(len = 1, redTip = true) {
  c.save();
  c.scale(len, len);
  path('M-33 -2 L27 -3 L27 3 L-33 2 Q-37 0 -33 -2Z', '#593321', ink, 1.6);
  line([-32, -1, 26, -2], '#ddad73', 0.9);
  line([-27, -2, -27, 2], '#f2bd61', 2.4);
  path('M22 -5 L34 -6 L34 6 L22 5Z', ink, ink, 1.3);
  for (let j of [23, 26, 32]) line([j, -5, j, 5], '#ffd072', 1.24);
  path('M35 -6 C47 -8 51 -2 65 -6 Q55 10 35 6Z', cream, ink, 1.7);
  path('M42 5 Q52 4 55 1 L48 1 54 -1 47 -4 Q58 -2 67 -8 Q57 7 42 5', redTip ? '#be2418' : ink);
  line([37, -3, 47, -1], ink, 0.65);
  line([36, 4, 41, 3], ink, 0.65);
  c.restore();
}
function scarf(x, y, t, factor = 1, col = scarlet, w = 1) {
  if (factor <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(factor, w);
  for (let k = 0; k < 2; k++) {
    const len = k ? 43 : 55,
      edges = [],
      rim = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14,
        dy = sin(8 * u - t * 6 + k * 1.8) * u * 5 - (k ? 3 : 15) * u;
      edges.push(-u * len, dy - 3.3 + u * 1.1);
      rim.unshift(-u * len, dy + 3.4 - 2 * u);
    }
    shape([...edges, -len - 7, rim[1] - 1, ...rim], k ? col : '#a22316', ink, 0.9);
  }
  path('M-11 -5 Q0 0 11 -4 L9 3 Q1 11 -11 3 Z', col, ink, 1.3);
  path('M-8 1 Q-1 4 6 2', null, '#852414', 1.1);
  c.restore();
}
// Draw the robe beneath the silhouette. The shoulder is in the same local
// frame as the neck, so the cloth rolls with the figure and clears the eyes.
function paperRobe(x, y, t, wind, tuck, sweep) {
  const dark = '#242032',
    thread = '#ffcb62';
  const flare = 1 - 0.38 * tuck;
  const rim = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const wave = sin(t * 5.6 - 4.7 * u);
    const loose = x - (5 + u * (32 + 15 * wind) + 3 * u * wave) * flare;
    const edge = y + (36 - 12 * u - (6 + 18 * u) * wind + 2.1 * cos(u * PI * 5) + u * 4 * wave) * flare;
    const point = sweep?.rim[i],
      wt = sweep?.weight || 0;
    rim.push(point ? [mix(loose, point[0], wt), mix(edge, point[1], wt)] : [loose, edge]);
  }
  if (sweep?.trail.length >= 4) {
    c.save();
    c.globalAlpha *= 0.73 * sweep.weight;
    line(sweep.trail, '#d7361e', 5.7);
    line(sweep.trail, thread, 2.1);
    c.restore();
  }
  function fold(i, d) {
    const [a, b] = rim[i];
    return [mix(x - 3, a, d), mix(y, b, d) - sin(d * PI) * (1.2 + wind * 3)];
  }
  const band = rim.map((_, i) => fold(i, 0.83));
  const edge = rim.flat();
  shape([x + 4, y - 2, ...edge, x - 8, y - 3], dark, ink, 2.1);
  for (let i of [3, 8, 13]) {
    shape([...fold(i, 0.12), ...band[i], ...band[i - 2]], '#563044');
    line([...fold(i, 0.28), ...fold(i, 0.71)], '#a77958', 0.85);
  }
  shape([...edge, ...band.slice().reverse().flat()], '#da301c', ink, 1.05);
  line(band.flat(), thread, 1.27);
  line(edge, ink, 1.43);
  line(
    [...fold(3, 0.39), ...fold(7, 0.61), ...fold(11, 0.39), ...fold(7, 0.72), ...fold(3, 0.39)],
    thread,
    1.18,
  );
  line([...fold(7, 0.31), ...fold(7, 0.74)], thread, 1.13);
}
function paperHat(tuck) {
  c.save();
  c.translate(-1, -9.1);
  c.rotate(-0.08 + 0.1 * tuck);
  c.scale(1 - 0.24 * tuck, 1 - 0.27 * tuck);
  path('M-23 1 Q-12 -7 0 -13 Q10 -9 22 1 Q4 -1 -23 1Z', '#653e2b', ink, 2.04);
  for (const d of [-16, -8, 6, 14]) line([0, -12, d, -0.55], '#c99053', 1);
  path('M-24 1 Q-6 -1 22 .5 Q4 5 -24 1Z', '#3c2830', ink, 1.68);
  path('M-22 1 Q-5 -.45 20 .7', null, '#ffcd6b', 1.38);
  line([-5, -9.7, 1, -10, 6, -9.2], scarlet, 2.07);
  disc(0, -13, 1.54, '#ffc652', ink, 1.03);
  c.restore();
}
// Use the solved endpoints for the shaft, independently of the hands.
// The grip slides along the spear and is not at the centre of the baton.
function pairedWeapon(pair, col, hero, t) {
  const { a, tip, arm, ext } = pair;
  const dx = tip[0] - a[0], dy = tip[1] - a[1], span = hypot(dx, dy);
  const accent = hero ? scarlet : '#198c97';
  line([...a, ...tip], '#fffef0de', arm === 1 ? 8.2 : 6.5);
  if (span > 0.1) {
    c.save();
    c.translate(...a);
    c.rotate(atan2(dy, dx));
    c.scale(span / (Arms.butt[arm] + Arms.reach(arm, ext)), 1);
    c.translate(Arms.butt[arm], 0);
    Arms.flat(arm, ext, t);
    c.restore();
  }
  // The butt mark stays round even when a shaft points at the camera.
  disc(...a, arm === 1 ? 2.95 : 2.35, accent, ink, 1.25);
  for (const { hand } of pair.arms) {
    const grip = hand === pair.palm || pair.heldBoth;
    disc(...hand, grip ? 3.9 : 3.2, col, grip ? accent : cream, grip ? 1.35 : 0.9);
  }
}
function fighter(x, y, scale, facing, phase, kind = 'hero', opts = {}) {
  c.save();
  c.translate(x, y);
  c.scale(facing * scale, scale);
  const hero = kind === 'hero',
    boss = kind === 'boss',
    brute = kind === 'brute' || kind === 'guard',
    archer = kind === 'archer',
    runner = kind === 'runner',
    act = opts.tech,
    pair = opts.pair,
    wt = act?.weight || 0,
    slash = act ? 0 : opts.swing || 0,
    move = opts.walk ?? 1;
  const col = opts.color || ink,
    stroke = boss ? 6.4 : brute ? 8.6 : hero ? 6 : 5,
    form = opts.form,
    tuck = pair ? 0 : form?.tuck || 0,
    jump = (opts.jump || 0) * (1 - tuck);
  if (tuck) {
    c.translate(0, -31);
    c.rotate(form.turn);
    c.translate(0, 31);
  }
  let stride = sin(phase) * move,
    bodyY = -27 - abs(stride) * 3 + sin(phase * 0.54) * 1.3,
    lean = move * 5 + sin(slash * PI) * 5;
  if (form) {
    bodyY += 9 * form.brace + 6 * tuck;
    lean += 6 * form.brace + 13 * tuck;
  }
  if (opts.stun) lean = -6;
  if (archer) lean = 2;
  if (jump) {
    bodyY -= 4 * jump;
    lean += 6 * jump;
  }
  if (act) {
    bodyY = mix(bodyY, -act.hip[1], wt);
    lean = mix(lean, act.lean * 19, wt);
  }
  if (opts.recoil) {
    lean += opts.recoil.lean * 26;
    bodyY += opts.recoil.bend * 7;
  }
  if (pair) lean = pair.neck[0];
  const hx = pair ? pair.head[0] : lean + 2,
    hy = pair ? pair.head[1] : bodyY - 31 + sin(phase) * 0.55 + 14 * tuck,
    neckY = pair ? pair.neck[1] : hy + 15;
  if (hero && opts.cloak) paperRobe(lean, neckY, opts.time, clamp(move * 0.8 + jump), tuck, opts.sweep);
  if (boss) {
    c.save();
    c.translate(0, -38);
    c.rotate(phase * 0.085);
    for (let i = 0; i < 16; i++) {
      c.rotate(PI / 8);
      shape([-1, -35, 3, -36, 0, -44 - sin(i * 27 + phase) * 4], i % 2 ? ink : scarlet);
      line([0, -31, 3, -30], scarlet, 1);
    }
    disc(0, 0, 33, '#ef361414', scarlet, 1);
    c.restore();
    path('M-10 -49 Q-26 -25 -25 -1 L-11 -9 -3 -3 2 -11 25 -4 Q12 -24 11 -44Z', col);
  }
  for (const k of [-1, 1]) {
    if (pair) {
      const { knee, toe } = pair.legs[k < 0 ? 0 : 1];
      line([...pair.hip, ...knee, ...toe], col, stroke);
      line([...toe, toe[0] + 3.5, toe[1] + 0.8], col, stroke);
      continue;
    }
    const v = k * stride,
      step = max(0, -k * cos(phase)) * move;
    let foot = k * 10 * (1 - move) + v * 17 + 2 * k,
      footY = -step * 10;
    let knee = k * 6 + v * 8 + step * 9;
    if (jump) {
      foot = mix(foot, k * 20 - 6, jump);
      footY = mix(footY, k === 1 ? -3 : -15, jump);
      knee = mix(knee, k === 1 ? 11 : -13, jump);
    }
    if (form) {
      foot = mix(foot, 7 + 4 * k, tuck);
      footY = mix(footY, -21 + 4 * k, tuck);
      knee = mix(knee, 15 * k, tuck) + k * form.brace * 8;
    }
    let kneeY = (bodyY + footY) * 0.5 - (k === -1 ? jump * 10 : 0);
    if (act?.feet) {
      const goal = act.feet[k === 1 ? 1 : 0];
      foot = mix(foot, goal[2], wt);
      footY = mix(footY, 2.74 - goal[1], wt);
      knee = mix(knee, foot * 0.5 + 12, wt);
      kneeY = mix(kneeY, (bodyY + footY) * 0.5 - 4, wt);
    } else if (act?.leg) {
      const front = k === act.s;
      const angle = act.low ? act.arc : 0;
      const x = front ? act.foot[2] * 1.13 + (act.low ? sin(angle) * 10 : 0) : -7;
      const y = front ? -act.foot[1] : act.fly ? -13 * jump : 0;
      const dx = x,
        dy = y - bodyY,
        d = max(1, hypot(dx, dy));
      const bend = sqrt(max(0, 16.8 ** 2 - d * d * 0.25));
      knee = mix(knee, dx * 0.5 + (bend * dy) / d, wt);
      kneeY = mix(kneeY, bodyY + dy * 0.5 - (bend * dx) / d, wt);
      foot = mix(foot, x, wt);
      footY = mix(footY, y, wt);
    } else if (act) {
      foot += k * act.step * act.drive * wt;
      knee += k * act.step * 0.83 * wt;
    }
    line([0, bodyY, knee, kneeY, foot, footY], col, stroke);
    if (act?.leg && k === act.s) {
      line([foot, footY, foot + 6, footY - 5 * wt], col, stroke);
      line([foot + 1, footY + 2, foot + 7, footY - 4 * wt], scarlet, 1.6);
    } else if (hero || brute) line([foot, footY, foot + 4, footY], col, stroke);
  }
  if (!pair) line([0, bodyY, lean, hy + 9], col, brute ? 14 : stroke + 1);
  if (pair) {
    line([...pair.hip, ...pair.neck, ...pair.head], col, brute ? 14 : stroke + 1);
    for (const { shoulder, elbow, hand } of pair.arms)
      line([...pair.neck, ...shoulder, ...elbow, ...hand], col, stroke * 0.86);
  } else if (archer) {
    const pull = opts.pull || 0;
    line([lean, hy + 13, 23, hy + 14], col, stroke - 1);
    line([lean, hy + 12, -6, hy + 18, 13 - 12 * pull, hy + 14], col, stroke - 1);
    c.save();
    c.translate(22, hy + 14);
    path('M-5 -18 Q21 0 -5 18', null, col, 3.2);
    line([-5, -18, -9 - 12 * pull, 0, -5, 18], col, 1.5);
    line([-11 - 12 * pull, 0, 22, 0], col, 2);
    shape([20, -3, 27, 0, 20, 3], scarlet);
    c.restore();
  } else if (hero) {
    const spin = Quill.poseSpin(opts.spin || 0, form, opts.arm),
      s = sin(PI * slash),
      ax = mix(lean + 8 + s * 9 - 15 * tuck, lean + (act?.wrist[2] || 0), wt),
      ay = mix(bodyY - 3 - 7 * s - 14 * spin.weight, bodyY - 14 - (act?.wrist[1] || 0), wt);
    line(
      [
        lean,
        hy + 14,
        lean - 14 - s * 3,
        bodyY - 9,
        mix(
          lean - 8 - s * 12 + 13 * tuck,
          act?.kind === 'block' ? ax + 12 * cos(act.flat) : lean + (act?.guard[2] || 0),
          wt,
        ),
        mix(
          bodyY + 2 - 16 * tuck,
          act?.kind === 'block' ? ay + 12 * sin(act.flat) : bodyY - 14 - (act?.guard[1] || 0),
          wt,
        ),
      ],
      col,
      5,
    );
    // During transfer the board derives both the hand and the loose
    // shaft from the same projected segment as the knot.
    if (opts.transfer) {
      const [[a, b], [d, e]] = opts.transfer,
        id = act.transfer.id;
      const length = Arms.butt[id] + Arms.reach(id);
      const x = mix(a, d, Arms.butt[id] / length),
        y = mix(b, e, Arms.butt[id] / length);
      const handX = act.loose ? ax : x,
        handY = act.loose ? ay : y;
      line([lean, hy + 14, lean + 7, handY + 2, handX, handY], col, 5);
      c.save();
      c.translate(x, y);
      c.rotate(atan2(e - b, d - a));
      c.scale(hypot(d - a, e - b) / length, 1);
      Arms.flat(id, 1, opts.time);
      c.restore();
      disc(handX, handY, 4, col);
    } else {
      line([lean, hy + 14, lean + 7, ay + 2, ax, ay], col, 5);
      c.save();
      c.translate(ax, ay);
      const cut = Quill.cut(slash);
      c.rotate(
        mix(
          mix(0.61 + 0.08 * sin(phase) - 0.47 * cut.wind - 1.94 * cut.snap - 0.89 * jump, -0.73, spin.weight),
          act?.flat || 0,
          wt,
        ),
      );
      c.save();
      c.rotate(-spin.theta);
      c.translate(-spin.shift * spin.weight - (act?.slide || 0), 0);
      if (act?.stash != null) c.scale(act.stash, act.stash);
      if (opts.arm) Arms.flat(opts.arm, opts.ext ?? 1, opts.time);
      else if (opts.marker) {
        c.scale(1 - 0.74 * tuck, 1);
        Doodle.brush(opts.time, spin.weight > 0.05, cut.snap > 0.05 || act?.trail);
      } else paintBrush(0.89);
      c.restore();
      disc(0, 0, 4, col);
      c.restore();
    }
  } else {
    for (let k of [-1, 1]) {
      const v = k * stride,
        weight = opts.pull || 0;
      let endX = lean + k * 14 - v * 15,
        endY = bodyY + 1 - 7 * abs(v);
      if (runner) endX = -19 + k * 5;
      if (brute) {
        endX = lean + k * 18;
        endY = bodyY - 2 - weight * 24;
      }
      if (boss) {
        endX = k * 23;
        endY = bodyY - 6 + sin(phase * 0.61 + k * 2) * 4 - weight * 23;
      }
      if (act) {
        const hand = k < 0 ? act.wrist : act.guard;
        endX = mix(endX, lean + hand[2] + k * 2, wt);
        endY = mix(endY, bodyY - 15 - hand[1], wt);
      }
      if (opts.rod && k > 0) {
        const t =
          (Arms.butt[opts.arm] + (act.slide || 0)) /
          (Arms.butt[opts.arm] + Arms.reach(opts.arm, act.rodWeight ?? 1));
        endX = mix(opts.rod[0][0], opts.rod[1][0], t);
        endY = mix(opts.rod[0][1], opts.rod[1][1], t);
      }
      line(
        [
          lean,
          hy + 15,
          (endX + lean) * 0.5 + k * 5,
          mix(hy + 20 - 12 * weight, (hy + 18 + endY) * 0.5, wt),
          endX,
          endY,
        ],
        col,
        stroke * 0.82,
      );
      if (act) disc(endX, endY, 3.2, col, scarlet, 1);
      if (brute || boss) disc(endX, endY, brute ? 6 : 5, col, scarlet, 1);
      if (opts.arm && k > 0) {
        c.save();
        c.translate(endX, endY);
        if (opts.rod) {
          const [[x, y], [a, b]] = opts.rod,
            dx = a - x,
            dy = b - y;
          c.rotate(atan2(dy, dx));
          c.scale(hypot(dx, dy) / (Arms.butt[opts.arm] + Arms.reach(opts.arm, act.rodWeight ?? 1)), 1);
        } else
          c.rotate(
            act?.kind === 'thrust'
              ? (act.pitch ?? PI / 2) - PI / 2
              : act?.kind === 'staff'
                ? act.arc
                : act?.kind === 'cover'
                  ? -1.35
                  : -1.27,
          );
        c.translate(-(act?.slide || 0), 0);
        Arms.flat(opts.arm, opts.arm === 3 ? (act?.rodWeight ?? wt) : 1, phase);
        c.restore();
      }
    }
  }
  if (hero && opts.cloak) {
    c.save();
    c.translate(lean, neckY);
    path('M-11 -4 Q-2 -1 11 -4 L9 3 Q1 10 -11 3Z', scarlet, ink, 1.53);
    disc(-7, 2, 2.5, '#ffc559', ink, 1.14);
    c.restore();
  } else if (hero)
    scarf(lean, neckY, opts.time ?? phase * 0.23, (opts.awake ?? 1) * (1 - 0.55 * tuck), scarlet, 1);
  if (runner) scarf(lean, hy + 13, phase * 0.35, 0.65, '#514544', 0.55);
  c.save();
  c.translate(hx, hy);
  c.rotate(lean * 0.014 - 0.04);
  if (boss || brute) {
    path('M-14 -5 L-22 -23 -7 -13 0 -26 8 -14 20 -24 13 -3Z', col, scarlet, 1.6);
    if (boss) disc(0, -21, 2, '#fff3af', scarlet, 0.8);
  }
  const r = hero ? 16 : runner ? 12 : brute ? 15 : 13.5;
  disc(0, 0, r, boss || brute || runner ? col : opts.paper || cream, col, hero ? 3.7 : 3.15, r * 0.95);
  if (opts.marker) Doodle.outline(r, col, phase);
  if (hero) path('M-14 2 Q-8 14 8 11 Q-9 19 -14 2Z', '#ddc8ae');
  if (!opts.blank) {
    const e = hero ? ink : runner || brute || boss ? '#ff4323' : '#391e18';
    shape([-r * 0.6, 0, -1, 4, -3, 6, -6, 5], e);
    shape([4, 4, r * 0.82, -3, r * 0.55, 3, 6, 6], e);
    if (runner || boss || brute) line([6, 4, 11, 1], '#ffefa9', 1.3);
    if (hero) line([-10, -12, -5, -14], '#fff', 1.2);
  }
  if (hero && opts.cloak) paperHat(tuck);
  if (archer) path('M-18 -4 L-4 -18 16 -5 21 -2 -19 -1Z', col);
  if (kind === 'guard' || kind === 'boss')
    label(
      kind === 'boss' ? Realms.list[opts.variant || 0].sign : opts.sign || '×',
      0,
      -6,
      boss ? 15 : 11,
      '#ffdf98',
    );
  c.restore();
  // A vertical thrust projects across the wielder's face on the board.
  // Preserve the exact grip and pole over the dry ink in this projection.
  if (pair) pairedWeapon(pair, col, hero, opts.time);
  c.restore();
}
function spirit(x, y, scale, facing, t, id = 0, tier = 0, power = 0, motion = Companions.homePose()) {
  c.save();
  c.translate(x, y);
  c.scale(facing * scale, scale);
  if (motion.curl) {
    c.translate(0, -16);
    c.rotate(motion.turn);
    c.scale(1 - 0.14 * motion.curl, 1);
    c.translate(0, 16);
  }
  const fox = id === 1,
    bird = id === 2,
    col = [scarlet, '#0bb4a7', '#ffa919'][id],
    dark = '#231d1b',
    white = '#fffaf1',
    flap = sin(motion.flap);
  const { flight, reach, land, walk, sit, sniff, strike, load, bank, look } = motion;
  const bow = 4 * load + 3 * land + sin(motion.phase * 2) * walk * 1.04,
    leaping = flight * reach;
  let hx = 10 + 3 * reach - 6 * sit + look * facing * 2.8,
    hy = -26 + bow + 5 * sniff - 2 * sit - 1.5 * flight;
  if (bird) {
    hx = 8 + 6 * strike;
    hy = -22 + 8 * strike + 1.42 * flap;
    c.rotate(0.34 * bank + 0.43 * strike - 0.24 * load);
  }
  if (tier || power) glow(0, -16, 38 + power * 16, col, 0.19 + power * 0.22);
  if (!bird) {
    for (let k = 0; k < (fox ? 3 : 1); k++) {
      c.save();
      c.translate(-10 + 5 * sit, -13 + bow + 4 * sit);
      c.rotate(
        -0.36 * walk +
          sin(t * 4.4 + k) * 0.21 +
          (fox ? (k - 1) * 0.58 : -0.34) +
          0.26 * motion.swish +
          0.36 * strike,
      );
      c.scale(fox ? 0.89 : 1, fox ? 0.72 : 1);
      path(
        'M0 3 Q-23 10 -22 -2 Q-22 -10 -15 -10 Q-23 -12 -25 -8 Q-27 -17 -13 -19 Q-6 -20 -8 -26 Q3 -22 -6 -14 Q-14 -7 0 -4Z',
        fox ? white : dark,
        dark,
        1.7,
      );
      path(
        'M-21 -10 Q-26 -14 -14 -18 Q-5 -18 -8 -25 Q2 -22 -7 -15 L-8 -12 -11 -14 -10 -10 -16 -13 -19 -11Z',
        fox ? col : tier ? scarlet : '#5e5550',
      );
      if (!fox) path('M-21 -1 Q-18 5 -10 1 Q-15 7 -21 -1Z', cream);
      c.restore();
    }
    const limb = (front, side) => {
      const j = front ? 1 : -1,
        idx = (front ? 0 : 2) + (side === 1 ? 1 : 0);
      const paw = motion.paws?.[idx];
      let ax = (front ? 6 : -10) + side * 1.46 + (front ? -3 : 6) * sit,
        ay = -12 + bow + (!front ? 4 * sit : 0);
      let px = (paw?.[2] ?? j * 9) + side * 2.2,
        py = -(paw?.[1] ?? 2.65) + (side === 1 ? 0.38 : -0.73);
      px = mix(px, front ? 10 : -3, sit);
      px = mix(px, front ? 15 + 12 * leaping + 3 * side : -21 - 4 * leaping, flight);
      py = mix(py, front ? -9 + side * 2 : -6 + side * 2, flight);
      if (fox && front) px += strike * 5;
      const knee = [(ax + px) * 0.5 - j * (4 + 1.2 * walk), (ay + py) * 0.5 - 1];
      line([ax, ay, ...knee, px, py], dark, front ? 5.54 : 6.4);
      disc(px + 1.3, py, 4, side === 1 ? white : '#c1b7ad', dark, 1.2, 2.45);
    };
    limb(false, -1);
    limb(true, -1);
    disc(-3, -13 + bow, 14.4 - 3 * sit, dark, dark, 1.61, 7.6);
    disc(-10 + sit * 6, -12 + bow + sit * 4, 7.88, dark, dark, 1.41, 7.49);
    disc(5, -14 + bow, 8.3, white, dark, 1.7, 8.7);
    limb(false, 1);
    limb(true, 1);
  } else {
    for (let k of [1, -1]) {
      c.save();
      c.translate(k * 4, -12);
      c.scale(k, 1);
      c.rotate(-0.24 - flap * 0.91 + strike * 0.89);
      c.scale(1 - 0.41 * strike, 1 - 0.64 * strike);
      path('M0 0 Q13 -5 24 -19 Q23 -9 19 -5 L25 -10 Q23 -4 18 -1 L23 -3 Q17 9 0 6Z', dark, dark, 1.4);
      path('M8 2 L23 -16 16 -4 20 -6 14 0Z', col);
      c.restore();
    }
    disc(0, -10, 10, dark, dark, 1.8, 11);
    disc(3, -8, 7, white);
    for (let k of [-1, 1]) line([3 * k, -1, k * 5, 2], col, 3);
  }
  c.save();
  c.translate(hx, hy);
  c.rotate(0.35 * motion.pitch + sniff * 0.25 + bank * 0.24 - strike * 0.17);
  scarf(-2, 10, t, 0.55, col, 0.61);
  disc(0, 13, 2.8, bird ? scarlet : '#ffbd30', dark, 1);
  if (!bird) {
    for (let k of [-1, 1]) {
      c.save();
      c.scale(k, 1);
      c.translate(8, -6);
      c.rotate(0.12 * sin(t * 3 + k));
      if (fox) c.scale(0.95, 1.4);
      path('M-6 1 Q-6 -8 6 -15 Q10 -6 6 3Z', dark, dark, 1.6);
      path('M-4 0 L5 -11 4 -6 6 -7 5 4Z', white);
      shape([-0.5, -3, 4, -8, 4, 1], fox ? '#b5f6e5' : '#ffb9af');
      c.restore();
    }
    path(
      'M-13 -5 Q-9 -11 -4 -10 L-6 -13 -2 -11 -1 -15 3 -11 Q12 -11 14 -4 L16 0 13 0 16 3 11 4 Q4 14 -11 7 L-16 3 -13 2 -17 -1 -13 -1Z',
      white,
      dark,
      1.8,
    );
    shape([1, -10, 4, -6, 1, -2, -1, -5], col);
    for (let k of [-1, 1]) {
      shape([k * 13, 1, k * 10, 4, k * 14, 3, k * 9, 6, k * 8, 4], col);
    }
  } else {
    path('M-12 0 C-14 -14 12 -16 13 -2 Q16 10 2 10 Q-12 11 -12 0Z', dark, dark, 1);
    path('M-9 4 Q-9 -6 2 -2 Q12 -7 12 3 Q8 14 -3 8Z', white);
    path('M-7 -8 Q-4 -12 -15 -18 Q-4 -18 -2 -14 Q-1 -20 -7 -22 Q3 -21 6 -13 Q6 -8 -7 -8Z', col, dark, 1.45);
  }
  for (const k of [-1, 1]) {
    const ex = k * 5.9 + 1 + facing * look * 1.46;
    if (abs(((t + 0.34) % 3.84) - 0.4) < 0.06) {
      line([ex - 2.8, 1.6, ex, 0.58, ex + 2.8, 1.6], dark, 1.8);
      continue;
    }
    disc(ex, 1, fox ? 3.5 : 3.1, dark, null, 1, fox ? 2.8 : 4.1);
    disc(ex, 2, 1.86, fox ? col : '#644334');
    disc(ex + 0.7, -0.5, 1.35, 'white');
    if (power || fox) line([ex - k * 2, 0.2, ex + k * 4, -3], dark, 1.38);
  }
  if (!bird) {
    shape([0, 3, 3, 3, 1.5, 4.8], dark);
    path('M-2 5 Q0 7 1.5 4.6 Q3 7 5 5', null, dark, 0.9);
  } else shape([-1, 2, 5, 2, 2, 6], col, dark, 1);
  c.restore();
  for (let j = 0; j < tier * 2; j++) {
    const a = t * 2 + (j * TAU) / (tier * 2);
    flare(cos(a) * 33, sin(a) * 17 - 19, 2.7, col);
  }
  c.restore();
}
