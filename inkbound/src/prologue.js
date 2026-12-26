let introTime = 0,
  cueIndex = 0;
const prologueCues = [
  [1.04, 'swish'],
  [1.88, 'swish'],
  [2.52, 'hit'],
  [3.54, 'ping'],
  [4.36, 'quake'],
  [5.22, 'cat'],
  [6.39, 'hit'],
  [7.35, 'quake'],
];
const waking = [
  // x of feet, floor, head x, head y, pose, time, facing
  [975, 975, 974, 906, 'walker', 0.92, -1],
  [895, 980, 891, 904, 'walker', 1.13, -1],
  [830, 979, 829, 906, 'walker', 1.38, -1],
  [795, 977, 784, 889, 'walker', 1.59, -1],
  [1110, 955, 1110, 888, 'walker', 1.34, 1],
  [1310, 980, 1320, 899, 'walker', 1.72, 1],
  [130, 1077, 134, 1006, 'walker', 1.76, 1],
  [284, 932, 277, 879, 'archer', 1.15, 1],
  [366, 927, 371, 870, 'archer', 1.38, 1],
  [482, 934, 483, 873, 'archer', 1.65, 1],
  [562, 917, 555, 876, 'archer', 1.92, 1],
  [714, 864, 718, 802, 'archer', 2.19, 1],
  [787, 861, 780, 817, 'archer', 2.34, 1],
  [1252, 728, 1252, 650, 'walker', 1.54, -1],
  [1374, 724, 1384, 650, 'walker', 1.31, -1],
  [1481, 727, 1492, 653, 'walker', 1.18, -1],
  [592, 557, 577, 477, 'walker', 1.08, 1],
  [451, 702, 450, 636, 'walker', 1.58, 1],
  [870, 219, 865, 127, 'walker', 1.63, 1],
  [1038, 235, 1031, 134, 'walker', 1.39, 1],
  [1286, 228, 1298, 129, 'walker', 1.2, -1],
];
function firstStrokes(u) {
  for (let pass = 0; pass < 2; pass++)
    for (const [x, y, hx, hy, type, delay, face] of waking) {
      const w = u - delay;
      if (w <= 0) continue;
      const appear = smooth(0, 0.35, w),
        isBow = type === 'archer';
      let h = y - hy,
        shade = x > 1050 ? '#d6d1ca' : x > 645 ? '#d0cbc4' : '#c1bcb6';
      c.save();
      c.globalAlpha *= appear;
      if (!pass) {
        c.shadowColor = shade;
        c.shadowBlur = 7;
        disc(hx, hy, isBow ? 22 : 18, shade);
        line([hx, hy, x, y - 9], shade, isBow ? 40 : 28);
        line([x - 16, y - 2, x, y - 33, x + 16, y - 2], shade, 16);
        if (isBow) disc(hx - 5, hy, 36, shade, null, 1, 33);
        else line([x - 17, hy + 35, hx, hy + 16, hx + 17, hy + 29], shade, 16);
        if (x === 1252) line([1251, 659, 1215, 729, 1231, 684, 1247, 719], shade, 13);
        if (isBow) disc(hx - 10, hy, 37, shade, null, 1, 37);
        c.restore();
        continue;
      }
      const run = max(0, w - 0.32),
        step = run * 7,
        draw = clamp((run % 1.18) * 1.5);
      const dx = isBow ? 0 : face * (min(140, run * 31) + 4 * sin(step) * appear),
        dy = isBow ? 0 : -3 * abs(sin(step));
      fighter(x + dx, y + dy, h / 59, face, step, type, {
        walk: isBow ? 0.08 : appear,
        paper: shade,
        blank: w < 0.8,
        pull: draw,
      });
      if (isBow && run > 1.18) {
        const f = (run % 1.18) * 480;
        const a = x + face * (f + 22),
          b = hy + 12 - f * 0.1 + f * f * 0.000095;
        line([a - face * 37, b + 2, a, b], ink, 2);
        shape([a - 3, b - 3, a + 8, b, a - 3, b + 3], scarlet);
        line([a - face * 65, b + 2, a - face * 36, b + 2], cream, 1.8);
      }
      c.restore();
    }
}
function flatIntro(u) {
  if (u >= 8.55) {
    home();
    return;
  }
  while (cueIndex < prologueCues.length && u >= prologueCues[cueIndex][0])
    playSound(prologueCues[cueIndex++][1]);
  const img = sprites.whiteboard;
  const arrive = smooth(0.1, 3.85, u),
    wake = smooth(3.1, 4.35, u),
    glide = smooth(4, 6.6, u),
    fly = smooth(6.15, 7.63, u),
    burst = smooth(7.32, 8.38, u);
  const zoom0 = min(W / 1707, H / 1280),
    zoom1 = min(W / 624, H / 365);
  let zoom = mix(zoom0, zoom1, arrive) * mix(1, 1.23, glide) * mix(1, 1.22, fly);
  const tx = mix(854, 976, arrive) + glide * 71 - fly * 32,
    ty = mix(640, 810, arrive) - 78 * fly;
  c.fillStyle = '#151412';
  c.fillRect(0, 0, W, H);
  c.save();
  c.globalAlpha = 0.25;
  c.filter = 'blur(15px)';
  const back = max(W / 1707, H / 1280) * 1.1;
  c.drawImage(img, (W - 1707 * back) / 2, (H - 1280 * back) / 2, 1707 * back, 1280 * back);
  c.restore();
  c.save();
  c.translate(W / 2, H / 2);
  c.rotate(sin(u * 0.87) * arrive * 0.016);
  c.scale(zoom, zoom);
  c.translate(-tx, -ty);
  c.drawImage(img, 0, 0);
  firstStrokes(u);
  // Match the large still figure at (1029,767) before letting it step off the board.
  let pop = smooth(2.22, 2.93, u);
  if (pop > 0) {
    c.save();
    c.globalAlpha = pop;
    const shade = '#d0cbc4';
    c.shadowBlur = 4;
    c.shadowColor = shade;
    disc(1030, 767, 19, shade);
    line([1010, 813, 1030, 781, 1047, 804], shade, 12);
    line([1014, 862, 1029, 817, 1043, 860], shade, 14);
    line([1029, 768, 1029, 830], shade, 12);
    c.restore();
  }
  if (u > 3.4) {
    let r = smooth(3.46, 5.54, u);
    c.save();
    c.globalAlpha = r * 0.7;
    c.fillStyle = '#fff5e6';
    c.fillRect(0, 0, 1707, 1280);
    c.restore();
    c.save();
    c.globalAlpha = r;
    for (let k = 0; k < 3; k++) {
      let p = clamp((u - 3.4 - k * 0.28) * 0.64);
      c.globalAlpha = r * (1 - p);
      disc(1030, 783, 211 * p, '#ec39210a', k ? cream : scarlet, 1.6 * (1 - p));
    }
    c.restore();
  }
  if (fly > 0) {
    c.save();
    c.globalAlpha = fly;
    c.fillStyle = '#fbefda';
    c.fillRect(0, 0, 1707, 1280);
    disc(1033, 744, 68 * fly, scarlet);
    for (let j = 0; j < 48; j++) {
      const a = j * 2.39996;
      disc(1033 + cos(a) * (63 + (j % 12)), 744 + sin(a) * (65 + (j % 10)), (j % 4) * 0.7, scarlet);
    }
    c.restore();
  }
  const petIn = smooth(4.3, 5.36, u),
    petX = 1117 + 12 * petIn - 16 * fly,
    petY = 807 + 24 * petIn + cos(u * 4.5) * 6 - 52 * fly;
  if (u > 4.27) {
    const q = sin(PI * petIn);
    glow(petX, petY - 20, 24 + 53 * q, '#ffb34b', q + 0.3);
    flare(petX, petY - 20, 42 * q);
    spirit(petX, petY, (petIn + 0.28 * q) * (1.34 + 0.42 * fly), -1, u, 0, 0, q);
  }
  if (pop > 0) {
    c.save();
    c.globalAlpha = pop;
    const heroX = 1030 + 8 * glide - 31 * fly,
      heroY = 859 - 54 * fly - 13 * sin(fly * PI);
    disc(heroX, 859, 27 * pop, '#31231635', null, 0, 4 * (1 - fly));
    if (wake < 0.02) {
      fighter(heroX, heroY, 1.55, -1, u, 'walker', { blank: true, walk: 0, paper: '#d9d5ce' });
    } else {
      fighter(heroX, heroY, 1.51 + 0.32 * fly, -1, u * 3, 'hero', {
        walk: 0.07,
        time: u,
        jump: fly,
        awake: wake,
        arm: Arms.preferred(),
        swing: 0.49 * sin(fly * 1.6),
      });
    }
    c.restore();
  }
  if (u > 2.74 && u < 4.24) {
    let k = sin((PI * (u - 2.74)) / 1.5);
    glow(1027, 773, 64 * k, '#ff6229', 0.68);
    flare(1025, 772, 24 * k, '#ffb852');
    line([1022 - 86 * k, 772, 1027 + 89 * k, 771], scarlet, 0.9 * k);
  }
  c.restore();
  if (wake > 0) petals(u, wake * 0.84);
  const v = c.createRadialGradient(W * 0.5, H * 0.5, min(W, H) * 0.16, W * 0.5, H * 0.5, hypot(W, H) * 0.55);
  v.addColorStop(0, '#0e0a0400');
  v.addColorStop(1, '#100801a9');
  c.save();
  c.globalAlpha = 1 - fly;
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  c.restore();
  const bars = H * 0.057 * smooth(0.1, 1.4, u);
  c.fillStyle = '#15120f';
  c.fillRect(0, 0, W, bars);
  c.fillRect(0, H - bars, W, bars);
  if (burst > 0) {
    c.save();
    c.translate(W * 0.5, H * 0.53);
    c.rotate(-0.35);
    const size = hypot(W, H),
      tip = mix(size, -size, clamp(burst * 2.5));
    for (let j = 0; j < 86; j++) {
      const r = sin(j * 2.37),
        off = (j / 86 - 0.5) * size * 1.8 * burst;
      line(
        [size, off, tip + r * size * 0.12, off + r * 9],
        j < 7 || j > 80 ? scarlet : ink,
        size * (0.004 + 0.037 * burst),
      );
    }
    c.restore();
    c.save();
    c.globalAlpha = smooth(0.73, 1, burst);
    c.fillStyle = cream;
    c.fillRect(0, 0, W, H);
    c.restore();
  }
}
function startIntro() {
  panel = '';
  mode = 'intro';
  introTime = cueIndex = 0;
  soundtrack.restart();
  displayMode();
}
