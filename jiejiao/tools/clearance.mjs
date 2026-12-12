// Check solid boxes along the route, including instanced architecture.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {cities} from '../src/cities.js'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
let bad=[]
try{
 const p=await browser.newPage({viewport:{width:900,height:500}})
 p.on('pageerror',e=>bad.push(e.message))
 await p.goto(pathToFileURL('index.html').href+'#check')
 await p.waitForFunction(()=>window.debugRace?.mode==='menu')
 for (let c of cities){
  const res=await p.evaluate(id=>{
   const d=window.debugRace,v=d.view
   v.ren.setAnimationLoop(null); d.visit(id);d.start();let g=d.game
   // Two distinct trap pools must also work in a single frame.
   if(id==='hrb'){
    g.traps.push(...[true,true,false,true,false].map((ice,i)=>({by:g.p,d:-6*i,x:i,ice,ttl:2})))
    v.draw(g,.01,'race');v.draw(g,.01,'race')
    if(v.traps.filter(Boolean).length!==2||v.icePatches.filter(Boolean).length!==3)throw Error('trap pool')
   }
   g.p.item=id;g.use();g.step(.01,{gas:true,steer:0});v.draw(g,.01,'race');d.hud(.01)
   if(g.p.specials!==1)throw Error('special failed')
   const bins=new Map(), obstacles=[],key=(x,z)=>Math.floor(x/10)*1e5+Math.floor(z/10)
   for(let s=0;s<d.L;s+=.9)for(let x of [0,-3.5,3.5,-5.4,5.4,-6.9,6.9]){
    const p=d.frame(s,x),k=key(p.x,p.z)
    if(!bins.has(k))bins.set(k,[])
    bins.get(k).push({...p,at:Math.round(s/d.L*1000),lane:x})
   }
   const root=v.static.root,m=root.matrix.clone(),inv=m.clone(),temp=root.position.clone()
   root.updateMatrixWorld(true)
   let boxes=0
   root.traverse(o=>{
    if(!o.isMesh||o.geometry.type!=='BoxGeometry')return
    const geom=o.geometry
    if(!geom.boundingBox)geom.computeBoundingBox()
    let num=o.isInstancedMesh?o.count:1
    for(let i=0;i<num;i++){
     boxes++
     if(o.isInstancedMesh){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)}else m.copy(o.matrixWorld)
     const b=geom.boundingBox.clone().applyMatrix4(m)
     if(b.max.y<.33||b.min.y>26)continue
     inv.copy(m).invert()
     check:for(let xx=Math.floor(b.min.x/10);xx<=Math.floor(b.max.x/10);xx++)for(let zz=Math.floor(b.min.z/10);zz<=Math.floor(b.max.z/10);zz++){
      let pts=bins.get(xx*1e5+zz);if(!pts)continue
      for(let p of pts){
       if(p.x<b.min.x||p.x>b.max.x||p.z<b.min.z||p.z>b.max.z||p.y+.35>b.max.y||p.y+2.6<b.min.y) continue
       for(let h of [.35,.99,1.78,2.6])if(geom.boundingBox.containsPoint(temp.set(p.x,p.y+h,p.z).applyMatrix4(inv))){
        obstacles.push([p.at,p.lane,h,...m.elements.slice(12,15).map(a=>+a.toFixed(1)),o.material.color?.getHexString()])
        break check
       }
      }
     }
    }
   })
   return {boxes,issues:obstacles.length,sample:obstacles.slice(0,7)}
  },c.id)
  console.log(c.id,JSON.stringify(res))
  if(res.issues)bad.push(c.id)
 }
 assert.deepEqual(bad,[])
}finally{await browser.close()}
