// Shared by the simulation and the renderer. All extents are in world metres.
// No DOM, mesh or material is needed to construct an identical map on a new host.
export const exhibitLocations = [
  [-4, 16],
  [3, -4],
  [-3, -23],
];
export const panelRows = [-24, -3, 15];
export const screenRows = [-31, 34];
export const railPosts = Array.from({ length: 9 }, (_, j) => (j - 4) * 1.36);
export const railHeights = [0.35, 0.91];
export const cartShaftLength = 1.85;

export function decorate(map, c) {
  if (map.decorated || map.sea) return map;
  const { blocks, river, port, town } = map;
  const props = [];
  function solid(kind, x, z, w, d, h, surface = 'wood', data = {}) {
    const box = { x, z, w, d, h, type: 'prop', surface, kind, ...data };
    props.push(box);
    return box;
  }
  function cover(x, y, z, w, h, d, surface = 'stone') {
    (map.cover ??= []).push({ x, y, z, w, h, d, surface, solid: false });
  }
  if (c.mode === 'record') {
    for (const [x, z] of exhibitLocations) solid('table', x, z, 2.1, 1.1, 1.17);
    for (const z of panelRows) solid('panel', 5.79, z, 0.51, 3.65, 2.7);
    for (const z of screenRows)
      for (const k of [-1, 1])
        solid('screen', k * 5.15, z, 5.2, 0.67, 5.6, 'stone');
    // Leave the corridor open through both screens but close the ends of the hall.
    for (const z of [-42.6, 42.6]) solid('endwall', 0, z, 14, 0.42, 7.2);
  } else {
    if (river)
      for (const s of [-1, 1]) {
        const x = s * 5.44;
        solid('rail', x, 0, 0.36, 11.47, 1.32, 'stone');
        // Passage is blocked by the whole rail, but bullets can pass between the posts.
        for (const y of railHeights) cover(x, y - 0.085, 0, 0.24, 0.17, 11.47);
        for (const z of railPosts) {
          cover(x, 0, z, 0.32, 1.2, 0.32);
          cover(x, 1.16, z, 0.42, 0.4, 0.42);
        }
      }
    if (town || port || c.id === 'hundred') {
      for (let j = -3; j <= 3; j++) {
        const z = 18 * j + (river ? 8 : 1),
          x = town ? 6.67 : -6.67;
        solid(
          'pole',
          x,
          z,
          0.275,
          0.275,
          6.5 + Math.sin(j + 2) * 0.19,
          'wood',
          { j },
        );
      }
    }
    function cart(x, z) {
      solid('cart', x, z, 1.72, 2.62, 1.37);
      solid(
        'shaft',
        x,
        z + 1.3 + cartShaftLength * 0.5,
        1.1,
        cartShaftLength,
        0.44,
      );
    }
    function stack(x, z) {
      solid('stack', x, z, 2.34, 0.92, 0.63);
      cover(x, 0.63, z, 1.15, 0.62, 0.89, 'wood');
      solid(
        'drums',
        x + Math.sign(x) * 1.64,
        z - 0.53,
        0.64,
        2.0,
        0.946,
        'metal',
      );
    }
    if (town || port) {
      cart(-6.14, 17.8);
      cart(7.35, -21.8);
      stack(7.14, 20.16);
      stack(-7.23, -34.17);
    } else {
      stack(-7.17, 18.16);
      stack(7.22, -18.51);
    }
    if (['pingxingguan', 'xuzhou', 'hundred'].includes(c.id))
      solid('truck', -6.67, -25.93, 2.48, 5.78, 2.8, 'metal');

    let grove = 0;
    for (const b of blocks) {
      if (b.type === 'trees') {
        // Only trunks are solid. Several trees share each grove, so routes can wind between them.
        const n = grove++ % 3 === 0 ? 3 : 2;
        const a = b.x * 1.11 + b.z * 0.97;
        for (let i = 0; i < n; i++) {
          const t = a + (2 * Math.PI * i) / n;
          const x = b.x + Math.cos(t) * b.w * 0.32,
            z = b.z + Math.sin(t) * b.d * 0.31;
          const s = 1.13 + 0.31 * Math.sin(a + 4 * i);
          solid('tree', x, z, 0.43 * s, 0.43 * s, 4.8 * s, 'wood', { s });
        }
      }
      if (b.type === 'bag') {
        // Keep the end crates together so they share a single footprint.
        solid('supply', b.x + Math.sign(b.x) * 1.39, b.z, 0.96, 2.38, 0.67);
      }
      if (b.type === 'warehouse') {
        b.w = 23.345;
        b.d = 12.18;
        b.h = 9.295;
      }
      // Reserve the full width to the outer face of the window sills and door jambs.
      if (b.type === 'house') {
        b.w += 0.44;
        b.d += 0.46;
        b.surface = 'stone';
      }
    }
    // The former grove rectangles are just seeds for placing trees.
    for (let i = blocks.length - 1; i >= 0; i--)
      if (blocks[i].type === 'trees') blocks.splice(i, 1);
  }
  blocks.push(...props);
  map.decorated = true;
  return map;
}
