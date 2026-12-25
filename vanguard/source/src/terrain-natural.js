import * as T from 'three'
import {coastDistance,groundHeight,coastZ,mapRandom,HALF_W,HALF_H} from './maps.js'
import {scan} from './terrain-surface.js'

const tau=Math.PI*2
const clamp=x=>Math.max(0,Math.min(1,x))
const color=(hex,m=1)=>new T.Color(hex).multiplyScalar(m).toArray()
function triangles(){
  const verts=[],colors=[]
  return {
    face(a,b,c,ca,cb=ca,cc=ca){
      verts.push(...a,...b,...c)
      colors.push(...ca,...cb,...cc)
    },
    finish(){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      g.computeVertexNormals()
      return g
    }
  }
}

// Triplanar projection lets the granite scan follow the cliff without seams
// or a separate UV unwrap per outcrop. Keep the crown of each bluff grassy.
export function cliffMaterial(){
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.strata=scan('cliff')
    shader.uniforms.strataN=scan('cliffN')
    shader.vertexShader='varying vec3 cliffP,axis;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncliffP=position;axis=normal;')
    shader.fragmentShader='uniform sampler2D strata,strataN;varying vec3 cliffP,axis;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 weights=pow(abs(axis),vec3(5.));
        weights/=max(.0001,dot(weights,vec3(1.)));
        vec3 p=cliffP*.094;
        vec3 rocky=texture2D(strata,p.zy).rgb*weights.x
          +texture2D(strata,p.xz).rgb*weights.y
          +texture2D(strata,p.xy).rgb*weights.z;
        vec3 variation=rocky/vec3(.24,.163,.093);
        float cover=smoothstep(.94,1.32,vColor.g/max(.01,vColor.r));
        float strength=isOrthographic?.72:.89;
        float erosion=texture2D(strata,p.xy*.094+p.z*.044).g;
        diffuseColor.rgb*=clamp(.71+1.94*erosion,.61,1.32);
        diffuseColor.rgb*=mix(vec3(1.),clamp(variation,vec3(.15),vec3(2.08)),strength*(1.-cover*.76));
        float seam=cliffP.y+.27*variation.g;
        float grain=sin(seam*6.7)+.7*sin(seam*13.1);
        diffuseColor.rgb*=1.+.036*grain*(1.-weights.y);
      `)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec2 slopesX=texture2D(strataN,p.zy).rg*2.-1.;
        vec2 slopesY=texture2D(strataN,p.xz).rg*2.-1.;
        vec2 slopesZ=texture2D(strataN,p.xy).rg*2.-1.;
        vec3 rockDip=vec3(0.,slopesX.yx)*weights.x
          +vec3(slopesY.x,0.,slopesY.y)*weights.y+vec3(slopesZ,0.)*weights.z;
        normal=normalize(normal+mat3(viewMatrix)*rockDip*strength*(1.-cover));
      `)
  }
  return mat
}

// A skyline beyond the command boundary. Its inner ledges begin outside the
// walkable rectangle. The seaward face falls to scattered distant islands.
export function mountains(root,map){
  const rand=mapRandom(2764+map.id),desert=map.id===2,dusk=map.id===3
  const N=864,vertices=[],colors=[],indices=[]
  // A chain of foothills, two offset ridges, a saddle and an eroded skyline.
  // Each radial profile curls slightly with elevation to form buttresses.
  const levels=[[1,-.8],[9,3.5],[18,9],[27,7],[34,14],[42,16],[47,11],[59,22],
    [66,27],[75,31],[89,18],[99,24],[112,35],[119,41],[127,49],[134,45],[148,22],
    [154,33],[161,45],[173,52],[178,57],[184,54],[199,20]]
  const low=new T.Color(desert?0x7f4c38:0x263e4b),high=new T.Color(desert?0xc58a51:0x7d8d9c)
  const pale=new T.Color(0xc1d0da)
  for(let i=0;i<N;i++) {
    const a=i*tau/N, co=Math.cos(a),si=Math.sin(a)
    const boundary=1/Math.max(Math.abs(co)/HALF_W,Math.abs(si)/HALF_H)
    for(let j=0;j<levels.length;j++) {
      const [d,h]=levels[j]
      const bend=a+.024*Math.sin(a*15+j*.47)+.035*Math.cos(j*.71)
      const r=boundary+40*(d*(.967+.066*rand())+1.8*Math.sin(16*bend+.78*j))
      const x=co*r,z=si*r
      const sea=clamp((z-coastZ(map,x))/1120)
      const inlet=sea*clamp(.51+.7*Math.cos(a*12)+.42*Math.sin(a*18+.5))
      const ridge=.28*Math.sin(bend*7+.14*j)+.19*Math.cos(a*14+j*.45)
      const crag=.13*Math.cos(bend*29)+.06*Math.sin(bend*84)+.043*Math.sin(a*162+j*.73)
      const crest=1+ridge+crag+.09*(rand()-.5)
      const drainage=Math.max(0,Math.cos(36*bend+.71*Math.sin(13*bend))-.48)
      const y=h*(crest-.16*drainage)*(1-sea*(j<5?.98:.67))-sea*2.5-inlet*20
      const tint=low.clone().lerp(high,clamp(.02+y*.015+crag*.65))
      if(!desert&&j>11)tint.lerp(pale,clamp((y-49+crag*18)/17)*.58)
      vertices.push(x,y*39,z)
      colors.push(...tint.multiplyScalar(.79+rand()*.27).toArray())
      if(j>0){
        const b=i*levels.length+j,c=((i+1)%N)*levels.length+j
        indices.push(b-1,c-1,b, c-1,c,b)
      }
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.crags=scan('cliff')
    shader.uniforms.ridgeSky={value:new T.Color(dusk?0x91839c:desert?0xddbb9b:0x9bb8d1)}
    shader.vertexShader='varying vec3 summit;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nsummit=position;')
    shader.fragmentShader='uniform sampler2D crags;uniform vec3 ridgeSky;varying vec3 summit;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 strata=summit.xz*.0021+summit.y*vec2(.001,.0015);
        float stone=texture2D(crags,strata).g;
        float ravine=texture2D(crags,strata*.29).r;
        diffuseColor.rgb*=clamp(.48+stone*1.43+ravine*.97,.48,1.43);
        float cliff=clamp(1.-abs(dot(normalize(vNormal),viewMatrix[1].xyz)),0.,1.);
        diffuseColor.rgb*=1.-.22*cliff;
      `)
      .replace('#include <fog_fragment>',`
        #ifdef USE_FOG
          float depth=length(vViewPosition);
          float mist=.25*(1.-smoothstep(120.,1080.,summit.y));
          float haze=(.86+mist*.5)*(1.-exp(-depth*depth*.000000011));
          haze=max(haze,.86*mist*4.*smoothstep(1300.,5500.,depth));
          vec3 highAir=mix(ridgeSky,fogColor,smoothstep(6000.,17500.,depth));
          gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(highAir,1.)).rgb,haze);
        #endif
      `)
  }
  const mountain=new T.Mesh(geom,mat)
  mountain.name='Alpine skyline'
  root.add(mountain)
  return mountain
}

// Flat needles are generated once, then folded around each bough. The core
// remains solid so distant mip levels never leave holes in the tree silhouette.
function needles(){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=320;canvas.height=512
  const c=canvas.getContext('2d'),rand=mapRandom(42402)
  c.lineCap='round'
  const stroke=(x,y,u,v,w,shade)=>{
    c.strokeStyle='rgb('+shade+','+shade+','+shade+')'
    c.lineWidth=w
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(u,v)
    c.stroke()
  }
  stroke(160,-10,160,480,9,151)
  for(let layer=0;layer<2;layer++)for(let side of [-1,1]){
    for(let j=0;j<19;j++){
      const y0=j*23.7+rand()*11
      const len=(1-Math.pow(y0/500,1.33))*(.62+.35*rand())
      const x1=160+side*130*len
      const y1=y0+31+len*(66+rand()*54)
      const lum=126+layer*38+rand()*28+29*y0/460
      stroke(160,y0,x1,y1,6,lum-30)
      for(let i=0;i<23;i++){
        const t=rand(),x=160+(x1-160)*t,y=y0+(y1-y0)*t
        const theta=rand()*2.44-.42,d=6+rand()*25*(1-.49*t)
        stroke(x,y,x+Math.cos(theta)*d*side,y+Math.sin(theta)*d,2.4+rand()*2.7,lum+rand()*46)
      }
    }
  }
  c.fillStyle='#fff';c.fillRect(0,0,16,16)
  const texture=new T.CanvasTexture(canvas)
  texture.anisotropy=2
  return texture
}

function pine(detail){
  const mesh=triangles(),rand=mapRandom(detail?728:171)
  const full=detail?9:6
  for(let i=0;i<full;i++) {
    const a=i*tau/full,b=(i+1)*tau/full
    const wood=color(0x74472c,.48+.5*rand())
    const p=[.14*Math.cos(a),-.04,.14*Math.sin(a)]
    const q=[.14*Math.cos(b),-.04,.14*Math.sin(b)]
    const r=[.074*Math.cos(a),.7,.074*Math.sin(a)]
    const s=[.074*Math.cos(b),.7,.074*Math.sin(b)]
    mesh.face(p,r,q,wood);mesh.face(q,r,s,wood)
  }
  const steps=detail?8:4
  for(let k=0;k<steps;k++){
    const frac=k/(steps-1)
    const width=(1-frac*.68)*(k===0?.87:1)
    const low=.13+.587*frac
    const height=detail?.27:.39
    const rim=[],n=detail?16:9,rot=k*.72
    for(let i=0;i<n;i++){
      const a=rot+tau*(i+.14*(rand()-.5))/n
      const reach=detail?(i%2===0?.39:.67):.93
      const r=width*(reach+.24*(rand()-.5))
      rim.push([Math.cos(a)*r,low+.053*(1-reach)+.042*(rand()-.5),Math.sin(a)*r])
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n,a=rim[i],b=rim[j]
      const peak=[0,k===steps-1?1:low+height,0]
      const hue=i%2?0x3d6b2e:0x35602f
      const intensity=(.55+.68*frac)*(.83+.43*rand())
      const tint=color(hue,intensity)
      const back=color(hue,intensity*.49)
      mesh.face(a,peak,b,tint,color(hue,intensity*.86),tint)
      mesh.face(a,b,[0,low+.075,0],back)
    }
  }
  const geometry=mesh.finish()
  if(!detail)return geometry
  const p=Array.from(geometry.attributes.position.array),c=Array.from(geometry.attributes.color.array)
  const uv=[]
  for(let i=0;i<p.length/3;i++)uv.push(.02,.98)
  for(let level=0;level<9;level++){
    const k=level/8,n=level<7?10:8
    for(let i=0;i<n;i++){
      const a=level*.37+i*tau/n
      const dx=Math.cos(a),dz=Math.sin(a)
      const len=(1-.72*k)*(.99+.28*rand())
      const span=.52*len
      const y=.12+.675*k+rand()*.041
      const h=.196+rand()*.082-.095*k
      const tint=color(0x57923e,(.57+.74*k)*(.7+.47*rand()))
      const r=(u,v)=>{
        const side=(u-.5)*2
        const out=len*(.085+.915*v-.13*Math.abs(side))
        p.push(dx*out+dz*span*side,Math.min(1.005,y+h*(1-v))-.048*Math.abs(side),dz*out-dx*span*side)
        uv.push(u,.948*(1-v))
        const m=.64+.47*v-.08*Math.abs(side)
        c.push(tint[0]*m,tint[1]*m,tint[2]*m)
      }
      for(let u of [0,.5]){
        r(u,0);r(u,1);r(u+.5,0)
        r(u+.5,0);r(u,1);r(u+.5,1)
      }
    }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.deleteAttribute('normal')
  geometry.computeVertexNormals()
  return geometry
}

// Island trees share the same instanced LOD batches and wind as the pines.
// The trunk extends below its anchor so that it meets sloped ground.
function islandTree(palm,level){
  const g=triangles(),rand=mapRandom(530)
  const trunkTop=palm?.76:.53,lean=palm?.18:0
  if(level){
    const rings=level===2?8:2,sides=level===2?6:4
    const trunk=(t,a)=>{
      const r=(.072-.035*t)*(palm?1:1.52)
      return [lean*t*t+Math.cos(a)*r,(trunkTop+.055)*t-.055,Math.sin(a)*r]
    }
    for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){
      const a=i*tau/sides,b=(i+1)*tau/sides,y=j/rings,k=(j+1)/rings
      const tone=color(palm?0x956d43:0x665438,.68+.48*rand())
      g.face(trunk(y,a),trunk(k,a),trunk(k,b),tone)
      g.face(trunk(y,a),trunk(k,b),trunk(y,b),tone)
    }
  }
  if(palm&&level){
    // Arc each frond over a raised central vein. The near mesh has separate
    // leaflets and the middle-distance silhouette retains the long tips.
    const count=level===2?14:9,steps=level===2?11:3
    for(let n=0;n<count;n++){
      const angle=n*2.39996,dx=Math.cos(angle),dz=Math.sin(angle)
      const open=n/count,reach=.56+.55*open
      const shade=color(0x315726,.7+rand()*.38)
      const lit=color(0x91ad41,.78+rand()*.4)
      const leaf=(t,side)=>{
        const width=(.03+.158*Math.sin(t*Math.PI))*(1-t**12)
        const r=t*reach+Math.abs(side)*width*.54
        return [lean+dx*r+dz*width*side,
          trunkTop+t*(.43-.21*open)-t*t*(.22+.22*open)-Math.abs(side)*width*.23,
          dz*r-dx*width*side]
      }
      for(let j=0;j<steps;j++)for(const side of [-1,1]){
        const t=j/steps,k=(j+1)/steps
        const a=leaf(t,0),b=leaf(k,0),c=leaf(k,side),d=leaf(t+(level===2?.018:0),side)
        g.face(a,b,c,lit,lit,shade)
        g.face(a,c,d,lit,shade,shade)
      }
    }
  }else{
    // A broad layered canopy, simplified to a single cap at long range.
    const lobes=level===2?6:level===1?3:1,segments=level===2?8:5
    for(let l=0;l<lobes;l++){
      const x=l?Math.cos(l*2.4)*.52:0,z=l?Math.sin(l*2.4)*.52:0
      const y=palm?.82:l?.59:.74,r=l?.59:level?.78:1,h=palm?.16:l?.23:.28
      const bottom=[x,y-h*1.04,z],peak=[x+r*.13,y+h,z],band=[],rim=[]
      const dark=color(0x20391c),middle=color(palm?0x4d772d:0x38632a,.75+rand()*.5)
      const cap=color(palm?0x8ca747:0x799047,.7+rand()*.47)
      for(let i=0;i<segments;i++){
        const a=i*tau/segments,k=r*(.86+rand()*.32)
        band.push([x+k*Math.cos(a),y+rand()*.08-.10,z+k*Math.sin(a)])
        if(level){
          const t=k*(.61+rand()*.28)
          rim.push([x+t*Math.cos(a+.3),y+h*(.43+.27*rand()),z+t*Math.sin(a+.3)])
        }
      }
      for(let i=0;i<segments;i++){
        const j=(i+1)%segments,a=band[i],b=band[j]
        if(level){
          g.face(a,rim[i],b,middle,cap,middle)
          g.face(rim[i],rim[j],b,cap,middle,middle)
          g.face(rim[i],peak,rim[j],middle,cap,cap)
        }else g.face(a,peak,b,middle,cap,middle)
        g.face(a,b,bottom,middle,middle,dark)
      }
    }
  }
  return g.finish()
}

export function forest(root,trees,clock,kind='pine') {
  if(!trees.length)return ()=>{}
  const fir=kind==='pine',palm=kind==='palm'
  const close=fir?pine(true):islandTree(palm,2),far=fir?pine(false):islandTree(palm,1)
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:fir?T.FrontSide:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.tick=clock
    shader.vertexShader='uniform float tick;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
        vec2 world=instanceMatrix[3].xz;
        float breeze=sin(tick*1.53+dot(world,vec2(.47,.24)))+.45*sin(tick*2.4+world.x*.75);
        transformed.x+=.046*breeze*max(0.,position.y*position.y);
      `)
  }
  const texture=fir?needles():null
  const branches=new T.MeshLambertMaterial({vertexColors:true,map:texture,side:T.DoubleSide,alphaTest:.32})
  branches.onBeforeCompile=mat.onBeforeCompile
  branches.addEventListener('dispose',()=>texture?.dispose())
  root.userData.treeMaterials=[...(root.userData.treeMaterials||[]),mat,branches]
  // Distant crowns have five or ten faces. Use the full branch mesh only for
  // trees within walking distance. All distances are physical, independent
  // of map area. The small near lists are rebuilt only when crossing a cell.
  const crown=fir?new T.ConeGeometry(1,1,5,1,true).translate(0,.5,0):islandTree(palm,0)
  if(fir){
    const tint=[]
    for(let i=0;i<crown.attributes.position.count;i++){
      const y=crown.attributes.position.getY(i)
      tint.push(.022+.044*y,.058+.117*y,.016+.022*y)
    }
    crown.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  }
  const obj=new T.Object3D(),rand=mapRandom(1067),cells=new Map()
  for(const t of trees){
    const key=Math.floor(t.x/1460)*100+Math.floor(t.z/1460)
    if(!cells.has(key))cells.set(key,[])
    t.angle=tau*rand()
    t.tint=new T.Color(.74+.46*rand(),.78+.38*rand(),.75+.46*rand())
    cells.get(key).push(t)
  }
  const meshes=[]
  function write(mesh,t,i){
    obj.position.set(t.x,t.y,t.z)
    obj.rotation.y=t.angle
    obj.scale.set(t.r,t.h,t.r)
    obj.updateMatrix()
    mesh.setMatrixAt(i,obj.matrix)
    mesh.setColorAt(i,t.tint)
  }
  for(const list of cells.values()){
    const m=new T.InstancedMesh(crown,mat,list.length)
    m.name=fir?'Mountain firs':palm?'Coastal palms':'Island woodland'
    m.receiveShadow=true
    for(let i=0;i<list.length;i++)write(m,list[i],i)
    m.computeBoundingSphere()
    meshes.push({m,list})
    root.add(m)
  }
  const near=new T.InstancedMesh(close,branches,170)
  const mid=new T.InstancedMesh(far,mat,2900)
  for(const m of [near,mid]){
    m.frustumCulled=false;m.count=0;m.castShadow=m.receiveShadow=true
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(m)
  }
  root.userData.forest=[...(root.userData.forest||[]),close,far,crown]
  let last
  return cam=>{
    if(!cam)return
    const fp=cam.isPerspectiveCamera
    const axis=cam.matrixWorld.elements
    const t=fp?0:cam.position.y/Math.max(.01,axis[9])
    const x=cam.position.x-(fir?0:t*axis[8]),z=cam.position.z-t*axis[10]
    const farView=fp?cam.position.y>600:cam.right-cam.left>1900
    const cell=[Math.floor(x/58),Math.floor(z/58),fp,farView,cam.position.y<0].join(',')
    if(cell===last)return
    last=cell
    near.count=mid.count=0
    for(const {m,list} of meshes){
      const {center,radius}=m.boundingSphere
      const d=Math.hypot(center.x-x,center.z-z)-radius
      m.visible=!fp||(cam.position.y>=-.15&&d<(cam.position.y>7?8050:2900))
      if(!m.visible)continue
      if(farView||d>700){
        if(m.count!==list.length){
          for(let i=0;i<list.length;i++)write(m,list[i],i)
          m.count=list.length
          m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
        }
        continue
      }
      let main=0
      for(const t of list){
        const distance=(t.x-x)**2+(t.z-z)**2
        const batch=fp&&distance<135**2&&near.count<170?near:
          distance<560**2&&mid.count<2900?mid:m
        if(batch===m)write(m,t,main++)
        else write(batch,t,batch.count++)
      }
      m.count=main
      m.instanceMatrix.needsUpdate=true
      m.instanceColor.needsUpdate=true
    }
    for(const m of [near,mid]){
      m.visible=m.count>0
      m.instanceMatrix.needsUpdate=true
      if(m.instanceColor)m.instanceColor.needsUpdate=true
    }
  }
}

function tuft(){
  const geom=triangles(), rand=mapRandom(20141)
  for(let j=0;j<12;j++){
    const a=tau*rand(),co=Math.cos(a),si=Math.sin(a),r=rand()*.53
    const w=.021+rand()*.036, h=.37+rand()*.86
    const p=(d,y,k)=>[(r+d)*co+k*w*si,y,(r+d)*si-k*w*co]
    const baseA=p(0,-.05,-1),baseB=p(0,-.05,1)
    const midA=p(.15,.61*h,-.68),midB=p(.15,.61*h,.68)
    const tip=p(.3+rand()*.33,h,0)
    const dark=color(0x474e2a,.85),body=color(0x92a54e,.93),lit=color(0xc5d475)
    geom.face(baseA,midA,baseB,dark,body,dark)
    geom.face(baseB,midA,midB,dark,body,body)
    geom.face(midA,tip,midB,body,lit,body)
  }
  return geom.finish()
}

// An anchored, deterministic patch follows the first-person camera. Rendering
// all individual grass blades across the entire map would waste mobile memory.
export function meadow(root,map,clock,pathAt){
  const dry=map.id===2||!!map.geo?.desert
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.tick=clock
    shader.vertexShader='uniform float tick;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       vec2 p=instanceMatrix[3].xz;
       float range=distance(cameraPosition.xz,p);
       float leaf=max(0.,position.y);
       float gust=.49*sin(dot(p,vec2(.42,-.27))+tick*1.1)+.51*sin(p.y*.9+tick*2.58);
       transformed.x+=leaf*leaf*gust*.33;
       transformed.y*=1.-smoothstep(12.,17.3,range);
      `)
  }
  const grass=new T.InstancedMesh(tuft(),mat,4500)
  grass.name='Meadow undergrowth'
  grass.visible=false
  grass.frustumCulled=false
  grass.instanceMatrix.setUsage(T.DynamicDrawUsage)
  grass.receiveShadow=true
  root.add(grass)
  const obj=new T.Object3D(),tint=new T.Color()
  let lastCell=null
  return cam=>{
    grass.visible=!!cam?.isPerspectiveCamera&&cam.position.y>-.15&&cam.position.y<32+groundHeight(map,cam.position.x,cam.position.z)
    if(!grass.visible)return
    const {x,z}=cam.position
    if(map.geo?coastDistance(map,x,z)>24:z>coastZ(map,x)+24&&z>74){grass.visible=false;return}
    const cx=Math.floor(cam.position.x/6),cz=Math.floor(cam.position.z/6)
    const key=cx*10000+cz
    if(key===lastCell)return
    lastCell=key
    let count=0
    for(let i=cx-3;i<=cx+3;i++)for(let j=cz-3;j<=cz+3;j++) {
      const rand=mapRandom((i+85)*39743+(j+85)*1723)
      for(let n=0;n<(dry?22:113);n++) {
        const x=(i+rand())*6,z=(j+rand())*6
        const seed=rand(),noise=rand(),rot=rand()
        const dist2=(x-(cx+.5)*6)**2+(z-(cz+.5)*6)**2
        if(dist2>441||(map.geo?coastDistance(map,x,z)>-16:z>coastZ(map,x)-(map.id===4?10:map.id===6?4.9:2.9)))continue
        const path=pathAt(x,z)
        if(path>.38||count>=4500)continue
        const wave=.5+.16*(Math.cos(x*1.2)+Math.sin(z*1.36+x*.6)+Math.sin(z*.59))
        if(wave+noise*.6<.53+path*.5)continue
        const h=(.064+.254*seed)*(.56+.74*wave)*(1.-path)
        obj.position.set(x,groundHeight(map,x,z)+.003,z)
        obj.scale.set(h,h,h)
        obj.rotation.y=tau*rot
        obj.updateMatrix()
        grass.setMatrixAt(count,obj.matrix)
        tint.setRGB(dry?1.28:.76+rot*.42,dry?.78:1.,dry?.74:.7+noise*.38)
        grass.setColorAt(count,tint)
        count++
      }
    }
    grass.count=count
    grass.instanceMatrix.needsUpdate=true
    if(grass.instanceColor)grass.instanceColor.needsUpdate=true
  }
}
