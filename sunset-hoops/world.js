import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import skyUrl from './sunset.jpg'
export const V=(...args)=>new T.Vector3(...args),pi=Math.PI
let seed=71
const R=()=> (seed=seed*16807%2147483647)/2147483647
export function canvas(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m
}
export function mesh(scene,g,m,x=0,y=0,z=0){
 let o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o
}
const flat=(color,opt={})=>new T.MeshBasicMaterial({color,...opt})
const lit=(color,opt={})=>new T.MeshStandardMaterial({color,...opt})
export function stain(scene,w,h){
 let tex=canvas(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#0b082afa');g.addColorStop(.42,'#120e2c88');g.addColorStop(1,'#120e2c00');c.fillStyle=g;c.fillRect(0,0,128,128)})
 let o=mesh(scene,new T.PlaneGeometry(w,h),flat(0xffffff,{map:tex,transparent:true,depthWrite:false}));o.rotation.x=-pi/2;return o
}
function court(c,w){
 c.fillStyle='#204357';c.fillRect(0,0,w,w)
 c.save();c.translate(w/2,w*6/20);c.scale(w/20,w/20)
 function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function arc(x,z,r,a=0,b=2*pi,f=null){
 c.beginPath();c.arc(x,z,r,a,b);if(f){c.fillStyle=f;c.fill()}else c.stroke()}
 const chalk='#fff5d9'
 c.strokeStyle=chalk;c.lineWidth=.058
 box(-7.5,-1.6,15,14,'#38778a')
 c.beginPath();c.moveTo(-6.6,-1.6);c.lineTo(-6.6,1.415);c.arc(0,0,6.75,pi-.211,.211,true);c.lineTo(6.6,-1.6);c.closePath();c.fillStyle='#458e99';c.fill();c.stroke()
 box(-2.45,-1.6,4.9,5.8,'#e06a40')
 c.strokeRect(-2.45,-1.6,4.9,5.8)
 c.strokeRect(-7.5,-1.6,15,14)
 arc(0,4.2,1.8,0,pi)
 c.setLineDash([.34,.205]);arc(0,4.2,1.8,pi,2*pi);c.setLineDash([])
 arc(0,0,1.25,0,pi)
 for(let s of [-1,1]){
 box(s*1.25-.03,-.43,.06,.45,chalk)
 for(let i of [.1,.96,1.82,2.68,3.54])box(2.45*s,i,.22*s,.07,chalk)
 box(7.54*s,1.24,.83*s,.075,chalk)
 box(7.54*s,1.39,.83*s,.075,'#ff6335')
 }
 arc(0,12.4,1.8,pi,2*pi)
 c.fillStyle=chalk;c.textAlign='center';c.font='italic 0.56px Impact';c.scale(.01,.01);c.font='italic 63px Impact';c.fillText('S U N S E T     P A R K',0,-188)
 c.restore()
 let im=c.getImageData(0,0,w,w),p=im.data
 for(let i=0;i<p.length;i+=4){
 let a=(R()+R()-.98)*25+(R()<.023?-26:0)
 for(let j=i;j<i+3;j++)p[j]+=a}
 c.putImageData(im,0,0)
 for(let i=0;i<35000;i++){
 let x=R()*w,y=R()*w
 c.strokeStyle=R()<.5?'#1020341a':'#ffdaab20';c.lineWidth=.5+R()*2
 c.beginPath();c.moveTo(x,y);c.lineTo(x+R()*18-9,y+R()*17);c.stroke()}
}
export function buildWorld(scene){
 let sky=new T.TextureLoader().load(skyUrl);sky.colorSpace=T.SRGBColorSpace
 let bg=new T.CylinderGeometry(80,80,80*1280*2*pi/8192,200,1,true)
 let uv=bg.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
 let skyMesh=mesh(scene,bg,flat(0xffffff,{map:sky,side:T.BackSide,fog:false,depthWrite:false}))
 skyMesh.renderOrder=-50
 scene.background=new T.Color('#384c85')
 scene.fog=new T.FogExp2(0xffab96,.012)
 let sun=new T.DirectionalLight(0xffba73,3.6)
 sun.position.set(-10,7,-13);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-13,right:13,bottom:-13,top:13,near:.1,far:48})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.018;sun.target.position.z=3
 scene.add(sun,sun.target,new T.HemisphereLight(0xfff3ff,0x988fc9,1.47))
 let key=new T.DirectionalLight(0xffe8df,1.04);key.position.set(4,6,4);scene.add(key)
 let groups=new Map(),sides=[[],[],[]],side=0
 function add(g,m,x,y,z){
 let a=typeof m=='object'?m:m
 let key=side+"_"+(a.uuid||a);if(!groups.has(key))groups.set(key,{m:a,obs:[],side})
 let ob=new T.Mesh(g);ob.position.set(x,y,z);groups.get(key).obs.push(ob);return ob}
 function box(x,y,z,w,h,d,m){return add(new T.BoxGeometry(w,h,d),m,x,y,z)}
 function pole(a,b,r,m,r2=r,n=8){
 let p=a.clone().lerp(b,.5),o=add(new T.CylinderGeometry(r2,r,a.distanceTo(b),n),m,p.x,p.y,p.z)
 o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
 const post=0x242640,trim=0xe4e3cd,red=0xff4814
 let mat=lit(0xcce0ff,{map:canvas(2048,2048,court),roughness:.71})
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 pw;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n pw=(modelMatrix*vec4(transformed,1.)).xyz;')
 s.fragmentShader='varying vec3 pw;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 e=normalize(pw-cameraPosition);
 float grain=clamp(texture2D(map,vMapUv).r*2.8,.1,1.);
 float sunpath=exp(-pow(abs(e.x+.48)*4.,2.)) * pow(1.+e.y,3.);
 outgoingLight+=vec3(.88,.34,.13)*sunpath*grain+vec3(.11,.058,.09)*pow(1.+e.y,4.);
 #include <opaque_fragment>`)
 }
 let floor=mesh(scene,new T.PlaneGeometry(20,20),mat,0,0,4);floor.rotation.x=-pi/2;floor.receiveShadow=true
 box(0,-.076,0,33,.13,42,0x18213c)
 // Backboard frame, padding and cantilever
 box(0,1.72,-2.03,.19,3.44,.19,post)
 box(0,.91,-2.03,.39,1.82,.4,0x172751)
 for(let i=0;i<3;i++)box(0,.38+i*.115,-1.823,.36,.05,.01,red).rotation.z=.16
 box(0,3.39,-1.27,.17,.17,1.68,post)
 for(let s of [-1,1]){
 pole(V(0,2.3,-2.03),V(.32*s,3.36,-.51),.054,post)
 pole(V(0,3.4,-1.2),V(.73*s,3.95,-.5),.038,post)
 box(.928*s,3.49,-.445,.055,1.16,.09,post)
 box(0,3.49+.584*s,-.445,1.91,.056,.09,post)
 box(.855*s,3.49,-.394,.034,1.04,.012,trim)
 box(0,3.49+.51*s,-.394,1.73,.036,.012,trim)
 box(.302*s,3.29,-.392,.044,.48,.015,trim)
 box(0,3.29+.225*s,-.392,.64,.042,.016,trim)
 }
 box(0,2.91,-.44,1.93,.086,.128,red)
 mesh(scene,new T.PlaneGeometry(1.82,1.13),flat(0x273855,{transparent:true,opacity:.71}),0,3.49,-.418)
 box(0,3.05,-.318,.19,.056,.2,red)
 let hoop=mesh(scene,new T.TorusGeometry(.231,.024,10,64),lit(0xff4513,{emissive:0x9f1200}),0,3.05,0);hoop.rotation.x=pi/2
 let net=new T.Group();scene.add(net);net.position.y=3.046
 let strands=[]
 for(let i=0;i<14;i++)for(let s of [-1,1]){
 let pts=[]
 for(let j=0;j<=6;j++){
 let a=pi*2*(i+j*s*.5)/14,r=.228-.087*Math.sin(j*.33)
 pts.push(V(Math.cos(a)*r,-.073*j,Math.sin(a)*r))}
 strands.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,.005,4,false))}
 mesh(net,mergeGeometries(strands),flat(0xfff6de))
 // Chain link panels
 const wire=canvas(128,128,c=>{
 c.strokeStyle='#211e38';c.lineWidth=3.2
 for(let i=-1;i<2;i+=2)for(let j=-1;j<=1;j++){
 c.beginPath();c.moveTo(64+j*128,0);c.lineTo(64+j*128+i*64,128);c.stroke()}})
 wire.wrapS=wire.wrapT=T.RepeatWrapping;wire.repeat.set(136,21)
 let fence=flat(0xffffff,{map:wire,transparent:true,opacity:.56,depthWrite:false,side:T.DoubleSide})
 for(let i=0;i<3;i++){
 side=i;let x=i==0?0:i==1?-9.8:9.8,z=i==0?-4.2:5.6
 let panel=mesh(scene,new T.PlaneGeometry(19.6,3.32),fence,x,1.82,z)
 if(i){panel.rotation.y=pi/2;sides[i].push(panel)}
 for(let j=-4;j<=4;j++)box(x+(i?0:j*2.45),1.8,z+(i?j*2.45:0),.073,3.6,.073,post)
 for(let h of [.19,3.5,1.08])box(x,h,z,i?.06:19.6,.066,i?19.6:.06,post)
 box(x,.17,z,i?.18:19.65,.34,i?19.65:.18,0x343451)
 }
 side=0;const bloom=canvas(128,128,c=>{
 let grad=c.createRadialGradient(64,64,0,64,64,64)
 for(let [p,k] of [[0,'#ffffea'],[.25,'#ffdf9499'],[1,'#ffb76800']])grad.addColorStop(p,k)
 c.fillStyle=grad;c.fillRect(0,0,128,128)})
 let lamp=flat(0xfff9da)
 for(let s of [-1,1]){
 for(let [x,z] of [[s*7.27,-4.7],[s*10.7,6.2]]){
 side=z>0?(s<0?1:2):0;pole(V(x,0,z),V(x,6.22,z),.102,post,.063)
 box(x,6.21,z,1.54,.68,.13,post)
 for(let a=-2;a<=2;a++)for(let b of [-1,1])box(x+a*.292,6.21+.154*b,z+.08,.246,.247,.05,lamp)
 let o=new T.Sprite(new T.SpriteMaterial({map:bloom,blending:T.AdditiveBlending,depthWrite:false}))
 scene.add(o);if(side)sides[side].push(o);o.scale.set(3.9,2.6,1);o.position.set(x,6.2,z+.16)}
 for(let k=0;k<2;k++){
 let x=s*5.55,z=-3.03+k*4.8
 side=k?(s<0?1:2):0;if(k)x=s*8.7
 for(let j=0;j<4;j++){
 if(k)box(x,.49,z+j*.12,.52,.085,3,0xa65638)
 else box(x,.52+(j>1?.17*(j-1):0),z-(j>1?.27:j*.14),3.52,.103,.134,0xb7633e)}
 for(let i of [-1,1])box(x+(k?0:i*1.3),.26,z+(k?i*1.22:-.1),.14,.52,.29,post)}
 }
 side=0;let sign=canvas(1024,224,c=>{
 c.fillStyle='#151b36';c.fillRect(0,0,1024,224)
 for(let i of [0,1,2,9,10,11]){c.fillStyle='#ff6027';c.beginPath();c.moveTo(i*96,0);c.lineTo(i*96+55,0);c.lineTo(i*96-40,224);c.lineTo(i*96-95,224);c.fill()}
 c.fillStyle='#fff1d5';c.textAlign='center';c.font='italic 100px Impact, sans-serif';c.fillText('SUNSET',399,151)
 c.fillStyle='#ff6829';c.fillText('PARK',663,151)})
 let banner=flat(0xffffff,{map:sign})
 for(let s of [-1,1])mesh(scene,new T.PlaneGeometry(3.75,.82),banner,s*5.45,1.65,-4.135)
 // Palm crowns, curved leaflets
 // Low rooftop silhouettes, rails and lit apartment windows beyond the fence.
 const blocks=canvas(2048,256,c=>{
 c.fillStyle='#463958';c.fillRect(0,0,2048,256)
 for(let i=0;i<2048;i+=106){
 c.fillStyle=['#443858','#3d3553','#544363'][Math.floor(R()*3)];c.fillRect(i,0,104,256)
 for(let j=0;j<4;j++)for(let k=0;k<10;k++){
 c.fillStyle=R()<.19?'#ed9c62':R()<.5?'#302941':'#624f6c'
 c.fillRect(i+j*23+8,9+25*k,14,13)
 }
 c.fillStyle='#251e33';c.fillRect(i,20,106,3)}})
 let skyline=flat(0xffffff,{map:blocks,side:T.DoubleSide})
 for(let i=0;i<3;i++){
 let wall=mesh(scene,new T.PlaneGeometry(46,5.75),skyline,i===0?0:i===1?-16:16,-.49,i===0?-14:1)
 if(i)wall.rotation.y=pi*.5}
 let leaf=[]
 function palm(x,z,h){
 let bend=R()*1.6-.8,m=0x352a42
 for(let i=0;i<7;i++){
 let pt=t=>V(x+bend*t*t,h*t,z)
 pole(pt(i/7),pt((i+1)/7),.162-i*.011,m,.16-i*.011)}
 let base=V(x+bend,h,z)
 for(let j=0;j<20;j++){
 let a=j*2.4,dir=V(Math.cos(a),0,Math.sin(a)),across=V(-dir.z,0,dir.x),len=1.5+R()*1.65,dy=R()*3-2
 let p=t=>base.clone().addScaledVector(dir,t*len).add(V(0,(1.4+dy)*t-1.95*t*t,0))
 for(let k=0;k<32;k++){
 let t=k/32,w=.025+.34*Math.sin(pi*t)**.64
 for(let s of [-1,1]){
 let a=p(t),b=p(t+.042),d=p(t+.133).addScaledVector(across,s*w*(.65+.45*R()));d.y-=w*1.47
 leaf.push(...a,...b,...d)}}}}
 for(let [x,z,h] of [[-11.6,-6,6.79],[-11,-8,5.6],[5.85,-7,6.4],[7.4,-10,5.4],[12,-6,8.5],[-14,3,6.4],[14,4,6.2],[-14,-13,8.2],[13,-16,6.8]])palm(x,z,h)
 let foliage=new T.BufferGeometry();foliage.setAttribute('position',new T.Float32BufferAttribute(leaf,3))
 mesh(scene,foliage,flat(0x242338,{side:T.DoubleSide}))
 for(let {m,obs,side} of groups.values()){
 let g=mergeGeometries(obs.map(o=>{o.updateMatrix();return o.geometry.applyMatrix4(o.matrix)}))
 let obj=mesh(scene,g,typeof m=='number'?lit(m):m)
 obj.castShadow=true;obj.receiveShadow=true;if(side)sides[side].push(obj)}
 return (cam,swish,dunk=false)=>{
 for(let i of [1,2])for(let o of sides[i])o.visible=cam.position.x*(i===1?-1:1)<9.56
 skyMesh.position.copy(cam.position);skyMesh.position.y+=80*(837-640)*2*pi/8192
 let flex=dunk?swish*.115:0
 hoop.rotation.x=pi/2+flex
 hoop.position.y=3.05-.23*flex
 net.position.y=hoop.position.y-.004
 net.scale.y=1+swish*(dunk?.73:.45);net.rotation.x=-swish*.42+flex
 }
}
