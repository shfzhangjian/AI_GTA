import {wanderers,stepWander} from './wander.js'
import {makeQueues} from './queues.js'
import {staff,cashier} from './jobs.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {loadGoods,makeShelf,makeItem,pullItem} from './goods.js'
import {loadCarts,makeCart,cartSlots,rollCart,openLift,makeCheckout,makeLift} from './carts.js'
import {loadPeople,makePerson} from './people.js'
import {goods,carts,people,cats,colors,override,priceAt,money,left,dist,clamp,diffAngle,cell} from './sim.js'
export const inks=['#00a389','#fc6444','#497df2','#ce48a0']
const vec=(...v)=>new T.Vector3(...v)
const loader=new GLTFLoader()
let decor,environment,renderer
const pi=Math.PI
const paper='#fff6da',green='#006a58',red='#ea4433',gold='#ffc13e'
const modern='Arial, "PingFang SC", "Microsoft Yahei", sans-serif'
const cache=new Map()
function memo(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
function texture(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 return tx
}
function add(root,ob,x=0,y=0,z=0,rot=0){
 ob.position.set(x,y,z);ob.rotation.y=rot;root.add(ob);return ob
}
const group=(root,...p)=>add(root,new T.Group(),...p)
function material(c){
 return typeof c==='string'?memo('m'+c,()=>new T.MeshStandardMaterial({color:c,roughness:.69})):c
}
function mesh(root,geo,c,x,y,z,rot=0){return add(root,new T.Mesh(geo,material(c)),x,y,z,rot)}
function box(g,c,x,y,z,w,h,d,r=0,rot=0){
 const geo=memo(['box',w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d))
 return mesh(g,geo,c,x,y,z,rot)
}
function ball(g,c,x,y,z,r){const b=mesh(g,memo('ball',()=>new T.SphereGeometry(1,10,7)),c,x,y,z);b.scale.setScalar(r);return b}
function cyl(g,c,x,y,z,top,base,h,n=16){
 return mesh(g,memo(['c',top,base,h,n].join(),()=>new T.CylinderGeometry(top,base,h,n)),c,x,y,z)
}
function plane(g,c,x,y,z,w,h,rot=0){
 return mesh(g,memo(['p',w,h].join(),()=>new T.PlaneGeometry(w,h)),c,x,y,z,rot)
}
function lettering(g,tx,x,y,z,w,h){
 const mat=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false})
 mat.userData.owned=true
 return plane(g,mat,x,y,z,w,h)
}
function put(g,id,x,y,z,size=1,rot=0){
 const m=add(g,decor.getObjectByName(id).clone(),x,y,z,rot)
 m.scale.setScalar(size);return m
}
function type(ctx,txt,x,y,sz,color,weight=900,align='center'){
 ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle'
 ctx.font=weight+' '+sz+'px '+modern;ctx.fillText(txt,x,y)
}
function rounded(ctx,x,y,w,h,r,c){
 ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
}
function blob(g,x,z,w,h,opacity=.28,rect=false){
 const map=memo('shadow'+rect,()=>texture(128,128,c=>{
   if(rect){
    c.filter='blur(7px)';rounded(c,14,19,100,89,14,'white')
   }else{
    const a=c.createRadialGradient(64,64,0,64,64,64)
    a.addColorStop(0,'white');a.addColorStop(.55,'#ffffff9d');a.addColorStop(1,'#ffffff00')
    c.fillStyle=a;c.fillRect(0,0,128,128)
   }
 }))
 const m=memo('s'+opacity+rect,()=>new T.MeshBasicMaterial({map,color:'#613820',transparent:true,depthWrite:false,opacity}))
 const p=plane(g,m,x,.012,z,w,h);p.rotation.x=-pi/2;p.renderOrder=1
 return p
}
// Bake the invariant architectural trim down to one draw per material.
function bake(g){
 g.updateWorldMatrix(true,true)
 const w=new T.Matrix4().copy(g.matrixWorld).invert()
 const byMat=new Map()
 g.traverse(o=>{
  if(!o.isMesh||!o.material?.isMeshStandardMaterial||o.material.map||o.material.vertexColors)return
  if(!byMat.has(o.material))byMat.set(o.material,[])
  byMat.get(o.material).push(o)
 })
 for(const [m,all] of byMat){
  if(all.length<3)continue
  const geos=all.map(o=>{
   const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   geo.applyMatrix4(new T.Matrix4().multiplyMatrices(w,o.matrixWorld))
   o.removeFromParent()
   return geo
  })
  const merged=mergeGeometries(geos)
  merged.userData.owned=true;mesh(g,merged,m,0,0,0)
 }
}
function shadows(ob,cast=true){
 ob.traverse(o=>{if(o.isMesh&&!o.material?.transparent){o.castShadow=cast;o.receiveShadow=true}})
 return ob
}
function lighting(scene,menu,icon=false){
 scene.environment=environment;scene.environmentIntensity=icon?.58:.38
 const sky=new T.HemisphereLight(0xfff8ef,0xf5d3bc,icon?1.5:1.11)
 scene.add(sky)
 const sun=new T.DirectionalLight(0xffefdb,menu?1.7:1.68)
 sun.position.set(-6,10,5);scene.add(sun)
 if(!icon){
   sun.castShadow=true
   const size=menu?6:17
   Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.1,far:40})
   const shadowSize=matchMedia('(pointer:coarse)').matches?1024:menu?2048:1536
   sun.shadow.mapSize.set(shadowSize,shadowSize)
   sun.shadow.bias=-.00028;sun.shadow.normalBias=.024;sun.shadow.radius=4
   if(!menu){sun.position.multiplyScalar(1.78);sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true}
 }
 const rim=new T.DirectionalLight(0xfff1d6,menu?1.06:.95);rim.position.set(3,5,-6);scene.add(rim)
 if(!icon){scene.background=new T.Color('#ffe8bd');scene.fog=new T.FogExp2('#ffedc8',menu?.043:.018)}
}
function tileFloor(g,menu){
 const tx=memo('floor',()=>{
  const tex=texture(1024,1024,(c,w,h)=>{
    c.fillStyle='#cbbbb0';c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     const x=i*128+1,y=j*128+1
     rounded(c,x,y,127,127,3,'#fffbe7')
     rounded(c,x+1,y+1,126,126,2,(i+j)%2?'#dcc4ac':'#f5e6c9')
    }
    for(let i=0;i<10000;i++){c.fillStyle=i%2?'#8558000b':'#ffffff2a';c.fillRect(Math.random()*w,Math.random()*h,2,2)}
  })
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,4)
  return new T.MeshStandardMaterial({map:tex,roughness:.44,metalness:.028})
 })
 const f=plane(g,menu?tx:memo("gamefloor",()=>{const m=tx.clone();m.color.set("#f3f0ee");return m}),0,0,0,24,24);f.rotation.x=-pi/2;f.receiveShadow=true
 if(!menu)box(g,'#479681',0,-.28,0,24.1,.54,24.1,.18)
}
function banner(g,text,sub,x,y,z,w,h,c,angle=0){
 const a=group(g,x,y,z,angle)
 box(a,c,0,0,0,w,h,.108,.06)
 const tx=texture(768,192,(ctx,Y,H)=>{
  type(ctx,text,384,sub?78:98,sub?100:114,paper)
  if(sub)type(ctx,sub,384,154,34,'#fff2b3')
 })
 lettering(a,tx,0,0,.058,w*.99,h*.99)
}
function garland(g,x,y,z,w,theme){
 const spring=theme==='spring',daily=theme==='daily'
 const bulb=new T.MeshBasicMaterial({color:'#ffeabb'})
 for(let i=0;i<=40;i++){
  const a=x+w*(i/40-.5),b=y-.35*Math.sin(i*pi/20)**2
  ball(g,spring?'#ac3026':green,a,b,z,.111)
  if(i%2===0)ball(g,(daily?[gold,'#26b297',red]:[gold,red,bulb])[i%3],a,b-.075,z+.058,.061)
 }
 for(const i of [-1,0,1]){
  if(spring)put(g,'Lantern',x+i*w*.48,y-.31,z+.18,.63)
  else if(!daily)put(g,'Wreath',x+i*w*.46,y-.24,z+.15,.59)
 }
}
function wall(scene,theme,angle,x,z,menu=false){
 const g=group(scene,x,0,z,angle),c=theme==='spring'?'#b72820':green
 box(g,paper,0,3.1,0,23.9,6.2,.22)
 box(g,'#ca8151',0,.48,.12,23.9,.94,.2)
 box(g,'#844c33',0,.19,.2,23.9,.24,.18)
 box(g,c,0,4.83,.13,23.9,1.32,.22)
 box(g,gold,0,4.18,.25,23.9,.09,.14)
 for(let i=-11;i<=11;i+=2){
  if(!menu&&Math.abs(i)<2)continue
  box(g,'#ae7040',i,.56,.24,.04,.69,.025)
  box(g,'#a0c7c4',i,2.46,.12,1.96,2.86,.08)
  box(g,'#d0f4ee',i,2.52,.18,1.84,2.67,.08)
  box(g,paper,i,2.15,.23,1.89,.075,.05)
  box(g,paper,i,2.47,.23,.082,2.76,.05)
 }
 for(const i of [-8,-4,0,4,8]){
   if(!menu&&i===0)continue
   for(let j=0;j<10;j++){
     const col=j%2?paper:(i%8===0?'#e65039':c)
     box(g,col,i-1.8+j*.4,3.89,.58,.401,.16,1.02,.03).rotation.x=.37
     box(g,col,i-1.8+j*.4,3.63,1.024,.4,.33,.105,.05)
   }
   const id=(i+8)/4%4
   banner(g,cats[id],['FRESH MARKET','MILK & JUICE','BAKERY','GROCERY'][id],i,4.83,.31,3.27,1.07,c)
 }
 if(menu)for(const i of [-8,0,8])garland(g,i,3.49,1.1,7.8,theme)
 bake(g)
}
function letteringPrice(s,t){
 const changed=override(s,t),sale=left(s,t)||changed
 return texture(512,160,(c,w,h)=>{
   const bg=sale?red:colors[goods[s.id].cat]
   rounded(c,2,3,508,154,30,paper)
   rounded(c,10,11,492,138,24,bg)
   rounded(c,239,18,254,124,19,'#fff8df')
   type(c,goods[s.id].name,124,sale?55:84,goods[s.id].name.length>3||sale?46:56,'white')
   if(sale)type(c,changed?'临时改价':'限时特卖',124,111,41,'#ffef8e')
   type(c,'¥'+money(priceAt(s,t)),366,86,76,sale?red:'#3d3428')
 })
}
function priceTag(root,s,t,y,rot=0){
 const a=group(root,0,y,0,rot)
 box(a,'#989884',0,-.329,-.06,.024,.462,.024)
 const tx=letteringPrice(s,t)
 const tag=lettering(a,tx,0,0,.022,1.51,.473)
 tag.material.side=T.DoubleSide
 return tag
}
function festival(scene,theme,x,z,k=1,rot=0){
 if(theme==='daily'){
   const g=group(scene,x,0,z)
   cyl(g,'#d98052',0,.29,0,.38,.27,.58)
   for(let i=0;i<12;i++){
     const a=i*2.39,b=ball(g,['#639a45','#2b8856','#9db843'][i%3],.23*Math.cos(a),1+.28*Math.cos(i),.23*Math.sin(a),.27)
     b.scale.y=.62;b.rotation.z=Math.cos(a)*.6
   }
   return g
 }
 const t=put(scene,theme==='christmas'?'Evergreen':'Kumquat',x,0,z,k,rot)
 blob(scene,x,z,k*2.65,k*2.4,.34)
 return t
}
export async function initRenderer(canvas){
 if(globalThis.MARKET_MODELS)T.DefaultLoadingManager.setURLModifier(url=>globalThis.MARKET_MODELS[url]||url)
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.autoClear=false
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 environment=pm.fromScene(room,.04).texture
 pm.dispose();room.dispose()
 await Promise.all([loadGoods(),loadCarts(),loadPeople(),loader.loadAsync('/models/holiday.glb').then(g=>decor=g.scene)])
}
export const icons={}
export function portraits(){
 renderer.setPixelRatio(1);renderer.setSize(200,200,false);renderer.setClearColor(0,0)
 const scene=new T.Scene()
 lighting(scene,true,true)
 const cam=new T.OrthographicCamera(-1,1,1,-1,.01,40)
 for(const [kind,dict] of Object.entries({face:{...people,clerk:'店员'},cart:carts,food:goods})){
  for(const id of Object.keys(dict)){
   const person=kind==='face'?makePerson(id):null
   person?.update(.02,0,false,0,0)
   const m=person?.root||(kind==='cart'?makeCart(id):makeItem(id))
   scene.add(m)
   const bb=new T.Box3().setFromObject(m),size=bb.getSize(vec()),center=bb.getCenter(vec())
   let w=kind==='face'?.86:kind==='cart'?1.55:Math.max(size.x,size.y,size.z)*1.33
   if(person)center.y=bb.max.y-w*.45
   cam.position.copy(center).add(kind==='face'?vec(.62,.32,3.6):kind==='cart'?vec(2.9,1.8,2.54):vec(1.6,1.32,3.9))
   cam.lookAt(center);cam.zoom=2/w;cam.updateProjectionMatrix()
   renderer.clear();renderer.render(scene,cam)
   const png=renderer.domElement.toDataURL('image/png').split(',')[1]
   icons[id]=URL.createObjectURL(new Blob([Uint8Array.from(atob(png),c=>c.charCodeAt(0))],{type:'image/png'}))
   scene.remove(m)
  }
 }
}
export function resize(){
 const ratio=Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.35:1.75,Math.sqrt(3100000/(innerWidth*innerHeight)))
 renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
}
function outfit(id,cart){
 const actor=makePerson(id),root=new T.Group()
 add(root,actor.root)
 blob(root,0,.05,.95,.76,.44)
 if(cart){
  actor.cart=add(root,makeCart(cart))
  blob(root,0,.96,1.09,1.22,.36)
 }
 shadows(root)
 actor.update(.016,0,!!cart,0,0)
 return {...actor,root}
}
function grocery(id,x,y,z,s,ax=0,az=0,ay=0){
 const ob=makeItem(id);ob.position.set(x,y,z);ob.scale.setScalar(s);ob.rotation.set(ax,ay,az);return ob
}
function fullCart(g){
 const list=[
  ['melon',-.016,.793,.98,1.05],['juice',.134,.875,.77,1.13],['orange',.13,.87,1.205,1.05],
  ['milk',-.121,1.064,.776,1.23,0,.14],['milk',.117,1.044,.845,1.16,.07,-.24],
  ['bread',.062,1.165,.735,1.41,.33,.19],['bread',-.108,1.158,.951,1.59,.34,.43],
  ['chips',.089,1.076,1.098,1.12,.21,-.19,.3],['apple',-.131,1.012,1.191,1.22],['orange',.045,.995,1.231,1.22],
  ['carrot',.192,1.089,1.19,1.35,.21,-.83,.4]
 ]
 for(const row of list)g.add(shadows(grocery(...row)))
}
// A shallow depth of field in the opening shot, with the character and
// trolley both in focus. Navigation and split screens skip this pass.
function portraitLens(){
 const target=new T.WebGLRenderTarget(2,2,{samples:4,depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)})
 const post=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,10)
 cam.position.z=1
 const uniforms={source:{value:target.texture},distanceMap:{value:target.depthTexture},stepUV:{value:new T.Vector2()}}
 const blur=new T.ShaderMaterial({
  uniforms,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 v;
   uniform sampler2D source, distanceMap;
   uniform vec2 stepUV;
   void main(){
    float value=texture2D(distanceMap,v).r;
    float depth=1.8/(60.-value*59.97);
    float r=smoothstep(5.0,9.5,depth);
    vec3 outC=texture2D(source,v).rgb;
    if(r>.016){
      float total=1.;
      vec2 delta=vec2(.86,.51);
      for(int i=1;i<=20;i++){
       float k=float(i)*.05;
       vec2 q=v+delta*stepUV*r*sqrt(k);
       float factor=1.-.55*k;
       outC+=texture2D(source,q).rgb*factor;
       total+=factor;
       delta=mat2(-.737369,.67549,-.67549,-.737369)*delta;
      }
      outC/=total;
    }
    outC=mix(vec3(dot(outC,vec3(.2126,.7152,.0722))),outC,1.08);
    outC*=1.025-.165*dot(v-.5,v-.5);
    gl_FragColor=vec4(outC,1.);
    #include <colorspace_fragment>
   }`
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),blur);post.add(quad)
 return {render(scene,camera){
   const w=renderer.domElement.width,h=renderer.domElement.height
   target.setSize(w,h)
   uniforms.stepUV.value.set(.0052*h/w,.0052)
   renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera)
   renderer.setRenderTarget(null);renderer.clear();renderer.render(post,cam)
 },dispose(){
   target.dispose();blur.dispose();quad.geometry.dispose()
 }}
}
export function lobby(theme){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.03,60)
 lighting(scene,true);tileFloor(scene,true)
 const lens=portraitLens();scene.userData.lens=lens
 wall(scene,theme,0,0,-7.22,true)
 wall(scene,theme,-pi/2,7.51,0,true)
 const xmas=theme==='christmas',spring=theme==='spring'
 const color=spring?'#c13928':green
 const background=group(scene)
 box(background,'#fff7de',0,5.98,0,20,.17,18)
 for(let j=-3;j<=3;j++){
   box(background,'#d4a96e',j*2.2,5.8,0,.16,.28,15)
   for(const z of [-4,-1,2]){
    cyl(background,green,j*2.2,4.62,z,.016,.016,2.45,6)
    cyl(background,j%2?red:gold,j*2.2,3.43,z,.165,.42,.38)
    ball(background,new T.MeshBasicMaterial({color:0xfff7da}),j*2.2,3.239,z,.145)
   }
 }
 for(let i=-3;i<=3;i++){
   const x=i*2.18
   const g=add(scene,makeShelf(['milk','yogurt','cola','juice','milk','tea','oil'][i+3]),x,0,-5.82)
   g.scale.set(.65,1.36,1)
   blob(scene,x,-5.82,2.92,2.27,.39,true)
 }
 const backSign=group(scene,1.26,2.57,-5.12)
 banner(backSign,spring?'好  年  货':xmas?'圣  诞  市  集':'鲜  活  市  集',spring?'HAPPY NEW YEAR':xmas?'MERRY CHRISTMAS':'FRESH MARKET',0,0,0,2.64,.854,red)
 for(const i of [-1,1])box(backSign,'#88613c',i*1.19,1.54,0,.019,2.14,.019)
 garland(background,.7,3.38,-3.82,7.66,theme)
 const display=(id,x,z,a,price,h=1)=>{
   const g=group(scene,x,0,z,a)
   const shelf=add(g,makeShelf(id));shelf.scale.y=h
   blob(g,0,0,4.54,2.29,.38,true)
   if(price)priceTag(g,{id,price},0,goods[id].cat===0?1.51*h:1.99*h)
   shadows(g);return g
 }
 display('bread',-2.58,-2.96,.42,9.9)
 display('milk',4.53,-2.64,-.45,8.9)
 display('orange',3.49,-.63,-1.32,5.9,.91)
 display('apple',-2.29,.62,1.29,5.8,.91)
 const tree=festival(scene,theme,-.545,-2.217,.75)
 shadows(tree)
 if(spring)for(const i of [-1,1])put(scene,'Lantern',-.3+i*.52,2.56,-2.22,.535)
 const npc=outfit('clerk')
 add(scene,npc.root,3.705,0,-3.688,-.35)
 const granny=outfit('gran','swift')
 add(scene,granny.root,-2.49,0,-.96,1.55)
 const hero=outfit('mom','classic')
 add(scene,hero.root,1.246,0,.03,-.956)
 fullCart(hero.root)
 bake(background)
 const sparkle=texture(64,64,(ctx)=>{
  const d=ctx.createRadialGradient(32,32,0,32,32,32)
  d.addColorStop(0,'#fff8d3');d.addColorStop(.18,'#fff3ab');d.addColorStop(.33,'#ffd66366');d.addColorStop(1,'#ffcf4e00')
  ctx.fillStyle=d;ctx.fillRect(0,0,64,64)
 })
 const stars=[]
 if(xmas)for(let i=0;i<47;i++){
  const a=i*2.4,b=.58+i*.046,r=1.09-b*.315
  const o=new T.Sprite(new T.SpriteMaterial({map:sparkle,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}))
  add(scene,o,tree.position.x+r*Math.cos(a),b,tree.position.z+r*Math.sin(a));stars.push(o)
 }
 scene.updateMatrixWorld(true)
 return {
 scene,
 draw(dt,t){
  hero.update(dt,0,true,0,0);npc.update(dt,0,false,0,0);granny.update(dt,0,true,0,0)
  stars.forEach((o,i)=>o.scale.setScalar(.164+.091*Math.sin(i*33+t*2)))
  cam.aspect=innerWidth/innerHeight
  const mobile=cam.aspect<.92
  cam.fov=mobile?Math.max(50,24/cam.aspect):30.5
  const shift=mobile?.733:(1.71-cam.aspect)*.51
  cam.position.set(shift+.053*Math.sin(t*.22),mobile?1.63:1.46,4.97+.041*Math.cos(t*.22))
  cam.lookAt(shift,mobile?.795:.92,0)
  cam.updateProjectionMatrix()
  renderer.setScissorTest(false);lens.render(scene,cam)
 }}
}
function groundRing(g,c,r,w=.052){
 const b=mesh(g,memo(['ring',r,w].join(),()=>new T.RingGeometry(r-w,r,64)),memo('beacon'+c,()=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide})),0,.029,0)
 b.rotation.x=-pi/2;return b
}
function sign(g,text,y,c,w=1.76){
 const tx=texture(512,146,(a)=>{
   rounded(a,0,0,512,146,39,paper);rounded(a,7,7,498,132,33,c)
   type(a,text,256,78,72,'#fffbea')
 })
 const tag=lettering(g,tx,0,y,0,w,w*.286);tag.rotation.x=-.72
 return tag
}
function seasonalTrim(g,theme,id){
 if(theme==='daily')return
 const spring=theme==='spring',fruit=goods[id].cat===0
 const mat=memo('trim'+theme,()=>{
   const tx=texture(768,96,(c,w,h)=>{
     c.lineCap='round';c.lineJoin='round'
     const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
     for(let x=0;x<=w;x+=192){
       if(x<w){
        c.strokeStyle=spring?'#d93d21':'#086139';c.lineWidth=13
        c.beginPath();c.moveTo(x,11);c.quadraticCurveTo(x+96,115,x+192,11);c.stroke()
        for(let i=0;i<18;i++){
         const t=i/18,a=x+t*192,b=11+t*(1-t)*208
         if(!spring)dot(a,b,10+i%3,['#087747','#0d8955','#126c42'][i%3])
         if(i%3===0)dot(a,b,6.6,i%2?'#f64e25':'#ffe87f')
        }
       }
       if(spring){
        rounded(c,x-6,58,12,29,4,'#ffd04f')
        rounded(c,x-20,15,40,45,15,'#ff3820')
        rounded(c,x-8,15,16,45,8,'#e02414')
        rounded(c,x-11,10,22,7,3,gold)
        rounded(c,x-11,55,22,7,3,gold)
       }else{
        for(const side of [-1,1]){
         c.fillStyle='#f03a1c';c.beginPath()
         c.moveTo(x,19);c.lineTo(x+side*17,57);c.lineTo(x+side*19,43);c.lineTo(x+side*33,46);c.closePath();c.fill()
         dot(x+17*side,19,15,'#fc482c')
        }
        dot(x,21,10,'#ffb21f')
       }
     }
   })
   return new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.28})
 })
 for(const dir of [-1,1]){
  const dx=fruit?.704:.69
  plane(g,mat,0,fruit?.70:1.64,dir*dx,3.21,.36,dir===1?0:pi)
 }
}
function staffHat(actor,theme){
 if(theme==='daily')return
 const hat=group(actor.root.getObjectByName('clerk_head'))
 const bounds=new T.Box3().setFromObject(hat.parent)
 const top=hat.parent.worldToLocal(vec(0,bounds.max.y,0))
 hat.position.y=top.y-.064
 const c=theme==='spring'?'#be291c':'#d93926'
 const rim=theme==='spring'?'#ffbd44':'#fff6df'
 cyl(hat,rim,0,.03,0,.242,.244,.082,18)
 const cap=cyl(hat,c,.019,.172,0,.066,.24,.237,18)
 cap.rotation.z=-.15
 ball(hat,rim,.074,.308,0,.073)
}
function makeFloor(run,index){
 const theme=run.plan.theme,spring=theme==='spring'
 const scene=new T.Scene()
 lighting(scene,false);tileFloor(scene,false)
 wall(scene,theme,0,0,-11.84);wall(scene,theme,-pi/2,11.84,0);wall(scene,theme,pi/2,-11.84,0)
 const trim=group(scene)
 const aisle=spring?'#b52a20':'#058577'
 for(const dir of [-1,1]){
  const x=dir*6.65
  banner(trim,(index+1)+'F · '+run.plan.floors[index].name,'MARKET  DASH',x,2.61,-11.47,3.75,1.12,aisle)
  if(theme!=='daily'){
   garland(trim,x,3.88,-11,7.2,theme)
   for(const z of [-8.4,-2.65,2.65,8.4]){
    put(trim,spring?'Lantern':'Wreath',dir*11.31,2.18,z,.93,-dir*pi/2)
   }
  }
  for(const z of [-10.65,10.75])festival(trim,theme,dir*10.62,z,.78)
  for(let j=0;j<3;j++){
    const z=(j-1)*5.5
    banner(trim,String.fromCharCode(65+j)+'  区',null,dir*11.46,2.39,z,2.14,.83,red,-dir*pi/2)
  }
  box(trim,aisle,dir*8.44,.25,11.85,6.72,.52,.28,.055)
  box(trim,gold,dir*8.44,.56,11.85,6.72,.11,.31,.035)
 }
 box(trim,aisle,0,.004,10.76,3.2,.01,1.37,.008)
 const logo=lettering(trim,texture(600,160,c=>{type(c,theme==='christmas'?'★   圣 诞 市 集   ★':spring?'◆   年 货 大 街   ◆':'M A R K E T   D A S H',300,82,47,paper)}),0,.016,10.88,3.01,.78)
 logo.rotation.x=-pi/2
 bake(trim)
 const displays=new Map(),pickables=[],npcs=[]
 for(const o of run.levels[index]){
   const root=group(scene,o.x,0,o.z)
   const model=add(root,o.s?makeShelf(o.s.id):o.type==='cash'?makeCheckout():makeLift(),0,0,0,o.s?.rot?pi/2:0)
   model.traverse(m=>{if(m.isMesh)m.userData.pick=o})
   pickables.push(model)
   blob(root,0,0,o.w*2.65,o.h*3.35,.31,true)
   let label
   if(o.s){
    const y=goods[o.s.id].cat===0?1.52:1.97
    seasonalTrim(model,theme,o.s.id)
    label=priceTag(root,o.s,0,y)
    label.rotation.x=-.8
   }else if(o.type==='cash'){
    label=sign(root,'收 银 台',2.15,green)
    const clerk=outfit('clerk')
    staffHat(clerk,theme)
    add(scene,clerk.root,o.x,0,11.18,pi)
    npcs.push({actor:clerk,still:true,desk:o})
   }else label=sign(root,'↕  电 梯',3.15,aisle)
   label.userData.pick=o;pickables.push(label)
   displays.set(o,{root,model,label,sale:!!o.s?.sale,door:0,id:o.s?.id,tag:o.s?.id+'-'+priceAtSafe(o,0)})
 }
 for(const pose of wanderers(run,index)){
  const {x,z,i,angle}=pose,id=['clerk','gran','student','man','mom'][i]
  const actor=outfit(id,i===3?'swift':null)
  if(id==='clerk')staffHat(actor,theme)
  add(scene,actor.root,x,0,z,angle)
  npcs.push({actor,pose})
 }
 scene.updateMatrixWorld(true)
 return {scene,displays,npcs,pickables,index,line:index===0&&run.queues?makeQueues(scene,run):null}
}
const priceAtSafe=(o,t)=>o.s?priceAt(o.s,t)+'-'+override(o.s,t)+'-'+(left(o.s,t)>0):''
function simulateStaff(level,run,dt){
 level.line?.update(dt)
 stepWander(run,dt,level.index)
 const active=run.players.filter(p=>!p.absent&&p.floor===level.index)
 for(const n of level.npcs){
   const actor=n.actor
   if(n.still){
     actor.root.visible=!active.some(p=>cashier(p)&&p.x===n.desk.x)
     const scanning=active.find(p=>p.counter?.x===actor.root.position.x&&run.time-p.finish<1.7)
     actor.update(dt,0,false,scanning?(run.time*2.3)%1:0,0)
     continue
   }
   const {x,z,angle,speed,reach}=n.pose
   actor.update(dt,speed,!!actor.cart,reach,0)
   actor.root.position.set(x,0,z);actor.root.rotation.y=angle
   if(actor.cart)rollCart(actor.cart,dt*speed,0)
 }
 for(const [o,v] of level.displays){
   if(o.type==='lift'){
    const want=active.some(p=>dist(p,o)<3.03)
    v.door=clamp(v.door+dt*(want?2:-1.7),0,1)
    openLift(v.model,v.door)
   }
   if(o.s){
    const tag=o.s.id+'-'+priceAtSafe(o,run.time)
    if(v.tag===tag)continue
    if(v.id!==o.s.id){
      const old=v.model
      old.removeFromParent();old.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
      const m=add(v.root,makeShelf(o.s.id),0,0,0,o.s.rot?pi/2:0)
      m.traverse(child=>{if(child.isMesh)child.userData.pick=o})
      seasonalTrim(m,run.plan.theme,o.s.id)
      level.pickables[level.pickables.indexOf(old)]=m
      v.model=m;v.id=o.s.id
      v.label.position.y=goods[o.s.id].cat===0?1.52:1.97
    }
    v.label.material.map.dispose()
    v.label.material.map=letteringPrice(o.s,run.time);v.tag=tag
   }
 }
}
function createGuide(ink){
 const g=new T.Group()
 const v=new T.Shape()
 v.moveTo(0,-.18);v.lineTo(.23,.056);v.lineTo(.154,.14);v.lineTo(0,.003);v.lineTo(-.154,.14);v.lineTo(-.23,.056)
 v.closePath()
 const geo=memo('chevrons',()=>new T.ShapeGeometry(v));geo.rotateX(pi/2)
 const mat=memo('go'+ink,()=>new T.MeshBasicMaterial({color:ink,side:T.DoubleSide}))
 const arrows=new T.InstancedMesh(geo,mat,160);arrows.frustumCulled=false;g.add(arrows)
 const tmp=new T.Object3D()
 return {root:g,update(p,t){
   const points=p.auto?p.path:p.nav?p.navpath:[]
   let n=0,d=.73+(t*1.1)%.615,prev=p
   for(const pt of points){
     const len=dist(pt,prev)
     const a=Math.atan2(pt.x-prev.x,pt.z-prev.z)
     while(d<len&&n<160){
       tmp.position.set(prev.x+Math.sin(a)*d,.039,prev.z+Math.cos(a)*d)
       tmp.rotation.y=a+pi;tmp.updateMatrix()
       arrows.setMatrixAt(n++,tmp.matrix);d+=.615
     }
     d-=len;prev=pt
   }
   arrows.count=n;arrows.instanceMatrix.needsUpdate=true
 }}
}
function playCharacter(p){
 const root=new T.Group(),actor=outfit(p.id,p.cart)
 add(root,actor.root,0,0,staff(p)?0:-.55)
 groundRing(root,'#fff5c9',.88,.11);groundRing(root,inks[p.n],.855,.07).position.y=.036
 const guide=createGuide(inks[p.n]),cam=new T.PerspectiveCamera(43,1,.12,42)
 return {root,actor,cam,guide,slots:staff(p)?[]:cartSlots(p.cart),x:p.x,z:p.z,bag:new Map(),rect:null,viewFloor:-1}
}
function unload(model,entry,p,index){
 const t=clamp((model.paid-index*.68/p.bag.length)/.98,0,1)
 if(!t)return
 const mesh=entry.mesh
 if(!entry.origin){
   entry.origin=mesh.getWorldPosition(vec())
   model.root.parent.attach(mesh)
 }
 const {x,z}=p.counter
 if(t<.45){
  const f=t/.45
  mesh.position.lerpVectors(entry.origin,vec(x-.77,1.114,z-.13),f)
  mesh.position.y+=.63*Math.sin(f*pi)
 }else if(t<.78){
  mesh.position.set(x-.77+.95*(t-.45)/.33,1.114,z-.13)
 }else{
  const f=(t-.78)/.22
  mesh.position.set(x+.18+.70*f,1.114+.53*Math.sin(f*pi),z-.13)
  mesh.scale.setScalar(.8*(1-f))
  mesh.visible=f<1
 }
}
function settle(model,item,p,i,run){
 const [x,y,z]=model.slots[i],entry=model.bag.get(item.uid)
 const obj=entry.mesh
 const round=['apple','orange','melon','cola'].includes(item.id)
 const bouncy=['bread','chips','biscuit','donut'].includes(item.id)
 const finish=vec(x,y,z)
 let scale=item.id==='melon'?.72:item.id==='bread'?.68:p.cart==='swift'?.8:.88
 if(entry.start){
  const t=clamp((run.time-entry.startTime)/.72,0,1)
  const hand=model.actor.root.getObjectByName(p.id+(entry.side===1?'_handL':'_handR'))
  const grip=hand.getWorldPosition(vec())
  if(t<.39)obj.position.lerpVectors(entry.start,grip,t/.39)
  else{
    const u=clamp((t-.39)/.61,0,1)
    obj.position.lerpVectors(grip,model.actor.root.localToWorld(finish),u)
    obj.position.y+=Math.sin(u*pi)*(bouncy?.4:round?.245:.19)
    obj.rotation.z=Math.sin(u*pi)*(round?2.74:bouncy?.67:.24)
  }
  obj.scale.setScalar(scale)
  if(t>=1){entry.start=null;model.actor.root.add(obj)}
 }else{
  const u=clamp((run.time-entry.startTime-.72)*2.36,0,1)
  const wobble=Math.sin(u*pi*(p.cart==='swift'?3:2))*(1-u)*(p.cart==='max'?.46:p.cart==='swift'?1.42:1)
  const shift=(p.cart==='max'?.018:.042)*p.turn
  obj.position.set(x-shift,y+Math.abs(wobble)*(bouncy?.099:.04),z)
  obj.rotation.z=(round?.21:.09)*wobble-p.turn*.084
  obj.scale.setScalar(scale)
 }
}
export function viewport(n,i){
 const split=n>1,portrait=innerWidth/innerHeight<1.32
 const rows=n>2||split&&portrait?2:1
 const cols=n>2||split&&!portrait?2:1
 const w=innerWidth/cols,h=innerHeight/rows
 return {x:(i%cols)*w,y:Math.floor(i/cols)*h,w:n===3&&i===2?innerWidth:w,h}
}
export function gameWorld(run,local=null){
 const visible=local==null?run.players:[run.players[local]]
 const levels=new Map(),models=run.players.map(playCharacter)
 const things=new Map(),ray=new T.Raycaster()
 function level(i){
  if(!levels.has(i))levels.set(i,makeFloor(run,i))
  return levels.get(i)
 }
 function addDrop(o,pos){
   const root=group(level(o.floor).scene,o.x,0,o.z),mesh=add(root,makeItem(o.item.id))
   groundRing(root,inks[o.owner],.39,.055);blob(root,0,0,.52,.52,.36)
   mesh.traverse(v=>v.userData.pick=o)
   things.set(o,{root,mesh,start:pos?pos.sub(root.position):vec(0,.149,0)})
 }
 function tick(dt){
   const t=run.time
   for(const p of run.players){
    const m=models[p.n],l=level(p.floor)
    if(m.viewFloor!==p.floor){
      m.viewFloor=p.floor;m.x=p.x;m.z=p.z
      l.scene.add(m.root,m.guide.root)
    }
    m.root.position.set(p.x,0,p.z)
    if(p.finish){
     m.paid=(m.paid||0)+dt
     const angle=Math.atan2(p.counter.x-p.x,p.counter.z-p.z)
     m.root.rotation.y+=clamp(diffAngle(angle,m.root.rotation.y),-dt*5,dt*5)
    }else m.root.rotation.y=p.angle
    m.actor.update(dt,p.speed,!staff(p),p.reach,p.turn,p.side,p.ground)
    if(m.actor.cart)rollCart(m.actor.cart,dt*p.speed,p.turn)
    m.guide.update(p,t)
   }
   for(const {p,o,item,type} of run.events.splice(0)){
     const m=models[p.n],l=level(o.floor)
     if(type==='take'){
       const start=o.type==='drop'?vec(o.x,.13,o.z):pullItem(l.displays.get(o).model,p)
       const mesh=add(l.scene,makeItem(item.id))
       m.bag.set(item.uid,{mesh,start,startTime:t,side:p.side})
     }
     if(type==='fall'){
       const pos=m.bag.get(item.uid)?.mesh.getWorldPosition(vec())||vec(p.x,1,p.z)
       addDrop(o,pos)
     }
   }
   for(const p of run.players){
    const m=models[p.n]
    for(const [id,e] of m.bag)if(!p.bag.some(i=>i.uid===id)){
      e.mesh.removeFromParent();m.bag.delete(id)
    }
    p.bag.forEach((item,i)=>{
     // A resumed connection can have items older than its first event.
     if(!m.bag.has(item.uid))m.bag.set(item.uid,{mesh:add(m.actor.root,makeItem(item.id)),start:null,startTime:-1})
     const entry=m.bag.get(item.uid)
     if(p.finish)unload(m,entry,p,i)
     else settle(m,item,p,i,run)
    })
   }
   for(const o of run.drops)if(!things.has(o))addDrop(o)
   for(const [o,{root,mesh,start}] of things){
     if(!run.drops.includes(o)){root.removeFromParent();things.delete(o);continue}
     const f=clamp((t-o.born)*1.6,0,1)
     mesh.position.lerpVectors(start,vec(0,.149,0),f)
     mesh.position.y+=Math.sin(f*pi)*.55+.04*Math.sin(t*3)
     mesh.rotation.set(f*pi*2,f*2.1,.18)
   }
   for(const i of new Set(run.players.map(p=>p.floor)))simulateStaff(level(i),run,dt)
 }
 function draw(dt){
   tick(dt)
   renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
   renderer.setClearColor('#23483e',1);renderer.clear()
   renderer.setScissorTest(true)
   for(const p of visible){
    const m=models[p.n],{cam}=m,l=level(p.floor)
    const {x,y,w,h}=m.rect=viewport(visible.length,local==null?p.n:0)
    const r=1-Math.exp(-dt*7)
    m.x+=(p.x-m.x)*r;m.z+=(p.z-m.z)*r
    cam.aspect=w/h
    const d=clamp(1.25/cam.aspect,1,1.43)
    const x0=clamp(m.x,-9.3,9.3),z0=clamp(m.z,-9.36,8.36)
    cam.position.set(x0,8.6*d,z0+6.65*d)
    cam.lookAt(x0,.14,z0-.94);cam.updateProjectionMatrix()
    for(const other of models)other.guide.root.visible=other===m&&!p.finish
    for(const [o,f] of l.displays){
      const inFront=(o.type==='cash'&&p.finish)||o.z>p.z&&o.z-p.z<2.21&&Math.abs(o.x-p.x)<o.w+.32
      f.label.visible=!inFront
    }
    renderer.setViewport(x,innerHeight-y-h,w,h)
    renderer.setScissor(x,innerHeight-y-h,w,h)
    renderer.render(l.scene,cam)
   }
   renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
 }
 return {draw,follow(n){
   if(local==null||!run.players[n])return
   local=n;visible[0]=run.players[n]
   models[n].x=visible[0].x;models[n].z=visible[0].z
 },marker(n){
   const pos=models[n].actor.root.localToWorld(vec(0,2.26,0)).project(models[local].cam)
   if(Math.abs(pos.x)>.98||Math.abs(pos.y)>.98||pos.z>1)return null
   return [(pos.x+1)*innerWidth/2,(1-pos.y)*innerHeight/2]
 },dispose(){
   for(const l of levels.values())disposeScene(l.scene)
 },pick(x,y){
  for(const p of visible){
    const m=models[p.n],r=m.rect
    if(!r||x<r.x||x>r.x+r.w||y<r.y||y>r.y+r.h)continue
    const l=level(p.floor)
    ray.setFromCamera(new T.Vector2((x-r.x)/r.w*2-1,1-(y-r.y)/r.h*2),m.cam)
    const drops=run.drops.filter(o=>o.floor===p.floor&&o.owner===p.n).map(o=>things.get(o)?.mesh).filter(Boolean)
    const hit=ray.intersectObjects([...drops,...l.pickables],true).find(hit=>hit.object.visible&&hit.object.userData.pick)
    let target=hit?.object.userData.pick
    if(!target){
     const pt=ray.ray.intersectPlane(new T.Plane(vec(0,1,0),0),vec())
     if(pt)target={x:clamp(pt.x,-10.2,10.2),z:clamp(pt.z,-10.2,10.2)}
    }
    return {p,target}
  }
 }}
}
export function disposeScene(scene){
 scene.userData.lens?.dispose()
 scene.traverse(o=>{
   if(o.geometry?.userData.owned)o.geometry.dispose()
   if(o.material?.userData.owned){o.material.map?.dispose();o.material.dispose()}
   if(o.isInstancedMesh)o.dispose()
   if(o.isSprite){o.material.map?.dispose();o.material.dispose()}
   if(o.shadow)o.shadow.dispose()
 })
 scene.clear()
}
