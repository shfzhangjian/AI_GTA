/* 校验 game.html 里的角色模板代码：直接抽取 HTML 内的真实函数在 node 里跑
   （走 http://127.0.0.1:8420 加载，和浏览器同一份资源） */
import fs from 'fs';
import * as THREE from 'three';
import {GLTFLoader} from './libs/jsm/loaders/GLTFLoader.js';
import * as SKEL from './libs/jsm/utils/SkeletonUtils.js';

globalThis.self = globalThis; globalThis.window = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
globalThis.document = { createElement: () => ({ getContext: () => ({}), style: {}, width: 1, height: 1 }), body: { appendChild() {} } };
globalThis.Image = class { set src(v) { if (this.onload) this.onload(); } addEventListener() {} };
globalThis.ProgressEvent = class { constructor(type, o) { Object.assign(this, o || {}, { type }); } };
globalThis.Event = globalThis.ProgressEvent;

const BASE = process.env.BASE || 'http://127.0.0.1:8420';
const html = fs.readFileSync(new URL('./game.html', import.meta.url), 'utf8');
const sec = (a, b) => { const i = html.indexOf(a); if (i < 0) throw new Error('找不到片段：' + a); const j = html.indexOf(b, i); return html.slice(i, j); };

const src = [
  sec('function toonify(root){', 'function paperTexture()'),
  sec('const TILT={', 'function rebuildWeapon'),
  sec('function enemyWeapon(kind){', '\n/* ---- 特效池 ---- */'),
  sec('/* ================= 角色模板/实例', '/* ================= 玩法数据'),
].join('\n');

const gradTex = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 250, 250, 250, 255, 255, 255, 255, 255]), 4, 1, THREE.RGBAFormat);
const outlineMat = new THREE.MeshBasicMaterial({ color: 0x22252a, side: THREE.BackSide });
const scene = new THREE.Scene();
const steelM = new THREE.MeshToonMaterial({ color: 0xb9bec6 }), woodM = new THREE.MeshToonMaterial({ color: 0x5c4430 }), redM = new THREE.MeshToonMaterial({ color: 0xb03a2e });
const ETYPES = {
  dao: { color: 0xf1ead9, tpl: 'skmin', h: 1.68, atk: 'slash', wc: 0xcfd4dc, wd: .55 },
  qiang: { color: 0xdfe8f4, tpl: 'skwar', h: 1.76, atk: 'thrust', wc: 0xb9bec6, wd: .6 },
  dun: { color: 0xf0e0c2, tpl: 'skmin', h: 1.74, atk: 'over', wc: 0x9aa0a8, wd: .75 },
  jiang: { color: 0xf6e2b2, tpl: 'skwar', h: 1.98, atk: 'slash2', wc: 0xd9b64a, wd: .6 }
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const progTick = () => { };

const api = new Function('THREE', 'GLTFLoader', 'SKEL', 'scene', 'gradTex', 'outlineMat', 'steelM', 'woodM', 'redM', 'ETYPES', 'clamp', 'progTick',
  src + '\nreturn {TPL,CLIPS,SLOT,GRIP_Q,HANDSLOT,loadTemplate,spawnInst,playClip,playDur,clipOf,handAdd,gripAt,enemyWeapon};')(
    THREE, GLTFLoader, SKEL, scene, gradTex, outlineMat, steelM, woodM, redM, ETYPES, clamp, progTick);

const ROSTER = [
  ['knight', 'Knight'], ['barb', 'Barbarian'], ['rogue', 'Rogue'], ['mage', 'Mage'],
  ['skmin', 'Skeleton_Minion'], ['skwar', 'Skeleton_Warrior']];
let fail = 0;
const bad = m => { fail++; console.log('  ✗ ' + m); };
const ok = m => console.log('  ✓ ' + m);

console.log('== 1. 载入模板（真实 loadTemplate）==');
for (const [k, f] of ROSTER) {
  const t0 = Date.now();
  await api.loadTemplate(k, BASE + '/models/' + f + '.glb');
  const tpl = api.TPL[k];
  if (!tpl) bad(k + ' 没进 TPL');
  else if (!(tpl.h > 1.2 && tpl.h < 3.2)) bad(k + ' 身高异常 ' + tpl.h.toFixed(2));
  else if (tpl.y0 > 0.05) bad(k + ' 脚底不在地面 y0=' + tpl.y0.toFixed(3));
  else ok(k.padEnd(6) + ' 高 ' + tpl.h.toFixed(2) + ' · y0 ' + tpl.y0.toFixed(3) + ' · ' + (Date.now() - t0) + 'ms');
}
console.log('  合并动画库：' + Object.keys(api.CLIPS).length + ' 条');

console.log('\n== 2. 克隆实例 + 动作槽能不能真动起来 ==');
const SLOTS = ['idle', 'walk', 'run', 'hit', 'death', 'dodge', 'roar', 'burst', 'thrust', 'slash', 'slash2', 'over', 'sweep', 'musou', 'atk'];
for (const [k] of ROSTER) {
  const isSk = k.startsWith('sk');
  const inst = api.spawnInst(k, { target: 1.76, fo: 0, map: isSk ? { death: ['Death_C_Skeletons', 'Death_B'], idle: ['Idle_Combat', 'Idle'] } : {} });
  if (!inst.hand) bad(k + ' 找不到手槽 ' + api.HANDSLOT);
  const skinned = []; let solid = 0, outs = 0;
  inst.root.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); if (o.userData.isOutline) outs++; else if (o.isMesh) solid++; });
  const miss = SLOTS.filter(s => !api.clipOf(inst.map[s] || s));
  /* 每个动作播 0.25s，看骨骼有没有真的被驱动 */
  let moved = 0, tried = 0;
  const bone = inst.root.getObjectByName('chest') || inst.root.getObjectByName('hips');
  for (const s of SLOTS) {
    const act = api.playClip(inst, s, true, 0, 1);
    if (!act) continue;
    tried++;
    const before = bone.getWorldPosition(new THREE.Vector3());
    act.time = 0; inst.mixer.update(.25);
    inst.root.updateMatrixWorld(true);
    if (before.distanceTo(bone.getWorldPosition(new THREE.Vector3())) > 1e-4) moved++;
    act.stop();
  }
  const line = k.padEnd(6) + ' 网格 ' + solid + '(蒙皮 ' + skinned.length + ') · 描边 ' + outs + ' · 手槽 ' + (inst.hand ? '有' : '无') +
    ' · 可播动作 ' + moved + '/' + tried;
  if (miss.length) bad(k + ' 缺动作槽: ' + miss.join(','));
  else if (moved < tried) bad(k + ' 有 ' + (tried - moved) + ' 个动作播了但骨骼没动');
  else if (!solid || outs !== solid) bad(line + ' ← 描边数量与网格数不符');
  else if (!skinned.length) bad(line + ' ← 没有蒙皮网格');
  else ok(line);
}

console.log('\n== 3. 兵器握进手槽后跟不跟手 ==');
{
  const inst = api.spawnInst('knight', { target: 1.78 });
  const g = api.enemyWeapon('qiang');
  api.handAdd(inst, g, 'shuanqiang');
  const checks = [];
  for (const t of [0, .3, .6, .9, 1.4]) {
    api.playClip(inst, 'slash', true, 0, 1.5);
    inst.mixer.time = 0; for (let i = 0; i < 12; i++) inst.mixer.update(t / 12);
    inst.root.updateMatrixWorld(true);
    const hp = inst.hand.getWorldPosition(new THREE.Vector3());
    const wp = g.getWorldPosition(new THREE.Vector3());
    const axis = new THREE.Vector3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));
    checks.push({ d: hp.distanceTo(wp), y: axis.y });
  }
  const maxd = Math.max(...checks.map(c => c.d));
  console.log('  兵器与手槽的距离: ' + checks.map(c => c.d.toFixed(3)).join(', ') + ' 米（应≈0，说明完全跟手）');
  console.log('  兵器长轴方向: ' + checks.map(c => c.y.toFixed(2)).join(', ') + ' （Y 分量，挥动中应不断变化）');
  if (maxd > 0.05) bad('兵器脱离了手槽（最大偏移 ' + maxd.toFixed(3) + '）');
  else ok('兵器钉在右手上，随动画一起动');
  const bones0 = api.TPL.knight.scene.getObjectByName('hips');
  const bones1 = inst.root.getObjectByName('hips');
  if (bones0 === bones1) bad('SkeletonUtils 没独立出骨架，实例会互相拉扯');
  else ok('每个实例骨架独立（源骨骼 ≠ 克隆骨骼）');
}

console.log('\n== 4. 敌兵器种齐不齐 ==');
for (const kind of Object.keys(ETYPES)) {
  const tp = ETYPES[kind];
  const inst = api.spawnInst(tp.tpl, { target: tp.h, map: { death: ['Death_C_Skeletons'], idle: ['Idle_Combat', 'Idle'], atk: tp.atk } });
  const w = api.enemyWeapon(kind);
  const a = api.playClip(inst, 'atk', true, 0, 1);
  if (!inst.hand || !a) bad(kind + ' 缺手槽或攻击动作');
  else ok(kind.padEnd(6) + ' → ' + tp.tpl + ' · 攻击动作 ' + api.clipOf(inst.map.atk) + ' ' + CLIPDUR(a) + 's · 加速倍率 ' +
    api.playDur(inst, 'atk', tp.wd + .22, 0)?.timeScale?.toFixed(2));
}
function CLIPDUR(a) { return a.getClip().duration.toFixed(2); }

console.log('\n' + (fail ? '✗ 共 ' + fail + ' 项不合格' : '✓ 全部通过'));
process.exit(fail ? 1 : 0);
