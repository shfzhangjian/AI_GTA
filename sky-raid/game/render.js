(()=>{
const {W,H,TAU,clamp,dist,bearing,delta,rect,poly,pen,circle,world,paintMap,building,plane,enemy,ships,road}=Raid
const mint='#62ffc4',yellow='#ffd34c',red='#ff654b',ice='#fffbd8',ink='#0b2237',sky='#7bdcff'
const palette=['#ffbf3b','#64ffb4','#76dafe','#ffa1e2']
function label(c,text,x,y,col=ice,size=12){
 c.font=size+'px Pixel,monospace';c.textAlign='center';c.textBaseline='middle'
 const w=Math.ceil(c.measureText(text).width)
 rect(c,'#061c32db',x-w/2-3,y-8,w+6,16)
 c.fillStyle=col;c.fillText(text,Math.round(x),Math.round(y))
}
function bar(c,x,y,w,p,col){
 rect(c,ink,x-w/2-1,y-1,w+2,5);rect(c,col,x-w/2,y,Math.ceil(w*p),3)
}
function ring(c,x,y,r,col,w=1){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()
}
function truck(c,t,a,back){
 c.save();c.translate(Math.round(t.x),Math.round(t.y));c.rotate(a)
 const box=(...args)=>rect(c,...args)
 box('#12253365',-13,-8,36,22);box(ink,-18,-11,37,22)
 box('#326b78',-17,-9,35,18);box('#66c2b8',-16,-9,32,14)
 box('#13374e',6,-8,7,16);box('#9be1e3',10,-6,2,11)
 box('#44627c',-17,-10,21,20);box('#e8f3d5',-16,-9,19,15)
 if(back){for(let i=0;i<4;i++)box('#95aba4',-16+i*5,-9,2,16)}
 else {box('#1f9880',-12,-3,11,4);box('#1f9880',-9,-7,4,12)}
 for(let s of [-1,1])box('#fff590',17,s*7-1,3,3)
 c.restore()
}
function brackets(c,x,y,r,col){
 for(let i of [-1,1])for(let j of [-1,1]){
  rect(c,col,x+i*r,y+j*r,2,-j*6);rect(c,col,x+i*r,y+j*r,-i*6,2)
 }
}
class Renderer {
 constructor(canvas,mini,audio){
  this.el=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.mc=mini.getContext('2d')
  this.audio=audio;this.resize()
 }
 resize(){
  this.h=clamp(Math.round(900*innerHeight/innerWidth),438,840)
  this.w=Math.round(this.h*innerWidth/innerHeight)
  if(this.el.width!==this.w)this.el.width=this.w;if(this.el.height!==this.h)this.el.height=this.h;this.ctx.imageSmoothingEnabled=false
 }
 init(index,land){
  this.land=land||world(index);this.base=paintMap(this.land)
  this.particles=[];this.last=0;this.shake=0;this.cx=null;this.trails=new Map();this.lastTrail=-1
 }
 receive(s){
  for(let [i,hp,max,t,destroyed] of s.damage){
   Object.assign(this.land.build[i],{hp,max,hit:t??-1,destroyed})
  }
 }
 emit(s,p){
  const spawn=(o,k,vx,vy,life,size,col,text)=>this.particles.push({x:o.x,y:o.y,k,vx,vy,life,ttl:life,size,col,text})
  const r=Math.random
  for(let o of s.fx){
   if(o.id<=this.last)continue
   this.last=o.id
   let d=dist(p,o)
   if(d>660)continue
   const blast=o.k==='boom'
   if(blast||o.k==='gun'||o.k==='fly'||o.k==='hit')this.audio(o.k,o.n,d)
   if(blast||o.k==='hit'){
    this.shake=Math.max(this.shake,Math.max(0,1-d/490)*o.n*4)
    spawn(o,'ring',0,0,.32,o.n*37,'#fcdf8877')
    for(let i=0;i<13*o.n;i++){
     let a=r()*TAU,v=(15+r()*61)*o.n
     spawn(o,'smoke',Math.cos(a)*v,Math.sin(a)*v-17,.3+r()*.6,Math.ceil(6+r()*9*o.n),'#303442')
    }
   }
   if(blast||o.k==='spark'||o.k==='hit'){
    for(let i=0;i<7*o.n;i++){let a=r()*TAU,v=60+r()*145;spawn(o,'spark',Math.cos(a)*v,Math.sin(a)*v,.1+r()*.35,2,i%2?yellow:ice)}
   }
   if(o.k==='points'||o.k==='heal')spawn(o,'text',0,-40,.9,0,o.k==='heal'?mint:yellow,o.k==='heal'?'+ 维修':'+'+o.n)
  }
 }
 map(s,p){
  const c=this.mc,w=c.canvas.width,h=c.canvas.height,k=w/W,j=h/H
  c.drawImage(this.base,0,0,w,h)
  rect(c,'#05273b50',0,0,w,h)
  for(let e of s.enemies)rect(c,'#ff8064',e.x*k-1,e.y*j-1,3,3)
  for(let r of this.land.build.slice(0,3))if(r.hp)brackets(c,r.x*k,r.y*j,4,yellow)
  for(let z of s.zones)if(z.k==='ping')circle(c,yellow,z.x*k,z.y*j,4)
  c.lineWidth=1;c.strokeStyle='#fffff4a0';c.strokeRect(this.cx*k,this.cy*j,this.w*k,this.h*j)
  rect(c,ink,s.truck.x*k-4,s.truck.y*j-4,9,9);rect(c,mint,s.truck.x*k-3,s.truck.y*j-3,7,7)
  for(let a of s.players){
   circle(c,ink,a.x*k,a.y*j,4);circle(c,p.id===a.id?ice:palette[a.slot],a.x*k,a.y*j,2)
  }
 }
 draw(s,id,dt,aim){
  let c=this.ctx,p=s.players.find(a=>a.id===id)||s.players[0]
  if(!p)return
  const t=s.t,w=this.w,h=this.h
  let anchor=p.dead?s.truck:p
  const x=clamp(anchor.x-w*.45+(anchor.vx||0)*.21,0,W-w),y=clamp(anchor.y-h*.5+(anchor.vy||0)*.16,0,H-h)
  if(this.cx==null){this.cx=x;this.cy=y}
  let f=Math.min(1,10*dt)
  this.cx+=(x-this.cx)*f;this.cy+=(y-this.cy)*f
  this.emit(s,p)
  const xx=Math.round(this.cx+(Math.random()-.5)*this.shake),yy=Math.round(this.cy+(Math.random()-.5)*this.shake)
  this.shake=Math.max(0,this.shake-27*dt)
  const visible=(a,m=45)=>a.x>xx-m&&a.x<xx+w+m&&a.y>yy-m&&a.y<yy+h+m
  c.save();c.translate(-xx,-yy);c.drawImage(this.base,0,0)
  for(let i=0;i<100;i++){
   let u=(i*539+t*5)%W,v=i*929%H
   if(visible({x:u,y:v})&&Raid.level(u,v,this.land.m)<-12)rect(c,'#ddfffe99',u,v,Math.floor(5+4*Math.sin(t*2+i)),1)
  }
  for(let b of this.land.build)if(visible(b,78)){
   building(c,b,this.land.m,t)
   if(b.destroyed&&t-b.destroyed<9&&!['tree','crate','wall'].includes(b.kind)){
    let age=t-b.destroyed
    for(let j=0;j<5;j++){
     let phase=(age*.8+j*.2)%1
     c.globalAlpha=.58*(1-phase)*Math.min(1,9-age)
     circle(c,'#2a2c38',b.x+phase*23+Math.sin(t*4+j)*4,b.y-12-phase*58,Math.round(6+phase*9))
    }
    c.globalAlpha=Math.min(1,9-age)
    for(let j=-1;j<=1;j++){
     let x=b.x+8*j,y=b.y+Math.cos(b.id*j)*6
     const l=Math.round(11+Math.sin(j*12+t*16)*4)
     poly(c,'#ef4c26',[x-6,y,x-4,y-l+4,x,y-l,x+2,y-l-6,x+6,y])
     rect(c,'#ffb62c',x-4,y-l+6,7,l-3);rect(c,'#fff58b',x-2,y-4,4,5)
    }
    c.globalAlpha=1
   }
  }
  for(let z of s.zones){
   let col={strike:yellow,heal:mint,danger:red,ping:sky,bomb:'#ffdf77'}[z.k]
   c.globalAlpha=.14+.05*Math.sin(t*14);circle(c,col,Math.round(z.x),Math.round(z.y),z.r);c.globalAlpha=1
   ring(c,z.x,z.y,z.r,col,2)
   if(z.k!=='heal')ring(c,z.x,z.y,z.r*z.time/z.life,col,1)
   if(z.k!=='bomb')label(c,{ping:'集火',danger:'撤离',strike:'空袭',heal:'维修 +'}[z.k],z.x,z.y-24,col)
  }
  for(let d of s.drops){
   rect(c,ink,d.x-9,d.y-9,18,18);rect(c,'#24886e',d.x-7,d.y-7,14,14);rect(c,ice,d.x-2,d.y-5,4,10);rect(c,ice,d.x-5,d.y-2,10,4)
   ring(c,d.x,d.y,13+Math.sin(t*4)*2,mint)
  }
  for(let i=2;i>=0;i--){
   let x=s.truck.x-i*49
   truck(c,{x,y:road(x,this.land.m)},Math.atan2(road(x+5,this.land.m)-road(x,this.land.m),5),i!==0)
  }
  const v=s.truck
  bar(c,v.x,v.y-25,48,v.hp/v.max,mint);label(c,'护送',v.x,v.y-36,mint)
  for(let a of s.players)if(!a.dead){
   if(a.ship!==1){
    let trail=this.trails.get(a.id)||[]
    if(this.lastTrail!==t)trail.push({x:a.x,y:a.y,a:a.a,t})
    trail=trail.filter(o=>t-o.t<(a.boost>3.45?.5:.22)&&dist(o,a)<185)
    this.trails.set(a.id,trail)
    if(Math.hypot(a.vx,a.vy)>95)for(let i=1;i<trail.length;i++){
     for(let side of [-1,1]){
      const tip=o=>[o.x-Math.sin(o.a)*side*17-Math.cos(o.a)*6,o.y+Math.cos(o.a)*side*17-Math.sin(o.a)*6]
      c.globalAlpha=i/trail.length*.57;pen(c,ice,...tip(trail[i-1]),...tip(trail[i]),1.5)
     }
    }
    c.globalAlpha=1
   }
   plane(c,a,t,true)
  }
  this.lastTrail=t
  for(let e of s.enemies)if(visible(e)){
   enemy(c,e,t)
   if(t-e.hit<.065){c.globalAlpha=.42;circle(c,ice,e.x,e.y,e.rad);c.globalAlpha=1}
   bar(c,e.x,e.y-e.rad-9,e.rad*1.6,e.hp/e.max,red)
   if(e.kind==='boss')label(c,'重型指挥车',e.x,e.y-57,red)
  }
  for(let q of s.shots)if(visible(q)){
   const x=Math.round(q.x),y=Math.round(q.y),a=Math.cos(q.a),b=Math.sin(q.a)
   if(q.kind==='gun'){pen(c,'#e48326',x,y,x-a*13,y-b*13,3);pen(c,ice,x,y,x-a*10,y-b*10,2)}
   else if(q.kind==='red'){circle(c,'#9d2334',x,y,5);circle(c,'#ff7036',x,y,4);circle(c,ice,x,y,2)}
   else{
    pen(c,'#f9f4d487',x,y,x-a*28,y-b*28,3);pen(c,'#ff803b',x,y,x-a*16,y-b*16,5)
    pen(c,q.owner?ice:'#f83933',x,y,x-a*11,y-b*11,4)
   }
  }
  for(let o of this.particles){
   o.x+=dt*o.vx;o.y+=dt*o.vy;o.ttl-=dt
   let f=clamp(o.ttl/o.life,0,1)
   if(o.k==='smoke'){
    c.globalAlpha=Math.min(1,f*2)
    const r=Math.round(o.size*(.45+f*.55))
    circle(c,f>.62?'#bb3922':f>.42?'#773833':o.col,o.x,o.y,r)
    if(f>.43)circle(c,f>.76?yellow:'#ff6b25',o.x-1,o.y-1,Math.round(r*.79))
    if(f>.67)circle(c,ice,o.x-1,o.y-2,Math.round(r*.45))
    c.globalAlpha=1
   }else if(o.k==='ring')ring(c,o.x,o.y,(1-f)*o.size,o.col,Math.ceil(f*4)||1)
   else if(o.k==='text')label(c,o.text,o.x,o.y,o.col)
   else pen(c,o.col,o.x,o.y,o.x-o.vx*.026,o.y-o.vy*.026,2)
  }
  this.particles=this.particles.filter(o=>o.ttl>0)
  for(let z of s.zones)if(z.k==='strike'&&z.time<1.1){
   for(let i=-1;i<=1;i++)plane(c,{ship:2,x:z.x+(z.time-.34)*-1180-Math.abs(i)*58,y:z.y+i*64,a:0},t)
  }
  for(let a of s.players)if(!a.dead){
   if(a.inv)ring(c,a.x,a.y,27,'#ceffedb3',2)
   plane(c,a,t)
   const mine=a.id===id,col=mine?mint:palette[a.slot]
   if(!mine||s.players.length>1)label(c,mine?'我':a.name,a.x,a.y-40,col)
   if(!mine||a.hp<a.max)bar(c,a.x,a.y+31,32,a.hp/a.max,col)
  }
  const guide=(o,col,name,mark=false)=>{
   if(!o)return
   const lx=o.x-xx,ly=o.y-yy
   if(lx>28&&lx<w-28&&ly>68&&ly<h-61){
    if(mark){
     brackets(c,o.x,o.y-6,38,col);label(c,name,o.x,o.y-60,col)
     if(o.hp>0)bar(c,o.x,o.y-48,54,o.hp/o.max,col)
    }
    return
   }
   const a=Math.atan2(ly-h/2,lx-w/2),d=Math.min((w/2-40)/Math.abs(Math.cos(a)),(h/2-78)/Math.abs(Math.sin(a)))
   let x=xx+w/2+Math.cos(a)*d,y=yy+h/2+Math.sin(a)*d
   if(x>xx+w-132&&y<yy+110)y=yy+112
   c.save();c.translate(x,y);c.rotate(a);poly(c,col,[13,0,-4,-7,0,0,-4,7],ink);c.restore();label(c,name,x,y+16,col)
  }
  guide(v,mint,'车队')
  const goal=this.land.build[s.stage]
  if(s.stage<3&&goal.hp)guide(goal,yellow,'摧毁雷达',true)
  else if(s.stage===3)guide(s.enemies.find(e=>e.kind==='boss'),yellow,'指挥车')
  for(let z of s.zones)if(z.k==='ping')guide(z,sky,'集火')
  for(let a of s.players)if(a.id!==id&&!a.dead)guide(a,palette[a.slot],a.name)
  if(aim.manual&&!p.dead){
   const x=xx+aim.x*w,y=yy+aim.y*h
   ring(c,x,y,9,ink,3);ring(c,x,y,9,ice,1);circle(c,yellow,x,y,2)
   for(let i of [-1,1]){rect(c,ice,x-1,y+7*i,2,7*i);rect(c,ice,x+7*i,y-1,7*i,2)}
  }
  c.restore()
  this.map(s,p)
 }
}
Object.assign(Raid,{Renderer,palette})
})()
