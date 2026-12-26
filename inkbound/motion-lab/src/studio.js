import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  V,
  apply,
  rig,
  seg,
  skinPoints,
  poseAt,
  tip,
  face,
  offset,
  pivot,
  hz,
  ramp,
  mix,
  clamp,
} from './motion.js';
import { armor } from './automaton.js';
const { PI, sin, cos, abs, max, min } = Math;
const group = (p) => {
  const o = new T.Group();
  p.add(o);
  return o;
};
const mat = (color, metalness = 0.08, roughness = 0.66) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
const unlit = (color) => new T.MeshBasicMaterial({ color, toneMapped: false });
function mesh(p, g, m, x, y, z) {
  const v = new T.Mesh(g, m);
  p.add(v);
  v.position.set(x, y, z);
  v.castShadow = v.receiveShadow = !m.isMeshBasicMaterial;
  return v;
}
const box = (p, m, x, y, z, w, h, d, r = 0) =>
  mesh(p, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (p, m, x, y, z, r, h, top = r, n = 48) =>
  mesh(p, new T.CylinderGeometry(top, r, h, n), m, x, y, z);
function ring(p, m, x, y, z, r, w, ang = 0, arc = PI * 2) {
  let a = mesh(p, new T.RingGeometry(r - w, r, 128, 1, ang, arc), m, x, y, z);
  a.rotation.x = -PI / 2;
  a.castShadow = false;
  return a;
}
function batch(p) {
  const batches = new Map();
  for (const child of [...p.children]) {
    if (!child.isMesh) continue;
    if (!batches.has(child.material)) batches.set(child.material, []);
    const geo = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
    child.updateMatrix();
    geo.applyMatrix4(child.matrix);
    batches.get(child.material).push(geo);
    p.remove(child);
  }
  for (const [m, geos] of batches) {
    const g = mergeGeometries(geos);
    const q = mesh(p, g, m, 0, 0, 0);
    q.castShadow = false;
    q.receiveShadow = true;
    geos.forEach((g) => g.dispose());
  }
}
const dark = mat(0x18212a, 0.54, 0.43),
  steel = mat(0x89929a, 0.88, 0.26),
  black = mat(0x0c1015, 0.24, 0.47),
  rubber = mat(0x161b21, 0.12, 0.59),
  brown = mat(0x321f1a, 0.08, 0.51),
  brass = mat(0xe4aa61, 0.76, 0.34),
  red = mat(0xbf301e, 0.42, 0.39),
  ceramic = mat(0xd3cfc1, 0.31, 0.37),
  light = unlit(0xffc28b),
  white = unlit(0xffefcc),
  orange = unlit(0xff4c1f),
  faded = mat(0x767976, 0.28, 0.59);
function shadow(p, x, z, rx, rz, alpha) {
  const m = new T.ShaderMaterial({
    uniforms: { alpha: { value: alpha } },
    transparent: true,
    depthWrite: false,
    vertexShader:
      'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 v;uniform float alpha;void main(){gl_FragColor=vec4(.003,.005,.007,alpha*pow(max(0.,1.-dot(v,v)),2.));}',
  });
  let v = mesh(p, new T.PlaneGeometry(2, 2), m, x, 0.003, z);
  v.castShadow = false;
  v.rotation.x = -PI / 2;
  v.scale.set(rx, rz, 1);
  return v;
}
function ground(scene) {
  const set = group(scene),
    floor = mat(0x272e36, 0.19, 0.805);
  floor.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 roomP;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nroomP=position;');
    s.fragmentShader =
      'varying vec3 roomP;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   vec2 at=roomP.xz;
   float l2=length(at+vec2(.27,0.));
   float n=fract(sin(dot(floor(at*390.),vec2(15.32,82.051)))*14157.21);
   vec2 d=abs(fract(at/1.1+.5)-.5);
   float crack=min(d.x,d.y);
   float grid=1.-smoothstep(.0009-fwidth(crack),.0016+fwidth(crack),crack);
   diffuseColor.rgb*=.88+n*.19-.37*grid;
   diffuseColor.rgb*=1.-.44*smoothstep(.95,3.8,l2);
   diffuseColor.rgb+=vec3(.034,.014,.005)*exp(-abs(at.x+1.9)*1.7)*smoothstep(-1.,3.,at.y);
   `,
      );
  };
  const plane = box(set, floor, 0, -0.051, 0, 20, 0.1, 20);
  plane.castShadow = false;
  const cx = -0.26;
  ring(set, faded, cx, 0.0002, 0, 2.24, 0.008);
  ring(set, black, cx, 0.00025, 0, 2.281, 0.007);
  ring(set, faded, cx, 0.0001, 0, 2.147, 0.003);
  for (let i = 0; i < 128; i++) {
    let a = (i * PI) / 64;
    const b = box(
      set,
      i % 8 === 0 ? red : faded,
      cx + 2.19 * cos(a),
      0.0001,
      2.19 * sin(a),
      i % 8 === 0 ? 0.079 : 0.023,
      0.001,
      i % 8 === 0 ? 0.02 : 0.007,
    );
    b.rotation.y = -a;
  }
  for (let i of [-1, 1]) {
    ring(set, red, cx, 0.0006, 0, 2.293, 0.018, (i * PI) / 2 - 0.545, 1.09);
    for (let j = 0; j < 3; j++)
      box(set, red, -0.3 + (j - 1) * 0.097, 0.0005, i * 1.966, 0.046, 0.001, 0.156).rotation.y = 0.42;
    for (let j = -3; j <= 3; j++) {
      box(set, black, j * 0.5, 0.0002, i * 0.52, 0.004, 0.001, 0.092);
      box(set, faded, j * 0.5, 0.0005, i * 0.52, 0.049, 0.001, 0.006);
    }
  }
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      ring(set, dark, cx, 0.00035, 0, 1.68, 0.008, (i * PI) / 2 + j * 0.752, 0.28);
    }
  batch(set);
}
function dojo(scene) {
  // Built geometry all the way to the distant screens. Light wells sit behind individual fins.
  const shell = group(scene),
    trim = mat(0x39414a, 0.62, 0.41),
    pillar = mat(0x343134, 0.43, 0.48),
    mortar = mat(0x171c21, 0.28, 0.65);
  const cream = unlit(0xd2b18e),
    warm = unlit(0x8c6550),
    charcoal = mat(0x22282e, 0.24, 0.68);
  for (let j = 0; j < 4; j++) {
    const side = group(shell);
    side.rotation.y = (j * PI) / 2;
    box(side, mortar, 0, 2.35, -5.48, 11, 5.1, 0.19);
    for (const i of [-1, 1]) {
      const x = i * 3.5;
      box(side, cream, x, 2.35, -5.277, 3.33, 3.86, 0.032);
      for (let k = -14; k <= 14; k++) box(side, brown, x + k * 0.117, 2.4, -5.15, 0.083, 4.2, 0.13);
      for (let k = 0; k < 5; k++) box(side, black, x, k * 0.846 + 0.56, -5.046, 3.38, 0.039, 0.115);
      for (let a of [1.78, 4.44]) {
        box(side, dark, i * a, 2.42, -4.9, 0.315, 4.94, 0.38);
        box(side, pillar, i * a, 2.42, -4.657, 0.232, 4.94, 0.17);
        box(side, black, i * a, 0.38, -4.625, 0.386, 0.76, 0.24);
        for (const h of [0.64, 0.75, 3.43, 3.55]) box(side, brass, i * a, h, -4.622, 0.397, 0.019, 0.257);
        box(side, light, i * (a - 0.116), 2.1, -4.565, 0.017, 2.48, 0.038);
      }
      for (let a of [2.16, 4.12]) box(side, warm, i * a, 2.4, -4.95, 0.021, 4.4, 0.12);
    }
    box(side, charcoal, 0, 2.14, -5.21, 3.36, 4.4, 0.11);
    for (let k = -5; k <= 5; k++) box(side, black, k * 0.29, 2, -5.129, 0.008, 4.2, 0.021);
    // Inlaid hammered metal solar crest, composed of separate turned rings.
    const disk = cyl(side, mat(0x943220, 0.4, 0.45), 0, 1.94, -5.058, 1.267, 0.039, 1.267, 128);
    disk.rotation.x = PI / 2;
    for (let a of [1.23, 1.283, 1.318])
      ring(side, a === 1.283 ? light : brass, 0, 1.94, -5.016, a, a === 1.23 ? 0.013 : 0.005).rotation.x = 0;
    for (let k = 0; k < 3; k++) {
      const b = box(side, brass, (k - 1) * 0.272, 1.94, -4.99, 0.129, 0.897, 0.034);
      b.rotation.z = -0.435;
    }
    for (let k = 0; k < 4; k++) {
      const h = 0.083 + k * 0.122;
      box(side, k === 3 ? charcoal : dark, 0, h, -4.68 - 0.085 * k, 11, 0.155, 0.43);
    }
    box(side, white, 0, 0.128, -4.412, 10.74, 0.016, 0.041);
    box(side, brass, 0, 0.342, -4.569, 10.74, 0.025, 0.04);
    for (const h of [3.6, 3.86, 4.34]) {
      box(side, black, 0, h, -4.621, 11, 0.21, 0.47);
      box(side, brass, 0, h - 0.094, -4.362, 11, 0.011, 0.039);
    }
    for (let k = -5; k <= 5; k++) box(side, dark, k * 0.96, 4.08, -4.2, 0.188, 0.382, 1.19);
    batch(side);
  }
  box(shell, black, 0, 4.68, 0, 12, 0.23, 12);
  for (let k = -7; k <= 7; k++) box(shell, dark, k * 0.63, 4.418, 0, 0.195, 0.378, 9.31);
  batch(shell);
}
function bag(scene) {
  const x = face + offset,
    base = group(scene);
  for (const [m, y, r, h, top] of [
    [black, 0.04, 0.361, 0.08, 0.37],
    [dark, 0.099, 0.372, 0.07, 0.345],
    [red, 0.139, 0.347, 0.016, 0.347],
    [dark, 0.163, 0.347, 0.039, 0.29],
    [steel, 0.182, 0.23, 0.036, 0.217],
    [black, 0.197, 0.148, 0.06, 0.137],
  ]) {
    cyl(base, m, x, y, 0, r, h, top, 72);
  }
  for (let i = 0; i < 12; i++) {
    cyl(base, steel, x + 0.266 * cos(i * 0.524), 0.188, 0.266 * sin(i * 0.524), 0.014, 0.012, 0.014, 6);
    box(
      base,
      dark,
      x + 0.348 * cos(i * 0.524),
      0.073,
      0.348 * sin(i * 0.524),
      0.056,
      0.066,
      0.071,
      0.01,
    ).rotation.y = -i * 0.524;
  }
  const hinge = group(scene);
  hinge.position.set(x, pivot, 0);
  cyl(hinge, steel, 0, 0, 0, 0.087, 0.272).rotation.x = PI / 2;
  cyl(hinge, black, 0, 0, 0, 0.071, 0.285).rotation.x = PI / 2;
  cyl(hinge, red, 0, 0, 0, 0.05, 0.289).rotation.x = PI / 2;
  cyl(hinge, steel, 0, 0.241, 0, 0.047, 0.501);
  for (let i = 0; i < 10; i++)
    cyl(hinge, i === 9 ? steel : rubber, 0, 0.108 + i * 0.027, 0, 0.082, 0.018, 0.075, 32);
  cyl(hinge, black, 0, 0.462, 0, 0.081, 0.099);
  cyl(hinge, brass, 0, 0.51, 0, 0.088, 0.018);
  cyl(hinge, dark, 0, 0.564, 0, 0.097, 0.113, 0.142);
  const body = group(hinge);
  box(body, dark, 0.033, 1, 0, 0.284, 0.94, 0.389, 0.057);
  box(body, black, 0.12, 0.991, 0, 0.167, 0.865, 0.404, 0.046);
  for (let i of [-1, 1]) {
    box(body, red, 0.033, 1.003, i * 0.201, 0.074, 0.809, 0.03, 0.013);
    for (let y of [0.647, 1.351])
      cyl(body, steel, 0.034, y, i * 0.217, 0.018, 0.019, 0.018, 16).rotation.x = PI / 2;
    for (let y of [0.745, 0.786, 0.827])
      box(body, white, 0.036, y, i * 0.218, 0.043, 0.01, 0.005).rotation.z = 0.19;
    for (let y of [0.684, 1.012, 1.325]) box(body, black, 0.14, y, 0.208 * i, 0.059, 0.033, 0.017, 0.004);
  }
  const bounce = group(body);
  for (let k = 0; k < 3; k++) {
    const a = 0.701 + k * 0.303;
    box(bounce, rubber, -0.134, a, 0, 0.128, 0.294, 0.423, 0.038);
    for (const s of [-1, 1]) box(bounce, red, -0.132, a + 0.106, s * 0.212, 0.094, 0.011, 0.006);
    for (const r of [0.096, 0.069, 0.022]) {
      const o = ring(
        bounce,
        r === 0.096 ? red : r === 0.069 ? ceramic : orange,
        -0.199,
        a,
        0,
        r,
        r === 0.022 ? 0.022 : 0.006,
      );
      o.rotation.set(0, -PI / 2, 0);
    }
  }
  batch(base);
  base.scale.set(0.85, 1, 0.85);
  base.position.x = x * 0.15;
  batch(body);
  batch(hinge);
  batch(bounce);
  for (const ob of [base, body, hinge, bounce])
    for (const o of ob.children) if (o.isMesh) o.castShadow = true;
  shadow(scene, x, 0, 0.583, 0.566, 0.83);
  return { hinge, body, bounce };
}

// A short path integral through an expanding, noisy ellipsoid. Light reaches
// the dust from the upper left. Density and transmittance vary along the ray.
function puff(p) {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.FrontSide,
    uniforms: { age: { value: 0 }, center: { value: V() }, radius: { value: 0 } },
    vertexShader: `varying vec3 point;void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
    fragmentShader: `varying vec3 point;uniform vec3 center;uniform float age,radius;
 float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float noise(vec3 p){vec3 b=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 vec2 k=vec2(1.,0.);
 return mix(mix(mix(hash(b),hash(b+k.xyy),u.x),mix(hash(b+k.yxy),hash(b+k.xxy),u.x),u.y),
 mix(mix(hash(b+k.yyx),hash(b+k.xyx),u.x),mix(hash(b+k.yxx),hash(b+k.xxx),u.x),u.y),u.z);}
 void main(){
 vec3 ray=normalize(point-cameraPosition),org=(point-center)/radius;
 float dist=-2.*dot(org,ray);vec3 sun=normalize(vec3(-.37,1.,-.63));
 float trans=1.;vec3 acc=vec3(0.);float s=.4+.55*pow(max(0.,dot(ray,-sun)),3.);
 for(int j=0;j<11;j++){
 vec3 p=org+ray*(float(j)+.5)*dist/11.;vec3 q=p*4.+vec3(-age,-age*3.,0.);
 float n=.66*noise(q)+.34*noise(q*2.71);
 float shell=1.-smoothstep(.56,.97,length(p));
 float d=shell*smoothstep(.38,.74,n)*.285*dist*(1.-age);
 float lit=clamp(.4+.38*dot(p,sun)+.9*(n-noise(q+sun*.43)),0.,1.);
 vec3 c=mix(vec3(.42,.28,.195),vec3(1.,.84,.62),lit+s*.38);
 acc+=trans*c*d;trans*=1.-d;
 }
 gl_FragColor=vec4(acc/max(.001,1.-trans),1.-trans);
 }`,
  });
  const puff = mesh(p, new T.SphereGeometry(1, 24, 14), m, 0, 0, 0);
  puff.castShadow = false;
  puff.renderOrder = 1;
  const l = new T.PointLight(0xff631d, 0, 1.9);
  p.add(l);

  const shards = new T.InstancedMesh(new T.OctahedronGeometry(1), unlit(0xffcb75), 56);
  shards.frustumCulled = false;
  p.add(shards);
  const o = new T.Object3D(),
    r = (i) => 0.5 + sin(i * 1453.472 + 2) * 0.5;
  return (t, event) => {
    const a = t - (event?.t ?? -10);
    puff.visible = shards.visible = a >= 0 && a < 0.72;
    l.intensity = 0;
    if (!puff.visible) return;
    const v = event.impulse / 24;
    const radius = 0.084 + 0.54 * Math.sqrt(a) * (0.67 + 0.33 * v);
    puff.position.copy(event.hit).add(V(-0.055 + 0.046 * a, a * 0.294, 0.04));
    puff.scale.setScalar(radius);
    m.uniforms.age.value = a / 0.72;
    m.uniforms.radius.value = radius;
    m.uniforms.center.value.copy(puff.position);
    l.position.copy(event.hit).add(V(-0.17, 0, 0.21));
    l.intensity = 10 * v * Math.exp(-a * 33);
    shards.visible = a < 0.465;
    if (!shards.visible) return;
    for (let i = 0; i < 56; i++) {
      const s = 1 - clamp(a / (0.13 + 0.31 * r(i))),
        k = 0.15 + 1.1 * r(i + 20),
        angle = i * 2.3999;
      const d = V(-0.44 + 1.16 * r(i + 56), cos(angle), sin(angle)).normalize();
      o.position.copy(event.hit).addScaledVector(d, 0.023 + k * (1 - Math.exp(-4 * a)) * 0.68).y -=
        a * a * 2.95;
      o.quaternion.setFromUnitVectors(V(0, 1, 0), d);
      o.scale.set(0.0045 * s, (i % 3 === 0 ? 0.037 : 0.009) * s, 0.004 * s);
      o.updateMatrix();
      shards.setMatrixAt(i, o.matrix);
    }
    shards.instanceMatrix.needsUpdate = true;
  };
}
function inspector(scene) {
  const g = group(scene),
    stroke = (c, n = 2) => {
      const geo = new T.BufferGeometry();
      const arr = new Float32Array(3 * n);
      geo.setAttribute('position', new T.BufferAttribute(arr, 3));
      const m = new T.LineBasicMaterial({
        color: c,
        depthTest: false,
        depthWrite: false,
        transparent: true,
        opacity: 0.96,
        toneMapped: false,
      });
      const l = new T.Line(geo, m);
      l.frustumCulled = false;
      l.renderOrder = 50;
      g.add(l);
      return (path) => {
        l.visible = !!path?.length;
        if (!l.visible) return;
        path.forEach((v, i) => v.toArray(arr, i * 3));
        geo.setDrawRange(0, path.length);
        geo.attributes.position.needsUpdate = true;
      };
    };
  const dots = new T.InstancedMesh(
    new T.SphereGeometry(0.017, 10, 8),
    new T.MeshBasicMaterial({
      color: 0xfcfdff,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
    seg.length,
  );
  dots.renderOrder = 51;
  dots.frustumCulled = false;
  g.add(dots);
  const bones = seg.map(([k]) => stroke(k.endsWith('R') ? 0xff6e34 : 0x25efec)),
    floor = stroke(0xffdd69),
    trail = stroke(0xffab32, 84);
  const cog = ring(g, unlit(0xffcd59), 0, 0.008, 0, 0.09, 0.013);
  return (p, t, seq, enabled) => {
    g.visible = enabled;
    if (!enabled) return;
    seg.forEach(([k, parent], i) => {
      if (parent) bones[i]([p.pos[parent], p.pos[k]]);
      dots.setMatrixAt(i, new T.Matrix4().makeTranslation(...p.pos[k].toArray()));
    });
    dots.instanceMatrix.needsUpdate = true;
    const b = p.com.clone();
    b.y = 0.01;
    cog.position.copy(b);
    floor([p.com, b]);
    const path = [],
      i = Math.round(t * hz);
    for (let j = max(i - 77, 0); j <= min(i, seq.list.length - 1); j++)
      path.push(t > 2.9 && t < 4.6 ? tip(seq.list[j], 'kick') : tip(seq.list[j], 'punch'));
    trail(path);
  };
}
function world(renderer) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(33, 1, 0.038, 32);
  const gen = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(),
    env = gen.fromScene(room, 0.022);
  scene.environment = env.texture;
  room.dispose();
  gen.dispose();
  scene.environmentIntensity = 0.52;
  scene.background = new T.Color(0x202533);
  scene.fog = new T.FogExp2(0x121c27, 0.041);
  const sky = new T.HemisphereLight(0xfff4e9, 0x9baacc, 0.83);
  scene.add(sky);
  const sun = new T.DirectionalLight(0xffefdc, 3.7);
  sun.position.set(2.3, 5.76, 3.12);
  sun.target.position.x = -0.31;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -3.3, right: 3.3, bottom: -3.2, top: 3.2, near: 0.1, far: 14 });
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.00038;
  sun.shadow.normalBias = 0.004;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const rim = new T.DirectionalLight(0xffad5b, 4.35);
  rim.position.set(-4, 2, -4);
  scene.add(rim);
  const fill = new T.DirectionalLight(0x81cfff, 1.48);
  fill.position.set(1, 1.8, -4);
  scene.add(fill);
  const spot = new T.SpotLight(0xffe0bd, 37, 8, 0.72, 0.83, 1.75);
  spot.position.set(-1, 3.8, -0.55);
  scene.add(spot);
  dojo(scene);
  ground(scene);
  const stand = group(scene),
    target = bag(stand),
    r = rig(),
    actor = armor(r);
  scene.add(r.pelvis);
  const ankles = [shadow(scene, 0, 0, 0.256, 0.15, 0.87), shadow(scene, 0, 0, 0.256, 0.15, 0.87)],
    pool = shadow(scene, 0, 0, 0.69, 0.4, 0.49);
  const fx = puff(scene),
    scan = inspector(scene);

  return {
    scene,
    cam,
    r,
    actor,
    draw(seq, t, view, aspect) {
      const p = poseAt(seq, t),
        v = p.pos;
      const event = seq.events.filter((e) => e.t <= t).at(-1);
      apply(r, p);
      actor.setGrip('L', p.grip);
      actor.setGrip('R', p.grip);
      pool.position.x = p.com.x;
      pool.position.z = p.com.z;
      ankles.forEach((a, i) => {
        const side = i ? 'R' : 'L',
          foot = v['foot' + side];
        a.position.copy(foot);
        a.position.y = 0.004;
        a.position.x += 0.049;
        a.material.uniforms.alpha.value = 0.94 * (1 - ramp(foot.y, 0.1, 0.37));
      });
      stand.visible = !view.external;
      target.hinge.rotation.z = -p.theta;
      target.body.rotation.y = p.roll;
      target.bounce.position.x = p.compression;
      fx(t, view.fx ? event : null);
      scan(p, t, seq, view.inspect);
      const isClip = view.external,
        action = view.camera === 'film' && !isClip;
      const turn = view.camera === 'turn',
        fixed = view.camera === 'side';
      const out = ramp(t, 0.06, 1.56) * (1 - ramp(t, 4.83, 6.28));
      const focus = V(isClip ? p.com.x : mix(-0.38, 0.23, out), 0.859, isClip ? p.com.z : 0);

      let a = fixed ? 0 : turn ? view.spin : 0.275,
        elev = fixed ? 0.024 : 0.129,
        frameH = 2.38,
        frameW = isClip ? 2.35 : mix(4.05, 2.94, out);
      if (action) {
        const k = ramp(t, 2.49, 3.51) * (1 - ramp(t, 4.13, 4.85));
        const drive = ramp(t, 1.46, 2.21) * (1 - ramp(t, 2.32, 2.92));
        a = 0.27 + 0.32 * (1 - out) - 0.47 * drive + 0.17 * k + 0.095 * sin((t * PI) / 3.2);
        elev = 0.124 + 0.116 * (1 - out) - 0.122 * k + 0.054 * drive;
        frameH -= drive * 0.21 + 0.108 * k;
        focus.y += 0.069 * drive + 0.01 * k;
        if (event && view.fx) {
          const delta = t - event.t;
          focus.y += 0.02 * sin(delta * 100) * Math.exp(-19 * delta);
          focus.x -= 0.033 * cos(delta * 84) * Math.exp(-19 * delta);
        }
      }
      if (turn) {
        focus.copy(p.com).y = 0.91;
        frameW = 2.23;
        frameH = 2.25;
        stand.visible = false;
      }
      if (view.manual) {
        a = view.yaw;
        elev = view.elev;
      }
      const fit = max(frameH + 0.07, frameW / aspect);
      cam.aspect = aspect;
      cam.fov = 31;
      const range = ((fit * 0.5) / Math.tan((cam.fov * PI) / 360)) * view.zoom;
      cam.near = max(0.052, range - 2.44);
      cam.updateProjectionMatrix();
      cam.position.copy(focus).addScaledVector(V(sin(a) * cos(elev), sin(elev), cos(a) * cos(elev)), range);
      cam.lookAt(focus);
      cam.updateMatrixWorld(true);
      renderer.render(scene, cam);
      return p;
    },
  };
}
export function create(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.974;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.setPixelRatio(min(2, window.devicePixelRatio || 1));
  const w = world(renderer);
  let width, height;
  const counts = { triangles: 0, parts: 0, bones: 0, draws: w.actor.meshes.length };
  w.r.pelvis.traverse((o) => {
    if (o.isBone) counts.bones++;
    if (o.isMesh) {
      counts.triangles += o.geometry.index.count / 3;
      counts.parts += o.geometry.userData.parts.length;
    }
  });
  return {
    counts,
    renderer,
    draw(seqs, t, mode, view) {
      if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
        width = max(1, canvas.clientWidth);
        height = max(1, canvas.clientHeight);
        renderer.setSize(width, height, false);
      }
      const both = mode === 2,
        vertical = both && width < height;
      const dx = both && !vertical ? Math.floor(width / 2) : width,
        dy = vertical ? Math.floor(height / 2) : height;
      renderer.setScissorTest(true);
      return (both ? [0, 1] : [mode]).map((k, i) => {
        const rect = [vertical ? 0 : i * dx, vertical ? (1 - i) * dy : 0, dx + 1, dy + 1];
        renderer.setViewport(...rect);
        renderer.setScissor(...rect);
        return w.draw(seqs[k], t, view, dx / dy);
      });
    },
  };
}
