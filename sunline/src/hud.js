import {V,PI,TAU,sin,cos,clamp,min,max,abs,round,road,inside,streets} from './world.js'
import {angle,dist,yaw,route,vehicleNames} from './game.js'
const gold='#ffdb50',orange='#ff7044',aqua='#59ebcf',ice='#f9faf7',ink='#0a1620',dim='#adbdc4',red='#ff505a'
const str=n=>String(n).padStart(2,'0')
const timer=t=>str(Math.floor(t/60))+':'+str(Math.floor(t)%60)+'.'+Math.floor((t%1)*10)
const type='"Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif'
function ui(c){
 const text=(s,x,y,size=15,color=ice,bold=700,align='left',face=type)=>{
  c.fillStyle=color;c.font=bold+' '+size+'px '+face;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
 }
 const rect=(x,y,w,h,col,r=0)=>{
  c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 const path=(pts,col,b=0)=>{
  c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  if(b){c.strokeStyle=col;c.lineWidth=b;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
 }
 const circle=(x,y,r,col,b=0)=>{
  c.beginPath();c.arc(x,y,r,0,TAU);if(b){c.strokeStyle=col;c.lineWidth=b;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 const grad=(x,y,w,h,a,b)=>{let g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 const key=(s,x,y,col=ice)=>{
   const w=max(24,s.length*9+15)
   rect(x,y-11,w,23,col,4);text(s,x+w/2,y+.5,14,ink,850,'center','Arial');return w+8
 }
 const diamond=(x,y,s,color=gold)=>{
   path([x,y-s,x+s,y,x,y+s,x-s,y],ink)
   path([x,y-s+2,x+s-2,y,x,y+s-2,x-s+2,y],color)
   circle(x,y,s*.24,ink)
 }
 const star=(x,y,s,col)=>{
   const a=[]
   for(let i=0;i<10;i++){const k=i%2?s*.48:s;a.push(x+sin(i*PI/5)*k,y-cos(i*PI/5)*k)}
   path(a,col)
 }
 return {text,rect,path,circle,grad,key,diamond,star}
}
function stamp(c,x,y,scale=1){
 const {text,path,circle,rect,grad}=ui(c)
 c.save();c.translate(x,y);c.scale(scale,scale)
 c.save();c.beginPath();c.arc(18,18,18,0,TAU);c.clip()
 rect(0,0,36,36,grad(0,0,0,36,'#ffe45c','#ff5143'))
 for(let i=0;i<5;i++)rect(0,17+i*4,36,1+i*.58,ink)
 c.restore()
 c.transform(1,0,-.19,1,0,0)
 text('SUNLINE',48,18,34,'#fffbee',900,'left','Barlow')
 c.restore()
}
export class HUD{
 constructor(canvas,g){this.canvas=canvas;this.c=canvas.getContext('2d');this.g=g;this.boxes=[]}
 click(e,send){
  const x=e.clientX/this.scale,y=e.clientY/this.scale
  const g=this.g
  if(g.state==='map'&&this.mapBox){
   const {cx,cy,s}=this.mapBox
   if(e.button===2){g.tracked=null;return true}
   if(abs(x-cx)<352*s&&abs(y-cy)<350*s){
    let px=(x-cx)/s,pz=(y-cy)/s
    if(inside(px,pz,1.65)){
     if(abs(road(px)-px)<abs(road(pz)-pz))px=road(px)
     else pz=road(pz)
    }
    g.tracked=V(px,0,pz);g.state='play';g.toast('已设置路线　·　按 M 修改');return true
   }
  }
  for(let [l,t,w,h,code] of this.boxes)if(x>=l&&x<=l+w&&y>=t&&y<=t+h){send(code);return true}
  return g.state!=='play'
 }
 map(cx,cy,s,full){
  const c=this.c,g=this.g,{rect,circle,path,text,diamond}=ui(c),p=g.p
  const a=full?0:g.cameraYaw
  const loc=(x,z)=>{
   let dx=x-(full?0:p.x),dz=z-(full?0:p.z)
   return [cx+s*(dx*cos(a)-dz*sin(a)),cy+s*(dz*cos(a)+dx*sin(a))]
  }
  c.save()
  if(full){c.beginPath();c.roundRect(cx-367*s,cy-367*s,734*s,734*s,10);c.clip()}
  if(!full){
   circle(cx,cy,98,'#07121acc')
   circle(cx,cy,94.5,'#efefe990',1.5)
   circle(cx,cy,90,ink);c.clip()
  }
  c.save();c.translate(cx,cy);c.scale(s,s);c.rotate(a)
  if(!full)c.translate(-p.x,-p.z)
  rect(-780,-780,1560,1560,'#1b414b')
  rect(-356,-355,710,710,'#273540')
  for(let z of streets){
   rect(-331,z-9,662,18,'#57626a')
   rect(z-9,-331,18,662,'#57626a')
  }
  for(let x=-280;x<=280;x+=80)for(let z=-280;z<=280;z+=80){
    rect(x-25,z-25,50,50,'#15212b',2.2)
    rect(x-20,z-20,18,40,'#1e2c36');rect(x+1,z-20,19,19,'#1d2c35')
  }
  rect(-355,-355,2,710,'#6faca8')
  rect(-580,-111,222,5,'#93a4a5')
  c.restore()
  if(full){
   for(let [x,z,label] of [[-271,213,'棕榈海岸'],[-83,-249,'北屿湾'],[-137,-107,'日落广场'],[33,35,'云顶中心'],[250,-140,'东港区'],[35,247,'南城旧街']]){
    const [lx,ly]=loc(x,z)
    text(label,lx,ly,16,'#b2bec2',700,'center')
   }
  }
  const wp=g.goal
  if(full&&g.air){for(let o of g.skyway.points.slice(g.skyway.count))circle(...loc(o.x,o.z),9,gold,2)}
  if(wp&&dist(p,wp)>3.3){
    const coords=(g.air?[p,wp]:route(p,wp)).flatMap(q=>loc(q.x,q.z))
    c.lineJoin='round';c.lineCap='round'
    path(coords,'#0b131999',7);path(coords,g.tracked?aqua:gold,full?4.2:3.8)
  }
  for(const o of g.parked){
   if(o===g.player)continue
   const [x,y]=loc(o.p.x,o.p.z)
   if(o.kind==='heli'){
    circle(x,y,full?12:9,ink);circle(x,y,full?11:8,aqua,1.5);text('H',x,y+.6,full?15:11,aqua,900,'center','Arial')
   }else{
    rect(x-4,y-3,8,6,ice,1.2);rect(x-2,y-2,4,4,ink)
   }
  }
  for(let o of g.cops)if(o.active){const [x,y]=loc(o.p.x,o.p.z);circle(x,y,5,sin(g.time*13)>0?red:'#369cff')}
  for(let o of g.rivals)if(o.root.visible){const [x,y]=loc(o.p.x,o.p.z);circle(x,y,4.8,red)}
  if(wp&&dist(wp,p)>3.5)diamond(...loc(wp.x,wp.z),10,g.tracked?aqua:gold)
  const [x,y]=loc(p.x,p.z);c.save();c.translate(x,y);c.rotate(a-g.player.a)
  path([0,-13,10,10,0,6,-10,10],ink);path([0,-10,7.2,7,0,4,-7.2,7],'#fff')
  c.restore();c.restore()
  if(!full){
   const x=cx+sin(a)*85,y=cy-cos(a)*85
   circle(x,y,10,ink);text('N',x,y+.4,13,ice,900,'center','Arial')
  }
 }
 draw(){
  const g=this.g,c=this.c,canvas=this.canvas,{text,rect,path,circle,grad,key,diamond,star}=ui(c)
  const scale=this.scale=clamp(min(innerHeight/880,innerWidth/1480),.52,1.5)
  const k=scale*canvas.width/innerWidth,w=canvas.width/k,h=canvas.height/k
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,w,h)
  this.boxes=[];this.mapBox=null
  const p=g.p,v=Math.abs(g.player.speed),isCar=g.driving,air=g.air,wp=g.goal,stage=g.stage
  const pad=34,x=pad,y=30,right=w-pad
  const task=air?'天际航线　'+g.skyway.count+' / 6':g.free?'自由漫游':stage===7?'委托完成':'落日急件'
  const labels=['驾驶红色跑车','前往海岸取件点','撞开沿海路障','前方路口右转','抵达日落广场',isCar?'停车，下车迎战':'击退拦截者　'+g.rivals.filter(o=>o.life===0).length+' / 3',isCar?'将急件送到东门':'重新上车，交付急件','自由探索　G 再来一次']
  if(g.mirror&&g.mirrorRect){
    const [px,py,pw,ph]=g.mirrorRect.map(v=>v/scale)
    c.strokeStyle='#0a1620';c.lineWidth=5;c.lineJoin='round';c.strokeRect(px-1,py-1,pw+2,ph+2)
    rect(px+1,py+1,50,17,'#0a1620cc')
    text('后视',px+26,py+9,11,'#ffefb9',750,'center')
  }
  if(g.red){
    const rim=c.createRadialGradient(w/2,h/2,h*.26,w/2,h/2,w*.56);rim.addColorStop(0,'#ff000000');rim.addColorStop(1,'rgba(255,34,18,'+g.red*2+')');rect(0,0,w,h,rim)
  }
  rect(0,h-194,w,194,grad(0,h-194,0,194,'#0c182200','#08131d7d'))
  // Logotype and current objective
  c.save()
  path([x-2,y,x+271,y,x+261,y+54,x-2,y+54],'#0c1925ef')
  stamp(c,x+11,y+8,1.03)
  text('落日飞驰',x+173,y+28,16,'#fff3d6',800)
  c.restore()
  const missionWidth=stage===5?282:260
  rect(x-2,y+64,missionWidth,73,grad(x,y,missionWidth,0,'#081621ee','#0a1726bd'),3)
  rect(x-2,y+64,4,73,g.tracked?aqua:gold)
  text(g.tracked?'地图导航':task,x+15,y+84,14,g.tracked?aqua:gold,750)
  if(stage>0&&!g.free&&!air)text(timer(stage===7?g.finishTime:g.elapsed),x+missionWidth-16,y+84,17,ice,650,'right','Barlow')
  text(g.tracked?'前往自定标记':air?(wp?'穿越光圈　高度 '+round(wp.y)+' m':'航线完成，自由飞行'):g.free?'探索街区与停机坪':labels[stage],x+15,y+114,18)
  if(wp&&dist(wp,p)>5&&stage!==5&&!air)text(round(dist(p,wp))+' m',x+missionWidth-16,y+115,17,dim,700,'right','Barlow')
  // District name, time and pursuit
  const hr=18*60+17+Math.floor(g.time/65)
  const clock=str(Math.floor(hr/60)%24)+':'+str(hr%60)
  rect(right-215,y,215,42,'#0b1924dc',3)
  circle(right-194,y+21,6.4,orange,2);circle(right-194,y+21,2,orange)
  text(g.district,right-177,y+21.5,17,ice)
  text(clock,right-13,y+21,23,gold,750,'right','Barlow')
  if(g.stars){
    rect(right-215,y+48,215,42,'#09131fe3',3)
    rect(right-215,y+48,4,42,sin(g.time*13)>0?red:'#3d9bff')
    text('追缉',right-193,y+69,16,ice)
    for(let j=0;j<3;j++)star(right-111+39*j,y+69,15,j<g.stars?gold:'#536271')
  }
  const mapY=h-154,mapX=133
  this.map(mapX,mapY,.88,false)
  this.boxes.push([mapX-94,mapY-94,188,188,'KeyM'])
  rect(44,h-43,179,13,'#07151ff0',5)
  rect(47,h-40,173*g.hp/100,7,g.hp>30?aqua:red,3)
  if(g.hp<100)text(Math.ceil(g.hp),237,h-36,19,ice,700,'left','Barlow')
  if(isCar){
   const speed=round(v*3.6),gear=g.player.speed<-.2?'R':v<.5?'N':min(6,1+Math.floor(v/7))
   c.save();c.translate(right,h-48)
   rect(-285,-111,310,136,grad(-285,0,295,0,'#0d172100','#0b151bab'),6)
   text(vehicleNames[g.player.kind],0,-91,16,ice,700,'right')
   c.save();c.transform(1,0,-.13,1,0,0)
   text(String(speed).padStart(3,'0'),-79,-47,86,ice,800,'right','Barlow')
   c.restore()
   text('KM/H',0,-32,24,ice,700,'right','Barlow')
   text(air?round(p.y)+' M':String(gear),0,-63,air?23:30,gold,700,'right','Barlow')
   for(let i=0;i<27;i++)rect(-215+i*8,1,6,8,air?(i<27*p.y/226?gold:'#8d999e'):i<27*g.boost?aqua:'#546375',1)
   c.restore()
  }
  if(!isCar&&g.nearest&&!g.target){
   const o=g.nearest,q=o.p.clone();q.y+=o.kind==='heli'?2.3:1.69;q.project(g.cam)
   let tx=clamp((q.x+1)*w*.5,155,w-161),ty=clamp((1-q.y)*h*.5,190,h-190)
   if(q.z>1||q.z<0||abs(q.x)>1){tx=w*.5;ty=h*.72}
   const title=vehicleNames[o.kind],t=o.kind==='heli'?'登机':'上车'
   const x0=tx-97,y0=ty-24
   c.save();c.shadowColor='#15212e88';c.shadowBlur=14
   rect(x0,y0,194,48,'#0a1722ed',5);c.restore()
   rect(x0+9,y0+8,34,32,gold,4)
   text('F',x0+26,y0+25,21,ink,900,'center','Arial')
   text(t,x0+54,ty+1,17,ice)
   text(title,x0+182,ty+1,15,'#c8d4d9',650,'right')
   path([tx-6,ty+30,tx+6,ty+30,tx,ty+37],gold)
   this.boxes.push([x0,y0,194,48,'KeyF'])
  }
  if(wp&&(wp!==g.sport.p||!g.nearest)&&(!g.target||air)&&dist(wp,p)>6){
   const q=wp.clone();q.y+=air&&!g.tracked?10:3.22;q.project(g.cam)
   const behind=q.z>1,tx=behind?(angle(yaw(p,wp)-g.cameraYaw)>0?64:w-64):clamp((q.x+1)*w*.5,64,w-64)
   const ty=behind?h*.46:clamp((1-q.y)*h*.5-30,190,h*.57)
   const color=g.tracked?aqua:gold
   diamond(tx,ty,16,color)
   rect(tx-34,ty-51,68,29,ink,5)
   text(round(dist(p,wp))+' m',tx,ty-36,18,color,700,'center','Barlow')
   if(!behind&&abs(q.x)<1)path([tx,ty+18,tx,ty+47],color,2)
   else path([tx,ty-4,tx+(tx<100?-25:25),ty,tx,ty+4],color)
  }
  if((g.target||g.gun>0)&&!air){
   for(const o of g.rivals){
    if(!o.root.visible)continue
    let q=o.p.clone();q.y+=2.32;q.project(g.cam)
    if(q.z>1||q.z<0||abs(q.x)>1)continue
    const x=(q.x+1)*w/2,y=(1-q.y)*h/2
    rect(x-21,y-4,42,7,ink)
    for(let i=0;i<o.life;i++)rect(x-20+i*13.8,y-3,12,5,red)
    path([x-5,y+8,x+5,y+8,x,y+14],red)
   }
   if(!isCar){for(let i=0;i<4;i++){
    const a=i*PI/2+(g.hit?PI/4:0)
    path([w/2+cos(a)*6,h/2+sin(a)*6,w/2+cos(a)*14,h/2+sin(a)*14],g.hit?red:ice,2)
   }}
  }
  if(g.msgTime>0){
    const t=g.msg,y=h-124
    const width=t.length*17+55
    c.save();c.globalAlpha=clamp(g.msgTime*4,0,1)
    rect((w-width)/2,y-22,width,44,'#091522e6',4);text(t,w/2,y,17,gold,700,'center')
    c.restore()
  }
  const help=air?[['WASD','飞行'],['空格','升高'],['C','下降'],['F','离开']]:isCar?[['WASD','驾驶'],['Shift','加速'],['空格','刹车'],['F','下车']]:[['WASD','移动'],['Shift','奔跑'],['右键','转动视角'],['J','射击']]
  help.push(['M','地图'],['P','暂停'])
  let len=0
  const widths=help.map(([s,l])=>max(24,s.length*9+15)+l.length*15+30)
  len=widths.reduce((a,b)=>a+b,0)
  let start=isCar?(w-len)/2:w-pad-len+16
  rect(start-12,h-65,len+4,42,'#08141ec7',4)
  for(let i=0;i<help.length;i++){
   const [s,l]=help[i];let kw=key(s,start,h-44,ice)
   text(l,start+kw,h-43,14.5,ice)
   if(i>=4)this.boxes.push([start,h-65,widths[i],42,i===4?'KeyM':'KeyP'])
   start+=widths[i]
  }
  if(g.state!=='play')this.panel(w,h)
 }

 panel(w,h){
  this.boxes=[]
  const g=this.g,c=this.c,{text,rect,key,grad,diamond}=ui(c)
  rect(0,0,w,h,'#07121bee')
  const cx=w/2,cy=h/2
  if(g.state==='map'){
   const size=min(h*.83,w*.57),s=size/720,x=cx+size*.5-70
   this.mapBox={cx:cx-126,cy,s};this.map(cx-126,cy,s,true)
   stamp(c,x,cy-177,1.12)
   text('洛汐市',x,cy-94,39)
   text('左键设路标，右键清除',x,cy-41,16,dim)
   diamond(x+10,cy+11,11,gold);text(g.air?'下个光圈':'委托目的地',x+33,cy+11,16)
   key('H',x,cy+57,aqua);text('停机坪',x+33,cy+57,16)
   rect(x+3,cy+94,15,10,ice);text('停放的车辆',x+33,cy+99,16)
   key('M',x,cy+165,gold);text('返回街区',x+33,cy+165,18)
   this.boxes.push([x-12,cy+137,174,55,'KeyM']);return
  }
  if(g.state==='fail'){
   text('任务中断',cx,cy-67,58,ice,850,'center')
   text('本次用时  '+timer(g.elapsed)+'     /     撞碎物件  '+g.fx.broken,cx,cy+1,20,dim,600,'center')
   rect(cx-126,cy+66,252,57,gold,4);text('R　重新开始',cx,cy+95,21,ink,800,'center')
   this.boxes.push([cx-126,cy+66,252,57,'KeyR']);return
  }
  const x=cx-404,y=cy-282
  rect(x-36,y-36,880,636,'#101e2bee',9)
  stamp(c,x,y,1.14)
  text('落日飞驰',x+184,y+23,20)
  text('已暂停',x+808,y+22,18,dim,600,'right')
  rect(x,y+69,808,1,'#556573')
  text(g.free?'自由漫游':g.stage===7?'急件已送达':'落日急件',x,y+111,32,gold)
  text(g.stage===7?'最佳用时  '+timer(g.best):'洛汐市  /  '+g.district,x+808,y+111,18,ice,700,'right')
  const sets=[[['WASD','步行、驾驶或飞行'],['F','上下载具'],['Shift','奔跑或加速'],['空格','跳跃、刹车或升空'],['C','直升机下降'],['J','街头交火，也可按鼠标左键'],['右键','拖动视角，也可用 Q / E'],['B','驾车时回望后方']],
   [['M','城市地图与导航'],['G',g.stage===7?'重新接受委托':g.free?'继续委托':'切换至自由漫游'],['R','返回安全位置'],['V','切换镜头距离'],['N',g.muted?'打开声音':'静音'],['T',g.audio.mixMusic?'关闭电台':'打开电台'],['L',g.quality===1?'切换至流畅画质':'切换至精细画质'],['X','切换全屏']]]
  sets.forEach((items,k)=>items.forEach(([n,s],i)=>{
   const xx=x+436*k,yy=y+173+i*39
   key(n,xx,yy,'#d5e0df');text(s,xx+75,yy+.5,16,ice,550)
   if(k===1)this.boxes.push([xx,yy-17,338,34,'Key'+n])
  }))
  rect(x,y+502,204,49,gold,4);text('P　继续游戏',x+102,y+527,18,ink,800,'center')
  this.boxes.push([x,y+502,204,49,'KeyP'])
  text('已撞碎物件  '+g.fx.broken+'     /     任务时间  '+timer(g.elapsed),x+808,y+528,16,dim,600,'right')
 }
}
