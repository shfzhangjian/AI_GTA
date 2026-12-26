import * as T from 'three'
import {height,noise} from './terrain.mjs'
import {sunlight} from './world.js'
import {center,random,path,width,spawn,step,dt,clamp} from './flight.mjs'
const {abs,sqrt,sin,cos,max,min,floor}=Math
// Clearance is derived from actual banked paths with the three suits. A shelf
// may jut across the thalweg, provided none of the intended paths hits it.
function corridor(){
 const low=new Float32Array(6400).fill(1e4),high=new Float32Array(6400).fill(-1e4)
 for(let gear=0;gear<3;gear++){
 const p=spawn(gear)
 while(p.s<6110&&p.time<200){
 step(p,{assist:true},dt)
 const i=floor(p.s)
 low[i]=min(low[i],p.x);high[i]=max(high[i],p.x)
 }}
 return (x,s,r)=>{
 let left=1e4,right=-1e4
 for(let j=floor(s-r);j<s+r+1;j++){left=min(left,low[j]);right=max(right,high[j])}
 return x<center(s)?left-x:x-right
 }
}
export function createGranite(scene,library){
 const rng=random(7781),range=corridor()
 const material=scene.children.find(o=>o.userData.bake).material
 const rocks=material.clone();rocks.uniforms=material.uniforms;rocks.name='Granite outcrops'
 const obj=new T.Object3D(),regions=[],bins=new Map(),stone=[]
 library.scene.traverse(o=>{if(o.isMesh)stone[Number(o.name.slice(-2))]=o.geometry})
 // A contact mask for shadows underneath individual boulders and cliff toes.
 const c=document.createElement('canvas');c.width=1024;c.height=4096
 const ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
 const grad=ctx.createRadialGradient(0,0,.08,0,0,1)
 grad.addColorStop(0,'#0a1119de');grad.addColorStop(.64,'#0e192789');grad.addColorStop(1,'#0e192700')
 let n=0
 for(let i=0;i<14;i++){
 const start=-350+i*470
 const groups=[]
 const list=Array.from({length:12},()=>[])
 function add(x,s,rx,ry,rz,level,full=true,angle=0){
 const y=height(x,s)
 if(s>5075&&s<5915&&abs(x)<506)return
 if(y<1||s>4040&&s<4280&&abs(x)<55||s>4540&&s<5210&&abs(center(s)-x)<197||
    s>5790&&s<5980&&abs(x+55)<78||s>3110&&s<3190&&abs(center(s)-x)<101)return
 if(s>0&&s<6020&&abs(x-center(s))<190){
 const margin=range(x,s,rz+2.1)
 if(margin<rx*1.18+3.4&&y+ry*(1+level)>path(s)-7.1)return
 }
 const cy=y+ry*level,k=(full?0:6)+floor(rng()*6)
 obj.scale.set(rx,ry,rz)
 obj.position.set(x,cy,-s)
 obj.rotation.set(angle*.36,angle*.42,angle*.27,'YXZ');obj.updateMatrix()
 const light=sunlight(x,cy+ry*.49,s)
 const color=new T.Color(light,.81+.28*rng(),1)
 list[k].push([obj.matrix.clone(),color]);n++
 if(abs(x)<256&&s>0&&rx>.35){
 ctx.setTransform(rx*3.42,0,0,rz*1.103,512+x*2+ry*.51,s*.666-ry*.094)
 ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2)
 }
 if(abs(x-center(s))<192&&s>0&&ry>.61){
 const body={x,y:cy,s,rx,ry,rz}
 for(let j=floor((s-rz-1)/16);j<=floor((s+rz+1)/16);j++){
 if(!bins.has(j))bins.set(j,[])
 bins.get(j).push(body)
 }
 }
 }
 for(let j=0;j<76;j++){
 let s=start+rng()*470,side=rng()<.5?-1:1
 const R=5+36*rng()**2,off=width(s)*(.75+rng())+rng()*270
 const x=center(s)+side*off
 add(x,s,R,R*(.67+rng()*1.75),R*(.5+rng()),-.36,true,rng()-.5)
 }
 for(let j=0;j<17;j++){
 let s=start+rng()*470,side=rng()>.5?1:-1,off=width(s)*.68+22+rng()*96
 if(s<1000||s>5660)continue
 const x=center(s)+side*off
 for(let k=0;k<5;k++){
 const R=6+rng()*14
 add(x+(rng()-.5)*23,s+(rng()-.5)*43,R,R*(.62+rng()*1.95),R*.8,-.32,true,rng()-.5)
 }
 }
 for(let j=0;j<42;j++){
 const s=start+rng()*470,side=rng()>.5?1:-1
 if(s<1050||s>5510)continue
 const gorge=s>3330&&s<3870
 const R=gorge?3+rng()*8:1+rng()*5
 const dx=side*(gorge?9+R+rng()*17:7+R+rng()*19)
 const x=center(s)+dx
 add(x,s,R,R*(gorge?1.4+rng()*2.65:.6+rng()),R*(.73+rng()*.53),-.31,true,rng()-.5)
 }
 for(let j=0;j<205;j++){
 let s=start+rng()*470,x=center(s)+(rng()-.5)*168
 if(s<970||s>5670)continue
 const R=.29+rng()**2*1.13
 for(let k=0;k<5;k++){
 const r=k?R*(.09+rng()*.42):R
 add(x+(rng()-.5)*6,s+(rng()-.5)*8,r,r*(.36+rng()*.58),r*(.64+rng()*.76),-.28,false,2*rng()-1)
 }
 }
 for(let k=0;k<12;k++){
 if(list[k].length===0)continue
 const b=new T.InstancedMesh(stone[k],rocks,list[k].length)
 list[k].forEach(([m,c],j)=>{b.setMatrixAt(j,m);b.setColorAt(j,c)})
 b.computeBoundingSphere();scene.add(b);groups.push([b,k<6?1710:666])
 }
 regions.push({s:start+235,groups})
 }
 const shadow=new T.CanvasTexture(c)
 material.uniforms.outcropMask={value:shadow}
 console.log(n,'rock instances')
 const prev=material.onBeforeCompile
 material.onBeforeCompile=function(shader,...args){
 prev.call(this,shader,...args)
 shader.fragmentShader='uniform sampler2D outcropMask;\n'+shader.fragmentShader.replace('gl_FragColor=vec4(mist(col,P),1.);',
 'vec2 maskUV=vec2(.5+P.x/512.,1.+P.z*.666/4096.);float contact=texture2D(outcropMask,maskUV).r;col*=mix(.36+.64*contact,1.,smoothstep(213.,256.,abs(P.x)));gl_FragColor=vec4(mist(col,P),1.);')
 }
 function hit(x,y,s){
 const records=bins.get(floor(s/16))
 if(records)for(const a of records){
 if(((x-a.x)/(a.rx+.43))**2+((y-a.y)/(a.ry+.18))**2+((s-a.s)/(a.rz+.25))**2<.91)return '岩石'
 }
 return null
 }
 hit.update=s=>{for(const g of regions)for(const [mesh,r] of g.groups)mesh.visible=abs(s-g.s)<r}
 return hit
}
