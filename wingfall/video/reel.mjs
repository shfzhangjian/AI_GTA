import fs from 'node:fs'
import http from 'node:http'
import {once} from 'node:events'
import {start} from '../work/preview.mjs'
const review=process.argv.includes('--review')
const fps=60
const {browser,page}=await start(review?1024:2560,review?576:1440)
const takes=[[0,[],'chongqing','dusk'],[1,[[5570,5688,0,.359]],'shenzhen','rain'],[2,[],'hongkong','night']]
let info
async function startTake(k){
 const [index,commands,city,weather]=takes[k]
 info=await page.evaluate(args=>simulate(...args),takes[k])
 if(info.mode!=='done'){console.error(info.p);await browser.close();throw Error(info.lastResult+' at '+info.p.s)}
 console.log('flight',city,info.p.time,info.p.passed,info.p.topspeed,'roof',info.clearance.roof)
 fs.writeFileSync('video/'+city+'.json',JSON.stringify({...info,runs:commands},null,2))
}
await startTake(0)
function at(s){
 const k=info.events.findIndex(row=>row[1]>s)
 if(k<1)return 0
 const a=info.events[k-1],b=info.events[k]
 return a[0]+(s-a[1])/(b[1]-a[1])
}
const arc=(a,b,u)=>a+(b-a)*(u*u*(3-2*u))
const ease=(a,b,x)=>arc(0,1,Math.min(1,Math.max(0,(x-a)/(b-a))))
// Long takes retain the same helmet camera through both bridges and
// the lowest point. A continuous time curve moves through the high rises
// quickly, then gives the viewer time to read the low pass.
function passage(start,end,bias){
 return u=>[at(start+(end-start)*(u+bias*u*(1-u))),1]
}
const shots=[
 [0,u=>[-2.89+.99*u,{yaw:1.54-.85*u,distance:29.1-4.6*u,tilt:.104+.23*u,y:1.89,z:-4.42,roll:-.12+u*.11,fov:48}]],
 [.95,u=>[-1.90+1.73*u,{yaw:3.35-.3*u,distance:3.13-.86*u,tilt:.081+.072*u,y:.098-.14*u,fov:56+6*u,roll:.011*Math.sin(12*u)}]],
 [2.68,u=>[-.17+2.48*u,{yaw:1.68-1.03*u,distance:2.73+1.12*u,tilt:.15-.26*u+1.09*ease(.42,.92,u),y:.05+.08*u,z:-.22*u*u,roll:-.16*u,fov:55}]],
 [6.2,u=>[at(4990)+(at(5150)-at(4990))*u,{follow:.58,yaw:.72-.55*u,distance:3.13+1.43*u,tilt:1.12-.5*u,y:-.09,z:-.1,fov:59,roll:-.07}]],
 [8.55,passage(5150,5850,.045)],
 [25.25,u=>[at(4925)+(at(5164)-at(4925))*u,{yaw:.16-.21*u,distance:6.7-3.68*u,tilt:.08+.61*u*u,y:.031+.24*u,z:-.08,roll:-.08+.16*u,fov:63}]],
 [27.65,passage(5164,5871,.105)],
 [41.12,u=>[at(5010)+(at(5244)-at(5010))*u,{follow:.33,yaw:.51-.72*u,distance:4.56-1.18*u,tilt:.12+.53*u,y:-.14,z:-.28,roll:.107*u,fov:63}]],
 [43.6,passage(5244,5833,-.16)],
 [56.70,u=>[at(5990)+4.83*u,{yaw:2.88+.59*u,distance:6.85+u*11.6,tilt:-.204-.21*u,y:.04+arc(0,2.05,u),fov:61}]]
]
let helmet=0
for(let i=0;i<60*fps;i++){
 const j=shots.findLastIndex(row=>row[0]<=i/fps)
 const v=shots[j][1](.5)[1];if(v===1||v?.helmet)helmet++
}
console.log('helmet',helmet,'frames',helmet/fps,'s')
const frames=review?'work/cuts6':'work/frames6'
fs.mkdirSync(frames,{recursive:true})
const count=review?shots.length*4:fps*60
const startTime=Date.now()
// Loopback-only binary recorder avoids converting every 1440p frame into JSON.
const sink=http.createServer((req,res)=>{
 res.setHeader('Access-Control-Allow-Origin',req.headers.origin==='file://'?'file://':'null')
 res.setHeader('Access-Control-Allow-Private-Network','true')
 res.setHeader('Access-Control-Allow-Headers','content-type');res.setHeader('Access-Control-Allow-Methods','OPTIONS,POST')
 if(req.method==='OPTIONS'){res.end();return}
 if(req.method!=='POST'||!/^[/][0-9]{4}$/.test(req.url)){res.statusCode=400;res.end();return}
 const out=fs.createWriteStream(frames+req.url+'.jpg')
 req.pipe(out);out.on('finish',()=>res.end('OK'))
})
sink.listen(0,'127.0.0.1');await once(sink,'listening')
const base='http://127.0.0.1:'+sink.address().port+'/';
await page.evaluate(()=>{
 const native=HTMLCanvasElement.prototype.toDataURL
 HTMLCanvasElement.prototype.toDataURLOriginal=native
 HTMLCanvasElement.prototype.toDataURL=function(...args){
 if(window.editedTime!=null&&this.width===innerWidth){
 const ctx=this.getContext('2d')
 const t=window.editedTime,w=this.width,h=this.height,k=h/1080
 ctx.save();ctx.scale(k,k)
 if(t<.25){
 ctx.fillStyle='rgba(0,0,0,'+Math.pow(1-t/.25,2)+')';ctx.fillRect(0,0,1920,1080)
 }
 for(const [start,name,en,detail] of [[6.20,'重庆','CHONGQING','李子坝   /   嘉陵江'],[25.25,'深圳','SHENZHEN','福田   /   雨夜'],[41.12,'香港','HONG KONG','维多利亚港   /   晴夜']]){
  const x=t-start
  if(x<0||x>2.34)continue
  ctx.save();ctx.globalAlpha=Math.min(1,x*5,(2.34-x)*4)
  ctx.translate(112+20*Math.min(1,x*2),856)
  ctx.shadowBlur=13;ctx.shadowColor='#06131f88'
  ctx.fillStyle='#ff5a30';ctx.fillRect(0,-63,7,111)
  ctx.fillStyle='#fff';ctx.textAlign='left';ctx.font='bold 64px "Microsoft YaHei"'
  ctx.fillText(name,28,-4);ctx.font='54px Impact';ctx.fillText(en,188,-6)
  ctx.font='bold 23px "Microsoft YaHei"';ctx.fillText(detail,32,40)
  ctx.restore()
 }
 if(t>57.90){
 const f=Math.min(1,(t-57.90)*4.5)
 ctx.fillStyle='rgba(4,11,17,'+(.72*f)+')';ctx.fillRect(0,0,1920,1080)
 ctx.globalAlpha=f*Math.min(1,(60-t)*3)
 ctx.translate(960,537);let scale=1+(t-57.8)*.045;ctx.scale(scale,scale)
 ctx.save();ctx.transform(1,0,-.18,1,0,0)
 ctx.font='194px Impact,sans-serif';ctx.textAlign='center'
 const a=ctx.measureText('WING').width,b=ctx.measureText('FALL').width
 ctx.fillStyle='#fff';ctx.fillText('WING',-b/2,43)
 ctx.fillStyle='#ff582e';ctx.fillText('FALL',a/2,43);ctx.restore()
 ctx.font='bold 25px Microsoft YaHei, sans-serif';ctx.textAlign='center';ctx.fillStyle='#e9eef2';ctx.fillText('翼  落      /      重 庆      ×      深 圳      ×      香 港',0,116)
 if(t>59.63){ctx.globalAlpha=Math.min(1,(t-59.63)*2.8);ctx.fillStyle='#000';ctx.fillRect(-1200,-750,2400,1500)}
 }
 ctx.restore()
 }
 if(window.editedTime!=null&&this.width===innerWidth){
 window.pending=new Promise((resolve,reject)=>this.toBlob(async blob=>{
 try{const resp=await fetch(window.sink,{method:'POST',body:blob});resolve(resp.status)}catch(e){resolve(this.toDataURLOriginal('image/jpeg',.959).split(',')[1])}
 },'image/jpeg',.959))
 return ','
 }
 return native.apply(this,args)
 }
})
try{
const from=Number(process.env.FRAME_START||0),to=Number(process.env.FRAME_END||count)
let take=0
for(let i=from;i<Math.min(count,to);i++){
 const j=review?Math.floor(i/4):shots.findLastIndex(a=>a[0]<=i/fps)
 const [a,fn]=shots[j],b=shots[j+1]?.[0]||60
 const u=review?[.07,.37,.68,.94][i%4]:(i/fps-a)/(b-a)
 const t=review?a+u*(b-a):i/fps
 const wanted=t>=41.12?2:t>=25.25?1:0
 if(take!==wanted){take=wanted;await startTake(take)}
 const [sec,v,clean=true]=fn(u)
 const result=await page.evaluate(([seconds,view,hide,t,dest])=>{window.editedTime=t;window.sink=dest;frame(seconds,view,hide);return window.pending},[sec,v,clean,t,base+String(i).padStart(4,'0')])
 if(typeof result==='string')fs.writeFileSync(frames+'/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(result,'base64'));else if(result!==200)throw Error('recorder '+result)
 if(i%100===0)console.log(i,((Date.now()-startTime)/1000).toFixed(1))
}
}finally{sink.close();await browser.close()}
