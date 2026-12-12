// Capture scene renders in the live engine for the offline city selector.
import {chromium} from 'playwright';
import {cities} from '../src/cities.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
mkdirSync('assets/covers',{recursive:true});mkdirSync('shots/tour',{recursive:true});
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const errors=[];
try{
 const p=await b.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>{console.log(e);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,240))});
 await p.goto(pathToFileURL('dev.html').href+'#check');
 await p.waitForFunction(()=>window.debugRace?.mode==='menu');
 await p.evaluate(()=>window.debugRace.view.ren.setAnimationLoop(null));
 for(const c of cities){
  if(process.argv.length>2&&!process.argv.includes(c.id))continue;
  const info=await p.evaluate(id=>{
   const d=debugRace;d.visit(id);
   const v=d.view,{scene,cam,ren}=v;
   v.resize();v.selectTime=4;v.showroom(.033);
   const garage=ren.domElement.toDataURL('image/jpeg',.91);
   v.play.visible=v.garage.visible=false;
   const [dist,aim,high,az,fov]=({
    wh:[76,20,17,-.69,46],bj:[54,13,10,.72,45],sh:[99,40,28,.8,53],
    cq:[50,15,9,.72,48],cd:[40,10,7,.66,44],gz:[92,39,26,.78,56],
    hrb:[59,18,15,.56,44],xa:[58,15,9,.64,43],hz:[79,25,16,.78,48],sy:[84,28,18,.71,50]
   })[id];
   const pos=id==='wh'?{x:-35,y:0,z:-86}:d.frame(d.L*.067,({bj:37,sh:36,cq:30,cd:27,gz:27,hrb:34,xa:31,hz:36,sy:36})[id]);
   cam.clearViewOffset();cam.position.set(pos.x-dist*az,high,pos.z+dist*Math.sqrt(1-az*az));
   cam.lookAt(pos.x,aim,pos.z);cam.fov=fov;cam.aspect=660/390;cam.updateProjectionMatrix();
   v.static.update(pos);v.light.follow(pos);const fog=scene.fog.density;scene.fog.density=.0028;
   ren.setSize(660,390,false);ren.render(scene,cam);scene.fog.density=fog;
   const cover=ren.domElement.toDataURL('image/jpeg',.92);
   return {cover,garage,calls:ren.info.render.calls,geometries:ren.info.memory.geometries};
  },c.id);
  console.log(c.id,info.calls,info.geometries);
  writeFileSync('assets/covers/'+c.id+'.jpg',Buffer.from(info.cover.split(',')[1],'base64'));
  writeFileSync('shots/tour/'+c.id+'-garage.jpg',Buffer.from(info.garage.split(',')[1],'base64'));
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}
