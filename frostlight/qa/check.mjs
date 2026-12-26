import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
page.on('pageerror',e=>errors.push(e.stack))
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,320))})
try{
 await page.goto((process.env.TEST_SERVER||pathToFileURL('play/冰雪大世界.html').href)+'?qa=1')
 await page.waitForFunction(()=>!!window.__park)
 await page.locator('[data-n="4"]').click()
 await page.locator('#go').click()
 await page.keyboard.press('m')
 const report=await page.evaluate(()=>{
   const {app,land,menus,simulate,render}=window.__park,players=app.players
   const check=(test,label)=>{if(!test)throw new Error(label)}
   const $=s=>document.querySelector(s)
   const run=n=>{for(let k=0;k<Math.round(n*30);k++)simulate(1/30)}
   const down=(code)=>window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   const up=(code)=>window.dispatchEvent(new KeyboardEvent('keyup',{code}))
   const click=code=>{down(code);run(.05);up(code);run(.04)}
   const selected=i=>{if(!app.paused)menus.map();$('[data-d="'+i+'"]').click()}
   const finite=()=>{for(let p of players)check([...p.person.root.position,...p.camera.position,...p.camera.quaternion].every(Number.isFinite),'NaN P'+p.i)}
   check(players.length===4,'four panels')
   check($('#race').getBoundingClientRect().bottom<=innerHeight,'map button below fold')
   const tracks=land.tracks.map(track=>{
     let meters=0
     for(let i=0;i<track.length;i++)meters+=track.at(i).distanceTo(track.at(i+1))
     check(Math.abs(meters-track.length)<.0001,'length')
     return +meters.toFixed(2)
   })
   menus.close()
   const pads=Array.from({length:4},()=>({axes:[0,-1],buttons:Array.from({length:4},()=>({pressed:false}))}))
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>pads})
   run(.84)
   for(const p of players)check(p.pos.z<14&&p.pad,'virtual gamepad '+p.i)
   for(let pad of pads){pad.axes[1]=0;pad.buttons[3].pressed=true}
   run(.1);check(players.every(p=>p.first),'pad Y switch')
   delete navigator.getGamepads
   for(const p of players){p.first=false;app.warp(p)}
   const controls=['KeyW','ArrowUp','KeyI','KeyT'],actions=['KeyE','Enter','KeyO','KeyY'],exits=['KeyQ','ShiftRight','KeyU','KeyV']
   controls.forEach(down);run(.81);controls.forEach(up)
   for(const p of players)check(p.pos.z<14,'movement '+p.i)
   for(const [x,z] of [[-6,10],[0,-32],[39,-5],[75,30],[-48,23],[6,57]]){
     players[0].pos.set(x,0,z);players[0].speed=0;run(.06)
   }
   render()
   check($('.hud .gold').textContent.includes('6/6'),'snowflake hunt')
   click('KeyR');check(players[0].first,'POV switch');click('KeyR')
   for(let id=0;id<8;id++){
     selected(id);$('#warp').click();run(.1)
     check(players[0].near?.id===id,'gate '+id)
     click('KeyE');check(players[0].run?.g.id===id,'enter '+id)
     click('KeyQ');finite()
   }
   for(let j=0;j<4;j++){
     selected(j);$('[data-p="'+j+'"]').click();$('#join').click();run(.04)
   }
   run(3.5);finite();check(players.every((p,i)=>p.run.g.id===i),'independent modes')
   exits.forEach(down);run(.1);exits.forEach(up);run(.1);finite()
   const results=[]
   for(const id of [0,1,2,3,4,5,6,7]){
     selected(id);$('#race').click()
     check(players.every(p=>p.run.g.id===id),'join '+id)
     if(id<=3)controls.forEach(down)
     run(3)
     if(id===6)for(let j=0;j<3;j++){
       actions.forEach(down);run(.89);actions.forEach(up);run(20)
     }
     if(id===7)for(let j=0;j<25;j++){
       actions.forEach(down);run(.345+j%4*.12);actions.forEach(up);run(1.3)
     }
     for(let k=0;k<90&&!players.every(p=>p.done);k++)run(1)
     controls.forEach(up);run(.6);finite();render()
     const scores=players.map(p=>p.done?.score??p.state.stat)
     results.push(scores)
     check(players.every(p=>!!p.done),'incomplete '+id+JSON.stringify(scores))
     click('KeyE');check(players[0].run&&!players[0].done,'restart '+id)
     exits.forEach(down);run(.12);exits.forEach(up);run(.08);finite()
     check(players.every(p=>!p.run),'exit '+id)
   }
   check(players.every(p=>p.stamps.size===8),'collect stamps')
   app.home();app.play(3);run(.1);render();finite()
   const threeSplit=players.map(p=>p.rect)
   app.home();app.play(2);run(.1);render();finite()
   const twoSplit=players.map(p=>p.rect)
   app.home();app.play(1);run(.1);render();finite()
   return {tracks,results,threeSplit,twoSplit,stamps:players[0].stamps.size,virtualGamepads:4,goldenFlakes:6}
 })
 console.log(JSON.stringify({report,errors}))
 if(errors.length)throw new Error('browser errors')
 await writeFile('qa/test-results.json',JSON.stringify(report,null,2))
}finally{if(errors.length)console.error(errors);await browser.close()}
