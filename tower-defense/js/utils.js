/* ============ 通用工具 ============ */
'use strict';

const Utils = {
  clamp(v, a, b) { return v < a ? a : (v > b ? b : v); },
  lerp(a, b, t) { return a + (b - a) * t; },
  dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); },
  dist2(x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1; return dx * dx + dy * dy; },
  angleTo(x1, y1, x2, y2) { return Math.atan2(y2 - y1, x2 - x1); },
  rand(min, max) { return min + Math.random() * (max - min); },
  randInt(min, max) { return Math.floor(min + Math.random() * (max - min + 1)); },
  chance(p) { return Math.random() < p; },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },

  /** 按权重随机取一个元素：weighted = [[item, weight], ...] */
  weightedPick(weighted) {
    let total = 0;
    for (const w of weighted) total += w[1];
    let r = Math.random() * total;
    for (const w of weighted) { r -= w[1]; if (r <= 0) return w[0]; }
    return weighted[weighted.length - 1][0];
  },

  /** 点到线段距离 */
  pointSegDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) return Utils.dist(px, py, ax, ay);
    let t = ((px - ax) * dx + (py - ay) * dy) / len2;
    t = Utils.clamp(t, 0, 1);
    return Utils.dist(px, py, ax + t * dx, ay + t * dy);
  },

  fmt(n) { return Math.floor(n).toLocaleString('zh-CN'); },
};
