/* =====================================================================
   08_hud.js : DOM cache, title/menus, HUD, radar, camera, main loop, boot
   ===================================================================== */
const UI = {};
const _pt = { x: 0, y: 0, edge: false, behind: false, ang: 0 };
let reducedMotion = false;

function cacheUI() {
  const ids = ['gl', 'speedlines', 'damageFlash', 'lowArmor', 'flashOverlay', 'titleScreen', 'btnGunRange', 'btnWeather', 'weatherLabel', 'btnSound', 'soundLabel', 'btnFullscreen', 'btnCredits',
    'btnTakeOff', 'btnMissions', 'diffDesc', 'titleMissionName', 'titleMissionDesc', 'titleMissionStars', 'planeCards', 'specialCards', 'starTotal', 'perkRow',
    'hud', 'threats', 'markers', 'armorNum', 'armorBar', 'armorFill', 'reserveIcons', 'planeTag', 'objMissionTag', 'objPhaseTag', 'objText', 'objFill', 'objSub', 'cargoWrap', 'cargoFill', 'cargoPct',
    'scoreNum', 'comboMul', 'comboFill', 'timeNum', 'speedNum', 'boostBar', 'boostFill', 'heatBar', 'heatFill', 'heatPct', 'weaponSlots', 'loadoutLine', 'radar', 'radarInfo',
    'reticle', 'reticleInfo', 'targetBox', 'targetName', 'targetHpFill', 'warnings', 'toastBox', 'toastKicker', 'toastTitle', 'toastSub', 'comicWords', 'banner', 'bannerKicker', 'bannerMain', 'bannerSub',
    'hintBar', 'pursueBtn', 'pursueLabel', 'pursueRing', 'pauseBtn', 'touchControls', 'touchStick', 'stickKnob', 'tRoll', 'tBoost', 'tSpecial', 'tPursueT', 'tFire',
    'countdown', 'cdKicker', 'cdMission', 'cdObj', 'cdNum', 'missionsModal', 'missionDiffTabs', 'missionGrid', 'btnMissionsFly', 'gunRangeModal', 'rangeClose', 'rangeSub', 'rangeT1', 'rangeT2',
    'rsDps', 'rsHeat', 'rsSpread', 'btnTestFire', 'btnTestSpecial', 'rangeDmg', 'rangeStatus', 'upgradeModal', 'upgradeKicker', 'upgradeSub', 'upgradeGrid', 'pauseModal', 'pauseSub', 'pauseStats',
    'pauseHangar', 'pauseMissions', 'pauseRestart', 'pauseResume', 'resultsModal', 'resultsCard', 'resBanner', 'resMission', 'resStars', 'resStats', 'resUnlocks', 'resRecord',
    'resHangar', 'resMissions', 'resRetry', 'creditsModal', 'licenseThree', 'licenseBangers', 'licenseBarlow'];
  for (const id of ids) UI[id] = $(id);
}

/* ---------------------------- TEXT HELPERS ---------------------------- */
function setText(el, v) { if (el && el._t !== v) { el._t = v; el.textContent = v; } }
function setHTML(el, v) { if (el && el._h !== v) { el._h = v; el.innerHTML = v; } }
function setW(el, pct) { if (!el) return; const v = Math.max(0, Math.min(100, pct)).toFixed(1) + '%'; if (el._w !== v) { el._w = v; el.style.width = v; } }
function setClass(el, name, on) { if (!el) return; const k = '_c_' + name; if (el[k] !== !!on) { el[k] = !!on; el.classList.toggle(name, !!on); } }
function fmtClock(t) {
  if (t == null || !isFinite(t)) return '--:--';
  const m = Math.floor(t / 60), s = t - m * 60;
  return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
}

/* ---------------------------- BANNERS / TOASTS / WARNINGS ---------------------------- */
let bannerT = 0, toastT = 0;
const warnList = [];
function banner(kicker, main, sub, dur = 2.2, theme = '') {
  UI.bannerKicker.textContent = kicker || '';
  UI.bannerMain.textContent = main || '';
  UI.bannerSub.textContent = sub || '';
  UI.banner.className = ('on ' + (theme || '')).trim();
  bannerT = dur;
}
function toast(title, kicker, sub, dur = 2.0, theme = 'teal') {
  UI.toastTitle.textContent = title || '';
  UI.toastKicker.textContent = kicker || '';
  UI.toastSub.textContent = sub || '';
  UI.toastBox.className = ('on ' + (theme || '')).trim();
  toastT = dur;
}
function setWarning(text, dur = 0.9, cls = '') {
  if (!UI.warnings) return;
  // refresh an identical live warning instead of stacking duplicates
  for (const w of warnList) if (w.text === text) { w.t = Math.max(w.t, dur); return; }
  const el = document.createElement('div'); el.className = ('warn ' + cls).trim(); el.textContent = text;
  UI.warnings.appendChild(el); warnList.push({ el, text, t: dur });
  while (warnList.length > 3) { const old = warnList.shift(); old.el.remove(); }
}
function clearWarnings() { for (const w of warnList) w.el.remove(); warnList.length = 0; }

/* ---------------------------- COUNTDOWN / HUD VISIBILITY ---------------------------- */
function showCountdown(on) { UI.countdown.classList.toggle('hidden', !on); }
function updateCountdownUI(n) {
  const el = UI.cdNum;
  el.textContent = n > 0 ? String(n) : 'GO!';
  el.classList.toggle('go', n <= 0);
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
}
function showHUD(on) {
  UI.hud.classList.toggle('hidden', !on);
  document.body.classList.toggle('playing', !!on);
  if (!on) {
    UI.speedlines.classList.remove('on'); UI.lowArmor.classList.remove('on');
    UI.damageFlash.style.opacity = '0'; UI.flashOverlay.style.opacity = '0';
    UI.targetBox.style.opacity = '0'; UI.banner.classList.remove('on'); UI.toastBox.classList.remove('on');
    UI.hintBar.classList.remove('on'); clearWarnings();
  }
}
function hideTitle() { UI.titleScreen.classList.add('hidden'); }
function hideAllModals() { for (const id of ['missionsModal', 'gunRangeModal', 'upgradeModal', 'pauseModal', 'resultsModal', 'creditsModal']) UI[id].classList.add('hidden'); }
function anyModalOpen() { return ['missionsModal', 'upgradeModal', 'pauseModal', 'resultsModal', 'creditsModal'].some(id => !UI[id].classList.contains('hidden')); }
function closeTopModal() {
  if (!UI.creditsModal.classList.contains('hidden')) { UI.creditsModal.classList.add('hidden'); AudioEng.uiClick(); return; }
  if (!UI.missionsModal.classList.contains('hidden')) { UI.missionsModal.classList.add('hidden'); AudioEng.uiClick(); return; }
  if (game.mode === 'paused') { resumeGame(); return; }
  if (game.mode === 'results') { goHangar(); return; }
}

/* ---------------------------- TITLE SCREEN UI ---------------------------- */
function refreshTitlePlane() {
  createTitlePlane();
  refreshTitleUI();
}
function buildPlaneCards() {
  UI.planeCards.innerHTML = '';
  for (const id of PLANE_ORDER) {
    const d = PLANES[id];
    const b = document.createElement('button');
    b.className = 'plane-card' + (game.plane === id ? ' on' : ''); b.dataset.plane = id;
    b.setAttribute('aria-label', d.name + ' — ' + d.role);
    b.innerHTML = `<div class="pc-top"><i class="pc-swatch" style="background:${d.css}"></i><div><div class="pc-name">${d.name}</div><div class="pc-role">${d.role}</div></div></div>
      <div class="pc-stats"><span>SPD <b>${d.stats.spd}</b></span><span>ARM <b>${d.stats.arm}</b></span><span>AGI <b>${d.stats.agi}</b></span></div>
      <div class="pc-bar"><i style="width:${Math.round(d.armor / 1.6)}%"></i></div>
      <div class="pc-gun">${d.gunLabel} · ${d.armor} armor</div>`;
    b.addEventListener('click', () => {
      if (game.mode !== 'title' || game.plane === id) return;
      game.plane = id; AudioEng.init(); AudioEng.uiClick();
      refreshTitlePlane();
    });
    UI.planeCards.appendChild(b);
  }
}
function refreshSpecialCards() {
  if (!UI.specialCards) return;
  if (!UI.specialCards.children.length) {
    for (const id of SPECIAL_ORDER) {
      const sp = SPECIALS[id];
      const b = document.createElement('button');
      b.className = 'special-card'; b.dataset.special = id;
      b.innerHTML = `<span class="sc-top"><span class="sc-key">${sp.key}</span>${sp.name}</span><span class="sc-meta">${sp.meta}</span><span class="sc-bar"><i style="background:${sp.css}"></i></span>`;
      b.addEventListener('click', () => {
        selectSpecial(id, true); AudioEng.init(); AudioEng.uiClick();
        refreshSpecialCards(); refreshRangeSpecial();
      });
      UI.specialCards.appendChild(b);
    }
  }
  for (const b of UI.specialCards.children) b.classList.toggle('on', b.dataset.special === game.special);
}
function refreshDiffChips() {
  UI.titleScreen.querySelectorAll('.diff-chip[data-diff]').forEach(b => b.classList.toggle('on', b.dataset.diff === game.difficulty));
  UI.diffDesc.textContent = DIFFS[game.difficulty].desc;
}
function refreshMissionBrief() {
  const ms = MISSIONS[game.missionId], rec = getRecord(game.missionId, game.difficulty);
  const stars = rec ? rec.stars : 0;
  UI.titleMissionName.textContent = ms.name;
  UI.titleMissionDesc.textContent = ms.desc;
  UI.titleMissionStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
}
function refreshPerks() {
  UI.starTotal.textContent = String(progress.totalStars);
  UI.perkRow.innerHTML = PERKS.map(p => `<span class="perk${progress.totalStars >= p.stars ? ' on' : ''}" title="${p.desc}">${p.name} ${p.stars}★</span>`).join('');
}
function refreshWeatherUI() { UI.weatherLabel.textContent = WEATHER_LABEL[settings.weather]; }
function refreshSoundUI() { UI.soundLabel.textContent = settings.sound ? 'ON' : 'OFF'; }
function refreshTitleUI() {
  if (!UI.planeCards) return;
  buildPlaneCards(); refreshSpecialCards(); refreshDiffChips(); refreshMissionBrief(); refreshPerks(); refreshWeatherUI(); refreshSoundUI();
}

/* ---------------------------- MISSIONS MODAL ---------------------------- */
function openMissionsModal() {
  AudioEng.init(); AudioEng.uiClick();
  buildMissionTabs(); buildMissionGrid();
  UI.missionsModal.classList.remove('hidden');
}
function buildMissionTabs() {
  UI.missionDiffTabs.innerHTML = '';
  for (const d of DIFF_ORDER) {
    const def = DIFFS[d];
    const b = document.createElement('button');
    b.className = 'diff-chip' + (game.difficulty === d ? ' on' : ''); b.dataset.diff = d;
    b.innerHTML = `<span>${def.name} <small>${def.aircraft} aircraft</small></span>`;
    b.addEventListener('click', () => { game.difficulty = d; AudioEng.uiClick(); buildMissionTabs(); buildMissionGrid(); refreshTitleUI(); });
    UI.missionDiffTabs.appendChild(b);
  }
}
function buildMissionGrid() {
  UI.missionGrid.innerHTML = '';
  for (const id of MISSION_ORDER) {
    const ms = MISSIONS[id], rec = getRecord(id, game.difficulty);
    const stars = rec ? rec.stars : 0;
    const card = document.createElement('button');
    card.className = 'mission-card' + (game.missionId === id ? ' on' : ''); card.dataset.mission = id;
    const recLine = rec && rec.clears
      ? `<div class="mc-record"><span>TIME <b>${fmtClock(rec.bestTime)}</b></span><span>SCORE <b>${(rec.bestScore || 0).toLocaleString('en-US')}</b></span>${id === 'freight' && rec.bestHull ? `<span>HULL <b>${rec.bestHull}%</b></span>` : ''}<span>CLEARS <b>${rec.clears}</b></span></div>`
      : `<div class="mc-record"><span>NO RECORD YET</span></div>`;
    card.innerHTML = `<div class="mc-top"><span class="mc-num">MISSION ${ms.num}</span><span class="mc-stars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}">★</span>`).join('')}</span></div>
      <div class="mc-name">${ms.name}</div><div class="mc-desc">${ms.desc}</div>
      <div class="mc-chal">★ ${ms.challenge}</div>${recLine}
      <div class="mc-go"><span class="btn ${game.missionId === id ? 'btn-gold' : 'btn-ink'} sm"><span>${game.missionId === id ? 'SELECTED · FLY' : 'SELECT'}</span></span></div>`;
    card.addEventListener('click', () => { game.missionId = id; AudioEng.uiClick(); buildMissionGrid(); refreshTitleUI(); });
    card.addEventListener('dblclick', () => { startSelectedSortie(); });
    UI.missionGrid.appendChild(card);
  }
}

/* ---------------------------- FLOW: TITLE / SORTIE / PAUSE ---------------------------- */
function showTitle() {
  hideAllModals();
  clearWarnings();
  UI.countdown.classList.add('hidden');
  showHUD(false);
  document.body.classList.remove('range-mode');
  UI.titleScreen.classList.remove('hidden');
  game.mode = 'title';
  clearInputs();
  env.fixedWeather = settings.weather === 'auto' ? null : settings.weather;
  setTheme(settings.weather === 'auto' ? 'day' : settings.weather, true);
  applyViewOffset();
  if (!titleState.model) createTitlePlane();
  refreshTitleUI();
  AudioEng.setEngine({ plane: game.plane, speedNorm: 0.1, boosting: false, firing: false, active: true, title: true });
}
function goHangar() {
  clearMissionWorld();
  clearWordEls();
  game.mode = 'title';
  showTitle();
}
function startSelectedSortie() {
  UI.missionsModal.classList.add('hidden');
  beginSortie(game.missionId, game.difficulty, game.plane, game.special);
}
function beginSortie(missionId, diff, plane, special) {
  AudioEng.init();
  if (rangeState.active || game.mode === 'range') closeGunRange(true);
  removeTitlePlane();
  clearWordEls();
  hideAllModals(); hideTitle();
  clearInputs();
  acc = 0;
  startSortie(missionId, diff, plane, special);
  applyViewOffset();
  if (AudioEng.ready) { AudioEng.setMuted(!settings.sound); AudioEng.uiConfirm(); }
}
function pauseGame() {
  if (game.mode !== 'playing') return;
  game.mode = 'paused'; clearInputs();
  const m = game.mission, p = game.player;
  UI.pauseSub.textContent = m ? `${m.def.name} · ${DIFFS[game.difficulty].name} · ${PLANES[game.plane].name}` : 'Catch your breath, pilot.';
  UI.pauseStats.innerHTML = `<span>T+ ${fmtClock(game.time)}</span><span>SCORE ${game.score.toLocaleString('en-US')}</span><span>ARMOR ${p ? Math.ceil(p.armor) : 0}</span><span>KILLS ${game.kills}</span>`;
  UI.pauseModal.classList.remove('hidden');
  AudioEng.uiClick();
}
function resumeGame() {
  if (game.mode !== 'paused') return;
  UI.pauseModal.classList.add('hidden');
  game.mode = 'playing'; clearInputs(); resetPointerCenter();
  lastT = 0;
  AudioEng.uiClick();
}
function openCredits() { AudioEng.init(); AudioEng.uiClick(); UI.creditsModal.classList.remove('hidden'); }

/* ---------------------------- UPGRADE MODAL ---------------------------- */
function showUpgradeModal(tier) {
  const table = tier === 't1' ? MODS_T1 : MODS_T2;
  const ids = tier === 't1' ? ['heavy', 'belt', 'scatter'] : ['arc', 'blast', 'frost'];
  UI.upgradeKicker.textContent = (tier === 't1' ? 'SECTOR 1 CLEARED' : 'SECTOR 2 CLEARED') + ' · FIELD REFIT';
  UI.upgradeSub.innerHTML = tier === 't1'
    ? 'Choose one <b>gun modification</b>. It applies immediately and lasts for the rest of the sortie.'
    : 'Choose one <b>special cap</b>. It applies immediately and lasts for the rest of the sortie.';
  UI.upgradeGrid.innerHTML = '';
  ids.forEach((id, i) => {
    const m = table[id];
    const b = document.createElement('button'); b.className = 'upg'; b.dataset.mod = id;
    b.innerHTML = `<span class="upg-key">${i + 1}</span><div class="upg-ico">${m.ico}</div><div class="upg-name">${m.name}</div><div class="upg-desc">${m.desc}</div><div class="upg-stat">${m.stat}</div><span class="upg-tag"></span>`;
    b.addEventListener('click', () => chooseUpgrade(id));
    UI.upgradeGrid.appendChild(b);
  });
  UI.upgradeModal.classList.remove('hidden');
  AudioEng.uiClick();
}
function hideUpgradeModal() { UI.upgradeModal.classList.add('hidden'); }

/* ---------------------------- RESULTS ---------------------------- */
function showResults(r) {
  const ms = MISSIONS[r.missionId], diff = DIFFS[r.difficulty], rec = r.record || {};
  UI.resultsCard.className = 'modal-card results-card ' + (r.win ? 'win' : 'lose');
  UI.resBanner.textContent = r.win ? 'VICTORY' : 'DEFEATED';
  UI.resMission.textContent = `${ms.name} · ${diff.name} · ${PLANES[r.plane].name}`;
  const labels = ['MISSION CLEARED', 'NO AIRCRAFT LOST', ms.challengeShort];
  const got = [r.win, r.win && !r.aircraftLost, r.win && r.challenge];
  UI.resStars.innerHTML = labels.map((l, i) => `<div class="res-star ${got[i] ? 'on' : ''}"><span class="star">★</span><span class="sl">${l}</span></div>`).join('');
  const stats = [
    ['TIME', fmtClock(r.time), r.win ? 'PAR ' + ms.par + 's' : ''],
    r.missionId === 'freight' ? ['CARGO HULL', Math.round(r.hull) + '%', 'NEED 70%'] : ['SCORE', r.score.toLocaleString('en-US'), ''],
    ['ACCURACY', Math.round(r.accuracy * 100) + '%', r.hits + '/' + r.shots],
    ['KILLS', String(r.kills), '']
  ];
  UI.resStats.innerHTML = stats.map(s => `<div class="res-stat"><div class="rk">${s[0]}</div><div class="rv">${s[1]}${s[2] ? ' <small>' + s[2] + '</small>' : ''}</div></div>`).join('');
  let unl;
  if (!r.win) unl = `<span style="color:var(--red)">${r.reason || 'Mission failed'}</span> &nbsp;·&nbsp; hit RETRY to try again`;
  else {
    const bits = [];
    if (rec.newStars) bits.push(`NEW BEST: ★ ${rec.bestStars} / 3`);
    if (rec.newBestTime) bits.push('NEW FASTEST TIME');
    if (rec.newBestScore) bits.push('NEW HIGH SCORE');
    for (const p of (rec.unlocked || [])) bits.push(`<span class="new">PERK UNLOCKED · ${p.name}</span> ${p.desc}`);
    unl = bits.join(' &nbsp;·&nbsp; ');
  }
  UI.resUnlocks.innerHTML = unl;
  UI.resRecord.innerHTML = rec.rec ? `BEST TIME <b>${fmtClock(rec.bestTime)}</b> · BEST SCORE <b>${(rec.bestScore || 0).toLocaleString('en-US')}</b> · TOTAL STARS <b>${rec.totalStars} / 36</b>` : '';
  UI.resultsModal.classList.remove('hidden');
  refreshTitleUI();
}

/* ---------------------------- LOADOUT / WEAPON SLOTS ---------------------------- */
function buildWeaponSlots() {
  if (!UI.weaponSlots || UI.weaponSlots.children.length) return;
  for (const id of SPECIAL_ORDER) {
    const sp = SPECIALS[id];
    const d = document.createElement('div'); d.className = 'wslot'; d.dataset.id = id;
    d.innerHTML = `<span class="wcd"></span><span class="wk">${sp.key}</span><span class="wn">${sp.short}</span><span class="wt">READY</span>`;
    d.addEventListener('click', (e) => { if (game.mode === 'playing') { selectSpecial(id); e.stopPropagation(); } });
    UI.weaponSlots.appendChild(d);
  }
}
function updateLoadoutUI() {
  const def = PLANES[game.plane];
  const t1 = MODS_T1[game.mods.t1] || MODS_T1.none, t2 = MODS_T2[game.mods.t2] || MODS_T2.none;
  if (UI.loadoutLine) UI.loadoutLine.innerHTML = `${def.short} · <b>${t1.name}</b>${t2.id !== 'none' ? ' + <b>' + t2.name + '</b>' : ''}`;
  if (UI.planeTag) UI.planeTag.textContent = `${def.name} · ${def.gunLabel}`;
  if (UI.objMissionTag) UI.objMissionTag.textContent = MISSIONS[game.missionId].name;
  buildWeaponSlots();
  for (const el of UI.weaponSlots.children) el.classList.toggle('on', el.dataset.id === game.special);
}
function updateWeaponSlots(p) {
  const rack = hasPerk('rack') ? 0.78 : 1;
  const slots = UI.weaponSlots.children;
  for (let i = 0; i < slots.length; i++) {
    const el = slots[i], id = SPECIAL_ORDER[i], sp = SPECIALS[id];
    const cd = p.specialCd[id] || 0, reload = sp.reload * rack;
    const ready = cd <= 0.001;
    setClass(el, 'on', p.selectedSpecial === id);
    setClass(el, 'ready', ready); setClass(el, 'cooling', !ready);
    const wt = el.lastElementChild;
    setText(wt, ready ? 'READY ' + sp.range + 'm' : cd.toFixed(1) + 's');
    const wcd = el.firstElementChild; const h = ready ? '0%' : Math.min(100, (cd / reload) * 100).toFixed(0) + '%';
    if (wcd._h !== h) { wcd._h = h; wcd.style.height = h; }
  }
}

/* ---------------------------- PROJECTION HELPERS ---------------------------- */
const _pj = new THREE.Vector3(), _pj2 = new THREE.Vector3();
function projectPoint(pos, out) {
  const cam = env.camera, w = window.innerWidth, h = window.innerHeight;
  _pj.copy(pos).applyMatrix4(cam.matrixWorldInverse);
  const cx = _pj.x, cy = _pj.y, cz = _pj.z;
  let x, y, behind = cz > -0.05;
  if (!behind) {
    _pj2.copy(pos).project(cam);
    x = (_pj2.x * 0.5 + 0.5) * w; y = (-_pj2.y * 0.5 + 0.5) * h;
  } else {
    const e = cam.matrixWorld.elements;
    _pj2.copy(pos).sub(cam.position);
    let dx = _pj2.x * e[0] + _pj2.y * e[1] + _pj2.z * e[2];
    let dy = _pj2.x * e[4] + _pj2.y * e[5] + _pj2.z * e[6];
    if (Math.abs(dx) + Math.abs(dy) < 1e-4) { dy = 0.001; }
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = -dy / len;
    const tx = Math.abs(ux) > 1e-4 ? (w / 2 - 44) / Math.abs(ux) : 1e9;
    const ty = Math.abs(uy) > 1e-4 ? (h / 2 - 44) / Math.abs(uy) : 1e9;
    const kk = Math.min(tx, ty);
    x = w / 2 + ux * kk; y = h / 2 + uy * kk;
    out.ang = Math.atan2(ux, -uy);
  }
  let edge = behind;
  const mx = 44, my = 44;
  if (!behind) {
    if (x < mx || x > w - mx || y < my || y > h - my) {
      edge = true;
      const dx = cx, dy = cy; const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = -dy / len;
      const tx = Math.abs(ux) > 1e-4 ? (w / 2 - mx) / Math.abs(ux) : 1e9;
      const ty = Math.abs(uy) > 1e-4 ? (h / 2 - my) / Math.abs(uy) : 1e9;
      const kk = Math.min(tx, ty);
      x = w / 2 + ux * kk; y = h / 2 + uy * kk;
      out.ang = Math.atan2(ux, -uy);
    }
  }
  out.x = x; out.y = y; out.edge = edge; out.behind = behind;
  return out;
}

/* ---------------------------- TARGETING ---------------------------- */
const _tg1 = new THREE.Vector3(), _tg2 = new THREE.Vector3();
function updateTargeting() {
  const p = game.player; if (!p || !p.alive) { game.target = null; return; }
  const cur = game.target;
  _tg1.set(0, 0, -1).applyQuaternion(p.quat);
  let best = null, bestScore = 1e9;
  const consider = (o) => {
    if (!o || !o.alive || !o.pos) return;
    if (o.type === 'reactor' && !o.exposed) return;
    _tg2.copy(o.pos).sub(p.pos); const d = _tg2.length();
    if (d > 780) return;
    _tg2.normalize();
    const dot = _tg2.dot(_tg1);
    if (dot < 0.15 && d > 80) return;
    const ang = Math.acos(clamp(dot, -1, 1));
    let score = ang * 120 + d * 0.045;
    if (o === cur) score -= 0.4;
    if (o.isEscort && o.escortOf && o.escortOf.shielded) score -= 0.12;
    if (score < bestScore) { bestScore = score; best = o; }
  };
  for (const e of game.enemies) if (e.alive) consider(e);
  for (const s of game.structures) if (s.alive && s.isStructure) consider(s);
  game.target = best;
  game.targetIsStructure = !!(best && best.isStructure);
}

/* ---------------------------- TARGET BOX / MARKERS / THREATS ---------------------------- */
function updateTargetBox(p, tg) {
  const box = UI.targetBox;
  if (!tg || !tg.alive) { if (box._v !== '0') { box._v = '0'; box.style.opacity = '0'; } return; }
  projectPoint(tg.pos, _pt);
  if (_pt.behind) { if (box._v !== '0') { box._v = '0'; box.style.opacity = '0'; } return; }
  const dist = p.pos.distanceTo(tg.pos);
  const k = clamp(95 / Math.max(30, dist) + 0.42, 0.55, 1.2);
  box._v = '1'; box.style.opacity = '1';
  box.style.transform = `translate(${_pt.x.toFixed(0)}px, ${_pt.y.toFixed(0)}px) scale(${k.toFixed(2)})`;
  setText(UI.targetName, tg.name);
  setW(UI.targetHpFill, (tg.hp / tg.maxHp) * 100);
  setClass(box, 'shielded', !!tg.shielded || (tg.type === 'reactor' && !tg.exposed));
  setClass(box, 'escort', !!tg.isEscort);
  setClass(box, 'obj', !!tg.isStructure);
}

const markerPool = new Map();
let markerUsed = null;
function addMarker(key, pos, cls, label, arrow = true) {
  let m = markerPool.get(key);
  if (!m) {
    const el = document.createElement('div'); el.className = 'marker';
    const d = document.createElement('div'); d.className = 'mk-diamond';
    const l = document.createElement('div'); l.className = 'mk-label';
    el.appendChild(d); el.appendChild(l); UI.markers.appendChild(el);
    m = { el, d, l, cls: '', txt: '', disp: '' };
    markerPool.set(key, m);
  }
  markerUsed.add(key);
  projectPoint(pos, _pt);
  if (_pt.edge && !arrow) { m.el.style.display = 'none'; m.disp = 'none'; return; }
  const c = 'marker ' + cls + (_pt.edge ? ' edge' : '');
  if (m.cls !== c) { m.cls = c; m.el.className = c; }
  if (m.txt !== label) { m.txt = label; m.l.textContent = label; }
  if (m.disp !== 'block') { m.disp = 'block'; m.el.style.display = 'block'; }
  m.el.style.transform = `translate(${_pt.x.toFixed(0)}px, ${_pt.y.toFixed(0)}px) translate(-50%,-50%)`;
  m.d.style.transform = _pt.edge ? `rotate(${_pt.ang.toFixed(2)}rad)` : '';
}
function updateMarkers() {
  const m = game.mission; if (!m) return;
  markerUsed = new Set();
  const p = game.player;
  if (m.id === 'gate') {
    const gt = game.gates[m.next];
    if (gt) addMarker('gate', gt.center, 'gate next', `GATE ${m.next + 1} / 12`, true);
  } else if (m.id === 'freight') {
    if (m.freighter && m.freighter.alive) addMarker('freight', _v1.copy(m.freighter.pos).add(_v2.set(0, 7, 0)), 'freight', `FREIGHTER ${Math.ceil(m.freighter.hull)}%`, true);
    for (const e of game.enemies) if (e.alive && e.kind === 'bomber') addMarker('b' + e.id, e.pos, '', 'BOMBER', true);
  } else if (m.id === 'metal') {
    for (const s of game.structures) {
      if (!s.alive) continue;
      if (s.type === 'flak') addMarker('f' + s.id, s.pos, 'obj', 'FLAK', true);
      else if (s.type === 'engine') addMarker('e' + s.id, s.pos, 'obj', 'ENGINE', true);
      else if (s.type === 'reactor') addMarker('r' + s.id, s.pos, 'obj', s.exposed ? 'REACTOR' : 'SHIELDED', true);
    }
    if (m.dreadjaw && m.dreadjaw.alive && !m.dreadjaw.reactorStruct) addMarker('dj', m.dreadjaw.pos, 'ace', 'DREADJAW', true);
  } else if (m.id === 'aces') {
    const ace = m.ace;
    if (ace && ace.alive) addMarker('ace', ace.pos, 'ace', ace.name + (ace.shielded ? ' · SHIELDED' : ''), true);
    for (const e of game.enemies) if (e.alive && e.isEscort) addMarker('esc' + e.id, e.pos, 'escort-mk', 'ESCORT', false);
  }
  for (const [key, mk] of markerPool) {
    if (!markerUsed.has(key) && mk.disp !== 'none') { mk.disp = 'none'; mk.el.style.display = 'none'; }
  }
}

const threatPool = [];
function updateThreats(p) {
  if (!threatPool.length) {
    for (let i = 0; i < 6; i++) {
      const el = document.createElement('div'); el.className = 'threat';
      const ch = document.createElement('div'); ch.className = 'chev'; ch.textContent = '▲';
      el.appendChild(ch); el.style.display = 'none'; UI.threats.appendChild(el);
      threatPool.push({ el, ch, disp: 'none' });
    }
  }
  const cam = env.camera; const e = cam.matrixWorld.elements;
  const list = [];
  for (const en of game.enemies) {
    if (!en.alive) continue;
    const dist = p.pos.distanceTo(en.pos);
    if (dist > 360) continue;
    _v1.copy(en.pos).sub(cam.position);
    const dx = _v1.x * e[0] + _v1.y * e[1] + _v1.z * e[2];
    const dy = _v1.x * e[4] + _v1.y * e[5] + _v1.z * e[6];
    const dz = _v1.x * e[8] + _v1.y * e[9] + _v1.z * e[10];
    const ang = Math.atan2(dx, -dz);
    if (Math.abs(ang) < 0.62 && dz < 0) continue; // already visible ahead
    list.push({ rot: Math.atan2(dx, dy || 0.0001), dist, urgent: en.targetType === 'player' || dist < 110 });
  }
  list.sort((a, b) => (b.urgent - a.urgent) || (a.dist - b.dist));
  for (let i = 0; i < threatPool.length; i++) {
    const t = threatPool[i], it = list[i];
    if (!it) { if (t.disp !== 'none') { t.disp = 'none'; t.el.style.display = 'none'; } continue; }
    if (t.disp !== 'block') { t.disp = 'block'; t.el.style.display = 'block'; }
    t.el.style.transform = `rotate(${it.rot.toFixed(3)}rad)`;
    t.ch.style.opacity = it.urgent ? '1' : '0.65';
  }
}

/* ---------------------------- PURSUE BUTTON / HINT ---------------------------- */
function updatePursueBtn(p) {
  const pb = UI.pursueBtn, pu = p.pursuit;
  setClass(pb, 'active', pu.active); setClass(pb, 'cooling', !pu.active && pu.cd > 0);
  let label;
  if (pu.active) label = pu.t === Infinity ? 'PURSUING' : 'PURSUING ' + Math.max(0, pu.t).toFixed(1) + 's';
  else if (pu.cd > 0) label = 'RECOVER ' + pu.cd.toFixed(1) + 's';
  else label = 'PURSUE';
  setText(UI.pursueLabel, label);
  const rot = pu.active ? (env.time * 260) % 360 : (pu.cd > 0 ? (1 - pu.cd / DIFFS[game.difficulty].recovery) * 360 : 0);
  UI.pursueRing.style.transform = `rotate(${rot.toFixed(0)}deg)`;
  // touch-cluster twin of the PURSUE button (visible in touch layout, same state + cooldown)
  if (UI.tPursueT) {
    setClass(UI.tPursueT, 'active', pu.active); setClass(UI.tPursueT, 'cooling', !pu.active && pu.cd > 0);
    const tl = pu.active ? (pu.t === Infinity ? 'PURSUING' : 'PURSUE ' + Math.max(0, pu.t).toFixed(1)) : pu.cd > 0 ? 'WAIT ' + pu.cd.toFixed(1) + 's' : 'PURSUE';
    setText(UI.tPursueT, tl);
  }
}
let lastHint = '';
function updateHintBar() {
  const m = game.mission, p = game.player; if (!m || !p) return;
  let txt = '', show = false;
  const touch = document.body.classList.contains('touch-mode');
  if (game.time < 10 && game.mode === 'playing') {
    show = true;
    if (m.id === 'metal') txt = touch ? '<b>STICK</b> steer · <b>FIRE</b> guns · <b>SPECIAL</b> weapon · <b>BOOST</b> · <b>ROLL</b>' : '<b>MOUSE</b> steer · <b>L-CLICK</b> guns · <b>R-CLICK</b> special · <b>SCROLL</b> switch · <b>MIDDLE</b> roll / hold boost · <b>F</b> pursue';
    else if (m.id === 'gate') txt = 'Fly through the <b>golden rings</b> · centre crossings add bonus time · <b>BOOST</b> on the straights';
    else if (m.id === 'freight') txt = 'Shoot down <b>bombers</b> before they reach the blue freighter · keep cargo hull at 70% or better';
    else if (m.id === 'aces') txt = 'Destroy the <b>linked escorts</b> to drop the ace\'s shield, then finish the ace';
  } else if (m.id === 'metal') {
    if (m.reactorDead) { txt = 'Brace — the Dreadjaw is breaking up'; show = true; }
    else if (m.allWavesDone && m.flakKilled < 3) { txt = 'Next: smash the <b>flak batteries</b> (orange markers)'; show = true; }
    else if (m.allWavesDone && m.enginesKilled < 4) { txt = 'Next: destroy the Dreadjaw\'s <b>four engines</b>'; show = true; }
    else if (m.allWavesDone) { txt = 'Next: hit the exposed <b>reactor core</b>'; show = true; }
  } else if (m.id === 'gate') { txt = `Next: <b>gate ${Math.min(12, m.next + 1)} of 12</b> · clean centre crossings add time`; show = true; }
  else if (m.id === 'freight') { txt = `Next: intercept <b>bombers</b> (red diamonds) · leg ${m.leg + 1} of 3`; show = true; }
  else if (m.id === 'aces' && m.ace && m.ace.alive) { txt = m.ace.shielded ? `Next: destroy <b>${m.ace.name}</b>'s linked escorts` : `Next: shoot down <b>${m.ace.name}</b>`; show = true; }
  if (txt !== lastHint) { lastHint = txt; UI.hintBar.innerHTML = txt; }
  UI.hintBar.classList.toggle('on', show && !!txt);
}

/* ---------------------------- COMIC WORDS ---------------------------- */
const wordEls = new Map();
function clearWordEls() { for (const [, el] of wordEls) el.remove(); wordEls.clear(); }
function updateWordsUI() {
  const active = new Set();
  for (const w of game.words) {
    active.add(w.id);
    let el = wordEls.get(w.id);
    if (!el) {
      el = document.createElement('div'); el.className = 'comic-word'; el.textContent = w.text;
      el.style.color = w.color; el.style.fontSize = w.big ? 'clamp(34px,4.2vw,60px)' : 'clamp(21px,2.3vw,34px)';
      UI.comicWords.appendChild(el); wordEls.set(w.id, el);
    }
    projectPoint(w.pos, _pt);
    if (_pt.behind) { el.style.opacity = '0'; continue; }
    const k = clamp01(w.life / w.maxLife);
    const sc = 1 + (1 - k) * 0.22 + Math.max(0, k - 0.82) * 1.4;
    el.style.opacity = String(clamp01(k * 2.2).toFixed(2));
    el.style.transform = `translate(${_pt.x.toFixed(0)}px, ${_pt.y.toFixed(0)}px) translate(-50%,-50%) rotate(${w.big ? -6 : -3}deg) scale(${sc.toFixed(2)})`;
  }
  for (const [id, el] of wordEls) if (!active.has(id)) { el.remove(); wordEls.delete(id); }
}

/* ---------------------------- RADAR ---------------------------- */
let radarSweep = 0;
function drawRadar() {
  const cv = UI.radar; if (!cv) return;
  const c = cv.getContext('2d'); if (!c) return;
  const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R = W / 2 - 4;
  const p = game.player; if (!p) return;
  const m = game.mission;
  radarSweep = (radarSweep + 0.045) % TAU;
  c.clearRect(0, 0, W, H);
  c.save();
  c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
  c.fillStyle = '#0B1A21'; c.fillRect(0, 0, W, H);
  // sweep wedge
  const grd = c.createRadialGradient(cx, cy, 0, cx, cy, R);
  grd.addColorStop(0, 'rgba(44,201,196,0.20)'); grd.addColorStop(1, 'rgba(44,201,196,0)');
  c.fillStyle = grd; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, radarSweep - 0.7, radarSweep); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(44,201,196,0.28)'; c.lineWidth = 1;
  for (const rr of [R * 0.33, R * 0.66, R - 1]) { c.beginPath(); c.arc(cx, cy, rr, 0, TAU); c.stroke(); }
  c.beginPath(); c.moveTo(cx - R, cy); c.lineTo(cx + R, cy); c.moveTo(cx, cy - R); c.lineTo(cx, cy + R); c.stroke();
  c.strokeStyle = 'rgba(44,201,196,0.75)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(radarSweep) * R, cy - Math.cos(radarSweep) * R); c.stroke();
  // basis
  const f = _v1.set(0, 0, -1).applyQuaternion(p.quat); let fx = f.x, fz = f.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
  const r = _v2.set(1, 0, 0).applyQuaternion(p.quat); let rx = r.x, rz = r.z; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
  const range = 450, k = (R - 8) / range;
  const plot = (pos, color, size, shape) => {
    const dx = pos.x - p.pos.x, dz = pos.z - p.pos.z;
    let px = (dx * rx + dz * rz) * k, py = (dx * fx + dz * fz) * k;
    const d = Math.hypot(px, py); const lim = R - 9;
    let clamped = false;
    if (d > lim) { px *= lim / d; py *= lim / d; clamped = true; }
    const x = cx + px, y = cy - py;
    c.fillStyle = color; c.globalAlpha = clamped ? 0.45 : 1;
    if (shape === 'sq') { c.fillRect(x - size, y - size, size * 2, size * 2); }
    else if (shape === 'tri') { c.beginPath(); c.moveTo(x, y - size * 1.3); c.lineTo(x + size, y + size); c.lineTo(x - size, y + size); c.closePath(); c.fill(); }
    else { c.beginPath(); c.arc(x, y, size, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  };
  if (m) {
    if (m.id === 'gate') {
      for (const gt of game.gates) if (!gt.passed) plot(gt.center, gt.index === m.next ? '#FFD24A' : 'rgba(255,191,32,.55)', gt.index === m.next ? 4.5 : 2.6, 'sq');
    } else if (m.id === 'freight' && m.freighter && m.freighter.alive) {
      plot(_v3.copy(m.freighter.pos).setY(p.pos.y), '#3AA7FF', 4.5, 'sq');
    }
    for (const s of game.structures) if (s.alive) plot(s.pos, s.type === 'reactor' ? '#FFBF20' : '#FF7A1A', 3, 'sq');
  }
  for (const e of game.enemies) {
    if (!e.alive) continue;
    if (e.kind === 'bomber') plot(e.pos, '#FF3B24', 4, 'tri');
    else if (e.kind === 'rammer') plot(e.pos, '#FF7A1A', 3.4, 'tri');
    else if (e.isAce) plot(e.pos, '#FFBF20', 5, 'tri');
    else if (e.isEscort) plot(e.pos, '#C77DFF', 2.6, 'tri');
    else plot(e.pos, '#FF4B2A', 3, 'tri');
  }
  // player arrow + view cone
  c.fillStyle = 'rgba(255,241,209,0.10)';
  c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); c.closePath(); c.fill();
  c.fillStyle = '#FFBF20'; c.strokeStyle = '#201A25'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(cx, cy - 7); c.lineTo(cx + 5.5, cy + 5.5); c.lineTo(cx, cy + 2.6); c.lineTo(cx - 5.5, cy + 5.5); c.closePath(); c.fill(); c.stroke();
  c.restore();
  setText(UI.radarInfo, m && m.id === 'gate' ? `RADAR 450 · GATE ${Math.min(12, m.next + 1)}/12` : 'RADAR 450');
}

/* ---------------------------- HUD UPDATE ---------------------------- */
function updateHUD(dt) {
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) UI.banner.classList.remove('on'); }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) UI.toastBox.classList.remove('on'); }
  if (warnList.length) {
    for (let i = warnList.length - 1; i >= 0; i--) { const w = warnList[i]; w.t -= dt; if (w.t <= 0) { w.el.remove(); warnList.splice(i, 1); } }
  }
  updateWordsUI();
  const p = game.player; if (!p) return;
  const m = game.mission, def = p.def;
  // armor / reserves
  setText(UI.armorNum, String(Math.max(0, Math.ceil(p.armor))));
  setW(UI.armorFill, (p.armor / p.maxArmor) * 100);
  setClass(UI.armorBar, 'low', p.armor < p.maxArmor * 0.3);
  const total = DIFFS[game.difficulty].aircraft, alive = p.reserves + (p.alive ? 1 : 0);
  const rk = total + ':' + alive;
  if (UI.reserveIcons._k !== rk) {
    UI.reserveIcons._k = rk; let h = '';
    for (let i = 0; i < total; i++) h += `<span class="reserve-icon${i < alive ? '' : ' lost'}"></span>`;
    UI.reserveIcons.innerHTML = h;
  }
  // objective
  if (m) {
    setText(UI.objMissionTag, m.def.name);
    setText(UI.objPhaseTag, m.phaseTag || '');
    setText(UI.objText, m.objText || '');
    setText(UI.objSub, m.objSub || '');
    setW(UI.objFill, (m.objFill || 0) * 100);
    const isFreight = m.id === 'freight';
    if (UI.cargoWrap._f !== isFreight) { UI.cargoWrap._f = isFreight; UI.cargoWrap.classList.toggle('hidden', !isFreight); }
    if (isFreight) { const hull = m.freighter ? m.freighter.hull : 100; setW(UI.cargoFill, hull); setText(UI.cargoPct, Math.ceil(hull) + '%'); }
  }
  // score / combo / time
  setText(UI.scoreNum, game.score.toLocaleString('en-US'));
  setText(UI.comboMul, '×' + game.combo.mult.toFixed(1));
  setW(UI.comboFill, (game.combo.pts / 80) * 100);
  const tm = Math.floor(game.time / 60), ts = Math.floor(game.time % 60);
  setText(UI.timeNum, tm + ':' + String(ts).padStart(2, '0'));
  // speed / boost / heat
  setText(UI.speedNum, String(Math.round(p.speed * 1.94)).padStart(3, '0'));
  setW(UI.boostFill, p.boost * 100);
  setClass(UI.boostBar, 'boost', p.boosting);
  setW(UI.heatFill, p.heat);
  setText(UI.heatPct, Math.round(p.heat) + '%');
  setClass(UI.heatBar, 'hot', p.heat > 78 || p.overheated);
  updateWeaponSlots(p);
  // reticle
  const tg = game.target;
  setClass(UI.reticle, 'hit', game.hitMarkerT > 0);
  setClass(UI.reticle, 'hit-kill', game.hitMarkerT > 0 && !!game.hitMarkerKill);
  if (tg && tg.alive) {
    setHTML(UI.reticleInfo, `<b>${tg.name}</b> · ${Math.round(p.pos.distanceTo(tg.pos))} m`);
    setClass(UI.reticleInfo, 'empty', false);
  } else {
    setText(UI.reticleInfo, 'NO TARGET');
    setClass(UI.reticleInfo, 'empty', true);
  }
  updateTargetBox(p, tg);
  updateMarkers();
  updateThreats(p);
  updatePursueBtn(p);
  updateHintBar();
  drawRadar();
  // screen fx
  const sp = p.alive && (p.boosting || p.speed > def.speed * 1.12);
  setClass(UI.speedlines, 'on', sp && !reducedMotion);
  UI.damageFlash.style.opacity = (game.damageFlash * 0.85).toFixed(2);
  setClass(UI.lowArmor, 'on', p.alive && p.armor < p.maxArmor * 0.3);
  UI.flashOverlay.style.opacity = (env.flash * 0.5).toFixed(2);
}

/* ---------------------------- CAMERA ---------------------------- */
const camState = { pos: new THREE.Vector3(), look: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), fov: 62 };
const _k1 = new THREE.Vector3(), _k2 = new THREE.Vector3(), _k3 = new THREE.Vector3(), _k4 = new THREE.Vector3();

function applyViewOffset() {
  const c = env.camera; if (!c) return;
  const w = window.innerWidth, h = window.innerHeight;
  if (game.mode === 'title') {
    const shift = w >= 900 ? 0.205 * w : (w >= 640 ? 0.14 * w : 0.02 * w);
    const sy = w >= 900 ? 0.03 * h : 0.10 * h;
    c.setViewOffset(w, h, -shift, -sy, w, h);
  } else if (game.mode === 'range') {
    const shift = w >= 900 ? 0.13 * w : 0;
    c.setViewOffset(w, h, -shift, 0, w, h);
  } else {
    c.clearViewOffset();
  }
  c.aspect = w / h; c.updateProjectionMatrix();
}

function updateCamera(dt) {
  const c = env.camera; if (!c) return;
  const mode = game.mode;
  if (mode === 'title') {
    const ts = titleState, b = ts.base, t = ts.t;
    const yaw = 0.42 + Math.sin(t * 0.27) * 0.24;
    const a = yaw + 0.62 + Math.sin(t * 0.21) * 0.42;
    const r = 11.4 + Math.sin(t * 0.37) * 0.6;
    camState.pos.set(b.x - Math.sin(a) * r, b.y + 1.55 + Math.sin(t * 0.53) * 0.45, b.z - Math.cos(a) * r);
    camState.look.set(b.x, b.y + 1.1, b.z);
    camState.up.set(0, 1, 0);
    camState.fov = 48;
  } else if (mode === 'range') {
    const p = game.player; if (!p) return;
    const t = env.time;
    camState.pos.set(p.pos.x + Math.sin(t * 0.4) * 0.35, p.pos.y + 3.5, p.pos.z + 11.6);
    camState.look.set(p.pos.x, p.pos.y + 1.4, p.pos.z - 40);
    camState.up.set(0, 1, 0);
    camState.fov = 58;
  } else {
    const p = game.player; if (!p) return;
    const fwd = _k1.set(0, 0, -1).applyQuaternion(p.quat);
    const up = _k2.set(0, 1, 0).applyQuaternion(p.quat);
    if (mode === 'countdown') {
      const k = 1 - clamp01(game.countdownT / 3.6);
      const ang = (1 - k) * 1.05;
      const rad = lerp(15.5, 11.4, k), hgt = lerp(5.4, 3.15, k);
      camState.pos.copy(p.pos).addScaledVector(fwd, -Math.cos(ang) * rad).addScaledVector(_k3.set(1, 0, 0).applyQuaternion(p.quat), Math.sin(ang) * rad);
      camState.pos.y += hgt;
      camState.look.copy(p.pos).addScaledVector(fwd, lerp(3, 26, k)); camState.look.y += lerp(2.0, 1.15, k);
      camState.up.set(0, 1, 0).lerp(up, 0.55 * k).normalize();
      camState.fov = lerp(56, 62, k);
      game.camInit = false;
    } else if (mode === 'results') {
      // slow drifting orbit around the last position
      camState.look.lerp(p.pos, 1 - Math.exp(-dt * 1.2));
      const ang = 0.25 * dt;
      _k3.copy(camState.pos).sub(camState.look); _k3.applyAxisAngle(UP, ang); camState.pos.copy(camState.look).add(_k3);
      camState.pos.y = damp(camState.pos.y, camState.look.y + 6, 1.2, dt);
      camState.up.lerp(UP, 1 - Math.exp(-dt * 2)).normalize();
    } else {
      if (!game.camInit) {
        camState.pos.copy(p.pos).addScaledVector(fwd, -11.4).addScaledVector(up, 3.2);
        camState.look.copy(p.pos).addScaledVector(fwd, 26); camState.look.y += 1.1;
        camState.up.copy(UP).lerp(up, 0.7).normalize();
        camState.fov = 62; game.camInit = true;
      }
      const sn = clamp01((p.speed - p.def.speed) / (p.def.boostSpeed - p.def.speed));
      const dist = 11.4 + clamp01(p.speed / 150) * 1.1 - (p.boosting ? 0.75 : 0);
      const hgt = 3.2 - (p.boosting ? 0.12 : 0);
      _k3.copy(p.pos).addScaledVector(fwd, -dist).addScaledVector(up, hgt);
      camState.pos.lerp(_k3, 1 - Math.exp(-dt * 10));
      _k4.copy(p.pos).addScaledVector(fwd, 26 + sn * 6).addScaledVector(up, 1.1);
      camState.look.lerp(_k4, 1 - Math.exp(-dt * 15));
      _k4.copy(UP).lerp(up, 0.72).normalize();
      camState.up.lerp(_k4, 1 - Math.exp(-dt * 6.5)).normalize();
      const fovT = 62 + (p.boosting ? 8 : 0) + sn * 4;
      camState.fov = damp(camState.fov, fovT, 4.5, dt);
    }
  }
  // apply
  c.position.copy(camState.pos);
  const sh = game.shake;
  if (sh > 0.002 && mode !== 'title' && mode !== 'range' && !reducedMotion) {
    const s = sh * 0.34;
    c.position.x += (Math.random() - 0.5) * s; c.position.y += (Math.random() - 0.5) * s; c.position.z += (Math.random() - 0.5) * s;
  }
  c.up.copy(camState.up);
  c.lookAt(camState.look);
  if (Math.abs(c.fov - camState.fov) > 0.01) { c.fov = camState.fov; c.updateProjectionMatrix(); }
}

/* ---------------------------- SETTINGS ACTIONS ---------------------------- */
function toggleFullscreen() {
  const d = document, el = d.documentElement;
  try {
    if (!d.fullscreenElement && !d.webkitFullscreenElement) { const r = el.requestFullscreen && el.requestFullscreen(); if (r && r.catch) r.catch(() => { }); }
    else { const r = d.exitFullscreen && d.exitFullscreen(); if (r && r.catch) r.catch(() => { }); }
  } catch (e) { /* ignore */ }
  AudioEng.uiClick();
}
function cycleWeather() {
  const i = WEATHER_ORDER.indexOf(settings.weather);
  settings.weather = WEATHER_ORDER[(i + 1) % WEATHER_ORDER.length];
  saveGame(); refreshWeatherUI(); AudioEng.init(); AudioEng.uiClick();
  env.fixedWeather = settings.weather === 'auto' ? null : settings.weather;
  if (game.mode === 'title' || game.mode === 'range') {
    setTheme(settings.weather === 'auto' ? 'day' : settings.weather, false);
  } else if (game.mission) {
    setMissionSky(game.mission.stage || 0);
  }
}
function toggleSound() {
  settings.sound = !settings.sound;
  AudioEng.init(); AudioEng.setMuted(!settings.sound);
  saveGame(); refreshSoundUI();
  if (settings.sound) AudioEng.uiClick();
}

/* ---------------------------- UI BINDING ---------------------------- */
function bindUI() {
  const click = (el, fn) => { if (el) el.addEventListener('click', (e) => { fn(e); if (el.blur) el.blur(); }); };
  // unlock audio on first gesture
  const unlock = () => { AudioEng.init(); AudioEng.setMuted(!settings.sound); };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);

  click(UI.btnTakeOff, () => startSelectedSortie());
  click(UI.btnMissions, () => openMissionsModal());
  click(UI.btnMissionsFly, () => startSelectedSortie());
  click(UI.btnGunRange, () => openGunRange());
  click(UI.btnWeather, () => cycleWeather());
  click(UI.btnSound, () => toggleSound());
  click(UI.btnFullscreen, () => toggleFullscreen());
  click(UI.btnCredits, () => openCredits());
  click(UI.rangeClose, () => closeGunRange());
  click(UI.btnTestSpecial, () => { AudioEng.init(); rangeTestSpecial(); });
  click(UI.pauseBtn, () => pauseGame());
  click(UI.pursueBtn, () => { togglePursuit(); });
  click(UI.pauseResume, () => resumeGame());
  click(UI.pauseRestart, () => { UI.pauseModal.classList.add('hidden'); beginSortie(game.missionId, game.difficulty, game.plane, game.special); });
  click(UI.pauseHangar, () => { UI.pauseModal.classList.add('hidden'); goHangar(); });
  click(UI.pauseMissions, () => { UI.pauseModal.classList.add('hidden'); goHangar(); openMissionsModal(); });
  click(UI.resHangar, () => goHangar());
  click(UI.resMissions, () => { goHangar(); openMissionsModal(); });
  click(UI.resRetry, () => { const r = game.results; beginSortie(r ? r.missionId : game.missionId, r ? r.difficulty : game.difficulty, r ? r.plane : game.plane, game.special); });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { const id = b.getAttribute('data-close'); if (UI[id]) UI[id].classList.add('hidden'); AudioEng.uiClick(); }));
  UI.titleScreen.querySelectorAll('.diff-chip[data-diff]').forEach(b => b.addEventListener('click', () => { game.difficulty = b.dataset.diff; AudioEng.init(); AudioEng.uiClick(); refreshDiffChips(); refreshMissionBrief(); }));
  // gun range test fire (hold)
  const tf = UI.btnTestFire;
  const tfd = (e) => { AudioEng.init(); rangeState.fireBtn = true; tf.classList.add('down'); try { tf.setPointerCapture(e.pointerId); } catch (err) { } e.preventDefault(); };
  const tfu = () => { rangeState.fireBtn = false; tf.classList.remove('down'); };
  tf.addEventListener('pointerdown', tfd);
  tf.addEventListener('pointerup', tfu); tf.addEventListener('pointercancel', tfu); tf.addEventListener('lostpointercapture', tfu);
  // credits text
  if (UI.licenseThree && !UI.licenseThree.textContent.trim()) {
    UI.licenseThree.textContent = 'Three.js r158 — MIT License. Copyright (c) 2010-2023 three.js authors. See the comment at the top of this file for the full notice.';
  }
}

/* ---------------------------- MAIN LOOP ---------------------------- */
const SIM_STEP = 1 / 90;
let lastT = 0, acc = 0, adaptT = 0, fpsAcc = 0, fpsFrames = 0;

function update(dt) {
  updateEnvironment(dt);
  updateFX(dt);
  const mode = game.mode;
  if (mode === 'title') {
    updateTitle(dt);
    updateCamera(dt);
    return;
  }
  if (mode === 'range') {
    updateRange(dt);
    updateCamera(dt);
    if (AudioEng.ready) AudioEng.setEngine({ plane: game.plane, speedNorm: 0.14, boosting: false, firing: !!(game.player && game.player.firing), active: true, title: true });
    return;
  }
  if (mode === 'countdown') {
    game.countdownT -= dt;
    const n = game.countdownT > 2.7 ? 3 : game.countdownT > 1.8 ? 2 : game.countdownT > 0.9 ? 1 : 0;
    if (n !== game.countdownStep) { game.countdownStep = n; updateCountdownUI(n); if (n > 0) AudioEng.countdownBeep(false); }
    if (game.countdownT <= 0) launchMission();
    const p = game.player;
    if (p) { applyInputToPlayer(dt); updatePlayerVisual(dt, env.time); }
    updateCamera(dt); updateHUD(dt);
    if (AudioEng.ready) AudioEng.setEngine(engineState());
    return;
  }
  if (mode === 'playing') {
    applyInputToPlayer(dt);
    updateTargeting();
    acc += dt; let steps = 0;
    while (acc >= SIM_STEP && steps < 10) { stepSim(SIM_STEP); acc -= SIM_STEP; steps++; if (game.mode !== 'playing') break; }
    if (steps >= 10) acc = 0;
    if (game.player) updatePlayerVisual(dt, env.time);
    if (game.mode === 'playing' || game.mode === 'paused' || game.mode === 'results') updateWords(dt);
    updateCamera(dt); updateHUD(dt);
    if (AudioEng.ready) AudioEng.setEngine(engineState());
    return;
  }
  if (mode === 'upgrade' || mode === 'paused') {
    updateCamera(dt); updateHUD(dt);
    if (AudioEng.ready) AudioEng.setEngine(engineState());
    return;
  }
  if (mode === 'results') {
    if (game.player) updatePlayerVisual(dt, env.time);
    updateWords(dt);
    updateCamera(dt); updateHUD(dt);
    if (AudioEng.ready) AudioEng.setEngine(engineState());
    return;
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  if (!lastT) lastT = now;
  let rawDt = (now - lastT) / 1000; lastT = now;
  if (!(rawDt > 0)) rawDt = 0.016;
  const dt = Math.min(0.1, rawDt);
  // adaptive resolution
  adaptT += rawDt;
  if (rawDt < 0.5) { fpsAcc += rawDt; fpsFrames++; }
  if (adaptT > 2.4) {
    const fps = fpsFrames / Math.max(0.001, fpsAcc);
    if (fps < 44 && env.renderScale > 0.6) { env.renderScale = Math.max(0.6, env.renderScale - 0.12); onResize(); }
    else if (fps > 57 && env.renderScale < 1) { env.renderScale = Math.min(1, env.renderScale + 0.08); onResize(); }
    adaptT = 0; fpsAcc = 0; fpsFrames = 0;
  }
  if (middle.down) { middle.t += dt; if (middle.t > 0.16 && !middle.boosted) { middle.boosted = true; inputState.middleBoost = true; } }
  try { update(dt); } catch (err) { if (!frame._errT || now - frame._errT > 2000) { frame._errT = now; console.error('update error: ' + ((err && err.stack) || err)); } }
  if (env.renderer && env.scene && env.camera) env.renderer.render(env.scene, env.camera);
}

/* ---------------------------- BOOT ---------------------------- */
function boot() {
  cacheUI();
  loadSave();
  AudioEng.muted = !settings.sound;
  try { reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { reducedMotion = false; }
  initWorld();
  initCombat();
  game._eid = 0; game._sid = 0;
  bindInput(); bindUI();
  window.addEventListener('resize', () => { onResize(); applyViewOffset(); });
  env.renderScale = 1;
  showTitle();
  // test / debug hook
  window.__SKY = {
    game, env, settings, progress, inputState, keys, ptr, titleState, rangeState, camState,
    startSortie: beginSortie, launchMission, skipCountdown: () => { if (game.mode === 'countdown') { game.countdownT = 0; launchMission(); } },
    chooseUpgrade, togglePause: () => (game.mode === 'paused' ? resumeGame() : pauseGame()), pauseGame, resumeGame,
    selectSpecial, cycleSpecial, fireSpecial, togglePursuit, endMission, recordMissionResult, hasPerk, goHangar, openMissionsModal, openGunRange, closeGunRange,
    rangeTestSpecial, updateHUD, projectPoint, setWarning, banner, toast, refreshTitleUI, saveGame, loadSave, recountStars, getRecord, applyViewOffset,
    toggleSound, cycleWeather, updateTargeting, startRoll, clearInputs,
    // internal hooks used only by the automated test-suite
    dbg: { damageEnemy, destroyEnemy, spawnEnemy, damageStructure, destroyStructure, damageFreighter, breakAceShield, gatePassed, openUpgrade, aceSpawnPhase, metalStartWave, metalSpawnDreadjaw, queueSpawn, fxExplosion, activeAircraft, applyPlayerDamage, crashPlayer, endPursuit },
    // fast-forward simulation for automated testing (no rendering); stops on mode change
    sim: (seconds, every) => {
      let t = 0, n = 0; const limit = Math.floor(seconds / SIM_STEP);
      while (n < limit && game.mode === 'playing') {
        applyInputToPlayer(SIM_STEP); updateTargeting(); stepSim(SIM_STEP);
        t += SIM_STEP; n++;
        if (every && (n % 30 === 0)) every(t);
      }
      if (game.player) updatePlayerVisual(0.016, env.time);
      updateWords(0.016); updateCamera(0.016); updateHUD(0.016);
      return +t.toFixed(2);
    },
    state: () => ({
      mode: game.mode, mission: game.missionId, diff: game.difficulty, plane: game.plane, special: game.special, time: +game.time.toFixed(2), score: game.score, kills: game.kills,
      shots: game.shots, hits: game.hits, combo: game.combo.mult, enemies: game.enemies.filter(e => e.alive).length, target: game.target ? game.target.name : null,
      player: game.player ? { armor: Math.round(game.player.armor), alive: game.player.alive, reserves: game.player.reserves, heat: Math.round(game.player.heat), boost: +game.player.boost.toFixed(2), speed: Math.round(game.player.speed), pursuit: game.player.pursuit.active, pursuitCd: +game.player.pursuit.cd.toFixed(2), specialCd: game.player.specialCd } : null,
      missionObj: game.mission ? { id: game.mission.id, objText: game.mission.objText, phaseTag: game.mission.phaseTag, objSub: game.mission.objSub } : null,
      results: game.results ? { win: game.results.win, stars: game.results.stars, reason: game.results.reason, time: game.results.time, score: game.results.score } : null,
      totalStars: progress.totalStars, renderScale: env.renderScale
    })
  };
  requestAnimationFrame(frame);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
