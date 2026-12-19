import {evolvedAttack} from './evolution-effects.js'
import {mid,star,glow,stroke,bubble} from './boss-effects.js'
import {heart,flake,shard,leaf} from './rescue-effects.js'

const turn=Math.PI*2
const clamp=n=>Math.min(1,Math.max(0,n))
const mix=(a,b,s)=>a+(b-a)*s
const shine=['#ff81b3','#ffdf35','#68dfff','#68fadd','#ff882e','#c59aff']
function ring(c,x,y,r,color,w){
  c.beginPath();c.arc(x,y,r,0,turn);stroke(c,color,w)
}
function crescent(c,r){
  c.beginPath()
  c.arc(0,0,r,-.4*Math.PI,.58*Math.PI,true)
  c.bezierCurveTo(-.7*r,.26*r,-.36*r,-.49*r,.31*r,-.95*r)
  c.fillStyle='#ffe769';c.fill();stroke(c,'#fffcdb',.085*r)
  star(c,r*.4,r*.03,.5*r,'#fff9ba')
}
function paw(c,r){
  c.fillStyle='#dffbff';c.beginPath();c.ellipse(0,r*.34,r*.64,r*.48,0,0,turn);c.fill()
  for(let i=0;i<4;i++){
    const a=(i-1.5)*.68
    c.beginPath();c.ellipse(Math.sin(a)*r*.77,-Math.cos(a)*r*.57,r*.2,r*.3,a*.45,0,turn);c.fill()
  }
}
function sigil(c,center,w,t,ks,images){
  const duo=ks.length===2,r=w*(duo?2.4:1.75)*(.64+.36*Math.min(1,t*4))
  c.globalAlpha=clamp(t*6)*clamp((1-t)*6)
  c.translate(center.x,center.y)
  const shade=c.createRadialGradient(0,0,r*.18,0,0,r*2.25)
  shade.addColorStop(0,'#351049eb');shade.addColorStop(.57,'#34144d91');shade.addColorStop(1,'#290f5400')
  c.fillStyle=shade;c.fillRect(-3*r,-3*r,r*6,r*6)
  ring(c,0,0,r,'#fff7ad',w*.048)
  c.save();c.rotate(t*1.95)
  c.setLineDash([r*.28,r*.09]);ring(c,0,0,r*.94,'#fff9cb',w*.025);c.setLineDash([])
  for(let i=0;i<12;i++){
    c.rotate(turn/12)
    const d=i%3?.125:.235
    star(c,r,0,w*d,'#ffef97')
    star(c,r,0,w*d*.68,'white')
  }
  c.restore()
  for(const [i,k] of ks.entries()){
    const a=duo?(i?1:-1):0
    const scale=1-Math.pow(1-clamp(t*3.6),4)+.07*Math.sin(t*14)
    const size=w*(duo?1.98:2.45)*scale
    c.save()
    c.translate(a*w*(1.18+(1-scale)*1.7),w*(.14*Math.sin(8*t+i)-.13))
    c.rotate(.17*a+Math.sin(t*9)*.09)
    glow(c,0,0,w*1.64,shine[k])
    c.shadowColor='white';c.shadowBlur=w*.12
    const img=images[i]
    if(img.complete&&img.naturalWidth)c.drawImage(img,-size*.5,-size*.5,size,size)
    c.restore()
  }
  if(duo){
    glow(c,0,0,w*.76,'#ffd044')
    star(c,0,0,w*(.38+.08*Math.sin(t*22)),'#fffc9d',6)
    star(c,0,0,w*.25,'#fff')
  }
}
function beam(c,path,lo,hi,n=25){
  c.beginPath()
  for(let j=0;j<=n;j++){
    const p=path(mix(lo,hi,j/n))
    c.lineTo(p.x,p.y)
  }
}
// The projectiles travel in screen coordinates to the actual portrait, even in tilted view.
function volley(c,k,a,b,w,t,side){
  const hue=shine[k]
  const len=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=(a.y-b.y)/len,ny=(b.x-a.x)/len
  const path=(s,shift=0)=>{
    const off=w*(Math.sin(s*Math.PI)*side*1.44+shift)
    return {x:mix(a.x,b.x,s)+nx*off,y:mix(a.y,b.y,s)+ny*off}
  }
  const head=clamp(t*1.19)
  const pt=path(head)
  c.lineJoin=c.lineCap='round'
  c.globalAlpha=clamp(t*10)*clamp((1-t)*6)
  c.shadowColor=hue;c.shadowBlur=w*.14
  if(k===0){
    for(let j=-1;j<=1;j++){
      const heartPath=s=>path(s,j*.48*Math.sin(s*turn))
      const to=clamp(head-Math.abs(j)*.125)
      beam(c,heartPath,Math.max(0,to-.43),to)
      stroke(c,'#fa499b',w*.14);stroke(c,'#ffdae5',w*.06)
      const p=heartPath(to)
      c.save();c.translate(p.x,p.y);c.rotate(.31*Math.cos(j+t*9));heart(c,w*(j?.27:.49));c.restore()
    }
  }else if(k===1){
    const bolt=clamp(head*1.4)
    c.beginPath()
    for(let i=0;i<=24;i++){
      const s=bolt*i/24,jitter=Math.sin(i*98+Math.floor(t*13)*114)
      const p=path(s,i%24?jitter*.36:0)
      c.lineTo(p.x,p.y)
      if(i%6===4){
        const fork=path(s+.07,jitter*.85)
        c.lineTo(fork.x,fork.y);c.lineTo(p.x,p.y)
      }
    }
    stroke(c,'#ef8720',w*.25);stroke(c,'#fff144',w*.16);stroke(c,'white',w*.069)
    const tip=path(bolt)
    star(c,tip.x,tip.y,w*.55,'#fff277',7)
  }else if(k===2){
    beam(c,path,Math.max(0,head-.47),head)
    stroke(c,'#2083f5a6',w*.65);stroke(c,'#97f4ff',w*.22)
    for(let j=0;j<8;j++){
      const p=path(clamp(head-.055*j),Math.sin(j*4)*.32)
      c.save();c.translate(p.x,p.y);c.rotate(t*6+j);shard(c,w*.15);c.restore()
    }
    c.translate(pt.x,pt.y);c.rotate(-.42)
    glow(c,0,0,w*.98,'#2aa4ff')
    ring(c,0,0,w*.6,'#8ceaff',w*.09);paw(c,w*.56)
  }else if(k===3){
    const wave=s=>path(s,.29*Math.sin(s*turn*2-t*7)*Math.sin(Math.PI*s))
    beam(c,wave,Math.max(0,head-.74),head)
    stroke(c,'#13bb8f',w*.38);stroke(c,'#82fff8',w*.22);stroke(c,'#fff',w*.08)
    for(let j=0;j<14;j++){
      const p=wave(clamp(head-j*.04)),f=j/14
      bubble(c,p.x+w*.49*f*Math.sin(j*17),p.y-w*.58*f,w*(j?.08+.14*(j%3)/2:.42))
    }
  }else if(k===4){
    for(let j=-1;j<=1;j++){
      const claw=s=>path(s,j*.34)
      const h=clamp(head-j*.05)
      for(let m=0;m<4;m++){
        beam(c,claw,Math.max(0,h-.64+m*.126),h)
        stroke(c,['#c1300e','#ff6331','#ffc32b','#fffac6'][m],w*(.22-.051*m))
      }
      const p=claw(h)
      star(c,p.x,p.y,w*.23,'#fffad0')
    }
  }else{
    const n=9
    c.beginPath()
    for(let j=0;j<=n;j++){
      const p=path(j*head/n,.33*Math.sin(j*4)*Math.sin(Math.PI*j/n))
      c.lineTo(p.x,p.y)
    }
    stroke(c,'#9b59f4',w*.136);stroke(c,'#f9e9ff',w*.044)
    for(let j=0;j<n;j++){
      const p=path(j*head/n,.33*Math.sin(j*4)*Math.sin(Math.PI*j/n))
      star(c,p.x,p.y,w*(.118+.042*Math.sin(j+t*16)),'#fffcd5')
    }
    c.translate(pt.x,pt.y);c.rotate(-t*4);crescent(c,w*.55)
  }
}
function impact(c,k,b,w,t,idx,duo){
  const color=shine[k],size=w*(duo?1.32:1)
  c.translate(b.x,b.y)
  c.globalAlpha=1-t*t
  glow(c,0,0,size*(1.38-t),color)
  ring(c,0,0,size*(.25+1.3*t),color,w*.085*(1-t))
  if(k===4){
    c.rotate(-.75)
    for(let j=-1;j<=1;j++){
      c.beginPath();c.ellipse(w*.38*j,0,w*.081*(1-t),w*1.8*Math.sin(Math.PI*t),0,0,turn)
      c.fillStyle='#fffa85';c.fill();stroke(c,'#ff421d',w*.043)
    }
  }
  for(let j=0;j<11;j++){
    c.save()
    const angle=turn*j/11+idx*.33+t*.36,r=size*(.4+(1-(1-t)**3)*(1.22+.54*Math.sin(j*19)))
    c.translate(Math.cos(angle)*r,Math.sin(angle)*r+w*t*t*.29)
    c.rotate(angle+t*4)
    const s=w*(.1+.12*(j%3)/2)*(1-t*.5)
    if(k===0)heart(c,s)
    if(k===1)star(c,0,0,s*1.6,j%2?'white':'#ffec49',5)
    if(k===2)j%2?flake(c,s*1.53):shard(c,s)
    if(k===3)j%2?bubble(c,0,0,s):leaf(c,s)
    if(k===4)star(c,0,0,s,'#ff9325')
    if(k===5)j%3?star(c,0,0,s*1.34,'#fffbba'):crescent(c,s*1.38)
    c.restore()
  }
}
export function petAttack(fx,phase,portrait,images){
  const b=mid(portrait),center=mid(document.getElementById('grid')),w=center.w/8
  const {ks,damage,broken,duo}=phase
  const label=damage?'−'+damage:'破盾 '+broken
  if(fx.p.less){fx.word(label,{...b,w},'#fff3ac');return}
  center.y+=.65*w
  fx.add(940,(c,t)=>sigil(c,center,w,t,ks,images))
  for(const [i,k] of ks.entries()){
    const side=i?1:-1
    const a={x:center.x+(duo?side*w*1.08:0),y:center.y-w*.15}
    if(phase.stages[i]){
      evolvedAttack(fx,k,phase.stages[i],a,b,w,side,duo)
      continue
    }
    fx.add(645,(c,t)=>volley(c,k,a,b,w,t,side),380)
    fx.add(587,(c,t)=>impact(c,k,b,w,t,i,duo),920)
    fx.shoot({...b,w},shine[k],947,14)
  }
  fx.word(label,{x:b.x,y:b.y+w*.21,w},duo?'#fff265':'#fff',true,952)
}
