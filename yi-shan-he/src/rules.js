export const initial = () => [
  -5,
  -4,
  -3,
  -2,
  -1,
  -2,
  -3,
  -4,
  -5,
  ...Array(9).fill(0),
  0,
  -6,
  0,
  0,
  0,
  0,
  0,
  -6,
  0,
  -7,
  0,
  -7,
  0,
  -7,
  0,
  -7,
  0,
  -7,
  ...Array(18).fill(0),
  7,
  0,
  7,
  0,
  7,
  0,
  7,
  0,
  7,
  0,
  6,
  0,
  0,
  0,
  0,
  0,
  6,
  0,
  ...Array(9).fill(0),
  5,
  4,
  3,
  2,
  1,
  2,
  3,
  4,
  5,
];
export const glyph = (p) =>
  (p > 0 ? " 帅仕相马车炮兵" : " 将士象马车炮卒")[Math.abs(p)];
export const rank = (i) => Math.floor(i / 9);
const ortho = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ],
  diag = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
function pseudo(b, i) {
  const p = b[i],
    s = Math.sign(p),
    a = Math.abs(p),
    x = i % 9,
    y = rank(i),
    out = [];
  function step(u, v, palace = false) {
    if (
      u < 0 ||
      v < 0 ||
      u > 8 ||
      v > 9 ||
      (palace && (u < 3 || u > 5 || (s > 0 ? v < 7 : v > 2)))
    )
      return;
    const j = 9 * v + u;
    if (b[j] * s <= 0) out.push(j);
  }
  if (a === 1 || a === 2) {
    for (let [dx, dy] of a === 1 ? ortho : diag) step(x + dx, y + dy, true);
    if (a === 1)
      for (let j = i - 9 * s; j >= 0 && j < 90; j -= 9 * s)
        if (b[j]) {
          if (b[j] === -s) out.push(j);
          break;
        }
  }
  if (a === 3)
    for (let [dx, dy] of diag) {
      let v = y + 2 * dy;
      if ((s > 0 ? v >= 5 : v <= 4) && !b[i + 9 * dy + dx]) step(x + 2 * dx, v);
    }
  if (a === 4)
    for (let [u, v] of ortho)
      if (!b[i + u + 9 * v]) {
        step(x + 2 * u + v, y + 2 * v + u);
        step(x + 2 * u - v, y + 2 * v - u);
      }
  if (a === 5 || a === 6)
    for (let [dx, dy] of ortho) {
      let screen = false;
      for (
        let u = x + dx, v = y + dy;
        u >= 0 && u < 9 && v >= 0 && v < 10;
        u += dx, v += dy
      ) {
        const j = u + 9 * v;
        if (!b[j]) {
          if (!screen) out.push(j);
          continue;
        }
        if (a === 6 && !screen) {
          screen = true;
          continue;
        }
        if (b[j] * s < 0) out.push(j);
        break;
      }
    }
  if (a === 7) {
    step(x, y - s);
    if (s > 0 ? y < 5 : y >= 5) {
      step(x - 1, y);
      step(x + 1, y);
    }
  }
  return out;
}
export function checked(b, s) {
  const king = b.indexOf(s);
  if (king === -1) return true;
  for (let i = 0; i < 90; i++)
    if (b[i] * s < 0 && pseudo(b, i).includes(king)) return true;
  return false;
}
export function after(b, [i, j]) {
  let n = b.slice();
  n[j] = n[i];
  n[i] = 0;
  return n;
}
export function moves(b, s, only = -1) {
  const ms = [];
  for (let i = 0; i < 90; i++)
    if (b[i] * s > 0 && (only < 0 || only === i)) {
      for (const j of pseudo(b, i))
        if (!checked(after(b, [i, j]), s)) ms.push([i, j]);
    }
  return ms;
}
export function notation(b, [i, j]) {
  const p = b[i],
    s = Math.sign(p),
    n = (x) => (s === 1 ? "零一二三四五六七八九" : "０１２３４５６７８９")[x],
    file = (t) => n(s === 1 ? 9 - (t % 9) : (t % 9) + 1);
  const line = b
    .map((q, k) => (q === p && k % 9 === i % 9 ? k : -1))
    .filter((k) => k >= 0);
  if (s < 0) line.reverse();
  const head =
    line.length === 1
      ? glyph(p) + file(i)
      : (line[0] === i
          ? "前"
          : line.at(-1) === i
            ? "后"
            : line.length === 3
              ? "中"
              : n(line.indexOf(i) + 1)) + glyph(p);
  const d = (rank(i) - rank(j)) * s;
  return (
    head +
    (d > 0 ? "进" : d < 0 ? "退" : "平") +
    (i % 9 === j % 9 ? n(Math.abs(d)) : file(j))
  );
}

// Composed positions, indexed left-to-right from Black's back rank.
export function puzzle(i) {
  const b = Array(90).fill(0);
  const setups = [
    { 2: 7, 4: -1, 6: 7, 27: 5, 76: 2, 85: 1 },
    { 3: -2, 4: -1, 5: -2, 9: -5, 31: 6, 45: 6, 47: -7, 49: -4, 85: 1 },
    { 4: -1, 22: 4, 27: -7, 35: -7, 53: -4, 63: 6, 81: 5, 85: 1 },
  ];
  for (const [k, p] of Object.entries(setups[i])) b[k] = p;
  return b;
}
