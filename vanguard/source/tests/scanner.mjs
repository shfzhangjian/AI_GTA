// A synthetic camera fixture exercises getUserMedia, the live decoder and
// stream cleanup without ever opening a real camera.
import {chromium} from 'playwright'
import QRCode from 'qrcode'
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const root='https://shfzhangjian.github.io/AI_GTA/vanguard/'
const code='VGSCANTEST234567'
const qr=QRCode.create(root+'#room='+code).modules
const dir=mkdtempSync(join(tmpdir(),'vanguard-test-'))
const path=join(dir,'camera.y4m')
const frame=Buffer.alloc(640*480*1.5,128)
frame.fill(235,0,640*480)
const step=Math.floor(400/qr.size)
for(let y=0;y<qr.size;y++)for(let x=0;x<qr.size;x++)if(qr.get(y,x)){
  for(let i=0;i<step;i++){
    const start=(y*step+i+40)*640+120+x*step
    frame.fill(16,start,start+step)
  }
}
writeFileSync(path,Buffer.concat([Buffer.from('YUV4MPEG2 W640 H480 F10:1 Ip A1:1 C420jpeg\n'),
  ...Array.from({length:10},()=>[Buffer.from('FRAME\n'),frame]).flat()]))
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader',
  '--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+path]})
try{
  const html=readFileSync('dist/index.html')
  for(const width of [1280,390]){
    const p=await browser.newPage({permissions:['camera'],viewport:{width,height:816},isMobile:width<500,hasTouch:width<500})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    if(!process.argv.includes('--pages'))await p.route(root+'**',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}))
    await p.goto(root+'?mode=online')
    await p.click('[data-menu="scan"]')
    await p.evaluate(()=>{
      const v=document.querySelector('#scanner video')
      v.addEventListener('playing',()=>window.scannedTrack=v.srcObject.getVideoTracks()[0])
    })
    await p.click('#scan-camera')
    await p.waitForSelector('.invited #code',{timeout:15000})
    assert.equal(await p.inputValue('#code'),code)
    assert.equal(await p.evaluate(()=>window.scannedTrack.readyState),'ended')
    assert.equal(await p.locator('#scanner').count(),0)
    assert.deepEqual(errors,[])
    console.log(width,'px QR camera invite and video track cleanup passed.')
    await p.close()
  }
}finally{await browser.close();rmSync(dir,{recursive:true,force:true})}
