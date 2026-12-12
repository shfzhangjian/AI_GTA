import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const base=pathToFileURL(process.cwd()+'/src/').href
globalThis.localStorage={getItem(){return null},setItem(){}}
const l=await import(base+'layout.mjs'),{S,switchMap}=await import(base+'store.js'),{makeWalkMap}=await import(base+'walkmap.mjs'),{createRoam}=await import(base+'roam.js')
const size={bunny:.32,chick:.224,sheep:.43,duck:.296}
const vec=()=>({x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});return this}})
for(const key of ['meadow','snow','beach','meadow-free','snow-free','beach-free']){
 switchMap(key)
 const fixed=S.scenery.filter(([k])=>!k.startsWith('flower')&&k!=='grass')
 const map=makeWalkMap(fixed,S.furniture),player=map.nearest(...(l.free?l.theme.freeSpawn:l.theme.spawn))
 const labels=l.pets.map(([k],i)=>k+i)
 const stats=l.pets.map(()=>({first:0,walked:Infinity,range:0,margin:Infinity}))
 const errors=new Map()
 function issue(msg,x,z){
  const q=errors.get(msg)||{n:0,x,z}
  q.n++;errors.set(msg,q)
 }
 for(const seed of [7001,7002,7003,7004]){
  Math.random=l.randgen(seed)
  const animals=l.pets.map(()=>({position:vec(),scale:vec(),rotation:{}})),shadows=l.pets.map(([k])=>k==='duck'?null:{position:vec()})
  const roam=createRoam({animals,shadows})
  roam.reset(map)
  const snap=JSON.stringify(l.pets)
  const previous=roam.positions.map(p=>p.slice())
  const travel=l.pets.map(()=>0),first=l.pets.map(()=>0)
  let t=0
  const dt=seed===7004?.083:1/30
  for(let n=0;t<180;n++){
   t+=dt
   roam.update(dt,t,t*1e3,false,player)
   for(let i=0;i<7;i++){
    const [k,hx,hz,a,s]=l.pets[i],r=size[k],p=animals[i].position
    const [x,z]=roam.positions[i],d=Math.hypot(hx-x,hz-z),shore=Math.abs(l.river(z)-x)-l.width(z)
    if(!Number.isFinite(x+z+p.y)||p.x!==x||p.z!==z)issue(labels[i]+' sync',x,z)
    if(shadows[i]&&(shadows[i].position.x!==x||shadows[i].position.z!==z))issue(labels[i]+' shadow',x,z)
    if(Math.abs(x)>11.49||z< -9||z>9.48)issue(labels[i]+' out',x,z)
    if(d>(k==='duck'?2.84:2.41)+1e-6)issue(labels[i]+' roam',x,z)
    if(k==='duck'){
     if(shore>-.395)issue(labels[i]+' shallow',x,z)
     if(shore>=0)issue(labels[i]+' on land',x,z)
     if(l.bridge){
      const [u,v,a,s]=l.bridge
      if(Math.abs((x-u)*Math.cos(a)-(z-v)*Math.sin(a))<2.21*s&&Math.abs((x-u)*Math.sin(a)+(z-v)*Math.cos(a))<1.16*s)issue(labels[i]+' bridge',x,z)
     }
    }else{
     if(shore<r+.065)issue(labels[i]+' near water',x,z)
     if(shore<0)issue(labels[i]+' submerged',x,z)
     if(!map.valid(x,z))issue(labels[i]+' wall',x,z)
     if(l.plots.some(([u,v])=>Math.abs(u-x)<.88+r*.55&&Math.abs(v-z)<.88+r*.55))issue(labels[i]+' field',x,z)
    }
    for(let j=0;j<i;j++){
     let [u,v]=roam.positions[j]
     if(Math.hypot(x-u,z-v)<r+size[l.pets[j][0]]+.063)issue(labels[i]+' touch '+labels[j],x,z)
    }
    const step=Math.hypot(previous[i][0]-x,previous[i][1]-z)
    if(step>1.43*dt)issue(labels[i]+' speed',x,z)
    travel[i]+=step
    if(!first[i]&&travel[i]>.1)first[i]=t
    previous[i]=[x,z]
    stats[i].range=Math.max(stats[i].range,d)
    stats[i].margin=Math.min(stats[i].margin,k==='duck'?-shore:shore)
   }
  }
  for(let i=0;i<7;i++){
   stats[i].first=Math.max(stats[i].first,first[i])
   stats[i].walked=Math.min(stats[i].walked,travel[i])
   if(!first[i])issue(labels[i]+' still',0,0)
  }
  for(let j=0;j<90;j++){
   t+=dt;roam.update(dt,t,t*1e3,true,player)
   assert.deepEqual(roam.positions,l.pets.map(([,x,z])=>[x,z]))
  }
  assert.equal(snap,JSON.stringify(l.pets))
  for(let j=0;j<420;j++){t+=dt;roam.update(dt,t,t*1e3,false,player)}
  for(let i=0;i<7;i++){
   let [,x,z]=l.pets[i],[a,b]=roam.positions[i]
   if(Math.hypot(x-a,z-b)<1e-5)issue(labels[i]+' frozen after editing',x,z)
  }
 }
 console.log(key,'labels',labels.join(' '));for(let k of ['first','walked','range','margin'])console.log(k,stats.map(s=>s[k].toFixed(2)).join(' '))
 assert.equal(errors.size,0,JSON.stringify(Object.fromEntries(errors)))
}
