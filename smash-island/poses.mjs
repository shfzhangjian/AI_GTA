import {profiles} from './profiles.js'
import {setStroke} from './stroke.js'
import {createRig} from './rig.js'
import fs from 'node:fs'
import {footwork} from './steps.js'
const all=[]
for(let id=0;id<profiles.length;id++){
 const rig=createRig(id,1)
 function sample(){return rig.bones.map(b=>b.matrixWorld.toArray().map(x=>+x.toFixed(6)))}
 const skeleton=rig.bones.map(b=>[b.name,rig.bones.indexOf(b.parent)])
 const rest=sample(),clips={}
 for(const [label,x,rawY,serve,kind='flat',volley=false] of [['Signature',-1.3,.94,false,'super'],['Serve',-.77,3.38,true],['Forehand',-1.32,.93],['Backhand',1.25,.96],['WideSave',-2.06,.58],['Sprint',0,0],['SoftBlock',-1.32,.93,false,'soft'],['PowerForehand',-1.32,.93,false,'heavy'],['PowerBackhand',1.25,.96,false,'heavy'],['PowerServe',-.77,3.38,true,'heavy'],['Lob',-1.18,.89,false,'lob'],['Smash',-.88,2.56,false,'heavy'],['Volley',1.06,1.4,false,'flat',true]]){
  const frames=[],y=serve?profiles[id].serve:rawY
  const p={id,x:0,z:0,stride:0,v:0,run:0,hx:0,hz:0,dashAge:2}
  const b={x,y,z:serve?.79:.89}
  const running=label==='Sprint'
  if(!running)p.stroke=setStroke(p,{...b,side:x>0?1:-1,at:0,serve,volley},kind,1)
  for(let k=-18;k<=18;k++){
   if(running){
    p.run=1;p.hx=-1
    for(let u=0;u<4;u++){p.x-=.05;p.stride+=.169;footwork(p,1/120,-6,0)}
   }
   rig.pose(p,b,k/30)
   let pose=sample()
   if(running)for(let m of pose)m[12]-=p.x
   frames.push(pose)
  }
  clips[label]=frames
 }
 all.push({profile:profiles[id],skeleton,rest,clips})
}
fs.writeFileSync('checks/poses.json',JSON.stringify(all))
