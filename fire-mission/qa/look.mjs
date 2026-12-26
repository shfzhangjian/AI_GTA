import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--disable-background-timer-throttling','--enable-unsafe-swiftshader','--disable-gpu-blocklist','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
try{
 const p=await browser.newPage({viewport:{width:1536,height:864}})
 p.on('pageerror',e=>console.error(e))
 p.on('console',e=>{if(e.type()!=='debug')console.log(e.text().slice(0,2000))})
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:5127')
 await p.waitForSelector('#loading[hidden]',{state:'attached',timeout:45000})
 console.log('loaded',await p.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
 const snap=async name=>{await p.waitForTimeout(650);await p.screenshot({path:'qa/'+name+'.jpg',quality:94})}
 await snap('main')
 if(process.argv.includes('short'))process.exitCode=0
 else{
 await p.keyboard.press('2');await snap('top')
 await p.keyboard.press('3');await snap('front')
 await p.click('button[data-gun="2"]');await snap('rocket')
 await p.click('button[data-gun="0"]')
 await p.click('#fire');await p.waitForTimeout(2300);await snap('shot')
 await p.waitForTimeout(1700);await snap('blast')
 await p.waitForSelector('#film[hidden]',{state:'attached',timeout:60000})
 await snap('after')
 await p.click('#replay');await p.waitForTimeout(1050);await p.click('#skip')
 await p.click('#campaign');await p.click('button[data-level="2"]');await p.click('#begin')
 await p.waitForSelector('#loading[hidden]',{state:'attached'})
 await snap('winter')
 await p.click('#target');await snap('winTop')
 }
}finally{await browser.close()}
