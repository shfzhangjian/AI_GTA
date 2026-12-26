import * as T from 'three';
import { clamp, dist, dice } from './sim';

// One bank for lit particles, one for additive flashes. There are no tracer primitives.
function bank(scene, atlas, additive) {
  const max = 760,
    quad = new T.PlaneGeometry(),
    g = new T.InstancedBufferGeometry();
  g.index = quad.index;
  g.setAttribute('position', quad.attributes.position);
  const attr = (k) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    a.setUsage(T.DynamicDrawUsage);
    g.setAttribute(k, a);
    return a;
  };
  const at = attr('at'),
    shape = attr('shape'),
    tint = attr('tint');
  const mesh = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: additive ? T.AdditiveBlending : T.NormalBlending,
      uniforms: { mask: { value: atlas } },
      vertexShader: `
  attribute vec4 at,shape,tint;
  varying vec4 rgba;varying vec2 coord;varying float type;
  void main(){
    vec4 p=modelViewMatrix*vec4(at.xyz,1.);
    float a=shape.w;
    p.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*shape.xy);
    coord=position.xy+.5;type=shape.z;rgba=tint;rgba.w*=smoothstep(.06,.36,-p.z);
    gl_Position=projectionMatrix*p;
  }`,
      fragmentShader: `
 uniform sampler2D mask;varying vec4 rgba;varying vec2 coord;varying float type;
 void main(){
 vec4 n=texture2D(mask,coord);
 float fade=type<.5?n.r:type<1.5?n.g:type<2.5?n.b:n.r*(.3+n.a);
 vec3 rgb=rgba.rgb*(type<.5?.56+.83*n.a:1.);
 gl_FragColor=vec4(rgb,rgba.a*fade);
 #include <colorspace_fragment>
 }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = additive ? 8 : 7;
  scene.add(mesh);
  let i = 0;
  return {
    add(x, y, z, color, alpha, w, h, angle, type) {
      if (i >= max || alpha < 0.002) return;
      at.setXYZW(i, x, y, z, 0);
      shape.setXYZW(i, w, h, type, angle);
      tint.setXYZW(i, color.r, color.g, color.b, alpha);
      i++;
    },
    flush() {
      g.instanceCount = i;
      mesh.visible = i > 0;
      if (i > 0) at.needsUpdate = shape.needsUpdate = tint.needsUpdate = true;
      i = 0;
    },
    dispose() {
      mesh.removeFromParent();
      mesh.material.dispose();
      g.dispose();
    },
  };
}

function particleMask() {
  const n = 128,
    data = new Uint8Array(n * n * 4),
    r = dice('clouds'),
    lattice = Float32Array.from({ length: 16384 }, r);
  function noise(x, y) {
    let a = Math.floor(x),
      b = Math.floor(y),
      u = x - a,
      v = y - b;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const at = (i, j) => lattice[((a + i) % 128) + 128 * ((b + j) % 128)];
    return (
      (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) +
      (at(0, 1) * (1 - u) + at(1, 1) * u) * v
    );
  }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let x = i / n,
        y = j / n,
        k = 4 * (j * n + i),
        d = Math.hypot(x - 0.5, y - 0.5) * 2,
        m = 0;
      for (let f = 5, v = 0.52; f < 120; f *= 2, v *= 0.54)
        m += v * noise(x * f, y * f);
      data[k] =
        255 *
        clamp((1 - d) * 1.94, 0, 1) *
        clamp((m - 0.25) * 2.8 - d * 0.52, 0, 1);
      data[k + 1] = 255 * Math.pow(Math.max(0, 1 - d), 2.7);
      data[k + 2] = 255 * clamp((0.88 - d) * 12, 0, 1);
      data[k + 3] = 255 * clamp(m, 0, 1);
    }
  const t = new T.DataTexture(data, n, n);
  t.magFilter = t.minFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export function battleEffects(scene, map, c, sfx) {
  const tex = particleMask(),
    smoke = bank(scene, tex, false),
    light = bank(scene, tex, true);
  const random = dice('fx' + c.id),
    signed = () => random() * 2 - 1;
  const wind = dice('airs' + c.id),
    snow = c.terrain === 'snow';
  const motes = Array.from({ length: snow ? 206 : 51 }, () => ({
    x: wind() * 24,
    y: wind() * 9,
    z: wind() * 24,
    d: 0.008 + wind() * 0.032,
    w: 0.35 + wind(),
  }));
  const ps = [],
    marks = [],
    flare = new T.PointLight(0xffa556, 0, 7, 1.65),
    v = new T.Vector3();
  const colors = new Map(),
    color = (k) => {
      if (!colors.has(k)) colors.set(k, new T.Color(k));
      return colors.get(k);
    };
  scene.add(flare);
  let last = 0,
    serial = 0,
    kick = 0,
    hit = 0,
    kill = false,
    shake = 0,
    hurt = 0,
    blast = 0,
    launch = null,
    prevHp = 0;
  function particle(
    x,
    y,
    z,
    dx,
    dy,
    dz,
    tint,
    w,
    life,
    grow,
    alpha = 1,
    type = 0,
    gravity = 0,
    aspect = 1,
  ) {
    if (ps.length >= 550) ps.splice(0, 20);
    ps.push({
      x,
      y,
      z,
      dx,
      dy,
      dz,
      tint: color(tint),
      w,
      life,
      grow,
      alpha,
      type,
      gravity,
      aspect,
      age: 0,
      rot: aspect === 1 ? signed() * 3 : 0.17 * signed(),
      spin: type === 2 ? 17 * signed() : aspect === 1 ? 0.43 * signed() : 0,
    });
  }
  function muzzle(x, y, z, shot, own) {
    const large = shot.kind !== 'rifle',
      d = large ? 2.6 : own ? 0.27 : 0.46,
      dx = Math.sin(shot.yaw),
      dz = -Math.cos(shot.yaw);
    particle(
      x,
      y,
      z,
      0,
      0,
      0,
      0xff992e,
      d * (large && own ? 2.29 : 3.4),
      0.112,
      0,
      0.98,
      1,
    );
    particle(x, y, z, dx * d, 0, dz * d, 0xfffcba, d, 0.081, 1, 1, 1);
    for (let i = 0; i < (large ? 10 : 4); i++) {
      const j = d * random(),
        speed = 0.64 + random();
      particle(
        x + dx * j,
        y,
        z + dz * j,
        dx * speed + signed() * d,
        0.4 + random() * d,
        dz * speed + signed() * d,
        large ? 0xb5aaa0 : 0xe1d7bd,
        d * (0.6 + random()),
        (0.46 + random() * 0.4) * (large ? 3 : 1),
        2.25,
        large ? (own ? 0.215 : 0.53) : 0.33,
      );
    }
    if (own || large) {
      flare.position.set(x, y + 0.14, z);
      flare.intensity = large ? 150 : 4;
    }
  }
  function impact(p, big, water) {
    const { x, y, z, surface: s } = p;
    const k = big ? (p.kind === 'naval' ? 1.34 : 0.93) : 0.17,
      metal = s === 'metal';
    const tone = water
      ? 0xe4faff
      : s === 'body'
        ? 0x8c715e
        : big
          ? 0x413834
          : s === 'wood'
            ? 0xbe9466
            : s === 'earth'
              ? 0x9e8666
              : 0xbab5aa;
    if (big && !water) {
      particle(x, y + 0.41, z, 0, 0.55, 0, 0xff651e, 8 * k, 0.59, 1, 0.93, 1);
      for (let i = 0; i < 11; i++) {
        const d = signed() * k;
        particle(
          x + d,
          y + 0.15 + random() * k,
          z + signed() * k,
          2 * d,
          1.6 + random() * 3,
          signed() * 2,
          i % 2 ? 0xff8423 : 0xffce60,
          (1.4 + random() * 2.2) * k,
          0.23 + random() * 0.49,
          1,
          0.83,
          i % 3 === 0 ? 3 : 1,
        );
      }
      flare.position.set(x, y + 1, z);
      flare.intensity = 240;
    }
    for (let i = 0; i < (big ? 18 : 5); i++) {
      const f = random(),
        dx = signed(),
        dz = signed();
      particle(
        x + 0.04 * p.nx + dx * k * 0.48,
        y + 0.08 + 0.04 * p.ny,
        z + 0.04 * p.nz + dz * k * 0.48,
        (dx * 2 + p.nx) * k,
        (0.7 + f * 3) * k * (water ? 3.45 : 1) + 0.5,
        (dz * 2 + p.nz) * k,
        tone,
        k * (1 + random() * 1.6),
        water ? (big ? 1.18 : 0.32) : big ? 1.7 + f * 3 : 0.38 + f * 0.44,
        1.9,
        water ? 0.77 : s === 'body' ? 0.34 : 0.68,
        0,
        water ? 15 : 0,
        water ? 3.6 : 1,
      );
    }
    if (!water && s !== 'body') {
      for (let i = 0; i < (big ? 36 : metal ? 12 : 5); i++) {
        const hot = (big || metal || s === 'stone') && random() < 0.69,
          speed = big ? 10 : 3.3;
        particle(
          x,
          y + 0.09,
          z,
          (signed() + p.nx) * speed,
          random() * speed * 1.33 + 0.73,
          (signed() + p.nz) * speed,
          hot ? 0xffb442 : 0x443a2f,
          (0.05 + random() * 0.135) * (big ? 1 : 0.43),
          0.24 + random() * (big ? 0.95 : 0.25),
          -0.7,
          1,
          hot ? 1 : 2,
          15,
          hot ? 1.4 : 0.68,
        );
      }
      if (!big && Math.hypot(p.nx, p.ny, p.nz) > 0.8) {
        const normal = new T.Vector3(p.nx, p.ny, p.nz).normalize();
        const m = new T.Mesh(hole, soot);
        m.position.set(x, y, z).addScaledVector(normal, 0.009);
        m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), normal);
        if (s !== 'metal') {
          scene.add(m);
          marks.push(m);
          if (marks.length > 56) marks.shift().removeFromParent();
        }
      }
    }
  }
  const hole = new T.CircleGeometry(0.054, 9),
    soot = new T.MeshBasicMaterial({
      color: 0x231d18,
      transparent: true,
      opacity: 0.78,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
  // Distant artillery in the charge scenario is scenery. Only simulated rounds inflict damage.
  let barrage = 0;
  const shells = [
    [0.86, -8, 6],
    [2.07, 6.7, 4.9],
    [3.38, -5.9, -8.4],
    [4.74, 8, -11],
    [5.93, -3.3, -16.4],
    [7.12, 3.9, -7.4],
    [8.27, -7.8, -13],
    [10.05, 4.9, -23],
    [11.13, -6.4, -26.5],
  ];
  function begin(s, hero, view, dt, intro, fps) {
    launch = null;
    kick *= Math.exp(-dt * 12);
    shake *= Math.exp(-dt * 7);
    blast *= Math.exp(-dt * 12);
    hurt *= Math.exp(-dt * 3);
    hit = Math.max(0, hit - dt);
    flare.intensity *= Math.exp(-dt * 26);
    if (hero.hp < prevHp) {
      hurt = 0.92;
      shake = Math.max(shake, 0.009);
    }
    prevHp = hero.hp;
    for (let i = ps.length - 1; i >= 0; i--) {
      let p = ps[i];
      p.age += dt;
      if (p.age >= p.life) {
        ps.splice(i, 1);
        continue;
      }
      p.x += p.dx * dt;
      p.y += p.dy * dt;
      p.z += p.dz * dt;
      p.dy -= p.gravity * dt;
      p.rot += p.spin * dt;
    }
    const pan = (p) =>
      Math.sin(Math.atan2(p.x - hero.x, hero.z - p.z) - (fps ? view.yaw : 0));
    if (s.m === 'charge' && !intro) {
      let [at, x, z] = shells[barrage % shells.length];
      at += Math.floor(barrage / shells.length) * 13;
      if (s.t >= at) {
        barrage++;
        if (s.t - at < 0.4) {
          const q = {
            x,
            y: 0.24,
            z,
            nx: 0,
            ny: 1,
            nz: 0,
            surface: map.town ? 'stone' : 'earth',
            kind: 'tank',
          };
          if (map.river && Math.abs(z) < 4.9) q.surface = 'water';
          impact(q, true, q.surface === 'water');
          const d = dist(hero, q),
            gain = clamp(1 - d / 36, 0, 1);
          shake = Math.max(shake, 0.009 + gain * 0.022);
          blast = Math.max(blast, gain * 0.22 + 0.032);
          sfx(q.surface === 'water' ? 'water' : 'boom', 0.89, pan(q), d);
        }
      }
    }
    for (const b of s.shots) {
      if (b.key <= last) continue;
      last = b.key;
      const own = b.a === hero.id,
        big = b.kind !== 'rifle',
        len = big ? 2.54 : 1;
      if (own && fps) {
        launch = b;
        kick =
          b.weapon === 'zb26'
            ? 0.46
            : b.weapon === 'hanyang'
              ? 1.19
              : b.weapon === 'arisaka'
                ? 0.88
                : 1;
        blast = big ? 0.22 : 0.053;
        shake = big ? 0.013 : 0.002;
      } else
        muzzle(
          b.x + Math.sin(b.yaw) * len,
          b.y + Math.sin(b.pitch) * len,
          b.z - Math.cos(b.yaw) * len,
          b,
          false,
        );
      sfx(
        big ? 'cannon' : 'fire',
        own ? 0.87 : big ? 0.7 : s.m === 'charge' ? 0.16 : 0.4,
        own ? 0 : pan(b),
        own ? 0 : dist(hero, b),
        own,
        b.weapon,
      );
    }
    for (const p of s.impacts) {
      if (p.key <= serial) continue;
      serial = p.key;
      const big = p.kind !== 'rifle' || (p.killed && p.surface === 'metal'),
        water = p.surface === 'water',
        d = dist(hero, p);
      impact(p, big, water);
      if (big) {
        const level = clamp(1 - d / 31, 0, 1);
        shake = Math.max(shake, level * 0.037);
        blast = Math.max(blast, level * 0.39);
      }
      if (p.a === hero.id && (p.target != null || p.splash?.length)) {
        hit = 0.26;
        kill = p.killed;
        sfx('ping', 0.27, 0, 0);
      }
      sfx(
        water
          ? 'water'
          : big
            ? 'boom'
            : p.surface === 'metal'
              ? 'ping'
              : 'grit',
        big ? 0.88 : 0.31,
        pan(p),
        d,
      );
    }
    return {
      fire: !!launch,
      kick,
      hit,
      kill,
      shake,
      hurt: Math.min(0.89, hurt + Math.max(0, 0.3 - hero.hp / hero.max)),
      blast,
    };
  }
  function render(s, eye, rig, fps, t) {
    if (launch && rig)
      for (const tip of rig.muzzles) {
        tip.getWorldPosition(v);
        muzzle(v.x, v.y, v.z, launch, true);
      }
    if (s.m !== 'record' && eye.isPerspectiveCamera) {
      const columns = map.sea
        ? [
            [35, -70, 1.45],
            [-29, -59, 1],
          ]
        : [
            [17, -26, 0.95],
            [-24, -50, 1.32],
            [map.port ? -46 : 46, 9, 1.2],
            [-41, 28, 0.9],
          ];
      for (const [x, z, k] of columns) {
        for (let i = 0; i < 27; i++) {
          const age = (i / 27 + t * 0.057) % 1,
            q = age * age,
            w = k * (4.2 + age * 15);
          smoke.add(
            x + q * 19 + Math.cos(i * 6.65 + t * 0.28) * w * 0.21,
            age * 26 * k + 1,
            z + Math.sin(i * 5.27) * w * 0.23,
            color(i % 3 === 0 ? 0x484644 : 0x302f2e),
            0.83 * (1 - age),
            w,
            w,
            i * 4 + t * 0.079,
            0,
          );
        }
        for (let i = 0; i < 12; i++) {
          let a = (t * 0.92 + i / 12) % 1;
          light.add(
            x + Math.sin(i * 13 + t) * 1.6,
            a * 4 * k,
            z + 1.8,
            color(i % 3 === 2 ? 0xffb142 : 0xff6016),
            1 - a,
            2.5,
            5,
            i * 0.028,
            1,
          );
        }
      }
    }

    if (s.m !== 'record' && !map.sea && eye.isPerspectiveCamera) {
      // Tile particles in a world-aligned volume. Nearby flakes continue to fall as the player turns.
      const cell = (n, mid, d) => n - d * Math.floor((n - mid) / d + 0.5);
      for (const a of motes) {
        const x = cell(
            a.x + t * 0.76 + Math.sin(t + a.z) * 0.48,
            eye.position.x,
            24,
          ),
          z = cell(a.z + Math.cos(a.y + t * 0.65) * 0.37, eye.position.z, 24);
        const y = cell(a.y - t * a.w * (snow ? 1.94 : 0.52), 4.5, 9),
          rad = Math.hypot(x - eye.position.x, z - eye.position.z);
        const f =
          clamp((11 - rad) * 0.32, 0, 1) * clamp((rad - 0.26) * 2, 0, 1);
        if (snow)
          smoke.add(
            x,
            y,
            z,
            color(0xf1faff),
            f * 0.8,
            a.d * 1.3,
            a.d * 1.8,
            0.39,
            1,
          );
        else
          smoke.add(
            x,
            y,
            z,
            color(a.w > 0.85 ? 0xe7c89d : 0x3f352d),
            f * 0.65,
            a.d,
            a.d * 0.57,
            t * a.w * 3 + a.x,
            2,
          );
      }
    }
    if (map.sea) {
      for (const a of s.units)
        if (a.hp > 0 && a.moving && a.type !== 'tower') {
          let x = Math.sin(a.yaw),
            z = -Math.cos(a.yaw);
          for (let i = 0; i < 10; i++) {
            let u = (i * 0.1 + t * 0.49) % 1,
              along = 4.15 - u * 10.5,
              offset = 0.63 + u * 1.54;
            for (const side of [-1, 1]) {
              smoke.add(
                a.x + along * x - side * offset * z,
                0.084 + Math.sin(u * 12) * 0.063,
                a.z + along * z + side * offset * x,
                color(0xe9fcff),
                0.73 * (1 - u),
                0.62 + u * 1.8,
                0.35 + u * 0.4,
                0,
                0,
              );
            }
          }
        }
    }
    for (let p of ps) {
      const u = p.age / p.life,
        w = p.w * (1 + p.grow * u);
      (p.type === 1 || p.type === 3 ? light : smoke).add(
        p.x,
        p.y,
        p.z,
        p.tint,
        p.alpha * (1 - u * u),
        w,
        w * p.aspect,
        p.rot,
        p.type,
      );
    }
    smoke.flush();
    light.flush();
  }
  return {
    begin,
    render,
    dispose() {
      tex.dispose();
      hole.dispose();
      soot.dispose();
      smoke.dispose();
      light.dispose();
    },
  };
}
