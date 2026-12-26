import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const errors=[]
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1120,height:630}})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL('play/冰雪大世界.html').href+'?qa=1')
 await page.waitForFunction(()=>!!window.__park)
 await page.click('[data-n="4"]');await page.click('#go');await page.keyboard.press('m')
 const snap=async (name,commands)=>{
   const info=await page.evaluate(commands=>{
     const {app,menus,simulate,render}=__park
     if(app.paused)menus.close()
     for(const a of commands){
       if(typeof a==='number'){for(let k=0;k<Math.round(a*60);k++)simulate(1/60);continue}
       if(a.startsWith('@')){
         menus.map()
         document.querySelector('[data-d="'+a[1]+'"]').click()
         document.querySelector('#race').click()
         continue
       }
       const code=a.slice(1)
       if(a[0]!=='-')window.dispatchEvent(new KeyboardEvent('keydown',{code}))
       if(a[0]!=='+')window.dispatchEvent(new KeyboardEvent('keyup',{code}))
     }
     render();menus.pause();document.querySelector('#veil').style.visibility='hidden'
     return app.players.map(p=>[p.mode,p.lens,p.person.root.position.toArray().map(x=>+x.toFixed(2)),p.groundSpeed?.toFixed(1)])
   },commands)
   console.log(name,JSON.stringify(info))
   await page.screenshot({path:'qa/close-'+name+'.jpg',quality:89})
 }
 const w=['+KeyW','+ArrowUp','+KeyI','+KeyT']
 await snap('front',['!Digit2','!KeyC','!KeyC','!KeyC','+ShiftLeft',...w,1.1])
 await snap('walk',['!Digit1','!KeyC','!KeyC','+ShiftLeft',...w,1.2])
 await snap('run',['-ShiftLeft',...w,1.32])
 await snap('turn',[...w,'+KeyD','+ArrowRight','+KeyL','+KeyH',.51])
 await snap('split',['-KeyD','-ArrowRight','-KeyL','-KeyH','!Digit0',...w,.42])
 await snap('ski',['@2','!Digit1',...w,4.4])
 await snap('ski-front',['!KeyC',...w,2.35])
 await snap('ski-back',['!KeyC','!KeyC','+KeyD',.52])
 await snap('skate',['@3',...w,5.1])
 await snap('ice-turn',['!KeyC',...w,1.62])
 await snap('ice-front',['!KeyC',...w,1])
 assert.deepEqual(errors,[])
}finally{await browser.close()}
