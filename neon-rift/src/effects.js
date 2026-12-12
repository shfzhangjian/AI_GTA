import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=T.Vector3
const rand=(a,b)=>a+Math.random()*(b-a)
export const ice=0x48efff, fire=0xff4812, gold=0xffb731
function gradient(){
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d')
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  for (const [f,a] of [[0,1],[.15,.88],[.45,.39],[.7,.12],[1,0]])g.addColorStop(f,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  return new T.CanvasTexture(c)
}
const sprite=gradient(),plane=new T.PlaneGeometry(),box=new T.BoxGeometry(),geo=new T.IcosahedronGeometry(.5,1)
const material=(color,opacity=1,add=false)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending})
const shadows=new Map()
export function spot(scene,x,z,w,h,color=0x000510,opacity=.97){
  const key=color+':'+opacity
  if(!shadows.has(key)){
    const m=material(color,opacity,color!==0x000510);m.map=sprite
    shadows.set(key,m)
  }
  const s=new T.Mesh(plane,shadows.get(key))
  s.position.set(x,.034,z);s.rotation.x=-Math.PI/2;s.scale.set(w,h,1);s.renderOrder=1
  scene.add(s);return s
}
export function sky(scene){
  const g=new T.SphereGeometry(300,36,18)
  const s=new T.Mesh(g,new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;void main(){
      vec3 n=normalize(v);
      vec3 c=mix(vec3(.019,.175,.25),vec3(.001,.018,.053),smoothstep(.08,.93,n.y));
      c+=vec3(.014,.34,.39)*pow(max(0.,dot(n,normalize(vec3(.17,.41,-1.)))),6.);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }))
  scene.add(s)
}

function crateShape(){
  const shells=[],lamps=[]
  function block(x,y,z,w,h,d,color,lit=false,angle=0,bevel=0){
    let g=bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new T.BoxGeometry(w,h,d).toNonIndexed()
    g.rotateZ(angle);g.translate(x,y,z)
    const colors=new Float32Array(g.attributes.position.count*3),c=new T.Color(color)
    if(lit)c.multiplyScalar(2.9)
    for(let i=0;i<colors.length;i+=3)c.toArray(colors,i)
    g.setAttribute('color',new T.BufferAttribute(colors,3));(lit?lamps:shells).push(g)
  }
  block(0,.73,0,2.42,1.44,1.62,0x303d4a,false,0,.09)
  for(const side of [-1,1]){
    const z=side*.823
    block(0,.785,z,1.82,.93,.055,0x151d28,false,0,.025)
    block(0,.77,z*1.05,1.44,.71,.04,0x65737a,false,0,.02)
    block(0,.65,z*1.09,1.28,.45,.03,0x1c2433)
    block(0,1,z*1.09,1.26,.075,.04,0x7bfaff,true)
    for(let i=-4;i<=4;i++)block(i*.128,.65,z*1.12,.06,.29,.016,0x404858,false,-.37)
    block(0,1.43,side*.695,2.46,.15,.32,0x485669,false,0,.05)
    for(const x of [-1,1]){
      block(x*.937,.76,z,.21,1.4,.19,0x222e37,false,0,.036)
      block(x*.939,1.17,z*1.115,.21,.44,.07,0xed5422)
      block(x*.94,.32,z*1.117,.19,.072,.06,0xff7820,true)
      block(x*.93,1.46,side*.4,.26,.19,.8,0x171e29,false,0,.035)
      block(x*1.223,.75,side*.48,.055,1.32,.21,0x121c2a)
      block(x*1.26,.8,side*.48,.03,.38,.08,ice,true)
    }
    block(0,.11,side*.77,2.49,.22,.26,0x1b2230,false,0,.04)
    block(0,1.36,z*1.11,1.55,.098,.026,0xf85b1e)
    for(let i=-2;i<=2;i++)block(i*.25,1.36,z*1.14,.105,.11,.02,0x111a22,false,.6)
  }
  const root=new T.Group()
  root.add(new T.Mesh(mergeGeometries(shells),new T.MeshStandardMaterial({vertexColors:true,metalness:.41,roughness:.54})),
      new T.Mesh(mergeGeometries(lamps),new T.MeshBasicMaterial({vertexColors:true})))
  return root
}
// Fragile street displays have independent glass faces and chassis.
function lightbox(warm){
  const bitmap=document.createElement('canvas')
  bitmap.width=384;bitmap.height=512
  const c=bitmap.getContext('2d')
  const accent=warm?'#ff5a1c':'#06eaff'
  c.fillStyle=warm?'#360d15':'#031e38';c.fillRect(0,0,384,512)
  c.fillStyle=accent;c.fillRect(0,0,384,80);c.fillRect(0,433,384,79)
  c.textAlign='center';c.fillStyle='#06142b';c.font='900 42px sans-serif'
  c.fillText(warm?'猫 又 商 店':'轨 道 快 线',192,55)
  c.font='bold 32px monospace'
  c.fillText(warm?'OPEN 24H':'METRO  //  07',192,485)
  c.lineWidth=12;c.strokeStyle=accent;c.strokeRect(4,4,376,504)
  c.shadowColor=accent;c.shadowBlur=18;c.lineCap='round';c.lineJoin='round'
  if(warm){
    c.beginPath();c.moveTo(70,259);c.lineTo(79,132);c.lineTo(154,191);c.lineTo(230,191);c.lineTo(305,132);c.lineTo(314,259)
    c.bezierCurveTo(345,404,39,404,70,259);c.stroke()
    c.strokeStyle='#fff2ab';c.beginPath()
    for(const x of [137,247]){c.moveTo(x-20,264);c.quadraticCurveTo(x,231,x+20,264)}
    c.moveTo(163,303);c.quadraticCurveTo(177,317,192,292);c.quadraticCurveTo(207,317,221,303)
    c.moveTo(45,291);c.lineTo(92,279);c.moveTo(292,279);c.lineTo(339,291);c.stroke()
  }else{
    c.beginPath();c.arc(192,259,131,0,Math.PI*2);c.stroke()
    c.fillStyle='#b9ffff'
    for(const x of [107,191]){
      c.beginPath();c.moveTo(x,183);c.lineTo(x+41,183);c.lineTo(x+96,259);c.lineTo(x+41,335)
      c.lineTo(x,335);c.lineTo(x+53,259);c.fill()
    }
  }
  c.shadowBlur=0;c.fillStyle='#0013283a'
  for(let y=0;y<512;y+=4)c.fillRect(0,y,384,1)
  const tex=new T.CanvasTexture(bitmap);tex.colorSpace=T.SRGBColorSpace
  const root=new T.Group()
  const frame=new T.Mesh(new RoundedBoxGeometry(2.28,3.12,.38,1,.08),new T.MeshStandardMaterial({color:0x344757,roughness:.36,metalness:.58}))
  frame.position.y=1.92;root.add(frame)
  const base=new T.Mesh(new RoundedBoxGeometry(2.51,.51,.96,1,.07),new T.MeshStandardMaterial({color:0x182431}))
  base.position.y=.255;root.add(base)
  const glass=new T.MeshBasicMaterial({map:tex,color:new T.Color(1.75,1.75,1.75)})
  for(const sign of [-1,1]){
    const screen=new T.Mesh(new T.PlaneGeometry(2.09,2.82),glass)
    screen.position.set(0,1.92,sign*.2);screen.rotation.y=sign===1?0:Math.PI
    root.add(screen)
  }
  return root
}

export function street(scene){
  const crates=[],prop=crateShape()
  // Keep the sight lines from the spawn to the first patrol and tower clear.
  for(const [x,z,n=1] of [[-6.8,7],[7.4,7.7],[10,7.7],[-13.3,2,2],[-10.7,2],[12,-5,2],[9.4,-5],[-3.6,-8],[4.7,-13],[-11,-18,2],[-13.6,-18],[11.2,-20],[-4,-34],[6.4,-37,2],[-12.7,-41],[14,14,2],[-12,18],[11,-43]]){
    const root=prop.clone()
    if(n>1){const top=prop.clone();root.add(top);top.position.y=1.55}
    root.position.set(x,0,z);scene.add(root)
    const shadow=spot(scene,x,z,5.9,3.7),light=spot(scene,x,z+1,3.3,2.3,0x0a818c,.42)
    crates.push({root,shadow,light,box:new T.Box3(new V(x-1.26,0,z-.91),new V(x+1.26,1.55*n,z+.91)),x,z,h:1.55*n,max:36*n})
  }
  const signs=[lightbox(false),lightbox(true)]
  for(const [x,z,style] of [[-15.8,-10,1],[15.7,-14,0],[-14.9,-31,0],[14.9,-34,1],[15.8,2,1],[-15.7,10,0]]){
    const root=signs[style].clone()
    root.position.set(x,0,z);scene.add(root)
    const color=style?fire:ice
    const shadow=spot(scene,x,z,4,2.6),light=spot(scene,x,z,3.1,9,color,.41)
    crates.push({root,shadow,light,sign:true,color,box:new T.Box3(new V(x-1.25,0,z-.48),new V(x+1.25,3.48,z+.48)),x,z,h:3.48,max:36})
  }
  // Low perimeter beacons and a scanning light grid identify the combat boundary.
  const fence=new T.Group(),strips=[],posts=[]
  for(const [x,z,w,rot] of [[0,27,38,0],[0,-49,38,0],[-19,-11,76,Math.PI/2],[19,-11,76,Math.PI/2]]){
    const at=(g,dx,y)=>g.translate(dx,y,0).rotateY(rot).translate(x,0,z)
    for(let i=-w/2;i<=w/2;i+=3.8){
      posts.push(at(new T.BoxGeometry(.31,1.24,.33),i,.62))
      strips.push(at(new T.BoxGeometry(.34,.09,.36),i,1.07))
    }
    for(let y of [.06,.93])strips.push(at(new T.BoxGeometry(w,.023,.06),0,y))
  }
  fence.add(new T.Mesh(mergeGeometries(strips),new T.MeshBasicMaterial({color:new T.Color(.07,1.05,1.5)})),
    new T.Mesh(mergeGeometries(posts),new T.MeshStandardMaterial({color:0x2b3b49})))
  scene.add(fence)
  return crates
}

export function effects(scene){
  const limit=850, sparks=[],pool=[]
  const instances=new T.InstancedMesh(box,new T.MeshBasicMaterial(),limit)
  instances.frustumCulled=false;instances.count=0;scene.add(instances)
  const temp=new T.Object3D(),col=new T.Color()
  const flashes=[0,1,2,3].map(()=>{let l=new T.PointLight(ice,0,8,1.65);scene.add(l);return l})
  let head=0
  function flash(p,c=ice,power=12){
    let l=flashes[head++%flashes.length];l.position.copy(p);l.color.set(c);l.intensity=power
  }
  function particle(p,v,color,life,w,h,d,gravity=0,rotate=0,gain=1,priority=false) {
    if(sparks.length>=(priority?limit:limit-6))return
    const a=pool.pop()||{p:new V(),v:new V(),rot:new T.Euler(),color:new T.Color()}
    a.p.copy(p);a.v.copy(v);a.rot.set(rand(0,6),rand(0,6),rand(0,6));a.color.set(color).multiplyScalar(gain)
    a.beam=priority;a.life=life;a.total=life;a.w=w;a.h=h;a.d=d;a.gravity=gravity;a.rotate=rotate
    sparks.push(a);return a
  }
  const vel=new V()
  function burst(p,color,size=1,count=24,debris=false){
    for(let i=0;i<count;i++){
      vel.set(rand(-1,1),rand(-.4,1.3),rand(-1,1)).multiplyScalar(rand(2,10)*size)
      const s=rand(.02,.068)*size,chunk=debris&&i%3===0
      if(chunk)particle(p,vel,[0x243344,0x87939b,0x354453,0xe45527][i%4],rand(.55,1.5),s*5,s*4,s*7,22,12)
      else particle(p,vel,i%4===1?0xffe5ab:color,rand(.12,.64),s*.48,s*.48,s*rand(3,6),13,0,rand(2,9))
    }
  }
  function beam(a,b,c=ice,width=.033){
    const mid=a.clone().lerp(b,.5),len=a.distanceTo(b)
    const item=particle(mid,vel.set(0,0,0),c,.078,width,width,len,0,0,4,true)
    if(!item)return
    const axis=b.clone().sub(a).normalize()
    item.rot.setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,0,1),axis))
  }
  function trail(p,c=ice){
    for(let i=0;i<3;i++)particle(p,vel.set(rand(-1,1),rand(-1,1),rand(-1,1)),c,.16,.061,.05,.07,0,0,3)
  }
  const rainGeo=new T.BufferGeometry(),n=1800,coords=new Float32Array(n*6)
  for(let i=0;i<n*6;i+=6){
    const x=rand(-19,19),y=rand(-2,18),z=rand(-19,19)
    coords.set([x,y,z,x+.08,y-rand(.27,.64),z],i)
  }
  rainGeo.setAttribute('position',new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage))
  const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0x9de4ff,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending}))
  rain.frustumCulled=false;scene.add(rain)
  function update(dt,p,realDt=dt) {
    for(const l of flashes)l.intensity*=Math.exp(-dt*21)
    for(let i=sparks.length-1;i>=0;i--){
      const a=sparks[i];a.life-=a.beam?realDt:dt
      if(a.life<=0){pool.push(a);sparks[i]=sparks[sparks.length-1];sparks.pop();continue}
      a.v.y-=a.gravity*dt;a.p.addScaledVector(a.v,dt)
      if(a.p.y<.045&&a.v.y<0){a.p.y=.045;a.v.y*=-.42;a.v.x*=.6;a.v.z*=.6}
      a.rot.x+=a.rotate*dt;a.rot.z-=a.rotate*.67*dt
    }
    for(let i=0;i<sparks.length;i++){
      const a=sparks[i],t=Math.min(1,a.life/a.total*1.5)
      temp.position.copy(a.p);temp.scale.set(a.w*t,a.h*t,a.d*(a.gravity?t:1))
      if(!a.rotate && a.gravity){temp.lookAt(vel.copy(a.p).add(a.v))}
      else temp.rotation.copy(a.rot)
      temp.updateMatrix();instances.setMatrixAt(i,temp.matrix);instances.setColorAt(i,col.copy(a.color).multiplyScalar(.35+.65*t))
    }
    instances.count=sparks.length;instances.instanceMatrix.needsUpdate=true
    if(instances.instanceColor)instances.instanceColor.needsUpdate=true
    rain.position.set(p.x,0,p.z)
    for(let i=0;i<coords.length;i+=6){
      const dy=coords[i+1]<0?18:-dt*24
      coords[i+1]+=dy;coords[i+4]+=dy;coords[i]-=dy*.14;coords[i+3]-=dy*.14
    }
    rainGeo.attributes.position.needsUpdate=true
  }
  function clear(){pool.push(...sparks);sparks.length=instances.count=0;for(const l of flashes)l.intensity=0}
  return {flash,burst,beam,trail,update,clear}
}

const shotMtl=new T.MeshBasicMaterial({color:new T.Color(6,1.2,.18)})
const haloMtl=new T.SpriteMaterial({map:sprite,color:new T.Color(2,.16,.01),blending:T.AdditiveBlending,depthWrite:false})
export function bolt(){
  const core=new T.Mesh(geo,shotMtl)
  const light=new T.Sprite(haloMtl);light.scale.setScalar(6);core.add(light);return core
}
const disk=new T.CircleGeometry(1,56).rotateX(-Math.PI/2),rim=new T.RingGeometry(.965,1,72).rotateX(-Math.PI/2)
export function marker(){
  const group=new T.Group()
  const area=new T.Mesh(disk,material(fire,.15,true)),ring=new T.Mesh(rim,material(fire,.96,true)),inner=new T.Mesh(rim,material(gold,.89,true))
  group.add(area,ring,inner)
  return group
}
