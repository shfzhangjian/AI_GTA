/* =====================================================================
   06_game.js (part A) : state, flight model, guns, bullets, debris, FX
   ===================================================================== */
const UP = new THREE.Vector3(0, 1, 0);
const ZAX = new THREE.Vector3(0, 0, 1);
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _v5 = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m1 = new THREE.Matrix4(), _e1 = new THREE.Euler();

const game = {
  mode: 'title', prevMode: 'title', missionId: 'metal', difficulty: 'raider', plane: 'jackal', special: 'rocket',
  mods: { t1: 'none', t2: 'none' },
  group: null, player: null, enemies: [], structures: [], gates: [], rockets: [], pbullets: [], ebullets: [], bombs: [], debris: [], arcs: [], spawnQueue: [],
  mission: null, target: null, targetIsStructure: false,
  time: 0, score: 0, combo: { pts: 0, timer: 0, mult: 1 }, shots: 0, hits: 0, kills: 0,
  shake: 0, hitMarkerT: 0, hitMarkerKill: false, damageFlash: 0, upgrade: null, results: null,
  camPos: new THREE.Vector3(), camLook: new THREE.Vector3(), camUp: new THREE.Vector3(0, 1, 0), camInit: false,
  countdownT: 0, countdownStep: 4, pauseT: 0, transitionT: 0, afterUpgrade: null,
  bannerT: 0, hintT: 0, warnMsg: '', warnT: 0, words: [], pendingKill: null, inputLock: 0,
  missionGroup: null, titleT: 0, flightTime: 0
};

function quatLookDir(q, pos, dir) {
  _v1.copy(pos).add(dir);
  _m1.lookAt(pos, _v1, UP);
  q.setFromRotationMatrix(_m1);
}

/* ---------------------------- COMBAT POOLS ---------------------------- */
function initCombat() {
  game.group = new THREE.Group(); env.scene.add(game.group);
  const tracerGeo = gCylZ(0.08, 0.08, 1, 5);
  const mats = {
    gold: basicMat(0xFFD66A), cyan: basicMat(0x9FF7FF), orange: basicMat(0xFF8A2E), red: basicMat(0xFF5A30), redBig: basicMat(0xFF8A3A),
    enemy: basicMat(0xFF4B2A), flak: basicMat(0xFFB05A)
  };
  game.tracerMats = mats;
  for (let i = 0; i < 100; i++) {
    const m = new THREE.Mesh(tracerGeo, mats.gold); m.visible = false; m.frustumCulled = false; game.group.add(m);
    game.pbullets.push({ active: false, mesh: m, pos: new THREE.Vector3(), prev: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0, dmg: 0, flags: null, radius: 0.2 });
  }
  for (let i = 0; i < 130; i++) {
    const m = new THREE.Mesh(tracerGeo, mats.enemy); m.visible = false; m.frustumCulled = false; game.group.add(m);
    game.ebullets.push({ active: false, mesh: m, pos: new THREE.Vector3(), prev: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0, dmg: 0, type: 'bullet', fuse: 0, grazed: false });
  }
  // bombs
  for (let i = 0; i < 10; i++) {
    const b = new THREE.Group();
    P(b, gCylZ(0.42, 0.42, 1.9, 8), MAT.dark, 0, 0, 0, { edges: true, outline: 0.06 });
    P(b, gConeZ(0.42, 0.8, 8), MAT.red, 0, 0, -0.95, { outline: 0.06 });
    for (let k = 0; k < 4; k++) { const f = P(b, gBox(0.75, 0.08, 0.55), MAT.darkSteel, 0, 0, 1.0, { rz: k * Math.PI / 4 + Math.PI / 4 }); }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.soft, color: 0xFF3B24, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(3); b.add(sp);
    b.visible = false; game.group.add(b);
    game.bombs.push({ active: false, mesh: b, pos: new THREE.Vector3(), vel: new THREE.Vector3(), fuse: 0, dmg: 10, target: null, owner: null });
  }
  // rockets
  const rocketProto = () => {
    const r = new THREE.Group();
    P(r, gCylZ(0.22, 0.22, 1.25, 7), MAT.ivory, 0, 0, 0.1, { outline: 0.07, edges: true });
    P(r, gConeZ(0.22, 0.6, 7), MAT.red, 0, 0, -0.52, { outline: 0.07 });
    for (let k = 0; k < 4; k++) P(r, gBox(0.62, 0.05, 0.42), MAT.gold, 0, 0, 0.72, { rz: k * Math.PI / 4 + Math.PI / 4 });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.flame, color: 0xFFB03A, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(2.2); sp.position.z = 1.1; r.add(sp);
    r.visible = false; game.group.add(r); return r;
  };
  game.rocketPool = []; for (let i = 0; i < 20; i++) game.rocketPool.push({ mesh: rocketProto(), active: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), target: null, life: 0, dmg: 55, trailT: 0, speed: 112, decoy: null });
  // debris chunks
  const chunkGeos = [gBox(1.8, 0.22, 1.1), gBox(0.7, 0.5, 1.4), gWing(1.8, 1.5, 0.8, 0.4, 0.18, 1), gCylZ(0.32, 0.32, 1.3, 6), gFin(1.3, 1.1, 0.5, 0.35, 0.14)];
  const chunkMats = [MAT.steel, MAT.darkSteel, MAT.red, MAT.gold, MAT.teal, MAT.ivory];
  game.chunkPool = [];
  for (let i = 0; i < 46; i++) {
    const m = new THREE.Mesh(chunkGeos[i % chunkGeos.length], chunkMats[i % chunkMats.length]); m.visible = false; m.frustumCulled = false; game.group.add(m);
    game.chunkPool.push({ mesh: m, active: false });
  }
  // flame cones attached to player later
  game.arcs = [];
  game.harpoonProj = null;
  game.cableLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xD9A0FF, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  game.cableLine.frustumCulled = false; game.cableLine.visible = false; game.group.add(game.cableLine);
}

/* ---------------------------- PLAYER STATE ---------------------------- */
function createPlayer(planeId, startPos, heading) {
  const model = buildPlayerPlane(planeId);
  game.group.add(model.group);
  const def = PLANES[planeId];
  const p = {
    model, planeId, def, pos: model.group.position, quat: model.group.quaternion,
    speed: def.speed, targetSpeed: def.speed, armor: def.armor, maxArmor: def.armor, reserves: DIFFS[game.difficulty].reserves,
    alive: true, invuln: 1.2, respawnT: 0, pitchVel: 0, rollVel: 0, bank: 0, yawRate: 0,
    boost: 1, boosting: false, boostDelay: 0, rollT: 0, rollDir: 1, heat: 0, overheated: false, overheatT: 0,
    fireCd: 0, gunSide: -1, firing: false, specialCd: { rocket: 0, tesla: 0, flame: 0, harpoon: 0 },
    selectedSpecial: game.special, flameT: 0, harpoon: null, harpoonCdT: 0, shotIndex: 0, hitCounter: 0,
    inputs: { x: 0, y: 0, boost: false, roll: 0, fire: false, special: false, pursuit: false },
    pursuit: { active: false, t: 0, cd: 0 }, weaponHeatFlash: 0, hitFlash: 0, lowArmorBeep: 0,
    deathT: 0, engineSmokeT: 0, trailT: 0
  };
  p.pos.copy(startPos); quatLookDir(p.quat, p.pos, heading || new THREE.Vector3(0, 0, -1));
  if (heading) { /* ensure level */ }
  p.quat.setFromRotationMatrix(_m1.lookAt(p.pos, _v1.copy(p.pos).add(heading || new THREE.Vector3(0, 0, -1)), UP));
  // flame cones
  p.flameGroup = new THREE.Group(); p.flameGroup.visible = false; model.group.add(p.flameGroup);
  const cg = new THREE.ConeGeometry(27, 92, 12, 1, true); cg.rotateX(Math.PI / 2); cg.translate(0, 0, -49);
  const cg2 = new THREE.ConeGeometry(16, 74, 10, 1, true); cg2.rotateX(Math.PI / 2); cg2.translate(0, 0, -40);
  p.flameOuter = P(p.flameGroup, cg, new THREE.MeshBasicMaterial({ color: 0xFF6A1A, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, -0.1, -3.0);
  p.flameInner = P(p.flameGroup, cg2, new THREE.MeshBasicMaterial({ color: 0xFFD45A, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, -0.1, -3.0);
  initPlayerHelpers(p);
  game.player = p;
  game.camInit = false;
  return p;
}

function updatePlayerVisual(dt, t) {
  const p = game.player; if (!p) return;
  const model = p.model; if (!model || !model.group.parent) return;
  const def = p.def, inp = p.inputs;
  // props spin
  const spin = (def.id === 'yellowjacket' ? 34 : def.id === 'tusk' ? 26 : 30) + p.speed * 0.22 + (p.boosting ? 12 : 0);
  for (const pr of model.props) pr.rotation.z += spin * dt * (pr.userData.spinDir || 1);
  if (model.gatling) model.gatling.rotation.z += (p.firing ? 32 : 0) * dt;
  // prop disc opacity
  for (const d of model.spinDiscs) if (d && d.material) d.material.opacity = 0.07 + clamp01(p.speed / 110) * 0.07;
  // control surfaces
  for (const el of model.elevators) el.grp.rotation.x = clamp(p.pitchVel * 0.38, -0.42, 0.42);
  if (model.rudder) model.rudder.rotation.y = clamp(-p.rollVel * 0.18, -0.45, 0.45);
  for (const a of model.ailerons) a.grp.rotation.x = clamp(-p.rollVel * 0.22 * (a.side || 1), -0.4, 0.4);
  // gun recoil recovery
  for (const g of model.guns) {
    if (g.recoil > 0) { g.recoil = Math.max(0, g.recoil - dt * 7); }
    g.grp.position.z = g.restZ + g.recoil * 0.22;
  }
  updateMuzzles(model.muzzles, dt);
  animateOrc(model.pilot, dt, t, p.boosting ? 1.2 : 0.45);
  // nav lights blink
  const blink = (Math.sin(t * 5) > 0.4) ? 1 : 0.35;
  for (const l of model.navLights) l.material.color.multiplyScalar(1); // keep
  // exhaust smoke puffs
  p.trailT -= dt;
  if (p.trailT <= 0 && p.alive && game.mode === 'playing') {
    p.trailT = p.boosting ? 0.045 : 0.11;
    if (model.exhausts.length) {
      model.exhausts[0].getWorldPosition(_v1);
      fxSmokePuff(_v1, _v2.set(0, 0, 0), p.boosting ? 1.0 : 0.65, 0.42, 0.45);
      if (p.boosting) fxSparks(_v1, 1, [1, 0.65, 0.25], 8, 0.4);
    }
  }
  // engine damage smoke when armor low
  if (p.alive && p.armor < p.maxArmor * 0.3) {
    p.engineSmokeT -= dt;
    if (p.engineSmokeT <= 0) { p.engineSmokeT = 0.08; model.group.getWorldPosition(_v1); _v1.y += 0.6; fxSmokePuff(_v1, _v2.set(0, 0, 0), 1.6, 0.16, 0.9); }
  }
  // flame visual
  if (p.flameGroup) {
    p.flameGroup.visible = p.flameT > 0;
    if (p.flameT > 0) {
      const k = 0.85 + Math.sin(t * 40) * 0.12;
      p.flameGroup.scale.set(k, k, 0.9 + Math.random() * 0.25);
      p.flameGroup.rotation.z = Math.sin(t * 27) * 0.06;
      // flame particles from nose
      model.group.localToWorld(_v1.set(rand(-1.2, 1.2), -0.1, -4.2));
      model.group.getWorldQuaternion(_q1);
      _v2.set(rand(-0.24, 0.24), rand(-0.16, 0.16), -1).normalize().applyQuaternion(_q1);
      FX.add.spawn({ x: _v1.x, y: _v1.y, z: _v1.z, vx: _v2.x * rand(55, 85) + p.velX(), vy: _v2.y * rand(55, 85), vz: _v2.z * rand(55, 85) + p.velZ(), life: rand(0.25, 0.5), size: rand(2.5, 4.5), sizeEnd: rand(6, 10), color: [1, 0.82, 0.3], colorEnd: [1, 0.18, 0.03], drag: 1.8, alpha: 0.85 });
    }
  }
}
/* convenience velocity getters for particle emission */
function initPlayerHelpers(p) {
  p.velX = () => _v5.set(0, 0, -1).applyQuaternion(p.quat).x * p.speed;
  p.velZ = () => _v5.set(0, 0, -1).applyQuaternion(p.quat).z * p.speed;
}

/* ---------------------------- SCORE / COMBO ---------------------------- */
function addCombo(n) {
  game.combo.pts = Math.min(80, game.combo.pts + n); game.combo.timer = 2.6;
  game.combo.mult = Math.min(5, 1 + game.combo.pts * 0.1);
}
function addScore(base, useCombo = true) {
  const s = Math.round(base * (useCombo ? game.combo.mult : 1));
  game.score += s; return s;
}
function resetCombo() { game.combo.pts = 0; game.combo.timer = 0; game.combo.mult = 1; }

function addWord(worldPos, text, color = '#FFBF20', big = false) {
  game.words.push({ pos: worldPos.clone(), text, color, big, life: 0.9, maxLife: 0.9, id: Math.random().toString(36).slice(2) });
}

/* ---------------------------- PLAYER FLIGHT ---------------------------- */
function updatePlayer(dt) {
  const p = game.player; if (!p) return;
  const def = p.def;
  const inp = p.inputs;
  if (!p.alive) {
    p.deathT += dt; p.respawnT -= dt;
    if (p.respawnT <= 0) {
      if (p.reserves >= 0 && p.pendingRespawn) { p.pendingRespawn = false; respawnPlayer(); }
    }
    return;
  }
  p.invuln = Math.max(0, p.invuln - dt);
  // pursuit autopilot
  let sx = inp.x, sy = inp.y;
  let pursuitActive = p.pursuit.active;
  if (pursuitActive) {
    const res = computePursuitInputs();
    sx = res.x; sy = res.y;
    if (DIFFS[game.difficulty].pursuit !== Infinity) {
      p.pursuit.t -= dt;
      if (p.pursuit.t <= 0) endPursuit();
    } else if (!game.target || !game.target.alive) endPursuit();
  } else if (p.pursuit.cd > 0) p.pursuit.cd = Math.max(0, p.pursuit.cd - dt);

  // orientation vectors
  const fwd = _v1.set(0, 0, -1).applyQuaternion(p.quat);
  const right = _v2.set(1, 0, 0).applyQuaternion(p.quat);
  const up = _v3.set(0, 1, 0).applyQuaternion(p.quat);
  const bankRight = Math.atan2(-right.y, Math.max(0.0001, Math.abs(up.y) < 0.05 ? 0.05 : up.y));
  p.bank = bankRight;
  const speedNorm = clamp01((p.speed - def.speed * 0.6) / (def.boostSpeed - def.speed * 0.6));

  // roll (explicit barrel roll)
  if (p.rollT > 0) {
    p.rollT -= dt;
    const rr = def.rollRate * (hasPerk('gyro') ? 1.35 : 1);
    _q1.setFromAxisAngle(ZAX, -rr * p.rollDir * dt); p.quat.multiply(_q1);
    p.rollVel = 0;
  } else {
    // bank toward desired bank angle (right positive), gentle auto-level when hands off
    const maxBank = 1.02;
    const desiredBank = clamp(sx, -1, 1) * maxBank;
    let diff = desiredBank - bankRight;
    // handle wrap-around near inverted
    while (diff > Math.PI) diff -= TAU; while (diff < -Math.PI) diff += TAU;
    if (up.y < 0) diff = (bankRight > 0 ? 1 : -1) * 2.6; // roll upright quickly when inverted
    const targetRollVel = clamp(diff * 4.6, -4.6, 4.6);
    p.rollVel = damp(p.rollVel, targetRollVel, 8.5, dt);
    _q1.setFromAxisAngle(ZAX, -p.rollVel * dt); p.quat.multiply(_q1);
  }
  // pitch
  const pitchTarget = clamp(sy, -1, 1) * def.pitchRate * (0.9 + speedNorm * 0.22);
  p.pitchVel = damp(p.pitchVel, pitchTarget, 6.5, dt);
  _q1.setFromAxisAngle(new THREE.Vector3(1, 0, 0), p.pitchVel * dt); p.quat.multiply(_q1);
  // turn from bank + small direct yaw
  const bankNow = Math.atan2(-right.y, Math.max(0.0001, Math.abs(up.y) < 0.05 ? 0.05 : up.y));
  const turn = Math.sin(bankNow) * def.turn * (0.9 + speedNorm * 0.18) + clamp(sx, -1, 1) * 0.22;
  p.yawRate = damp(p.yawRate, turn, 7, dt);
  _q1.setFromAxisAngle(UP, -p.yawRate * dt); p.quat.premultiply(_q1);
  p.quat.normalize();

  // speed & boost
  const wantBoost = inp.boost && p.boost > 0.02 && !p.boostLock;
  if (wantBoost) {
    p.boost = Math.max(0, p.boost - dt * 0.30);
    p.boostDelay = 0.55; p.boostLock = p.boost <= 0.001;
  } else {
    p.boostDelay = Math.max(0, p.boostDelay - dt);
    if (p.boostDelay <= 0) p.boost = Math.min(1, p.boost + dt * 0.105 * (hasPerk('turbo') ? 1.6 : 1));
    if (p.boost > 0.1) p.boostLock = false;
  }
  p.boosting = wantBoost;
  const dmgPenalty = p.armor < p.maxArmor * 0.3 ? 0.9 : 1;
  const targetSpeed = (wantBoost ? def.boostSpeed : def.speed) * dmgPenalty;
  p.speed = damp(p.speed, targetSpeed, def.accel, dt);

  // integrate position
  fwd.set(0, 0, -1).applyQuaternion(p.quat);
  p.pos.addScaledVector(fwd, p.speed * dt);

  // altitude & bounds
  const R = game.mission ? game.mission.worldRadius : 700;
  const rad = Math.hypot(p.pos.x, p.pos.z);
  if (p.pos.y > 250) { p.pos.y = 250; if (fwd.y > 0) { _q1.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.8 * dt); p.quat.multiply(_q1); } }
  if (p.pos.y < 2.0) { crashPlayer('sea'); return; }
  if (rad > R) {
    const k = clamp01((rad - R) / 140);
    // gentle turn back toward centre
    const toC = _v4.set(-p.pos.x, 0, -p.pos.z).normalize();
    const crossY = fwd.x * toC.z - fwd.z * toC.x;
    _q1.setFromAxisAngle(UP, clamp(crossY, -1, 1) * 1.2 * k * dt); p.quat.premultiply(_q1);
    if (rad > R + 160) applyPlayerDamage(20 * dt, 'bounds');
  }
  if (p.pos.y < 14 && !p.pursuit.active) {
    // strong hint / auto pull-up below 14m
    _q1.setFromAxisAngle(new THREE.Vector3(1, 0, 0), 1.1 * dt); p.quat.multiply(_q1);
    setWarning('PULL UP!', 0.3);
  }
  // structure & collider crashes
  if (p.invuln <= 0) {
    for (const c of env.colliders) {
      if (c.disabled) continue;
      const dx = p.pos.x - c.pos.x, dy = p.pos.y - c.pos.y, dz = p.pos.z - c.pos.z;
      const rr = c.r + 2.2;
      if (dx * dx + dy * dy + dz * dz < rr * rr) { crashPlayer('collision', c.pos); return; }
    }
    if (game.mission && game.mission.dreadjaw && game.mission.dreadjaw.alive) {
      const dj = game.mission.dreadjaw; const dsc = dj.scale || 1;
      for (const off of [0, -14, 14]) {
        _v4.set(0, 0, off * dsc).applyQuaternion(dj.group.quaternion).add(dj.pos);
        if (_v4.distanceToSquared(p.pos) < (12.5 * dsc + 2.2) * (12.5 * dsc + 2.2)) { crashPlayer('collision', _v4); return; }
      }
    }
    // plane vs plane collisions
    for (const e of game.enemies) {
      if (!e.alive) continue;
      const rr = 2.1 + e.radius * 0.58;
      if (p.pos.distanceToSquared(e.pos) < rr * rr) {
        if (e.kind === 'rammer' || e.kind === 'bomber' || e.isAce) {
          crashPlayer('ram', e.pos);
          destroyEnemy(e, 'collision', { pos: e.pos.clone() });
          return;
        } else {
          // glancing mid-air collision: both damaged, enemy destroyed
          destroyEnemy(e, 'collision', { pos: e.pos.clone() });
          applyPlayerDamage(22 * DIFFS[game.difficulty].pressure, 'collision');
          p.speed *= 0.82; addWord(p.pos, 'KRUNCH!', '#FFBF20');
          if (!p.alive) return;
        }
      }
    }
  }

  // heat & cooldowns
  if (p.overheated) {
    p.overheatT -= dt; p.heat = Math.max(0, p.heat - dt * 26);
    if (p.overheatT <= 0 && p.heat <= 42) p.overheated = false;
  } else if (!p.firing) {
    const cool = def.coolRate * (game.mods.t2 === 'frost' ? 1.3 : 1);
    p.heat = Math.max(0, p.heat - dt * cool);
  }
  for (const k of SPECIAL_ORDER) p.specialCd[k] = Math.max(0, p.specialCd[k] - dt);
  if (p.flameT > 0) {
    p.flameT -= dt; updateFlameDamage(dt);
    if (p.flameT <= 0) { AudioEng.setEngine({ ...engineState(), flame: false }); if (game.player) game.player._flameOn = false; }
  }
  if (p.harpoon) updateHarpoon(dt);
  // firing
  p.fireCd -= dt;
  if (p.firing && !p.overheated && p.fireCd <= 0) firePlayerGuns();
  // engine audio / visual flags
  if (p.lowArmorBeep > 0) p.lowArmorBeep -= dt;
}

function endPursuit() {
  const p = game.player; if (!p) return;
  if (p.pursuit.active) {
    p.pursuit.active = false; p.pursuit.t = 0; p.pursuit.cd = DIFFS[game.difficulty].recovery;
    p.inputs.pursuit = false;
  }
}
function togglePursuit() {
  const p = game.player; if (!p || !p.alive || game.mode !== 'playing') return;
  if (p.pursuit.active) { endPursuit(); return; }
  if (p.pursuit.cd > 0) { setWarning('PURSUIT RECOVERING', 0.8); AudioEng.warningBeep(); return; }
  if (!game.target || !game.target.alive) { setWarning('NO TARGET FOR PURSUIT', 0.8); return; }
  p.pursuit.active = true; p.pursuit.t = DIFFS[game.difficulty].pursuit; p.inputs.pursuit = true;
  AudioEng.uiConfirm();
  if (p.pursuit.t === Infinity) toast('PURSUIT ENGAGED — CONTINUOUS ASSIST', 'PURSUIT', 'ROOKIE ASSIST', 2.2, 'teal');
}
function computePursuitInputs() {
  const p = game.player, tgt = game.target;
  if (!tgt || !tgt.alive) return { x: 0, y: 0 };
  // aim at a lead point
  const dist = p.pos.distanceTo(tgt.pos);
  const lead = clamp(dist / 520, 0, 0.8);
  _v4.copy(tgt.pos).addScaledVector(tgt.vel || _v5.set(0, 0, 0), lead).sub(p.pos).normalize();
  // local components
  _q1.copy(p.quat).invert(); _v4.applyQuaternion(_q1);
  // if target behind, roll and pull
  let x = clamp(_v4.x * 2.8, -1, 1);
  let y = clamp(_v4.y * 2.6 + (dist < 40 ? -0.5 : 0), -1, 1);
  if (_v4.z > 0) { x = (_v4.x >= 0 ? 1 : -1); y = 0.55; }
  // simple ground avoidance
  if (p.pos.y < 32) y = Math.max(y, 0.9);
  return { x, y };
}

function applyPlayerDamage(amount, source, hitPos) {
  const p = game.player; if (!p || !p.alive || game.mode !== 'playing') return;
  if (p.invuln > 0) return;
  if (amount <= 0) return;
  p.armor -= amount; game.damageFlash = Math.min(1, game.damageFlash + clamp(amount / 22, 0.25, 0.9));
  game.shake = Math.min(1.3, game.shake + clamp(amount / 38, 0.06, 0.5));
  if (p.armor <= p.maxArmor * 0.3 && p.lowArmorBeep <= 0) { p.lowArmorBeep = 2.2; AudioEng.warningBeep(); }
  if (hitPos) fxSparks(hitPos, 4, [1, 0.7, 0.3], 16);
  if (p.armor <= 0) { p.armor = 0; crashPlayer(source || 'damage'); }
}

function crashPlayer(cause, hitPos) {
  const p = game.player; if (!p || !p.alive) return;
  p.alive = false; p.firing = false; p.boosting = false; p.flameT = 0; p.harpoon = null; p.pursuit.active = false;
  if (game.mission) game.mission.aircraftLost = true;
  AudioEng.breakApart(0); AudioEng.explosion(1.5, 0, 1);
  const pos = p.pos.clone();
  fxExplosion(pos, 1.5);
  addWord(pos, cause === 'sea' ? 'SPLASH!' : 'KA-BOOM!', '#FFBF18', true);
  if (cause === 'sea' && pos.y < 8) fxSplash(pos, 1.6);
  // detach actual parts as debris
  const m = p.model;
  for (const key of ['wingL', 'wingR']) if (m.parts[key]) detachPart(m.parts[key], pos, 14, 1.3);
  if (m.rudder) detachPart(m.rudder, pos, 10, 1.2);
  if (m.prop) detachPart(m.prop, pos, 8, 1.4);
  for (let i = 0; i < 5; i++) spawnChunk(pos, 16, 1.2, true);
  m.group.visible = false;
  game.shake = 1.4; resetCombo();
  p.deathT = 0;
  if (p.reserves > 0) {
    p.reserves--; p.pendingRespawn = true; p.respawnT = 2.3;
    toast('AIRCRAFT LOST — RESERVE LAUNCHING', 'RESERVE', 'SPARE AIRFRAME INBOUND', 2.2, 'red');
  } else {
    p.pendingRespawn = false; p.respawnT = 999;
    game.transitionT = 1.6; game.pendingResult = { win: false, reason: cause === 'sea' ? 'Downed in Brass Bay' : 'All aircraft lost' };
  }
}

function respawnPlayer() {
  const p = game.player; if (!p) return;
  const old = p.model; if (old && old.group.parent) game.group.remove(old.group);
  const start = _v1.copy(p.pos); start.y = Math.max(58, 62); start.z = clamp(p.pos.z + 60, -300, 300); start.x = clamp(p.pos.x * 0.4, -80, 80);
  if (start.z > 240) start.z = 240;
  const model = buildPlayerPlane(p.planeId); game.group.add(model.group);
  p.model = model; p.pos = model.group.position; p.quat = model.group.quaternion;
  p.pos.copy(start); quatLookDir(p.quat, p.pos, new THREE.Vector3(0, 0, -1));
  p.alive = true; p.armor = p.maxArmor; p.invuln = 2.8; p.heat = 0; p.overheated = false; p.boost = 1; p.boostLock = false;
  p.speed = p.def.speed; p.rollT = 0; p.rollVel = 0; p.pitchVel = 0; p.flameT = 0; p.harpoon = null; p.pursuit.active = false; p.pursuit.cd = 0;
  p.deathT = 0; game.camInit = false;
  // rebuild flame group references on new model
  p.flameGroup = new THREE.Group(); p.flameGroup.visible = false; model.group.add(p.flameGroup);
  p.flameGroup.add(p.flameOuter); p.flameGroup.add(p.flameInner);
  p.flameOuter.position.set(0, -0.1, -3.0); p.flameInner.position.set(0, -0.1, -3.0);
  game.cableLine.visible = false;
  AudioEng.upgradeChime();
}

/* ---------------------------- GUNS ---------------------------- */
function currentGunStats() {
  const p = game.player, def = p.def, t1 = MODS_T1[game.mods.t1] || MODS_T1.none, t2 = game.mods.t2;
  const pellets = t1.pellets || 1;
  const rate = def.fireRate * (t1.rate || 1);
  const dmg = def.dmg * (t1.dmg || 1);
  const heat = def.heatPerShot * (t1.heat || 1) * (t2 === 'frost' ? 0.6 : 1);
  const spread = def.spread * (t1.spread || 1);
  return { pellets, rate, dmg, heat, spread, recoil: def.recoil * (t1.recoil || 1) };
}

function aimPointForTarget(from, target) {
  // returns normalized aim direction toward lead point
  if (target && target.alive) {
    const dist = from.distanceTo(target.pos);
    const lead = clamp(dist / P_BULLET_SPEED, 0, 1.1);
    _v3.copy(target.pos).addScaledVector(target.vel || _v5.set(0, 0, 0), lead).sub(from).normalize();
    return _v3;
  }
  return _v3.set(0, 0, -1).applyQuaternion(game.player.quat);
}

function firePlayerGuns() {
  const p = game.player, model = p.model, def = p.def, st = currentGunStats();
  const t1 = game.mods.t1, t2 = game.mods.t2;
  p.firing = true;
  p.fireCd = 1 / st.rate;
  p.shotIndex++;
  model.group.updateMatrixWorld(true);
  // choose gun(s)
  let muzzlesToFire;
  if (def.id === 'yellowjacket') { muzzlesToFire = [model.muzzles[0]]; }
  else { p.gunSide = -p.gunSide; muzzlesToFire = [model.muzzles[p.gunSide < 0 ? 0 : 1]]; }
  const aimBase = aimPointForTarget(p.pos, (game.target && game.target.alive && p.pos.distanceTo(game.target.pos) < 700) ? game.target : null);
  const gunIdx = def.id === 'yellowjacket' ? 0 : (p.gunSide < 0 ? 0 : 1);
  const gun = model.guns[gunIdx];
  for (const mz of muzzlesToFire) {
    const mpos = mz.obj.getWorldPosition(new THREE.Vector3());
    for (let pi = 0; pi < st.pellets; pi++) {
      _v4.copy(aimBase);
      const sp = st.spread * (pi === 0 && st.pellets === 1 ? 1 : 1.0);
      _v4.x += rand(-sp, sp) + (st.pellets > 1 ? (pi - (st.pellets - 1) / 2) * st.spread * 0.9 : 0);
      _v4.y += rand(-sp, sp); _v4.z += rand(-sp, sp);
      _v4.normalize();
      const blast = t2 === 'blast' && ((p.shotIndex + pi) % 4 === 0);
      spawnPBullet(mpos, _v4, st.dmg * (blast ? 1.2 : 1), {
        heavy: t1 === 'heavy', belt: t1 === 'belt', scatter: t1 === 'scatter', arc: t2 === 'arc', blast, frost: t2 === 'frost', blastChecked: false
      });
    }
    flashMuzzle(mz, (t1 === 'heavy' ? 1.35 : 1) * (def.id === 'tusk' ? 1.1 : def.id === 'yellowjacket' ? 0.95 : 1));
    if (model.exhausts.length) fxMuzzleSmoke(mpos, null);
  }
  if (gun) gun.recoil = Math.min(1.4, gun.recoil + st.recoil * 0.45);
  p.heat += st.heat; game.shots += st.pellets;
  game.shake = Math.min(1.2, game.shake + st.recoil * 0.055);
  if (p.heat >= 100) {
    p.heat = 100; p.overheated = true; p.overheatT = 1.25;
    setWarning('GUNS OVERHEATED', 1.1); AudioEng.overheat();
  }
  AudioEng.playGun(def.id, { take: AudioEng.nextTake(def.id), pan: def.id === 'yellowjacket' ? 0 : (p.gunSide < 0 ? -0.42 : 0.42), mods: game.mods });
}

function getPBullet() {
  for (let i = 0; i < game.pbullets.length; i++) { const b = game.pbullets[i]; if (!b.active) return b; }
  return null;
}
function spawnPBullet(pos, dir, dmg, flags) {
  const b = getPBullet(); if (!b) return;
  const p = game.player, def = p.def;
  b.active = true; b.pos.copy(pos); b.prev.copy(pos);
  b.vel.copy(dir).multiplyScalar(P_BULLET_SPEED).addScaledVector(_v1.set(0, 0, -1).applyQuaternion(p.quat), p.speed * 0.5);
  b.life = 1.15; b.dmg = dmg; b.flags = flags; b.radius = 0.3;
  const thick = (def.id === 'tusk' ? 1.55 : def.id === 'yellowjacket' ? 0.8 : 1.1) * (flags.heavy ? 1.55 : 1) * (flags.blast ? 1.3 : 1);
  b.mesh.material = flags.frost ? game.tracerMats.cyan : flags.blast ? game.tracerMats.orange : flags.heavy ? game.tracerMats.redBig : game.tracerMats.gold;
  b.mesh.visible = true; b.mesh.position.copy(pos); b.mesh.lookAt(_v2.copy(pos).add(b.vel));
  b.mesh.scale.set(thick, thick, 4.2 + (flags.heavy ? 2.2 : 0) + (def.id === 'tusk' ? 1.8 : 0));
}

function spawnEBullet(pos, dir, speed, dmg, type = 'bullet', opts = {}) {
  let b = null;
  for (const bb of game.ebullets) if (!bb.active) { b = bb; break; }
  if (!b) return null;
  b.active = true; b.pos.copy(pos); b.prev.copy(pos); b.vel.copy(dir).multiplyScalar(speed); b.life = opts.life || 2.6; b.dmg = dmg; b.type = type; b.fuse = opts.fuse || 0; b.grazed = false; b.owner = opts.owner || null;
  b.mesh.material = type === 'flak' ? game.tracerMats.flak : game.tracerMats.enemy;
  const s = type === 'flak' ? 1.5 : 1.0;
  b.mesh.visible = true; b.mesh.position.copy(pos); b.mesh.lookAt(_v2.copy(pos).add(b.vel)); b.mesh.scale.set(s, s, type === 'flak' ? 3.2 : 4.4);
  return b;
}

function damageEnemy(e, dmg, zone, flags, hitPos) {
  if (!e.alive) return;
  const p = game.player;
  // ace shield
  if (e.isAce && e.shielded) {
    AudioEng.shieldHit(audioPan(hitPos, p.pos, playerRight()));
    fxSparks(hitPos, 5, [0.45, 0.9, 1], 18);
    addWord(hitPos, 'SHIELDED', '#5BE7FF');
    return;
  }
  e.hp -= dmg; e.lastHitT = 0.6;
  if (zone) {
    zone.hp -= dmg;
    if (zone.hp <= 0 && !zone.destroyed) {
      zone.destroyed = true;
      breakZone(e, zone, hitPos);
      if (!e.alive) return;
    }
  }
  // combo / accuracy
  game.hits++; addCombo(1);
  game.combo.timer = 2.6;
  // arc rounds every 5th hit
  if (flags && flags.arc) {
    p.hitCounter++;
    if (p.hitCounter % 5 === 0) {
      // chain to nearest other enemy
      let best = null, bd = 62 * 62;
      for (const o of game.enemies) { if (!o.alive || o === e) continue; const d = o.pos.distanceToSquared(e.pos); if (d < bd) { bd = d; best = o; } }
      if (best) {
        addArc(hitPos, best.pos, 0x8FF6FF, 0.22, 9);
        AudioEng.teslaZap(audioPan(best.pos, p.pos, playerRight()), 0);
        damageEnemy(best, dmg * 0.35, null, null, best.pos.clone());
        fxSparks(best.pos, 6, [0.5, 0.92, 1], 22);
        addWord(best.pos, 'ARC!', '#8FF6FF');
      }
    }
  }
  if (e.hp <= 0) { destroyEnemy(e, 'gun', { pos: hitPos.clone(), flags }); return; }
  fxSparks(hitPos, 3, flags && flags.frost ? [0.6, 0.95, 1] : [1, 0.78, 0.35], 15);
  AudioEng.hitTick(audioPan(hitPos, p.pos, playerRight()));
}

function breakZone(e, zone, hitPos) {
  const p = game.player;
  const part = e.model && e.model.parts ? e.model.parts[zone.part] : null;
  if (part) detachPart(part, hitPos || e.pos, 10, 1.0);
  if (zone.name === 'wingL' || zone.name === 'wingR') { e.damagedWing = (e.damagedWing || 0) + 1; }
  else if (zone.name === 'tail') e.damagedTail = true;
  else if (zone.name === 'engine') { e.damagedEngine = true; }
  AudioEng.breakApart(audioPan(e.pos, p.pos, playerRight()));
  fxSparks(hitPos || e.pos, 12, [1, 0.75, 0.3], 24);
  addWord(hitPos || e.pos, zone.name === 'engine' ? 'SMOKE!' : 'TEAR!', '#FFBF20');
  // apply handling penalties
  if (e.damagedWing) { e.speed *= 0.94; e.turnPenalty = 1 - Math.min(0.35, 0.18 * e.damagedWing); }
  if (e.damagedEngine) { e.baseSpeed *= 0.86; e.smokeTrail = true; }
  if (e.damagedTail) e.turnPenalty = (e.turnPenalty || 1) * 0.85;
}

function destroyEnemy(e, cause, info = {}) {
  if (!e.alive) return;
  e.alive = false;
  const pos = (info.pos || e.pos).clone();
  const p = game.player;
  const pan = p ? audioPan(pos, p.pos, playerRight()) : 0, vol = p ? audioVol(pos, p.pos, 180) : 1;
  const scale = e.kind === 'bomber' ? 1.45 : e.isAce ? 1.6 : e.kind === 'rammer' ? 1.15 : 1.0;
  // detach real model parts with inherited velocity
  const model = e.model;
  if (model && model.parts) {
    const keys = Object.keys(model.parts);
    for (const k of keys) if (model.parts[k]) detachPart(model.parts[k], pos, 15 + e.speed * 0.12, scale);
    if (model.props) for (const pr of model.props) detachPart(pr, pos, 10, scale * 0.8);
  }
  fxExplosion(pos, scale);
  AudioEng.explosion(scale, pan, vol);
  if (e.kind === 'rammer') addWord(pos, pick(['KRUNCH!', 'CLANG!', 'KA-BOOM!']), '#FFBF20', true);
  else addWord(pos, pick(['KA-BOOM!', 'POW!', 'BLAM!', 'KRAK!']), e.isAce ? '#FFBF20' : '#FFF1D1', e.isAce || e.kind === 'bomber');
  if (model && model.group.parent) model.group.parent.remove(model.group);
  game.shake = Math.min(1.5, game.shake + (p ? clamp(1 - pos.distanceTo(p.pos) / 160, 0.1, 0.8) * scale : 0.2));
  // scoring & combo
  if (cause !== 'selfcrash' && cause !== 'collision') {
    addCombo(6);
    const s = addScore(e.score || 100);
    if (p) game.hits += 0; // kills counted separately
  }
  game.kills++;
  game.hitMarkerT = 0.18; game.hitMarkerKill = true;
  if (game.mission && game.mission.onEnemyKilled) game.mission.onEnemyKilled(e, cause);
}

function spawnChunk(pos, speed = 14, scale = 1, burning = false) {
  let c = null;
  for (const ch of game.chunkPool) if (!ch.active) { c = ch; break; }
  if (!c) return;
  c.active = true; c.mesh.visible = true; c.mesh.position.copy(pos);
  c.mesh.position.x += rand(-2, 2); c.mesh.position.y += rand(-1.5, 1.5); c.mesh.position.z += rand(-2, 2);
  c.mesh.scale.setScalar(scale * rand(0.7, 1.4));
  c.mesh.rotation.set(rand(TAU), rand(TAU), rand(TAU));
  game.debris.push({ mesh: c.mesh, pool: true, vel: new THREE.Vector3(rand(-1, 1) * speed, rand(-0.2, 1) * speed * 0.8, rand(-1, 1) * speed), angVel: new THREE.Vector3(rand(-5, 5), rand(-5, 5), rand(-5, 5)), life: rand(2.2, 4.5), grav: 13, drag: 0.25, smoke: burning, burning, smokeT: 0, splash: true });
}

/* detach a real model part into world space as physical debris */
function detachPart(mesh, originPos, speed, scale = 1) {
  if (!mesh || !mesh.parent) return;
  mesh.updateWorldMatrix(true, false);
  const wp = new THREE.Vector3(), wq = new THREE.Quaternion(), ws = new THREE.Vector3();
  mesh.matrixWorld.decompose(wp, wq, ws);
  mesh.parent.remove(mesh);
  mesh.position.copy(wp); mesh.quaternion.copy(wq); mesh.scale.copy(ws);
  game.group.add(mesh);
  const p = game.player;
  const baseVel = p ? _v1.set(0, 0, -1).applyQuaternion(p.quat).multiplyScalar(p.speed * 0.35) : _v1.set(0, 0, 0);
  game.debris.push({
    mesh, pool: false, vel: new THREE.Vector3(baseVel.x + rand(-1, 1) * speed, baseVel.y + rand(0.1, 0.9) * speed, baseVel.z + rand(-1, 1) * speed),
    angVel: new THREE.Vector3(rand(-4, 4) * scale, rand(-4, 4) * scale, rand(-5, 5) * scale), life: rand(4.5, 7), grav: 12.5, drag: 0.18, smoke: true, burning: true, smokeT: 0, splash: true, big: true, scale
  });
}

function updateDebris(dt) {
  for (let i = game.debris.length - 1; i >= 0; i--) {
    const d = game.debris[i]; const m = d.mesh;
    d.life -= dt;
    d.vel.y -= d.grav * dt;
    if (d.drag) { const f = Math.max(0, 1 - d.drag * dt); d.vel.multiplyScalar(f); }
    m.position.addScaledVector(d.vel, dt);
    _q1.setFromEuler(_e1.set(d.angVel.x * dt, d.angVel.y * dt, d.angVel.z * dt)); m.quaternion.multiply(_q1);
    d.smokeT -= dt;
    if (d.smoke && d.smokeT <= 0) {
      d.smokeT = d.pool ? 0.09 : 0.055;
      fxSmokeTrail(m.position, d.big ? 2.2 : 1.3, d.burning ? 0.18 : 0.3);
      if (d.burning && Math.random() < 0.55) FX.add.spawn({ x: m.position.x + rand(-1, 1), y: m.position.y + rand(-1, 1), z: m.position.z + rand(-1, 1), vx: d.vel.x * 0.4 + rand(-2, 2), vy: rand(1, 5), vz: d.vel.z * 0.4 + rand(-2, 2), life: rand(0.25, 0.5), size: rand(2.5, 5) * (d.big ? 1.4 : 1), sizeEnd: 0.8, color: [1, 0.65, 0.2], colorEnd: [1, 0.15, 0.03], drag: 1, alpha: 0.85 });
    }
    if (m.position.y < 1.0) {
      if (d.splash) { fxSplash(m.position, d.big ? 1.2 : 0.8); if (d.big) AudioEng.explosion(0.8, audioPan(m.position, game.player ? game.player.pos : null, playerRight()), 0.4); }
      d.life = 0;
    }
    if (d.life <= 0) {
      if (d.pool) { d.mesh.visible = false; } else if (m.parent) m.parent.remove(m);
      game.debris.splice(i, 1);
    }
  }
}

/* ---------------------------- ARCS / COMBO / WORDS ---------------------------- */
function addArc(a, b, color = 0x8FF6FF, life = 0.24, segs = 7, jitter = 2.2) {
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    _v1.lerpVectors(a, b, t);
    if (i > 0 && i < segs) { _v1.x += rand(-jitter, jitter); _v1.y += rand(-jitter, jitter); _v1.z += rand(-jitter, jitter); }
    pts.push(_v1.clone());
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
  const line = new THREE.Line(geo, mat); line.frustumCulled = false; line.renderOrder = 6; game.group.add(line);
  game.arcs.push({ line, life, maxLife: life });
  // glow sprites at endpoints
  const cc = new THREE.Color(color);
  for (const pos of [a, b]) {
    FX.add.spawn({ x: pos.x, y: pos.y, z: pos.z, vx: 0, vy: 0, vz: 0, life: life * 1.4, size: 8, sizeEnd: 2, color: [cc.r, cc.g, cc.b], alpha: 0.9 });
  }
}
function updateArcs(dt) {
  for (let i = game.arcs.length - 1; i >= 0; i--) {
    const a = game.arcs[i]; a.life -= dt;
    a.line.material.opacity = clamp01(a.life / a.maxLife) * (0.65 + Math.random() * 0.35);
    if (a.life <= 0) { game.group.remove(a.line); a.line.geometry.dispose(); a.line.material.dispose(); game.arcs.splice(i, 1); }
  }
}

function updateWords(dt) {
  for (let i = game.words.length - 1; i >= 0; i--) {
    const w = game.words[i]; w.life -= dt; w.pos.y += dt * 3;
    if (w.life <= 0) game.words.splice(i, 1);
  }
}

/* =====================================================================
   06_game.js (part B) : projectiles, specials, enemy AI, structures
   ===================================================================== */
function playerRight() { const p = game.player; return _v5.set(1, 0, 0).applyQuaternion(p.quat); }
function engineState() {
  const p = game.player; if (!p) return { plane: 'jackal', speedNorm: 0, boosting: false, firing: false, active: false };
  const def = p.def;
  return { plane: p.planeId, speedNorm: clamp01((p.speed - def.speed * 0.6) / (def.boostSpeed - def.speed * 0.6)), boosting: p.boosting, firing: p.firing, active: p.alive && (game.mode === 'playing' || game.mode === 'countdown'), title: game.mode === 'title', gatSpin: p.firing ? 1 : 0, flame: p.flameT > 0 };
}

/* ---------------------------- SPECIAL WEAPON SELECTION ---------------------------- */
function selectSpecial(id, silent = false) {
  if (!SPECIALS[id]) return;
  game.special = id; if (game.player) game.player.selectedSpecial = id;
  if (!silent) { AudioEng.uiClick(); if (game.mode === 'playing') toast(SPECIALS[id].name + ' SELECTED', 'SPECIAL', SPECIALS[id].desc, 1.4, 'teal'); }
}
function cycleSpecial(dir) {
  const i = SPECIAL_ORDER.indexOf(game.player ? game.player.selectedSpecial : game.special);
  const n = (i + (dir > 0 ? 1 : -1) + SPECIAL_ORDER.length) % SPECIAL_ORDER.length;
  selectSpecial(SPECIAL_ORDER[n]);
}

function specialTarget(range, halfAngleDeg, opts = {}) {
  const p = game.player; const fwd = _v1.set(0, 0, -1).applyQuaternion(p.quat);
  const cosA = Math.cos((halfAngleDeg || 75) * DEG);
  const valid = (o) => {
    if (!o || !o.alive) return false;
    if (opts.enemyOnly && !o.isEnemy) return false;
    const dx = o.pos.x - p.pos.x, dy = o.pos.y - p.pos.y, dz = o.pos.z - p.pos.z;
    const d = Math.hypot(dx, dy, dz); if (d > range + (o.radius || 0)) return false;
    const dot = (dx * fwd.x + dy * fwd.y + dz * fwd.z) / (d || 1);
    return dot >= cosA;
  };
  if (game.target && valid(game.target)) return game.target;
  let best = null, bestScore = -1e9;
  const consider = (o) => {
    if (!valid(o)) return;
    _v2.copy(o.pos).sub(p.pos); const d = _v2.length(); _v2.normalize();
    const score = _v2.dot(fwd) * 2.2 - d / range;
    if (score > bestScore) { bestScore = score; best = o; }
  };
  for (const e of game.enemies) if (e.alive) consider(e);
  for (const s of game.structures) if (s.alive) consider(s);
  return best;
}

function fireSpecial() {
  const p = game.player; if (!p || !p.alive || game.mode !== 'playing') return;
  const id = p.selectedSpecial;
  if (p.specialCd[id] > 0.001) { setWarning(SPECIALS[id].short + ' RELOADING', 0.7); AudioEng.warningBeep(); return; }
  const reload = SPECIALS[id].reload * (hasPerk('rack') ? 0.78 : 1);
  p.model.group.updateMatrixWorld(true);
  if (id === 'rocket') {
    const tgt = specialTarget(SPECIALS.rocket.range, 72);
    if (!tgt) { setWarning('NO TARGET IN RANGE', 0.9); AudioEng.warningBeep(); return; }
    p.specialCd.rocket = reload;
    // choose targets: 3 at primary, 3 at nearest others
    const others = [];
    for (const e of game.enemies) if (e.alive && e !== tgt && e.pos.distanceTo(tgt.pos) < 160) others.push(e);
    others.sort((a, b) => a.pos.distanceTo(tgt.pos) - b.pos.distanceTo(tgt.pos));
    for (let i = 0; i < 6; i++) {
      const r = game.rocketPool.find(rr => !rr.active); if (!r) break;
      const hp = p.model.hardpoints[i % p.model.hardpoints.length] || p.model.group;
      r.active = true; r.mesh.visible = true; r.pos.copy(hp.getWorldPosition(new THREE.Vector3()));
      r.pos.y -= 0.4; r.pos.x += rand(-0.4, 0.4);
      r.vel.copy(_v1.set(rand(-1, 1) * 9, rand(2, 6), 0).applyQuaternion(p.quat)).addScaledVector(_v2.set(0, 0, -1).applyQuaternion(p.quat), p.speed + 12);
      r.target = (i < 3 || others.length === 0) ? tgt : others[(i - 3) % others.length];
      r.delay = i * 0.075; r.life = 6.5; r.dmg = 55; r.trailT = 0; r.speed = 114; r.decoy = null; r.exploded = false; r.launched = false;
      r.mesh.position.copy(r.pos); r.mesh.quaternion.copy(p.quat);
    }
    AudioEng.rocketLaunch(-0.3);
    toast('ROCKET SWARM AWAY', 'SIX GUNS', 'SIX GUIDED ROCKETS · RELOAD ' + reload.toFixed(1) + 's', 1.6, 'teal');
  } else if (id === 'tesla') {
    const tgt = specialTarget(SPECIALS.tesla.range, 78);
    if (!tgt) { setWarning('NO TARGET IN RANGE', 0.9); AudioEng.warningBeep(); return; }
    p.specialCd.tesla = reload;
    const hitList = [tgt]; let prev = tgt;
    for (let c = 0; c < 2; c++) {
      let best = null, bd = 58 * 58;
      for (const e of game.enemies) { if (!e.alive || hitList.includes(e)) continue; const d = e.pos.distanceToSquared(prev.pos); if (d < bd) { bd = d; best = e; } }
      if (!best) break; hitList.push(best); prev = best;
    }
    let from = p.pos.clone().addScaledVector(_v1.set(0, 0, -1).applyQuaternion(p.quat), 4);
    for (let i = 0; i < hitList.length; i++) {
      const t = hitList[i];
      addArc(from, t.pos, i === 0 ? 0x9FF7FF : 0x5BE7FF, 0.32, 9, 3.2);
      AudioEng.teslaZap(audioPan(t.pos, p.pos, playerRight()), i);
      if (t.isEnemy) {
        if (t.isAce && t.shielded) { fxSparks(t.pos, 10, [0.5, 0.9, 1], 24); addWord(t.pos, 'SHIELDED', '#5BE7FF'); }
        else {
          t.stunT = Math.max(t.stunT, i === 0 ? 2.6 : 2.0);
          fxSparks(t.pos, 12, [0.55, 0.92, 1], 28);
          damageEnemy(t, i === 0 ? 46 : 32, null, { tesla: true }, t.pos.clone());
          addWord(t.pos, i === 0 ? 'ZAP!' : 'ARC!', '#8FF6FF');
        }
      } else damageStructure(t, i === 0 ? 46 : 30, t.pos.clone(), {});
      from = t.pos.clone();
    }
    if (hitList.length > 1) toast('CHAIN LIGHTNING ×' + hitList.length, 'TESLA CANNON', 'STUNNED · RELOAD ' + reload.toFixed(1) + 's', 1.5, 'teal');
  } else if (id === 'flame') {
    p.specialCd.flame = reload + 1.2;
    p.flameT = 1.35; p._flameOn = true;
    AudioEng.flameStart(); AudioEng.setEngine({ ...engineState(), flame: true });
    if (!p._flameWarned || game.time - p._flameWarned > 5) { toast('FLAMETHROWER', 'BURN CONE', 'SHORT RANGE · 108 m · SETS TARGETS BURNING', 1.6, 'red'); p._flameWarned = game.time; }
  } else if (id === 'harpoon') {
    const tgt = specialTarget(SPECIALS.harpoon.range, 68);
    if (!tgt) { setWarning('NO TARGET IN RANGE', 0.9); AudioEng.warningBeep(); return; }
    if (tgt.isStructure) { setWarning('TOO HEAVY FOR HARPOON', 1.0); AudioEng.warningBeep(); return; }
    if (tgt.isAce && tgt.shielded) { setWarning('SHIELDED — BREAK ESCORTS', 1.0); AudioEng.warningBeep(); return; }
    p.specialCd.harpoon = reload;
    const start = p.pos.clone().addScaledVector(_v1.set(0, 0, -1).applyQuaternion(p.quat), 4);
    const dir = _v2.copy(tgt.pos).sub(start).normalize().clone();
    p.harpoon = { phase: 'flying', target: tgt, pos: start, vel: dir.multiplyScalar(210), t: 0, tick: 0 };
    AudioEng.harpoonFire(audioPan(tgt.pos, p.pos, playerRight()));
    addWord(tgt.pos, 'HARPOON!', '#D9A0FF');
  }
}

function releaseHarpoon(msg) {
  const p = game.player; if (!p || !p.harpoon) return;
  p.harpoon = null; game.cableLine.visible = false;
  if (msg) setWarning(msg, 0.9);
}
function updateHarpoon(dt) {
  const p = game.player, h = p.harpoon; if (!h) { game.cableLine.visible = false; return; }
  const t = h.target;
  if (!t || !t.alive) { releaseHarpoon(); return; }
  if (h.phase === 'flying') {
    h.t += dt;
    _v1.copy(t.pos).sub(h.pos); const dist = _v1.length();
    if (t.isAce && t.flareT > 0) { releaseHarpoon('FLARE BREAK'); return; }
    if (dist < (t.radius || 3) + 3.2 || h.t > 1.8) {
      h.phase = 'latched'; h.t = 0; h.tick = 0;
      AudioEng.harpoonLatch(audioPan(t.pos, p.pos, playerRight()));
      fxSparks(t.pos, 10, [0.85, 0.6, 1], 20);
      addWord(t.pos, 'LATCHED!', '#D9A0FF');
      return;
    }
    _v1.normalize(); h.vel.lerp(_v1.multiplyScalar(210), 1 - Math.exp(-8 * dt));
    h.pos.addScaledVector(h.vel, dt);
    if (Math.random() < 0.6) FX.add.spawn({ x: h.pos.x, y: h.pos.y, z: h.pos.z, vx: 0, vy: 0, vz: 0, life: 0.3, size: 2.2, sizeEnd: 0.4, color: [0.8, 0.5, 1], alpha: 0.8 });
    game.cableLine.visible = true;
    _v2.copy(p.pos).addScaledVector(_v3.set(0, 0, -1).applyQuaternion(p.quat), 3);
    const arr = game.cableLine.geometry.attributes.position.array;
    arr[0] = _v2.x; arr[1] = _v2.y; arr[2] = _v2.z; arr[3] = h.pos.x; arr[4] = h.pos.y; arr[5] = h.pos.z;
    game.cableLine.geometry.attributes.position.needsUpdate = true;
  } else {
    h.t += dt;
    if (t.isAce && t.flareT > 0) { releaseHarpoon('FLARE BREAK'); return; }
    _v1.copy(p.pos).sub(t.pos); const dist = _v1.length();
    if (dist < 26 || h.t > 2.5) {
      // final snap damage
      if (t.isEnemy) {
        t.stunT = Math.max(t.stunT, 0.4);
        t.hp -= 32; fxSparks(t.pos, 12, [0.85, 0.6, 1], 26);
        if (t.hp <= 0) destroyEnemy(t, 'special', { pos: t.pos.clone() });
      } else { damageStructure(t, 32, t.pos.clone(), {}); }
      AudioEng.harpoonLatch(audioPan(t.pos, p.pos, playerRight()));
      releaseHarpoon();
      return;
    }
    _v1.normalize();
    t.stunT = Math.max(t.stunT, 0.3);
    t.pos.addScaledVector(_v1, 46 * dt);
    t.group.position.copy(t.pos);
    h.tick -= dt;
    if (h.tick <= 0) {
      h.tick = 0.3; t.hp -= 6;
      if (t.isEnemy && t.hp <= 0) { destroyEnemy(t, 'special', { pos: t.pos.clone() }); releaseHarpoon(); return; }
      fxSparks(t.pos, 3, [0.85, 0.6, 1], 14);
    }
    game.cableLine.visible = true;
    _v2.copy(p.pos).addScaledVector(_v3.set(0, 0, -1).applyQuaternion(p.quat), 3);
    const arr = game.cableLine.geometry.attributes.position.array;
    arr[0] = _v2.x; arr[1] = _v2.y; arr[2] = _v2.z; arr[3] = t.pos.x; arr[4] = t.pos.y; arr[5] = t.pos.z;
    game.cableLine.geometry.attributes.position.needsUpdate = true;
  }
}

function updateFlameDamage(dt) {
  const p = game.player; const fwd = _v1.set(0, 0, -1).applyQuaternion(p.quat);
  const cosA = Math.cos(27 * DEG), range = 112;
  const hitOne = (o, isStruct) => {
    _v2.copy(o.pos).sub(p.pos); const d = _v2.length(); if (d > range + (o.radius || 0) * 0.4) return;
    if (_v2.dot(fwd) / (d || 1) < cosA) return;
    if (!isStruct && o.isAce && o.shielded) return;
    if (!isStruct) {
      o.burnT = Math.max(o.burnT || 0, 3.4); o.burnTick = Math.min(o.burnTick || 0.3, 0.25);
      o.hp -= 24 * dt; o.lastHitT = 0.4;
      if (o.hp <= 0) { destroyEnemy(o, 'special', { pos: o.pos.clone() }); return; }
    } else {
      if (o.type === 'reactor' && !o.exposed) return;
      o.hp -= 22 * dt; o.burnT = 3.0;
      if (o.hp <= 0) destroyStructure(o, o.pos.clone(), {});
    }
  };
  for (const e of game.enemies) if (e.alive) hitOne(e, false);
  for (const s of game.structures) if (s.alive) hitOne(s, true);
}

/* ---------------------------- PLAYER BULLETS ---------------------------- */
function updatePBullets(dt) {
  const p = game.player;
  for (const b of game.pbullets) {
    if (!b.active) continue;
    b.life -= dt; if (b.life <= 0) { b.active = false; b.mesh.visible = false; continue; }
    b.prev.copy(b.pos); b.pos.addScaledVector(b.vel, dt);
    b.mesh.position.copy(b.pos);
    let hit = null, hitT = 2, hitZone = null, hitStruct = null;
    // bombs first
    for (const bo of game.bombs) {
      if (!bo.active) continue;
      if (segPointDist2(b.prev, b.pos, bo.pos) < 2.6 * 2.6) {
        bo.active = false; bo.mesh.visible = false;
        fxExplosion(bo.pos, 0.55); AudioEng.explosion(0.5, audioPan(bo.pos, p.pos, playerRight()), 0.6);
        addScore(25); addCombo(2); addWord(bo.pos, 'BOMB DOWN!', '#FFBF20');
        b.active = false; b.mesh.visible = false; hit = 'bomb'; break;
      }
    }
    if (hit === 'bomb') continue;
    for (const e of game.enemies) {
      if (!e.alive) continue;
      const sc = e.scaleF || 1;
      for (const z of e.zones) {
        if (z.destroyed && z.name !== 'fuselage') continue;
        _v3.copy(z.offset).multiplyScalar(sc).applyQuaternion(e.quat).add(e.pos);
        const rr = z.r * sc + 0.35;
        const d2 = segPointDist2(b.prev, b.pos, _v3, _v4);
        if (d2 <= rr * rr) {
          // segment param
          _v2.subVectors(b.pos, b.prev); const tt = clamp01(_v4.sub(_v5.copy(b.prev)).dot(_v2) / (_v2.lengthSq() || 1));
          if (tt < hitT) { hitT = tt; hit = e; hitZone = z; hitStruct = null; _v4.copy(_v5).addScaledVector(_v2, tt); }
        }
      }
    }
    for (const s of game.structures) {
      if (!s.alive) continue;
      const rr = s.radius + 0.4;
      const d2 = segPointDist2(b.prev, b.pos, s.pos, _v4);
      if (d2 <= rr * rr) {
        _v2.subVectors(b.pos, b.prev); const tt = clamp01(_v4.sub(_v5.copy(b.prev)).dot(_v2) / (_v2.lengthSq() || 1));
        if (tt < hitT) { hitT = tt; hit = s; hitZone = null; hitStruct = s; _v4.copy(_v5).addScaledVector(_v2, tt); }
      }
    }
    if (!hit) continue;
    const hp = _v4.clone();
    b.active = false; b.mesh.visible = false;
    if (hitStruct) {
      const fl = b.flags;
      if (fl.blast) { doBulletBlast(hp, b.dmg * 0.55, hitStruct, null, fl); }
      damageStructure(hitStruct, b.dmg, hp, fl);
    } else {
      const fl = b.flags;
      if (fl.blast) { doBulletBlast(hp, b.dmg * 0.55, hit, hitZone, fl); }
      damageEnemy(hit, b.dmg, hitZone, fl, hp);
    }
  }
}

function doBulletBlast(hp, splashDmg, primary, primaryZone, flags) {
  const p = game.player;
  fxExplosion(hp, 0.7);
  AudioEng.explosion(0.55, audioPan(hp, p.pos, playerRight()), 0.65);
  addWord(hp, 'BLOOSH!', '#FFBF20');
  for (const e of game.enemies) {
    if (!e.alive || e === primary) continue;
    if (e.pos.distanceToSquared(hp) < 15 * 15) damageEnemy(e, splashDmg, null, null, e.pos.clone());
  }
  for (const s of game.structures) {
    if (!s.alive || s === primary) continue;
    if (s.pos.distanceToSquared(hp) < 16 * 16) damageStructure(s, splashDmg * 0.7, s.pos.clone(), {});
  }
}

/* ---------------------------- ENEMY BULLETS & BOMBS ---------------------------- */
function updateEBullets(dt) {
  const p = game.player; if (!p) return;
  const fr = game.mission && game.mission.freighter && game.mission.freighter.alive ? game.mission.freighter : null;
  for (const b of game.ebullets) {
    if (!b.active) continue;
    b.life -= dt;
    b.prev.copy(b.pos); b.pos.addScaledVector(b.vel, dt); b.mesh.position.copy(b.pos);
    if (b.life <= 0) { b.active = false; b.mesh.visible = false; continue; }
    if (b.type === 'flak') {
      b.fuse -= dt;
      if (Math.random() < 0.7) fxSmokePuff(b.pos, null, 1.6, 0.16, 0.5);
      const d = b.pos.distanceTo(p.pos);
      if (d < 15 || b.fuse <= 0) {
        fxExplosion(b.pos, 0.65);
        const pan = audioPan(b.pos, p.pos, playerRight());
        AudioEng.explosion(0.6, pan, 0.7);
        if (p.alive && d < 24) applyPlayerDamage(b.dmg * clamp(1 - d / 26, 0.25, 1), 'flak', b.pos.clone());
        b.active = false; b.mesh.visible = false;
      }
      continue;
    }
    // normal bullets vs player
    if (p.alive && p.invuln <= 0) {
      const d2 = segPointDist2(b.prev, b.pos, p.pos);
      if (d2 < 2.35 * 2.35) {
        applyPlayerDamage(b.dmg, 'bullet', b.pos.clone());
        b.active = false; b.mesh.visible = false; continue;
      }
      if (!b.grazed && d2 < 5.4 * 5.4) {
        b.grazed = true; game.grazeT = 0.25; AudioEng.graze(audioPan(b.pos, p.pos, playerRight()));
        addCombo(1); addScore(5, false); fxSparks(b.pos, 2, [1, 0.85, 0.5], 10);
      }
    }
    // bullets vs freighter
    if (fr) {
      const d2f = segPointDist2(b.prev, b.pos, fr.pos);
      if (d2f < 10.5 * 10.5) {
        damageFreighter(b.dmg * 0.6 * (b.type === 'bullet' ? 1 : 0.8), b.pos.clone());
        b.active = false; b.mesh.visible = false;
      }
    }
  }
  // bombs
  for (const bo of game.bombs) {
    if (!bo.active) continue;
    bo.fuse -= dt;
    const tgt = bo.target;
    if (tgt && tgt.alive) {
      _v1.copy(tgt.pos).sub(bo.pos); const d = _v1.length();
      _v1.normalize(); bo.vel.lerp(_v1.multiplyScalar(60), 1 - Math.exp(-1.2 * dt));
      if (Math.random() < 0.75) { fxSmokeTrail(bo.pos, 1.2, 0.25); }
      if (d < (tgt === p ? 11 : 15)) {
        fxExplosion(bo.pos, 0.95); AudioEng.explosion(0.8, audioPan(bo.pos, p.pos, playerRight()), 0.9);
        if (tgt === p) applyPlayerDamage(bo.dmg, 'bomb', bo.pos.clone()); else damageFreighter(bo.dmg, bo.pos.clone());
        bo.active = false; bo.mesh.visible = false; continue;
      }
    }
    bo.pos.addScaledVector(bo.vel, dt); bo.mesh.position.copy(bo.pos);
    bo.mesh.lookAt(_v2.copy(bo.pos).add(bo.vel));
    if (bo.fuse <= 0 || bo.pos.y < 1.2) {
      if (bo.pos.y < 1.2) fxSplash(bo.pos, 0.8);
      bo.active = false; bo.mesh.visible = false;
    }
  }
}

/* ---------------------------- ROCKETS ---------------------------- */
function updateRockets(dt) {
  const p = game.player; if (!p) return;
  for (const r of game.rocketPool) {
    if (!r.active) continue;
    if (r.delay > 0) { r.delay -= dt; r.mesh.visible = false; continue; }
    if (!r.launched) { r.launched = true; r.mesh.visible = true; if (Math.random() < 0.6) AudioEng.rocketLaunch(rand(-0.4, 0.4)); }
    r.life -= dt;
    const tgt = r.target;
    if (tgt && tgt.alive) {
      if (tgt.isAce && tgt.flareT > 0 && !r.decoy) { r.decoy = tgt.flarePos.clone().add(new THREE.Vector3(rand(-8, 8), rand(-5, 5), rand(-8, 8))); r.target = null; r.life = 1.2; }
    } else if (!r.decoy) { r.target = null; }
    const aim = r.decoy || (r.target && r.target.alive ? r.target.pos : null);
    if (aim) {
      _v1.copy(aim).sub(r.pos); const d = _v1.length();
      if (d < (r.decoy ? 6 : (r.target.radius || 3) + 3.6)) { explodeRocket(r, aim); continue; }
      _v1.normalize().multiplyScalar(r.speed);
      r.vel.lerp(_v1, 1 - Math.exp(-3.6 * dt));
      r.vel.setLength(r.speed);
    }
    r.pos.addScaledVector(r.vel, dt);
    r.mesh.position.copy(r.pos); r.mesh.lookAt(_v2.copy(r.pos).add(r.vel));
    r.trailT -= dt;
    if (r.trailT <= 0) {
      r.trailT = 0.03;
      FX.add.spawn({ x: r.pos.x, y: r.pos.y, z: r.pos.z, vx: -r.vel.x * 0.08 + rand(-1, 1), vy: rand(-1, 1), vz: -r.vel.z * 0.08 + rand(-1, 1), life: 0.22, size: 2.4, sizeEnd: 0.4, color: [1, 0.82, 0.4], alpha: 0.95 });
      fxSmokeTrail(r.pos, 1.1, 0.55);
    }
    if (r.life <= 0) explodeRocket(r, r.pos.clone(), true);
  }
}
function explodeRocket(r, at, harmless = false) {
  r.active = false; r.mesh.visible = false;
  const p = game.player; const pan = audioPan(at, p.pos, playerRight());
  fxExplosion(at, 0.95); AudioEng.explosion(0.9, pan, 0.95);
  if (harmless || r.decoy) { addWord(at, 'MISS!', '#FFF1D1'); return; }
  addWord(at, 'KA-BOOM!', '#FFBF20');
  const targetsHit = [];
  for (const e of game.enemies) { if (!e.alive) continue; const d = e.pos.distanceTo(at); if (d < 14 + e.radius) targetsHit.push({ o: e, d, enemy: true }); }
  for (const s of game.structures) { if (!s.alive) continue; const d = s.pos.distanceTo(at); if (d < 15 + s.radius) targetsHit.push({ o: s, d, enemy: false }); }
  targetsHit.sort((a, b) => a.d - b.d);
  for (const h of targetsHit) {
    const dmg = h === targetsHit[0] ? r.dmg : r.dmg * 0.5;
    if (h.enemy) damageEnemy(h.o, dmg, null, {}, at.clone()); else damageStructure(h.o, dmg, at.clone(), {});
  }
}

/* ---------------------------- ENEMY SPAWNING & AI ---------------------------- */
const _ea = new THREE.Vector3(), _eb = new THREE.Vector3(), _ec = new THREE.Vector3(), _ed = new THREE.Vector3();

function spawnEnemy(kind, opts = {}) {
  const def = ENEMY_DEFS[kind]; if (!def) return null;
  let model;
  if (kind === 'bomber') model = createBomber();
  else if (kind === 'rammer') model = createRammer();
  else model = createEnemyFighter(kind);
  const group = model.group; game.group.add(group);
  const pos = (opts.pos || new THREE.Vector3(0, 80, -200)).clone();
  const dir = (opts.dir || new THREE.Vector3(0, 0, 1)).clone().normalize();
  group.position.copy(pos); quatLookDir(group.quaternion, group.position, dir);
  const diff = DIFFS[game.difficulty];
  const sc = model.scale || 1;
  const hpMul = (opts.hpMul || 1) * diff.enemyHp;
  const e = {
    id: ++game._eid, kind, name: def.name, def, model, group, pos: group.position, quat: group.quaternion,
    fwd: dir.clone(), vel: new THREE.Vector3(), speed: def.speed, baseSpeed: def.speed * (opts.speedMul || 1), hp: def.hp * hpMul, maxHp: def.hp * hpMul,
    radius: def.radius, scaleF: sc, isEnemy: true, alive: true, isAce: !!def.ace, isEscort: kind === 'escort', aceIndex: opts.aceIndex || 0,
    role: opts.role || (kind === 'escort' ? 'escort' : kind === 'bomber' ? 'bomber' : kind === 'rammer' ? 'ram' : (def.ace ? 'ace' : 'attack')),
    roleT: rand(4, 8), state: opts.state || 'init', stateT: 0, orbitSign: opts.orbitSign || (Math.random() < 0.5 ? -1 : 1),
    targetType: opts.target || 'player', wave: opts.wave || 0, score: def.score, spawnT: 0, fireCd: rand(0.7, 2.0), burstLeft: 0, burstT: 0, burstMuzzle: 0,
    stunT: 0, burnT: 0, burnTick: 0, lastHitT: 0, turnPenalty: 1, damagedWing: 0, damagedTail: false, damagedEngine: false, smokeTrail: false, smokeT: 0,
    flareCd: rand(3.6, 6.0), flareT: 0, flarePos: new THREE.Vector3(), flareEmitT: 0, shielded: false, shieldMesh: null, escorts: [], reserveLeft: opts.reserveLeft || 0, pendingReserve: 0, pendingReserveT: 0,
    escortOf: opts.escortOf || null, escortSide: opts.side || (Math.random() < 0.5 ? -1 : 1), linkLine: null, chargeDir: new THREE.Vector3(), lockPos: new THREE.Vector3(), dropsLeft: 0, dropT: 0,
    coverAlly: null, reengagePoint: new THREE.Vector3(), warnSprite: null, flareCdExtra: 0, age: 0
  };
  // zones
  const zdefs = kind === 'bomber'
    ? [['fuselage', 0, 0, 0, 3.2, 0.5], ['wingL', -4.6, 0.15, 0.5, 3.0, 0.22], ['wingR', 4.6, 0.15, 0.5, 3.0, 0.22], ['tail', 0, 0.5, 4.0, 2.2, 0.18], ['engine', 0, 0.2, -2.8, 2.2, 0.2]]
    : kind === 'rammer'
      ? [['fuselage', 0, 0, 0, 2.7, 0.62], ['wingL', -2.2, 0, 0.6, 1.7, 0.16], ['wingR', 2.2, 0, 0.6, 1.7, 0.16], ['tail', 0, 0.5, 2.6, 1.4, 0.1], ['engine', 0, 0, 2.9, 1.8, 0.22]]
      : [['fuselage', 0, 0, 0, 2.0, 0.5], ['wingL', -3.0, -0.05, 0.5, 2.1, 0.22], ['wingR', 3.0, -0.05, 0.5, 2.1, 0.22], ['tail', 0, 0.3, 2.8, 1.6, 0.14], ['engine', 0, 0.25, -2.3, 1.6, 0.16]];
  e.zones = zdefs.map(z => ({ name: z[0], part: z[0] === 'wingL' || z[0] === 'wingR' ? z[0] : z[0] === 'tail' ? 'fin' : null, offset: new THREE.Vector3(z[1], z[2], z[3]), r: z[4], hp: e.maxHp * z[5], maxHp: e.maxHp * z[5], destroyed: false }));
  // visuals
  if (e.isAce) {
    e.shielded = true;
    e.shieldMesh = new THREE.Mesh(gSph(6.4 * sc, 16, 10), new THREE.MeshBasicMaterial({ color: 0x5BE7FF, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    e.shieldMesh.position.y = 0.2; group.add(e.shieldMesh);
  }
  if (kind === 'rammer') {
    const sm = new THREE.SpriteMaterial({ map: TEX.warn, color: 0xFF3B24, transparent: true, opacity: 0.95, depthWrite: false });
    e.warnSprite = new THREE.Sprite(sm); e.warnSprite.scale.setScalar(6.5); e.warnSprite.position.y = 8.5; e.warnSprite.visible = false; group.add(e.warnSprite);
    // red furnace glow sprite
    const gm = new THREE.SpriteMaterial({ map: TEX.soft, color: 0xFF5A1E, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending });
    const gs = new THREE.Sprite(gm); gs.scale.setScalar(7); gs.position.set(0, 0.2, 3.4); group.add(gs);
  }
  if (e.isEscort) {
    const ring = P(group, gTorus(4.2 * sc, 0.24, 5, 16), glowMat(0x9C6BFF, 0.85), 0, 0.2, 0, { rx: Math.PI / 2 });
    e.escortRing = ring;
  }
  game.enemies.push(e);
  if (opts.escortOf) {
    opts.escortOf.escorts.push(e);
    const lm = new THREE.LineBasicMaterial({ color: 0x8FEFFF, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6 * 3), 3));
    const line = new THREE.Line(lg, lm); line.frustumCulled = false; line.renderOrder = 4; game.group.add(line); e.linkLine = line;
  }
  return e;
}

function activeAircraft() { let n = 0; for (const e of game.enemies) if (e.alive) n++; return n; }
function aliveEnemies() { let n = 0; for (const e of game.enemies) if (e.alive) n++; return n; }

function deployFlares(e) {
  if (e.flareT > 0.5) return;
  e.flareT = 2.4; e.flareCd = rand(5.0, 6.8); e.flareEmitT = 0;
  e.flarePos.copy(e.pos).addScaledVector(e.fwd, -5);
  AudioEng.flare(audioPan(e.pos, game.player.pos, playerRight()));
  addWord(e.pos, 'FLARES!', '#FFBF20');
  for (let i = 0; i < 10; i++) {
    FX.add.spawn({ x: e.pos.x, y: e.pos.y - 1, z: e.pos.z, vx: rand(-18, 18), vy: rand(-8, 4), vz: rand(-18, 18), life: rand(1.2, 2.3), size: rand(2.2, 4.0), sizeEnd: 0.4, color: [1, 0.95, 0.7], colorEnd: [1, 0.35, 0.1], drag: 1.4, grav: 5, alpha: 1 });
  }
}

function enemyFire(e, tgt, dist, dt) {
  const def = e.def; if (!def.fireRate || !e.model.muzzles.length) return;
  if (e.burstLeft > 0) {
    e.burstT -= dt;
    let guard = 0;
    while (e.burstT <= 0 && e.burstLeft > 0 && guard++ < 3) {
      e.burstT += 0.105;
      e.burstLeft--;
      const mz = e.model.muzzles[(e.burstMuzzle++) % e.model.muzzles.length];
      e.group.updateMatrixWorld(true);
      const mp = mz.obj.getWorldPosition(new THREE.Vector3());
      const speed = def.bulletSpeed;
      _v1.copy(tgt.pos).addScaledVector(tgt.vel || _v2.set(0, 0, 0), clamp(dist / speed, 0, 0.9)).sub(mp).normalize();
      const spread = (0.022 + (game.difficulty === 'rookie' ? 0.02 : game.difficulty === 'ace' ? 0.012 : 0.016));
      _v1.x += rand(-spread, spread); _v1.y += rand(-spread, spread); _v1.z += rand(-spread, spread); _v1.normalize();
      spawnEBullet(mp, _v1, speed, def.dmg * DIFFS[game.difficulty].enemyDmg, 'bullet', { owner: e });
      flashMuzzle(mz, e.kind === 'bomber' ? 1.2 : 1.0);
    }
    if (e.burstLeft <= 0) e.fireCd = rand(1.15, 1.9) / (def.fireRate / 4.2) / DIFFS[game.difficulty].pressure;
    return;
  }
  e.fireCd -= dt; if (e.fireCd > 0) return;
  // check firing cone
  const dirTo = _ec.copy(tgt.pos).sub(e.pos); const d = dirTo.length(); dirTo.normalize();
  const dot = dirTo.dot(e.fwd);
  const cone = e.kind === 'bomber' ? 0.955 : e.isAce ? 0.975 : 0.965;
  const behind = e.kind === 'bomber' && d < 190 && dirTo.dot(e.fwd) < -0.4;
  if (d < def.range && d > 18 && (dot > cone || behind)) {
    e.burstLeft = e.kind === 'bomber' ? 2 : (e.isAce ? 4 : 3); e.burstT = 0; e.burstMuzzle = behind ? 1 : 0;
  } else {
    e.fireCd = 0.25;
  }
}

function updateEnemy(e, dt) {
  if (!e.alive) return;
  e.age += dt; e.spawnT += dt; if (e.lastHitT > 0) e.lastHitT -= dt;
  const p = game.player;
  const model = e.model;
  // burn damage
  if (e.burnT > 0) {
    e.burnT -= dt;
    if (!(e.isAce && e.shielded)) {
      e.burnTick -= dt;
      if (Math.random() < 0.35) FX.add.spawn({ x: e.pos.x + rand(-1.5, 1.5), y: e.pos.y + rand(-1, 1), z: e.pos.z + rand(-1.5, 1.5), vx: rand(-2, 2), vy: rand(2, 6), vz: rand(-2, 2), life: rand(0.25, 0.45), size: rand(1.8, 3.2), sizeEnd: 0.5, color: [1, 0.75, 0.25], colorEnd: [1, 0.18, 0.03], drag: 1, alpha: 0.85 });
      if (e.burnTick <= 0) {
        e.burnTick = 0.35; e.hp -= 6.2; e.lastHitT = 0.3;
        if (e.hp <= 0) { destroyEnemy(e, 'burn', { pos: e.pos.clone() }); return; }
      }
    }
  }
  // stun (Tesla / harpoon)
  if (e.stunT > 0) {
    e.stunT -= dt; e.vel.set(0, 0, 0);
    if (Math.random() < 0.25) { _v1.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).applyQuaternion(e.quat); fxSparks(_v2.copy(e.pos).add(_v1), 1, [0.5, 0.9, 1], 8); }
    updateEnemyVisual(e, dt, 0);
    return;
  }
  if (e.flareT > 0) {
    e.flareT -= dt; e.flareEmitT -= dt;
    if (e.flareEmitT <= 0) {
      e.flareEmitT = 0.045;
      for (let i = 0; i < 2; i++) FX.add.spawn({ x: e.pos.x + rand(-5, 5), y: e.pos.y + rand(-4, 2), z: e.pos.z + rand(-5, 5), vx: rand(-9, 9) - e.fwd.x * 10, vy: rand(-12, 1), vz: rand(-9, 9) - e.fwd.z * 10, life: rand(0.5, 1.1), size: rand(2, 3.5), sizeEnd: 0.3, color: [1, 0.95, 0.65], colorEnd: [1, 0.3, 0.08], drag: 1.2, grav: 5, alpha: 1 });
    }
  }
  if (e.flareCd > 0) e.flareCd -= dt;

  const diff = DIFFS[game.difficulty];
  let tgt = null, isFreight = false;
  if (e.targetType === 'freighter' && game.mission && game.mission.freighter && game.mission.freighter.alive) { tgt = game.mission.freighter; isFreight = true; }
  else if (p && p.alive) tgt = p;
  else if (game.mission && game.mission.freighter && game.mission.freighter.alive) { tgt = game.mission.freighter; isFreight = true; }
  if (!tgt) { // no target: cruise
    _ed.set(0, 0, -1).applyQuaternion(e.quat);
  } else {
    _ed.copy(tgt.pos).sub(e.pos); const d0 = _ed.length(); _ed.normalize();
  }
  const dist = tgt ? e.pos.distanceTo(tgt.pos) : 999;
  let speedTarget = e.baseSpeed * (e.damagedEngine ? 0.86 : 1) * (0.94 + diff.pressure * 0.06);
  let turnMul = e.turnPenalty || 1;
  let allowFire = true;
  // bombers attack the freighter with bombs, not guns (their turrets still engage the player)
  if (e.kind === 'bomber' && isFreight) allowFire = false;

  if (!tgt) {
    // no valid target (e.g. player is respawning): cruise straight and hold fire
    allowFire = false;
    if (e.warnSprite) e.warnSprite.visible = false;
  } else if (e.kind === 'rammer') {
    allowFire = false;
    e.stateT += dt;
    if (e.state === 'init' || e.state === 'stalk') {
      e.state = 'stalk';
      _ed.copy(tgt.pos).addScaledVector(tgt.vel || _eb.set(0, 0, 0), clamp(dist / 120, 0, 0.8)).sub(e.pos).normalize();
      if (e.warnSprite) e.warnSprite.visible = false;
      if (dist < 165 || e.stateT > 4.2) {
        e.state = 'telegraph'; e.stateT = 0;
        e.lockPos.copy(tgt.pos).addScaledVector(tgt.vel || _eb.set(0, 0, 0), 0.7);
        if (e.warnSprite) e.warnSprite.visible = true;
        AudioEng.warningBeep();
        if (isFreight) setWarning('RAMMER ON THE FREIGHTER', 0.9); else setWarning('RAMMER LOCK', 0.9);
        toast('RAMMER CHARGING — BREAK OFF', 'WARNING', isFreight ? 'Shoot it down before it hits the cargo hull' : 'Roll or boost out of the charge lane', 1.5, 'red');
      }
    } else if (e.state === 'telegraph') {
      speedTarget = e.baseSpeed * 0.5;
      _ed.copy(e.lockPos).sub(e.pos).normalize();
      if (e.warnSprite) { const s = 6.5 + Math.sin(e.stateT * 30) * 1.2; e.warnSprite.scale.setScalar(s); }
      if (Math.random() < 0.6) fxSmokePuff(e.pos, null, 2.2, 0.12, 0.6);
      if (e.stateT > 0.95) { e.state = 'charge'; e.stateT = 0; e.chargeDir.copy(e.lockPos).sub(e.pos).normalize(); AudioEng.rocketLaunch(0); }
    } else if (e.state === 'charge') {
      speedTarget = e.baseSpeed * 2.05;
      _ed.copy(e.chargeDir); turnMul *= 0.25;
      if (e.warnSprite) e.warnSprite.visible = false;
      if (Math.random() < 0.9) fxSmokeTrail(e.pos, 2.2, 0.15);
      if (e.stateT > 2.9) { e.state = 'recover'; e.stateT = 0; }
      if (tgt && dist < (isFreight ? 15 : 5.4) && (isFreight || p.invuln <= 0)) {
        if (isFreight) { damageFreighter(20 * diff.pressure, e.pos.clone()); addWord(e.pos, 'CRUNCH!', '#EF3618', true); }
        else { crashPlayer('ram', e.pos); }
        destroyEnemy(e, 'collision', { pos: e.pos.clone() });
        return;
      }
    } else { // recover
      speedTarget = e.baseSpeed * 0.72;
      _ed.copy(e.fwd); _ed.y += 0.18; _ed.normalize();
      if (e.stateT > 2.0) { e.state = 'stalk'; e.stateT = 0; }
    }
  } else if (e.kind === 'bomber') {
    e.stateT += dt;
    if (e.state === 'init' || e.state === 'approach') {
      e.state = 'approach';
      const lead = clamp(dist / 70, 0, 3.5);
      _ed.copy(tgt.pos).addScaledVector(tgt.vel || _eb.set(0, 0, 0), lead).sub(e.pos).normalize();
      if (dist < 112) { e.state = 'run'; e.stateT = 0; e.dropsLeft = 3; e.dropT = 0.25; }
    } else if (e.state === 'run') {
      _ed.copy(e.fwd);
      e.dropT -= dt;
      if (e.dropT <= 0 && e.dropsLeft > 0 && tgt && tgt.alive) {
        e.dropsLeft--; e.dropT = 0.58; dropBomb(e, tgt, isFreight);
      }
      if (e.dropsLeft <= 0 || e.stateT > 4.2) { e.state = 'break'; e.stateT = 0; }
    } else { // break
      _ed.copy(e.fwd); _ed.y += 0.1; _ed.normalize();
      if (e.stateT > 2.3) { e.state = 'approach'; e.stateT = 0; }
    }
    // avoid flying through the target
    if (tgt && dist < 34) { _ed.y += 0.35; _ed.x += e.orbitSign * 0.4; _ed.normalize(); }
  } else if (e.isAce) {
    allowFire = true;
    e.stateT += dt;
    const diffScale = e.kind === 'redfang' ? 1 : e.kind === 'ironmaw' ? 0.94 : 1.08;
    speedTarget = e.baseSpeed * diffScale;
    // flare triggers
    let incoming = false;
    for (const r of game.rocketPool) if (r.active && r.target === e && r.pos.distanceToSquared(e.pos) < 140 * 140) { incoming = true; break; }
    if (p && p.harpoon && p.harpoon.target === e) incoming = true;
    if (e.flareCd <= 0 && (e.state === 'evade' || incoming)) deployFlares(e);
    if (e.state === 'init') { e.state = 'engage'; e.stateT = 0; }
    if (e.state === 'engage') {
      _ed.copy(tgt.pos).addScaledVector(tgt.vel || _eb.set(0, 0, 0), clamp(dist / 260, 0, 0.7)).sub(e.pos).normalize();
      if (e.stateT > 3.4 || dist < 46) { e.state = 'evade'; e.stateT = 0; e.orbitSign = -e.orbitSign; if (e.flareCd <= 0.6) deployFlares(e); }
    } else if (e.state === 'evade') {
      // barrel-jink: hard turn across + climb/dive
      _v1.set(1, 0, 0).applyQuaternion(e.quat); _v2.set(0, 1, 0).applyQuaternion(e.quat);
      _ed.copy(e.fwd).addScaledVector(_v1, e.orbitSign * 1.25 * Math.sin(e.stateT * 2.0 + 0.4)).addScaledVector(_v2, 0.55 * Math.sin(e.stateT * 1.6 + 1.0)).normalize();
      if (e.stateT > 2.25) {
        e.state = 'reengage'; e.stateT = 0;
        _v3.set(0, 0, -1).applyQuaternion(tgt.quat || p.quat);
        _v4.set(1, 0, 0).applyQuaternion(tgt.quat || p.quat);
        e.reengagePoint.copy(tgt.pos).addScaledVector(_v3, rand(-40, 40)).addScaledVector(_v4, e.orbitSign * rand(150, 200));
        e.reengagePoint.y = clamp(tgt.pos.y + rand(25, 70), 40, 160);
      }
    } else if (e.state === 'reengage') {
      _ed.copy(e.reengagePoint).sub(e.pos).normalize();
      if (e.stateT > 2.6 || dist < 135 || e.pos.distanceTo(e.reengagePoint) < 30) { e.state = 'engage'; e.stateT = 0; e.orbitSign = -e.orbitSign; }
    }
  } else if (e.isEscort) {
    // linked escort: cover the ace, shoot the player when possible
    const ace = e.escortOf;
    if (ace && ace.alive) {
      _v1.set(1, 0, 0).applyQuaternion(ace.quat);
      _v2.set(0, 1, 0).applyQuaternion(ace.quat);
      _v3.copy(ace.pos).addScaledVector(_v1, e.escortSide * 26 * (ace.scaleF || 1)).addScaledVector(_v2, 6).addScaledVector(ace.fwd, 8);
      const d = e.pos.distanceTo(_v3);
      if (d > 16) _ed.copy(_v3).sub(e.pos).normalize();
      else { _ed.copy(e.fwd).addScaledVector(_v1, e.escortSide * 0.9).addScaledVector(_v2, 0.15).normalize(); }
      speedTarget = e.baseSpeed * (d > 70 ? 1.18 : 0.98);
    } else _ed.copy(tgt.pos).sub(e.pos).normalize();
  } else {
    // regular hunters: coordinated attack slots
    e.roleT -= dt;
    if (e.state === 'init') { e.state = ''; e.roleT = rand(3.5, 7); }
    if (e.role === 'attack') {
      _ed.copy(tgt.pos).addScaledVector(tgt.vel || _eb.set(0, 0, 0), clamp(dist / 280, 0, 0.7)).sub(e.pos).normalize();
      if (!isFreight && dist < 42) {
        _v1.set(1, 0, 0).applyQuaternion(e.quat); _v2.set(0, 1, 0).applyQuaternion(e.quat);
        _ed.copy(e.fwd).addScaledVector(_v1, e.orbitSign * 1.4).addScaledVector(_v2, 0.55).normalize();
      }
      if (e.roleT <= 0) {
        e.role = pick(isFreight ? ['attack', 'attack', 'circle', 'climb'] : ['circle', 'climb', 'flank', 'cover']);
        e.roleT = rand(5, 9); e.stateT = 0;
        if (e.role === 'cover') { e.coverAlly = pickCoverAlly(e); if (!e.coverAlly) e.role = 'circle'; }
      }
    } else if (e.role === 'flank') {
      _v3.set(1, 0, 0).applyQuaternion(tgt.quat || p.quat); _v4.set(0, 0, -1).applyQuaternion(tgt.quat || p.quat);
      _ec.copy(tgt.pos).addScaledVector(_v4, 55).addScaledVector(_v3, e.orbitSign * 85); _ec.y += 18;
      _ed.copy(_ec).sub(e.pos).normalize();
      if (e.pos.distanceTo(_ec) < 42 || e.stateT > 6.5) { e.role = 'attack'; e.roleT = rand(5, 8); e.stateT = 0; }
    } else if (e.role === 'climb') {
      _ec.copy(tgt.pos); _ec.y += 88; _ec.addScaledVector(_v4.set(1, 0, 0).applyQuaternion(e.quat), e.orbitSign * 38);
      _ed.copy(_ec).sub(e.pos).normalize();
      if (e.pos.y > tgt.pos.y + 60 || e.stateT > 5.5) { e.role = 'attack'; e.roleT = rand(4.5, 7.5); e.stateT = 0; }
    } else if (e.role === 'cover') {
      const ally = e.coverAlly && e.coverAlly.alive ? e.coverAlly : (e.coverAlly = pickCoverAlly(e));
      if (ally) {
        _v1.set(1, 0, 0).applyQuaternion(ally.quat);
        _ec.copy(ally.pos).addScaledVector(_v1, e.orbitSign * 24).addScaledVector(ally.fwd, 14); _ec.y += 8;
        _ed.copy(_ec).sub(e.pos).normalize();
        if (e.pos.distanceTo(_ec) < 16) { _ed.copy(e.fwd).addScaledVector(_v1, e.orbitSign * 1.0).normalize(); }
      } else _ed.copy(tgt.pos).sub(e.pos).normalize();
      if (e.roleT <= 0) { e.role = 'attack'; e.roleT = rand(4.5, 7); e.stateT = 0; }
    } else { // circle
      const ang = Math.atan2(e.pos.z - tgt.pos.z, e.pos.x - tgt.pos.x) + e.orbitSign * 0.85;
      _ec.set(tgt.pos.x + Math.cos(ang) * 165, tgt.pos.y + 26 + Math.sin(e.age * 0.8 + e.id) * 12, tgt.pos.z + Math.sin(ang) * 165);
      _ed.copy(_ec).sub(e.pos).normalize();
      if (e.roleT <= 0) { e.role = 'attack'; e.roleT = rand(5, 8); e.stateT = 0; }
    }
  }

  // generic avoidance / terrain
  if (e.kind !== 'rammer' || e.state !== 'charge') {
    if (e.pos.y < 32) _ed.y += (32 - e.pos.y) * 0.035 + 0.22;
    if (e.pos.y > 225) _ed.y -= 0.35;
    for (const c of env.colliders) {
      if (c.disabled) continue;
      const dx = e.pos.x - c.pos.x, dz = e.pos.z - c.pos.z; const hd = Math.hypot(dx, dz);
      const rr = c.r + 26;
      if (hd < rr && Math.abs(e.pos.y - c.pos.y) < 38 + c.r) {
        const push = (rr - hd) / rr;
        _ed.x += (dx / (hd || 1)) * push * 1.9; _ed.z += (dz / (hd || 1)) * push * 1.9; _ed.y += 0.35 * push;
      }
    }
    // avoid Dreadjaw
    if (game.mission && game.mission.dreadjaw && game.mission.dreadjaw.alive) {
      const dj = game.mission.dreadjaw; const dsc = dj.scale || 1;
      for (const off of [-16, 0, 16]) {
        _v1.set(0, 0, off * dsc).applyQuaternion(dj.group.quaternion).add(dj.pos);
        const d = e.pos.distanceTo(_v1); const rr = 38 * dsc;
        if (d < rr) { _ed.addScaledVector(_ec.copy(e.pos).sub(_v1).normalize(), (rr - d) * 0.04); _ed.y += 0.25; }
      }
    }
    // avoid other enemies
    for (const o of game.enemies) {
      if (!o.alive || o === e) continue;
      const dx = e.pos.x - o.pos.x, dy = e.pos.y - o.pos.y, dz = e.pos.z - o.pos.z; const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < 17 * 17 && d2 > 0.01) { const d = Math.sqrt(d2); const k = (17 - d) / 17; _ed.x += dx / d * k * 1.2; _ed.y += dy / d * k * 0.8 + k * 0.15; _ed.z += dz / d * k * 1.2; }
    }
    // avoid ramming the target when not intended
    if (tgt && dist < (e.kind === 'bomber' ? 24 : 20)) {
      _ed.addScaledVector(_ec.copy(e.pos).sub(tgt.pos).normalize(), 0.9); _ed.y += 0.45;
    }
    _ed.normalize();
    if (_ed.y > 0.78) _ed.y = 0.78; if (_ed.y < -0.78) _ed.y = -0.78;
    _ed.normalize();
  }

  // smooth speed & turn
  e.speed = damp(e.speed, speedTarget, e.kind === 'rammer' && e.state === 'charge' ? 3.5 : 1.3, dt);
  // steering quaternion with visual bank
  _v1.copy(e.pos).add(_ed); _m1.lookAt(e.pos, _v1, UP); _q1.setFromRotationMatrix(_m1);
  _eb.crossVectors(e.fwd, _ed);
  const bank = clamp(_eb.y * 2.4, -0.85, 0.85);
  _q2.setFromAxisAngle(ZAX, bank); _q1.multiply(_q2);
  const turnRate = e.def.turn * turnMul * (e.kind === 'rammer' && e.state === 'charge' ? 0.3 : 1) * (0.88 + 0.12 * diff.pressure);
  e.quat.rotateTowards(_q1, turnRate * dt);
  e.quat.normalize();
  e.fwd.set(0, 0, -1).applyQuaternion(e.quat);
  e.pos.addScaledVector(e.fwd, e.speed * dt);
  e.vel.copy(e.fwd).multiplyScalar(e.speed);
  // sea / ground crash
  if (e.pos.y < 2.2) {
    fxSplash(e.pos, 1.0); addWord(e.pos, 'SPLASH!', '#5BE7FF');
    destroyEnemy(e, 'selfcrash', { pos: e.pos.clone() });
    return;
  }
  // firing
  if (allowFire && tgt && e.kind !== 'rammer') {
    enemyFire(e, tgt, dist, dt);
  } else if (e.kind === 'rammer') {
    // no guns
  }
  // continuous smoke for damaged engine
  if (e.smokeTrail || e.hp < e.maxHp * 0.3) {
    e.smokeT -= dt;
    if (e.smokeT <= 0) { e.smokeT = 0.08; fxSmokePuff(e.pos, null, 2.0, 0.16, 1.0); if (e.hp < e.maxHp * 0.3 && Math.random() < 0.5) FX.add.spawn({ x: e.pos.x, y: e.pos.y, z: e.pos.z, vx: rand(-2, 2), vy: rand(1, 4), vz: rand(-2, 2), life: 0.3, size: 2.4, sizeEnd: 0.5, color: [1, 0.6, 0.2], colorEnd: [1, 0.15, 0.03], alpha: 0.8 }); }
  }
  updateEnemyVisual(e, dt, dt);
}

function pickCoverAlly(e) {
  let best = null, bestScore = 0;
  for (const o of game.enemies) {
    if (!o.alive || o === e || o.isEscort) continue;
    const frac = o.hp / o.maxHp; if (frac > 0.7) continue;
    const score = (1 - frac) * 100 - o.pos.distanceTo(e.pos) * 0.1;
    if (score > bestScore) { bestScore = score; best = o; }
  }
  return best;
}

function updateEnemyVisual(e, dt, aiDt) {
  const m = e.model; if (!m) return;
  const spin = (e.kind === 'rammer' ? 36 : e.kind === 'bomber' ? 26 : 30) + e.speed * 0.2;
  if (m.props) for (const pr of m.props) pr.rotation.z += spin * dt * (pr.userData.spinDir || 1);
  updateMuzzles(m.muzzles, dt);
  if (m.discs) for (const d of m.discs) if (d && d.material) d.material.opacity = 0.1;
  if (e.shieldMesh) {
    e.shieldMesh.visible = e.shielded;
    if (e.shielded) {
      e.shieldMesh.material.opacity = 0.16 + Math.sin(game.time * 6 + e.id) * 0.06;
      const sc = 1 + Math.sin(game.time * 4 + e.id) * 0.025; e.shieldMesh.scale.setScalar(sc);
    }
  }
  if (e.escortRing) e.escortRing.rotation.z += dt * 2;
  if (e.kind === 'rammer' && e.warnSprite && e.warnSprite.visible) e.warnSprite.material.rotation = Math.sin(game.time * 20) * 0.15;
  // pilot animation for nearby planes (cheap)
  if (m.pilot && env.camera && e.pos.distanceToSquared(env.camera.position) < 300 * 300) animateOrc(m.pilot, dt, game.time + e.id * 0.7, 0.5);
}

/* shield link beams */
function updateShieldLinks() {
  for (const e of game.enemies) {
    // escorts are not aces — their own beam is managed by the ace that owns them
    if (!e.isAce || !e.alive) { if (e.linkLine && !e.isEscort) e.linkLine.visible = false; continue; }
    for (const esc of e.escorts) {
      if (!esc.linkLine) continue;
      if (!esc.alive || !e.shielded) { esc.linkLine.visible = false; continue; }
      esc.linkLine.visible = true;
      const arr = esc.linkLine.geometry.attributes.position.array;
      const segs = 5;
      for (let i = 0; i < 6; i++) {
        const t = i / segs;
        _v1.lerpVectors(e.pos, esc.pos, t);
        if (i > 0 && i < segs) { _v1.x += rand(-1.8, 1.8); _v1.y += rand(-1.8, 1.8); _v1.z += rand(-1.8, 1.8); }
        arr[i * 3] = _v1.x; arr[i * 3 + 1] = _v1.y; arr[i * 3 + 2] = _v1.z;
      }
      esc.linkLine.geometry.attributes.position.needsUpdate = true;
      esc.linkLine.material.opacity = 0.6 + Math.sin(game.time * 9 + esc.id) * 0.25;
    }
  }
}

/* ---------------------------- STRUCTURES ---------------------------- */
function spawnFlak(pos, missionRef) {
  const model = createFlakBattery();
  model.group.position.copy(pos); game.group.add(model.group);
  const s = { id: ++game._sid, type: 'flak', name: 'FLAK BATTERY', isEnemy: false, isStructure: true, pos: model.group.position, group: model.group, model, hp: 150 * DIFFS[game.difficulty].enemyHp, maxHp: 150 * DIFFS[game.difficulty].enemyHp, radius: 5.8, alive: true, fireCd: rand(1.6, 3.0), score: 250, heavy: true, missionRef, exposed: true, vel: new THREE.Vector3() };
  game.structures.push(s); return s;
}

function updateStructures(dt) {
  const p = game.player;
  for (const s of game.structures) {
    if (!s.alive) continue;
    if (s.type === 'flak') {
      s.group.position.y += Math.sin(game.time * 1.3 + s.id) * 0.25 * dt;
      // aim turret at player
      if (p && p.alive) {
        _v1.copy(p.pos).sub(s.pos); const hd = Math.hypot(_v1.x, _v1.z) || 1;
        s.model.turret.rotation.y = Math.atan2(-_v1.x, -_v1.z);
        s.model.turret.rotation.x = clamp(-Math.atan2(_v1.y, hd) * 0.75, -0.75, 0.55);
        s.model.dish.rotation.y += dt * 1.2;
        s.fireCd -= dt;
        if (s.fireCd <= 0 && s.pos.distanceTo(p.pos) < 460) {
          s.fireCd = rand(2.5, 3.5) / DIFFS[game.difficulty].pressure;
          s.model.muzzle.obj.getWorldPosition(_v2);
          const speed = 150;
          _v3.copy(p.pos).addScaledVector(_v4.set(0, 0, -1).applyQuaternion(p.quat), p.speed * clamp(s.pos.distanceTo(p.pos) / speed, 0, 2.2) * 0.55).sub(_v2).normalize();
          _v3.x += rand(-0.045, 0.045); _v3.y += rand(-0.03, 0.05); _v3.z += rand(-0.045, 0.045); _v3.normalize();
          spawnEBullet(_v2, _v3, speed, 12 * DIFFS[game.difficulty].enemyDmg, 'flak', { fuse: 2.5, life: 3.6, owner: s });
          flashMuzzle(s.model.muzzle, 1.5);
          AudioEng.tone({ f0: 110, f1: 48, dur: 0.2, type: 'sine', gain: 0.28, pan: audioPan(s.pos, p.pos, playerRight()) });
          AudioEng.noise({ type: 'bandpass', f0: 900, f1: 400, dur: 0.16, gain: 0.2, pan: audioPan(s.pos, p.pos, playerRight()) });
        }
      }
      if (s.model.beaconMat) { const k = 0.5 + 0.5 * Math.sin(game.time * 6 + s.id); s.model.beaconMat.color.setRGB(k, 0.15 * k, 0.1 * k); }
      updateMuzzles([s.model.muzzle], dt);
    } else if (s.type === 'engine' || s.type === 'reactor') {
      // positions updated by Dreadjaw controller
      if (s.burnT > 0) { s.burnT -= dt; if (Math.random() < 0.25) fxSparks(s.pos, 2, [1, 0.65, 0.25], 12); }
    }
  }
}

function damageStructure(s, dmg, hitPos, flags) {
  if (!s.alive) return;
  const p = game.player;
  if (s.type === 'reactor' && !s.exposed) {
    if (Math.random() < 0.5) AudioEng.shieldHit(audioPan(s.pos, p.pos, playerRight()));
    fxSparks(hitPos, 5, [0.5, 0.9, 1], 20);
    addWord(hitPos, 'SHIELDED', '#5BE7FF');
    return;
  }
  s.hp -= dmg; game.hits++; addCombo(1);
  fxSparks(hitPos, 4, [1, 0.78, 0.35], 18);
  game.hitMarkerT = 0.1;
  if (Math.random() < 0.6) AudioEng.hitTick(audioPan(hitPos, p.pos, playerRight()));
  if (s.hp <= 0) destroyStructure(s, hitPos, flags);
}

function destroyStructure(s, hitPos, flags) {
  if (!s.alive) return;
  s.alive = false; s.hp = 0;
  const p = game.player; const pan = audioPan(s.pos, p.pos, playerRight());
  addCombo(8); const gained = addScore(s.score || 200);
  game.kills++; game.hitMarkerT = 0.2; game.hitMarkerKill = true;
  if (s.type === 'flak') {
    fxExplosion(s.pos, 1.5); AudioEng.explosion(1.4, pan, 1); addWord(s.pos, 'KA-BOOM!', '#FFBF20', true);
    if (s.group.parent) s.group.parent.remove(s.group);
    game.shake = Math.min(1.5, game.shake + 0.5);
    if (game.mission && game.mission.onFlakDestroyed) game.mission.onFlakDestroyed(s);
  } else if (s.type === 'engine') {
    fxExplosion(s.pos, 1.5); AudioEng.explosion(1.4, pan, 1); AudioEng.breakApart(pan); addWord(s.pos, 'ENGINE DOWN!', '#FFBF20', true);
    if (s.obj) detachPart(s.obj, s.pos, 16, 1.5);
    game.shake = Math.min(1.6, game.shake + 0.55);
    if (game.mission && game.mission.onEngineDestroyed) game.mission.onEngineDestroyed(s);
  } else if (s.type === 'reactor') {
    fxExplosion(s.pos, 2.4); AudioEng.explosion(1.7, 0, 1.2); addWord(s.pos, 'REACTOR BREACH!', '#FFBF20', true);
    game.shake = 1.6;
    if (game.mission && game.mission.onReactorDestroyed) game.mission.onReactorDestroyed(s);
  }
}

function damageFreighter(amount, hitPos) {
  const m = game.mission; if (!m || !m.freighter || !m.freighter.alive) return;
  const f = m.freighter; f.hull = Math.max(0, f.hull - amount); f.hitFlash = 0.25;
  if (hitPos) { fxSparks(hitPos, 4, [0.5, 0.85, 1], 16); }
  const p = game.player; if (p) AudioEng.hitTick(audioPan(f.pos, p.pos, playerRight()));
  if (f.hull <= 0) {
    f.alive = false; fxExplosion(f.pos, 2.2); AudioEng.explosion(1.7, 0, 1.2); addWord(f.pos, 'FREIGHTER DOWN!', '#EF3618', true);
    for (let i = 0; i < 8; i++) spawnChunk(f.pos, 22, 2.0, true);
    if (f.model.group.parent) f.model.group.parent.remove(f.model.group);
    game.shake = 1.5;
    game.transitionT = 1.4; game.pendingResult = { win: false, reason: 'Freighter destroyed' };
  }
}

function dropBomb(e, tgt, isFreight) {
  const b = game.bombs.find(bb => !bb.active); if (!b) return;
  b.active = true; b.mesh.visible = true;
  b.pos.copy(e.pos); b.pos.y -= 3;
  _v1.copy(tgt.pos).sub(b.pos).normalize();
  b.vel.copy(_v1).multiplyScalar(50).addScaledVector(e.fwd, e.speed * 0.5);
  b.fuse = 5.5; b.target = tgt; b.owner = e;
  b.dmg = (isFreight ? 9 : 11) * DIFFS[game.difficulty].pressure;
  b.mesh.position.copy(b.pos);
  const p = game.player; if (p) AudioEng.tone({ f0: 900, f1: 280, dur: 0.55, type: 'sine', gain: 0.09, pan: audioPan(b.pos, p.pos, playerRight()) });
}

/* =====================================================================
   06_game.js (part C) : missions, objectives, orchestration
   ===================================================================== */
const START_POS = { metal: [0, 52, 40], gate: [0, 56, 75], freight: [-100, 74, 170], aces: [0, 62, 90] };

function queueSpawn(delay, fn) { game.spawnQueue.push({ delay, fn }); }
function processSpawnQueue(dt) {
  const cap = DIFFS[game.difficulty].cap;
  for (let i = 0; i < game.spawnQueue.length; i++) {
    const q = game.spawnQueue[i]; q.delay -= dt;
    if (q.delay <= 0 && activeAircraft() < cap) { game.spawnQueue.splice(i, 1); i--; q.fn(); }
  }
}
function randSpawnPos(center, distMin = 240, distMax = 320, yMin = 55, yMax = 130) {
  for (let k = 0; k < 6; k++) {
    const a = rand(TAU), d = rand(distMin, distMax);
    const x = center.x + Math.cos(a) * d, z = center.z + Math.sin(a) * d, y = rand(yMin, yMax);
    if (Math.hypot(x, z) < 700) return new THREE.Vector3(x, y, z);
  }
  return new THREE.Vector3(center.x + rand(-200, 200), rand(yMin, yMax), center.z - 260);
}
function towardPlayerDir() { const p = game.player; return _v1.set(0, 0, -1).applyQuaternion(p.quat).clone().normalize(); }
function setMissionSky(stage) {
  const m = game.mission; if (!m) return;
  m.stage = stage;
  const skyName = settings.weather === 'auto' ? m.def.sky[Math.min(stage, m.def.sky.length - 1)] : settings.weather;
  env.fixedWeather = settings.weather === 'auto' ? null : settings.weather;
  setTheme(skyName, game.mode === 'countdown' || game.mode === 'title');
}
function addMetalPlatforms() {
  const p1 = createGunPlatform(), p2 = createGunPlatform();
  p1.group.position.set(-30, 52, -285); p2.group.position.set(30, 52, -285);
  p1.group.rotation.y = 0.35; p2.group.rotation.y = -0.35;
  env.dynamicGroup.add(p1.group); env.dynamicGroup.add(p2.group);
  for (const [x, y, z] of [[-30, 55, -285], [30, 55, -285]]) {
    env.colliders.push({ pos: new THREE.Vector3(x, y, z), r: 11, name: 'gun platform', dynamic: true });
  }
  if (game.mission) { game.mission.platforms = [p1, p2]; }
}
function removeDynamic() {
  while (env.dynamicGroup.children.length) env.dynamicGroup.remove(env.dynamicGroup.children[0]);
  for (let i = env.colliders.length - 1; i >= 0; i--) if (env.colliders[i].dynamic) env.colliders.splice(i, 1);
}

/* ---------------------------- METAL STORM ---------------------------- */
function setupMetal() {
  const diff = DIFFS[game.difficulty]; const size = Math.round(diff.metalTotal / 3);
  const m = {
    id: 'metal', def: MISSIONS.metal, worldRadius: 700, wave: 1, waveSize: size, waveSpawned: 0, waveKilled: 0, waveCleared: 0, waveSpawnTotal: diff.metalTotal,
    totalEnemies: diff.metalTotal, flakTotal: 3, flakKilled: 0, enginesTotal: 4, enginesKilled: 0, reactorDead: false, breakupT: -1, breakupStep: 0,
    upgradePending: null, dreadjaw: null, platforms: [], stage: 0, allWavesDone: false, objText: '', objSub: '', objFill: 0, phaseTag: 'WAVE 1 / 3', cargo: null,
    hintT: 0, lastBeep: 0, breakupTick: 0, onEnemyKilled: metalEnemyKilled, onFlakDestroyed: metalFlakDestroyed, onEngineDestroyed: metalEngineDestroyed, onReactorDestroyed: metalReactorDestroyed
  };
  game.mission = m;
  addMetalPlatforms();
  metalStartWave(1, true);
  // opening toast
  toast('BOOST BETWEEN THE GUN PLATFORMS', 'METAL STORM', 'Test your guns on the Hunter crossing your reticle', 3.2, 'teal');
}
function metalWaveSpawn(kind, delay, opts = {}) {
  const m = game.mission;
  queueSpawn(delay, () => {
    if (!game.mission || game.mission !== m) return;
    const e = spawnEnemy(kind, { ...opts, wave: m.wave });
    if (e) m.waveSpawned++;
  });
}
function metalStartWave(n, initial = false) {
  const m = game.mission, p = game.player, size = m.waveSize;
  m.wave = n; m.waveSpawned = 0; m.waveKilled = 0; m.allWavesDone = false;
  setMissionSky(n - 1);
  if (n === 1) {
    const z0 = p.pos.z;
    // opening choreography: Hunter banks across the reticle; second plane dives in from the right
    metalWaveSpawn('hunter', 0.2, { pos: new THREE.Vector3(-62, 58, z0 - 180), dir: new THREE.Vector3(1, 0.04, 0.1).normalize(), role: 'attack', speedMul: 0.92 });
    metalWaveSpawn('hunter', 0.5, { pos: new THREE.Vector3(128, 112, z0 - 140), dir: new THREE.Vector3(-0.55, -0.34, -0.77).normalize(), role: 'attack', speedMul: 1.02, state: 'init' });
    for (let i = 2; i < size; i++) {
      metalWaveSpawn('hunter', 2.6 + (i - 2) * 1.8, { pos: randSpawnPos(p.pos, 260, 320), dir: towardPlayerDir(), role: i % 2 ? 'flank' : 'attack' });
    }
  } else if (n === 2) {
    // fresh contacts appear BEHIND the player: bomber + escort in close formation
    const fwd = _v1.set(0, 0, -1).applyQuaternion(p.quat).clone();
    const bpos = new THREE.Vector3(p.pos.x + 28, 88, p.pos.z + 285);
    const epos = new THREE.Vector3(p.pos.x + 58, 92, p.pos.z + 268);
    const bdir = _v2.copy(p.pos).sub(bpos).normalize().clone();
    metalWaveSpawn('bomber', 0.3, { pos: bpos, dir: bdir, target: 'player', role: 'bomber' });
    metalWaveSpawn('escort', 0.35, { pos: epos, dir: bdir.clone(), target: 'player', role: 'attack' });
    for (let i = 2; i < size; i++) {
      const pos = i % 2 === 0 ? new THREE.Vector3(p.pos.x - 120 - i * 20, 92, p.pos.z - 250) : new THREE.Vector3(p.pos.x + 110 + i * 15, 74, p.pos.z - 190);
      metalWaveSpawn('hunter', 1.4 + (i - 2) * 1.5, { pos, dir: _v2.copy(p.pos).sub(pos).normalize().clone(), role: i % 2 ? 'flank' : 'attack' });
    }
    banner('WAVE 2', 'BOMBER + ESCORT INBOUND', 'New contacts behind you — switch to the Tesla Cannon [2] and chain them', 2.8, 'teal');
    toast('SWITCH TO TESLA [2] — CHAIN THE BOMBER TO ITS ESCORT', 'FIELD TIP', 'Tesla arcs leap between targets within 58 m', 5.5, 'teal');
  } else if (n === 3) {
    for (let i = 0; i < size; i++) {
      const a = i / size * TAU + 0.6;
      const pos = new THREE.Vector3(Math.cos(a) * 300, 82 + (i % 2) * 24, -330 + Math.sin(a) * 150);
      metalWaveSpawn(i === 0 ? 'rammer' : 'hunter', 0.6 + i * 0.9, { pos, dir: _v2.copy(new THREE.Vector3(0, 85, -300)).sub(pos).normalize().clone(), role: i === 0 ? 'ram' : 'attack', target: 'player' });
    }
  }
}
function metalSpawnDreadjaw() {
  const m = game.mission, p = game.player, diff = DIFFS[game.difficulty];
  const model = createDreadjaw(); game.group.add(model.group);
  const dj = { group: model.group, model, pos: model.group.position, alive: true, angle: -1.98, center: new THREE.Vector3(0, 114, -400), engineStructs: [], reactorStruct: null, orbit: 0.068 };
  model.group.position.set(-78, 116, -558); m.dreadjaw = dj;
  for (let i = 0; i < 4; i++) {
    const eg = model.engines[i];
    const s = { id: ++game._sid, type: 'engine', name: 'DREADJAW ENGINE', isEnemy: false, isStructure: true, pos: new THREE.Vector3(), group: model.group, obj: eg.grp, engineIndex: i, hp: 135 * diff.enemyHp, maxHp: 135 * diff.enemyHp, radius: 3.9, alive: true, exposed: true, heavy: true, score: 300, vel: new THREE.Vector3(), missionRef: m };
    game.structures.push(s); dj.engineStructs.push(s);
  }
  const rs = { id: ++game._sid, type: 'reactor', name: 'DREADJAW REACTOR', isEnemy: false, isStructure: true, pos: new THREE.Vector3(), group: model.group, obj: model.reactor, hp: 210 * diff.enemyHp, maxHp: 210 * diff.enemyHp, radius: 4.2, alive: true, exposed: false, heavy: true, score: 1500, vel: new THREE.Vector3(), missionRef: m, burnT: 0 };
  game.structures.push(rs); dj.reactorStruct = rs;
  const flakPos = [new THREE.Vector3(-128, 86, -305), new THREE.Vector3(132, 88, -282), new THREE.Vector3(6, 98, -505)];
  for (const fp of flakPos) spawnFlak(fp, m);
  banner('DREADJAW INBOUND', 'ARMORED AIRSHIP', 'Kill its four engines, smash the flak batteries, then expose the reactor', 3.0, 'red');
  toast('KILL THE FOUR ENGINES', 'DREADJAW', 'The reactor stays shielded until every engine pod is destroyed', 4.5, 'red');
  setMissionSky(2);
}
function metalEnemyKilled(e, cause) {
  const m = game.mission; if (!m || m.id !== 'metal') return;
  if (m.wave <= 3 && e.wave === m.wave) m.waveKilled++;
  if (m.wave <= 3 && m.waveSpawned >= m.waveSize && m.waveKilled >= m.waveSize && m.waveCleared < m.wave && !m.upgradePending) {
    const cleared = m.wave;
    m.waveCleared = cleared;
    if (cleared === 1) {
      m.upgradePending = 't1';
      openUpgrade('t1', () => { m.upgradePending = null; metalStartWave(2); });
    } else if (cleared === 2) {
      m.upgradePending = 't2';
      openUpgrade('t2', () => { m.upgradePending = null; metalStartWave(3); metalSpawnDreadjaw(); });
    } else {
      m.allWavesDone = true;
      toast('PATROL WAVES CLEARED', 'WAVE 3 DOWN', 'Now finish the flak batteries and break the Dreadjaw', 3.0, 'teal');
    }
  }
}
function metalFlakDestroyed(s) {
  const m = game.mission; m.flakKilled++;
  if (m.flakKilled >= 3) { banner('FLAK BATTERIES DOWN', 'SKIES CLEARED', m.enginesKilled >= 4 ? 'The reactor is exposed — finish it' : 'Focus the Dreadjaw engines', 2.2, 'teal'); }
  else setWarning(`FLAK BATTERY DESTROYED ${m.flakKilled}/3`, 1.1);
}
function metalEngineDestroyed(s) {
  const m = game.mission; m.enginesKilled++;
  if (m.enginesKilled >= 4) {
    const rs = m.dreadjaw.reactorStruct; rs.exposed = true; m.dreadjaw.model.shield.visible = false; m.dreadjaw.model.shieldMat.opacity = 0;
    m.dreadjaw.model.coreMat.color.setHex(0xFFD45A); m.dreadjaw.model.coreGlow.material.opacity = 0.6;
    banner('REACTOR EXPOSED', 'ALL FOUR ENGINES DOWN', 'Hit the glowing reactor core to break the Dreadjaw', 2.6, 'teal');
    AudioEng.upgradeChime();
  } else setWarning(`ENGINE DESTROYED ${m.enginesKilled}/4`, 1.1);
}
function metalReactorDestroyed(s) {
  const m = game.mission; m.reactorDead = true; m.breakupT = 4.6; m.breakupStep = 0; m.breakupTick = 0;
  banner('DREADJAW BREAKING UP', 'REACTOR BREACH', 'Wreckage falling — brace for shockwave', 2.8, 'red');
  // clear remaining escorts and flak so the breakup plays cleanly
  for (const e of game.enemies) if (e.alive) { e.alive = false; if (e.model && e.model.group.parent) e.model.group.parent.remove(e.model.group); if (e.linkLine) e.linkLine.visible = false; }
  for (const st of game.structures) if (st.alive && st.type === 'flak') { st.alive = false; if (st.group.parent) st.group.parent.remove(st.group); }
  game.spawnQueue.length = 0;
  m.flakKilled = 3; m.enginesKilled = 4;
}
function metalDreadjawUpdate(dt) {
  const m = game.mission; const dj = m.dreadjaw; if (!dj || !dj.alive) return;
  const model = dj.model;
  if (m.breakupT > 0) {
    m.breakupT -= dt; m.breakupTick -= dt;
    // the dying airship lists, pitches over and sinks under its own weight while it comes apart
    const elapsed = 4.6 - m.breakupT;
    if (elapsed > 0.35) {
      const sinkV = 1.5 + (elapsed - 0.35) * 4.2;
      dj.pos.y -= sinkV * dt; dj.pos.x += 6 * dt * Math.sin(elapsed * 0.9);
      dj.group.rotateZ(dt * 0.16); dj.group.rotateX(dt * 0.07);
    }
    dj.group.updateMatrixWorld(true);
    if (m.breakupTick <= 0) {
      m.breakupTick = 0.22;
      const off = new THREE.Vector3(rand(-7, 7), rand(-5, 5), rand(-22, 22));
      off.applyQuaternion(dj.group.quaternion).add(dj.pos);
      fxExplosion(off, rand(0.9, 1.7));
      AudioEng.explosion(1.0, audioPan(off, game.player.pos, playerRight()), audioVol(off, game.player.pos, 250));
      for (let i = 0; i < 2; i++) spawnChunk(off, 16, 1.6, true);
      game.shake = Math.min(1.6, game.shake + 0.18);
      addWord(off, pick(['KA-BOOM!', 'KRAK!', 'BLAM!']), '#FFBF20', true);
    }
    // staged structural failures
    if (m.breakupT < 3.9 && !m.stageEngines) { m.stageEngines = true; for (const eg of model.engines) if (eg.grp.parent === dj.group) { const wp = eg.grp.getWorldPosition(new THREE.Vector3()); detachPart(eg.grp, wp, 15, 1.5); } AudioEng.breakApart(0); }
    if (m.breakupT < 2.9 && !m.stageGondola) { m.stageGondola = true; dj.group.updateMatrixWorld(true); for (let i = 0; i < 5; i++) { const p = new THREE.Vector3(rand(-4, 4), -7, rand(-8, 8)).applyQuaternion(dj.group.quaternion).add(dj.pos); spawnChunk(p, 14, 2.2, true); } }
    if (m.breakupT < 1.8 && !m.stageFins) { m.stageFins = true; for (let i = 0; i < 6; i++) { const p = new THREE.Vector3(rand(-6, 6), rand(-3, 6), rand(10, 26)).applyQuaternion(dj.group.quaternion).add(dj.pos); spawnChunk(p, 18, 2.0, true); } }
    if (m.breakupT < 0.9 && !m.stageCore) {
      m.stageCore = true; const wp = dj.group.getWorldPosition(new THREE.Vector3());
      fxExplosion(wp, 3.2); AudioEng.explosion(1.8, 0, 1.2); game.shake = 1.7; addWord(wp, 'KER-BOOM!', '#FFBF20', true);
      // shockwave: shoves the player's plane and rattles the camera — never kills, the fight is already won
      const pl = game.player;
      if (pl && pl.alive) {
        const dd = pl.pos.distanceTo(wp);
        if (dd < 170) {
          const k = 1 - dd / 170;
          pl.pos.y += 5 * k;
          const dmg = 14 * k;
          if (pl.armor - dmg > 1) applyPlayerDamage(dmg, 'shockwave', pl.pos.clone());
          game.shake = Math.min(1.8, game.shake + 0.7 * k);
          addWord(pl.pos, 'WHOOM!', '#FFF1D1', true);
        }
      }
      for (let i = 0; i < 10; i++) spawnChunk(wp, 28, 2.4, true);
      // split envelope halves into debris
      const env = model.env; if (env && env.parent) detachPart(env, wp, 22, 2.0);
      dj.group.visible = false;
    }
    if (m.breakupT <= 0) { m.breakupT = -1; dj.alive = false; endMission(true, 'Dreadjaw destroyed'); }
    return;
  }
  if (m.reactorDead) return;
  dj.angle += dj.orbit * dt;
  const a = dj.angle;
  dj.pos.set(dj.center.x + Math.cos(a) * 82, dj.center.y + Math.sin(a * 1.7) * 7, dj.center.z + Math.sin(a) * 70);
  _v1.set(-Math.sin(a) * 82, Math.cos(a * 1.7) * 7 * 1.7, Math.cos(a) * 70).normalize();
  quatLookDir(dj.group.quaternion, dj.pos, _v1);
  dj.group.updateMatrixWorld(true);
  for (const eg of model.engines) { eg.prop.rotation.z += dt * 7; if (eg.disc) eg.disc.material.opacity = 0.1; const k = 0.55 + 0.45 * Math.sin(game.time * 5 + eg.localPos.z); eg.beacon.material.color.setRGB(k, 0.15 * k, 0.1 * k); }
  for (const s of dj.engineStructs) if (s.alive) s.obj.getWorldPosition(s.pos);
  const rs = dj.reactorStruct; if (rs.alive) { rs.obj.getWorldPosition(rs.pos); const pulse = 0.5 + 0.5 * Math.sin(game.time * 6); if (rs.exposed) { model.coreMat.color.setRGB(1, 0.45 + pulse * 0.4, 0.15 + pulse * 0.25); model.coreGlow.material.opacity = 0.5 + pulse * 0.3; } }
  model.shield.visible = !rs.exposed;
  if (model.shield.visible) { model.shieldMat.opacity = 0.16 + Math.sin(game.time * 4) * 0.06; model.shield.rotation.z += dt * 0.5; }
  // reactor burn
  if (rs.burnT > 0) { rs.burnT -= dt; if (Math.random() < 0.3) fxSparks(rs.pos, 2, [1, 0.7, 0.3], 12); }
}
function updateMetal(dt) {
  const m = game.mission;
  metalDreadjawUpdate(dt);
  const doneWaves = m.waveCleared;
  let curKilled = 0; if (!m.allWavesDone && m.wave <= 3) curKilled = Math.min(m.waveSize, m.waveKilled);
  m.objFill = clamp01(((doneWaves * m.waveSize + curKilled) / (3 * m.waveSize)) * 0.42 + (m.flakKilled / 3) * 0.18 + (m.enginesKilled / 4) * 0.25 + (m.reactorDead ? 0.15 : 0));
  m.phaseTag = m.reactorDead ? 'BREAKUP' : (m.allWavesDone ? 'DREADJAW' : `WAVE ${m.wave} / 3`);
  if (m.reactorDead) m.objText = 'Dreadjaw breaking up!';
  else if (!m.allWavesDone) m.objText = `Clear patrol wave ${m.wave}`;
  else if (m.flakKilled < 3) m.objText = 'Smash the flak batteries';
  else if (m.enginesKilled < 4) m.objText = "Destroy Dreadjaw's 4 engines";
  else m.objText = 'Destroy the Dreadjaw reactor';
  m.objSub = `WAVES ${m.waveCleared}/3 · FLAK ${m.flakKilled}/3 · ENGINES ${m.enginesKilled}/4 · REACTOR ${m.reactorDead ? 'DOWN' : (m.enginesKilled >= 4 ? 'EXPOSED' : 'SHIELDED')} · HOSTILES ${aliveEnemies()}`;
}

/* ---------------------------- GATE CRASH ---------------------------- */
function setupGate() {
  const diff = DIFFS[game.difficulty];
  const m = {
    id: 'gate', def: MISSIONS.gate, worldRadius: 1750, timeLeft: diff.gateStart, timeAdd: diff.gateAdd, cleanBonus: diff.gateCleanBonus, next: 0, clean: 0, sector: 1, prevSigned: null,
    up1: false, up2: false, stage: 0, cargo: null, objText: '', objSub: '', objFill: 0, phaseTag: 'SECTOR 1 / 3', spawnFlags: {}, lastWarnSec: 0, gateT: 0,
    onEnemyKilled: () => { }
  };
  game.mission = m;
  // spline route across Brass Bay
  const pts = [[0, 56, 30], [-58, 64, -85], [42, 74, -195], [102, 68, -312], [24, 88, -432], [-96, 98, -522], [-154, 80, -642], [-68, 66, -762], [72, 84, -852], [166, 100, -962], [94, 76, -1092], [-28, 70, -1172], [-86, 64, -1292]];
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'catmullrom', 0.35);
  m.curve = curve;
  for (let i = 0; i < 12; i++) {
    const u = (i + 1) / 13;
    const center = curve.getPointAt(u), tangent = curve.getTangentAt(u).normalize();
    const g = createGate(i, 14);
    g.position.copy(center);
    g.quaternion.setFromUnitVectors(ZAX, tangent);
    game.group.add(g);
    game.gates.push({ group: g, center, normal: tangent, index: i, radius: 14, passed: false, userData: g.userData });
  }
  m.prevSigned = (game.player.pos.x - game.gates[0].center.x) * game.gates[0].normal.x + (game.player.pos.y - game.gates[0].center.y) * game.gates[0].normal.y + (game.player.pos.z - game.gates[0].center.z) * game.gates[0].normal.z;
  setMissionSky(0);
  toast('THREAD THE GOLDEN GATES', 'GATE CRASH', 'Each gate adds time — clean centre crossings add even more', 3.4, 'teal');
  gateSpawnInterceptors(1, 1);
  gateRefreshVisuals();
}
function gateRefreshVisuals() {
  const m = game.mission; if (!m || m.id !== 'gate') return;
  for (const gt of game.gates) {
    const u = gt.userData; const isNext = gt.index === m.next, isPassed = gt.passed;
    gt.group.visible = !isPassed;
    u.goldMat.emissiveIntensity = isNext ? 1.0 : 0.22;
    u.goldMat.color.setHex(isNext ? 0xFFD24A : 0xC99A2E);
    u.glowMatI.color.setHex(isNext ? 0xFFF2B0 : 0xE0A030);
    u.halo.visible = isNext;
    u.numMat.opacity = isNext ? 1 : 0.55;
  }
}
function gateSpawnInterceptors(afterGate, count) {
  const m = game.mission; if (!m || m.id !== 'gate') return;
  const idx = Math.min(11, afterGate + 2);
  const gt = game.gates[idx];
  for (let i = 0; i < count; i++) {
    queueSpawn(0.5 + i * 0.5, () => {
      const p = game.player;
      const pos = gt.center.clone().add(new THREE.Vector3(rand(-35, 35), rand(12, 28), 0)).addScaledVector(gt.normal, -rand(20, 60));
      pos.x += rand(-30, 30); pos.z += rand(-30, 30);
      const dir = _v1.copy(p.pos).sub(pos).normalize().clone();
      spawnEnemy(i % 2 ? 'hunter' : 'hunter', { pos, dir, role: i === 0 ? 'attack' : 'flank', target: 'player' });
    });
  }
}
function gatePassed() {
  const m = game.mission, gt = game.gates[m.next], p = game.player;
  const rel = _v1.copy(p.pos).sub(gt.center); const signed = rel.dot(gt.normal);
  const offVec = _v2.copy(rel).addScaledVector(gt.normal, -signed); const off = offVec.length();
  if (off > gt.radius) return; // flew outside the ring
  const clean = off < 3.8;
  gt.passed = true; m.next++; m.clean += clean ? 1 : 0;
  const add = m.timeAdd + (clean ? m.cleanBonus : 0);
  m.timeLeft = Math.min(m.timeLeft + add, 45);
  addScore(clean ? 180 : 100, true); addCombo(clean ? 4 : 2);
  const pan = audioPan(gt.center, p.pos, playerRight());
  AudioEng.gateChime(clean, pan);
  fxSparks(gt.center, clean ? 18 : 10, [1, 0.82, 0.35], 26, 1.4);
  addWord(gt.center, clean ? 'CLEAN CENTER!' : 'GATE!', '#FFBF20', clean);
  game.hitMarkerT = 0.16;
  banner(`GATE ${m.next} / 12`, clean ? 'CLEAN CENTER!' : 'GATE CLEARED', `+${add.toFixed(1)}s${clean ? ' incl. centre bonus' : ''} · ${m.timeLeft.toFixed(1)}s left`, 1.3, clean ? 'teal' : 'gold');
  // sector / upgrade
  if (m.next >= 12) { gateRefreshVisuals(); game.transitionT = 0.9; game.pendingResult = { win: true, reason: 'All 12 gates threaded' }; return; }
  if (m.next === 4 && !m.up1) { m.up1 = true; openUpgrade('t1'); }
  if (m.next === 8 && !m.up2) { m.up2 = true; openUpgrade('t2'); }
  // interceptors
  if (m.next === 2) gateSpawnInterceptors(2, 1);
  if (m.next === 5) gateSpawnInterceptors(5, 2);
  if (m.next === 8) gateSpawnInterceptors(8, 2);
  if (m.next === 11) gateSpawnInterceptors(11, 3);
  gateRefreshVisuals();
}
function updateGate(dt) {
  const m = game.mission, p = game.player, gt = game.gates[m.next];
  m.timeLeft -= dt; m.gateT += dt;
  if (m.timeLeft <= 0) { m.timeLeft = 0; if (!game.pendingResult) { game.pendingResult = { win: false, reason: 'Out of time' }; game.transitionT = 0.8; } }
  if (gt) {
    const rel = _v1.copy(p.pos).sub(gt.center); const signed = rel.dot(gt.normal);
    if (m.prevSigned !== null && m.prevSigned < 0 && signed >= 0) gatePassed();
    m.prevSigned = signed;
    // pulse next gate
    const pulse = 1 + Math.sin(m.gateT * 5) * 0.028; gt.group.scale.setScalar(pulse);
  }
  m.sector = Math.min(3, Math.floor(m.next / 4) + 1);
  m.phaseTag = `SECTOR ${m.sector} / 3`;
  m.objText = `Thread gate ${Math.min(12, m.next + 1)} of 12`;
  m.objSub = `TIME LEFT ${Math.max(0, m.timeLeft).toFixed(1)}s · CLEAN CENTERS ${m.clean} · HOSTILES ${aliveEnemies()}`;
  m.objFill = clamp01(m.next / 12);
  const sec = Math.floor(m.timeLeft);
  if (m.timeLeft < 5.5 && sec !== m.lastWarnSec) { m.lastWarnSec = sec; AudioEng.warningBeep(); }
  if (m.timeLeft < 5.5) setWarning(`HURRY — ${m.timeLeft.toFixed(1)}s`, 0.25);
}

/* ---------------------------- SKY FREIGHT ---------------------------- */
function setupFreight() {
  const diff = DIFFS[game.difficulty];
  const model = createFreighter(); game.group.add(model.group);
  const route = [new THREE.Vector3(-140, 74, 80), new THREE.Vector3(-40, 80, -90), new THREE.Vector3(80, 84, -40), new THREE.Vector3(170, 76, -200)];
  model.group.position.copy(route[0]);
  const m = {
    id: 'freight', def: MISSIONS.freight, worldRadius: 640, totalT: 0, leg: 0, legT: 0, hull: 100, up1: false, up2: false, stage: 0, route, events: [], evIdx: 0, legShown: 0,
    freighter: { model, group: model.group, pos: model.group.position, hull: 100, maxHull: 100, alive: true, vel: new THREE.Vector3(), radius: 11, hitFlash: 0, leg: 0 },
    cargo: { hull: 100, maxHull: 100 }, objText: '', objSub: '', objFill: 1, phaseTag: 'LEG 1 / 3', lastSec: -1,
    onEnemyKilled: () => { }
  };
  game.mission = m;
  m.events = buildFreightEvents(m, diff);
  setMissionSky(0);
  toast('PROTECT THE BLUE FREIGHTER', 'SKY FREIGHT', 'Bombers are marked with red diamonds — shoot them down before they drop', 4.2, 'teal');
  banner('SKY FREIGHT', 'ESCORT THE CARGO', 'Three 20-second legs · keep the cargo hull at 70% or better', 2.8, 'teal');
}
function buildFreightEvents(m, diff) {
  const ev = [];
  const add = (t, kind, offset, target, role) => ev.push({ t, fn: () => freightSpawn(m, kind, offset, target, role) });
  const hard = game.difficulty !== 'rookie', ace = game.difficulty === 'ace';
  // leg 1
  add(1.0, 'bomber', [-235, 18, -35], 'freighter', 'bomber');
  add(4.4, 'bomber', [225, 30, -125], 'freighter', 'bomber');
  add(6.6, 'hunter', [10, 30, 225], 'player', 'attack');
  if (hard) add(10.6, 'hunter', [215, 16, 25], 'freighter', 'attack');
  if (ace) add(13.6, 'hunter', [-205, 26, 45], 'player', 'flank');
  // leg 2
  add(21.0, 'bomber', [25, 44, -245], 'freighter', 'bomber');
  add(23.6, 'bomber', [22, 28, 235], 'freighter', 'bomber');
  if (hard) add(26.6, 'rammer', [195, 5, 55], 'freighter', 'ram');
  add(29.0, 'hunter', [-215, 20, -20], 'player', 'attack');
  if (ace) add(32.4, 'hunter', [0, 46, -225], 'freighter', 'attack');
  if (ace) add(34.6, 'bomber', [-225, 32, -85], 'freighter', 'bomber');
  // leg 3
  add(41.0, 'bomber', [-235, 32, 45], 'freighter', 'bomber');
  add(42.6, 'bomber', [235, 36, -35], 'freighter', 'bomber');
  if (ace) add(44.6, 'bomber', [0, 115, -215], 'freighter', 'bomber');
  if (hard) add(46.6, 'rammer', [-205, 7, 85], 'player', 'ram');
  add(48.6, 'hunter', [215, 22, 125], 'freighter', 'attack');
  add(51.0, 'hunter', [0, 32, 225], 'player', 'attack');
  if (ace) add(53.4, 'hunter', [-215, 42, -65], 'freighter', 'attack');
  if (hard) add(55.2, 'bomber', [5, 42, 235], 'freighter', 'bomber');
  ev.sort((a, b) => a.t - b.t);
  return ev;
}
function freightSpawn(m, kind, offset, target, role) {
  queueSpawn(0, () => {
    const f = m.freighter; if (!f.alive || game.mission !== m) return;
    const pos = f.pos.clone().add(new THREE.Vector3(offset[0], offset[1], offset[2]));
    const dir = _v1.copy(f.pos).sub(pos).normalize().clone();
    spawnEnemy(kind, { pos, dir, target, role: role || 'attack' });
    if (kind === 'bomber') {
      const p = game.player; AudioEng.warningBeep();
      toast('BOMBER INBOUND — RED DIAMOND', 'SKY FREIGHT', 'Intercept before it reaches the freighter', 1.8, 'red');
    }
  });
}
function updateFreight(dt) {
  const m = game.mission, f = m.freighter;
  if (!f.alive) return;
  m.totalT += dt;
  // upgrades pause the clock exactly on the leg boundaries
  if (m.totalT >= 20 && !m.up1) { m.totalT = 20; m.up1 = true; openUpgrade('t1'); return; }
  if (m.totalT >= 40 && !m.up2) { m.totalT = 40; m.up2 = true; openUpgrade('t2'); return; }
  if (m.totalT >= 60) { m.totalT = 60; f.hull = m.hull; endMission(true, 'Freighter delivered'); return; }
  const leg = Math.min(2, Math.floor(m.totalT / 20)); const lt = m.totalT - leg * 20;
  m.leg = leg; m.legT = lt;
  const A = m.route[leg], B = m.route[leg + 1];
  _v1.copy(B).sub(A); const segLen = _v1.length(); const dir = _v1.clone().normalize();
  f.pos.copy(A).addScaledVector(dir, segLen * (lt / 20));
  f.pos.y += Math.sin(game.time * 0.9) * 0.6;
  f.vel.copy(dir).multiplyScalar(segLen / 20);
  quatLookDir(f.group.quaternion, f.pos, dir);
  // gentle roll on hit
  if (f.hitFlash > 0) { f.hitFlash -= dt; f.group.quaternion.multiply(_q1.setFromAxisAngle(ZAX, Math.sin(game.time * 38) * 0.035)); }
  for (const pr of f.model.props) pr.rotation.z += dt * 16;
  for (const d of f.model.discs) d.material.opacity = 0.1;
  // damage smoke
  if (f.hull < 55) { f.smokeT = (f.smokeT || 0) - dt; if (f.smokeT <= 0) { f.smokeT = 0.12; fxSmokePuff(_v2.copy(f.pos).add(_v3.set(rand(-3, 3), 3, rand(-5, 5))), f.vel, 3.0, 0.2, 1.4); } }
  if (f.hull < 28 && Math.random() < 0.4) FX.add.spawn({ x: f.pos.x + rand(-4, 4), y: f.pos.y + rand(-2, 3), z: f.pos.z + rand(-6, 6), vx: rand(-2, 2), vy: rand(2, 6), vz: rand(-2, 2), life: 0.4, size: 4, sizeEnd: 1, color: [1, 0.65, 0.25], colorEnd: [1, 0.15, 0.03], alpha: 0.85 });
  // events
  while (m.evIdx < m.events.length && m.totalT >= m.events[m.evIdx].t) { const e = m.events[m.evIdx++]; e.fn(); }
  // leg change banners / sky
  const newLeg = leg;
  if (newLeg !== m.legShown) { m.legShown = newLeg; setMissionSky(newLeg); if (newLeg > 0) { banner(`LEG ${newLeg + 1} / 3`, 'FREIGHTER HOLDING COURSE', `Cargo hull ${Math.ceil(f.hull)}% · ${newLeg === 1 ? 'attacks from ahead and behind' : 'final push — protect the cargo'}`, 2.2, 'teal'); } }
  m.hull = f.hull; m.cargo.hull = f.hull;
  m.phaseTag = `LEG ${leg + 1} / 3`;
  const bombers = game.enemies.filter(e => e.alive && e.kind === 'bomber').length;
  m.objText = `Protect the freighter — leg ${leg + 1} of 3`;
  m.objSub = `CARGO HULL ${Math.ceil(f.hull)}% · ${Math.max(0, 20 - lt).toFixed(0)}s LEFT · BOMBERS ${bombers} · HOSTILES ${aliveEnemies()}`;
  m.objFill = clamp01(f.hull / 100);
  const sec = Math.ceil(20 - lt);
  if (f.hull < 35 && sec !== m.lastSec) { m.lastSec = sec; AudioEng.warningBeep(); setWarning('CARGO HULL CRITICAL', 0.9); }
}

/* ---------------------------- BLACK ACES ---------------------------- */
function setupAces() {
  const m = {
    id: 'aces', def: MISSIONS.aces, worldRadius: 720, phase: 0, ace: null, aces: ['redfang', 'ironmaw', 'voltviper'], defenders: [], phaseEscortsKilled: 0, phaseEscortsTotal: 2, phaseReserve: 0,
    transitioning: false, transitionT: 0, pendingUpgrade: null, nextPhase: -1, stage: 0, cargo: null, objText: '', objSub: '', objFill: 0, phaseTag: 'ACE 1 / 3',
    onEnemyKilled: aceEnemyKilled
  };
  game.mission = m;
  aceSpawnPhase(0);
}
function aceSpawnPhase(phase) {
  const m = game.mission; if (!m || m.id !== 'aces') return;
  const p = game.player; const kind = m.aces[phase]; const def = ENEMY_DEFS[kind];
  m.phase = phase; m.stage = phase === 2 ? 2 : (phase === 1 ? 1 : 0); setMissionSky(m.stage);
  m.phaseEscortsKilled = 0; m.defenders = []; m.transitioning = false; m.pendingUpgrade = null; m.nextPhase = -1;
  const fwd = _v1.set(0, 0, -1).applyQuaternion(p.quat).clone();
  const right = _v2.set(1, 0, 0).applyQuaternion(p.quat).clone();
  const acePos = p.pos.clone().addScaledVector(fwd, 235).addScaledVector(right, phase === 0 ? 0 : phase === 1 ? 50 : -55); acePos.y = clamp(p.pos.y + 22 + phase * 6, 60, 140);
  const dir = p.pos.clone().addScaledVector(fwd, 30).sub(acePos).normalize();
  const reserve = [0, 1, 2][phase]; m.phaseReserve = reserve;
  const ace = spawnEnemy(kind, { pos: acePos, dir, reserveLeft: reserve, aceIndex: phase });
  m.ace = ace; m.phaseEscortsTotal = 2 + reserve;
  // two initial linked escorts
  for (const side of [-1, 1]) {
    const epos = acePos.clone().addScaledVector(right, side * 30).addScaledVector(fwd, -6); epos.y += 5;
    const edir = _v3.copy(p.pos).sub(epos).normalize().clone();
    spawnEnemy('escort', { pos: epos, dir: edir, escortOf: ace, side, target: 'player' });
  }
  // independent defenders
  const nDef = [1, 2, 2][phase];
  for (let i = 0; i < nDef; i++) {
    queueSpawn(0.9 + i * 0.8, () => {
      if (game.mission !== m || !m.ace || !m.ace.alive) return;
      const kind2 = (phase === 2 && i === 1) ? 'rammer' : 'hunter';
      const pos = randSpawnPos(game.player.pos, 250, 310, 62, 120);
      const e = spawnEnemy(kind2, { pos, dir: _v1.copy(game.player.pos).sub(pos).normalize().clone(), target: 'player', role: kind2 === 'rammer' ? 'ram' : 'attack' });
      if (e) m.defenders.push(e);
    });
  }
  banner(`ACE ${phase + 1} / 3`, def.name, reserve > 0 ? `SHIELDED — destroy ${2 + reserve} linked escorts (${reserve} in reserve)` : 'SHIELDED — destroy its 2 linked escorts', 2.4, 'red');
  toast(`DESTROY ${def.name}'S LINKED ESCORTS`, 'BLACK ACES', 'Glowing beams show which escorts power the shield', 3.2, 'teal');
}
function breakAceShield(ace) {
  if (!ace || !ace.alive || !ace.shielded) return;
  ace.shielded = false;
  if (ace.shieldMesh) ace.shieldMesh.visible = false;
  for (const esc of ace.escorts) if (esc.linkLine) esc.linkLine.visible = false;
  fxSparks(ace.pos, 22, [0.5, 0.92, 1], 30, 1.3);
  AudioEng.breakApart(0); AudioEng.shieldHit(0);
  addWord(ace.pos, 'EXPOSED!', '#FFBF20', true);
  banner('SHIELD DOWN', ace.name + ' EXPOSED', 'Shoot down the ace before it re-engages', 1.8, 'teal');
}
function aceEnemyKilled(e, cause) {
  const m = game.mission; if (!m || m.id !== 'aces') return;
  if (e.isEscort && e.escortOf) {
    const ace = e.escortOf;
    ace.escorts = ace.escorts.filter(x => x !== e);
    if (!ace.alive) { if (e.linkLine) e.linkLine.visible = false; return; }
    m.phaseEscortsKilled++;
    if (ace.reserveLeft > 0) {
      ace.reserveLeft--; ace.pendingReserve++;
      queueSpawn(0.75, () => {
        ace.pendingReserve--;
        if (!ace.alive || game.mission !== m) return;
        const side = Math.random() < 0.5 ? -1 : 1;
        const r = _v1.set(1, 0, 0).applyQuaternion(ace.quat); const f = _v2.set(0, 0, -1).applyQuaternion(ace.quat);
        const pos = ace.pos.clone().addScaledVector(r, side * 28 * ace.scaleF).addScaledVector(f, 12);
        spawnEnemy('escort', { pos, dir: f.clone(), escortOf: ace, side, target: 'player' });
        setWarning('RESERVE ESCORT LAUNCHED', 1.1); AudioEng.warningBeep();
      });
    } else if (ace.escorts.filter(x => x.alive).length === 0 && ace.pendingReserve === 0) {
      breakAceShield(ace);
    }
    return;
  }
  if (e.isAce) {
    m.defenders = m.defenders.filter(x => x !== e);
    if (e.linkLine) e.linkLine.visible = false;
    for (const esc of e.escorts) { if (esc.linkLine) esc.linkLine.visible = false; if (esc.alive) destroyEnemy(esc, 'selfcrash', { pos: esc.pos.clone() }); }
    e.escorts = [];
    if (m.phase < 2) {
      m.transitioning = true; m.transitionT = 1.7; m.pendingUpgrade = m.phase === 0 ? 't1' : 't2'; m.nextPhase = m.phase + 1;
      banner('ACE DOWN', e.name + ' DESTROYED', m.phase === 0 ? 'Refit available — next hunt: Iron Maw' : 'Refit available — next hunt: Volt Viper', 2.0, 'teal');
    } else {
      m.transitioning = true; m.transitionT = 1.9; m.pendingUpgrade = null; m.nextPhase = -1;
      banner('VOLT VIPER DOWN', 'BLACK ACES BROKEN', 'All three aces destroyed', 2.2, 'teal');
    }
  }
}
function updateAces(dt) {
  const m = game.mission, ace = m.ace;
  if (m.transitioning) {
    m.transitionT -= dt;
    if (m.transitionT <= 0) {
      m.transitioning = false;
      if (m.pendingUpgrade) {
        const up = m.pendingUpgrade, nxt = m.nextPhase; m.pendingUpgrade = null; m.nextPhase = -1;
        openUpgrade(up, () => { aceSpawnPhase(nxt); });
      } else if (m.nextPhase === -1) {
        endMission(true, 'All three aces destroyed');
      } else {
        const nxt = m.nextPhase; m.nextPhase = -1; aceSpawnPhase(nxt);
      }
    }
  }
  if (ace && ace.alive) {
    if (ace.shielded && ace.escorts.filter(e => e.alive).length === 0 && ace.reserveLeft === 0 && ace.pendingReserve === 0) breakAceShield(ace);
    const aliveEsc = ace.escorts.filter(e => e.alive).length;
    const reserveTot = ace.reserveLeft + ace.pendingReserve;
    m.phaseTag = `ACE ${m.phase + 1} / 3`;
    if (ace.shielded) {
      m.objText = `Break ${ace.name}'s shield escorts`;
      m.objSub = `LINKED ESCORTS ${aliveEsc + reserveTot} · PHASE ${m.phase + 1}/3 · DEFENDERS ${m.defenders.filter(e => e.alive).length} · ACE SHIELDED`;
      m.objFill = clamp01((m.phase + 0.3 * (m.phaseEscortsKilled / Math.max(1, m.phaseEscortsTotal))) / 3);
    } else {
      m.objText = `Shoot down ${ace.name}`;
      m.objSub = `SHIELD DOWN · ACE ARMOR ${Math.ceil(clamp01(ace.hp / ace.maxHp) * 100)}% · PHASE ${m.phase + 1}/3`;
      m.objFill = clamp01((m.phase + 0.45 + 0.55 * (1 - clamp01(ace.hp / ace.maxHp))) / 3);
    }
  } else if (m.transitioning) {
    m.phaseTag = 'NEXT HUNT'; m.objText = 'Next ace inbound…'; m.objFill = clamp01((m.phase + 1) / 3);
  }
  // clean expired link lines
  for (const e of game.enemies) if (e.isEscort && !e.alive && e.linkLine) e.linkLine.visible = false;
}

/* ---------------------------- COMMON MISSION UPDATE / END ---------------------------- */
function updateMission(dt) {
  const m = game.mission; if (!m) return;
  if (m.id === 'metal') updateMetal(dt);
  else if (m.id === 'gate') updateGate(dt);
  else if (m.id === 'freight') updateFreight(dt);
  else if (m.id === 'aces') updateAces(dt);
}

function updateBullets(dt) {
  updatePBullets(dt); updateEBullets(dt); updateRockets(dt); updateArcs(dt);
}

function openUpgrade(tier, cb) {
  if (game.mode !== 'playing') { if (cb) cb(); return; }
  game.mode = 'upgrade'; game.upgrade = { tier, cb: cb || null };
  clearInputs(); AudioEng.upgradeChime();
  showUpgradeModal(tier);
}
function chooseUpgrade(id) {
  if (!game.upgrade) return;
  const tier = game.upgrade.tier, cb = game.upgrade.cb;
  const table = tier === 't1' ? MODS_T1 : MODS_T2;
  if (!table[id]) return;
  game.mods[tier] = id; game.upgrade = null; hideUpgradeModal();
  game.mode = 'playing'; clearInputs(); resetPointerCenter(); AudioEng.uiConfirm();
  const p = game.player; if (p) { p.invuln = Math.max(p.invuln, 0.8); p.armor = Math.min(p.maxArmor, p.armor + 12); }
  toast(table[id].name + ' INSTALLED', tier === 't1' ? 'TIER 1 REFIT' : 'TIER 2 REFIT', table[id].stat, 2.2, 'teal');
  if (cb) cb();
  updateLoadoutUI();
}

function endMission(win, reason) {
  if (game.mode === 'results') return;
  const m = game.mission, diff = DIFFS[game.difficulty];
  game.pendingResult = null; game.pendingRespawn = false;
  const p = game.player;
  const time = game.time;
  const accuracy = game.shots > 0 ? clamp01(game.hits / game.shots) : 0;
  let challenge = false, challengeText = MISSIONS[game.missionId].challenge;
  const hull = m && m.freighter ? m.freighter.hull : 100;
  if (win) {
    if (game.missionId === 'metal') challenge = time <= 95;
    else if (game.missionId === 'gate') challenge = time <= 45;
    else if (game.missionId === 'freight') challenge = hull >= 70;
    else if (game.missionId === 'aces') challenge = time <= 66;
  }
  const aircraftLost = !!(m && m.aircraftLost);
  const stars = win ? (1 + (aircraftLost ? 0 : 1) + (challenge ? 1 : 0)) : 0;
  const result = {
    win, reason: reason || '', missionId: game.missionId, difficulty: game.difficulty, plane: game.plane, time, score: game.score, accuracy,
    stars, aircraftLost, challenge, challengeText, hull, kills: game.kills, shots: game.shots, hits: game.hits, par: MISSIONS[game.missionId].par
  };
  result.record = recordMissionResult(result);
  game.results = result;
  game.mode = 'results'; clearInputs();
  if (win) AudioEng.victory(); else AudioEng.defeat();
  showResults(result);
}

/* ---------------------------- START / CLEANUP ---------------------------- */
function clearMissionWorld() {
  if (game.missionGroup) { /* not used */ }
  for (const e of game.enemies) { if (e.model && e.model.group && e.model.group.parent) e.model.group.parent.remove(e.model.group); if (e.linkLine && e.linkLine.parent) e.linkLine.parent.remove(e.linkLine); }
  for (const s of game.structures) { if (s.group && s.group !== (game.mission && game.mission.dreadjaw && game.mission.dreadjaw.group) && s.group.parent) s.group.parent.remove(s.group); }
  if (game.mission && game.mission.dreadjaw && game.mission.dreadjaw.group.parent) game.mission.dreadjaw.group.parent.remove(game.mission.dreadjaw.group);
  if (game.mission && game.mission.freighter && game.mission.freighter.group.parent) game.mission.freighter.group.parent.remove(game.mission.freighter.group);
  for (const gt of game.gates) if (gt.group.parent) gt.group.parent.remove(gt.group);
  for (const d of game.debris) { if (d.pool) d.mesh.visible = false; else if (d.mesh.parent) d.mesh.parent.remove(d.mesh); }
  for (const a of game.arcs) if (a.line.parent) a.line.parent.remove(a.line);
  for (const b of game.pbullets) { b.active = false; b.mesh.visible = false; }
  for (const b of game.ebullets) { b.active = false; b.mesh.visible = false; }
  for (const r of game.rocketPool) { r.active = false; r.mesh.visible = false; }
  for (const b of game.bombs) { b.active = false; b.mesh.visible = false; }
  if (game.player && game.player.model && game.player.model.group.parent) game.player.model.group.parent.remove(game.player.model.group);
  removeDynamic();
  game.enemies = []; game.structures = []; game.gates = []; game.debris = []; game.arcs = []; game.words = []; game.spawnQueue = [];
  game.mission = null; game.player = null; game.target = null; game.results = null; game.upgrade = null; game.afterUpgrade = null;
  game.cableLine.visible = false; game.pendingResult = null; game.transitionT = 0; game.upgrade = null;
  game.shake = 0; game.damageFlash = 0; game.hitMarkerT = 0; game.countdownT = 0; game.time = 0; game.score = 0; game.shots = 0; game.hits = 0; game.kills = 0; game.combo = { pts: 0, timer: 0, mult: 1 };
  game.words = []; game._eid = 0; game._sid = 0; game.ending = false; game.flightTime = 0;
  // reset shield/hit UI
  document.querySelectorAll('.comic-word').forEach(el => el.remove());
}

function startSortie(missionId, diff, plane, special) {
  game.missionId = missionId || game.missionId; game.difficulty = diff || game.difficulty; game.plane = plane || game.plane; game.special = special || game.special;
  game.mods = { t1: 'none', t2: 'none' };
  clearMissionWorld();
  hideAllModals(); hideTitle();
  const sp = START_POS[game.missionId] || START_POS.metal;
  createPlayer(game.plane, new THREE.Vector3(sp[0], sp[1], sp[2]), new THREE.Vector3(0, 0, -1));
  game.player.selectedSpecial = game.special;
  // mission setup (spawns initial content; simulation starts after countdown)
  if (game.missionId === 'metal') setupMetal();
  else if (game.missionId === 'gate') setupGate();
  else if (game.missionId === 'freight') setupFreight();
  else if (game.missionId === 'aces') setupAces();
  game.mode = 'countdown'; game.countdownT = 3.6; game.countdownStep = 4; game.camInit = false; game.time = 0; game.ending = false;
  showHUD(true); updateLoadoutUI(); showCountdown(true);
  clearInputs(); resetPointerCenter();
  updateCountdownUI(4);
  // hero camera behind the plane for countdown
  const p = game.player;
  game.camPos.copy(p.pos).add(_v1.set(5, 4, 14)); game.camLook.copy(p.pos).add(_v1.set(0, 1.5, -12)); game.camUp.set(0, 1, 0);
  env.camera.position.copy(game.camPos); env.camera.lookAt(game.camLook);
  AudioEng.setEngine({ ...engineState(), active: true, speedNorm: 0.15, firing: false });
}
function launchMission() {
  game.mode = 'playing'; game.countdownT = 0; showCountdown(false); clearInputs(); resetPointerCenter();
  game.camInit = false; game.flightTime = 0;
  const m = game.mission;
  banner(MISSIONS[game.missionId].name, 'MISSION START', m ? m.def.brief : '', 2.4, 'teal');
  AudioEng.countdownBeep(true);
}

/* ---------------------------- SIMULATION STEP ---------------------------- */
function stepSim(dt) {
  game.time += dt;
  if (game.combo.timer > 0) { game.combo.timer -= dt; if (game.combo.timer <= 0) { game.combo.pts = 0; game.combo.mult = 1; } }
  const p = game.player; if (!p) return;
  // input flags are applied per frame in applyInputToPlayer()
  p.firing = p.alive && inputState.fire && !p.overheated && game.mode === 'playing';
  updatePlayer(dt);
  processSpawnQueue(dt);
  for (const e of game.enemies) if (e.alive) updateEnemy(e, dt);
  updateStructures(dt);
  updateMission(dt);
  updateBullets(dt);
  updateDebris(dt);
  updateShieldLinks();
  game.shake = Math.max(0, game.shake - dt * 2.6);
  game.damageFlash = Math.max(0, game.damageFlash - dt * 2.8);
  game.hitMarkerT = Math.max(0, game.hitMarkerT - dt);
  if (game.grazeT > 0) game.grazeT -= dt;
  // pending result countdown (defeat / gate finish)
  if (game.pendingResult && game.mode === 'playing') {
    game.transitionT -= dt;
    if (game.transitionT <= 0) { const r = game.pendingResult; game.pendingResult = null; endMission(r.win, r.reason); }
  }
}
