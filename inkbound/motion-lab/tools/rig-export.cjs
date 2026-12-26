const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'),
  fs = require('node:fs');
fs.mkdirSync('work/blend', { recursive: true });
const bundled = require('esbuild').buildSync({
  stdin: {
    contents: `
import * as T from 'three';
import {armor} from './src/automaton.js';
import {rig,apply,run,poseAt,length} from './src/motion.js';
window.bake=()=>{
 const r=rig(),m=armor(r),joints=[],bones=[],meshes=[],frames=[]
 r.pelvis.updateMatrixWorld(true);
 r.pelvis.traverse(b=>{
   if(b.isBone){
    joints.push(b);
    bones.push({name:b.name,parent:b.parent?.name||null,pos:b.position.toArray()});
   }
   if(b.isMesh){
    const mat=b.material,g=b.geometry
    let a=b.parent;while(a&&!a.isBone)a=a.parent;
    if(!a||!b.visible)return
    const x=a.matrixWorld.clone().invert().multiply(b.matrixWorld)
    const pack=arr=>arr?Array.from(arr,n=>+n.toFixed(6)):[]
    const colors=g.attributes.color
    const color=[]
    for(let i=0;i<g.attributes.position.count;i++){
      const c=colors?new T.Color().fromBufferAttribute(colors,i):new T.Color(1,1,1)
      color.push(...c.multiply(mat.color).toArray())
    }
    meshes.push({parts:g.userData.parts||[],name:b.name||mat.name||a.name,parent:a.name,matrix:x.toArray(),position:pack(g.attributes.position.array),normal:pack(g.attributes.normal?.array),uv:pack(g.attributes.uv?.array),uv1:pack(g.attributes.uv1?.array),color:pack(color),index:g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,i)=>i),metalness:mat.metalness??0,roughness:mat.roughness??.55,emissive:mat.emissive?.toArray()||[0,0,0]})
   }
 })
 if(bones.length!==new Set(bones.map(b=>b.name)).size)throw Error('duplicate bone')
 const seq=run(true)
 for(let i=0;i<=length*60;i++){
   const t=i/60,p=poseAt(seq,t)
   apply(r,p);for(const s of ['L','R'])m.setGrip(s,p.grip)
   frames.push({t,bones:Object.fromEntries(joints.map(b=>[b.name,b.quaternion.toArray()])),root:r.pelvis.position.toArray(),theta:p.theta,roll:p.roll,compression:p.compression})
 }
 return JSON.stringify({bones,meshes,frames})
}`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'iife',
}).outputFiles[0].text;
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await b.newPage();
    await page.addScriptTag({ content: bundled });
    const data = await page.evaluate(() => bake());
    const pack = JSON.parse(data);
    fs.writeFileSync('work/blend/rig.json', data);
    console.log(
      pack.bones.length,
      pack.meshes.length,
      pack.meshes.reduce((a, b) => a + b.index.length / 3, 0),
      pack.frames.length,
      data.length,
    );
  } finally {
    await b.close();
  }
})();
