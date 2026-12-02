/* ============ 游戏主体：状态机 / 波次 / 输入 / 渲染 ============ */
'use strict';

class Game {
  constructor(canvas, dom) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dom = dom;
    this.bg = document.createElement('canvas');
    this.bg.width = CANVAS_W; this.bg.height = CANVAS_H;

    this.state = 'none';       // none | idle | countdown | wave | won | lost
    this.speed = 1;
    this.paused = false;
    this.levelIdx = 0;
    this.progress = this._loadProgress();

    this.enemies = [];
    this.towers = [];
    this.projectiles = [];
    this.particles = new Particles();
    this.floatTexts = new FloatTexts();
    this.beams = new Beams();

    this.time = 0;
    this.shake = 0;
    this.leakFlash = 0;
    this.banner = null;        // {text, sub, t}
    this.placing = null;
    this.selected = null;
    this.hoverCell = null;
    this.mouse = { x: -99, y: -99 };
    this._hudCache = {};

    this._bindInput();
    this._buildShop();
  }

  /* ---------------- 进度存档 ---------------- */
  _loadProgress() {
    try {
      const p = JSON.parse(localStorage.getItem('td_progress') || '{}');
      return { unlocked: p.unlocked || 0 };
    } catch (e) { return { unlocked: 0 }; }
  }
  _saveProgress() {
    try { localStorage.setItem('td_progress', JSON.stringify(this.progress)); } catch (e) {}
  }

  /* ---------------- 关卡生命周期 ---------------- */
  startLevel(idx) {
    this.levelIdx = idx;
    const cfg = this.cfg = LEVELS[idx];
    this.gold = cfg.gold;
    this.lives = cfg.lives;
    this.wave = 0;
    this.state = 'idle';
    this.paused = false;
    this.speed = 1;
    this.enemies = [];
    this.towers = [];
    this.projectiles = [];
    this.particles.clear();
    this.floatTexts.clear();
    this.beams.clear();
    this.placing = null;
    this.selected = null;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.countdown = 0;
    this.leakFlash = 0;
    this.shake = 0;

    // 路径像素点
    this.pathPts = cfg.path.map(([x, y]) => ({ x: (x + 0.5) * CELL, y: (y + 0.5) * CELL }));
    // 终点收进画布内，敌人在基地处扣血消失
    const lp = this.pathPts[this.pathPts.length - 1];
    lp.x = Utils.clamp(lp.x, 10, CANVAS_W - 10);
    lp.y = Utils.clamp(lp.y, 10, CANVAS_H - 10);
    this._lastRemain = -1;
    this.pathTotal = 0;
    for (let i = 0; i < this.pathPts.length - 1; i++) {
      this.pathTotal += Utils.dist(this.pathPts[i].x, this.pathPts[i].y, this.pathPts[i + 1].x, this.pathPts[i + 1].y);
    }
    this.towerAt = new Map();   // "gx,gy" -> tower
    this._buildBackground();
    this._setBanner(cfg.name, `第 ${idx + 1} 关 · 共 ${cfg.waves} 波`);
    this.dom.modal.classList.add('hidden');
    this._updateHud(true);
    this._updateWaveUi();
  }

  /* ---------------- 波次 ---------------- */
  startWave(n) {
    this.wave = n;
    this.state = 'wave';
    const cfg = this.cfg;
    const isFinal = n === cfg.waves;
    const w = n;
    // 数量随机浮动 ±15%
    let count = Math.round(cfg.enemyBase * (1 + (w - 1) * 0.22) * Utils.rand(0.85, 1.15));
    if (isFinal) count = Math.round(count * 1.2);
    const unlockRunner = w >= 2;
    const unlockTank = this.levelIdx >= 1 && w >= 2;
    const unlockShield = this.levelIdx >= 2 && w >= 3;

    this.spawnQueue = [];
    for (let i = 0; i < count; i++) {
      const weighted = [['grunt', 1]];
      if (unlockRunner) weighted.push(['runner', cfg.types.find(t => t[0] === 'runner')?.[1] ?? 0.5]);
      if (unlockTank) weighted.push(['tank', (cfg.types.find(t => t[0] === 'tank')?.[1] ?? 0.3) * (0.6 + w * 0.12)]);
      if (unlockShield) weighted.push(['shield', (cfg.types.find(t => t[0] === 'shield')?.[1] ?? 0.3) * (0.6 + w * 0.12)]);
      this.spawnQueue.push(Utils.weightedPick(weighted));
    }
    if (isFinal) {
      this.spawnQueue.splice(Math.floor(count / 2), 0, 'boss');
      if (this.levelIdx >= 3) this.spawnQueue.push('boss');
    }
    this.spawnTimer = 0.4;
    this.hpScale = cfg.hpScale;
    this.spdScale = 1 + this.levelIdx * 0.04;
    this._setBanner(`第 ${n} / ${cfg.waves} 波`, isFinal ? '⚠ 首领来袭！' : `${this.spawnQueue.length} 名敌人来袭`);
    Sfx.waveStart();
    this._updateWaveUi();
  }

  callWaveEarly() {
    if (this.state !== 'countdown') return;
    const bonus = Math.ceil(this.countdown * 4);
    this.gold += bonus;
    this.floatTexts.add(CANVAS_W / 2, CANVAS_H / 2 - 40, `提前迎战奖励 +${bonus}`, '#ffd75e', 18);
    this.startWave(this.wave + 1);
  }

  _waveCleared() {
    const cfg = this.cfg;
    const bonus = 30 + this.wave * 8 + this.levelIdx * 5;
    this.gold += bonus;
    this.floatTexts.add(CANVAS_W / 2, 60, `波次奖励 +${bonus} 金币`, '#ffd75e', 17);
    if (this.wave >= cfg.waves) {
      this.state = 'won';
      this.progress.unlocked = Math.max(this.progress.unlocked, Math.min(LEVELS.length - 1, this.levelIdx + 1));
      this._saveProgress();
      Sfx.win();
      setTimeout(() => this._endModal(true), 900);
    } else {
      this.state = 'countdown';
      this.countdown = NEXT_WAVE_DELAY;
    }
    this._updateWaveUi();
  }

  onEnemyKilled(e) {
    this.gold += e.reward;
    this.particles.deathPoof(e.x, e.y, e.def.color);
    this.floatTexts.add(e.x, e.y - 14, `+${e.reward}`, '#ffd75e', e.type === 'boss' ? 20 : 13);
    if (e.type === 'boss') { this.shake = 7; Sfx.explode(); }
    Sfx.coin();
  }

  onEnemyLeak(e) {
    this.lives -= e.def.dmg;
    this.leakFlash = 0.5;
    this.shake = Math.min(10, this.shake + 4);
    const p = this.pathPts[this.pathPts.length - 1];
    this.floatTexts.add(Utils.clamp(p.x, 40, CANVAS_W - 40), p.y - 30, `-${e.def.dmg} ❤`, '#ff5f5f', 18);
    Sfx.leak();
    if (this.lives <= 0) {
      this.lives = 0;
      this.state = 'lost';
      Sfx.lose();
      setTimeout(() => this._endModal(false), 700);
    }
    this._updateWaveUi();
  }

  _endModal(won) {
    const d = this.dom;
    d.modalTitle.textContent = won ? '🏆 关卡告捷！' : '💥 基地沦陷';
    d.modalTitle.className = 'modal-title ' + (won ? 'win' : 'lose');
    d.modalDesc.innerHTML = won
      ? `你成功守住了 <b>${this.cfg.name}</b>！<br>剩余生命 <b>${this.lives}</b> · 剩余金币 <b>${this.gold}</b><br>守塔数 <b>${this.towers.length}</b>`
      : `敌军攻破了 <b>${this.cfg.name}</b> 的防线……<br>坚持到了第 <b>${this.wave}</b> / ${this.cfg.waves} 波<br>调整塔的布局，再次出击！`;
    d.btnNext.style.display = won && this.levelIdx < LEVELS.length - 1 ? '' : 'none';
    d.btnNext.textContent = this.levelIdx < LEVELS.length - 1 ? '下一关 ➜' : '返回选关';
    d.modal.classList.remove('hidden');
  }

  _setBanner(text, sub) { this.banner = { text, sub, t: 0 }; }

  /* ---------------- 建造 / 升级 / 出售 ---------------- */
  cellKey(gx, gy) { return gx + ',' + gy; }

  isBuildable(gx, gy) {
    if (gx < 0 || gy < 0 || gx >= GRID_W || gy >= GRID_H) return false;
    if (this.cfg.blocked.some(b => b[0] === gx && b[1] === gy)) return false;
    if (this.towerAt.has(this.cellKey(gx, gy))) return false;
    const cx = gx * CELL + CELL / 2, cy = gy * CELL + CELL / 2;
    const pts = this.pathPts;
    for (let i = 0; i < pts.length - 1; i++) {
      if (Utils.pointSegDist(cx, cy, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y) < PATH_HALF + 14) return false;
    }
    // 基地与出生口附近禁建
    const last = pts[pts.length - 1];
    if (Utils.dist(cx, cy, last.x, last.y) < CELL * 1.3) return false;
    return true;
  }

  placeTower(gx, gy) {
    const key = this.placing;
    const def = TOWERS[key];
    if (!this.isBuildable(gx, gy)) { Sfx.error(); return false; }
    if (this.gold < def.cost) {
      Sfx.error();
      this.floatTexts.add(gx * CELL + 24, gy * CELL + 12, '金币不足', '#ff5f5f', 14);
      return false;
    }
    this.gold -= def.cost;
    const t = new Tower(this, key, gx, gy);
    this.towers.push(t);
    this.towerAt.set(this.cellKey(gx, gy), t);
    this.particles.burst(t.x, t.y, 10, '#cfd6df', 120, 4, 0.4, 120);
    Sfx.place();
    this.selected = t;
    this._updateWaveUi();
    return true;
  }

  upgradeSelected() {
    const t = this.selected;
    if (!t) return;
    const cost = towerUpCost(t.key, t.level);
    if (cost == null || this.gold < cost) { Sfx.error(); return; }
    this.gold -= cost;
    t.upgrade();
    Sfx.upgrade();
    this.particles.burst(t.x, t.y, 16, '#ffd75e', 150, 4, 0.6, -40);
    this._updateWaveUi();
  }

  sellSelected() {
    const t = this.selected;
    if (!t) return;
    this.gold += t.sellValue;
    this.floatTexts.add(t.x, t.y - 18, `+${t.sellValue}`, '#ffd75e', 15);
    this.towers.splice(this.towers.indexOf(t), 1);
    this.towerAt.delete(this.cellKey(t.gx, t.gy));
    this.particles.deathPoof(t.x, t.y, '#9aa2ad');
    this.selected = null;
    Sfx.sell();
    this._updateWaveUi();
  }

  /* ---------------- 输入 ---------------- */
  _bindInput() {
    const cv = this.canvas;
    const toCell = (ev) => {
      const r = cv.getBoundingClientRect();
      const x = (ev.clientX - r.left) * (CANVAS_W / r.width);
      const y = (ev.clientY - r.top) * (CANVAS_H / r.height);
      this.mouse.x = x; this.mouse.y = y;
      return { gx: Math.floor(x / CELL), gy: Math.floor(y / CELL), x, y };
    };
    cv.addEventListener('mousemove', (ev) => {
      const c = toCell(ev);
      this.hoverCell = c;
    });
    cv.addEventListener('mouseleave', () => { this.hoverCell = null; });
    cv.addEventListener('click', (ev) => {
      Sfx.init(); Sfx.resume();
      const c = toCell(ev);
      if (this.placing) {
        this.placeTower(c.gx, c.gy);
        return;
      }
      const t = this.towerAt.get(this.cellKey(c.gx, c.gy));
      this.selected = t || null;
      this._updateWaveUi();
    });
    cv.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      this.placing = null;
      this.selected = null;
      this._updateWaveUi();
    });
    window.addEventListener('keydown', (ev) => {
      if (this.state === 'none') return;
      if (ev.key === 'Escape') { this.placing = null; this.selected = null; this._updateWaveUi(); }
      if (ev.key === ' ') { ev.preventDefault(); this.togglePause(); }
      if (ev.key >= '1' && ev.key <= '5') {
        const key = TOWER_ORDER[+ev.key - 1];
        if (key) this.setPlacing(key);
      }
    });
  }

  setPlacing(key) {
    Sfx.init(); Sfx.resume();
    this.placing = this.placing === key ? null : key;
    this.selected = null;
    this._updateWaveUi();
  }

  togglePause() {
    if (this.state === 'none' || this.state === 'won' || this.state === 'lost') return;
    this.paused = !this.paused;
    this.dom.btnPause.textContent = this.paused ? '▶' : '⏸';
    this.dom.btnPause.classList.toggle('active', this.paused);
  }

  toggleSpeed() {
    this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 3 : 1;
    this.dom.btnSpeed.textContent = this.speed + '×';
  }

  /* ---------------- 商店 UI ---------------- */
  _buildShop() {
    const d = this.dom;
    d.shop.innerHTML = '';
    TOWER_ORDER.forEach((key, i) => {
      const t = TOWERS[key];
      const card = document.createElement('button');
      card.className = 'shop-card';
      card.dataset.key = key;
      card.innerHTML = `
        <span class="card-hot">${i + 1}</span>
        <span class="card-icon">${t.icon}</span>
        <span class="card-body">
          <span class="card-name">${t.name}</span>
          <span class="card-desc">${t.desc}</span>
        </span>
        <span class="card-cost">🪙 ${t.cost}</span>`;
      card.addEventListener('click', () => this.setPlacing(key));
      d.shop.appendChild(card);
    });
  }

  /* ---------------- UI 同步 ---------------- */
  _set(el, prop, val) {
    const k = el.id + prop;
    if (this._hudCache[k] !== val) { this._hudCache[k] = val; el[prop] = val; }
  }

  _updateHud(force) {
    const d = this.dom;
    if (this.state === 'none') return;
    this._set(d.hudGold, 'textContent', Utils.fmt(this.gold));
    this._set(d.hudLives, 'textContent', this.lives);
    this._set(d.hudWave, 'textContent', `${Math.max(1, this.wave)} / ${this.cfg.waves}`);
    this._set(d.hudLevelName, 'textContent', `第 ${this.levelIdx + 1} 关 · ${this.cfg.name}`);
    // 商店可购性
    for (const card of d.shop.children) {
      const t = TOWERS[card.dataset.key];
      card.classList.toggle('poor', this.gold < t.cost);
      card.classList.toggle('active', this.placing === card.dataset.key);
    }
  }

  _updateWaveUi() {
    const d = this.dom;
    // 波次控制区
    if (this.state === 'idle') {
      d.waveStatus.innerHTML = '🛠 布置防御，准备好后开始第一波';
      d.btnWave.style.display = '';
      d.btnWave.textContent = '⚔ 开始第 1 波';
    } else if (this.state === 'countdown') {
      d.waveStatus.innerHTML = `下一波 <b class="cd">${Math.ceil(this.countdown)}</b> 秒后来袭`;
      d.btnWave.style.display = '';
      d.btnWave.textContent = `⚡ 提前召唤 (+${Math.ceil(this.countdown * 4)}🪙)`;
    } else if (this.state === 'wave') {
      const remain = this.spawnQueue.length + this.enemies.length;
      d.waveStatus.innerHTML = `交战中 · 剩余敌人 <b>${remain}</b>`;
      d.btnWave.style.display = 'none';
    } else {
      d.waveStatus.textContent = '';
      d.btnWave.style.display = 'none';
    }

    // 选中塔面板
    const t = this.selected;
    if (t) {
      const st = t.stats;
      const cost = towerUpCost(t.key, t.level);
      const dps = Math.round(st.dmg * st.rate);
      d.towerPanel.style.display = '';
      d.tpName.innerHTML = `${t.def.icon} ${t.def.name} <span class="tp-lv">Lv.${t.level}${cost == null ? ' MAX' : ''}</span>`;
      d.tpStats.innerHTML = `
        <div><span>伤害</span><b>${Math.round(st.dmg)}</b></div>
        <div><span>射速</span><b>${st.rate.toFixed(1)}/秒</b></div>
        <div><span>射程</span><b>${Math.round(st.range)}</b></div>
        <div><span>≈DPS</span><b>${dps}</b></div>`;
      if (cost == null) {
        d.btnUp.innerHTML = '已满级 ★';
        d.btnUp.disabled = true;
      } else {
        d.btnUp.innerHTML = `⬆ 升级 <span class="gold-inline">🪙 ${cost}</span>`;
        d.btnUp.disabled = this.gold < cost;
      }
      d.btnSell.innerHTML = `💰 出售 <span class="gold-inline">+${t.sellValue}</span>`;
    } else {
      d.towerPanel.style.display = 'none';
    }
  }

  /* ---------------- 主更新 ---------------- */
  update(rawDt) {
    if (this.state === 'none' || this.paused) return;
    const dt = Math.min(0.05, rawDt) * this.speed;
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 18);
    if (this.leakFlash > 0) this.leakFlash -= dt;
    if (this.banner) { this.banner.t += rawDt; if (this.banner.t > 2.6) this.banner = null; }

    // 波次状态机
    if (this.state === 'countdown') {
      const before = Math.ceil(this.countdown);
      this.countdown -= dt;
      if (Math.ceil(this.countdown) !== before) this._updateWaveUi();
      if (this.countdown <= 0) this.startWave(this.wave + 1);
    } else if (this.state === 'wave') {
      if (this.spawnQueue.length) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          const type = this.spawnQueue.shift();
          this.enemies.push(new Enemy(this, type, this.hpScale, this.spdScale, this.cfg.goldScale));
          this.spawnTimer = type === 'boss' ? 1.6 : Utils.rand(0.5, 0.95) * Math.max(0.55, 1 - this.wave * 0.04);
          this._updateWaveUi();
        }
      } else if (!this.enemies.length) {
        this._waveCleared();
      }
    }

    for (const t of this.towers) t.update(dt);
    for (const e of this.enemies) e.update(dt);
    for (const p of this.projectiles) p.update(dt);
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      if (this.projectiles[i].dead) this.projectiles.splice(i, 1);
    }
    // 统一移除死亡敌人，避免在遍历中 splice
    if (this.enemies.some(e => e.dead)) this.enemies = this.enemies.filter(e => !e.dead);
    this.particles.update(dt);
    this.floatTexts.update(dt);
    this.beams.update(dt);

    if (this.state === 'wave') {
      const remain = this.spawnQueue.length + this.enemies.length;
      if (remain !== this._lastRemain) { this._lastRemain = remain; this._updateWaveUi(); }
    }
  }

  /* ---------------- 背景烘焙 ---------------- */
  _buildBackground() {
    const ctx = this.bg.getContext('2d');
    const th = this.cfg.theme;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // 草地
    for (let gy = 0; gy < GRID_H; gy++) {
      for (let gx = 0; gx < GRID_W; gx++) {
        const base = (gx + gy) % 2 === 0 ? th.grass : th.grass2;
        ctx.fillStyle = base;
        ctx.fillRect(gx * CELL, gy * CELL, CELL, CELL);
        // 亮度抖动
        ctx.fillStyle = `rgba(${Utils.chance(0.5) ? '255,255,255' : '0,0,0'},${Utils.rand(0.015, 0.05).toFixed(3)})`;
        ctx.fillRect(gx * CELL, gy * CELL, CELL, CELL);
        // 草簇
        if (Utils.chance(0.24)) {
          ctx.strokeStyle = 'rgba(255,255,255,0.12)';
          ctx.lineWidth = 1.5;
          const x = gx * CELL + Utils.rand(8, CELL - 8), y = gy * CELL + Utils.rand(10, CELL - 6);
          ctx.beginPath();
          ctx.moveTo(x, y); ctx.lineTo(x - 2, y - 5);
          ctx.moveTo(x + 3, y); ctx.lineTo(x + 4, y - 4);
          ctx.stroke();
        }
        // 小花
        if (Utils.chance(0.05)) {
          ctx.fillStyle = Utils.pick(['#f7d1e8', '#f5eab0', '#cfe8ff']);
          const x = gx * CELL + Utils.rand(6, CELL - 6), y = gy * CELL + Utils.rand(6, CELL - 6);
          for (let k = 0; k < 4; k++) {
            const a = k / 4 * Math.PI * 2;
            ctx.beginPath(); ctx.arc(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, 1.6, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#f0b429';
          ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // 道路
    const pts = this.pathPts;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = th.pathEdge;
    ctx.lineWidth = PATH_HALF * 2 + 7;
    this._strokePath(ctx);
    ctx.strokeStyle = th.path;
    ctx.lineWidth = PATH_HALF * 2;
    this._strokePath(ctx);
    // 车辙虚线
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 14]);
    this._strokePath(ctx);
    ctx.setLineDash([]);
    // 路面碎石
    for (let i = 0; i < 130; i++) {
      const t = Math.random();
      const p = this._pointOnPath(t * this.pathTotal);
      const off = Utils.rand(-PATH_HALF + 4, PATH_HALF - 4);
      const a = Utils.rand(0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,0,0,${Utils.rand(0.04, 0.12).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(a) * off, p.y + Math.sin(a) * off, Utils.rand(1, 2.6), 0, Math.PI * 2);
      ctx.fill();
    }
    // 方向箭头
    for (let d = 60; d < this.pathTotal - 40; d += 96) {
      const p = this._pointOnPath(d), p2 = this._pointOnPath(d + 8);
      const ang = Utils.angleTo(p.x, p.y, p2.x, p2.y);
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(ang);
      ctx.fillStyle = 'rgba(60,45,20,0.4)';
      ctx.beginPath();
      ctx.moveTo(7, 0); ctx.lineTo(-5, -6); ctx.lineTo(-2, 0); ctx.lineTo(-5, 6);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // 树木岩石
    for (const [gx, gy] of this.cfg.blocked) {
      const cx = gx * CELL + 24, cy = gy * CELL + 24;
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.ellipse(cx, cy + 14, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
      if (Utils.chance(0.65)) {
        // 树
        ctx.fillStyle = '#6d4a2f';
        ctx.fillRect(cx - 3, cy - 2, 6, 16);
        const g = Math.random();
        ctx.fillStyle = g < 0.5 ? '#2f5d33' : '#386b3c';
        ctx.beginPath(); ctx.arc(cx, cy - 10, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.beginPath(); ctx.arc(cx - 5, cy - 15, 7, 0, Math.PI * 2); ctx.fill();
      } else {
        // 岩石
        ctx.fillStyle = '#7d848e';
        ctx.beginPath(); ctx.ellipse(cx, cy + 2, 15, 11, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#99a1ab';
        ctx.beginPath(); ctx.ellipse(cx - 3, cy - 2, 8, 6, 0.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 出生传送门
    const e0 = this._clamped(this.pathPts[0], 1);
    this._drawPortal(ctx, e0.x, e0.y);
    // 基地
    const b0 = this._clamped(this.pathPts[this.pathPts.length - 1], -1);
    this._drawBase(ctx, b0.x, b0.y);
  }

  _clamped(p, dir) {
    return {
      x: Utils.clamp(p.x, CELL * 0.55 * (dir > 0 ? 1 : 0) + (dir > 0 ? 0 : 0), CANVAS_W - 14),
      y: Utils.clamp(p.y, 14, CANVAS_H - 14),
    };
  }

  _strokePath(ctx) {
    const pts = this.pathPts;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }

  _pointOnPath(d) {
    const pts = this.pathPts;
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const seg = Utils.dist(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
      if (acc + seg >= d) {
        const t = (d - acc) / seg;
        return { x: Utils.lerp(pts[i].x, pts[i + 1].x, t), y: Utils.lerp(pts[i].y, pts[i + 1].y, t) };
      }
      acc += seg;
    }
    return pts[pts.length - 1];
  }

  _drawPortal(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#4c4258';
    ctx.beginPath();
    ctx.moveTo(-18, 22); ctx.lineTo(-18, -6);
    ctx.arc(0, -6, 18, Math.PI, 0);
    ctx.lineTo(18, 22); ctx.lineTo(10, 22); ctx.lineTo(10, -4);
    ctx.arc(0, -4, 10, 0, Math.PI); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a33';
    ctx.beginPath(); ctx.arc(0, 4, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(150,110,255,0.7)';
    ctx.beginPath(); ctx.arc(0, 4, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  _drawBase(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(0, 20, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
    // 城体
    ctx.fillStyle = '#8d99ab';
    ctx.fillRect(-20, -12, 40, 32);
    ctx.fillStyle = '#6f7b8d';
    ctx.fillRect(-20, 8, 40, 12);
    // 垛口
    ctx.fillStyle = '#8d99ab';
    for (let i = 0; i < 4; i++) ctx.fillRect(-20 + i * 11, -20, 7, 8);
    // 塔楼
    ctx.fillStyle = '#a4b0c2';
    ctx.fillRect(-26, -18, 10, 38);
    ctx.fillRect(16, -18, 10, 38);
    ctx.fillStyle = '#8d99ab';
    ctx.fillRect(-26, -24, 4, 6); ctx.fillRect(-20, -24, 4, 6);
    ctx.fillRect(16, -24, 4, 6); ctx.fillRect(22, -24, 4, 6);
    // 门
    ctx.fillStyle = '#4d3826';
    ctx.beginPath();
    ctx.moveTo(-7, 20); ctx.lineTo(-7, 2); ctx.arc(0, 2, 7, Math.PI, 0); ctx.lineTo(7, 20);
    ctx.closePath(); ctx.fill();
    // 旗帜
    ctx.strokeStyle = '#d9dde3'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, -40); ctx.stroke();
    ctx.fillStyle = '#e05656';
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(14, -35); ctx.lineTo(0, -30); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ---------------- 渲染 ---------------- */
  render() {
    const ctx = this.ctx;
    ctx.save();
    // 震屏
    if (this.shake > 0) {
      ctx.translate(Utils.rand(-this.shake, this.shake) * 0.6, Utils.rand(-this.shake, this.shake) * 0.6);
    }
    ctx.drawImage(this.bg, 0, 0);

    // 悬停格子
    const hc = this.hoverCell;
    if (hc && (this.placing || this.state !== 'none')) {
      const inGrid = hc.gx >= 0 && hc.gy >= 0 && hc.gx < GRID_W && hc.gy < GRID_H;
      if (inGrid && !this.placing) {
        const t = this.towerAt.get(this.cellKey(hc.gx, hc.gy));
        if (t) {
          this._drawRange(ctx, t.x, t.y, t.stats.range, 'rgba(255,255,255,0.5)', 0.06);
        }
      }
    }

    // 选中塔：范围圈 + 高亮
    if (this.selected) {
      const t = this.selected;
      this._drawRange(ctx, t.x, t.y, t.stats.range, '#ffd75e', 0.1);
      ctx.strokeStyle = 'rgba(255,215,94,0.8)';
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -this.time * 30;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.stats.range, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#ffd75e';
      ctx.lineWidth = 2;
      ctx.strokeRect(t.gx * CELL + 3, t.gy * CELL + 3, CELL - 6, CELL - 6);
    }

    for (const t of this.towers) t.draw(ctx);
    // 敌人按 y 排序避免遮挡错乱
    const sorted = this.enemies.slice().sort((a, b) => a.y - b.y);
    for (const e of sorted) e.draw(ctx);
    for (const p of this.projectiles) p.draw(ctx);
    this.beams.draw(ctx);
    this.particles.draw(ctx);
    this.floatTexts.draw(ctx);

    // 放置预览
    if (this.placing && hc) {
      const def = TOWERS[this.placing];
      const ok = this.isBuildable(hc.gx, hc.gy);
      const cx = hc.gx * CELL + CELL / 2, cy = hc.gy * CELL + CELL / 2;
      const afford = this.gold >= def.cost;
      const good = ok && afford;
      this._drawRange(ctx, cx, cy, towerStats(this.placing, 1).range, good ? '#7fe08a' : '#ff6b6b', good ? 0.12 : 0.1);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = good ? 'rgba(127,224,138,0.25)' : 'rgba(255,107,107,0.25)';
      ctx.fillRect(hc.gx * CELL + 2, hc.gy * CELL + 2, CELL - 4, CELL - 4);
      ctx.strokeStyle = good ? '#7fe08a' : '#ff6b6b';
      ctx.lineWidth = 2;
      ctx.strokeRect(hc.gx * CELL + 2, hc.gy * CELL + 2, CELL - 4, CELL - 4);
      ctx.fillStyle = good ? '#dff7e2' : '#ffdcdc';
      ctx.font = '22px serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(def.icon, cx, cy);
      ctx.globalAlpha = 1;
      ctx.textBaseline = 'alphabetic';
    }

    // 漏怪红光
    if (this.leakFlash > 0) {
      const a = this.leakFlash * 0.5;
      const grd = ctx.createRadialGradient(CANVAS_W / 2, CANVAS_H / 2, CANVAS_H * 0.35, CANVAS_W / 2, CANVAS_H / 2, CANVAS_H * 0.75);
      grd.addColorStop(0, 'rgba(255,0,0,0)');
      grd.addColorStop(1, `rgba(255,30,30,${a.toFixed(3)})`);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // 波次横幅
    if (this.banner) {
      const b = this.banner;
      const t = b.t;
      const alpha = t < 0.3 ? t / 0.3 : t > 2.1 ? Math.max(0, (2.6 - t) / 0.5) : 1;
      const yy = 86 + (1 - alpha) * -14;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(10,14,22,0.72)';
      const bw = 340, bh = 64;
      this._roundRect(ctx, CANVAS_W / 2 - bw / 2, yy - bh / 2, bw, bh, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,215,94,0.6)';
      ctx.lineWidth = 1.5;
      this._roundRect(ctx, CANVAS_W / 2 - bw / 2, yy - bh / 2, bw, bh, 12);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd75e';
      ctx.font = 'bold 22px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(b.text, CANVAS_W / 2, yy - 2);
      ctx.fillStyle = '#cfd6e4';
      ctx.font = '13px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(b.sub || '', CANVAS_W / 2, yy + 20);
      ctx.globalAlpha = 1;
    }

    // 倒计时大数字
    if (this.state === 'countdown' && !this.paused) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = 'bold 46px "Segoe UI", system-ui, sans-serif';
      const n = Math.ceil(this.countdown);
      const frac = this.countdown - Math.floor(this.countdown);
      ctx.save();
      ctx.translate(CANVAS_W / 2, CANVAS_H / 2 - 30);
      ctx.scale(1 + frac * 0.25, 1 + frac * 0.25);
      ctx.globalAlpha = 0.4 + frac * 0.6;
      ctx.fillText(n, 0, 0);
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // 暂停蒙层
    if (this.paused && this.state !== 'none') {
      ctx.fillStyle = 'rgba(8,10,16,0.55)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 34px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('⏸ 已暂停（空格继续）', CANVAS_W / 2, CANVAS_H / 2);
    }

    ctx.restore();
  }

  _drawRange(ctx, x, y, r, color, fillA) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fillA) { ctx.fillStyle = color; ctx.globalAlpha = fillA; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
