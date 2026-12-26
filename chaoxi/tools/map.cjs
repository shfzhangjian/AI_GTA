// Douglas-Peucker is unnecessary at this scale. Clip geographic polygons to the theater.
const fs = require('fs');
function clip(points, k, edge, side) {
  let out = [],
    a = points.at(-1);
  for (let b of points) {
    let inside = (b[k] - edge) * side >= 0;
    if (inside !== (a[k] - edge) * side >= 0)
      out.push(
        a.map((p, i) => p + ((b[i] - p) * (edge - a[k])) / (b[k] - a[k])),
      );
    if (inside) out.push(b);
    a = b;
  }
  return out;
}
let range = [
    [0, 86, 1],
    [0, 145, -1],
    [1, 8, 1],
    [1, 56, -1],
  ],
  result = {};
for (let key of ['land', 'lakes', 'rivers_lake_centerlines']) {
  let out = (result[key.split('_')[0]] = []);
  for (let f of JSON.parse(fs.readFileSync('vendor/' + key + '.json'))
    .features) {
    let { type, coordinates: c } = f.geometry;
    if (type.startsWith('Multi')) c = c;
    else c = [c];
    for (let pts of c) {
      if (type.endsWith('Polygon')) {
        let ring = range.reduce((a, r) => clip(a, ...r), pts[0]);
        if (ring.length >= 3) out.push(ring);
      } else {
        let part = [];
        for (let p of pts) {
          if (range.every(([i, v, d]) => (p[i] - v) * d >= 0)) part.push(p);
          else {
            if (part.length > 1) out.push(part);
            part = [];
          }
        }
        if (part.length > 1) out.push(part);
      }
    }
  }
}
fs.writeFileSync(
  'data/coast.json',
  JSON.stringify(result, (_, v) => (typeof v === 'number' ? +v.toFixed(3) : v)),
);
