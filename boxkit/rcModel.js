import * as T from 'three'
import {Route} from './harness.js'
import {arm,stub,rigDimensions,linkage} from './steering.js'
import {sockets,pinColors} from './rcKit.js'
const brass=0xf9b531,teal=0x0b8d80,blue=0x2875c8,iron=0x28354a,steel=0xb8c7d3,cream=0xfff3d4,orange=0xfa7338
function group(parent,x,y,z,name){
 const o=new T.Group();o.position.set(x,y,z);o.name=name;parent.add(o);return o
}
function part(parent,g,c,x,y,z){
 const metal=c===steel||c===brass
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,metalness:metal?.58:.04,roughness:metal?.31:.52}))
 o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o)
 return o
}
const box=(g,c,x,y,z,w,h,d)=>part(g,new T.BoxGeometry(w,h,d),c,x,y,z)
const cyl=(g,c,x,y,z,r,d,n=20)=>part(g,new T.CylinderGeometry(r,r,d,n),c,x,y,z)
const pin=(g,c,x,y,z,r,d,n)=>cyl(g,c,x,y,z,r,d,n).geometry.rotateX(Math.PI/2)
function screw(g,x,y,z){
 pin(g,steel,x,y,z,.021,.017,12)
 box(g,iron,x,y,z-.009,.031,.006,.003)
}
export function steerAxle(hub,p,h,paperPart,small){
 const r=rigDimensions(p)
 pin(hub,steel,0,0,r.z,.059,r.near-r.far)
 for(const side of [-1,1]){
   const z=side>0?r.near:r.far
   const joint=group(hub,0,0,z,'steering knuckle')
   joint.userData.yaw=1
   cyl(joint,iron,0,0,0,.082,.185)
   cyl(joint,brass,0,.102,0,.064,.026,6)
   cyl(joint,steel,0,-r.drop/2,0,.041,r.drop-.04)
   box(joint,teal,-arm/2,-r.drop+.063,0,arm+.068,.046,.083)
   cyl(joint,brass,-arm,-r.drop+.031,0,.044,.139,12)
   const spinner=group(joint,0,0,0,'stub axle')
   const wheel=side>0?h.wheel:h.back
   spinner.userData.roll={rate:-1/wheel.radius,base:0}
   spinner.userData.rcWheel=side
   pin(spinner,steel,0,0,side*.147,.059,.282)
   pin(spinner,brass,0,0,side*(stub+.086),.123,.043,8)
   pin(spinner,iron,0,0,side*(stub+.123),.073,.035,6)
   const o=group(spinner,0,0,side*stub,'steering wheel')
   o.userData.carHit={pid:p.id,kind:'wheel',xy:h.xy,side}
   if(side<0)o.rotation.x=Math.PI
   o.scale.z=1.8
   const m=new T.Matrix4().makeTranslation(-wheel.xy[0],-wheel.xy[1],0)
   o.add(paperPart({...wheel,m:m.toArray()},small))
 }
}
export function addControls(parent,p){
 const rc=p.rc,r=rigDimensions(p)
 if(!rc||!r)return
 const {servoX:x,servoY:y,servoZ:z,rodY}=r
 if(rc.servo){
   const body=group(parent,x,y,z,'micro servo')
   box(body,blue,0,0,.016,.434,.273,.343)
   box(body,iron,0,0,.164,.45,.298,.054)
   box(body,0x214175,0,-.111,0,.453,.072,.303)
   box(body,cream,0,.027,-.159,.347,.131,.016)
   for(let i=-1;i<2;i++)box(body,blue,.035+i*.054,.032,-.171,.031,.076,.015)
   for(const i of [-1,1])screw(body,.18*i,-.079,-.161)
   cyl(parent,brass,x,y-.17,z,.093,.083)
   cyl(parent,steel,x,(y-.2+rodY+.055)/2,z,.035,y-.255-rodY)
   const horn=group(parent,x,rodY+.061,z,'servo horn')
   horn.userData.yaw=-1
   box(horn,orange,arm*.5,0,0,arm+.056,.045,.079)
   cyl(horn,brass,0,0,0,.061,.06,8)
   cyl(horn,steel,arm,-.020,0,.033,.137)
 }
 if(rc.rod){
   const rod=group(parent,r.x-arm,rodY,r.z,'tie rod')
   rod.userData.link={...r}
   const d=r.near-r.far
   pin(rod,steel,0,0,0,.028,d)
   for(const i of [-1,1]){
     pin(rod,teal,0,0,i*(d/2-.176),.043,.17)
     cyl(rod,iron,0,0,i*d/2,.063,.053)
     for(let j=0;j<2;j++)pin(rod,brass,0,0,i*(d/2-.24+.126*j),.049,.038,8)
   }
   // The horn pin slides in a fork as the two crank arcs converge.
   for(const i of [-1,1])box(rod,brass,-.063,0,z-r.z+.049*i,.217,.047,.025)
   box(rod,brass,-.17,0,z-r.z,.025,.047,.12)
 }
 if(rc.rx){
   const [u,v]=rc.rx
   const rx=group(parent,u,v,-.154,'radio receiver')
   box(rx,iron,0,0,0,.59,.326,.236)
   box(rx,teal,0,0,-.119,.56,.274,.023)
   box(rx,0x164444,0,0,-.137,.117,.112,.018)
   for(const i of [-1,1]){
     screw(rx,.237*i,.103,-.134)
     screw(rx,.237*i,-.103,-.134)
     for(let j=-1;j<=1;j++)box(rx,brass,.077*i,.03*j,-.141,.034,.016,.013)
   }
   const led=part(rx,new T.SphereGeometry(.027,12,8),rc.lines.length===2?0xa0fb67:orange,0,.096,-.142)
   led.material.emissive.setHex(rc.lines.length===2?0x55bb21:0xc95312)
   const {pos:[a,b,c],normal:n}=sockets(p).esc
   box(parent,iron,a-.064,b,c-n[2]*.112,.254,.157,.148)
   for(let i=-1;i<=1;i++)box(parent,steel,a-.128+i*.034,b,c-n[2]*.029,.016,.122,.024)
 }
 for(const [id,{pos:[a,b,c],normal:n}] of Object.entries(sockets(p))){
   pin(parent,pinColors[id],a,b,c-n[2]*.041,.077,.083,12)
   pin(parent,iron,a,b,c,.043,.009,12)
 }
 for(const line of rc.lines){
   const path=new Route(line.path.map(q=>new T.Vector3(...q)))
   const mesh=part(parent,new T.TubeGeometry(path,line.path.length-1,.0215,10),line.key==='steer'?0x00bda7:orange,0,0,0)
   mesh.name='channel-'+line.key
 }
}
export function steerModel(root,value){
 root.traverse(o=>{
   const u=o.userData
   if(u.yaw)o.rotation.y=u.yaw*linkage({x:0,servoX:0},value).angle
   if(u.link){
     const pos=linkage(u.link,value)
     o.position.set(pos.back,u.link.rodY,u.link.z+pos.delta)
   }
 })
}
