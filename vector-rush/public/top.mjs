const resource=name=>new URL(name,import.meta.url).href
import {wrap,clamp,kits} from './sim.mjs'
import {fleet as blueprints} from './fleet.mjs'
const modules=kits.map((k,i)=>{const img=new Image();img.src=resource('kit'+i+'.png');return img})
import {surfaces} from './materials.mjs'

// Orthographic Cycles renders with a separate banking pose for each hull.
const fleet=Array.from({length:8},(_,i)=>[0,1,2].map(j=>{
 const image=new Image();image.src=resource('falcon'+i+'-'+j+'.png');return image
}))
const road=document.createElement('canvas')
road.width=road.height=1024
let stamped=false
function paintRoad(){
 const g=road.getContext('2d')
 g.fillStyle='#344051';g.fillRect(0,0,1024,1024)
 if(surfaces[3].image){
  g.globalAlpha=.69;g.drawImage(surfaces[3].image,0,0);g.globalAlpha=1;stamped=true
 }
 const shade=g.createLinearGradient(0,0,1024,0)
 for(const [x,c] of [[0,'#010511f5'],[.18,'#0e182662'],[.52,'#0a182824'],[.86,'#12203544'],[1,'#030c19ea']])shade.addColorStop(x,c)
 g.fillStyle=shade;g.fillRect(0,0,1024,1024)
 for(let side=0;side<2;side++){
  for(const [x,w,color] of [[0,43,'#111925'],[4,26,'#8d9ba5'],[10,12,'#29303d'],[37,28,'#030b18'],[69,9,'#ec621b'],[94,4,'#c1cad8'],[120,10,'#131823'],[132,2,'#c5c4bd']]){
   g.fillStyle=color;g.fillRect(x,0,w,1024)
  }
  for(let y=0;y<1024;y+=16){g.fillStyle='#535965';g.fillRect(42,y,18,4)}
  for(let y=0;y<1024;y+=256){
   g.fillStyle='#ff4700';g.shadowBlur=17;g.shadowColor='#ff4500';g.fillRect(8,y,16,199)
   g.fillStyle='#ffedb0';g.fillRect(12,y,7,199);g.shadowBlur=0
   g.fillStyle='#bcc3c880';g.fillRect(373,y,4,127)
   g.fillStyle='#060d18aa';g.fillRect(25,y,500,4)
   g.fillStyle='#c9d8e751';g.fillRect(28,y+4,500,2)
   for(let i=0;i<6;i++){g.fillStyle='#0c131f';g.fillRect(146+i*5,y+19,3,23)}
  }
  g.translate(1024,0);g.scale(-1,1)
 }
}
function spot(g,x,y,w,h,stops){
 g.save();g.translate(x,y);g.scale(w,h)
 const grad=g.createRadialGradient(0,0,0,0,0,1)
 stops.forEach((col,i)=>grad.addColorStop(i/(stops.length-1),col))
 g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
}
function racer(g,p,me,elapsed,z){
 const roll=p.vx>5?1:p.vx< -5?-1:0
 const index=p.model??p.id
 const image=fleet[index][1+roll].naturalWidth?fleet[index][1+roll]:fleet[index][1]
 if(!image.naturalWidth)return
 const hover=.095*Math.sin(elapsed*4+p.id)
 g.rotate(clamp(p.vx*.012,-.26,.26))
 // The projected shadow is offset from the jet, with an independent ground glow.
 g.save();g.shadowOffsetX=z*.57;g.shadowOffsetY=z*(.9+hover);g.shadowBlur=z*.48;g.shadowColor='#000e'
 g.drawImage(image,-3.7,-4.625+hover,7.4,9.25);g.restore()
 if(me){
  g.fillStyle='#fff';g.shadowColor='#00adff';g.shadowBlur=7
  g.beginPath();g.moveTo(-.47,-5.39);g.lineTo(.47,-5.39);g.lineTo(0,-4.93);g.fill();g.shadowBlur=0
 }
 if(p.kit>=0&&modules[p.kit].naturalWidth){
  g.save();g.translate(0,hover);g.rotate(roll*.092)
  const k=1+p.install*.86+(p.kit===1&&p.active?.09:0)
  g.scale(k,k);g.drawImage(modules[p.kit],-5.2,-5.2,10.4,10.4);g.restore()
 }
 g.globalCompositeOperation='lighter'
 if(p.hit||p.stun)spot(g,0,0,5,6,[p.stun?'#bb42ffdf':'#ff4c2a90','#fd180000'])
 if(p.active&&p.kit>0){
  g.strokeStyle=kits[p.kit][2];g.lineWidth=.17;g.beginPath()
  const radius=p.kit===1?5:4+(.68-p.active)*95
  g.arc(0,0,radius,0,7);g.stroke()
  if(p.kit===1)spot(g,0,0,5,5,['#11ceff10','#1fcdff22','#10cfff45','#12efff00'])
 }
 const ports=blueprints[index][4]
 for(const [x,y,radius,extra] of (p.kit===0?[...ports,[-2.97,.96,.37,true],[2.97,.96,.37,true]]:ports)){
  g.save()
  g.translate(x*(roll?.94:1)+roll*y*.33,3.16+hover+roll*x*.205-y*.48)
  g.scale(radius/.39,1)
  const length=(extra?(p.active?14:3):p.jet?11:1.8+p.v*.025)*(1+.055*Math.sin(elapsed*53))
  g.rotate(p.vx*.006)
  spot(g,0,length*.21,1.12,length*.89,['#008cff90','#005aff44','#005aff00'])
  for(let i=-1;i<=1;i++){
   const x=i*.18
   const grad=g.createLinearGradient(0,0,0,length)
   grad.addColorStop(0,'#ffffff');grad.addColorStop(.15,'#42eaffd1');grad.addColorStop(.6,'#008fff66');grad.addColorStop(1,'#236fff00')
   g.fillStyle=grad;g.beginPath();g.moveTo(x-.21,0);g.lineTo(x+.21,0);g.lineTo(x*.4,length);g.fill()
  }
  spot(g,0,0,1.34,.84,['white','#19cfff7f','#006bff00'])
  spot(g,0,0,2.3,.13,['white','#49ccff56','#1bbfff00'])
  g.restore()
 }
}
export function render2D(canvas,c,r,id){
 const w=innerWidth,h=innerHeight,ratio=Math.min(devicePixelRatio,2)
 if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){canvas.width=w*ratio;canvas.height=h*ratio}
 const g=canvas.getContext('2d'),me=r.players[id],t=me.s
 g.setTransform(ratio,0,0,ratio,0,0)
 g.fillStyle=['#5e301e','#929da7','#080c20'][c.index];g.fillRect(0,0,w,h)
 const portrait=w<h,z=Math.min(w/25,h/32),base=h*(portrait?.63:.679)
 const stone=surfaces[c.index].image
 if(stone){
  const size=Math.max(w*.67,h*1.5)
  g.save();g.globalAlpha=c.index===2?.44:.88
  const v=wrap(t*z*.38,size*2)
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
   g.save();g.translate(i===0?0:2*size,v-(j%2?0:j)*size);g.scale(i===0?1:-1,j%2?-1:1)
   g.drawImage(stone,0,0,size,size);g.restore()
  }
  g.restore()
 }
 // Scroll a textured track beneath the vehicle in narrow strips.
 if(!stamped)paintRoad()
 const depth=portrait?.016:.036,shift={0:0},scale=a=>z/(1+depth*a),sy=a=>base-a*scale(a)
 const reach=Math.min(180,Math.ceil(base/Math.max(.1,z-depth*base))+4)
 for(const d of [-1,1]){
  let v=0
  for(let i=1;i<reach+16;i++){
   v+=c.frames[wrap(Math.floor(t)+d*i,c.L)].k
   shift[i*d]=shift[(i-1)*d]+clamp(v,-.95,.95)
  }
 }
 function sx(a){
  const i=Math.floor(a)
  return w*.5+scale(a)*((shift[i]||0)*(i+1-a)+(shift[i+1]||0)*(a-i)-me.x*.32)
 }
 g.beginPath()
 for(let i=-18;i<=reach;i++)g.lineTo(sx(i)-12*scale(i),sy(i))
 for(let i=reach;i>=-18;i--)g.lineTo(sx(i)+12*scale(i),sy(i))
 g.closePath();g.shadowColor='#000c';g.shadowBlur=3*z;g.shadowOffsetX=z*1.8;g.shadowOffsetY=z*1.3
 g.fillStyle='#08101e';g.fill();g.shadowColor='transparent';g.shadowOffsetX=g.shadowOffsetY=0
 const first=Math.floor((t-18)*4)
 for(let k=first;k<(t+reach)*4;k++){
  const a=k/4-t,b=a+.25,y=sy(b),half=scale(a+.125)*12
  if(y>h||sy(a)<0)continue
  g.drawImage(road,0,wrap(-k-1,96)*1024/96,1024,1024/96, sx(a+.125)-half,y,half*2,sy(a)-y+1)
 }
 const light=g.createLinearGradient(0,0,w,h)
 light.addColorStop(0,'#00163080');light.addColorStop(.53,c.index===2?'#1966dd14':'#ffe4b618');light.addColorStop(1,'#02122d6b')
 g.fillStyle=light;g.fillRect(0,0,w,h)
 function at(s,x,paint){
  const a=wrap(s-t+18,c.L)-18
  if(a>reach)return
  g.save();g.translate(sx(a)+x*scale(a),sy(a));g.scale(scale(a),scale(a));g.rotate(Math.atan((sx(a+.5)-sx(a-.5))/scale(a)));paint(scale(a));g.restore()
 }
 at(0,0,()=>{for(let i=-11;i<11;i++){g.fillStyle='#f3f3f3';g.fillRect(i,i%2===0?0:1,1,1)}})
 for(const item of c.items)at(item.s,item.x,()=>{
  g.fillStyle='#182331';g.fillRect(-2.8,-4,5.6,8)
  if(item.boost){
   g.shadowColor='#ff5400';g.shadowBlur=z
   for(let j=0;j<3;j++){
    const y=-1.1+j*2.4
    g.beginPath();g.moveTo(-2.45,y);g.lineTo(0,y-1.85);g.lineTo(2.45,y)
    g.strokeStyle='#ff5800';g.lineWidth=1.38;g.stroke()
    g.lineWidth=.56;g.strokeStyle='#fffad7';g.stroke()
   }
  }else{
   g.fillStyle='#820b22';g.fillRect(-2.5,-3.7,5,7.4)
   g.strokeStyle='#ff2e42';g.lineWidth=.54;g.strokeRect(-2.36,-3.5,4.72,7)
   g.fillStyle='white';g.font='bold 4px Arial';g.fillText('!',-.64,1.42)
  }
 })
 for(const drop of c.drops){
  if(wrap(drop.s-t,c.L)>reach)continue
  at(drop.s,drop.x,()=>{
   const color=kits[drop.kit][2]
   g.shadowColor=color;g.shadowBlur=z*.63;g.fillStyle='#071623ea';g.strokeStyle=color;g.lineWidth=.18
   g.fillRect(-2.42,-2.45,4.84,4.9);g.strokeRect(-2.42,-2.45,4.84,4.9)
   g.shadowBlur=0;g.fillStyle=color;g.font='900 1.5px sans-serif';g.textAlign='center'
   g.fillText(['推进','护盾','脉冲'][drop.kit],0,1.93)
   if(modules[drop.kit].naturalWidth)g.drawImage(modules[drop.kit],-2.22,-3.26,4.44,4.44)
  })
 }
 for(const p of r.players.filter(p=>!p.finish||p.id===id).sort((a,b)=>(a.id===id)-(b.id===id)))at(p.s,p.x,size=>racer(g,p,p.id===id,r.elapsed,size*ratio))
 const vignette=g.createRadialGradient(w*.5,h*.5,h*.16,w*.5,h*.5,Math.hypot(w,h)*.56)
 vignette.addColorStop(0,'#00061300');vignette.addColorStop(1,'#000514a1')
 g.fillStyle=vignette;g.fillRect(0,0,w,h)
}
