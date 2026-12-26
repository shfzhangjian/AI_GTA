// The root of the mantle turns with the shoulders. Its weighted hem follows
// the turn a fraction later. This part runs on the host as well as the client.
const Cloak = (() => {
  const { I, pt, frame, A, D, M, blend, cross, dot, unit, ball, stick, emit } = Ink3;
  const rows = 9,
    columns = 14;
  const silk = 0x1e2237,
    lining = 0x451e36,
    goldThread = 0xffc65f;
  const armored = () => typeof Forge !== 'undefined' && Forge.active();
  const hatSeat = (head, tuck) =>
    frame(
      head,
      [0, armored() ? 5.8 : 8.44, -0.8],
      0,
      -0.13,
      0.038,
      (armored() ? 0.735 : 1) * (1 - 0.13 * tuck),
    );
  const power = (t) => smooth(0.015, 0.203, t) * (1 - smooth(0.626, 0.815, t));
  function pose(p) {
    const a = p.mantle;
    if (!a) return null;
    const t = a.t,
      s = a.side;
    const load = sin(PI * smooth(0, 0.23, t)),
      drive = power(t),
      land = sin(PI * smooth(0.57, 0.815, t));
    const shift = sin(PI * smooth(0.13, 0.65, t));
    const reach = sin(PI * smooth(0.07, 0.68, t));
    return {
      kind: 'mantle',
      spinYaw: -s * TAU * smooth(0.014, 0.738, t),
      s,
      weight: smooth(0, 0.108, t) * (1 - smooth(0.724, 0.82, t)),
      twist: s * (0.24 * load - 0.35 * reach + 0.22 * land),
      bank: s * (0.17 * shift - 0.09 * land),
      hip: [2.5 * s * shift, 28.6 - 5.4 * load - 5.6 * land - 1.4 * drive, 1.8 * reach],
      lean: 0.07 + 0.23 * load + 0.09 * drive + 0.29 * land,
      feet: [-1, 1].map((k) => [
        k * (10.5 - 6.3 * shift),
        2.68 + (k === s ? 10.6 * shift : 0),
        k * (6 - 14 * shift),
      ]),
      wrist: [-13.6 - 2 * reach, -8 + 13 * reach, 10 - 5 * reach],
      guard: [15 + 4 * reach, -6 + 10 * reach, -4 - 6 * drive],
      weapon: p.weapon || 0,
      lat: -1.14,
      up: 1.32,
      step: 0,
      drive,
      flat: 0,
    };
  }
  // The exact final 15 vertices are used for the sweep, even between two
  // rendered frames. Never interpolate a network pose to generate a hit.
  function hem(p, t = p.mantle?.t || 0) {
    const a = p.mantle,
      side = a?.side || 1;
    const aim = a?.dir ?? p.heading ?? p.aim;
    // Match the pre-swing turn even when the closest threat is behind us.
    const heading = a?.start != null && t < 0.14 ? a.start + wrap(aim - a.start) * smooth(0, 0.14, t) : aim;
    const rot = PI / 2 - heading;
    const yaw = rot + side * (PI - TAU * smooth(0.008, 0.812, t));
    const draw = power(t);
    return Array.from({ length: columns + 1 }, (_, i) => {
      const u = (2 * i) / columns - 1;
      const edge = (1 + side * u) * 0.5;
      const angle = yaw - u * mix(0.8, 0.61, draw);
      const arc = 34 + 98 * (1 - (1 - edge) ** 1.54);
      const r = mix(26 + 5 * u * u, arc, draw);
      const h = mix(
        5.8 + 6 * u ** 4,
        28 + 9 * sin(PI * edge) - 8 * side * sin(yaw - rot) + 2.6 * cos(u * PI * 3),
        draw,
      );
      return [p.x + sin(angle) * r, (p.form?.z || 0) + h, p.y + cos(angle) * r];
    });
  }

  // Closed double-sided silk panels. Ink3's triangular prism maps its top
  // vertices to (1,0), (-1/2,±sqrt(3)/2). Share corners at every fold.
  function panel(a, b, c, col) {
    const o = M(A(A(a, b), c), 1 / 3);
    const x = D(a, o),
      z = M(D(b, c), 1 / sqrt(3)),
      n = cross(z, x);
    if (dot(n, n) < 0.000001) return;
    const y = unit(n);
    emit('slab', [x, y, z, A(o, M(y, 0.133))], [1.008, 0.266, 1.008], col, 5, 0);
  }
  function thread(a, b, r, col, lit = false) {
    stick(I, a, b, r, col, lit ? 2 : 1, 0, 'shaft');
  }
  // Resolve the cloth against the actual articulated limbs, head and shaft
  // after the martial rig has placed the feet and adjusted rolling support.
  function clear(q, bodies, back) {
    for (const [a, b, r] of bodies) {
      const x = b[0] - a[0],
        y = b[1] - a[1],
        z = b[2] - a[2];
      const u = clamp(
        ((q[0] - a[0]) * x + (q[1] - a[1]) * y + (q[2] - a[2]) * z) / max(0.001, x * x + y * y + z * z),
      );
      const dx = q[0] - a[0] - u * x,
        dy = q[1] - a[1] - u * y,
        dz = q[2] - a[2] - u * z;
      const d = dx * dx + dy * dy + dz * dz;
      if (d >= r * r) continue;
      if (d < 0.001) {
        for (let j = 0; j < 3; j++) q[j] += r * back[j];
      } else {
        const n = r / sqrt(d) - 1;
        q[0] += dx * n;
        q[1] += dy * n;
        q[2] += dz * n;
      }
    }
    q[1] = max(0.72, q[1]);
  }
  // A sweep can catch anywhere along the 15-point edge. Preserve that
  // actual row on the hit frame even when the renderer missed the spin.
  function handoff(p, old) {
    const s = p.silk;
    if (s?.kind !== 'catch' || s.counter || s.t >= 0.12 || s.sweep?.length !== columns + 1) return null;
    const rim = s.sweep;
    let index = old?.serial === s.serial ? old.handoff?.index : null;
    if (index == null) {
      let best = Infinity;
      for (let i = 0; i < columns; i++) {
        const q = Clash.nearest(rim[i], rim[i + 1], s.anchor, s.anchor);
        if (q.gap < best) {
          best = q.gap;
          index = i + q.u;
        }
      }
    }
    const outer = rim[s.side > 0 ? columns : 0];
    const drive = clamp((hypot(outer[0] - p.x, outer[2] - p.y) - 31) / 101);
    return { rim, index, drive, take: smooth(0, 0.12, s.t) };
  }
  function flarePanel(seam, rim, v, back, drive, pleat) {
    let q = blend(seam, rim, v);
    const bow = 4 * v * (1 - v);
    q = A(q, M(back, bow * (3.5 + 6 * drive + 1.65 * pleat)));
    q[1] += bow * (2.7 * pleat + 4.5 * drive);
    return q;
  }
  // Slide the feed point along the free edge, around the leading corner
  // and up the side seam. Every strip vertex always touches a cloth panel.
  function stitch(fabric, b, blade, i, count) {
    if (!b.handoff) return fabric[rows - count + i][blade];
    const { index, take } = b.handoff;
    const path = mix(-abs(index - blade), count - i, take);
    const x = blade + b.side * min(0, path),
      y = rows - max(0, path);
    const j = floor(y),
      k = floor(x);
    if (path >= 0) return blend(fabric[j][blade], fabric[min(rows, j + 1)][blade], y - j);
    return blend(fabric[rows][k], fabric[rows][min(columns, k + 1)], x - k);
  }

  // local X points across the wearer's shoulders. The right and left
  // seams feed the same strip, with mirrored winding around the shaft.
  function binding(g, p, rig, previous, back, transfer) {
    const s = p.silk;
    if (!s?.anchor || !s.axis || (!transfer && !(s.tension > 0))) return null;
    const f = g.foes?.find((q) => q.uid === s.uid),
      open = s.kind === 'parry';
    const same = previous && previous.serial === s.serial;
    const wasOpen = open || s.counter || (same && previous.wasOpen);
    const spread = open
      ? 1
      : (s.kind === 'catch' || s.kind === 'bind') && wasOpen
        ? 1 - smooth(0, 0.097, s.t)
        : 0;
    const side = s.side < 0 ? -1 : 1,
      pull = clamp(s.tension);
    const axis = unit(s.axis);
    // On disarm the empty enemy hand is no longer the mandrel. The
    // ribbon must wind around the live, floor-corrected shaft, at its
    // changing scale, until the new owner has taken the grip.
    const item = s.releasedPole && s.motion?.transfer;
    const pole =
      item &&
      rig.drape?.find(
        ([a, b]) => hypot(...D(a, b)) > 32 && Clash.nearest(s.anchor, s.anchor, a, b).gap < 0.1,
      );
    const scale = item ? item.scale * 1.08 : f ? Clash.scale(f) : 1;
    const arm = item ? item.id : f?.arm;
    // Leave the gold binding outside the raised end caps and spearhead.
    const grip = s.grip ?? 0.5;
    const gauge =
      arm === 2
        ? mix(2.31, 3.85, smooth(0.67, 0.8, grip))
        : arm === 1
          ? mix(2.81, 3.15, smooth(0.27, 0.39, abs(grip - 0.5)))
          : arm === 3
            ? mix(2.86, 1.98, smooth(0.44, 0.75, grip))
            : 2.65;
    const radius = max(1.96, (s.bossBind && !f?.arm ? 6.3 : gauge) * scale + 0.49);
    const right = open ? axis : [sin(s.dir), 0, -cos(s.dir)];
    const shoulder = pt(rig.spine, [side * 29, 10, 2]);
    const along = D(shoulder, s.anchor);
    const project = (q) => D(q, M(axis, dot(axis, q)));
    let normal = project(along);
    // Parallel transport the previous radial direction through a nearly
    // end-on view. A world-up cross product alone flips at the vertical.
    const last = same ? project(previous.normal) : null;
    if (dot(normal, normal) < 9) normal = last || project(back);
    if (dot(normal, normal) < 0.001) normal = project(abs(axis[1]) < 0.86 ? [0, 1, 0] : right);
    normal = unit(normal);
    if (last && dot(last, last) > 0.09 && dot(last, normal) < -0.56) normal = unit(last);
    const wind =
      s.kind === 'bind'
        ? smooth(0, 0.205, s.t)
        : s.kind === 'catch'
          ? smooth(wasOpen ? 0.082 : transfer ? 0.009 : 0.051, 0.166, s.t)
          : 1;
    const turns = open ? 0 : 1.76 * wind * (transfer ? 1 : smooth(0.8, 1, pull));
    const reach = transfer ? 1 : smooth(0.02, 0.79, pull);
    const spring = sin((1 - pull) * PI);
    return {
      serial: s.serial,
      axis,
      normal,
      side,
      pull,
      spread,
      reach,
      wasOpen,
      f,
      radius,
      turns,
      shoulder,
      right,
      pole,
      anchor: s.anchor,
      spring,
      handoff: transfer,
    };
  }

  // Bend the outer four panels round the armpit. The collar stays stitched
  // to the actual rig. Its moving free edge is also the first strip vertex.
  function furl(q, spine, b, u, v, phase) {
    const a = smooth(-0.25, 1, u * b.side) * smooth(0.02, 0.86, v);
    if (!a) return q;
    const along = dot(D(b.anchor, spine[3]), unit(spine[1]));
    const lift = clamp(along, -6, 20);
    const h = 14 + (lift - 10) * v - 11 * v * v + 1.9 * sin(phase - 5 * v);
    const side = b.side * (11 + v * (19 + 3 * b.spring) + 2.3 * sin(PI * v));
    // Lead with the side seam. Delay the front pull until it clears the
    // elbow, otherwise the lower hem cuts through the waist on the draw.
    const start = pt(spine, [side, h, -10 - 8 * v]);
    const lead = pt(spine, [side, h + 5 * v, 12 * v - 5 + 4 * v * b.spring]);
    const target = blend(start, lead, smooth(0.23, 0.88, b.pull));
    return blend(q, target, a * (0.38 + 0.62 * b.pull));
  }

  const clampFloor = (q) => {
    q[1] = max(0.73, q[1]);
    return q;
  };
  // Closed red-and-gold woven edge. The tip has a finite pitch, so each
  // winding sits next to the previous layer instead of z-fighting it.
  function knot(b, progress, width) {
    const phase = progress * b.turns * TAU;
    const n = b.normal,
      az = M(cross(b.axis, n), b.side);
    const radial = A(M(n, cos(phase)), M(az, sin(phase)));
    const band = 5.05 - 0.91 * smooth(0.66, 1, progress);
    const slide = (progress - 0.5) * b.turns * 5.32 + (width - 0.5) * band;
    const radius = b.radius + 0.23 * progress + 0.17 * sin(PI * width);
    return clampFloor(A(b.anchor, A(M(b.axis, slide), M(radial, radius))));
  }
  function apron(b, width) {
    const wide = M(b.right, b.side * (1 - 2 * width) * 16);
    wide[1] = 8 + 2.3 * (0.5 - width) + 0.87 * sin(PI * width);
    return A(b.anchor, wide);
  }
  function snare(g, p, rig, fabric, b, bodies, back) {
    const blade = b.side > 0 ? columns : 0;
    const strip = [],
      segments = 14,
      count = 4;
    const tips = [];
    const blockers = b.pole ? bodies.filter(([a]) => a !== b.pole[0]) : bodies.slice();
    if (b.f?.hp > 0) blockers.push(...Clash.body(b.f, p, Duel.motion(b.f)));
    for (let i = 0; i <= count; i++) {
      const v = i / count;
      tips.push(blend(knot(b, 0, v), apron(b, v), b.spread));
    }
    const range = b.pole
      ? b.pole.slice(0, 2)
      : b.f && typeof Snared !== 'undefined'
        ? Snared.shaft(b.f)
        : [A(b.anchor, M(b.axis, -72)), A(b.anchor, M(b.axis, 72))];
    const shaft = [...range, b.radius + 0.25];
    // Only the handful of capsules that can meet the windings need to
    // be resolved here. Preserve the shaft as the inner surface throughout.
    const a = A(b.anchor, M(b.axis, -9)),
      c = A(b.anchor, M(b.axis, 9));
    const near = blockers.filter(([x, y, r]) => Clash.nearest(a, c, x, y).gap < r + b.radius + 1.1);
    const inner = [...range, b.radius];
    function seat(q) {
      if (near.length && !b.spread)
        for (let n = 0; n < 4; n++) {
          clear(q, near, back);
          clear(q, [inner], b.normal);
        }
      return q;
    }
    if (!b.spread) for (const q of tips) seat(q);
    const pad = blockers.slice();
    if (!b.spread) pad.push(shaft);
    for (let j = 0; j <= segments; j++) {
      const row = [];
      for (let i = 0; i <= count; i++) {
        const edge = stitch(fabric, b, blade, i, count);
        if (!j) {
          row.push(edge);
          continue;
        }
        const v = i / count,
          t = (j / segments) * b.reach;
        const to = tips[i];
        const p1 = pt(rig.spine, [b.side * (38 + 5 * v), 16 - 17 * v, 13]);
        const p2 = blend(A(to, M(b.normal, 14)), b.shoulder, 0.19);
        let q = blend(
          blend(blend(edge, p1, t), blend(p1, p2, t), t),
          blend(blend(p1, p2, t), blend(p2, to, t), t),
          t,
        );
        const arch = 4 * t * (1 - t);
        q[1] +=
          arch *
          (sin(PI * v) * 2.5 +
            0.95 * sin(g.time * 21 - t * 8) +
            b.spring * (9 + 4 * sin(g.time * 26 - 5 * t)) -
            5 * b.spread);
        // The last three ribs form an upright cloth shield. Its centre
        // crosses the intercept point, then pinches into a narrow ribbon.
        if (b.spread && t > 0.49) {
          const face = apron(b, v);
          face[1] -= min(18, (1 - t) * 103);
          const ridge = 1.6 * sin(PI * v) * sin(12 * (1 - t));
          face[0] -= b.right[2] * ridge;
          face[2] += b.right[0] * ridge;
          q = blend(q, face, b.spread * smooth(0.49, 0.846, t));
        }
        // Keep the curve outside the shoulder even when the point of
        // contact crosses to the far side during the throw.
        const dv = D(q, rig.spine[3]);
        const side = unit(rig.spine[0]);
        const margin = arch * 19 - b.side * dot(side, dv);
        if (margin > 0)
          for (let k = 0; k < 3; k++) q[k] += margin * side[k] * b.side * (1 - smooth(0.52, 0.94, t));
        if (b.handoff) q = blend(blend(edge, to, t), q, smooth(0, 0.69, b.handoff.take));
        if (t < 0.999 || b.spread > 0.05) for (let n = 0; n < 3; n++) clear(q, pad, back);
        row.push(clampFloor(q));
      }
      strip.push(row);
    }
    const winding = [];
    if (b.turns > 0.003) {
      for (let j = 1; j <= 32; j++) {
        const v = j / 32;
        winding.push(tips.map((q, i) => seat(blend(knot(b, v, i / count), q, b.spread))));
      }
    }
    return { strip, winding, blockers };
  }
  function drawBinding(mesh, b, color) {
    const { strip, winding } = mesh;
    const cut = strip.length;
    const grid = strip.concat(winding);
    for (let j = 1; j < grid.length; j++) {
      const edge = grid[j],
        prev = grid[j - 1];
      const wrapped = j >= cut;
      for (let i = 1; i < edge.length; i++) {
        const dark = i === 1 || i === edge.length - 1;
        const adj = wrapped
          ? dark
            ? 0xa81811
            : 0xef341b
          : Rigs.fadeColor(dark ? lining : silk, dark ? 0xff2714 : color, b.pull * (dark ? 0.83 : 0.33));
        panel(prev[i - 1], prev[i], edge[i], adj);
        panel(prev[i - 1], edge[i], edge[i - 1], adj);
      }
      for (const i of [0, 4])
        thread(prev[i], edge[i], wrapped ? 0.56 : 0.47, goldThread, wrapped && b.turns > 0.28);
      if (wrapped) thread(prev[2], edge[2], 0.32, 0xffedb6, true);
      else if (j > 3) thread(prev[2], edge[2], 0.25, 0xd97c34);
    }
    const tip = grid[grid.length - 1];
    for (let i = 1; i < tip.length; i++) thread(tip[i - 1], tip[i], 0.55, goldThread, b.pull > 0.63);
    if (b.turns > 0.4) {
      // Leave a short vermilion tongue beyond the lock, tangent to the
      // last wrap. Its direction follows the moving shaft on release.
      const q = tip[2],
        tangent = unit(D(q, grid.at(-2)[2]));
      const way = A(M(tangent, 7), M(b.axis, 4));
      const end = clampFloor(A(q, way));
      clear(end, mesh.blockers, b.normal);
      panel(tip[0], tip[4], end, 0xfa3512);
      thread(tip[0], end, 0.38, goldThread, true);
      ball(I, q, [1.2, 1.2, 1.2], 0xffeb95, 2, 0.04);
    }
  }

  const memory = new WeakMap();
  function sheet(g, p, root, rig) {
    let cache = memory.get(g);
    if (!cache) memory.set(g, (cache = new Map()));
    const id = p.pid || 1,
      old = cache.get(id);
    const dt = old ? g.time - old.time : 0;
    const spin = p.mantle,
      tuck = p.form.tuck || 0;
    const reset = !old || dt < 0 || dt > 0.13 || hypot(old.x - p.x, old.y - p.y) > 95;
    const fabric = [],
      velocities = [];
    const spine = rig.spine,
      back = M(unit(spine[2]), -1);
    const flank = unit(spine[0]);
    const iron = armored(),
      sc = hypot(...spine[1]);
    const bodies = (rig.drape || []).map(([a, b, r]) => [a, b, r + 0.81]);
    bodies.push([spine[3], rig.neck, iron ? 7.78 : 7.4], [rig.face, rig.face, iron ? sc * 10.02 : 16.32]);
    if (iron) {
      // Keep the clasp and collar above the rear plates. Shoulder bosses
      // rotate with their upper arm, including inverted roll poses.
      for (const side of [-1, 1]) {
        const upper = side < 0 ? rig.drape?.[4] : rig.drape?.at(-2);
        const shoulder = upper?.[0] || pt(spine, [side * 6.53, 15.25, 0]);
        const end = upper ? blend(shoulder, upper[1], 0.31) : pt(spine, [side * 6, 14, 0]);
        bodies.push([shoulder, end, 5.44 * sc]);
      }
      bodies.push([pt(spine, [-3.3, 10, 0]), pt(spine, [3.3, 10, 0]), 6.48 * sc]);
    }
    // A tilted brim sweeps a wider path than the face on a roll.
    if (tuck > 0.02 || iron) {
      const brim = hatSeat(rig.head, tuck);
      const size = hypot(...brim[1]);
      bodies.push([pt(brim, [-16, 0, -7]), pt(brim, [16, 0, -7]), 4.23 * size]);
      if (iron) bodies.push([pt(brim, [-10, 0, -15]), pt(brim, [10, 0, -15]), 4.8 * size]);
    }
    const previous = !reset && old?.grip;
    const transfer = handoff(p, previous);
    const grip = spin ? null : binding(g, p, rig, previous, back, transfer);
    const target = transfer ? [] : fabric;

    const rim = spin && hem(p);
    const drive = spin ? power(spin.t) : 0;
    const breeze = clamp(p.walk * 0.71 + p.form.air * 0.86 + (p.dash > 0 ? 0.46 : 0));
    const now = g.time * 4.13 + id * 1.73;
    const heading = p.heading ?? p.aim;
    const stride = wrap((p.strideDir ?? heading) - heading);
    const moving = !reset && dt > 0.0001;
    const yaw = moving ? clamp(wrap(heading - old.heading) / dt, -11, 11) : 0;
    const drift = moving ? clamp(hypot(p.x - old.x, p.y - old.y) / dt / 320) : 0;
    const turn = reset ? 0 : mix(old.turn, yaw, 1 - Math.exp(-13 * dt));
    const current = reset
      ? breeze
      : mix(old.current, max(drift, breeze), 1 - Math.exp(-dt * (drift > old.current ? 9 : 4.75)));
    const wake = clamp(abs(turn) * 0.094);
    const wind = clamp(0.41 * breeze + 0.68 * current + 0.21 * wake) * (1 - 0.83 * tuck);
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      const row = [],
        speed = [];
      if (transfer) target.push([]);
      for (let i = 0; i <= columns; i++) {
        const u = (2 * i) / columns - 1;
        const wave =
          sin(now - v * 5.8 + u * 2.7) + (0.24 + 0.24 * wind) * sin(1.99 * now - 9.6 * v - u * 2.53);
        const pleat = cos(PI * 3 * u + 0.63 * wave);
        const collar = iron ? -8.42 + 1.09 * u * u : -7.14 + 1.96 * u * u;
        const seam = pt(spine, [u * 9.2, 15.7 - 1.4 * u * u, collar]);
        let q;
        if (spin) {
          // Bow the silk away from the body. The hem itself is pinned to
          // the analytic path, so no visual spring can displace a contact.
          q = flarePanel(seam, rim[i], v, back, drive, pleat);
        } else {
          const span = 9.2 + v * (10 + 5.5 * wind - 5 * tuck) + v * v * 2.5;
          const drop = (42.2 - 12.7 * wind - 17.4 * tuck - 5.3 * u ** 4) * v;
          const trail = 6.2 * v + v * v * (11.2 + 15.2 * wind - 7 * tuck);
          const gust = v * v * ((1.32 + 3.8 * wind) * wave + 11 * wind * sin(stride) - 0.84 * turn);
          const flare = v * v * (4.5 * wake + 1.9 * wind * cos(1.5 * now - 4.2 * v + 2 * u));
          q = pt(spine, [
            span * u + gust,
            15.7 - 1.4 * u * u - drop + v * v * (1.86 * wave + pleat) + flare,
            collar - trail + 2.8 * pleat * v,
          ]);
          // Compress the panels along the floor in a roll. In a jump the
          // lower mesh lags behind the change in vertical velocity.
          q[1] -= clamp((p.form.vz || 0) * 0.011, -5, 5) * v * v;
          if (grip) q = furl(q, spine, grip, u, v, now);
          if (tuck) {
            q[1] = max(q[1], 0.74 + 1.8 * v);
            q = A(q, M(root[2], -12 * v * v * tuck));
          }
        }
        let vel = [0, 0, 0];
        if (j && !spin && !transfer && !reset) {
          const prev = old.fabric[j][i],
            dv = old.velocities[j][i];
          // Closed form for a critically damped spring. The collar follows
          // tightly while the heavy lower edge keeps its momentum.
          const w = 72 - 51 * v + 24 * tuck + 34 * (grip?.pull || 0) * smooth(-0.3, 1, u * (grip?.side || 1)),
            E = Math.exp(-w * dt);
          for (let k = 0; k < 3; k++) {
            const d = clamp(prev[k] - q[k], -16 * v, 16 * v),
              a = dv[k] + w * d;
            q[k] += (d + a * dt) * E;
            // The weft transmits a portion of each fold's velocity sideways.
            const adjacent = old.velocities[j];
            const shear = (adjacent[max(0, i - 1)][k] + adjacent[min(columns, i + 1)][k]) * 0.5 - dv[k];
            vel[k] = clamp((dv[k] - w * a * dt) * E + dt * shear * 3.8 * v, -395, 395);
          }
        }
        if (!spin && j) {
          const up = target[j - 1][i],
            delta = D(q, up);
          const len = hypot(...delta);
          const maxLength = 7.36 + (grip?.pull || 0) * 1.2;
          if (len > maxLength) q = A(up, M(delta, maxLength / len));
          // Monotone cross seams keep neighbouring folds from inverting.
          if (i) {
            const axis = flank;
            const separation = dot(axis, D(q, transfer ? target[j][i - 1] : row[i - 1]));
            if (separation < 0.52) q = A(q, M(axis, 0.52 - separation));
          }
        }
        if (transfer) target[j].push(q);
        if (transfer && grip) {
          const source = flarePanel(seam, transfer.rim[i], v, back, transfer.drive, pleat);
          q = blend(source, q, transfer.take);
          // Keep momentum round the near shoulder while folding in, so
          // opposite rim positions do not shrink through the player's waist.
          const bow = sin(PI * transfer.take) * v * v * (15 + 7 * u * p.silk.side);
          q = A(q, M(grip.right, bow * p.silk.side));
          q[1] += bow * 0.37;
        }
        if (j && !(spin && j === rows) && !(transfer?.take === 0 && j === rows)) {
          if (!spin && !grip) {
            // Do not let a sharp yaw swing the cloth through the ribcage.
            const offset = dot(back, D(q, spine[3]));
            const minBack = 7.4 + min(6, 12 * v) - 5 * u * u;
            if (offset < minBack) q = A(q, M(back, (minBack - offset) * (1 - 0.8 * tuck)));
          }
          const free = q.slice();
          for (let pass = 0; pass < (tuck > 0.01 || grip ? 4 : 2); pass++) clear(q, bodies, back);
          // A collision removes only the normal component of the incoming
          // velocity. Preserve tangential slip over metal on the next frame.
          const correction = D(q, free);
          if (dot(correction, correction) > 0.0001) {
            const n = unit(correction);
            vel = D(vel, M(n, min(0, dot(vel, n))));
          }
        }
        q[1] = max(0.72, q[1]);
        row.push(q);
        speed.push(vel);
      }
      fabric.push(row);
      velocities.push(speed);
    }
    if (grip && grip.reach > 0.002) fabric.binding = snare(g, p, rig, fabric, grip, bodies, back);
    cache.set(id, { x: p.x, y: p.y, time: g.time, fabric, velocities, turn, heading, current, grip });
    fabric.grip = grip;
    return fabric;
  }

  function hat(rigHead, edge, tuck) {
    const head = hatSeat(rigHead, tuck),
      iron = armored();
    // Bamboo traveller's hat with a lacquered brim and bound crown.
    stick(head, [0, -0.68, 0], [0, 0.04, 0], 19.95, silk, 5, 0.14);
    stick(head, [0, -0.18, 0], [0, 0.27, 0], 20.08, goldThread, 1, 0.045);
    const crown = pt(head, [0, 10.85, 0]);
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16,
        b = ((i + 1) * TAU) / 16;
      const rib = pt(head, [20 * cos(a), 0, 20 * sin(a)]);
      panel(
        crown,
        rib,
        pt(head, [20 * cos(b), 0, 20 * sin(b)]),
        iron ? (i % 2 ? 0x192333 : 0x333d4b) : i % 2 ? 0x432b27 : 0x523329,
      );
      if (iron && i % 2 === 0) {
        const fastener = pt(head, [18.1 * cos(a), 1.04, 18.1 * sin(a)]);
        ball(I, fastener, [0.56, 0.56, 0.56], goldThread, 1, 0.038);
      }
      thread(crown, rib, 0.19, 0xc38a50);
    }
    stick(head, [0, 6.48, 0], [0, 7.46, 0], 8.16, edge, 5, 0.1);
    ball(head, [0, 10.67, 0], [2.14, 1.43, 2.14], goldThread, 1, 0.08);
  }
  function costume(rig, color) {
    for (const k of [-1, 1]) {
      if (armored()) {
        const clasp = frame(rig.spine, [k * 7.2, 15.5, -7.45], k * -0.13, 0.25);
        ball(clasp, [0, 0, 0], [2.95, 2.82, 1.7], silk, 1, 0.1);
        ball(clasp, [0, 0, -1.12], [2.45, 2.45, 0.9], goldThread, 1, 0.06);
        ball(clasp, [0, 0, -1.95], [1.33, 1.33, 0.3], color, 2, 0.05);
        continue;
      }
      ball(rig.spine, [k * 6.87, 15.6, -3.82], [3.7, 2.77, 3.74], silk, 5, 0.15);
      ball(rig.spine, [k * 7.31, 15.97, -6.42], [1.46, 1.46, 1.07], goldThread, 1, 0.085);
    }
    ball(rig.spine, [0, 16.1, -8.1], [2.6, 2.1, 1.34], color, 5, 0.13);
  }
  function draw(g, p, root, rig) {
    if (!p.cloak || !Ink3.enabled) return;
    const [color, edge] = Net.scarves?.[p.pid || 1] || [0xfa4525, 0x9b1715];
    const fabric = sheet(g, p, root, rig);
    const skill = p.mantle,
      force = skill
        ? power(skill.t)
        : max(
            (fabric.grip?.pull || 0) * 0.71,
            fabric.grip?.handoff ? fabric.grip.handoff.drive * (1 - fabric.grip.handoff.take) : 0,
          );
    const tone = Rigs.fadeColor;
    costume(rig, color);
    for (let j = 1; j <= rows; j++) {
      for (let i = 1; i <= columns; i++) {
        const a = fabric[j - 1][i - 1],
          b = fabric[j - 1][i],
          c = fabric[j][i],
          d = fabric[j][i - 1];
        const trim = i === 1 || i === columns || j === rows;
        const base = trim
          ? tone(edge, color, 0.36 + 0.48 * force)
          : tone(silk, lining, 0.11 + (0.47 * j) / rows);
        const ink = tone(base, color, force * 0.26 * (j / rows) ** 2);
        panel(a, b, c, ink);
        panel(a, c, d, ink);
        if (i === 1 || i === columns - 1) thread(b, c, 0.29, goldThread);
        if (j === rows - 1) thread(d, c, 0.28, goldThread);
        if (j === rows) thread(d, c, 0.39 + force * 0.43, goldThread, force > 0.55);
      }
    }
    // A folded pair of golden wings is embroidered on the material itself.
    const line = (a, b, w) => {
      const steps = max(abs(a[0] - b[0]), abs(a[1] - b[1]));
      let prev = fabric[a[1]][a[0]];
      for (let i = 1; i <= steps; i++) {
        const x = mix(a[0], b[0], i / steps),
          y = mix(a[1], b[1], i / steps);
        const j = floor(y),
          k = floor(x);
        const q = blend(
          blend(fabric[j][k], fabric[j][k + 1], x - k),
          blend(fabric[j + 1][k], fabric[j + 1][k + 1], x - k),
          y - j,
        );
        thread(prev, q, w, goldThread, force > 0.72);
        prev = q;
      }
    };
    for (let k of [-1, 1]) {
      line([7, 2], [7 + 2 * k, 3], 0.42);
      line([7 + 2 * k, 3], [7, 5], 0.46);
      line([7, 4], [7 + 4 * k, 2], 0.31);
      line([7, 5], [7 + 3 * k, 4], 0.28);
      line([7 + 6 * k, 7], [7 + 4 * k, 8], 0.32);
    }
    line([7, 3], [7, 6], 0.4);
    if (fabric.binding) drawBinding(fabric.binding, fabric.grip, color);
    if (skill && force > 0.02) {
      const e = skill.side === 1 ? columns : 0;
      const trail = Ink3.fade;
      for (let i = 1; i <= 7; i++) {
        const t = skill.t - 0.014 * i;
        if (t < 0) break;
        const a = hem(p, t),
          b = hem(p, t + 0.014);
        Ink3.fade = trail * force * (1 - i / 8);
        thread(a[e], b[e], 1.69 - 0.12 * i, goldThread, true);
        const n = e === 0 ? 3 : columns - 3;
        thread(a[n], b[n], 0.96, color, true);
      }
      Ink3.fade = trail;
    }
  }
  return { pose, hem, draw, hat, sheet };
})();
