/* 查跳跃系动画的 root 位移：会不会和我们的跳跃物理叠加 */
import * as THREE from 'three';
import {GLTFLoader} from './libs/jsm/loaders/GLTFLoader.js';
globalThis.self = globalThis; globalThis.window = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() { } });
globalThis.document = { createElement: () => ({ getContext: () => ({}), style: {}, width: 1, height: 1 }), body: { appendChild() { } } };
globalThis.Image = class { set src(v) { if (this.onload) this.onload(); } addEventListener() { } };
globalThis.ProgressEvent = class { constructor(t, o) { Object.assign(this, o || {}, { type: t }); } }; globalThis.Event = globalThis.ProgressEvent;
const g = await new Promise((r, j) => new GLTFLoader().load('http://127.0.0.1:8420/models/Knight.glb', r, undefined, j));
for (const n of ['Jump_Start', 'Jump_Idle', 'Jump_Land', 'Jump_Full_Short', 'Jump_Full_Long', 'Dodge_Backward', 'Idle_Combat']) {
  const c = g.animations.find(a => a.name === n);
  if (!c) { console.log(n.padEnd(18) + '—— 没有'); continue; }
  const tp = c.tracks.find(t => /^root\.position$/.test(t.name));
  let s = '无位移轨道';
  if (tp) {
    const v = tp.values; let mn = [9e9, 9e9, 9e9], mx = [-9e9, -9e9, -9e9];
    for (let i = 0; i < v.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[i + k]); mx[k] = Math.max(mx[k], v[i + k]); }
    s = 'x[' + mn[0].toFixed(2) + ',' + mx[0].toFixed(2) + '] y[' + mn[1].toFixed(2) + ',' + mx[1].toFixed(2) + '] z[' + mn[2].toFixed(2) + ',' + mx[2].toFixed(2) + ']';
  }
  console.log(n.padEnd(18) + c.duration.toFixed(2) + 's  ' + s);
}
