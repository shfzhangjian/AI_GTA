import {Vector3 as V} from 'three'
import {clamp,forward,gate,targetOf,PI,TAU} from './flight.js'
const white='#fffef7',muted='#c5d5de',gold='#ffc854',navy='#0a1e2bd9',cyan='#82f7e9',red='#ff6850'
const face='"Microsoft YaHei UI","Microsoft YaHei",sans-serif',mono='Plex,'+face
export const duration=t=>Math.floor(t/60).toString().padStart(2,'0')+':'+Math.floor(t%60).toString().padStart(2,'0')
export function makeHUD(canvas){
  const c=canvas.getContext('2d')
  let w,h,scale
  function resize(){
    const dpr=Math.min(2,devicePixelRatio)
    canvas.width=Math.ceil(innerWidth*dpr);canvas.height=Math.ceil(innerHeight*dpr)
    scale=clamp(Math.min(innerWidth/1320,innerHeight/760),.72,1.75)
    w=innerWidth/scale;h=innerHeight/scale
    c.setTransform(dpr*scale,0,0,dpr*scale,0,0)
  }
  resize()
  function txt(text,x,y,size,color=white,align='center',font=face,weight=600){
    c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y)
  }
  function box(x,y,a,b,color,r=0){
    c.beginPath();c.roundRect(x,y,a,b,r);c.fillStyle=color;c.fill()
  }
  function line(x0,y0,x1,y1,color,width=1){
    c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  function arc(x,y,r,color,width=1,a=0,b=TAU){
    c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function triangle(x,y,angle,size,col){
    c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=col
    c.beginPath();c.moveTo(0,-size);c.lineTo(size*.73,size*.66);c.lineTo(0,size*.32);c.lineTo(-size*.73,size*.66);c.closePath();c.fill();c.restore()
  }
  function dial(x,y,v,unit,name,value,warning){
    const r=59
    c.save();c.translate(x,y)
    const col=warning?red:gold
    const tint=c.createLinearGradient(0,-r,0,r)
    tint.addColorStop(0,'#1c303eda');tint.addColorStop(1,'#061624ed')
    c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=tint;c.fill()
    arc(0,0,r,'#dce9e768',1.4);arc(0,0,r-4,'#06121caa',3)
    const a=PI*.79,b=PI*1.42
    arc(0,0,49,'#adb8bf55',2,a,a+b)
    if(value>.001)arc(0,0,49,col,3,a,a+b*value)
    for(let i=0;i<=30;i++){
      const t=a+i*b/30,co=Math.cos(t),si=Math.sin(t),k=i%5?44:40
      line(k*co,k*si,49*co,49*si,i/30<value?col:muted,i%5?1:2)
    }
    txt(name,0,-23,12,muted)
    txt(v,0,-1,33,warning?red:white,'center','Barlow',800)
    txt(unit,0,21,12,col,'center',mono,500)
    c.restore()
  }
  function instruments(s,touch){
    if(touch||w<800){
      box(16,84,139,88,navy,4)
      for(const [j,v] of [Math.round(s.speed*3.6)+' km/h',Math.round(s.pos.y)+' m',Math.round(s.throttle*100)+'%'].entries()){
        txt(['空速','高度','油门'][j],25,100+j*26,13,muted,'left')
        txt(v,146,100+j*26,15,j===2?gold:white,'right',mono,500)
      }
      return
    }
    dial(93,h-100,Math.round(s.speed*3.6),'KM/H','空速',clamp(s.speed/156),s.stall>.1)
    dial(223,h-100,Math.round(s.pos.y),'M','海拔',clamp(s.pos.y/600),s.pos.y<26&&s.phase==='combat')
    const x=40,y=h-193
    box(x-6,y-14,250,29,navy,4)
    txt('油门',x+6,y,13,muted,'left')
    for(let j=0;j<25;j++)box(x+48+j*5.45,y-5,4,10,j/25<s.throttle?gold:'#6d808b66')
    txt(Math.round(100*s.throttle)+'%',x+230,y,14,white,'right',mono,500)
    box(294,h-143,63,83,navy,4)
    txt('起落架',325,h-125,12,muted)
    txt(s.gear>.96?'放下':s.gear<.04?'收起':'动作中',325,h-102,14,s.gear>.96?cyan:gold)
    txt((s.vs>0?'+':'')+Math.round(s.vs)+'m/s',325,h-77,12,white,'center',mono,500)
  }
  function compass(s){
    c.save();c.translate(w/2,35)
    const deg=(s.yaw*180/PI+360)%360
    const width=178
    const fade=c.createLinearGradient(-width,0,width,0)
    fade.addColorStop(0,'#0b1b2800');fade.addColorStop(.19,'#0b1b28b5');fade.addColorStop(.81,'#0b1b28b5');fade.addColorStop(1,'#0b1b2800')
    box(-width,-19,width*2,44,fade)
    for(let j=Math.floor(deg/5)-7;j<=Math.ceil(deg/5)+7;j++){
      const d=(j*5+360)%360,x=(j*5-deg)*4.5
      c.globalAlpha=clamp((width-Math.abs(x))/45)
      if(Math.abs(x)<28)continue
      line(x,-15,x,d%15?-9:-5,white,d%15?1:1.6)
      if(!(d%15))txt(['N','E','S','W'][d/90]||d,x,10,12,white,'center',mono,500)
    }
    c.globalAlpha=1
    box(-26,-11,52,28,'#0b1823',3)
    txt(String(Math.round(deg)%360).padStart(3,'0')+'°',0,3,16,gold,'center',mono,500)
    triangle(0,-16,PI,5,gold);c.restore()
  }
  function plot(s,touch){
    if(touch||w<800)return
    const x=w-112,y=h-117,r=76
    c.save();c.translate(x,y)
    c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle='#051d2bbb';c.fill()
    arc(0,0,r,'#e4ffff9b',1.4);arc(0,0,r*.5,'#b5ced549')
    line(0,-r,0,r,'#c7dee455');line(-r,0,r,0,'#c7dee455')
    line(0,0,-.53*r,-.82*r,'#e0fbff38');line(0,0,.53*r,-.82*r,'#e0fbff38')
    for(let i=0;i<36;i++){
      const a=i*TAU/36
      line(Math.sin(a)*(r-4),-Math.cos(a)*(r-4),Math.sin(a)*r,-Math.cos(a)*r,'#d1e6e389')
    }
    triangle(0,0,0,8,white)
    for(const e of [...s.enemies,{pos:new V(0,17,0),id:-1,health:1}]){
      if(e.health<=0)continue
      const d=e.pos.clone().sub(s.pos)
      const a=Math.atan2(d.x,-d.z)-s.yaw,dist=clamp(Math.hypot(d.x,d.z)*r/1500,10,r-5)
      const px=Math.sin(a)*dist,py=-Math.cos(a)*dist
      if(e.id<0)box(px-3,py-5,6,10,cyan,1)
      else{
        box(px-3,py-3,7,7,red,4)
        if(e.id===s.target)arc(px,py,7,gold,1.5)
      }
    }
    txt('1.5 KM',0,54,10,muted,'center',mono,500)
    c.restore()
  }
  function position(v,camera){
    const q=v.clone().applyMatrix4(camera.matrixWorldInverse)
    const behind=q.z>=0
    const n=q.applyMatrix4(camera.projectionMatrix)
    return [(1+(behind?-n.x:n.x))*w*.5,(1-(behind?-n.y:n.y))*h*.5,behind]
  }
  function mark(pos,camera,selected,color,label,health=0){
    const [x,y,behind]=position(pos,camera)
    const dx=x-w*.5,dy=y-h*.5
    if(behind||x<49||x>w-49||y<89||y>h-84){
      if(!selected)return
      const a=Math.atan2(dx,-dy),xx=w/2+Math.sin(a)*w*.35,yy=h/2-Math.cos(a)*h*.305
      triangle(xx,yy,a,16,color);txt(label,xx,yy+27,15,white,'center',mono,500);return
    }
    const d=selected?22:14
    if(health){
      c.beginPath()
      c.moveTo(x,y-d);c.lineTo(x+d,y);c.lineTo(x,y+d);c.lineTo(x-d,y);c.closePath()
      c.strokeStyle=color;c.lineWidth=selected?2.4:1.6;c.stroke()
      if(selected){
        for(const dir of [-1,1])line(x+dir*27,y,x+dir*36,y,color,2)
        box(x-21,y-d-9,42,3,'#0a1e2b96');box(x-21,y-d-9,42*health/100,3,red)
      }
    }
    txt(label,x,y+d+15,selected?16:13,selected?white:color,'center',mono,500)
  }
  function guidance(s,ui,cam){
    c.save();c.shadowBlur=4;c.shadowColor='#071a2e';c.shadowOffsetY=1
    const target=targetOf(s)
    if(s.phase==='combat'){
      for(const e of s.enemies)if(e.health>0)mark(e.pos,cam,e===target,e===target?gold:red,Math.round(e.dist)+' m',e.health)
      if(!ui.rear){
        const dir=forward(s.yaw,s.pitch)
        const [x,y]=position(s.pos.clone().addScaledVector(dir,520),cam)
        const col=s.hit>0?gold:white
        arc(x,y,15,col,1.6)
        box(x-1.6,y-1.6,3.2,3.2,col)
        for(let j=0;j<4;j++){
          const a=j*PI*.5,co=Math.cos(a),si=Math.sin(a)
          line(x+co*11,y+si*11,x+co*24,y+si*24,col,1.6)
          if(s.hit>0){
            const b=a+PI*.25
            line(x+Math.cos(b)*17,y+Math.sin(b)*17,x+Math.cos(b)*27,y+Math.sin(b)*27,gold,3)
          }
        }
        if(s.heat>.01){
          arc(x,y,31,'#14263488',4,PI*.2,PI*.8)
          arc(x,y,31,s.locked?red:gold,4,PI*.2,PI*(.2+.6*s.heat))
        }
        if(s.locked)txt('冷却中',x,y+48,14,red)
        else if(target&&target.dist<=520&&s.pos.clone().sub(target.pos).normalize().dot(dir)<-.991)txt('开火',x,y+59,13,gold)
      }
    }
    if(s.phase==='return'){
      const g=gate(s)
      mark(g,cam,true,cyan,'返舰 '+Math.round(s.pos.distanceTo(g))+' m')
    }
    if(s.kill&&s.time-s.lastKillTime<2){
      txt('击落  +'+s.combo*500,w/2,h*.29,24,gold)
    }
    c.restore()
  }
  function hint(s,touch){
    const deck=s.phase==='deck',back=s.phase==='return'
    if(s.warning)return [s.warning,red]
    if(s.phase==='brake')return ['已接舰  ·  减速中',cyan]
    if(deck){
      if(s.throttle<.98)return [touch?'按住油门＋加速至全油门':'按住  W  加至全油门',gold]
      if(s.assist)return ['保持航向  ·  辅助起飞中',white]
      return [s.speed<32?'保持航向，准备抬头':touch?'上推摇杆抬头':'按住  ↑  抬头离舰',gold]
    }
    if(back){
      if(s.auto)return ['辅助返舰中  ·  '+['进入航线','对正甲板','下降','接舰'][s.returnStage],cyan]
      return [touch?'按住跟随辅助返舰':'穿过引导圈返舰   /   长按 F 辅助接舰',cyan]
    }
    if(s.phase==='combat'){
      if(s.auto)return [touch?'跟随中    ·    按住开火':targetOf(s)?.dist>520?'跟随中    /    接近目标    ·    Tab  切换':'跟随中    /    空格  开火    ·    Tab  切换目标',gold]
      if(touch)return ['按住跟随调整航向，开火拦截',gold]
      if(s.air<18||s.shots===0)return ['长按 F 跟随目标    ·    空格 开火    ·    Tab 切换',white]
    }
    return null
  }
  function draw(s,ui,camera){
    c.clearRect(0,0,w+1,h+1)
    if(ui.page!=='play'||s.phase==='lost'||!ui.hud)return
    const touch=ui.touch,compact=w<880||touch,deck=s.phase==='deck',back=['return','brake','landed'].includes(s.phase)
    if(s.hurt>0&&ui.motion){
      const g=c.createRadialGradient(w/2,h/2,h*.34,w/2,h/2,Math.max(h,w)*.63)
      g.addColorStop(0,'#df512900');g.addColorStop(1,'rgba(225,62,28,'+s.hurt+')')
      box(0,0,w,h,g)
    }
    if(!compact)compass(s)
    const x=compact?16:w*.026,y=compact?18:h*.032
    const bw=compact?193:259
    const bg=c.createLinearGradient(x,0,x+bw,0)
    bg.addColorStop(0,'#061827e6');bg.addColorStop(1,'#112633a6')
    box(x,y,bw,compact?59:73,bg,3);box(x,y,3,compact?59:73,gold)
    txt((deck?'01   /   甲板起飞':back?'03   /   返舰着陆':'02   /   舰队防空'),x+16,y+19,compact?14:16,gold,'left')
    txt(deck?'驾驶野猫离开甲板':back?'返回  CV–8  号航母':(s.wave>1?'第 '+s.wave+' 批   ':'拦截敌机    ')+(s.kill-(s.wave-1)*3)+' / 3',x+16,y+(compact?41:48),compact?15:18,white,'left')
    if(!compact)txt(duration(s.time),x+bw-12,y+19,13,muted,'right',mono,500)
    if(!compact){
      const rx=w-w*.026-64
      box(rx-171,y,171,45,navy,3)
      txt('机体',rx-156,y+22,14,white,'left')
      for(let j=0;j<10;j++)box(rx-115+j*7,y+17,5,11,s.hull>j*10?s.hull>35?cyan:red:'#657279')
      txt(s.hull+'%',rx-10,y+22,13,white,'right',mono,500)
    }else txt(s.hull+'%',x+bw-10,y+18,13,cyan,'right',mono,500)
    instruments(s,touch);plot(s,touch);guidance(s,ui,camera)
    const notice=hint(s,touch)
    if(notice){
      const py=touch?h-173:ui.view===1?(compact?52:88):h-54
      const font=compact?15:16
      c.font='600 '+font+'px '+face
      const a=c.measureText(notice[0]).width+42
      box((w-a)/2,py-19,a,39,navy,4);txt(notice[0],w/2,py,font,notice[1])
    }
    if(s.hintTime>0&&!compact){
      const len=s.hint.length*16+52
      const py=ui.view===1?115:86;box((w-len)/2,py,len,35,navy,4)
      txt(s.hint,w/2,py+17,15,white)
    }
    if(deck&&!compact&&ui.view!==1) {
      const ys=h-108
      box(w/2-110,ys-18,220,33,'#0b1a259c',4)
      txt('C  切换视角      H  隐藏仪表',w/2,ys,14,white)
    }
  }
  return {resize,draw}
}
