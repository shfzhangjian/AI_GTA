// One garden of real geometry at every camera angle. No skybox, tree cards or scene images.
const Garden = (() => {
  const { A, M, D, pt, frame, solid, stick, ball, I, zero } = Ink3;
  const jadeRoof = 0x2a4143,
    edge = 0x192c34,
    tile = 0x486062,
    red = 0xc42d18,
    wood = 0x703220,
    lit = 0xffc262,
    rock = 0x85756c;
  const box = (m, p, d, c, t = 0, e = 0.25, r) => solid(m, 'box', p, d, c, t, e, r);
  const boulder = (m, p, d, c, r) => solid(m, 'rock', p, d, c, 4, 0.11, r);
  function torch(m, x, y, z) {
    stick(m, [x, y, z], [x, y - 6, z], 0.47, edge);
    ball(m, [x, y - 11, z], [4.1, 5.4, 4.1], 0xff4522, 2, 0.32, null, 'pearl');
    for (let k of [-1, 1]) stick(m, [x, y - 11 + k * 5, z], [x, y - 11 + k * 6, z], 2.43, lit, 1);
    stick(m, [x, y - 17, z], [x, y - 24, z], 0.86, red);
  }
  function roof(m, h, w, detail) {
    // Each closed frustum rests on the beam below. Corners curl over the fascia.
    const r = frame(m, [0, h, 0], 0, 0, 0, w);
    for (let [y, a, b, col] of [
      [0, 1, 0.065, edge],
      [0.065, 0.977, 0.122, tile],
      [0.185, 0.71, 0.173, jadeRoof],
      [0.356, 0.49, 0.21, edge],
      [0.564, 0.33, 0.24, jadeRoof],
    ]) {
      solid(r, 'eave', [0, y, 0], [a, b, a], col, 4, 0.004);
    }
    for (let i = 0; i < 4; i++) {
      let f = frame(r, zero, (i * PI) / 2);
      box(f, [0, 0, 0.968], [1, 0.033, 0.046], wood, 3, 0.004);
      box(f, [0, 0.047, 0.992], [1, 0.019, 0.024], lit, 1, 0);
      stick(f, [0.2, 0.796, 0.2], [0.69, 0.248, 0.69], 0.051, edge);
      stick(f, [0.69, 0.248, 0.69], [1.06, 0.118, 1.06], 0.047, jadeRoof);
      stick(f, [1.02, 0.11, 1.02], [1.185, 0.314, 1.185], 0.055, edge, 0, 0.003, 'tip');
      if (detail)
        for (let x = -0.89; x < 0.97; x += 0.128) {
          stick(f, [x, 0.057, 1.02], [0.72 * x, 0.206, 0.704], 0.017, edge, 0, 0);
          stick(f, [0.72 * x, 0.206, 0.704], [0.5 * x, 0.375, 0.485], 0.016, tile, 0, 0);
          stick(f, [0.5 * x, 0.375, 0.485], [0.33 * x, 0.596, 0.32], 0.014, edge, 0, 0);
        }
    }
  }
  function hall(root, levels = 1, detail = true) {
    let h = 0;
    box(root, [0, 1.3, 0], [45, 1.3, 45], 0x71625c, 4);
    box(root, [0, 3.7, 0], [43, 1.22, 43], 0xd4bdaa, 4);
    for (let y = 0; y < 3; y++) box(root, [0, 0.75 + y * 1.57, 54 - y * 4], [13, 0.8, 2.8], 0xaa9d8e, 4);
    h = 5;
    for (let j = 0; j < levels; j++) {
      const s = 0.8 ** j,
        m = frame(root, [0, h, 0], 0, 0, 0, s);
      if (j > 0) box(m, [0, 18, 0], [30, 18, 30], 0xd9a869, 3, 0.34);
      for (let k of [-1, 1])
        for (let l of [-1, 1]) {
          let x = k * 32,
            z = l * 32;
          stick(m, [x, 0, z], [x, 5, z], 4.05, 0x746960, 4);
          stick(m, [x, 4, z], [x, 39, z], 2.48, red, 3, 0.22);
          for (let a of [5, 34]) stick(m, [x, a, z], [x, a + 2, z], 2.93, lit, 1);
          box(m, [x, 37, z], [5, 1.2, 5], wood, 3);
          box(m, [x, 39, z], [8, 1.2, 8], red, 3);
          if (detail) torch(m, 1.27 * x, 43, 1.27 * z);
        }
      for (let i = 0; i < 4; i++) {
        const side = frame(m, zero, PI * i * 0.5);
        for (let h of [35, 41]) box(side, [0, h, 32], [38, 1.47, 1.83], red, 3);
        box(side, [0, 39, 32], [29, 1.4, 1.22], jadeRoof, 3);
        if (j > 0) {
          box(side, [0, 19, 31], [21, 10, 1], edge, 3);
          for (let k = -3; k <= 3; k++) box(side, [k * 6, 19, 32], [1.6, 8, 0.35], lit, 2, 0.1);
        } else
          for (let k of [-1, 1]) {
            box(side, [k * 22, 9.15, 32], [10.2, 1.1, 0.91], red, 3);
            for (let n = 0; n < 4; n++) box(side, [k * (13 + 4.2 * n), 4.56, 32], [0.68, 4.5, 0.68], wood, 3);
          }
      }
      roof(m, 43, 51, detail && !j);
      if (j === levels - 1) {
        stick(m, [0, 82, 0], [0, 114, 0], 4.6, brass, 1, 0.22, 'tip');
        for (let y of [85, 91, 96]) ball(m, [0, y, 0], [5, 2.3, 5], brass, 1, 0.21, null, 'pearl');
      }
      h += s * 65;
    }
  }
  const brass = 0xd78928;
  function pine(m, scarlet, near, t) {
    let color =
      G?.realm === 1
        ? [0x435f79, 0x7ba0be, 0xc1e6fc, 0xf4ffff]
        : G?.realm === 2
          ? [0x282048, 0x652344, 0xc43438, 0xff7337]
          : G?.realm === 3
            ? [0x11493b, 0x238068, 0x52a96e, 0xb5d78f]
            : scarlet
              ? [0x902517, 0xcc3015, 0xfa4d1e, 0xff9435]
              : [0x203834, 0x306058, 0x487b62, 0x8b9d67];
    let root = [0, 0, 0];
    for (let i = 0; i < 5; i++) {
      let end = [sin(i * 1.72) * 9 + i * 1.72, (i + 1) * 17, cos(i * 2.51) * 7];
      stick(m, root, end, 6.8 - 0.96 * i, 0x442624, 3, 0.3, 'rod');
      if (i > 0)
        for (let k = 0; k < (i === 4 ? 2 : 3); k++) {
          let a = i * 1.67 + k * 2.1,
            r = 43 - i * 6 + 5 * sin(9 * a),
            v = [cos(a) * r, k * 5 + 4, sin(a) * r];
          let tip = A(end, v);
          stick(m, root, tip, 2.58 - i * 0.31, 0x47291f, 3, 0.22, 'rod');
          for (let j = 0; j < (near ? 6 : 3); j++) {
            const b = j * 2.42 + a,
              rad = j < 2 ? 4 : 12 + 2 * cos(b),
              s = 16 + 5 * cos(j * 3 + a);
            let p = A(tip, [rad * cos(b) + 0.66 * sin(t * 2.1 + b), j < 2 ? j * 7 : j - 3, rad * sin(b)]);
            boulder(
              m,
              p,
              [s, 5.5 + cos(b) * 1.53, s * 0.83],
              color[j === 0 ? 0 : j === 1 ? 3 : j % 2 ? 2 : 1],
              [a, 0.16 * sin(b), 0.21 * cos(b)],
            );
            if (near && j > 1)
              for (let l = 0; l < 3; l++) {
                let q = A(p, [s * cos(l * 2 + a), 2.1 * l - 1, s * 0.74 * sin(l * 2 + a)]);
                solid(m, 'chip', q, [5, 3, 5], color[l + 1], 0, 0, [a, 0.3, b]);
              }
          }
        }
      root = end;
    }
  }
  function bamboo(m, t, near) {
    for (let j = 0; j < 5; j++) {
      let a = frame(
        m,
        [sin(j * 4) * 14, 0, cos(j * 4) * 9],
        j * 2,
        0.11 * cos(j),
        0.14 * sin(2.3 * j) + 0.017 * sin(t * 2.4 + j),
      );
      let h = 58 + j * 11;
      stick(a, zero, [0, h, 0], 1.67, 0x4a674a, 3, 0.13, 'rod');
      for (let k = 1; k < 5; k++) {
        let y = k * h * 0.2;
        stick(a, [0, y, 0], [0, y + 1.38, 0], 1.78, 0x223b38, 3, 0.12);
        if (k < 2) continue;
        const q = [(k % 2 ? 1 : -1) * 12, y + 11, 4 * sin(k)];
        stick(a, [0, y, 0], q, 0.55, edge);
        for (let l = 0; l < (near ? 7 : 3); l++)
          stick(
            a,
            q,
            A(q, [15 * cos(l * 9.31 + k), 2 - 8 * sin(l * 2.6), 9 * sin(l * 5.3)]),
            1.65,
            l % 2 ? 0x2a5045 : 0x647a41,
            0,
            0.04,
            'blade',
            0.5,
          );
      }
    }
  }
  function bridge(m) {
    for (let i = -8; i <= 8; i++) {
      let y = 12 * (1 - (i / 8) ** 2);
      box(m, [i * 7, y, 0], [3.6, 1.64, 19], wood, 3, 0.14, [0, 0, -i * 0.045]);
      for (let k of [-1, 1]) {
        if (i % 2 === 0) box(m, [i * 7, y + 6, 18 * k], [1, 9, 1], red, 3, 0.13);
        box(m, [i * 7, y + 13, 18 * k], [3.6, 1.23, 1.23], red, 3, 0.12, [0, 0, -i * 0.045]);
      }
    }
  }
  function scenery(land, t) {
    // During an orbit, the camera can pass behind the tree on a teammate's
    // side. Test the projected canopy against every featured fighter, even
    // when that fighter is closer to the lens than the local player.
    const featured = [];
    if (land === G?.land && G.boss && G.bossShot && G.take?.boss && eye.v > 0.05) {
      const r = G.bossShot;
      const height = r.bound ? (Duel.motion(G.boss)?.lift || 0) * Clash.scale(G.boss) : 0;
      featured.push([screenPoint(G.boss, height + 68), 92]);
      for (const { p } of G.party || [{ p: G.p }]) {
        if (r.members.includes(p.pid) || dist(p, G.boss) < 209)
          featured.push([screenPoint(p, p.form.z + 48), 52]);
      }
    }
    if (land === G?.land && G.boss?.bind && G.take?.bound && eye.v > 0.05) {
      featured.push([screenPoint(G.boss, 75), 91]);
      const { pid, partner } = G.boss.bind;
      for (const { p } of G.party || G.team || []) {
        if (p.pid !== pid && p.pid !== partner) continue;
        featured.push([screenPoint(p, p.form.z + 40), 47]);
      }
      const anchor = G.take.silkPoint;
      if (anchor) featured.push([project(anchor[0], anchor[2], anchor[1]), 28]);
    }
    if (land === G?.land && G.take?.silk && eye.v > 0.05) {
      const take = G.take;
      const f = G.foes.find((o) => o.uid === take.silkUid);
      featured.push([screenPoint(G.p, G.p.form.z + 45), 37]);
      if (f) featured.push([screenPoint(f, (f.toss?.z ?? f.juggle?.z ?? 0) + 34 * Clash.scale(f)), f.r + 21]);
      if (take.silkPoint) {
        const [x, z, y] = take.silkPoint;
        featured.push([project(x, y, z), 21]);
      }
    }
    for (let anchor of land) {
      const k = land === G?.land ? Realms.kind(anchor) : anchor.kind;
      const o = k === anchor.kind ? anchor : { ...anchor, kind: k };
      let q = Ink3.scope([o.x, 0, o.y]),
        s = o.size / 128;
      if (
        q.den < 15 ||
        q.den > 2450 ||
        q.x < -q.k * o.size ||
        q.x > W + q.k * o.size ||
        q.y < -q.k * o.size * 0.24 ||
        q.y > H + q.k * o.size * 1.2
      )
        continue;
      const near = q.k * o.size > 125;
      const pos = [o.x, 0, o.y],
        m = frame(I, pos, o.turn ?? o.x * 0.035, 0, 0, s);
      const mid = Ink3.scope([o.x, o.size * 0.41, o.y]);
      let cover = 0;
      if (land === G?.land && q.den > 0) {
        let forward = (o.x - G.p.x) * eye.si - (o.y - G.p.y) * eye.cs;
        if (forward < 0)
          cover =
            (1 - smooth(0.12, 0.62, abs(mid.x - W * 0.5) / (o.size * mid.k))) *
            (1 - smooth(0.01, 0.5, (q.y - H * 0.56) / H));
        if (eye.v > 0.05) {
          const dx = (o.x - G.p.x) * eye.cs + (o.y - G.p.y) * eye.si;
          const back = clamp(-forward / max(1, eye.co * eye.dist));
          const lane = abs(dx - back * ((eye.px - G.p.x) * eye.cs + (eye.py - G.p.y) * eye.si));
          const r = o.size * (o.kind === 3 ? 0.61 : o.kind === 6 ? 0.39 : 0.31);
          let inPath =
            (1 - smooth(r * 0.72, r * 1.25 + 35, lane)) * (1 - smooth(-0.25 * r, 0.86 * r, forward));
          // The opponent can be in front of a tree even when the hero isn't.
          const lock = G.lock;
          if (lock) {
            const focus = (lock.x - G.p.x) * eye.si - (lock.y - G.p.y) * eye.cs;
            if (focus > 0 && forward < focus + r) {
              const axis = (lock.x - G.p.x) * eye.cs + (lock.y - G.p.y) * eye.si;
              const offset = (eye.px - G.p.x) * eye.cs + (eye.py - G.p.y) * eye.si;
              const pos = clamp((focus - forward) / (focus + eye.co * eye.dist));
              const separation = abs(dx - mix(axis, offset, pos));
              const span = r + lock.r * (1 - pos);
              inPath = max(
                inPath,
                (1 - smooth(span * 0.71, span * 1.25 + 26, separation)) *
                  (1 - smooth(focus, focus + r, forward)),
              );
            }
          }
          if (featured.length && mid.den > 0) {
            const width = mid.k * o.size * (o.kind === 3 ? 0.9 : 0.69);
            for (const [spot, margin] of featured) {
              if (spot.den < 12 || mid.den > spot.den + o.size * 0.58) continue;
              const edge = width + margin * spot.k;
              const crossing = 1 - smooth(edge, edge + W * 0.12, abs(mid.x - spot.x));
              const nearer = 1 - smooth(o.size * 0.17, o.size * 0.58, mid.den - spot.den);
              inPath = max(inPath, crossing * nearer * smooth(0.08, 0.52, G.take.weight));
            }
          }
          cover = max(cover, eye.v * max(inPath, 1 - smooth(35, o.size * 0.45 + 52, mid.den)));
        }
      }
      if (cover > 0.89) continue;
      Ink3.fade = 1 - cover;
      if (o.kind === 0 || o.kind === 1) pine(m, !o.kind, near, t);
      if (o.kind === 2 || o.kind === 5) {
        for (let i = 0; i < 5; i++) {
          let r = (i ? 10 : 23) * (o.kind === 2 ? 0.79 : 1);
          boulder(
            m,
            [i ? cos(i * 4.2) * 22 : 0, 0.51 * r, i ? sin(i * 4.2) * 19 : 0],
            [r * (1 + 0.28 * sin(o.x + i)), r * (o.kind === 2 ? 0.73 : 1.3), r],
            i % 2 ? 0x948578 : 0x605858,
            [i, 0.31, sin(i) * 0.48],
          );
        }
      }
      if (o.kind === 3) hall(m, o.floors || 1, near);
      if (o.kind === 4) bamboo(m, t, near);
      if (o.kind === 6) bridge(m);
      if (o.kind > 6) Realms.ornament(m, o.kind, t, o.x);
      Ink3.fade = 1;
    }
  }
  // Far karst and pagoda silhouettes are geometry in world space, seen across the valley.
  function hills(view, t) {
    let f = view.axes[2],
      ori = atan2(-f[0], -f[2]);
    for (let k = 0; k < 47; k++) {
      let a = (k * TAU) / 47;
      if (abs(wrap(a - ori)) > 1.72) continue;
      let r = 3200 + 432 * sin(k * 4.43),
        height = 475 + 295 * cos(k * 8.3) + sin(k * 44) * 150;
      let x = sin(a) * r,
        z = cos(a) * r;
      for (let j = 0; j < 4; j++) {
        let h = height * (1 - 0.16 * j) + 62 * sin(k * 3 + j);
        solid(
          I,
          'rock',
          [x + cos(j * 6.8) * j * 103, -190, z + sin(j * 2) * 249],
          [257 + 9 * j, h + 200, 320],
          j % 2 ? 0x635e64 : 0x334f54,
          4,
          0,
          [a, 0.12 * sin(j), 0.14 * cos(k * 3)],
          0,
        );
      }
      if (k % 4 === 1) {
        const m = frame(I, [x * 0.86, height * 0.44, z * 0.86], a, 0, 0, 2.6);
        solid(m, 'rock', [0, -158, 0], [109, 161, 108], 0x364949, 4, 0, [a, 0.1, 0.05], 0);
        hall(m, 3, false);
      }
    }
  }
  function sky(x, y, r, t, down = 0) {
    let bg = c.createLinearGradient(0, 0, 0, H);
    const palette = Realms.current();
    bg.addColorStop(0, palette.sky[0]);
    bg.addColorStop(0.3, palette.sky[1]);
    bg.addColorStop(0.63, palette.sky[2]);
    bg.addColorStop(1, palette.sky[3]);
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    if (y > -r * 2) {
      glow(x, y, r * 2.13, '#fffada', 0.85);
      disc(x, y, r, '#f14922');
      c.save();
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.clip();
      let sun = c.createLinearGradient(x, y - r, x, y + r);
      sun.addColorStop(0, G?.realm ? palette.sun : '#e9290c');
      sun.addColorStop(1, G?.realm ? palette.sun : '#ff8c33');
      c.fillStyle = sun;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.restore();
      for (let j = 0; j < 15; j++) {
        let w = (0.43 + 0.39 * sin(j + 4)) * r;
        disc(
          x + cos(j * 8.67 + t * 0.03) * 1.42 * r,
          y + r * (sin(j * 3.8) + 0.15),
          w,
          '#fff1d659',
          null,
          0,
          (1 + (j % 4)) * r * 0.016,
        );
      }
      for (let j = 0; j < 6; j++) {
        let p = x + (j - 3) * r * 0.28 + sin(t * 0.45) * r * 0.23,
          q = y + r * 0.46 + sin(j * 7.72) * 15,
          u = 3 + 2 * sin(t * 5 + j);
        line([p - 6, q - u, p, q, p + 5, q - u * 0.76], '#37231ebd', 1.21);
      }
    }
  }
  function discStage(m, s = 1) {
    const f = frame(m, zero, 0, 0, 0, s);
    for (let [r, y, col] of [
      [81, -12, edge],
      [79, -9, brass],
      [82, -6, rock],
      [80, -2, 0xe6c494],
    ]) {
      stick(f, [0, y - 3, 0], [0, y, 0], r, col, 4, 0.28);
    }
    stick(f, [0, -3, 0], [0, 0, 0], 76, 0xffdeaa, 4, 0.18);
    for (let j = 0; j < 38; j++) {
      let p = frame(f, zero, (j * TAU) / 38);
      box(p, [0, 0.11, 69], [4.94, 0.16, 0.56], j % 4 ? wood : red, 0, 0.05);
      box(p, [0, 0.1, 64], [0.61, 0.23, 2.74], wood, 0, 0.04);
    }
  }
  return { hall, pine, scenery, hills, sky, discStage, bridge };
})();
