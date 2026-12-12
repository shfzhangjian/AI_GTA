import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { types, works } from './engine.js'

const X=16.9,Z=13.4,base=.105, pi=Math.PI
export const sites=[[-1,.5],[0,.5],[1,.5],[-1,-.5],[0,-.5],[1,-.5],[-1,1.5],[0,1.5],[1,1.5],[-1,-1.5],[0,-1.5],[1,-1.5]].map(([x,z])=>[x*X,z*Z])
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const mat=new T.MeshStandardMaterial({roughness:.88})
const boxG=new T.BoxGeometry(),ballG=new T.IcosahedronGeometry(1,0),leafG=new T.DodecahedronGeometry(1,0),cylG=new T.CylinderGeometry(.5,.5,1,10)
function dice(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
// Batched landscaping. A few instanced draws per plot rather than a draw per tree or marking.
function landscape(parent,seed=834){
  const random=dice(seed),pick=a=>a[Math.floor(random()*a.length)],groups=new Map(),dummy=new T.Object3D()
  function put(geometry,color,x,y,z,w,h,d,rot=0,rx=0,rz=0){
    dummy.position.set(x,y,z);dummy.rotation.set(rx,rot,rz);dummy.scale.set(w,h,d);dummy.updateMatrix()
    if(!groups.has(geometry))groups.set(geometry,[])
    groups.get(geometry).push([dummy.matrix.clone(),new T.Color(color)])
  }
  function done(){
    for(const [g,a] of groups){
      const m=new T.InstancedMesh(g,mat,a.length)
      a.forEach(([p,c],i)=>{m.setMatrixAt(i,p);m.setColorAt(i,c)})
      m.castShadow=m.receiveShadow=true;parent.add(m)
    }
    groups.clear()
  }
  const box=(...args)=>put(boxG,...args),cyl=(...args)=>put(cylG,...args)
  const greens=[0x558e3a,0x73a73d,0x40824a,0x669b39,0x2f8951,0x4d9444,0x93b948,0x7caa33,0x308458]
  function tree(x,z,h,y=.01,pine=false,detail=true){
    const r=h*(.21+random()*.10),c=new T.Color(pick(greens)),yaw=random()*6
    cyl(0x725539,x,y+h*.23,z,h*.074,h*.46,h*.074)
    if(pine){
      const g=new T.Color(pick([0x196d50,0x186e47,0x298256,0x569634]))
      put(leafG,g,x,y+h*.58,z,.70*r,h*.5,.70*r,yaw)
      put(ballG,g.clone().multiplyScalar(1.16),x,y+h*.82,z,r*.47,h*.32,r*.47,yaw)
    }else{
      put(leafG,c,x,y+h*.63,z,r,h*.35,r,yaw,.1,random()*.4)
      for(let j=0;j<(detail?6:2);j++){
        const a=yaw+j*2.4,d=r*(.42+random()*.26),s=r*(.44+random()*.26)
        put(ballG,c.clone().multiplyScalar(.76+random()*.49),x+d*Math.sin(a),y+h*(.48+random()*.32),z+d*Math.cos(a),s,s*(1+random()*.32),s,yaw*j,random(),random())
      }
    }
  }
  function bush(x,z,r,y=.09){
    put(leafG,pick(greens),x,y+r*.45,z,r,r*.85,r,random()*6)
  }
  function lamp(x,z,rot=0){
    const a=Math.cos(rot),b=-Math.sin(rot)
    cyl(0x425466,x,.2,z,.13,.4,.13)
    cyl(0x617482,x,1.29,z,.063,2.45,.063)
    box(0x567589,x+.24*a,2.52,z+.24*b,.56,.06,.07,rot)
    box(0x344c65,x+.53*a,2.54,z+.53*b,.48,.085,.19,rot)
    box(0xf9f3c5,x+.53*a,2.49,z+.53*b,.45,.027,.15,rot)
  }
  return {box,put,cyl,done,tree,bush,lamp,pick,random}
}
function surface(parent,w,h,x,y,z,c){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color:c,roughness:1}))
  m.rotation.x=-pi/2;m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m
}
function pavement(parent,x,z,w,d,y,c,r){
  const p=new T.Shape(),a=w/2,b=d/2
  p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r);p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);p.lineTo(-a+r,b);p.quadraticCurveTo(-a,b,-a,b-r);p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b)
  const m=new T.Mesh(new T.ExtrudeGeometry(p,{depth:y,bevelEnabled:false,curveSegments:5}),new T.MeshStandardMaterial({color:c}))
  m.rotation.x=-pi/2;m.position.set(x,0,z);m.receiveShadow=true;parent.add(m)
}
function district(scene,models){
  const {box,tree,done,lamp,bush,random,pick}=landscape(scene)
  surface(scene,270,260,0,-.09,0,0x74ad58)
  // Northern shipping channel with continuous quays and bridges.
  surface(scene,245,10,0,-.055,-34,0x3c9fab)
  for(let j=0;j<560;j++)box(pick([0x63bfca,0x46abba,0x8bd0ce]),(random()-.5)*170,-.049,-38.8+9.6*random(),random()*1.2+.1,.005,.026+random()*.055)
  for(let j of [-1,1]){
    box(0xb8b9aa,0,.01,-34+j*5.1,195,.3,.45)
    for(let i=-62;i<64;i+=3)box(0x556575,i,.18,-34+j*5,.14,.35,.19)
  }
  // Asphalt grid. The center six lots are ringed by a two-lane road.
  surface(scene,53.36,56.2,0,-.007,0,0x586576)
  for(let i=-2;i<=2;i++){
    const z=i*Z
    surface(scene,184,2.66,0,0,z,0x586576)
    for(let j of [-1,1])box(0xe1e4de,j*60,.007,z,64,.014,.046)
  }
  for(let i=-1.5;i<=1.5;i++){
    const x=i*X
    surface(scene,2.68,170,x,.002,0,0x586576)
    for(const side of [-1,1]){
      box(0x8998a3,x+side*1.39,.1,-34,.14,.45,13.3)
      box(0xf1f5ed,x+side*1.39,.33,-34,.16,.06,13.3)
    }
    for(let j=-36;j<=36;j++)if(Math.abs(j)>16)box(0xf6e2aa,x,.014,j*1.73,.055,.012,.85)
  }
  const white=0xe8edec
  for(let i=-1.5;i<=1.5;i++)for(let j=-2;j<=2;j++){
    const x=i*X,z=j*Z
    // Zebra crossings, give-way lines and finely painted lane borders.
    for(const v of [-1,1]){
      if(i*v<1.5){
        for(let k=-4;k<=4;k++)box(white,x+1.94*v,.013,z+k*.258,.57,.012,.135)
        box(white,x+2.48*v,.013,z-v*.63,.074,.012,1.07)
      }
      if(j*v<2){
        for(let k=-4;k<=4;k++)box(white,x+k*.258,.013,z+1.94*v,.135,.012,.57)
        box(white,x+v*.63,.013,z+2.48*v,1.07,.012,.074)
      }
    }
    if(i<1.5){
      for(let n=0;n<8;n++)box(0xfdf1cb,x+3.04+n*1.55,.013,z,.82,.01,.055)
      for(let v of [-1,1])box(white,x+X/2,.012,z+v*1.198,12.3,.012,.048)
    }
    if(j<2){
      for(let n=0;n<6;n++)box(0xffedb4,x,.013,z+2.95+n*1.5,.055,.01,.8)
      for(let v of [-1,1])box(white,x+v*1.2,.012,z+Z/2,.048,.01,9)
    }
  }
  for(let i=0;i<sites.length;i++){
    const [x,z]=sites[i]
    pavement(scene,x,z,14.2,10.7,.091,0xd7dbd5,.62)
    pavement(scene,x,z,13.64,10.14,base,0xadb8be,.42)
    for(const v of [-1,1]){
      lamp(x+6.8*v,z+4.6*v,v===1?0:pi)
      for(let b=0;b<6;b++)box(0x8a959b,x-5+b*2,.107,z+v*4.65,.021,.005,.77)
    }
  }
  // Tree-lined buffers and the neighbouring tech district.
  for(let j=-66;j<70;j++){
    for(let v of [-1,1]){
      const x=v*(27.65+random()*.42),z=j*1.41
      if(z>-39&&z<-29||Math.abs(z-Math.round(z/Z)*Z)<1.85&&Math.abs(z)<30)continue
      tree(x,z,2.5+random()*1.5,0,j%5===0)
    }
  }
  for(let i=0;i<2100;i++){
    const x=(random()-.5)*150,z=(random()-.5)*139
    if(Math.abs(x)<27&&Math.abs(z)<28.2||Math.abs(z+34)<5.8||Math.abs(z-Math.round(z/Z)*Z)<1.8&&Math.abs(z)<29||Math.abs(x-(Math.round(x/X-.5)+.5)*X)<1.8&&Math.abs(x)<27)continue
    if(Math.abs(x)>32&&Math.abs(z)<26||z>34&&Math.abs(x)<26)continue
    tree(x,z,1.4+random()*3.3,0,random()<.15,false)
  }
  for(let u=-3;u<=3;u++)for(let v=-4;v<=3;v++){
    if(Math.abs(u)<2&&v>=-3&&v<2||v===-3)continue
    const x=u*X,z=(v+.5)*Z
    if(Math.abs(u)>1||v<-3||v>=2){
      box(0xa7b7bd,x,-.025,z,13.9,.12,10.2)
      const h=2+random()*6
      box(0xc7d7df,x,h*.5,z,10,h,7)
      box(0x95a7b6,x,h+.08,z,9.65,.16,6.65)
      for(let j=0;j<5;j++)box(0xe0e5e7,x+j*1.5-3,h+.35,z-.5,.95,.55,1.5)
      for(let j=1;j<h-.3;j+=1.15)box(0x5c859f,x,j,z,10.04,.58,7.04)
      for(let j=0;j<5;j++)tree(x+6,z+j*1.9-3.6,2+random()*1.5)
    }
  }
  done()
}
function plot(i,type,models){
  const p=new T.Group(),[x,z]=sites[i]
  p.position.set(x,base,z)
  const {box,done,tree,bush,random,pick}=landscape(p,17569+i)
  if(type){
    const b=models[type].clone()
    p.add(b)
    for(let dir of [-1,1]){
      const a=dir*6.34
      box(0xced3c6,a,.042,-.22,1,.084,8.8)
      box(0x83b850,a,.092,-.22,.86,.036,8.66)
      for(let j=0;j<4;j++){
        const z=-3.78+2.22*j
        tree(a,z,(dir===1?1.4:1.8)+random()*1.1,.09,j%2===0&&i%2===0)
        for(let k=0;k<3;k++)bush(a+(random()-.5)*.28,z+.56+k*.39,.25+random()*.25)
      }
      box(0xbfc9cc,dir*4.26,.076,4.69,3.6,.15,.59)
      box(0x41924b,dir*4.26,.22,4.69,3.46,.25,.47)
      for(let j=0;j<11;j++)bush(dir*4.26+(j-5)*.303,4.68,.22+random()*.11,.22)
      for(let k=0;k<4;k++)box(k%2?0xf9c144:0x3f4e5c,dir*2.1,.08+k*.095,4.6,.1,.095,.1)
    }
    for(let j=0;j<6;j++)box(0xe9eded,j*.67-1.66,.016,4.74,.042,.018,.64)
    for(let j of [-1,1]){box(0xe7eaef,j*5,.07,-4.8,2.8,.14,.13);box(0x5d7880,j*5,.29,-4.8,2.8,.3,.065)}
    // A small crew at the entrance gives the plant its scale.
    for(let j=0;j<4;j++){
      const x=(random()-.5)*3.2,z=4.27+random()*.49
      box(0x2e4552,x,.09,z,.11,.16,.09)
      box(pick([0x199cbd,0xff9438,0x2678a8]),x,.215,z,.145,.145,.105)
      box(0xffc894,x,.324,z,.095,.095,.095)
      box(0xfce088,x,.373,z,.14,.063,.13)
    }
  }else if(i<6){
    box(0x89b573,0,.01,0,13.37,.02,9.88)
    for(let dir of [-1,1]){
      for(let j=-5;j<=5;j++)box(0xf2f8d6,j*1.1,.044,dir*4.26,.68,.02,.096)
      for(let j=-3;j<=3;j++)box(0xf2f8d6,dir*5.91,.044,j*1.18,.096,.02,.76)
      for(let j=0;j<5;j++)tree(dir*6.43,-4+j*1.85,1.55+random()*.92,.08,j%2===0)
      for(let j=0;j<12;j++)bush(dir*6.35,random()*9-4.5,random()*.4+.23)
      for(let j of [-1,1])for(let k=0;k<5;k++)box(k%2?0x364c5e:0xffaf29,5.9*j,.09+.14*k,dir*4.26,.15,.14,.15)
    }
    // Staged building supplies.
    for(let j=0;j<5;j++)box(0x91a0a7,-4.68,.106+.18*j,-2.98,1.6,.155,1.55)
    for(let j=0;j<4;j++)box(j%2?0xf6a329:0xffcc5d,-2.65+j*.75,.37,-3.46,.69,.72,.81)
  }else{
    box(0x80b469,0,.007,0,13.6,.014,10.1)
    if(i===7||i===9){
      box(0x68788a,0,.029,0,12.8,.036,6.97)
      for(let j=0;j<13;j++)for(let dir of [1,-1]){
        box(0xf5f1dd,j*.93-6,.051,2.38*dir,.04,.008,1.74)
        if(random()<.58){
          const a=pick(models.paints).clone();a.position.set(j*.93-5.54,.06,2.4*dir);a.rotation.y=pi/2*dir;p.add(a)
        }
      }
      for(let k=0;k<7;k++)for(let dir of [1,-1])tree(k*1.88-5.6,4.22*dir,1.69+random(),.05)
    }else{
      for(let j=0;j<48;j++)tree((random()-.5)*12,(random()-.5)*8.6,1.2+random()*2.78,.03,random()<.22)
    }
  }
  done()
  return p
}
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
function lighting(scene,cast=true){
  const sky=new T.HemisphereLight(0xd9ecff,0xc0d5ec,1.77)
  const sun=new T.DirectionalLight(0xfff1d4,2.45)
  sun.position.set(-32,52,24)
  if(cast){
    sun.castShadow=true;sun.shadow.mapSize.set(4096,4096)
    Object.assign(sun.shadow.camera,{left:-42,right:42,top:40,bottom:-40,near:1,far:150})
    sun.shadow.bias=-.00011;sun.shadow.normalBias=.024;sun.shadow.radius=2.3
    sun.shadow.camera.updateProjectionMatrix()
  }
  const rim=new T.DirectionalLight(0xa3dfff,.56)
  rim.position.set(30,20,-40)
  scene.add(sky,sun,rim)
}
function composite(){
  return new FullScreenQuad(new T.ShaderMaterial({
    uniforms:{frame:{value:null},depth:{value:null},span:{value:new T.Vector2()},px:{value:new T.Vector2()}},
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
    uniform sampler2D frame,depth;
    varying vec2 v;
    uniform vec2 span,px;
    float d(vec2 p){return texture2D(depth,p).x*219.9;}
    void main(){
      float z=d(v);
      vec3 col=texture2D(frame,v).rgb;
      // Reconstruct view-space gradients, taking the nearer sample at edges.
      vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
      vec2 a=vec2(d(v+dx),d(v+dy))-z;
      vec2 b=z-vec2(d(v-dx),d(v-dy));
      vec2 g=mix(a,b,step(abs(b),abs(a)))/(px*span);
      vec3 norm=normalize(vec3(g,1.));
      float ao=0.;
      float spin=fract(sin(dot(gl_FragCoord.xy,vec2(33.3,65.1)))*3678.13)*6.283;
      for(int i=0;i<16;i++){
        float q=(float(i)+1.)/16.;
        float angle=spin+float(i)*2.39996;
        vec2 delta=vec2(cos(angle),sin(angle))*mix(max(px.x*span.x*1.1,.041),.94,q*q);
        vec3 diff=vec3(delta,z-d(v+delta/span));
        float dist=length(diff);
        ao+=max(0.,dot(diff/dist,norm)-.073)*(1.-smoothstep(.0,1.29,dist));
      }
      col*=max(vec3(.34),1.-ao/16.*vec3(1.29,1.18,1.03));
      float f=smoothstep(.28,.55,abs(v.y-.51));
      vec3 blur=vec3(0.);
      for(int j=0;j<9;j++){
        float ang=float(j)*2.4;
        blur+=texture2D(frame,v+vec2(cos(ang),sin(ang))*sqrt(float(j))*.00115*f*vec2(span.y/span.x,1.)).rgb;
      }
      col=mix(col,blur/9.,.92*f);
      float grey=dot(col,vec3(.2126,.7152,.0722));
      col=mix(vec3(grey),col,1.12);
      col=mix(col,vec3(.50,.73,.91),.24*smoothstep(12.,53.,100.-z));
      col*=1.-.46*dot(v-.5,v-.5);
      gl_FragColor=vec4(max(vec3(.0),col),1.);
      #include <colorspace_fragment>
    }`
  }))
}
async function loadModels(){
  const loader=new GLTFLoader()
  const models={}
  await Promise.all([...types,'truck','car','semi','van'].map(async id=>{
    const file=window.MODELS?.[id]
    const gltf=file?await loader.parseAsync(Uint8Array.from(atob(file),c=>c.charCodeAt(0)).buffer,''):await loader.loadAsync('./public/models/'+id+'.glb')
    gltf.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}})
    models[id]=gltf.scene
  }))
  models.paints=[models.car,...[0xe4edf6,0x334254,0xb0c3d1,0xf6ede4,0xef4732].map(tint=>{
    const car=models.car.clone()
    const c=new T.Color(tint)
    car.traverse(m=>{
      if(!m.isMesh)return
      m.geometry=m.geometry.clone()
      const cols=m.geometry.getAttribute('color')
      for(let k=0;k<cols.count;k++){
        const b=cols.getZ(k)
        if(b>.4&&cols.getX(k)<.09)cols.setXYZ(k,c.r*b*1.32,c.g*b*1.32,c.b*b*1.32)
      }
    })
    return car
  })]
  return models
}
function thumbs(renderer,models){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-8.8,8.8,7.3,-7.3,.1,160),imgs={}
  lighting(scene,false)
  renderer.setSize(256,212,false)
  for(const k of types){
    const model=models[k];scene.add(model)
    const y=new T.Box3().setFromObject(model).max.y*.37
    cam.position.set(28,38+y,60);cam.lookAt(0,y,0)
    renderer.render(scene,cam);imgs[k]=renderer.domElement.toDataURL();scene.remove(model)
  }
  return imgs
}
function traffic(scene,models){
  const cars=[]
  function route(x1,x2,z1,z2,k,offset,speed){
    const m=models[k].clone()
    const p=new T.CurvePath()
    // Right-hand traffic on clockwise rounded loops, with tangential corner exits.
    const r=1.16
    const point=(x,z)=>new T.Vector3(x,.019,z)
    const corners=[[x1+.65,z1+.65],[x2-.65,z1+.65],[x2-.65,z2-.65],[x1+.65,z2-.65]].map(([x,z])=>point(x,z))
    for(let j=0;j<4;j++){
      const a=corners[j],b=corners[(j+1)%4],c=corners[(j+2)%4]
      const v=b.clone().sub(a).normalize().multiplyScalar(r),u=c.clone().sub(b).normalize().multiplyScalar(r)
      const start=a.clone().add(v),end=b.clone().sub(v)
      p.add(new T.LineCurve3(start,end))
      p.add(new T.QuadraticBezierCurve3(end,b,b.clone().add(u)))
    }
    const length=p.getLength()
    scene.add(m);cars.push({m,p,offset,speed:speed/length})
  }
  for(let i=0;i<8;i++)route(-1.5*X,1.5*X,-Z,Z,['semi','car','truck','car','van','car','truck','car'][i],i/8+.024,2.8)
  for(let i=0;i<4;i++)route(-X/2,X/2,0,2*Z,['van','truck','car','car'][i],i/4+.12,2.42)
  for(let i=0;i<4;i++)route(-X/2,X/2,-2*Z,0,['car','semi','car','truck'][i],i/4+.16,2.42)
  for(let i=0;i<5;i++)route(-X*1.5,X*1.5,-2*Z,2*Z,['truck','van','semi','car','truck'][i],i/5+.09,3.18)
  return dt=>{
    for(const a of cars){
      a.offset=(a.offset+dt*a.speed)%1
      const pos=a.p.getPoint(a.offset),dir=a.p.getPoint((a.offset+.0001)%1).sub(pos)
      a.m.position.copy(pos);a.m.rotation.y=Math.atan2(-dir.z,dir.x)
    }
  }
}
function steamSource(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#ffffff');g.addColorStop(.52,'#ffffffaa');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new T.CanvasTexture(canvas)
}
const anchor={design:[-1,7.3,-.2],pack:[0,3.8,-1.35],fab:[.1,6,-1.5],silicon:[.6,5.65,-.65],storage:[0,3.4,-1.2],research:[-1,5.8,0]}
export async function createCampus({canvas,select,onView,readState}){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-30,30,20,-20,.1,220)
  const models=await loadModels()
  const images=thumbs(renderer,models)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const target=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),type:T.HalfFloatType})
  const screen=composite(),u=screen.material.uniforms
  u.frame.value=target.texture;u.depth.value=target.depthTexture
  scene.background=new T.Color(0xc1e6ef)
  lighting(scene)
  district(scene,models)
  const drive=traffic(scene,models),steam=steamSource()
  let plots=[],particles=[],time=0,building=false,active=-1,dirty=true
  const marker=new T.Mesh(new T.BoxGeometry(13.81,.056,10.32),new T.MeshBasicMaterial({color:0x18e5f9,transparent:true,opacity:.27}))
  const rim=new T.LineSegments(new T.EdgesGeometry(marker.geometry),new T.LineBasicMaterial({color:0x4fffe2}))
  marker.add(rim);marker.visible=false;scene.add(marker)
  function hover(i){
    active=i
    marker.visible=i!==-1
    if(i>=0)marker.position.set(sites[i][0],.19,sites[i][1])
    canvas.style.cursor=active===-1?'grab':'pointer';dirty=true
  }
  function sync(){
    const {lots}=readState()
    lots.forEach((l,i)=>{
      const t=l?.type||''
      if(plots[i]?.type===t)return
      if(plots[i]){
        scene.remove(plots[i].obj)
        plots[i].obj.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isSprite)o.material.dispose()})
        particles=particles.filter(a=>a.i!==i)
      }
      const obj=plot(i,t,models)
      const pl={obj,type:t,i}
      if(t==='silicon'||t==='fab'){
        const source=t==='silicon'?[[-4.585,6.927,-2.588],[-2.702,6.927,-2.588]]:[[4.873,5.987,-1.81],[4.873,5.987,-3.149]]
        for(const [x,y,z] of source)for(let j=0;j<7;j++){
          const m=new T.Sprite(new T.SpriteMaterial({map:steam,transparent:true,depthWrite:false}))
          particles.push({m,x,y,z,r:j/7+x*.193+z,i});obj.add(m)
        }
      }
      plots[i]=pl;scene.add(obj)
    })
    dirty=true
  }
  sync()
  const angle=.58,elev=.645
  let az=angle,azTo=angle,zoom=1,zTo=1,w,h,span,center=new T.Vector3(0,1,0),to=center.clone(),expanded=false
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight
    const dpr=Math.min(devicePixelRatio||1,Math.max(1,2100/w),1.75)
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
    target.setSize(canvas.width,canvas.height)
    u.px.value.set(1/canvas.width,1/canvas.height)
    const side=w>=1140?278:w>=950?228:w<=700?0:40
    span=Math.max(54.8*w/(w-side-60),32.7*w/Math.max(h-173,260))
    if(w<=700)span=Math.max(56,w*51/h)
    dirty=true
  }
  const vec=new T.Vector3()
  function view(){
    const a=Math.cos(az),b=Math.sin(az),c=Math.cos(elev),s=Math.sin(elev)
    const dx=building?0:w>=1140?88:w>=950?70:w<=700?0:-19
    cam.left=-span*.5/zoom;cam.right=-cam.left;cam.top=-cam.left*h/w;cam.bottom=-cam.top
    u.span.value.set(span/zoom,span*h/(w*zoom))
    const point=center.clone()
    point.addScaledVector(new T.Vector3(a,0,-b),dx*span/(w*zoom))
    point.addScaledVector(new T.Vector3(-b*s,c,-a*s),-(w<=700?-5:-10)*span/(w*zoom))
    cam.position.set(b*c,s,a*c).multiplyScalar(100).add(point)
    cam.lookAt(point);cam.updateProjectionMatrix();cam.updateMatrixWorld()
    onView(plots.map(({type,i})=>{
      const [x,z]=sites[i],[ox,y,oz]=anchor[type]||[0,.54,0]
      vec.set(x+ox,y,z+oz).project(cam)
      return {i,x:(vec.x+1)*w/2,y:(1-vec.y)*h/2,depth:vec.z}
    }),zoom,az)
  }
  const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),-base)
  function pick(event){
    const pt=new T.Vector2(event.clientX/w*2-1,1-event.clientY/h*2)
    ray.setFromCamera(pt,cam)
    for(const hit of ray.intersectObjects(plots.filter(p=>p.type).map(p=>p.obj.children[0]),true)){
      let a=hit.object
      while(a.parent?.parent!==scene&&a.parent)a=a.parent
      const i=plots.findIndex(p=>p.obj===a.parent)
      if(i!==-1)return building?-1:i
    }
    const point=ray.ray.intersectPlane(ground,new T.Vector3())
    return sites.findIndex(([x,z],i)=>(!building||!plots[i].type)&&Math.abs(x-point.x)<7&&Math.abs(z-point.z)<5.3)
  }
  const pointers=new Map()
  let drag=false,pinch=0,sx=0,sy=0
  canvas.addEventListener('pointerdown',ev=>{
    pointers.set(ev.pointerId,[ev.clientX,ev.clientY]);canvas.setPointerCapture(ev.pointerId)
    sx=ev.clientX;sy=ev.clientY;drag=false;pinch=0;canvas.style.cursor='grabbing'
  })
  function pan(x,y){
    const c=Math.cos(az),s=Math.sin(az),k=span/w/zoom
    to.x=clamp(to.x-(x*c+y*s/Math.sin(elev))*k,-29,29)
    to.z=clamp(to.z+(x*s-y*c/Math.sin(elev))*k,-30,30)
    dirty=true
  }
  canvas.addEventListener('pointermove',ev=>{
    const old=pointers.get(ev.pointerId)
    if(!old){const i=pick(ev);if(i!==active)hover(i);return}
    const x=ev.clientX,y=ev.clientY
    pointers.set(ev.pointerId,[x,y])
    if(pointers.size>1){
      const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])
      if(pinch>0)zTo=clamp(zTo*d/pinch,.57,3.7)
      pinch=d;drag=true;return
    }
    if(Math.hypot(x-sx,y-sy)>4)drag=true
    if(!drag)return
    if(active!==-1)hover(-1)
    if(ev.buttons===2||ev.shiftKey)azTo-=(x-old[0])*.008
    else pan(x-old[0],y-old[1])
  })
  canvas.addEventListener('pointerleave',()=>hover(-1))
  canvas.addEventListener('pointerup',ev=>{
    pointers.delete(ev.pointerId)
    if(!drag&&ev.button===0){const i=pick(ev);if(i>=0)select(i)}
    hover(-1)
  })
  canvas.addEventListener('pointercancel',ev=>pointers.delete(ev.pointerId))
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('wheel',e=>{e.preventDefault();zTo=clamp(zTo*Math.exp(-e.deltaY*.0013),.57,3.7)},{passive:false})
  function control(action,i){
    if(action==='reset'){azTo=angle;to.set(0,1,0);zTo=1}
    if(action==='in'||action==='out')zTo=clamp(zTo*(action==='in'?1.25:.8),.57,3.7)
    if(action==='turn')azTo+=pi/2
    if(action==='focus'){to.set(sites[i][0],1,sites[i][1]);zTo=w<=700?1.7:1.55}
    if(action==='build'){
      building=!!i;hover(-1)
      if(i){to.set(0,0,0);azTo=angle;zTo=.78;expanded=true}
      if(!i&&expanded){expanded=false;to.set(0,1,0);zTo=1}
    }
    dirty=true
  }
  function tick(dt,speed){
    const ease=1-Math.exp(-dt*11)
    if(Math.abs(azTo-az)>.0002||Math.abs(zTo-zoom)>.0002||center.distanceTo(to)>.002){
      az+=(azTo-az)*ease;zoom+=(zTo-zoom)*ease;center.lerp(to,ease);dirty=true
    }
    if(!dirty&&!speed)return
    if(dirty)view()
    time+=dt*speed
    drive(dt*speed)
    const {lots}=readState()
    for(const {m,x,y,z,r,i} of particles){
      const t=(time*.34+r+30)%1
      m.visible=lots[i].shift>0
      m.position.set(x+t*t*1.45,y+t*2.64,z+.16*Math.sin(8*t))
      m.scale.setScalar(.43+t*1.74)
      m.material.opacity=.36*(1-t)
    }
    renderer.setRenderTarget(target);renderer.render(scene,cam)
    renderer.setRenderTarget(null);screen.render(renderer);dirty=false
  }
  window.addEventListener('resize',resize)
  resize();tick(0,0)
  return {images,sync,tick,control,hover}
}
