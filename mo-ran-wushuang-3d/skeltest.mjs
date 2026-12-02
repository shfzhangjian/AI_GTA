/* 验证 SkeletonUtils.clone + 描边克隆 是否破坏蒙皮绑定 */
import fs from 'fs';
import * as THREE from 'three';
import {GLTFLoader} from './libs/jsm/loaders/GLTFLoader.js';
import * as SKEL from './libs/jsm/utils/SkeletonUtils.js';

globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });

const buf = fs.readFileSync(new URL('./models/RobotExpressive.glb', import.meta.url));
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

new GLTFLoader().parse(ab, '', gltf => {
  const src = gltf.scene;
  let skins = 0;
  src.traverse(o => { if (o.isSkinnedMesh) skins++; });
  console.log('模板原始 skinned 网格:', skins);

  /* 模拟 game 的 toonify：给每个 mesh 加一个 outline 兄弟 */
  const meshes = [];
  src.traverse(o => { if (o.isMesh) meshes.push(o); });
  for (const o of meshes) {
    const out = o.clone();
    out.userData.isOutline = true;
    o.parent.add(out);
  }
  let post = 0;
  src.traverse(o => { if (o.isSkinnedMesh) post++; });
  console.log('加描边后 skinned 网格:', post);

  const clone = SKEL.clone(src);
  function isDesc(node, root) { let p = node; while (p) { if (p === root) return true; p = p.parent; } return false; }
  const rows = [];
  clone.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const skelOK = o.skeleton ? o.skeleton.bones.every(b => isDesc(b, clone)) : false;
    const rbOK = o.rootBone ? isDesc(o.rootBone, clone) : 'none';
    rows.push({ n: o.name || '(unnamed)', out: !!o.userData.isOutline, skelOK, rbOK });
  });
  const bad = rows.filter(r => !r.skelOK || r.rbOK === false);
  console.log('克隆 skinned 网格:', rows.length, '| 绑定异常:', bad.length);
  console.log(rows.slice(0, 8).map(r => `${r.n} outline=${r.out} skel=${r.skelOK} root=${r.rbOK}`).join('\n'));

  /* 再验证：驱动 mixer 0.5s 后，mesh 包围盒是否随骨骼合理运动 */
  const mixer = new THREE.AnimationMixer(clone);
  const idle = gltf.animations.find(a => a.name === 'Idle');
  if (idle) mixer.clipAction(idle).play();
  const bb0 = new THREE.Box3().setFromObject(clone);
  for (let i = 0; i < 30; i++) mixer.update(1 / 60);
  clone.updateMatrixWorld(true);
  const bb1 = new THREE.Box3().setFromObject(clone);
  console.log('包围盒 t=0 :', bb0.min.toArray().map(v => v.toFixed(2)), bb0.max.toArray().map(v => v.toFixed(2)));
  console.log('包围盒 t=0.5:', bb1.min.toArray().map(v => v.toFixed(2)), bb1.max.toArray().map(v => v.toFixed(2)));
  console.log('高度(米):', (bb1.max.y - bb1.min.y).toFixed(2), '宽:', (bb1.max.x - bb1.min.x).toFixed(2));
}, err => { console.error('parse fail', err); process.exit(1); });
