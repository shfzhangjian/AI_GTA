import {createPerson} from '../src/people.js'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const states=[['idle',0,0],['walk',1.45,0],['run',5.3,0],['idle',0,.91],['wave',0,0],['jump',3,0],
 ['ski',19,.86],['skate',0,0],['skate',9,-.6],['tube',15,0],['ride',0,0],['sit',0,0],['aim',0,0],['curl',0,0],['rideWave',0,0],['throw',0,0],['sweep',0,.15],['push',0,.12]]
const actors=Array.from({length:4},(_,i)=>createPerson(i))
function pose(actor,args,k){
 const [m,v,turn]=args,t=k/60
 actor.root.rotation.y=-turn*1.79*t
 actor.root.position.x-=v*Math.sin(actor.root.rotation.y)/60
 actor.root.position.z-=v*Math.cos(actor.root.rotation.y)/60
 actor.update(m,t,v,turn,{activity:m==='ski'?2:0,brake:0,tuck:0,acceleration:k<6?8:0})
}
for(const st of states){
 let closest=9,drift=0
 for(let k=0;k<120;k++){
   for(const p of actors){
     pose(p,st,k)
     assert.ok(p.bones.every(b=>Number.isFinite(b.quaternion.length()+b.position.length())))
     for(let j=0;j<2;j++){
       const a=p.landmarks
       for(const [x,y,len] of [[11,13,.274],[13,15,.252],[23,25,.394],[25,27,.391]])drift=Math.max(drift,Math.abs(a[x+j].distanceTo(a[y+j])-len))
     }
   }
   if(k===0)continue
   for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){
      const delta=actors[a].landmarks.map((pt,i)=>pt.distanceTo(actors[b].landmarks[i]))
      closest=Math.min(closest,Math.max(...delta))
   }
 }
 console.log(st[0],st[1],Math.round(closest*1000)+' mm closest pair peak displacement')
 assert.ok(closest>.01&&drift<1e-7)
}
if(!process.argv.includes('--inspect'))process.exit(0)
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await b.newPage({viewport:{width:1540,height:1410}})
 await page.route('http://qa/**',async route=>{
   const file=new URL(route.request().url()).pathname.slice(1)
   if(!file)return route.fulfill({body:'<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/three.module.js"}}</script>',contentType:'text/html'})
   // Resolve the rig and all of its local dependencies from src, leaving the
   // Three.js build directory exclusively for the renderer's own modules.
   const directory=/^three[.\w-]*\.js$/.test(file)?'node_modules/three/build/':'src/'
   if(!/^[\w-]+(?:\.[\w-]+)*\.js$/.test(file))return route.fulfill({status:404})
   const body=await readFile(directory+file).catch(()=>null)
   return body?route.fulfill({body,contentType:'text/javascript'}):route.fulfill({status:404})
 })
 await page.goto('http://qa/')
 await page.evaluate(async ({states,pose})=>{
   const T=await import('three'),{createPerson}=await import('/people.js')
   const update=new Function('return ('+pose+')')()
   const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
   renderer.setSize(1540,1410);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.07
   document.body.style.margin=0;document.body.appendChild(renderer.domElement)
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-7.7,7.7,7.05,-7.05,.1,40)
   scene.background=new T.Color(0x2a4062)
   cam.position.set(0,7.14,16);cam.lookAt(0,7.05,0)
   const sun=new T.DirectionalLight(0xfff2ed,2.19);sun.position.set(3,10,5);scene.add(sun,new T.HemisphereLight(0xbbeeff,0x8997eb,1.91))
   for(let j=0;j<14;j++)for(let i=0;i<4;i++){
     const p=createPerson(i,[0xff521e,0x02dded,0xff56a2,0x8fde22][i])
     const end=j===5?22:73
     for(let k=0;k<end;k++)update(p,states[j],k)
     p.root.position.set((i-1.5)*1.88+(j>6?3.85:-3.85),12.11-2*(j%7)+(j>=9&&j<=11?.61:0),0)
     p.root.rotation.y=j===2||j===1?2.2:j===6||j===8?3.5:3.14
     scene.add(p.root)
   }
   renderer.render(scene,cam)
   let painted=0
   scene.traverseVisible(o=>{
     if(o.name.startsWith('Portrait ')&&o.material?.map?.image?.width) painted++
   })
   if(painted!==56)throw new Error('Expected 56 visible painted portraits, found '+painted)
 },{states,pose:pose.toString()})
 await page.screenshot({path:'qa/pose-four.jpg',quality:90})
}finally{await b.close()}
