import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
mkdirSync('checks',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:+process.argv[3]||1440,height:+process.argv[4]||900}})
 page.on('pageerror',e=>console.error(e.stack))
 page.on('console',e=>{if(e.type()!=='warning'||e.text().includes('THREE'))console.log(e.text().slice(0,300))})
 await page.goto('http://127.0.0.1:5417/')
 await page.waitForSelector('#load',{state:'detached',timeout:18000})
 const shot=async id=>{await page.waitForTimeout(650);await page.screenshot({path:'checks/'+id+'.jpg',quality:94})}
 await shot(process.argv[2]||'lobby')
 if(process.argv[5]){
   for(const name of process.argv.slice(5)){
     await page.locator(name.startsWith('#')?name:'[data-act="'+name+'"]').first().click()
     await shot(name)
   }
 }
}finally{await browser.close()}
