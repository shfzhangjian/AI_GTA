import {Vector3} from 'three'

const cyan='#63fcff',white='#f2fbff',orange='#ff642e',dark='rgba(2,12,20,.83)',silver='#b2cad5'
const {sin,cos,PI,min,max,round,atan2}=Math
const pad=x=>String(Math.floor(x)).padStart(2,'0')
export const timecode=t=>pad(t/60)+':'+pad(t%60)
export function createHud(canvas){
  const c=canvas.getContext('2d')
  let w,h,dpr,scale
  const tmp=new Vector3()
  function resize(width,height){
    dpr=min(2,window.devicePixelRatio||1)
    canvas.width=width*dpr;canvas.height=height*dpr
    scale=max(.65,min(width/1220,height/710,1.5))
    w=width/scale;h=height/scale
    c.setTransform(scale*dpr,0,0,scale*dpr,0,0)
  }
  function txt(msg,x,y,size,col=white,align='left',type='Oxanium',weight=700){
    c.font=weight+' '+size+'px '+type+',"PingFang SC","Microsoft YaHei",sans-serif'
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(msg,x,y)
  }
  function line(x,y,x2,y2,color,width=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function rect(x,y,width,height,col){
    c.fillStyle=col;c.fillRect(x,y,width,height)
  }
  function arc(x,y,r,f,col,width,a=-PI/2){
    c.beginPath();c.arc(x,y,r,a,a+PI*2*f);c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  function bar(x,y,width,height,f,col,steps=1){
    c.save();c.translate(x,y);c.transform(1,0,-.24,1,0,0)
    rect(-2,-2,width+4,height+4,'#03131df0')
    rect(0,0,width,height,'#345061')
    rect(0,0,width*Math.max(0,f),height,col)
    for(let j=1;j<steps;j++)rect(width/steps*j-1,0,2,height,'#0b1721cc')
    c.restore()
  }
  function project(pos,camera,add=0){
    tmp.copy(pos);tmp.y+=add;tmp.project(camera)
    if(tmp.z<0||tmp.z>1||Math.abs(tmp.x)>1||Math.abs(tmp.y)>1)return null
    return [(1+tmp.x)*w/2,(1-tmp.y)*h/2]
  }
  function backdrop(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,'rgba(0,4,13,0)')
    rect(x-r,y-r,r*2,r*2,g)
  }
  function draw(s){
    const a=s.player,cam=s.camera,mobile=s.input.touch,compact=w<920,
      cx=w/2,cy=h/2,margin=compact?22:36,bot=h-(mobile?22:38)
    c.clearRect(0,0,w,h)
    const shade=c.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#020d1ac9');shade.addColorStop(.19,'#03112400')
    shade.addColorStop(.72,'#030c1600');shade.addColorStop(1,'#010916c9')
    rect(0,0,w,h,shade)
    if(a.boost||s.hurt||a.dash||a.hp<=25){
      const bg=c.createRadialGradient(cx,cy,h*.25,cx,cy,Math.hypot(cx,cy))
      bg.addColorStop(0,'rgba(0,0,0,0)')
      bg.addColorStop(1,s.hurt?'rgba(255,46,14,'+min(.85,s.hurt*2.6)+')':a.boost||a.dash?'#00ebff66':'#fa1d1255')
      rect(0,0,w,h,bg)
    }
    if(a.dash){
      c.save();c.translate(cx,cy)
      for(let i=0;i<67;i++){
        const x=cos(i*3.73),y=sin(i*3.73),t=.35+.54*(1+sin(i*2.12))*.5
        line(x*cx*t,y*cy*t,x*cx*1.2,y*cy*1.2,'rgba(137,254,255,'+a.dash*.82+')',2)
      }
      c.restore()
    }
    if(s.hurt){
      const dir=s.hurtDir-a.yaw
      arc(cx,cy,80,.115,'#ff4e28',5,dir-1.93)
    }
    c.shadowColor='#000c';c.shadowBlur=4
    for(const e of s.enemies){
      if(!e.active||!e.hp)continue
      const pt=project(e.p,cam,e.boss?10.8:e.flying?1.13:3.06)
      if(!pt){
        if(project(e.eye,cam)||e.boss&&s.stage===1)continue
        let theta=atan2(e.p.x-a.p.x,a.p.z-e.p.z)-a.yaw
        if(Math.abs(sin(theta))<.1&&cos(theta)>0)theta=e.p.y>a.p.y?0:PI
        const dx=sin(theta),dy=-cos(theta),r=min((cx-36)/Math.abs(dx),(cy-106)/Math.abs(dy))
        c.save();c.translate(cx+dx*r,cy+dy*r);c.rotate(theta)
        line(-6,4,0,-4,orange,3);line(0,-4,6,4,orange,3);c.restore()
        continue
      }
      const [x,y]=pt
      if(e.boss){
        if(s.stage===1&&s.locked){
          rect(x-43,y-11,86,21,dark)
          txt('核心锁定',x,y,13,silver,'center')
        }
        continue
      }
      const width=e.flying?43:54
      const focus=s.target.target===e
      if(e.hp<e.max||focus||e.charge>.55)bar(x-width/2,y,width,4,e.hp/e.max,e.charge>.6?'#ffad3f':'#ff5624')
      else{
        line(x-5,y-3,x,y+1,orange,2.5);line(x,y+1,x+5,y-3,orange,2.5)
      }
    }
    for(const evt of s.events){
      const pt=project(evt.pos,cam)
      if(!pt)continue
      c.globalAlpha=min(1,evt.t*3.5)
      txt(evt.txt,pt[0]+23+32*(evt.total-evt.t),pt[1]-10-67*(evt.total-evt.t),18,evt.col)
    }
    c.globalAlpha=1
    // Objective, score and boss phase.
    backdrop(65,0,248,'#00111fb8')
    const top=compact?26:38
    rect(margin,top-8,3,41,orange)
    txt('第 07 区   //   '+timecode(s.elapsed),margin+13,top,13,'#bcdae4')
    txt(s.stage===1?'清除机械守卫':'摧毁破城者',margin+13,top+23,18)
    if(s.stage===1)txt(s.guards.filter(e=>!e.hp).length+' / '+s.guards.length,margin+142,top+23,19,orange)
    if(s.stage===2){
      const bw=min(430,compact?w*.58:w*.37),y=compact?96:top+5
      txt('破 城 者    //    '+(s.boss.phase===1?'I':'II'),cx-bw/2,y,17)
      txt(Math.ceil(s.boss.hp/s.boss.max*100)+'%',cx+bw/2,y,16,white,'right')
      bar(cx-bw/2,y+14,bw,8,s.boss.hp/s.boss.max,s.boss.phase===1?orange:'#ff3522',10)
    }
    const sx=w-margin-(mobile?87:57)
    txt('得 分',sx,top-1,12,silver,'right')
    txt(String(s.score).padStart(6,'0'),sx,top+22,26,white,'right','Rajdhani')
    if(s.comboTime&&s.combo>1)txt('连杀   × '+s.combo,sx,top+49,17,orange,'right')
    if(s.noticeTime&&!s.over){
      const y=compact?147:116
      c.globalAlpha=min(1,s.noticeTime*3)
      const g=c.createLinearGradient(cx-191,0,cx+191,0)
      g.addColorStop(0,'#03112000');g.addColorStop(.32,dark);g.addColorStop(.68,dark);g.addColorStop(1,'#03112000')
      rect(cx-191,y-18,382,36,g);txt(s.notice,cx,y,16,a.boost?cyan:white,'center')
      c.globalAlpha=1
    }
    if(!a.grounded&&a.jumps>=2&&!a.slamming){
      txt(mobile?'再按跳跃 · 下坠重击':'[ 空格 ]  下坠重击',cx,cy+79,14,cyan,'center')
    }
    // Sight and magazine feedback.
    c.shadowBlur=3
    const gap=9+a.recoil*8+a.speed*3-4*a.aim
    const tc=s.target.target?orange:white
    if(!s.over){
      c.save();c.translate(cx,cy)
      for(let i=0;i<4;i++){
        c.rotate(PI/2)
        line(gap,0,gap+9,0,'#05111fbb',4)
        line(gap,0,gap+9,0,tc,2)
        if(s.hit){
          const col=s.crit?'#ffba41':white
          line(5,5,11,11,col,2.7)
        }
      }
      rect(-1.5,-1.5,3,3,white)
      if(a.reload){
        arc(0,0,26,1,'#0d2539a0',3)
        arc(0,0,26,1-a.reload/a.loadTime,cyan,3)
        txt('装 填 中',0,45,13,cyan,'center')
      }
      c.restore()
    }
    // Vitals, two dash cells, overdrive, ammunition.
    const bw=compact?144:198
    backdrop(95,h,245,'#01101dd0');backdrop(w-85,h,221,'#01101dd0')
    c.shadowBlur=4
    const hpColor=a.hp<=25?'#ff5630':white
    rect(margin+6,bot-56,6,18,hpColor);rect(margin,bot-50,18,6,hpColor)
    txt(String(Math.ceil(a.hp)),margin+28,bot-46,32,hpColor,'left','Rajdhani')
    const def=margin+bw-(compact?27:44)
    txt('护盾',def-9,bot-47,12,silver,'right')
    txt(String(Math.ceil(a.shield)).padStart(2,'0'),margin+bw-1,bot-46,24,cyan,'right','Rajdhani')
    bar(margin+2,bot-27,bw,5,a.shield/50,cyan,5)
    bar(margin+1,bot-17,bw,12,a.hp/100,hpColor,10)
    if(!mobile){
      txt('SHIFT',margin,bot+13,12,silver)
      for(let i=0;i<2;i++)bar(margin+48+i*44,bot+9,39,6,min(1,max(0,a.energy-i)),cyan)
      txt('冲刺',margin+143,bot+13,12,silver)
    }else for(let i=0;i<2;i++)bar(margin+i*48,bot+3,42,4,min(1,max(0,a.energy-i)),cyan)
    const ready=a.power>=100,pow=a.boost?a.boost/5:a.power/100,col=ready?orange:cyan
    const radius=mobile?21:26
    c.save();c.translate(cx,bot-radius+2)
    c.beginPath();c.arc(0,0,radius+3,0,2*PI);c.fillStyle=dark;c.fill()
    arc(0,0,radius,1,'#294451',3);arc(0,0,radius,pow,col,3.2)
    if(ready){
      c.beginPath();c.moveTo(3,-17);c.lineTo(-10,2);c.lineTo(-1,2);c.lineTo(-5,17);c.lineTo(11,-3);c.lineTo(2,-3);c.closePath()
      c.fillStyle=orange;c.fill()
    }else txt(a.boost?a.boost.toFixed(1):Math.floor(a.power)+'%',0,1,mobile?13:16,col,'center')
    if(!mobile)txt(ready?'[ Q ] 超频就绪':'[ Q ] 超频',0,radius+13,13,ready?orange:white,'center')
    c.restore()
    const ex=w-margin,aw=compact?130:166
    txt('脉冲步枪',ex,bot-53,14,silver,'right')
    txt(a.boost?'∞':String(a.ammo).padStart(2,'0'),ex-76,bot-36,53,a.ammo<8?orange:white,'right','Rajdhani')
    txt('/  '+a.max,ex,bot-30,22,white,'right','Rajdhani')
    bar(ex-aw,bot-9,aw,6,a.ammo/a.max,a.ammo<8?orange:cyan,18)
    if(!mobile)txt('[ R ] 换弹',ex,bot+14,12,silver,'right')
    if(s.time<7&&!compact&&!mobile&&!s.over&&s.stage===1){
      c.globalAlpha=min(1,7-s.time)
      txt('WASD  移动     空格  二段跳     左键  射击     右键  瞄准     ESC  暂停',cx,h-117,14,'#f3fbff','center')
      c.globalAlpha=1
    }
    c.shadowBlur=0
    if(s.over)rect(0,0,w,h,'rgba(0,8,14,'+min(.76,s.fade*(s.over==='win'?.26:.7))+')')
  }
  return {resize,draw}
}
