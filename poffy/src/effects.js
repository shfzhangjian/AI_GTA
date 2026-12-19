import {N,x,y} from './game.js'
import {rescueEffects,iceStorm,gardenDance} from './rescue-effects.js'
export const finishers={rainbow:'彩虹波',meteor:'流星雨',fireworks:'花火秀',snow:'冰晶雨',flora:'花之舞'}
const palette=['#ff6fa6','#ffdb10','#56cfff','#a5f627','#ff982b','#c692ff','#fff799']
const TAU=Math.PI*2
const center=element=>{
  const r=element.getBoundingClientRect()
  return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}
}
const rgba='#fffdf5'
function sparkle(c,px,py,r,arms=4){
  c.beginPath()
  for(let i=0;i<arms*2;i++){
    const angle=Math.PI*i/arms-Math.PI/2,len=i%2?r*.39:r
    c.lineTo(px+Math.cos(angle)*len,py+Math.sin(angle)*len)
  }
  c.closePath();c.fill()
}
export class Effects{
  constructor(cells,prefs){
    this.canvas=document.querySelector('#effects')
    this.c=this.canvas.getContext('2d')
    this.cells=cells
    this.p=prefs
    this.queue=[]
    this.path=[]
    this.draw=this.draw.bind(this)
    const resize=()=>{
      const dpr=Math.min(devicePixelRatio||1,2)
      this.canvas.width=innerWidth*dpr;this.canvas.height=innerHeight*dpr
      this.c.setTransform(dpr,0,0,dpr,0,0)
    }
    resize()
    window.addEventListener('resize',resize)
  }
  start(){if(!this.frame)this.frame=requestAnimationFrame(this.draw)}
  point(i){return center(this.cells[i].querySelector('img')||this.cells[i])}
  add(ms,draw,delay=0){this.queue.push({t:performance.now()+delay,ms,draw});this.start()}
  reset(){this.queue.length=0;this.path=[];this.start()}
  link(path){this.path=path;this.start()}
  draw(now){
    this.frame=0
    const c=this.c
    c.clearRect(0,0,innerWidth,innerHeight)
    if(this.path.length>=2){
      const pts=this.path.map(i=>this.point(i))
      c.lineCap=c.lineJoin='round'
      c.beginPath();pts.forEach(p=>c.lineTo(p.x,p.y))
      c.strokeStyle='#e7881a';c.lineWidth=pts[0].w*.2;c.stroke()
      c.strokeStyle='#fffbc9';c.lineWidth=pts[0].w*.11;c.stroke()
      for(const p of pts){c.fillStyle='white';c.beginPath();c.arc(p.x,p.y,p.w*.087,0,TAU);c.fill()}
    }
    this.queue=this.queue.filter(e=>{
      const t=(now-e.t)/e.ms
      if(t>=1)return false
      if(t>=0){c.save();e.draw(c,t);c.restore()}
      return true
    })
    if(this.queue.length||this.path.length)this.start()
  }
  shoot(point,color,delay,n){
    const {x,y,w}=point
    const bits=Array.from({length:n},(_,i)=>{
      const a=Math.random()*TAU,s=w*(.45+Math.random()*1.2)
      return {vx:Math.cos(a)*s,vy:Math.sin(a)*s-.42*w,size:w*(.045+.09*Math.random()),color:[color,rgba,'#ffe843',color][i%4],i}
    })
    this.add(510,(c,t)=>{
      c.globalAlpha=1-t*t
      const s=1-(1-t)**3
      for(const b of bits){
        const px=x+s*b.vx,py=y+s*b.vy+w*t*t,r=b.size*(1-t*.74)
        c.fillStyle=b.color
        if(b.i%3===0){c.beginPath();c.arc(px,py,r,0,TAU);c.fill()}
        else sparkle(c,px,py,r*1.46,b.i%2?4:5)
      }
      if(t<.45){c.beginPath();c.arc(x,y,w*(.15+t),0,TAU);c.strokeStyle=rgba;c.lineWidth=w*.055*(1-t*2);c.stroke()}
    },delay)
  }
  word(message,p,fill='#ffef4f',big=false,delay=0){
    this.add(big?1080:760,(c,t)=>{
      const s=Math.min(1,.45+t*6)+.14*Math.sin(t*15)*Math.exp(-t*4)
      c.translate(p.x,p.y-p.w*t*.95)
      c.scale(s,s)
      c.globalAlpha=Math.min(1,(1-t)*4)
      const font=p.w*(big?.88:.55)
      c.textAlign='center';c.textBaseline='middle';c.font='900 '+font+'px nuni,happy,sans-serif'
      c.lineJoin='round';c.lineWidth=font*.24
      c.strokeStyle='#773214';c.strokeText(message,0,1)
      c.lineWidth=font*.075;c.strokeStyle='#fffcd4';c.strokeText(message,0,0)
      c.fillStyle=fill;c.fillText(message,0,0)
    },delay)
  }
  delay(i){
    if(this.p.show==='snow')return (i%3)*36+y(i)*66
    if(this.p.show==='flora')return Math.hypot(x(i)-3.5,y(i)-3.5)*79
    if(this.p.show==='meteor')return 60+y(i)*42+((x(i)*3)%8)*12
    if(this.p.show==='fireworks')return 100+(7-y(i))*34+Math.abs(x(i)-3.5)*22
    return Math.hypot(x(i)-3.5,y(i)-3.5)*68
  }
  meteor(w){
    for(let i=0;i<N;i++){
      const a=this.point(i),b=this.point(56+i)
      this.add(480,(c,t)=>{
        const px=a.x+(b.x-a.x)*t,py=a.y+(b.y-a.y)*t
        const dx=px-a.x,dy=py-a.y
        c.translate(px,py)
        c.rotate(Math.atan2(-dx,dy))
        c.globalAlpha=Math.min(1,(1-t)*5)
        const grad=c.createLinearGradient(0,-w*3,0,0)
        grad.addColorStop(0,'#ffdd5500')
        grad.addColorStop(1,palette[i%6])
        c.fillStyle=grad
        c.beginPath();c.moveTo(-w*.3,0);c.lineTo(0,-w*3);c.lineTo(w*.3,0);c.fill()
        c.shadowBlur=15;c.shadowColor='#ffba17'
        c.fillStyle='#ffb222';sparkle(c,0,0,w*.52,5)
        c.fillStyle='#fff7a5';sparkle(c,0,0,w*.4,5)
      },((i*3)%8)*12)
    }
  }
  fireworks(w){
    for(const [j,i] of [34,45,16,14,11].entries()){
      const at=this.point(i)
      this.add(710,(c,t)=>{
        const s=1-(1-t)**3
        c.translate(at.x,at.y+w*t*t*.64)
        c.globalAlpha=1-t*t
        c.lineCap='round'
        for(let k=0;k<24;k++){
          const a=k*TAU/24,r=w*(k%2?2.1:1.45)*s
          const px=Math.cos(a)*r,py=Math.sin(a)*r
          c.lineWidth=Math.max(1,w*.095*(1-t))
          c.strokeStyle=k%2?palette[j]:rgba
          c.beginPath();c.moveTo(px*(.56+t*.4),py*(.56+t*.4));c.lineTo(px,py);c.stroke()
          c.fillStyle='#fffabc'
          sparkle(c,px,py,w*.15*(1-t),4)
        }
      },110+j*72)
    }
  }
  hammer(i){
    const at=this.point(i),img=document.querySelector('#hammer img')
    const w=at.w*1.85
    this.add(350,(c,t)=>{
      c.translate(at.x-w*.47,at.y+w*.47)
      c.globalAlpha=Math.min(1,(1-t)*4)
      c.rotate(-1.2*Math.pow(1-Math.min(1,t*3),2)-Math.max(0,t-.33)*.65)
      c.drawImage(img,-w*.1,-w*.94,w*.87,w)
    })
  }
  wave(e,g){
    const p=e.hit.map(i=>this.point(i)),w=p[0].w
    const avg={x:p.reduce((s,a)=>s+a.x,0)/p.length,y:p.reduce((s,a)=>s+a.y,0)/p.length,w}
    if(this.p.less){this.word(e.freed.length?'救出 '+e.freed.length+' 只  +'+e.points:'+'+e.points,avg);return}
    const full=e.action==='power',big=e.hit.length>=32
    const mid=center(document.getElementById('grid'))
    if(e.action==='hammer')this.hammer(e.at)
    if(full&&this.p.show==='snow'){
      iceStorm(this,w)
      this.word('冰晶雨！',{...mid,w},'#7beaff',true,250)
    }else if(full&&this.p.show==='flora'){
      gardenDance(this,mid,w)
      this.word('花之舞！',{...mid,w},'#ff92bb',true,245)
    }else if(full&&this.p.show==='meteor'){
      this.meteor(w)
      this.word('星光降落！',{...mid,w},'#ffe74d',true,215)
    }else if(full&&this.p.show==='fireworks'){
      this.fireworks(w)
      this.word('花火绽放！',{...mid,w},'#ff8eb6',true,230)
    }else if(full){
      const origin=center(document.getElementById('power'))
      this.add(680,(c,t)=>{
        c.globalAlpha=Math.sin(Math.PI*t)*.82
        const rad=mid.w*t*.91
        for(let i=0;i<6;i++){
          c.beginPath();c.arc(mid.x,mid.y,rad+w*i*.1,0,TAU)
          c.strokeStyle=palette[i];c.lineWidth=w*.12;c.stroke()
        }
        const sy=origin.y+(mid.y-origin.y)*Math.min(1,t*4)
        c.fillStyle='#fffdd4';sparkle(c,mid.x,sy,w*(.65+Math.sin(t*Math.PI)*.6),5)
      })
      this.word('彩虹大爆发！',{...mid,w},'#ffda33',true,195)
    }
    e.hit.forEach((i,j)=>{
      if(g.cells[i].lock)return
      const color=g.cells[i].k,pt=p[j],goal=document.querySelector('[data-goal="'+color+'"]')
      const delay=full?this.delay(i):0
      this.shoot(pt,palette[color],delay,big?6:11)
      if(goal&&j<12){
        const dest=center(goal)
        this.add(460,(c,t)=>{
          const px=pt.x+(dest.x-pt.x)*t,py=pt.y+(dest.y-pt.y)*t-Math.sin(t*Math.PI)*w
          c.shadowColor=palette[color];c.shadowBlur=11;c.fillStyle=palette[color];sparkle(c,px,py,w*.16,5)
          c.fillStyle='white';sparkle(c,px,py,w*.078)
        },delay)
      }
    })
    for(const {fx,i} of e.triggers){
      const at=this.point(i)
      if(fx==='h'||fx==='v'){
        const first=fx==='h'?i-x(i):x(i)
        const from=this.point(first),to=this.point(first+(fx==='h'?N-1:N*(N-1)))
        this.add(365,(c,t)=>{
          c.globalAlpha=1-t;c.lineCap='round'
          c.beginPath();c.moveTo(from.x,from.y);c.lineTo(to.x,to.y)
          c.lineWidth=w*.48*(1-t);c.strokeStyle='#ffda44';c.stroke()
          c.lineWidth=w*.21*(1-t);c.strokeStyle='white';c.stroke()
        })
      }else{
        this.add(420,(c,t)=>{
          c.globalAlpha=1-t;c.strokeStyle='#ffe757';c.lineWidth=w*.18*(1-t)
          c.beginPath();c.arc(at.x,at.y,w*(.5+1.7*t),0,TAU);c.stroke()
          if(fx==='rainbow')for(const dest of p){c.beginPath();c.moveTo(at.x,at.y);c.lineTo(dest.x,dest.y);c.strokeStyle=palette[Math.floor(t*6)];c.lineWidth=3;c.stroke()}
        })
      }
    }
    if(e.changes.length)rescueEffects(this,e.changes,full)
    if(!full)this.word(e.combo>1?e.combo+' 连击  +'+e.points:'+'+e.points,avg,e.combo>1?'#ffde1d':'#fffdf5',e.combo>1)
  }
  confetti(){
    if(this.p.less)return
    for(let i=0;i<84;i++){
      const s=Math.random()*innerWidth,v=Math.random()*160-80,h=Math.random()*15+6
      this.add(1600+Math.random()*1100,(c,t)=>{
        c.fillStyle=palette[i%6];c.translate(s+Math.sin(t*6)*v,innerHeight*(t*1.2-.1))
        c.rotate(i+t*9);c.fillRect(-h*.3,-h*.45,h*.6,h*Math.cos(t*8))
      },Math.random()*440)
    }
  }
}
