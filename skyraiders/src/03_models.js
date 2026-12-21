/* =====================================================================
   03_models.js : orc pilots, aircraft, enemies, airships, gates, props
   All models are original low-poly assemblies with ink outlines.
   Forward is -Z for every model.
   ===================================================================== */

/* ---------------------------- ORC PILOT ---------------------------- */
function createOrcPilot(opts = {}) {
  const skin = opts.skin ?? 0x63A840, skinDark = opts.skinDark ?? 0x47852F;
  const capC = opts.cap ?? 0x3F2A1E, scarfC = opts.scarf ?? 0xEF3618, brassC = opts.brass ?? 0xFFBF20;
  const skinM = toonMat(skin), skinDM = toonMat(skinDark), capM = toonMat(capC), scarfM = toonMat(scarfC), brassM = toonMat(brassC);
  const g = new THREE.Group();
  const torso = G(g, 0, 0, 0);
  // leather jacket torso
  P(torso, gBox(1.02, 0.82, 0.62), MAT.leather, 0, -0.86, 0.08, { outline: 0.045 });
  // improvised armor shoulder pads with rivets
  for (const s of [-1, 1]) {
    const sh = P(torso, gBox(0.5, 0.3, 0.7), MAT.steel, s * 0.62, -0.5, 0.05, { outline: 0.06, edges: true, rz: s * -0.14 });
    for (let i = -1; i <= 1; i++) P(torso, gSph(0.045, 6, 4), MAT.brass, s * 0.64 + i * 0.13, -0.37, -0.2, { outline: 0.12 });
    P(torso, gBox(0.52, 0.08, 0.72), MAT.brass, s * 0.63, -0.64, 0.05, { rz: s * -0.14 });
  }
  // crossed leather harness
  P(torso, gBox(0.14, 1.05, 0.06), MAT.leatherDark, 0.16, -0.84, -0.26, { rz: 0.55 });
  P(torso, gBox(0.14, 1.05, 0.06), MAT.leatherDark, -0.16, -0.84, -0.26, { rz: -0.55 });
  P(torso, gSph(0.085, 6, 5), MAT.brass, 0, -0.84, -0.31, { outline: 0.1 });
  // arms reaching for the controls
  for (const s of [-1, 1]) {
    P(torso, gBox(0.24, 0.26, 0.78), MAT.leather, s * 0.55, -0.72, -0.25, { rx: 0.28, ry: s * -0.15, outline: 0.05 });
    P(torso, gBox(0.26, 0.16, 0.3), MAT.leatherDark, s * 0.5, -0.82, -0.6, { outline: 0.05 });
    P(torso, gSph(0.19, 8, 6), skinM, s * 0.44, -0.78, -0.78, { outline: 0.07 });
  }
  // neck scarf
  P(torso, gTorus(0.4, 0.14, 7, 14), scarfM, 0, -0.46, 0.02, { rx: Math.PI / 2, outline: 0.05 });
  const scarves = [];
  for (const s of [-1, 1]) {
    const rib = G(torso, s * 0.16, -0.42, 0.45);
    P(rib, gBox(0.2, 0.055, 0.95), scarfM, 0, 0, 0.42, { edges: true });
    P(rib, gBox(0.14, 0.045, 0.42), scarfM, 0, -0.03, 0.95, { rx: 0.25, edges: true });
    scarves.push(rib);
  }

  const head = G(g, 0, 0.02, 0);
  // green head
  const skull = P(head, gSph(0.5, 10, 8), skinM, 0, 0, 0, { sx: 1, sy: 0.96, sz: 0.94, outline: 0.055 });
  // protruding jaw
  P(head, gBox(0.6, 0.3, 0.4), skinDM, 0, -0.28, -0.4, { outline: 0.06, edges: true });
  P(head, gBox(0.42, 0.1, 0.14), toonMat(0x3C6B2A), 0, -0.4, -0.56, { edges: true });
  // nose
  P(head, gSph(0.13, 6, 5), skinDM, 0, -0.04, -0.55, { sy: 0.8, outline: 0.08 });
  // big pointed ears
  for (const s of [-1, 1]) {
    P(head, gCone(0.17, 0.62, 5), skinM, s * 0.56, 0.12, 0.02, { rz: s * -1.0, rx: 0.18, outline: 0.075 });
    P(head, gCone(0.09, 0.36, 5), skinDM, s * 0.56, 0.11, -0.01, { rz: s * -1.0, rx: 0.18 });
  }
  // protruding tusks
  const tuskLen = opts.bigTusks ? 0.56 : 0.44, tuskR = opts.bigTusks ? 0.1 : 0.085;
  for (const s of [-1, 1]) {
    P(head, gCone(tuskR, tuskLen, 6), MAT.ivory, s * 0.255, -0.2, -0.55, { rx: -0.3, rz: s * -0.26, outline: 0.09 });
    P(head, gCyl(tuskR * 1.15, tuskR * 1.15, 0.05, 6), MAT.brass, s * 0.255, -0.38, -0.55, { rx: -0.3, rz: s * -0.26 });
  }
  // expressive eyes behind oversized brass goggles
  const pupils = [], brows = [];
  const eyeWhite = toonMat(0xFFF6E0);
  for (const s of [-1, 1]) {
    P(head, gSph(0.2, 10, 7), eyeWhite, s * 0.21, 0.09, -0.42, { sz: 0.55, outline: 0.04 });
    const pu = P(head, gSph(0.082, 7, 5), MAT.ink, s * 0.21, 0.09, -0.585, { sz: 0.5 });
    pupils.push(pu);
    // oversized brass goggle ring
    const ring = P(head, gTorus(0.225, 0.07, 7, 16), brassM, s * 0.21, 0.09, -0.56, { outline: 0.09 });
    P(head, gTorus(0.19, 0.022, 5, 14), toonMat(0x8A5A12), s * 0.21, 0.09, -0.61);
    const lens = P(head, gCircle(0.19, 18), new THREE.MeshBasicMaterial({ color: 0xA8F5EE, transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide }), s * 0.21, 0.09, -0.625);
    lens.renderOrder = 3;
    const brow = P(head, gBox(0.33, 0.08, 0.1), MAT.leatherDark, s * 0.21, 0.36, -0.46, { rz: s * 0.36, outline: 0.07 });
    brows.push(brow);
  }
  P(head, gBox(0.13, 0.07, 0.1), brassM, 0, 0.09, -0.56, { outline: 0.05 });
  // leather aviator cap + straps + buckles
  const capGeo = new THREE.SphereGeometry(0.53, 10, 5, 0, TAU, 0, Math.PI * 0.56);
  const cap = P(head, capGeo, capM, 0, 0.07, 0.07, { rx: -0.16, outline: 0.05 });
  P(head, gBox(0.94, 0.1, 0.14), MAT.leatherDark, 0, 0.33, 0.08, { outline: 0.05 });
  for (const s of [-1, 1]) {
    P(head, gBox(0.09, 0.14, 0.9), MAT.leatherDark, s * 0.48, 0.1, 0.02, { outline: 0.04 });
    P(head, gBox(0.1, 0.16, 0.12), brassM, s * 0.48, 0.1, -0.32, { outline: 0.06 });
    P(head, gCyl(0.1, 0.1, 0.1, 7), brassM, s * 0.44, 0.02, 0.46, { rz: Math.PI / 2 });
  }
  P(head, gSph(0.09, 7, 5), brassM, 0, 0.32, -0.4, { outline: 0.08 });
  // chin strap
  P(head, gBox(0.1, 0.55, 0.1), MAT.leatherDark, 0.39, -0.28, -0.18, { rz: -0.35, rx: 0.3 });
  P(head, gBox(0.1, 0.55, 0.1), MAT.leatherDark, -0.39, -0.28, -0.18, { rz: 0.35, rx: 0.3 });

  g.userData = { pupils, brows, scarves, head, torso, skull };
  return g;
}

function animateOrc(pilot, dt, t, excite = 0) {
  if (!pilot) return;
  const u = pilot.userData;
  // eyes dart around
  const ex = Math.sin(t * 1.7 + 0.4) * 0.032 + Math.sin(t * 4.1) * 0.01;
  const ey = Math.sin(t * 2.3 + 1.1) * 0.024;
  for (const p of u.pupils) { p.position.x = Math.sign(p.position.x) * 0.21 + ex; p.position.y = 0.09 + ey; }
  // brows twitch
  u.brows[0].rotation.z = -0.36 - Math.sin(t * 3.2) * 0.05 * (0.6 + excite);
  u.brows[1].rotation.z = 0.36 + Math.sin(t * 3.2 + 0.5) * 0.05 * (0.6 + excite);
  // scarf flutter
  for (let i = 0; i < u.scarves.length; i++) {
    const r = u.scarves[i];
    r.rotation.x = 0.12 + Math.sin(t * 9 + i * 1.7) * 0.12 * (0.6 + excite);
    r.rotation.y = Math.sin(t * 6.3 + i * 2.1) * 0.2;
  }
  u.head.rotation.y = Math.sin(t * 0.9) * 0.06 * (0.4 + excite);
  u.head.rotation.z = Math.sin(t * 1.3 + 0.7) * 0.035;
}

/* ---------------------------- MUZZLE HELPERS ---------------------------- */
function addMuzzle(parent, x, y, z, scale = 1.6, color = 0xFFD27A) {
  const obj = new THREE.Object3D(); obj.position.set(x, y, z); parent.add(obj);
  const mat = new THREE.SpriteMaterial({ map: TEX.flash, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.95 });
  const spr = new THREE.Sprite(mat); spr.scale.setScalar(scale); spr.visible = false; obj.add(spr);
  return { obj, flash: spr, t: 0, maxT: 0.055, baseScale: scale };
}
function flashMuzzle(m, scaleMul = 1) {
  m.t = m.maxT; m.flash.visible = true;
  const s = m.baseScale * scaleMul * rand(0.85, 1.35);
  m.flash.scale.setScalar(s);
  m.flash.material.rotation = rand(TAU);
  m.flash.material.opacity = 0.95;
}
function updateMuzzles(muzzles, dt) {
  for (const m of muzzles) {
    if (m.t > 0) {
      m.t -= dt;
      if (m.t <= 0) m.flash.visible = false;
      else m.flash.material.opacity = clamp01(m.t / m.maxT) * 0.95;
    }
  }
}

/* ---------------------------- PLAYER AIRCRAFT ---------------------------- */
function makePlaneMats(id) {
  const def = PLANES[id];
  const paint = makePaintTexture(def.hex, def.chip, id.length + 3);
  return {
    def,
    body: new THREE.MeshToonMaterial({ color: 0xffffff, map: paint, gradientMap: GRAD, side: THREE.DoubleSide }),
    accent: toonMat(def.accent), dark: MAT.dark, steel: MAT.steel, darkSteel: MAT.darkSteel, brass: MAT.brass, gold: MAT.gold,
    ivory: MAT.ivory, red: MAT.red, glass: MAT.glass, prop: toonMat(0x2A2530), propTip: MAT.gold, glow: MAT.engineGlow
  };
}

function makeProp(parent, z, radius, blades, matBlade, matSpinner, spinDir = 1, offsetY = 0) {
  const prop = G(parent, 0, offsetY, z);
  for (let i = 0; i < blades; i++) {
    const holder = G(prop); holder.rotation.z = i / blades * TAU;
    P(holder, gBox(0.26, radius, 0.075), matBlade, 0, radius * 0.52, 0, { edges: true, ry: 0.28 * (i % 2 ? 1 : -1) });
    P(holder, gBox(0.28, radius * 0.2, 0.09), matSpinner, 0, radius * 0.93, 0, { edges: true });
  }
  // spinner cone points forward (-Z)
  P(prop, gConeZ(radius * 0.21, radius * 0.48, 8), matSpinner, 0, 0, -0.04, { outline: 0.06 });
  // translucent prop blur disc
  const disc = P(prop, gCircle(radius * 1.02, 28), new THREE.MeshBasicMaterial({ color: 0xFFF1D1, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false }), 0, 0, 0.07);
  disc.renderOrder = 2;
  prop.userData.spinDir = spinDir;
  return prop;
}

function attachPlayerCommon(out, def, pilotOpts) {
  const g = out.group;
  // open cockpit
  P(g, gSph(0.62, 10, 6), MAT.dark, 0, 0.82, 0.38, { sx: 1.0, sy: 0.38, sz: 1.5 });
  P(g, gTorus(0.52, 0.075, 6, 16), MAT.leatherDark, 0, 0.95, 0.38, { rx: Math.PI / 2, sx: 1.0, sy: 1.45, outline: 0.05 });
  const pilot = createOrcPilot(pilotOpts);
  pilot.scale.setScalar(0.86);
  pilot.position.set(0, 0.93, 0.32);
  g.add(pilot);
  out.pilot = pilot;
  // gunsight
  P(g, gCyl(0.045, 0.045, 0.5, 6), MAT.brass, 0, 1.12, -0.18, { rx: 0.25 });
  P(g, gTorus(0.1, 0.025, 5, 12), MAT.brass, 0, 1.38, -0.24);
  // exhausts
  if (!out.exhausts) out.exhausts = [];
  for (const s of [-1, 1]) {
    const e = G(g, s * (def.id === 'tusk' ? 1.02 : 0.72), def.id === 'tusk' ? 0.72 : 0.52, -1.1);
    out.exhausts.push(e);
  }
  // underwing hardpoints
  if (!out.hardpoints) out.hardpoints = [];
  for (const s of [-1, 1]) out.hardpoints.push(G(g, s * (def.id === 'tusk' ? 2.45 : 2.2), def.id === 'tusk' ? -0.34 : -0.34, 0.25));
  // base navigation lights
  if (!out.navLights) out.navLights = [];
  for (const s of [-1, 1]) {
    const col = s < 0 ? 0xFF3B24 : 0x39F5D2;
    const lm = new THREE.MeshBasicMaterial({ color: col });
    const light = P(g, gSph(0.11, 6, 4), lm, s * out.span * 0.5, 0.02, 0.9);
    out.navLights.push(light);
  }
  if (!out.muzzles) out.muzzles = [];
  if (!out.guns) out.guns = [];
  if (!out.elevators) out.elevators = [];
  if (!out.ailerons) out.ailerons = [];
  if (!out.props) out.props = [];
  if (!out.spinDiscs) out.spinDiscs = [];
}

/* Creates the selected player aircraft. */
function buildPlayerPlane(type) {
  const built = createPlayerPlane(type);
  built.kind = type;
  return built;
}

function createPlayerPlane(type) {
  const def = PLANES[type];
  const mats = makePlaneMats(type);
  const group = new THREE.Group();
  const out = { group, type, def, mats, span: 10, parts: {}, radius: 2.7, muzzles: [], guns: [], elevators: [], ailerons: [], props: [], spinDiscs: [], exhausts: [], hardpoints: [], navLights: [] };
  let pilotOpts = { cap: 0x4A2E1F, scarf: 0xEF3618, skin: 0x63A840, skinDark: 0x47852F, brass: 0xFFBF20 };

  if (type === 'jackal') {
    pilotOpts = { cap: 0x4A2E1F, scarf: 0xEF3618, skin: 0x63A840, skinDark: 0x47852F, brass: 0xFFBF20 };
    out.span = 10.1;
    // fuselage + radial cowl
    const body = P(group, gCylZ(0.96, 0.8, 4.6, 12), mats.body, 0, 0, 0.25, { outline: 0.045 });
    out.parts.body = body;
    P(group, gCylZ(0.98, 1.04, 0.82, 12), mats.body, 0, 0, -2.4, { outline: 0.045 });
    P(group, gCylZ(1.06, 1.06, 0.2, 12), mats.brass, 0, 0, -2.82, { outline: 0.035 });
    P(group, gCylZ(0.8, 0.8, 0.22, 12), mats.darkSteel, 0, 0, -2.94, { outline: 0.03 });
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU;
      P(group, gCylZ(0.115, 0.115, 0.32, 6), MAT.steel, Math.cos(a) * 0.52, Math.sin(a) * 0.52, -3.02, { edges: true });
      P(group, gConeZ(0.09, 0.22, 6), MAT.ivory, Math.cos(a) * 0.52, Math.sin(a) * 0.52, -3.16);
    }
    const prop = makeProp(group, -3.16, 1.86, 3, mats.prop, mats.gold, 1);
    out.props.push(prop); out.prop = prop; out.spinDiscs.push(prop.children[prop.children.length - 1]);
    // cowl cheek armor plates
    for (const s of [-1, 1]) {
      P(group, gBox(0.16, 0.62, 1.15), mats.accent, s * 1.0, 0.22, -2.3, { outline: 0.06, edges: true, rz: s * 0.08 });
    }
    // wings
    const wingL = P(group, gWing(4.35, 2.1, 1.15, 0.55, 0.18, -1), mats.body, -0.72, -0.12, 0.36, { edges: true });
    const wingR = P(group, gWing(4.35, 2.1, 1.15, 0.55, 0.18, 1), mats.body, 0.72, -0.12, 0.36, { edges: true });
    out.parts.wingL = wingL; out.parts.wingR = wingR;
    for (const s of [-1, 1]) {
      P(group, gBox(0.28, 0.24, 1.25), mats.gold, s * 5.02, -0.12, 0.86, { outline: 0.06, edges: true });
      P(group, gBox(0.3, 0.25, 0.32), mats.accent, s * 5.02, -0.12, 0.2, { outline: 0.06 });
      const ail = G(group, s * 3.35, -0.1, 1.12);
      P(ail, gBox(1.5, 0.075, 0.36), mats.accent, 0, 0, 0, { edges: true });
      out.ailerons.push({ grp: ail, side: s });
    }
    // twin heavy machine guns
    for (const s of [-1, 1]) {
      const gun = G(group, s * 2.55, -0.04, -1.18);
      P(gun, gBox(0.3, 0.32, 1.25), mats.darkSteel, 0, 0.06, -0.25, { outline: 0.06, edges: true });
      P(gun, gCylZ(0.085, 0.085, 1.8, 8), MAT.steel, 0, 0, -1.5, { edges: true });
      for (let i = 0; i < 5; i++) P(gun, gCylZ(0.14, 0.14, 0.12, 8), MAT.brass, 0, 0, -0.85 - i * 0.3);
      P(gun, gCylZ(0.125, 0.125, 0.3, 8), mats.darkSteel, 0, 0, -2.3);
      out.guns.push({ grp: gun, restZ: gun.position.z, side: s, recoil: 0 });
      const mz = addMuzzle(gun, 0, 0, -2.52, 1.75, 0xFFD27A);
      out.muzzles.push(mz);
    }
    // tail
    for (const s of [-1, 1]) {
      const el = G(group, s * 0.22, 0.04, 2.35);
      P(el, gWing(1.95, 1.12, 0.62, 0.38, 0.13, s), mats.body, 0, 0, 0.1, { edges: true });
      P(el, gBox(0.24, 0.2, 0.78), mats.gold, s * 1.92, 0, 0.48, { outline: 0.06, edges: true });
      out.elevators.push({ grp: el, side: s, restY: el.position.y });
    }
    P(group, gFin(1.7, 1.5, 0.75, 0.6, 0.14), mats.body, 0, 0.62, 2.3, { edges: true });
    P(group, gFin(0.34, 0.75, 0.5, 0.25, 0.16), mats.gold, 0, 2.22, 2.88, { edges: true });
    const rud = G(group, 0, 0.64, 2.78);
    P(rud, gFin(1.25, 0.56, 0.42, 0.18, 0.09), mats.accent, 0, 0, 0.26, { edges: true });
    out.rudder = rud;
    // landing gear
    for (const s of [-1, 1]) {
      P(group, gCylZ(0.09, 0.09, 0.75, 6), MAT.steel, s * 1.95, -0.5, -0.3, { rz: 0.18, rx: 0.15 });
      P(group, gCylZ(0.29, 0.29, 0.2, 12), MAT.dark, s * 2.02, -0.86, -0.22, { rx: Math.PI / 2, edges: true });
      P(group, gCylZ(0.14, 0.14, 0.22, 8), mats.brass, s * 2.02, -0.86, -0.22, { rx: Math.PI / 2 });
    }
    // shark mouth decals
    const sharkMatR = new THREE.MeshBasicMaterial({ map: TEX.shark, transparent: true, alphaTest: 0.04, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    const sharkTexL = TEX.shark.clone(); sharkTexL.needsUpdate = true; sharkTexL.wrapS = THREE.RepeatWrapping; sharkTexL.repeat.x = -1; sharkTexL.offset.x = 1;
    const sharkMatL = new THREE.MeshBasicMaterial({ map: sharkTexL, transparent: true, alphaTest: 0.04, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    P(group, gPlane(1.72, 0.86), sharkMatR, 1.045, -0.02, -2.36, { ry: Math.PI / 2 });
    P(group, gPlane(1.72, 0.86), sharkMatL, -1.045, -0.02, -2.36, { ry: -Math.PI / 2 });
    // tail number
    const numMat = new THREE.MeshBasicMaterial({ map: makeLabelTex('07', '#FFF1D1'), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthWrite: false });
    P(group, gPlane(1.1, 0.5), numMat, 1.12, 0.12, 1.0, { ry: Math.PI / 2 });
    P(group, gPlane(1.1, 0.5), numMat, -1.12, 0.12, 1.0, { ry: -Math.PI / 2 });
  } else if (type === 'yellowjacket') {
    pilotOpts = { cap: 0x2C3038, scarf: 0x2CC9C4, skin: 0x6DB347, skinDark: 0x4E8B35, brass: 0xFFBF20 };
    out.span = 9.4;
    const body = P(group, gCylZ(0.84, 0.26, 5.5, 12), mats.body, 0, 0, 0.25, { outline: 0.045 });
    out.parts.body = body;
    P(group, gCylZ(0.64, 0.5, 0.46, 12), mats.gold, 0, 0, -2.55, { outline: 0.04 });
    P(group, gCylZ(0.5, 0.44, 0.16, 12), mats.darkSteel, 0, 0, -2.8);
    P(group, gCylZ(0.62, 0.6, 0.18, 12), mats.darkSteel, 0, 0, -1.75, { outline: 0.03 });
    P(group, gCylZ(0.86, 0.82, 0.2, 12), mats.darkSteel, 0, 0, 1.55, { outline: 0.03 });
    const prop = makeProp(group, -2.88, 1.62, 4, mats.prop, mats.gold, -1);
    out.props.push(prop); out.prop = prop; out.spinDiscs.push(prop.children[prop.children.length - 1]);
    // swept wings + canards
    const wingL = P(group, gWing(4.0, 2.3, 0.8, 1.12, 0.14, -1), mats.body, -0.55, -0.05, 0.5, { edges: true });
    const wingR = P(group, gWing(4.0, 2.3, 0.8, 1.12, 0.14, 1), mats.body, 0.55, -0.05, 0.5, { edges: true });
    out.parts.wingL = wingL; out.parts.wingR = wingR;
    for (const s of [-1, 1]) {
      P(group, gBox(0.24, 0.22, 0.95), mats.darkSteel, s * 4.45, -0.05, 1.38, { outline: 0.06, edges: true });
      P(group, gBox(0.16, 0.23, 0.5), mats.gold, s * 4.05, -0.05, 1.08, { outline: 0.05 });
      P(group, gWing(1.02, 0.86, 0.42, 0.36, 0.09, s), mats.accent, s * 0.46, 0.08, -1.42, { edges: true });
      const ail = G(group, s * 3.0, -0.02, 1.36);
      P(ail, gBox(1.25, 0.07, 0.3), mats.accent, 0, 0, 0, { edges: true });
      out.ailerons.push({ grp: ail, side: s });
    }
    // six-barrel gatling under the nose
    const gun = G(group, 0, -0.58, -1.45);
    P(gun, gBox(0.6, 0.46, 1.35), mats.darkSteel, 0, 0.1, -0.35, { outline: 0.06, edges: true });
    P(gun, gBox(0.68, 0.12, 0.35), mats.brass, 0, 0.12, -0.95, { outline: 0.04 });
    const gat = G(gun, 0, 0, -0.82);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      P(gat, gCylZ(0.048, 0.048, 1.85, 6), MAT.steel, Math.cos(a) * 0.155, Math.sin(a) * 0.155, -0.95, { edges: true });
    }
    for (const zz of [-0.12, -0.95, -1.72]) P(gat, gCylZ(0.245, 0.245, 0.11, 10), mats.brass, 0, 0, zz, { outline: 0.05 });
    out.guns.push({ grp: gun, restZ: gun.position.z, side: 0, recoil: 0, gatling: gat });
    out.gatling = gat;
    out.muzzles.push(addMuzzle(gat, 0, 0, -1.9, 1.35, 0xFFE08A));
    // tail
    for (const s of [-1, 1]) {
      const el = G(group, s * 0.18, 0.06, 2.55);
      P(el, gWing(1.55, 0.98, 0.5, 0.42, 0.1, s), mats.body, 0, 0, 0.1, { edges: true });
      out.elevators.push({ grp: el, side: s, restY: el.position.y });
    }
    P(group, gFin(1.72, 1.34, 0.6, 0.68, 0.11), mats.body, 0, 0.6, 2.35, { edges: true });
    P(group, gFin(0.3, 0.62, 0.4, 0.26, 0.13), mats.gold, 0, 2.24, 2.96, { edges: true });
    const rud = G(group, 0, 0.62, 2.85);
    P(rud, gFin(1.25, 0.5, 0.38, 0.2, 0.08), mats.accent, 0, 0, 0.24, { edges: true });
    out.rudder = rud;
    // yellow/black hazard stripe on nose
    P(group, gCylZ(0.54, 0.4, 0.22, 12), mats.accent, 0, 0, -2.15, { outline: 0.03 });
    for (const s of [-1, 1]) {
      P(group, gCylZ(0.07, 0.07, 0.6, 6), MAT.steel, s * 1.5, -0.48, -0.3, { rz: 0.2 });
      P(group, gCylZ(0.24, 0.24, 0.16, 10), MAT.dark, s * 1.62, -0.72, -0.15, { rx: Math.PI / 2, edges: true });
    }
    const numMat = new THREE.MeshBasicMaterial({ map: makeLabelTex('13', '#201A25'), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthWrite: false });
    P(group, gPlane(1.0, 0.45), numMat, 0.7, 0.2, 0.8, { ry: Math.PI / 2 });
    P(group, gPlane(1.0, 0.45), numMat, -0.7, 0.2, 0.8, { ry: -Math.PI / 2 });
  } else {
    // IRON TUSK
    pilotOpts = { cap: 0x383D44, scarf: 0xFFF1D1, skin: 0x55993A, skinDark: 0x3E762B, brass: 0xFFBF20, bigTusks: true };
    out.span = 11.6;
    const body = P(group, gCylZ(1.26, 1.06, 4.8, 12), mats.body, 0, 0, 0.2, { outline: 0.045 });
    out.parts.body = body;
    P(group, gCylZ(1.06, 0.72, 0.72, 12), mats.body, 0, 0, -2.5, { outline: 0.045 });
    P(group, gCylZ(0.78, 0.78, 0.2, 12), mats.brass, 0, 0, -2.86, { outline: 0.04 });
    P(group, gCylZ(0.62, 0.62, 0.2, 10), mats.darkSteel, 0, 0, -2.96);
    // armored belly + top plates
    P(group, gBox(1.75, 0.48, 3.7), mats.darkSteel, 0, -0.98, 0.25, { outline: 0.05, edges: true });
    P(group, gBox(1.25, 0.2, 2.2), MAT.steel, 0, 1.04, 0.9, { outline: 0.05, edges: true });
    for (let i = 0; i < 5; i++) P(group, gSph(0.07, 6, 4), MAT.brass, 0.5, 1.14, 0.1 + i * 0.42, { outline: 0.12 });
    for (let i = 0; i < 5; i++) P(group, gSph(0.07, 6, 4), MAT.brass, -0.5, 1.14, 0.1 + i * 0.42, { outline: 0.12 });
    // high straight wings
    const wingL = P(group, gWing(4.65, 2.45, 1.5, 0.38, 0.21, -1), mats.body, -1.0, 0.5, 0.28, { edges: true });
    const wingR = P(group, gWing(4.65, 2.45, 1.5, 0.38, 0.21, 1), mats.body, 1.0, 0.5, 0.28, { edges: true });
    out.parts.wingL = wingL; out.parts.wingR = wingR;
    for (const s of [-1, 1]) {
      P(group, gBox(0.3, 0.3, 1.75), mats.gold, s * 5.45, 0.5, 0.72, { outline: 0.06, edges: true });
      P(group, gBox(0.5, 0.28, 1.1), mats.accent, s * 4.6, 0.5, 0.58, { outline: 0.05, edges: true });
      const ail = G(group, s * 3.9, 0.52, 1.22);
      P(ail, gBox(1.45, 0.08, 0.42), mats.accent, 0, 0, 0, { edges: true });
      out.ailerons.push({ grp: ail, side: s });
      // engine nacelles with tractor props
      const nac = G(group, s * 3.05, 0.26, -0.15);
      P(nac, gCylZ(0.58, 0.66, 2.7, 10), mats.darkSteel, 0, 0, 0, { outline: 0.045, edges: true });
      P(nac, gCylZ(0.68, 0.68, 0.22, 10), mats.gold, 0, 0, -1.25, { outline: 0.035 });
      P(nac, gBox(0.36, 0.3, 0.8), mats.accent, 0, 0.35, 0.2, { outline: 0.05, edges: true });
      const pr = makeProp(nac, -1.42, 1.58, 3, mats.prop, mats.gold, s);
      out.props.push(pr); out.spinDiscs.push(pr.children[pr.children.length - 1]);
      // exhaust stubs
      P(nac, gCylZ(0.14, 0.14, 0.7, 6), MAT.dark, s * 0.55, 0.25, 0.9, { ry: s * -0.4 });
    }
    out.prop = out.props[0];
    // twin heavy cannons
    for (const s of [-1, 1]) {
      const gun = G(group, s * 1.58, -0.76, -1.25);
      P(gun, gBox(0.56, 0.58, 1.45), mats.darkSteel, 0, 0.08, -0.25, { outline: 0.06, edges: true });
      P(gun, gBox(0.62, 0.16, 0.4), mats.brass, 0, 0.08, -0.9, { outline: 0.05 });
      P(gun, gCylZ(0.16, 0.145, 2.45, 8), MAT.steel, 0, 0, -1.62, { edges: true });
      P(gun, gCylZ(0.22, 0.22, 0.34, 8), mats.darkSteel, 0, 0, -2.82, { outline: 0.05, edges: true });
      P(gun, gCylZ(0.18, 0.18, 0.14, 8), mats.brass, 0, 0, -2.55);
      out.guns.push({ grp: gun, restZ: gun.position.z, side: s, recoil: 0 });
      out.muzzles.push(addMuzzle(gun, 0, 0, -3.12, 2.15, 0xFFC45A));
    }
    // nose tusks with brass bands
    for (const s of [-1, 1]) {
      const tk = G(group, s * 0.86, -0.3, -2.55);
      tk.rotation.y = s * -0.26; tk.rotation.x = 0.08;
      P(tk, gConeZ(0.24, 1.45, 7), MAT.ivory, 0, 0, 0, { outline: 0.07 });
      P(tk, gCylZ(0.27, 0.27, 0.16, 8), MAT.brass, 0, 0, -0.3, { outline: 0.05 });
      P(tk, gCylZ(0.2, 0.2, 0.12, 8), MAT.brass, 0, 0, -0.78, { outline: 0.05 });
    }
    // H-tail with twin fins
    const el = G(group, 0, 0.08, 2.35);
    P(el, gWing(2.45, 1.45, 0.9, 0.32, 0.15, -1), mats.body, -0.2, 0, 0.1, { edges: true });
    P(el, gWing(2.45, 1.45, 0.9, 0.32, 0.15, 1), mats.body, 0.2, 0, 0.1, { edges: true });
    out.elevators.push({ grp: el, side: 0, restY: el.position.y });
    for (const s of [-1, 1]) {
      P(group, gFin(1.35, 1.15, 0.62, 0.45, 0.13), mats.body, s * 2.45, 0.72, 2.45, { edges: true });
      P(group, gFin(0.26, 0.55, 0.36, 0.2, 0.15), mats.gold, s * 2.45, 1.9, 2.92, { edges: true });
    }
    const rud = G(group, 0, 0.1, 2.95);
    P(rud, gBox(1.9, 0.5, 0.16), mats.accent, 0, 0, 0.25, { edges: true });
    out.rudder = rud;
    // landing gear
    for (const s of [-1, 1]) {
      P(group, gCylZ(0.11, 0.11, 0.8, 6), MAT.steel, s * 2.1, -0.5, 0.1, { rz: 0.2 });
      P(group, gCylZ(0.33, 0.33, 0.24, 12), MAT.dark, s * 2.18, -0.9, 0.15, { rx: Math.PI / 2, edges: true });
      P(group, gCylZ(0.16, 0.16, 0.26, 8), mats.brass, s * 2.18, -0.9, 0.15, { rx: Math.PI / 2 });
    }
    const numMat = new THREE.MeshBasicMaterial({ map: makeLabelTex('TUSK', '#FFBF20'), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthWrite: false });
    P(group, gPlane(1.7, 0.42), numMat, 1.33, 0.14, 0.85, { ry: Math.PI / 2 });
    P(group, gPlane(1.7, 0.42), numMat, -1.33, 0.14, 0.85, { ry: -Math.PI / 2 });
  }

  attachPlayerCommon(out, def, pilotOpts);
  return out;
}

/* ---------------------------- ENEMY AIRCRAFT ---------------------------- */
function createEnemyFighter(kind) {
  // kinds: hunter, escort, redfang, ironmaw, voltviper
  const cfg = {
    hunter: { paint: 0x4D5A44, chip: 0xD9C79A, accent: 0xB3261A, cowl: 0x2B2F2A, scale: 1.0, pilot: { cap: 0x25242B, scarf: 0x9E1F14, skin: 0x5A9C3C, skinDark: 0x40772B, brass: 0x9E8B4A } },
    escort: { paint: 0x3D4260, chip: 0xB9C4E2, accent: 0x6A3D9E, cowl: 0x24243A, scale: 0.96, pilot: { cap: 0x1E1F2E, scarf: 0x6A3D9E, skin: 0x579A46, skinDark: 0x3D7331, brass: 0x9AA6C2 } },
    redfang: { paint: 0xB5211B, chip: 0xFFF1D1, accent: 0x201A25, cowl: 0xFFBF20, scale: 1.18, pilot: { cap: 0x1A171E, scarf: 0xFFF1D1, skin: 0x5D9E3E, skinDark: 0x43782C, brass: 0xFFBF20 } },
    ironmaw: { paint: 0x4A4F5B, chip: 0xE6D5A8, accent: 0x8C1F18, cowl: 0x2A2C33, scale: 1.22, pilot: { cap: 0x2B2B32, scarf: 0x8C1F18, skin: 0x4F8C3A, skinDark: 0x396A29, brass: 0xC7A14A } },
    voltviper: { paint: 0x1E7D7E, chip: 0xC8FFF4, accent: 0x6B2FA0, cowl: 0x1B1C2E, scale: 1.1, pilot: { cap: 0x2A1F46, scarf: 0x5BE7FF, skin: 0x5DA34B, skinDark: 0x427A33, brass: 0xB9F5FF } }
  }[kind];
  const paint = makePaintTexture(cfg.paint, cfg.chip, kind.length + 17);
  const bodyMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: paint, gradientMap: GRAD, side: THREE.DoubleSide });
  const accent = toonMat(cfg.accent), cowl = toonMat(cfg.cowl), dark = MAT.darkSteel, steel = MAT.steel, gold = MAT.gold;
  const g = new THREE.Group();
  const span = 8.8 * cfg.scale;
  // fuselage
  P(g, gCylZ(0.88, 0.64, 4.9, 10), bodyMat, 0, 0, 0.25, { outline: 0.05 });
  P(g, gCylZ(0.86, 0.96, 0.8, 10), cowl, 0, 0, -2.42, { outline: 0.05 });
  P(g, gCylZ(0.98, 0.98, 0.16, 10), kind === 'redfang' ? gold : accent, 0, 0, -2.82, { outline: 0.04 });
  P(g, gCylZ(0.7, 0.7, 0.2, 10), dark, 0, 0, -2.95);
  const prop = makeProp(g, -3.12, 1.78, 3, toonMat(0x26222A), kind === 'redfang' ? gold : accent, 1);
  const disc = prop.children[prop.children.length - 1];
  // wings (gull-ish)
  const wingL = P(g, gWing(3.95, 2.0, 1.05, 0.65, 0.17, -1), bodyMat, -0.62, -0.08, 0.4, { edges: true });
  const wingR = P(g, gWing(3.95, 2.0, 1.05, 0.65, 0.17, 1), bodyMat, 0.62, -0.08, 0.4, { edges: true });
  for (const s of [-1, 1]) {
    P(g, gBox(0.26, 0.22, 1.0), accent, s * 4.5, -0.08, 0.92, { outline: 0.06, edges: true });
  }
  // twin wing cannons
  const muzzles = [], guns = [];
  for (const s of [-1, 1]) {
    const gun = G(g, s * 2.2, -0.08, -1.25);
    P(gun, gBox(0.26, 0.28, 1.0), dark, 0, 0.05, -0.2, { outline: 0.06, edges: true });
    P(gun, gCylZ(0.075, 0.075, 1.6, 7), steel, 0, 0, -1.35, { edges: true });
    P(gun, gCylZ(0.115, 0.115, 0.24, 7), accent, 0, 0, -2.08);
    guns.push({ grp: gun, restZ: gun.position.z, side: s, recoil: 0 });
    muzzles.push(addMuzzle(gun, 0, 0, -2.28, 1.55, kind === 'voltviper' ? 0x7FF5FF : 0xFFB05A));
  }
  // tail
  for (const s of [-1, 1]) {
    const el = G(g, s * 0.2, 0.04, 2.35);
    P(el, gWing(1.8, 1.05, 0.58, 0.36, 0.12, s), bodyMat, 0, 0, 0.1, { edges: true });
    P(el, gBox(0.22, 0.19, 0.72), accent, s * 1.78, 0, 0.46, { outline: 0.06, edges: true });
  }
  const fin = P(g, gFin(1.65, 1.4, 0.7, 0.55, 0.13), bodyMat, 0, 0.6, 2.3, { edges: true });
  P(g, gFin(0.3, 0.66, 0.42, 0.22, 0.15), accent, 0, 2.12, 2.84, { edges: true });
  // cockpit + pilot
  P(g, gSph(0.58, 9, 6), MAT.dark, 0, 0.78, 0.35, { sx: 0.95, sy: 0.36, sz: 1.45 });
  P(g, gTorus(0.48, 0.07, 6, 14), MAT.leatherDark, 0, 0.9, 0.35, { rx: Math.PI / 2, sy: 1.4, outline: 0.05 });
  const pilot = createOrcPilot(cfg.pilot);
  pilot.scale.setScalar(0.82); pilot.position.set(0, 0.9, 0.3); g.add(pilot);
  P(g, gBox(0.74, 0.34, 0.06), MAT.glass, 0, 1.08, -0.08, { rx: -0.45 });
  // landing gear stubs
  for (const s of [-1, 1]) P(g, gCylZ(0.26, 0.26, 0.18, 10), MAT.dark, s * 1.9, -0.75, -0.2, { rx: Math.PI / 2, edges: true });

  if (kind === 'redfang') {
    const fangMat = new THREE.MeshBasicMaterial({ map: makeFangTex(), transparent: true, alphaTest: 0.05, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    P(g, gPlane(1.55, 1.55), fangMat, 1.0, 0.0, -2.3, { ry: Math.PI / 2 });
    P(g, gPlane(1.55, 1.55), fangMat, -1.0, 0.0, -2.3, { ry: -Math.PI / 2 });
    P(g, gBox(0.16, 0.5, 2.0), accent, 0, 0.7, 0.2, { edges: true });
    for (const s of [-1, 1]) P(g, gCylZ(0.1, 0.1, 2.2, 6), gold, s * 2.2, -0.04, -1.6, {});
  } else if (kind === 'ironmaw') {
    // jaw-like intake under the nose
    P(g, gBox(1.15, 0.62, 1.5), dark, 0, -0.74, -2.5, { outline: 0.05, edges: true });
    P(g, gBox(0.95, 0.2, 1.3), MAT.ink, 0, -0.84, -2.55, {});
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) P(g, gCone(0.11, 0.42, 5), MAT.ivory, s * 0.36, -0.52, -1.95 - i * 0.38, { rx: -0.5, rz: s * 0.2, outline: 0.06 });
    P(g, gBox(0.3, 0.34, 3.2), MAT.steel, 0, 0.86, 0.1, { edges: true, outline: 0.04 });
    P(g, gFin(0.8, 1.2, 0.7, 0.35, 0.12), accent, 0, 0.9, 1.8, { edges: true });
  } else if (kind === 'voltviper') {
    // glowing tesla coils along the wings
    const coilMat = new THREE.MeshBasicMaterial({ color: 0x6FF2FF });
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        P(g, gTorus(0.24, 0.07, 6, 12), coilMat, s * (1.7 + i * 0.85), 0.03, 0.35 + i * 0.12, { rx: Math.PI / 2 });
        P(g, gCylZ(0.12, 0.12, 0.42, 6), accent, s * (1.7 + i * 0.85), 0.0, 0.38 + i * 0.12);
      }
      P(g, gCone(0.16, 0.9, 6), coilMat, s * 4.5, 0.05, 0.7, { rz: s * -0.9, rx: 0.6 });
    }
    P(g, gTorus(0.5, 0.08, 6, 14), coilMat, 0, 0.2, -1.2, { rx: Math.PI / 2 });
  }
  g.scale.setScalar(cfg.scale);
  g.userData = { prop, disc, pilot, muzzles, guns, kind };
  return { group: g, kind, span, radius: 2.5 * cfg.scale, muzzles, guns, props: [prop], disc, pilot, scale: cfg.scale, parts: { wingL, wingR, fin } };
}

function createBomber() {
  const paint = makePaintTexture(0x5B5138, 0xC9B77F, 31);
  const bodyMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: paint, gradientMap: GRAD, side: THREE.DoubleSide });
  const accent = toonMat(0xB3261A), dark = MAT.darkSteel, steel = MAT.steel;
  const g = new THREE.Group();
  P(g, gCylZ(1.55, 1.05, 7.0, 12), bodyMat, 0, 0, 0.35, { outline: 0.045 });
  P(g, gCylZ(1.05, 0.72, 1.1, 10), dark, 0, 0, -3.5, { outline: 0.04 });
  P(g, gSph(0.76, 10, 7), MAT.glass, 0, -0.08, -4.1, { sz: 1.2 });
  P(g, gCylZ(1.62, 1.58, 0.28, 12), accent, 0, 0, -2.0, { outline: 0.04 });
  P(g, gCylZ(1.62, 1.58, 0.24, 12), accent, 0, 0, 1.9, { outline: 0.04 });
  const props = [], discs = [];
  // wings
  const bWings = {};
  for (const s of [-1, 1]) {
    bWings[s < 0 ? 'wingL' : 'wingR'] = P(g, gWing(6.0, 3.1, 1.65, 0.45, 0.25, s), bodyMat, s * 1.25, 0.15, 0.45, { edges: true });
    P(g, gBox(0.32, 0.3, 1.55), accent, s * 7.05, 0.15, 0.9, { outline: 0.06, edges: true });
    // engine nacelles
    for (const zz of [-0.7, 1.15]) {
      const nac = G(g, s * 3.25, -0.18, zz);
      P(nac, gCylZ(0.72, 0.78, 2.9, 10), dark, 0, 0, 0, { outline: 0.045, edges: true });
      P(nac, gCylZ(0.8, 0.8, 0.22, 10), accent, 0, 0, -1.38, { outline: 0.04 });
      const pr = makeProp(nac, -1.55, 1.82, 3, toonMat(0x26222A), steel, s);
      props.push(pr); discs.push(pr.children[pr.children.length - 1]);
      P(nac, gBox(0.3, 0.34, 1.0), steel, 0, 0.5, 0.3, { outline: 0.05, edges: true });
    }
    // bomb racks
    P(g, gBox(0.28, 0.5, 1.9), dark, s * 4.6, -0.25, 0.45, { edges: true });
    for (let i = 0; i < 2; i++) {
      P(g, gCylZ(0.22, 0.22, 0.95, 8), dark, s * 4.6, -0.62, 0.05 + i * 0.75, { edges: true });
      P(g, gConeZ(0.22, 0.4, 8), accent, s * 4.6, -0.62, -0.44 + i * 0.75);
    }
  }
  // tail with twin fins
  P(g, gWing(2.5, 1.6, 0.9, 0.45, 0.16, -1), bodyMat, -0.2, 0.2, 3.35, { edges: true });
  P(g, gWing(2.5, 1.6, 0.9, 0.45, 0.16, 1), bodyMat, 0.2, 0.2, 3.35, { edges: true });
  for (const s of [-1, 1]) {
    P(g, gFin(1.65, 1.5, 0.8, 0.55, 0.14), bodyMat, s * 1.55, 0.75, 3.3, { edges: true });
    P(g, gFin(0.3, 0.66, 0.42, 0.22, 0.16), accent, s * 1.55, 2.36, 3.86, { edges: true });
  }
  // cockpit + orc pilot + rear turret
  P(g, gSph(0.66, 9, 6), MAT.dark, 0, 1.25, -1.8, { sx: 0.95, sy: 0.36, sz: 1.5 });
  P(g, gTorus(0.54, 0.075, 6, 14), MAT.leatherDark, 0, 1.38, -1.8, { rx: Math.PI / 2, sy: 1.4, outline: 0.05 });
  const pilot = createOrcPilot({ cap: 0x2B2620, scarf: 0xB3261A, skin: 0x5C9E3E, skinDark: 0x41772D, brass: 0xC7A14A });
  pilot.scale.setScalar(0.88); pilot.position.set(0, 1.38, -1.88); g.add(pilot);
  P(g, gBox(0.85, 0.4, 0.07), MAT.glass, 0, 1.62, -2.42, { rx: -0.5 });
  // rear turret
  const turret = G(g, 0, 1.0, 2.6);
  P(turret, gCyl(0.62, 0.72, 0.5, 10), dark, 0, 0, 0, { outline: 0.05, edges: true });
  P(turret, gCylZ(0.075, 0.075, 1.4, 6), steel, 0.16, 0.08, 0.95, { edges: true });
  P(turret, gCylZ(0.075, 0.075, 1.4, 6), steel, -0.16, 0.08, 0.95, { edges: true });
  // nose gun
  const gun = G(g, 0, -0.62, -3.7);
  P(gun, gCylZ(0.075, 0.075, 1.25, 6), steel, 0.15, 0, -0.5, { edges: true });
  P(gun, gCylZ(0.075, 0.075, 1.25, 6), steel, -0.15, 0, -0.5, { edges: true });
  const muzzles = [addMuzzle(gun, 0, 0, -1.2, 1.7, 0xFFA85A), addMuzzle(turret, 0, 0.08, 1.75, 1.4, 0xFFA85A)];
  const guns = [{ grp: gun, restZ: gun.position.z, side: 0, recoil: 0 }];
  const labelMat = new THREE.MeshBasicMaterial({ map: makeLabelTex('B-09', '#FFBF20'), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthWrite: false });
  P(g, gPlane(2.2, 0.55), labelMat, 1.57, 0.2, 0.8, { ry: Math.PI / 2 });
  P(g, gPlane(2.2, 0.55), labelMat, -1.57, 0.2, 0.8, { ry: -Math.PI / 2 });
  g.userData = { prop: props[0], discs, pilot, muzzles, guns, kind: 'bomber' };
  return { group: g, kind: 'bomber', radius: 4.3, muzzles, guns, props, discs, pilot, turret, parts: bWings };
}

function createRammer() {
  const paint = makePaintTexture(0x3A2A32, 0xE0A21C, 41);
  const bodyMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: paint, gradientMap: GRAD, side: THREE.DoubleSide });
  const accent = toonMat(0xEF3618), dark = MAT.darkSteel, steel = MAT.steel, brass = MAT.brass;
  const g = new THREE.Group();
  // wedge body
  P(g, gCylZ(1.22, 0.82, 4.2, 8), bodyMat, 0, 0, 0.25, { outline: 0.05 });
  P(g, gBox(1.7, 1.25, 2.0), bodyMat, 0, 0, -0.7, { outline: 0.05, edges: true });
  // ram prow spike + iron plates
  P(g, gConeZ(0.72, 2.7, 6), steel, 0, 0, -1.6, { outline: 0.06 });
  P(g, gConeZ(0.34, 1.2, 6), accent, 0, 0, -3.9, { outline: 0.06 });
  const rWings = {};
  for (const s of [-1, 1]) {
    P(g, gBox(0.26, 1.3, 2.4), dark, s * 0.92, 0, -0.9, { outline: 0.06, edges: true, rz: s * 0.12 });
    P(g, gCone(0.24, 0.95, 5), steel, s * 1.12, 0.1, -1.1, { rz: s * -1.2, outline: 0.06 });
    P(g, gCone(0.22, 0.85, 5), steel, s * 0.9, 0.55, -0.9, { rz: s * -0.75, rx: -0.2, outline: 0.06 });
    // stubby wings
    rWings[s < 0 ? 'wingL' : 'wingR'] = P(g, gWing(1.85, 1.5, 0.95, 0.15, 0.24, s), bodyMat, s * 0.95, -0.05, 0.55, { edges: true });
    P(g, gBox(0.3, 0.32, 1.0), accent, s * 2.72, -0.05, 0.9, { outline: 0.06, edges: true });
  }
  // glowing furnace vents
  for (let i = 0; i < 3; i++) P(g, gBox(0.95 - i * 0.12, 0.1, 0.16), basicMat(0xFF6A1E), 0, 0.62 - i * 0.02, -1.2 + i * 0.42);
  // huge rear engine + stacked props
  P(g, gCylZ(1.08, 1.2, 1.5, 12), dark, 0, 0, 2.65, { outline: 0.05, edges: true });
  P(g, gCylZ(1.22, 1.22, 0.22, 12), brass, 0, 0, 3.35, { outline: 0.04 });
  const prop = makeProp(g, 3.5, 2.05, 4, toonMat(0x26222A), accent, 1);
  const disc = prop.children[prop.children.length - 1];
  // exhaust glow cones
  for (const s of [-1, 1]) P(g, gConeZ(0.26, 1.3, 7), basicMat(0xFF8A1E), s * 0.55, 0.25, 3.3, { rx: 0 });
  // small cockpit with orc
  P(g, gSph(0.55, 9, 6), MAT.dark, 0, 0.72, 0.4, { sx: 0.95, sy: 0.36, sz: 1.3 });
  const pilot = createOrcPilot({ cap: 0x2B1F1F, scarf: 0xEF3618, skin: 0x5D9A3C, skinDark: 0x41742A, brass: 0x9E8B4A });
  pilot.scale.setScalar(0.8); pilot.position.set(0, 0.82, 0.35); g.add(pilot);
  // tail fins
  P(g, gFin(1.35, 1.2, 0.65, 0.45, 0.14), bodyMat, 0, 0.62, 2.35, { edges: true });
  P(g, gFin(0.3, 0.6, 0.4, 0.2, 0.16), accent, 0, 1.92, 2.85, { edges: true });
  g.userData = { prop, disc, pilot, muzzles: [], guns: [], kind: 'rammer' };
  return { group: g, kind: 'rammer', radius: 2.8, muzzles: [], guns: [], props: [prop], disc, pilot, parts: rWings };
}

/* ---------------------------- DREADJAW AIRSHIP ---------------------------- */
function createDreadjaw() {
  const g = new THREE.Group();
  const hullPaint = makePaintTexture(0x454954, 0xB3261A, 57);
  const hullMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: hullPaint, gradientMap: GRAD, side: THREE.DoubleSide });
  const redMat = toonMat(0x9E2118), dark = MAT.darkSteel, steel = MAT.steel, brass = MAT.brass;
  // envelope
  const env = P(g, gSph(1, 18, 12), hullMat, 0, 0, 0, { sx: 8.2, sy: 7.8, sz: 27, outline: 0.035 });
  // nose cap and tail cone
  P(g, gConeZ(5.2, 6.5, 12), redMat, 0, 0, -25.5, { outline: 0.04 });
  P(g, gConeZ(5.2, 8, 12), dark, 0, 0, 27, { rx: Math.PI, outline: 0.04 });
  // armored belt plates along sides
  for (let i = 0; i < 6; i++) {
    const zz = -18 + i * 6.6;
    for (const s of [-1, 1]) {
      P(g, gBox(0.9, 3.2, 4.8), dark, s * (7.6 - Math.abs(zz) * 0.07), 1.2, zz, { outline: 0.05, edges: true, rz: s * -0.25 });
      for (let k = -1; k <= 1; k++) P(g, gSph(0.2, 6, 4), brass, s * (8.05 - Math.abs(zz) * 0.07), 2.2 + k * 0.7, zz - 1.4, {});
      P(g, gSph(0.2, 6, 4), brass, s * (8.05 - Math.abs(zz) * 0.07), 2.2, zz + 1.4, {});
    }
  }
  // dorsal spine armor
  for (let i = 0; i < 7; i++) P(g, gBox(3.4, 0.8, 5.2), redMat, 0, 7.6 - Math.abs(-18 + i * 6) * 0.04, -18 + i * 6, { outline: 0.05, edges: true });
  // gondola
  P(g, gBox(5.6, 2.7, 12.5), dark, 0, -7.9, -0.5, { outline: 0.05, edges: true });
  P(g, gBox(6.2, 0.6, 13.2), redMat, 0, -6.55, -0.5, { outline: 0.04, edges: true });
  for (let i = 0; i < 6; i++) P(g, gBox(0.9, 0.62, 0.15), basicMat(0xFFD45A), i % 2 ? 2.84 : -2.84, -7.8, -5.2 + i * 1.8);
  P(g, gBox(4.2, 0.85, 1.2), basicMat(0xFFD45A), 0, -7.7, -6.9);
  // tail fins
  for (const s of [-1, 1]) {
    P(g, gFin(5.8, 7.0, 3.6, 3.2, 0.55), hullMat, s * 4.4, 3.6, 23.0, { rz: s * -0.35, edges: true });
    P(g, gFin(1.0, 3.0, 1.8, 1.2, 0.65), redMat, s * 6.1, 7.0, 26.4, { rz: s * -0.35, edges: true });
  }
  P(g, gFin(5.0, 6.4, 3.2, 3.0, 0.55), hullMat, 0, 5.0, 23.6, { edges: true });
  // DREADJAW label
  const labelMat = new THREE.MeshBasicMaterial({ map: makeLabelTex('DREADJAW', '#FFBF20'), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthWrite: false });
  P(g, gPlane(13, 3.2), labelMat, 8.12, 1.6, -2, { ry: Math.PI / 2 });
  P(g, gPlane(13, 3.2), labelMat, -8.12, 1.6, -2, { ry: -Math.PI / 2 });
  // engine pods
  const engines = [];
  const enginePos = [[-8.9, -1.2, -11], [8.9, -1.2, -11], [-8.9, -1.2, 7], [8.9, -1.2, 7]];
  for (let i = 0; i < 4; i++) {
    const [ex, ey, ez] = enginePos[i];
    const eg = G(g, ex, ey, ez);
    const side = ex < 0 ? -1 : 1;
    P(eg, gBox(2.6, 1.0, 1.6), dark, -side * 1.0, 0.5, 0, { outline: 0.05, edges: true });
    P(eg, gCylZ(1.55, 1.35, 5.4, 12), dark, 0, 0, 0, { outline: 0.045, edges: true });
    P(eg, gCylZ(1.6, 1.6, 0.3, 12), redMat, 0, 0, -2.2, { outline: 0.04 });
    P(eg, gCylZ(1.7, 1.7, 0.26, 12), brass, 0, 0, 2.4, { outline: 0.04 });
    P(eg, gCylZ(1.2, 1.2, 0.7, 12), basicMat(0xFF7A1A), 0, 0, 2.8, {});
    const pr = makeProp(eg, -2.95, 3.0, 4, toonMat(0x24202A), steel, side);
    const disc = pr.children[pr.children.length - 1];
    const beacon = P(eg, gSph(0.28, 7, 5), new THREE.MeshBasicMaterial({ color: 0xFF3B24 }), 0, 1.75, -1.4);
    engines.push({ grp: eg, prop: pr, disc, beacon, localPos: new THREE.Vector3(ex, ey, ez), hp: 130, maxHp: 130, alive: true, side });
  }
  // reactor at rear underside
  const reactor = G(g, 0, -6.2, 11.5);
  P(reactor, gTorus(3.2, 0.55, 8, 20), dark, 0, 0, 0, { outline: 0.05 });
  P(reactor, gTorus(2.4, 0.28, 8, 20), brass, 0, 0, 0.3, {});
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xFF5A2A });
  const core = P(reactor, gSph(2.05, 12, 9), coreMat, 0, 0, 0.35);
  const coreGlow = P(reactor, gSph(2.9, 12, 8), glowMat(0xFF6A2A, 0.35), 0, 0, 0.35);
  const shieldMat = new THREE.MeshBasicMaterial({ color: 0x5BE7FF, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const shield = P(reactor, gSph(4.4, 14, 10), shieldMat, 0, 0, 0.35);
  // extra propellers under gondola
  g.userData = { engines, reactor, core, coreGlow, shield, shieldMat, coreMat, env };
  // big set-piece airship: scaled up so it reads as a flying fortress next to the fighters
  const DSCALE = 1.9; g.scale.setScalar(DSCALE);
  return { group: g, engines, reactor, core, coreGlow, shield, shieldMat, coreMat, env, radius: 9 * DSCALE, scale: DSCALE };
}

/* ---------------------------- SKY FREIGHTER ---------------------------- */
function createFreighter() {
  const g = new THREE.Group();
  const paint = makePaintTexture(0x1F6FB8, 0xFFF1D1, 73);
  const hullMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: paint, gradientMap: GRAD, side: THREE.DoubleSide });
  const teal = toonMat(0x2CC9C4), ivory = MAT.ivory, dark = MAT.darkSteel, steel = MAT.steel, gold = MAT.gold;
  P(g, gSph(1, 16, 11), hullMat, 0, 0, 0, { sx: 5.6, sy: 5.2, sz: 13.5, outline: 0.04 });
  P(g, gConeZ(3.4, 4.2, 10), hullMat, 0, 0, -13.0, { outline: 0.04 });
  P(g, gConeZ(3.6, 4.6, 10), teal, 0, 0, 13.0, { rx: Math.PI, outline: 0.04 });
  // stripes
  P(g, gTorus(5.58, 0.35, 6, 22), ivory, 0, 0, -5.5, { rz: Math.PI / 2, sy: 1.0, sx: 1.0, outline: 0.04 });
  P(g, gTorus(5.58, 0.3, 6, 22), teal, 0, 0, 5.0, { rz: Math.PI / 2, outline: 0.04 });
  // gondola
  P(g, gBox(4.2, 2.3, 8.0), dark, 0, -5.2, 0, { outline: 0.05, edges: true });
  P(g, gBox(3.2, 0.8, 1.0), basicMat(0xFFD45A), 0, -5.2, -4.15);
  // cargo containers
  const cargo = [];
  const cols = [teal, gold, MAT.red, MAT.ivory, teal, gold];
  for (let i = 0; i < 6; i++) {
    const cx = (i % 2 ? 1 : -1) * 1.2, cy = -6.75, cz = -2.6 + Math.floor(i / 2) * 2.2;
    cargo.push(P(g, gBox(2.1, 1.25, 1.9), cols[i], cx, cy, cz, { outline: 0.05, edges: true }));
  }
  // side engine pods
  const props = [], discs = [];
  for (const s of [-1, 1]) for (const zz of [-4.2, 4.0]) {
    const eg = G(g, s * 6.3, -0.6, zz);
    P(eg, gBox(1.8, 0.7, 1.4), dark, -s * 0.8, 0.4, 0, { outline: 0.05, edges: true });
    P(eg, gCylZ(1.05, 0.92, 3.4, 10), dark, 0, 0, 0, { outline: 0.045, edges: true });
    P(eg, gCylZ(1.08, 1.08, 0.24, 10), teal, 0, 0, -1.5, { outline: 0.04 });
    P(eg, gCylZ(0.75, 0.75, 0.5, 10), basicMat(0x7FF5FF), 0, 0, 1.9, {});
    const pr = makeProp(eg, -1.85, 2.1, 3, toonMat(0x24202A), ivory, s);
    props.push(pr); discs.push(pr.children[pr.children.length - 1]);
  }
  // tail fins
  for (const s of [-1, 1]) {
    P(g, gFin(4.0, 4.6, 2.4, 2.2, 0.4), hullMat, s * 2.6, 2.6, 11.5, { rz: s * -0.3, edges: true });
  }
  P(g, gFin(3.4, 4.2, 2.2, 2.0, 0.4), hullMat, 0, 3.4, 12.0, { edges: true });
  const labelMat = new THREE.MeshBasicMaterial({ map: makeLabelTex('SKY FREIGHT', '#FFF1D1'), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthWrite: false });
  P(g, gPlane(8.4, 2.1), labelMat, 5.56, 0.8, -0.5, { ry: Math.PI / 2 });
  P(g, gPlane(8.4, 2.1), labelMat, -5.56, 0.8, -0.5, { ry: -Math.PI / 2 });
  // friendly beacon sprites
  const beaconMat = new THREE.SpriteMaterial({ map: TEX.soft, color: 0x5BE7FF, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
  for (const s of [-1, 1]) { const sp = new THREE.Sprite(beaconMat); sp.scale.setScalar(3.2); sp.position.set(s * 5.7, 1.8, 0); g.add(sp); }
  g.userData = { props, discs, cargo };
  return { group: g, props, discs, cargo, radius: 11 };
}

/* ---------------------------- FLAK BATTERY ---------------------------- */
function createFlakBattery() {
  const g = new THREE.Group();
  const paint = makePaintTexture(0x6A5A44, 0xEF3618, 91);
  const bodyMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: paint, gradientMap: GRAD, side: THREE.DoubleSide });
  P(g, gOctPlate(5.4, 1.4), bodyMat, 0, 0, 0, { outline: 0.05, edges: true });
  P(g, gOctPlate(4.4, 0.4), MAT.steel, 0, 0.9, 0, { outline: 0.04, edges: true });
  P(g, gTorus(4.2, 0.45, 6, 14), MAT.ivory, 0, 1.25, 0, { rx: Math.PI / 2, outline: 0.05 });
  // thrusters
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + 0.5;
    const th = G(g, Math.cos(a) * 3.1, -1.2, Math.sin(a) * 3.1);
    P(th, gConeZ(0.9, 2.0, 8), MAT.darkSteel, 0, 0, 0, { rx: Math.PI, outline: 0.05 });
    P(th, gConeZ(0.62, 2.4, 8), glowMat(0xFF8A1E, 0.85), 0, 0, 0.6, { rx: Math.PI });
  }
  // turret
  const turret = G(g, 0, 1.7, 0);
  P(turret, gCyl(1.4, 1.9, 1.2, 10), MAT.darkSteel, 0, 0, 0, { outline: 0.05, edges: true });
  P(turret, gSph(1.65, 10, 7), bodyMat, 0, 0.8, 0, { sy: 0.7, outline: 0.05 });
  for (const s of [-1, 1]) {
    P(turret, gCylZ(0.22, 0.18, 4.6, 8), MAT.steel, s * 0.55, 0.9, -1.9, { edges: true });
    P(turret, gCylZ(0.32, 0.32, 0.6, 8), MAT.brass, s * 0.55, 0.9, -3.7, { outline: 0.05 });
  }
  P(turret, gBox(2.8, 0.4, 2.0), bodyMat, 0, 1.2, 0.4, { outline: 0.05, edges: true });
  const muzzle = addMuzzle(turret, 0, 0.9, -4.2, 2.2, 0xFF9A4A);
  // radar dish
  const dish = G(g, 3.2, 1.5, 2.2);
  P(dish, gCyl(0.14, 0.14, 2.6, 6), MAT.steel, 0, 1.3, 0);
  P(dish, gSph(1.2, 10, 6), MAT.ivory, 0, 2.9, 0, { sy: 0.35, sz: 1, outline: 0.06 });
  // beacon
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xFF3B24 });
  P(g, gSph(0.3, 7, 5), beaconMat, -3.8, 1.9, -2.6);
  g.userData = { turret, muzzle, dish };
  return { group: g, turret, muzzle, dish, radius: 5.8, beaconMat };
}

/* ---------------------------- GATE ---------------------------- */
function createGate(index, radius = 14) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshToonMaterial({ color: 0xFFBF20, emissive: 0xFF9A10, emissiveIntensity: 0.55, gradientMap: GRAD });
  const glowMatI = new THREE.MeshBasicMaterial({ color: 0xFFE08A });
  const ring = P(g, gTorus(radius, 1.35, 8, 28), goldMat, 0, 0, 0);
  const inner = P(g, gTorus(radius - 1.8, 0.28, 6, 28), glowMatI, 0, 0, 0.25);
  const inner2 = P(g, gTorus(radius - 1.8, 0.28, 6, 28), glowMatI, 0, 0, -0.25);
  // pylons
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * TAU + Math.PI / 4;
    const px = Math.cos(a) * (radius + 0.6), py = Math.sin(a) * (radius + 0.6);
    P(g, gBox(2.4, 1.8, 2.8), MAT.darkSteel, px, py, 0, { outline: 0.06, edges: true, rz: a });
    P(g, gSph(0.5, 7, 5), glowMatI, px, py, 0.9);
    P(g, gCone(0.7, 2.8, 5), goldMat, px, py, 1.9, { rx: Math.PI / 2, outline: 0.06 });
  }
  // center pips
  for (const s of [-1, 1]) {
    P(g, gBox(3.2, 0.45, 0.45), glowMatI, s * 5.2, 0, 0);
    P(g, gBox(0.45, 3.2, 0.45), glowMatI, 0, s * 5.2, 0);
  }
  // number sprite
  const numMat = new THREE.SpriteMaterial({ map: makeLabelTex(String(index + 1).padStart(2, '0'), '#FFF1D1'), transparent: true, depthWrite: false });
  const num = new THREE.Sprite(numMat); num.scale.set(8, 2, 1); num.position.set(0, radius + 4.6, 0); g.add(num);
  const glowMatSprite = new THREE.SpriteMaterial({ map: TEX.soft, color: 0xFFD45A, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
  const halo = new THREE.Sprite(glowMatSprite); halo.scale.setScalar(radius * 4.6); halo.position.set(0, 0, -1.5); g.add(halo);
  g.userData = { goldMat, glowMatI, ring, inner, inner2, halo, numMat, radius, index };
  return g;
}

/* ---------------------------- FLOATING GUN PLATFORM (Metal Storm set piece) ---------------------------- */
function createGunPlatform() {
  const g = new THREE.Group();
  const paint = makePaintTexture(0x5B6470, 0xFFBF20, 23);
  const bodyMat = new THREE.MeshToonMaterial({ color: 0xffffff, map: paint, gradientMap: GRAD, side: THREE.DoubleSide });
  P(g, gOctPlate(11, 3.0), bodyMat, 0, 0, 0, { outline: 0.04, edges: true });
  P(g, gOctPlate(9.2, 0.8), MAT.steel, 0, 1.9, 0, { outline: 0.04, edges: true });
  // hazard rim
  P(g, gTorus(10.3, 0.5, 6, 16), MAT.gold, 0, 1.3, 0, { rx: Math.PI / 2, outline: 0.04 });
  // superstructure + turret
  P(g, gBox(5.2, 2.2, 5.2), bodyMat, 0, 3.2, 0, { outline: 0.05, edges: true });
  P(g, gCyl(2.2, 2.8, 1.4, 10), MAT.darkSteel, 0, 4.8, 0, { outline: 0.05, edges: true });
  P(g, gSph(2.1, 10, 7), bodyMat, 0, 5.7, 0, { sy: 0.7, outline: 0.05 });
  for (const s of [-1, 1]) {
    P(g, gCylZ(0.3, 0.24, 6.2, 8), MAT.steel, s * 0.7, 6.2, -3.0, { edges: true, rx: -0.35 });
    P(g, gCylZ(0.42, 0.42, 0.8, 8), MAT.brass, s * 0.7, 7.25, -5.6, { rx: -0.35, outline: 0.05 });
  }
  // crane mast + antenna
  P(g, gCyl(0.22, 0.32, 9, 6), MAT.steel, -6.0, 6.0, 3.0, { edges: true });
  P(g, gBox(5.2, 0.3, 0.3), MAT.steel, -7.8, 10.2, 3.0, { rz: 0.12, edges: true });
  P(g, gCyl(0.05, 0.05, 4.5, 5), MAT.darkSteel, 7.2, 5.2, -2.0);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xFF3B24 });
  P(g, gSph(0.45, 7, 5), beaconMat, 7.2, 7.5, -2.0, {});
  P(g, gSph(0.4, 7, 5), beaconMat, -10.4, 10.6, 3.0, {});
  // thrusters
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * TAU + Math.PI / 4;
    const th = G(g, Math.cos(a) * 6.6, -2.2, Math.sin(a) * 6.6);
    P(th, gConeZ(1.5, 2.4, 8), MAT.darkSteel, 0, 0, 0, { rx: Math.PI, outline: 0.05 });
    P(th, gConeZ(1.0, 4.2, 8), glowMat(0x5BE7FF, 0.85), 0, 0, 1.0, { rx: Math.PI });
  }
  g.userData = { beaconMat };
  return { group: g, radius: 11, topY: 6.5 };
}

/* ---------------------------- SMALL SCENERY HELPERS ---------------------------- */
function createPropSpinner() { /* placeholder for shared resources */ }
