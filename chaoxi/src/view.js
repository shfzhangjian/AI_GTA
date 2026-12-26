import { runClip, runGround } from './run';
import { dress } from './portrait';
import { carry, mountGuns } from './mounts';
import * as T from 'three';
import { weapons } from './arms';
import { weaponRig } from './weapon';
import { battleEffects } from './effects';
import { archive, exhibit } from './archive';
import { scenery } from './scenery';
import { skyRig, finishPass } from './atmosphere';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { clamp, dice, dist } from './sim';
const V = T.Vector3,
  pi = Math.PI;
const lib = {},
  pending = {};
const loader = new GLTFLoader();
async function load(name) {
  if (lib[name]) return;
  if (!pending[name])
    pending[name] = loader
      .parseAsync(
        Uint8Array.from(atob(FILES[name]), (c) => c.charCodeAt(0)).buffer,
        '',
      )
      .then((g) => {
        g.scene.traverse((m) => {
          if (m.isMesh) {
            m.castShadow = true;
            m.receiveShadow = true;
            m.frustumCulled = false;
          }
        });
        lib[name] = g;
      });
  return pending[name];
}
function model(name, scale = 1) {
  const m = lib[name].animations.length
    ? clone(lib[name].scene)
    : lib[name].scene.clone();
  m.scale.setScalar(scale);
  return m;
}
let renderer;
export async function prepare(canvas, c) {
  if (!renderer) {
    renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.setPixelRatio(Math.min(1.45, window.devicePixelRatio));
  }
  await Promise.all(
    (c.terrain === 'sea'
      ? ['sailor', 'dingyuan', 'cruiser', 'meiji', 'chinese', 'japanese']
      : [
          ...(FILES.archivist ? ['archivist'] : []),
          'sailor',
          'hanyang',
          'arisaka',
          'zb26',
          'qing',
          'meiji',
          'chinese',
          'japanese',
          'hago',
          'truck',
          'warehouse',
          'rifle',
        ]
    ).map(load),
  );
}
function disc(r, color, opacity = 1, wide = 0.08) {
  const o = new T.Mesh(
    new T.RingGeometry(Math.max(0, r - wide), r, 56),
    new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  o.rotation.x = -pi / 2;
  return o;
}
export function world(c, map, canvas, overlay, sfx) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(62, 1, 0.024, 420),
    radar = new T.OrthographicCamera(-62, 62, 62, -62, 0.1, 360);

  const { dome, key, seaMesh, cloud, time: skyTime } = skyRig(scene, c, map);
  const {
    water,
    own,
    dest,
    roof,
    dispose: disposeScenery,
  } = scenery(scene, c, map, model, seaMesh);
  // Peripheral silhouettes lie beyond the playable water.
  if (map.sea)
    for (const [x, z, slope] of [
      [35, -70, 0.08],
      [-29, -59, -0.12],
    ]) {
      let hull = model('cruiser', 0.161);
      hull.position.set(x, -0.87, z);
      hull.rotation.set(slope, 1.12, 0.21, 'YXZ');
      scene.add(hull);
    }
  const fx = battleEffects(scene, map, c, sfx),
    post = finishPass(renderer);

  const mistCanvas = document.createElement('canvas');
  mistCanvas.width = mistCanvas.height = 128;
  const mc = mistCanvas.getContext('2d'),
    cloudRng = dice(c.id);
  for (let i = 0; i < 54; i++) {
    const a = cloudRng() * 6.28,
      l = cloudRng() * 35,
      x = 64 + Math.cos(a) * l,
      y = 64 + Math.sin(a) * l;
    let ramp = mc.createRadialGradient(x, y, 0, x, y, 20 + cloudRng() * 9);
    ramp.addColorStop(0, '#ffffff73');
    ramp.addColorStop(1, '#ffffff00');
    mc.fillStyle = ramp;
    mc.fillRect(0, 0, 128, 128);
  }
  const mist = new T.CanvasTexture(mistCanvas);
  own.push(mist);
  const puff = (color) =>
    new T.Sprite(
      new T.SpriteMaterial({
        color,
        map: mist,
        transparent: true,
        depthWrite: false,
      }),
    );
  const marker = disc(
      map.sea ? 8 : c.mode === 'record' ? 3.1 : 5,
      0xffce74,
      0.92,
      0.19,
    ),
    inner = disc(
      map.sea ? 7.6 : c.mode === 'record' ? 3 : 4.8,
      0xffcb6a,
      0.16,
      10,
    );
  scene.add(marker, inner);
  let rig, rigKey;
  scene.traverse((o) => {
    if (o.isLight) o.layers.enable(1);
  });
  function fitRig(hero) {
    const arm = hero.bridge
      ? 'none'
      : hero.weapon || (map.sea ? 'krupp' : 'rifle');
    const k = arm + '|' + hero.role;
    if (k === rigKey) return;
    rig?.dispose();
    rig = weaponRig(
      cam,
      c.mode === 'record' ? { ...c, mode: 'inspect' } : c,
      model,
      arm,
      hero.role,
    );
    rigKey = k;
    rig.group.traverse((o) => {
      o.layers.set(1);
      o.castShadow = o.receiveShadow = false;
    });
  }
  scene.add(cam);
  const icons = new Map(),
    ray = new T.Raycaster(),
    floor = new T.Plane(new V(0, 1, 0), 0),
    temp = new V();
  let curGoal = null,
    wasFps = false,
    eye = radar,
    w = 1,
    h = 1,
    aim = 0,
    cur = null,
    zoom = 1;
  const ctx = overlay.getContext('2d');
  function build(a, s) {
    let pivot = new T.Group(),
      u,
      mixer,
      actions = {};
    let name =
      a.vehicle ||
      a.role ||
      (s.m === 'record' && lib.archivist
        ? 'archivist'
        : s.sea
          ? a.team
            ? 'cruiser'
            : 'dingyuan'
          : a.type === 'tank'
            ? 'hago'
            : a.type === 'escort' && +c.date.slice(0, 4) >= 1935
              ? 'truck'
              : +c.date.slice(0, 4) < 1900
                ? a.team
                  ? 'meiji'
                  : 'qing'
                : a.team
                  ? 'japanese'
                  : 'chinese');
    if (a.type === 'target') {
      u = new T.Group();
      for (let i = 0; i < 4; i++) {
        let m =
          i === 0
            ? new T.Mesh(
                new T.BoxGeometry(0.08, 1.48, 0.08),
                new T.MeshStandardMaterial({ color: 0x735343 }),
              )
            : new T.Mesh(
                new T.CylinderGeometry(
                  [0, 0.54, 0.37, 0.18][i],
                  [0, 0.54, 0.37, 0.18][i],
                  0.074,
                  36,
                ),
                new T.MeshStandardMaterial({
                  color: i === 2 ? 0x542019 : 0xffedbd,
                }),
              );
        m.userData.temporary = true;
        if (i > 0) m.rotation.x = Math.PI / 2;
        m.position.set(0, i ? 1.4 : 0.74, i * 0.021);
        u.add(m);
      }
    } else if (a.type === 'tower' && !s.sea) {
      u = new T.Group();
      for (let i = 0; i < 4; i++) {
        let t = new T.Mesh(
          new T.BoxGeometry(0.22, 3, 0.22),
          new T.MeshStandardMaterial({ color: 0x745234 }),
        );
        t.position.set(i % 2 ? 1 : -1, 1.5, i < 2 ? 1 : -1);
        t.userData.temporary = true;
        u.add(t);
      }
      for (let v of [2.5, 3.8]) {
        let t = new T.Mesh(
          new T.BoxGeometry(2.65, 0.31, 2.65),
          new T.MeshStandardMaterial({ color: 0x554538 }),
        );
        t.position.y = v;
        t.userData.temporary = true;
        u.add(t);
      }
      let gun = model('rifle', 3);
      gun.position.y = 3.21;
      u.add(gun);
    } else {
      u = model(name, s.sea ? (a.type === 'tower' ? 0.061 : 0.104) : 1);
      if (lib[name].animations.length) {
        u.rotation.y = pi;
        mixer = new T.AnimationMixer(u);
        for (let clip of lib[name].animations)
          actions[clip.name] = mixer.clipAction(clip);
        if (actions.Walk && a.assault) {
          const cycle = runClip(u, actions.Walk.getClip());
          actions.Run = mixer.clipAction(cycle);
          actions.Run.timeScale = 0.91 + ((a.id * 23) % 17) * 0.012;
        }
        if (actions.Idle) actions.Idle.play();
      }
    }
    if (a.user && !a.vehicle && a.gun && lib[a.gun] && s.m !== 'record')
      carry(u, model(a.gun));
    const releaseDress = mixer ? dress(u, name) : null;
    const traverseGun = ['hago', 'cruiser', 'dingyuan'].includes(name)
      ? mountGuns(u, name)
      : null;
    pivot.add(u);
    scene.add(pivot);
    let ring = disc(
      s.sea ? 4.4 : 1.15,
      a.team ? 0xe67751 : 0x83ded3,
      0.9,
      s.sea ? 0.14 : 0.075,
    );
    ring.position.y = s.sea ? 0.17 : 0.075;
    pivot.add(ring);
    const smoke = [];
    if (s.sea) {
      if (a.type === 'hero') {
        let sailor = model(a.role || 'sailor', 0.14);
        sailor.position.set(-0.25, 1.064, -1.2);
        sailor.rotation.y = pi;
        pivot.add(sailor);
      }
      for (let i = 0; i < 6; i++) {
        let b = puff(0x273032);
        pivot.add(b);
        smoke.push(b);
      }
    }
    return {
      pivot,
      u,
      mixer,
      actions,
      ring,
      smoke,
      traverseGun,
      releaseDress,
      last: 'Idle',
    };
  }
  function point(x, y, z) {
    temp.set(x, y, z).project(eye);
    return temp.z > 1 || temp.z < -1
      ? null
      : [((temp.x + 1) * w) / 2, ((1 - temp.y) * h) / 2];
  }
  function tag(pt, text, color) {
    if (!pt) return;
    let [x, y] = pt;
    ctx.textAlign = 'center';
    ctx.font = 'bold 13px Microsoft YaHei';
    let b = ctx.measureText(text).width / 2 + 10;
    ctx.fillStyle = '#111e24db';
    ctx.fillRect(x - b, y - 21, b * 2, 28);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y - 2);
  }
  function release(it) {
    it.releaseDress?.();
    scene.remove(it.pivot);
    it.mixer?.stopAllAction();
    it.pivot.traverse((o) => {
      if (o.isSkinnedMesh) o.skeleton.dispose();
      if (o.userData.temporary) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    for (let o of [it.ring, ...it.smoke]) {
      if (!o.isSprite) o.geometry.dispose();
      o.material.dispose();
    }
  }
  function draw(s, me, view, dt, intro = 0) {
    if (w !== innerWidth || h !== innerHeight) {
      w = overlay.width = innerWidth;
      h = overlay.height = innerHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }
    cur = s;
    let hero =
      s.units.find((a) => a.user === me) || s.units.find((a) => a.user);
    if (!hero) return;
    fitRig(hero);
    const fps = view.fps && !intro && hero.hp > 0;
    // Shoulder camera is part of the live game. Pull it in when the wall or a solid prop occludes the player.
    let chase = fps && view.chase && !view.aim && !hero.bridge;
    let follow;
    if (chase) {
      const vehicle = hero.vehicle,
        back = s.sea ? 12 : vehicle ? 7.3 : 4.4,
        lift = s.sea ? 5.5 : vehicle ? 3.28 : 1.87,
        side = s.sea ? 3 : vehicle ? 1.55 : 0.85;
      const x = Math.cos(view.yaw) * side - Math.sin(view.yaw) * back,
        z = Math.sin(view.yaw) * side + Math.cos(view.yaw) * back;
      const head = s.sea ? 1.8 : vehicle ? 2.12 : 1.59;
      let fraction = 1;
      for (let j = 1; j <= 50; j++) {
        let r = j / 50,
          px = hero.x + x * r,
          pz = hero.z + z * r,
          py = head + lift * r;
        if (
          s.units.some(
            (u) =>
              u !== hero &&
              u.hp > 0 &&
              py < (s.sea ? 4.5 : u.vehicle ? 2.63 : 1.89) &&
              (u.x - px) ** 2 + (u.z - pz) ** 2 <
                (s.sea ? 5 : u.vehicle ? 2.45 : 0.48) ** 2,
          ) ||
          map.blocks.some(
            (b) =>
              b.type !== 'water' &&
              b.solid !== false &&
              b.h + (b.type === 'house' ? 1.15 : 0.18) > py &&
              Math.abs(px - b.x) < b.w / 2 + 0.29 &&
              Math.abs(pz - b.z) < b.d / 2 + 0.29,
          )
        ) {
          fraction = (j - 1) * 0.02;
          break;
        }
      }
      if (back * fraction < (s.sea ? 5.8 : vehicle ? 3.8 : 1.3)) chase = false;
      else
        follow = new T.Vector3(
          hero.x + x * fraction,
          head + lift * fraction,
          hero.z + z * fraction,
        );
    }
    wasFps = fps;
    eye = fps || intro ? cam : radar;
    if (roof) roof.visible = eye !== radar;
    const sea = s.sea;
    let target = s.go;
    marker.visible = inner.visible = eye === radar || s.m === 'record';
    skyTime.value = s.t + 9 - intro * 9;
    aim +=
      ((fps && view.aim && !hero.reload ? 1 : 0) - aim) *
      (1 - Math.exp(-dt * 19));
    const { kick, fire, shake, hurt, blast, hit, kill } = fx.begin(
      s,
      hero,
      view,
      dt,
      intro,
      fps && !chase,
    );
    const fov =
      (chase ? 55 : 62) -
      aim * (sea ? 26 : 16) +
      kick * 1.3 +
      (view.sprint && hero.moving && fps ? 2 : 0);
    if (Math.abs(cam.fov - fov) > 0.002) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }

    marker.position.set(target.x, 0.21, target.z);
    inner.position.copy(marker.position);
    marker.scale.setScalar(0.975 + 0.025 * Math.sin(s.t * 4));
    for (let mesh of water)
      mesh.material.uniforms.time.value = s.t + 9 - intro * 9;
    function collapse(it) {
      it.loss ??= s.t;
      const age = s.t - it.loss,
        f = clamp(age / (sea ? 3.4 : 1.45), 0, 1);
      it.pivot.visible = f < 1;
      it.ring.visible = false;
      if (sea) {
        it.pivot.position.y = -3.9 * f * f;
        it.pivot.rotation.z = 0.98 * f;
        it.pivot.rotation.x = 0.24 * Math.sin(Math.PI * f);
        for (let b of it.smoke) b.material.opacity = 0.4 * (1 - f);
      } else if (it.mixer) {
        let fall = clamp(age / 0.45, 0, 1);
        it.pivot.rotation.x = -1.49 * fall * fall * (3 - 2 * fall);
        it.pivot.position.y = 0.14 * fall - Math.max(0, f - 0.75) * 1.92;
      } else it.pivot.position.y = -4.1 * f * f;
      return f >= 1;
    }
    for (let [id, it] of icons)
      if (!s.units.some((a) => a.id === id)) {
        if (it.loss != null && !collapse(it)) continue;
        release(it);
        icons.delete(id);
      }
    for (let a of s.units) {
      const identity = [a.role, a.vehicle, a.weapon].join('|');
      if (icons.has(a.id) && icons.get(a.id).identity !== identity) {
        release(icons.get(a.id));
        icons.delete(a.id);
      }
      if (!icons.has(a.id)) icons.set(a.id, { ...build(a, s), identity });
      const o = icons.get(a.id);
      o.pivot.visible = !(a === hero && fps && !chase) && a.hp > 0;
      o.pivot.position.set(
        a.x,
        sea ? 0.047 * Math.sin(s.t * 1.4 + a.id) : s.m === 'record' ? 0.145 : 0,
        a.z,
      );
      o.pivot.rotation.set(0, -(a.heading ?? a.yaw), 0, 'YXZ');
      if (a.hp <= 0) {
        collapse(o);
        continue;
      }
      o.loss = null;
      if (o.traverseGun) {
        const recoil = s.shots.findLast((b) => b.a === a.id);
        o.traverseGun(
          a.yaw - (a.heading ?? a.yaw),
          recoil ? Math.max(0, 1 - (s.t - recoil.t) * 3) : 0,
        );
      }
      let flinch = 0;
      if (!sea && o.mixer)
        for (const p of s.impacts)
          if (p.target === a.id) flinch = Math.max(flinch, 1 - (s.t - p.t) * 6);
      o.pivot.rotation.x = -flinch * 0.13;
      if (sea) o.u.rotation.z = 0.022 * Math.sin(s.t + a.id);
      o.ring.visible = !intro && !fps;
      o.smoke.forEach((b, i) => {
        let age = (i / 6 + (s.t + 9 - intro * 9) * 0.31) % 1;
        b.position.set(1.5 * age, 1.85 + age * 2.2, 0.96 + age * 3.45);
        b.material.opacity = (1 - age) * 0.57;
        b.scale.setScalar(age * 2.43 + 0.84);
      });
      if (o.mixer) {
        let action =
          a.assault && a.moving && o.actions.Run
            ? 'Run'
            : s.shots.some((b) => b.a === a.id && s.t - b.t < 0.47) &&
                o.actions.Fire
              ? 'Fire'
              : a.moving
                ? 'Walk'
                : 'Idle';
        if (o.last !== action && o.actions[action]) {
          o.actions[o.last]?.fadeOut(0.13);
          const next = o.actions[action].reset();
          if (action === 'Run')
            next.time =
              ((a.id * 0.618034 + s.t * 1.4) % 1) * next.getClip().duration;
          next.fadeIn(0.13).play();
          o.last = action;
        }
        o.mixer.update(dt);
        if (o.actions.Run) o.u.position.y = runGround(o.u);
      }
    }
    if (intro) {
      if (sea) {
        cam.position.set(
          hero.x + 8 + 6 * intro,
          2.1 + 1.4 * intro,
          hero.z + 2 - 7 * intro,
        );
        cam.lookAt(hero.x, 1.23, hero.z + 3);
      } else if (s.m === 'record') {
        cam.position.set(
          1.7 + intro * 3.8,
          2.38 + intro * 2.6,
          18.9 + intro * 2,
        );
        cam.lookAt(-5.7, 1, 17.3);
      } else {
        cam.position.set(
          hero.x - (hero.vehicle ? 3.15 : 1.5) - intro * 2,
          (hero.vehicle ? 2.7 : 1.68) + 1.6 * intro,
          hero.z + (hero.vehicle ? 5 : 3) + intro * 3,
        );
        cam.lookAt(hero.x - 1.18, 1.32, hero.z - 2.5);
      }
    } else if (chase) {
      cam.position.copy(follow);
      cam.position.y += 0.015 * Math.sin(s.t * 11);
      const d = sea ? 29 : hero.vehicle ? 20 : 14;
      cam.lookAt(
        hero.x + Math.sin(view.yaw) * d,
        (hero.vehicle ? 1.77 : 1.14) + Math.sin(view.pitch) * d,
        hero.z - Math.cos(view.yaw) * d,
      );
      cam.rotation.z += shake * Math.sin(s.t * 61);
    } else if (fps) {
      const bob =
        hero.moving && !sea
          ? (1 - 0.87 * aim) * 0.029 * Math.sin(s.t * (view.sprint ? 17 : 12))
          : 0;
      cam.position.set(
        hero.x,
        (sea
          ? (hero.bridge ? 3.3 : 1.78) + 0.035 * Math.sin(s.t * 2.1)
          : hero.vehicle === 'hago'
            ? hero.driver
              ? 1.53
              : 2.12
            : hero.vehicle === 'truck'
              ? 1.89
              : 1.59) + bob,
        hero.z,
      );
      cam.rotation.set(
        view.pitch + kick * (sea ? 0.048 : 0.026) + shake * Math.cos(s.t * 93),
        -view.yaw + shake * Math.sin(s.t * 146),
        -0.006 * kick + shake * Math.cos(s.t * 67),
        'YXZ',
      );
    } else {
      let extent = Math.max(48, (49 * h) / w) / zoom;
      let tx = hero.x * (1 - 1 / zoom),
        tz = hero.z * (1 - 1 / zoom);
      radar.position.set(tx, 110, tz + 67);
      radar.lookAt(tx, 0, tz);
      Object.assign(radar, {
        top: extent,
        bottom: -extent,
        left: (-extent * w) / h,
        right: (extent * w) / h,
      });
      radar.updateProjectionMatrix();
    }
    scene.fog.near = eye === radar ? 188 : 63;
    scene.fog.far = eye === radar ? 314 : sea ? 234 : 154;
    dome.position.copy(eye.position);
    rig?.update({
      dt,
      time: s.t,
      hero,
      fps: fps && !chase && (s.m !== 'record' || view.aim || aim > 0.05),
      aim,
      fire,
      blocked: hero.blocked || 0,
      driver: !!hero.driver,
      steer: hero.steer || 0,
      turret: hero.yaw - (hero.heading ?? hero.yaw),
      reloadDuration: hero.reloadDuration || weapons[hero.weapon]?.reload || 2,
      move: hero.moving,
      sprint: view.sprint,
      yaw: view.yaw,
      pitch: view.pitch,
      reload: hero.reload,
    });
    fx.render(s, eye, rig, fps, skyTime.value);
    post.render(scene, eye, skyTime.value, hurt, blast, rig?.group);
    ctx.clearRect(0, 0, w, h);
    if (intro || view.clean) return;
    if (fps && hit > 0) {
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.PI / 4);
      ctx.globalAlpha = Math.min(1, hit * 7);
      ctx.fillStyle = kill ? '#fa744e' : '#fff5d2';
      ctx.shadowColor = '#40251b';
      ctx.shadowBlur = 3;
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(7 + hit * 8, -1, kill ? 10 : 6, 2);
        ctx.rotate(Math.PI / 2);
      }
      ctx.restore();
    }
    let goal = point(target.x, sea ? 3.8 : 3.8, target.z);
    let caption =
      s.m === 'charge'
        ? '突破前沿'
        : s.m === 'record'
          ? c.stops[Math.min(2, s.step)]
          : s.m === 'escort'
            ? '接应点'
            : s.m === 'free' || s.m === 'capture'
              ? '控制区'
              : sea
                ? '编队中心'
                : '防守区';
    if (!goal || goal[0] < 55 || goal[0] > w - 55)
      goal = [
        Math.sin(Math.atan2(target.x - hero.x, hero.z - target.z) - view.yaw) <
        0
          ? 84
          : w - 84,
        h / 2,
      ];
    if (s.m === 'practice') {
      goal = null;
    } else if (!fps || s.m === 'record') tag(goal, '◇  ' + caption, '#ffda8d');
    else if (dist(hero, target) > 7 && aim < 0.7) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '600 13px Microsoft YaHei';
      ctx.fillStyle = '#ffe2a6';
      ctx.shadowBlur = 5;
      ctx.shadowColor = '#131412';
      ctx.fillText(
        '◇  ' + caption + '   ' + Math.round(dist(hero, target)) + ' m',
        goal[0],
        goal[1] - 18,
      );
      ctx.restore();
    }
    curGoal = fps ? null : goal;
    for (let a of s.units) {
      if (a.hp <= 0 || (fps && a === hero) || a.type === 'target') continue;
      const pos = point(a.x, sea ? 3.3 : a.type === 'tower' ? 4.4 : 2.22, a.z);
      if (!pos) continue;
      const [x, y] = pos,
        color =
          a === hero
            ? '#fcd78b'
            : a.type === 'escort'
              ? '#ffde9e'
              : a.team
                ? '#f07959'
                : '#79e1d0';
      if (fps) {
        if (a.team === hero.team && aim < 0.55 && dist(hero, a) < 50) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(0.7854);
          ctx.fillStyle = a.type === 'escort' ? '#ffc75c' : '#9dd8d6';
          ctx.shadowBlur = 3;
          ctx.shadowColor = '#142324';
          ctx.fillRect(-2.8, -2.8, 5.6, 5.6);
          ctx.restore();
        }
        continue;
      }
      ctx.fillStyle = '#101d21af';
      ctx.fillRect(x - 15, y - 2, 30, 5);
      ctx.fillStyle = color;
      ctx.fillRect(x - 14, y - 1, (28 * a.hp) / a.max, 3);
      if (a.user || a.type === 'escort') {
        ctx.font = 'bold 12px Microsoft YaHei';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 4;
        ctx.fillText(
          a === hero ? '我' : a.type === 'escort' ? '护送' : '玩家',
          x,
          y - 6,
        );
        ctx.shadowBlur = 0;
      }
      if (a === hero && a.to && !fps) {
        let p = point(a.to.x, 0.1, a.to.z);
        if (p) {
          ctx.beginPath();
          ctx.setLineDash([4, 6]);
          ctx.moveTo(x, y);
          ctx.lineTo(...p);
          ctx.strokeStyle = color;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(...p, 6, 0, pi * 2);
          ctx.stroke();
        }
      }
    }
  }
  return {
    draw,
    zoom: (n) => (zoom = clamp(zoom + n, 1, 3.5)),
    pick(x, y) {
      if (!cur) return null;
      if (
        curGoal &&
        Math.abs(x - curGoal[0]) < 58 &&
        Math.abs(y - curGoal[1] + 6) < 17
      )
        return { ...cur.go };
      ray.setFromCamera(new T.Vector2((2 * x) / w - 1, 1 - (2 * y) / h), radar);
      let p = ray.ray.intersectPlane(floor, new V());
      return p && { x: p.x, z: p.z };
    },
    dispose() {
      for (let o of icons.values()) release(o);
      for (let m of [dome, dest, marker, inner, ...water]) {
        m.geometry.dispose();
        m.material.dispose();
      }
      for (let t of own) t.dispose();
      cloud.dispose();
      rig?.dispose();
      fx.dispose();
      post.dispose();
      disposeScenery();
      if (roof) {
        roof.geometry.dispose();
        roof.material.dispose();
      }
      key.shadow.dispose();
      scene.clear();
      renderer.renderLists.dispose();
    },
  };
}
const generalExhibits = [
  [
    'dingyuan',
    '定远级铁甲舰',
    '北洋海军主力舰的比例习作。对角线布置两座双联主炮，舰艏、舰艉另设单炮。舷窗、索具、舰旗与防护结构均有简化。',
    'https://www.shmmc.com.cn/mup/pdf/20210310124756_9146.pdf',
  ],
  [
    'cruiser',
    '蒸汽巡洋舰',
    '日方舰艇的通用识别造型，采用三座烟囱与浅色船体。多个舰种在模拟中共用这一模型。',
  ],
  [
    'qing',
    '清军陆战兵',
    '号衣、圆形胸补、红边与小布帽。不同军营的服色和标记存在差异，模型只展示一套示意服装。',
  ],
  [
    'sailor',
    '北洋水兵',
    '蓝布短衣、草帽、飘带与胸补。人物按甲午时期军舰人员的典型剪影设计。',
  ],
  [
    'meiji',
    '明治时期日军步兵',
    '深蓝色军服，帽墙、领口和裤线采用对比色。与后期土黄军服分开使用。',
  ],
  [
    'chinese',
    '抗战时期中国步兵',
    '灰蓝布军装、布帽、绑腿、弹盒与背囊。战场用此造型代表多个中方单位。',
  ],
  [
    'japanese',
    '抗战时期日军步兵',
    '土黄军装、钢盔、下颏带、背包和绑腿。装备按便于识别的统一造型处理。',
  ],
  [
    'rifle',
    '木托栓动步枪',
    '木托栓动步枪的形制参考中正式步骑枪。第一人称另有近景持枪模型，甲午时期的枪械采用通用代用造型。',
    'https://m.krzzjn.com/show-1188-70984.html',
  ],
  [
    'hago',
    '九五式轻战车',
    '小型炮塔、短炮管和两侧四轮悬挂。用于部分抗战场景的敌方装甲增援，省略车内结构。',
    'https://www.awm.gov.au/about/our-work/projects/ha-gotype95lighttankconservation',
  ],
  [
    'truck',
    '篷布运输车',
    '三轴、木质车厢和帆布篷，作为后期护送单位和路边车辆使用。未对应某个生产批次。',
  ],
  [
    'warehouse',
    '四行仓库',
    '参考苏州河北岸的六层仓储建筑。南面成排窗格，西墙保留弹痕意象。战斗中按比例缩小。',
    'https://www.siadr.com/projectdetails/5c3d7dd0e4d1cc0728c7c61d/',
  ],
  [
    'archivist',
    '沈秋禾',
    '虚构的第三代记录者。立领青布衫、文书袋与档案簿，负责收集胜利和受降资料。',
  ],
  ...['krupp', 'hanyang', 'arisaka', 'zb26'].map((key) => {
    const e = exhibit(key);
    return [key, e.label, e.text, e.source];
  }),
];
export function inspectModels(root, initial, event = null, kit = null) {
  const entries = event ? archive(event) : null;
  const exhibits = entries
    ? entries.map((e) => [e.key, e.label, e.text, e.source])
    : generalExhibits;
  const sc = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.02, 90);
  const r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(1.5, devicePixelRatio));
  const rim = new T.DirectionalLight(0xffdeaa, 3.3),
    sun = new T.DirectionalLight(0xffe5c9, 2.37);
  rim.position.set(1, 2, -4);
  sun.position.set(-3, 5, 4);
  sc.add(rim, sun, new T.HemisphereLight(0xeff8ff, 0xc6b69d, 1.91));
  const holder = new T.Group();
  sc.add(holder);
  root.innerHTML =
    '<div id="case"></div><div id="caption"></div><div id="catalog">' +
    exhibits
      .map(
        (item, i) =>
          '<button data-model="' +
          i +
          '">' +
          (entries ? '<small>' + entries[i].kind + '</small>' : '') +
          item[1] +
          '</button>',
      )
      .join('') +
    '</div>';
  const area = root.querySelector('#case'),
    info = root.querySelector('#caption'),
    cv = r.domElement;
  area.appendChild(cv);
  let live = true,
    mixer,
    m,
    action,
    raf,
    prev = 0,
    spin = true,
    tilt = 0.15,
    zoom = 1,
    mx = 0,
    my = 0,
    drag = false,
    selected = -1;
  let undress;
  function clear() {
    if (m) {
      undress?.();
      undress = null;
      holder.remove(m);
      m.traverse((n) => {
        if (n.isSkinnedMesh) n.skeleton.dispose();
      });
    }
    mixer?.stopAllAction();
    mixer = action = m = null;
  }
  function animate(i) {
    if (!mixer) return;
    action?.stop();
    action = mixer.clipAction(lib[exhibits[selected][0]].animations[i]);
    action.reset().play();
    info
      .querySelectorAll('[data-motion]')
      .forEach((b) => b.classList.toggle('chosen', +b.dataset.motion === i));
  }
  async function choose(index) {
    if (selected === index) return;
    selected = index;
    root
      .querySelectorAll('[data-model]')
      .forEach((b) => b.classList.toggle('chosen', +b.dataset.model === index));
    const [key, label, body, link] = exhibits[index];
    await load(key);
    if (!live || index !== selected) return;
    clear();
    m = model(key);
    if (lib[key].animations.length) undress = dress(m, key);
    // Measure the isolated model before applying the previous exhibit transform.
    m.updateMatrixWorld(true);
    let box = lib[key].animations.length
        ? new T.Box3(
            new V(-0.5, 0, -0.5),
            new V(0.5, key === 'archivist' ? 1.635 : 1.755, 0.5),
          )
        : new T.Box3().setFromObject(m, true),
      sz = box.getSize(new V()),
      dim = Math.max(sz.x, sz.y, sz.z);
    m.position.sub(box.getCenter(new V()));
    holder.add(m);
    holder.scale.setScalar(2.22 / dim);
    let clips = lib[key].animations,
      bones = 0;
    m.traverse((n) => {
      if (n.isBone) bones++;
    });
    if (clips.length) mixer = new T.AnimationMixer(m);
    const longArm = ['rifle', 'hanyang', 'arisaka', 'zb26'].includes(key);
    tilt = clips.length ? 0.068 : longArm ? 0.15 : 0.23;
    holder.rotation.y = clips.length
      ? -0.4
      : key === 'warehouse'
        ? -2.72
        : longArm
          ? -1.34
          : -1.12;
    spin = true;
    zoom = clips.length
      ? 1.05
      : Math.min(
          key === 'krupp'
            ? 1.12
            : key === 'warehouse' || key === 'truck' || key === 'hago'
              ? 1.16
              : longArm
                ? 1.96
                : 1.67,
          Math.max(
            1,
            (area.clientWidth / area.clientHeight) * (longArm ? 1.05 : 0.92),
          ),
        );
    info.innerHTML =
      (entries
        ? '<div class="provenance">' +
          entries[index].kind +
          '　/　' +
          entries[index].tag +
          '</div>'
        : '') +
      '<h3>' +
      label +
      '</h3><p>' +
      body +
      '</p><div class="muted">' +
      (bones ? bones + ' 根骨骼　·　' : '') +
      '拖动旋转，滚轮缩放　' +
      (link
        ? '<a href="' +
          link +
          '" target="_blank" rel="noopener noreferrer">' +
          (entries?.[index].sourceName || '参考资料') +
          ' ↗</a>'
        : '') +
      '</div><div class="row">' +
      clips
        .map(
          (a, i) =>
            '<button class="choice" data-motion="' +
            i +
            '">' +
            { Idle: '站立', Walk: '行走', Fire: '射击' }[a.name] +
            '</button>',
        )
        .join('') +
      '</div>';
    if (entries && kit && entries[index].kind !== '建筑') {
      let b = document.createElement('button');
      b.className = 'equipFromCase';
      b.dataset.equip = key;
      let current =
        kit.role === key ||
        kit.vehicle === key ||
        (key === 'krupp' && kit.vehicle === 'dingyuan') ||
        (kit.gun === key && !kit.vehicle);
      b.textContent = current
        ? '已选择 · 返回'
        : entries[index].kind === '人物'
          ? '选用此角色'
          : entries[index].kind === '载具'
            ? '驾驶此载具'
            : key === 'krupp'
              ? '登舰操炮'
              : '装备此武器';
      info.append(b);
    }
    animate(0);
  }
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    mx = e.clientX;
    my = e.clientY;
    drag = true;
    spin = false;
  };
  cv.onpointermove = (e) => {
    if (drag) {
      holder.rotation.y += (e.clientX - mx) * 0.012;
      tilt = clamp(tilt + (e.clientY - my) * 0.009, -1.3, 1.36);
      mx = e.clientX;
      my = e.clientY;
    }
  };
  cv.onlostpointercapture = () => (drag = false);
  cv.onwheel = (e) => {
    e.preventDefault();
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.58, 3.4);
  };
  root.onclick = (e) => {
    if (e.target.dataset.model !== undefined) choose(+e.target.dataset.model);
    if (e.target.dataset.motion !== undefined)
      animate(+e.target.dataset.motion);
  };
  function frame(t) {
    if (!live) return;
    let dt = Math.min(0.06, (t - prev) / 1000);
    prev = t;
    let w = area.clientWidth || 1,
      h = area.clientHeight || 1;
    if (cv.clientWidth !== w || cv.clientHeight !== h) {
      r.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const distance = 4.9 / zoom / Math.min(1, camera.aspect);
    camera.position.set(
      0,
      Math.sin(tilt) * distance,
      Math.cos(tilt) * distance,
    );
    camera.lookAt(0, 0, 0);
    if (spin) holder.rotation.y += dt * 0.135;
    mixer?.update(dt);
    r.render(sc, camera);
    raf = requestAnimationFrame(frame);
  }
  choose(initial);
  raf = requestAnimationFrame(frame);
  return () => {
    live = false;
    cancelAnimationFrame(raf);
    clear();
    r.dispose();
    r.forceContextLoss();
    root.onclick = null;
  };
}
