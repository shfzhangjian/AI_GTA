import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const TAU = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos,
  clamp = T.MathUtils.clamp,
  color = (c) => new T.Color(c);
export const v3 = (...a) => new T.Vector3(...a);
export const mat = (c, r = 0.42) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.02 });
export function group(parent) {
  const g = new T.Group();
  parent?.add(g);
  return g;
}
export function mesh(parent, geo, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, m.isMaterial ? m : mat(m));
  o.position.set(x, y, z);
  parent?.add(o);
  return o;
}
export const boxGeo = (w, h, d, r = 0.06, s = 2) =>
  new RoundedBoxGeometry(w, h, d, s, Math.min(w * 0.48, h * 0.48, d * 0.48, r));
export function box(parent, w, h, d, r, m, x = 0, y = 0, z = 0) {
  return mesh(parent, boxGeo(w, h, d, r), m, x, y, z);
}
export function orb(parent, w, h, d, m, x = 0, y = 0, z = 0, segments = 24) {
  const o = mesh(parent, new T.SphereGeometry(1, segments, Math.ceil(segments * 0.67)), m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function release(g) {
  g.traverse((o) => {
    if (!o.userData.shared) {
      o.geometry?.dispose();
      o.material?.dispose();
    }
    if (o.isInstancedMesh) o.dispose();
  });
  g.removeFromParent();
}
export function randomSeed(seed = 42) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export const worldThemes = [
  {
    title: '云端钢琴',
    sky: ['#59c8ff', '#aeeaff', '#ffe8f3', '#d5baff'],
    accent: '#6f79ef',
    edge: '#8792ff',
    ink: '#3a3575',
  },
  {
    title: '彩虹天路',
    sky: ['#58cff6', '#9df8f5', '#fff5c7', '#ffa6bc'],
    accent: '#f37b89',
    edge: '#fa73aa',
    ink: '#854b86',
  },
  {
    title: '汽水键盘',
    sky: ['#617af4', '#8bbcff', '#ffcafb', '#b492fa'],
    accent: '#32c6d4',
    edge: '#656cee',
    ink: '#344399',
  },
  {
    title: '风琴花园',
    sky: ['#ff9c84', '#ffd39d', '#fff4bf', '#ffa2a1'],
    accent: '#ff8974',
    edge: '#d83d68',
    ink: '#772756',
  },
  {
    title: '果冻海湾',
    sky: ['#8584fb', '#95efff', '#e4faff', '#77cdff'],
    accent: '#16b8b4',
    edge: '#14c9bc',
    ink: '#1e73a2',
  },
  {
    title: '草莓蛋糕',
    sky: ['#ff89bb', '#ffc6d8', '#fff5d1', '#ffb9b8'],
    accent: '#ff7394',
    edge: '#f67695',
    ink: '#ba585c',
  },
];
export const animals = ['Bunny', 'Kitty', 'Bear'],
  petNames = ['奶糖兔', '橘子喵', '布丁熊'];
export const defaultLook = () => ({ fur: -1, cloth: -1, phones: -1, ears: 1, head: 1, eyes: 1, accessory: true });
export const palettes = {
  fur: ['#fff8ed', '#ffbd70', '#c98a61', '#ffacc7', '#b5a3ef', '#7fcee5', '#525071'],
  cloth: ['#2bdac0', '#ff709b', '#ab82ff', '#ffad27', '#5da8ff', '#fff3e1', '#5664b9'],
  phones: ['#9b70fd', '#f45487', '#ffb123', '#17c9d6', '#6b73e6', '#f7fff9', '#4d3b66'],
};
async function readGlb(id) {
  const str = window.models[id];
  const bytes = Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
  delete window.models[id];
  return (await new GLTFLoader().parseAsync(bytes.buffer, '')).scene;
}
// Convert a static toy into a single vertex-coloured mesh for instancing.
export function flatten(g, normalize = false) {
  g.updateMatrixWorld(true);
  const chunks = [];
  g.traverse((o) => {
    if (!o.isMesh) return;
    let a = o.geometry.clone();
    for (const k of Object.keys(a.attributes)) if (!['normal', 'position'].includes(k)) a.deleteAttribute(k);
    if (!a.index) a.setIndex(Array.from({ length: a.attributes.position.count }, (_, i) => i));
    a.applyMatrix4(o.matrixWorld);
    const c = o.material.color,
      b = new Float32Array(3 * a.attributes.position.count);
    for (let i = 0; i < b.length; i += 3) c.toArray(b, i);
    a.setAttribute('color', new T.BufferAttribute(b, 3));
    chunks.push(a);
  });
  const geo = mergeGeometries(chunks);
  if (normalize) {
    geo.computeBoundingBox();
    const size = geo.boundingBox.getSize(v3());
    const scale = 1 / Math.max(size.x, size.y, size.z);
    geo.center().scale(scale, scale, scale);
  }
  return geo;
}
export async function loadArt() {
  const [art, pets] = await Promise.all(['props', 'animals'].map(readGlb)),
    props = {};
  for (const key of ['Star', 'Candy', 'Note', 'Cake', 'Balloon', 'Boss']) {
    let g = art.getObjectByName(key);
    if (!g) throw new Error('Missing prop ' + key);
    g.removeFromParent();
    g.position.set(0, 0, 0);
    props[key] = flatten(g, true);
    release(g);
  }
  const models = animals.map((k, i) => {
    let g = pets.getObjectByName(k);
    if (!g) throw new Error('Missing character ' + k);
    g.removeFromParent();
    g.position.set(0, 0, 0);
    return g;
  });
  return { props, models };
}
export class Pet {
  constructor(source, id) {
    const root = (this.root = group()),
      model = (this.model = source.clone(true));
    root.add(model);
    this.id = id;
    this.parts = {};
    this.materials = {};
    model.traverse((o) => {
      const name = o.name.split('_')[0];
      this.parts[name] ??= o;
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        const m = o.material;
        if (!this.materials[m.name]) {
          const mat = m.clone();
          mat.userData.original = m.color.clone();
          this.materials[m.name] = mat;
        }
        o.material = this.materials[m.name];
        o.userData.shared = true;
      }
    });
    this.apply(defaultLook());
  }
  apply(look) {
    this.look = look;
    for (const [n, m] of Object.entries(this.materials)) {
      let id = n.split('_')[0].toLowerCase();
      const c = palettes[id]?.[look[id]];
      if (id === 'rib' && look.cloth >= 0) {
        m.color.copy(color(palettes.cloth[look.cloth]).multiplyScalar(0.59));
        continue;
      }
      m.color.copy(c ? color(c) : m.userData.original);
    }
    const p = this.parts;
    for (const k of ['EarL', 'EarR']) p[k]?.scale.set(1, look.ears, 1);
    p.Head?.scale.setScalar(look.head);
    if (p.Head) {
      p.Head.userData.rest ??= p.Head.position.y;
      p.Head.position.y = p.Head.userData.rest - 0.025;
    }
    if (p.Headphones) p.Headphones.visible = look.accessory;
  }
  animate(t, mode, air = 0, speed = 1) {
    const p = this.parts,
      run = mode === 'run',
      menu = mode === 'home',
      s = sin(t * (run ? 14 * speed : 3)),
      sway = sin(t * 2.1),
      hop = menu ? Math.max(0, s) * 0.09 : 0;
    const pose = (key, x, y, z) => p[key]?.rotation.set(x, y, z);
    this.model.position.y = run ? 0.05 + 0.105 * Math.abs(s) : menu ? 0.12 + hop : 0.02 + 0.02 * s;
    this.model.rotation.set(
      run ? -0.14 - air * 0.15 : -0.03,
      0,
      run ? s * 0.048 : menu ? 0.09 + sway * 0.035 : 0.025 * sway,
    );
    const step = run ? (air > 0.2 ? 0.85 : s * 0.81) : menu ? 0.73 + 0.12 * s : 0.04;
    pose('ArmL', run ? -step : -0.3, 0, run ? 0.29 + air * 0.7 : menu ? 1.07 + s * 0.11 : 0.36);
    pose('ArmR', run ? step : 0.1, 0, run ? -0.29 - air * 0.7 : menu ? -0.67 + s * 0.08 : -0.36);
    pose('LegL', step, 0, 0.07);
    pose('LegR', -step, 0, -0.07);
    pose(
      'Head',
      run ? -0.06 : -0.09 + 0.032 * s,
      run ? 0 : sway * 0.05,
      run ? 0.045 * s : menu ? -0.15 + 0.045 * sway : -0.055,
    );
    for (const k of ['EarL', 'EarR'])
      pose(k, run ? 0.18 + 0.17 * s : 0.075 * s, 0, (k === 'EarL' ? -1 : 1) * (0.03 + 0.045 * s));
    pose('Tail', 0.12 * s, 0.12 * sway, 0);
    if (p.Eyes) {
      const blink = Math.max(0.055, Math.min(1, Math.abs(((t + 1.73) % 4.3) - 2) * 10));
      p.Eyes.scale.set(this.look.eyes, blink * this.look.eyes, 1);
    }
  }
}
