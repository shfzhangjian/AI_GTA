import {createPerson} from '../src/people.js'
import { Vector3, Matrix4 } from 'three'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const lows={},maxes={},minima={},mat=new Matrix4(),v=new Vector3(),w=new Vector3()
const ab=new Vector3(),cd=new Vector3(),ac=new Vector3(),clamp=x=>Math.min(1,Math.max(0,x))
function dist(a,b,c,d){
  ab.subVectors(b,a);cd.subVectors(d,c);ac.subVectors(a,c)
  const aa=ab.lengthSq(),bb=ab.dot(cd),cc=cd.lengthSq(),dd=ab.dot(ac),ee=cd.dot(ac)
  const det=aa*cc-bb*bb
  let s=det>1e-11?clamp((bb*ee-cc*dd)/det):0
  const p=cc<1e-11?0:clamp((bb*s+ee)/cc)
  s=aa<1e-11?0:clamp((bb*p-dd)/aa)
  return ac.addScaledVector(ab,s).addScaledVector(cd,-p).length()
}
function floor(mesh,bones,offset,label){
  const {position,skinIndex}=mesh.geometry.attributes
  const xyz=position.array,idx=skinIndex.array
  let last=-1,low=Infinity,x,y,z,h
  for(let i=0,n=0;i<xyz.length;i+=3,n+=4){
    const j=idx[n]
    if(j!==last){
      if(last!==-1)track(bones[last].name,low,label)
      const b=bones[j],a=mat.makeRotationFromQuaternion(b.quaternion).elements
      x=a[1];y=a[5];z=a[9];h=b.position.y+offset
      last=j;low=Infinity
    }
    low=Math.min(low,x*xyz[i]+y*xyz[i+1]+z*xyz[i+2]+h)
  }
  if(last!==-1)track(bones[last].name,low,label)
}
function track(name,low,label){
  if(!(low>=lows[name])){lows[name]=low;minima[name]=label}
}
for(const mode of ['ski','skate'])for(const slot of [0,1,2,3])for(const side of [1,-1]){
  const p=createPerson(slot),a=p.landmarks,ski=mode==='ski',op=ski?.096:0
  const positions=a.map(()=>new Vector3()),d=2.34
  const hip=new Vector3(),clav=new Vector3()
  let minSeat=9
  for(let k=-10;k<=156;k++){
    const age=k/60
    const event={age,duration:d,kind:'rail',side,strength:.98,fall:true}
    p.update(mode,age+1,age<.25?12:0,-side,{impact:event})
    const label=[mode,slot,side,k]
    hip.lerpVectors(a[23],a[24],.5)
    minSeat=Math.min(minSeat,hip.y+op)
    if(k===59){
      for(let j=0;j<2;j++)if(slot===1||((j?1:-1)===side)){
        assert.ok(Math.abs(a[15+j].y+op-.116)<.004,'supporting hand missed its contact')
      }
    }
    if(ski)for(let j=0;j<2;j++){
      const ankle=a[27+j]
      assert.ok(Math.abs(ankle.x-(j?.15:-.15))+Math.abs(ankle.y-.095)+Math.abs(ankle.z)<1e-6,'binding slip')
    }
    clav.lerpVectors(a[11],a[12],.5)
    for(let j=0;j<2;j++)for(let l=0;l<2;l++){
      track('handLeg',dist(a[15+j],a[19+j],a[23+l],a[25+l]),[...label,j,l])
      track('handShin',dist(a[15+j],a[19+j],a[25+l],a[27+l]),[...label,j,l])
      track('cuffLeg',dist(a[13+j],a[15+j],a[23+l],a[25+l]),[...label,j,l])
      track('elbowLeg',dist(a[11+j],a[13+j],a[23+l],a[25+l]),[...label,j,l])
      track('handTorso',dist(a[15+j],a[19+j],hip,clav),[...label,j,l])
      track('kneeTorso',dist(a[25+j],a[25+j],hip,clav),[...label,j,l])
      track('forearmTorso',dist(a[13+j],a[15+j],hip,clav),[...label,j,l])
      if(j!==l){
        track('shinLeg',dist(a[25+j],a[27+j],a[23+l],a[25+l]),[...label,j,l])
        track('shinShin',dist(a[25+j],a[27+j],a[25+l],a[27+l]),[...label,j,l])
      }
    }
    if(process.argv.includes('--quick'))continue
    const gear=p.root.children.find(it=>it.isSkinnedMesh&&it.visible)
    floor(gear,p.bones,op,label)
    floor(p.mesh,p.bones,op,label)
    track('knees',a[25].distanceTo(a[26]),label)
    for(let j=0;j<2;j++){
      for(const [u,l,r] of [[11,13,.274],[13,15,.252],[23,25,.394],[25,27,.391]])assert.ok(Math.abs(a[u+j].distanceTo(a[l+j])-r)<1e-6)
      if(ski){
        const b=p.bones[14+j]
        v.set(0,-1.16,0).applyQuaternion(b.quaternion)
        for(let k=1;k<20;k++){
          w.copy(b.position).addScaledVector(v,k/20)
          for(const i of [0,11,12,23,24,25,26,27,28])track('shaft '+(i===0?'head':i<=12?'shoulder':i<=24?'hip':i<=26?'knee':'boot'),a[i].distanceTo(w),label)
        }
      }
      if(k>-10)for(const h of [0,11,13,15,23,25,27]){
        const n=h===0?0:h+j
        let delta=a[n].distanceTo(positions[n])
        if(!(maxes[h]?.[0]>=delta))maxes[h]=[delta,label]
      }
    }
    a.forEach((pt,i)=>positions[i].copy(pt))
  }
  assert.ok(minSeat<.24&&hip.y>.59)
  // A wrist correction by the scene collision solver must not advance time
  // or dislodge the boots. Lower-impact contacts wobble without a full fall.
  const toe=a[32].clone()
  a[15].x+=.074
  p.resolve()
  assert.ok(a[32].distanceTo(toe)<1e-8&&Math.abs(a[13].distanceTo(a[15])-.252)<1e-7)
  for(let k=0;k<40;k++){
    p.update(mode,4+k/36,4,.35,{impact:{age:k/36,duration:.8,kind:'player',side,strength:.38,fall:false}})
    assert.ok(a[23].y>.48)
  }
  p.dispose()
}
for(const key of Object.keys(lows))console.log(key,Math.round(lows[key]*1000),...minima[key])
console.log('maxes',maxes)
for(const name of Object.keys(lows))assert.ok(lows[name]>-1e-6,name+' below local ground')
for(const name of ['handLeg','handShin','cuffLeg','elbowLeg','shinLeg','shinShin'])assert.ok(lows[name]>.17,name)
for(const [max] of Object.values(maxes))assert.ok(max<.16)
if(process.argv.includes('--inspect')){
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{
    const page=await b.newPage({viewport:{width:1680,height:1350}})
    await page.route('http://qa/**',async route=>{
      const file=new URL(route.request().url()).pathname.slice(1)
      if(!file)return route.fulfill({body:'<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>',contentType:'text/html'})
      return route.fulfill({body:await readFile((file.startsWith('three')?'node_modules/three/build/':'src/')+file),contentType:'text/javascript'})
    })
    await page.goto('http://qa/')
    await page.evaluate(async ()=>{
      const T=await import('three'),{createPerson}=await import('/people.js')
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
      renderer.setSize(1680,1350);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.07
      document.body.style.margin=0;document.body.appendChild(renderer.domElement)
      const scene=new T.Scene(),cam=new T.OrthographicCamera(-8.4,8.4,6.75,-6.75,.1,40)
      scene.background=new T.Color(0x2a4062)
      cam.position.set(0,7.4,16);cam.lookAt(0,6.75,0)
      const sun=new T.DirectionalLight(0xfff2ed,2.19);sun.position.set(3,10,5);scene.add(sun,new T.HemisphereLight(0xbbeeff,0x8997eb,1.91))
      for(let j=0;j<8;j++)for(let i=0;i<7;i++){
        const p=createPerson(j%4,[0xff521e,0x02dded,0xff56a2,0x8fde22][j%4])
        const end=[.11,.192,.266,.393,.56,.719,.86][i],skate=j>3
        for(let k=-10;k<=end*140;k++)p.update(skate?'skate':'ski',k/60+1,k<10?12:1,.69,{impact:{age:k/60,duration:2.34,kind:'rail',side:1,strength:.98,fall:true}})
        p.root.position.set((i-3)*2.4+(skate?-.25:.25),11.96-1.665*j+(skate?0:.096),0)
        p.root.rotation.y=skate?-.61:3.43
        scene.add(p.root)
        if(!i){
          const line=new T.Mesh(new T.BoxGeometry(16.8,.02,.015),new T.MeshBasicMaterial({color:0x9de3ff}))
          line.position.y=11.96-1.665*j
          scene.add(line)
        }
      }
      renderer.render(scene,cam)
    })
    await page.screenshot({path:'qa/pose-falls.jpg',quality:93})
  }finally{await b.close()}
}
