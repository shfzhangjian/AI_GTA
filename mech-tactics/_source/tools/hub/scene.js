import * as T from 'three'
import {Field} from '../../src/field.js'
import {tex} from '../../src/terrain.js'
import {createGame} from '../../src/rules.js'
const v=(...x)=>new T.Vector3(...x)
const f=new Field(document.createElement('canvas')),s=f.scene,r=f.renderer
f.frame=f.makePortraits=()=>{}
window.shot=async final=>{
await f.load(createGame().units)
f.terrain(1.1,null,1)
f.selector.visible=false
const cam=new T.PerspectiveCamera(34,16/9,.03,260)
const center=v(-3.77,3.5,-8.6)
cam.position.copy(center).add(v(0,1.89,4.7));cam.lookAt(center);cam.rotateZ(-.14)
cam.setViewOffset(1920,1080,-164,14,1920,1080)
cam.updateMatrixWorld()
s.background=new T.Color(0xa5e7ff)
s.fog=new T.FogExp2(0x8cd9ed,.035)
const sun=s.children.find(x=>x.castShadow&&x.isDirectionalLight)
sun.position.copy(center).add(v(8,9,4));sun.target.position.copy(center);s.add(sun.target)
sun.intensity=3.65
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9})
const rim=s.children.find(x=>!x.castShadow&&x.isDirectionalLight)
rim.color.set(0x62ddff);rim.intensity=4.5;rim.position.set(-3,2,-5)
const hemi=s.children.find(x=>x.isHemisphereLight);hemi.color.set(0xb9ddff);hemi.groundColor.set(0x6384bd);hemi.intensity=1.1
const mechs={}
for(const m of f.units.values()){m.root.visible=m.shadow.visible=false;mechs[m.unit.team+m.unit.type]=m}
const hero=mechs.bluefalcon,root=hero.root
root.visible=true;hero.pose(0)
root.position.copy(center)
root.scale.setScalar(1.03)
hero.body.position.y=-1.64
root.rotation.set(.61,.44,-.21,'YXZ')
const obj=name=>hero.body.getObjectByName(name)

obj('ArmL').rotateX(-.98)
obj('ArmR').rotateX(.55)
obj('Head').rotateX(-.40)
obj('LegL').rotateX(-.46)
obj('LegR').rotateX(.33)
obj('WingR').rotateOnWorldAxis(v(0,0,1),.72)
obj('WingL').rotateOnWorldAxis(v(0,0,1),-.36)
function put(id,x,y,z,a,form=0){
 const m=mechs[id];m.pose(form);m.root.visible=true
 m.root.position.copy(center).add(v(x,y,z));m.root.rotation.y=a;return m.root
}
put('redbastion',2.64,-3.46,-1.67,-.57).scale.setScalar(.65)
put('redfalcon',3.74,-2.17,-7.37,-.85,1).rotation.z=-.53
mechs.redfalcon.root.scale.setScalar(.78)
const water=s.children.find(x=>x.material?.uniforms?.coast)
water.material.fragmentShader=water.material.fragmentShader.replace('gl_FragColor=vec4(col,1.);',`
col *= vec3(.59,.9,1.3);
float haze=smoothstep(15.,60.,distance(cameraPosition,wp));
col=mix(col,vec3(.38,.8,1.),haze);
gl_FragColor=vec4(col,1.);`)
const shine=tex(256,256,g=>{
const c=g.createRadialGradient(128,128,0,128,128,128)
for(const [t,a] of [[0,1],[.12,.78],[.34,.36],[.54,.13],[1,0]])c.addColorStop(t,'rgba(255,255,255,'+a+')')
g.fillStyle=c;g.fillRect(0,0,256,256)
})
function glow(parent,p,w,h,c,intensity=1,angle=0){
 const sp=new T.Sprite(new T.SpriteMaterial({map:shine,color:c,depthWrite:false,transparent:true,opacity:intensity,blending:T.AdditiveBlending,rotation:angle}))
 sp.position.copy(p);sp.scale.set(w,h,1);parent.add(sp)
}
for(const i of [-1,1]){
 const p=v(i*.109,.038,.346)
 glow(obj('Head'),p,.32,.3,0x00dfff,.67)
 glow(obj('Head'),p,.65,.04,0x00ffff,.54,.13)
}
glow(obj('Core'),v(0,.05,.5),.66,.68,0x00ebff,.6)
glow(obj('ArmR'),v(-.19,-.79,.29),1.1,.67,0x00eeff,.7)
glow(obj('ArmL'),v(.19,-.79,.29),.74,.56,0x00eeff,.7)
const mats=new Set();root.traverse(o=>{if(o.material?.isMeshStandardMaterial)mats.add(o.material)})
for (const m of mats) m.onBeforeCompile=sh=>sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
outgoingLight+=rim*vec3(.05,.43,.93);
#include <opaque_fragment>`)
function trace(a,b,w,color,op=1){
 const geo=new T.CylinderGeometry(w,w*.04,a.distanceTo(b),8)
 const mat=new T.MeshBasicMaterial({color,opacity:op,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const mesh=new T.Mesh(geo,mat)
 mesh.position.copy(a).lerp(b,.5)
 mesh.quaternion.setFromUnitVectors(v(0,1,0),b.clone().sub(a).normalize())
 s.add(mesh)
}
root.updateMatrixWorld(true)
for(const [node,p] of [['LegR',v(0,-1.17,-.066)],['LegL',v(0,-1.17,-.066)],['WingR',v(-1.08,0,-1)],['WingL',v(1.08,0,-1)],['ArmR',v(-.17,-.83,.2)]]){
const q=obj(node).localToWorld(p)
const end=q.clone().add(v(-9,1.05,-7))
const w=node.includes('Leg')?.061:.028
for (const [k,c,o] of [[1,0xcaffff,1],[2.4,0x00caff,.5],[3,0x0088ff,.4],[4.7,0x0077ff,.25]]) trace(end,q,w*k,c,o)
glow(s,q,w*20,w*14,0x10dfff,.95)
}
const red=mechs.redfalcon.root
for(const sign of [-1,1]){
const q=red.localToWorld(v(.4*sign,.77,-1.13))
const b=q.clone().add(v(4,.7,-6))
trace(b,q,.073,0xffbe74)
trace(b,q,.16,0xff4505,.66)
glow(s,q,1.6,1.25,0xff7921,1.1)
}
let seed=369
const random=()=> (seed=seed*16807%2147483647)/2147483647
for(let i=0;i<86;i++){
 const side=random()<.62?-1:1
 const p=center.clone().add(v(side*(.9+random()*2.7),-.9+random()*2.6,.2+random()*1.6))
 const b=p.clone().add(v(-.65,.21,-.33).multiplyScalar(random()**3+.025))
 trace(b,p,.002+random()**3*.009,side===1?0xff8631:0x50deff,.88)
 if(i%4===0)glow(s,p,.16,.08,side===1?0xff7700:0x0bcaff,.75,-.3)
}
const orange=new T.DirectionalLight(0xff7813,3.8)
orange.position.set(7,1,-3)
s.add(orange)
r.setPixelRatio(1);r.setSize(final?3840:1120,final?2160:630,false)
const b=mechs.redbastion.root.localToWorld(v(-.33,3.08,-.55))
glow(s,b,2,1.74,0xff510f,1.2)
glow(s,b,.61,.65,0xffdd61,1.77)
glow(s,b,1.86,.117,0xffbf36,1.24,.145)
for(let i=0;i<24;i++){
 const p=b.clone().add(v(random()-.56,random()*.91,random()-.46))
 trace(b.clone().lerp(p,.65+random()*.27),p,.004+random()*.011,0xff9c17,.89)
}
const flare=new T.PointLight(0xff5d00,1.77,2)
flare.position.copy(b)
s.add(flare)
const shade=new T.Scene()
const m=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
varying vec2 u;
void main(){
float d=length((u-vec2(.634,.57))*vec2(1.35,.9));
float a=.48*(1.-smoothstep(-.16,.5,u.x))+.29*smoothstep(.32,1.,d);
gl_FragColor=vec4(.013,.066,.15,a);
}`})
shade.add(new T.Mesh(new T.PlaneGeometry(2,2),m))
shade.children[0].frustumCulled=false;r.render(s,cam)
r.autoClear=false;r.render(shade,cam)
const save=w=>{const c=document.createElement('canvas');c.width=w;c.height=w*9/16;const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(f.el,0,0,c.width,c.height);return c.toDataURL('image/webp',.93)}
return final?{art:save(1920),thumb:save(640)}:{draft:save(1120)}
}
