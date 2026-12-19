// Render the actual six GLBs using the game's own shaders and lights at print size.
import {chromium} from 'playwright'
import fs from 'node:fs'
import {IDS,HEROES} from '../src/data.js'
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1440,height:900}})
page.on('pageerror',e=>console.error(e.stack))
await page.goto('file:///tmp/starfall2-lab.html')
await page.waitForSelector('#menu')
for(let faces of [false,true]){
 let png=await page.evaluate(({ids,heroes,faces})=>{
  const {view:v}=lab,{cam,menu,r}=v
  let frame=document.createElement('canvas')
  const w=faces?626:828,h=faces?544:735,gap=4,margin=32
  frame.width=2*margin+3*w+gap*2
  frame.height=2*margin+2*h+gap
  const ctx=frame.getContext('2d')
  ctx.fillStyle='#081422';ctx.fillRect(0,0,frame.width,frame.height)
  for(let o of menu.children)if(!o.isLight&&o!==v.active.obj&&o!==v.shadow)o.visible=false
  r.setSize(2*w,2*h,false)
  cam.clearViewOffset();cam.aspect=w/h
  const span=faces?.885:3.677
  const dist=faces?3.9:6.72
  cam.fov=2*Math.atan(.5*span/dist)*180/Math.PI;cam.updateProjectionMatrix()
  for(const [i,id] of ids.entries()){
    lab.pick(id)
    const hero=heroes[id],a=v.active
    a.current.time=0
    if(faces)a.play('Portrait')
    a.mixer.update([.38,.41,.35,.29,.31,.27][i])
    a.obj.rotation.y=(faces?[.24,-.24,.15,.019,.15,-.235]:[.26,-.045,.18,.29,.13,-.03])[i]
    const center=faces?2.28+(id==='storm'?.127:id==='moon'?-.055:0):1.38
    const aim=faces?0:[-.165,-.049,-.128,-.073,-.016,-.129][i]
    cam.position.set(aim,center+(faces?.037:.27),dist)
    cam.lookAt(aim,center,0)
    v.jewel.position.set(-.7,center+.41,.85)
    v.jewel.intensity=.47
    r.render(menu,cam)
    ctx.save();ctx.translate(margin+i%3*(w+gap),margin+Math.floor(i/3)*(h+gap))
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
    const aura=ctx.createRadialGradient(.5*w,.36*h,8,.5*w,.46*h,.64*h)
    aura.addColorStop(0,hero.color+'bd');aura.addColorStop(1,'#101e30');ctx.fillStyle=aura;ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#f7dbaa50'
    for(let factor of [.356,.368,.40]){
      ctx.beginPath();ctx.arc(w/2,h*.434,h*factor,0,Math.PI*2);ctx.stroke()
    }
    ctx.drawImage(r.domElement,0,0,w,h)
    const shade=ctx.createLinearGradient(0,h-118,0,h)
    shade.addColorStop(0,'#06142400');shade.addColorStop(1,'#061424ef')
    ctx.fillStyle=shade;ctx.fillRect(0,h-118,w,118)
    ctx.fillStyle='#ffedc6';ctx.font='900 34px "Songti SC",serif';ctx.fillText(hero.name,27,h-27)
    ctx.fillStyle='#d9e6f4';ctx.font='500 19px "PingFang SC",sans-serif';ctx.fillText(hero.title,113,h-29)
    ctx.textAlign='right';ctx.fillStyle=hero.color;ctx.fillText(hero.role+'　·　'+hero.weapon,w-28,h-29)
    ctx.restore()
  }
  return frame.toDataURL('image/png').split(',')[1]
 },{ids:IDS,heroes:HEROES,faces})
 fs.writeFileSync('shots/'+(faces?'六英雄近景':'六英雄全身')+'.png',Buffer.from(png,'base64'))
}
}finally{await browser.close()}
