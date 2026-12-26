import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-gpu']})
const errors=[],reports=[]
try{
 const p=await browser.newPage({viewport:{width:1152,height:648}})
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,178))})
 await p.goto(pathToFileURL('play/冰雪大世界.html').href+'?qa=1')
 await p.waitForFunction(()=>window.__park,null,{timeout:9000})
 await p.click('[data-n="4"]');await p.click('#go')
 await p.keyboard.press('z')
 await p.waitForTimeout(550)
 assert(await p.evaluate(()=>__park.app.players.every(p=>Math.abs(p.camera.position.y-p.person.bones[1].position.y-p.person.root.position.y)<.38)), 'Portrait camera must look at the face')
 if(!process.env.NO_PHOTOS)await p.screenshot({path:'qa/portrait-park.jpg',quality:94})
 await p.keyboard.press('m')
 await p.evaluate(()=>{
   const {simulate,render,app,clearance}=__park
   const input=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
   const tap=k=>{input(k,true);input(k,false)}
   window.requestAnimationFrame=()=>{}
   window.demo=(start,game,code,when,lens,n,seat)=>{
     const ps=app.players
     if(start){
       document.querySelector('[data-d="'+game+'"]').click()
       document.querySelector('#race').click()
       window.seen=new Set()
       window.hits=[]
       window.frames=0
       window.metrics={}
       const actor=ps[seat-1]
       if(!actor.focus)tap('Digit'+seat)
       if(actor.lens===4)tap('KeyZ')
       if(lens===4)tap('KeyZ')
       else for(let k=0;k<4&&actor.lens!==lens;k++)tap('KeyC')
       for(const key of ['KeyW','ArrowUp','KeyI','KeyT'])input(key,true)
     }
     for(let j=0;j<n;j++){
       if(frames===Math.round((when+2.7)*60))input(code,true)
       if(frames===Math.round((when+2.7+(game===2&&['KeyD','KeyF'].includes(code)?2:.8))*60))input(code,false)
       simulate(1/60);frames++
       for(const p of ps){
         const r=p.reaction
         if(r&&!seen.has(r)){
           seen.add(r)
           hits.push([+(frames/60-2.7).toFixed(2),p.i,r.kind,r.fall,+r.strength.toFixed(2),r.side])
         }
       }
       for(const [key,d] of Object.entries(clearance.audit()))metrics[key]=Math.min(metrics[key]??5,d)
       for(const a of clearance.bodies){
         if(a.key>3)continue
         const floor=pt=>game===2?clearance.floor(pt.z):0
         for(const s of a.sticks)if(game===2)metrics.tip=Math.min(metrics.tip??5,s.b.y-floor(s.b))
         for(let k=0;k<2;k++){
           const j=a.pts[19+k]
           metrics.glove=Math.min(metrics.glove??5,j.y-floor(j))
           const heel=a.pts[29+k],toe=a.pts[31+k]
           metrics.foot=Math.min(metrics.foot??5,heel.y-floor(heel),toe.y-floor(toe))
         }
         if(!Number.isFinite(a.pts[0].x))throw Error('Invalid pose')
       }
     }
     render()
     return {hits,time:frames/60-2.7,metrics}
   }
 })
 const list=process.argv[2]?[process.argv.slice(2).map((a,i)=>i===1?a:Number(a))]:[[2,'KeyA',2,3],[2,'KeyD',2,3],[3,'KeyD',.5,3],[3,'KeyA',2,3],[2,'KeyF',2,3,4],[2,'KeyH',2,3,3],[3,'KeyD',.5,4,2]]
 for(const [g,k,when,lens,seat=1] of list){
   const offset=g===2?(['KeyA','KeyH'].includes(k)?2.11:3.31):(k==='KeyA'?3.11:2.73)
   const name='impact-'+g+k[3]+'-'+lens
   if(reports.length)await p.evaluate(()=>__park.menus.map())
   let last=0,out
   for(const [i,time] of [offset+.18,offset+.84,offset+1.55,offset+2.28,offset+3.55].entries()){
     const frame=Math.round((time+2.7)*60)
     out=await p.evaluate(args=>demo(...args),[!i,g,k,when,lens,frame-last,seat]);last=frame
     if(!process.env.NO_PHOTOS)await p.screenshot({path:'qa/'+name+'-'+i+'.jpg',quality:91})
   }
   console.log(name,JSON.stringify(out.hits),JSON.stringify(out.metrics))
   for(const [part,d] of Object.entries(out.metrics))assert.ok(d>=-1e-5, name+' '+part+' '+d)
   if(!process.argv[2])assert.ok(out.hits.some(v=>v[1]===seat-1&&v[3]),name+' expected a fall')
   reports.push({g,k,when,lens,seat,...out})
 }
 assert.deepEqual(errors,[])
 await writeFile('qa/impact-check.json',JSON.stringify(reports,null,2))
}finally{await browser.close()}
