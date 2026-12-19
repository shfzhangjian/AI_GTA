import {flake,leaf,shard} from './rescue-effects.js'

const tau=2*Math.PI
const clamp=v=>Math.max(0,Math.min(1,v))
const lerp=(a,b,t)=>a+(b-a)*t
const mid=el=>{
  const r=el.getBoundingClientRect()
  return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}
}
const arc=(a,b,s,h)=>({x:lerp(a.x,b.x,s),y:lerp(a.y,b.y,s)-Math.sin(Math.PI*s)*h})
function stroke(c,color,width){
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function star(c,x,y,r,color,n=4){
  c.beginPath()
  for(let i=0;i<n*2;i++){
    const a=tau*i/(2*n)-Math.PI/2,R=i%2?r*.39:r
    c.lineTo(x+R*Math.cos(a),y+R*Math.sin(a))
  }
  c.closePath();c.fillStyle=color;c.fill()
}
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'white');g.addColorStop(.28,color);g.addColorStop(1,color+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function bubble(c,x,y,r){
  c.save()
  const g=c.createRadialGradient(x,y-r*.24,0,x,y,r)
  g.addColorStop(0,'#ffffff00');g.addColorStop(.7,'#44faff44');g.addColorStop(.92,'#94ebffcb');g.addColorStop(1,'#d593ff')
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=g;c.fill();stroke(c,'#ddffff',r*.08)
  c.beginPath();c.arc(x,y,r*.76,3.56,4.35);stroke(c,'#fff',r*.18)
  c.restore()
}
function roots(c,t,origin,targets,w){
  c.lineCap='round';c.lineJoin='round'
  for(const [j,d] of targets.entries()){
    const travel=clamp((t-j*.018)*2.1)
    const point=s=>{
      const a=arc(origin,d,s,(j%2?1:-1)*w*1.3)
      const wave=w*.24*Math.sin(s*Math.PI)*Math.sin(s*21+t*3+j)
      return {x:a.x+wave*.6,y:a.y+wave}
    }
    c.save()
    c.globalAlpha=clamp((.9-t)*3.4)
    c.beginPath()
    for(let n=0;n<=40;n++){
      const p=point(travel*n/40)
      c.lineTo(p.x,p.y)
    }
    stroke(c,'#315515',w*.21);stroke(c,'#69b513',w*.15)
    c.translate(0,-w*.023);stroke(c,'#d7ff5c',w*.061)
    for(let k=1;k<=9;k++){
      const p=point(k/10),u=clamp((travel-k/10)*11)
      if(!u)continue
      c.save();c.translate(p.x,p.y);c.rotate(k%2?-.91:1.09);c.translate(w*.19,0)
      leaf(c,w*.26*u);c.restore()
    }
    const tip=point(travel)
    glow(c,tip.x,tip.y,w*.52,'#cdff3b')
    star(c,tip.x,tip.y,w*.23,'white')
    c.restore()
    if(t>.45){
      const q=clamp((t-.45)*2)
      c.save();c.translate(d.x,d.y);c.globalAlpha=1-q*q
      c.rotate(q*5)
      c.beginPath();c.arc(0,0,w*(.84-q*.45),.2,5.8)
      stroke(c,'#377b1e',w*.14);stroke(c,'#beff3c',w*.078)
      for(let n=0;n<6;n++){
        c.rotate(tau/6);c.save();c.translate(w*(.3+q*.84),0);c.rotate(q*5)
        leaf(c,w*.18);c.restore()
      }
      c.restore()
    }
  }
}
function blizzard(c,t,origin,targets,w){
  for(const [j,p] of targets.entries()){
    const u=clamp((t-.022*j)*2.12)
    const height=w*(1.1+j*.23)*(p.y<innerHeight*.42?-1:1)
    const head=arc(origin,p,u,height)
    if(t<.59){
      c.save()
      c.globalAlpha=clamp((.59-t)*10)
      for(let k=12;k>=0;k--){
        const pos=arc(origin,p,clamp(u-k*.025),height)
        glow(c,pos.x,pos.y,w*(.5-k*.035),'#65ecff')
      }
      c.translate(head.x,head.y);c.rotate(-t*9);flake(c,w*.59);c.restore()
    }
    const s=clamp((t-.42-.022*j)*1.95)
    if(!s)continue
    c.save();c.translate(p.x,p.y);c.globalAlpha=1-s*s
    glow(c,0,0,w*(.4+s*1.5),'#50ddff')
    for(let k=0;k<12;k++){
      c.rotate(tau/12);c.save()
      const r=w*(.18+(k%2?1.2:1.6)*s)
      c.translate(r,0);c.rotate(k+s*4)
      if(k%3)shard(c,w*.23)
      else flake(c,w*.3)
      c.restore()
    }
    c.restore()
  }
}
function cyclone(c,t,origin,board,w){
  const s=clamp(t*3.1)
  const core=arc(origin,board,s,w)
  c.save()
  c.translate(core.x+Math.sin(t*9)*w*.4,core.y)
  c.scale(s,s)
  c.globalAlpha=clamp((1-t)*3)
  c.lineCap='round'
  // The helix widens at the top, with bright front edges and translucent back edges.
  for(let i=0;i<30;i++){
    const a=i/29,u=t*16-a*10
    const r=w*(.35+2.3*a),y=(.5-a)*w*5.1
    c.beginPath()
    c.ellipse(Math.sin(a*4+t*6)*w*.44,y,r,r*.22,-.18,u,u+4.1)
    stroke(c,i%3?'#40cffc82':'#fff2a4ee',w*.14)
    stroke(c,'#f9ffffdf',w*.043)
    if(i%3===0)bubble(c,r*Math.cos(u),y+r*.25*Math.sin(u),w*(.15+a*.17))
  }
  c.restore()
}
function eclipse(c,t,origin,wand,board,targets,w){
  const q=clamp(t*3)
  const orb=arc(origin,board,q,w)
  const radius=w*(.78+.48*Math.sin(t*Math.PI))
  c.save()
  c.globalAlpha=clamp((1-t)*3)
  // A spiral draws the wand's charge back into the eclipse.
  for(let n=0;n<26;n++){
    const s=(t*1.8+n/26)%1
    const p=arc(wand,orb,s,w*.3)
    star(c,p.x+w*.38*Math.cos(s*13+t*7),p.y,w*(.06+.12*s),n%2?'#ffed96':'#d38eff')
  }
  c.save();c.translate(orb.x,orb.y);c.rotate(-t*3)
  glow(c,0,0,radius*2.1,'#9d4fff')
  c.beginPath();c.arc(0,0,radius*.84,0,tau);c.fillStyle='#32165e';c.fill();stroke(c,'#ffed9e',w*.046)
  c.beginPath();c.ellipse(0,0,radius*1.44,radius*.48,-.32,0,tau);stroke(c,'#e7acff',w*.046)
  for(let i=0;i<12;i++){c.rotate(tau/12);star(c,radius*1.2,0,w*.124,i%2?'#ffd96b':'#faf2ff')}
  star(c,0,0,radius*.64,'#ffc52e',5);star(c,0,0,radius*.47,'#fffee3',5)
  c.restore()
  for(const [j,p] of targets.entries()){
    const s=clamp((t-.28-j*.012)*3.8),head=arc(orb,p,s,w*.25)
    if(!s)continue
    c.beginPath();c.moveTo(orb.x,orb.y);c.lineTo(head.x,head.y)
    stroke(c,'#a564ebc0',w*.13);stroke(c,'#fff1b8',w*.04)
    glow(c,head.x,head.y,w*.54,'#d361ff')
    star(c,head.x,head.y,w*.38,'#8b2ed9',5);star(c,head.x,head.y,w*.27,'#fff7a3',5)
  }
  c.restore()
}
export function bossAttack(fx,phase,portrait){
  if(fx.p.less)return
  const origin=mid(portrait),board=mid(document.getElementById('grid')),wand=mid(document.getElementById('power'))
  const w=fx.point(27).w
  const targets=phase.targets.map(i=>fx.point(i))
  if(phase.blocked){
    fx.add(550,(c,t)=>{
      c.globalAlpha=1-t*t
      glow(c,origin.x,origin.y,w*(1+t),'#ffdb35')
      for(let j=0;j<12;j++){
        const a=j*tau/12,r=w*(.3+t*1.8)
        star(c,origin.x+r*Math.cos(a),origin.y+r*Math.sin(a),w*.2,'#fff7a4')
      }
    })
    return
  }
  const {art}=phase
  const color={stump:'#cdff55',yeti:'#68ecff',drake:'#b2fff9',wizard:'#cb86ff'}[art]
  fx.add(1010,(c,t)=>{
    c.fillStyle=art==='wizard'?'#180535':'#21112f'
    c.globalAlpha=Math.sin(Math.PI*t)*(art==='wizard'?.48:.21)
    c.fillRect(0,0,innerWidth,innerHeight)
    c.globalAlpha=clamp((1-t)*3)
    c.save()
    c.globalAlpha*=.36
    glow(c,origin.x,origin.y,w*(.56+.42*Math.sin(Math.PI*t)),color)
    c.restore()
    if(art==='stump')roots(c,t,origin,targets.length?targets:[mid(document.getElementById('hp'))],w)
    if(art==='yeti')blizzard(c,t,origin,targets.length?targets:[mid(document.getElementById('left'))],w)
    if(art==='drake')cyclone(c,t,origin,board,w)
    if(art==='wizard')eclipse(c,t,origin,wand,board,targets,w)
  })
}
export function returnStars(fx,indices,full){
  if(fx.p.less)return
  const dest=mid(document.getElementById('power'))
  for(const i of indices){
    const p=fx.point(i)
    fx.add(590,(c,t)=>{
      const a=arc(p,dest,t,p.w*1.5)
      glow(c,a.x,a.y,p.w*.4,'#a061ff')
      star(c,a.x,a.y,p.w*.24,'#fffca1',5)
    },full?fx.delay(i):0)
  }
}

// Shared screen-space primitives for the two sides of a duel.
export {mid,star,glow,stroke,bubble}
