import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const pi = Math.PI,
  half = pi / 2,
  tau = pi * 2;
const registry = new Map(),
  meshes = new Map();
function paint(color, roughness = 0.64, metalness = 0, glow = 0) {
  if (color?.isMaterial) return color;
  const name = [color, roughness, metalness, glow].join('-');
  if (!registry.has(name))
    registry.set(
      name,
      new T.MeshStandardMaterial({ color, roughness, metalness, emissive: color, emissiveIntensity: glow }),
    );
  return registry.get(name);
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  if (parent) parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function solid(parent, geom, col, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new T.Mesh(geom, paint(col));
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
function cached(key, create) {
  if (!meshes.has(key)) meshes.set(key, create());
  return meshes.get(key);
}
function box(p, c, x, y, z, w, h, d, r = 0.04, rx = 0, ry = 0, rz = 0) {
  return solid(
    p,
    cached([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 4, r)),
    c,
    x,
    y,
    z,
    rx,
    ry,
    rz,
  );
}
function oval(p, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  let o = solid(
    p,
    cached('ball', () => new T.SphereGeometry(1, 32, 22)),
    c,
    x,
    y,
    z,
    rx,
    ry,
    rz,
  );
  o.scale.set(w, h, d);
  return o;
}
function cyl(p, c, x, y, z, r, l, rx = 0, rz = 0, top = r) {
  return solid(
    p,
    cached('c' + [top, r, l], () => new T.CylinderGeometry(top, r, l, 36)),
    c,
    x,
    y,
    z,
    rx,
    0,
    rz,
  );
}
function ring(p, c, x, y, z, r, b, rx = 0, ry = 0) {
  return solid(
    p,
    cached('t' + [r, b], () => new T.TorusGeometry(r, b, 16, 52)),
    c,
    x,
    y,
    z,
    rx,
    ry,
  );
}
function wire(p, c, r, points) {
  const curve = new T.CatmullRomCurve3(points.map((x) => new T.Vector3(...x)));
  return solid(p, new T.TubeGeometry(curve, 20, r, 9, false), c, 0, 0, 0);
}
const cream = paint(0xffedc4, 0.38),
  red = paint(0xed3223, 0.28),
  ruby = paint(0xc62415, 0.28),
  gold = paint(0xffb420, 0.24, 0.65),
  bronze = paint(0xb16119, 0.37, 0.55),
  ink = paint(0x29222a, 0.49),
  enamel = paint(0x193234, 0.33),
  glass = paint(0x143e4a, 0.22, 0.18),
  silver = paint(0xffe7be, 0.27, 0.44),
  white = paint(0xfff5da, 0.34, 0.12, 0.12),
  shine = paint(0xfff9cf, 0.2, 0, 0.62);
function plus(p, x, y, z, d, c) {
  box(p, c, x, y, z, d, d * 0.34, 0.06, 0.022);
  box(p, c, x, y, z + 0.001, d * 0.341, d, 0.059, 0.025);
}
export function ambulance() {
  const root = group(),
    chassis = group(root),
    body = group(chassis),
    wheels = [];
  root.name = 'Acorn Ambulance';
  box(chassis, enamel, 0, 0.428, 0, 1.59, 0.327, 2.82, 0.15);
  // A rounded tin van, with a separate bonnet and a raised patient compartment.
  box(body, red, 0, 0.734, -0.03, 1.88, 0.776, 3.086, 0.276);
  box(body, cream, 0, 1.181, -0.087, 1.846, 1.341, 2.848, 0.31);
  box(body, cream, 0, 1.317, -0.607, 1.898, 1.352, 1.972, 0.289);
  box(body, red, 0, 0.862, -0.032, 1.912, 0.294, 3.104, 0.14);
  box(body, ruby, 0, 0.691, -0.036, 1.921, 0.099, 3.033, 0.049);
  box(body, cream, 0, 1.911, -0.621, 1.877, 0.224, 1.799, 0.111);
  box(body, red, 0, 0.88, 1.364, 1.804, 0.508, 0.583, 0.202);
  box(body, cream, 0, 1.049, 1.34, 1.732, 0.217, 0.552, 0.104);
  // Wraparound glass, glazing rubbers, bright metal trim and wipers.
  box(body, enamel, 0, 1.437, 0.89, 1.755, 0.787, 0.983, 0.244);
  box(body, glass, 0, 1.456, 0.892, 1.746, 0.721, 0.991, 0.228);
  box(body, cream, 0, 1.833, 0.875, 1.844, 0.199, 1.062, 0.098);
  const glint = paint(0x638d91, 0.26, 0.14);
  box(body, glass, 0, 1.449, 1.38, 1.418, 0.554, 0.081, 0.04);
  for (const [cx, w] of [
    [-0.415, 0.091],
    [-0.29, 0.037],
  ]) {
    box(body, glint, cx, 1.484, 1.424, w, 0.376, 0.009, 0.004, 0, 0, -0.41);
  }
  for (let i of [-1, 1]) {
    // Distinct windows on the side doors, with recessed gaskets and glass glare.
    box(body, enamel, i * 0.878, 1.432, 0.831, 0.163, 0.59, 0.814, 0.081);
    box(body, glass, i * 0.903, 1.439, 0.831, 0.133, 0.525, 0.75, 0.066);
    box(body, glint, i * 0.972, 1.48, 0.947, 0.009, 0.306, 0.049, 0.004, 0.4);
    box(body, glint, i * 0.972, 1.48, 1.023, 0.009, 0.302, 0.021, 0.004, 0.4);
    box(body, cream, i * 0.769, 1.444, 1.293, 0.107, 0.68, 0.102, 0.05, -0.067, i * 0.37);

    box(body, cream, i * 0.909, 1.381, 0.38, 0.082, 0.879, 0.115, 0.037);
    box(body, 0x97401a, i * 0.97, 1.073, 0.559, 0.042, 0.072, 0.22, 0.021);
    box(body, silver, i * 0.983, 1.092, 0.558, 0.052, 0.065, 0.18, 0.024);
    wire(body, enamel, 0.024, [
      [i * 0.88, 1.226, 1.1],
      [i * 1.069, 1.265, 1.1],
      [i * 1.097, 1.398, 1.12],
    ]);
    box(body, red, i * 1.084, 1.445, 1.114, 0.183, 0.243, 0.13, 0.061);
    box(body, silver, i * 1.084, 1.449, 1.048, 0.142, 0.189, 0.026, 0.012);
    const badge = group(body, i * 0.95, 1.461, -0.604);
    badge.rotation.y = i * half;
    plus(badge, 0, 0, 0.008, 0.703, red);
    // Wheel arches and tyres. Hub bolts move with the rims.
    for (let j of [-1, 1]) {
      const z = j * 0.981;
      oval(body, ruby, i * 0.898, 0.459, z, 0.127, 0.493, 0.509);
      const hub = group(chassis, i * 0.885, 0.422, z);
      const spin = group(hub);
      wheels.push({ hub, spin, front: j > 0 });
      cyl(spin, ink, 0, 0, 0, 0.413, 0.269, 0, half);
      ring(spin, ink, i * 0.071, 0, 0, 0.329, 0.104, 0, half);
      cyl(spin, cream, i * 0.164, 0, 0, 0.265, 0.074, 0, half);
      ring(spin, silver, i * 0.201, 0, 0, 0.244, 0.02, 0, half);
      cyl(spin, red, i * 0.211, 0, 0, 0.174, 0.032, 0, half);
      oval(spin, gold, i * 0.24, 0, 0, 0.043, 0.091, 0.091);
      for (let n = 0; n < 4; n++) {
        oval(
          spin,
          white,
          i * 0.228,
          0.132 * Math.cos(n * half),
          0.132 * Math.sin(n * half),
          0.014,
          0.019,
          0.019,
        );
      }
    }
    // Lamps and a striped chrome bumper
    cyl(body, enamel, 0.555 * i, 0.851, 1.641, 0.196, 0.137, half);
    ring(body, gold, 0.555 * i, 0.851, 1.71, 0.157, 0.031);
    oval(body, paint(0xffdd72, 0.26, 0.1, 0.65), i * 0.555, 0.851, 1.717, 0.14, 0.14, 0.068);
    oval(body, shine, i * 0.542, 0.906, 1.771, 0.064, 0.053, 0.022);
    box(body, 0x923324, 0.714 * i, 0.763, -1.537, 0.205, 0.372, 0.133, 0.062);
    box(body, red, 0.714 * i, 0.822, -1.602, 0.147, 0.156, 0.077, 0.035);
    box(body, 0xffae3e, 0.714 * i, 0.687, -1.612, 0.147, 0.079, 0.05, 0.023);
    box(body, enamel, 0.404 * i, 1.51, -1.548, 0.674, 0.492, 0.153, 0.076);
    box(body, glass, 0.404 * i, 1.51, -1.586, 0.618, 0.426, 0.096, 0.047);
    box(body, glint, 0.412 * i, 1.53, -1.637, 0.051, 0.289, 0.005, 0.002, 0, 0, 0.413);
    box(body, bronze, 0.139 * i, 1.046, -1.594, 0.171, 0.086, 0.062, 0.028);
    box(body, silver, 0.139 * i, 1.058, -1.623, 0.139, 0.052, 0.034, 0.016);
    box(body, gold, 0.576 * i, 1.056, -1.584, 0.062, 0.066, 0.047, 0.021);
    wire(body, enamel, 0.019, [
      [i * 0.468, 1.172, 1.366],
      [i * 0.325, 1.248, 1.398],
      [i * 0.094, 1.262, 1.399],
    ]);
  }
  box(body, silver, 0, 0.52, 1.577, 1.888, 0.205, 0.313, 0.102);
  box(body, silver, 0, 0.5, -1.53, 1.879, 0.203, 0.315, 0.094);
  box(body, enamel, 0, 0.797, 1.641, 0.556, 0.233, 0.069, 0.034);
  for (let n = 0; n < 3; n++) box(body, silver, 0, 0.742 + n * 0.059, 1.68, 0.447, 0.019, 0.022, 0.008);
  box(body, bronze, 0, 1.256, -1.589, 0.019, 1.142, 0.021, 0.005);
  const hatch = group(body, 0, 1.997, 0.074);
  ring(hatch, bronze, 0, 0, 0, 0.332, 0.05, half);
  cyl(hatch, enamel, 0, 0, 0, 0.305, 0.066);
  hatch.visible = false;
  // Roof beacon with an independent flashing lens
  cyl(body, enamel, 0, 1.966, 0.795, 0.312, 0.096);
  cyl(body, silver, 0, 2.031, 0.795, 0.276, 0.08);
  const lens = paint(0xf51d15, 0.19, 0.12, 0.23).clone();
  cyl(body, lens, 0, 2.157, 0.795, 0.234, 0.218, 0, 0, 0.202);
  oval(body, lens, 0, 2.256, 0.795, 0.203, 0.099, 0.203);
  oval(body, shine, -0.115, 2.221, 0.949, 0.035, 0.078, 0.032, 0, 0, -0.22);
  // Rear keyway. The oversized brass wind-up key really turns.
  cyl(body, bronze, 0, 2.019, -0.64, 0.243, 0.091);
  cyl(body, gold, 0, 2.094, -0.64, 0.207, 0.087);
  cyl(body, bronze, 0, 2.195, -0.64, 0.086, 0.199);
  const key = group(body, 0, 2.25, -0.64);
  cyl(key, gold, 0, 0.041, 0, 0.11, 0.195);
  box(key, gold, 0, 0.195, 0, 0.292, 0.234, 0.186, 0.065);
  for (let i of [-1, 1]) ring(key, gold, 0.226 * i, 0.364, 0, 0.231, 0.078);
  return { root, chassis, body, lens, wheels, key, hatch };
}

export function critter(kind) {
  const rabbit = kind === 0,
    fox = kind === 1;
  const root = group(),
    head = group(root, 0, 1.04, 0.06);
  head.rotation.x = -0.326;
  const fur = paint([0xfff1da, 0xf4741c, 0xb86832][kind], 0.85);
  const peach = paint([0xffa499, 0xffb589, 0xf39a74][kind], 0.77);
  const patch = paint([0xfff8e2, 0xffedd1, 0xffca8f][kind], 0.85);
  const scarf = paint([0xf45e38, 0x21a89d, 0x479eaa][kind], 0.74);
  const nose = paint(0x3e1e15, 0.31);
  const eyes = [],
    ears = [];
  oval(root, fur, 0, 0.527, -0.041, 0.484, 0.502, 0.387);
  oval(root, patch, 0, 0.491, 0.274, 0.326, 0.339, 0.145);
  oval(root, fur, -0.391, 0.324, -0.315, 0.246, 0.233, 0.213);
  if (fox) {
    oval(root, fur, -0.546, 0.376, -0.318, 0.481, 0.262, 0.244, 0, 0, -0.458);
    oval(root, patch, -0.853, 0.529, -0.318, 0.223, 0.215, 0.222);
  }
  ring(root, scarf, 0, 0.772, 0.014, 0.366, 0.091, half);
  box(root, scarf, -0.242, 0.61, 0.38, 0.198, 0.374, 0.098, 0.043, 0, -0.203, -0.384);
  oval(head, fur, 0, 0, 0, 0.649, 0.544, 0.561);
  for (let side of [-1, 1]) {
    let ear = group(head, side * 0.291, 0.319, -0.064);
    ear.rotation.z = -side * (rabbit ? 0.22 : 0.44);
    ears.push(ear);
    if (rabbit) {
      oval(ear, fur, 0, 0.37, 0, 0.182, 0.484, 0.144);
      oval(ear, peach, 0, 0.402, 0.091, 0.1, 0.349, 0.062);
    } else if (fox) {
      const outline = new T.Shape();
      outline.moveTo(-0.239, 0);
      outline.quadraticCurveTo(-0.167, 0.469, 0, 0.591);
      outline.quadraticCurveTo(0.185, 0.486, 0.254, 0);
      outline.closePath();
      const geom = new T.ExtrudeGeometry(outline, {
        depth: 0.123,
        bevelThickness: 0.055,
        bevelSize: 0.047,
        bevelSegments: 4,
      });
      solid(ear, geom, fur, 0, 0, 0);
      oval(ear, peach, 0, 0.292, 0.169, 0.128, 0.204, 0.036);
      oval(head, patch, side * 0.277, -0.145, 0.303, 0.334, 0.164, 0.194, 0, side * 0.422, side * 0.26);
    } else {
      oval(ear, fur, side * 0.058, 0.108, -0.011, 0.246, 0.233, 0.125);
      oval(ear, peach, side * 0.058, 0.124, 0.05, 0.146, 0.156, 0.084);
    }
    const eye = group(head, side * 0.241, 0.027, 0.513);
    oval(eye, nose, 0, 0, 0, 0.063, 0.079, 0.047);
    oval(eye, shine, -0.013, 0.029, 0.038, 0.017, 0.019, 0.012);
    eyes.push(eye);
    oval(head, peach, side * 0.371, -0.092, 0.433, 0.093, 0.049, 0.03, 0, side * 0.64);
    oval(root, fur, 0.346 * side, 0.536, 0.271, 0.14, 0.211, 0.115, 0.108, -side * 0.27, -side * 0.628);
    oval(root, fur, 0.288 * side, 0.202, 0.278, 0.22, 0.178, 0.254);
    oval(root, peach, 0.288 * side, 0.207, 0.493, 0.13, 0.109, 0.043, 0.16);
  }
  oval(head, patch, 0, -0.113, 0.521, 0.175, 0.135, 0.085);
  oval(head, rabbit ? 0xb35b45 : nose, 0, -0.068, 0.601, 0.064, 0.045, 0.037);
  wire(head, nose, 0.011, [
    [-0.075, -0.148, 0.597],
    [-0.044, -0.16, 0.602],
    [0, -0.126, 0.61],
    [0.041, -0.16, 0.602],
    [0.075, -0.146, 0.597],
  ]);
  const band = group(head, 0.183, 0.289, 0.421);
  band.rotation.set(-0.536, 0.348, -0.36);
  box(band, 0xffc47c, 0, 0, 0, 0.285, 0.113, 0.046, 0.022);
  box(band, cream, 0, 0, 0.024, 0.108, 0.096, 0.018, 0.009);
  return { root, head, eyes, ears };
}

export function lightStudio(renderer, scene) {
  // Broad windows provide reflections on brass and enamel even on a cold start offline.
  const studio = new T.Scene();
  studio.background = new T.Color(0x8c9785);
  const glow = (x, y, z, w, h, intensity) => {
    const plane = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(intensity, intensity * 0.934, intensity * 0.82),
        side: T.DoubleSide,
      }),
    );
    plane.position.set(x, y, z);
    plane.lookAt(0, 0, 0);
    studio.add(plane);
  };
  glow(-4, 6, 1, 5, 7, 4);
  glow(3, 2, -5, 4, 5, 2.8);
  glow(5, 2, 5, 2, 4, 3);
  const gen = new T.PMREMGenerator(renderer);
  scene.environment = gen.fromScene(studio, 0.02, 0.1, 30).texture;
  scene.environmentIntensity = 0.88;
  gen.dispose();
  const sun = new T.DirectionalLight(0xffedc4, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 32 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.00015;
  sun.shadow.normalBias = 0.018;
  sun.shadow.radius = 3;
  const fill = new T.HemisphereLight(0xfff6eb, 0xf8a465, 1.23);
  const rim = new T.DirectionalLight(0xfff6d6, 1.08);
  rim.position.set(1, 3, -4);
  scene.add(sun, sun.target, fill, rim);
  return sun;
}
