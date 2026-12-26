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
Object.assign(Raid,{surface,rect,poly,circle,pen,paintMap})
})()