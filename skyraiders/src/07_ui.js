/* =====================================================================
   07_ui.js : settings, save data, input devices, title hangar, gun range
   ===================================================================== */
const SAVE_KEY = 'skyraiders_metalstorm_hd_v1';
const settings = { weather: 'auto', sound: true };
const progress = { records: {}, totalStars: 0 };

/* ---------------------------- SAVE / PROGRESS ---------------------------- */
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && typeof d === 'object') {
        if (d.settings && typeof d.settings === 'object') {
          if (WEATHER_ORDER.includes(d.settings.weather)) settings.weather = d.settings.weather;
          settings.sound = d.settings.sound !== false;
        }
        if (d.records && typeof d.records === 'object') progress.records = d.records;
      }
    }
  } catch (e) { /* private mode / disabled storage */ }
  recountStars();
}
function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, settings: { weather: settings.weather, sound: settings.sound }, records: progress.records })); } catch (e) { /* ignore */ }
}
function recountStars() {
  let s = 0;
  for (const k in progress.records) { const r = progress.records[k]; if (r && r.stars) s += Math.max(0, Math.min(3, r.stars | 0)); }
  progress.totalStars = Math.min(36, s);
  return progress.totalStars;
}
function hasPerk(id) {
  const p = PERKS.find(x => x.id === id);
  return !!p && progress.totalStars >= p.stars;
}
function getRecord(missionId, diff) { return progress.records[missionId + ':' + diff] || null; }
function recordMissionResult(result) {
  const key = result.missionId + ':' + result.difficulty;
  const prev = progress.records[key] || { stars: 0, bestTime: null, bestScore: 0, clears: 0, bestHull: 0 };
  const beforePerks = PERKS.filter(p => progress.totalStars >= p.stars).map(p => p.id);
  const prevStars = progress.totalStars;
  const rec = { stars: prev.stars || 0, bestTime: prev.bestTime ?? null, bestScore: prev.bestScore || 0, clears: prev.clears || 0, bestHull: prev.bestHull || 0 };
  let newStars = false, newBestTime = false, newBestScore = false;
  if (result.win) {
    rec.clears++;
    if (result.stars > rec.stars) { rec.stars = result.stars; newStars = true; }
    if (rec.bestTime == null || result.time < rec.bestTime) { newBestTime = rec.bestTime != null; rec.bestTime = result.time; }
    if (result.score > rec.bestScore) { newBestScore = rec.bestScore > 0; rec.bestScore = result.score; }
    if (result.missionId === 'freight') rec.bestHull = Math.max(rec.bestHull, Math.round(result.hull || 0));
  } else if (result.score > rec.bestScore) {
    newBestScore = rec.bestScore > 0; rec.bestScore = result.score;
  }
  progress.records[key] = rec;
  recountStars();
  const unlocked = PERKS.filter(p => !beforePerks.includes(p.id) && progress.totalStars >= p.stars);
  saveGame();
  if (typeof refreshTitleUI === 'function' && game.mode !== 'playing' && game.mode !== 'countdown') refreshTitleUI();
  return { newStars, newBestTime, newBestScore, bestTime: rec.bestTime, bestScore: rec.bestScore, bestStars: rec.stars, totalStars: progress.totalStars, prevStars, unlocked: unlocked.map(p => ({ id: p.id, name: p.name, desc: p.desc, stars: p.stars })), rec };
}

/* ---------------------------- INPUT STATE ---------------------------- */
const inputState = { fire: false, mouseFire: false, keyFire: false, touchFire: false, middleBoost: false, touchBoost: false, stickX: 0, stickY: 0, stickActive: false, mouseX: 0, mouseY: 0, mouseActive: false };
const ptr = { x: 0, y: 0, armed: false, px: 0, py: 0, has: false };
const keys = new Set();
const FLIGHT_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyX', 'KeyC', 'KeyQ', 'KeyE', 'KeyF', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Escape', 'KeyP']);
const middle = { down: false, t: 0, boosted: false };

function syncFire() { inputState.fire = !!(inputState.mouseFire || inputState.keyFire || inputState.touchFire); }

function clearInputs() {
  keys.clear();
  inputState.mouseFire = false; inputState.keyFire = false; inputState.touchFire = false; inputState.fire = false;
  inputState.middleBoost = false; inputState.touchBoost = false; inputState.stickX = 0; inputState.stickY = 0; inputState.stickActive = false;
  middle.down = false; middle.boosted = false;
  if (typeof UI !== 'undefined' && UI.tFire) { UI.tFire.classList.remove('down'); UI.tBoost.classList.remove('down'); UI.tRoll.classList.remove('down'); UI.tSpecial.classList.remove('down'); }
  if (typeof UI !== 'undefined' && UI.stickKnob) UI.stickKnob.style.transform = 'translate(-50%,-50%)';
  if (typeof rangeState !== 'undefined') { rangeState.fireBtn = false; rangeState.fireCanvas = false; rangeState.firing = false; }
  if (typeof titleState !== 'undefined') { titleState.firing = false; }
  const p = game.player;
  if (p && p.inputs) { p.inputs.x = 0; p.inputs.y = 0; p.inputs.boost = false; p.inputs.roll = 0; p.inputs.fire = false; p.inputs.special = false; p.inputs.pursuit = false; }
}
function resetPointerCenter() {
  ptr.armed = false; ptr.has = false; ptr.px = ptr.x; ptr.py = ptr.y;
  inputState.mouseX = 0; inputState.mouseY = 0; inputState.mouseActive = false;
}
function mouseCurve(v) {
  const dead = 0.07, a = Math.abs(v);
  if (a <= dead) return 0;
  const t = (a - dead) / (1 - dead);
  return Math.sign(v) * Math.pow(t, 1.3);
}

function startRoll(dir) {
  const p = game.player; if (!p || !p.alive || game.mode !== 'playing' || p.rollT > 0.1) return;
  p.rollT = 0.62; p.rollDir = dir; p.rollVel = 0;
  AudioEng.noise({ type: 'bandpass', f0: 700, f1: 1500, q: 0.8, dur: 0.26, gain: 0.1, pan: dir * 0.35, attack: 0.03 });
}

/* Flight input is applied once per rendered frame (stepSim reads the flags). */
function applyInputToPlayer(dt) {
  const p = game.player; if (!p) return;
  const inp = p.inputs;
  if (game.mode !== 'playing' || !p.alive) {
    inp.x = damp(inp.x, 0, 20, dt); inp.y = damp(inp.y, 0, 20, dt); inp.boost = false; return;
  }
  let tx = 0, ty = 0, lam = 15;
  const kx = ((keys.has('KeyD') || keys.has('ArrowRight')) ? 1 : 0) - ((keys.has('KeyA') || keys.has('ArrowLeft')) ? 1 : 0);
  const ky = ((keys.has('KeyW') || keys.has('ArrowUp')) ? 1 : 0) - ((keys.has('KeyS') || keys.has('ArrowDown')) ? 1 : 0);
  const hasKey = kx !== 0 || ky !== 0;
  if (hasKey) { tx = kx; ty = ky; lam = 11; }
  else if (inputState.stickActive && (Math.abs(inputState.stickX) + Math.abs(inputState.stickY) > 0.02)) { tx = inputState.stickX; ty = inputState.stickY; lam = 17; }
  else if (ptr.armed) {
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    const nx = clamp((ptr.x - cx) / Math.max(1, cx), -1, 1), ny = clamp((ptr.y - cy) / Math.max(1, cy), -1, 1);
    tx = mouseCurve(nx); ty = -mouseCurve(ny);
    inputState.mouseX = tx; inputState.mouseY = ty; inputState.mouseActive = Math.abs(tx) + Math.abs(ty) > 0.001;
    lam = 16;
  } else { inputState.mouseActive = false; }
  inp.x = damp(inp.x, clamp(tx, -1, 1), lam, dt);
  inp.y = damp(inp.y, clamp(ty, -1, 1), lam, dt);
  inp.boost = !!(keys.has('ShiftLeft') || keys.has('ShiftRight') || inputState.middleBoost || inputState.touchBoost);
}

/* ---------------------------- INPUT BINDING ---------------------------- */
function isUiTarget(t) {
  if (!t || !t.closest) return false;
  return !!t.closest('button, .modal, .top-actions, .hero-left, .plane-cards, .special-cards, .diff-row, a, input, select, textarea');
}
function setTouchMode(on) { document.body.classList.toggle('touch-mode', !!on); }

function bindInput() {
  const app = $('app');
  window.addEventListener('mousemove', (e) => {
    if (Math.abs(e.clientX - ptr.x) + Math.abs(e.clientY - ptr.y) > 0.5) {
      if (game.mode === 'playing') ptr.armed = true;
    }
    ptr.x = e.clientX; ptr.y = e.clientY;
    if (document.body.classList.contains('touch-mode') && e.movementX !== undefined && (Math.abs(e.movementX) + Math.abs(e.movementY) > 1)) setTouchMode(false);
  });
  window.addEventListener('mousedown', (e) => {
    if (isUiTarget(e.target)) return;
    if (game.mode === 'title') {
      if (e.button === 0) { titleFireStart(); }
      return;
    }
    if (game.mode === 'range') {
      if (e.button === 0) { rangeState.fireCanvas = true; e.preventDefault(); }
      return;
    }
    if (game.mode !== 'playing') return;
    if (e.button === 0) { inputState.mouseFire = true; syncFire(); e.preventDefault(); }
    else if (e.button === 2) { e.preventDefault(); if (game.player) fireSpecial(); }
    else if (e.button === 1) {
      e.preventDefault();
      middle.down = true; middle.t = 0; middle.boosted = false;
    }
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) {
      if (inputState.mouseFire) { inputState.mouseFire = false; syncFire(); }
      if (rangeState.fireCanvas) rangeState.fireCanvas = false;
      if (titleState.firing) titleFireStop();
    } else if (e.button === 1) {
      if (middle.down) {
        if (!middle.boosted) startRoll(1);
        middle.down = false; middle.boosted = false; inputState.middleBoost = false;
      }
    }
  });
  window.addEventListener('contextmenu', (e) => { e.preventDefault(); });
  window.addEventListener('auxclick', (e) => { e.preventDefault(); });
  window.addEventListener('wheel', (e) => {
    if (game.mode === 'playing') { cycleSpecial(e.deltaY > 0 ? 1 : -1); e.preventDefault(); }
  }, { passive: false });
  window.addEventListener('blur', () => { clearInputs(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInputs(); if (game.mode === 'playing') pauseGame(); } });

  window.addEventListener('keydown', (e) => {
    const k = e.code;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (game.mode === 'upgrade') {
      if (k === 'Digit1' || k === 'Digit2' || k === 'Digit3') {
        const ids = game.upgrade && game.upgrade.tier === 't1' ? ['heavy', 'belt', 'scatter'] : ['arc', 'blast', 'frost'];
        chooseUpgrade(ids[+k.slice(5) - 1]); e.preventDefault();
      }
      return;
    }
    if (e.repeat) { if (FLIGHT_KEYS.has(k)) e.preventDefault(); return; }
    if (k === 'Escape' || k === 'KeyP') {
      if (anyModalOpen()) { closeTopModal(); e.preventDefault(); return; }
      if (game.mode === 'playing') { pauseGame(); e.preventDefault(); return; }
      if (game.mode === 'paused') { resumeGame(); e.preventDefault(); return; }
      if (game.mode === 'range') { closeGunRange(); e.preventDefault(); return; }
      return;
    }
    if (game.mode === 'title') {
      if (k === 'Enter') { startSelectedSortie(); e.preventDefault(); }
      else if (k === 'Space' && !titleState.firing) { titleFireStart(); e.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'ArrowLeft') { cyclePlane(k === 'ArrowRight' ? 1 : -1); e.preventDefault(); }
      return;
    }
    if (game.mode === 'range') {
      if (k === 'Space') { inputState.keyFire = e.type === 'keydown'; rangeState.keyFire = true; e.preventDefault(); }
      if (k === 'Digit1' || k === 'Digit2' || k === 'Digit3' || k === 'Digit4') { selectSpecial(SPECIAL_ORDER[+k.slice(5) - 1], true); refreshSpecialCards(); refreshRangeSpecial(); e.preventDefault(); }
      if (k === 'KeyX') { rangeTestSpecial(); e.preventDefault(); }
      return;
    }
    if (game.mode === 'results' || game.mode === 'paused') return;
    if (game.mode !== 'playing' && game.mode !== 'countdown') return;
    if (!FLIGHT_KEYS.has(k)) return;
    e.preventDefault();
    keys.add(k);
    if (game.mode === 'countdown') return;
    if (k === 'Space') { inputState.keyFire = true; syncFire(); }
    else if (k === 'KeyX') fireSpecial();
    else if (k === 'KeyC') cycleSpecial(1);
    else if (k === 'KeyQ') startRoll(-1);
    else if (k === 'KeyE') startRoll(1);
    else if (k === 'KeyF') togglePursuit();
    else if (k === 'Digit1' || k === 'Digit2' || k === 'Digit3' || k === 'Digit4') selectSpecial(SPECIAL_ORDER[+k.slice(5) - 1]);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.code;
    keys.delete(k);
    if (k === 'Space') {
      inputState.keyFire = false; syncFire(); rangeState.keyFire = false;
      if (game.mode === 'title') titleFireStop();
    }
  });

  /* ---- touch controls ---- */
  window.addEventListener('touchstart', () => { if (game.mode === 'playing' || game.mode === 'title' || game.mode === 'range') setTouchMode(true); }, { passive: true });
  const stick = UI.touchStick, knob = UI.stickKnob;
  let stickId = null;
  const stickMove = (e) => {
    if (stickId === null || e.pointerId !== stickId) return;
    const r = stick.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, rad = r.width * 0.42;
    let dx = (e.clientX - cx) / rad, dy = (e.clientY - cy) / rad;
    const len = Math.hypot(dx, dy); if (len > 1) { dx /= len; dy /= len; }
    inputState.stickX = dx; inputState.stickY = -dy; inputState.stickActive = true;
    knob.style.transform = `translate(calc(-50% + ${dx * rad}px), calc(-50% + ${dy * rad}px))`;
    e.preventDefault();
  };
  const stickEnd = (e) => {
    if (stickId === null || (e && e.pointerId !== stickId)) return;
    stickId = null; inputState.stickActive = false; inputState.stickX = 0; inputState.stickY = 0;
    knob.style.transform = 'translate(-50%,-50%)';
  };
  stick.addEventListener('pointerdown', (e) => { stickId = e.pointerId; try { stick.setPointerCapture(e.pointerId); } catch (err) { } setTouchMode(true); stickMove(e); e.preventDefault(); });
  stick.addEventListener('pointermove', stickMove);
  stick.addEventListener('pointerup', stickEnd);
  stick.addEventListener('pointercancel', stickEnd);
  stick.addEventListener('lostpointercapture', stickEnd);

  const hold = (el, down, up) => {
    el.addEventListener('pointerdown', (e) => { setTouchMode(true); el.classList.add('down'); try { el.setPointerCapture(e.pointerId); } catch (err) { } down(); e.preventDefault(); });
    const end = (e) => { el.classList.remove('down'); if (up) up(); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  };
  hold(UI.tFire, () => { inputState.touchFire = true; syncFire(); }, () => { inputState.touchFire = false; syncFire(); });
  hold(UI.tBoost, () => { inputState.touchBoost = true; }, () => { inputState.touchBoost = false; });
  hold(UI.tSpecial, () => { if (game.mode === 'playing') fireSpecial(); });
  hold(UI.tRoll, () => { if (game.mode === 'playing') startRoll(1); });
  hold(UI.tPursueT, () => { togglePursuit(); });
}

function cyclePlane(dir) {
  const i = PLANE_ORDER.indexOf(game.plane);
  game.plane = PLANE_ORDER[(i + dir + PLANE_ORDER.length) % PLANE_ORDER.length];
  AudioEng.uiClick();
  refreshTitlePlane();
}

/* ---------------------------- TITLE HANGAR (3D) ---------------------------- */
const titleState = { model: null, t: 0, fireT: 0, firing: false, gunSide: -1, tracers: [], baseY: 88, base: new THREE.Vector3(6, 88, 26), shotT: 0, recoil: 0 };

function ensureTitleTracers() {
  if (titleState.tracers.length) return;
  const geo = gCylZ(0.1, 0.1, 1, 5);
  const mat = basicMat(0xFFD66A);
  for (let i = 0; i < 40; i++) {
    const m = new THREE.Mesh(geo, mat); m.visible = false; m.frustumCulled = false; game.group.add(m);
    titleState.tracers.push({ mesh: m, active: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0 });
  }
}
function createTitlePlane() {
  removeTitlePlane();
  const model = buildPlayerPlane(game.plane);
  model.group.position.copy(titleState.base);
  model.group.rotation.set(0, 0.42, 0);
  game.group.add(model.group);
  titleState.model = model;
  titleState.t = 0;
  for (const d of model.spinDiscs) if (d && d.material) d.material.opacity = 0.12;
  ensureTitleTracers();
  const p = model.pilot; if (p) animateOrc(p, 0, 0, 0.5);
}
function removeTitlePlane() {
  if (titleState.model && titleState.model.group.parent) titleState.model.group.parent.remove(titleState.model.group);
  titleState.model = null; titleState.firing = false;
  for (const t of titleState.tracers) { t.active = false; t.mesh.visible = false; }
}
function titleFireStart() {
  if (game.mode !== 'title' || !titleState.model) return;
  AudioEng.init();
  titleState.firing = true; titleState.fireT = 0;
}
function titleFireStop() { titleState.firing = false; }

function titleSpawnTracer(model) {
  const t = titleState.tracers.find(x => !x.active); if (!t) return;
  const def = PLANES[game.plane];
  const muzzles = model.muzzles;
  let mz;
  if (def.id === 'yellowjacket') mz = muzzles[0];
  else { titleState.gunSide = -titleState.gunSide; mz = muzzles[titleState.gunSide < 0 ? 0 : 1]; }
  const gunIdx = def.id === 'yellowjacket' ? 0 : (titleState.gunSide < 0 ? 0 : 1);
  const gun = model.guns[gunIdx];
  if (gun) gun.recoil = Math.min(1.4, gun.recoil + def.recoil * 0.5);
  flashMuzzle(mz, def.id === 'tusk' ? 1.25 : def.id === 'yellowjacket' ? 0.95 : 1.1);
  if (model.exhausts.length) fxMuzzleSmoke(mz.obj.getWorldPosition(new THREE.Vector3()), null);
  AudioEng.playGun(def.id, { take: AudioEng.nextTake(def.id), pan: def.id === 'yellowjacket' ? 0 : (titleState.gunSide < 0 ? -0.42 : 0.42), mods: { t1: 'none', t2: 'none' } });
  model.group.updateMatrixWorld(true);
  const origin = mz.obj.getWorldPosition(new THREE.Vector3());
  const dir = new THREE.Vector3(rand(-0.012, 0.012), rand(-0.012, 0.012), -1).applyQuaternion(model.group.quaternion).normalize();
  t.active = true; t.life = 1.0; t.pos.copy(origin); t.vel.copy(dir).multiplyScalar(520);
  t.mesh.visible = true; t.mesh.material = game.tracerMats ? (def.id === 'tusk' ? game.tracerMats.redBig : game.tracerMats.gold) : null;
  const thick = def.id === 'tusk' ? 1.6 : def.id === 'yellowjacket' ? 0.8 : 1.1;
  t.mesh.position.copy(origin); t.mesh.lookAt(_v1.copy(origin).add(t.vel));
  t.mesh.scale.set(thick, thick, def.id === 'tusk' ? 8 : 6);
  titleState.shotT = 0.12;
}

function updateTitle(dt) {
  const ts = titleState, model = ts.model; if (!model) return;
  ts.t += dt;
  const t = ts.t, def = PLANES[game.plane];
  // gentle hover animation
  const bob = Math.sin(t * 0.85) * 0.55;
  model.group.position.set(ts.base.x, ts.base.y + bob, ts.base.z);
  model.group.rotation.set(Math.sin(t * 0.42) * 0.05, 0.42 + Math.sin(t * 0.27) * 0.24, Math.sin(t * 0.6) * 0.11);
  const spin = (def.id === 'yellowjacket' ? 34 : def.id === 'tusk' ? 26 : 30) + 14;
  for (const pr of model.props) pr.rotation.z += spin * dt * (pr.userData.spinDir || 1);
  for (const d of model.spinDiscs) if (d && d.material) d.material.opacity = 0.12 + Math.sin(t * 2) * 0.02;
  // control surfaces breathe slowly
  for (const el of model.elevators) el.grp.rotation.x = Math.sin(t * 1.1) * 0.12;
  if (model.rudder) model.rudder.rotation.y = Math.sin(t * 0.8) * 0.16;
  for (const a of model.ailerons) a.grp.rotation.x = Math.sin(t * 0.9 + 1) * 0.1 * (a.side || 1);
  animateOrc(model.pilot, dt, t, ts.firing ? 1.0 : 0.45);
  updateMuzzles(model.muzzles, dt);
  for (const g of model.guns) { if (g.recoil > 0) g.recoil = Math.max(0, g.recoil - dt * 7); g.grp.position.z = g.restZ + g.recoil * 0.22; }
  if (model.gatling) model.gatling.rotation.z += (ts.firing ? 30 : 0) * dt;
  if (ts.shotT > 0) ts.shotT -= dt;
  if (ts.firing) {
    ts.fireT -= dt;
    if (ts.fireT <= 0) {
      ts.fireT = 1 / (def.fireRate * 0.92);
      titleSpawnTracer(model);
      AudioEng.setEngine({ plane: game.plane, speedNorm: 0.08, boosting: false, firing: true, active: true, title: true });
    }
  }
  // tracers
  for (const tr of ts.tracers) {
    if (!tr.active) continue;
    tr.life -= dt; tr.pos.addScaledVector(tr.vel, dt);
    if (tr.life <= 0 || tr.pos.y < 1) {
      if (tr.pos.y < 3 && tr.life > 0) fxSplash(tr.pos, 0.5);
      tr.active = false; tr.mesh.visible = false; continue;
    }
    tr.mesh.position.copy(tr.pos);
  }
  // engine audio
  if (AudioEng.ready) AudioEng.setEngine({ plane: game.plane, speedNorm: 0.12 + Math.sin(t * 0.6) * 0.03, boosting: false, firing: ts.firing, active: true, title: true });
}

/* ---------------------------- GUN RANGE ---------------------------- */
const rangeState = { active: false, drone: null, droneHome: new THREE.Vector3(0, 92, 85), droneBaseY: 92, respawnT: 0, fireBtn: false, fireCanvas: false, keyFire: false, firing: false, specialCd: 0, dmgAcc: 0, dmgShowT: 0, prevHp: 400, statusT: 0, shotT: 0, lastHp: 400, totalDmg: 0 };

function createRangeDrone() {
  const g = new THREE.Group();
  P(g, gSph(3.2, 12, 9), toonMat(0xEF3618), 0, 0, 0, { outline: 0.05, edges: true });
  P(g, gTorus(3.5, 0.26, 6, 20), MAT.gold, 0, 0, 0, { rx: Math.PI / 2, outline: 0.04 });
  P(g, gTorus(3.5, 0.26, 6, 20), MAT.ivory, 0, 0, 0, { outline: 0.04 });
  P(g, gCylZ(0.9, 0.9, 0.5, 10), MAT.ivory, 0, 0, -3.3, { outline: 0.05 });
  P(g, gConeZ(0.9, 1.1, 10), MAT.red, 0, 0, -4.1, { outline: 0.05 });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; P(g, gBox(0.3, 1.6, 2.2), MAT.darkSteel, Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0.4, { rz: a, edges: true }); }
  // bullseye rings
  const ringMat = basicMat(0xFFF1D1);
  P(g, gTorus(1.5, 0.14, 5, 16), ringMat, 0, 0, -3.58);
  P(g, gSph(0.42, 8, 6), basicMat(0xFFBF20), 0, 0, -3.62);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.soft, color: 0xFF5A30, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(12); g.add(sp);
  return { group: g };
}

function openGunRange() {
  if (game.mode !== 'title') return;
  AudioEng.init();
  hideAllModals();
  if (titleState.model) titleState.model.group.visible = false;
  titleState.firing = false;
  clearMissionWorld();
  game.mode = 'range';
  game.mods = { t1: 'none', t2: 'none' };
  const pos = new THREE.Vector3(0, 92, 150);
  const p = createPlayer(game.plane, pos, new THREE.Vector3(0, 0, -1));
  p.invuln = 999; p.armor = p.maxArmor; p.selectedSpecial = game.special;
  p.fireCd = 0; p.heat = 0; p.overheated = false;
  game._sid = game._sid || 0;
  // target drone 65 m ahead
  const dm = createRangeDrone();
  rangeState.droneHome.set(pos.x, pos.y, pos.z - 65);
  dm.group.position.copy(rangeState.droneHome);
  game.group.add(dm.group);
  const drone = { id: ++game._sid, type: 'drone', name: 'TARGET DRONE', isEnemy: false, isStructure: true, pos: dm.group.position, group: dm.group, model: dm, hp: 420, maxHp: 420, radius: 4.6, alive: true, score: 0, heavy: true, exposed: true, vel: new THREE.Vector3(), burnT: 0, stunT: 0 };
  game.structures.push(drone);
  rangeState.drone = drone; rangeState.droneBaseY = rangeState.droneHome.y;
  rangeState.respawnT = 0; rangeState.dmgAcc = 0; rangeState.dmgShowT = 0; rangeState.prevHp = drone.hp; rangeState.lastHp = drone.hp; rangeState.totalDmg = 0;
  rangeState.fireBtn = false; rangeState.fireCanvas = false; rangeState.keyFire = false; rangeState.firing = false; rangeState.specialCd = 0; rangeState.statusT = 0;
  game.camInit = false;
  document.body.classList.add('range-mode');
  $('gunRangeModal').classList.remove('hidden');
  refreshRangeChips(); refreshRangeSpecial(); updateRangeStatsUI();
  AudioEng.uiConfirm();
}
function closeGunRange(silent = false) {
  if (!rangeState.active && game.mode !== 'range') { return; }
  rangeState.active = false; rangeState.firing = false;
  document.body.classList.remove('range-mode');
  $('gunRangeModal').classList.add('hidden');
  clearMissionWorld();
  for (const w of rangeStateWordEls()) w.remove();
  rangeState.drone = null;
  game.mode = 'title';
  clearInputs();
  if (titleState.model) titleState.model.group.visible = true;
  env.camera.clearViewOffset();
  applyViewOffset();
  if (!silent) AudioEng.uiClick();
  refreshTitleUI();
}
function rangeStateWordEls() { return Array.from(document.querySelectorAll('#comicWords .comic-word')); }

function refreshRangeChips() {
  const mk = (tier, table, order) => {
    const box = tier === 't1' ? UI.rangeT1 : UI.rangeT2;
    box.innerHTML = '';
    for (const id of order) {
      const m = table[id];
      const b = document.createElement('button');
      b.className = 'mod-chip' + (game.mods[tier] === id ? ' on' : '');
      b.innerHTML = `<span>${m.name}</span>`;
      b.title = m.desc + ' — ' + m.stat;
      b.addEventListener('click', () => { game.mods[tier] = id; AudioEng.uiClick(); refreshRangeChips(); updateRangeStatsUI(); });
      box.appendChild(b);
    }
  };
  mk('t1', MODS_T1, ['none', 'heavy', 'belt', 'scatter']);
  mk('t2', MODS_T2, ['none', 'arc', 'blast', 'frost']);
  refreshSpecialCards();
}
function refreshRangeSpecial() {
  const sp = SPECIALS[game.special];
  if (UI.btnTestSpecial) UI.btnTestSpecial.querySelector('span').textContent = 'TEST ' + sp.short;
  if (UI.rangeSub) UI.rangeSub.innerHTML = `Mix any Tier 1 and Tier 2 modification, then hold <b>TEST FIRE</b> to hear and see the difference. Special armed: <b style="color:${sp.css}">${sp.name}</b> (keys 1-4 or the cards behind).`;
}
function rangeStats() {
  const p = game.player; if (!p) return { dps: 0, heat: 0, spreadDeg: 0, rate: 0, dmg: 0, pellets: 1, heatPer: 0 };
  const def = p.def, t1 = MODS_T1[game.mods.t1] || MODS_T1.none, t2 = game.mods.t2;
  const pellets = t1.pellets || 1, rate = def.fireRate * (t1.rate || 1), dmg = def.dmg * (t1.dmg || 1), heatPer = def.heatPerShot * (t1.heat || 1) * (t2 === 'frost' ? 0.6 : 1), spread = def.spread * (t1.spread || 1);
  return { dps: Math.round(rate * pellets * dmg), heat: +(rate * heatPer).toFixed(1), spreadDeg: +(spread * 2 * 180 / Math.PI).toFixed(1), rate, dmg, pellets, heatPer };
}
function updateRangeStatsUI() {
  const s = rangeStats();
  UI.rsDps.innerHTML = `${s.dps} <small>${s.pellets > 1 ? '×' + s.pellets : ''}</small>`;
  UI.rsHeat.textContent = s.heat + '%';
  UI.rsSpread.textContent = s.spreadDeg + '°';
}

function rangeTestSpecial() {
  if (game.mode !== 'range') return;
  const p = game.player, drone = rangeState.drone; if (!p || !p.alive) return;
  if (rangeState.specialCd > 0) { setRangeStatus(SPECIALS[game.special].short + ' CYCLING — ' + rangeState.specialCd.toFixed(1) + 's'); return; }
  if (!drone || !drone.alive) { setRangeStatus('TARGET DRONE RESPAWNING…'); return; }
  const id = game.special; const sp = SPECIALS[id];
  rangeState.specialCd = 1.6;
  p.model.group.updateMatrixWorld(true);
  if (id === 'rocket') {
    for (let i = 0; i < 6; i++) {
      const r = game.rocketPool.find(rr => !rr.active); if (!r) break;
      const hp = p.model.hardpoints[i % p.model.hardpoints.length] || p.model.group;
      r.active = true; r.mesh.visible = true; r.pos.copy(hp.getWorldPosition(new THREE.Vector3())); r.pos.y -= 0.4; r.pos.x += rand(-0.4, 0.4);
      r.vel.copy(_v1.set(rand(-1, 1) * 9, rand(2, 6), 0).applyQuaternion(p.quat)).addScaledVector(_v2.set(0, 0, -1).applyQuaternion(p.quat), p.speed + 12);
      r.target = drone; r.delay = i * 0.075; r.life = 6.5; r.dmg = 55; r.trailT = 0; r.speed = 114; r.decoy = null; r.exploded = false; r.launched = false;
      r.mesh.position.copy(r.pos); r.mesh.quaternion.copy(p.quat);
    }
    AudioEng.rocketLaunch(-0.2);
    setRangeStatus('ROCKET SWARM AWAY — six guided rockets');
  } else if (id === 'tesla') {
    let from = p.pos.clone().addScaledVector(_v1.set(0, 0, -1).applyQuaternion(p.quat), 4);
    addArc(from, drone.pos, 0x9FF7FF, 0.34, 10, 3.4);
    AudioEng.teslaZap(0, 2);
    fxSparks(drone.pos, 16, [0.55, 0.92, 1], 28);
    addWord(drone.pos, 'ZAP!', '#8FF6FF', true);
    damageStructure(drone, 46, drone.pos.clone(), {});
  } else if (id === 'flame') {
    p.flameT = 1.35; p._flameOn = true;
    AudioEng.flameStart();
    setRangeStatus('FLAMETHROWER — short wide cone, sets targets burning');
  } else if (id === 'harpoon') {
    const start = p.pos.clone().addScaledVector(_v1.set(0, 0, -1).applyQuaternion(p.quat), 4);
    const dir = _v2.copy(drone.pos).sub(start).normalize().clone();
    p.harpoon = { phase: 'flying', target: drone, pos: start, vel: dir.multiplyScalar(210), t: 0, tick: 0 };
    AudioEng.harpoonFire(0);
    addWord(drone.pos, 'HARPOON!', '#D9A0FF');
    setRangeStatus('MAGNETIC HARPOON — latching on and reeling it in');
  }
}
function setRangeStatus(txt) { if (UI.rangeStatus) UI.rangeStatus.textContent = txt; }

function updateRange(dt) {
  const p = game.player, drone = rangeState.drone; if (!p || !drone) return;
  rangeState.active = true;
  const t = env.time;
  const def = p.def, st = rangeStats();
  // firing
  rangeState.firing = !!(rangeState.fireBtn || rangeState.fireCanvas || rangeState.keyFire);
  p.fireCd -= dt;
  if (p.overheated) {
    p.overheatT -= dt; p.heat = Math.max(0, p.heat - dt * 28);
    if (p.overheatT <= 0 && p.heat <= 42) p.overheated = false;
  } else if (!(rangeState.firing && !p.overheated)) {
    p.heat = Math.max(0, p.heat - dt * def.coolRate * 0.9);
  }
  if (rangeState.firing && !p.overheated && p.fireCd <= 0) firePlayerGuns();
  p.firing = rangeState.firing && !p.overheated;
  if (p.firing && p.heat >= 100) { p.heat = 100; p.overheated = true; p.overheatT = 1.2; setRangeStatus('OVERHEATED — COOLING DOWN'); AudioEng.overheat(); }
  for (const k of SPECIAL_ORDER) p.specialCd[k] = 0;
  if (rangeState.specialCd > 0) rangeState.specialCd = Math.max(0, rangeState.specialCd - dt);
  // flame
  if (p.flameT > 0) { p.flameT -= dt; updateFlameDamage(dt); if (p.flameT <= 0) { AudioEng.setEngine({ ...engineState(), flame: false }); p._flameOn = false; } }
  if (p.harpoon) updateHarpoon(dt);
  updatePlayerVisual(dt, t);
  updatePBullets(dt); updateRockets(dt); updateArcs(dt); updateWords(dt); updateDebris(dt);
  // drone behaviour
  if (drone.alive) {
    if (!p.harpoon) {
      const k = 1 - Math.exp(-3.5 * dt);
      drone.pos.x += (rangeState.droneHome.x - drone.pos.x) * k; drone.pos.z += (rangeState.droneHome.z - drone.pos.z) * k;
      drone.pos.y += (rangeState.droneBaseY + Math.sin(t * 1.5) * 0.5 - drone.pos.y) * k;
    }
    drone.group.rotation.z = Math.sin(t * 0.9) * 0.18;
    drone.group.rotation.y = Math.sin(t * 0.6) * 0.3;
    // damage readout
    if (drone.hp < rangeState.lastHp) { rangeState.dmgAcc += rangeState.lastHp - drone.hp; rangeState.totalDmg += rangeState.lastHp - drone.hp; rangeState.dmgShowT = 0.7; }
    rangeState.lastHp = drone.hp;
    if (drone.burnT > 0) { drone.burnT -= dt; if (Math.random() < 0.5) FX.add.spawn({ x: drone.pos.x + rand(-2, 2), y: drone.pos.y + rand(0, 2), z: drone.pos.z + rand(-2, 2), vx: rand(-1, 1), vy: rand(2, 5), vz: rand(-1, 1), life: 0.4, size: 2.6, sizeEnd: 0.6, color: [1, 0.65, 0.25], colorEnd: [1, 0.15, 0.03], alpha: 0.85 }); }
  } else {
    if (rangeState.respawnT <= 0) {
      rangeState.respawnT = 1.5;
      fxExplosion(drone.pos, 1.25); AudioEng.explosion(1.1, 0, 0.9);
      addWord(drone.pos, 'TARGET DOWN!', '#FFBF20', true);
      drone.group.visible = false;
      setRangeStatus(`TARGET DESTROYED — total damage ${Math.round(rangeState.totalDmg)} — new drone inbound`);
    } else {
      rangeState.respawnT -= dt;
      if (rangeState.respawnT <= 0) {
        drone.hp = drone.maxHp; drone.alive = true; drone.group.visible = true;
        drone.pos.copy(rangeState.droneHome); drone.burnT = 0;
        rangeState.lastHp = drone.hp; rangeState.dmgAcc = 0; rangeState.dmgShowT = 0;
      }
    }
  }
  // readouts
  if (rangeState.dmgShowT > 0) {
    rangeState.dmgShowT -= dt;
    UI.rangeDmg.textContent = `HIT ${Math.round(rangeState.dmgAcc)} DMG`;
  } else if (UI.rangeDmg.textContent) { UI.rangeDmg.textContent = ''; rangeState.dmgAcc = 0; }
  rangeState.statusT -= dt;
  if (rangeState.statusT <= 0 && drone.alive && rangeState.specialCd <= 0) {
    rangeState.statusT = 0.12;
    let txt;
    if (p.overheated) txt = `OVERHEATED — cooling · heat ${Math.round(p.heat)}%`;
    else if (rangeState.firing) txt = `FIRING · heat ${Math.round(p.heat)}% · ${st.pellets > 1 ? st.pellets + ' pellets · ' : ''}${st.rate.toFixed(1)} rps`;
    else txt = `READY · target drone at 65 m · heat ${Math.round(p.heat)}%`;
    UI.rangeStatus.textContent = txt;
  }
}
