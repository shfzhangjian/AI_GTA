/* ============ 实体：敌人 / 塔 / 弹道 / 粒子 / 飘字 ============ */
'use strict';

/* ---------------- 粒子系统 ---------------- */
class Particles {
  constructor() { this.list = []; }
  clear() { this.list.length = 0; }

  add(p) { if (this.list.length < 900) this.list.push(p); }

  burst(x, y, n, color, spd, size, life, gravity) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = Utils.rand(spd * 0.3, spd);
      this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0,
        maxLife: Utils.rand(life * 0.6, life), size: Utils.rand(size * 0.5, size),
        color, grav: gravity || 0, kind: 'dot' });
    }
  }

  explosion(x, y, r) {
    this.burst(x, y, 14, '#ffcf6b', 220, 5, 0.45, 60);
    this.burst(x, y, 10, '#ff8a3d', 160, 6, 0.55, 30);
    this.add({ x, y, vx: 0, vy: 0, life: 0, maxLife: 0.3, size: r, color: '#ffb347', kind: 'ring', grav: 0 });
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2, s = Utils.rand(15, 55);
      this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 0,
        maxLife: Utils.rand(0.5, 0.9), size: Utils.rand(6, 11), color: 'rgba(90,90,90,0.5)', kind: 'smoke', grav: -25 });
    }
  }

  hitSpark(x, y, color) { this.burst(x, y, 4, color || '#ffe9a0', 130, 2.5, 0.22, 0); }
  frostSpark(x, y) { this.burst(x, y, 6, '#bdf0ff', 90, 3, 0.4, -20); }
  deathPoof(x, y, color) {
    this.burst(x, y, 9, color, 130, 4.5, 0.5, 40);
    this.burst(x, y, 5, '#2e2e2e', 70, 5, 0.6, -10);
  }
  muzzle(x, y, ang) {
    this.add({ x: x + Math.cos(ang) * 16, y: y + Math.sin(ang) * 16, vx: 0, vy: 0,
      life: 0, maxLife: 0.08, size: 7, color: '#fff2b0', kind: 'flash', grav: 0 });
  }

  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      p.life += dt;
      if (p.life >= p.maxLife) { this.list.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 0) * dt;
      p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 1.2 * dt;
    }
  }

  draw(ctx) {
    for (const p of this.list) {
      const t = p.life / p.maxLife, fade = 1 - t;
      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = fade * 0.9;
        ctx.lineWidth = 3.5 * fade + 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.3 + t * 1.1), 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'flash') {
        ctx.globalAlpha = fade;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.6 + t), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'smoke') {
        ctx.globalAlpha = fade * 0.55;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.7 + t * 1.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalAlpha = fade;
        ctx.fillStyle = p.color;
        const s = p.size * (0.5 + fade * 0.8);
        ctx.beginPath();
        ctx.arc(p.x, p.y, s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}

/* ---------------- 飘浮文字 ---------------- */
class FloatTexts {
  constructor() { this.list = []; }
  clear() { this.list.length = 0; }
  add(x, y, text, color, size) {
    if (this.list.length > 60) this.list.shift();
    this.list.push({ x, y, text, color: color || '#fff', size: size || 13, life: 0, maxLife: 0.9, vx: Utils.rand(-12, 12) });
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const f = this.list[i];
      f.life += dt;
      if (f.life >= f.maxLife) { this.list.splice(i, 1); continue; }
      f.y -= 34 * dt; f.x += f.vx * dt;
    }
  }
  draw(ctx) {
    ctx.textAlign = 'center';
    for (const f of this.list) {
      const t = f.life / f.maxLife;
      ctx.globalAlpha = t < 0.7 ? 1 : (1 - t) / 0.3;
      ctx.font = `bold ${f.size}px 'Segoe UI', system-ui, sans-serif`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
}

/* ---------------- 闪电光束 ---------------- */
class Beams {
  constructor() { this.list = []; }
  clear() { this.list.length = 0; }
  add(pts, color, life) { this.list.push({ pts, color: color || '#c9b3ff', life: 0, maxLife: life || 0.14 }); }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      this.list[i].life += dt;
      if (this.list[i].life >= this.list[i].maxLife) this.list.splice(i, 1);
    }
  }
  draw(ctx) {
    for (const b of this.list) {
      const fade = 1 - b.life / b.maxLife;
      ctx.globalAlpha = fade;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // 外辉光
      ctx.strokeStyle = 'rgba(150,110,255,0.55)';
      ctx.lineWidth = 5.5;
      this._stroke(ctx, b.pts);
      // 内芯
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2;
      this._stroke(ctx, b.pts);
    }
    ctx.globalAlpha = 1;
  }
  _stroke(ctx, pts) {
    ctx.beginPath();
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      ctx.moveTo(ax, ay);
      // 中间加抖动折点，更像闪电
      const seg = 3;
      let px = ax, py = ay;
      for (let s = 1; s < seg; s++) {
        const t = s / seg;
        const nx = Utils.lerp(ax, bx, t) + Utils.rand(-6, 6);
        const ny = Utils.lerp(ay, by, t) + Utils.rand(-6, 6);
        ctx.lineTo(nx, ny); px = nx; py = ny;
      }
      ctx.lineTo(bx, by);
    }
    ctx.stroke();
  }
}

/* ---------------- 敌人 ---------------- */
class Enemy {
  constructor(game, typeKey, hpScale, spdScale, goldScale) {
    const def = ENEMIES[typeKey];
    this.game = game;
    this.def = def;
    this.type = typeKey;
    this.maxHp = Math.round(def.hp * hpScale * (1 + game.wave * 0.18));
    this.hp = this.maxHp;
    this.baseSpeed = def.speed * spdScale * (1 + game.wave * 0.015);
    this.reward = Math.round(def.gold * goldScale);
    this.r = def.r;
    this.armor = def.armor || 0;
    this.x = game.pathPts[0].x;
    this.y = game.pathPts[0].y;
    this.seg = 0;
    this.dist = 0;            // 沿路径累计距离（用于索敌优先级）
    this.slowUntil = 0;
    this.slowFactor = 1;
    this.hitFlash = 0;
    this.phase = Math.random() * Math.PI * 2;
    this.dead = false;
    this.leaked = false;
  }

  get speed() {
    return this.baseSpeed * (this.game.time < this.slowUntil ? this.slowFactor : 1);
  }

  applySlow(factor, dur) {
    const g = this.game;
    if (g.time + dur > this.slowUntil) { this.slowUntil = g.time + dur; }
    this.slowFactor = Math.min(this.slowFactor, factor);
    if (g.time >= this.slowUntil) this.slowFactor = factor;
  }

  takeDamage(amount) {
    if (this.dead) return 0;
    const dmg = Math.max(1, amount - this.armor);
    this.hp -= dmg;
    this.hitFlash = 0.09;
    if (this.hp <= 0) { this.dead = true; this.game.onEnemyKilled(this); }
    return dmg;
  }

  update(dt) {
    if (this.game.time >= this.slowUntil) this.slowFactor = 1;
    if (this.hitFlash > 0) this.hitFlash -= dt;
    let move = this.speed * dt;
    const pts = this.game.pathPts;
    while (move > 0 && this.seg < pts.length - 1) {
      const a = pts[this.seg], b = pts[this.seg + 1];
      const remain = Utils.dist(this.x, this.y, b.x, b.y);
      if (move < remain) {
        const ang = Utils.angleTo(this.x, this.y, b.x, b.y);
        this.x += Math.cos(ang) * move;
        this.y += Math.sin(ang) * move;
        this.dist += move;
        move = 0;
      } else {
        this.x = b.x; this.y = b.y;
        this.dist += remain;
        this.seg++;
        move -= remain;
      }
    }
    if (this.seg >= pts.length - 1) {
      this.leaked = true;
      this.dead = true;
      this.game.onEnemyLeak(this);
    }
    this.phase += dt * (4 + this.speed * 0.05);
  }

  draw(ctx) {
    const d = this.def;
    const bob = Math.sin(this.phase) * 2;
    const slowed = this.game.time < this.slowUntil;
    ctx.save();
    ctx.translate(this.x, this.y + bob * 0.4);

    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, d.r * 0.85 - bob * 0.4, d.r * 0.95, d.r * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    const body = this.hitFlash > 0 ? '#ffffff' : d.color;
    ctx.lineWidth = 2;
    ctx.strokeStyle = d.dark;
    ctx.fillStyle = body;

    const r = d.r, wob = Math.sin(this.phase) * 1.5;
    switch (d.shape) {
      case 'tri':
        this._faceDir(ctx); // 箭头朝向行进方向
        ctx.beginPath();
        ctx.moveTo(r + 3, 0); ctx.lineTo(-r, -r * 0.8 + wob * 0.3); ctx.lineTo(-r * 0.6, 0); ctx.lineTo(-r, r * 0.8 - wob * 0.3);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      case 'hex':
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2 + Math.PI / 6;
          ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // 履带
        ctx.fillStyle = d.dark;
        ctx.fillRect(-r, r * 0.45, r * 2, 4);
        break;
      case 'diamond':
        ctx.beginPath();
        ctx.moveTo(0, -r - 1); ctx.lineTo(r, 0); ctx.lineTo(0, r + 1); ctx.lineTo(-r, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // 护盾弧
        ctx.strokeStyle = 'rgba(180,255,220,0.75)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, r + 4, -1.1 + wob * 0.05, 1.1 + wob * 0.05); ctx.stroke();
        break;
      case 'boss': {
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // 尖刺
        ctx.fillStyle = d.dark;
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * Math.PI * 2 + this.phase * 0.3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.lineTo(Math.cos(a + 0.22) * (r + 7), Math.sin(a + 0.22) * (r + 7));
          ctx.lineTo(Math.cos(a + 0.44) * r, Math.sin(a + 0.44) * r);
          ctx.fill();
        }
        // 王冠
        ctx.fillStyle = '#ffd75e';
        ctx.beginPath();
        ctx.moveTo(-8, -r - 1); ctx.lineTo(-8, -r - 9); ctx.lineTo(-3, -r - 4); ctx.lineTo(0, -r - 11);
        ctx.lineTo(3, -r - 4); ctx.lineTo(8, -r - 9); ctx.lineTo(8, -r - 1);
        ctx.closePath(); ctx.fill();
        break;
      }
      default: // circle
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // 小腿
        ctx.strokeStyle = d.dark; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-4, r - 2); ctx.lineTo(-5, r + 3 + wob);
        ctx.moveTo(4, r - 2); ctx.lineTo(5, r + 3 - wob);
        ctx.stroke();
    }

    // 眼睛
    if (d.shape !== 'boss') {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(r * 0.35, -r * 0.2, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.2, 1.6, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath(); ctx.arc(-6, -3, 3, 0, Math.PI * 2); ctx.arc(6, -3, 3, 0, Math.PI * 2); ctx.fill();
    }

    // 冰冻效果
    if (slowed) {
      ctx.fillStyle = 'rgba(140,220,255,0.35)';
      ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(220,245,255,0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    // 血条
    const w = Math.max(22, d.r * 2.1), hpT = this.hp / this.maxHp;
    const by = this.y - d.r - 10 + bob * 0.4;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(this.x - w / 2 - 1, by - 1, w + 2, 5);
    ctx.fillStyle = hpT > 0.5 ? '#6fe07a' : hpT > 0.25 ? '#ffd75e' : '#ff5f5f';
    ctx.fillRect(this.x - w / 2, by, w * hpT, 3);
  }

  _faceDir(ctx) {
    const pts = this.game.pathPts;
    if (this.seg < pts.length - 1) {
      const b = pts[this.seg + 1];
      const a = Utils.angleTo(this.x, this.y, b.x, b.y);
      // 仅在明显转向时旋转（路径为直角，横向段无需旋转）
      if (Math.abs(Math.sin(a)) > 0.5) ctx.rotate(a);
      else if (Math.cos(a) < 0) ctx.rotate(Math.PI);
    }
  }
}

/* ---------------- 防御塔 ---------------- */
class Tower {
  constructor(game, key, gx, gy) {
    this.game = game;
    this.key = key;
    this.def = TOWERS[key];
    this.gx = gx; this.gy = gy;
    this.x = gx * CELL + CELL / 2;
    this.y = gy * CELL + CELL / 2;
    this.level = 1;
    this.invested = this.def.cost;
    this.cd = 0;
    this.angle = -Math.PI / 2;
    this.recoil = 0;
    this.pulse = 0;
  }

  get stats() { return towerStats(this.key, this.level); }

  get sellValue() { return Math.floor(this.invested * SELL_RATIO); }

  upgrade() {
    const cost = towerUpCost(this.key, this.level);
    if (cost == null) return false;
    this.level++;
    this.invested += cost;
    this.pulse = 1;
    return true;
  }

  update(dt) {
    if (this.cd > 0) this.cd -= dt;
    if (this.recoil > 0) this.recoil -= dt * 6;
    if (this.pulse > 0) this.pulse -= dt * 2;
    const st = this.stats;
    const target = this.findTarget(st.range);
    if (!target) return;
    const want = Utils.angleTo(this.x, this.y, target.x, target.y);
    // 角度平滑
    let diff = want - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.angle += diff * Math.min(1, dt * 14);
    if (this.cd <= 0) {
      this.cd = 1 / st.rate;
      this.fire(target, st);
    }
  }

  findTarget(range) {
    let best = null, bestDist = -1;
    const r2 = range * range;
    for (const e of this.game.enemies) {
      if (e.dead) continue;
      if (Utils.dist2(this.x, this.y, e.x, e.y) <= r2 && e.dist > bestDist) {
        best = e; bestDist = e.dist;
      }
    }
    return best;
  }

  fire(target, st) {
    const g = this.game;
    const kind = this.def.kind;
    if (kind === 'chain') {
      // 特斯拉：瞬时闪电链
      const chainN = st.chain || this.def.chain;
      const hit = [target];
      let cur = target, dmg = st.dmg;
      cur.takeDamage(dmg);
      g.particles.frostSpark(cur.x, cur.y);
      for (let i = 1; i < chainN; i++) {
        let next = null, nd = this.def.chainRange;
        for (const e of g.enemies) {
          if (e.dead || hit.includes(e)) continue;
          const d = Utils.dist(cur.x, cur.y, e.x, e.y);
          if (d < nd) { nd = d; next = e; }
        }
        if (!next) break;
        hit.push(next);
        dmg *= 0.75;
        next.takeDamage(dmg);
        cur = next;
      }
      const pts = [[this.x, this.y - 14]];
      for (const e of hit) pts.push([e.x, e.y]);
      g.beams.add(pts, '#d3c2ff');
      Sfx.shootTesla();
    } else {
      g.projectiles.push(new Projectile(g, this, target, st));
      g.particles.muzzle(this.x + Math.cos(this.angle) * 18, this.y + Math.sin(this.angle) * 18, this.angle);
      this.recoil = 1;
      if (kind === 'shell') Sfx.shootCannon();
      else if (this.def.tracer) Sfx.shootSniper();
      else if (this.key === 'frost') Sfx.shootFrost();
      else Sfx.shootGun();
    }
  }

  draw(ctx, selected) {
    const d = this.def, st = this.stats;
    ctx.save();
    ctx.translate(this.x, this.y);

    // 底座阴影
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 12, 19, 8, 0, 0, Math.PI * 2); ctx.fill();

    // 石质底座
    const grd = ctx.createRadialGradient(-4, -6, 2, 0, 0, 20);
    grd.addColorStop(0, '#9aa2ad'); grd.addColorStop(1, '#5b636e');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3c434c'; ctx.lineWidth = 2; ctx.stroke();

    // 升级脉冲光环
    if (this.pulse > 0) {
      ctx.strokeStyle = `rgba(255,215,94,${this.pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 17 + (1 - this.pulse) * 26, 0, Math.PI * 2); ctx.stroke();
    }

    // 炮塔（随角度旋转）
    ctx.save();
    ctx.rotate(this.angle);
    const rec = this.recoil > 0 ? this.recoil * 4 : 0;
    const col = d.color, darkc = d.dark;
    ctx.fillStyle = darkc;
    switch (this.key) {
      case 'gun':
        ctx.fillRect(-8 - rec, -5, 16, 10);
        ctx.fillStyle = col;
        ctx.fillRect(2 - rec, -2.5, 16, 5);
        ctx.fillRect(2 - rec, -5, 4, 10);
        break;
      case 'cannon':
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = col;
        ctx.fillRect(0 - rec, -4.5, 20, 9);
        ctx.beginPath(); ctx.arc(20 - rec, 0, 5.5, 0, Math.PI * 2); ctx.fill();
        break;
      case 'frost':
        ctx.fillStyle = col;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2;
          ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 11, Math.sin(a) * 11);
        }
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#eafcff';
        ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
        break;
      case 'tesla':
        ctx.fillStyle = darkc;
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 12, -0.8 + this.game.time * 3, 0.8 + this.game.time * 3); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 12, Math.PI - 0.8 - this.game.time * 3, Math.PI + 0.8 - this.game.time * 3); ctx.stroke();
        ctx.fillStyle = '#efe6ff';
        ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
        break;
      case 'sniper':
        ctx.fillRect(-8 - rec, -3.5, 12, 7);
        ctx.fillStyle = col;
        ctx.fillRect(0 - rec, -2, 26, 4);
        ctx.fillStyle = darkc;
        ctx.fillRect(6 - rec, -5, 6, 3);
        break;
    }
    ctx.restore();

    // 等级星
    for (let i = 0; i < this.level; i++) {
      const a = -Math.PI / 2 + (i - (this.level - 1) / 2) * 0.5;
      ctx.fillStyle = '#ffd75e';
      ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 1;
      const sx = Math.cos(a) * 21, sy = Math.sin(a) * 21;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const ka = -Math.PI / 2 + k / 5 * Math.PI * 2;
        const kb = ka + Math.PI / 5;
        ctx[k ? 'lineTo' : 'moveTo'](sx + Math.cos(ka) * 3.4, sy + Math.sin(ka) * 3.4);
        ctx.lineTo(sx + Math.cos(kb) * 1.5, sy + Math.sin(kb) * 1.5);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}

/* ---------------- 弹道 ---------------- */
class Projectile {
  constructor(game, tower, target, st) {
    this.game = game;
    this.tdef = tower.def;
    this.x = tower.x + Math.cos(tower.angle) * 18;
    this.y = tower.y + Math.sin(tower.angle) * 18 - 6;
    this.target = target;
    this.tx = target.x; this.ty = target.y;
    this.speed = game ? this.tdef.bulletSpeed : 0;
    this.dmg = st.dmg;
    this.st = st;
    this.dead = false;
    this.trail = [];
  }

  update(dt) {
    const g = this.game;
    // 追踪目标
    if (this.target && !this.target.dead) { this.tx = this.target.x; this.ty = this.target.y; }
    else if (this.tdef.kind !== 'shell') { this.dead = true; return; }
    this.trail.push([this.x, this.y]);
    if (this.trail.length > 6) this.trail.shift();
    const d = Utils.dist(this.x, this.y, this.tx, this.ty);
    const step = this.speed * dt;
    if (d <= step + 4) { this.impact(); return; }
    const a = Utils.angleTo(this.x, this.y, this.tx, this.ty);
    this.x += Math.cos(a) * step;
    this.y += Math.sin(a) * step;
  }

  impact() {
    const g = this.game, d = this.tdef;
    this.dead = true;
    if (d.splash) {
      const r = d.splash + (this.st.dmg > 100 ? 14 : 0);
      g.particles.explosion(this.tx, this.ty, r);
      Sfx.explode();
      g.shake = Math.min(6, g.shake + 2.5);
      for (const e of g.enemies) {
        if (e.dead) continue;
        const ed = Utils.dist(this.tx, this.ty, e.x, e.y);
        if (ed <= r + e.r) {
          const fall = 1 - 0.55 * (ed / (r + e.r));
          e.takeDamage(this.dmg * fall);
        }
      }
    } else if (this.target && !this.target.dead) {
      this.target.takeDamage(this.dmg);
      if (d.slow) this.target.applySlow(this.st.slow || d.slow, this.st.slowDur || d.slowDur);
      if (this.game.time - (this.target._lastSpark || 0) > 0.1) {
        this.target._lastSpark = this.game.time;
        if (d.key === 'frost') g.particles.frostSpark(this.tx, this.ty);
        else g.particles.hitSpark(this.tx, this.ty);
        Sfx.hit();
      }
    }
  }

  draw(ctx) {
    const d = this.tdef;
    if (d.key === 'frost') {
      ctx.fillStyle = '#bdf0ff';
      ctx.strokeStyle = '#5fb8d8';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(this.x, this.y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (d.key === 'cannon') {
      ctx.fillStyle = '#3a3f46';
      ctx.beginPath(); ctx.arc(this.x, this.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9b4a';
      ctx.beginPath(); ctx.arc(this.x - 1.5, this.y - 1.5, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (d.tracer) {
      // 狙击曳光
      const t = this.trail[0] || [this.x, this.y];
      ctx.strokeStyle = 'rgba(190,255,160,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(this.x, this.y); ctx.stroke();
    } else {
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath(); ctx.arc(this.x, this.y, 3, 0, Math.PI * 2); ctx.fill();
      const t = this.trail[0] || [this.x, this.y];
      ctx.strokeStyle = 'rgba(255,233,160,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(this.x, this.y); ctx.stroke();
    }
  }
}
