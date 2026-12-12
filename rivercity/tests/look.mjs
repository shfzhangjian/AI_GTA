import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
 const p=await b.newPage({viewport:{width:Number(process.argv[2])||1550,height:Number(process.argv[3])||925}})
 p.on('console',m=>console.log(m.text().slice(0,1700)))
 p.on('pageerror',e=>console.log(e))
 await p.goto(pathToFileURL('index.html').href+'#test')
 await p.waitForFunction(()=>!document.querySelector('#loading'),null,{timeout:10000})
 await p.waitForTimeout(700)
 await p.screenshot({path:'tests/screen.png'})
 if(process.argv[4]){
 await p.evaluate(()=>window.w.focus(14+13*28,310))
 await p.waitForTimeout(1300)
 await p.screenshot({path:'tests/detail.png'})
 await p.evaluate(()=>window.w.night())
 await p.waitForTimeout(1000)
 await p.screenshot({path:'tests/night.png'})
 }
}finally{await b.close()}
