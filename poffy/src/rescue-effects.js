import {RESCUE} from './rescue.js'
const turn=Math.PI*2
const clamp=n=>Math.max(0,Math.min(1,n))
const ease=t=>1-(1-t)**3
function heart(c,r){
  c.beginPath()
  c.moveTo(0,r)
  c.bezierCurveTo(-2*r,-.36*r,-.7*r,-1.46*r,0,-.62*r)
  c.bezierCurveTo(.7*r,-1.46*r,2*r,-.36*r,0,r)
  c.fillStyle='#ff5078';c.fill();c.strokeStyle='#fff4e7';c.lineWidth=.17*r;c.stroke()
}
export function flake(c,r){
  c.save()
  c.lineCap='round'
  c.beginPath()
  for(let i=0;i<6;i++){
    c.rotate(turn/6)
    c.moveTo(0,0);c.lineTo(0,-r)
    c.moveTo(-r*.24,-r*.78);c.lineTo(0,-r*.55);c.lineTo(r*.24,-r*.78)
  }
  c.strokeStyle='#2acbff';c.lineWidth=r*.25;c.stroke()
  c.strokeStyle='#fff';c.lineWidth=r*.12;c.stroke()
  c.restore()
}
function flower(c,r,hue){
  c.save()
  for(let i=0;i<5;i++){
    c.rotate(turn/5)
    c.fillStyle=hue;c.strokeStyle='white';c.lineWidth=.08*r
    c.beginPath();c.ellipse(0,-.59*r,r*.39,r*.53,0,0,turn);c.fill();c.stroke()
  }
  c.fillStyle='#ffab13';c.beginPath();c.arc(0,0,r*.41,0,turn);c.fill()
  c.fillStyle='#ffef73';c.beginPath();c.arc(-.08*r,-.1*r,r*.25,0,turn);c.fill()
  c.restore()
}
export function shard(c,r){
  c.beginPath();c.moveTo(-r,0);c.lineTo(-.2*r,-.58*r);c.lineTo(1.2*r,-.35*r);c.lineTo(.3*r,.74*r);c.closePath()
  c.fillStyle='#5be7ff';c.fill();c.strokeStyle='white';c.lineWidth=.15*r;c.stroke()
  c.fillStyle='#128ded';c.beginPath();c.moveTo(-r,0);c.lineTo(.2*r,.08*r);c.lineTo(.3*r,.74*r);c.fill()
  c.fillStyle='#e1ffff';c.beginPath();c.moveTo(-.2*r,-.58*r);c.lineTo(1.2*r,-.35*r);c.lineTo(.2*r,.08*r);c.fill()
}
export function leaf(c,r){
  c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-.4*r,-1.25*r,r,0);c.quadraticCurveTo(.2*r,1.23*r,-r,0)
  c.fillStyle='#a9ed25';c.fill();c.lineWidth=.12*r;c.strokeStyle='#438616';c.stroke()
  c.fillStyle='#66bd22';c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(.4*r,r,r,0);c.fill()
  c.strokeStyle='#ffff9f';c.lineWidth=.09*r;c.beginPath();c.moveTo(-.95*r,0);c.lineTo(.61*r,0);c.stroke()
}
function recoil(c,s,w){
  c.save()
  for(const dir of [-1,1]){
    c.save();c.scale(dir,1)
    c.beginPath()
    c.moveTo((.04+.88*s)*w,(.31-.56*s)*w)
    c.bezierCurveTo(.43*w,(.6-.28*s)*w,(.72+.53*s)*w,.08*w,(.37+.25*s)*w,-(.36+.6*s)*w)
    c.lineCap='round';c.strokeStyle='#408618';c.lineWidth=.13*w;c.stroke()
    c.strokeStyle='#cefc44';c.lineWidth=.055*w;c.stroke()
    c.restore()
  }
  c.restore()
}
function rescuePet(fx,at,i,delay){
  const pet=fx.cells[i].querySelector('img')
  const goal=document.querySelector('[data-goal="'+RESCUE+'"] .paw')||document.querySelector('#score')
  const rect=goal.getBoundingClientRect()
  const end={x:rect.left+rect.width*.5,y:rect.top+rect.height*.5}
  const w=at.w
  // A short spring up from the shell, then arc into the rescue counter.
  fx.add(740,(c,t)=>{
    const u=clamp((t-.42)/.58),s=u*u*(3-2*u)
    const x=at.x+(end.x-at.x)*s
    const y=at.y+(end.y-at.y)*s-w*(.86*Math.sin(Math.PI*clamp(t/.83))+.6*Math.sin(Math.PI*s))
    const r=w*(1+.43*Math.sin(Math.PI*clamp(t/.5)))*(1-.84*s)
    c.translate(x,y)
    c.globalAlpha=clamp((1-t)*8)
    c.rotate(Math.sin(t*turn*1.5)*.19)
    c.shadowBlur=w*.19;c.shadowColor='#fffca4'
    c.drawImage(pet,-r*.5,-r*.5,r,r)
    if(t>.08&&t<.85){
      c.translate(.42*r,-.48*r)
      heart(c,r*.21)
    }
  },delay)
  fx.add(300,(c,t)=>{
    c.translate(end.x,end.y)
    c.globalAlpha=1-t
    for(let j=0;j<6;j++){
      c.rotate(turn/6)
      c.save();c.translate(w*(.18+t*.63),0);heart(c,w*.11);c.restore()
    }
  },delay+665)
}
export function rescueEffects(fx,changes,full){
  for(const {i,kind,left} of changes){
    const ice=kind==='ice',wind=kind==='bubble',at=fx.point(i),w=at.w
    const delay=full?fx.delay(i):0
    const bits=Array.from({length:left?7:14},(_,j)=>{
      const a=(j+Math.random()*.64)*turn/(left?7:14)
      const speed=w*(.66+Math.random()*.86)*(left?.64:1.05)
      return {vx:speed*Math.cos(a),vy:speed*Math.sin(a)-w*.45,r:w*(.083+.11*Math.random()),spin:(Math.random()-.5)*13}
    })
    fx.add(left?485:680,(c,t)=>{
      c.translate(at.x,at.y)
      const s=ease(t)
      c.globalAlpha=clamp(1.6-t*1.68)
      if(t<.55){
        c.save()
        c.globalAlpha=.95*(1-t/.55)
        if(wind){
          c.strokeStyle='#d6ffff';c.lineWidth=w*.052
          c.beginPath();c.ellipse(0,0,w*(.41+s*.45),w*(.31+s*.35),-s,0,turn);c.stroke()
        }else if(ice){
          c.rotate(s*.43);flake(c,w*(.23+s*.98))
        }else recoil(c,s,w)
        c.restore()
      }
      for(const [j,b] of bits.entries()){
        c.save()
        c.translate(b.vx*s,b.vy*s+w*t*t*1.34)
        c.rotate(b.spin*t)
        c.scale(.48+.52*Math.abs(Math.cos(b.spin*t)),1)
        const r=b.r*(1-.46*t)
        if(wind){
          c.strokeStyle='#8cf6ff';c.lineWidth=r*.29
          c.beginPath();c.arc(0,0,r,0,turn);c.stroke()
          c.fillStyle='#fff';c.beginPath();c.arc(-r*.42,-r*.44,r*.34,0,turn);c.fill()
        }else if(ice)shard(c,r)
        else if(j%3===0)flower(c,r*1.27,j%2?'#ff739e':'#ffeda7')
        else leaf(c,r*1.12)
        c.restore()
      }
    },delay)
    if(!left)rescuePet(fx,at,i,delay)
  }
}

// Crystal rain falls down the actual board columns, including in the tilted view.
export function iceStorm(fx,w){
  for(let i=0;i<8;i++){
    const a=fx.point(i),b=fx.point(56+i)
    fx.add(650,(c,t)=>{
      const s=t*(1.35-.35*t)
      const x=a.x+(b.x-a.x)*s,y=a.y+(b.y-a.y)*s
      c.translate(x,y)
      c.globalAlpha=Math.min(1,5*(1-t))
      const angle=Math.atan2(a.x-b.x,b.y-a.y)
      c.rotate(angle)
      const grad=c.createLinearGradient(0,-w*3,0,0)
      grad.addColorStop(0,'#72eeff00');grad.addColorStop(1,'#aaffffea')
      c.fillStyle=grad
      c.fillRect(-w*.24,-w*3,w*.48,w*3)
      c.rotate(t*4+i);flake(c,w*(.45+.13*Math.sin(8*t)))
    },i%3*36)
  }
}
export function gardenDance(fx,mid,w){
  const petals=['#ff80a7','#ffaf67','#ffffec','#e596ff']
  fx.add(850,(c,t)=>{
    const s=1-(1-t)**2
    c.translate(mid.x,mid.y)
    c.globalAlpha=clamp((1-t)*3)
    for(let j=0;j<36;j++){
      const a=j*turn/18+s*2.35+j%2*.15
      const r=mid.w*s*(j<18?.37:.59)
      c.save()
      c.translate(Math.cos(a)*r,Math.sin(a)*r)
      c.rotate(a+t*4)
      const size=w*(.26+.14*Math.sin(j*4+t*6))*(.6+.4*s)
      if(j%3===1)leaf(c,size)
      else flower(c,size,petals[j%4])
      c.restore()
    }
  })
}

export {heart}
