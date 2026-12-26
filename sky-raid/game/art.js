(()=>{
const {W,H,TAU,level,road,rand}=Raid
const ink='#112639',ice='#fff9de'
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function poly(c,col,v,outline){
 c.beginPath()
 for(let i=0;i<v.length;i+=2)c.lineTo(Math.round(v[i]),Math.round(v[i+1]))
 c.closePath()
 if(outline){c.lineWidth=2;c.strokeStyle=outline;c.stroke()}
 c.fillStyle=col;c.fill()
}
function circle(c,col,x,y,r){
 c.fillStyle=col
 for(let i=-r;i<=r;i++){let n=Math.round(Math.sqrt(r*r-i*i));c.fillRect(Math.round(x)-n,Math.round(y)+i,2*n+1,1)}
}
function pen(c,col,x,y,u,v,w=1){
 c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function paintMap(land){
 const {m,pads}=land,canvas=surface(W,H),c=canvas.getContext('2d'),r=rand(m.seed)
 const box=(...a)=>rect(c,...a)
 for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4){
  let d=level(x,y,m)+r()*4,k=Math.cos(x/98+y/55)+Math.sin(y/42-x/66)+r()*.6
  box(d<0?m.water[d<-85?0:d<-45?1:d<-20?2:3]:d<5?'#f5f6dc':m.soil[d<20?0:d<28?1:k<-.5?4:k>.9?2:3],x,y,4,4)
 }
 for(let i=0;i<42050;i++){
  let x=r()*W,y=r()*H,s=level(x,y,m),n=r()
  if(s<4){
   box(n>.83?'#dafdfa9c':'#b4fff638',x,y,3+Math.floor(r()*15),2)
   if(n>.85)box('#ebfffc7a',x+4,y+2,5,1)
  }else {
   let col=n>.45?'#2638241a':'#fff8b735'
   box(col,x,y,2+Math.floor(r()*7),2)
   if(n>.7){box(col,x+3,y-3,1,3);box(col,x+7,y-1,4,1)}
  }
 }
 // Concrete hardstands on land, with seams and painted parking bays
 for(let {x,y} of pads){
  for(let i=-5;i<5;i++)for(let j=-3;j<3;j++){
   let u=x+i*40,v=y+j*38
   if(level(u+20,v+19,m)<21)continue
   box('#606b67',u,v,40,38);box(r()>.5?'#98a39a':'#959f95',u,v,39,37)
   box('#78857c',u+5,v+6,2,1);box('#bdc1ad',u+1,v+1,36,1)
   if(j===-3||j===2)box('#e7d48a',u,v+(j===2?33:3),33,2)
  }
 }
 const path=(color,width,offset=0)=>{
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  for(let x=0;x<=W;x+=4)c.lineTo(x,road(x,m)+offset)
  c.stroke()
 }
 c.lineJoin='round'
 path('#152b393e',69,6);path('#384951',65);path('#b3bdab',62);path(m.road,50)
 path('#b8c2b2',1,-21);path('#b8c2b2',1,21)
 c.setLineDash([14,12]);path('#f4d694',2);c.setLineDash([])
 for(let x=0;x<W;x+=22){
  let y=road(x,m)
  if(level(x,y,m)<20)for(let a of [-1,1]){
   box('#374e5b',x,y+29*a-3,13,8);box('#b3bdb2',x,y+29*a-3,11,5);box('#f8b735',x,y+29*a-3,5,3)
  }
 }
 for(let x of [...land.stops,2510]){
  const y=road(x,m)
  for(let i=-2;i<=2;i++)box('#f3e8ca',x,y+i*9-3,12,5)
  for(let s of [-1,1]){
   box('#233343',x-22,y+31*s,52,6)
   for(let i=0;i<5;i++)box('#ffbe41',x-20+10*i,y+31*s,5,4)
  }
 }
 const [p]=pads
 box('#364e5a',p.x-35,p.y-125,70,248)
 box('#51616b',p.x-31,p.y-121,62,240)
 for(let a of [-1,1]){
  box(ice,p.x+26*a,p.y-114,2,226)
  for(let j=-2;j<=2;j++)box(ice,p.x+j*9-3,p.y+97*a-10,6,20)
 }
 for(let j=-4;j<=4;j++)box('#f7c159',p.x-1,p.y+j*19-6,3,12)
 return canvas
}
function building(c,b,m,t){
 const {x,y,w,h,id,kind:k,tint}=b,X=x-w/2,Y=y-h/2
 const box=(...a)=>rect(c,...a)
 if(!b.hp){
  let r=rand(583+id)
  if(k!=='tree'){box('#423c36a6',X,Y,w,h);box('#201d235e',X+4,Y+4,w-8,h-8)}
  for(let j=0;j<(k==='tree'?6:35);j++)box(['#3a3434','#292d32','#69605a','#837969'][j%4],X-4+r()*(w+4),Y+r()*h,2+Math.floor(r()*6),2+Math.floor(r()*3))
  return
 }
 if(k==='tree'){
  const f=m.leaf
  circle(c,'#1c342e58',x+6,y+4,9)
  box('#523f32',x-2,y-7,5,13)
  if(m.code==='03'){
   for(let j=0;j<3;j++){
    let v=y-j*7
    poly(c,f[j],[x-10+j*2,v,x,v-13,x+10-j*2,v])
    poly(c,f[3],[x-6+j,v-4,x,v-13,x+6-j,v-4])
   }
  }else {
   for(let [u,v] of [[0,-6],[-6,-7],[5,-9],[-1,-14]]){
    circle(c,f[0],x+u,y+v,7);circle(c,f[1],x+u-1,y+v-1,6);circle(c,f[2],x+u-2,y+v-3,4)
    box(f[3],x+u-4,y+v-6,4,2);box(f[3],x+u-5,y+v-4,2,2)
   }
  }
  return
 }
 let z=k==='block'?24:k==='wall'?5:k==='crate'?3:10,top=Y-z
 box('#162a3d52',X+z*.74,Y+z*.32,w,h);box('#253848',X-1,top-1,w+2,h+z+2)
 box('#52616b',X,top,w,h+z-2)
 if(k==='crane'){
  box('#c27a2c',X,top,w,h);box('#ebb74a',X+2,top+2,w-4,h-4)
  for(let i=-1;i<=1;i++){
   box('#3f5158',x+i*18-2,top+5,5,26)
   for(let j=0;j<3;j++)box('#ffd164',x+i*18-2,top+8+j*9,5,4)
  }
  box(ink,x-7,y-48,14,45);box('#ec9132',x-5,y-47,10,43)
  for(let j=0;j<4;j++)box('#834328',x-3,y-41+j*9,6,5)
  pen(c,ink,x-21,y-40,x,y-64,2);pen(c,ink,x,y-64,x+33,y-40,2)
  box(ink,x-25,y-43,63,10);box('#ffbd3d',x-24,y-42,61,7);box('#fff7b7',x-24,y-42,61,2)
  for(let i=0;i<7;i++)box('#835036',x-21+8*i,y-39,4,3)
  box('#fc9a2a',x-2,y-65,5,24);box(ink,x+31,y-35,2,21);box('#263d47',x+28,y-15,8,6)
  box(ink,x-18,y-35,15,14);box('#88d5dc',x-17,y-34,13,7);box('#e1ae50',x-17,y-26,13,4)
 }else if(k==='refinery'){
  box('#89766a',X,top,w,h)
  for(let a of [-1,1]){
   let u=x+a*13
   box('#403944',u-10,y-44,20,40);box('#988478',u-8,y-41,16,35);box('#ddd0a8',u-7,y-41,5,32)
   for(let i=0;i<3;i++)box('#b9482b',u-9,y-41+i*11,18,5)
   circle(c,'#ccc5a3',u,y-41,9);circle(c,'#513b3d',u,y-41,6);circle(c,'#252c38',u,y-41,4)
   box('#523f3c',u-11,y-3,23,6);box('#f9b552',u-10,y-2,21,2)
  }
  box('#a9a18b',x-3,y-4,6,12)
 }else if(k==='relay'){
  box('#7b97a2',X,top,w,h);box('#bcdfdf',X+2,top+2,w-4,h-5)
  for(let i=-1;i<=1;i++)box('#2c4c69',x+i*12-4,y+10,8,5)
  circle(c,'#3c596f',x,y-19,19);circle(c,'#80adc0',x,y-20,18);circle(c,'#d4ebeb',x-3,y-23,14)
  circle(c,'#faf9ee',x-6,y-26,10)
  for(let i=-1;i<=1;i++){pen(c,'#7391a4',x-16,y-19+i*7,x+16,y-19+i*7);pen(c,'#8ba8b2',x+i*9,y-34,x+i*9,y-5)}
  box('#f65335',x-1,y-41,3,5)
 }else if(k==='oil'){
  box('#a44731',X+2,top,w-4,h+z-3);box('#ec6332',X+4,top,w-11,h+z-4);box('#ffe3af',X+2,Y+h-10,w-4,3)
  circle(c,'#883932',x,y-z,14);circle(c,'#ffb271',x,y-z-1,13);circle(c,'#df6338',x,y-z-1,11);circle(c,'#95392c',x+5,y-z-5,3)
  box('#fff0d8',x-7,y-z,13,3)
 }else if(k==='crate'){
  box(['#c67146','#4d858b','#58759c','#ddb659'][tint],X,top,w,h)
  for(let i=1;i<w-1;i+=4)box('#1b2a3d50',X+i,top+2,2,h-3)
  box('#f9ffe276',X,top,w,2)
 }else if(k==='wall'){
  box('#b4b7a4',X,top,w,h)
  for(let j=0;j<h;j+=10){box('#ffc154',X+2,top+j,4,6);box('#545856',X,top+j,w,1)}
 }else if(k==='tower'){
  box('#939e9d',X,top,w,h)
  for(let j=0;j<5;j++){
   box(j%2?'#edebd2':'#d84e33',x-5+j,y-16-j*8,10-2*j,8)
   box('#26364980',x+3-j,y-16-j*8,2,8)
  }
  box(t%1>.45?'#ff5a38':ice,x-2,y-51,4,4)
 }else if(k==='radar'){
  box('#a95240',X,top,w,h)
  box('#ffd3a2',X+2,top+2,w-4,3)
  for(let i=-2;i<=2;i++)box('#302f38',x+i*10-3,Y+h-9,6,7)
  circle(c,'#673a37',x,y-z,19);circle(c,'#d1c4ab',x,y-z,15)
  c.save();c.translate(x,y-z);c.rotate(t*1.7)
  poly(c,'#e6eee1',[-14,-9,14,-9,11,0,6,5,-6,5,-11,0],ink)
  pen(c,ink,-12,-8,0,-19,2);pen(c,ink,12,-8,0,-19,2)
  box('#ff5437',-2,-21,5,5);c.restore()
 }else{
  for(let j=0;j<z-4;j+=8)for(let i=4;i<w-5;i+=10){box(ink,X+i,top+h+j+1,6,4);box('#90c8ca',X+i,top+h+j+1,5,2)}
  let col=k==='house'?['#bd523b','#e78346','#5784a0','#528185'][tint]:k==='hangar'?'#889da1':'#c5c3af'
  box(col,X,top,w,h);box('#ffffff77',X,top,w,2);box('#ffffff38',X,top,2,h)
  if(k==='block'){
   box('#838e8d',X+4,top+4,w-8,h-8);box('#a9aea4',X+5,top+6,w-9,h-10)
   for(let i=0;i<2;i++){box('#515f65',X+8+i*14,top+8,11,14);box('#d4d4bf',X+8+i*14,top+7,10,12);circle(c,'#697777',X+13+i*14,top+12,3)}
   box('#596a72',X+22,top+27,16,8);box('#e4ded1',X+21,top+26,16,6)
  }else{
   box('#14263c45',X,top+h/2,w,Math.floor(h/2))
   for(let i=4;i<w-2;i+=6)box('#25334435',X+i,top+2,1,h-2)
   box('#fff6d990',X,top+h/2-2,w,2)
   if(k==='hangar'){
    box('#1d3040',x-22,Y+h-12,44,12);box('#859294',x-18,Y+h-11,36,2)
    for(let q of [-1,1]){box('#455965',x+q*19-5,top+7,10,11);box('#84c0ca',x+q*19-5,top+7,10,6)}
   }else box('#503d3d',x+9,top+1,6,8)
  }
 }
 if(b.hp<b.max*.6){box('#21223266',X+4,top+5,11,8);box('#21223266',X+9,top+10,5,6)}
 if(t-b.hit<.07)box('#fff9dc77',X,top,w,h)
}
// The aircraft are hand-drawn at native sprite resolution facing north.
const cache=new Map()
function craft(type,paint,shadow=false){
 const key=[type,paint,shadow].join()
 if(cache.has(key))return cache.get(key)
 let s=surface(64,64),c=s.getContext('2d')
 c.translate(32,32)
 let steel='#839db6',dark='#445774',white='#f1f3e5',gold='#ffd352'
 const box=(...a)=>rect(c,...a)
 const mirror=(col,v,line=ink)=>{poly(c,col,v,line);poly(c,col,v.map((n,i)=>i%2?n:-n),line)}
 if(type===1){
  box(ink,-3,6,6,21);box(steel,-1,5,3,21);box(ink,-6,21,12,4);box(paint,-5,22,10,2)
  box(ink,-14,-2,28,6);box(steel,-13,-1,26,3)
  for(let i of [-1,1]){box(ink,10*i-3,-5,6,12);box(dark,10*i-2,-4,4,9);box(paint,10*i-2,-3,4,3)}
  poly(c,'#699695',[0,-18,5,-13,7,-3,6,9,3,14,-3,14,-6,9,-7,-3,-5,-13],ink)
  box('#acccaa',-5,-8,4,17);box(dark,2,-5,4,15)
  box(paint,-4,8,8,3)
 }else if(type===0){
  mirror(white,[0,-6,19,-3,22,0,22,5,0,5])
  mirror(steel,[0,2,21,2,21,4,0,4],null)
  for(let i of [-1,1]){
   box(paint,16*i-2,-2,4,7);box(ink,9*i-3,-9,6,18);box(steel,9*i-2,-8,4,16);box(white,9*i-2,-8,2,12);box(ink,9*i-6,-10,12,1)
  }
  mirror(white,[0,12,10,14,11,18,0,18])
  poly(c,white,[0,-17,4,-10,4,4,2,17,-2,17,-4,4,-4,-10],ink)
  box(steel,1,0,2,14);box(paint,-2,9,4,5)
 }else{
  mirror(steel,[0,-11,18,6,18,11,0,7])
  mirror(white,[0,-10,17,6,17,8,0,4],null)
  mirror(paint,[11,1,15,4,15,9,11,8],null)
  mirror(steel,[3,6,12,16,12,19,2,16])
  for(let i of [-1,1]){
   box(ink,5*i-3,-4,6,22);box(dark,5*i-2,-3,4,19);box(steel,5*i-2,-3,2,16);box(paint,5*i-2,11,4,3)
   box(ink,17*i-1,1,2,9);box(white,17*i-1,1,1,7)
  }
  poly(c,white,[0,-22,4,-9,3,11,0,16,-3,11,-4,-9],ink)
  box(steel,1,-11,2,21)
 }
 poly(c,ink,[0,-14,3,-10,3,-4,0,-2,-3,-4,-3,-10])
 box('#c67024',-2,-10,4,6);box(gold,-2,-11,3,4);box(ice,-1,-11,2,2)
 if(type===1){circle(c,ink,0,1,4);circle(c,steel,0,1,2)}
 if(shadow){c.globalCompositeOperation='source-in';box('#14223888',-32,-32,64,64)}
 cache.set(key,s);return s
}
function plane(c,p,t,shadow=false,paint){
 let col=paint||Raid.ships[p.ship].color
 c.save();c.translate(Math.round(p.x)+(shadow?16:0),Math.round(p.y)+(shadow?23:0));c.rotate(p.a+Math.PI/2)
 if(!shadow&&p.ship!==1){
  for(let a of [-1,1]){
   let x=(p.ship===0?9:5)*a,y=p.ship===0?9:17
   let l=(p.boost>3.68?19:p.ship===2?7:3)+Math.sin(t*51)*2
   poly(c,'#ff6933',[x-2,y,x+2,y,x,y+l]);rect(c,'#ffeb80',x-1,y,2,Math.round(l*.62))
  }
 }
 c.drawImage(craft(p.ship,col,shadow),-32,-32)
 if(p.ship===1){
  c.rotate(t*28)
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);rect(c,shadow?'#1a304454':'#153043c0',-1,2,2,24)
   if(!shadow)rect(c,ice,-1,23,2,3)
  }
 }
 c.restore()
}
function enemy(c,e,t){
 const k=e.kind,jet=k==='jet',large=k==='boss',water=k==='boat',s=large?2:water?1.3:1
 if(jet){plane(c,{...e,ship:2},t,true);plane(c,{...e,ship:2},t,false,'#e72638');return}
 c.save();c.translate(Math.round(e.x),Math.round(e.y));c.rotate(e.a+Math.PI/2);c.scale(s,s)
 const box=(...a)=>rect(c,...a)
 if(k==='drone'){
  box('#23304785',1,14,10,11)
  for(let i of [-1,1])for(let j of [-1,1]){
   pen(c,ink,0,0,i*8,j*8,3);circle(c,ink,i*8,j*8,4);circle(c,'#fc6044',i*8,j*8,2)
   pen(c,'#dfdac3',i*8-4*Math.cos(21*t),j*8-4*Math.sin(21*t),i*8+4*Math.cos(21*t),j*8+4*Math.sin(21*t))
  }
  circle(c,'#792f37',0,0,6);box('#fd6849',-4,-4,8,6);box(ice,-1,-4,3,3)
 }else{
  if(water){
   poly(c,'#bdebe6',[-13,23,-8,-10,0,-19,8,-10,13,23,0,12])
   poly(c,'#72849b',[-7,16,-8,-6,0,-18,8,-6,7,16],ink)
  }else{
   box('#15263566',-8,-10,24,29)
   box(ink,-12,-14,24,29)
   for(let a of [-1,1])for(let j=-12;j<=12;j+=4)box('#526073',a*9-2,j,4,2)
   box('#883839',-8,-13,16,26);box('#cb5944',-6,-11,12,20);box('#ee9a5e',-6,-11,2,20)
   box('#481e32',-5,8,10,4)
  }
  if(k==='sam'){
   for(let a of [-1,1]){box(ink,5*a-3,-15,6,22);box('#dad6c8',5*a-2,-14,4,18);box('#ff4b38',5*a-2,-13,4,4)}
  }else {
   for(let i of large||k==='flak'?[-4,4]:[0]){box(ink,i-2,-20,5,20);box('#9fa4a8',i-1,-19,2,17)}
   circle(c,ink,0,0,8);circle(c,'#983e37',0,0,7);circle(c,'#ef6141',-1,-1,5)
   box('#ffeea0',-3,-4,6,2);box('#5f2b37',-3,2,6,2)
  }
 }
 c.restore()
}
Object.assign(Raid,{surface,rect,poly,circle,pen,paintMap,building,craft,plane,enemy})
})()
