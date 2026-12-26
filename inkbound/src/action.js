// The marker board and the Canvas fallback share these joint projections.
// Solve the hinges in model space first: projecting an elbow after a 2D
// length constraint would move the closed hand off the pole in depth.
function projectPair(o, x, y, scale, facing) {
  const m = o.paired;
  if (!m) return null;
  const { frame, pt, bend, A, I } = Ink3;
  const rod = PairRig.rod(o, m),
    torso = frame(I, m.hip, m.twist, m.lean, m.bank),
    width = o.kind === 'guard' || o.kind === 'brute' ? 6.31 : 3.31;
  const local = ([px, h, py]) => {
    const q = project(px, py, h);
    return [((q.x - x) * facing) / scale, (q.y - y) / scale];
  };
  const joint = (v) => local(pt(rod.b, v));
  const palm = local(rod.palm), arms = [], legs = [];
  for (const k of [-1, 1]) {
    const j = k < 0 ? 0 : 1;
    const shoulder = pt(torso, [k * width, 15, 0]);
    const target = A(shoulder, k < 0 ? m.wrist : m.guard);
    const [elbow, wrist] = bend(shoulder, target, m.elbows[j], 12.35, 11.62);
    const hand = k === m.s ? palm : joint(wrist);
    arms.push({ shoulder: joint(shoulder), elbow: joint(elbow), hand });
    const thigh = A(m.hip, [k * 2.72, 0, -k * m.twist * 2]);
    const [knee, toe] = bend(thigh, m.feet[j], m.knees[j], 15.9, 15.36);
    legs.push({ knee: joint(knee), toe: joint(toe) });
  }
  return {
    a: local(rod.a), tip: local(rod.tip), palm, arms, legs,
    hip: joint(m.hip), neck: joint(pt(torso, [0, 15, 0])), head: joint(pt(torso, [0, 30.8, 0])),
    arm: m.weapon, ext: m.ext, heldBoth: m.heldBoth,
  };
}
function drawEnemy(f) {
  const height = f.juggle?.z || 0,
    q = screenPoint(f, height),
    g = G;
  if (!visible(q, 240)) return;
  const boss = f.kind === 'boss',
    elite = f.kind === 'guard' || boss;
  const s = (f.r / 18) * (f.kind === 'runner' ? 1.07 : 1),
    k = min(eye.focal / 29, q.k);
  // Sprites stand at their projected contact points, independent of camera pitch.
  const x = q.x,
    y = q.y,
    facing = (g.p.x - f.x) * eye.cs + (g.p.y - f.y) * eye.si > 0 ? 1 : -1;
  if (eye.v > 0.75) c.globalAlpha *= mix(1, smooth(10, 38, q.den), eye.v);
  const top = y - 82 * s * k;
  if (boss) bossAura(f, x, y, s * k);
  const recoil = Technique.stagger(f),
    martial = Duel.motion(f);
  c.save();
  if (height > 0) {
    const cy = y - 32 * s * k,
      drop = g.relay?.stage === 'fall' ? smooth(0, 0.13, g.time - g.relay.since) : 0;
    c.translate(x, cy);
    c.rotate(
      f.toss
        ? -facing * TAU * smooth(0, f.toss.flight, f.toss.t)
        : -facing * smooth(0, 52, height) * (0.17 + 0.56 * drop),
    );
    c.translate(-x, -cy);
  }
  const lift = f.juggle ? 0 : (recoil?.z || 0) + (martial?.lift || 0) * s;
  fighter(x, y - lift * k, s * k, facing, f.phase, f.kind, {
    tech: martial,
    pair: projectPair(f, x, y - lift * k, s * k, facing),
    time: g.time,
    rod:
      f.snare && f.arm && g.paper
        ? Snared.shaft(f, martial).map(([px, h, py]) => {
            const q = project(px, py, h);
            return [((q.x - x) * facing) / (s * k), (q.y - y) / (s * k)];
          })
        : null,
    arm: f.arm,
    variant: f.variant,
    jump: height ? smooth(0, 62, height) : (martial?.lift || 0) / 18,
    recoil,
    walk: f.walk ?? 0.2,
    marker: g.paper,
    paper: g.paper ? '#fafbf5' : cream,
    stun: f.hurt > 0,
    sign: f.seal?.icon,
    color: f.cold > 0 ? '#198f9b' : f.hurt > 0 ? '#b22411' : ink,
    pull: f.cast ? 1 - f.cd / 0.62 : elite && !g.training && !martial ? smooth(0.74, 0.1, f.cd) : 0,
  });
  c.restore();
  if (f.cold > 0) {
    for (let i = 0; i < 5; i++)
      flare(x + sin(i * 2.3) * 21 * s * k, y - s * k * (i * 14 + 9), 5 * k, '#18e7dd');
  }
  if (((f.hp < f.maxhp || elite) && !boss && eye.v < 0.97) || (elite && !boss)) {
    const w = clamp(46 * k * s, 22, 115);
    c.fillStyle = ink;
    c.fillRect(x - w * 0.5, top - 5, w, 5);
    c.fillStyle = scarlet;
    c.fillRect(x - w * 0.5 + 1, top - 4, max(0, ((w - 2) * f.hp) / f.maxhp), 3);
  }
  if (f.cast && eye.v < 0.9) {
    let v = at(f, f.aim, min(495, dist(g.p, f) + 60)),
      a = screenPoint(v, 34);
    if (a.den > 25) {
      c.setLineDash([9, 6]);
      line([x, y - 39 * s * k, a.x, a.y], '#cf281b9f', 1.7);
      c.setLineDash([]);
    }
  }
}
function drawShot(s) {
  const z =
    s.originHeight != null
      ? mix(s.originHeight, 34, smooth(0, 0.24, s.age))
      : s.evil
        ? 37
        : s.kind === 'flame'
          ? 49
          : 34 + (s.liftNow || 0);
  const a = screenPoint(s, z),
    b = screenPoint(at(s, s.dir, -min(54, s.v * s.age)), z);
  if (!visible(a, 59) || a.k > 16) return;
  let k = a.k,
    alpha = atan2(a.y - b.y, a.x - b.x);
  c.save();
  if (b.den > 25) {
    let grad = c.createLinearGradient(a.x, a.y, b.x, b.y);
    grad.addColorStop(0, s.evil ? '#e6311a' : s.kind === 'blade' ? '#211613b0' : '#fc771c');
    grad.addColorStop(1, '#bb1c0900');
    line([a.x, a.y, b.x, b.y], grad, k * (s.evil ? 5 : 7));
  }
  if (s.kind === 'blade') c.globalAlpha *= mix(1, smooth(34, 98, a.den), eye.v);
  c.translate(a.x, a.y);
  c.rotate(alpha);
  c.scale(k, k);
  if (s.kind === 'blade') {
    if (s.golden) {
      glow(0, 0, 35, '#ffa517', 0.84);
      c.scale(1.17, 1.35);
      path('M-22 -23 Q14 -13 17 0 Q11 18 -22 23 Q4 0 -22 -23Z', '#ffb01f', '#fffbd9', 2.2);
      path('M-30 -8 L16 0 -30 8 0 0Z', cream);
      c.restore();
      return;
    }
    if (s.act?.kind === 'thrust') {
      path('M-36 -2 L-12 -6 27 0 -12 6 -29 4 -14 0Z', ink, cream, 1.3);
      line([-36, 0, 14, 0], scarlet, 2.8);
      c.restore();
      return;
    }
    c.scale(1, s.r / 15);
    path('M-12 -25 Q18 -5 -10 26 Q5 2 -12 -25Z', ink, cream, 1);
    path('M-2 -17 Q13 3 -8 25 Q6 2 -2 -17Z', scarlet);
    line([-8, -14, -17, -19], ink, 1.3);
    disc(-9, 16, 1.8, ink);
    disc(-12, 11, 1.3, scarlet);
  } else if (s.kind === 'flame') {
    glow(0, 0, 24, '#ff723b', 0.63);
    path('M5 -5 Q-5 -10 -11 -5 L-21 -9 Q-17 4 -9 5 Q8 14 5 -5Z', scarlet, ink, 1.3);
    disc(0, 0, 4, '#ffdf59');
  } else if (s.kind === 'feather') {
    path('M-17 -6 Q-5 -9 10 0 Q1 7 -7 5 L-4 1 -12 3Z', '#f6aa1b', ink, 1.3);
    line([-15, 0, 9, 0], cream, 1.4);
  } else if (s.kind === 'arrow') {
    line([-27, 0, 4, 0], ink, 3);
    shape([0, -6, 13, 0, 0, 6], scarlet, ink, 1.5);
    shape([-22, 0, -31, -6, -26, 0, -31, 6], scarlet);
  } else {
    glow(0, 0, 20, '#ff3014', 0.6);
    disc(0, 0, 9, scarlet, ink, 2);
    disc(0, 0, 4, '#fff3ba');
  }
  c.restore();
}
// The three fire pulses originate under the caster. Paint them into the
// scenery pass, leaving an open channel for the figure and the raised brush.
function drawColumns(g) {
  for (const f of g.fx) {
    if (f.type !== 'column') continue;
    const q = screenPoint(f);
    if (!visible(q, 210) || q.k > 12) continue;
    const l = clamp(f.life / f.duration),
      age = 1 - l,
      k = min(4.5, q.k),
      h = f.z * (0.34 + 0.66 * (1 - l ** 4));
    c.save();
    c.translate(q.x, q.y);
    c.scale(k, k);
    c.globalAlpha *= l;
    glow(0, -45, 129, '#ffaa22', 0.48);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      for (let i = 0; i < 3; i++) {
        const base = 23 + 19 * i + 40 * age,
          tip = base + 17 + age * 26,
          y = -h * (i === 1 ? 1 : 0.58 + 0.09 * side),
          w = l * (i === 1 ? 9 : 3);
        const wash = c.createLinearGradient(0, 0, 0, y);
        wash.addColorStop(0, f.col + '00');
        wash.addColorStop(0.24, i === 1 ? f.col + 'c0' : '#ffb716df');
        wash.addColorStop(1, '#ffe58100');
        shape([base, 0, base - w, y * 0.23, tip, y, base + w, y * 0.32], wash);
        const head = mix(base, tip, age);
        line([base, y * 0.18, head, y * (0.25 + age * 0.6)], '#fff4af', w * 0.19);
        flare(head, y * (0.25 + age * 0.6), (i === 1 ? 10 : 5) * l, '#ffbe27');
      }
      c.restore();
    }
    c.restore();
  }
}
function drawParticle(f) {
  if (f.type === 'column') return;
  const dt = f.duration - f.life,
    t = dt / f.duration,
    l = 1 - t;
  if (f.type === 'ring') {
    c.save();
    c.globalAlpha = l * 0.8;
    groundArc(f, f.r * (1 - l ** 3), f.col, 1 + 4 * l, TAU, 0, 2, null, 1.8);
    if (f.r > 175) groundArc(f, f.r * (1 - l ** 2), cream, 6 * l, TAU, 0, 6);
    c.restore();
    return;
  }
  if (f.type === 'sweep') {
    if (eye.v > 0.89) return;
    c.save();
    c.globalAlpha = l;
    let a = f.dir - 1.6 + t * 2.5;
    groundArc(f, f.r, ink, max(1, 11 * l), a + 0.55, a - 1.64, 33);
    groundArc(f, f.r + 6, f.col, 3, a + 0.7, a - 1.28, 33);
    c.restore();
    return;
  }
  // Keep the parry mark on the recorded point of contact. Only the
  // individual flecks fall away from this point during the flash.
  const hit = f.type === 'parry' && G.exchangePair?.point;
  const z = hit && dist(f, hit) < 0.01
    ? hit.z
    : f.type === 'number' ? f.z + 42 * t : max(1, (f.z || 0) + (f.vz || 0) * dt - 360 * dt * dt);
  const q = project(f.x + (f.vx || 0) * dt, f.y + (f.vy || 0) * dt, z);
  if (!visible(q) || q.k > 16) return;
  const k = q.k,
    x = q.x,
    y = q.y;
  c.save();
  c.globalAlpha *= clamp(l * 2.2);
  if ((f.type === 'spark' || f.type === 'splash') && G.showcase?.kind === 'ultimate') {
    const hero = screenPoint(G.p, G.p.form.z + 44);
    c.globalAlpha *= smooth(12, 35, hypot(x - hero.x, (y - hero.y) * 0.59) / hero.k);
  }
  switch (f.type) {
    case 'parry':
      Duel.flash(f, q, t, l);
      break;
    case 'shoeTrail': {
      const a = screenPoint(f.prev, f.prev.z);
      if (a.den < 21 || q.den < 21) break;
      line([a.x, a.y, x, y], scarlet, min(21, k * 7 * l));
      line([a.x, a.y, x, y], cream, min(10, k * 2 * l));
      break;
    }
    case 'accent': {
      const end = screenPoint(at(f, f.dir, 19), z + (f.high ? 16 : f.hard ? -9 : 0));
      const angle = end.den > 19 ? atan2(end.y - y, end.x - x) : 0;
      const radius = min(f.sz * k, H * 0.135) * (1 - 0.57 * l ** 3);
      c.translate(x, y);
      c.rotate(angle);
      c.scale(radius, radius);
      c.globalAlpha *= l;
      const col = f.leg ? '#ffa60d' : scarlet;
      if (f.wide) c.rotate(f.sign * 0.86);
      if (f.hard || f.leg) {
        c.scale(f.wide ? 1.34 : 0.87, f.wide ? 0.58 : 1);
        disc(0, 0, 0.91, null, col, 0.085 * l, 0.91);
        disc(0.04, 0.01, 0.69, null, '#fffae5', 0.05 * l, 0.69);
      }
      for (let i = 0; i < 8; i++) {
        c.save();
        c.rotate((i - 3.5) * 0.43);
        const len = (i % 2 === 0 ? 0.84 : 0.43) + (f.hard ? 0.34 : 0);
        shape([0.09 + t * 0.3, -0.046, len + t * 0.46, 0, 0.13 + t * 0.31, 0.06], i % 2 ? ink : col);
        c.restore();
      }
      shape([-0.27, 0, 0, -0.23, 0.086, -0.054, 1.63, 0, 0.11, 0.073, 0, 0.22], '#fffce1');
      break;
    }
    case 'burst':
      starburst(f, q, t, l);
      break;
    case 'step':
      disc(x, y, k * f.r * l, '#5e351048', null, 0, 2 * k);
      break;
    case 'ghost':
      c.globalAlpha *= l * 0.49 * (1 - eye.v);
      if (Ink3.enabled && !G.paper) {
        for (let j = 0; j < 3; j++) {
          const h = f.z + 16 + j * 9 + sin(f.form.turn) * 6;
          const a = screenPoint(f, h),
            b = screenPoint(at(f, f.dir, -53 - 6 * j), h - 9 * j);
          if (a.den > 18 && b.den > 18) line([a.x, a.y, b.x, b.y], j === 1 ? scarlet : ink, 2 * k * l);
        }
      } else
        fighter(x, y, 1.07 * k, f.face, f.phase, 'hero', {
          walk: 0,
          cloak: G.paper && G.p.cloak,
          form: f.form,
          time: G.time,
          color: '#aa250e',
        });
      break;
    case 'spark':
      flare(x, y, k * f.r * l * 1.4, f.col);
      break;
    case 'splash':
      c.translate(x, y);
      c.rotate(atan2(f.vy - f.vz, f.vx));
      disc(0, 0, max(1, k * f.r * l * 1.43), f.col, null, 0, max(0.5, k * f.r * l * 0.63));
      break;
    case 'number':
      if (k < 4.8)
        label(
          f.text,
          x,
          y,
          clamp(f.size * (0.5 + min(1.3, k) * 0.43) * (1 + sin(t * PI) * 0.14), 13, 40),
          f.col,
          '#fff9ec',
          '"Arial Narrow",Arial',
        );
      break;
    case 'bolt': {
      const a = screenPoint(f.to, 40);
      if (a.den <= 22) break;
      const pts = [x, y];
      for (let j = 1; j < 9; j++)
        pts.push(
          mix(x, a.x, j / 9) + sin(j * 26 + t * 12) * 11,
          mix(y, a.y, j / 9) + cos(j * 43 + t * 12) * 12,
        );
      pts.push(a.x, a.y);
      line(pts, f.col, 9 * l);
      line(pts, '#ecffff', 3 * l);
      flare(a.x, a.y, 16 * l, f.col);
      break;
    }
  }
  c.restore();
}
// The board has a fixed projection. Convert the real weighted hem and its
// leading corner to the mirrored coordinates of the marker figure.
function paperSweep(p, root, facing) {
  const { t, side } = p.mantle;
  const unit = root.k * 1.11;
  function local([x, z, y]) {
    const q = project(x, y, z);
    return [((q.x - root.x) * facing) / unit, (q.y - root.y) / unit];
  }
  const edge = side > 0 ? 14 : 0,
    trail = [];
  for (let i = 7; i >= 0; i--) {
    const time = t - 0.015 * i;
    if (time >= 0) trail.push(...local(Cloak.hem(p, time)[edge]));
  }
  return { rim: Cloak.hem(p).map(local), trail, weight: smooth(0, 0.14, t) * (1 - smooth(0.68, 0.82, t)) };
}
function boundCloak(p, root, facing) {
  const s = p.silk,
    unit = root.k * 1.11;
  const rim = [],
    trail = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14,
      phi = u * TAU * 1.74;
    const v = Ink3.A(s.anchor, Ink3.M(s.axis, (u - 0.5) * (s.kind === 'parry' ? 37 : 16)));
    const q = project(v[0], v[2], v[1]);
    const x = ((q.x - root.x) * facing) / unit,
      y = (q.y - root.y) / unit;
    const r = s.kind === 'parry' ? 1.4 : 4.6;
    rim.push([x + r * sin(phi), y + r * cos(phi)]);
    trail.push(...rim.at(-1));
  }
  return { rim, trail, weight: s.tension };
}
function drawActors() {
  const g = G,
    p = g.p,
    t = g.time,
    v = eye.v,
    queue = [];
  drawColumns(g);
  const add = (o, kind, size = 160) => {
    const q = screenPoint(o, o.juggle?.z || 0);
    if (q.d > 1750 || !visible(q, size)) return;
    queue.push({ o, q, kind });
  };
  for (let s of g.seals) {
    drawSealFloor(s);
    add(s, 'seal');
  }
  for (let h of g.hazards) {
    groundArc(h, h.r, scarlet, 3, TAU, 0, 0, '#de34232c');
    groundArc(h, h.r * (1 - h.time / h.full), scarlet, 2.4, TAU, 0, 0, '#e7312333');
  }

  for (let a of g.orbs) add(a, 'orb', 30);
  for (let a of g.items) if (!a.used) add(a, 'drop', 45);
  for (let a of g.foes)
    if (a.hp > 0 && !a.flying) {
      groundShadow(a, a.r * 1.22);
      add(a, 'enemy', a.r * 5.9);
    }
  for (let a of g.shots) add(a, 'shot', 80);
  for (let a of g.arcs) add(a, 'orbit', 60);
  groundShadow(p, 25);
  if (p.inv > 0.9) groundArc(p, 44, gold, 2.3, TAU, 0, 1, '#ffdc4938');
  Companions.drawOrder();
  groundShadow(g.buddy, g.pet === 2 ? 12 : 16);
  if (g.party)
    for (const s of g.party)
      if (s.p !== p) {
        groundShadow(s.p, 23);
        groundShadow(s.buddy, 14);
        add(s.p, 'hero', 144);
        add(s.buddy, 'buddy', 145);
      }
  add(p, 'hero', 144);
  add(g.buddy, 'buddy', 145);
  // A companion may pass in front of the far fighter in the fixed
  // projection. Clear only the silhouette and the current contact.
  const marks = [];
  if (g.exchangePair) {
    for (const { o, kind } of queue) {
      if ((kind === 'hero' || kind === 'enemy') && o.paired)
        marks.push(screenPoint(o, 32 * PairRig.size(o)), screenPoint(o, 58 * PairRig.size(o)));
    }
    const r = g.exchangePair;
    if (r.point && g.time - r.at < 0.2) marks.push(screenPoint(r.point, r.point.z));
  }
  for (let o of g.fx) if (['step', 'ghost'].includes(o.type)) drawParticle(o);
  queue.sort((a, b) => b.q.d - a.q.d);
  for (let { o, q, kind } of queue) {
    c.save();
    c.globalAlpha = (1 - smooth(623, 1780, q.d) * 0.96) * smooth(12, 40, q.den);
    switch (kind) {
      case 'drop':
        drawLoot(o);
        break;
      case 'seal':
        drawSeal(o);
        break;
      case 'orb': {
        const b = screenPoint(o, 14 + sin(o.age * 5) * 4),
          s = (o.val > 1 ? 9 : 6) * b.k;
        glow(b.x, b.y, s * 2.6, '#ffbe32', 0.55);
        shape(
          [b.x, b.y - s * 1.25, b.x + s, b.y, b.x, b.y + s * 1.25, b.x - s, b.y],
          '#f9ba34',
          '#7d4316',
          1.3,
        );
        line([b.x - s * 0.6, b.y, b.x, b.y - s * 0.88], cream, 1.7);
        break;
      }
      case 'hero': {
        const p = o,
          root = p.form.z ? screenPoint(p, p.form.z) : q,
          swing = p.swing > 0 ? 1 - p.swing / (p.swingTime || 0.24) : 0;
        let tech = (p.acro && Acro.pose(p)) || Duel.guardPose(p) || Technique.state(p);
        const cloak = g.paper && p.cloak;
        const turning = cloak && p.mantle && tech?.kind === 'mantle';
        const direction = turning ? p.heading - tech.spinYaw : p.airAction?.dir;
        const facing = turning || p.airAction ? (cos(direction - eye.yaw) < 0 ? -1 : 1) : p.face;
        if (turning) {
          // The weapon stays raised outside the hat while the silk sweeps.
          tech = {
            ...tech,
            flat: -1.02 + 0.11 * cos(tech.spinYaw),
            wrist: [tech.wrist[0], tech.wrist[1], 16],
          };
        }
        if (tech && p.tech?.relayStep) {
          // Solve the marker angle against the same projected sternum, even
          // when the top edge of the board foreshortens an aerial approach.
          const enemy = g.foes.find((f) => f.uid === p.tech.uid);
          if (enemy) {
            const end = screenPoint(enemy, enemy.juggle?.z || 0),
              unit = root.k * 1.11,
              handX = root.x + facing * unit * (tech.lean * 19 + tech.wrist[2]),
              handY = root.y - unit * (tech.hip[1] + 14 + tech.wrist[1]),
              dx = (end.x - handX) * facing,
              dy = end.y - 35 * end.k * Clash.scale(enemy) - handY,
              flat = tech.flat || 0,
              length = Arms.reach(p.weapon, Arms.deploy(p)),
              slide = clamp(length + 3 - hypot(dx, dy) / unit, 0, length * 0.55),
              recovery = p.airAction?.hit ? smooth(0.06, 0.22, p.airAction.t - p.airAction.when) : 0,
              reach = smooth(0.46, 0.91, swing / p.tech.hit) * (1 - recovery);
            tech = { ...tech, flat: flat + wrap(atan2(dy, dx) - flat) * reach, slide: slide * reach };
          }
        }
        c.globalAlpha *=
          !p.acro &&
          !p.airAction &&
          !p.salute &&
          p.tech?.kind !== 'riposte' &&
          p.dash <= 0 &&
          p.inv > 0 &&
          p.inv < 0.9 &&
          sin(t * 32) > 0
            ? 0.47
            : 1;
        if (p.charge >= 100) glow(q.x, q.y - 25 * q.k, 53 * q.k, '#ffb644', 0.34);
        fighter(root.x, root.y, root.k * 1.11, facing, p.phase, 'hero', {
          walk: p.walk,
          pair: projectPair(p, root.x, root.y, root.k * 1.11, facing),
          marker: g.paper,
          cloak,
          sweep: turning ? paperSweep(p, root, facing) : p.silk ? boundCloak(p, root, facing) : null,
          transfer: tech?.transfer
            ? Seize.ends(
                Ink3.frame(Ink3.I, [p.x, p.form.z, p.y], PI / 2 - p.heading, 0, 0, 1.08),
                tech.transfer,
              ).map(([x, z, y]) => {
                const q = project(x, y, z),
                  k = root.k * 1.11;
                return [((q.x - root.x) * facing) / k, (q.y - root.y) / k];
              })
            : null,
          paper: g.paper ? '#fcfdf8' : cream,
          swing,
          time: t,
          blank: false,
          spin: Quill.spinOf(p),
          acro: p.acro,
          recoil: Technique.stagger(p),
          tech,
          arm: p.weapon,
          ext: Arms.deploy(p),
          jump: p.form.air,
          form: p.form,
        });
        break;
      }
      case 'buddy': {
        const pet = g.party?.find((s) => s.buddy === o)?.pet ?? g.pet;
        const b = screenPoint(o, o.z + (pet === 2 ? 4 : 0));
        if (b.den > 24) {
          const k = b.k * Companions.size(g) * 1.14;
          for (const m of marks) {
            const overlap = hypot(m.x - b.x, m.y - b.y + 22 * k) / (18 * m.k + 26 * k);
            c.globalAlpha = min(c.globalAlpha, 0.13 + 0.87 * smooth(0.55, 1.24, overlap));
          }
          spirit(b.x, b.y, k, o.face, t, pet, g.tier, min(1, o.power), o.pose);
        }
        break;
      }
      case 'enemy':
        drawEnemy(o);
        break;
      case 'shot':
        drawShot(o);
        break;
      case 'orbit': {
        const b = screenPoint(o, 38);
        c.translate(b.x, b.y);
        c.rotate(o.dir - eye.yaw + 1);
        c.scale(b.k, b.k);
        path('M-22 -14 Q14 -16 21 1 Q8 15 -16 13 Q14 4 -22 -14Z', ink, scarlet, 2);
        break;
      }
    }
    c.restore();
  }
  for (let o of g.fx) if (o.type !== 'step' && o.type !== 'ghost') drawParticle(o);
  flightInk(g);
}
// Keep a short history in world coordinates. The stroke follows the actual
// interrupted or redirected path, and stays attached as the camera swings.
function flightInk(g) {
  if (g.relay) relayInk(g);
  else g.relayInk = null;
  const reveal = !g.won && !localRelay(g) && localReveal(g);
  if (reveal) revealInk(g, reveal);
  if (g.party) {
    for (const s of g.party) if (s.p.acro) drawFlight(s.p);
  } else if (g.p.acro) drawFlight(g.p);
  function drawFlight(p) {
    const a = p.acro,
      flip = a.kind === 'flip',
      t = a.t;
    if (a.kind === 'base' || t < (flip ? 0.09 : 0.26)) return;
    const ids = (g.airInk ??= []),
      id = p.pid || 0;
    if (!ids[id] || ids[id].last > t || ids[id].kind !== a.kind || ids[id].round !== g.round)
      ids[id] = { kind: a.kind, round: g.round, path: [], last: -1 };
    const trail = ids[id];
    trail.last = t;
    if (!flip && t < 0.68) {
      const plant = t <= 0.4 ? Acro.support(a, t) : a.pivot;
      launchSparks(plant, t, a.dir);
    }
    if (!flip && t < 0.4) return;
    const path = trail.path,
      turn = flip ? p.form.turn : 0,
      life = flip ? 0.172 : 0.24,
      end = flip ? 0.73 : 0.99;
    if (t < end && (!path.length || t - path[path.length - 1].t > 0.009)) {
      const point = at(p, a.dir, -29 * sin(turn));
      path.push({ ...point, t, z: p.form.z + 31 - 29 * cos(turn) });
    }
    while (path.length && t - path[0].t > life) path.shift();
    const stroke = flip ? scarlet : '#ffb221';
    c.save();
    let prev;
    for (const sample of path) {
      const q = screenPoint(sample, sample.z),
        u = clamp((t - sample.t) / life);
      q.lift = 8 * sin(u * PI) * q.k;
      if (prev && prev.den > 60 && q.den > 60 && visible(q, 110)) {
        const w = min(4, q.k) * (1 - u);
        c.globalAlpha = (flip ? 0.63 : 0.88) * (1 - u * u) * (1 - smooth(end - 0.03, end + 0.12, t));
        const points = [prev.x, prev.y, q.x, q.y];
        line(points, stroke, (flip ? 2.35 : 3.6) * w);
        line(points, cream, w * 1.2);
        if (!flip) line([prev.x, prev.y + prev.lift, q.x, q.y + q.lift], ink, w * 0.87);
      }
      prev = q;
    }
    c.restore();
  }
}
// Follow the leading foot on each ascent, then the target's back as it falls.
// Keep samples in world space so the old stroke stays put through the handoff.
function relayInk(g) {
  const r = g.relay,
    t = g.time,
    phase = r.stage;
  if (g.relayInk?.started !== r.started || g.relayInk?.uid !== r.uid || g.relayInk?.round !== g.round)
    g.relayInk = { started: r.started, uid: r.uid, round: g.round, strokes: [] };
  const paths = g.relayInk.strokes;
  if (phase !== 'land') {
    const down = phase === 'fall',
      id = phase === 'air' ? r.assist : phase === 'smash' ? r.finisher : null,
      o = id == null ? r : g.party?.find((s) => s.id === id)?.p;
    if (o) {
      const z = down ? r.z + 48 : o === r ? r.z + 7 : o.form.z + 4;
      let path = paths[paths.length - 1];
      if (path?.phase !== phase) {
        path = { phase, down, col: down ? scarlet : phase === 'air' ? '#1fcabb' : '#ffae17', points: [] };
        paths.push(path);
      }
      const points = path.points,
        last = points[points.length - 1];
      if (!last || t - last.t >= 0.008) points.push({ x: o.x, y: o.y, z, t });
    }
  }
  c.save();
  for (const path of paths) {
    const { points, down, col } = path,
      life = down ? 0.175 : 0.218;
    while (points.length && t - points[0].t > life) points.shift();
    let prev;
    for (const sample of points) {
      const q = screenPoint(sample, sample.z),
        u = clamp(1 - (t - sample.t) / life),
        k = min(3.8, q.k);
      if (prev && prev.den > 42 && q.den > 42 && visible(q, 150)) {
        const dx = q.x - prev.x,
          dy = q.y - prev.y,
          len = hypot(dx, dy);
        if (len > 0.12 && len < k * 86) {
          const w = (down ? 8 : 4.5) * k * u,
            j = ((down ? 14 : 9) * k * sin(u * PI)) / len;
          c.globalAlpha = 0.87 * u * smooth(6, 36, sample.z);
          line([prev.x, prev.y, q.x, q.y], col, w);
          line([prev.x, prev.y, q.x, q.y], cream, 0.37 * w);
          line([prev.x + j * dy, prev.y - j * dx, q.x + j * dy, q.y - j * dx], ink, 0.21 * w);
        }
      }
      prev = q;
    }
  }
  c.restore();
}
// Leave the guard and the actual weapon contact clear. Brush the silhouette
// from the outside; on a pet ultimate the moving companion gets its own rim.
function revealInk(g, a) {
  const t = clamp((g.time - a.since) / revealLength[a.kind]),
    ult = a.kind === 'ultimate',
    block = a.kind === 'guard',
    col = ult ? pets[g.pet].color : block ? '#18c4b9' : a.kind === 'counter' ? scarlet : '#ffb01b',
    fade = smooth(0, 0.095, t) * (1 - smooth(0.29, 0.87, t)),
    hero = screenPoint(g.p, g.p.form.z + 38);
  if (!fade || !visible(hero, 80)) return;
  const sign = cos(a.dir - eye.yaw) < 0 ? -1 : 1;
  function rim(q, size, side) {
    if (q.den < 50 || !visible(q, size)) return;
    const radius = size * min(q.k, 4.6) * (0.91 + 0.19 * t),
      start = PI * (0.48 + t * 0.27),
      span = PI * (block ? 0.6 : 0.86) * smooth(0, 0.24, t);
    c.save();
    c.translate(q.x, q.y);
    c.scale(side * radius, radius);
    c.globalAlpha *= fade * (block ? 0.58 : 0.86);
    const edge = [],
      body = [];
    for (let i = 0; i <= 29; i++) {
      const u = i / 29,
        th = start + span * u,
        r = 1 + 0.12 * u + sin(i * 2.6) * 0.007,
        width = (0.014 + 0.057 * sin(u * PI)) * (1 - u);
      edge.push(cos(th) * r, sin(th) * r);
      body.unshift(cos(th) * (r - width), sin(th) * (r - width));
      if (i % 4 === 0) disc(cos(th) * (r + 0.09), sin(th) * (r + 0.09), 0.02, i % 3 ? col : ink);
    }
    shape([...edge, ...body], col);
    line(edge, cream, 0.009);
    c.restore();
  }
  rim(hero, 52, sign);
  if (ult) rim(screenPoint(g.buddy, g.buddy.z + 19), 38 * Companions.size(g), -sign);
}
// A gold pressure ring lands on the support. Shed the flecks at takeoff,
// leaving the point of contact readable through the pause.
function launchSparks(foot, t, dir) {
  const q = screenPoint(foot, foot.z);
  if (q.den < 70 || !visible(q, 63)) return;
  const press = smooth(0.26, 0.306, t),
    u = clamp((t - 0.4) / 0.28),
    power = press * (1 - u) ** 2,
    r = 8 + press * 9 + 47 * (1 - (1 - u) ** 2);
  c.save();
  c.globalAlpha = power;
  groundArc(foot, r, '#ffaf19', 1.7 * q.k, dir + 6, dir + 0.31, foot.z);
  groundArc(foot, r - 2, '#fffee2', q.k, dir + 5.52, dir + 0.68, foot.z);
  flare(q.x, q.y, (5 + 5 * sin(PI * u)) * q.k, '#ffbe26');
  for (let j = 0; j < 13; j++) {
    const theta = dir + j * 2.4,
      h = (19 + 27 * sin(j * 3.21)) * u - 23 * u * u,
      w = r * (0.72 + 0.46 * sin(j * 39)),
      a = screenPoint(at(foot, theta, w), foot.z + h),
      b = screenPoint(at(foot, theta, w + 4 + u * 11), foot.z + h + 4);
    if (a.den > 28 && b.den > 28) line([a.x, a.y, b.x, b.y], j % 3 ? '#ffcf45' : ink, q.k * 1.04);
  }
  c.restore();
}
function navigation() {
  const g = G,
    p = g.p;
  for (let s of g.boss ? [g.boss] : g.seals) {
    if (s.done || s === g.here || g.won || (g.here && !g.boss)) continue;
    let d = dist(s, p),
      a = angle(p, s) - eye.yaw;
    let b = screenPoint(s, 100);
    if (visible(b, 0) && b.y > 105 && b.y < H - 40 && (d < 800 || (eye.v > 0.75 && d < 1330))) continue;
    const small = W < H,
      rx = g.paper ? eye.rect.w / 2 - 46 : W * 0.5 - (small ? 50 : 72),
      ry = g.paper ? eye.rect.h / 2 - 54 : H * 0.5 - (small ? 220 : 118);
    const u = cos(a),
      v = sin(a),
      r = min(rx / max(0.001, abs(u)), ry / max(0.001, abs(v)));
    const x = W / 2 + u * r,
      y = g.paper
        ? eye.rect.t + eye.rect.h / 2 + v * r
        : H / 2 + v * r + (v < -0.75 && abs(u * r) < 142 ? (small ? 80 : 33) : 0);
    const col = s.col || scarlet;
    c.save();
    c.translate(x, y);
    c.scale(small ? 1.2 : 1, small ? 1.2 : 1);
    c.save();
    c.rotate(a);
    const m = sin(g.time * 4) * 2;
    shape([22 + m, -7, 32 + m, 0, 22 + m, 7, 25 + m, 0], col, cream, 1.8);
    c.restore();
    disc(0, 0, 18, cream, col, 2.2);
    label(s.icon || '∞', 0, 0, 25, col);
    label(Math.ceil(d / 30) + ' m', 0, 31, 15, ink, cream);
    c.restore();
  }
  if (g.waypoint) {
    let a = screenPoint(g.waypoint, 1);
    groundArc(g.waypoint, 40, scarlet, 2.5);
    if (visible(a)) label('◆', a.x, a.y - 37, 20, scarlet, cream);
  }
  if (eye.v > 0.85) {
    for (const f of g.foes) {
      let d = dist(p, f);
      if (d > 220 || visible(screenPoint(f, 38), 5)) continue;
      const a = angle(p, f) - eye.yaw;
      c.save();
      c.translate(W / 2, H / 2);
      c.rotate(a);
      c.globalAlpha = clamp(1.32 - d / 190);
      shape([95, -7, 114, 0, 95, 7, 100, 0], scarlet, cream, 1.4);
      c.restore();
    }
  }
  if (stick) {
    disc(stick.x, stick.y, 51, '#fff2d388', ink, 2.3);
    disc(stick.x + stick.u * 37, stick.y + stick.v * 37, 19, '#26221fcb', cream, 2);
  }
}
function playFrame() {
  const g = G;
  if (g.paper) {
    Doodle.draw(g);
    Doodle.wipe(g);
    return;
  }
  frameCamera();
  const contact = Technique.reaction(g, eye.yaw);
  const ensemble = g.take?.principals ? g.take.weight * eye.v : 0;
  const bank = (g.p.form.bank * 0.104 + (contact?.bank || 0)) * eye.v * (1 - 0.83 * ensemble);
  if (bank) {
    c.save();
    c.translate(W / 2, H / 2);
    c.rotate(bank);
    const scale = 1 + abs(sin(bank)) * max(W / H, H / W);
    c.scale(scale, scale);
    c.translate(-W / 2, -H / 2);
  }
  backgroundWorld();
  if (Ink3.enabled) {
    drawColumns(g);
    battleFigures();
    flightInk(g);
  } else {
    drawActors();
    Duel.overlay(g);
  }
  Net.labels(g);
  Realms.weather(g.time);
  if (g.time - g.shift < 0.37) {
    c.save();
    c.globalAlpha = 0.55 * (1 - smooth(0, 0.37, g.time - g.shift));
    c.fillStyle = Realms.current().fog;
    c.fillRect(0, 0, W, H);
    c.restore();
  }
  const radius = hypot(W, H) * 0.55;
  const vg = c.createRadialGradient(W / 2, H / 2, min(H, W) * 0.3, W / 2, H / 2, radius);
  vg.addColorStop(0, '#2d1d0600');
  vg.addColorStop(1, g.flash > 0 ? 'rgba(185,24,0,' + g.flash * 1.9 + ')' : '#411c031b');
  c.fillStyle = vg;
  c.fillRect(0, 0, W, H);
  if (g.p.dash > 0 || g.slow > 0.1) {
    c.save();
    c.globalAlpha *= 1 - 0.52 * ensemble;
    c.translate(W / 2, H / 2);
    c.scale(W / 2, H / 2);
    for (let j = 0; j < 82; j++) {
      let a = j * 2.399,
        k = 0.85 + 0.13 * sin(j * 49 + g.time * 24);
      shape(
        [
          cos(a) * k,
          sin(a) * k,
          cos(a - 0.005) * 1.62,
          sin(a - 0.005) * 1.62,
          cos(a + 0.005) * 1.6,
          sin(a + 0.005) * 1.6,
        ],
        j % 3 ? '#2919098e' : '#fdf6e4bd',
      );
    }
    c.restore();
  }
  if (bank) c.restore();
  if (!g.won) navigation();
  cinematicEffects();
  Doodle.wipe(g);
}

function bossAura(f, x, y, k) {
  const t = G.time;
  c.save();
  c.translate(x, y - 40 * k);
  c.scale(k, k);
  if (f.enraged || f.ward > 0) {
    glow(0, 0, 74, scarlet, 0.52);
    c.rotate(-t * 0.55);
    disc(0, 0, 46, '#a6170915', scarlet, 0.72);
    for (let i = 0; i < 12; i++) {
      c.rotate(PI / 6);
      shape([0, 37, 2, 46, 0, 60 + 6 * sin(i * 24 + t * 5), -2, 44], i % 2 ? ink : scarlet);
      line([6, 44, 11, 43], ink, 0.9);
    }
  }
  if (f.ward > 0) {
    disc(0, 0, 61, '#a70c0918', scarlet, 1.5);
    disc(0, 0, 64, '#ffe05910', cream, 0.7);
  }
  c.restore();
}
function cinematicEffects() {
  const g = G,
    b = g.buddy,
    t = g.time,
    featured = g.take?.principals || localRelay(g) || localReveal(g);
  if (b.power > 0.25) {
    let fade = smooth(0.26, 1, b.power),
      col = pets[g.pet].color,
      phase = (1.7 - b.power) / 1.45;
    c.save();
    c.globalAlpha = fade * (featured ? 0.42 : 1);
    const q = screenPoint(g.p);
    const x = clamp(q.x, W * 0.22, W * 0.78),
      y = clamp(q.y, H * 0.4, H * 0.66);
    for (let j = 0; j < 20; j++) {
      let a = j * 2.399 + phase * 4.1,
        r = (0.13 + (j % 4) * 0.04 + phase * 0.67) * H;
      const pt = (m) => [x + cos(a + m) * r * (1 + m * 0.45), y + sin(a + m) * r * 0.59 * (1 + m * 0.6)];
      const tip = pt(0),
        p1 = pt(-0.07),
        p2 = pt(-0.19);
      shape([...tip, ...p1, ...p2, p1[0] + cos(a) * 8, p1[1] + sin(a) * 8], j % 3 ? col : ink);
      flare(tip[0], tip[1], 6 + 3 * cos(t * 13 + j), col);
    }
    c.restore();
  }
  if (g.impact > 0) {
    c.save();
    c.globalAlpha = min(featured ? 0.23 : 0.7, g.impact * 4.1);
    c.translate(W / 2, H * 0.5);
    c.rotate(-0.27);
    const radius = hypot(W, H);
    for (let i = 0; i < 23; i++) {
      const a = i * 0.76,
        r = (sin(i * 38 + 6) * 0.06 + 0.27) * H;
      shape(
        [
          cos(a) * r,
          sin(a) * r,
          cos(a - 0.054) * radius,
          sin(a - 0.054) * radius,
          cos(a + 0.043) * radius,
          sin(a + 0.043) * radius,
        ],
        i % 3 === 2 ? scarlet : ink,
      );
    }
    shape([-radius, 0, 0, -19, radius, 6, 0, 12], cream);
    line([-radius, 22, radius, -11], scarlet, 3.8);
    c.restore();
  }
  if (g.won) {
    const k = 1 - clamp(g.finishTime / 1.24),
      fill = smooth(0.08, 0.71, k);
    c.save();
    c.globalAlpha = fill;
    c.fillStyle = ink;
    c.fillRect(0, 0, W, H * 0.073);
    c.fillRect(0, H * 0.927, W, H * 0.074);
    c.translate(W / 2, H / 2);
    c.rotate(-0.09);
    disc(0, 0, 66 * fill, scarlet);
    label('破', 0, 1, 96, cream, ink, '"Songti SC","SimSun",serif');
    c.restore();
  }
}
