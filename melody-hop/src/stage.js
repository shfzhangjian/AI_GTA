import * as T from 'three';
import {
  v3,
  sin,
  cos,
  clamp,
  group,
  boxGeo,
  box,
  orb,
  mat,
  color,
  mesh,
  Pet,
  release,
  randomSeed,
  worldThemes,
  TAU,
} from './assets.js';
import { Batch, backdrop, cloudLayer, Road, routeAt, mappedPoint, laneWidth } from './landscape.js';
const $ = (s) => document.querySelector(s);
const palette = ['#fff8de', '#ffdc2b', '#ff89b9', '#81f5ee', '#c397ff'];
function lights(scene, shadow) {
  const hemi = new T.HemisphereLight(0xfafaff, 0xc4b6ff, 1.6);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff0db, 1.66);
  sun.position.set(-5, 8, 4);
  scene.add(sun);
  if (shadow) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.00032;
    sun.shadow.normalBias = 0.016;
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 24 });
  }
  const rim = new T.DirectionalLight(0xffe5fc, 1.38);
  rim.position.set(3, 4, -5);
  scene.add(rim);
  const fill = new T.DirectionalLight(0xd3eeff, 0.52);
  fill.position.set(3, 1, 5);
  scene.add(fill);
}
function shadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.52, '#ffffff80');
  g.addColorStop(1, '#ffffff00');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}
function glintTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.25, '#ffffffa8');
  g.addColorStop(1, '#ffffff00');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  ctx.translate(64, 64);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(60, 0);
  for (let j = 0; j < 4; j++) {
    ctx.bezierCurveTo(10, 6, 6, 10, 0, 60);
    ctx.rotate(Math.PI * 0.5);
  }
  ctx.fill();
  return new T.CanvasTexture(canvas);
}
export class Stage {
  constructor(art, settings) {
    this.art = art;
    this.cfg = settings;
    const renderer = (this.renderer = new T.WebGLRenderer({
      canvas: $('#world'),
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    }));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    lights(this.scene, true);
    this.cam = new T.PerspectiveCamera(38, 1, 0.1, 110);
    this.scene.add(this.cam);
    this.pets = art.models.map((o, i) => new Pet(o, i));
    this.pool = {};
    for (const [k, geo] of Object.entries(art.props)) {
      this.pool[k] = new Batch(this.scene, geo, 65, { cast: k === 'Star', rough: 0.305 });
    }
    this.pool.shade = new Batch(this.scene, new T.PlaneGeometry(1, 1), 46, {
      material: new T.MeshBasicMaterial({
        transparent: true,
        map: shadowTexture(),
        depthWrite: false,
        opacity: 0.39,
      }),
    });
    this.pool.dust = new Batch(this.scene, new T.SphereGeometry(1, 8, 5), 290, {
      material: new T.MeshBasicMaterial(),
    });
    this.pool.glint = new Batch(this.scene, new T.PlaneGeometry(1, 1), 210, {
      material: new T.MeshBasicMaterial({ transparent: true, map: glintTexture(), depthWrite: false }),
    });
    this.pool.bar = new Batch(this.scene, boxGeo(1, 1, 1, 0.16), 60, { cast: true });
    this.pool.bolt = new Batch(this.scene, boxGeo(1, 1, 1, 0.16), 140, { material: new T.MeshBasicMaterial() });
    this.pool.warning = new Batch(this.scene, new T.PlaneGeometry(1, 1), 36, {
      material: new T.MeshBasicMaterial({ transparent: true, opacity: 0.58, depthWrite: false }),
    });
    this.batches = Object.values(this.pool);
    this.particles = [];
    this.pointer = 0;
    this.angle = 0;
    this.icons = new IconStudio(art);
    this.home = true;
    this.setPlayer();
    this.reset();
    this.jumpAt = -2;
    window.addEventListener('resize', () => this.reset());
    window.addEventListener('pointermove', (e) => {
      this.pointer = e.clientX / innerWidth - 0.5;
    });
  }
  setPlayer() {
    this.pet?.root.removeFromParent();
    this.pet = this.pets[this.cfg.pet];
    this.pet.apply(this.cfg.looks[this.cfg.pet]);
    this.scene.add(this.pet.root);
  }
  reset() {
    this.dirty = true;
    const cam = this.cam,
      w = innerWidth,
      h = innerHeight,
      asp = w / h,
      portrait = asp < 0.91;
    const home = this.home,
      theme = this.cfg.theme;
    this.portrait = portrait;
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(3300000 / (w * h))));
    this.renderer.setSize(w, h, false);
    cam.aspect = asp;
    if (home) {
      cam.fov = portrait ? 49 : 38;
      cam.position.set(0, 2.84, portrait ? 6.66 : 6.45);
      cam.rotation.set(portrait ? -0.183 : -0.239, 0, 0);
    } else {
      cam.fov = portrait ? 64 : 53;
      cam.position.set(0, 3.19, portrait ? 6.38 : 5.38);
      cam.rotation.set(portrait ? -0.238 : -0.257, 0, 0);
    }
    cam.updateProjectionMatrix();
    this.baseFov = cam.fov;
    if (this.back) release(this.back);
    this.back = group(this.scene);
    backdrop(this.scene, theme, asp, home);
    cloudLayer(this.back, cam, theme, home);
    if (this.road?.home !== home) {
      if (this.road) release(this.road.root);
      this.road = new Road(this.scene, home);
    }
    if (home) this.road.frame(0, theme, 0, 0);
    this.setPlayer();
    this.arrange();
  }
  arrange() {
    const { cam, portrait, home } = this;
    this.decor = [];
    const put = (key, x, y, size, d, rot = 0, yaw = 0, phase = 0) => {
      const pos = mappedPoint(cam, x, y, d),
        s = size * 2 * d * Math.tan((cam.fov * Math.PI) / 360);
      this.decor.push({ key, pos, s, rot, yaw, phase });
    };
    if (home) {
      if (!portrait && cam.aspect < 1.31) {
        put('Balloon', 0.847, 0.249, 0.246, 14, -0.073, -0.26, 2);
        put('Balloon', 0.414, 0.105, 0.082, 20, 0.1, 0.25, 3);
        put('Candy', 0.049, 0.568, 0.302, 11, 0.26, 0.17, 1);
        put('Candy', 0.953, 0.482, 0.253, 12, -0.28, -0.22, 3);
        put('Star', 0.202, 0.427, 0.12, 7, 0.26, 0.23, 2.6);
        put('Star', 0.757, 0.417, 0.094, 7.5, -0.28, -0.35, 3.4);
        put('Star', 0.84, 0.485, 0.062, 9, 0.12, -0.19, 1.1);
        put('Note', 0.254, 0.269, 0.073, 8, 0.28, 0.42, 2.3);
        put('Note', 0.669, 0.183, 0.074, 8, -0.14, -0.31, 4);
        put('Cake', 0.925, 0.811, 0.27, 6, -0.11, -0.32, 2.5);
      } else if (!portrait) {
        put('Balloon', 0.817, 0.282, 0.282, 13, -0.085, -0.23, 2);
        put('Balloon', 0.392, 0.125, 0.114, 16, 0.1, 0.28, 4);
        put('Candy', 0.072, 0.598, 0.39, 10, 0.275, 0.21, 1);
        put('Candy', 0.136, 0.611, 0.233, 12, -0.24, 0.14, 2);
        put('Candy', 0.954, 0.458, 0.32, 13, -0.28, -0.22, 3);
        put('Star', 0.297, 0.493, 0.137, 6.84, 0.22, 0.29, 2.6);
        put('Star', 0.658, 0.405, 0.107, 7.7, -0.24, -0.28, 3.4);
        put('Star', 0.737, 0.46, 0.076, 9, 0.22, -0.14, 0.6);
        put('Star', 0.8, 0.505, 0.059, 10.35, -0.14, -0.2, 1.8);
        put('Note', 0.359, 0.334, 0.078, 8, 0.28, 0.46, 2.3);
        put('Note', 0.621, 0.196, 0.083, 8, -0.22, -0.35, 4);
        put('Note', 0.902, 0.315, 0.06, 12, -0.3, -0.1, 2);
        put('Note', 0.204, 0.515, 0.058, 9, 0.38, 0.55, 0);
        put('Cake', 0.925, 0.816, 0.32, 6, -0.09, -0.27, 2.68);
      } else {
        put('Balloon', 0.853, 0.243, 0.159, 16, -0.1, -0.25, 2);
        put('Candy', 0.068, 0.552, 0.22, 12, 0.23, 0.15, 2.8);
        put('Candy', 0.956, 0.448, 0.17, 12, -0.26, -0.2, 1.3);
        put('Star', 0.13, 0.374, 0.077, 7, 0.3, 0.23, 1.8);
        put('Star', 0.852, 0.446, 0.071, 7, -0.25, -0.34, 0.5);
        put('Note', 0.264, 0.261, 0.059, 8, 0.35, 0.27, 1.9);
        put('Note', 0.741, 0.346, 0.052, 9, -0.3, -0.11, 2);
      }
    } else {
      put('Balloon', 0.155, 0.257, 0.206, 22, 0.11, 0.2, 1.32);
      put('Balloon', 0.857, 0.208, 0.151, 26, -0.1, -0.26, 2.1);
    }
  }
  setHome(home) {
    this.home = home;
    this.particles.length = 0;
    this.reset();
  }
  burst(x, y, c, amount = 15) {
    for (let i = 0; i < amount; i++) {
      const a = i * 2.39,
        s = 0.7 + Math.random() * 2.3;
      this.particles.push({
        shiny: i % 3 === 0,
        x,
        y,
        z: 0,
        vx: s * cos(a),
        vy: 1.4 + Math.random() * 3,
        vz: s * sin(a),
        life: 0.43 + Math.random() * 0.28,
        c: c || palette[i % 5],
        size: 0.025 + Math.random() * 0.061,
      });
    }
  }
  frame(t, dt, state) {
    const { cam, home, pet, renderer, scene, pool, portrait } = this;
    for (const b of this.batches) b.begin();
    this.angle += (this.pointer - this.angle) * Math.min(1, dt * 3);
    for (const { key, pos, s, rot, yaw, phase } of this.decor) {
      const a = t * 1.31 + phase;
      if (key === 'Star' || key === 'Balloon') {
        for (let j = 0; j < 3; j++) {
          const f = a * 1.73 + (j * TAU) / 3,
            r = s * (key === 'Star' ? 0.59 : 0.39),
            u = phase + j * 2.1;
          const size = s * (key === 'Star' ? 0.32 : 0.125) * (0.59 + 0.41 * sin(f));
          pool.glint.put(
            pos.x + r * cos(u),
            pos.y + r * sin(u) + 0.024 * sin(f),
            pos.z + 0.1,
            size,
            size * 1.19,
            1,
            j % 2 ? 0xffdd44 : 0xffffff,
            0,
            0.18 * sin(f),
          );
        }
      }
      pool[key].put(
        pos.x + s * 0.024 * cos(a),
        pos.y + s * 0.055 * sin(a),
        pos.z,
        s,
        s,
        s,
        0xffffff,
        yaw + 0.095 * sin(a),
        rot + 0.054 * cos(a),
        -0.078,
      );
    }
    const o = pet.root;
    if (home) {
      const age = t - this.jumpAt,
        h = Math.max(0, 4.5 * age - 6.7 * age ** 2);
      o.visible = true;
      o.position.set(portrait ? 0 : 0.06, h, 0);
      const scale = (this.cfg.pet === 0 ? 1 : 1.085) * (portrait ? 1.04 : 1);
      o.scale.setScalar(scale);
      o.rotation.set(0, -0.325 + sin(t * 0.91) * 0.048 + this.angle * 0.53 + clamp(age * 1.6, 0, 1) * TAU, 0.04);
      pet.animate(t, 'home', 0);
      pool.shade.put(0, 0.079, 0, 1.7, 1.18, 1, 0x472986, 0, 0, -Math.PI / 2);
    } else if (state) this.race(t, dt, state);
    this.particles = this.particles.filter((p) => {
      p.life -= dt;
      if (p.life < 0) return false;
      p.vy -= 8 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const sz = p.size * Math.min(1, p.life * 4);
      if (p.shiny) pool.glint.put(p.x, p.y, p.z, sz * 5, sz * 5, 1, p.c, 0, p.life * 2);
      else pool.dust.put(p.x, p.y, p.z, sz * 0.77, sz * 1.47, sz * 0.6, p.c, t, 7 * p.life);
      return true;
    });
    for (const b of this.batches) b.end();
    renderer.render(scene, cam);
  }
  race(t, dt, s) {
    const { cam, pet, pool, cfg, portrait } = this,
      o = pet.root;
    const { beat, dist, boost, shift, lane, jump, items, hazards, boss, invincible } = s;
    const targetFov = this.baseFov + (boost ? 7 : 0);
    cam.fov += Math.min(1, dt * 4) * (targetFov - cam.fov);
    cam.updateProjectionMatrix();
    cam.position.x = shift * (portrait ? 0.72 : 0.223);
    cam.position.y = 3.19 + jump * 0.134;
    cam.rotation.z = shift * 0.016 + (s.shake > 0 ? sin(63 * t) * s.shake * 0.058 : 0);
    const x = shift * laneWidth;
    this.road.frame(dist, cfg.theme, lane, beat);
    o.position.set(x, jump + 0.03, 0);
    o.scale.setScalar(0.715);
    o.rotation.set(0, Math.PI - (lane - shift) * 0.49 - routeAt(dist + 1) + routeAt(dist), (shift - lane) * 0.24);
    o.visible = invincible <= 0 || Math.floor(t * 11) % 3 !== 0;
    pet.animate(s.stride, 'run', Math.min(1, jump), 1);
    pool.shade.put(x, 0.101, 0, 1.65 - jump * 0.24, 1.05 - jump * 0.18, 1, 0x493492, 0, 0, -Math.PI / 2);
    const offset = (q) => routeAt(dist + q) - routeAt(dist);
    for (const it of items) {
      const q = s.ahead(it.beat);
      if (it.used || q < -1.15 || q > 40) continue;
      const a = it.lane * laneWidth + offset(q),
        size = it.type === 'Star' ? 0.69 : it.type === 'Candy' ? 1.18 : 1.17;
      pool[it.type].put(
        a,
        it.y + 0.061 * sin(beat * Math.PI + it.beat),
        -q,
        size,
        size,
        size,
        0xffffff,
        0.24 * sin(t * 3 + it.beat),
        0.15 * cos(t + it.beat),
      );
      pool.shade.put(a, 0.103, -q, 0.79, 0.58, 1, 0x994c80, 0, 0, -Math.PI / 2);
      const glint = 0.22 + 0.14 * sin(beat * TAU + it.beat);
      pool.glint.put(a - 0.26, it.y + 0.23, -q + 0.14, glint, glint * 1.2, 1, 0xfff6a6);
    }
    for (const h of hazards) {
      const q = s.ahead(h.beat);
      if (q < -4 || q > 38 || h.broken) continue;
      const wall = h.lane === null,
        a = offset(q) + (wall ? 0 : h.lane * laneWidth),
        w = wall ? 5.28 : 1.54,
        H = wall ? 0.65 : 1.07;
      if (h.boss) {
        if (q > 0 && q < 14) {
          const len = Math.min(q, 6);
          pool.warning.put(
            (a + offset(q - len) + (wall ? 0 : h.lane * laneWidth)) / 2,
            0.087,
            -q + len * 0.5,
            w,
            len,
            1,
            0xff306c,
            0,
            0,
            -Math.PI / 2,
          );
        }
        if (q > 2 && q < 10 && boss !== null) {
          const f = clamp((10 - q) / 8, 0, 1);
          const from = offset(10) + sin(beat * 1.12) * 1.77;
          for (let j = 0; j < 6; j++) {
            const z = clamp(f - j * 0.038, 0, 1),
              size = 0.26 - j * 0.034;
            pool.dust.put(
              from + (a - from) * z,
              3.03 - z * 2.14,
              -10 + (10 - q) * z,
              size,
              size,
              size,
              j < 2 ? 0xff438a : 0x9c4bfa,
            );
          }
        }
        pool.bar.put(a, H / 2, -q, w, H, 0.62, 0x6c3098);
        pool.bolt.put(a, H, -q, w * 0.93, 0.057, 0.45, 0xff5c99);
        for (const j of [-1, 0, 1])
          pool.bolt.put(a + j * w * 0.29, H * 0.45, -q + 0.322, 0.147, H * 0.72, 0.045, 0xff94cf, 0, -0.46);
      } else {
        pool.bar.put(a, H / 2, -q, w, H, 0.57, 0xff446d);
        pool.bar.put(a, H, -q, w + 0.07, 0.12, 0.61, 0xffba34);
        for (const j of [-1, 0, 1])
          pool.bolt.put(a + j * w * 0.293, H * 0.5, -q + 0.295, 0.16, H * 0.72, 0.035, 0xfff6d9, 0, 0.44);
      }
    }
    if (boss !== null) {
      const f = clamp(Math.min((beat - boss + 2) * 0.62, (boss + 16 - beat) * 0.72), 0, 1);
      const bx = offset(10) + sin(beat * 1.12) * 1.77;
      const size = 4.32 * f * (1 + 0.04 * sin(beat * TAU));
      pool.Boss.put(
        bx,
        3.03 + 0.24 * sin(beat * 3.14),
        -10,
        size,
        size,
        size,
        0xffffff,
        -bx * 0.087,
        0.11 * sin(t * 3),
      );
    }
    for (let k = -1; k <= 1; k += 2)
      for (let i = 0; i < 7; i++) {
        const seq = Math.floor(dist / 7) + i;
        const q = seq * 7 - dist + (k + 1) * 1.8;
        const key = [
          ['Note', 'Candy', 'Note'],
          ['Balloon', 'Candy', 'Note'],
          ['Note', 'Note', 'Balloon'],
          ['Balloon', 'Note', 'Candy'],
          ['Candy', 'Balloon', 'Note'],
          ['Cake', 'Candy', 'Cake'],
        ][cfg.theme][(seq + 60 + k) % 3];
        const size = key === 'Candy' ? 4.4 : key === 'Balloon' ? 3.42 : key === 'Cake' ? 2.95 : 1.5;
        const px = offset(q) + k * (5.83 + sin(seq) * 0.84);
        pool[key].put(
          px,
          (key === 'Candy' ? 0.95 : 1.72) + 0.89 * sin(seq + 1.3 * t),
          -q,
          size,
          size,
          size,
          0xffffff,
          -k * 0.55,
          k * 0.23 + 0.17 * sin(t + seq),
        );
      }
    if (boost) {
      for (let j = 0; j < 6; j++) {
        const az = t * 6 + (TAU * j) / 6;
        pool.glint.put(
          x + 0.69 * cos(az),
          jump + 0.67 + sin(az * 1.5) * 0.5,
          0.65 * sin(az),
          0.23,
          0.29,
          1,
          j % 2 ? 0xffdf53 : 0xfff5b0,
          0,
          az,
        );
      }
      for (let i = 0; i < 21; i++) {
        const a = i * 1.79,
          q = (i * 1.76 + 40 - (dist % 14) * 2) % 14;
        pool.bolt.put(3.46 * cos(a), 1.2 + 2.38 * sin(a), 3 - q, 0.022, 0.025, 1.6, palette[i % 5]);
      }
      if (dt > 0) this.burst(x, 0.39, null, 2);
    }
  }
}

// Separate transparent renderer for menu icons and the live dressing-room turntable.
class IconStudio {
  constructor(art) {
    this.art = art;
    const r = (this.renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }));
    r.setSize(252, 252, false);
    const scene = (this.scene = new T.Scene());
    lights(scene, false);
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 25);
    this.cam.position.set(0, 0, 6);
    this.icons = {};
  }
  snap(g, extent = 1, center = 0) {
    this.scene.add(g);
    this.cam.zoom = 1 / extent;
    this.cam.position.y = center;
    this.cam.updateProjectionMatrix();
    this.renderer.render(this.scene, this.cam);
    g.removeFromParent();
    return this.renderer.domElement.toDataURL('image/png');
  }
  icon(key, id, look) {
    const cache = key + id + JSON.stringify(look || '');
    if (this.icons[cache]) return this.icons[cache];
    const g = group(),
      theme = worldThemes[id];
    const prop = (name, n, x, y, z, rot = 0) => {
      const o = mesh(
        g,
        this.art.props[name],
        new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.31 }),
        x,
        y,
        z,
      );
      o.userData.shared = true;
      o.scale.setScalar(n);
      o.rotation.z = rot;
      return o;
    };
    let url;
    if (key === 'pet') {
      const pet = new Pet(this.art.models[id], id);
      pet.apply(look);
      g.add(pet.root);
      pet.root.rotation.y = -0.25;
      pet.root.rotation.z = 0.04;
      const bounds = new T.Box3().setFromObject(g, true);
      url = this.snap(g, Math.max(1, bounds.max.y * 0.49), bounds.max.y * 0.53);
      Object.values(pet.materials).forEach((m) => m.dispose());
    } else if (key === 'music') {
      const c = ['#8964ee', '#f9568a', '#34abd5'][id];
      const disk = (rad, h, z, col) => {
        const o = mesh(g, new T.CylinderGeometry(rad, rad, h, 64), col, 0, 0, z);
        o.rotation.x = Math.PI / 2;
      };
      disk(0.82, 0.16, -0.05, '#3a286e');
      disk(0.81, 0.13, 0.03, c);
      for (let i = 0; i < 4; i++)
        mesh(g, new T.TorusGeometry(0.48 + 0.09 * i, 0.017, 8, 52), i % 2 ? '#6338a9' : '#dbadff', 0, 0, 0.104);
      disk(0.369, 0.08, 0.112, '#ffeb81');
      disk(0.242, 0.05, 0.187, '#ff8c3d');
      disk(0.105, 0.06, 0.22, '#fff6ea');
      const n = prop('Note', 1.03, 0.49, 0.31, 0.32, -0.08);
      n.material = new T.MeshStandardMaterial({ color: 0xff578e, roughness: 0.28 });
      g.rotation.set(-0.23, 0.27, 0.08);
      url = this.snap(g, 1.02);
    } else {
      if (id === 5) {
        prop('Cake', 1.83, 0, 0, 0, -0.06);
        g.rotation.y = -0.29;
        url = this.snap(g);
      } else if (id === 1) {
        ['#fc5487', '#ff9a43', '#ffe036', '#42e5a6', '#55bcff', '#9871f8'].forEach((c, i) => {
          const m = mesh(g, new T.TorusGeometry(0.91 - i * 0.102, 0.086, 10, 60, Math.PI), c, 0, -0.37, 0);
        });
        for (const k of [-1, 1])
          for (let i = -1; i <= 1; i++)
            orb(g, 0.23, 0.2, 0.2, 0xffffff, k * 0.67 + i * 0.154, i === 0 ? -0.32 : -0.43, 0.06);
        g.rotation.set(0.02, -0.35, 0.21);
        url = this.snap(g);
      } else {
        box(g, 1.89, 0.38, 1.26, 0.15, theme.edge, 0, -0.1, 0);
        if (id === 3) {
          for (let i = -3; i <= 3; i++) {
            box(g, 0.117, 0.47, 1.18, 0.034, i % 2 ? 0x993668 : 0xffae76, i * 0.125, 0.12, 0);
          }
          for (const a of [-1, 1]) box(g, 0.48, 0.59, 1.32, 0.1, 0xf04367, 0.69 * a, 0.104, 0);
          for (let i = -2; i <= 2; i++) {
            box(g, 0.43, 0.14, 0.212, 0.02, 0xfff9e9, -0.69, 0.449, 0.233 * i);
            if (i !== -1 && i !== 2) box(g, 0.25, 0.1, 0.103, 0.021, 0x432d62, -0.61, 0.52, 0.233 * (i + 0.5));
            for (const j of [-1, 1]) orb(g, 0.055, 0.067, 0.055, 0xffefb8, 0.68 + j * 0.096, 0.43, i * 0.21);
          }
        } else if (id === 4) {
          box(g, 1.81, 0.57, 1.19, 0.245, 0x44edbd, 0, 0.32, 0);
          box(g, 1.78, 0.29, 1.17, 0.14, 0x64f7eb, 0, 0.548, 0);
          orb(g, 0.264, 0.26, 0.26, 0xff5383, 0.23, 0.79, -0.03);
          orb(g, 0.18, 0.066, 0.12, 0x58dc73, 0.36, 1, -0.04);
          for (let x of [-1, 1]) orb(g, 0.054, 0.096, 0.037, 0x493577, 0.25 * x, 0.333, 0.584);
          g.position.y = -0.237;
        } else if (id === 0) {
          for (let i = -3; i <= 3; i++) {
            box(g, 0.24, 0.215, 1.01, 0.036, 0xfffaf8, i * 0.254, 0.13, 0.086);
            if (![-1, 3].includes(i))
              box(g, 0.127, 0.165, 0.581, 0.035, 0x312653, (i + 0.5) * 0.254, 0.261, -0.139);
          }
          box(g, 1.85, 0.21, 0.21, 0.05, id === 0 ? 0x5745ab : 0xf44d6b, 0, 0.19, -0.515);
        } else {
          for (let i = -2; i <= 2; i++)
            for (let j = -1; j <= 1; j++)
              box(
                g,
                0.333,
                0.248,
                0.354,
                0.075,
                [0xff8fa2, 0xb4e8ff, 0x82eedb, 0xb2a4fe][(i + j + 4) % 4],
                i * 0.36,
                0.185,
                j * 0.385,
              );
        }
        g.rotation.set(0.71, -0.48, 0.01);
        url = this.snap(g, 1.15);
      }
    }
    release(g);
    return (this.icons[cache] = url);
  }
  showPreview(id, look, container) {
    this.closePreview();
    const pet = (this.pet = new Pet(this.art.models[id], id));
    this.scene.add(pet.root);
    pet.apply(look);
    this.cam.zoom = id === 0 ? 0.633 : 0.717;
    this.cam.position.y = id === 0 ? 1.4 : 1.19;
    this.cam.updateProjectionMatrix();
    this.turn = 0;
    this.renderer.setSize(420, 420, false);
    container.append(this.renderer.domElement);
  }
  closePreview() {
    if (!this.pet) return;
    this.pet.root.removeFromParent();
    Object.values(this.pet.materials).forEach((m) => m.dispose());
    this.pet = null;
    this.renderer.domElement.remove();
    this.renderer.setSize(252, 252, false);
  }
  preview(t) {
    if (!this.pet) return;
    this.pet.animate(t, 'closet');
    this.pet.root.rotation.y = this.turn + sin(t) * 0.16;
    this.renderer.render(this.scene, this.cam);
  }
}
