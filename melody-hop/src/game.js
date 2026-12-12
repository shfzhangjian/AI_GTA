import { songs } from './music.js';
import { stepDistance, laneWidth } from './landscape.js';
import { clamp } from './assets.js';

export const maxLife = 5;
// Build playable phrases from the written score. Fast notes share a lane until
// there's time for a step. The three songs therefore have distinct routes.
export function chart(song, index) {
  const { pattern, bosses, beats } = song;
  let current = 0,
    lastSwap = 1;
  const items = pattern.map(({ beat, note, accent }, i) => {
    const inBoss = bosses.some((b) => beat >= b && beat < b + 16);
    if (beat >= 4 && beat - lastSwap >= (inBoss ? 1.5 : index === 2 ? 1.75 : 2.25) && accent) {
      const prev = pattern[i - 1].note;
      let dir = note > prev ? 1 : note < prev ? -1 : i % 2 ? -1 : 1;
      if (Math.abs(current + dir) > 1) dir = -dir;
      current += dir;
      lastSwap = beat;
    }
    const type = i % 23 === 10 ? 'Balloon' : i % 7 === 5 ? 'Candy' : 'Star';
    return {
      beat,
      lane: current,
      note,
      type,
      y: type === 'Balloon' ? 0.99 : type === 'Candy' ? 0.85 : 0.74,
      used: false,
    };
  });
  const hazards = [];
  for (let base = 8; base < beats - 4; base += 8) {
    const boss = bosses.some((b) => base >= b && base < b + 16);
    const t = base + (boss ? 2 : 3);
    // A full bar must be jumped. Side blocks leave the melody lane free.
    const wall = boss || (base / 8 + index) % 3 !== 2;
    const before = items.findLast?.((it) => it.beat < t) || items.filter((it) => it.beat < t).pop();
    hazards.push({ beat: t, boss, lane: wall ? null : before.lane === 0 ? (base % 16 ? 1 : -1) : 0 });
    if (boss) {
      const safe = items.find((it) => it.beat >= base + 6)?.lane ?? 0;
      for (const k of [-1, 0, 1]) if (k !== safe) hazards.push({ beat: base + 6, lane: k, boss });
    }
  }
  for (const it of items) {
    if (hazards.some((h) => h.lane === null && Math.abs(it.beat - h.beat) < 0.65)) it.y += 1.15;
  }
  return { items, hazards };
}

export class Run {
  constructor(index, onEvent) {
    this.index = index;
    this.song = songs[index];
    this.emit = onEvent;
    Object.assign(this, chart(this.song, index), {
      beat: -4,
      dist: -4 * stepDistance,
      lane: 0,
      shift: 0,
      jump: 0,
      vy: 0,
      air: false,
      heart: maxLife,
      score: 0,
      combo: 0,
      bestCombo: 0,
      got: 0,
      energy: 0,
      invincible: 0,
      shake: 0,
      boostEnd: -5,
      boost: false,
      extra: 0,
      boss: null,
      stride: 0,
      done: false,
      count: -5,
      counts: { Star: 0, Candy: 0, Balloon: 0 },
    });
  }
  move(dir) {
    if (!this.done) this.lane = clamp(this.lane + dir, -1, 1);
  }
  leap() {
    if ((this.air && !this.balloonJump) || this.done) return;
    // Let a jump key take over a balloon bounce. Recalculate velocity so the
    // apex stays at the same height, even when the player is already in the air.
    this.balloonJump = false;
    this.air = true;
    this.vy = Math.sqrt(Math.max(0, 8.05 ** 2 - 40 * this.jump));
    this.emit('jump');
  }
  // Integrating the boost over beats also determines each future object's
  // distance. That keeps pickup times independent of frame rate and speed.
  ahead(when) {
    const d = when - this.beat;
    return (
      stepDistance *
      (d +
        0.48 *
          (this.boost
            ? Math.min(1, (this.beat + 8 - this.boostEnd) * 0.5) * Math.min(d, this.boostEnd - this.beat)
            : 0))
    );
  }
  update(beat) {
    if (this.done) return;
    const old = this.beat;
    const duration = ((beat - old) * 60) / this.song.bpm;
    if (duration < 0) return;
    const steps = Math.max(1, Math.min(300, Math.ceil(duration * 90)));
    for (let i = 1; i <= steps && !this.done; i++) {
      this.step(old + ((beat - old) * i) / steps, duration / steps);
    }
  }
  step(beat, dt) {
    const diff = beat - this.beat;
    if (this.boost) this.extra += 0.48 * Math.max(0, Math.min(diff, this.boostEnd - this.beat));
    this.beat = beat;
    this.boost = this.boostEnd > beat;
    this.dist = (beat + this.extra) * stepDistance;
    this.stride += dt * (this.boost ? 1.46 : 1);
    this.shift += (this.lane - this.shift) * (1 - Math.exp(-18 * dt));
    this.invincible = Math.max(0, this.invincible - dt);
    this.shake = Math.max(0, this.shake - dt);
    if (this.air) {
      this.jump = Math.max(0, this.jump + this.vy * dt - 10 * dt * dt);
      this.vy -= 20 * dt;
      if (this.jump === 0 && this.vy < 0) {
        this.air = false;
        this.balloonJump = false;
        this.vy = 0;
      }
    }
    if (beat < 1 && Math.floor(beat) !== this.count) {
      this.count = Math.floor(beat);
      this.emit('count', this.count);
    }
    const boss = this.song.bosses.find((start) => beat >= start - 2 && beat < start + 16) ?? null;
    if (boss !== this.boss) {
      this.boss = boss;
      if (boss !== null) this.emit('boss');
      else this.emit('clear');
    }
    for (const it of this.items) {
      const delta = beat - it.beat;
      if (delta < -0.008) break;
      if (it.used) continue;
      if (delta > 0.21) {
        it.used = true;
        this.combo = 0;
        continue;
      }
      const same = Math.abs(it.lane - this.shift) < 0.52;
      if (this.boost || (same && Math.abs(this.jump + 0.79 - it.y) < 1.37)) {
        it.used = true;
        this.got++;
        this.counts[it.type]++;
        this.combo++;
        this.bestCombo = Math.max(this.combo, this.bestCombo);
        const value = it.type === 'Star' ? 100 : it.type === 'Candy' ? 220 : 180;
        this.score += (value + Math.min(25, this.combo) * 5) * (this.boost ? 2 : 1);
        if (it.type === 'Balloon') {
          this.heart = Math.min(maxLife, this.heart + 1);
          if (!this.air) {
            this.vy = 7.2;
            this.air = true;
            this.balloonJump = true;
          }
        }
        this.emit('pickup', it);
        if (!this.boost) {
          this.energy += it.type === 'Candy' ? 20 : 8;
          if (this.energy >= 100) {
            this.boostEnd = beat + 8;
            this.boost = true;
            this.energy = 0;
            this.emit('boost');
          }
        }
      }
    }
    for (const h of this.hazards) {
      if (h.checked || beat < h.beat - 0.048) continue;
      h.checked = true;
      if (h.lane !== null && Math.abs(h.lane - this.shift) > 0.59) continue;
      if (this.boost) {
        h.broken = true;
        this.score += 300;
        this.emit('smash');
      } else if (this.jump > (h.lane === null ? 0.46 : 0.88)) {
        this.score += 120;
        this.emit('dodge');
      } else if (!this.invincible) {
        this.heart--;
        this.combo = 0;
        this.invincible = 1.36;
        this.shake = 0.31;
        this.emit('hit');
      }
    }
    if (this.heart <= 0 || beat >= this.song.beats) {
      this.done = true;
      this.emit('finish', this.heart > 0);
    }
  }
}
