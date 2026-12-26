import { screenRows, panelRows } from './obstacles.js';
export function gallery(box, piece, trunk) {
  const wood = 0x53301e,
    stone = 0xc2a980,
    bronze = 0xb8995a,
    wall = 0xcaaf89;
  box(0, 0.052, 0, 18, 0.075, 90, 0x634229);
  for (let i = -20; i <= 20; i++)
    for (let j = -4; j <= 4; j++)
      box(j * 1.95, 0.097, i * 2.1, 1.932, 0.03, 2.08, 0x906641);
  box(0, 0.12, 0, 5.5, 0.02, 85, 0x833d30);
  // A continuous inlaid skirting and panelling meet the walkable gallery limits.
  for (let z of [-42.6, 42.6]) {
    const s = Math.sign(z);
    box(0, 4.77, z, 16.9, 9.55, 0.42, wood);
    for (let i = -5; i <= 5; i++) {
      let x = i * 1.37;
      box(x, 3.7, z - s * 0.23, 1.29, 7.03, 0.096, 0x8d6442);
      box(x, 4.39, z - s * 0.29, 1.18, 4.36, 0.058, 0xb8a082);
      box(x, 4.39, z - s * 0.32, 1.05, 4.24, 0.027, 0x69482c);
      box(x, 4.39, z - s * 0.34, 0.95, 4.13, 0.026, 0xcfb48e);
      for (let h of [1.84, 6.87])
        box(x, h, z - s * 0.34, 1.28, 0.132, 0.081, wood);
    }
  }
  for (let k of [-1, 1]) {
    for (let h of [0.22, 0.69, 0.75, 2.78, 2.84, 7.25]) {
      box(
        k * 7.08,
        h,
        0,
        0.19,
        0.11,
        85.2,
        h === 0.75 || h === 2.84 ? bronze : wood,
      );
    }
    box(k * 7.22, 1.41, 0, 0.24, 2.8, 85.2, 0x704526);
    for (let i = -25; i <= 25; i++) {
      const z = i * 1.63;
      box(k * 7.097, 1.68, z, 0.068, 1.7, 1.53, 0x99734c);
      box(k * 7.046, 1.68, z, 0.048, 1.59, 1.43, wood);
      box(k * 7.018, 1.68, z, 0.036, 1.41, 1.25, 0x754831);
    }
    box(k * 8.49, 5.17, 0, 0.14, 4.8, 85.4, 0xfef1ce);
    box(k * 2.47, 0.135, 0, 0.08, 0.025, 85, bronze);
    box(k * 8.4, 1.44, 0, 0.42, 2.83, 86, wood);
    box(k * 8.4, 8.08, 0, 0.57, 1.82, 86, wall);
    box(k * 7.65, 8.92, 0, 1.95, 0.67, 86, wood);
    for (let i = -6; i <= 6; i++) {
      let z = i * 6.5,
        x = k * 7.55;
      box(x, 0.3, z, 1.12, 0.6, 1.21, stone);
      piece(trunk, x, 4.4, z, 0.49, 8.12, 0.49, 0xd8c5a5);
      for (let h of [0.74, 7.75, 8.25]) box(x, h, z, 1.21, 0.32, 1.19, stone);
      box(k * 8.28, 4.8, z, 0.55, 5.7, 1.72, wall);
      for (let l = 1; l < 6; l++)
        box(k * 8.35, 4.95, z + 0.34 + l * 0.94, 0.19, 4.66, 0.09, wood);
      for (let h of [3, 4.1, 5.2, 6.3, 7.4])
        box(k * 8.35, h, z + 3.25, 0.19, 0.08, 5.72, wood);
      box(0, 9, z, 16, 0.32, 0.34, wood);
      if (k < 0) {
        box(0, 8.51, z, 0.08, 1, 0.08, bronze);
        piece(trunk, 0, 7.89, z, 0.53, 0.61, 0.53, 0xffe9c1);
        piece(trunk, 0, 8.21, z, 0.48, 0.08, 0.48, bronze);
        piece(trunk, 0, 7.56, z, 0.56, 0.065, 0.56, bronze);
        piece(trunk, 0, 7.46, z, 0.118, 0.16, 0.118, wood);
      }
    }
    for (let z of screenRows) {
      box(k * 5.15, 2.8, z, 5.2, 5.6, 0.67, wall);
      box(k * 5.15, 5.49, z, 5.48, 0.2, 0.83, wood);
      box(k * 5.15, 0.47, z, 5.21, 0.64, 0.77, wood);
      for (let i = 0; i < 4; i++)
        box(k * (2.62 + i * 1.55), 2.86, z, 0.16, 5.22, 0.77, wood);
    }
  }
  for (let z of panelRows) {
    box(5.9, 1.35, z, 0.29, 2.7, 3.65, wood);
    box(5.72, 1.42, z, 0.13, 2, 3.18, 0xe1d3b4);
    for (let p of [-0.9, 0, 0.9])
      box(5.6, 1.31, z + p, 0.13, 1.15, 0.74, 0x795f43);
  }
  box(0, 9.96, 0, 16.2, 0.22, 86, 0x42271b);
  for (let i = -3; i <= 3; i++)
    box(i * 2.28, 9.64, 0, 2.19, 0.55, 84, 0x987b56);
}
