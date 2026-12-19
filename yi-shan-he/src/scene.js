import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { field, face, paint } from "./surface.js";
import { rank, glyph } from "./rules.js";
const pi = Math.PI,
  vec = (...v) => new T.Vector3(...v),
  cl = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => cl(x) ** 2 * (3 - 2 * cl(x));
const point = (i) => vec((i % 9) - 4, -0.033, rank(i) - 4.5);
const basic = (o) =>
  new T.MeshBasicMaterial({ ...o, transparent: true, depthWrite: false });
const flat = (geom, mat) => {
  const m = new T.Mesh(geom, mat);
  m.rotation.x = -pi / 2;
  return m;
};
function disc(tex, size, opacity = 1) {
  return flat(new T.PlaneGeometry(size, size), basic({ map: tex, opacity }));
}
function radial(stops) {
  return paint(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let [k, col] of stops) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
const load = (key) =>
  new GLTFLoader().parseAsync(
    Uint8Array.from(atob(FILES[key]), (c) => c.charCodeAt(0)).buffer,
    "",
  );
export async function board(canvas, tap, hit) {
  const [table, ...heroes] = await Promise.all(
    ["table", "guard0", "guard1", "guard2"].map(load),
  );
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio * 1.25));
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(25, 1, 0.1, 80);
  const light = new T.DirectionalLight(0xffefd9, 2.34);
  light.position.set(-4, 8, -4);
  const rim = new T.DirectionalLight(0xffdaad, 1.05);
  rim.position.set(3, 2, -3);
  scene.add(new T.HemisphereLight(0xfff9f1, 0xdba179, 1.72), light, rim);
  const slab = table.scene.getObjectByName("Board"),
    model = table.scene.getObjectByName("Stone");
  scene.add(slab);
  let theme = 0,
    mode = 0,
    flip = false,
    sel = -1,
    cache = {},
    pieces = {},
    spinning = false;
  const shade = radial([
    [0, "#1f0905"],
    [0.61, "#210900da"],
    [0.73, "#38140098"],
    [1, "#38120000"],
  ]);
  const contact = radial([
    [0, "#1c0702"],
    [0.76, "#2a0b03de"],
    [1, "#2c0b0000"],
  ]);
  const halo = radial([
    [0, "#ffca29"],
    [0.74, "#ffb511"],
    [1, "#ffc00000"],
  ]);
  function skin(item, p) {
    item.traverse((o) => {
      if (!o.isMesh) return;
      const m = (o.material = o.material.clone());
      const key = m.name;
      if (key === "Face" || key === "Map") {
        m.map = key === "Face" ? face(p, theme) : field(theme);
        m.color.set("white");
        m.roughness = 0.64;
      }
      if (key === "Ink") {
        m.color.set(p > 0 ? "#b10d03" : theme === 2 ? "#10252b" : "#1d1009");
        m.roughness = 0.95;
      }
      if (key === "Band") m.color.set(p > 0 ? "#952015" : "#3c2319");
      if (key === "Gold") {
        m.color.set(["#ffcc72", "#ffb659", "#e0d399"][theme]);
        m.metalness = 0.26;
      }
      if (key === "Ivory")
        m.color.set(["#d49247", "#c47938", "#9dafa0"][theme]);
      if (key === "Wood") m.color.set(["#702c13", "#581317", "#203335"][theme]);
      if (key === "Bronze") {
        m.color.set(["#ffae42", "#ff6025", "#88ccd9"][theme]);
        m.metalness = 0.24;
      }
      if (key === "Cloak") m.color.set(p > 0 ? "#d01e0e" : "#1d3853");
    });
  }
  function reskin(t) {
    theme = t;
    for (let obj of [slab, ...Object.values(cache)])
      obj.traverse((o) => {
        o.material?.map?.dispose();
        o.material?.dispose();
      });
    skin(slab, 0);
    cache = {};
  }
  const marks = new T.Group(),
    men = new T.Group();
  scene.add(marks, men);
  function sync(b) {
    men.clear();
    pieces = {};
    b.forEach((p, i) => {
      if (!p) return;
      if (!cache[p]) {
        cache[p] = model.clone();
        const id = "帅仕相马车炮兵将士象卒".indexOf(glyph(p));
        cache[p].add(table.scene.getObjectByName("Letter" + id).clone());
        skin(cache[p], p);
      }
      let man = (pieces[i] = new T.Group()),
        body = cache[p].clone();
      body.rotation.y = flip ? pi : 0;
      man.position.copy(point(i));
      man.add(body);
      const shadow = disc(shade, 1.22, 0.84),
        foot = disc(contact, 1.04, 0.85);
      shadow.position.set(0.066, 0.003, 0.098);
      foot.position.y = 0.004;
      man.add(shadow, foot);
      men.add(man);
    });
  }
  function ring(r, w, col, opacity = 1) {
    return flat(
      new T.RingGeometry(r - w, r, 64),
      basic({ color: col, opacity, side: T.DoubleSide }),
    );
  }
  function clear(group) {
    group.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    group.clear();
  }
  function highlight(active, targets, last, check) {
    clear(marks);
    if (pieces[sel]) pieces[sel].children[0].position.y = 0;
    sel = active;
    function mark(i, o, y = 0.009) {
      o.position.copy(point(i));
      o.position.y += y;
      marks.add(o);
    }
    if (last)
      for (const i of last) {
        const m = ring(i === last[0] ? 0.23 : 0.472, 0.044, 0x38604b, 0.94);
        mark(i, m);
      }
    if (check >= 0) mark(check, ring(0.487, 0.069, 0xe50000));
    if (active >= 0) {
      pieces[active].children[0].position.y = 0.105;
      mark(active, disc(halo, 1.41), 0.012);
      mark(active, ring(0.491, 0.044, 0xfff1a1), 0.016);
      for (let [, i] of targets) {
        if (pieces[i]) mark(i, ring(0.487, 0.058, 0xf11a06), 0.018);
        else {
          mark(i, ring(0.141, 0.14, 0x205745, 0.95), 0.015);
          mark(i, ring(0.162, 0.021, 0xffe49e), 0.016);
        }
      }
    }
    render();
  }
  const heroMix = heroes.map(({ scene, animations }) => {
    const mixer = new T.AnimationMixer(scene);
    let action = mixer.clipAction(animations[0]);
    action.setLoop(T.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    return mixer;
  });
  const sparks = new T.Group(),
    flash = new T.PointLight(0xffc365, 0, 5);
  scene.add(sparks, flash);
  const burst = radial([
    [0, "#ffffff"],
    [0.2, "#ffefad"],
    [0.55, "#ff7b12a0"],
    [1, "#ff5c0000"],
  ]);
  const frost = radial([
    [0, "#fffffa"],
    [0.2, "#c8fbff"],
    [0.6, "#6ff5ffa0"],
    [1, "#267cff00"],
  ]);
  const flame = radial([
    [0, "#ffffd2"],
    [0.2, "#ffc84b"],
    [0.53, "#ff571aaa"],
    [1, "#f00a0200"],
  ]);
  const slash = paint(512, 256, (c) => {
    c.shadowColor = "#ff9a25";
    c.shadowBlur = 20;
    c.fillStyle = "#fffee8";
    c.fill(new Path2D("M 0 231 Q 278 -93 502 126 Q 287 -24 0 231"));
    c.fill(new Path2D("M 50 150 Q 240 -27 414 49 Q 244 -13 50 150"));
  });
  let focus = vec(),
    zoom = 0,
    shake = 0;
  function render() {
    const d = [26, 65, 21][mode],
      angle = (([60, 89.98, 43][mode] - zoom * 19) * pi) / 180;
    const k = flip ? -1 : 1;
    const h = 5.37,
      dz = h * Math.cos(angle),
      s = Math.sin(angle);
    const mid = (h * s * dz) / (d * d - dz * dz);
    const half = Math.max(
      (h * s * d) / (d * d - dz * dz) / 0.93,
      4.87 / (d - dz) / (cam.aspect * 0.965),
    );
    cam.fov = (2 * Math.atan(half * (1 - 0.62 * zoom)) * 180) / pi;
    cam.position.set(shake, d * s, k * d * Math.cos(angle));
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, 0);
    cam.position.addScaledVector(focus, zoom);
    cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[9] = (-mid / half) * (1 - zoom);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    renderer.render(scene, cam);
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    cam.aspect = w / h;
    renderer.setSize(w, h, false);
    render();
  }
  new ResizeObserver(resize).observe(canvas);
  const ray = new T.Raycaster(),
    plane = new T.Plane(vec(0, 1, 0), 0.034);
  const toIndex = (x, y) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: ((x - r.left) * 2) / r.width - 1,
        y: 1 - ((y - r.top) * 2) / r.height,
      },
      cam,
    );
    let p = ray.ray.intersectPlane(plane, vec());
    if (!p) return -1;
    const snap = (p, occupied) => {
      let u = Math.round(p.x + 4),
        v = Math.round(p.z + 4.5),
        i = u + 9 * v;
      return u >= 0 &&
        u < 9 &&
        v >= 0 &&
        v < 10 &&
        (!occupied ||
          (pieces[i] && Math.hypot(p.x + 4 - u, p.z + 4.5 - v) < 0.43))
        ? i
        : -1;
    };
    const top = snap(
      ray.ray.intersectPlane(new T.Plane(vec(0, 1, 0), -0.17), vec()),
      true,
    );
    return top >= 0 ? top : snap(p, false);
  };
  let down;
  canvas.onpointerdown = (e) => {
    down = toIndex(e.clientX, e.clientY);
  };
  canvas.onpointerup = (e) => {
    const i = toIndex(e.clientX, e.clientY);
    if (i === down && !spinning) tap(i);
  };
  canvas.onpointermove = (e) => {
    const i = toIndex(e.clientX, e.clientY);
    canvas.style.cursor =
      i >= 0 && (pieces[i] || sel >= 0) ? "pointer" : "default";
  };
  function animate(time, fn) {
    spinning = true;
    return new Promise((resolve) => {
      let start;
      function frame(now) {
        start ??= now;
        let t = cl((now - start) / time);
        fn(t);
        render();
        if (t < 1) requestAnimationFrame(frame);
        else {
          spinning = false;
          resolve();
        }
      }
      requestAnimationFrame(frame);
    });
  }
  async function play([a, b], side, cinematic) {
    const man = pieces[a],
      target = pieces[b],
      from = point(a),
      end = point(b);
    const move = (t) => {
      man.position.lerpVectors(from, end, ease(t));
      man.children[0].position.y = Math.sin(pi * t) * 0.29;
    };
    if (!target) {
      await animate(292, move);
      hit("drop");
      return;
    }
    const actor = heroes[theme].scene,
      mix = heroMix[theme],
      k = flip ? -1 : 1;
    const sideSign = (end.x * k > 2.6 ? -1 : 1) * k;
    const offset = vec(-1.12 * sideSign, 0.022, -0.56 * k);
    actor.position.copy(end).add(offset);
    actor.rotation.y = Math.atan2(sideSign, 0.9 * k);
    actor.traverse((o) => {
      if (o.material?.name === "Cloak")
        o.material.color.set(side > 0 ? "#cd170d" : "#142d4b");
    });
    scene.add(actor);
    mix.stopAllAction();
    mix.clipAction(heroes[theme].animations[0]).reset().play();
    focus.copy(end).add(vec(-0.38 * sideSign, 0.61, -0.17 * k));
    const heat = [0xffc33a, 0xff4404, 0x95f5ff][theme];
    flash.color.set(heat);
    flash.position.copy(end).add(vec(0, 1, 0));
    const cut = new T.Sprite(
      new T.SpriteMaterial({
        map: slash,
        depthTest: false,
        rotation: 0.61 * sideSign * k,
        color: theme === 2 ? 0xbaffff : 0xffffff,
        transparent: true,
        blending: T.AdditiveBlending,
      }),
    );
    cut.position.copy(end).add(vec(0, 0.5, 0));
    sparks.add(cut);
    const pool = disc(shade, 1.4, 0.6);
    pool.position.copy(actor.position);
    pool.position.y = -0.023;
    sparks.add(pool);
    const wave = ring(1, 0.018, heat);
    wave.position.copy(end);
    wave.position.y += 0.024;
    sparks.add(wave);
    const dust = [];
    for (let i = 0; i < 85; i++) {
      const angle = i * 2.4,
        v = 0.55 + Math.random() * 2.35;
      const hot = i % 4 !== 0;
      const obj = hot
        ? new T.Sprite(
            new T.SpriteMaterial({
              map: [burst, flame, frost][theme],
              color: theme === 0 ? heat : 0xffffff,
              blending: theme === 1 ? T.NormalBlending : T.AdditiveBlending,
            }),
          )
        : new T.Mesh(
            new T.TetrahedronGeometry(theme === 2 ? 0.117 : 0.071),
            new T.MeshStandardMaterial({
              color: theme === 2 ? 0xbdecff : 0x903913,
            }),
          );
      sparks.add(obj);
      dust.push({
        obj,
        hot,
        dir: vec(
          Math.cos(angle) * v,
          Math.random() * 3.8 + 0.3,
          Math.sin(angle) * v,
        ),
      });
    }
    const shards = [];
    if (theme === 2)
      for (let i = 0; i < 12; i++) {
        const spike = new T.Mesh(
          new T.ConeGeometry(0.097, 0.8 + Math.random() * 0.6, 5),
          new T.MeshStandardMaterial({
            color: 0x9dedff,
            emissive: 0x326ea9,
            roughness: 0.2,
            transparent: true,
          }),
        );
        const a = (i * pi) / 6;
        spike.position
          .copy(end)
          .add(vec(0.59 * Math.cos(a), 0, 0.59 * Math.sin(a)));
        spike.quaternion.setFromUnitVectors(
          vec(0, 1, 0),
          vec(Math.cos(a), 1.25, Math.sin(a)).normalize(),
        );
        shards.push(spike);
        sparks.add(spike);
      }
    let impact = false,
      whoosh = false;
    await animate(cinematic ? 1590 : 604, (t) => {
      zoom = cinematic ? ease(t / 0.29) * (1 - ease((t - 0.75) / 0.25)) : 0;
      canvas.style.setProperty("--close", zoom);
      for (const [id, obj] of Object.entries(pieces)) {
        if (obj !== man && obj !== target)
          obj.scale.setScalar(1 - 0.999 * zoom);
      }
      const power = ease(t / 0.25) * (1 - ease((t - 0.71) / 0.18));
      actor.visible = cinematic;
      actor.scale.setScalar(0.001 + power * 1.01);
      mix.setTime(cl((t - 0.11) * 1.23) * 1.18);
      if (t > 0.37 && !whoosh) {
        whoosh = true;
        hit("slash");
      }
      if (t > 0.54 && !impact) {
        impact = true;
        hit("impact");
      }
      const u = cl((t - 0.54) / 0.46),
        pop = Math.sin(pi * cl((t - 0.46) / 0.23));
      pool.scale.setScalar(cinematic ? power : 0);
      wave.scale.setScalar(2.13 * Math.sqrt(u));
      wave.material.opacity = u > 0 ? (1 - u) ** 3 : 0;
      for (const spike of shards) {
        spike.scale.setScalar(ease(u * 6) * (1 - ease((u - 0.41) / 0.49)));
        spike.material.opacity = 0.85 * (1 - u);
      }
      cut.scale.set(3.3 * pop, 1.74 * pop, 1);
      target.scale.setScalar(1 - ease(u * 4));
      target.rotation.x = -u * 5;
      target.position.y = end.y + u * 0.8;
      flash.intensity = pop * 11;
      shake = 0.057 * Math.sin(u * 56) * pop;
      dust.forEach(({ obj, hot, dir }, i) => {
        obj.visible = u > 0;
        obj.position.copy(end).addScaledVector(dir, u);
        obj.position.y += 0.16 - 2.48 * u * u;
        if (hot && theme === 1) {
          obj.position.y += u * 1.32;
          obj.position.x =
            end.x + dir.x * u * 0.6 + 0.132 * Math.sin(u * 11 + i);
          obj.material.opacity = 1 - u;
        }
        obj.rotation.x = u * 17;
        obj.rotation.z = u * 9;
        let s = (1 - u) * (theme === 1 ? 1.6 : 1);
        if (hot) {
          obj.scale.set(
            (theme === 1 ? 0.29 : 0.11) * s,
            (theme === 1 ? 0.82 : 0.24) * s,
            1,
          );
          obj.material.rotation = -dir.x * (theme === 1 ? 0.1 : 0.45);
        } else obj.scale.setScalar(s);
      });
      move(cl((t - 0.58) / 0.4));
    });
    clear(sparks);
    scene.remove(actor);
    shake = 0;
    zoom = 0;
    hit("drop");
  }
  heroes.forEach(({ scene }, i) => {
    theme = i;
    skin(scene, 1);
  });
  function view(change) {
    if (change === "flip") {
      flip = !flip;
      slab.rotation.y = flip ? pi : 0;
    } else mode = (mode + 1) % 3;
    render();
    return mode;
  }
  resize();
  return {
    reskin,
    sync,
    highlight,
    play,
    view,
    project(i) {
      let p = point(i);
      p.y += 0.12;
      p.project(cam);
      let r = canvas.getBoundingClientRect();
      return [
        r.left + ((1 + p.x) * r.width) / 2,
        r.top + ((1 - p.y) * r.height) / 2,
      ];
    },
  };
}
