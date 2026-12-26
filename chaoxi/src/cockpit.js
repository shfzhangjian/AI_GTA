// Period-inspired vehicle interiors. All gauges, wheels and sights are original geometry.
import * as T from 'three';
const { PI: pi, sin, cos } = Math;
const labels = new Map();
function instrument(type, emissive) {
  if (!labels.has(type)) {
    const el = document.createElement('canvas');
    el.width = el.height = 256;
    const g = el.getContext('2d');
    g.translate(128, 128);
    const bg = g.createRadialGradient(0, 0, 5, 0, 0, 125);
    bg.addColorStop(0, '#394241');
    bg.addColorStop(0.86, '#1f2827');
    bg.addColorStop(1, '#0e181b');
    g.fillStyle = bg;
    g.fillRect(-128, -128, 256, 256);
    g.textAlign = 'center';
    g.fillStyle = '#ebd6a7';
    g.textBaseline = 'middle';
    const compass = type === 'N',
      n = compass ? 64 : 50;
    const portion = compass ? pi : pi * 0.78;
    for (let i = 0; i < (compass ? n : n + 1); i++) {
      const a = -portion + (2 * portion * i) / n,
        major = i % (compass ? 4 : 5) === 0;
      g.save();
      g.rotate(a);
      g.fillStyle = !compass && i > 43 ? '#db7557' : '#e7d7a8';
      g.fillRect(-1.1, -111, major ? 3.8 : 2, major ? 15 : 8);
      g.restore();
      if (major) {
        g.font = 'bold 19px Georgia';
        const label = compass
          ? ['S', 'SW', 'W', 'NW', 'N', 'NE', 'E', 'SE'][i / 8] || '·'
          : String(i * 2);
        g.fillText(label, sin(a) * 80, -cos(a) * 80);
      }
    }
    if (!compass) {
      g.font = 'bold 17px Georgia';
      g.fillText(type, 0, 42);
    }
    g.strokeStyle = '#857451';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, 116, 0, pi * 2);
    g.stroke();
    labels.set(type, el);
  }
  const map = new T.CanvasTexture(labels.get(type));
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map, color: emissive });
}
export function cockpit(key, parts) {
  const {
    colors,
    root,
    select,
    moveGroup,
    add,
    box,
    barrel,
    rod,
    screw,
    ring,
    oval,
    surface,
    steel,
    black,
    rim,
    bronze,
    hole,
    muzzle,
    muzzles,
    mats,
    maps,
  } = parts;
  const truck = key === 'truck',
    tank = key === 'hago',
    navy = !truck && !tank,
    cruiser = key === 'cruiser';
  const paint = surface(
    navy ? (cruiser ? 0x617079 : 0x566051) : tank ? 0x77744b : 0x536454,
    0.76,
    0.12,
    'blued',
  );
  const wood = surface(navy ? 0xad7141 : 0x805236, 0.58, 0.05, 'walnut');
  const needle = surface(0xfc9761, 0.47),
    ivory = surface(0xeadbb7, 0.57);
  const driver = moveGroup(),
    barbette = moveGroup(),
    outer = moveGroup();
  const arms = [],
    controls = [],
    gauges = [],
    gates = [],
    barrels = [];
  function dial(owner, x, y, z, r, kind) {
    select(owner);
    barrel(x, y, z - 0.028, z, r * 1.13, black);
    ring(x, y, z, r * 1.06, r * 0.064, navy ? bronze : rim);
    const label = instrument(kind, 0xf4e0b7);
    mats.add(label);
    maps['dial' + gauges.length] = label.map;
    add(new T.CircleGeometry(r, 56), label, x, y, z + 0.001);
    const arm = moveGroup(owner);
    arm.position.set(x, y, z + 0.0018);
    rod([0, -r * 0.25, 0], [0, r * 0.91, 0], r * 0.04, r * 0.012, needle, 5);
    barrel(0, 0, 0, r * 0.09, r * 0.097, bronze);
    gauges.push({ arm, kind });
    select(owner);
  }
  const dark = surface(0x262620, 0.7, 0.14, 'blued');
  // A brass bridge wheel or a painted truck steering wheel.
  function wheel(owner, x, y, z, r, spokes) {
    const helm = moveGroup(owner);
    helm.position.set(x, y, z);
    ring(0, 0, 0, r, navy ? 0.021 : 0.018, navy ? wood : black);
    ring(0, 0, 0.012, r - 0.015, 0.004, navy ? bronze : steel);
    barrel(0, 0, -0.035, 0.035, 0.054, navy ? bronze : steel, 0.042);
    barrel(0, 0, 0.036, 0.045, 0.034, black);
    barrel(0, 0, 0.045, 0.048, 0.019, bronze);
    for (let j = 0; j < spokes; j++) {
      const a = (2 * pi * j) / spokes,
        at = (d, h = 0) => [d * cos(a), d * sin(a), h];
      rod(at(0.043), at(r), 0.014, 0.008, navy ? wood : steel);
      if (navy) {
        rod(at(r - 0.021), at(r + 0.022), 0.019, 0.019, bronze);
        rod(at(r + 0.017), at(r + 0.069), 0.011, 0.017, wood);
        oval(...at(r + 0.068), 0.017, 0.017, 0.017, wood);
      }
      screw(...at(0.042, 0.024), 0.005, rim);
    }
    const bare = surface(0xbe825f, 0.74, 0, 'skin'),
      cloth = surface(colors[0], 0.88, 0.05, 'canvas');
    for (let s of [-1, 1]) {
      const x = r * s;
      oval(x, 0, 0.024, 0.037, 0.056, 0.032, bare);
      for (let j = -1; j < 3; j++) {
        const y = (j - 0.5) * 0.022;
        rod([x, y, 0.031], [x - 0.03 * s, y, 0.018], 0.012, 0.011, bare, 9);
        oval(x - 0.029 * s, y, 0.017, 0.011, 0.011, 0.011, bare);
      }
      rod([x, 0.004, 0.026], [x - 0.038 * s, 0.048, 0.011], 0.016, 0.013, bare);
      oval(x - 0.038 * s, 0.048, 0.011, 0.013, 0.013, 0.013, bare);
      rod(
        [x, -0.014, 0.028],
        [x + s * 0.057, -0.084, 0.105],
        0.031,
        0.038,
        bare,
      );
      rod(
        [x + s * 0.052, -0.079, 0.098],
        [x + s * 0.167, -0.212, 0.29],
        0.052,
        0.077,
        cloth,
      );
      rod(
        [x + s * 0.048, -0.071, 0.09],
        [x + s * 0.071, -0.092, 0.12],
        0.056,
        0.058,
        dark,
      );
    }
    controls.push(helm);
    select(owner);
  }
  // Wheelhouse / driver station.
  select(driver);
  const frameZ = navy ? -1.37 : -0.82,
    sides = navy ? 1.01 : 0.721,
    bottom = tank ? -0.176 : navy ? -0.328 : -0.236;
  const ceiling = tank ? 0.215 : navy ? 0.65 : 0.364;
  const height = ceiling - bottom;
  box(0, ceiling + 0.155, frameZ, 4, 0.32, 0.13, paint, 0.018);
  box(0, bottom - 0.325, frameZ, 4, 0.667, 0.136, paint, 0.018);
  box(
    0,
    bottom - 0.007,
    frameZ + 0.073,
    4,
    0.039,
    0.081,
    navy ? wood : steel,
    0.009,
  );
  for (let s of [-1, 1]) {
    box(
      s * sides,
      (bottom + ceiling) / 2,
      frameZ,
      0.084,
      height,
      0.128,
      paint,
      0.012,
    );
    box(
      s * (sides - 0.044),
      (bottom + ceiling) / 2,
      frameZ + 0.049,
      0.011,
      height,
      0.024,
      black,
      0.005,
    );
    box(s * (sides + 0.46), 0, frameZ, 0.91, height + 0.36, 0.058, steel);
    for (let j = 0; j < 6; j++) {
      screw(
        s * sides,
        bottom + (height * (j + 0.5)) / 6,
        frameZ + 0.067,
        0.012,
        black,
      );
    }
    for (let j = 0; j < 6; j++) {
      screw(
        (s * (j + 0.49) * sides) / 6,
        bottom - 0.009,
        frameZ + 0.115,
        0.007,
        bronze,
      );
      screw(
        (s * (j + 0.49) * sides) / 6,
        ceiling + 0.029,
        frameZ + 0.066,
        0.008,
        rim,
      );
    }
  }
  if (navy) {
    for (let s of [-1, 1]) {
      box(s * 0.587, 0.157, frameZ, 0.052, 0.998, 0.075, wood, 0.008);
      box(s * 0.59, 0.155, frameZ + 0.041, 0.033, 0.998, 0.019, bronze, 0.006);
      for (let k = 0; k < 8; k++) {
        const z = -2.7 - k * 0.54;
        rod([s * 1.7, -1.12, z], [s * 1.7, -0.56, z], 0.019, 0.018, steel);
        rod(
          [s * 1.7, -0.56, z],
          [s * 1.7, -0.56, z - 0.54],
          0.016,
          0.016,
          bronze,
        );
      }
    }
    for (let j = -9; j <= 9; j++)
      box(j * 0.19, -1.12, -4.9, 0.18, 0.05, 6.65, wood);
    box(0, -0.575, -1.07, 2.3, 0.46, 0.45, wood, 0.027);
    box(0, -0.378, -1.008, 2.36, 0.08, 0.44, bronze, 0.009);
    wheel(driver, -0.165, -0.381, -0.726, 0.232, 8);
    dial(driver, 0.407, -0.227, -0.835, 0.109, 'N');
    dial(driver, 0.642, -0.258, -0.86, 0.072, 'RPM');
    for (let s of [-1, 1])
      rod(
        [0.474 + s * 0.046, -0.39, -0.75],
        [0.506 + s * 0.046, -0.302, -0.64],
        0.009,
        0.009,
        bronze,
      );
    oval(0.506, -0.302, -0.64, 0.093, 0.017, 0.019, wood);
    barrel(0.407, -0.227, -1, -0.839, 0.118, bronze);
    box(0.407, -0.379, -0.906, 0.121, 0.154, 0.12, bronze, 0.012);
  } else if (tank) {
    // Armored slit, brow guard, gauges and twin steering handles.
    box(0, 0.234, -0.725, 1.48, 0.086, 0.184, black, 0.026);
    for (let s of [-1, 1]) {
      box(s * 0.674, 0.013, -0.664, 0.106, 0.46, 0.16, black, 0.021);
      box(s * 0.394, -0.342, -0.648, 0.46, 0.218, 0.119, steel, 0.014);
      for (let i = 0; i < 5; i++)
        box(
          s * (0.266 + 0.047 * i),
          -0.281,
          -0.588,
          0.023,
          0.029,
          0.02,
          i === 3 ? rim : black,
          0.004,
        );
      const lever = moveGroup(driver);
      lever.position.set(s * 0.266, -0.42, -0.416);
      rod([0, 0, 0], [0, 0.241, 0], 0.014, 0.014, steel);
      rod([0, 0.177, 0], [0, 0.251, 0], 0.022, 0.022, black);
      for (let k = 0; k < 6; k++)
        ring(0, 0.184 + 0.012 * k, 0, 0.022, 0.002, dark, pi / 2);
      oval(0, 0.244, 0, 0.025, 0.021, 0.025, bronze);
      arms.push(lever);
      select(driver);
    }
    box(0, -0.31, -0.609, 0.332, 0.204, 0.124, paint, 0.017);
    dial(driver, 0, -0.246, -0.524, 0.061, 'RPM');
    dial(driver, -0.109, -0.244, -0.53, 0.031, 'TEMP');
    dial(driver, 0.109, -0.244, -0.53, 0.031, 'OIL');
    for (let k = 0; k < 8; k++)
      screw((k - 3.5) * 0.143, 0.224, -0.631, 0.013, steel);
  } else {
    // Split windscreen, bonnet seam, side lamp housings and a period dashboard.
    box(0.272, 0.07, frameZ, 0.027, 0.613, 0.062, paint, 0.006);
    box(0.274, 0.063, frameZ + 0.033, 0.008, 0.589, 0.009, rim, 0.003);
    box(0, -0.49, -1.52, 1.06, 0.347, 1.35, paint, 0.053);
    box(0, -0.315, -1.57, 0.025, 0.018, 1.21, steel, 0.007);
    for (let s of [-1, 1]) {
      barrel(s * 0.463, -0.302, -2.032, -1.863, 0.051, black);
      box(
        s * 0.365,
        -0.19,
        -0.842,
        0.45,
        0.011,
        0.015,
        black,
        0.003,
        0,
        0,
        s * 0.065,
      );
      rod(
        [s * 0.3, -0.228, -0.807],
        [s * 0.45, -0.183, -0.837],
        0.006,
        0.004,
        steel,
      );
    }
    box(0, -0.397, -0.681, 1.58, 0.26, 0.122, paint, 0.038);
    box(0.025, -0.321, -0.546, 0.589, 0.198, 0.048, black, 0.019);
    dial(driver, 0.097, -0.232, -0.503, 0.068, 'km/h');
    dial(driver, 0.214, -0.243, -0.508, 0.038, 'FUEL');
    dial(driver, 0.309, -0.243, -0.508, 0.038, 'TEMP');
    wheel(driver, -0.178, -0.243, -0.465, 0.157, 3);
    for (let x of [0.365, 0.42, 0.475]) {
      barrel(x, -0.263, -0.651, -0.546, 0.019, steel);
      oval(x, -0.263, -0.544, 0.029, 0.029, 0.025, black);
    }
    muzzles.length = 0;
    driver.add(muzzle);
  }
  let azimuth, indicator;
  if (!truck) {
    select(outer);
    if (navy) {
      for (let i = -14; i <= 14; i++)
        box(i * 0.19, -1.12, 0, 0.183, 0.054, 5.54, wood);
      for (let i = 0; i < 30; i++) {
        const a = (2 * pi * i) / 30,
          b = (2 * pi * (i + 1)) / 30;
        const at = (u, h) => [cos(u) * 2.53, h, sin(u) * 2.53];
        rod(at(a, -1.12), at(a, -0.59), 0.017, 0.017, rim);
        rod(at(a, -0.59), at(b, -0.59), 0.016, 0.016, bronze);
      }
    }
    select(barbette);
    if (tank) {
      // Sight surround, short exposed gun, elevating gears and traverse indicators.
      for (let s of [-1, 1]) {
        box(0.67 * s, 0, -0.855, 0.244, 1.31, 0.12, paint, 0.029);
        for (let j = 0; j < 7; j++)
          screw(0.59 * s, (j - 3) * 0.124, -0.79, 0.016, black);
      }
      for (let sign of [-1, 1]) {
        box(0, 0.537 * sign, -0.853, 1.57, 0.316, 0.131, paint, 0.028);
        box(0, 0.39 * sign, -0.823, 1.36, 0.055, 0.109, black, 0.013);
      }
      box(0.267, -0.355, -0.892, 0.55, 0.354, 0.631, steel, 0.034);
      for (let i = 0; i < 4; i++)
        box(0.237, -0.228 + i * 0.013, -0.666, 0.372, 0.013, 0.036, black);
      dial(barbette, -0.343, -0.188, -0.604, 0.067, 'N');
      dial(barbette, -0.471, -0.227, -0.61, 0.044, 'OIL');
      box(-0.393, -0.24, -0.697, 0.321, 0.221, 0.14, paint, 0.026);
      const tube = moveGroup(barbette);
      barrels.push(tube);
      barrel(0.215, -0.219, -0.793, -1.163, 0.139, black, 0.108);
      barrel(0.215, -0.219, -1.158, -1.95, 0.103, steel, 0.067);
      for (let [z, r] of [
        [-0.849, 0.143],
        [-1.087, 0.12],
        [-1.211, 0.109],
        [-1.903, 0.076],
      ])
        ring(0.215, -0.219, z, r, 0.008, black);
      muzzle.position.set(0.215, -0.219, -1.957);
      tube.add(muzzle);
      select(barbette);
      ring(0, 0, -0.767, 0.308, 0.018, black);
      ring(0, 0, -0.771, 0.331, 0.008, steel);
      ring(0, 0, -0.766, 0.288, 0.003, bronze);
      for (let j = 0; j < 16; j++)
        screw(
          0.329 * cos((pi * j) / 8),
          0.329 * sin((pi * j) / 8),
          -0.753,
          0.008,
          black,
        );
      for (let i of [-1, 1]) {
        box(0.152 * i, 0, -0.766, 0.266, 0.0018, 0.002, black);
        box(0, 0.181 * i, -0.766, 0.0018, 0.197, 0.002, black);
        for (let j = 1; j < 10; j++)
          box(
            0.022 * j * i,
            -0.003,
            -0.769,
            0.001,
            j % 3 ? 0.012 : 0.017,
            0.002,
            black,
          );
        box(
          0.007 * i,
          -0.008,
          -0.767,
          0.0019,
          0.021,
          0.002,
          black,
          0,
          0,
          0,
          0.69 * i,
        );
      }
      for (let j = 0; j < 5; j++)
        box(
          0.017,
          -0.092 - 0.033 * j,
          -0.767,
          0.034 + j * 0.005,
          0.0018,
          0.003,
          black,
        );
    } else {
      const count = cruiser ? 1 : 2;
      for (let i = 0; i < count; i++) {
        const x = cruiser ? 0 : i === 0 ? -0.628 : 0.628,
          y = cruiser ? -0.499 : -0.505;
        box(x, -0.766, -0.806, 0.768, 0.648, 1.31, paint, 0.047);
        box(x, -0.604, -0.762, 0.827, 0.276, 0.934, steel, 0.048);
        const tube = moveGroup(barbette);
        barrels.push(tube);
        const d = cruiser ? 0.665 : 1;
        barrel(x, y, -0.102, -1.51, 0.315 * d, black, 0.295 * d, 48);
        barrel(x, y, -1.51, -2.8, 0.27 * d, steel, 0.228 * d, 48);
        barrel(x, y, -2.8, -5.15, 0.224 * d, steel, 0.159 * d, 48);
        for (let [z, r] of [
          [-0.46, 0.32],
          [-0.57, 0.322],
          [-1.24, 0.309],
          [-1.45, 0.303],
          [-1.65, 0.269],
          [-2.7, 0.235],
          [-2.79, 0.237],
          [-4.98, 0.177],
          [-5.11, 0.171],
        ]) {
          barrel(x, y, z, z - 0.062, r * d, black);
          ring(x, y, z, r * d, 0.0055, rim);
          if (z === -0.57 || z === -1.24)
            for (let j = 0; j < 16; j++) {
              const a = (pi * j) / 8;
              oval(
                x + r * d * cos(a),
                y + r * d * sin(a),
                z - 0.031,
                0.014,
                0.016,
                0.014,
                steel,
              );
            }
        }
        for (let t of [-1, 1]) {
          box(
            x + t * 0.2 * d,
            y + 0.183 * d,
            -0.83,
            0.055,
            0.098,
            0.57,
            steel,
            0.018,
          );
          for (let z of [-0.62, -0.84, -1.04])
            rod(
              [x + t * 0.2 * d, y + 0.229 * d, z],
              [x + t * 0.2 * d, y + 0.256 * d, z],
              0.017,
              0.016,
              rim,
              6,
            );
        }
        const mouth = i === 0 ? muzzle : new T.Object3D();
        mouth.position.set(x, y, -5.17);
        tube.add(mouth);
        if (i > 0) muzzles.push(mouth);
        select(barbette);
      }
      box(0, -0.482, -0.855, 0.047, 0.737, 0.071, black, 0.013);
      box(0, -0.244, -0.854, 0.148, 0.094, 0.107, steel, 0.012);
      for (let s of [-1, 1]) screw(0.046 * s, -0.24, -0.798, 0.012, bronze);
      ring(0, 0, -0.86, 0.115, 0.009, steel);
      ring(0, 0, -0.853, 0.109, 0.003, bronze);
      if (!cruiser) ring(0, 0, -0.858, 0.048, 0.0021, black);
      for (let i = 0; i < 32; i++) {
        let a = (pi * i) / 16;
        box(
          0.099 * cos(a),
          0.099 * sin(a),
          -0.854,
          i % 4 ? 0.011 : 0.021,
          0.002,
          0.003,
          black,
          0,
          0,
          0,
          a,
        );
      }
      for (let s of [-1, 1]) {
        box(0.067 * s, 0, -0.862, 0.092, 0.002, 0.004, black);
        box(0, 0.067 * s, -0.862, 0.002, 0.092, 0.004, black);
      }
    }
    select(barbette);
    const gx = tank ? 0.381 : cruiser ? 0.31 : 0.245,
      gy = tank ? -0.178 : -0.264,
      gz = tank ? -0.62 : -0.802;
    const length = 0.11;
    box(gx, gy, gz - 0.055, 0.16, 0.062, 0.082, black, 0.011);
    for (let i = 0; i < 9; i++)
      box(
        gx - length / 2 + (i * length) / 8,
        gy + 0.009,
        gz - 0.012,
        0.0026,
        i % 2 ? 0.01 : 0.016,
        0.004,
        ivory,
      );
    indicator = moveGroup(barbette);
    indicator.position.set(gx, gy, gz);
    box(0, -0.007, 0, 0.009, 0.019, 0.004, bronze);
    gates.push([indicator, gx, length]);
  }
  select(root);
  let helmInput = 0,
    speed = 0;
  return function update({
    driver: driving,
    move,
    steer,
    turret,
    dt,
    time,
    yaw,
    kick,
    age,
    progress,
    reloading,
    ads,
  }) {
    const atWheel = truck || driving;
    driver.visible = atWheel;
    barbette.visible = outer.visible = !atWheel;
    const t = 1 - Math.exp(-dt * 8);
    helmInput += ((steer || 0) - helmInput) * t;
    speed += (Number(!!move) - speed) * t;
    root.rotation.z = navy
      ? (0.013 + 0.012 * speed) * sin(time * 1.64) * (1 - 0.83 * ads)
      : -0.012 * helmInput * speed;
    root.rotation.x =
      (navy ? 0.008 * sin(time * 1.1) : 0.004 * speed * sin(time * 16)) *
      (1 - ads);
    for (let a of controls) a.rotation.z = -helmInput * (navy ? 0.46 : 0.51);
    arms.forEach(
      (lever, i) => (lever.rotation.x = helmInput * (i ? 1 : -1) * 0.38),
    );
    gauges.forEach(({ arm, kind }) => {
      arm.rotation.z =
        kind === 'N'
          ? yaw
          : kind === 'TEMP'
            ? 0.25
            : kind === 'FUEL'
              ? -0.66
              : 1.78 - speed * 2.98 + speed * 0.035 * sin(time * 30);
    });
    outer.rotation.y = turret || 0;
    const f = reloading
      ? progress
      : Math.min(1, age / (tank ? 2.3 : cruiser ? 1.65 : 2.9));
    for (let [a, x, w] of gates) a.position.x = x + (f - 0.5) * w;
    for (let [i, tube] of barrels.entries()) {
      tube.position.z = (tank ? 0.17 : cruiser ? 0.22 : 0.288) * kick;
      tube.rotation.x = -sin(pi * f) * (tank ? 0.024 : 0.033) * (i ? 1.04 : 1);
    }
  };
}
