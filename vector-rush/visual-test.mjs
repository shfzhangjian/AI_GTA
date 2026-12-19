import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:960,height:540}})
p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,350))})
await p.goto('http://localhost:8787')
await p.evaluate(async()=>{
 const {course,grid}=await import('/sim.mjs'),{render3D}=await import('/world.mjs')
 document.querySelector('#home').hidden=true
 const c=[0,1,2].map(course)
 const {prepare}=await import('/assets.mjs');await Promise.all([0,1,2].map(prepare))
 window.paint=(idx,s,view)=>{
  let r=grid(['Me'],1)
  r.elapsed=8
  r.players.forEach((p,i)=>{p.s=s+i*10;p.v=115;p.jet=i?.12:1;p.x=i%2?3:-2})
  render3D(document.querySelector('#gl'),c[idx],r,0,view,1)
 }
})
for(const [i,s,v,n] of [[0,580,0,'loop'],[0,1735,0,'canyon'],[1,1400,2,'snow'],[2,220,0,'space'],[0,1200,1,'pilot']]){
 await p.evaluate(([i,s,v])=>window.paint(i,s,v),[i,s,v])
 await p.screenshot({path:n+'.jpg',quality:88})
}
await b.close()
