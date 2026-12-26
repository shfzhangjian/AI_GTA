// The photo's tall stick figure becomes a 73-unit articulated ink fighter.
// Bones use local Y along their length. +Z is the nose / foot direction.
const Rigs = (() => {
  const { A, D, M, blend, pt, frame, along, bend, emit, ball, solid, stick, I, X, Y, Z, zero } = Ink3;
  const soot = 0x201e26,
    black = 0x141219,
    ivory = 0xfff4dc,
    vermilion = 0xfc3118,
    blood = 0xa61410,
    brass = 0xffb736,
    cyan = 0x00c9be,
    peacock = 0x09414a;
  function fadeColor(a, b, t) {
    let v = 0;
    for (let s of [0, 8, 16]) v += round(mix((a >> s) & 255, (b >> s) & 255, t)) << s;
    return v;
  }
  function bead(f, p, r, col, mat = 0, edge = 0.08) {
    ball(f, p, [r, r, r], col, mat, edge, null, 'pearl');
  }
  function band(f, a, b, u, r, h, col, mat = 1) {
    let mid = blend(a, b, u),
      d = M(Ink3.unit(D(b, a)), h * 0.5);
    stick(f, D(mid, d), A(mid, d), r, col, mat, 0.08);
  }
  function brush(f, detail = true, t = 0, key = 'avatar', moving = false, spinning = false) {
    const stem = (x, y, r, col, mat = 0) => stick(f, [0, x, 0], [0, y, 0], r, col, mat, 0.08);
    // One rigid lacquer shaft, bronze counterweight, bound grip and ferrule.
    stem(-28, 22, 1.86, 0x83290e, 3);
    stem(-27, -20, 1.98, black);
    stem(-20.2, -19.3, 2.06, brass, 1);
    stem(-8, 8, 2.01, soot);
    stem(-8.5, -7.7, 2.15, brass, 1);
    stem(7.5, 8.66, 2.16, brass, 1);
    stem(17.24, 20.2, 2.7, black);
    stem(17, 17.86, 2.82, brass, 1);
    stem(18.8, 33, 3.69, black);
    stem(23.1, 29.75, 3.74, 0x6d140e, 3);
    for (let u of [19, 22.1, 29.67, 32.2]) stem(u, u + 0.94, 3.9, brass, 1);
    stem(-29, -26, 2.18, brass, 1);
    bead(f, [0, -29, 0], 2.02, blood);
    if (detail) {
      for (let u of [-25.25, -22.22, 9.62, 15.7, 20.7, 31.32])
        stem(u, u + 0.36, u < 17 ? 2.05 : 3.82, brass, 1);
      for (let i = 0; i < 6; i++) {
        const sleeve = frame(f, [0, 26.35, 0], (TAU * i) / 6);
        solid(sleeve, 'box', [0, 0, 3.74], [1.32, 1.32, 0.15], brass, 1, 0.025, [0, 0, PI / 4]);
        solid(sleeve, 'box', [0, 0, 3.9], [0.58, 0.58, 0.12], black, 0, 0, [0, 0, PI / 4]);
      }
      for (let i = -3; i <= 3; i++)
        stick(f, [-0.12, i * 2.03 - 0.47, 0], [0.12, i * 2.03 + 0.47, 0], 2.055, 0x393238, 0, 0.03);
    }
    solid(f, 'tuft', [0, 33, 0], [1, 1, 1], ivory, 8, 0.135);
    return Quill.advance(f, t, key, moving, spinning);
  }
  function grip(f, detail = false, scale = 1, spin = Quill.spinCurve(0)) {
    const { weight: w, roll: r, theta } = spin;
    const h = frame(f, zero, 0, 0, 0, scale);
    ball(h, [0, 0, -1.77], [4.11, 5.22, 2.41], soot);
    // The index and middle fingers guide the moving fulcrum, while the
    // other two curl back. Only the shaft passes around the thumb.
    for (let i = 0; i < 4; i++) {
      const open = smooth(0, 0.97, w * (1 + 0.11 * cos(theta - i * 0.62)));
      const y = (i - 1.5) * (2.13 + 0.69 * open) + r * (i - 1.5) * 0.38;
      const size = i === 0 ? 0.81 : 1;
      const base = [-2.58, y, 0.15];
      const joint = [-1.26 - open * 1.56, y + 0.05, 1.48 + open * (i > 1 ? 0.82 : -0.66)];
      const tip = [
        1.32 - open * (i > 1 ? 3.27 : 4.87),
        y + 0.1 + open * (i - 1.55) * 0.57,
        1.78 + open * (i > 1 ? 2.47 : -0.8),
      ];
      const glove = i === 3 ? 0x373039 : 0x282631;
      stick(h, base, joint, 1.27 * size, glove, 0, 0.06, 'rod');
      stick(h, joint, tip, 1.15 * size, glove, 0, 0.06, 'rod');
      bead(h, tip, 1.16 * size, glove);
      if (detail) ball(h, A(joint, [0.04, 0.18, 1.04 * size]), [0.81, 0.52, 0.22], 0x675550, 0, 0.02);
    }
    const knuckle = [3.52 + 0.52 * r, -0.16, 1.65 + 0.6 * w];
    const contact = [1.7 + 0.8 * r, 2.42 - 1.32 * w, 2.53 + 2.08 * w];
    stick(h, [2.6, -2.4, -1.38], knuckle, 1.79, soot, 0, 0.08, 'rod');
    stick(h, knuckle, contact, 1.52, soot, 0, 0.1, 'rod');
    bead(h, contact, 1.5, soot);
    if (detail) band(h, knuckle, contact, 0.19, 1.57, 0.63, brass);
  }
  function fabric(f, at, t, k, scale = 1, len = 50, col = vermilion, wind = 0) {
    let q = at;
    for (let i = 1; i <= 12; i++) {
      let u = i / 12,
        j = k ? 1 : -1,
        s = sin(u * 7 - t * 6.2 + k * 1.45);
      let p = A(at, [
        (0.61 + j * 0.24) * len * u + u * 6 * sin(u * 4 - t * 3 + k),
        (s * 5 + u * 7 + (k ? 3 : -5) + wind * 11) * u * scale,
        -len * u * (0.88 + wind * 0.15),
      ]);
      let b = along(f, q, p, Y),
        width = (1 - u ** 4 * 0.91) * scale * (k ? 2.95 : 3.84);
      // Interleaved pieces overlap at joints while the delayed wave travels to the tip.
      const h = hypot(...D(p, q));
      emit('box', [b[0], b[1], b[2], pt(f, blend(p, q, 0.5))], [width, h * 0.57, 0.5 * scale], col, 5, 0.15);
      if (!k)
        stick(
          f,
          A(q, [0, -width * 0.61, 0.47]),
          A(p, [0, -width * 0.61, 0.47]),
          0.27 * scale,
          0xff8c37,
          1,
          0,
        );
      q = p;
    }
  }
  function fighter3(f, pose = {}) {
    const form = pose.form,
      tuck = form?.tuck || 0;
    const drape = pose.cloak ? [] : null;
    const obstacles = drape || (pose.spin || pose.form?.caught ? [] : null);
    if (pose.tech?.spinYaw) f = frame(f, zero, pose.tech.spinYaw);
    let resolveFloor = null,
      shoulderTilt = 0;
    const height = f[3][1];
    if (tuck > 0) {
      if (form.turn >= 0) resolveFloor = Ink3.support();
      shoulderTilt = 0.78 * tuck * sin(form.turn * 0.5);
      f = Martial.pivot(f, form);
    }
    const {
      kind = 'hero',
      t = 0,
      phase = 0,
      walk = 0,
      swing = 0,
      spin = 0,
      stream = 'avatar',
      hit = 0,
      pull = 0,
      jump = 0,
      crouch = 0,
      turn = 0,
      glance = 0,
      open = 1,
      draw = 1,
      air = 0,
      lean = 0,
      side = 0,
      cast = 0,
      free = 0,
      move = 0,
      blink = 0,
      tilt = 0,
    } = pose;
    const hero = kind === 'hero',
      lord = kind === 'boss',
      archer = kind === 'archer',
      brute = kind === 'brute' || kind === 'guard',
      big = brute || lord,
      slim = kind === 'runner',
      cold = pose.cold,
      thick = big ? 3.66 : hero ? 2.83 : slim ? 1.96 : 2.34;
    const forged = typeof Forge !== 'undefined' && stream !== 'film' && Forge.active();
    const metal = (hero || (archer && stream === 'gallery')) && forged;
    const enamel = pose.scarf?.[0] ?? vermilion;
    const col = cold ? 0x238c9f : hit > 0.53 ? 0xc33419 : lord ? 0x17121e : soot,
      accent = cold ? 0x9ffaff : lord ? 0xff4819 : vermilion;
    const whirl = Quill.poseSpin(spin, form, pose.arm),
      wh = whirl.weight,
      moveSet = pose.tech || null,
      wt = moveSet?.weight || 0,
      // Stop feeding idle spin back into an already constrained shaft.
      handWt = moveSet?.captured ? 1 : wt,
      cut = Quill.cut(moveSet ? 0 : swing);
    const stroke = cut.snap,
      back = cut.wind;
    let weight = crouch * (1 - tuck) + cast * 0.51 + 0.94 * tuck,
      wind = walk * 0.53 + jump * 0.88 + stroke * 0.6,
      attack = stroke + cast * 0.72;
    let twist = turn + 0.21 * sin(phase) * walk + cut.hips - 0.24 * wh + pull * 0.48;
    let hipY =
      29.6 +
      (abs(sin(phase)) * 3.7 - 2.7) * walk +
      sin(3.36 * t) * 0.65 * open -
      weight * 10.1 -
      attack * 3.7 +
      air * 2;
    let hip = [side + sin(phase) * 0.87 * walk, hipY, -weight * 2 + attack * 2.66];
    if (moveSet) {
      hip = blend(hip, moveSet.hip, wt);
      twist = mix(twist, moveSet.twist, wt);
      wind += wt * 0.68;
    }
    const bendSpine = mix(
      0.046 * open +
        0.25 * walk +
        0.32 * jump +
        0.19 * weight +
        0.21 * attack -
        hit * 0.42 +
        lean +
        0.97 * tuck,
      moveSet?.lean || 0,
      wt,
    );
    const bank = mix(-side * 0.024 + 0.07 * sin(phase) * walk, moveSet?.bank || 0, wt);
    const spine = frame(f, hip, twist, bendSpine, bank);
    const torso = frame(I, hip, twist, bendSpine, bank);
    const weapon = moveSet && hero ? Technique.weapon(moveSet, max(0, height)) : null;
    const neck = pt(spine, [0, 17.85, 0]);
    for (const k of [-1, 1]) {
      let step = phase + (k === 1 ? 0 : PI),
        u = sin(step),
        rise = max(0, cos(step)),
        stance = k * (12.3 + weight * 4 + attack * 3.6);
      let stepZ = mix(k * 5.4 * open, 14.5 * u, walk),
        stepX = mix(stance, k * 5.3, walk);
      let ft = [
        stepX + sin(move) * stepZ,
        2.55 + rise ** 1.65 * 12.5 * walk,
        stepZ * cos(move) + k * attack * 8,
      ];
      ft = blend(ft, [k * 10, k > 0 ? 16 : 9, k > 0 ? 9 : -20], jump);
      ft = blend(ft, [k * 7.35, k === -1 ? 16 : 12, k === -1 ? 14 : 9], tuck);
      const base = A(hip, [k * 2.72, 0, -k * twist * 2]);
      let footAngle = k * 0.25,
        footLift = rise * walk * 0.56;
      let pole = [k * 0.39 + sin(move) * 0.63, 0.065, 0.9];
      if (moveSet?.feet) {
        ft = blend(ft, moveSet.feet[k === 1 ? 1 : 0], wt);
        footAngle *= 1 - wt;
        pole = blend(pole, moveSet.knees?.[k === 1 ? 1 : 0] || [k * 0.35, 0.16, 1], wt);
      } else if (moveSet?.leg) {
        const step = Technique.legs(moveSet, k, hip, jump);
        ft = blend(ft, step.toe, wt);
        const attackFoot = k === moveSet.s;
        footAngle = mix(footAngle, step.angle, wt);
        footLift = mix(footLift, step.pitch, wt);
        pole = blend(pole, attackFoot ? [k * 0.33, 1, 0.47] : [k * 0.72, 0.07, 1], wt);
      } else if (moveSet) {
        ft[0] += k * moveSet.step * 0.35 * wt;
        ft[2] += (k === moveSet.s ? 1.13 : -0.5) * moveSet.step * wt * moveSet.drive;
      }
      if (metal && !tuck && !(moveSet?.leg && k === moveSet.s) && !pose.acro)
        ft = Forge.foot(f, stream, k, t, step, walk * (1 - wt) * (1 - jump), base, ft, footLift);
      let [knee, toe] = bend(base, ft, pole, 15.9, 15.36);
      knee = blend(blend(base, toe, 0.49), knee, open);
      if (obstacles) obstacles.push([pt(f, base), pt(f, knee), 4.35], [pt(f, knee), pt(f, toe), 4.6]);
      if (metal) {
        Forge.limb(f, k, false, base, knee, toe, enamel);
        Forge.boot(frame(f, toe, footAngle, footLift), k, enamel, footLift);
        continue;
      }
      if (lord && forged) Forge.hinge(f, base, knee, toe, k, accent);
      stick(f, base, knee, thick, col, 0, 0.24, 'rod');
      stick(f, knee, toe, thick * 0.84, col, 0, 0.2);
      bead(f, knee, thick * 0.89, col);
      if (hero || big) {
        band(f, knee, toe, 0.78, thick * 1.01, 4.3, col, 0);
        if (hero) band(f, knee, toe, 0.59, thick * 1.035, 1.1, accent, 0);
        const shoe = frame(f, toe, footAngle, footLift, 0);
        ball(shoe, [k * 0.36, -0.3, 1.5], [3.47, 2.45, 5.98], col, 0, 0.22);
        ball(shoe, [k * 0.36, -1.96, 1.48], [3.58, 0.77, 5.84], black, 0, 0.07);
        if (hero) ball(shoe, [k * 0.36, -1.54, 2.3], [3.63, 0.41, 5.6], vermilion, 0, 0.04);
      } else {
        const shoe = frame(f, toe, footAngle, footLift);
        ball(shoe, [0, -0.17, 1.4], [2.79, 2.36, 5.16], col);
        ball(shoe, [0, -1.89, 1.65], [2.85, 0.7, 4.92], black);
      }
    }
    if (metal) Forge.body(spine, enamel);
    else {
      stick(spine, [0, -1, 0], [0, 19, 0], thick * 1.29, col, 0, 0.27, 'shaft');
      if (big || hero) {
        ball(spine, [0, 10, 0], [big ? 8.43 : 5.22, 10.5, 4.52], col);
        stick(spine, [0, -1, 0], [0, 3, 0], big ? 7.21 : 5.5, hero ? 0x54232a : accent, 0, 0.15);
        solid(spine, 'box', [0, 1, big ? 7 : 5.45], [1.84, 1.8, 0.6], brass, 1, 0.08, [0, 0, PI / 4]);
        if (hero)
          for (let k of [-1, 1])
            stick(spine, [k * 4, 16, 3.2], [-k * 2, 6, 4.1], 0.53, k > 0 ? blood : brass, 1, 0.08);
      }
    }
    let nib = null,
      nock = null,
      palm = null,
      gripOnPole = !!moveSet?.heldBoth;
    for (let k of [-1, 1]) {
      let localBase = pt(torso, [k * (big ? 6.31 : 3.31) * open, 15, 0]);
      let fore = sin(phase) * -k * walk,
        hand = A(localBase, [k * (7.5 + 3 * walk), -17.25 + 6 * walk + fore * 4, open * 6 + fore * 15]);
      if (hero && k === -1) {
        hand = blend(
          hand,
          A(localBase, [
            -10 - 5 * jump + 14 * stroke,
            -11 + 7 * jump + 7 * back + 14 * cast,
            8 + 10 * stroke - 13 * back + 15 * attack + 5 * jump,
          ]),
          open,
        );
        hand = blend(hand, A(localBase, [-11 + whirl.roll * 1.47, 8.8 + 1.32 * cos(whirl.theta), 18.33]), wh);
        hand = blend(hand, A(localBase, [-14, 1.4, 9.6]), tuck);
      } else if (hero) {
        hand = blend(hand, A(localBase, [16, -5, -12]), max(jump, stroke));
        hand = blend(hand, A(localBase, [13, 11, 13]), tuck);
        if (tuck) {
          // Plant the free palm under the lifted shoulder in local space.
          const down = f.slice(0, 3).map((axis) => -axis[1] / hypot(...axis));
          hand = blend(hand, A(localBase, M(down, 23.94)), form.plant);
        }
        hand = blend(hand, A(localBase, [11, 4, 16]), free);
      } else if (archer) {
        hand = A(localBase, k > 0 ? [2, 0, 22] : [6.5, 1, 11 - 10 * pull]);
      } else if (big) {
        hand = A(localBase, [k * (13 + 7 * pull), -10 + 23 * pull + 15 * cast, 9 + 6 * cast]);
      } else {
        hand = A(hand, [k * cast * 2, cast * 15, cast * 16]);
      }
      if (hero && k < 0 && pose.arm && !moveSet && !wh && !tuck && !swing && !cast)
        hand = A(localBase, [-12, -6, 11]);
      if (moveSet) hand = blend(hand, A(localBase, k === -1 ? moveSet.wrist : moveSet.guard), handWt);
      if (
        hero &&
        k === 1 &&
        [1, 2].includes(pose.arm) &&
        weapon &&
        moveSet && !moveSet.paired &&
        !moveSet.leg &&
        moveSet.kind !== 'block' &&
        moveSet.kind !== 'silk' &&
        moveSet.kind !== 'mantle'
      ) {
        // Keep the support hand on the same side of the gripping hand while
        // the spear shoots forward. The staff is steered on its front half.
        const dir = Ink3.unit(D(weapon.tip, weapon.wrist));
        const projection = Ink3.dot(D(localBase, weapon.wrist), dir);
        const offset = pose.arm === 2 ? clamp(projection, -20, -8) : clamp(projection, 9, 18);
        const point =
          (moveSet.gripSpan && Armed.support(moveSet, weapon, localBase)) || A(weapon.wrist, M(dir, offset));
        const distance = hypot(...D(point, localBase));
        gripOnPole = distance <= 23.7;
        hand = blend(hand, point, handWt * (1 - smooth(23.5, 30, distance)));
      }
      if (open < 1) hand = blend([k * 12, 32, 0], hand, open);
      const deltoid = pose.acro?.kind === 'base' && !pose.acro.pole && k === 1;
      const elbowPole =
        moveSet?.elbows?.[k === 1 ? 1 : 0] ||
        (deltoid ? blend([0.54, -0.8, -1], [1, 0.06, -0.13], wt) : [k * 0.54, -0.8, -1]);
      let [elbow, wrist] = bend(localBase, hand, elbowPole, 12.35, 11.62);
      if (metal) [localBase, elbow] = Forge.shoulder(torso, k, localBase, wrist, elbowPole);
      if (lord && k === -1) palm = wrist;
      elbow = blend(blend(localBase, wrist, 0.5), elbow, open);
      if (obstacles) obstacles.push([pt(f, localBase), pt(f, elbow), 4], [pt(f, elbow), pt(f, wrist), 4.36]);
      if (metal) Forge.limb(f, k, true, localBase, elbow, wrist, enamel);
      else {
        if (lord && forged) Forge.hinge(f, localBase, elbow, wrist, k, accent);
        stick(f, localBase, elbow, thick, col, 0, 0.16, 'rod');
        stick(f, elbow, wrist, thick * 0.88, col, 0, 0.18);
        bead(f, elbow, thick * 0.91, col);
        bead(f, localBase, thick * (big ? 1.73 : 1), col);
        if (deltoid && wt > 0.01) band(f, localBase, elbow, 0.74, thick + wt * 0.29, 3.2 * wt, brass, 1);
        if (big || hero) {
          band(f, elbow, wrist, 0.67, thick * 1.2, 5.01, hero ? 0x352c32 : 0x51434a, 0);
          band(f, elbow, wrist, 0.84, thick * 1.25, 1.37, hero ? vermilion : brass, 0);
          band(f, elbow, wrist, 0.45, thick * 1.27, 0.78, brass);
        }
      }
      if (hero && k < 0 && moveSet?.loose) {
        const item = moveSet.transfer;
        const flying = Seize.mount(f, item);
        Arms.rig(flying, item.id, t, 1, null, false, false, stream);
        if (drape) drape.push([...Seize.ends(f, item), 3.16]);
        if (metal) Forge.hand(f, k, elbow, wrist, moveSet?.loose ? 0.12 : 0.58, enamel);
        else bead(f, wrist, 3.61, col);
      } else if (hero && k < 0 && moveSet?.stash < 0.005) {
        if (metal) Forge.hand(f, k, elbow, wrist, moveSet?.loose ? 0.12 : 0.58, enamel);
        else bead(f, wrist, 3.61, col);
      } else if (hero && k < 0 && draw > 0.006) {
        const rest = 1.16 + (pose.lower || 0) * 1.15 + walk * 0.26 + jump * 0.83 - cast * 0.83;
        const rot = mix(
          rest + 0.45 * cut.wind - 2.45 * cut.snap + 0.12 * cut.kick,
          0.44 + 0.09 * whirl.roll,
          wh,
        );
        const readyPole = pose.arm && !moveSet && !wh && !tuck && !swing && !cast;
        const palm = readyPole
          ? frame(f, wrist, 0.14, PI / 2 - 0.08)
          : frame(
              f,
              wrist,
              mix(mix(-0.32 + 0.1 * stroke, -0.045, wh) * (1 - tuck), moveSet?.lat || 0, handWt),
              mix(
                mix(0.22 + 0.12 * walk + 0.65 * stroke - 0.63 * jump, -0.05, wh) * (1 - tuck),
                PI / 2 - (moveSet?.paired ? moveSet.up : weapon?.up || 0),
                handWt,
              ),
              mix(rot, PI * 0.5 - shoulderTilt, tuck) * (1 - handWt),
            );
        const handle = Quill.mount(palm, whirl, draw * (moveSet?.stash ?? 1), spine, pose.arm, obstacles);
        const pole = pose.arm ? Arms.mount(handle, pose.arm, pose.ext ?? 1, moveSet?.slide || 0) : handle;
        if (drape)
          drape.push([
            pt(pole, [0, -Arms.butt[pose.arm || 0], 0]),
            pt(pole, [0, Arms.reach(pose.arm || 0, pose.ext), 0]),
            3.18,
          ]);
        nib = pose.arm
          ? Arms.rig(pole, pose.arm, t, pose.ext ?? 1, stream, wh > 0.04 || moveSet?.trail, wh > 0.05)
          : brush(
              handle,
              pose.close !== false,
              t,
              stream,
              wh > 0.04 || cut.snap > 0.045 || moveSet?.trail,
              wh > 0.05,
            );
        grip(palm, pose.close !== false, 0.88, whirl);
      } else if (archer && k === -1) {
        nock = wrist;
        if (metal) Forge.hand(f, k, elbow, wrist, 0.69, enamel);
        else bead(f, wrist, 2.78, col);
      } else if (archer && k === 1) {
        let bow = frame(f, wrist, 0, 0, -0.22);
        if (metal) grip(bow, true, 0.78);
        let q = [0, -23, -10];
        const off = D(nock, wrist),
          grip2 = [off[0] * cos(0.22) - off[1] * sin(0.22), off[0] * sin(0.22) + off[1] * cos(0.22), off[2]];
        for (let j = 1; j <= 12; j++) {
          let h = j / 6 - 1,
            p = [0, h * 23, 1 - 11 * h * h];
          stick(bow, q, p, 1.25, j < 3 || j > 10 ? brass : black);
          q = p;
        }
        for (let u of [-1, 1]) stick(bow, [0, u * 23, -10], grip2, 0.17, black);
        const nose = A(grip2, M(Ink3.unit(D(zero, grip2)), 30));
        stick(bow, grip2, nose, 0.53, black);
        stick(bow, nose, A(nose, M(Ink3.unit(D(zero, grip2)), 5)), 1.6, accent, 0, 0.08, 'tip');
      } else {
        if (hero && (moveSet?.kind === 'block' || gripOnPole) && wt > 0.85 && !deltoid) {
          const support = frame(f, wrist, moveSet.lat, PI * 0.5 - weapon.up, PI);
          grip(support, pose.close !== false, 0.81);
        } else if (metal) {
          const relax = max(max(tuck, cast), max(wh * 0.79, jump * 0.92), moveSet?.kind === 'silk' ? wt : 0);
          Forge.hand(f, k, elbow, wrist, mix(0.85, 0.08, relax), enamel);
        } else bead(f, wrist, big ? 5.64 : hero ? 3.64 : 3.14, col);
        if (!hero && !big && pose.close !== false) {
          band(f, elbow, wrist, 0.75, 2.96, 4.4, slim ? 0x4a5c64 : 0x665056);
          band(f, elbow, wrist, 0.61, 2.86, 1.18, slim ? brass : vermilion);
          bead(f, A(wrist, [k * 0.9, 1, 1.6]), 1.93, soot);
        }
        if (k === 1 && pose.arm && !hero) {
          const shaft = Clash.shaftFrame(f, wrist, moveSet, pose.arm);
          Arms.rig(
            shaft,
            pose.arm,
            t,
            pose.arm === 3 ? (moveSet?.rodWeight ?? wt) : 1,
            null,
            false,
            false,
            pose.clothKey,
          );
        }
        if (big) band(f, elbow, wrist, 0.97, 5.84, 2, brass);
      }
    }
    if (hero && open > 0.02) {
      const [bright, dark] = pose.scarf || [vermilion, blood];
      const sf = frame(spine, [0, metal ? 19 : 16.76, 0], -0.22, 0, 0.07, open);
      const collar = metal ? frame(sf, zero, 0, 0, 0, 0.62) : sf;
      ball(collar, [0, 0, 0], [10, 4.24, 9.5], bright, 5);
      ball(collar, [0, -2, 1], [8.61, 2.75, 8.9], dark, 5, 0.23, [0, 0, -0.17]);
      ball(collar, [-0.5, 0.45, 1.9], [10.22, 2.64, 8.4], bright, 5, 0.17, [0, 0, 0.09]);
      bead(collar, [5.1, -0.6, 8.64], 2.14, brass, 1);
      for (let k = 0; k < (drape ? 0 : 2); k++)
        fabric(
          sf,
          [2, 0, -3],
          t,
          k,
          1,
          (k ? 37 : 49) * (1 - 0.69 * tuck) * (pose.acro?.kind === 'base' ? 1 - 0.57 * wt : 1),
          k ? dark : bright,
          wind,
        );
    }
    const head = frame(
      spine,
      [0, metal ? 27.6 - 2.8 * tuck : 30.8 - 5.75 * tuck, 3.55 * tuck],
      glance - 0.62 * twist,
      0.11 + tilt - 0.26 * walk - 0.2 * jump + 0.12 * hit + 0.73 * tuck - wt * 0.78 * bendSpine,
      -0.085 * sin(phase) * walk - 0.1 * glance,
    );
    const faceR = hero ? 14.32 : big ? 13.4 : 12.94;
    const rr = mix(10.1, faceR, open);
    const mask = lord
      ? [0x181522, 0x184677, 0x602423, 0x153d38][pose.variant || 0]
      : cold
        ? 0xa4f4ea
        : hero
          ? fadeColor(0xd6cec3, ivory, open)
          : 0xfff1d8;
    if (metal) Forge.helmet(head, enamel);
    else {
      ball(
        head,
        zero,
        [rr, rr * 0.985, rr],
        mask,
        0,
        hero ? 1.05 : 1.26,
        null,
        pose.close === false ? 'oval' : 'orb',
      );
      if (open > 0.03) {
        for (let k of [-1, 1]) {
          let eye = frame(head, zero, k * 0.4, 0.08, 0);
          let sclera = lord ? 0xffcf25 : hit > 0.35 ? 0xc93110 : black;
          let slant = (hero ? 0.47 : 0.38) + cast * 0.25 - (pose.curious || 0) * 0.58;
          let h = open * max(0.13, 1 - blink) * (1.64 + 1.99 * (pose.curious || 0));
          ball(
            eye,
            [0, 0, rr * 0.973],
            [4.5 - (pose.curious || 0) * 2, h, 0.94],
            sclera,
            lord ? 2 : 0,
            0.12,
            [0, 0, k * slant],
          );
          if (hero || lord) {
            let val = hero ? 0xff5829 : 0xffefd7;
            ball(eye, [-k * 0.66, -0.08, rr * 1.036], [0.61, h * 0.55, 0.22], val, 2, 0.02, [0, 0, 0.11 * k]);
            if (hero && h > 1.7) bead(eye, [0.12, h * 0.49, rr * 1.042], 0.4, 0xffffff, 2);
          }
        }
        if (hero)
          for (let j = 0; j < 2; j++)
            stick(
              head,
              [7 + j * 1.38, -3.4, 11.98 - j * 0.96],
              [5.74 + j * 1.6, -6, 11.95 - j * 0.7],
              0.4,
              vermilion,
              0,
              0.04,
              'tip',
            );
      }
    }
    if (archer || slim) {
      stick(head, [0, 5, 0], [0, 8, 0], 13.74, slim ? vermilion : soot, 0, 0.25);
      if (archer) stick(head, [0, 7, 0], [0, 17, 0], 19.5, soot, 0, 0.24, 'tip');
    }
    if (lord && pose.variant) Realms.crown(head, spine, pose.variant, t);
    else if (big) {
      for (let k of [-1, 1])
        stick(head, [k * 9, 7, 0], [k * 16, lord ? 24 : 18, -6], 4.3, lord ? accent : brass, 1, 0.32, 'tip');
      if (lord) {
        for (let k = -2; k <= 2; k++)
          stick(head, [k * 4.5, 9, 6], [k * 6.34, 19 + 3.5 * cos(k * 3.14), 4], 3.23, brass, 1, 0.2, 'blade');
        solid(head, 'box', [0, 9.4, 10.2], [2.33, 2.33, 0.8], accent, 2, 0.22, [0, 0, PI / 4]);
        for (let k = -3; k <= 3; k++) {
          // Let gravity hang the cape from its clasp. A low kneel fans the
          // panels along the floor instead of driving them through the stone.
          const anchor = pt(spine, [0, 14, -4]);
          const scale = hypot(...spine[2]);
          const yaw = atan2(spine[2][0], spine[2][2]);
          const m = frame(I, anchor, yaw + k * 0.46, 0, 0, scale);
          const drop = min(34 - 4 * sin(t * 3 + k), max(2, anchor[1] / scale - 2.6));
          stick(m, [0, 0, 0], [0, -drop, -18], 9.8, k % 2 ? black : 0x4a1421, 5, 0.22, 'blade', 3.5);
        }
      } else solid(head, 'box', [0, 6, 12.16], [2.35, 2.35, 0.5], accent, 2, 0.14, [0, 0, PI / 4]);
    }
    // Include the brim and the cap in rolling support before the silk is
    // fitted to the displaced shoulders.
    if (drape) Cloak.hat(head, pose.scarf?.[1] ?? blood, tuck);
    if (resolveFloor) {
      const lift = resolveFloor(height);
      head[3][1] += lift;
      neck[1] += lift;
      if (drape) {
        spine[3][1] += lift;
        for (const [a, b] of drape) {
          a[1] += lift;
          b[1] += lift;
        }
      }
      if (nib) {
        nib[1] += lift;
        const last = Quill.tracks.get(stream)?.history.at(-1);
        if (last?.t === t) last.belly[1] += lift;
      }
    }
    return { nib, face: head[3], neck, spine, palm, head, drape };
  }
  function animal(f, id, t, force = 0, tier = 0, motion = Companions.homePose()) {
    const fox = id === 1,
      bird = id === 2;
    const {
      phase,
      walk,
      load,
      strike,
      flight,
      look,
      sit,
      bank,
      reach,
      land,
      wave: hello,
      sniff,
      swish,
      lift = 0,
      recoil = 0,
      brace = 0,
      curl = 0,
      flap: beat,
    } = motion;
    const fold = motion.fold || [0, 0, 0],
      both = [-1, 1];
    const ground = f[3][1],
      scale = hypot(...f[1]);
    const floor = curl > 0.001 && !bird ? Ink3.support() : null;
    if (curl > 0.001) {
      const pivot = frame(f, [0, 16, 0], 0, bird ? 0 : motion.turn, bird ? motion.turn : 0);
      f = frame(pivot, [0, -16, 0]);
    }
    const c = fox ? 0x0ebbaa : bird ? 0xf4a51a : 0xe1391f;
    const dark = fox ? 0x143e44 : 0x202935,
      inner = 0x0b1620,
      rim = 0x96aab1;
    const white = fox ? 0xebfff6 : 0xfff4df,
      gold = 0xe5a343;
    const ir = fox ? 0x20f9e2 : bird ? 0xffda3a : 0xff8b24;
    const energy = max(force, load, strike, recoil),
      pulse = 0.5 + 0.5 * sin(t * 7.8);
    const flap = bird ? sin(beat) : sin(5.7 * t);
    const blink = 1 - smooth(0.018, 0.095, abs(((t + 0.34 + id * 0.37) % 3.84) - 0.4));
    // All hubs share a transverse pin, inset bearing and colour-coded glass.
    function hinge(local, p, k, r, polished = false) {
      const at = (u) => [p[0] + k * u * r, p[1], p[2]];
      stick(local, at(-0.46), at(0.07), r, inner, 0, 0.09);
      stick(local, at(0.05), at(0.23), r * 0.84, polished ? gold : rim, 1, 0.04, 'rod');
      stick(local, at(0.22), at(0.27), r * 0.58, dark, 0, 0.03);
      stick(local, at(0.26), at(0.31), r * (0.27 + 0.13 * energy), polished ? ir : gold, polished ? 2 : 1, 0);
    }
    const nod = sin(t * 3.75) * 0.43 + cos(phase * 2) * walk * 0.61;
    const lean = (2.17 * reach - 1.72 * load - 1.82 * recoil) * (1 - curl);
    const center = bird
      ? 16.5 + sin(beat - 0.65) * 1.38 + strike * 1.3
      : 14.36 + (fox ? 1.45 : 0) + nod - 0.97 * walk - 3.34 * load - 3.28 * land - 1.1 * recoil;
    const pitch = bird
      ? 0.12 + 0.54 * strike - 0.33 * load - 0.28 * lift - 0.18 * recoil
      : -0.071 +
        0.065 * walk -
        0.17 * flight * lift +
        0.15 * sniff +
        0.12 * load -
        0.135 * strike -
        0.115 * recoil;
    const roll = bank * (bird ? 1 : 0.34) + 0.052 * walk * sin(phase) + 0.016 * sin(t * 3.6);
    const origin = [0, mix(center, 15.5, curl), lean],
      tilt = pitch + curl * (bird ? -0.29 : 0.29);
    const root = frame(f, origin, 0, tilt, roll);
    const localRoot = frame(I, origin, 0, tilt, roll);
    const hip = [0, -0.87 - 4.42 * sit + 1.64 * curl, -8.46 - Number(fox) * 1.4 + sit * 4.23 + 2.85 * curl];
    const chest = [0, 0.41 + 1.3 * sit, 6.82 + Number(fox) + reach * 1.6 - 3.93 * sit - 1.82 * curl];
    if (!bird) {
      const haunch = frame(
        root,
        hip,
        -0.123 * walk * sin(phase),
        0.05 - 0.29 * sit,
        0.038 * walk * cos(phase),
      );
      const rib = frame(
        root,
        chest,
        0.1 * walk * sin(phase),
        -0.21 + 0.14 * recoil,
        -0.055 * walk * cos(phase),
      );
      ball(haunch, zero, [fox ? 7.55 : 8.45, 7.69, 9.18], dark, 0, 0.26);
      ball(haunch, [0, 2.2, -1.1], [8.36, 6.26, 8.74], white, 0, 0.17);
      ball(rib, [0, 0.76, -2.3], [fox ? 7.94 : 8.7, 8.52, 11.6], dark, 0, 0.18);
      ball(rib, [0, -1.1, 1.11], [fox ? 7.42 : 7.94, 7.54, 9.99], white, 0, 0.2);
      ball(root, [0, -0.88, -2.9], [7.44, 6.53, 10.88], inner, 0, 0.14);
      for (let i = 0; i < 3; i++) {
        const shell = frame(
          root,
          [0, 5.5 - i * 0.25, 0.22 - i * 3.64],
          0,
          0.2 + 0.053 * sin(phase - i * 0.44) * walk,
        );
        ball(shell, zero, [7.33 - 0.25 * i, 3.39, 3.8], i === 1 ? c : white, 0, 0.15);
        solid(shell, 'box', [0, 3.16, -0.21], [1.81, 0.35, 0.66], i === 1 ? ir : dark, i === 1 ? 2 : 0, 0.04);
      }
      // Three separate sockets for the fox. Shock and steering travel down the
      // links with a lag. The cable folds back along the flanks during a roll.
      for (let n = 0; n < (fox ? 3 : 1); n++) {
        const fan = fox ? n - 1 : 0,
          sign = fan || 1;
        const close = max(fold[2], fan ? fold[fan < 0 ? 0 : 1] : 0, 0.42 * brace);
        const stalk = frame(
          haunch,
          [fan * 3.37, 2.51, -6.34],
          fox ? -fan * (0.61 + 0.18 * strike - 0.32 * close) : 0.34 * sin(t * 1.54) - 0.27 * swish,
        );
        let last = zero;
        for (let j = 1; j <= 10; j++) {
          const u = j / 10,
            lag = sin(t * (fox ? 3.15 : 3.67) - u * 4.88 + n * 0.63);
          const travel = walk * 0.54 + reach * 0.31;
          const flex = sin(PI * u) * recoil + sin(t * 2.1 - u * 3) * 0.19;
          const end = blend(
            [
              u * (4.9 * lag + 3.34 * cos(t * 1.67 - n) + 6.8 * swish - 5 * roll) + u * u * fan * 3,
              u * (6 + energy * 6.5 + 4.1 * lag + 3 * flex) +
                u * u * (17 - 12 * travel + 3 * sit - 6 * abs(fan)) +
                2.6 * sin(u * PI) +
                8.4 * close * u,
              (-24 * sin((1.97 - 0.56 * travel) * u) - u * (3 + 11 * travel)) * (1 - 0.48 * close),
            ],
            [sign * (fan ? 8.5 : 2) * sin(2.1 * u), 11 * sin(2.6 * u), -9.4 * sin(3.2 * u) + u * 9],
            curl,
          );
          const width =
            (0.96 - curl * 0.15) * (mix(fox ? 2.5 : 2.32, 1.46, u) + (fox ? 3.91 : 1.19) * sin(PI * u));
          const col =
            j > 8 ? (fox ? c : white) : j === 8 ? gold : j === 7 || j === 2 ? c : fox ? white : dark;
          if (j === 10) {
            const tip = A(end, [1.2 * lag, 6 - 4 * curl, 3.61]);
            stick(stalk, last, tip, width * 1.76, col, 0, 0.11, 'tip');
            stick(stalk, blend(last, tip, 0.54), tip, width * 0.87, ir, 2, 0.02, 'tip');
          } else {
            stick(stalk, blend(last, end, -0.05), end, width, col, j === 8 ? 1 : 0, 0.06);
            bead(stalk, end, width, col, 0, 0.047);
            if (j === 3 || j === 6) band(stalk, last, end, 0.54, width * 1.05, 0.77, dark, 0);
          }
          last = end;
        }
      }
      let footIndex = 0;
      const planted = motion.paws && motion.plant;
      const lag = planted ? [planted[0] - f[3][0], 0, planted[1] - f[3][2]] : zero;
      const lagFactor = (1 - smooth(8, 17, hypot(...lag))) / max(0.001, scale * scale);
      for (const j of [1, -1])
        for (const k of both) {
          const fore = j === 1,
            legPhase = phase + (k * j === 1 ? PI : 0);
          const rise = max(0, cos(legPhase)) * walk;
          const base = pt(localRoot, A(fore ? chest : hip, [k * 5.43, 0, 0]));
          const normalZ = fore ? (fox ? 10 : 8.6) : fox ? -10.6 : -9;
          const goal = motion.paws?.[footIndex++] || [
            k * 6.12,
            2.65 + 5.51 * rise,
            normalZ + 6.12 * walk * sin(legPhase),
            0,
            0.25 * rise * sin(legPhase),
          ];
          let foot = goal.slice(0, 3);
          if (planted) {
            const weight = lagFactor * (1 - smooth(2.65, 6.6, goal[1]));
            foot[0] = k * clamp(k * (foot[0] + weight * Ink3.dot(f[0], lag)), 2.95, 11.4);
            foot[2] = j * clamp(j * (foot[2] + weight * Ink3.dot(f[2], lag)), 2.7, 21.8);
          }
          if (sit > 0) foot = blend(foot, [k * 6.4, 2.65, fore ? 10.7 : 1.1], sit);
          if (flight > 0) {
            const extend = 1 - smooth(-0.81, -0.24, lift);
            const target = fore
              ? [
                  k * (6 + reach),
                  10.4 - 4.5 * reach + lift * 2.17 - 3.5 * extend,
                  15.78 + 8.5 * reach + 1.79 * k,
                ]
              : [k * 5.41, 7.2 + 1.5 * k - lift * 1.8, -20.1 - 3.5 * reach + 5 * extend];
            foot = blend(foot, target, flight);
          }
          const wave = fore && k < 0 ? hello : 0;
          if (wave) foot = blend(foot, [-10, 14.6 + sin(t * 9.3) * 2.6, 17.4], wave);
          if (fox && fore && !motion.paws)
            foot = blend(foot, [k * 7.15, 2.65 + 5.1 * load, 13.7], strike * 0.8 + load * 0.15);
          if (curl) foot = blend(foot, [k * 6.16, 9.4, fore ? 4 : -3], curl);
          const pole = [k * 0.36, -0.03, fore ? -1 : 1];
          // A short telescoping lower link preserves ground contact on banked
          // turns. The upper link has fixed length and a separate rotating cap.
          const upper = fox ? 9.18 : 8.62,
            lower = fox ? 9.68 : 9.17;
          const length = max(lower, min(lower + 3.7, hypot(...D(base, foot)) - upper + 0.03));
          const r = fore ? 2.55 : 3.05;
          let [knee, toe] = bend(base, foot, pole, upper, length);
          if (knee[1] < r + 0.9) {
            // Rotate the hinge pole outwards to tuck a compressed leg without
            // driving the elbow or the hock through the floor.
            const flex = 1 - smooth(r - 2.8, r + 0.9, knee[1]);
            [knee, toe] = bend(base, foot, [k * (0.36 + 0.77 * flex), 0.78 * flex, -j], upper, length);
          }
          stick(f, base, knee, r + 0.53, dark, 0, 0.12, 'rod');
          stick(f, blend(base, knee, -0.08), blend(base, knee, 0.68), r + 1.04, white, 0, 0.12, 'rod');
          ball(f, base, [3.91, 4.36, 4.16], white, 0, 0.14);
          hinge(f, A(base, [3.64 * k, 0, 0]), k, 3.25, fore);
          bead(f, knee, r, dark, 0, 0.14);
          stick(f, knee, toe, r * 0.64, rim, 1, 0.09, 'rod');
          stick(f, blend(knee, toe, 0.32), blend(knee, toe, 0.93), r * 0.98, white, 0, 0.12, 'rod');
          band(f, knee, toe, 0.43, r * 1.04, 1.37, c, 0);
          band(f, knee, toe, 0.83, r * 0.91, 1.16, dark, 0);
          const pitch = fore ? -0.54 * reach * flight - wave * 1.05 : 0.48 * flight;
          const paw = frame(
            f,
            toe,
            (goal[3] || 0) * (1 - flight),
            pitch + (goal[4] || 0) * (1 - flight),
            0.12 * k * rise,
          );
          ball(paw, [0, -0.26, 1.14], [3.22, 2.39, 4.18], dark, 0, 0.13);
          ball(paw, [0, 0.35, 1.38], [3.26, 2.22, 4.06], white, 0, 0.16);
          for (let n = -1; n <= 1; n++) {
            ball(
              paw,
              [1.76 * n, -0.51, 4.28 - 0.4 * n * n],
              [1.12, 1.43, 1.69],
              white,
              0,
              0.065,
              null,
              'pearl',
            );
            if (fore && !fox && strike > 0.06 && curl < 0.4) {
              const guide = [1.74 * n, -0.49, 5.13 - 0.38 * n * n];
              stick(paw, guide, A(guide, [0, -0.2, 2.85 * strike]), 0.65, gold, 1, 0.04, 'tip');
            }
            if (flight > 0.2 || wave > 0.1)
              ball(
                paw,
                [n * 1.46, -1.94, 3.64 - 0.48 * n * n],
                [0.62, 0.32, 0.71],
                0xff9987,
                0,
                0.04,
                null,
                'pearl',
              );
          }
          ball(paw, [0, -2.28, 1.23], [1.74, 0.37, 1.39], 0xff8c76, 0, 0.06, null, 'pearl');
        }
    } else {
      ball(root, [0, 0.4, -3], [8.74, 8.93, 13.26], dark, 0, 0.24);
      ball(root, [0, -2.6, 1.92], [8.23, 7.68, 10.67], white, 0, 0.2);
      for (let n = 0; n < 3; n++)
        ball(
          root,
          [0, 5.82 - n * 0.67, -4 - n * 3.3],
          [7.82 - n, 3.77, 4.95],
          n === 1 ? gold : white,
          0,
          0.1,
        );
      // Primary feathers articulate from wrist to elbow with a phase delay.
      // Banking, a tight ally lane or a dive folds each wing independently.
      for (const k of both) {
        const avoid = fold[k < 0 ? 0 : 1];
        const close = max(0.77 * strike, 0.94 * curl, 0.85 * avoid, 0.34 * brace);
        const spread = 1 - close,
          shoulder = [k * 6.54, 2.35, -1.92];
        const up = 0.17 + flap * 0.71 + load * 0.51 + 0.16 * recoil + 0.09 * k * bank;
        const sweep = 0.17 + 0.94 * close;
        const elbow = A(shoulder, [
          k * 10.84 * cos(up) * cos(sweep),
          10.84 * sin(up),
          -10.84 * cos(up) * sin(sweep),
        ]);
        const extension = 0.94 * sin(beat - 0.68) + 0.14 + load * 0.34;
        const bendWing = 0.19 + close * 1.24;
        const wrist = A(elbow, [
          k * 10.67 * cos(extension) * cos(bendWing),
          10.67 * sin(extension),
          -10.67 * cos(extension) * sin(bendWing),
        ]);
        stick(root, shoulder, elbow, 3.88, dark, 0, 0.14, 'rod');
        stick(root, elbow, wrist, 2.88, dark, 0, 0.12, 'rod');
        stick(root, blend(elbow, wrist, 0.12), blend(elbow, wrist, 0.81), 3.14, white, 0, 0.12, 'rod');
        band(root, elbow, wrist, 0.28, 3.26, 1.07, gold);
        stick(root, shoulder, blend(shoulder, elbow, 0.78), 4.14, white, 0, 0.12, 'rod');
        band(root, shoulder, elbow, 0.62, 3.92, 1.31, c, 1);
        hinge(root, A(elbow, [2.41 * k, 0, 0]), k, 2.74, true);
        bead(root, wrist, 2.95, gold, 1, 0.08);
        let prev = null;
        for (let n = 0; n < 10; n++) {
          const u = n / 9,
            a = sin(beat - 1.19 + u * 0.61) * 0.88 + 0.061;
          const base = u < 0.56 ? blend(wrist, elbow, u / 0.56) : blend(elbow, shoulder, (u - 0.56) / 0.44);
          const l = (17 + 5.6 * sin(PI * u)) * (1 - 0.41 * close);
          const end = A(base, [
            k * (0.84 - 0.41 * u) * l * spread * cos(a),
            l * 0.71 * sin(a) * spread - 2.6 * u + 0.32 * recoil * l,
            -l * (0.43 + 0.41 * u + 0.53 * close),
          ]);
          const altitude = pt(root, end)[1];
          if (altitude < 2.2) {
            const d = (2.2 - altitude) / (scale * scale);
            for (let m = 0; m < 3; m++) end[m] += root[m][1] * d;
          }
          // Thin overlapping coverts bridge the primaries during a bank.
          if (prev) {
            const mid = blend(base, prev.base, 0.5);
            const tuft = blend(mid, blend(end, prev.end, 0.5), 0.73);
            stick(root, mid, tuft, 1.25, dark, 0, 0.09, 'blade', 4.18, Y);
            stick(root, mid, blend(mid, tuft, 0.66), 1.62, n === 5 ? gold : white, 0, 0.07, 'blade', 3.61, Y);
          }
          prev = { base, end };
          stick(root, base, end, 1.29, n % 4 === 0 ? gold : dark, 0, 0.14, 'blade', 3.41, Y);
          stick(
            root,
            A(base, [0, 0.43, 0]),
            blend(base, end, 0.74),
            1.51,
            n % 5 ? white : gold,
            0,
            0.09,
            'blade',
            3.02,
            Y,
          );
          if (n % 3 === 0)
            stick(root, A(blend(base, end, 0.26), [0, 1.54, 0]), end, 0.46, ir, 2, 0, 'blade', 0.75, Y);
        }
        for (let j = 0; j < 3; j++) {
          const base = [k * 2, -1, -9],
            foldTail = max(curl, fold[2]);
          const end = [
            k * (3.2 + j * (4.1 + load * 1.75)) * (1 - 0.43 * foldTail),
            -4 + 0.64 * sin(beat - 0.5 + j * 0.19) + 5 * strike + 7 * foldTail,
            -38 + j * 6 + 13 * foldTail,
          ];
          stick(root, base, end, 3.77, j === 1 ? gold : dark, 0, 0.17, 'blade', 1.39);
          stick(root, A(base, [0, 0.5, 0]), blend(base, end, 0.68), 3.19, white, 0, 0.08, 'blade', 1.46);
        }
        const ankle = [k * 4.1, -10.6 - 1.32 * strike, -4.73 + 8.17 * strike];
        stick(root, [k * 3, -5, -2], ankle, 1.68, dark, 0, 0.08, 'rod');
        bead(root, ankle, 1.64, gold, 1, 0.08);
        for (let j = -1; j <= 1; j++)
          stick(root, ankle, A(ankle, [j * 1.7, -1.61, 2.74]), 0.82, gold, 1, 0.07, 'tip');
      }
    }
    const collar = frame(root, [0, 4.6 + sit * 1.7, 8 - 3.2 * sit], look * 0.4, -0.15, 0);
    ball(collar, zero, [9.66, 3.26, 9.47], c, 0, 0.24);
    ball(collar, [0, -1.35, 0.16], [9.5, 1.39, 9.28], gold, 1, 0.09);
    if (!bird && curl < 0.98)
      fabric(
        collar,
        [5, 0.4, -5],
        t + 0.13,
        1,
        0.47 * (1 - curl),
        (16 + 9 * walk) * (1 - 0.71 * curl),
        c,
        0.35,
      );
    const bell = frame(
      collar,
      [0, -2.79, 9.4],
      0,
      -0.08 - walk * 0.19 - 0.22 * recoil,
      bank * 0.36 + 0.11 * sin(phase),
    );
    bead(bell, [0, -1, 0], 2.66, gold, 1, 0.18);
    bead(bell, [0, -1.52, 2.47], 0.78, inner);
    bead(bell, [0, -1.5, 3.02], 0.46, ir, 2, 0);
    const skull = frame(
      root,
      [
        0,
        13.17 + sit * 1.5 - 1.63 * load - 2.48 * sniff - 4.6 * curl,
        11.17 - 6.1 * sit + reach * 2.33 - 3.7 * curl - recoil,
      ],
      look * (1 - 0.72 * curl) + 0.065 * sin(t * 1.8),
      motion.pitch +
        0.13 * sniff -
        0.22 * hello +
        0.055 * cos(t * 2.37) +
        0.13 * lift -
        0.23 * recoil -
        (bird ? 0.37 * strike : 0),
      -0.47 * bank + 0.051 * sin(t * 1.91) + 0.21 * hello,
    );
    // A swept ceramic half-shell surrounds a smoked visor. The eye mechanisms
    // stay round at rest, squeeze on recoil and blink separately from the mask.
    const w = bird ? 12.73 : 14.45;
    ball(skull, zero, [w, 12.68, 12.57], dark, 0, 0.48, null, 'orb');
    ball(skull, [0, 2.18, -1.23], [w + 0.33, 11.32, 12.82], white, 0, 0.21, null, 'orb');
    ball(skull, [0, -1.28, 3.57], [w * 0.953, 10.3, 10.62], inner, 0, 0.18, null, 'orb');
    ball(skull, [0, -6.95, 3.46], [w * 0.81, 5.25, 9.05], white, 0, 0.16);
    ball(skull, [0, 6.12, 3.4], [w * 0.938, 7.36, 9.64], white, 0, 0.15, null, 'orb');
    for (const k of both) {
      hinge(skull, [k * (w - 0.42), 0.37, -0.48], k, 4.72, true);
      for (let j = 0; j < 3; j++) {
        const strip = frame(skull, [0, 0, 0], k * (1.26 + 0.12 * j), 0, k * -0.14);
        stick(strip, [0, 6.03, 11.3], [0, 8.83, 9.73], 0.49, dark, 0, 0.02, 'rod');
      }
      if (!bird) {
        const twitch = smooth(0.79, 1, sin(t * 2.77 + k * 1.6)) * sin(16.5 * t + k);
        const ear = frame(
          skull,
          [k * 8.22, 6, -0.76],
          k * 0.14,
          -0.16 - 0.95 * curl - 0.32 * recoil + 0.13 * twitch,
          k * (-0.295 - 0.058 * flap - 0.21 * hello - 0.36 * force - 0.43 * curl) + 0.09 * look,
        );
        const length = fox ? 21.8 : 15.4;
        stick(ear, [0, -1, 0], [0, length, 0], 6.84, dark, 0, 0.26, 'tip', 4.28);
        stick(ear, [0, 0.61, 0.22], [0, length * 0.86, 0.54], 6.93, white, 0, 0.11, 'tip', 4.28);
        stick(ear, [0, 1.62, 2.43], [0, length * 0.79, 2.1], 4.61, inner, 0, 0.06, 'tip', 2.51);
        stick(ear, [0, 2.13, 3.54], [0, length * 0.68, 2.88], 3.36, fox ? c : 0xff806b, 0, 0.04, 'tip', 1.94);
        stick(ear, [0, 3.46, 5.24], [0, length * 0.54, 3.86], 0.65, ir, 2, 0, 'tip', 0.46);
        if (k === 1) bead(ear, [4.24, 4.81, 2.42], 1.44, gold, 1, 0.1);
        for (let j = 0; j < 3; j++)
          stick(
            skull,
            [k * 8.75, -2.3 - j, 6],
            [k * (17 - j * 1.39), -0.4 - j * 4.1, 6 - j * 0.64],
            2.59,
            j === 0 && fox ? c : white,
            0,
            0.12,
            'blade',
            1.94,
          );
      } else {
        for (let j = 0; j < 3; j++) {
          const base = [k * 2, 8, 1],
            end = [k * (7 + j * 3.1), 22 - j * 4.14 - 3 * strike, -9 - 3 * load];
          stick(skull, base, end, 3.49, j === 0 ? gold : inner, 0, 0.14, 'bud');
          stick(
            skull,
            A(base, [0, 0, 1.24]),
            blend(base, end, 0.72),
            2.82,
            j === 1 ? c : white,
            0,
            0.12,
            'blade',
          );
        }
      }
      const eye = frame(skull, [0, -1.09, 3.02], k * 0.438, 0.02, 0);
      const height = (1 - blink * 0.94) * (1 - 0.14 * recoil);
      ball(eye, [0, 0, 10.35], [3.86, 4.42 * height, 1.13], dark, 0, 0.11, [0, 0, k * 0.13]);
      ball(eye, [0, -0.12, 11.11], [3.17, 3.68 * height, 0.74], ir, 2, 0.06);
      if (height > 0.24) {
        ball(eye, [0, 0.09, 11.62], [1.98, 3.12 * height, 0.47], inner, 0, 0);
        bead(eye, [-1.05, 1.54 * height, 12.08], 0.97, 0xffffff, 2, 0);
        bead(eye, [1.17, -1.56 * height, 12.04], 0.38, white, 2, 0);
      }
      const brow = bird || fox ? 1 : smooth(0.16, 0.73, energy);
      if (brow > 0.02)
        ball(eye, [0.46 * k, 4.11, 10.11], [3.94 * brow, 0.84 * brow, 0.83], c, 0, 0.08, [
          0,
          0,
          k * (0.29 + 0.24 * strike),
        ]);
      if (!bird) {
        for (let j = 0; j < 2; j++)
          stick(
            eye,
            [3.32 * k, -2.3 - j * 1.32, 10.06],
            [7.11 * k, -1.7 - j * 1.93, 7.47],
            0.65,
            c,
            0,
            0.06,
            'tip',
          );
        ball(skull, [k * 1.96, -4.71, 12.49], [2.88, 2.19, fox ? 3.48 : 2.22], white, 0, 0.08);
        stick(
          skull,
          [0, -5.08, fox ? 15.88 : 14.67],
          [k * 1.87, -5.7, fox ? 15.55 : 14.37],
          0.22,
          inner,
          0,
          0,
        );
      }
    }
    if (bird) {
      stick(skull, [0, -4.65, 11.76], [0, -6.31 - 1.54 * strike, 16.92], 2.49, 0xc35215, 0, 0.13, 'tip');
      stick(skull, [0, -3.76, 12.06], [0, -5.23, 18.38], 3.03, gold, 1, 0.16, 'tip');
    } else ball(skull, [0, -3.86, fox ? 15.97 : 14.84], [1.52, 1.01, 0.92], inner, 0, 0.07);
    solid(skull, 'box', [0, 7.22, 12.92], [1.75, 1.75, 0.5], c, 0, 0.08, [0, 0, PI / 4]);
    solid(
      skull,
      'box',
      [0, 7.22, 13.49],
      [0.84, 0.84, 0.19],
      energy > 0.35 ? ir : gold,
      energy > 0.35 ? 2 : 1,
      0.04,
      [0, 0, PI / 4],
    );
    // Resolve support using the limbs and helmet. Orbiting upgrades never
    // change the body's vertical position.
    if (floor) {
      const shift = floor(ground);
      skull[3][1] += shift;
      root[3][1] += shift;
    }
    for (let i = 0; i < tier * 3; i++) {
      const a = t * 2.5 + (i * TAU) / (tier * 3),
        radius = (22 + 1.9 * pulse) * (1 - 0.36 * brace - 0.46 * curl);
      const jewel = frame(root, [cos(a) * radius, 4 + sin(a * 2) * 3, sin(a) * radius], a, 0, 0.43);
      solid(jewel, 'chip', zero, [1.54, 3.17, 1.54], c, 5, 0.12);
      if (energy > 0.3) bead(jewel, [0, 2.35, 0], 0.88, ir, 2, 0);
    }
    return skull[3];
  }
  return { fighter: fighter3, animal, brush, fadeColor };
})();
