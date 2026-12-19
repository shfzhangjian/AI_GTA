import { rank, moves, after, checked } from "./rules.js";
const value = [0, 20000, 210, 230, 436, 949, 469, 95];
function evaluate(b) {
  let sum = 0;
  for (let i = 0; i < 90; i++)
    if (b[i]) {
      const p = Math.abs(b[i]),
        s = Math.sign(b[i]),
        y = s === 1 ? 9 - rank(i) : rank(i),
        center = 4 - Math.abs((i % 9) - 4);
      let v = value[p];
      if (p === 7)
        v += y * 5 + (y >= 5 ? 70 + center * 10 : 0) - (y === 9 ? 65 : 0);
      if (p === 4) v += center * 9 + Math.min(y, 5) * 5;
      if (p === 6 || p === 5) v += center * 3 + (y > 0 ? 12 : 0);
      sum += s * v;
    }
  return sum;
}
export function choose(board, side, level) {
  let list = moves(board, side),
    best = list[0],
    deadline = performance.now() + [150, 680, 2100][level];
  function search(b, s, d, alpha, beta, ply) {
    if (performance.now() > deadline) throw "timeout";
    if (d <= -2) return s * evaluate(b);
    const check = checked(b, s);
    if (d <= 0 && !check) {
      alpha = Math.max(alpha, s * evaluate(b));
      if (alpha >= beta) return alpha;
    }
    let ms = moves(b, s);
    if (!ms.length) return -100000 + ply;
    if (!check && d <= 0) ms = ms.filter((m) => b[m[1]]);
    ms.sort((a, c) => value[Math.abs(b[c[1]])] - value[Math.abs(b[a[1]])]);
    for (const m of ms) {
      alpha = Math.max(
        alpha,
        -search(after(b, m), -s, d - 1, -beta, -alpha, ply + 1),
      );
      if (alpha >= beta) break;
    }
    return alpha;
  }
  for (let depth = 1; depth <= [1, 3, 5][level]; depth++) {
    let max = -Infinity,
      candidate;
    try {
      for (const m of list) {
        const noise = Math.random() * [130, 12, 3][level];
        const score =
          -search(
            after(board, m),
            -side,
            depth - 1,
            -Infinity,
            -max + noise,
            1,
          ) + noise;
        if (score > max) {
          max = score;
          candidate = m;
        }
      }
    } catch (e) {
      if (e === "timeout") break;
      throw e;
    }
    best = candidate;
    list = [best, ...list.filter((x) => x !== best)];
  }
  return best;
}
if (typeof self !== "undefined" && typeof document === "undefined")
  self.onmessage = ({ data }) => self.postMessage(choose(...data));
