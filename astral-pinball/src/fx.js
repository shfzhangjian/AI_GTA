// The Cycles pass is static. Movable parts come from a second pass of the
// same scene and are projected through the same 17° orthographic camera.
const tau=Math.PI*2, random=Math.random, cs=Math.cos, sn=Math.sin
const foreshorten=cs(17*Math.PI/180)
const palettes=[
 ['#5acbff','#c199ff','#ffc14e','#fff1bc','#2175ff'],
 ['#39ffdf','#87bcff','#f07eff','#ffe5ff','#00d6c5'],
 ['#ff6831','#ffa528','#5cdeff','#fff8bf','#ff3112']
]
function line(c,x,y,xx,yy,width,color){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()
}
function loop(c,x,y,r,width,color,a=0,b=tau){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
}
function spark(c,x,y,r,col,a=0,w=.24){
 c.fillStyle=col;c.beginPath()
 for(let i=0;i<8;i++){
  const l=i%2?r*w:r,t=a+i*tau/8
  c.lineTo(x+l*cs(t),y+l*sn(t))
 }
 c.closePath();c.fill()
}
const flares={}
function light(c,x,y,r,color,opacity=1){
 if(opacity<=0||r<=0)return
 let f=flares[color]
 if(!f){
  f=flares[color]=document.createElement('canvas');f.width=f.height=128
  const k=f.getContext('2d'),g=k.createRadialGradient(64,64,0,64,64,64)
  for(let [n,a] of [[0,'ff'],[.14,'cc'],[.33,'72'],[.64,'24'],[1,'00']])g.addColorStop(n,color+a)
  k.fillStyle=g;k.fillRect(0,0,128,128)
 }
 const a=c.globalAlpha;c.globalAlpha=a*Math.min(1,opacity)
 c.drawImage(f,x-r,y-r,r*2,r*2);c.globalAlpha=a
}
export class Effects {
 constructor(canvas,sky) {
  this.canvas=canvas;this.c=canvas.getContext('2d')
  this.sky=sky;this.s=sky.getContext('2d')
  this.particles=Array.from({length:170},()=>[random(),random(),random()*1.6+.23,random()*tau,random()*8+2])
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  this.resize();this.clear()
 }
 resize(){
  const k=Math.min(2,Math.max(1,Math.ceil(this.canvas.getBoundingClientRect().width*devicePixelRatio/400)/2))
  this.k=k;this.canvas.width=800*k;this.canvas.height=1200*k
  this.sky.width=innerWidth;this.sky.height=innerHeight
 }
 clear(){ this.puffs=[];this.trail=[];this.labels=[];this.shake=0;this.lastDust=-1 }
 setScene(index,sprite,layout){this.clear();this.idx=index;this.sprite=sprite;this.layout=layout;this.palette=palettes[index]}
 label(x,y,text,color='#fff1ac',size=31){this.labels.push({x,y:y-21,text,color,t:0,size})}
 blast(x,y,scale=1,kind=0,delay=0){
  const color=this.palette[kind],hue=this.palette[(kind+1)%3]
  const stars=[]
  for(let i=0;i<Math.ceil(scale*29);i++){
   let a=i*2.39996+random()*.26
   stars.push({vx:cs(a),vy:sn(a),v:(.38+random()*.81)*135*scale,r:1+random()*3.5,life:.36+random()*.45,a,color:i%4===0?hue:i%3===0?'#fff1b7':color})
  }
  this.puffs.push({x,y,scale,stars,color,hue,age:-delay})
  if(!this.reduced&&scale>=.72)this.shake=Math.max(this.shake,Math.min(9,scale*4))
 }
 skyPaint(t){
  if(t-this.lastDust<1/32)return
  this.lastDust=t
  const c=this.s,w=this.sky.width,h=this.sky.height
  c.clearRect(0,0,w,h)
  c.globalCompositeOperation='lighter'
  for(let [u,v,r,p,d] of this.particles){
   let x=u*w+cs(t*.37+p)*10,y=((v*h-t*d*(this.idx===2?3:1))%h+h)%h
   if(Math.abs(x-w*.5)<Math.min(h*.24,w*.28))continue
   const col=this.idx===2?'#ff7838':(this.idx===1?'#6efffd':'#ffdd92')
   c.globalAlpha=.15+.65*(.5+.5*sn(t*1.69+p))
   light(c,x,y,r*4,col,.54)
   if(this.idx===1)loop(c,x,y,r*1.65,.75,col)
   else if(r>1.63&&this.idx===0)spark(c,x,y,r*2.95,'#fff6d5',0,.15)
   else {c.fillStyle=col;c.fillRect(x,y,r,r*1.3)}
  }
  if(this.idx===0&&!this.reduced){
   const a=(t+1)%6.35
   if(a<1.42){
    const x=w*(.34-a*.21),y=h*(a*.25-.05),g=c.createLinearGradient(x,y,x+125,y-70)
    g.addColorStop(0,'#ffefa8');g.addColorStop(1,'#ffee9a00')
    c.globalAlpha=sn(a/1.42*Math.PI);line(c,x,y,x+125,y-70,1.6,g);light(c,x,y,9,'#ffedc6');spark(c,x,y,7,'#ffeaac')
   }
  }
  c.globalAlpha=1
 }
 explosions(dt){
  const {c}=this
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
  for(const e of this.puffs){
   const {x,y,color,scale,stars,hue}=e
   let t=e.age+=dt
   if(t<0||t>.83)continue
   let shock=Math.min(1,t/.47),a=1-shock,r=scale*(6+115*(1-a*a*a))
   c.globalAlpha=Math.min(1,a*1.3)
   if(scale>.36){
    light(c,x,y,r*1.55,color,.48)
    light(c,x,y,scale*94*a*a,'#fffcdf',.9)
    loop(c,x,y,r,Math.max(.1,scale*4*a),color)
    loop(c,x,y,r*.74,Math.max(.1,scale*1.5*a),'#fff8db')
    if(scale>.72){
     for(let i=0;i<10;i++){
      const b=i*tau/10+shock
      loop(c,x,y,r*1.07,1.9*scale*a+.1,i%2?hue:'#fff9c6',b,b+.31)
     }
     c.save();c.translate(x,y);c.scale(1,.068);light(c,0,0,scale*190*a,'#ffffdb',.96);c.restore()
    }
   }
   for(const p of stars){
    let u=t/p.life
    if(u>=1)continue
    const v=p.v*(1-(1-u)**3),x1=x+v*p.vx,y1=y+v*p.vy+t*t*96
    c.globalAlpha=Math.min(1,(1-u)*1.6)
    const s=p.r*(1-u)*Math.min(1.62,scale+.23)
    if(p.a%3<1.4){
     line(c,x1,y1,x1-p.vx*(s*5),y1-p.vy*(s*5),s*.82,p.color)
     line(c,x1,y1,x1-p.vx*(s*1.7),y1-p.vy*(s*1.7),s*.6,'#fff8cf')
    }else spark(c,x1,y1,s*2.55,p.color,t*4+p.a,.35)
    if(scale>.5)light(c,x1,y1,s*5,p.color,.88)
   }
  }
  this.puffs=this.puffs.filter(e=>e.age<.85)
  c.restore()
 }
 paint(game,t,dt,charge){
  const {c,k,layout:L,sprite:im,palette:[tint,alt,gem,flash,depth]}=this
  const {p,boost}=game,b=p.ball
  this.skyPaint(t)
  c.resetTransform();c.clearRect(0,0,800*k,1200*k)
  c.setTransform(k,0,0,k*foreshorten,40*k,(600-540*foreshorten)*k)
  c.save();c.globalCompositeOperation='lighter'
  for(let i=0;i<L.bumpers.length;i++){
   const {x,y,r}=L.bumpers[i],v=sn(t*3+i*1.1)*.5+.5
   light(c,x,y-13,r*1.68,i%3?tint:alt,.14+v*.23)
   const a=t*1.65+i*1.2,x1=x+cs(a)*r*.78,y1=y-11+sn(a)*r*.78
   light(c,x1,y1,17,tint,.95);spark(c,x1,y1,7+4*v,'#ffffff',a,.16)
   c.globalAlpha=.67
   loop(c,x,y-11,r*.77,2.5,tint,a-.74,a)
   c.globalAlpha=1
  }
  for(const {x,y,r} of L.pegs)light(c,x,y-9,r*2.36,alt,.32+.2*sn(t*3.3+y))
  for(const x of [162,494])light(c,x,750,63,tint,.26+.2*sn(3*t))
  light(c,360,2,50,tint,.72)
  light(c,328,663,74,tint,.25+.15*sn(2*t))
  for(let i=0;i<5;i++){
   const a=t*.55+tau*i/5, x=328+cs(a)*124,y=663+sn(a)*124
   c.globalAlpha=.35+.22*sn(a*6)
   loop(c,328,663,124,2,tint,a-.42,a)
   spark(c,x,y,6,flash);light(c,x,y,13,tint)
   c.globalAlpha=1
   if(p.collected[i]){
    const x=328+(i-2)*30,y=900-Math.abs(i-2)*8
    spark(c,x,y,11,gem);light(c,x,y,22,gem)
   }
  }
  if(!p.active&&!p.drained){
   for(let i=0;i<8;i++){
    const y=817-i*59
    const f=charge?Math.min(1,Math.max(0,charge*8.5-i)):.5+.5*cs(6*t-i)
    c.globalAlpha=f
    line(c,648,y+6,660,y-4,3.4,charge?gem:tint);line(c,660,y-4,672,y+6,3.4,charge?gem:tint)
    light(c,660,y,31,charge?gem:tint,.72)
   }
  }
  c.globalAlpha=1
  if(p.shield){
   const alpha=Math.min(1,(p.shieldUntil-p.time)*2.7)
   c.globalAlpha=alpha
   for(const width of [12,6,2]){
    c.strokeStyle=width===2?'#ffffff':tint+(width===6?'98':'33');c.lineWidth=width
    c.beginPath();c.moveTo(282,980);c.quadraticCurveTo(328,997+3*sn(t*7),374,980);c.stroke()
   }
  }
  if(boost>0){
   c.globalAlpha=.5+.25*sn(6*t);light(c,328,663,183,gem)
   loop(c,328,663,109,6,gem,-Math.PI/2,tau*boost/10-Math.PI/2)
  }
  c.restore()
  for(let i=0;i<L.gems.length;i++){
   if(p.collected[i])continue
   const {x,y}=L.gems[i],pulse=sn(t*2.97-i*.92),h=y-6+pulse*2
   c.save();c.globalCompositeOperation='lighter';light(c,x,h,47,gem,.56+.12*pulse);c.restore()
   c.drawImage(im,852,32,144,192,x-18,h-24,36,48)
   if(pulse>.34){c.save();c.globalCompositeOperation='lighter'
    light(c,x-4,h-9,14,flash,pulse*.83);spark(c,x-4,h-9,8*(pulse-.34)*1.8,'#ffffff',.1,.19);c.restore()}
  }
  for(const f of p.flippers){
   c.save();c.translate(f.x,f.y-6);c.rotate(f.angle)
   c.lineCap='round';line(c,0,6*f.side,125,7*f.side,30,'#00051d88')
   c.drawImage(im,196,56,640,144,-18,-18,160,36)
   c.globalCompositeOperation='lighter';light(c,0,0,26,tint,.5)
   if(f.t>0)line(c,23,0,116,0,5,tint+Math.round(f.t*204).toString(16).padStart(2,'0'))
   c.restore()
  }
  if(charge>0){
   const h=charge*47
   c.drawImage(game.art,(660+40-22)*2,(600+390*foreshorten-9)*2,88,177,638,921+h,44,92-h)
   c.save();c.globalCompositeOperation='lighter';light(c,660,932+h,56,gem,charge+.26);c.restore()
  }
  const bx=b.x,by=b.y-5+charge*47
  if(p.active&&dt)this.trail.unshift({x:bx,y:by,t:0})
  this.trail=this.trail.filter(p=>(p.t+=dt)<.21)
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
  const hue=boost>0?gem:tint
  for(let i=1;i<this.trail.length;i++){
   const q=this.trail[i],o=this.trail[i-1],alpha=1-q.t/.21
   c.globalAlpha=alpha*.54;line(c,q.x,q.y,o.x,o.y,23*alpha,hue)
   c.globalAlpha=alpha*.85;line(c,q.x,q.y,o.x,o.y,7*alpha,'#fff8cd')
   light(c,q.x,q.y,21*alpha,hue,.41)
  }
  c.restore()
  this.explosions(dt)
  for(let q of this.labels){
   const a=q.t+=dt
   c.save();c.globalAlpha=Math.max(0,Math.min(1,(.81-a)*3))
   c.textAlign='center';c.font='bold '+q.size+'px "Baskerville", "Songti SC", serif';c.lineWidth=5;c.lineJoin='round'
   c.strokeStyle='#001533';c.fillStyle=q.color
   const x=Math.min(625,Math.max(52,q.x)),y=Math.max(39,q.y-a*87)
   c.strokeText(q.text,x,y);c.fillText(q.text,x,y)
   c.restore()
  }
  this.labels=this.labels.filter(q=>q.t<.81)
  if(!p.drained){
   c.save();c.globalCompositeOperation='lighter'
   light(c,bx,by,charge?70:44,charge?gem:hue,.9)
   c.restore()
   c.save();c.translate(bx,by);c.scale(1,1/foreshorten)
   c.fillStyle='#01041dae';c.beginPath();c.ellipse(2,6,17,15,0,0,tau);c.fill()
   loop(c,0,0,16.1,2.8,'#fcf5bd')
   c.drawImage(im,28,56,144,144,-18,-18,36,36)
   c.globalCompositeOperation='lighter'
   light(c,-4,-7,17,'#d8f8ff',.84)
   spark(c,-6,-7,7,'#ffffff',.08,.17)
   loop(c,0,0,14.8,2.1,'#7dc2fc',.04,2.94)
   c.restore()
  }
  if(this.shake>.1){
   this.canvas.parentNode.style.translate=((random()-.5)*this.shake)+'px '+((random()-.5)*this.shake)+'px'
   this.shake*=Math.exp(-dt*14)
  }else this.canvas.parentNode.style.translate=''
 }
}
