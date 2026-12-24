// Scenery is built around the same anchors so a change of realm needn't
// reset patrols, defeated props, seals, or a co-op partner's position.
const Realms = (() => {
  const { frame, pt, solid, ball, stick, I, zero } = Ink3;
  const list = [
    {
      name: '枫庭',
      boss: '无穷之主',
      sign: '∞',
      arm: 0,
      col: 0xff9d21,
      ground: ['#fff9eb', '#f9eedb', '#e7d3b2'],
      sky: ['#efbf91', '#ffe5bf', '#fff1dc', '#e9c597'],
      fog: '#f8edd9',
      sun: '#ef4320',
      hint: '环形弹幕 · 双拳震地',
    },
    {
      name: '雪关',
      boss: '霜角枪王',
      sign: 'Δ',
      arm: 2,
      col: 0x6ceaff,
      ground: ['#f6ffff', '#d9eafa', '#a4c7df'],
      sky: ['#5388ae', '#b8daed', '#f4fbff', '#bbdced'],
      fog: '#dcefff',
      sun: '#fffde9',
      hint: '冰刺连阵 · 回马枪',
    },
    {
      name: '灯市',
      boss: '赤焰棍侯',
      sign: 'Σ',
      arm: 1,
      col: 0xff5627,
      ground: ['#e4c9ae', '#c6a6a8', '#96869f'],
      sky: ['#1b2248', '#514475', '#f69877', '#956585'],
      fog: '#ab8caa',
      sun: '#fff1be',
      hint: '莲火扩散 · 旋棍连扫',
    },
    {
      name: '竹海',
      boss: '青羽影使',
      sign: 'Ψ',
      arm: 3,
      col: 0x2af9bf,
      ground: ['#eff6d9', '#c6e0c9', '#87b6ab'],
      sky: ['#2f7776', '#9edac4', '#e9f4d1', '#8ac5ac'],
      fog: '#c5e5d7',
      sun: '#fff6da',
      hint: '疾影分身 · 交错飞刃',
    },
  ];
  const current = () => list[G?.realm || 0];
  const bossName = (f) => list[f?.variant || 0].boss;
  function change(i) {
    if (!playing()) return;
    if (Net.action('realm', i)) return;
    const g = G;
    g.realm = Number.isInteger(i) && list[i] ? i : (g.realm + 1) % 4;
    g.shift = g.time;
    playSound('swish', 0.7, 0.71);
    if (!g.team) {
      preferences.realm = g.realm;
      save();
    }
    notice(current().name + '　·　' + bossName(g.boss || { variant: g.realm }), 1.35);
  }
  function kind(o) {
    const k = o.kind;
    if (!G?.realm || k === 3) return k;
    if (G.realm === 1) return k === 4 || k === 5 ? 7 : k;
    if (G.realm === 2) return k === 4 || k === 2 ? 8 : k === 5 ? 3 : k;
    return k === 5 || k === 1 || k === 0 ? 4 : k === 4 ? 9 : k;
  }
  function ornament(m, k, t, seed) {
    const box = (o, p, s, col, mat = 3) => solid(o, 'box', p, s, col, mat, 0.16);
    if (k === 7) {
      for (let j = -2; j < 3; j++) {
        const p = frame(m, [j * 10, 0, 5 * sin(j)], j * 1.32, 0.12 * cos(seed + j), -0.17 * j);
        const h = 99 - 24 * abs(j) + 13 * cos(seed + j);
        stick(p, [0, -1, 0], [0, h, 0], 10, 0x75b9df, 1, 0.21, 'tip');
        stick(p, [0, 5, 3], [0, h - 1, 0], 6, 0xc9f7ff, 1, 0.06, 'tip');
        stick(p, [0, 7, 3], [0, h * 0.81, 0], 2.5, 0xffffff, 2);
      }
    } else if (k === 8) {
      for (const s of [-1, 1]) {
        box(m, [s * 26, 43, 0], [2, 44, 2], 0x502134);
        box(m, [s * 26, 6, 0], [5, 7, 5], 0x3b384a);
      }
      box(m, [0, 86, 0], [38, 2, 3], 0x883831);
      for (let j = -1; j <= 1; j++) {
        const p = frame(m, [j * 20, 85, 0], 0, 0.11 * sin(t + seed), 0.15 * sin(t * 1.89 + j + seed));
        const y = -13 - (j ? 8 : 0);
        stick(p, zero, [0, y - 18, 0], 0.54, 0xeabb63);
        ball(p, [0, y, 0], [8, 11, 8], 0xff4720, 2, 0.13);
        for (const sign of [-1, 1]) stick(p, [0, y + 9 * sign, 0], [0, y + 11 * sign, 0], 5, 0x421829);
        for (let i = 0; i < 6; i++) {
          const fl = frame(p, [0, y, 0], (i * PI) / 3);
          stick(fl, [0, -9, 4], [0, 0, 8], 0.62, 0xffd88e, 2);
          stick(fl, [0, 0, 8], [0, 9, 4], 0.62, 0xffd88e, 2);
        }
        stick(p, [0, y - 12, 0], [0, y - 22, 0], 1.48, 0xfd6c37, 2);
      }
    } else if (k === 9) {
      for (const s of [-1, 1]) {
        box(m, [s * 27, 54, 0], [3, 56, 3], 0x2a503f);
        for (let j = 0; j < 6; j++) box(m, [s * 27, j * 17 + 4, 0], [4, 1, 4], 0xc3a05c);
      }
      box(m, [0, 102, 0], [39, 4, 5], 0x1a3834);
      box(m, [0, 87, 0], [34, 2, 3], 0x405043);
      for (const j of [-1, 1]) {
        const p = frame(m, [j * 15, 87, 0], 0, 0.12 * sin(t + seed), 0.03);
        box(p, [0, -23, 0], [6, 23, 0.67], 0x08775f);
        solid(p, 'box', [0, -19, 1], [3, 3, 0.29], 0xffdb82, 2, 0, [0, 0, 0.79]);
      }
    }
  }
  function weather(t) {
    if (!G.realm) {
      petals(t, 0.42);
      return;
    }
    const night = G.realm === 2,
      ice = G.realm === 1;
    c.save();
    for (const b of breeze) {
      const x = W * ((b.x + t * b.speed * 0.29) % 1.13) - W * 0.064,
        y = H * ((b.y + t * b.speed * 0.84) % 1.14) - H * 0.07;
      const r = b.size * (0.59 + 0.22 * sin(t + b.i));
      c.globalAlpha = 0.32 + 0.32 * sin(t * 0.9 + b.i);
      if (ice) disc(x, y, r, '#ffffff');
      else if (night) {
        glow(x, H - y, r * 4.1, '#ff8b25', 0.63);
        disc(x, H - y, r * 0.73, '#ffd76e');
      } else line([x, y, x + r * 0.8, y + r * 3], '#e9fffc', 1.15);
    }
    c.restore();
  }
  function boss(f, g) {
    const id = g.realm,
      b = list[id];
    f.variant = id;
    f.arm = b.arm;
    f.r = [54, 47, 54, 39][id];
    f.speed = [85, 113, 90, 159][id];
    if (g.trial) {
      f.hp = f.maxhp = 1550;
      f.power = 15;
    }
    if (g.team) {
      f.hp = f.maxhp = round(f.hp * (1 + 0.56 * (g.team.length - 1)));
    }
  }
  function cast(g, f, p, a, furious) {
    const n = f.cycle;
    if (f.variant === 1) {
      if (n % 2) {
        const h = angle(f, p);
        for (let j = -2; j <= 3; j++) danger(at(p, h, j * 75), 46, 0.67 + 0.11 * (j + 2), f.power);
        if (furious) enemyVolley(f, h, 3, 0.2, 365);
      } else {
        enemyVolley(f, a, furious ? 9 : 5, 0.135, 332);
        f.returnMove = 'thrust';
      }
    } else if (f.variant === 2) {
      for (let j = 0; j < 8; j++) danger(at(p, (j * PI) / 4 + n * 0.45, 145), 57, 0.67 + 0.085 * j, f.power);
      if (n % 2) danger(p, 79, 1.27, f.power);
      if (furious) enemyVolley(f, a, 13, TAU / 13, 200);
    } else if (f.variant === 3) {
      enemyVolley(f, a, furious ? 7 : 3, 0.3, 325);
      if (n % 2 === 1)
        for (const side of [-1, 1]) {
          const w = spawn('runner', at(p, a + (side * PI) / 2, 178));
          w.arm = 3;
          w.hp = min(w.hp, 42);
        }
      for (let j = -1; j < 2; j++) danger(at(p, a + PI / 2, j * 93), 44, 0.92, f.power);
    }
    f.cd = [0, 2.38, 2.76, 2.13][f.variant] * (furious ? 0.82 : 1);
    wave(f, 168, ['', '#8ceeff', scarlet, jade][f.variant], 0.31);
  }
  function crown(head, spine, id, t) {
    const col = list[id].col;
    for (let k of [-1, 1]) {
      const shoulder = frame(spine, [k * 9, 14, 0], k * 0.57);
      if (id === 1) {
        for (const j of [-1, 0, 1]) {
          stick(
            shoulder,
            [k * 3, 0, j * 5],
            [k * (10 + j * 3), 15 - 5 * abs(j), -8 + j * 5],
            3.8,
            0x94e2ff,
            1,
            0.17,
            'tip',
          );
          stick(head, [3 * k, 9, j * 3], [k * (12 + j * 4), 26 - abs(j) * 5, -4], 2.6, col, 1, 0.12, 'tip');
        }
      } else if (id === 2) {
        ball(shoulder, zero, [8, 6, 7], 0xa62511, 1, 0.28);
        stick(shoulder, [0, 5, 2], [k * 2, 11, 3], 2.23, 0xffb530, 1, 0.1, 'tip');
        for (let j = 0; j < 4; j++)
          stick(
            head,
            [k * 6, 5, 0],
            [k * (16 + 3 * j), 14 + 4 * j, -14 - j * 3],
            3.6,
            j % 2 ? col : 0xffb632,
            2,
            0.06,
            'blade',
          );
      } else if (id === 3) {
        for (let j = 0; j < 8; j++) {
          const q = frame(shoulder, [0, 0, -6], k * (0.1 + 0.18 * j), 0.15 * sin(t * 4));
          stick(
            q,
            zero,
            [k * (17 + j * 2), 21 - j * 4, -19],
            3.61,
            j % 2 ? col : 0x087c6e,
            1,
            0.15,
            'blade',
            1.6,
          );
        }
      }
    }
  }
  return { list, current, bossName, change, kind, ornament, weather, boss, cast, crown };
})();
