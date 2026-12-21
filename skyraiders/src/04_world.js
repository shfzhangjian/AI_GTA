/* =====================================================================
   04_world.js : renderer, sky, sea, clouds, Brass Bay, weather, particles
   ===================================================================== */

const COLOR_KEYS = ['skyTop', 'skyMid', 'horizon', 'sun', 'sunGlow', 'cloudLit', 'cloudMid', 'cloudShade', 'fog', 'seaDeep', 'seaMid', 'seaShallow', 'foam', 'mountainFar', 'mountainNear', 'ambient', 'hemiSky', 'hemiGround', 'light'];
const SCALAR_KEYS = ['fogDensity', 'sunInt', 'hemiInt', 'ambInt', 'rain', 'storm', 'stars', 'beacons', 'cloudAlpha', 'sunSize', 'skyDark', 'seaSpec'];

const env = {
  renderer: null, scene: null, camera: null, sunLight: null, hemiLight: null, ambLight: null,
  cur: {}, target: null, themeName: 'day', time: 0, flash: 0, lightningT: 4, renderScale: 1,
  colliders: [], dynamicGroup: null, cloudGroups: [], cloudMats: [], mountainMats: [], radars: [], floats: [], beacons: [],
  rain: null, bolt: null, boltT: 0, sky: null, sea: null, skyU: null, seaU: null, rockMat: null, rockTopMat: null,
  fixedWeather: null
};

function initWorld() {
  initTextures();
  initMaterials();
  const canvas = $('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x0B1620, 1);
  renderer.autoClear = true;
  env.renderer = renderer;
  const scene = new THREE.Scene(); env.scene = scene;
  scene.fog = new THREE.FogExp2(0xBFE0D4, 0.00056);
  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.25, 7000); env.camera = camera;
  scene.add(camera);

  // lights
  env.hemiLight = new THREE.HemisphereLight(0xD2F0F2, 0x2B6F68, 1.1); scene.add(env.hemiLight);
  env.ambLight = new THREE.AmbientLight(0x9DC8D8, 0.5); scene.add(env.ambLight);
  env.sunLight = new THREE.DirectionalLight(0xFFF1D1, 2.6); env.sunLight.position.set(-220, 260, -600); scene.add(env.sunLight);

  buildSky(); buildSea(); buildMountains(); buildClouds(); buildHarbor(); buildRain(); initFX();
  env.dynamicGroup = new THREE.Group(); scene.add(env.dynamicGroup);
  env.themeTargetName = 'day';
  setTheme('day', true);
  onResize();
}

/* ---------------------------- SKY DOME ---------------------------- */
function buildSky() {
  env.skyU = {
    uTop: { value: new THREE.Color(0x2477B4) }, uMid: { value: new THREE.Color(0x5FC0D4) }, uHorizon: { value: new THREE.Color(0xE8F0D2) },
    uSun: { value: new THREE.Color(0xFFF6DC) }, uSunGlow: { value: new THREE.Color(0xFFD270) },
    uCloudLit: { value: new THREE.Color(0xFFF1D1) }, uCloudMid: { value: new THREE.Color(0xF5D7A0) }, uCloudShade: { value: new THREE.Color(0xC7A585) },
    uSunDir: { value: new THREE.Vector3(-0.34, 0.36, -0.87).normalize() }, uSunSize: { value: 0.9992 },
    uTime: { value: 0 }, uStars: { value: 0 }, uFlash: { value: 0 }, uStorm: { value: 0 }, uSkyDark: { value: 0 }, uCloudAlpha: { value: 0.95 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: env.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      precision highp float;
      varying vec3 vDir;
      uniform vec3 uTop, uMid, uHorizon, uSun, uSunGlow, uCloudLit, uCloudMid, uCloudShade, uSunDir;
      uniform float uSunSize, uTime, uStars, uFlash, uStorm, uSkyDark, uCloudAlpha;
      float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        float a = hash21(i), b = hash21(i+vec2(1.0,0.0)), c = hash21(i+vec2(0.0,1.0)), d = hash21(i+vec2(1.0,1.0));
        return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<5;i++){ v += a*vnoise(p); p = p*2.03 + vec2(13.7, 7.1); a *= 0.5; } return v; }
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.2, h));
        col = mix(col, uTop, smoothstep(0.14, 0.72, h));
        // sun / moon disc and glow
        vec3 sd3 = normalize(uSunDir);
        float sd = max(dot(d, sd3), 0.0);
        float disk = smoothstep(uSunSize, uSunSize + 0.0008, sd);
        float glow = pow(sd, 22.0) * 0.42 + pow(sd, 180.0) * 0.85;
        // comic sun rays
        float ang = atan(d.x - sd3.x, d.y - sd3.y);
        float rays = smoothstep(0.55, 0.95, sin(ang * 9.0 + 0.6)) * pow(sd, 9.0) * 0.16 * (1.0 - uStorm);
        col += uSunGlow * (glow + rays);
        col = mix(col, uSun, disk * (1.0 - uStorm * 0.75));
        // stars
        vec2 sp = d.xz / (abs(d.y) + 0.42) * 52.0;
        vec2 cell = floor(sp);
        float st = step(0.972, hash21(cell)) * smoothstep(0.02, 0.22, h) * smoothstep(0.55, 0.95, hash21(cell + 3.17));
        st *= 0.6 + 0.4 * sin(uTime * 2.0 + hash21(cell) * 40.0);
        col += vec3(0.85, 0.92, 1.0) * st * uStars * (1.0 - uFlash);
        // projected fbm clouds
        vec2 cuv = d.xz / (max(h, 0.015) + 0.24);
        float n = fbm(cuv * 1.15 + vec2(uTime * 0.010, uTime * 0.004));
        float n2 = fbm(cuv * 2.7 - vec2(uTime * 0.017, 0.0));
        float cloudMask = smoothstep(0.44, 0.67, n + n2 * 0.17) * smoothstep(0.015, 0.17, h) * (1.0 - smoothstep(0.62, 0.96, h));
        float lit = smoothstep(0.4, 0.74, n + pow(sd, 3.0) * 0.22 + n2 * 0.08);
        vec3 cc = mix(uCloudShade, uCloudMid, smoothstep(0.28, 0.62, n));
        cc = mix(cc, uCloudLit, lit);
        // halftone dots in cloud shadows (restrained)
        vec2 hp = fract(gl_FragCoord.xy / 5.0) - 0.5;
        float dots = smoothstep(0.34, 0.16, length(hp));
        cc = mix(cc, uCloudShade * 0.62, dots * (1.0 - lit) * 0.36);
        col = mix(col, cc, cloudMask * uCloudAlpha);
        // storm darkening + horizon haze
        col = mix(col, uHorizon, smoothstep(0.10, -0.03, h));
        col *= 1.0 - uSkyDark * 0.22 * smoothstep(0.1, 0.8, h);
        col += vec3(0.62, 0.74, 0.92) * uFlash * (0.75 + 0.25 * cloudMask);
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(3400, 36, 20), mat);
  mesh.frustumCulled = false; mesh.renderOrder = -10; env.scene.add(mesh); env.sky = mesh;
}

/* ---------------------------- SEA ---------------------------- */
function buildSea() {
  env.seaU = {
    uTime: { value: 0 }, uDeep: { value: new THREE.Color(0x0A5A72) }, uMid: { value: new THREE.Color(0x1793A2) }, uShallow: { value: new THREE.Color(0x4CD8CD) },
    uFoam: { value: new THREE.Color(0xFFF6E2) }, uHorizon: { value: new THREE.Color(0xE8F0D2) }, uSun: { value: new THREE.Color(0xFFF6DC) },
    uSunDir: { value: new THREE.Vector3(-0.34, 0.36, -0.87).normalize() }, uFlash: { value: 0 }, uSpec: { value: 1.25 }, uFogDensity: { value: 0.00056 }
  };
  const geo = new THREE.PlaneGeometry(7200, 7200, 110, 110); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: env.seaU, fog: false,
    vertexShader: `
      uniform float uTime; varying vec3 vW;
      void main(){
        vec3 p = position;
        float w = sin(p.x*0.045 + uTime*1.1)*0.32 + sin(p.z*0.06 - uTime*0.8)*0.26 + sin((p.x+p.z)*0.11 + uTime*1.7)*0.12;
        p.y += w;
        vec4 wp = modelMatrix * vec4(p, 1.0); vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      precision highp float;
      varying vec3 vW;
      uniform float uTime, uFlash, uSpec, uFogDensity;
      uniform vec3 uDeep, uMid, uShallow, uFoam, uHorizon, uSun, uSunDir;
      void main(){
        vec3 V = normalize(cameraPosition - vW);
        float dist = length(cameraPosition - vW);
        vec2 p = vW.xz; float t = uTime;
        float w1 = sin(p.x*0.045 + t*1.1) + sin(p.y*0.06 - t*0.8)*0.8 + sin((p.x+p.y)*0.11 + t*1.7)*0.5;
        float w2 = sin(p.x*0.13 - t*1.6 + sin(p.y*0.07 + t*0.6)*1.5);
        float w3 = sin(p.y*0.21 + p.x*0.05 + t*2.1);
        float nx = cos(p.x*0.045+t*1.1)*0.045 + cos((p.x+p.y)*0.11+t*1.7)*0.055 + cos(p.x*0.13 - t*1.6)*0.045 + cos(p.y*0.21 + p.x*0.05 + t*2.1)*0.012;
        float nz = cos(p.y*0.06-t*0.8)*0.048 + cos((p.x+p.y)*0.11+t*1.7)*0.055 + cos(p.y*0.21 + p.x*0.05 + t*2.1)*0.05;
        vec3 N = normalize(vec3(-nx*2.8, 1.0, -nz*2.8));
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        float waveMix = smoothstep(-1.7, 1.9, w1 + w2*0.4);
        // posterised comic bands
        float band = floor(waveMix * 4.0 + 0.35) / 4.0;
        vec3 base = mix(uDeep, uMid, mix(waveMix, band, 0.45));
        base = mix(base, uShallow, smoothstep(0.56, 1.0, waveMix + fres*0.45) * 0.72);
        // moving cloud shadows
        float cs = sin(p.x*0.011 + p.y*0.007 + t*0.06) * 0.5 + 0.5;
        base *= 0.82 + 0.18 * smoothstep(0.25, 0.8, cs);
        // foam crests (hand-inked)
        float crest = smoothstep(0.78, 0.94, w2*0.5 + 0.5) * smoothstep(0.3, 0.9, w3*0.5+0.5);
        float nearF = 1.0 - smoothstep(250.0, 900.0, dist);
        base = mix(base, uFoam, crest * 0.38 * nearF);
        // dark ink troughs
        float trough = smoothstep(0.72, 0.92, -w2*0.5 + 0.5) * nearF;
        base = mix(base, uDeep * 0.55, trough * 0.28);
        // sun / moon glitter path
        vec3 R = reflect(-V, N);
        vec3 SD = normalize(uSunDir);
        float sd = max(dot(R, SD), 0.0);
        float spec = pow(sd, 110.0) * 1.9 + pow(sd, 14.0) * 0.26;
        float spark = smoothstep(0.55, 0.95, sin(p.x*1.7 + t*5.0) * sin(p.y*1.3 - t*4.0) + 0.35);
        float nearSpec = 1.0 - smoothstep(700.0, 2400.0, dist);
        base += uSun * spec * (0.5 + spark * 0.75) * uSpec * nearSpec;
        // sky tint at grazing angles
        base = mix(base, uHorizon, fres * 0.34);
        // horizon fog
        float fog = 1.0 - exp(-dist * dist * uFogDensity * uFogDensity * 1.25);
        base = mix(base, uHorizon, clamp(fog, 0.0, 1.0));
        base += vec3(0.45, 0.58, 0.78) * uFlash * 0.3;
        gl_FragColor = vec4(base, 1.0);
      }`
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.position.y = 0; mesh.frustumCulled = false; env.scene.add(mesh); env.sea = mesh;
}

/* ---------------------------- MOUNTAINS ---------------------------- */
function buildMountains() {
  env.mountainMats = [toonMat(0x7EABB0), toonMat(0x548590)];
  const rng = mulberry32(4242);
  const group = new THREE.Group(); env.scene.add(group);
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * TAU + (rng() - 0.5) * 0.14;
    const dist = 1450 + rng() * 380;
    const h = 150 + rng() * 300 + (i % 5 === 0 ? 90 : 0);
    const r = 190 + rng() * 230;
    const g = gCone(r, h, 5 + (i % 3));
    const m = new THREE.Mesh(g, env.mountainMats[i % 2]);
    m.position.set(Math.cos(a) * dist, h * 0.48 - 6, Math.sin(a) * dist);
    m.rotation.y = rng() * TAU; m.scale.z = 0.65 + rng() * 0.4;
    group.add(m);
    // secondary ridge
    if (i % 2 === 0) {
      const m2 = new THREE.Mesh(gCone(r * 0.7, h * 0.66, 5), env.mountainMats[(i + 1) % 2]);
      m2.position.set(Math.cos(a + 0.05) * (dist - 110), h * 0.3, Math.sin(a + 0.05) * (dist - 110)); group.add(m2);
    }
  }
}

/* ---------------------------- CLOUDS ---------------------------- */
function buildClouds() {
  env.cloudMats = [toonMat(0xFFF1D1), toonMat(0xF5D7A0), toonMat(0xC7A585)];
  const rng = mulberry32(9001);
  for (let i = 0; i < 18; i++) {
    const grp = new THREE.Group();
    const dist = 280 + rng() * 900, ang = rng() * TAU;
    grp.position.set(Math.cos(ang) * dist, 135 + rng() * 190, Math.sin(ang) * dist);
    const puffs = 4 + Math.floor(rng() * 4);
    const baseR = 22 + rng() * 28;
    for (let k = 0; k < puffs; k++) {
      const mat = env.cloudMats[k % 3 === 0 ? 0 : (k % 3 === 1 ? 1 : 2)];
      const m = new THREE.Mesh(gIco(1, 1), mat);
      const px = (k - puffs / 2) * baseR * 0.9 + (rng() - 0.5) * baseR, py = (rng() - 0.5) * baseR * 0.5, pz = (rng() - 0.5) * baseR * 1.1;
      const rr = baseR * (0.6 + rng() * 0.6);
      m.position.set(px, py + (k % 2 ? rr * 0.25 : 0), pz);
      m.scale.set(rr * 1.25, rr * 0.62, rr * 0.95); m.rotation.set(rng() * 0.5, rng() * TAU, rng() * 0.3);
      grp.add(m);
    }
    grp.userData = { speed: 2 + rng() * 3, phase: rng() * TAU, baseY: grp.position.y };
    env.scene.add(grp); env.cloudGroups.push(grp);
  }
}

/* ---------------------------- HARBOR & BRASS BAY ---------------------------- */
function addCollider(x, y, z, r, name) { env.colliders.push({ pos: new THREE.Vector3(x, y, z), r, name: name || '' }); }

function makeLine(points, color = 0x201A25, opacity = 0.9) {
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  return new THREE.Line(geo, mat);
}

function addBeacon(parent, x, y, z, color = 0xFF3B24, size = 0.55) {
  const base = new THREE.Color(color);
  const mat = new THREE.MeshBasicMaterial({ color: base.clone() });
  const m = P(parent, gSph(size, 7, 5), mat, x, y, z);
  const sm = new THREE.SpriteMaterial({ map: TEX.soft, color: base.clone(), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending });
  const spr = new THREE.Sprite(sm); spr.scale.setScalar(size * 9); spr.position.set(x, y, z); parent.add(spr);
  env.beacons.push({ mat, sm, base, phase: Math.random() * TAU });
  return m;
}

function createIslandBase(x, z, r, h, name) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  env.rockMat = env.rockMat || toonMat(0x548590); env.rockTopMat = env.rockTopMat || toonMat(0x3E8E7E);
  const rock = new THREE.Mesh(gIco(1, 1), env.rockMat);
  rock.position.y = h * 0.32; rock.scale.set(r * 1.08, h * 0.95, r * 0.92); rock.rotation.y = x * 0.13 + z * 0.07; g.add(rock);
  const rock2 = new THREE.Mesh(gIco(1, 0), env.rockMat);
  rock2.position.set(r * 0.55, h * 0.14, r * 0.35); rock2.scale.set(r * 0.42, h * 0.5, r * 0.4); g.add(rock2);
  const deck = new THREE.Mesh(gOctPlate(r * 0.78, 1.6), env.rockTopMat);
  deck.position.y = h * 0.86; g.add(deck);
  env.scene.add(g);
  addCollider(x, h * 0.55, z, r * 0.8, name || 'island');
  return { group: g, topY: h * 0.86 + 0.8 };
}

function buildCrane(x, z, yaw, islandR, islandH, h) {
  const base = createIslandBase(x, z, islandR, islandH, 'island');
  const g = new THREE.Group(); g.position.set(x, base.topY, z); g.rotation.y = yaw; env.scene.add(g);
  // warehouse + crates
  P(g, gBox(12, 5, 8), MAT.darkSteel, -8, 2.5, 4, { edges: true, outline: 0.04 });
  P(g, gBox(12.5, 0.6, 8.6), MAT.red, -8, 5.3, 4, { edges: true });
  P(g, gBox(3, 2.4, 3), MAT.gold, -1.5, 1.2, 7, { edges: true, outline: 0.04 });
  P(g, gBox(2.4, 2.2, 2.4), MAT.teal, 2.2, 1.1, 7.6, { edges: true, outline: 0.04 });
  // lattice tower
  const towerH = h, w0 = 5.2, w1 = 2.6;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = P(g, gBox(0.62, towerH, 0.62), MAT.steel, sx * (w0 / 2), towerH / 2, sz * (w0 / 2), { edges: true });
    leg.rotation.z = sx * -0.032; leg.rotation.x = sz * 0.032;
  }
  for (let i = 0; i < 7; i++) {
    const yy = 3 + i * (towerH - 4) / 7, ww = lerp(w0, w1, i / 7);
    P(g, gBox(ww, 0.36, 0.36), MAT.steel, 0, yy, ww / 2, { edges: true });
    P(g, gBox(ww, 0.36, 0.36), MAT.steel, 0, yy, -ww / 2, { edges: true });
    P(g, gBox(0.36, 0.36, ww), MAT.steel, ww / 2, yy, 0, { edges: true });
    P(g, gBox(0.36, 0.36, ww), MAT.steel, -ww / 2, yy, 0, { edges: true });
    if (i < 6) {
      P(g, gBox(ww * 1.3, 0.28, 0.28), MAT.steel, 0, yy + (towerH / 7) * 0.5, ww / 2, { rz: 0.62, edges: true });
      P(g, gBox(ww * 1.3, 0.28, 0.28), MAT.steel, 0, yy + (towerH / 7) * 0.5, -ww / 2, { rz: -0.62, edges: true });
    }
  }
  // cab + jib + counter-jib
  P(g, gBox(6.2, 3.8, 5.4), MAT.gold, 0, towerH + 1.2, 0, { edges: true, outline: 0.04 });
  P(g, gBox(4.2, 1.8, 4.4), MAT.dark, 0, towerH + 3.6, 0, { edges: true, outline: 0.04 });
  const jib = P(g, gBox(3.0, 1.3, 52), MAT.gold, 0, towerH + 2.4, -21, { edges: true, outline: 0.035 });
  P(g, gBox(2.2, 1.1, 16), MAT.darkSteel, 0, towerH + 2.4, 14, { edges: true, outline: 0.04 });
  P(g, gBox(4.4, 3.6, 4.2), MAT.darkSteel, 0, towerH + 1.4, 21, { edges: true, outline: 0.04 });
  P(g, gBox(1.0, 6.0, 1.0), MAT.red, 0, towerH + 6.0, 0, { edges: true });
  // stay cables
  g.add(makeLine([new THREE.Vector3(0, towerH + 8.6, 0), new THREE.Vector3(0, towerH + 3.0, -44)], 0x201A25, 0.9));
  g.add(makeLine([new THREE.Vector3(0, towerH + 8.6, 0), new THREE.Vector3(0, towerH + 3.0, 18)], 0x201A25, 0.9));
  // hoist cable + hook block
  g.add(makeLine([new THREE.Vector3(0, towerH + 1.9, -36), new THREE.Vector3(0, towerH - 16, -36)], 0x201A25, 0.95));
  P(g, gBox(1.6, 2.2, 1.6), MAT.red, 0, towerH - 17, -36, { edges: true, outline: 0.04 });
  P(g, gTorus(0.8, 0.22, 5, 10, Math.PI * 1.4), MAT.steel, 0, towerH - 19, -36, { rz: 0.5 });
  addBeacon(g, 0, towerH + 9.2, 0, 0xFF3B24, 0.65);
  addBeacon(g, 0, towerH + 3.4, -46.5, 0xFFBF20, 0.5);
  // tower collider in world coords (approx)
  addCollider(x, base.topY + towerH * 0.55, z, 5.5, 'crane');
  env.scene.remove(base.group); g.add(base.group); // parent base under crane? base group is world-positioned; skip reparenting
  env.scene.add(base.group);
  return g;
}

function buildSmokestack(x, z, yaw, islandR, islandH) {
  const base = createIslandBase(x, z, islandR, islandH, 'island');
  const g = new THREE.Group(); g.position.set(x, base.topY, z); g.rotation.y = yaw; env.scene.add(g);
  P(g, gBox(16, 5, 10), MAT.darkSteel, 0, 2.5, 2, { edges: true, outline: 0.04 });
  P(g, gBox(16.5, 0.7, 10.5), MAT.gold, 0, 5.3, 2, { edges: true });
  for (let i = 0; i < 3; i++) {
    const sx = -5 + i * 5, hh = 42 + i * 9;
    P(g, gCyl(2.4, 3.0, hh, 10), MAT.red, sx, 5.5 + hh / 2, 1, { outline: 0.04, edges: true });
    P(g, gCyl(2.55, 2.7, 6, 10), MAT.ivory, sx, 5.5 + hh * 0.36, 1, {});
    P(g, gCyl(2.42, 2.5, 6, 10), MAT.ivory, sx, 5.5 + hh * 0.72, 1, {});
    P(g, gCyl(2.8, 2.8, 1.4, 10), MAT.darkSteel, sx, 5.5 + hh, 1, { outline: 0.04 });
    addBeacon(g, sx, 5.5 + hh + 1.2, 1, 0xFF3B24, 0.42);
  }
  addCollider(x, base.topY + 30, z, 9, 'smokestack');
  return g;
}

function buildRadarStation(x, z, islandR, islandH) {
  const base = createIslandBase(x, z, islandR, islandH, 'island');
  const g = new THREE.Group(); g.position.set(x, base.topY, z); env.scene.add(g);
  P(g, gCyl(4.6, 6.0, 10, 8), MAT.steel, 0, 5, 0, { outline: 0.04, edges: true });
  P(g, gBox(6.5, 3.4, 6.5), MAT.darkSteel, 0, 11.5, 0, { outline: 0.04, edges: true });
  P(g, gBox(7.2, 0.6, 7.2), MAT.gold, 0, 13.5, 0, { edges: true });
  P(g, gCyl(1.0, 1.4, 8, 8), MAT.steel, 0, 17.5, 0, { edges: true });
  const dish = new THREE.Group(); dish.position.set(0, 22, 0); g.add(dish);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(8, 14, 8, 0, TAU, 0, Math.PI * 0.42), MAT.ivory);
  bowl.rotation.x = -1.9; bowl.position.y = 3.2; dish.add(bowl);
  const bowlBack = new THREE.Mesh(new THREE.SphereGeometry(8.25, 14, 8, 0, TAU, 0, Math.PI * 0.42), MAT.darkSteel);
  bowlBack.rotation.x = -1.9; bowlBack.position.y = 3.0; dish.add(bowlBack);
  P(dish, gCyl(0.18, 0.18, 6, 6), MAT.steel, 0, 7.4, 0);
  P(dish, gSph(0.7, 7, 5), MAT.red, 0, 10.2, 0, { outline: 0.06 });
  addBeacon(g, 0, 26.2, 0, 0xFF3B24, 0.5);
  env.radars.push({ dish, speed: 0.5 + Math.random() * 0.3, baseY: 22 });
  addCollider(x, base.topY + 12, z, 6.5, 'radar');
  return g;
}

function buildLighthouse(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); env.scene.add(g);
  const rock = new THREE.Mesh(gIco(1, 1), env.rockMat || toonMat(0x548590)); rock.position.y = 2.5; rock.scale.set(11, 6, 10); g.add(rock);
  P(g, gCyl(2.2, 3.4, 20, 10), MAT.ivory, 0, 15, 0, { outline: 0.045, edges: true });
  P(g, gCyl(2.55, 2.8, 4.5, 10), MAT.red, 0, 12, 0, {});
  P(g, gCyl(2.35, 2.5, 4.5, 10), MAT.red, 0, 20, 0, {});
  P(g, gCyl(3.4, 3.4, 1.2, 10), MAT.darkSteel, 0, 25.8, 0, { outline: 0.04, edges: true });
  P(g, gCyl(2.3, 2.3, 3.6, 10), MAT.glass, 0, 28.2, 0, {});
  P(g, gCone(3.1, 3.4, 10), MAT.red, 0, 31.6, 0, { outline: 0.04 });
  P(g, gSph(1.2, 8, 6), basicMat(0xFFE08A), 0, 28.2, 0);
  addBeacon(g, 0, 28.2, 0, 0xFFD45A, 1.0);
  addCollider(x, 16, z, 7, 'lighthouse');
  return g;
}

function buildFloatingIsland(x, y, z, r, seed) {
  const rng = mulberry32(seed * 131 + 7);
  const g = new THREE.Group(); g.position.set(x, y, z); env.scene.add(g);
  env.rockMat = env.rockMat || toonMat(0x548590); env.rockTopMat = env.rockTopMat || toonMat(0x3E8E7E);
  const rock = new THREE.Mesh(gIco(1, 1), env.rockMat); rock.position.y = -r * 0.15; rock.scale.set(r * 1.08, r * 0.85, r * 0.95); rock.rotation.y = rng() * TAU; g.add(rock);
  const rockB = new THREE.Mesh(gIco(1, 0), env.rockMat); rockB.position.set(r * 0.3, -r * 0.75, -r * 0.15); rockB.scale.set(r * 0.55, r * 0.6, r * 0.5); g.add(rockB);
  const deck = new THREE.Mesh(gOctPlate(r * 0.92, 2.2), env.rockTopMat); deck.position.y = r * 0.48; g.add(deck);
  P(g, gTorus(r * 0.84, 0.45, 6, 16), MAT.gold, 0, r * 0.48 + 1.2, 0, { rx: Math.PI / 2, outline: 0.04 });
  // factory block + tanks + chimney + pipes
  const bh = 5 + rng() * 4;
  P(g, gBox(r * 0.62, bh, r * 0.46), MAT.darkSteel, -r * 0.12, r * 0.55 + bh / 2, 0, { edges: true, outline: 0.04 });
  P(g, gBox(r * 0.66, 0.7, r * 0.5), MAT.red, -r * 0.12, r * 0.55 + bh + 0.3, 0, { edges: true });
  P(g, gBox(r * 0.16, 1.8, r * 0.5), basicMat(0xFFD45A), -r * 0.12, r * 0.55 + bh * 0.55, -r * 0.235);
  for (let i = 0; i < 3; i++) P(g, gCyl(1.2, 1.2, 2.2, 8), MAT.brass, r * (0.26 + i * 0.09), r * 0.55 + 1.1, -r * 0.2 + i * 2.6, { outline: 0.05, edges: true });
  const chH = 15 + rng() * 10;
  P(g, gCyl(1.4, 1.9, chH, 8), MAT.red, r * 0.25, r * 0.55 + chH / 2, r * 0.16, { outline: 0.045, edges: true });
  P(g, gCyl(1.55, 1.65, 2.6, 8), MAT.ivory, r * 0.25, r * 0.55 + chH * 0.72, r * 0.16, {});
  P(g, gCyl(1.7, 1.7, 0.7, 8), MAT.darkSteel, r * 0.25, r * 0.55 + chH + 0.2, r * 0.16, {});
  addBeacon(g, r * 0.25, r * 0.55 + chH + 1.0, r * 0.16, 0xFF3B24, 0.45);
  // glowing thrusters under rock
  const glowM = glowMat(0x5BE7FF, 0.85);
  const glowM2 = glowMat(0xFF9A2E, 0.8);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + 0.4, rr = r * 0.52;
    const th = G(g, Math.cos(a) * rr, -r * 0.62, Math.sin(a) * rr);
    P(th, gConeZ(r * 0.2, r * 0.48, 8), MAT.darkSteel, 0, 0, 0, { rx: Math.PI, outline: 0.05 });
    P(th, gConeZ(r * 0.14, r * 0.95, 8), i === 0 ? glowM2 : glowM, 0, 0, r * 0.12, { rx: Math.PI });
    P(th, gTorus(r * 0.19, 0.18, 5, 10), MAT.brass, 0, 0, 0, {});
  }
  // little radar / antenna
  P(g, gCyl(0.2, 0.25, 9, 6), MAT.steel, -r * 0.55, r * 0.55 + 4.5, -r * 0.2, { edges: true });
  addBeacon(g, -r * 0.55, r * 0.55 + 9.4, -r * 0.2, 0xFFBF20, 0.35);
  env.floats.push({ group: g, baseY: y, phase: rng() * TAU, amp: 1.4 + rng() * 1.2 });
  addCollider(x, y + r * 0.1, z, r * 0.95, 'floating island');
  return g;
}

function buildHarbor() {
  // cranes around the bay
  buildCrane(-165, -135, 0.5, 26, 9, 62);
  buildCrane(205, -235, -0.8, 28, 10, 68);
  buildCrane(-270, 70, 2.2, 25, 9, 58);
  buildCrane(255, 165, 2.9, 27, 10, 64);
  buildSmokestack(-230, -300, 0.4, 28, 9);
  buildSmokestack(315, -50, -1.1, 26, 8);
  buildRadarStation(135, 165, 24, 8);
  buildRadarStation(-350, -150, 26, 9);
  buildLighthouse(-95, -55);
  buildLighthouse(165, 35);
  buildLighthouse(-45, -465);
  buildLighthouse(360, -310);
  buildLighthouse(-370, 250);
  // floating industrial islands with glowing thrusters
  buildFloatingIsland(-150, 102, -365, 23, 1);
  buildFloatingIsland(235, 128, -505, 26, 2);
  buildFloatingIsland(-345, 150, 70, 27, 3);
  buildFloatingIsland(225, 116, 195, 24, 4);
  buildFloatingIsland(435, 142, -165, 28, 5);
  buildFloatingIsland(-420, 132, -520, 26, 6);
  buildFloatingIsland(60, 172, -690, 30, 7);
  // cables strung between harbor points (catenary sag)
  const cablePairs = [
    [[-165, 75, -135], [135, 42, 165], 22],
    [[-270, 70, 70], [-345, 156, 70], 16],
    [[255, 76, 165], [225, 124, 195], 14],
    [[-150, 120, -365], [235, 145, -505], 38],
    [[205, 82, -235], [-150, 122, -365], 34],
    [[-95, 40, -55], [165, 42, 35], 18]
  ];
  for (const [a, b, sag] of cablePairs) {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      pts.push(new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * sag, lerp(a[2], b[2], t)));
    }
    env.scene.add(makeLine(pts, 0x201A25, 0.75));
  }
}

/* ---------------------------- RAIN & LIGHTNING ---------------------------- */
function buildRain() {
  // slanted rain streaks: each drop is a short line segment leaning with the wind (dx/dy = 10/64)
  const N = 900;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) {
    const x = (Math.random() - 0.5) * 160, y = Math.random() * 90, z = (Math.random() - 0.5) * 160, len = rand(1.1, 2.4);
    pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z;
    pos[i * 6 + 3] = x + len * 0.16; pos[i * 6 + 4] = y + len; pos[i * 6 + 5] = z + len * 0.05;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: 0xD6EAF4, transparent: true, opacity: 0.0, depthWrite: false });
  const rain = new THREE.LineSegments(geo, mat); rain.frustumCulled = false; env.scene.add(rain); env.rain = rain;
  // lightning bolt line (rebuilt on strike)
  const bgeo = new THREE.BufferGeometry(); bgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12 * 3), 3));
  const bmat = new THREE.LineBasicMaterial({ color: 0xE8F4FF, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const bolt = new THREE.Line(bgeo, bmat); bolt.frustumCulled = false; bolt.visible = false; env.scene.add(bolt); env.bolt = bolt;
  // soft additive halo around the strike so the bolt reads against a dark sky
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.soft, color: 0xDCEBFF, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glow.visible = false; env.scene.add(glow); env.boltGlow = glow;
}

function strikeLightning(center) {
  env.flash = 1; env.boltT = 0.22;
  const arr = env.bolt.geometry.attributes.position.array;
  const bx = center.x + rand(-48, 48), bz = center.z - rand(70, 120), by = center.y;
  let px = bx, py = 300, pz = bz;
  const pts = [];
  for (let i = 0; i < 6; i++) {
    pts.push(px, py, pz);
    px += rand(-22, 22); pz += rand(-16, 16); py -= (300 - 2) / 5.2;
    pts.push(px, py, pz);
  }
  for (let i = 0; i < 12; i++) arr[i * 3 + 1] = pts[i * 3 + 1] ?? 0, arr[i * 3] = pts[i * 3] ?? 0, arr[i * 3 + 2] = pts[i * 3 + 2] ?? 0;
  env.bolt.geometry.attributes.position.needsUpdate = true;
  env.bolt.visible = true;
  if (env.boltGlow) { env.boltGlow.position.set(bx, Math.max(70, center.y + 30), bz); env.boltGlow.scale.set(110, 190, 1); env.boltGlow.visible = true; }
  AudioEng.thunder(rand(-0.6, 0.6));
}

/* ---------------------------- FX PARTICLES ---------------------------- */
class ParticlePool {
  constructor(max, additive) {
    this.max = max; this.idx = 0; this.parts = new Array(max);
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.size = new Float32Array(max); this.alpha = new Float32Array(max);
    for (let i = 0; i < max; i++) { this.parts[i] = { life: 0, max: 1, vx: 0, vy: 0, vz: 0, drag: 0, grav: 0, s0: 0, s1: 0, r0: 1, g0: 1, b0: 1, r1: 1, g1: 1, b1: 1, a0: 1, a1: 1, fadeIn: 0 }; this.size[i] = 0; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1));
    this.uScale = { value: 700 };
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: additive ? TEX.flame : TEX.smoke }, uScale: this.uScale },
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `attribute vec3 aColor; attribute float aSize; attribute float aAlpha; varying vec3 vC; varying float vA; uniform float uScale;
        void main(){ vC = aColor; vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = min(240.0, aSize * uScale / max(1.0, -mv.z)); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uTex; varying vec3 vC; varying float vA;
        void main(){ vec4 t = texture2D(uTex, gl_PointCoord); if (t.a * vA < 0.01) discard; gl_FragColor = vec4(vC, t.a * vA); }`
    });
    this.points = new THREE.Points(geo, mat); this.points.frustumCulled = false; this.points.renderOrder = 5;
    env.scene.add(this.points);
  }
  spawn(o) {
    const i = this.idx; this.idx = (this.idx + 1) % this.max;
    const p = this.parts[i]; const c0 = o.color || [1, 0.8, 0.4], c1 = o.colorEnd || c0;
    p.max = p.life = o.life || 0.5; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0; p.drag = o.drag || 0; p.grav = o.grav || 0;
    p.s0 = o.size ?? 2; p.s1 = o.sizeEnd ?? p.s0 * 0.3; p.a0 = o.alpha ?? 1; p.a1 = o.alphaEnd ?? 0; p.fadeIn = o.fadeIn || 0;
    p.r0 = c0[0]; p.g0 = c0[1]; p.b0 = c0[2]; p.r1 = c1[0]; p.g1 = c1[1]; p.b1 = c1[2];
    this.pos[i * 3] = o.x; this.pos[i * 3 + 1] = o.y; this.pos[i * 3 + 2] = o.z;
  }
  update(dt) {
    let any = false;
    for (let i = 0; i < this.max; i++) {
      const p = this.parts[i]; if (p.life <= 0) continue; any = true;
      p.life -= dt; const k = 1 - clamp01(p.life / p.max);
      if (p.drag) { const f = Math.max(0, 1 - p.drag * dt); p.vx *= f; p.vy *= f; p.vz *= f; }
      p.vy -= p.grav * dt;
      this.pos[i * 3] += p.vx * dt; this.pos[i * 3 + 1] += p.vy * dt; this.pos[i * 3 + 2] += p.vz * dt;
      this.col[i * 3] = lerp(p.r0, p.r1, k); this.col[i * 3 + 1] = lerp(p.g0, p.g1, k); this.col[i * 3 + 2] = lerp(p.b0, p.b1, k);
      this.size[i] = p.life > 0 ? lerp(p.s0, p.s1, k) : 0;
      let a = lerp(p.a0, p.a1, k);
      if (p.fadeIn > 0 && k < p.fadeIn) a *= k / p.fadeIn;
      this.alpha[i] = p.life > 0 ? a : 0;
      if (p.life <= 0) { this.size[i] = 0; this.alpha[i] = 0; }
    }
    if (any || this._dirty) {
      const g = this.points.geometry; g.attributes.position.needsUpdate = true; g.attributes.aColor.needsUpdate = true; g.attributes.aSize.needsUpdate = true; g.attributes.aAlpha.needsUpdate = true;
    }
    this._dirty = any;
  }
}

const FX = {};
function initFX() {
  FX.add = new ParticlePool(1100, true);
  FX.smoke = new ParticlePool(650, false);
}

function fxSparks(pos, n = 8, color = [1, 0.8, 0.35], speed = 22, spread = 1) {
  for (let i = 0; i < n; i++) {
    FX.add.spawn({ x: pos.x, y: pos.y, z: pos.z, vx: rand(-1, 1) * speed * spread, vy: rand(-1, 1) * speed * spread, vz: rand(-1, 1) * speed * spread,
      life: rand(0.25, 0.6), size: rand(0.5, 1.3), sizeEnd: 0.05, color, colorEnd: [1, 0.3, 0.05], drag: 1.6, grav: 18, alpha: 1 });
  }
}
function fxExplosion(pos, scale = 1) {
  const s = scale;
  // core flash
  for (let i = 0; i < 12; i++) FX.add.spawn({ x: pos.x + rand(-1, 1) * s, y: pos.y + rand(-1, 1) * s, z: pos.z + rand(-1, 1) * s, vx: rand(-10, 10) * s, vy: rand(-4, 14) * s, vz: rand(-10, 10) * s,
    life: rand(0.28, 0.6), size: rand(3, 6) * s, sizeEnd: rand(1, 2) * s, color: [1, 0.85, 0.45], colorEnd: [1, 0.22, 0.04], drag: 1.2, grav: -2, alpha: 1 });
  // fireball puffs
  for (let i = 0; i < 10; i++) FX.add.spawn({ x: pos.x + rand(-2, 2) * s, y: pos.y + rand(-2, 2) * s, z: pos.z + rand(-2, 2) * s, vx: rand(-14, 14) * s, vy: rand(-3, 16) * s, vz: rand(-14, 14) * s,
    life: rand(0.4, 0.85), size: rand(4, 8) * s, sizeEnd: rand(6, 10) * s, color: [1, 0.45, 0.1], colorEnd: [0.25, 0.16, 0.18], drag: 1.8, grav: -3, alpha: 0.9 });
  // sparks
  fxSparks(pos, Math.floor(14 * s), [1, 0.82, 0.4], 34 * s, 1.2);
  // comic smoke
  for (let i = 0; i < 9; i++) FX.smoke.spawn({ x: pos.x + rand(-2, 2) * s, y: pos.y + rand(-2, 2) * s, z: pos.z + rand(-2, 2) * s, vx: rand(-5, 5) * s, vy: rand(2, 9) * s, vz: rand(-5, 5) * s,
    life: rand(1.1, 2.4), size: rand(5, 9) * s, sizeEnd: rand(14, 22) * s, color: [0.24, 0.21, 0.25], colorEnd: [0.5, 0.47, 0.46], drag: 1.1, grav: -1.4, alpha: 0.82, alphaEnd: 0, fadeIn: 0.08 });
}
function fxSmokePuff(pos, vel, size = 3, dark = 0.25, life = 1.2) {
  FX.smoke.spawn({ x: pos.x, y: pos.y, z: pos.z, vx: vel ? vel.x : 0, vy: (vel ? vel.y : 0) + rand(0.5, 2), vz: vel ? vel.z : 0, life, size, sizeEnd: size * 2.8, color: [dark, dark * 0.9, dark * 1.05], colorEnd: [dark + 0.24, dark + 0.2, dark + 0.22], drag: 0.8, grav: -1.2, alpha: 0.7, alphaEnd: 0, fadeIn: 0.1 });
}
function fxMuzzleSmoke(pos, vel) {
  FX.smoke.spawn({ x: pos.x, y: pos.y, z: pos.z, vx: (vel ? vel.x : 0) + rand(-2, 2), vy: (vel ? vel.y : 0) + rand(0, 2), vz: (vel ? vel.z : 0) + rand(-2, 2), life: rand(0.5, 1.0), size: rand(0.8, 1.6), sizeEnd: rand(3, 5), color: [0.72, 0.68, 0.62], colorEnd: [0.6, 0.57, 0.55], drag: 1.5, alpha: 0.42, alphaEnd: 0, fadeIn: 0.1 });
}
function fxSplash(pos, scale = 1) {
  for (let i = 0; i < 16; i++) FX.smoke.spawn({ x: pos.x + rand(-2, 2), y: 0.5, z: pos.z + rand(-2, 2), vx: rand(-6, 6) * scale, vy: rand(10, 26) * scale, vz: rand(-6, 6) * scale,
    life: rand(0.7, 1.5), size: rand(2.5, 5) * scale, sizeEnd: rand(6, 10) * scale, color: [0.85, 0.95, 0.96], colorEnd: [0.95, 0.99, 1], drag: 0.5, grav: 22, alpha: 0.8, alphaEnd: 0 });
  for (let i = 0; i < 10; i++) FX.add.spawn({ x: pos.x, y: 1, z: pos.z, vx: rand(-8, 8), vy: rand(8, 18), vz: rand(-8, 8), life: rand(0.4, 0.8), size: rand(0.8, 1.6), sizeEnd: 0.2, color: [0.8, 0.97, 1], colorEnd: [0.5, 0.8, 1], grav: 26, alpha: 0.9 });
}
function fxSmokeTrail(pos, size = 1.6, dark = 0.2) {
  FX.smoke.spawn({ x: pos.x + rand(-0.4, 0.4), y: pos.y + rand(-0.4, 0.4), z: pos.z + rand(-0.4, 0.4), vx: rand(-0.8, 0.8), vy: rand(0.4, 1.8), vz: rand(-0.8, 0.8), life: rand(0.7, 1.4), size, sizeEnd: size * 3.2, color: [dark, dark * 0.92, dark * 1.05], colorEnd: [dark + 0.25, dark + 0.22, dark + 0.24], drag: 0.7, grav: -0.8, alpha: 0.62, alphaEnd: 0, fadeIn: 0.1 });
}
function fxWaterSpray(pos, dir) {
  for (let i = 0; i < 8; i++) FX.add.spawn({ x: pos.x, y: pos.y, z: pos.z, vx: dir.x * rand(4, 14) + rand(-4, 4), vy: rand(2, 8), vz: dir.z * rand(4, 14) + rand(-4, 4), life: rand(0.25, 0.5), size: rand(0.5, 1.2), sizeEnd: 0.1, color: [0.75, 0.96, 1], colorEnd: [0.4, 0.8, 1], drag: 2, grav: 16, alpha: 0.85 });
}

/* ---------------------------- THEME MANAGEMENT ---------------------------- */
function setTheme(name, instant = false) {
  const th = THEMES[name] || THEMES.day;
  env.themeName = name;
  const colors = {}, scalars = {};
  for (const k of COLOR_KEYS) colors[k] = new THREE.Color(th[k]);
  for (const k of SCALAR_KEYS) scalars[k] = th[k];
  const sunDir = new THREE.Vector3(th.sunDir[0], th.sunDir[1], th.sunDir[2]).normalize();
  env.target = { colors, scalars, sunDir };
  if (instant || !env.cur.skyTop) {
    env.cur = { colors: {}, scalars: {}, sunDir: sunDir.clone() };
    for (const k of COLOR_KEYS) env.cur.colors[k] = colors[k].clone();
    for (const k of SCALAR_KEYS) env.cur.scalars[k] = scalars[k];
    applyThemeToScene();
  }
}

function updateEnvironment(dt) {
  env.time += dt;
  const tgt = env.target, cur = env.cur;
  if (tgt) {
    const k = 1 - Math.exp(-dt * 1.8);
    for (const key of COLOR_KEYS) cur.colors[key].lerp(tgt.colors[key], k);
    for (const key of SCALAR_KEYS) cur.scalars[key] = lerp(cur.scalars[key], tgt.scalars[key], k);
    cur.sunDir.lerp(tgt.sunDir, k).normalize();
    applyThemeToScene();
  }
  // clouds drift
  for (const c of env.cloudGroups) {
    c.position.x += c.userData.speed * dt;
    if (c.position.x > 1250) c.position.x = -1250;
    c.position.y = c.userData.baseY + Math.sin(env.time * 0.08 + c.userData.phase) * 5;
  }
  for (const r of env.radars) r.dish.rotation.y += r.speed * dt;
  for (const f of env.floats) f.group.position.y = f.baseY + Math.sin(env.time * 0.35 + f.phase) * f.amp;
  // beacons pulse
  const bs = cur.scalars.beacons;
  for (const b of env.beacons) {
    const pulse = 0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(env.time * 2.2 + b.phase)), 2);
    const k2 = (0.35 + bs * 0.85) * (0.45 + pulse * 0.75);
    b.mat.color.copy(b.base).multiplyScalar(k2);
    b.sm.opacity = clamp01(0.25 + bs * 0.55 * pulse);
    b.sm.color.copy(b.base);
  }
  // rain
  const rainAmt = clamp01(cur.scalars.rain);
  env.rain.material.opacity = rainAmt * 0.55;
  env.rain.visible = rainAmt > 0.02;
  if (env.rain.visible) {
    const rg = env.rain.geometry;
    rg.setDrawRange(0, Math.max(2, Math.floor(rg.attributes.position.count * rainAmt)));
    const arr = rg.attributes.position.array;
    const cam = env.camera.position;
    for (let i = 0; i < arr.length; i += 6) {
      const fall = (64 + (i % 23)) * dt;
      arr[i + 1] -= fall; arr[i] += 10 * dt; arr[i + 2] += 3.2 * dt;
      arr[i + 4] -= fall; arr[i + 3] += 10 * dt; arr[i + 5] += 3.2 * dt;
      if (arr[i + 4] < cam.y - 40) {
        const nx = cam.x + rand(-75, 75), nz = cam.z + rand(-75, 75), ny = cam.y + rand(28, 62), len = rand(1.1, 2.4);
        arr[i] = nx; arr[i + 1] = ny; arr[i + 2] = nz;
        arr[i + 3] = nx + len * 0.16; arr[i + 4] = ny + len; arr[i + 5] = nz + len * 0.05;
      }
    }
    rg.attributes.position.needsUpdate = true;
  }
  // lightning
  if (cur.scalars.storm > 0.6 && env.fixedWeather !== 'day') {
    env.lightningT -= dt;
    if (env.lightningT <= 0) {
      env.lightningT = rand(3.5, 8.5);
      const c = env.camera.position;
      strikeLightning(new THREE.Vector3(c.x, c.y, c.z - 120));
    }
  }
  if (env.flash > 0) env.flash = Math.max(0, env.flash - dt * 3.6);
  if (env.boltT > 0) { env.boltT -= dt; env.bolt.material.opacity = clamp01(env.boltT / 0.22) * 0.95; env.bolt.visible = env.boltT > 0; } else env.bolt.visible = false;
  if (env.boltGlow) { env.boltGlow.material.opacity = env.bolt.visible ? clamp01(env.boltT / 0.22) * 0.8 : 0; env.boltGlow.visible = env.bolt.visible; }
}

function applyThemeToScene() {
  const c = env.cur.colors, s = env.cur.scalars;
  const su = env.skyU, se = env.seaU;
  su.uTop.value.copy(c.skyTop); su.uMid.value.copy(c.skyMid); su.uHorizon.value.copy(c.horizon); su.uSun.value.copy(c.sun); su.uSunGlow.value.copy(c.sunGlow);
  su.uCloudLit.value.copy(c.cloudLit); su.uCloudMid.value.copy(c.cloudMid); su.uCloudShade.value.copy(c.cloudShade);
  su.uSunDir.value.copy(env.cur.sunDir); su.uSunSize.value = s.sunSize; su.uStars.value = s.stars; su.uFlash.value = env.flash; su.uStorm.value = s.storm; su.uSkyDark.value = s.skyDark; su.uCloudAlpha.value = s.cloudAlpha; su.uTime.value = env.time;
  se.uDeep.value.copy(c.seaDeep); se.uMid.value.copy(c.seaMid); se.uShallow.value.copy(c.seaShallow); se.uFoam.value.copy(c.foam); se.uHorizon.value.copy(c.horizon); se.uSun.value.copy(c.sun);
  se.uSunDir.value.copy(env.cur.sunDir); se.uFlash.value = env.flash; se.uSpec.value = s.seaSpec; se.uFogDensity.value = s.fogDensity; se.uTime.value = env.time;
  env.scene.fog.color.copy(c.fog); env.scene.fog.density = s.fogDensity;
  env.sunLight.color.copy(c.light); env.sunLight.intensity = s.sunInt; env.sunLight.position.copy(env.cur.sunDir).multiplyScalar(700);
  env.hemiLight.color.copy(c.hemiSky); env.hemiLight.groundColor.copy(c.hemiGround); env.hemiLight.intensity = s.hemiInt;
  env.ambLight.color.copy(c.ambient); env.ambLight.intensity = s.ambInt;
  env.cloudMats[0].color.copy(c.cloudLit); env.cloudMats[1].color.copy(c.cloudMid); env.cloudMats[2].color.copy(c.cloudShade);
  env.mountainMats[0].color.copy(c.mountainFar); env.mountainMats[1].color.copy(c.mountainNear);
  if (env.rockMat) env.rockMat.color.copy(c.mountainNear).multiplyScalar(0.9);
  if (env.rockTopMat) env.rockTopMat.color.copy(c.mountainNear).lerp(c.seaMid, 0.45);
  env.rockTopMat = env.rockTopMat;
}

/* ---------------------------- FX UPDATE / RESIZE ---------------------------- */
function updateFX(dt) {
  FX.add.update(dt); FX.smoke.update(dt);
  env.skyU.uTime.value = env.time; env.seaU.uTime.value = env.time;
}

function onResize() {
  if (!env.renderer) return;
  const w = window.innerWidth, h = window.innerHeight;
  env.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6) * env.renderScale);
  env.renderer.setSize(w, h, false);
  env.camera.aspect = w / h; env.camera.updateProjectionMatrix();
  const hpx = h * Math.min(window.devicePixelRatio || 1, 1.6) * env.renderScale;
  const sc = hpx * 0.5 / Math.tan((env.camera.fov * DEG) / 2);
  if (FX.add) { FX.add.uScale.value = sc; FX.smoke.uScale.value = sc; }
}
