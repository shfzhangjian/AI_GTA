/* Soldier.glb 动作资产体检 */
import fs from 'fs';
import * as THREE from 'three';
import {GLTFLoader} from './libs/jsm/loaders/GLTFLoader.js';

globalThis.self = globalThis; globalThis.window = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
globalThis.document = { createElement: () => ({ getContext: () => ({}), style: {}, width: 1, height: 1 }), body: { appendChild() {} } };
globalThis.Image = class { set src(v) { if (this.onload) this.onload(); } addEventListener() {} };

const file = process.argv[2] || 'models/Soldier.glb';
const buf = fs.readFileSync(file);
const json = JSON.parse(buf.slice(20, 20 + buf.readUInt32LE(12)).toString('utf8'));

console.log('====', file, '====');
console.log('总节点:', json.nodes.length, '| 网格:', (json.meshes || []).length, '| 材质:', (json.materials || []).length,
  '| 贴图:', (json.textures || []).length, '| 图像:', (json.images || []).map(i => (i.mimeType || '') + ':' + (i.bufferView || '')).join(','));

/* 骨骼 */
let bones = [];
const findArm = (json.nodes || []).findIndex(n => n.name && /armature|hips|root/i.test(n.name || ''));
function collect(i) { const n = json.nodes[i]; if (n.skin !== undefined) bones = json.skins[n.skin].joints; }
for (let i = 0; i < json.nodes.length; i++) if (json.nodes[i].skin !== undefined) { collect(i); break; }
console.log('骨骼数:', bones.length);
const names = bones.map(b => json.nodes[b].name.replace('mixamorig:', ''));
console.log('骨骼名(前24):', names.slice(0, 24).join(', '));

/* 动画 */
for (const a of json.animations) {
  const info = { name: a.name, tracks: a.channels.length, bones: new Set(), fps: 0, dur: 0 };
  for (const ch of a.channels) {
    info.bones.add(json.nodes[ch.target.node].name.replace('mixamorig:', '') + '.' + ch.target.path);
  }
  for (const s of a.samplers) {
    const inAcc = json.accessors[s.input];
    const outAcc = json.accessors[s.output];
    if (inAcc && inAcc.min && inAcc.max) {
      info.dur = Math.max(info.dur, inAcc.max[0] - inAcc.min[0]);
      info.fps = Math.max(info.fps, ((inAcc.count - 1) / Math.max(1e-6, inAcc.max[0] - inAcc.min[0])) | 0);
    }
    void outAcc;
  }
  console.log('\n[动画]', info.name, '| 轨道', info.tracks, '| 驱动部位', info.bones.size, '| 时长', info.dur.toFixed(2) + 's', '| ~', info.fps, 'fps');
  const list = [...info.bones].sort();
  const groups = {};
  for (const b of list) { const k = b.replace(/\.(quaternion|position|scale)$/, ''); groups[k] = (groups[k] || 0) + 1; }
  console.log('  受驱动骨骼:', Object.keys(groups).join(', '));
}
