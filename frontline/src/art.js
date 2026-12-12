import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {rng,V} from './math.js'
const cache={}
export function canvasMap(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8;tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
export async function loadArt(onProgress=()=>{}){
 let done=0
 const loaded=()=>onProgress(++done,14)
 const loader=new T.TextureLoader(),hdr=new HDRLoader().setDataType(T.FloatType)
 const path=f=>window.PACK?.[f]||(window.FRONTLINE_BASE||'./')+'env/'+f
 await Promise.all(['road','dirt','wall','burn'].flatMap(name=>['Diffuse','nor_gl','Rough'].map(async type=>{
   const t=await loader.loadAsync(path(name+'-'+type+'.jpg'))
   if(type==='Diffuse')t.colorSpace=T.SRGBColorSpace
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
   cache[name+type]=t;loaded()
 })))
 await Promise.all(['sky','sunset'].map(async name=>{
  const t=await hdr.loadAsync(path(name+'.hdr'))
  t.mapping=T.EquirectangularReflectionMapping
  // The direct light is rendered separately.
  for(let i=0;i<t.image.data.length;i++)t.image.data[i]=Math.min(14,t.image.data[i])
  cache[name]=t;loaded()
 }))
 for(let i=0;i<5;i++)cache['fac'+i]=facade(i)
}
export function environment(scene,index){
 const dusk=index===2,sand=index===1
 const sky=cache[dusk?'sunset':'sky']
 scene.background=scene.environment=sky
 scene.backgroundIntensity=dusk?.64:sand?1.6:1.18
 scene.environmentIntensity=dusk?.32:.75
 scene.backgroundRotation.y=scene.environmentRotation.y=dusk?-1.33:sand?2.35:-1.85
 scene.fog=new T.FogExp2(dusk?0xd59b80:sand?0xf1d9b1:0xc6d7df,dusk?.0081:sand?.0064:.0068)
 const sun=new T.DirectionalLight(dusk?0xffad66:sand?0xffe5b6:0xffefd5,dusk?3.75:4.15)
 sun.castShadow=true;sun.shadow.mapSize.set(3072,3072)
 Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:300})
 sun.shadow.bias=-.00018;sun.shadow.normalBias=.026;sun.shadow.radius=1.5
 const dir=(dusk?V(.66,.41,-.75):sand?V(-.5,.98,.3):V(.64,1.07,-.51)).normalize().multiplyScalar(140)
 sun.position.copy(dir)
 scene.add(sun,sun.target,new T.HemisphereLight(dusk?0xa3bcdf:0xc5defb,dusk?0xb37960:0xbba18a,dusk?.91:1.09))
 return function follow(p){
   sun.target.position.set(Math.round(p.x/4)*4,0,Math.round(p.z/4)*4)
   sun.position.copy(sun.target.position).add(dir)
 }
}
export const surface=(name,col=0xffffff,extra={})=>new T.MeshStandardMaterial({
 map:cache[name+'Diffuse'],normalMap:cache[name+'nor_gl'],roughnessMap:cache[name+'Rough'],normalScale:new T.Vector2(.8,.8),color:col,...extra})
export const front=(i,col=0xffffff)=>new T.MeshStandardMaterial({map:cache['fac'+i],color:col,metalness:i<2?.32:.13,roughness:i<2?.27:.64})
function facade(type){
 const r=rng(82+type),glass=type<2
 return canvasMap(1024,1024,(c,w,h)=>{
 const fill=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
 const base=['#314457','#5d6c74','#bcbbb2','#ac917b','#9d9e96'][type]
 fill(base,0,0,w,h)
 const cols=8,rows=6,W=w/cols,H=h/rows
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
 const x=i*W,y=j*H
 fill('rgba(255,255,230,'+r()*.1+')',x,y,W,H)
 fill('#23282d77',x,y,W,2);fill('#22222266',x,y,2,H)
 const s=glass?3:14,m=glass?5:22,b=glass?23:37
 fill('#21272a',x+s,y+m,W-2*s,H-m-b)
 let hue=195+r()*15,bright=r()*17+13
 let grad=c.createLinearGradient(x,y,x+8,y+H)
 grad.addColorStop(0,'hsl('+hue+' 21% '+(bright+18)+'%)');grad.addColorStop(.85,'hsl('+hue+' 20% '+bright+'%)')
 fill(grad,x+s+4,y+m+4,W-2*s-8,H-m-b-8)
 if(r()<.12)fill('#efc998aa',x+s+4,y+m+4,W-2*s-8,H-m-b-8)
 if(r()<.5){
   const ey=r()*(H-m-b)*.82
   fill('#c6cec680',x+s+5,y+m+6,W-2*s-10,ey)
   for(let q=0;q<ey;q+=5)fill('#23232340',x+s+5,y+m+6+q,W-2*s-10,1)
 }
 if(r()<.095){
  fill('#0e161c',x+s+4,y+m+4,W-2*s-8,H-m-b-8)
  c.fillStyle='#45545d'
  for(let k=0;k<7;k++){
   const px=x+s+4+r()*(W-2*s-20)
   c.beginPath();c.moveTo(px,y+H-b-4);c.lineTo(px+4+r()*5,y+H-b-5-r()*23);c.lineTo(px+8,y+H-b-4);c.fill()
  }
 }
 fill('#282f36',x+W*.53,y+m,4,H-m-b)
 fill('#151c24',x+s,y+m,W-2*s,5)
 fill('#eeeae4a0',x+s,y+H-b,W-2*s,3)
 fill('#19293270',x+s,y+H-b+4,W-2*s,4)
 for(let k=0;k<18;k++)fill('#181a1c0a',x+r()*W,y+H-b+8,3+r()*14,5+r()*(b+12))
 }
 for(let i=0;i<44000;i++)fill(r()<.55?'#19181111':'#eeeae509',w*r(),h*r(),1+r()*4,1+r()*2)
 })
}
export function sign(text,c1,c2='#fcfaf1'){
 const tex=canvasMap(768,144,(c,w,h)=>{
 c.fillStyle=c1;c.fillRect(0,0,w,h);c.strokeStyle='#f5f8fa75';c.lineWidth=3;c.strokeRect(7,7,w-14,h-14)
 c.fillStyle=c2;c.textAlign='center';c.textBaseline='middle';c.font='bold 76px Arial, Microsoft YaHei';c.fillText(text,w/2,h/2+2,700)
 })
 return new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0x777777,roughness:.6})
}
export function blot(seed,shadow=false){
 const r=rng(seed)
 return canvasMap(256,256,(c,w,h)=>{
   for(let i=0;i<140;i++){
     const t=r()*6.283,a=r()*80,rad=20+r()*25,x=128+Math.cos(t)*a,y=128+Math.sin(t)*a
     const g=c.createRadialGradient(x,y,0,x,y,rad)
     g.addColorStop(0,'rgba(255,255,255,'+(.18+r()*.35)+')');g.addColorStop(1,'#ffffff00')
     c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)
   }
   c.globalCompositeOperation='destination-in'
   const g=c.createRadialGradient(128,128,4,128,128,128)
   g.addColorStop(0,'#fff');g.addColorStop(.51,shadow?'#ffffff55':'#ffffffa0');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,w,h)
 })
}
