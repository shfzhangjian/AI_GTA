import {isles,treeSites,bells,motes,rim,rng,gate} from './land.js'
import {target} from './player.js'

const {sin,cos,PI,hypot}=Math, tau=2*PI
const ivory='#fff5ce',gold='#ffcf61',ink='#14373c'
const cached=new Map()
function pen(c){
 function paint(fill,edge,w=1){
   if(fill){c.fillStyle=fill;c.fill()}
   if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function circle(x,y,r,...a){c.beginPath();c.arc(x,y,r,0,tau);paint(...a)}
 function line(points,stroke,w=1,fill){
   c.beginPath()
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   if(fill)c.closePath()
   paint(fill,stroke,w)
 }
 function text(str,x,y,size,color=ivory){
   c.textAlign='center';c.textBaseline='middle'
   c.font='650 '+size+'px "PingFang SC",sans-serif'
   c.lineWidth=5;c.strokeStyle='#123638c9';c.strokeText(str,x,y)
   c.fillStyle=color;c.fillText(str,x,y)
 }
 return {circle,line,text,paint}
}

// Paint the sea chart once at each resolution. Only the moving instruments
// and the remaining collectibles have to be redrawn while walking.
function terrain(k){
 if(cached.has(k))return cached.get(k)
 const el=document.createElement('canvas')
 el.width=140*k;el.height=210*k
 const c=el.getContext('2d'),{circle,line,paint}=pen(c),r=rng(283)
 c.translate(65*k,148*k)
 const sea=c.createLinearGradient(-280,-830,330,230)
 sea.addColorStop(0,'#154052');sea.addColorStop(.48,'#21606c');sea.addColorStop(1,'#184452')
 c.fillStyle=sea;c.fillRect(-65*k,-148*k,140*k,210*k)
 for(let j=-14;j<15;j++){
   line([j*10*k,-148*k,j*10*k,62*k],'#d2ffef14')
   line([-65*k,j*10*k,75*k,j*10*k],'#d2ffef14')
 }
 for(let j=0;j<800;j++){
   const x=(r()*100-45)*k,y=(r()*156-125)*k
   line([x,y,x+6,y-1,x+10,y+1,x+16,y],'#c0f5e82a',1.4)
 }
 isles.forEach(([x,s,w,h],i)=>{
   c.save();c.translate(x*k,-s*k)
   const grad=c.createLinearGradient(-w*k,h*k,.6*w*k,-h*k)
   grad.addColorStop(0,'#4c8771');grad.addColorStop(.47,'#8db169');grad.addColorStop(1,'#c1cb74')
   function contour(scale,fill,stroke,width,offset=0){
     c.beginPath()
     for(let j=0;j<100;j++){
       const a=tau*j/100,d=k*rim(i,a)*scale
       c.lineTo(w*cos(a)*d,-h*sin(a)*d+offset)
     }
     c.closePath();paint(fill,stroke,width)
   }
   contour(1.14,'#52c9bd22','#81dcce57',1.2)
   contour(1.07,'#86eee235','#8fffe288',1.5)
   contour(1,'#45514c','#92d0b4',1.8,3)
   contour(.995,grad,'#efdc97',2.7)
   contour(.83,'#ffe98220','#fcd68270',1.5)
   contour(.60,'#337c5b36','#3861454a',1.6)
   contour(.39,'#d6d87c60','#f2eeac73',1)
   for(let j=0;j<w*h*.6;j++){
     const a=r()*tau,q=.87*Math.sqrt(r())
     circle(q*k*w*cos(a),q*k*h*sin(a),1+r()*3,j%2?'#2b59412b':'#fff3b636')
   }
   c.restore()
 })
 const path=[]
 for(let s=-16;s<14;s+=.4)path.push((-2.12+1.75*sin(s*.23))*k,-s*k)
 line(path,'#87643972',k*1.35);line(path,'#efda93',k*.95)
 line([24.5*k,-82*k,24.5*k,-97*k],'#684731',k*2.4)
 line([24.5*k,-82*k,24.5*k,-97*k],'#eac887',k*1.8)
 for(const [x,s,b] of treeSites){
   for(let j=0;j<5;j++){
     const X=k*(x+(j?cos(j*2.4)*1.5:0)),Y=k*(-s+(j?sin(j*2.4):0)),d=k*b*(j?.97:1.64)
     circle(X,Y+d*.4,d,'#36614c65')
     line([X,Y-1.55*d,X+d,Y+.5*d,X-d,Y+.5*d],'#265b4c',1,'#336950')
     line([X,Y-1.55*d,X+d,Y+.5*d,X,Y+.18*d],null,1,'#68a455')
   }
 }
 c.setLineDash([4,5])
 line([-.88*k,-10*k,-3.1*k,-32.8*k,14.5*k,-56.5*k,22*k,-76*k,24.5*k,-81*k],'#fff3baca',2.3)
 cached.set(k,el);return el
}

export function drawMap(canvas,p,yaw,full=false){
 const c=canvas.getContext('2d'),k=full?5.4:7.45,{circle,line,text,paint}=pen(c)
 const X=x=>full?218+x*k:200+(x-p.x)*k,Y=s=>full?640-s*k:200+(p.s-s)*k
 c.clearRect(0,0,canvas.width,canvas.height);c.save()
 c.lineCap=c.lineJoin='round'
 if(!full){circle(200,200,191);c.clip()}
 c.drawImage(terrain(k),X(-65),Y(148))
 if(full){
   const labels=[[390,685],[85,454],[431,328],[242,207],[78,541],[390,515],[389,421],[76,351],[149,263],[201,93]]
   labels.forEach(([x,y],j)=>{
     const [a,b,,, ,name]=isles[j],d=x<X(a)?1:-1
     line([x+d*(name.length*11+8),y,X(a)-d*17,Y(b)+5],'#efdf9eaa',1.5)
     text(name,x,y,22)
   })
 }
 const px=X(p.x),py=Y(p.s)
 c.save();c.translate(px,py);c.rotate(yaw)
 const cone=c.createRadialGradient(0,0,3,0,0,full?48:106)
 cone.addColorStop(0,'#fffbe69e');cone.addColorStop(1,'#ffffdd00')
 c.beginPath();c.moveTo(0,0);c.arc(0,0,full?48:106,-PI/2-.56,-PI/2+.56);paint(cone)
 c.restore()
 function icon(x,y,kind,active=false){
   c.save();c.translate(x,y)
   if(kind==='gem'){
     line([0,-13,9,0,0,13,-9,0],ink,4,'#5ff9ed')
     line([0,-9,0,5,-5,0],null,0,'#ecfff4')
   }else if(kind==='bell'){
     circle(0,0,14,ink,active?'#8cffdb':ivory,2)
     c.fillStyle=active?'#87ffcc':gold
     c.beginPath();c.moveTo(-9,5);c.bezierCurveTo(-5,2,-10,-8,0,-8)
     c.bezierCurveTo(10,-8,5,2,9,5);c.fill()
     circle(0,8,2.2,c.fillStyle)
   }else{
     line([0,-15,12,0,0,15,-12,0],ink,4,gold)
     line([0,-8,6,0,0,8,-6,0],ivory,1.6,'#c68431')
   }
   c.restore()
 }
 motes.forEach(([x,s],j)=>{if(!p.motes[j])icon(X(x),Y(s),'gem')})
 bells.forEach(({x,s},j)=>icon(X(x),Y(s),'bell',p.bells[j]))
 icon(X(gate.x),Y(gate.s),'goal')
 if(!p.won){
   const b=target(p),u=X(b.x)-200,v=Y(b.s)-200
   const t=full?1:Math.min(1,157/Math.max(1,hypot(u,v)))
   const x=200+t*u,y=200+t*v
   if(t<1)icon(x,y,'goal')
   circle(x,y,20,null,ink,6);circle(x,y,20,null,gold,3.7)
   for(const d of [-1,1])line([x+18*d,y,x+25*d,y],gold,3)
 }
 for(const e of p.enemies??[]){
    if(!e.hp)continue
    const a=X(e.x),b=Y(e.s),r=e.kind==='warden'?11:8
    line([a-r,b-r,a,b-r*.52,a+r,b-r,a+r*.67,b+r*.43,a,b+r,a-r*.67,b+r*.43],ink,2.7,'#ff6958')
    circle(a,b,2.7,'#fff0b5')
 }
 c.save();c.translate(px,py);c.rotate(p.yaw)
 if(full)c.scale(.76,.76)
 line([0,-22,15,16,0,10,-15,16],ink,7,'#ff7649')
 line([0,-22,15,16,0,10,-15,16],ivory,3,'#ff7547')
 line([0,-13,0,6,-8,10],null,0,'#ffba79')
 c.restore()
 c.restore()
 c.save();c.lineJoin='round'
 if(full){
   c.strokeStyle='#d0bc82';c.lineWidth=2;c.strokeRect(3,3,514,834)
   c.strokeStyle='#ffe3a547';c.strokeRect(9,9,502,822)
   text('N',58,45,25)
   line([58,65,73,113,58,103,43,113],ivory,2,'#dfac53')
   line([58,65,58,103,43,113],null,1,ivory)
   line([34,765,486,765],'#ffe8b383',1.5)
   icon(34,800,'bell');text('风铃',81,801,21)
   icon(155,800,'gem');text('风晶',201,801,21)
   circle(275,800,10,'#ff6958',ink,3);text('守卫',318,801,21);circle(391,800,14,null,gold,3);text('目标',445,801,21)
 }else{
   circle(200,200,188,null,ink,16);circle(200,200,196,null,'#e9cc90',3)
   circle(200,200,180,null,'#f7e5ac',2.4)
   for(let j=0;j<72;j++){
     const a=tau*j/72,d=j%9?185:180
     line([200+d*sin(a),200-d*cos(a),200+192*sin(a),200-192*cos(a)],j%3?'#aa986d':ivory,j%3?1.35:2.7)
   }
   circle(200,21,18,ink,gold,2)
   text('N',200,22,24)
 }
 c.restore()
}
