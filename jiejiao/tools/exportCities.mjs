// Run from Jiejiao: node tools/exportCities.mjs [wh bj …]
// Set BLENDER_BIN for a non-default install. Each export uses the current game's
// city selector, model loader, countdown camera, environment and track geometry.
import {chromium} from 'playwright';
import {build} from 'esbuild';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {mkdtempSync,writeFileSync,existsSync,unlinkSync,rmdirSync,mkdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {cities} from '../src/cities.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const blender=process.env.BLENDER_BIN||(process.platform==='win32'?'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe':'blender');
const args=[...new Set(process.argv.slice(2))];
const ids=args.length?args:cities.map(c=>c.id);
if(ids.some(id=>!cities.some(c=>c.id===id)))throw Error('Choose a city id from '+cities.map(c=>c.id).join(', '));
const dest=join(root,'models','tracks');
mkdirSync(dest,{recursive:true});
const importer=join(root,'models','cities','circuits.py');
const lib=await build({stdin:{contents:"import * as THREE from 'three';import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';window.EX={THREE,GLTFExporter}",resolveDir:root},write:false,bundle:true,minify:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']});
const scratch=mkdtempSync(join(tmpdir(),'jiejiao-grid-'));
const files=['scene.glb','sky.png','scene.json'].map(n=>join(scratch,n));
async function capture(id){
 const {THREE:T,GLTFExporter}=window.EX,d=window.debugRace,v=d.view;
 v.ren.setAnimationLoop(null);
 d.visit(id);d.select(0,false);d.start();v.t=0;v.draw(d.game,.01,'countdown');
 const city=d.track.city;
 if(city.id!==id||d.game.p.car.id!==id||d.game.dir!==1)throw Error('wrong grid '+id);
 const scene=new T.Scene(),cache=new Map();
 function pbr(m){
  if(m.isMeshStandardMaterial)return m;
  if(!cache.has(m))cache.set(m,new T.MeshStandardMaterial({
   color:m.color,map:m.map,vertexColors:m.vertexColors,side:m.side,
   roughness:.82,alphaTest:m.alphaTest,
  }));
  return cache.get(m);
 }
 function group(name){
  const g=new T.Group();g.name=name;scene.add(g);return g;
 }
 function add(obj,parent,tag,visible=false){
  obj.updateWorldMatrix(true,true);
  const temp=new T.Matrix4();
  obj[visible?'traverseVisible':'traverse'](o=>{
   // Traverse all city blocks despite camera culling. Per-mesh visibility still
   // applies to the coastal water plane. Omit contact decals and gameplay FX.
   if(!o.isMesh||!o.visible||o.material.transparent||!o.geometry.attributes.position)return;
   const n=o.isInstancedMesh?o.count:1;
   for(let i=0;i<n;i++){
    const child=new T.Mesh(o.geometry,pbr(o.material));
    child.name=o.name||tag||parent.name;
    temp.identity();
    if(o.isInstancedMesh)o.getMatrixAt(i,temp);
    temp.premultiply(o.matrixWorld);
    temp.decompose(child.position,child.quaternion,child.scale);
    parent.add(child);
   }
  });
 }
 const road=group('Course'),terrain=group('Terrain'),citySet=group('City'),street=group('Street');
 let groupIndex=0;
 for(const o of v.static.root.children){
  if(!o.isMesh){add(o,groupIndex++?street:citySet);continue}
  if(o.geometry.type==='PlaneGeometry'){
   add(o,terrain,o.geometry.parameters.width===300?'Water':'Ground');
  }else{
   const tag=!road.children.length?'Asphalt':o.material.map?.image?.height===96?'Finish':'Lane';
   add(o,road,tag);
  }
 }
 const water=terrain.children.some(o=>o.name==='Water');
 const surface=road.children[0];
 if(!surface||!terrain.children.length||!citySet.children.length||!street.children.length)throw Error('Missing scene group');
 const bonuses=group('Bonuses');
 for(const c of v.crates)add(c.g,bonuses,c.slot.local?'LocalBox':'Box');
 for(const r of v.roads)add(r,bonuses,'Pad');
 const obstacles=group('Hazards'),hazards=[];
 v.melons.forEach((o,i)=>{
  const m=d.game.melons[i],x=6.37*Math.sin((i+1)*2.31+city.index),p=d.frame(m.d,x,1);
  o.position.set(p.x,p.y,p.z);o.rotation.set(p.grade,p.yaw,0,'YXZ');
  o.children[0].position.y=1;o.children[0].rotation.set(Math.PI/2,0,-x/.94,'ZXY');
  add(o,obstacles,'Obstacle_'+i);hazards.push([p.x,p.y,p.z]);
 });
 const racers=v.drivers.map((r,i)=>{
  const car=d.game.entries[i].car;
  const g=group('Racer_'+car.id);add(r.body,g,'',true);
  const b=new T.Box3().setFromObject(g);
  return {id:car.id,title:car.name,position:r.g.position.toArray(),size:b.getSize(new T.Vector3()).toArray(),wheels:r.wheels.length};
 });
 const cam=v.cam,sun=v.light.sun;
 const meta={id,title:city.title,name:city.name,length:d.L,maxGrade:Math.max(...city.hills.map(h=>h[2])),
  water,obstacle:city.prop,hazards,racers,eye:cam.position.toArray(),dir:cam.getWorldDirection(new T.Vector3()).toArray(),fov:cam.fov,
  sky:v.scene.backgroundIntensity,sun:sun.position.clone().sub(sun.target.position).toArray(),color:sun.color.toArray(),
  tint:surface.material.color.toArray(),boxes:v.crates.length,pads:v.roads.length};
 const sky=v.scene.background.image.toDataURL('image/png').split(',')[1];
 const out=await new GLTFExporter().parseAsync(scene,{binary:true,trs:true});
 const a=new Uint8Array(out),str=[];
 for(let i=0;i<a.length;i+=24576)str.push(btoa(String.fromCharCode(...a.subarray(i,i+24576))));
 return {sky,meta,bin:str.join('')};
}
try{
 const page=await browser.newPage({viewport:{width:800,height:450}});
 page.on('pageerror',e=>console.error('game',e.message));
 await page.goto(pathToFileURL(join(root,'index.html')).href+'#check');
 await page.waitForFunction(()=>window.debugRace?.mode==='menu',null,{timeout:90000});
 await page.addScriptTag({content:lib.outputFiles[0].text});
 for(const id of ids){
  const {bin,sky,meta}=await page.evaluate(capture,id);
  if(meta.water!==['wh','sh','cq','gz','hz','sy'].includes(id))throw Error('Water mismatch '+id);
  const destPath=join(dest,meta.name+'·'+meta.title+'.blend');
  writeFileSync(files[0],Buffer.from(bin,'base64'));
  writeFileSync(files[1],Buffer.from(sky,'base64'));
  writeFileSync(files[2],JSON.stringify(meta));
  const result=spawnSync(blender,['-b','--factory-startup','-t','4','--python-exit-code','1','-P',importer,'--',scratch,destPath],
   {cwd:root,windowsHide:true,encoding:'utf8',maxBuffer:16*1024*1024,env:{...process.env,PYTHONUTF8:'1'}});
  if(result.error)throw result.error;
  const stats=result.stdout.split(/\r?\n/).find(l=>l.startsWith('CIRCUIT '));
  if(result.status||!stats||!existsSync(destPath))throw Error(id+' Blender failed\n'+result.stdout.slice(-1800)+'\n'+result.stderr.slice(-1800));
  console.log(stats,statSync(destPath).size,'bytes');
 }
}finally{
 await browser.close();
 for(const path of files)if(existsSync(path))unlinkSync(path);
 rmdirSync(scratch);
}
