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
    const col = cold ? 0x238c9f : hit > 0.53 ? 0xc33419 : lord ? 0x17121e : soot,
      accent = cold ? 0x9ffaff : lord ? 0xff4819 : vermilion;
    const whirl = Quill.poseSpin(spin, form),
      wh = whirl.weight,
      moveSet = pose.tech || null,
      wt = moveSet?.weight || 0,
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
        pole = blend(pole, [k * 0.35, 0.16, 1], wt);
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
      let [knee, toe] = bend(base, ft, pole, 15.9, 15.36);
      knee = blend(blend(base, toe, 0.49), knee, open);
      if (drape) drape.push([pt(f, base), pt(f, knee), 4.35], [pt(f, knee), pt(f, toe), 4.6]);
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
    stick(spine, [0, -1, 0], [0, 19, 0], thick * 1.29, col, 0, 0.27, 'shaft');
    if (big || hero) {
      ball(spine, [0, 10, 0], [big ? 8.43 : 5.22, 10.5, 4.52], col);
      stick(spine, [0, -1, 0], [0, 3, 0], big ? 7.21 : 5.5, hero ? 0x54232a : accent, 0, 0.15);
      solid(spine, 'box', [0, 1, big ? 7 : 5.45], [1.84, 1.8, 0.6], brass, 1, 0.08, [0, 0, PI / 4]);
      if (hero)
        for (let k of [-1, 1])
          stick(spine, [k * 4, 16, 3.2], [-k * 2, 6, 4.1], 0.53, k > 0 ? blood : brass, 1, 0.08);
    }
    let nib = null,
      nock = null,
      palm = null,
      gripOnPole = false;
    for (let k of [-1, 1]) {
      const localBase = pt(torso, [k * (big ? 6.31 : 3.31) * open, 15, 0]);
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
      if (moveSet) hand = blend(hand, A(localBase, k === -1 ? moveSet.wrist : moveSet.guard), wt);
      if (
        hero &&
        k === 1 &&
        [1, 2].includes(pose.arm) &&
        weapon &&
        moveSet &&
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
        const point = A(weapon.wrist, M(dir, offset));
        const distance = hypot(...D(point, localBase));
        gripOnPole = distance <= 23.7;
        hand = blend(hand, point, wt * (1 - smooth(23.5, 30, distance)));
      }
      if (open < 1) hand = blend([k * 12, 32, 0], hand, open);
      const deltoid = pose.acro?.kind === 'base' && !pose.acro.pole && k === 1;
      const elbowPole = deltoid ? blend([0.54, -0.8, -1], [1, 0.06, -0.13], wt) : [k * 0.54, -0.8, -1];
      let [elbow, wrist] = bend(localBase, hand, elbowPole, 12.35, 11.62);
      if (lord && k === -1) palm = wrist;
      elbow = blend(blend(localBase, wrist, 0.5), elbow, open);
      if (drape) drape.push([pt(f, localBase), pt(f, elbow), 4], [pt(f, elbow), pt(f, wrist), 4.36]);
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

      if (hero && k < 0 && moveSet?.loose) {
        const item = moveSet.transfer;
        const flying = Seize.mount(f, item);
        Arms.rig(flying, item.id, t, 1, null, false, false, stream);
        if (drape) drape.push([...Seize.ends(f, item), 3.16]);
        bead(f, wrist, 3.61, col);
      } else if (hero && k < 0 && moveSet?.stash < 0.005) {
        bead(f, wrist, 3.61, col);
      } else if (hero && k < 0 && draw > 0.006) {
        const rest = 1.16 + (pose.lower || 0) * 1.15 + walk * 0.26 + jump * 0.83 - cast * 0.83;
        const rot = mix(
          rest + 0.45 * cut.wind - 2.45 * cut.snap + 0.12 * cut.kick,
          0.44 + 0.09 * whirl.roll,
          wh,
        );
        const palm = frame(
          f,
          wrist,
          mix(mix(-0.32 + 0.1 * stroke, -0.045, wh) * (1 - tuck), moveSet?.lat || 0, wt),
          mix(
            mix(0.22 + 0.12 * walk + 0.65 * stroke - 0.63 * jump, -0.05, wh) * (1 - tuck),
            PI / 2 - (weapon?.up || 0),
            wt,
          ),
          mix(rot, PI * 0.5 - shoulderTilt, tuck) * (1 - wt),
        );
        const handle = Quill.mount(palm, whirl, draw * (moveSet?.stash ?? 1));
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
        bead(f, wrist, 2.78, col);
      } else if (archer && k === 1) {
        let bow = frame(f, wrist, 0, 0, -0.22);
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
      const sf = frame(spine, [0, 16.76, 0], -0.22, 0, 0.07, open);
      ball(sf, [0, 0, 0], [10, 4.24, 9.5], bright, 5);
      ball(sf, [0, -2, 1], [8.61, 2.75, 8.9], dark, 5, 0.23, [0, 0, -0.17]);
      ball(sf, [-0.5, 0.45, 1.9], [10.22, 2.64, 8.4], bright, 5, 0.17, [0, 0, 0.09]);
      bead(sf, [5.1, -0.6, 8.64], 2.14, brass, 1);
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
      [0, 30.8 - 5.75 * tuck, 3.55 * tuck],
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
        ball(eye, [0, 0, rr * 0.973], [4.5 - (pose.curious || 0) * 2, h, 0.94], sclera, lord ? 2 : 0, 0.12, [
          0,
          0,
          k * slant,
        ]);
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
    const curl = motion.curl || 0,
      ground = f[3][1];
    const floor = curl > 0.001 ? Ink3.support() : null;
    if (floor) {
      const pivot = frame(f, [0, 16, 0], 0, id === 2 ? 0 : motion.turn, id === 2 ? motion.turn : 0);
      f = frame(pivot, [0, -16, 0]);
    }
    const fox = id === 1,
      bird = id === 2,
      c = fox ? cyan : bird ? brass : vermilion,
      dark = fox ? peacock : soot,
      white = fox ? 0xedfff6 : ivory,
      ir = fox ? 0x16eecf : 0xff9e0c;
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
    } = motion;
    const lift = motion.lift || 0,
      beat = motion.flap,
      flap = bird ? sin(beat) : sin(5.7 * t);
    const blink = 1 - smooth(0.018, 0.099, abs(((t + 0.34) % 3.84) - 0.4));
    const nod = sin(t * 3.75) * 0.49 + cos(phase * 2) * walk * 0.66;
    const lean = 2 * reach - 1.67 * load;
    const center = bird
      ? 16.5 + sin(beat - 0.65) * 1.38 + strike * 1.3
      : 13.8 + (fox ? 1.55 : 0) + nod - 0.92 * walk - 3.38 * load - 3.16 * land;
    const root = frame(
      f,
      [0, center, lean],
      0,
      bird
        ? 0.11 + 0.49 * strike - 0.32 * load - 0.28 * lift
        : -0.075 + 0.065 * walk - 0.14 * flight * lift + 0.18 * sniff + 0.11 * load - 0.13 * strike,
      bank * (bird ? 1 : 0.39) + 0.052 * walk * sin(phase) + 0.012 * sin(t * 3.6),
    );
    const hip = [0, -0.87 - 5.09 * sit, -8.46 - (fox ? 1.4 : 0) + sit * 4.23];
    const chest = [0, 0.41 + 1.3 * sit, 6.82 + Number(fox) + reach * 1.6 - 3.93 * sit];
    if (!bird) {
      // The ribcage and pelvis articulate independently. Keep the body horizontal
      // in a trot, compress the haunches before jumping and extend on takeoff.
      const haunch = frame(root, hip, -0.104 * walk * sin(phase), 0.05 - 0.29 * sit, 0);
      ball(haunch, zero, [fox ? 7.55 : 8.55, 8.41, 9.2], dark, 5, 0.3, null, 'orb');
      const rib = frame(root, chest, 0.083 * walk * sin(phase), -0.24, 0.035 * walk * cos(phase));
      ball(rib, [0, 0.76, -2.3], [fox ? 7.94 : 8.7, 8.52, 11.6], dark, 5, 0.18, null, 'orb');
      ball(rib, [0, -1.1, 1.11], [fox ? 7.42 : 7.94, 7.85, 9.99], white, 5, 0.2);
      ball(root, [0, -0.88, -2.9], [7.44, 6.53, 10.88], dark, 5, 0.14);
      for (let k = 0; k < (fox ? 3 : 1); k++) {
        const fan = fox ? k - 1 : 0;
        const tail = frame(
          haunch,
          [0, 2.8, -5.4],
          fox ? fan * (0.69 + 0.29 * strike) : 0.46 + 0.33 * sin(t * 1.54),
          0,
          0,
        );
        let last = zero;
        for (let j = 1; j <= 11; j++) {
          const a = j / 11,
            lag = sin(t * (fox ? 3.15 : 3.67) - a * 4.88 + k * 0.91);
          const bend = walk * 0.53 + reach * 0.29;
          const end = [
            a * (5.1 * lag + 6.4 * cos(t * 1.67 - k) + 8.2 * swish) + a * a * fan * 4,
            a * (6 + force * 8 + strike * 8 + 3.7 * lag) +
              a * a * (16 - 11 * bend + 4 * sit - 6 * abs(fan)) +
              2.6 * sin(a * PI),
            -26 * sin((1.97 - 0.56 * bend) * a) - a * (3 + 12 * bend),
          ];
          const r = mix(fox ? 2.97 : 2.31, fox ? 1.47 : 1.1, a) + (fox ? 4.65 : 1.7) * sin(PI * a);
          const col = j >= 9 ? (fox ? cyan : white) : j === 8 ? brass : dark;
          if (j === 11) stick(tail, last, A(end, [1.6 * lag, 5, 2]), r * 1.45, col, 5, 0.09, 'tip');
          else {
            stick(tail, last, end, r, col, 5, 0.07);
            bead(tail, end, r, col, 5, 0.07);
          }
          last = end;
        }
      }
      let footIndex = 0;
      for (const j of [1, -1])
        for (const k of [-1, 1]) {
          const fore = j === 1;
          const anchor = A(fore ? chest : hip, [k * 5.14, 0, 0]);
          const base = pt(
            frame(
              I,
              [0, center, lean],
              0,
              -0.075 + 0.065 * walk - 0.14 * flight * lift + 0.18 * sniff + 0.11 * load - 0.13 * strike,
              bank * 0.39 + 0.052 * walk * sin(phase) + 0.012 * sin(t * 3.6),
            ),
            anchor,
          );
          const legPhase = phase + (k * j === 1 ? PI : 0),
            rise = max(0, cos(legPhase)) * walk;
          // The studio uses a repeating reference gait. In play, contacts are solved
          // in world space so a planted foot stays where it touched down.
          const normalZ = fore ? (fox ? 10 : 8.6) : fox ? -10.6 : -9;
          let foot = motion.paws?.[footIndex++] || [
            k * 5.83,
            2.65 + 5.51 * rise,
            normalZ + 8.4 * walk * sin(legPhase),
          ];
          if (sit > 0) foot = blend(foot, [k * 6.4, 2.65, fore ? 9.5 : 1.42], sit);
          if (flight > 0) {
            const target = fore
              ? [k * (6 + reach), 10.4 - 4.5 * reach + lift * 2.17, 15.78 + 10.8 * reach + 2.31 * k]
              : [k * 5.41, 6 + 2.3 * k - lift * 2.7, -20.1 - 4.1 * reach];
            foot = blend(foot, target, flight);
          }
          if (curl) foot = blend(foot, [k * 5.77, 8.92, fore ? 3 : -2], curl);
          if (fore && k === -1) foot = blend(foot, [-10, 14.6 + sin(t * 9.3) * 2.6, 17.4], hello);
          if (fox && fore) foot = blend(foot, [k * 8, 2.82 + 4.7 * load, 14.6], strike * 0.8 + load * 0.15);
          const pole = [k * 0.22, -0.12, fore ? -1 : 1];
          const lengths = fox ? [9.2, 9.6] : [8.8, 8.91];
          const [knee, toe] = bend(base, foot, pole, ...lengths);
          stick(f, base, knee, fore ? 2.69 : 3.87, dark, 5, 0.14, 'rod');
          ball(f, base, [3.54, 4.24, 3.97], dark, 5, 0.14);
          bead(f, knee, fore ? 2.58 : 3.21, dark, 5, 0.14);
          stick(f, knee, toe, fore ? 2.52 : 2.82, dark, 5, 0.16, 'rod');
          band(f, knee, toe, 0.63, 2.31, 2.3, white, 5);
          const paw = frame(
            f,
            toe,
            0,
            fore ? -0.56 * reach * flight - hello * (k < 0 ? 1.21 : 0) : 0.49 * flight,
            0.08 * k * rise,
          );
          ball(paw, [0, 0.12, 1.31], [3.07, 2.54, 4.41], white, 5, 0.19);
          for (let n = -1; n <= 1; n++)
            ball(paw, [1.63 * n, -0.41, 3.41 - 0.4 * n * n], [1.22, 1.49, 1.55], white, 5, 0.057);
          ball(paw, [0, -2.14, 0.94], [1.74, 0.39, 1.39], 0xff8c76, 0, 0.06);
          if (flight > 0.2 || hello > 0.1)
            for (let n = -1; n <= 1; n++)
              ball(paw, [n * 1.46, -1.88, 3.57 - 0.48 * n * n], [0.62, 0.32, 0.71], 0xff9987, 0, 0.04);
        }
    } else {
      // The wing tips lag the upper wing. Primary feathers fold along the flank
      // on the upstroke, trail behind on a dive and fan outward to brake.
      ball(root, [0, 0.4, -3], [8.74, 8.93, 13.26], dark, 5, 0.24, null, 'orb');
      ball(root, [0, -2.6, 1.92], [8.23, 7.68, 10.67], white, 5, 0.2);
      for (let k of [-1, 1]) {
        const spread = 1 - 0.68 * strike;
        const shoulder = [k * 5.7, 2.35, -1.9];
        const up = flap * 0.77 + 0.17 + load * 0.53 - 0.42 * strike;
        const elbow = A(shoulder, [k * (10.65 - 2 * strike) * cos(up), 10.2 * sin(up), -2.66 - 5.4 * strike]);
        const extension = 0.93 * sin(beat - 0.68) + 0.12 + load * 0.39;
        const wrist = A(elbow, [
          k * (10.4 * spread) * cos(extension),
          9.77 * sin(extension) * spread,
          -2.2 - 6.18 * strike,
        ]);
        stick(root, shoulder, elbow, 4.5, dark, 5, 0.14, 'rod');
        stick(root, elbow, wrist, 3.75, dark, 5, 0.13, 'rod');
        for (let n = 0; n < 10; n++) {
          const u = n / 9,
            a = sin(beat - 1.19 + u * 0.61) * 0.97 + 0.05;
          const base = u < 0.56 ? blend(wrist, elbow, u / 0.56) : blend(elbow, shoulder, (u - 0.56) / 0.44);
          const l = 17 + 6 * sin(PI * u);
          const end = A(base, [
            k * (0.84 - 0.41 * u) * l * spread * cos(a),
            l * 0.71 * sin(a) * spread - 2.6 * u,
            -l * (0.43 + 0.41 * u + 0.52 * strike),
          ]);
          stick(root, base, end, 3.29, n % 4 === 0 ? brass : dark, 5, 0.19, 'blade', 1.45, Y);
          stick(root, base, blend(base, end, 0.62), 2.82, n % 5 ? white : brass, 5, 0.11, 'blade', 1.29, Y);
        }
        for (let j = 0; j < 3; j++) {
          stick(
            root,
            [k * 2, -1, -9],
            [k * (3.2 + j * (4.1 + load * 1.75)), -4 + 0.28 * flap + 5 * strike, -39 + j * 6],
            3.87,
            j === 1 ? brass : dark,
            5,
            0.17,
            'blade',
            1.56,
          );
          stick(
            root,
            [k * 3, -5, -2],
            [k * (3.7 + j), -9.4 - 1.6 * strike, -6.7 + j * 2 + 8 * strike],
            0.92,
            brass,
            1,
            0.1,
            'tip',
          );
        }
      }
    }
    const collar = frame(root, [0, 4.6 + sit * 1.7, 8 - 3.2 * sit], look * 0.4, -0.15, 0);
    ball(collar, zero, [9.31, 3.26, 9.27], c, 5, 0.32);
    if (!bird) fabric(collar, [5, 0.4, -5], t + 0.13, 1, 0.48, 18 + 10 * walk, c, 0.35);
    const bell = frame(collar, [0, -2.86, 9.4], 0, -0.08 - walk * 0.19, bank * 0.36 + 0.11 * sin(phase));
    bead(bell, [0, -1, 0], 2.84, brass, 1, 0.18);
    bead(bell, [0, -1.62, 2.72], 0.56, black);
    const skull = frame(
      root,
      [0, 13.17 + sit * 1.5 - 1.63 * load - 2.48 * sniff, 11.17 - 6.1 * sit + reach * 2.33],
      look + 0.065 * sin(t * 1.8),
      motion.pitch + 0.13 * sniff - 0.22 * hello + 0.055 * cos(t * 2.37) + 0.13 * lift,
      -0.47 * bank + 0.051 * sin(t * 1.91) + 0.21 * hello,
    );
    const w = bird ? 12.6 : 14.72;
    ball(skull, zero, [w, 12.68, 12.57], dark, 5, 0.75, null, 'orb');
    ball(skull, [0, -1, 3.2], [w * 0.927, 11.51, 10.73], white, 5, 0.34, null, 'orb');
    for (let k of [-1, 1]) {
      if (!bird) {
        const ear = frame(
          skull,
          [k * 8.42, 6, -1],
          k * 0.16,
          -0.15,
          k * (-0.32 - 0.063 * flap - 0.24 * hello - 0.46 * force),
        );
        stick(ear, [0, -1, 0], [0, fox ? 22 : 15, 0], 6.98, dark, 5, 0.34, 'tip', 4.36);
        stick(ear, [0, 1.2, 2.21], [0, fox ? 17 : 12, 1.81], 4.65, white, 5, 0.09, 'tip', 2.6);
        stick(ear, [0, 2, 3.02], [0, fox ? 15 : 10, 2.78], 3.26, fox ? cyan : 0xff8774, 0, 0.09, 'tip', 2.11);
        if (k === 1) bead(ear, [4, 4, 2], 1.55, brass, 1, 0.15);
        for (let j = 0; j < 3; j++)
          stick(
            skull,
            [k * 8.75, -2.3 - j, 6],
            [k * (17 - j * 1.3), -0.4 - j * 4.1, 6 - j * 0.64],
            2.69,
            j === 0 && fox ? cyan : white,
            5,
            0.1,
            'blade',
            2,
          );
      } else {
        for (let j = 0; j < 3; j++)
          stick(
            skull,
            [k * 2, 8, 1],
            [k * (7 + j * 3.1), 23 - j * 4.14, -9],
            3.46,
            j === 0 ? brass : black,
            5,
            0.14,
            'bud',
          );
        stick(skull, [k * 3, 6, 9.4], [k * 13, 10, 6.8], 2.27, brass, 1, 0.15, 'tip');
      }
      let eye = frame(skull, [0, -1.16, 2.88], k * 0.438, 0.02, 0);
      let height = 1 - blink * 0.95;
      ball(eye, [0, 0, 10.15], [3.57, 4.33 * height, 1.26], black, 0, 0.21, [0, 0, k * 0.19], 'orb');
      if (height > 0.24) {
        ball(eye, [0, -0.68, 11.02], [2.99, 3.12 * height, 0.71], ir, 0, 0.1);
        ball(eye, [0, 0.13, 11.56], [1.59, 2.85 * height, 0.45], black, 0, 0);
        bead(eye, [-1.05, 1.64 * height, 11.98], 1.06, 0xffffff, 2, 0);
        bead(eye, [1.25, -1.55 * height, 11.93], 0.4, white, 2, 0);
      }
      if (fox || bird || force > 0.3)
        ball(eye, [0.5 * k, 3.92, 9.99], [3.95, 0.93, 0.91], dark, 0, 0.12, [0, 0, k * 0.48]);
      if (!bird) {
        for (let j = 0; j < 2; j++)
          stick(
            eye,
            [3.32 * k, -2.3 - j * 1.32, 9.89],
            [7.11 * k, -1.7 - j * 1.93, 7.47],
            0.62,
            c,
            0,
            0.06,
            'tip',
          );
        ball(skull, [k * 1.96, -4.27, 12.38], [2.85, 2.08, fox ? 3.3 : 2.02], white, 5, 0.04);
        stick(
          skull,
          [0, -5.08, fox ? 15.31 : 14.25],
          [k * 2.14, -5.7, fox ? 14.88 : 13.98],
          0.24,
          black,
          0,
          0,
        );
      }
    }
    if (bird) stick(skull, [0, -3.4, 12.2], [0, -5.7, 18], 2.96, brass, 1, 0.19, 'tip');
    else ball(skull, [0, -3.29, fox ? 15.63 : 14.45], [1.51, 0.98, 0.81], black, 0, 0.07);
    solid(skull, 'box', [0, 5.47, 12.27], [1.57, 1.57, 0.55], c, 0, 0.12, [0, 0, PI / 4]);
    for (let i = 0; i < tier * 3; i++) {
      let a = t * 2.5 + (i * TAU) / (tier * 3);
      solid(root, 'chip', [cos(a) * 23, 3 + sin(a * 2) * 4, sin(a) * 23], [1.84, 3.3, 1.84], c, 1, 0.18, [
        a,
        0,
        a * 0.6,
      ]);
    }
    if (floor) skull[3][1] += floor(ground);
    return skull[3];
  }
  return { fighter: fighter3, animal, brush, fadeColor };
})();
