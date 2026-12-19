import * as T from "three";

export function paint(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  t.flipY = false;
  return t;
}
const tau = Math.PI * 2;
function rand(seed = 1) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
function wood(c, w, h, rgb, level) {
  const rng = rand(85),
    a = c.createImageData(w, h),
    data = a.data;
  const grain = Array.from({ length: h + 200 }, () => rng() * 2 - 1);
  for (let x = 0; x < w; x++) {
    let d = Math.sin((x / w) * 8) * 11 + Math.sin((x / w) * 17) * 4;
    for (let y = 0; y < h; y++) {
      const u = x / w,
        v = y / h,
        l =
          y +
          70 +
          d * Math.sin(17 * v) +
          Math.sin(u * 12 + v * 7) * 6 +
          Math.sin(v * 42 + u * 4) * 11;
      const j = Math.floor(l),
        g = grain[j] + (grain[j + 1] - grain[j]) * (l - j);
      const p = (y * w + x) * 4,
        k = (u - 0.47) ** 2 + (v - 0.37) ** 2;
      let t =
        level *
          (g * 8 +
            Math.sin(0.11 * l) * 2 +
            Math.sin(0.043 * l) * 3 +
            Math.sin(0.023 * l) * 3 +
            (rng() - 0.5) * 16) +
        15 -
        k * 90;
      for (let i = 0; i < 3; i++) data[p + i] = rgb[i] + t * [0.83, 1, 0.91][i];
      data[p + 3] = 255;
    }
  }
  c.putImageData(a, 0, 0);
}
function stroke(c, pts, l, col) {
  c.strokeStyle = col;
  c.lineWidth = l;
  c.beginPath();
  for (const [x, y] of pts) c.lineTo(x, y);
  c.stroke();
}
export function field(theme) {
  return paint(1840, 2040, (c, w, h) => {
    wood(
      c,
      w,
      h,
      [
        [223, 165, 95],
        [203, 133, 73],
        [192, 179, 138],
      ][theme],
      1,
    );
    c.translate(w / 2, h / 2);
    c.scale(200, 200);
    const ink = ["#572907", "#471d10", "#31352a"][theme];
    const rng = rand(45);
    // Engraved hills and waves inside the river
    c.save();
    c.beginPath();
    c.rect(-4, -0.49, 8, 0.98);
    c.clip();
    c.fillStyle = ink;
    for (let n = 0; n < 4; n++) {
      c.globalAlpha = 0.08;
      c.beginPath();
      c.moveTo(-4, 0.5);
      for (let k = -400; k <= 400; k++) {
        let x = k / 100,
          y =
            0.18 +
            n * 0.094 -
            0.18 * Math.cos(6 * x + n * 2) -
            0.09 * Math.sin(14 * x + 3 * n) -
            0.04 * Math.sin(x * 33) -
            rng() * 0.036;
        if (theme === 1) y = 0.23 + 0.08 * Math.cos(9 * x + n) + 0.09 * n;
        c.lineTo(x, y);
      }
      c.lineTo(4, 0.5);
      c.fill();
    }
    c.globalAlpha = 0.29;
    for (let i = 0; i < 18; i++) {
      const x = rng() * 1.95 - 1,
        y = rng() * 0.41 - 0.4;
      if (theme === 2)
        stroke(
          c,
          [
            [x, y],
            [x - 0.12, y + 0.16],
          ],
          0.012,
          ink,
        );
      else
        stroke(
          c,
          [
            [x - 0.056, y - 0.031],
            [x, y],
            [x + 0.052, y - 0.036],
          ],
          0.012,
          ink,
        );
    }
    if (theme === 1) {
      c.fillStyle = ink;
      c.fill(
        new Path2D(
          "M-.54 .17 L.44 .17 L.59 .1 L.44 .28 L-.36 .28 Z M-.03 .14 L-.03 -.4 L.26 .1 L0 .1 L0 .14 M-.07 -.32 L-.07 .08 L-.34 .08 Z",
        ),
      );
    }
    c.restore();
    function line(ps, l = 0.023) {
      stroke(
        c,
        ps.map(([x, y]) => [x + 0.005, y + 0.008]),
        l + 0.006,
        "#ffe6a488",
      );
      stroke(c, ps, l, ink);
    }
    c.lineJoin = "round";
    for (let y = -4.5; y <= 4.5; y++)
      line([
        [-4, y],
        [4, y],
      ]);
    for (let x = -4; x <= 4; x++)
      for (let k of [-1, 1])
        line([
          [x, k * 4.5],
          [x, Math.abs(x) === 4 ? 0 : k * 0.5],
        ]);
    for (let u of [-1, 1])
      for (let v of [-1, 1])
        line(
          [
            [-u, 4.5 * v],
            [u, 2.5 * v],
          ],
          0.021,
        );
    for (let k of [-1, 1])
      for (let [y, xs] of [
        [2.5, [-3, 3]],
        [1.5, [-4, -2, 0, 2, 4]],
      ])
        for (let x of xs)
          for (let u of [-1, 1])
            for (let v of [-1, 1])
              if (Math.abs(x + u) <= 4) {
                line(
                  [
                    [x + u * 0.206, k * y + v * 0.069],
                    [x + u * 0.069, k * y + v * 0.069],
                    [x + u * 0.069, k * y + v * 0.206],
                  ],
                  0.023,
                );
              }
    for (let d of [0.058, 0.109, 0.514, 0.547]) {
      c.strokeStyle = ink;
      c.lineWidth = d === 0.109 ? 0.039 : 0.014;
      c.strokeRect(-4 - d, -4.5 - d, 8 + 2 * d, 9 + 2 * d);
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = ".75px Brush, KaiTi";
    for (let [i, t] of [..."楚河汉界"].entries()) {
      const x = [-2.66, -1.49, 1.49, 2.66][i];
      c.fillStyle = "#ffde9d99";
      c.fillText(t, x + 0.007, 0.045);
      c.fillStyle = ink;
      c.fillText(t, x, 0.034);
    }
    for (let u of [-1, 1])
      for (let v of [-1, 1]) {
        c.save();
        c.translate(4.46 * u, 4.96 * v);
        c.scale(-u, -v);
        for (let n = 0; n < 2; n++) {
          line(
            [
              [0, 0.39],
              [0, 0],
              [0.4, 0],
              [0.4, 0.08],
              [0.31, 0.08],
              [0.31, 0.205],
              [0.21, 0.205],
              [0.21, 0.1],
              [0.1, 0.1],
              [0.1, 0.28],
            ],
            0.022,
          );
          for (let i = 0; i < 15; i++) {
            const x = 0.49 + i * 0.257;
            line(
              [
                [x, 0],
                [x + 0.19, 0],
                [x + 0.19, 0.086],
                [x + 0.092, 0.086],
                [x + 0.092, 0.17],
                [x, 0.17],
                [x, 0],
              ],
              0.014,
            );
          }
          c.transform(0, 1, 1, 0, 0, 0);
        }
        c.restore();
      }
  });
}
export function face(p, theme) {
  return paint(384, 384, (c, w, h) => {
    const red = p > 0,
      ink = red
        ? ["#af1408", "#a50a06", "#ab1b0f"][theme]
        : ["#21150e", "#221418", "#102c33"][theme];
    wood(
      c,
      w,
      h,
      [
        [255, 220, 157],
        [255, 201, 125],
        [228, 230, 199],
      ][theme],
      0.52,
    );
    const g = c.createLinearGradient(100, 25, 245, 375);
    g.addColorStop(0, "#fff9dbaf");
    g.addColorStop(0.54, "#fff5d828");
    g.addColorStop(1, "#8a480033");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    for (let [r, l, col] of [
      [166, 10, ink],
      [151, 3, ink],
      [146, 4, "#fff3d0"],
      [141, 4, "#612f1559"],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = l;
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.stroke();
    }
    if (theme)
      for (let i = 0; i < 32; i++) {
        c.rotate(tau / 32);
        c.fillStyle = theme === 1 ? "#ffcd74" : "#d2ede5";
        c.fillRect(-4, 161, 8, 9);
      }
  });
}
