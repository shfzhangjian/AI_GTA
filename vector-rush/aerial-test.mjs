import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await p.goto('http://localhost:8787')
 await p.click('#settings');await p.selectOption('#view','3');await p.click('#apply')
 await p.click('#solo')
 await p.waitForFunction(()=>parseInt(document.querySelector('#speed b').textContent)>70)
 await p.keyboard.down('Space');await p.waitForTimeout(250)
 await p.screenshot({path:'aerial.jpg',quality:93})
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(100)
 await p.screenshot({path:'aerial-mobile.jpg',quality:91})
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(100)
 await p.screenshot({path:'aerial-portrait.jpg',quality:91})
}finally{await b.close()}
