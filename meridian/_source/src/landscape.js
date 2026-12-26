import * as T from 'three'

// The sampled field is the sole surface used both for simulation and scenery.
// Heights are already exaggerated by the field generator for the tabletop view.
const clamp=T.MathUtils.clamp
const wet=k=>k>0&&k<4
const C=x=>new T.Color(x)
const tau=Math.PI*2
const hash=(x,z)=>{
  const v=Math.sin(x*127.1+z*311.7)*43758.5453123
  return v-Math.floor(v)
}
const noise=(x,z)=>Math.sin(.18*x+.12*z)*.38+Math.cos(.31*z-.22*x)*.28+Math.sin(.69*x+.48*z)*.15+Math.sin(x*.84-z*.24)*.11

export function makeLandscape(scene,field,rand=Math.random){
  const elev=(x,z)=>field.height(clamp(x,-72,72),clamp(z,-48,48))
  const type=(x,z)=>field.kind(clamp(x,-72,72),clamp(z,-48,48))
  const {HQ,home}=field
  const lat=Math.abs(field.lat||0),lon=field.lon||0
  const high=field.baseElev>2200
  const cold=lat>58||high, alpine=lat>67||field.baseElev>3200
  const desert=!cold&&((lon>-18&&lon<67&&lat>13&&lat<33)||(lon>64&&lon<98&&lat>35&&lat<46)||
    (lon<-104&&lon>-119&&lat<39&&lat>23)||(lon>116&&lon<143&&field.lat<0&&lat<31))
  const tropical=lat<25&&!desert&&!high
  const palette=desert?[0xc9ab75,0xb18e5f,0xd9c092,0x9b886e,0xd9bd84]:
    alpine?[0x95a6a2,0x758484,0xc5cdc9,0x879095,0xd9dfd9]:
    cold?[0x799079,0x547665,0x96a68d,0x858c84,0xc4ccc3]:
    tropical?[0x75975d,0x417853,0x93ae65,0x777e65,0xb4b877]:
    [0x8e9e65,0x658357,0xa6b575,0x918b78,0xb7bd86]
  const [grass,wood,moss,rock,summit]=palette.map(C)
  const sand=C(0xd4c59b),urban=C(0x939b8c),snow=C(0xf1f2e8),river=C(0x338d9b),lake=C(0x368ca3)
  const boxGeo=new T.BoxGeometry(),pineGeo=new T.ConeGeometry(.5,1,7)
  const ballGeo=new T.DodecahedronGeometry(.5),diskGeo=new T.CylinderGeometry(.5,.5,1,10)
  const groups=new Map(),dummy=new T.Object3D()
  function stamp(shape,x,y,z,w,h,d,color,rot=0,roll=0){
    let list=groups.get(shape)
    if(!list)groups.set(shape,list=[])
    dummy.position.set(x,y,z)
    dummy.scale.set(w,h,d)
    dummy.rotation.set(0,rot,roll,'YXZ')
    dummy.updateMatrix()
    list.push([dummy.matrix.clone(),C(color)])
  }
  const box=(...p)=>stamp(boxGeo,...p)
  const put=(geo,mat,name)=>{
    const mesh=new T.Mesh(geo,mat)
    mesh.name=name
    mesh.receiveShadow=true
    scene.add(mesh)
    return mesh
  }
  // Use 2 subdivisions per terrain sample, and a broad apron behind the playable extents.
  const xs=[-155,...Array.from({length:193},(_,i)=>i*.75-72),155]
  const zs=[-155,...Array.from({length:129},(_,i)=>i*.75-48),155]
  const points=[],tints=[],indices=[],depth=[],waterIndices=[]
  const tint=C(0xffffff)
  // Interpolate the four original corner classifications so that diagonal rivers
  // stay connected between samples, without shifting the underlying navigation.
  function wetFraction(x,z,sea) {
    const a=Math.floor(x/1.5)*1.5,b=Math.floor(z/1.5)*1.5
    const f=(u,v)=>{const k=type(u,v);return +(sea?k===1:k===2||k===3)}
    const u=(x-a)/1.5,v=(z-b)/1.5
    return (1-v)*((1-u)*f(a,b)+u*f(a+1.5,b))+v*((1-u)*f(a,b+1.5)+u*f(a+1.5,b+1.5))
  }
  for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){
    const x=xs[i],z=zs[j],height=elev(x,z),k=type(x,z)
    const local=noise(x,z)
    const gradient=Math.hypot(elev(x+.75,z)-elev(x-.75,z),elev(x,z+.75)-elev(x,z-.75))
    const adjacentSea=type(x-1.4,z)===1||type(x+1.4,z)===1||type(x,z-1.4)===1||type(x,z+1.4)===1
    const isWater=k===1
    // A submerged ocean bed and an interpolated depth channel for shallow coastal water.
    const seaMix=wetFraction(x,z,true)
    const shore=seaMix>.01&&seaMix<.99?Math.min(height,(.5-seaMix)*1.68):height
    points.push(x,shore,z)
    depth.push(shore)
    const freshwater=wetFraction(x,z,false)
    if(freshwater>.45) {
      tint.copy(k===2?lake:river).multiplyScalar(.82+.16*local+hash(x,z)*.23)
    }else{
      tint.copy(grass).lerp(local<0?wood:moss,Math.abs(local))
      if(gradient>.23||height>2)tint.lerp(rock,clamp(.29*gradient+.095*(height-2),0,.84))
      if(height>3.6)tint.lerp(summit,clamp((height-3.6)*.22,0,.84))
      if((cold||field.relief>1400)&&height>4.9)tint.lerp(snow,clamp((height-4.9+local*.42)*.61,0,1))
      if((k===4||field.urban(clamp(x,-72,72),clamp(z,-48,48)))&&height>0)tint.lerp(urban,.64)
      if(isWater||adjacentSea&&height<1.05)tint.lerp(sand,isWater?.95:.62)
      tint.multiplyScalar(.92+.125*hash(x,z))
      if(freshwater>.01)tint.lerp(river,.50)
    }
    tints.push(...tint.toArray())
    if(!i||!j)continue
    const b=j*xs.length+i,a=b-1,d=b-xs.length,c=d-1
    const faces=(i+j)%2?[c,a,d,d,a,b]:[c,a,b,c,b,d]
    indices.push(...faces)
    if(Math.min(depth[a],depth[b],depth[c],depth[d])<0)waterIndices.push(...faces)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  put(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}),'Elevation')
  const clock={value:0}
  if(waterIndices.length){
    const oceanGeo=new T.BufferGeometry()
    const plane=points.slice()
    for(let i=1;i<plane.length;i+=3)plane[i]=.012
    oceanGeo.setAttribute('position',new T.Float32BufferAttribute(plane,3))
    oceanGeo.setAttribute('depthVal',new T.Float32BufferAttribute(depth,1))
    oceanGeo.setIndex(waterIndices)
    const mat=new T.ShaderMaterial({
      uniforms:{t:clock},
      vertexShader:`
        varying vec2 p;varying float h;attribute float depthVal;
        void main(){
          p=position.xz; h=-depthVal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float t;varying vec2 p;varying float h;
        float w(vec2 q){
          return sin(q.x*1.26+q.y*3.34+t*.82+sin(.75*q.x+t*.23)*1.8)+
                 .65*sin(q.y*6.87-q.x*1.35-t*.61)+.38*sin(q.y*12.73+q.x*1.9+t*1.1);
        }
        void main(){
          float f=w(p);
          float fleck=sin(.18*p.x+.31*p.y+t*.1)*.044+cos(.39*p.y-t*.11)*.027;
          vec3 water=mix(vec3(.16,.56,.59),vec3(.047,.29,.43),smoothstep(-.18,1.65,h));
          water+=vec3(.12,.25,.28)*(fleck*2.2+f*.074);
          water+=vec3(.43,.68,.74)*smoothstep(1.54,2.06,f)*(.59+.35*cos(.22*p.x+.28*p.y+t*.3));
          water+=vec3(.14,.19,.17)*(1.-smoothstep(0.,.24,h+.038*f));
          gl_FragColor=vec4(water,1.);
        }`
    })
    put(oceanGeo,mat,'Sea and tidal shallows')
  }

  // Painted surfaces are subdivided and draped over the same elevation field as the road network.
  const paint=[],paintColors=[]
  const triangle=(a,b,c,col)=>{
    paint.push(...a,...b,...c)
    const color=C(col)
    for(let n=0;n<3;n++)paintColors.push(...color.toArray())
  }
  function quad(a,b,c,d,color){
    triangle(a,b,c,color)
    triangle(c,b,d,color)
  }
  const roads=(field.roads||[]).filter(r=>r.length>1)
  // Extra service lanes connect nearby route ends only on uninterrupted open ground.
  const lanes=[],laneKeys=new Set()
  const key=(x,z)=>Math.round(x/1.5)+97*Math.round(z/1.5)
  const onRoad=(x,z)=>field.road(x,z)||laneKeys.has(key(x,z))
  const nearRoad=(x,z,r=1.9)=>onRoad(x,z)||onRoad(x-r,z)||onRoad(x+r,z)||onRoad(x,z-r)||onRoad(x,z+r)
  for(let i=1;i<roads.length;i++)for(const end of [0,-1]){
    const from=roads[0].at(end),to=roads[i].at(end)
    const n=Math.ceil(Math.hypot(from.x-to.x,from.z-to.z)/1.3)
    if(n<3||n>24)continue
    const line=Array.from({length:n+1},(_,j)=>({x:T.MathUtils.lerp(from.x,to.x,j/n),z:T.MathUtils.lerp(from.z,to.z,j/n)}))
    if(line.some(({x,z})=>wet(type(x,z))||field.walk&&!field.walk(x,z)))continue
    for(const p of line)for(const dx of [-1,0,1])for(const dz of [-1,0,1])laneKeys.add(key(p.x+dx*1.5,p.z+dz*1.5))
    lanes.push(line)
  }
  const baseArea=(x,z)=>Math.min(Math.hypot(x-HQ.x,z-HQ.z),Math.hypot(x-home.x,z-home.z))<7.2
  const open=(x,z,r=1.75)=>!wet(type(x,z))&&elev(x,z)>.14&&!nearRoad(x,z,r)&&!baseArea(x,z)
  function ribbon(path){
    if(path.length<2)return
    const smooth=path.map((p,i)=>{
      if(i===0||i===path.length-1||wet(type(p.x,p.z)))return p
      const x=p.x*.54+.23*(path[i-1].x+path[i+1].x)
      const z=p.z*.54+.23*(path[i-1].z+path[i+1].z)
      return wet(type(x,z))?p:{x,z}
    })
    const lane=smooth.map((p,i)=>{
      const prev=smooth[Math.max(0,i-1)],next=smooth[Math.min(i+1,path.length-1)]
      const length=Math.max(.01,Math.hypot(next.x-prev.x,next.z-prev.z))
      return {...p,nx:(next.z-prev.z)/length,nz:(prev.x-next.x)/length,bridge:wet(type(p.x,p.z))}
    })
    for(let i=0;i<lane.length-1;i++){
      const p=lane[i],q=lane[i+1],bridge=p.bridge||q.bridge
      const point=(u,offset,lift=0)=>{
        const x=T.MathUtils.lerp(p.x+offset*p.nx,q.x+offset*q.nx,u)
        const z=T.MathUtils.lerp(p.z+offset*p.nz,q.z+offset*q.nz,u)
        const mid=elev(T.MathUtils.lerp(p.x,q.x,u),T.MathUtils.lerp(p.z,q.z,u))
        const h=Math.max(.14,elev(x,z),bridge?mid:.14)
        return [x,h+.081+lift,z]
      }
      const strip=(u,v,left,right,color,y=0)=>quad(point(u,left,y),point(u,right,y),point(v,left,y),point(v,right,y),color)
      for(let u=0;u<1;u+=.5){
        for(let j=-2;j<2;j++)strip(u,u+.5,j*.66,(j+1)*.66,bridge?0x485761:0x565e5c)
        for(const s of [-1,1]){
          strip(u,u+.5,1.32*s,1.5*s,bridge?0xa9b6b3:0xa9a38a)
          strip(u,u+.5,1.12*s,1.17*s,0xe0dcc0,.018)
        }
      }
      strip(.11,.61,-.043,.043,0xf4d68b,.027)
      if(!bridge)continue
      for(const s of [-1,1]){
        const a=point(0,s*1.41),b=point(1,s*1.41)
        const span=Math.hypot(b[0]-a[0],b[2]-a[2])
        const angle=Math.atan2(a[2]-b[2],b[0]-a[0])
        const rise=Math.atan2(b[1]-a[1],span)
        const length=Math.max(.1,Math.hypot(span,b[1]-a[1]))
        for(const h of [-.116,.268]){
          box((a[0]+b[0])*.5,(a[1]+b[1])*.5+h,(a[2]+b[2])*.5,length,h<0?.254:.072,.149,h<0?0x687779:0xcad0c8,angle,rise)
        }
        const end=p.bridge!==q.bridge
        const post=end&&!q.bridge?b:a
        const wh=end?.29:.14
        box(post[0],post[1]+.18,post[2],wh,end?.67:.35,wh,0x495356)
        if(end)box(post[0],post[1]+.46,post[2],.31,.14,.31,0xe7b457)
        if(i%3===0)box(a[0],a[1]-.63,a[2],.41,1.21,.36,0x737d76)
      }
    }
  }
  lanes.forEach(ribbon)
  roads.forEach(ribbon)
  for(const path of roads)for(const p of [path[0],path.at(-1)]){
    const y=elev(p.x,p.z)
    if(wet(type(p.x,p.z)))continue
    stamp(diskGeo,p.x,y-.077,p.z,3.26,.34,3.26,0x596462)
    stamp(diskGeo,p.x,y+.126,p.z,.91,.08,.91,0xc6be98)
    stamp(diskGeo,p.x,y+.176,p.z,.66,.06,.66,0x849557)
  }

  // The real urban mask controls settlement locations. Footprints are game scale.
  const roofs=[0x9fa8a0,0x706f65,0xa26650,0x87999c,0x96958a]
  const walls=[0xc4bba5,0xa6aca9,0xc1c2ae,0xb4a184,0xc9c6b6]
  const pick=a=>a[Math.floor(rand()*a.length)]
  function building(x,z,central){
    const y=elev(x,z)
    const w=.75+rand()*.92,d=.73+rand()*.81
    const h=central?.45+rand()*.86:.77+rand()*2.05
    const roof=pick(roofs),wall=pick(walls)
    box(x,y-.1,z,w+.24,.36,d+.25,0x838786)
    box(x,y+h*.5,z,w,h,d,wall)
    box(x,y+h-.145,z,w+.018,.106,d+.018,0x455a64)
    box(x,y+h+.048,z,w+.066,.122,d+.07,roof)
    if(h>1.27)box(x+.14,y+h+.18,z-.127,w*.36,.23,d*.34,wall)
    if(h>1.9)box(x,y+h-.611,z,w+.025,.14,d+.024,0x53696f)
  }
  for(let x=-65;x<=65;x+=2.26)for(let z=-44;z<44;z+=2.17){
    if(!(field.urban(x,z)||type(x,z)===4)||!open(x,z,2.14))continue
    const center=Math.abs(x)<43&&Math.abs(z)<26
    if(rand()<(center?.57:.29))continue
    const y=elev(x,z)
    if(Math.abs(elev(x+.95,z)-y)>.31||Math.abs(elev(x,z+.95)-y)>.31)continue
    if(wet(type(x-1,z))||wet(type(x,z-1))||wet(type(x+1,z))||wet(type(x,z+1)))continue
    building(x,z,center)
    const side=(u,v)=>[u,elev(u,v)+.036,v]
    for(const [dx,dz,wx,wz] of [[-1.03,-1.03,2.14,.215],[-1.03,-1.03,.195,2.09]]){
      const u=x+dx,v=z+dz
      if(!wet(type(u,v))&&!wet(type(u+wx,v+wz)))quad(side(u,v),side(u+wx,v),side(u,v+wz),side(u+wx,v+wz),0x737c73)
    }
  }
  // Field boundaries and ploughed strips are illustrative, never used for movement.
  for(let i=0;i<195;i++){
    const x=rand()*130-65,z=rand()*86-43
    if(!open(x,z)||field.urban(x,z)||desert||alpine||elev(x,z)>1.94||noise(x,z)<.09)continue
    const w=1.28+rand()*1.64,d=1.11+rand()*1.62,y=elev(x,z)
    if(![-1,1].every(s=>[-1,1].every(t=>open(x+s*w,z+t*d)&&Math.abs(elev(x+s*w,z+t*d)-y)<.18)))continue
    const plot=pick([0xa2a664,0x9fa952,0xb4a863,0xb1ad78,0x899b59,0x9d915f])
    for(let j=0;j<8;j++){
      const xn=x-w+j*w/4
      const col=C(plot).multiplyScalar(j%2?1:.906)
      for(let k=0;k<4;k++){
        const zn=z-d+k*d/2
        const pt=(u,v)=>[u,elev(u,v)+.024,v]
        quad(pt(xn,zn),pt(xn+w/4,zn),pt(xn,zn+d/2),pt(xn+w/4,zn+d/2),col)
      }
    }
  }
  if(paint.length){
    const painted=new T.BufferGeometry()
    painted.setAttribute('position',new T.Float32BufferAttribute(paint,3))
    painted.setAttribute('color',new T.Float32BufferAttribute(paintColors,3))
    painted.computeVertexNormals()
    put(painted,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),'Roads, bridge decks and farms')
  }

  // Native plant density changes between dry lowlands, humid plains and alpine slopes.
  const needles=cold?[0x31594f,0x456958,0x527562]:[0x365e46,0x4b7349,0x5b8050]
  const leaves=tropical?[0x36704e,0x5d8739,0x507a3b]:desert?[0xa99e58,0x87814d]:[0x658346,0x758c46,0xab9644,0x577245]
  for(let i=0;i<168;i++){
    const cx=rand()*137-68.5,cz=rand()*95-47.5
    const center=Math.abs(cx)<44&&Math.abs(cz)<26
    const count=center?4:11
    if(center&&rand()<.45)continue
    for(let j=0;j<count;j++){
      const x=cx+(rand()-.5)*7,z=cz+(rand()-.5)*6
      if(!open(x,z)||field.urban(x,z)||type(x,z)===4)continue
      const y=elev(x,z),h=(.72+rand()*.96)*(center?.83:1.42)
      if(y>4.7||desert&&rand()<.77||rand()<.12){
        stamp(ballGeo,x,y,z,h*1.12,h*.67,h*.84,rand()>.5?0x8e8977:0xa99e87,rand()*tau)
        continue
      }
      box(x,y+.17*h,z,.12*h,.61*h,.12*h,0x594d38)
      if((cold||rand()>.48&&!tropical)&&!desert){
        const tint=pick(needles)
        stamp(pineGeo,x,y+h*.54,z,.76*h,.88*h,.76*h,tint,rand()*tau)
        stamp(pineGeo,x,y+h*.84,z,.55*h,.746*h,.55*h,alpine?0xcbdbd7:C(tint).multiplyScalar(1.3),rand()*tau)
      }else{
        stamp(ballGeo,x,y+h*.645,z,.862*h,.868*h,.845*h,pick(leaves),rand()*tau)
      }
    }
  }

  if(!field.naval)for(const [base,ally] of [[home,true],[HQ,false]]){
    const accent=ally?0x21899a:0xb6523e
    const signal=ally?0x4bdae2:0xf27a57
    const orientation=Math.atan2(base.z,base.x)
    const slots=[]
    for(let i=0;i<16;i++){
      const angle=orientation+(i%2?-1:1)*Math.ceil(i/2)*Math.PI/8
      const x=base.x+Math.cos(angle)*5.53,z=base.z+Math.sin(angle)*5.53
      if(wet(type(x,z))||nearRoad(x,z,1.34)||![-1,1].every(s=>[-1,1].every(t=>!wet(type(x+s,z+t)))))continue
      if(slots.some(b=>Math.hypot(b.x-x,b.z-z)<4.6))continue
      slots.push({x,z})
      if(slots.length===2)break
    }
    for(let i=0;i<slots.length;i++){
      const {x,z}=slots[i],y=elev(x,z)
      if(i===0){
        box(x,y+.27,z,3.35,1.07,2.68,0x717d79)
        box(x,y+.903,z,3.47,.247,2.82,accent)
        box(x,y+1.281,z,2.32,.692,1.95,0x314955)
        box(x,y+1.663,z,2.55,.158,2.18,0xc9cab9)
        for(const s of [-1,1])box(x+s*.917,y+1.274,z,.092,.661,2.055,0xadb5ae)
        stamp(diskGeo,x,y+2.57,z,.102,2.14,.102,0x435361)
        box(x+.54,y+3.228,z,1.062,.62,.073,signal)
        box(x+.54,y+3.24,z+.045,.202,.443,.025,0xe9f3e5)
        box(x+.54,y+3.24,z+.045,.65,.124,.025,0xe9f3e5)
      }else{
        box(x,y+.344,z,2.82,1.56,2.4,0xbab9a6)
        box(x,y+1.138,z,3.08,.226,2.52,accent)
        box(x,y+.561,z+1.201,1.834,1.10,.091,0x4a565e)
        for(let j=-1;j<=1;j++)box(x,y+.488+j*.241,z+1.26,1.795,.044,.04,0x82918e)
        for(let j=-1;j<=1;j++)box(x+j*.79,y+1.296,z,.49,.104,1.38,0x344e60)
      }
    }
  }
  for(const [shape,list] of groups){
    const batch=new T.InstancedMesh(shape,new T.MeshStandardMaterial({flatShading:true,roughness:.94}),list.length)
    list.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,color)})
    batch.castShadow=true
    batch.receiveShadow=true
    batch.name='Terrain props · '+shape.type
    scene.add(batch)
  }
  for(const shape of [boxGeo,pineGeo,diskGeo,ballGeo])if(!groups.has(shape))shape.dispose()
  return time=>{clock.value=time}
}
