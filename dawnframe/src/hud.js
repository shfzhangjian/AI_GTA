import * as T from 'three'
import {pad} from './campaign.js'
import {forms} from './battle.js'
import {clock} from './screens.js'
const {sin,cos,abs,min,max,hypot,atan2,PI}=Math,clamp=T.MathUtils.clamp
const cyan='#5bf6ff',white='#fff',red='#ff5060',orange='#ff9a21',ink='#081c32ed',pale='#cce4f5'
const objectives={clear:'清除守卫',destroy:'摧毁抽能塔',race:'激活航标',hold:'坚守阵地',boss:'击败首领'}
export function drawHUD(ctx,b,touch,W,H){
  const portrait=H>W
  const u=clamp(min(W/1240,H/740),.66,2)
  const w=W/u,h=H/u,m=b.m,hx=w*.5,hy=h*.5
  ctx.clearRect(0,0,W,H);ctx.save();ctx.scale(u,u)
  function text(t,x,y,size=15,c=white,align='left',shadow=false){
    ctx.font='800 '+size+'px Ox,Pilot,"PingFang SC",sans-serif'
    ctx.fillStyle=c;ctx.textAlign=align;ctx.textBaseline='middle'
    if(shadow){ctx.strokeStyle='#081826c9';ctx.lineWidth=3.4;ctx.strokeText(t,x,y)}
    ctx.fillText(t,x,y)
  }
  function poly(points,c,outline=false,width=2){
    ctx.beginPath()
    for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
    if(outline){ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke()}
    else{ctx.closePath();ctx.fillStyle=c;ctx.fill()}
  }
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function panel(x,y,width,height,c=ink){poly([x,y,x+width,y,x+width,y+height-9,x+width-9,y+height,x,y+height],c)}
  function circle(x,y,r,c,fill=false,l=2){
    ctx.beginPath();ctx.arc(x,y,r,0,PI*2)
    if(fill){ctx.fillStyle=c;ctx.fill()}else{ctx.lineWidth=l;ctx.strokeStyle=c;ctx.stroke()}
  }
  function bar(x,y,width,height,k,color,bg='#345169',n=1){
    rect(x,y,width,height,bg);rect(x,y,width*max(0,min(1,k)),height,color)
    for(let i=1;i<n;i++)rect(x+width*i/n,y,1.5,height,ink)
  }
  function at(p,height=0){
    const q=p.clone();q.y+=height;q.project(b.camera)
    return [hx*(1+q.x),hy*(1-q.y),q.z>1||q.z<-1]
  }
  function diamond(x,y,size,c){
    const pts=[x,y-size,x+size,y,x,y+size,x-size,y,x,y-size]
    poly(pts,'#05172fbc',true,5);poly(pts,c,true,2.4)
    rect(x-2,y-2,4,4,c)
  }
  function screenMarker(g,dy,color,label){
    if(!g)return
    let [x,y,behind]=at(g.p,dy)
    const d=Math.round(hypot(g.p.x-b.p.x,g.p.z-b.p.z))
    if(behind||x<42||x>w-42||y<26||y>h-52){
      const a=atan2(g.p.x-b.p.x,b.p.z-g.p.z)-b.viewYaw
      const dir=atan2(-cos(a),sin(a))
      x=hx+cos(dir)*(hx-80);y=hy+sin(dir)*(hy-115)
      ctx.save();ctx.translate(x,y);ctx.rotate(dir)
      poly([-8,-10,10,0,-8,10,-4,0],color);ctx.restore()
      text(d+'m',x,y+23,15,white,'center',true)
    }else{
      diamond(x,y,9,color)
      text((label?label+'  ':'')+d+'m',x,y-23,15,color,'center',true)
    }
  }
  if(b.flash>0){
    const grad=ctx.createRadialGradient(hx,hy,h*.28,hx,hy,max(hx,hy)*1.21)
    grad.addColorStop(0,'#ff000000');grad.addColorStop(1,'rgba(255,30,15,'+(b.flash*2)+')')
    rect(0,0,w,h,grad)
  }
  const goal=b.currentGoal()
  for(let f of b.foes){
    let [x,y,behind]=at(f.p,f.height+.56)
    if(f.tower&&goal!==f&&!behind)diamond(x,y-13,6,red)
    if(!behind&&x>0&&x<w&&y>0&&y<h&&!f.boss){
      let size=f.tower?72:f===b.target?61:43
      bar(x-size/2-2,y-2,size+4,8,1,ink)
      bar(x-size/2,y,size,4,f.hp/f.max,red,'#653544')
    }
  }
  for(const it of b.items){
    let [x,y,behind]=at(it.p,2.98)
    if(behind)continue
    const heal=it.kind==='repair',c=heal?'#57ff90':'#73f7ff'
    circle(x,y,9,ink,true)
    if(heal){rect(x-5,y-1.6,10,3.2,c);rect(x-1.6,y-5,3.2,10,c)}
    else poly([x+2,y-6,x-5,y+1,x,y+1,x-2,y+6,x+5,y-1,x+1,y-1],c)
  }
  if(m.type==='race'&&!b.ambush)screenMarker(goal,7.3,cyan,forms[goal?.form])
  else if(m.type==='destroy')screenMarker(goal,8,orange,'抽能塔')
  else if(goal){
    let [x,y,behind]=at(goal.p,2)
    if(behind||x<12||x>w-12||y<12||y>h-12)screenMarker(goal,2,red)
  }
  if(b.target&&!b.target.dead){
    const [x,y,behind]=at(b.center(b.target))
    if(!behind){
      const r=19
      for(let i of [-1,1])for(let j of [-1,1])poly([x+i*(r-6),y+j*r,x+i*r,y+j*r,x+i*r,y+j*(r-6)],cyan,true,2.5)
    }
  }
  for(const n of b.numbers){
    const [x,y,behind]=at(n.p)
    if(behind)continue
    ctx.globalAlpha=min(1,n.t*5)
    text(n.value,x+n.offset,y-48+(n.t-.4)*115,n.value>50?24:15,n.value>50?'#ffda42':white,'center',true)
    ctx.globalAlpha=1
  }
  for(let i=0;i<4;i++){
    const a=i*PI*.5,x=cos(a),y=sin(a)
    const pts=[hx+x*7,hy+y*7,hx+x*15,hy+y*15]
    poly(pts,'#0b2134',true,4);poly(pts,b.target?cyan:white,true,2)
    if(b.hit>0){
      let f=a+PI*.25
      poly([hx+11*cos(f),hy+11*sin(f),hx+20*cos(f),hy+20*sin(f)],'#ffda61',true,3)
    }
  }
  circle(hx,hy,2,white,true)
  const x=22,y=22
  panel(x,y,portrait?234:276,78);rect(x,y,4,78,orange)
  text(pad(m.index+1),x+17,y+24,23,orange)
  text(m.name,x+56,y+24,19)
  text(clock(b.time),x+(portrait?220:260),y+24,16,pale,'right')
  const desc=b.ambush?'清除拦截队':m.type==='race'?forms[goal?.form]+'航标':m.type==='boss'?'击败'+m.title:objectives[m.type]
  text(desc,x+17,y+56,16,pale)
  text(b.ambush?(b.ambush-b.foes.length)+' / '+b.ambush:m.type==='boss'?'首领':m.type==='hold'?Math.ceil(max(0,m.count-b.time))+' s':b.done+' / '+m.count,x+(portrait?220:260),y+56,18,cyan,'right')
  if(b.boss&&!b.boss.dead){
    const f=b.boss,B=portrait?244:min(392,w*.34),Y=portrait?124:23
    panel(hx-B/2,Y,B,47)
    text(m.title+(f.guard>0?'　护盾':''),hx-B/2+13,Y+16,15)
    text('阶段 0'+(f.phase+1),hx+B/2-13,Y+16,14,'#ffacbc','right')
    bar(hx-B/2+13,Y+30,B-26,8,f.hp/f.max,f.guard>0?'#ff8ce6':red,'#503446',m.index===11?3:2)
  }
  // Heading-up radar
  const rad=portrait?54:66,cx=w-rad-24,cy=rad+83
  ctx.save()
  circle(cx,cy,rad,ink,true);circle(cx,cy,rad,'#d5f8ffad',false,1.6)
  circle(cx,cy,rad*.55,'#5887a051',false,1)
  rect(cx-rad,cy,rad*2,1,'#61849a55');rect(cx,cy-rad,1,rad*2,'#61849a55')
  const dot=(p,c,size,diamond=false)=>{
    let dx=p.x-b.p.x,dz=p.z-b.p.z,scale=rad/max(50,hypot(dx,dz)+5)
    let X=cx+(dx*cos(b.yaw)+dz*sin(b.yaw))*scale,Y=cy+(dz*cos(b.yaw)-dx*sin(b.yaw))*scale
    if(diamond)poly([X,Y-size,X+size,Y,X,Y+size,X-size,Y],c)
    else circle(X,Y,size,c,true)
  }
  for(let it of b.items)dot(it.p,it.kind==='repair'?'#43ff83':'#73c5ff',2.3)
  for(let f of b.foes)dot(f.p,f.tower?orange:red,f.tower||f.boss?5:3.1,f.tower)
  if(b.gates.length&&!b.ambush&&goal)dot(goal.p,cyan,6,true)
  poly([cx,cy-8,cx+6,cy+6,cx,cy+3,cx-6,cy+6],white)
  ctx.restore()
  if(b.chain>0&&b.combo>1)text(b.combo+' 连击',x+9,y+(touch?176:107),24,'#ffdf55','left',true)
  const sy=touch?113:h-119,pw=touch?220:274
  panel(x,sy,pw,touch?61:96)
  text(forms[b.form]+(b.guide?' · 航标辅助':b.form===1&&b.driveSpeed<-.1?' · 倒车':'形态'),x+14,sy+20,17,cyan)
  text(Math.round(b.hp)+' / 100',x+pw-14,sy+20,17,white,'right')
  bar(x+14,sy+35,pw-28,10,b.hp/100,b.hp<30?red:cyan,'#455b6a',10)
  if(!touch){
    text(b.form===2?'高度 '+b.p.y.toFixed(1)+' m':'速度 '+Math.round(b.speed*3.6)+' km/h',x+14,sy+69,14,pale)
    text(b.form===2?'R / C 升降':'F  变形',x+pw-14,sy+69,15,white,'right')
    const px=w-262,S=h-119
    panel(px,S,240,96)
    for(let i=0;i<2;i++){
      const v=i?b.charge/100:1-b.cool/1.85,yy=S+i*40
      text(i?'E　脉冲':'空格　冲刺',px+14,yy+20,15)
      text(v>=1?'就绪':i?Math.floor(v*100)+'%':b.cool.toFixed(1)+'s',px+224,yy+20,15,v>=1?cyan:pale,'right')
      bar(px+14,yy+34,210,6,v,i?orange:cyan)
    }
    if(!portrait&&w>960){
      panel(hx-190,h-53,380,33,'#081c32cc')
      text(b.form===1?'W 加速    S 刹车 / 倒车    A D 转向    Q '+(b.gates.length&&!b.ambush?'辅助过弯':'瞄准'):'1  机甲      2  战车      3  直升机      Q  转向目标',hx,h-36,14,white,'center')
    }
  }else{
    bar(x+14,sy+50,pw-28,4,b.charge/100,orange)
  }
  if(b.timeout>0&&b.notice){
    const t=touch?b.notice.replace('W 加速 · A/D 转向 · S 刹车倒车','左摇杆前推加速，左右转向，后拉刹车倒车').replace('按 F 变形','点击变形').replace(/按 [23] 切换/,'切换').replace('R 上升 · C 下降','左侧按键控制升降').replace('空格','冲刺').replace('按住鼠标左键或 J 连射，Q 转向最近的敌人。','左侧移动，右侧瞄准。按住射击，点击转向锁敌。').replace('按 Q','点击转向').replace('按 E','点击脉冲'):b.notice
    const y=portrait?h*.29:b.boss?101:58
    const size=min(16,(w-60)/t.length)
    ctx.font='800 '+size+'px Ox,Pilot,sans-serif'
    const width=ctx.measureText(t).width+36
    const Y=!portrait&&hx-width/2<310?139:y
    ctx.globalAlpha=clamp(b.timeout*3,0,1)
    panel(hx-width*.5,Y-17,width,34,'#041931d9')
    text(t,hx,Y+1,size,white,'center');ctx.globalAlpha=1
  }
  if(b.phase<1){
    const y=hy+62
    panel(hx-71,y,142,34)
    text('变形  /  '+forms[b.form],hx,y+15,14,white,'center')
    bar(hx-62,y+28,124,3,b.phase,cyan)
  }
  if(b.danger.length&&b.danger.some(s=>hypot(b.p.x-s.p.x,b.p.z-s.p.z)<s.r)){
    text('冲击预警   ·   立即闪避',hx,hy-75,20,'#ff806a','center',true)
  }
  ctx.restore()
}
