import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const base=new URL(process.argv[2])
const browser=await chromium.launch({channel:'chrome',headless:true})
async function check(width,height,touch){
  const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
  p.setDefaultTimeout(10000)
  p.setDefaultNavigationTimeout(32000)
  const errors=[]
  let step='catalog'
  try{
    const act=selector=>p.locator(selector)[touch?'tap':'click']()
    const response=await p.goto(base.href,{waitUntil:'domcontentloaded'})
    assert(response.ok())
    step='search and select'
    await act('#search')
    await p.fill('#query','方块狂飙')
    await act('#tiles .result:has([data-id="block-rush"])')
    const entry='#start[href="./block-rush/"]'
    await p.locator(entry).waitFor()
    if(!touch){
      step='cover and preview'
      await p.waitForFunction(()=>document.querySelector('#art img[src$="/block-rush.webp"]')?.naturalWidth>=1500 &&
        document.querySelector('#rail [data-id="block-rush"] img')?.naturalWidth>0)
      await p.waitForFunction(()=>{
        const v=document.querySelector('#footage video.visible')
        return v && v.loop && !v.paused && v.currentTime>0 && v.duration>=10 && v.duration<=15 &&
          v.src.endsWith('/hub/previews/block-rush.mp4')
      },null,{timeout:30000})
      step='favorites and links'
      await act('#save')
      assert(JSON.parse(await p.evaluate(()=>localStorage.getItem('ai-gta:favorites:v1'))).includes('block-rush'))
      await act('#more')
      assert.equal(await p.locator('#info a[download]').count(),2)
      await p.keyboard.press('Escape')
    }
    p.on('pageerror',e=>errors.push(e.name))
    p.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status())})
    p.on('websocket',()=>errors.push('unexpected websocket'))
    await act(entry)
    step='game assets'
    await p.waitForURL(new URL('block-rush/',base).href)
    await p.waitForFunction(()=>document.images.length>0 && [...document.images].every(i=>i.naturalWidth>0))
    step='multiplayer guide'
    await act('[data-do=online]')
    const info=p.locator('dialog[open][data-id=offline]')
    await info.waitFor()
    assert.match(await info.locator('a').getAttribute('href'), /block-rush#好友联机$/)
    await act('dialog .close')
    step='99-player solo'
    await act('#home [data-do=solo]')
    await act('[data-key=size][data-value="99"]')
    await act('[data-do=startSolo]')
    await p.waitForFunction(()=>document.querySelector('#total').textContent.trim().endsWith('/ 99') && document.querySelector('#count').hidden)
    if(touch){
      step='touch layout'
      const key=k=>'.touchbar [data-move='+k+']'
      const [d,l,r]=await Promise.all(['drop','left','right'].map(k=>p.locator(key(k)).boundingBox()))
      assert(d && l && r && d.x>=0 && d.y>=0 && l.y+l.height<=height+1 && r.y+r.height<=height+1)
      assert(d.y+d.height<Math.min(l.y,r.y) && l.x+l.width<=r.x)
      assert(d.x<=l.x+1 && d.x+d.width>=r.x+r.width-1 && d.x+d.width<=width/2+1)
      step='touch controls'
      for(const k of ['left','right','drop']) await act(key(k))
    }else for(const k of ['ArrowLeft','ArrowRight','Space']) await p.keyboard.press(k)
    step='score'
    await p.waitForFunction(()=>+document.querySelector('#score').textContent>0)
    assert.deepEqual(errors,[])
    console.log('PASS',width,height,'catalog, guide, 99-player solo,',touch?'touch layout':'keyboard','score',await p.textContent('#score'))
  }catch(e){
    console.error('FAIL',width,height,step,e.message,errors)
    process.exitCode=1
  }finally{await p.close()}
}
try{
  await Promise.all([check(1366,768,false),check(956,440,true),check(390,844,true)])
}finally{await browser.close()}
