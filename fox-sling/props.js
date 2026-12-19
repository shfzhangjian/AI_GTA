import * as T from 'three'
import {ball,box,group,mesh} from './island.js'
let textures=new Map(),blocks=new Map()
function face(kind,len){
 let key=kind+len
 if(textures.has(key))return textures.get(key)
 let canvas=document.createElement('canvas'),w=canvas.width=Math.round(112*len),h=canvas.height=112
 let c=canvas.getContext('2d'),ice=kind==='ice',wood=kind==='wood',tnt=kind==='tnt'
 let colors=ice?['#edffff','#87f6ff','#22b4ed']:wood?['#ffe084','#fda13e','#d36521']:tnt?['#ff8758','#f33028','#b31328']:['#dbe5ed','#a1b4c4','#677c90']
 let g=c.createLinearGradient(0,0,0,h);colors.forEach((v,i)=>g.addColorStop(i/2,v))
 c.fillStyle=g;c.fillRect(0,0,w,h)
 function line(d,col,s){c.strokeStyle=col;c.lineWidth=s;c.stroke(new Path2D(d))}
 if(wood){
  for(let i=0;i<8;i++){
   let y=i*13+6
   line('M0 '+y+' q'+w*.14+' '+(10*Math.sin(i))+' '+w*.29+' 0 t'+w*.34+' 0 t'+w*.37+' 1',i%2?'#aa481d59':'#ffdc7f80',3+i%4)
  }
  for(let x=w*.31;x<w-67;x+=370){
   c.fillStyle='#ba551b88';c.beginPath();c.ellipse(x,46,26,9,-.05,0,7);c.fill()
   c.strokeStyle='#cc6724';c.lineWidth=3;c.beginPath();c.ellipse(x,46,39,14,-.05,0,7);c.stroke()
  }
 }else if(ice){
  for(let x=72;x<w+75;x+=183){
   line('M'+x+' 0l-83 112m113 -112l-83 112','#ffffffaa',12)
   line('M'+(x+72)+' 0l-83 112','#ffffff77',39)
  }
 }else if(tnt){
  for(let i=0;i<w;i+=27)line('M'+i+' 0v112','#9f151b77',3)
  c.fillStyle='#fff3bd';c.fillRect(3,30,w-6,52)
  c.font='1000 44px Arial';c.textAlign='center';c.fillStyle='#992026';c.fillText('TNT',w/2,72)
 }else{
  line('M80 0L60 29L85 41L81 57M64 29L42 28M'+(w-93)+' 112l32 -20 -12 -14','#617b8e',4)
 }
 c.lineJoin='round';c.strokeStyle=ice?'#0476ae':wood?'#91401b':tnt?'#932217':'#445169';c.lineWidth=8;c.strokeRect(2,2,w-4,108)
 c.strokeStyle=ice?'#e6ffff':'#ffffcf96';c.lineWidth=5;c.strokeRect(10,10,w-20,92)
 if(!ice)for(let x of [28,w-28])for(let y of tnt?[19,94]:[56]){
  for(let [color,dy,r] of [['#fff0a9',2,10],['#542f26',-1,10],['#899aa2',-3,7],['#fffdeb',-6,4]]){
   c.fillStyle=color;c.beginPath();c.arc(x,y+dy,tnt?r*.58:r,0,7);c.fill()
  }
 }
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const m=new T.MeshLambertMaterial({map:tex})
 textures.set(key,m);return m
}
export function block(k,w,h){
 const key=[k,w,h].join()
 if(!blocks.has(key)){
  let root=new T.Group(),p=group(root)
  if(h>w)p.rotation.z=Math.PI/2
  let a=Math.max(w,h),b=Math.min(w,h),d=k==='tnt'?1.08:.89
  box(p,({wood:'#be5b1b',ice:'#009ad4',stone:'#60718a',tnt:'#bd2124'})[k],0,0,0,a,b,d,.041)
  let material=face(k,a/b)
  for(let i of [-1,1]){
   let m=mesh(p,new T.PlaneGeometry(a-.025,b-.023),material,0,0,i*(d/2+.002));if(i<0)m.rotation.y=Math.PI
  }
  box(p,({wood:'#ffc563',ice:'#80f4ff',stone:'#a3b3c7',tnt:'#ff4435'})[k],0,b/2-.014,0,a-.082,.036,d-.08,.011)
  blocks.set(key,root)
 }
 return blocks.get(key).clone()
}
export function particleBatch(parent,size){
 const obj=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),size)
 obj.frustumCulled=false;obj.count=0;parent.add(obj)
 let dummy=new T.Object3D(),parts=[]
 return {
  burst(pos,kind,count){
   let palette=({imp:[0xd371ff,0x8124f2,0xffdf21],ice:[0xc1ffff,0x3fdfff],wood:[0xe47720,0xffce53],stone:[0x9cacc8,0x687e94],tnt:[0xff4022,0xffef81,0xff961c],fox:[0xff8531,0xffffff]})[kind]
   for(let i=0;i<count;i++){
    const rnd=Math.random,k=kind==='tnt'?2:1
    parts.push({p:pos.clone(),v:new T.Vector3((rnd()-.5)*10*k,rnd()*8*k-1,(rnd()-.5)*5),t:0,l:.35+rnd()*.5,s:.06+rnd()*.16,c:new T.Color(palette[i%palette.length])})
   }
   if(parts.length>size)parts.splice(0,parts.length-size)
  },
  update(dt){
   if(!parts.length&&!obj.count)return
   parts=parts.filter(p=>p.t<p.l)
   obj.count=parts.length
   parts.forEach(({p,v,t,l,s,c},i)=>{
    parts[i].t+=dt;v.y-=18*dt;p.addScaledVector(v,dt);dummy.position.copy(p)
    dummy.rotation.set(i+t*7,t*9,i+t*5);dummy.scale.set(1,.56,.5).multiplyScalar(s*(1-t/l))
    dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix);obj.setColorAt(i,c)
   })
   obj.instanceMatrix.needsUpdate=true;if(obj.instanceColor)obj.instanceColor.needsUpdate=true
  },
  reset(){parts=[];obj.count=0}
 }
}
