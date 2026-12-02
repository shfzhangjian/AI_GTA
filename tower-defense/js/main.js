/* ============ 入口：界面切换 / 事件接线 / 主循环 ============ */
'use strict';

(function () {
  const $ = (id) => document.getElementById(id);

  const dom = {
    canvas: null,
    hudGold: $('hudGold'), hudLives: $('hudLives'), hudWave: $('hudWave'), hudLevelName: $('hudLevelName'),
    shop: $('shop'), waveStatus: $('waveStatus'), btnWave: $('btnWave'),
    towerPanel: $('towerPanel'), tpName: $('tpName'), tpStats: $('tpStats'), btnUp: $('btnUp'), btnSell: $('btnSell'),
    modal: $('modal'), modalTitle: $('modalTitle'), modalDesc: $('modalDesc'),
    btnNext: $('btnNext'), btnRetry: $('btnRetry'), btnBackMenu: $('btnBackMenu'),
    btnPause: $('btnPause'), btnSpeed: $('btnSpeed'), btnSound: $('btnSound'),
  };

  const game = new Game($('game'), dom);
  window.__game = game; // 调试用

  /* ---------- 屏幕切换 ---------- */
  const screens = { menu: $('screenMenu'), levels: $('screenLevels'), game: $('gameWrap') };
  function show(name) {
    screens.menu.classList.toggle('hidden', name !== 'menu');
    screens.levels.classList.toggle('hidden', name !== 'levels');
    screens.game.classList.toggle('hidden', name !== 'game');
  }

  /* ---------- 选关界面 ---------- */
  function renderLevels() {
    const grid = $('levelGrid');
    grid.innerHTML = '';
    LEVELS.forEach((lv, i) => {
      const locked = i > game.progress.unlocked;
      const done = i < game.progress.unlocked;
      const card = document.createElement('button');
      card.className = 'level-card' + (locked ? ' locked' : '') + (done ? ' done' : '');
      const stars = Math.min(5, 1 + i);
      let diffBars = '';
      for (let k = 0; k < 5; k++) diffBars += `<i class="${k < stars ? 'on' : ''}"></i>`;
      card.innerHTML = `
        <div class="lv-no">STAGE ${String(i + 1).padStart(2, '0')}</div>
        <div class="lv-name">${lv.name}</div>
        <div class="lv-meta">${lv.waves} 波攻势 · 起始金币 ${lv.gold} · 基地生命 ${lv.lives}</div>
        <div class="lv-diff" title="难度">${diffBars}</div>`;
      card.addEventListener('click', () => {
        if (locked) { Sfx.error(); return; }
        Sfx.init(); Sfx.resume();
        enterLevel(i);
      });
      grid.appendChild(card);
    });
  }

  function enterLevel(i) {
    show('game');
    dom.modal.classList.add('hidden');
    dom.btnPause.textContent = '⏸';
    dom.btnPause.classList.remove('active');
    dom.btnSpeed.textContent = '1×';
    game.startLevel(i);
  }

  /* ---------- 按钮接线 ---------- */
  $('btnStartGame').addEventListener('click', () => { Sfx.init(); Sfx.resume(); renderLevels(); show('levels'); });
  $('btnBackHome').addEventListener('click', () => show('menu'));
  $('btnBack').addEventListener('click', () => {
    game.state = 'none';
    dom.modal.classList.add('hidden');
    renderLevels();
    show('levels');
  });

  dom.btnWave.addEventListener('click', () => {
    Sfx.init(); Sfx.resume();
    if (game.state === 'idle') game.startWave(1);
    else if (game.state === 'countdown') game.callWaveEarly();
  });

  dom.btnUp.addEventListener('click', () => game.upgradeSelected());
  dom.btnSell.addEventListener('click', () => game.sellSelected());

  dom.btnRetry.addEventListener('click', () => { dom.modal.classList.add('hidden'); game.startLevel(game.levelIdx); });
  dom.btnBackMenu.addEventListener('click', () => {
    game.state = 'none';
    dom.modal.classList.add('hidden');
    renderLevels();
    show('levels');
  });
  dom.btnNext.addEventListener('click', () => {
    dom.modal.classList.add('hidden');
    const next = game.levelIdx + 1;
    if (next < LEVELS.length) enterLevel(next);
    else { renderLevels(); show('levels'); }
  });

  dom.btnPause.addEventListener('click', () => game.togglePause());
  dom.btnSpeed.addEventListener('click', () => game.toggleSpeed());
  dom.btnSound.addEventListener('click', () => {
    Sfx.init();
    const m = !Sfx.muted;
    Sfx.setMuted(m);
    dom.btnSound.textContent = m ? '🔇' : '🔊';
    dom.btnSound.classList.toggle('active', m);
  });

  /* ---------- 主循环 ---------- */
  let last = performance.now();
  function loop(now) {
    const dt = (now - last) / 1000;
    last = now;
    if (game.state !== 'none') {
      game.update(dt);
      game.render();
      game._updateHud();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
