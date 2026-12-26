import {chromium} from 'playwright';
import {build} from 'esbuild';
const bundle=(await build({stdin:{contents:`
import {createWheel,createCarousel} from './src/machines.js'
import * as T from 'three';import {createPerson} from './src/people.js';import {createCurling} from './src/curling.js';
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(1000,660);
renderer.toneMapping=T.ACESFilmicToneMapping;
document.body.style.margin=0;
document.body.appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1000/660,.03,1000);
scene.background=new T.Color(0x142347);
scene.add(new T.HemisphereLight(0xe0f3ff,0x634a89,1.7));
const lamp=new T.DirectionalLight(0xfff0d2,2);
lamp.position.set(6,6,3);scene.add(lamp)
const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x8ebfe3}));
floor.rotation.x=-Math.PI/2;scene.add(floor)
const user=createPerson(0,0xfb5739);scene.add(user.root); const rides=[createWheel(),createCarousel()];const game=createCurling(scene);const round=game(0,0xfb5739); let frame=0;
for(const r of rides)scene.add(r.root)
window.show=(i,time)=>{
  rides.forEach((r,j)=>r.root.visible=i===j);
  user.root.visible=time>=0
  if(i===2){
    let s;
    while(frame<=time){s=round.update(1/60,{held:frame<54||(frame>131&&frame<157),press:frame===0,release:frame===54});frame++}
    if(time<0){camera.position.set(-29,15,83);camera.lookAt(-38,0,58)}
    else{
      user.root.position.copy(s.position);
      user.root.rotation.y=s.yaw;user.update(s.mode,time/60,0,0)
      camera.position.copy(s.camera);camera.lookAt(s.target);
    }
    renderer.render(scene,camera);return
  }
  const x=rides[i],t=time===-1?.24:time;
  x.update(t);
  if(time<0) {
    camera.position.set(...(i===0?[21,12,49]:[9,4,17]));
    camera.lookAt(0,(i===0?22:5),0)
  }else{
    const {camera:p,target,position,yaw}=x.ride(0,time,0);user.root.position.copy(position);user.root.rotation.y=yaw;user.update(i?'ride':'sit',time,0,0)
    camera.position.copy(p);
    camera.lookAt(target)
  }
  renderer.render(scene,camera);
}`,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text;
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1000,height:660}});
 page.on('pageerror',err=>console.log(err.message))
 await page.setContent('<!DOCTYPE html><body></body>');
 await page.addScriptTag({content:bundle})
 for(const [i,t] of [[0,-1],[1,-1],[1,4],[0,0],[2,3],[2,145]]){
   await page.evaluate(([n,time])=>window.show(n,time),[i,t])
   await page.screenshot({path:'qa/machine-'+i+'-'+t+'.png'})
 }
}finally{await browser.close()}
