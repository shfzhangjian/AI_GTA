// Both projections use the same meshes and joint poses, including the 2D endpoint.
function battleVolume() {
  const a = Ink3,
    g = G,
    p = g.p,
    t = g.time,
    e = eye,
    u = e.u,
    v = e.v,
    b = g.buddy,
    view = e.view;
  if (typeof ForgeFX !== 'undefined') ForgeFX.frame(g);
  a.begin(view, t, 1 - v);
  if (e.horizon > -H * 0.4) {
    Garden.hills(view, t);
    a.flush(false);
  }
  Garden.scenery(g.land, t);
  Fracture.draw(g);
  // Keep the actual weapon bind clear of actors crossing the foreground.
  // Fading is local and depth-tested, so the two principals stay solid.
  const bound = g.take?.bound && g.boss && (g.boss.bind || g.bossShot?.bound);
  const featured = bound ? g.boss : g.take?.silk && g.foes.find((o) => o.uid === g.take.silkUid);
  const contact = (g.take?.silk || bound) && g.take.silkPoint;
  const important = (id) =>
    bound &&
    (g.boss.bind
      ? id === g.boss.bind.pid || id === g.boss.bind.partner
      : g.bossShot.kind === 'chain'
        ? id === g.bossShot.pid
        : g.bossShot.members.includes(id));
  const marks = featured
    ? [
        screenPoint(p, p.form.z + 44),
        screenPoint(featured, (featured.toss?.z ?? featured.juggle?.z ?? 0) + 34 * Clash.scale(featured)),
      ]
    : [];
  if (bound) {
    const f = g.boss;
    const lift = (Duel.motion(f)?.lift || 0) * Clash.scale(f);
    marks.length = 0;
    marks.push(screenPoint(f, lift + 65), screenPoint(f, lift + 130));
    for (const { id, p } of g.party || g.team || [])
      if (important(id)) marks.push(screenPoint(p, p.form.z + 39));
  }
  if (contact) marks.push(project(contact[0], contact[2], contact[1]));
  const clearance = (q, r) => {
    let obstruction = 0;
    for (const mark of marks) {
      const size = q.k * r + mark.k * 21;
      const gap = hypot(q.x - mark.x, 0.56 * (q.y - mark.y));
      obstruction = max(obstruction, smooth(5, 39, mark.den - q.den) * smooth(size * 1.37, size * 0.68, gap));
    }
    return obstruction ? 1 - 0.91 * obstruction * g.take.weight * e.v : 1;
  };
  for (let f of g.foes) {
    if (f.hp <= 0) continue;
    const size = Clash.scale(f);
    const rite = f.rite ? Duel.motion(f) : null;
    let q = screenPoint(f, 30 + (f.juggle?.z || 0) + (rite?.lift || 0) * size),
      r = f.r;
    if (!visible(q, r * 5.8) || q.d > 1570) continue;
    let big = f.kind === 'boss' || f.kind === 'guard';
    const martial = rite || Duel.motion(f),
      yaw = PI * 0.5 - Clash.facing(f, p),
      d = dist(f, p);
    let wind = f.cast
      ? smooth(0.62, 0.025, f.cd)
      : big && !g.training && !martial
        ? smooth(0.75, 0.1, f.cd)
        : 0;
    let beat = clamp((t - (f.strike ?? -9)) / 0.42),
      hit = f.hurt > 0 ? f.hurt * 10 : 0;
    const cast =
      big || f.kind === 'brute' ? sin(PI * beat) : smooth(105, 32, d) * (0.53 + 0.47 * sin(t * 12));
    const response = Technique.stagger(f);
    let ff = a.frame(
      a.I,
      [f.x, (f.juggle?.z || response?.z || 0) + (martial?.lift || 0) * size, f.y],
      yaw,
      0,
      0,
      size,
    );
    if (f.toss) ff = Snared.roll(ff, f, martial);
    const cover = v * (1 - smooth(0, 62, abs(q.x - screenPoint(p, 32).x) / q.k)) * smooth(23, 117, -q.d);
    a.fade = smooth(14, 65, q.den) * (f === featured ? 1 : (1 - 0.75 * cover) * clearance(q, r + 7));
    const pose = Rigs.fighter(ff, {
      kind: f.kind,
      arm: f.arm,
      variant: f.variant,
      clothKey: f.uid,
      tech: martial,
      jump: clamp((martial?.lift || 0) / 18),
      t: f.cold > 0 ? 0 : t,
      walk: f.walk || 0,
      phase: f.phase,
      close: q.k * size > 2,
      hit,
      cold: f.cold > 0,
      pull: wind,
      cast,
      crouch: wind * 0.56 + (response?.bend || 0) + (f.stun > 0 ? 0.58 : 0),
      turn: cast * 0.5 + (response?.turn || 0),
      lean: (response?.lean || 0) + (f.stun > 0 ? 0.72 : 0),
    });
    if (big) {
      const opacity = a.fade;
      if (f.rite) a.fade *= Regalia.opacity(f, t);
      if (f.toss)
        a.fade *=
          1 - smooth(0, 0.126, f.toss.t) + smooth(f.toss.flight + 0.18, f.toss.flight + 0.32, f.toss.t);
      const ring = wheel(f, pose.spine, t, pose.head);
      a.fade = opacity;
      if (f.kind === 'boss') Regalia.effects(f, ff, pose, ring, t);
    }
    a.fade = 1;
  }
  const focus = screenPoint(p, 38 + p.form.z);
  const allyVisibility = (loc) => {
    const scale = max(focus.k, loc.k);
    const mask = 1 - smooth(16, 54, hypot(loc.x - focus.x, (loc.y - focus.y) * 0.52) / scale);
    return (1 - 0.83 * mask * smooth(2, 41, focus.d - loc.d) * v) * smooth(16, 75, loc.den);
  };
  for (const seat of g.party || [{ p, buddy: b, pet: g.pet }]) {
    const p = seat.p,
      b = seat.buddy,
      me = p === g.p;
    const yaw = PI * 0.5 - (p.heading ?? p.aim);
    const recoil = Technique.stagger(p),
      form = p.form,
      jump = form.air * (1 - form.tuck),
      swing = p.swing > 0 ? 1 - p.swing / (p.swingTime || 0.24) : 0;
    const f = a.frame(a.I, [p.x, form.z, p.y], yaw, 0, 0, 1.08);
    a.fade =
      !p.airAction &&
      !p.salute &&
      p.tech?.kind !== 'riposte' &&
      !p.acro &&
      p.dash <= 0 &&
      p.inv > 0 &&
      p.inv < 0.85 &&
      sin(t * 28) > 0
        ? 0.72
        : 1;
    if (bound) {
      const loc = screenPoint(p, 38 + form.z);
      a.fade *= smooth(17, 60, loc.den) * (important(p.pid) ? 1 : clearance(loc, 28));
    } else if (!me && !(p.acro && p.acro.mate === g.p.pid)) {
      const loc = screenPoint(p, 38 + form.z);
      a.fade *= min(allyVisibility(loc), clearance(loc, 25));
    }
    const heroRig = Rigs.fighter(f, {
      entity: p,
      cloak: p.cloak,
      t,
      phase: p.phase,
      walk: p.walk * (1 - max(form.tuck, form.air)),
      form,
      acro: p.acro,
      crouch: p.hp <= 0 ? 1 : form.brace + (recoil?.bend || 0),
      lean: p.hp <= 0 ? 0.95 : recoil?.lean || 0,
      scarf: Net.scarves[seat.id],
      swing,
      tech: Acro.pose(p) || Duel.guardPose(p) || Technique.state(p),
      spin: Quill.spinOf(p),
      stream: me ? 'avatar' : 'ally' + seat.id,
      arm: p.weapon,
      ext: Arms.deploy(p),
      jump,
      turn: -0.11 + (recoil?.turn || 0),
      hit: recoil?.pulse || 0,
      move: wrap(PI * 0.5 - (p.strideDir ?? p.aim) - yaw),
      lower: 0.12 + 0.12 * v,
      tilt: -0.22 * (1 - v),
      close: u > 0.37,
    });
    if (!g.take?.silk && !bound) a.fade = 1;
    if (p.cloak) Cloak.draw(g, p, f, heroRig);
    if (p.silk?.kind === 'seize' || p.silk?.bossBind) knotSparks(p.silk);
    const pet = a.frame(a.I, [b.x, b.z, b.y], PI * 0.5 - b.h, 0, 0, Companions.size(g));
    const qPet = screenPoint(b, b.z + 19);
    a.fade =
      smooth(29, 77, qPet.den) *
      (g.party || (g.take?.weight > 0 && g.showcase?.kind !== 'ultimate')
        ? min(allyVisibility(qPet), clearance(qPet, 26))
        : 1);
    if (g.take?.silk) a.fade *= 1 - g.take.weight * v * smooth(0.92, 1.37, qPet.k / focus.k);
    if (a.fade > 0.02 && visible(qPet, 84)) Rigs.animal(pet, seat.pet, t, clamp(b.power), g.tier, b.pose);
  }
  a.fade = 1;
  Companions.drawAssist(g);
  // The orbiting blades and eruption splinters pass behind bodies in the depth buffer.
  for (const orb of g.arcs) {
    let f = a.frame(a.I, [orb.x, 35, orb.y], PI * 0.5 - orb.dir, 0.38, 1.03);
    a.stick(f, [0, -17, 0], [0, 19, 0], 6, 0x282027, 1, 0.36, 'blade', 1.68);
    a.stick(f, [2, -12, 0], [1, 22, 0], 3.51, 0xfd3113, 2, 0.21, 'blade', 1.64);
  }
  if (g.blast && t - g.blast.when < 1.53) {
    let age = t - g.blast.when;
    const col = [0xe52d0b, 0x10ccc5, 0xffa528][g.blast.pet ?? g.pet];
    const clearance = spiritClearance(g);
    for (let i = 0; i < 59; i++) {
      const j = clamp((age - (i % 9) * 0.04) / 1.11);
      if (j <= 0 || j >= 1) continue;
      const theta = i * 2.39996,
        r = 38 + (1 - (1 - j) ** 2) * (90 + (i % 7) * 45);
      let h = sin(j * PI) * (72 + (i % 5) * 33);
      let q = at(g.blast, theta, r),
        tall = sin(j * PI) ** 0.7;
      a.fade = clearance(screenPoint(q, h));
      a.solid(
        a.I,
        'chip',
        [q.x, h, q.y],
        [3.74 * tall, 19 * tall, 3 * tall],
        i % 3 ? col : 0x271921,
        i % 4 ? 2 : 0,
        0.23,
        [theta, j * 6, i + j * 5],
      );
    }
    a.fade = 1;
  }
  if (g.bossShot?.bound && g.boss) liftWake(g.boss, g.bossShot, t);
  if (g.relay?.point) relaySparks(g.relay, t);
  spiritShow(false);
  a.flush(true);
  a.paint();
  Quill.ribbon('avatar', view, t, p.weapon);
  if (g.party) for (const s of g.party) if (s.p !== p) Quill.ribbon('ally' + s.id, view, t, s.p.weapon);
}
// Two short filaments rotate about the measured axis while the handoff
// is moving. They stay outside the shaft and inherit its orientation.
function knotSparks(s) {
  const { A, M, unit, cross, stick, I } = Ink3;
  const n = s.axis,
    o = s.anchor;
  if (!n || !o) return;
  const u = s.kind === 'seize' ? clamp(s.t / s.duration) : clamp(s.t / 0.58);
  const tug = s.kind === 'seize' ? smooth(0.235, 0.35, u) * (1 - smooth(0.73, 0.843, u)) : sin(PI * u);
  if (tug < 0.01) return;
  const x = unit(cross(n, abs(n[1]) > 0.91 ? [0, 0, 1] : [0, 1, 0]));
  const y = cross(n, x);
  const radius = (s.bossBind ? 10.4 : 5.7) + 7 * tug;
  for (let j = 0; j < 2; j++) {
    const draw = (i) => {
      const v = i / 9;
      const a = s.t * 13 + PI * j + 2.84 * v;
      const radial = A(M(x, cos(a)), M(y, sin(a)));
      return A(o, A(M(n, (v - 0.5) * 19), M(radial, radius)));
    };
    let a = draw(0);
    for (let i = 1; i <= 9; i++) {
      const b = draw(i);
      stick(
        I,
        a,
        b,
        tug * (0.28 + (0.76 * i) / 9),
        i === 9 ? 0xffffbf : j ? 0xff7725 : 0xffcd43,
        2,
        0.02,
        'blade',
        1.08,
      );
      a = b;
    }
    const d = M(unit(Ink3.D(a, o)), tug * (8 + j * 5));
    stick(I, a, A(a, d), 0.78 * tug, 0xffffbb, 2, 0.03, 'tip', 1.03);
  }
}
// The ascending dust is anchored at the feet of the launched boss. It
// reverses into a vertical wake on the way down and stops at ground contact.
function liftWake(f, r, t) {
  const drop = r.kind === 'fall',
    lift = (Duel.motion(f)?.lift || 0) * Clash.scale(f);
  const age = t - r.since;
  if (!r.flight || lift < 6 || (drop && age >= 0.42)) return;
  const hue = [0xffab28, 0x4feaff, 0xff4319, 0x3de29f][r.variant || 0];
  const force = drop ? 1 : 0.65;
  for (let i = 0; i < 17; i++) {
    const phase = (t * 2.2 + i * 0.617) % 1;
    const a = 2.4 * i + phase * 0.14;
    const d = 45 + 24 * sin(i * 5.4) + 20 * phase;
    const length = (drop ? 39 : 19) * (1 + 0.57 * sin(6.8 * i));
    const h = drop ? lift + 17 + phase * 61 : lift * (1 - phase);
    const span = sin(PI * phase) * force * smooth(6, 36, lift);
    if (span < 0.025) continue;
    const loc = [f.x + d * cos(a), h, f.y + d * sin(a)];
    const tail = [loc[0] + 3 * cos(a), max(1, h + (drop ? 1 : -1) * span * length), loc[2] + 3 * sin(a)];
    Ink3.stick(Ink3.I, loc, tail, 0.84 * span, i % 3 ? hue : 0xffefb8, 2, 0.03, 'blade', 1.12);
  }
}
// Tangential chips originate at the traced contact, so an orbiting camera
// sees their depth and fighters occlude them naturally.
function relaySparks(r, t) {
  const age = t - r.last,
    hard = r.hits === 4,
    p = r.point;
  if (age < 0 || age > 0.31 || r.stage === 'land') return;
  const size = hard ? 1.35 : 1,
    hue = [0, 0xff4c19, 0x0bb4b0, 0xff7522, 0xffb21a][r.hits];
  for (let i = 0; i < (hard ? 27 : 16); i++) {
    const u = age / (0.16 + 0.036 * (i % 5));
    if (u >= 1) continue;
    const theta = 2.4 * i + p.dir,
      v = (0.57 + 0.45 * cos(i * 9.6)) * size,
      w = (1 - u) * size;
    const ray = (h) => {
      const a = 4 + 52 * v * h;
      return [
        p.x + cos(theta) * a + cos(p.dir) * h * 25,
        max(0.5, p.z + sin(i * 4.7) * 48 * h + (hard ? -18 : 34) * h - 31 * h * h),
        p.y + sin(theta) * a + sin(p.dir) * h * 25,
      ];
    };
    Ink3.stick(
      Ink3.I,
      ray(u),
      ray(u + 0.08 + v * 0.17),
      1.47 * w,
      i % 3 ? hue : 0xffed93,
      2,
      0.04,
      'blade',
      1.38,
    );
  }
}
function starburst(o, q, t, l) {
  let R = o.r * min(q.k, 3.5),
    r = R * (1 - l ** 3);
  c.save();
  c.translate(q.x, q.y);
  c.rotate(0.15 * t);
  glow(0, 0, R * 1.54, o.col, l * 0.66);
  for (let i = 0; i < 15; i++) {
    let a = i * 2.39996,
      x = cos(a),
      y = sin(a),
      h = r * (0.57 + 0.82 * sin(i * 18) ** 2);
    let w = R * l * (i % 4 ? 0.037 : 0.097);
    shape(
      [
        x * h * 0.18,
        y * h * 0.18,
        x * h * 0.63 - y * w,
        y * h * 0.63 + x * w,
        x * h,
        y * h,
        x * h * 0.52 + y * w,
        y * h * 0.52 - x * w,
      ],
      i % 3 ? o.col : '#ffd361',
    );
    disc(x * h * 1.07, y * h * 1.07, w * 0.7, '#ffea99');
  }
  flare(0, 0, R * l * 0.73, '#fffbc9');
  c.restore();
}
function battleFigures() {
  const g = G,
    p = g.p,
    t = g.time,
    v = eye.v;
  for (let s of g.seals) drawSealFloor(s);
  for (let h of g.hazards) {
    groundArc(h, h.r, scarlet, 3, TAU, 0, 0, '#de34232c');
    groundArc(h, h.r * (1 - h.time / h.full), scarlet, 2.4, TAU, 0, 0, '#e7312333');
  }
  for (let q of g.foes) if (q.hp > 0) groundShadow(q, q.r * 1.1);
  groundShadow(p, 25);
  if (p.inv > 0.9) groundArc(p, 44, gold, 2.3, TAU, 0, 1, '#ffdc4938');
  Companions.drawOrder();
  groundShadow(g.buddy, g.pet === 2 ? 12 : 16);
  if (g.party)
    for (const s of g.party)
      if (s.p !== p) {
        groundShadow(s.p, 17);
        groundShadow(s.buddy, s.pet === 2 ? 12 : 16);
      }
  for (const a of g.fx) if (a.type === 'step' || a.type === 'ghost' || a.type === 'ring') drawParticle(a);
  for (const a of g.seals) drawSeal(a);
  for (const o of g.items) if (!o.used) drawLoot(o);
  for (const o of g.orbs) {
    const b = screenPoint(o, 14 + sin(o.age * 5) * 4);
    if (!visible(b, 30) || b.k > 9) continue;
    const s = (o.val > 1 ? 9 : 6) * b.k;
    glow(b.x, b.y, s * 2.6, '#ffbe32', 0.55);
    shape([b.x, b.y - s * 1.25, b.x + s, b.y, b.x, b.y + s * 1.25, b.x - s, b.y], '#f9ba34', '#7d4316', 1.3);
    line([b.x - s * 0.6, b.y, b.x, b.y - s * 0.88], cream, 1.7);
  }
  battleVolume();
  spiritShow(true);
  for (let f of g.foes) {
    if (f.hp <= 0) continue;
    const elite = f.kind === 'guard',
      q = screenPoint(f, f.r * 4.64 + (f.juggle?.z || 0));
    if (!visible(q, 40)) continue;
    if ((f.hp < f.maxhp || elite) && f.kind !== 'boss') {
      let w = clamp(46 * q.k, 19, 103);
      c.fillStyle = ink;
      c.fillRect(q.x - w * 0.5, q.y, w, 5);
      c.fillStyle = scarlet;
      c.fillRect(q.x - w * 0.5 + 1, q.y + 1, (w - 2) * max(0, f.hp / f.maxhp), 3);
    }
    if (f.cast) {
      let b = screenPoint(at(f, f.aim, min(490, dist(f, p) + 64)), 34);
      c.save();
      c.setLineDash([10, 6]);
      line([q.x, q.y + q.k * 38, b.x, b.y], '#e62d17c4', 1.64);
      c.restore();
    }
    if (f.cold > 0)
      for (let j = 0; j < 5; j++)
        flare(q.x + sin(j * 2.32) * 19 * q.k, q.y + q.k * j * 13, 5 * q.k, '#12ffd2');
  }
  for (const s of g.shots) {
    c.save();
    drawShot(s);
    c.restore();
  }
  for (const a of g.fx) if (!['step', 'ghost', 'ring'].includes(a.type)) drawParticle(a);
  Duel.overlay(g);
}

// Use the whole projected segment: the tip may already be offscreen while
// its tail crosses the camera. Reserve space around the caster's silhouette.
function spiritClearance(g) {
  const hero = screenPoint(g.p, g.p.form.z + 42);
  return (head, tail = head) => {
    const near = min(head.den, tail.den);
    if (near < 49) return 0;
    const x = head.x - hero.x,
      y = (head.y - hero.y) * 0.56,
      dx = tail.x - head.x,
      dy = (tail.y - head.y) * 0.56,
      u = clamp(-(x * dx + y * dy) / max(1, dx * dx + dy * dy)),
      gap = hypot(x + u * dx, y + u * dy) / max(0.5, hero.k);
    return smooth(49, 122, near) * max(smooth(22, 57, gap), smooth(4, 68, near - hero.den));
  };
}
// Volumetric signature attacks. The impact lives in world space as the player moves.
// A second emissive pass accents the same impact points in projection.
function spiritShow(overlay) {
  const g = G,
    origin = g.blast;
  if (!origin) return;
  const t = g.time - origin.when,
    a = Ink3,
    id = origin.pet ?? g.pet;
  if (t <= 0 || t > 1.68) return;
  const clearance = spiritClearance(g),
    hero = screenPoint(g.p, g.p.form.z + 43),
    fade = smooth(1.68, 1.1, t),
    col = ['#ff6524', '#35f8ff', '#ffbf31'][id];
  c.save();
  if (overlay) {
    const k = min(1, t * 8) * fade;
    const gr = c.createRadialGradient(
      W * 0.5,
      H * 0.5,
      0.19 * min(H, W),
      W * 0.5,
      H * 0.5,
      0.57 * hypot(W, H),
    );
    gr.addColorStop(0, '#00000000');
    gr.addColorStop(0.65, ['#84150031', '#00434b32', '#97610921'][id]);
    gr.addColorStop(1, ['#4a080682', '#00264a90', '#e97b154c'][id]);
    c.globalAlpha = k;
    c.fillStyle = gr;
    c.fillRect(0, 0, W, H);
  }
  function shine(p, s, power) {
    if (p.den < 31 || !visible(p, 25)) return;
    power *= smooth(18, 47, hypot(p.x - hero.x, (p.y - hero.y) * 0.57) / hero.k);
    if (power < 0.001) return;
    const r = min(H * 0.23, p.k * s);
    glow(p.x, p.y, r, col, 0.72 * power);
    flare(p.x, p.y, r * 0.35 * power, '#fffae5');
  }
  if (id === 0) {
    // Three waves of incandescent brush tips strike in widening circles.
    for (let j = 0; j < 22; j++) {
      let delta = t - (j % 3) * 0.31 - 0.07 * sin(j * 2.4);
      if (delta < 0 || delta > 0.79) continue;
      let d = clamp(delta / 0.31),
        spark = clamp((delta - 0.31) / 0.48);
      let hit = at(origin, j * 2.4 + origin.dir, 142 + (j % 3) * 99 + sin(j * 5) * 39);
      let y = 330 * (1 - d * d),
        x = hit.x - 100 * (1 - d),
        z = hit.y + 79 * (1 - d),
        r = sin(spark * PI);
      const head = [x, y + 6, z],
        s = 0.5 + sin(PI * d) * 0.52,
        q = a.scope(head, eye.view),
        tail = d < 1 ? a.scope([x - 53, y + 148, z + 39], eye.view) : screenPoint(hit, r * 90),
        opacity = clearance(q, tail);
      if (opacity < 0.001) continue;
      if (!overlay) {
        a.fade = opacity;
        if (d < 1) {
          a.stick(a.I, head, [x - 53, y + 148, z + 39], 12 * s, 0xf6440c, 2, 0, 'tip');
          a.stick(a.I, head, [x - 47, y + 111, z + 29], 8 * s, 0xffe574, 2, 0, 'tip');
          a.ball(a.I, head, [6 * s, 7 * s, 6 * s], 0xffe599, 2, 0);
        }
        if (spark > 0)
          for (let k = 0; k < 5; k++) {
            let q = at(hit, k * 2.43, 12 * r);
            a.stick(
              a.I,
              [q.x, 0, q.y],
              [q.x + 19 * r * cos(k * 2.43), r * (72 + 18 * sin(j + k)), q.y + 15 * r * sin(k * 2.43)],
              6 * r,
              k % 2 ? 0xffd323 : 0xfd3609,
              2,
              0,
              'blade',
            );
          }
      } else {
        c.globalAlpha = fade * opacity;
        if (d < 1) shine(q, 46, s);
        else if (visible(q, 60)) {
          c.globalAlpha *= 1 - spark;
          groundArc(hit, 63 * spark, '#ffb41f', 5, TAU, 0, 1, '#fa522049');
          shine(q, 102, r);
          shine(screenPoint(hit, r * 48), 69, r);
          c.globalAlpha = fade;
        }
      }
    }
  } else if (id === 1) {
    for (let j = 0; j < 31; j++) {
      let delta = t - 0.018 * j,
        h = smooth(0, 0.19, delta) * smooth(1.07, 0.52, delta);
      if (h <= 0) continue;
      let th = origin.dir + j * 2.4,
        len = 131 + (j % 4) * 73,
        o = at(origin, th, len),
        tip = at(o, th, 26 * h);
      let top = 92 * h * (0.92 + 0.43 * sin(4.7 * j));
      const end = screenPoint(tip, top),
        opacity = clearance(end, screenPoint(o));
      if (!overlay) {
        a.fade = opacity;
        a.stick(a.I, [o.x, 0, o.y], [tip.x, top, tip.y], 12 * h, 0x0996ae, 1, 0.11, 'blade');
        a.stick(a.I, [o.x + 3, 0, o.y], [tip.x + 2, top + 4, tip.y], 6 * h, 0x94fff7, 2, 0, 'blade');
      } else {
        if (!visible(end, 10)) continue;
        c.globalAlpha = fade * h * opacity;
        shine(end, 26, h);
        if (j % 3 === 0 && delta < 0.68) {
          let start = screenPoint(o, top + 239);
          if (start.den < 18) continue;
          let path = [];
          for (let n = 0; n <= 12; n++) {
            let s = n / 12;
            path.push(
              mix(start.x, end.x, s) + sin(n * 11 + floor(13 * t)) * sin(s * PI) * 26,
              mix(start.y, end.y, s),
            );
          }
          c.shadowColor = '#02fbff';
          c.shadowBlur = 14;
          line(path, '#037595', 6.3 * h);
          line(path, '#defffc', 2.9 * h);
          c.shadowBlur = 0;
        }
      }
    }
  } else {
    let fan = smooth(0.05, 0.58, t) * (1 - smooth(1.08, 1.63, t));
    let heart = at(origin, origin.dir, eye.v * 163);
    for (let side of [-1, 1])
      for (let i = 0; i < 15; i++) {
        const angle = origin.dir + side * PI * 0.5;
        let q = at(heart, angle, 13 + i * 2.5),
          w = at(heart, angle, (151 + 47 * sin(i * 0.233)) * fan);
        let tip = at(w, origin.dir, 44 - i * 2.5),
          z = 7 + fan * (i * 13 + 7.6 * sin(4 * t + i * 0.42)),
          root = 23 + fan * i * 1.86;
        const v = screenPoint(tip, z),
          opacity = clearance(v, screenPoint(q, root));
        if (!overlay) {
          a.fade = opacity;
          const k = i % 2 ? 0xffaf14 : 0xffe371;
          a.stick(a.I, [q.x, root, q.y], [tip.x, z, tip.y], 8 * fan, k, 1, 0.12, 'blade', 2.54);
          a.stick(a.I, [q.x, root + 2, q.y], [tip.x, z + 3, tip.y], 2.11 * fan, 0xffffca, 2, 0, 'tip');
        } else {
          c.globalAlpha = fan * 0.84 * opacity;
          shine(v, 34, 0.44 + 0.23 * sin(i * 4 + t * 8));
        }
      }
    if (overlay) {
      c.globalAlpha = fan;
      for (let j = 0; j < 4; j++)
        groundArc(origin, 97 + j * 40 + 20 * sin(6 * t + j), '#ffc32b', 3, TAU, 0, 2 + j * 14);
    }
  }
  if (!overlay) a.fade = 1;
  c.restore();
}

// A torus has local Y as its axle. Stand it upright once, then spin around
// that axle. Spinning local Z before the tilt used to swing it through the head.
function wheelFrame(spine, t, owner, head) {
  const { frame, pt, I } = Ink3;
  // Retain the yaw of the shoulders, but let the axle dip only slightly:
  // a deep bow should never turn the wheel into a horizontal disc overhead.
  const axis = spine[2],
    size = hypot(...axis);
  const yaw = atan2(axis[0], axis[2]),
    tilt = clamp(0.42 * atan2(-axis[1], hypot(axis[0], axis[2])), -0.23, 0.285);
  const socket = frame(I, pt(spine, [0, 15, 0]), yaw, tilt, 0, size);
  // The plumes turn with the face, but the wing tips turn with the back.
  // Use the outermost pair for clearance without rotating the whole wheel.
  let offset = 28;
  if (owner?.kind === 'boss') {
    if (owner.variant === 3) offset = 41;
    if (owner.variant === 2 && head) {
      const normal = Ink3.unit(socket[2]);
      for (const k of [-1, 1]) {
        const tip = pt(head, [25 * k, 26, -23]);
        offset = max(offset, 5.45 + Ink3.dot(Ink3.D(socket[3], tip), normal) / size);
      }
    }
    if (!owner.variant) offset = 33;
  }
  const hub = frame(socket, [0, 3.5, -offset], 0, PI / 2);
  // Slide the hub up its own plane when crouching, keeping the same clearance
  // to the character's back. The longest vane has a radius of 45.
  const x = hub[0][1],
    z = hub[2][1],
    r = hypot(x, z);
  const slide = max(0, 46 * r + 1.2 * size - hub[3][1]) / max(0.001, r * r);
  return frame(hub, [slide * x, 0, slide * z], t * 0.37);
}
function wheel(f, spine, t, head) {
  const a = Ink3,
    ring = wheelFrame(spine, t, f, head);
  const tint = f.variant ? Realms.list[f.variant].col : 0xff9116;
  const hot = f.enraged || f.ward > 0;
  a.emit('halo', ring, [38, 19, 38], tint, hot ? 2 : 1, 0.09, 0);
  a.emit('halo', ring, [33, 8, 33], 0x5c231e, 1, 0.09, 0);
  if (hot) a.emit('halo', ring, [43, 6, 43], f.ward > 0 ? 0xd0fff9 : 0xffc344, 2, 0.08, 0);
  const n = f.kind === 'boss' ? 16 : 12;
  for (let j = 0; j < n; j++) {
    const blade = a.frame(ring, a.zero, (j * TAU) / n);
    a.stick(
      blade,
      [0, 0, 32],
      [0, 0, j % 2 ? 41 : 45],
      j % 2 ? 1.45 : 2.65,
      j % 2 ? 0xffce67 : tint,
      1,
      0.11,
      'blade',
    );
    if (!(j % 2)) a.solid(blade, 'box', [0, 0, 38], [1.84, 2.2, 1.84], 0xffdc78, 2, 0.05, [PI / 4, 0, 0], 0);
  }
  return ring;
}
