import {Vector3} from 'three'
import {center,path,gates,zone,zones,suits,smooth,clamp} from './flight.mjs'
const {sin,cos,abs,round,PI,floor,min,max}=Math
const white='#f6f8f6',orange='#ff6637',accent='#b5ffde',face='"Bahnschrift", "Microsoft YaHei",sans-serif',mono='Consolas,monospace',bold='Impact,"Arial Black",sans-serif'
export function hud(ctx,camera,p,view,assist,gear,show,mode,dip=0){
 let scale=Math.max(.58,Math.min(ctx.canvas.width/1460,ctx.canvas.height/825)),W=ctx.canvas.width/scale,H=ctx.canvas.height/scale
 if(W<720){scale=ctx.canvas.width/720;W=720;H=ctx.canvas.height/scale}
 let compact=W<960
 ctx.save();ctx.scale(scale,scale)
 function text(s,x,y,size=16,col=white,align='left',font=face,weight=600){
 ctx.fillStyle=col;ctx.textAlign=align;ctx.font=weight+' '+size+'px '+font;ctx.fillText(s,x,y)}
 function line(x,y,a,b,c=white,w=1){
 ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
 function poly(pts,c=white,w=1){
 ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
 function ring(x,y,r,c,w=2,b=0,e=2*PI){ctx.beginPath();ctx.arc(x,y,r,b,e);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
 if(view===1){
 // The upper gasket catches the sky while the chin seal stays in shadow.
 ctx.save()
 const shade=ctx.createRadialGradient(.5*W,.47*H,H*.21,.5*W,.47*H,Math.hypot(W,H)*.54)
 shade.addColorStop(0,'#00152500');shade.addColorStop(.56,'#00152809');shade.addColorStop(.86,'#06121f49');shade.addColorStop(1,'#010409ed')
 ctx.fillStyle=shade;ctx.fillRect(0,0,W,H)
 const glint=ctx.createLinearGradient(0,0,W,0)
 for(const [at,c] of [[0,'#435163'],[.11,'#acc9d2'],[.32,'#293446'],[.58,'#0f1721'],[.87,'#556979'],[1,'#202934']])glint.addColorStop(at,c)
 ctx.translate(sin(p.time*14.3)*.7,cos(p.time*12.05)*.6)
 for(let k=0;k<2;k++){
  const pts=[]
  for(let i=-5;i<=125;i++){
    const u=i/120,v=(u-.5)*2,step=v*v
    const y=(step*.033+step**3*.084+step**7*.037)*H
    pts.push(u*W,k?H-y+H*.026:y-H*.035)
  }
  poly(pts,'#1421303c',.101*H);poly(pts,'#cce9ff54',.088*H)
  poly(pts,glint,.085*H);poly(pts,'#020912',.080*H)
  poly(pts,'#18212a',.063*H);poly(pts,'#050709',.056*H)
 }
 if(dip>.17){
  const d=smooth(.17,1,dip)
  ctx.save();ctx.translate(W*.5,H+.18*H*(1-d));ctx.scale(H,H)
  ctx.beginPath();ctx.moveTo(-.60,.02)
  ctx.bezierCurveTo(-.22,-.045,-.20,-.158,-.112,-.17)
  ctx.quadraticCurveTo(0,-.181,.112,-.17)
  ctx.bezierCurveTo(.20,-.158,.22,-.045,.60,.02)
  ctx.strokeStyle='#111b25a0';ctx.lineWidth=.025;ctx.stroke()
  ctx.strokeStyle=glint;ctx.lineWidth=.009;ctx.stroke()
  ctx.strokeStyle='#06090d';ctx.lineWidth=.005;ctx.stroke()
  const chin=ctx.createLinearGradient(0,-.17,0,.006)
  chin.addColorStop(0,'#303740');chin.addColorStop(.08,'#0d151d');chin.addColorStop(.47,'#1c2329');chin.addColorStop(.78,'#080c11')
  ctx.fillStyle=chin;ctx.fill()
  for(let i=-5;i<=5;i++){
   const y=-.103+.0013*i*i
   line(.022*i-.003,y,.024*i,y+.053,'#333942',.012)
   line(.022*i-.003,y-.004,.024*i,y+.05,'#030609',.012)
  }
  ctx.restore()
 }
 const fog=ctx.createRadialGradient(.48*W,1.15*H,.012*H,.48*W,1.15*H,.33*H)
 fog.addColorStop(0,'rgba(185,203,220,'+(.16+.075*sin(p.time*1.98))+')');fog.addColorStop(1,'#aacde500')
 ctx.fillStyle=fog;ctx.fillRect(0,H*.81,W,H*.21)
 ctx.restore()
 }
 if(!show){ctx.restore();return}
 let grad=ctx.createLinearGradient(0,0,0,H)
 grad.addColorStop(0,'#0815228c');grad.addColorStop(.21,'#08152200');grad.addColorStop(.69,'#08152200');grad.addColorStop(1,'#02081299')
 ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
 ctx.shadowBlur=6;ctx.shadowColor='#001420aa'
 let x=W*.5,y=H*.49
 if(view===0||view===1){
 const proyect=(s,land=false)=>{
 let world=new Vector3(land?0:center(s),land?5.3:path(s),-s)
 let cam=world.applyMatrix4(camera.matrixWorldInverse)
 if(cam.z>-.1)return null
 cam.applyMatrix4(camera.projectionMatrix)
 return [(cam.x+1)*W*.5,(1-cam.y)*H*.5]
 }
 if(p.time>1.95){
 const at=gates[p.gate]||6465
 const proj=proyect(at,p.deploy||p.s>5885)
 if(proj){
 const [cx,cy]=proj
 const d=round(at-p.s),r=clamp(9+1800/max(20,d),10,42)
 if(cy>100&&cy<H-63&&cx>51&&cx<W-51){
 ctx.save();ctx.translate(cx,cy)
 ctx.globalAlpha=p.deploy?1:smooth(8,63,d)
 ctx.rotate(PI/4)
 ctx.strokeStyle='#1226358c';ctx.lineWidth=5;ctx.strokeRect(-r/2,-r/2,r,r)
 ctx.strokeStyle=p.deploy?orange:accent;ctx.lineWidth=2;ctx.strokeRect(-r/2,-r/2,r,r)
 ctx.rotate(-PI/4)
 text(p.deploy?'着 陆 区':d+' m',0,-r-8,15,white,'center',mono)
 ctx.restore()
 }
 }
 if(view===1){
 ctx.save();ctx.translate(x,y);ctx.rotate(-p.roll*.86)
 line(-60,0,-20,0,'#fff9',1.4);line(60,0,20,0,'#fff9',1.4)
 ring(0,0,6,'#fffd',1.5)
 ctx.restore()
 }
 }
 }
 const inset=compact?23:48,k=zone(p.s),top=compact?54:65
 line(inset,top-24,inset,top+15,orange,5)
 text(k===6&&p.district?p.district:zones[k][1],inset+15,top-2,23)
 text('0'+(k+1)+'   /   '+zones[k][2],inset+15,top+19,13,white,'left',mono)
 let m=compact?98:185,dx=m*2/8
 for(let i=0;i<8;i++)line(x-m+dx*i,top-9,x-m+dx*(i+1)-4,top-9,i<=k?orange:'#ffffff69',3)
 text((p.s/1000).toFixed(2)+'   /   6.47  KM',x,top+18,15,white,'center',mono)
 text(String(round(p.score)).padStart(5,'0'),W-inset,top+1,32,white,'right',bold,400)
 text('航标  '+p.passed+' / '+(19-(p.skipped||0)),W-inset,top+23,14,white,'right')
 if(p.time-p.eventTime<1.35&&p.hit){
 text('穿越   × '+p.combo,x,top+60,21,accent,'center')
 }
 let low=H-74,speed=round(p.v*3.6),agl=max(0,round(p.agl??530))
 ctx.save();ctx.translate(inset,low);ctx.transform(1,0,-.09,1,0,0)
 text(speed,0,0,75,white,'left',bold,400);text('KM/H',125,-4,19,white,'left',mono)
 ctx.restore()
 for(let i=0;i<29;i++){
 let xx=inset+i*6.8;line(xx,low+12,xx-2,low+22,i*10<speed?i<20?white:orange:'#fff5',4)}
 text((p.v*sin(p.gamma)).toFixed(1)+' M/S    '+p.load.toFixed(1)+' G',inset,low+47,15,white,'left',mono)
 text(agl+'',W-inset-30,low,68,agl<15?orange:white,'right',bold,400)
 text('M',W-inset,low-3,21,white,'right',mono)
 text('离地高度    AGL',W-inset,low+23,15,white,'right')
 text('海拔  '+round(p.y)+' M',W-inset,low+47,15,white,'right',mono)
 if(!compact){
 text('0'+(view+1)+'   /   '+['追随视角','头盔视角','自由环绕','侧向跟拍'][view]+'     ·     '+suits[gear].name+'     ·     '+(assist?'辅助飞行':'手动飞行'),x,H-46,15,white,'center')
 if(p.time<8||view===1&&p.time<18)text(view===1?'按住 X 或向下拖动   /   低头查看翼装':'W / S   俯冲与拉起      A / D   转向      C   视角      G   辅助',x,H-78,16,white,'center')
 }
 const edge=Math.min(p.tree??12,p.wall??1e3)
 let alert=p.deploy?'开伞滑降':p.s>5860?assist?'即将自动开伞':'按 SPACE 开伞':p.stall?'失速  ·  松开拉起':p.roof<3.5?'车辆  '+p.roof.toFixed(1)+' m':p.bridge<5?'桥体  '+p.bridge.toFixed(1)+' m':p.building<8?'楼宇  '+p.building.toFixed(1)+' m':edge<3.8?((p.wall??1e3)<(p.tree??12)?'岩壁  ':'树冠  ')+edge.toFixed(1)+' m':p.agl<10?'贴地飞行':''
 if(alert)text(alert,x,p.deploy?H-133:top+88,20,p.deploy?white:orange,'center')
 ctx.restore()
}
