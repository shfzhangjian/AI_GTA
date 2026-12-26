// A moving camera shared by the opening shot, the living title and the turntable.
let boardPaint,
  titleTime = 0;
const gallery = { arm: Arms.preferred(), yaw: 0, pitch: 0.12, drag: null, auto: true, act: 0, time: 0, speed: 1 };
const sequenceCues = [
  [1.15, 'swish'],
  [1.98, 'swish'],
  [2.68, 'hit'],
  [3.47, 'ping'],
  [4.52, 'cat'],
  [5.83, 'swish'],
  [6.46, 'ping'],
  [7.36, 'quake'],
  [7.7, 'swish'],
  [8.08, 'swish'],
  [8.87, 'swish'],
  [9.13, 'hit'],
  [10.08, 'ping'],
];
const filmEnd = 11.8;
function drawingSurface(t) {
  boardPaint ??= surface(1707, 1280);
  const screen = c;
  try {
    c = boardPaint.getContext('2d');
    c.save();
    c.lineCap = c.lineJoin = 'round';
    c.drawImage(sprites.whiteboard, 0, 0);
    firstStrokes(t);
    // Coordinates are in original photo pixels, including the little wobble in the legs.
    const a = smooth(2.15, 2.91, t);
    if (a > 0) {
      c.save();
      c.globalAlpha = a;
      let shade = '#d0cbc4';
      c.shadowBlur = 4;
      c.shadowColor = shade;
      disc(1030, 767, 19, shade);
      line([1010, 813, 1030, 781, 1047, 804], shade, 12);
      line([1014, 862, 1029, 817, 1043, 860], shade, 14);
      line([1029, 768, 1029, 830], shade, 12);
      c.restore();
    }
    let r = smooth(3.1, 5.7, t);
    if (r) {
      c.save();
      c.globalAlpha = r * 0.84;
      c.fillStyle = '#fff2de';
      c.fillRect(0, 0, 1707, 1280);
      for (let i = 0; i < 3; i++) {
        let p = clamp((t - 3.1 - 0.37 * i) * 0.58);
        if (p > 0) {
          c.globalAlpha = sin(PI * p);
          disc(1030, 793, 243 * p, '#fb43160b', i ? cream : scarlet, 2 * (1 - p));
        }
      }
      c.globalAlpha = r * 0.37;
      disc(1031, 795, 76, '#f96330');
      c.restore();
    }
    c.restore();
  } finally {
    c = screen;
  }
  return boardPaint;
}
function filmGrain(v, bar) {
  const g = c.createRadialGradient(W * 0.51, H * 0.45, min(W, H) * 0.21, W * 0.5, H * 0.49, hypot(W, H) * 0.57);
  g.addColorStop(0, '#24141200');
  g.addColorStop(1, '#1c0e0fc0');
  c.save();
  c.globalAlpha = v;
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
  c.fillStyle = '#110f12';
  c.fillRect(0, 0, W, H * 0.062 * bar);
  c.fillRect(0, H * (1 - 0.062 * bar), W, H * 0.062 * bar);
}
function lensHit(pos, k, col) {
  if (k < 0.001 || pos.den < 1) return;
  c.save();
  c.translate(pos.x, pos.y);
  c.globalAlpha = k;
  glow(0, 0, H * 0.25, col, 0.35);
  flare(0, 0, k * H * 0.066, '#ffb046');
  for (let i = 0; i < 4; i++) {
    let w = k * min(W, H) * (0.66 - 0.09 * i),
      h = (i + 1) * 0.85;
    shape([-w, 0, 0, -h, w, 0, 0, h], i === 3 ? '#fffadd' : col);
    c.rotate(0.028 * i);
  }
  c.restore();
}
function groundPulse(v, pos, age) {
  if (age <= 0 || age >= 1.25) return;
  const q = Ink3.scope(pos, v),
    f = clamp(age / 1.25);
  c.save();
  c.globalAlpha = (1 - f) ** 2;
  for (let i = 0; i < 3; i++) {
    let r = q.k * (7 + 126 * (1 - (1 - f) ** 3) - 6 * i);
    if (r > 0.01) disc(q.x, q.y, r, '#ff9b1726', i ? '#ffb133' : cream, 4.4 * (1 - f), r * 0.155);
  }
  c.restore();
}
function stageDebris(m, t) {
  if (t <= 0 || t > 1.64) return;
  for (let i = 0; i < 50; i++) {
    let a = i * 2.399,
      r = 19 + t * (26 + 53 * abs(cos(i * 17))),
      y = (44 + 69 * abs(sin(i * 4))) * t - 93 * t * t;
    if (y < 0) continue;
    let s = 1 + 1.91 * abs(sin(i * 12));
    Ink3.solid(
      m,
      'chip',
      [cos(a) * r, y, sin(a) * r],
      [s, s * 1.94, s * 0.82],
      i % 3 ? 0x482e29 : 0xff8625,
      4,
      0.12,
      [a, 11 * t, i + t * 4],
    );
  }
}
function titlePlacement() {
  const mobile = W / H <= 1.2;
  return {
    cx: W * (mobile ? 0.5 : 0.665),
    cy: H * (mobile ? 0.255 : 0.475),
    f: mobile ? min(H * 0.64, W * 1.09) : min(H * 1.158, W * 0.762),
  };
}
function beyond(view, t, veil = 1) {
  // Three depth layers remain in the same coordinate frame throughout the orbit.
  const a = Ink3;
  a.fade = veil;
  Garden.hills(view, t);
  a.flush(false);
  a.fade = veil * 0.94;
  const root = a.frame(a.I, [0, -20, -252], -0.21, 0, 0, 1.8);
  Garden.hall(a.frame(root, [102, -40, -22], -0.26), 2, false);
  Garden.pine(a.frame(root, [-90, 0, 8], 0.32), false, true, t);
  Garden.pine(a.frame(root, [104, 0, 41], 0.72, 0, 0, 1.36), true, true, t);
  Garden.pine(a.frame(root, [-151, 0, -79], 0.11, 0, 0, 0.93), true, false, t);
  Garden.pine(a.frame(root, [-18, -8, -64], 0.81, 0, 0, 0.65), false, false, t);
  Garden.bridge(a.frame(root, [-29, 8, 35], 0.32));
  for (let k = -5; k <= 6; k++) {
    let s = 1.68 + 0.61 * sin(k * 7.84);
    a.solid(
      root,
      'rock',
      [k * 25, -40, 67 + 16 * sin(k * 2)],
      [28, 28 * s, 24],
      k % 2 ? 0x52433c : 0x646155,
      4,
      0.16,
      [0.11 * k, 0.1, 0.12],
      0,
    );
  }
  a.flush(false);
  a.fade = 1;
}
function posterShade(v) {
  if (!v) return;
  const mobile = W / H <= 1.2;
  let shade = mobile
    ? c.createLinearGradient(0, H * 0.29, 0, H * 0.64)
    : c.createLinearGradient(W * 0.02, 0, W * 0.68, 0);
  if (mobile) {
    shade.addColorStop(0, '#faecd700');
    shade.addColorStop(0.68, '#faecd7fd');
    shade.addColorStop(1, '#faecd7');
  } else {
    shade.addColorStop(0, '#faefdfff');
    shade.addColorStop(0.44, '#faefdfef');
    shade.addColorStop(1, '#faecdb00');
  }
  c.save();
  c.globalAlpha = v;
  c.fillStyle = shade;
  c.fillRect(0, 0, W, H);
  c.globalAlpha = v * 0.14;
  c.font = 'italic 600 ' + min(W, H) * 0.033 + 'px Georgia';
  c.fillStyle = '#76461f';
  c.rotate(-0.08);
  if (!mobile) {
    c.fillText('eⁱπ + 1 = 0', W * 0.05, H * 0.146);
    c.fillText('x² + y² = r²', W * 0.29, H * 0.856);
    c.fillText('1 + 1 = ?', W * 0.016, H * 0.974);
  }
  c.restore();
}
function introFrame(t) {
  if (!Ink3.enabled) return flatIntro(t);
  if (t >= filmEnd) {
    home();
    return;
  }
  while (cueIndex < sequenceCues.length && t >= sequenceCues[cueIndex][0])
    playSound(sequenceCues[cueIndex++][1]);
  film(t, false);
}
function film(t, menu = false) {
  const a = Ink3,
    S = (lo, hi) => smooth(lo, hi, t);
  const { cx, cy, f } = titlePlacement(),
    vert = W / H <= 1.2;
  const push = S(0.23, 3.54),
    wake = S(2.63, 4.29),
    focus = S(3.31, 4.9),
    petIn = S(4.31, 5.3);
  const collect = S(5.05, 5.99),
    jump = S(5.92, 7.41),
    soar = sin(jump * PI);
  const portal = S(5.23, 6.52),
    roll = S(5.83, 7.64),
    settle = S(9.15, 11.76),
    lit = S(4.79, 6.39);
  const strike = clamp((t - 8.61) / 1.07),
    action = sin(PI * strike);
  const breath = t - filmEnd;
  const z = 23 * wake + 82 * jump,
    high = soar * 40,
    side = sin(jump * PI) * 7;
  const hit = max(0, 1 - abs(t - 7.41) * 4.37);
  const recoil = S(7.29, 7.48) * (1 - S(7.48, 8.27));
  const knee = collect * (1 - S(5.92, 6.25)) + 0.96 * recoil + 0.51 * S(8.16, 8.66) * (1 - S(8.66, 9.09));
  const aspect = min(1, (W / H) * 0.96);
  const focal = mix(min(H * 1.12, W * 1.32), f, settle);
  const far = focal / (1.515 * min(W / 1707, H / 1280));
  const startDist = Math.exp(mix(Math.log(far), Math.log(235), push));
  let radius = startDist - 81 * focus + 30 * petIn + 23 * roll - 61 * S(7.51, 8.74) + 37 * S(8.73, 9.74);
  radius -= 29 * S(4.02, 4.67) * (1 - S(4.71, 5.45));
  radius += sin(breath * 1.31) * 1.26 * settle;
  const flourish = S(7.3, 7.83) * (1 - S(8.44, 8.98));
  radius += 24 * flourish;
  const originX = -15 * flourish + mix(-176 / 1.515, 0, push) + 13 * petIn + 9 * roll - 10 * S(7.47, 8.99);
  const originY = 10 * flourish + mix(219 / 1.515, 34, push) + 13 * focus + high * 0.9 - 12 * roll - 6 * knee;
  const yaw =
    -0.12 * S(1.55, 3.17) +
    0.58 * focus -
    0.92 * S(4.8, 6.73) +
    1.03 * S(6.46, 8.43) -
    0.74 * S(8.55, 11.72) +
    0.12 * sin(0.54 * breath) * settle;
  const pitch =
    0.018 * push - 0.052 * focus + 0.197 * S(5.17, 6.91) - 0.209 * S(6.97, 7.86) + 0.171 * S(8.68, 10.68);
  const view = a.camera(
    [originX, originY, z],
    yaw,
    pitch,
    radius,
    focal,
    mix(W * 0.5, cx, settle) + hit * sin(t * 45) * 4,
    mix(H * 0.5, cy, settle) + hit * sin(t * 92) * 9,
    0.024 * sin(t * 1.67) * push * (1 - settle) - 0.075 * soar + 0.043 * action,
  );
  view.fog = 0.81;
  view.flat = 1 - wake;
  if (lit > 0) {
    Garden.sky(
      mix(W * 0.41, cx + f * 0.08, settle) - yaw * f * 0.25,
      mix(H * 0.23, cy - f * 0.105, settle),
      f * 0.25,
      t,
    );
  } else {
    c.fillStyle = '#1b1816';
    c.fillRect(0, 0, W, H);
  }
  a.begin(view, t, 1 - wake);
  if (lit > 0.001) {
    beyond(view, t, lit);
    c.save();
    c.filter = 'blur(' + max(1.25, px * 2.7) + 'px)';
    a.paint(0.78);
    c.restore();
    a.begin(view, t, 1 - wake);
  }
  if (portal < 1) {
    const surface = drawingSurface(t);
    if (location.protocol === 'file:' && !sprites.whiteboard.src.startsWith('data:'))
      sourcePlate(surface, 1 - portal, view);
    else a.board(surface, 1 - portal);
  }
  if (portal > 0.05) {
    let floor = a.frame(a.I, [10, -3 * (1 - portal), 105], t * 0.025, 0, 0, 0.77 + 0.23 * portal);
    a.fade = portal;
    Garden.discStage(floor);
    a.flush(false);
    a.fade = 1;
  }
  const pop = S(2.16, 2.87);
  let hero, cat;
  if (pop > 0) {
    a.fade = pop;
    const m = a.frame(
      a.I,
      [side, high, z + 0.1],
      0.28 * petIn - 0.94 * jump + 0.934 * S(6.69, 7.69) - 0.564 * settle + 0.02 * sin(t * 2) * wake,
      0,
      -0.09 * soar,
      [1, 1, 0.027 + 0.973 * wake],
    );
    hero = Rigs.fighter(m, {
      t,
      open: wake,
      spin: clamp((t - 7.58) / 1.03),
      stream: menu ? 'title' : 'film',
      arm: Arms.preferred(),
      draw: S(3.78, 4.62),
      jump: soar,
      crouch: knee,
      walk: 0,
      air: soar,
      lower: 0.665 * settle,
      glance: 0.46 * S(3.67, 4.62) - 0.59 * S(5.12, 6.18) + 0.39 * roll - 0.1 * settle,
      tilt: -0.18 * S(2.96, 3.66) + 0.11 * petIn + 0.28 * knee,
      curious: S(3.27, 3.79) * (1 - S(5.03, 5.75)),
      blink: max(0, 1 - abs(t - 4.86) * 17),
      turn: -0.41 * knee + 0.17 * soar + 0.29 * settle,
      free: petIn * (1 - collect),
      lean: -0.12 * petIn + 0.08 * roll,
      swing: strike > 0 && strike < 1 ? strike : 0,
      side: 2.54 * settle,
    });
    a.fade = 1;
  }
  if (petIn > 0.001) {
    const pose = Companions.exhibit(0, t, 0).pose,
      land = S(7.09, 7.44);
    pose.sit *= land;
    pose.sniff *= land;
    pose.wave = max(pose.wave * land, sin(PI * petIn));
    pose.flight = 1 - land;
    pose.reach = soar * 0.64;
    pose.land = sin(PI * S(7.4, 7.71));
    pose.look = 0.17 - 0.4 * soar + 0.26 * sin(t * 1.83);
    pose.pitch = -0.17 + 0.12 * sin(t * 2.44);
    const px = 36 + 6 * petIn + 7 * soar + 2.66 * sin(t * 1.61) * (1 - land);
    const py = (18 + 9 * sin(PI * petIn) + 2 * sin(3 * t)) * (1 - land) + high * 0.87;
    const root = a.frame(
      a.I,
      [px, py, z - 4 - 12 * soar + land * 9],
      -0.59 + 0.21 * sin(t * 1.9) * (1 - land),
      0,
      0,
      petIn * (1.09 + 0.08 * sin(petIn * PI)),
    );
    cat = Rigs.animal(root, 0, t, 0.63 * action, 0, pose);
  }
  stageDebris(a.frame(a.I, [0, 0, 105]), t - 7.41);
  a.flush(roll > 0.61);
  a.paint();
  if (hero) {
    lensHit(a.scope(hero.face, view), sin(S(3.03, 3.92) * PI), '#ff641a');
    if (cat) lensHit(a.scope(cat, view), sin(petIn * PI) * 0.86, '#fbb849');
    if (hero.nib) lensHit(a.scope(hero.nib, view), 0.44 * action, '#ff5d16');
  }
  groundPulse(view, [0, 0, 105], t - 7.41);
  if (hero?.nib) Quill.ribbon(menu ? 'title' : 'film', view, t, Arms.preferred());
  if (t > 4.62) petals(t, 0.78 * S(4.62, 6.3));
  filmGrain(0.77 * (1 - settle), S(0.27, 1.8) * (1 - settle));
  posterShade(settle);
}
function menuFrame(dt) {
  if (!Ink3.enabled) {
    Garden.sky(0.64 * W, 0.35 * H, 0.25 * H, elapsed);
    fighter(0.65 * W, 0.72 * H, 5, -1, elapsed, 'hero', { time: elapsed, walk: 0.1, arm: Arms.preferred() });
    posterShade(1);
    return;
  }
  if (panel === 'studio') {
    stage.dataset.drawn = 'studio';
    turntable(dt);
    return;
  }
  if (panel && titleTime > 0 && stage.dataset.drawn === 'menu') return;
  stage.dataset.drawn = 'menu';
  titleTime += dt;
  film(filmEnd + titleTime, true);
}

// Browser-local source builds can mark their photo canvas as cross-origin.
// Project narrow strips of that one opening prop when texture upload is unavailable.
function sourcePlate(sheet, alpha, view) {
  c.save();
  c.globalAlpha = alpha;
  for (let i = 0; i < 1707; i += 4) {
    let y = clamp(859 - view.center[1] * 1.515, 0, 1280);
    const q = (x, y) => Ink3.scope([(x - 1030) / 1.515, (859 - y) / 1.515, -0.65], view);
    const v = q(i, y),
      u = q(i + 4, y),
      w = q(i, y + 1);
    if (v.den < 1) continue;
    c.save();
    c.transform((u.x - v.x) / 4, (u.y - v.y) / 4, w.x - v.x, w.y - v.y, v.x, v.y);
    c.drawImage(sheet, i, 0, 4.45, 1280, 0, -y, 4.45, 1280);
    c.restore();
  }
  c.restore();
}
function turntable(dt) {
  const a = Ink3,
    g = gallery,
    narrow = W / H < 1.04;
  if (!a.enabled) return;
  const speed = g.speed;
  g.time += dt * speed;
  if (g.auto) g.yaw += dt * 0.264;
  const t = g.time,
    period = t % 2.33,
    solo = !!g.solo,
    sample = Companions.exhibit(chosen, t, g.act, solo),
    attack = g.act === 2,
    run = g.act === 1,
    bow = g.act === 3,
    spin = g.act === 4,
    leap = g.act === 5,
    rolling = g.act === 6,
    legs = g.act === 7,
    demo = !solo && (legs || attack) ? Technique.demo(t, legs, g.arm) : null,
    flying = demo?.kind === 'flying',
    form = Martial.pose(flying ? 5 : g.act, period);
  const hint = $('.gallery-hint');
  if (hint && demo && hint.dataset.item !== demo.kind) {
    hint.dataset.item = demo.kind;
    hint.textContent = Technique.names[demo.kind] + '　·　再点换招';
  }
  if (flying) form.z *= 0.39;
  const motion = demo
    ? Technique.sample(demo, clamp((period - (flying ? 0.18 : 0.34)) / (flying ? 0.98 : 1.18)), form.z)
    : null;
  let s = attack ? clamp((period - 0.43) / 1.05) : 0,
    arm = sin(s * PI);
  let crouch = attack ? smooth(0, 0.4, period) * (1 - smooth(0.52, 0.92, period)) : 0;
  const v = a.camera(
    solo
      ? [0, chosen === 2 ? 43 : 27 + (chosen === 0 ? sample.pos[1] * 0.75 : 0), 0]
      : legs
        ? [-6, 38 + form.z * 0.37, 0]
        : leap
          ? [-8, 44 + form.z * 0.37, 0]
          : spin
            ? [-12, 44, 1]
            : [0, 34, 0],
    g.yaw,
    g.pitch,
    solo
      ? chosen === 2
        ? 166
        : chosen === 1
          ? 148
          : 142
      : (g.arm === 2 || g.arm === 1) && !bow && !leap && !rolling
        ? (g.arm === 2 ? 258 : 219) * (narrow ? 1.14 : 1)
        : legs
          ? 209
          : attack
            ? 224
            : leap
              ? 273
              : rolling
                ? 200
                : spin
                  ? 192
                  : 164,
    solo ? min(H * 1.19, W * 0.98) : spin ? min(H * 1.175, W * 1.01) : min(H * 1.26, W * 1.061),
    W * 0.5,
    H * (narrow ? 0.466 : 0.452),
  );
  v.fog = 0.81;
  Garden.sky(W * 0.5 + W * 0.29 * cos(g.yaw + 0.57), H * 0.296, min(W, H) * 0.207, t);
  a.begin(v, t);
  Garden.hills(v, t);
  a.flush(false);
  a.paint(0.67);
  a.begin(v, t);
  Garden.discStage(a.frame(a.I, a.zero, 0, 0, 0, 0.839));
  a.flush();
  let body;
  if (!solo) {
    let hero = a.frame(
      a.I,
      [
        rolling
          ? -42 + 39 * (smooth(0.29, 0.29 + Martial.rollLength, period) - smooth(1.32, 2.29, period))
          : -19,
        form.z,
        0,
      ],
      rolling
        ? 0.95
        : legs
          ? -0.99
          : leap
            ? -0.61
            : attack
              ? -0.58 +
                (demo.kind === 'reverse' ? 2.6 * smooth(0, 0.4, period) * (1 - smooth(0.49, 0.93, period)) : 0)
              : -0.15,
      0,
      0,
      1.04,
    );
    body = Rigs.fighter(hero, {
      kind: bow ? 'archer' : 'hero',
      t,
      walk: run ? 1 : 0,
      phase: 10 * t,
      swing: s,
      tech: motion,
      spin: spin ? clamp((period - 0.23) / 1.53) : 0,
      stream: 'gallery',
      arm: bow ? 0 : g.arm,
      ext: g.arm === 3 ? (spin ? 1 : motion?.ext || 0) : 1,
      pull: bow ? smooth(0.05, 1.8, period) * (1 - smooth(1.79, 1.92, period)) : 0,
      lower: !run && !attack && !rolling && !leap ? 0.62 : 0,
      crouch: 0.51 * crouch + form.brace,
      form,
      jump: form.air,
      lean: run ? 0.08 : 0,
      glance: 0.34 * sin(t * 1.33) + 0.24,
      tilt: -0.06,
      turn: 0.13 - 0.43 * crouch,
    });
  }
  const pet = a.frame(a.I, sample.pos, sample.yaw, 0, 0, solo ? 1.18 : 1.14);
  Rigs.animal(pet, chosen, t, arm, attack ? 2 : 0, sample.pose);
  a.flush(true);
  a.paint();
  if (!solo && (attack || spin)) Quill.ribbon('gallery', v, t, g.arm);
  if (!solo && attack) {
    if (body.nib) lensHit(a.scope(body.nib, v), 0.65 * arm, '#ffb133');
  }
  petals(t, 0.41);
  filmGrain(0.46, 0);
}
function attachGallery() {
  const handler = $('#rotate');
  handler.onpointerdown = (e) => {
    handler.setPointerCapture(e.pointerId);
    gallery.drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    gallery.auto = false;
    $('[data-act="rotate"]').classList.remove('on');
  };
  handler.onpointermove = (e) => {
    const g = gallery,
      drag = g.drag;
    if (!drag || e.pointerId !== drag.id) return;
    g.yaw -= (e.clientX - drag.x) * 0.012;
    g.pitch = clamp(g.pitch + (e.clientY - drag.y) * 0.006, -0.21, 0.87);
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  handler.onlostpointercapture = () => (gallery.drag = null);
}
