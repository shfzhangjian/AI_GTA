import {V} from './island.js'
import {P} from './physics.js'
const tau=2*Math.PI,{sin,cos,random:r}=Math
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
const themes=[
 ['#fff2a8','#ffb03d','#ff6188'],['#befcff','#55ecff','#047ded'],
 ['#ffffab','#ff9847','#e64121'],['#ffffd1','#ffdc35','#fb6a08'],['#ffeafa','#ff8cd2','#9c4bff']
]
export function fx(canvas){
 const g=canvas.getContext('2d',{willReadFrequently:true}),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let w,h,u,ratio,events=[],level=0,colors=themes[0],flight=0,won=-1,clock=0
 function resize(){
  w=innerWidth;h=innerHeight;u=Math.min(1.6,w/950,h/670)
  ratio=Math.min(1.75,devicePixelRatio,2000/w)
  canvas.width=w*ratio;canvas.height=h*ratio
  g.setTransform(ratio,0,0,ratio,0,0)
 }
 function reset(i){
  level=i;colors=themes[i];events=[];flight=0;won=-1;clock=0
  canvas.style.zIndex=''
  g.clearRect(0,0,w,h)
 }
 function glow(x,y,r,c,alpha){
  if(r<=0||alpha<=0)return
  let gradient=g.createRadialGradient(x,y,0,x,y,r)
  gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.26,c);gradient.addColorStop(1,c+'00')
  g.globalAlpha=clamp(alpha);g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function sparkle(x,y,a,c,alpha,rot=0){
  g.save();g.globalAlpha=clamp(alpha);g.translate(x,y);g.rotate(rot)
  g.fillStyle=c;g.beginPath()
  for(let i=0;i<8;i++){
   const l=(i%2?.23:1)*a
   g.lineTo(l*cos(i*tau/8),l*sin(i*tau/8))
  }
  g.closePath();g.fill();g.restore()
 }
 function arc(x,y,r,a,b,c,l,alpha){
  g.globalAlpha=clamp(alpha);g.strokeStyle=c;g.lineWidth=l;g.beginPath()
  g.arc(x,y,r,a,b);g.stroke()
 }
 function streak(x,y,d,len,angle,width,color,alpha){
  g.globalAlpha=clamp(alpha);g.fillStyle=color
  const dx=cos(angle),dy=sin(angle)
  g.beginPath();g.moveTo(x+d*dx,y+d*dy)
  g.lineTo(x+(d+len)*dx+dy*width,y+(d+len)*dy-dx*width)
  g.lineTo(x+(d+len*.83)*dx-dy*width,y+(d+len*.83)*dy+dx*width);g.fill()
 }
 function burst(p,kind){
  const blast=kind==='tnt',fire=kind==='fire',major=kind==='imp'
  const palette=fire?['#ffffaa','#ff63cb','#42f9f8','#ffb120','#9afd73']:blast?['#ffef63','#ff8011','#ff3b19']:major?['#fffcd2','#d991ff','#984aff']:kind==='ice'?themes[1]:colors
  const count=fire?76:blast?65:major?31:17
  const sparks=Array.from({length:reduce?10:count},(_,i)=>({angle:i*tau/count+r()*.15,s:.38+r()*.71,c:palette[i%palette.length],q:r()*6+3}))
  events.push({p,kind,sparks,palette,fire,blast,t:0,l:fire?1.33:blast?.76:.59,scale:fire?1.43:blast?1.5:major?1:.77})
  if(events.length>26)events.shift()
 }
 function ambient(){
  const n=reduce?0:level===4?58:28
  for(let i=0;i<n;i++){
   const k=clock*(.032+.004*(i%7)),t=(.4373*i+k)%1
   let x=((i*.732+clock*.017)%1)*w+32*sin(i+k*8)
   const y=(level===4?t:1-t)*h
   let a=Math.pow(sin(t*Math.PI),.7)*(.61+.36*sin(i+k*34))
   if(Math.abs(x/w-.5)<.17)a*=.35
   if(level===4){
    g.globalAlpha=a;g.fillStyle=['#ffcced','#fff3f8','#ff85b2'][i%3]
    g.beginPath();g.ellipse(x,y,(3+Math.abs(4*sin(k*28)))*u,3*u,i+k*12,0,tau);g.fill()
   }else{
    sparkle(x,y,(i%6+2)*u,'#fffde6',a,k*5)
   }
  }
 }
 function charge(x,y,f,scale){
  const size=scale*u
  glow(x,y,78*size,colors[1],.23*f)
  for(let j=0;j<3;j++){
   const a=(j%2?-1:1)*clock*(2+j)+j*2
   arc(x,y,(33+8*j+sin(clock*8)*2)*size,a,a+f*4.6,colors[j],(3-j*.68)*size,.86*f)
  }
  for(let i=0;i<21;i++){
   let t=(clock*(.8+i%3*.17)+i*.371)%1
   const a=i*2.4+t*1.21,d=(30+113*(1-t)**2)*size
   sparkle(x+cos(a)*d,y+sin(a)*d,(4+i%6)*size,i%2?'#ffffff':colors[1],f*sin(t*Math.PI),a+t)
  }
 }
 function render(dt,state,aim,first,fox,screen){
  clock+=dt
  g.clearRect(0,0,w,h);g.lineCap='round'
  const f=aim.charge??Math.hypot(aim.x,aim.y)/2.65
  if(won<0)ambient()
  if(f>.06){
   if(first){
    const mark=document.getElementById('sight')
    charge(parseFloat(mark.style.left)*w/100,parseFloat(mark.style.top)*h/100,f,.86)
    for(let s of [.15,.85])glow(s*w,h*.91,151*u,colors[1],.49*f)
   }else{
    const p=screen(fox.position);charge(p.x,p.y,f,1.23)
   }
  }
  const live=state.shot&&!state.hit&&state.pieces.has(state.shot)
  flight=clamp(flight+dt*(live?7:-5))
  if(flight>0&&!reduce){
   if(first){
    for(let i=0;i<91;i++){
     let a=i*2.4,t=(clock*(1.47+i%5*.32)+i*.611)%1
     const edge=Math.min(w*.5/Math.abs(cos(a)),h*.5/Math.abs(sin(a)))
     streak(w/2,h*.48,edge*(.43+.58*t),edge*(.13+.31*t),a,(1.15+i%4)*u,i%4?'#fffef8':colors[1],flight*sin(t*Math.PI)*.57)
    }
   }else if(live){
    const p=screen(state.shot.model.position)
    glow(p.x,p.y,62*u,colors[1],flight*.67)
    for(let i=0;i<28;i++){
     let t=(clock*2+i*.215)%1
     const b=state.shot,dx=b.velocity.x/P*60*t*.29,dy=b.velocity.y/P*60*t*.29+5.75*(t*.29)**2
     const v=screen(V(b.position.x/P-dx,b.position.y/P-dy,0))
     sparkle(v.x,v.y+sin(i*6.9+clock*8)*14*u,(4+i%7)*u,colors[i%3],(1-t)*flight,clock+i)
    }
   }
  }
  if(state.result==='win'&&won<0)won=clock
  if(won>=0){
   const k=clock-won
   for(let i=0;i<9;i++){
    const t=.155*i
    if(k>=t&&k-dt<t)burst({x:w*(i%2?.79+.14*r():.07+.18*r()),y:h*(.16+r()*.54)},'fire')
   }
  }
  for(const ev of events){
   ev.t+=dt
   const t=clamp(ev.t/ev.l),{x,y}=ev.p,size=u*ev.scale,fade=(1-t)**1.5
   if(!ev.fire){
    glow(x,y,(44+135*t)*size,ev.palette[1],fade)
    arc(x,y,(9+158*(1-(1-t)**3))*size,0,tau,'#fffce8',(.5+7*fade)*size,fade)
    arc(x,y,(6+142*(1-(1-t)**3))*size,0,tau,ev.palette[1],3*size,fade)
    if(ev.blast)for(let j=0;j<9;j++){
     let a=j*2.4,d=99*t*size
     glow(x+cos(a)*d,y+sin(a)*d,(28+39*t)*size,j%2?'#ff7530':'#ffcf17',fade)
    }
   }
   for(let {angle:a,s,c,q} of ev.sparks){
    const d=(1-(1-t)**3)*s*124*size,Y=y+110*t*t*size
    streak(x,Y,d*.78,d*.3,a,(ev.fire?1.65:q*.45)*size,c,fade)
    sparkle(x+cos(a)*d,Y+sin(a)*d,q*size*(1-t*.5),c,1-t*t,t*6+a)
   }
  }
  events=events.filter(e=>e.t<e.l)
  g.globalAlpha=1
 }
 return {resize,reset,render,burst}
}
