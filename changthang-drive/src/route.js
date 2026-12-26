// 路线中心线。s = -世界z（米），起点 s=0 在世界 x=0，朝 -Z 前进，x 正方向为右（湖侧）。
// roadX / roadY 均为三次样条（C2；仅 s=0 处为 C1），任意 s 可采样，超出节点范围后保持水平直线。

export const LENGTH = 2400;

// [s, 值]。s=0 处两侧斜率单独指定，保证起点方向。
const X_BACK = [
  [-2000, 0], [-1720, -14], [-1450, 11], [-1210, -6], [-930, 24], [-660, -18],
  [-430, 9], [-250, -12], [-110, -5], [0, 0],
];

const X_AHEAD = [
  [0, 0], [35, 6], [70, 14], [106, 16.5],      // 首个右弯
  [232, -19],                                  // 左弯
  [418, 29], [548, 8],                         // 大右弯 + 短回摆
  [790, -41],                                  // 长左弯
  [1040, 17], [1150, 15],
  [1345, 43],                                  // 右侧高速弯
  [1600, -28], [1740, -27], [1885, -35],       // 左侧长复合弯
  [2085, 20], [2250, -9], [2400, 3],           // 收窄进山口
  [2590, 17], [2850, -21], [3120, 6], [3350, -27], [3640, 25], [3900, -3],
  [4180, 31], [4470, -16], [4730, 12], [5000, 0],
];

const Y_BACK = [
  [-2000, 18], [-1600, 27], [-1200, 14], [-800, 25], [-450, 17], [-160, 24], [0, 21],
];

const Y_AHEAD = [
  [0, 21], [70, 16.4], [150, 10.8], [230, 6.2], [305, 4.1],   // 下坡到湖畔
  [430, 5.3], [570, 10.6], [715, 6.8], [860, 3.7],
  [1020, 10.9], [1140, 15.2], [1300, 9.2], [1455, 4.2],
  [1575, 6.4], [1720, 12.6], [1855, 9.1], [1975, 6.0],
  [2130, 11.5], [2275, 20.2], [2400, 25], [2480, 25.9],       // 山口
  [2660, 20], [2900, 9], [3200, 14], [3500, 5], [3850, 16], [4200, 7],
  [4600, 15], [5000, 10],
];

const START_SLOPE_Y = -0.062;

// 夹持三次样条：给定两端一阶导
function makeSpline(knots, slope0, slope1) {
  const n = knots.length;
  const s = knots.map((k) => k[0]);
  const v = knots.map((k) => k[1]);
  const h = [];
  for (let i = 0; i < n - 1; i++) h.push(s[i + 1] - s[i]);

  const a = new Array(n).fill(0), b = new Array(n).fill(0);
  const c = new Array(n).fill(0), d = new Array(n).fill(0);
  b[0] = 2 * h[0]; c[0] = h[0];
  d[0] = 6 * ((v[1] - v[0]) / h[0] - slope0);
  for (let i = 1; i < n - 1; i++) {
    a[i] = h[i - 1]; b[i] = 2 * (h[i - 1] + h[i]); c[i] = h[i];
    d[i] = 6 * ((v[i + 1] - v[i]) / h[i] - (v[i] - v[i - 1]) / h[i - 1]);
  }
  a[n - 1] = h[n - 2]; b[n - 1] = 2 * h[n - 2];
  d[n - 1] = 6 * (slope1 - (v[n - 1] - v[n - 2]) / h[n - 2]);

  for (let i = 1; i < n; i++) {
    const m = a[i] / b[i - 1];
    b[i] -= m * c[i - 1];
    d[i] -= m * d[i - 1];
  }
  const M = new Array(n);
  M[n - 1] = d[n - 1] / b[n - 1];
  for (let i = n - 2; i >= 0; i--) M[i] = (d[i] - c[i] * M[i + 1]) / b[i];

  return (q) => {
    if (q <= s[0]) return v[0] + slope0 * (q - s[0]);
    if (q >= s[n - 1]) return v[n - 1] + slope1 * (q - s[n - 1]);
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (s[mid] <= q) lo = mid; else hi = mid;
    }
    const H = h[lo], A = (s[hi] - q) / H, B = 1 - A;
    return A * v[lo] + B * v[hi] + ((A * A * A - A) * M[lo] + (B * B * B - B) * M[hi]) * (H * H) / 6;
  };
}

const xBack = makeSpline(X_BACK, 0, 0);
const xAhead = makeSpline(X_AHEAD, 0, 0);
const yBack = makeSpline(Y_BACK, 0, START_SLOPE_Y);
const yAhead = makeSpline(Y_AHEAD, START_SLOPE_Y, 0);

export function roadX(s) {
  return s < 0 ? xBack(s) : xAhead(s);
}

export function roadY(s) {
  return s < 0 ? yBack(s) : yAhead(s);
}
