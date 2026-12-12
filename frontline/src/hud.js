import {V,clamp,cast} from './math.js'
export const names=['晴湾大道','赤岩前哨','暮港码头']
export const stamp=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')
const white='#f7fbff',amber='#ffb452',cyan='#65ddff',red='#ff5b46',dark='#0a1724a8'
const degrees=180/Math.PI
export function drawHUD(canvas,b){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)
 if(b.hide)return
 const scale=Math.min(w/1140,h/770),W=w/scale,H=h/scale,X=W*.5,Y=H*.5
 c.scale(scale,scale)
 const {time:t,main:p,camera:cam}=b
 const rect=(x,y,a,d,color)=>{c.fillStyle=color;c.fillRect(x,y,a,d)}
 const line=(x1,y1,x2,y2,col,width=1)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
 function label(text,x,y,size=16,color=white,align='center',weight=650){
   c.textBaseline='middle';c.textAlign=align;c.font=weight+' '+size+'px Barlow,"Microsoft YaHei",sans-serif'
   c.shadowColor='#000b';c.shadowBlur=4;c.shadowOffsetY=1;c.fillStyle=color;c.fillText(text,x,y)
   c.shadowBlur=0;c.shadowOffsetY=0
 }
 function diamond(x,y,r,stroke,fill=dark){
   c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath()
   c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=1.7;c.stroke()
 }
 const circle=(x,y,r,color,outline=false)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(outline){c.strokeStyle=color;c.lineWidth=1.3;c.stroke()}else{c.fillStyle=color;c.fill()}}
 const project=pos=>{
   const q=pos.clone().project(cam)
   return {x:X*(q.x+1),y:Y*(1-q.y),ok:q.z<1&&q.z>0&&Math.abs(q.x)<1&&Math.abs(q.y)<1}
 }
 if(b.hurt>0||p.hp<40){
   c.globalAlpha=clamp(b.hurt*.74+(1-p.hp/p.max)*.24)
   const g=c.createRadialGradient(X,Y,H*.29,X,Y,W*.54);g.addColorStop(0,'#82190000');g.addColorStop(1,'#b10c05ef')
   rect(0,0,W,H,g)
   c.globalAlpha=b.hurt
   const a=p.yaw-b.damageYaw-Math.PI/2
   c.strokeStyle=red;c.lineWidth=6;c.beginPath();c.arc(X,Y,99,a-.38,a+.38);c.stroke()
   c.globalAlpha=1
 }
 // Heading strip
 const heading=((-p.yaw*degrees)%360+360)%360
 for(let a=Math.round(heading/5)*5-55;a<=heading+55;a+=5){
  const offset=(a-heading)*4.15,deg=(a+360)%360
  c.globalAlpha=clamp(1.25-Math.abs(offset)/203)
  if(deg%15===0){
    const cardinal=['N','NE','E','SE','S','SW','W','NW'][deg/45]
    label(cardinal||deg,X+offset,30,cardinal?17:13,cardinal?white:'#ebf0f2')
  }
  rect(X+offset,44,1.3,deg%15?4:8,white)
 }
 c.globalAlpha=1;rect(X-1,42,2,14,amber)
 const zone=V(0,4.65,-4),dist=Math.hypot(p.pos.x,p.pos.z+4),flag=project(zone)
 const cap=b.cap,col=b.inZone?cyan:amber
 rect(33,31,233,60,dark);rect(33,31,3,60,col)
 label(names[b.id]+'    /    据点突袭',48,49,15,white,'left')
 label(stamp(Math.ceil(Math.max(0,b.total-t))),250,48,20,white,'right')
 label(b.inZone?b.contested?'据点争夺中':'正在占领':'进入 A 点',48,75,13,col,'left')
 label(Math.floor(100*cap)+'%',249,75,16,white,'right')
 rect(33,91,233,3,'#bfdae040');rect(33,91,233*cap,3,col)
 if(!b.inZone&&!p.dead){
   let x=flag.x,y=flag.y
   if(!flag.ok){const dx=-Math.atan2(zone.x-p.pos.x,p.pos.z-zone.z);x=Math.sin(p.yaw-dx)>0?W-58:58;y=Y}
   x=clamp(x,45,W-45);y=clamp(y,90,H-96)
   c.globalAlpha=b.ads>.62?.43:.94;diamond(x,y,16.5,col);label('A',x,y,18,col);label(Math.round(dist)+' m',x,y+29,15);c.globalAlpha=1
 }
 for(const a of b.strikes){
   const {x,y,ok}=project(a.pos)
   if(ok){circle(x,y,24+Math.max(0,a.at-t)*19,amber,true);label('支援  '+Math.max(0,a.at-t).toFixed(1),x,y-62,13,amber)}
 }
 for(const u of b.bodies){
   if(u===p||u.dead)continue
   const friend=u.team==='blue'
   const vehicle=u.kind!=='person'
   const pos=u.pos.clone();pos.y+=u.kind==='heli'?2.38:u.kind==='tank'?3.26:u.crouch?1.53:2.03
   const {x,y,ok}=project(pos)
   if(!ok)continue
   const distance=cam.position.distanceTo(pos)
   if(!friend){
    if(!vehicle&&t-u.seen>1.3&&distance>21)continue
    if(cast(b.boxes,cam.position,pos.clone().sub(cam.position).normalize(),distance-.52).target)continue
   }
   const s=friend?cyan:red
   c.globalAlpha=clamp(1.28-distance*.008,.51,.97)*(b.ads>.65?.62:1)
   if(friend){line(x-5,y-3,x,y,s,2.4);line(x,y,x+5,y-3,s,2.4)}
   else diamond(x,y,vehicle?5.5:3.6,'#662711a9',s)
   if(vehicle||t-u.last<1.2){
    const width=vehicle?38:22
    rect(x-width*.5,y-12,width,3,dark);rect(x-width*.5,y-12,width*u.hp/u.max,3,s)
   }
   c.globalAlpha=1
 }
 // North-up minimap
 const size=150,l=34,top=H-size-35,cx=l+size/2,cy=top+size/2
 rect(l,top,size,size,'#081921cc')
 c.save();c.beginPath();c.rect(l,top,size,size);c.clip()
 const map=pos=>[cx+(pos.x-p.pos.x)*1.73,cy+(pos.z-p.pos.z)*1.73]
 for(let j=-50;j<=50;j+=10){
  const [x,y]=map({x:j,z:j});line(x,top,x,top+size,'#96bac129');line(l,y,l+size,y,'#96bac129')
 }
 for(const box of b.boxes){
   if(box.gone||box.vehicle||box.w<1&&box.d<1)continue
   const [x,y]=map(box.min)
   rect(x,y,Math.max(1,box.w*1.73),Math.max(1,box.d*1.73),box.h>2?'#c0d4d34d':'#c0d4d36d')
 }
 const [ax,ay]=map(zone)
 circle(ax,ay,14,'#ffa43140');circle(ax,ay,14,col,true);label('A',ax,ay,15,col)
 for(const u of b.bodies){
  if(u===p||u.dead||u.team==='red'&&t-u.seen>2.5&&u.kind==='person')continue
  const [x,y]=map(u.pos),color=u.team==='red'?red:cyan
  if(u.kind==='person')circle(x,y,2.8,color)
  else diamond(x,y,4,color,color)
 }
 c.translate(cx,cy);c.rotate(-p.yaw);c.beginPath();c.moveTo(0,-8);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();c.fillStyle=white;c.fill()
 c.restore();label('N',l+10,top+11,13)
 c.lineWidth=1;c.strokeStyle='#dbeced68';c.strokeRect(l,top,size,size)
 label('增援  × '+Math.max(0,b.lives-1),l,H-21,13,white,'left')
 // Ammo, personal status and abilities
 const r=W-36,base=H-42,health=p.hp/p.max
 const shadow=c.createLinearGradient(r-253,0,r+22,0);shadow.addColorStop(0,'#05111d00');shadow.addColorStop(1,'#05111d9e')
 rect(r-253,base-121,267,137,shadow)
 label('AX-7    /    AUTO',r,base-103,17,white,'right')
 label(String(b.ammo).padStart(2,'0'),r-54,base-62,57,b.ammo<8?amber:white,'right')
 label('/  '+b.reserve,r,base-53,23,'#c7d0d2','right')
 label('+  '+Math.ceil(100*health),r-130,base-52,25,health<.36?red:white,'right')
 rect(r-212,base-21,212,4,'#d5dfed48');rect(r-212,base-21,212*health,4,health<.35?red:cyan)
 label('G    手雷   '+b.frags,r-210,base+3,14,b.frags?white:'#aeb1b3','left')
 label('Q    空袭   '+(t>=b.strikeDelay?'就绪':Math.ceil(b.strikeDelay-t)+'s'),r,base+3,14,t>=b.strikeDelay?amber:white,'right')
 if(!p.dead){
   const d=6+7*b.heat+2*b.move
   if(!b.reload){
     c.globalAlpha=b.fp?clamp((.91-b.ads)*10):1
     for(const [a,e] of [[-1,0],[1,0],[0,-1],[0,1]]){
      for(const [width,color] of [[3,'#15293775'],[1.4,'#fff']])line(X+a*d,Y+e*d,X+a*(d+6),Y+e*(d+6),color,width)
     }
     circle(X,Y,1.4,white);c.globalAlpha=1
   }else{
     label('换弹中',X,Y+47,13)
     rect(X-44,Y+62,88,2,'#e0edf760');rect(X-44,Y+62,88*(1-b.reload/1.83),2,white)
   }
   if(b.hit>0)for(const a of [-1,1])for(const e of [-1,1])line(X+a*5,Y+e*5,X+a*11,Y+e*11,b.hitKill?red:white,2.4)
   b.events.forEach(({text,at},i)=>{if(t-at<2.2)label(text,X+45,Y+32+22*i,14,amber,'left')})
   if(t<b.messageEnd)label(b.msg,X,Y+108,17,white)
   if(t<6)label('WASD  移动      右键  举镜      G  手雷      Q  空袭      V  视角      Esc  暂停',X,H-37,14,'#ffffffdb')
   if(b.alert>t)label('空中火力来袭',X,99,15,amber)
 }else if(b.lives>0){
   rect(0,0,W,H,'#050c1796');label('等待增援',X,Y-14,29,white)
   label(Math.ceil(3-(t-p.died))+' 秒后重新部署',X,Y+34,17)
 }
}
