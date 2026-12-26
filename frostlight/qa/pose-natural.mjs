import {createPerson} from '../src/people.js'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
let maxStretch=0,maxSlip=0,totalFrames=0,contacts=0,minHeight=2,maxDrop=0,maxLift=0
for(const fps of [24,60,120]){
  for(const [mode,speed,turn] of [['walk',1.41,0],['walk',-2.4,.86],['run',5.3,0],['run',5.9,-1],['idle',0,.83],['wave',0,0],['skate',9,.35],['ski',17,-.63],['ride',0,0],['tube',10,0],['curl',0,0],['sweep',0,.2],['sit',0,0]]){
    const p=createPerson(1),xyz=[null,null]
    let prev
    for(let k=0;k<fps*3;k++){
      const t=k/fps
      p.root.rotation.y-=2.26*turn/fps
      p.root.position.x-=speed*Math.sin(p.root.rotation.y)/fps
      p.root.position.z-=speed*Math.cos(p.root.rotation.y)/fps
      p.update(mode,t,speed,turn)
      totalFrames++
      const a=p.landmarks
      assert.ok(p.bones.every(b=>Number.isFinite(b.quaternion.length()+b.position.length())),mode)
      if(['walk','idle','run'].includes(mode)){
        if(prev)maxDrop=Math.max(maxDrop,Math.abs(a[23].y-prev))
        prev=a[23].y
        minHeight=Math.min(minHeight,a[23].y)
      }
      for(let i=0;i<2;i++){
        for(const [f,s,l] of [[23,25,.394],[25,27,.391],[11,13,.274],[13,15,.252]])maxStretch=Math.max(maxStretch,Math.abs(a[f+i].distanceTo(a[s+i])-l))
        if(['walk','idle','run'].includes(mode)){
          const pt=a[27+i],grounded=Math.abs(pt.y-.095)<.000001
          const x=pt.clone().applyQuaternion(p.root.quaternion).add(p.root.position)
          if(grounded&&xyz[i]&&k>2){contacts++;maxSlip=Math.max(maxSlip,x.distanceTo(xyz[i]))}
          xyz[i]=grounded?x:null
          maxLift=Math.max(maxLift,pt.y-.095)
        }
      }
    }
  }
}
console.log({totalFrames,maxStretch,maxSlip,contacts,minHeight,maxDrop,maxLift})
assert.ok(maxStretch<1e-6)
assert.ok(maxSlip<1e-6&&contacts>2200)
assert.ok(maxDrop<.05&&minHeight>.70)
if(!process.argv.includes('--render'))process.exit(0)
const code=`
 import * as T from 'three'
 import {createPerson} from './src/people.js'
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(1500,1140)
 r.toneMapping=T.ACESFilmicToneMapping
 r.toneMappingExposure=1.09
 document.body.style.margin=0
 document.body.appendChild(r.domElement)
 const scene=new T.Scene()
 scene.background=new T.Color(0x203759)
 const cam=new T.OrthographicCamera(-7.5,7.5,5.7,-5.7,.1,40)
 cam.position.set(0,5.8,14)
 cam.lookAt(0,5.7,0)
 const hemi=new T.HemisphereLight(0xc6ecff,0x7b7bb3,1.85)
 const sun=new T.DirectionalLight(0xffecd7,2.25)
 sun.position.set(5,7,4)
 const rim=new T.DirectionalLight(0x3ad6ff,2.5)
 rim.position.set(-5,4,-3)
 scene.add(hemi,sun,rim)
 const palette=[0xff521e,0x03def6,0xf94ba2,0x9ded38,0xad6aff,0xff9933]
 const poses=[['walk',1.4,.06],['run',5.3,.06],['walk',-2.4,-.12],['skate',9,.3],['jump',0,.12],['wave',0,0]]
 for(let j=0;j<poses.length;j++){
   const [mode,v,u]=poses[j]
   const sidewalk=new T.Mesh(new T.BoxGeometry(15,.011,.1),new T.MeshBasicMaterial({color:0x96aec4}))
   sidewalk.position.set(0,9.49-1.86*j,0)
   scene.add(sidewalk)
   for(let i=0;i<9;i++){
      const p=createPerson(0,palette[j])
      const dt=j===0?.11:j===1?.060:j===2?.076:.110
      const end=j>3?1+i*.1:1.32+dt*i
      for(let k=0;k<=end*120;k++){
        const t=k/120
        p.root.position.z=-v*t
        p.update(j>=4&&t<1||j===4&&t>1.73?'idle':mode,t,v,u)
      }
      p.root.rotation.y=j<3?1.7:j===3?3.4:j===4?2.06:3.3
      p.root.position.set((i-4)*1.65,9.5-1.86*j,0)
      scene.add(p.root)
   }
 }
 r.render(scene,cam)
`
const script=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false})
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await b.newPage({viewport:{width:1500,height:1140}})
 page.on('pageerror',e=>console.error(e.message))
 await page.addScriptTag({content:script.outputFiles[0].text})
 await page.screenshot({path:'qa/pose-sequence.jpg',quality:90})
}finally{await b.close()}
