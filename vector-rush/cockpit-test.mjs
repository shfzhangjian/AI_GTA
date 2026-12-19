import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1152,height:648}})
 p.on('pageerror',console.error)
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,400))})
 await p.goto('http://localhost:8787')
 await p.click('#prefView')
 await p.click('#solo')
 await p.waitForFunction(()=>parseInt(document.querySelector('#speed b').textContent)>130)
 await p.screenshot({path:'cockpit.jpg',quality:91})
 await p.keyboard.press('c')
 await p.waitForTimeout(750)
 await p.screenshot({path:'above.jpg',quality:90})
 console.log(await p.innerText('#hud'))
}finally{await b.close()}
