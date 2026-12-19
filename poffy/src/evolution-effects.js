import {star,glow,stroke} from './boss-effects.js'
import {flake} from './rescue-effects.js'

const turn=Math.PI*2
const bounded=v=>Math.min(1,Math.max(0,v))
const palette=[
  ['#ff6290','#ff6818','#ffb137','#ff3560','#ff4914','#ffb817'],
  ['#c582ff','#30d9ff','#60f6d0','#1fd4eb','#7158f9','#925dff']
]
function shape(c,coords,fill,outline='#fff9c9',width=.075){
  c.beginPath()
  for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
  c.closePath();c.fillStyle=fill;c.fill();stroke(c,outline,width)
}
function oval(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,turn);c.fill()
}
function curve(c,points,fill,border){
  c.beginPath()
  c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=6)c.bezierCurveTo(...points.slice(i,i+6))
  c.closePath();c.fillStyle=fill;c.fill();stroke(c,border,.062)
}
function emblem(c,k,form,x,y,r,angle){
  c.save()
  c.translate(x,y);c.scale(r,r);c.rotate(angle)
  const moon=form===2,hue=palette[form-1][k]
  c.shadowBlur=0
  if(k===0&&!moon){
    for(let j=0;j<5;j++){
      c.rotate(turn/5)
      curve(c,[0,0,-1,-.55,-.34,-1.29,0,-.87,.32,-1.29,.98,-.5,0,0],hue,'#ffddf4')
    }
    oval(c,0,0,.34,.34,'#ffda43');star(c,0,0,.22,'white')
  }else if(k===0){
    curve(c,[.24,-1,-1.5,-1,-1.19,1.46,.3,.9,.96,.61,1.01,.12,.98,-.08,.48,.48,-.55,-.05,.24,-1],'#ffefa3','#fff')
    star(c,.54,-.5,.42,'#fff')
  }else if(k===1&&!moon){
    curve(c,[0,1,-1.42,.24,-.12,-.24,-.35,-1.14,.21,-.94,.04,-.44,.44,-.38,.52,-.65,.55,-.67,.59,-.81,1.08,.26,.61,.7,0,1],hue,'#fff17b')
    shape(c,[-.26,.13,.35,-.67,.17,-.01,.43,-.01,-.24,.8,-.08,.14],'#fffbb6')
  }else if(k===1){
    shape(c,[-.02,-1,.84,-.48,.84,.48,0,1,-.84,.48,-.84,-.48],'#365dd8','#6df8ff',.14)
    shape(c,[-.54,.07,.28,-.84,.11,-.13,.55,-.12,-.23,.83,-.11,.07],'#89f9ff','#fff')
  }else if(k===2&&!moon){
    shape(c,[0,-1.23,.79,-.24,.54,.59,0,1.13,-.56,.59,-.78,-.24],'#00bfff','#ffd34f',.14)
    shape(c,[0,-1,.57,-.25,-.4,.4,-.56,-.25],'#c2faff','#fff')
    star(c,.38,-.65,.45,'#fff')
  }else if(k===2){
    flake(c,1.03);star(c,0,0,.53,'#acffeb',6)
    star(c,0,0,.28,'#fff',6)
  }else if(k===3&&!moon){
    for(let i=-2;i<=2;i++){
      c.save();c.translate(0,.5);c.rotate(i*.69)
      curve(c,[0,.06,-.66,-.15,-.41,-.93,0,-1.44,.43,-.88,.61,-.22,0,.06],i%2?'#ff7d51':hue,'#ffe075')
      c.restore()
    }
    oval(c,0,.31,.41,.24,'#fff3a0')
  }else if(k===3){
    curve(c,[0,-1.12,-.14,-.53,-1.39,.4,-.19,.91,1.29,1.06,.48,-.7,0,-1.12],hue,'white')
    oval(c,-.28,.25,.12,.24,'#e7ffef');star(c,.49,-.11,.38,'#fff79d')
  }else if(k===4){
    for(let j=-1;j<2;j++){
      c.save();c.translate(0,j*.56)
      curve(c,[-1.3,.14,-.37,-.64,.82,-.56,1.3,.19,.6,-.12,.08,-.21,-1.3,.14],moon?'#8effff':'#ffda43',moon?'#efc0ff':'#ff753c')
      c.restore()
    }
  }else if(!moon){
    star(c,0,0,1.21,'#fff5a9',10)
    oval(c,0,0,.6,.6,'#ff7314');oval(c,0,0,.45,.45,'#ffce42');star(c,0,0,.32,'#fff')
  }else{
    shape(c,[0,-1,.88,-.65,.78,.37,0,1.03,-.78,.37,-.88,-.65],'#6d47de','#c6faff',.12)
    star(c,0,-.08,.66,'#fff795',5)
    star(c,0,-.08,.31,'#fff')
  }
  c.restore()
}
function beam(c,point,start,end,hue,w){
  c.beginPath()
  for(let j=0;j<=32;j++){
    const {x,y}=point(start+(end-start)*j/32)
    c.lineTo(x,y)
  }
  stroke(c,hue,w);stroke(c,'#fffee9',w*.31)
}
// Two routes use different motion as well as different symbols. A duo launches
// one independent projectile from each portrait and resolves at the same instant.
export function evolvedAttack(fx,k,form,a,b,w,side,duo){
  const moon=form===2,hue=palette[form-1][k]
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy))
  const sideCurve=duo?side*1.26:(moon?1:-1)*.84
  const point=(s,offset)=>{
    const d=w*Math.sin(s*Math.PI)*(sideCurve+offset)
    return {x:a.x+dx*s-dy*d/len,y:a.y+dy*s+dx*d/len}
  }
  fx.add(850,(c,t)=>{
    c.globalAlpha=Math.sin(t*Math.PI)
    for(let i=0;i<6;i++){
      const angle=turn*i/6+t*(moon?-2:2)
      const orbit=w*((duo?1.23:1.63)+.13*Math.sin(t*turn))
      emblem(c,k,form,a.x+orbit*Math.cos(angle),a.y+orbit*Math.sin(angle),w*.19,angle*.5)
    }
  },50)
  fx.add(675,(c,t)=>{
    const head=bounded(t*1.23),theta=t*turn
    c.lineJoin=c.lineCap='round'
    c.globalAlpha=bounded(t*12)*bounded((1-t)*5)
    c.shadowBlur=w*.19;c.shadowColor=hue
    const count=moon?2:3
    for(let j=0;j<count;j++){
      const trail=s=>{
        let ripple=moon?Math.cos(s*8-theta*.5+Math.PI*j)*.53:(j-1)*(.68+.23*Math.sin(s*turn))
        if(k===1)ripple+=Math.sin(Math.floor(s*19)*49+Math.floor(t*18))*.24
        if(k===2&&moon)ripple+=.28*Math.sin(s*10+j)
        if(k===3)ripple+=Math.sin(s*12+theta)*.34
        if(k===4)ripple=(moon?-1:1)*(j-(count-1)*.5)*.53
        if(k===5)ripple+=Math.sin(s*turn*2)*.35
        return point(s,ripple)
      }
      beam(c,trail,Math.max(0,head-.62),head,j%2?moon?'#55deff':'#ffbb35':hue,w*(k===4?.24:.139))
      for(let m=1;m<4;m++){
        const q=trail(Math.max(0,head-.106*m))
        star(c,q.x,q.y,w*.105,m===1?'#fff9aa':'#fff')
      }
      const p=trail(head)
      glow(c,p.x,p.y,w*.57,hue)
      const tilt=k===4?Math.atan2(dy,dx):k===2?theta*.6:Math.sin(theta+j)*.32
      emblem(c,k,form,p.x,p.y,w*((j||moon)?.31:.44),tilt)
    }
  },370)
  fx.add(620,(c,t)=>{
    const radius=w*(.5+1.62*(1-(1-t)**3))
    c.globalAlpha=1-t*t;c.lineJoin='round'
    glow(c,b.x,b.y,w*(1.35-t),hue)
    const rays=moon?8:10
    for(let j=0;j<rays;j++){
      const angle=turn*j/rays+(moon?-t:t)*.84+side
      const x=Math.cos(angle),y=Math.sin(angle)
      if(!moon){
        c.beginPath();c.moveTo(b.x+x*radius*.34,b.y+y*radius*.34);c.lineTo(b.x+x*radius,b.y+y*radius)
        stroke(c,'#fff5ae',w*.072*(1-t))
      }
      emblem(c,k,form,b.x+x*radius,b.y+y*radius,w*(.33-.18*t),t+angle*.47)
    }
    if(moon){
      c.beginPath();c.arc(b.x,b.y,radius,0,turn);stroke(c,'#b0faff',w*.075*(1-t))
      c.beginPath();c.arc(b.x,b.y,radius*.72,0,turn);stroke(c,hue,w*.09*(1-t))
    }
  },916)
  fx.shoot({...b,w},hue,930,18)
}
