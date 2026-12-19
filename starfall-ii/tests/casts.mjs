// Deterministic combat photography, using the game's own actors, spells and renderer.
import {chromium} from 'playwright'
import fs from 'node:fs'
import {IDS,HEROES} from '../src/data.js'
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:870,height:645}})
 p.on('pageerror',e=>console.error(e.stack))
 await p.goto('file:///tmp/starfall2-lab.html')
 await p.waitForSelector('#menu')
 for(let slot of [2,0,1]){
 let png=await p.evaluate(async({ids,h,slot})=>{
   await lab.setup(0)
   const frame=document.createElement('canvas'),g=frame.getContext('2d')
   const w=870,d=645
   frame.width=3*w+8;frame.height=2*d+4
   g.fillStyle='#06172a';g.fillRect(0,0,frame.width,frame.height)
   let v=lab.view
   for(const [i,id] of ids.entries()){
    if(lab.m)lab.home()
    lab.pick(id);await lab.start()
    const m=lab.m,a=m.me,b=m.heroes[5]
    Object.assign(a,{lv:5,x:-2.2,z:1.55,angle:2.4})
    Object.assign(b,{x:1.05,z:-.9,hp:3000,max:3000,stun:5,angle:-.9})
    v.zoom=.72;v.shakeOn=false
    v.cameraPan={x:0,z:-1.58};v.center.set(0,0,-1.58)
    v.drawGame(.04)
    if(!m.cast(slot,a,b))throw new Error('cast failed '+id)
    const t=[[5,7,5,8,5,13],[6,6,6,7,6,5],[17,13,9,9,10,22]][slot][i]
    for(let j=0;j<t;j++){m.step(1/30);v.drawGame(1/30)}
    g.save();g.translate((i%3)*(w+4),Math.floor(i/3)*(d+4))
    g.drawImage(v.canvas,0,0,w,d)
    const grad=g.createLinearGradient(0,d-125,0,d)
    grad.addColorStop(0,'#07162d00');grad.addColorStop(1,'#07162df8')
    g.fillStyle=grad;g.fillRect(0,d-125,w,125)
    g.font='900 36px "Songti SC",serif';g.fillStyle='#fff1c9';g.fillText(h[id].skills[slot][0],30,d-28)
    g.font='600 24px "PingFang SC",sans-serif';g.fillStyle='#ffe4bd';g.textAlign='right';g.fillText(h[id].name+'    /    '+['Q','E','R'][slot],w-32,d-31)
    g.restore()
   }
   return frame.toDataURL().split(',')[1]
 },{ids:IDS,h:HEROES,slot})
 fs.writeFileSync('shots/impact'+['-q','-e',''][slot]+'.png',Buffer.from(png,'base64'))
 console.log(slot,'ok')
 }
}finally{await browser.close()}
