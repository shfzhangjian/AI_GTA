import * as T from 'three'
import {addRidges} from './ridge.js'
import {V,boxAt,rng,clamp} from './math.js'
import {front,sign,surface,environment,blot,canvasMap} from './art.js'

const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(.44,.55,1,10),stone=new T.DodecahedronGeometry(.5,0),plane=new T.PlaneGeometry()
const Y=V(0,1,0),up=V(0,1,0),quat=new T.Quaternion(),scale=V(),p=V(),n=V(),col=new T.Color()
function tiled(w,h,d,tile){
 const g=cube.clone(),uv=g.attributes.uv
 for(let i=0;i<24;i++)uv.setXY(i,uv.getX(i)*(i<8?d:w)/tile,uv.getY(i)*(i>=8&&i<16?d:h)/tile)
 return g.scale(w,h,d)
}
// Static props are combined by surface. Breakable walls keep individual transforms.
export function makeWorld(scene,id){
 const sand=id===1,port=id===2,city=!sand&&!port,rand=rng(720+id),R=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
 const follow=environment(scene,id)
 const boxes=[],ruins=[],fires=[],rotors=[],batches=new Map()
 const concrete=surface('wall',0xffffff,{vertexColors:true}),road=surface('road',0xffffff,{vertexColors:true,roughness:port?.43:.87})
 const dust=surface('dirt',0xffffff,{vertexColors:true}),burn=surface('burn',0xffffff,{vertexColors:true})
 const basic=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.19})
 const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.16,metalness:.42})
 const green=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68})
 const bright=new T.MeshBasicMaterial({vertexColors:true})
 const fac=Array.from({length:5},(_,i)=>{const m=front(i);m.vertexColors=true;return m})
 const grime=new T.MeshBasicMaterial({map:blot(6,true),transparent:true,opacity:.64,depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1})
 const add=(geom,m,x,y,z,w,h,d,color=0xffffff,rotation=null,tile=0)=>{
  let b=batches.get(m)
  if(!b){b={pos:[],norm:[],uv:[],color:[],idx:[]};batches.set(m,b)}
  const start=b.pos.length/3,attr=geom.attributes
  col.set(color)
  if(rotation?.isQuaternion)quat.copy(rotation)
  else if(rotation?.isEuler)quat.setFromEuler(rotation)
  else quat.setFromAxisAngle(Y,rotation||0)
  scale.set(w,h,d)
  for(let i=0;i<attr.position.count;i++){
   p.fromBufferAttribute(attr.position,i).multiply(scale).applyQuaternion(quat)
   n.fromBufferAttribute(attr.normal,i).divide(scale).normalize().applyQuaternion(quat)
   b.pos.push(p.x+x,p.y+y,p.z+z);b.norm.push(n.x,n.y,n.z);b.color.push(col.r,col.g,col.b)
   const u=tile?(i<8?d:w)/tile:1,v=tile?(i>=8&&i<16?d:h)/tile:1
   b.uv.push(attr.uv.getX(i)*u,attr.uv.getY(i)*v)
  }
  if(geom.index){for(const i of geom.index.array)b.idx.push(start+i)}
  else for(let i=0;i<attr.position.count;i++)b.idx.push(start+i)
 }
 const block=(x,y,z,w,h,d,c,m=basic,rot=null,t=0)=>add(cube,m,x,y,z,w,h,d,c,rot,t)
 const rod=(x,y,z,w,h,c,m=basic)=>add(pole,m,x,y,z,w,h,w,c)
 const beam=(a,b,th,c,m=basic,th2=th)=>{const q=new T.Quaternion().setFromUnitVectors(up,b.clone().sub(a).normalize());block((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,th,a.distanceTo(b),th2,c,m,q)}
 const box=(x,y,z,w,h,d,extra)=>{const b=boxAt(x,y,z,w,h,d,extra);boxes.push(b);return b}
 const ao=(x,z,w,d,c=0x211c17,y=.029)=>add(plane,grime,x,y,z,w,d,1,c,new T.Euler(-Math.PI/2,0,0))
 const panel=(x,y,z,w,text,bg,angle=0)=>{
   const m=sign(text,bg);add(plane,m,x,y,z,w,w*.1875,1,0xffffff,angle)
 }
 const line=(x,z,w,d,c=0xe3ddbf)=>block(x,.014,z,w,.012,d,c,concrete,null,3)
 block(0,-.314,0,port?105:320,.6,port?133:320,sand?0xffdfac:0xaeaaa0,sand?dust:road,null,sand?7:11)
 if(port){
  block(0,-1.05,0,600,.5,600,0x3b6173,glass)
  for(const side of [-1,1])for(let i=-51;i<=51;i+=3)block(side*48,.09,i,.44,.26,2.95,i%2?0xfdad32:0x303132)
 }
 if(city){
   for(const s of [-1,1]){
    for(const [z,d] of [[36,48],[-36,48]]){
     block(37*s,.006,z,50,.08,d,0xb9b6a7,concrete,null,4)
     for(let j=-d/2;j<d/2;j+=2)block(12*s,.07,z+j+1,.42,.17,1.97,0xc1bfb6,concrete,null,2)
    }
    line(s*.16,0,.105,148,0xf9b733);line(s*11.4,0,.13,148)
    for(let z=-71;z<68;z+=6)if(Math.abs(z)>8)for(const i of [4,8])line(s*i,z,.12,3)
    for(let i=-10;i<11;i+=1.32) line(i,s*10,.66,2.8)
    for(let x=14;x<60;x+=6){line(x*s,4,3,.15);line(x*s,-4,3,.15)}
   }
 }else if(port){
   for(const s of [-1,1]){line(s*9,0,.18,112,0xe39c28);for(let z=-50;z<50;z+=5)line(s*16,z,13,.14,0xdca135)}
 }else{
   block(0,-.05,0,13,.11,220,0xaea18b,road,null,12)
   for(let z=-60;z<=60;z+=6)line(0,z,.14,2.9)
 }
 // Skyline, varied setback floors and architectural spandrels.
 function tower(x,z,w,d,h,k,close=false){
   const tint=pick([0xb7c2c9,0xe5e1db,0xf6ede5,0xe6ded2,0xc2c1c0])
   block(x,h/2,z,w,h,d,tint,fac[k],null,17.8)
   block(x,h,z,w+.32,.55,d+.32,0x8c8f89,concrete,null,5)
   block(x,h+1,z,w*.58,2.4,d*.65,0x898781,concrete,null,4)
   if(rand()>.5){rod(x,h+4,z,.19,8,0x3b4446);rod(x,h+8,z,.31,.33,0xff6853,bright)}
   if(!close)return
   box(x,h/2,z,w,h,d)
   for(let y=3.4;y<h;y+=k<2?9:5.94)block(x,y,z,w+.6,.29,d+.6,0x9d9b91,concrete,null,4)
   for(const a of [-1,1])for(const b of [-1,1])block(x+a*w/2,h/2,z+b*d/2,.62,h,.62,0xcac9bd,concrete,null,4)
   for(let j=-w/2;j<w/2;j+=4){
    for(const s of [-1,1]){
     block(x+j+1.95,1.57,z+s*(d/2+.02),3.7,3,.25,0x263741,glass)
     block(x+j,1.6,z+s*(d/2+.06),.22,3.2,.28,0x72736f)
    }
   }
   block(x,3.52,z,w+2,.32,d+2,0x55595a)
   const dir=x<0?1:-1
   for(let j=-d/2+1;j<d/2;j+=2.2)block(x+dir*(w/2+.1),1.72,z+j,.38,3.4,.28,0x484f57)
   panel(x+dir*(w/2+.51),4.56,z,7,pick(['A T R I U M','CIVIC  /  07','HARBOR EX','N O R T H','云 岸 中 心','M E T R O']),pick(['#163442','#505757','#8b4c27']),dir*Math.PI/2)
   if(z<0)panel(x,4.5,z+d/2+.41,7,'海 滨 商 业 区','#153a47')
   ao(x,z,w*1.8,d*1.8,0x25221f,.052)
 }
 if(city||port){
  for(let i=0;i<95;i++){
   const a=R(-3.14,3.14),r=R(96,205)
   const x=Math.cos(a)*r,z=Math.sin(a)*r
   tower(x,z,R(8,23),R(10,22),R(16,port?47:79),i%5)
  }
  if(city){
   for(const s of [-1,1]){
    for(const z of [-46,-18,18,46])tower(55*s,z,16,19,R(20,60),Math.floor(rand()*5),true)
    for(let i=0;i<5;i++)tower(i*23-46,s*72,18,15,R(10,39),i,true)
   }
   for(const row of [[-26,39,17,17,25,2],[27,40,20,17,35,0],[-25,-20,14,16,25,1],[25,-43,16,14,36,3],[-25,-47,19,13,13,4],[30,18,13,14,16,2]])tower(...row,true)
  }
 }
 // Single-storey structures with load-bearing sections. Holes remove collision.
 const panels=[surface('wall',0xe1d6c6),surface('wall',0xbebeb7),surface('wall',0xc69771),surface('wall',0x918c81)]
 function building(x,z,w=10,d=7,variant=0){
   const data={x,z,w,d,parts:[],lost:0,roof:new T.Group(),fallen:false}
   ruins.push(data)
   const segment=(a,y,b,W,H,D,material,hp)=>{
    const mesh=new T.Mesh(tiled(W,H,D,3),material)
    mesh.castShadow=mesh.receiveShadow=true;mesh.position.set(a,y,b);scene.add(mesh)
    const part=box(a,y,b,W,H,D,{hp,mesh,house:data});data.parts.push(part)
   }
   for(const s of [-1,1]){
    for(let j=0;j<4;j++){
     if(j===1&&s===1||j===2&&s===-1)continue
     const low=j===2||j===1,h=low?1.14:3.32
     segment(x+w*((j+.5)/4-.5),h/2,z+s*d/2,w/4-.022,h,.38,panels[variant],low?84:158)
    }
    for(let j=0;j<3;j++)if(j!==1||s===1)segment(x+s*(w/2-.19),1.66,z+d*((j+.5)/3-.5),.38,3.32,(d-.38)/3-.02,panels[variant],155)
   }
   const roof=(a,b,c,W,H,D,m)=>{
     const mesh=new T.Mesh(tiled(W,H,D,4),m);mesh.position.set(a,b,c);mesh.castShadow=mesh.receiveShadow=true;data.roof.add(mesh)
   }
   roof(0,0,0,w+.55,.32,d+.68,panels[3]);roof(-w*.22,.64,0,w*.22,1,d*.27,panels[1])
   for(const s of [-1,1])roof(0,.3,s*d*.5,w,.4,.18,panels[variant])
   const signObj=new T.Mesh(plane,sign(port?'PORT  /  03':sand?'SECTOR  04':'临 海 • 商 站','#3d5557'))
   signObj.scale.set(4.1,.78,1);signObj.position.set(0,.09,d/2+.38);data.roof.add(signObj)
   scene.add(data.roof);data.roof.position.set(x,3.46,z)
   data.top=box(x,3.46,z,w+.55,.32,d+.68,{hp:280,house:data,roof:true})
   ao(x,z,w*1.65,d*1.74,0x2d241d,.058)
 }
 if(city){building(17,-17,11,8,0);building(-15,14,10,7,1);building(33,-19,10,9,2);building(-39,23,8,8,2)}
 if(sand){
   building(-16,18,10,7,2);building(20,-16,10,7,0);building(-29,-27,11,7,2);building(38,27,10,7,3)
   addRidges(scene)
   for(let i=0;i<1000;i++)rand()
   for(let i=0;i<35;i++){
    const x=R(24,51)*pick([-1,1]),z=R(-51,51),w=R(1,6),h=R(.7,3.4)
    add(stone,dust,x,.18,z,w,h*1.7,w,0xba8c6a,new T.Euler(rand(),rand(),rand()));box(x,h/2,z,w*.78,h,w*.78);ao(x,z,w*2,w*2)
   }
   for(const x of [-64,-32,20,44,67]){
    const z=R(-80,-58),y=R(17,31)
    rod(x,y/2,z,.92,y,0xeeede4)
    const blades=new T.Group();blades.position.set(x,y,z+.59)
    const mat=new T.MeshStandardMaterial({color:0xe7e8e4})
    for(let j=0;j<3;j++){
     const blade=new T.Mesh(new T.CylinderGeometry(.11,.39,10,5),mat)
     blade.rotation.z=j*2.094;blade.position.set(-Math.sin(j*2.094)*5,Math.cos(j*2.094)*5,0)
     blades.add(blade)
    }
    blades.rotation.z=rand()*6;scene.add(blades);rotors.push(blades)
   }
 }
 if(port){
  building(17,17,11,7,1);building(-22,-16,12,8,2);building(30,-36,10,9,3)
  for(const x of [-45,43])for(const z of [-45,3,44]){
   for(const s of [-1,1])for(const t of [-1,1]){
    beam(V(x+4*s,0,z+t*5),V(x+2*s,18,z+t*1.5),1,0xba512c)
    beam(V(x+2*s,18,z+t*1.5),V(x+1*s,25,z),.52,0xd05826)
   }
   block(x,17.7,z,5,1.4,45,0xcb5624);block(x,16,z-3,3,3,3,0x395664,glass)
   for(const t of [-1,1])beam(V(x,25,z),V(x,18,z+t*21),.15,0x29272a)
   for(const t of [-1,1])block(x+t*1.5,13,z-13,.08,9,.08,0x39373a)
   block(x,8.5,z-13,5,.8,1,0xe88e2b)
  }
 }
 function container(x,z,angle,level=0){
   const c=pick([0x355566,0x7c483a,0x994225,0x4e6552,0x6d7472]),y=level*2.64+1.31
   const piece=(a,b,cx,w,h,d,tint)=>block(x+(angle?cx:a),y+b,z+(angle?a:cx),angle?d:w,h,angle?w:d,tint)
   piece(0,0,0,6.2,2.6,2.65,c)
   for(const s of [-1,1]){
    for(let j=0;j<25;j++)piece(-2.9+j*.24,0,1.35*s,.115,2.39,.06,c)
    for(let j=-1;j<=1;j+=2){piece(0,1.26*j,1.36*s,6.2,.1,.12,0x3c4244);piece(3.12*s,0,j*.73,.07,2.5,.07,0xabb0ac)}
   }
   box(x,y,z,angle?2.74:6.27,2.65,angle?6.27:2.74)
   ao(x,z,angle?5:10,angle?10:5)
 }
 const cargo=port?[[-15,21,1],[16,1,0],[-8,12,1],[23,19,1],[-32,22,0],[8,-21,1],[-14,-38,1],[28,-8,0],[-26,1,1],[16,38,0]]:sand?[[12,21,1],[-13,-17,0],[29,2,0],[-28,32,0]]:[[12,-33,1],[-30,1,0],[23,5,0]]
 for(const a of cargo){container(...a);if(port&&rand()<.58)container(...a,1)}
 if(port){
   for(const row of [[8,31,1],[-11,34,1],[6,14,1],[6,7,1],[-4,5,0],[-11,-6,0],[9,-6,1],[16,-18,1],[-8,-26,1],[4,-39,0]]){
    container(...row);if(row[1]>10||row[1]===-6)container(...row,1)
   }
   // Overhead crane on two rails
   for(const x of [-13,13]){
     for(const z of [-2,6]){
      block(x,5,z,.51,10,.52,0xe17d2d);box(x,5,z,.58,10,.58)
      beam(V(x,7.5,z),V(x*.8,10,z),.32,0xbc5526)
     }
     block(x,10,2,1,1,12,0xaf4522)
   }
   block(0,10.7,2,30,1.1,1.7,0xd9772b)
   for(let x=-15;x<15;x+=2)beam(V(x,10.05,3),V(x+1.2,11.21,3),.109,0xffad5b)
   for(const x of [4,7])block(x,8.4,2,.064,3.5,.064,0x323437)
   block(5.5,6.6,2,4.2,.39,1.5,0x584237)
   panel(-4,10.72,3.12,4,'DOCK  /  05','#2d454c')
 }
 if(port)for(const side of [-1,1])for(let z=-48;z<50;z+=4)if(rand()>.3){container(35*side,z,0);if(rand()>.35)container(35*side,z,0,1)}

 // Road furniture and trees
 function barrier(x,z,len,axis=false){
  const piece=(y,a,b,c)=>block(x,y,z,axis?b:len,a,axis?len:b,c,concrete,null,2.4)
  piece(.23,.46,.78,0xaaa69c);piece(.62,.45,.56,0xbdb9af);piece(.98,.37,.33,0xbcb4a9)
  box(x,.58,z,axis?.75:len,1.16,axis?len:.75)
  for(let j=-len/2+.25;j<len/2;j+=.58){
   for(const s of [-1,1])block(x+(axis?.17*s:j),.96,z+(axis?j:.17*s),axis?.024:.32,.3,axis?.32:.024,0xdc8424,basic,new T.Euler(axis?.32:0,0,axis?0:-.32))
  }
  ao(x,z,axis?2.4:len*1.75,axis?len*1.75:2.4)
 }
 const barriers=sand?[[6,15,5],[-3,6,4.2],[7,-6,3.6],[-17,-3,6,true],[18,32,6],[-8,-30,7],[-15,38,4],[2,-25,4],[28,14,6]]:
 port?[[1,21,3.2],[-4,12,3],[11,-2,4],[-11,-23,4],[6,-14,4.1],[-8,29,3,true],[3,46,8]]:
 [[5,24,3.4],[-8,19,4],[-1,12,3.6],[7,6,3],[-6,1,4],[4,-10,3.7],[-3,-17,3],[-13,-4,5,true],[13,9,5,true],[8,-36,4],[-6,-35,6],[1,44,5],[-18,31,4],[21,-2,4],[-20,-36,5],[0,-44,5]]
 for(const row of barriers)barrier(...row)
 const leafTex=canvasMap(256,128,(c)=>{
    const fill=(x,y,t)=>{c.fillStyle=t;c.beginPath();c.moveTo(x,64);c.lineTo(x+32,y);c.lineTo(x+10,64);c.fill()}
    c.fillStyle='#9a9548';c.fillRect(0,62,256,4)
    for(let i=0;i<120;i++){
      const x=i*2,a=Math.sin((x/256+.06)*3.1)*R(29,63)
      for(const dir of [-1,1])fill(x,64+dir*a,pick(['#68772f','#4a5f23','#9a9c43','#4c6328','#687a27']))
    }
 })
 const fronds=new T.MeshStandardMaterial({map:leafTex,alphaTest:.42,side:T.DoubleSide,vertexColors:true})
 function palm(x,z,h){
   rod(x,h*.5,z,.39,h,0x806044,concrete);box(x,h*.5,z,.43,h,.43)
   ao(x,z,2.9,3.4,0x12110f,.054)
   for(let j=0;j<13;j++){
    const a=j*2.4,r=R(2.1,3.3),s=Math.sin(a),c=Math.cos(a),ty=R(-.45,.83)
    for(let k=0;k<3;k++){
      const q=new T.Quaternion().setFromEuler(new T.Euler(0,-a,0))
      q.multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,Math.atan2(ty-k*.63+.56,r/3))))
      q.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),R(1,1.85)))
      const d=r/3*(k+.5)
      add(plane,fronds,x+d*c,h+(ty+.56)*(k+.5)-.315*k*k,z+d*s,r*.43,(k===2?.68:1.03),1,pick([0xd8dfc6,0xa5b186,0xf0efcc]),q)
    }
   }
 }
 if(city||sand){
   for(const side of [-1,1])for(let z=-51;z<=56;z+=16){
     if(city)palm(side*13.6,z,R(5.5,9.4))
     else if(rand()>.47)palm(R(24,39)*side,z,R(3.9,7))
   }
 }
 if(!sand)for(const s of [-1,1])for(const z of [-48,-23,9,31,53]){
   const x=s*(city?11.82:27)
   rod(x,3.5,z,.15,7,0x444c4e);rod(x,.42,z,.32,.84,0x485056)
   beam(V(x,6.55,z),V(x-s*2.2,7.75,z),.11,0x434d52)
   block(x-s*2.65,7.76,z,1.14,.18,.4,0x283138);block(x-s*2.66,7.65,z,.91,.05,.32,0xffedc0,bright)
   box(x,3.6,z,.26,7.2,.26)
 }
 if(city){
  for(const s of [-1,1]){
   const z=s*9
   block(s*11.8,5.8,z,9.5,.13,.16,0x33383e)
   for(let j=0;j<2;j++){
     const x=s*(7.6+j*3.6)
     block(x,5.32,z,.47,1.35,.36,0x24292c)
     rod(x,5.67,z+.2,.26,.13,0xff3426,bright)
   }
  }
  panel(-8,4.8,30,5.3,'↑  中 央 大 道','#1d534c')
  block(-9.8,2.3,29.93,.12,4.6,.12,0x444444)
  block(-6.2,2.3,29.93,.12,4.6,.12,0x444444)
 }
 const wrecks=port?[[-10,1],[14,-8],[-13,27],[6,39]]:sand?[[-16,5],[21,-25],[9,24],[-13,39]]:[[-8,9],[10,-4],[-4,-28],[6,39]]
 for(const [x,z] of wrecks){
   box(x,.72,z,2.25,1.44,4.49);ao(x,z,6,8,0x0b0803,.055)
   block(x,.57,z,2.1,.82,4.44,0x40352e,burn,null,3)
   block(x,1.17,z+.26,1.92,.63,2.46,0x222629,glass)
   block(x,1.54,z+.33,1.96,.12,2.18,0x443931,burn,null,2)
   for(const s of [-1,1]){
     for(const t of [-1,1]){
       add(pole,basic,x+s*.98,.39,z+t*1.48,.81,.31,.81,0x191a19,new T.Euler(0,0,1.57))
       add(pole,basic,x+s*1.15,.39,z+t*1.48,.44,.04,.44,0x514c45,new T.Euler(0,0,1.57))
       beam(V(x+s*.97,.95,z+t*1.58+.26),V(x+s*.88,1.54,z+t*1.02+.26),.12,0x433b37)
     }
     block(x+s*.55,.79,z+2.236,.56,.18,.04,0x963f26)
     block(x+s*.95,1.26,z+.15,.09,.68,.11,0x392f2b)
   }
   if(z!==39)fires.push(V(x,.93,z-1.34))
 }
 // Impact scars, shattered slabs and debris interrupt the road markings.
 const soot=new T.MeshBasicMaterial({map:blot(238),transparent:true,opacity:.8,depthWrite:false,vertexColors:true})
 const scar=(x,z,w,d)=>add(plane,soot,x,.056,z,w,d,1,0x1d1815,new T.Euler(-Math.PI/2,0,R(0,6)))
 for(const [x,z] of wrecks)scar(x,z,5.2,7)
 for(const [x,z] of (city?[[.2,28.3],[-4,7],[6,-13],[10,18],[-10,37],[0,-26]]:sand?[[4,20],[-5,11],[-2,-11],[18,9]]:[[2,12],[0,28],[-4,-8],[7,18],[11,22]])){
   scar(x,z,4.7,4.7)
   for(let j=0;j<36;j++){
    const a=R(0,6.283),r=R(.44,2.47),w=R(.12,.74)
    add(stone,burn,x+Math.sin(a)*r,.045,z+Math.cos(a)*r,w,R(.08,.29),w*.72,0xb2aba4,new T.Euler(rand()*.42,a,rand()*.4))
   }
 }
 if(city){
  for(const [x,y,z,s] of [[-25,10,-11.96,7],[-24,17,-11.93,5],[26,8,-35.9,9],[0,8,-64.46,10],[-46,15,-64.4,7]]){
   add(plane,soot,x,y,z,s*1.37,s*1.84,1,0x110f0d)
   for(let j=0;j<16;j++)block(x+R(-s*.32,s*.32),y+R(-s*.4,s*.4),z+.05,R(.6,2.5),R(.7,1.5),R(.1,.25),0x221c17,burn,null,2)
   for(let j=0;j<9;j++)beam(V(x+R(-2,2),y+R(-1.3,1.3),z),V(x+R(-3,3),y+R(-1.6,1.6),z+R(.38,1.27)),.08,0x3d3228)
  }
  for(const s of [-1,1]){
   for(let i=0;i<2;i++)for(let k=0;k<24;k++){
    const point=j=>V(s*(11.8+i*.22),7.06-i*.26-Math.sin(j*Math.PI/24)*1.74,-23+j*32/24)
    beam(point(k),point(k+1),.031,0x24272b)
   }
  }
 }
 for(let i=0;i<58;i++){
   const x=R(-29,29),z=R(-50,50),w=R(.8,4.7)
   ao(x,z,w*1.8,w*1.4,pick([0x3e2f24,0x221a15,0x363632]),.036)
   for(let j=0;j<27;j++){
    const rad=R(.05,.39),a=R(-w*.5,w*.5),b=R(-w*.5,w*.5)
    add(stone,basic,x+a,.024,z+b,rad,R(.05,.34),rad*1.32,pick([0x353638,0x877561,0x766b60,0xad9c8e,0x545253]),new T.Euler(rand(),rand()*5,rand()))
   }
 }
 for(let i=0;i<1000;i++){
   const x=R(-38,38),z=R(-50,50)
   if((Math.abs(x)>(sand?6.4:11.5))&&(sand||rand()<.19)){
    const size=R(.12,.54)
    for(let j=0;j<7;j++)beam(V(x,.05,z),V(x+R(-.3,.3),size*R(.68,1.1),z+R(-.3,.3)),.025,pick([0x746434,0x9d914c,0x756a36]),green,.055)
   }
 }
 // Capture point
 const ring=new T.Mesh(new T.RingGeometry(7.9,8,96),new T.MeshBasicMaterial({color:0xffac52,transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false}))
 ring.rotation.x=-Math.PI/2;ring.position.set(0,.068,-4);scene.add(ring)
 rod(-2,2,-4,.06,4,0x4b5556)
 const flag=new T.Mesh(new T.PlaneGeometry(1.34,.82,14,4),new T.MeshStandardMaterial({color:0xb4411f,side:T.DoubleSide}))
 flag.position.set(-1.33,3.54,-4);scene.add(flag)
 for(const s of [-1,1])for(let j=-42;j<=43;j+=6){
  barrier(j,s*51,5.6);barrier(s*49,j,5.6,true)
 }
 for(const [mat,b] of batches){
   const g=new T.BufferGeometry()
   for(const [key,array] of [['position',b.pos],['normal',b.norm],['color',b.color],['uv',b.uv]])g.setAttribute(key,new T.Float32BufferAttribute(array,key==='uv'?2:3))
   g.setIndex(b.idx);g.computeBoundingSphere()
   const obj=new T.Mesh(g,mat);obj.castShadow=mat!==grime&&mat!==bright;obj.receiveShadow=true
   scene.add(obj)
 }
 batches.clear()
 const breakPart=(b,fx)=>{
   if(b.gone)return
   b.gone=true;if(b.mesh)b.mesh.visible=false
   fx.shatter(V(b.x,b.y,b.z),b.roof?1.9:.84)
   const h=b.house
   if(!h.fallen&&(b.roof||++h.lost>=5)){
    h.fallen=true;h.t=0;h.top.gone=true
    for(const section of h.parts)if(!section.gone){section.gone=true;section.mesh.visible=false}
    fx.shatter(V(h.x,2.6,h.z),2)
   }
 }
 function update(dt,time,pos,cap){
   follow(pos);for(const r of rotors)r.rotation.z+=dt*.4
   for(const h of ruins)if(h.fallen&&h.t<1.15){
    h.t+=dt;h.roof.position.y=Math.max(-.11,3.46-h.t*h.t*5.2);h.roof.rotation.z=Math.sin(h.t*3)*.11
   }
   const verts=flag.geometry.attributes.position
   for(let i=0;i<verts.count;i++){let x=verts.getX(i)+.67;verts.setZ(i,x*.12*Math.sin(time*5+x*4+verts.getY(i)*1.2))}
   verts.needsUpdate=true
   flag.material.color.setHex(cap>0?0x157daf:0xbb331a);ring.material.color.setHex(cap>0?0x4dd7f9:0xffb155)
 }
 return {boxes,fires,ruins,breakPart,update}
}
