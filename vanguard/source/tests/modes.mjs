// Run after npm run build. Drive only the shipped UI in a fresh context for
// each device. Save diagnostics separately from the main browser suite.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const output=resolve('checks/modes')
mkdirSync(output,{recursive:true})
const game=pathToFileURL(resolve('dist/index.html')).href
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
async function play(name,viewport,touch){
  const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?1.5:1})
  page.setDefaultTimeout(15000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.stack||e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const el=s=>page.locator(s)
  const press=(s,options)=>touch?el(s).tap(options):el(s).click(options)
  const text=s=>el(s).textContent()
  const shot=stage=>page.screenshot({path:resolve(output,name+'-'+stage+'.jpg'),quality:92,animations:'disabled'})
  const visible=s=>el(s).waitFor({state:'visible'})
  const hidden=s=>el(s).waitFor({state:'hidden'})
  const mode=async (expected,map)=>{
    await hidden('#modal')
    await visible('#game')
    assert.equal(await text('#mode'),expected)
    assert.equal(await text('#mapname'),map)
    assert.equal(await el('#game').evaluate(c=>c.width>0&&c.height>0),true)
  }
  try {
    await page.goto(game)
    await visible('#hud')
    await press('#battle')
    await press('[data-menu="earth"]')
    await visible('#earth')
    assert.equal(await el('#zones [data-zone]').count(),8)
    assert.equal(await el('#zones [data-zone="5"]').count(),0)
    assert.equal(await el('#zones .active').getAttribute('data-zone'),'0')
    // The initial globe is centred on 30°E, 27°N. Project zone 7’s
    // marker onto the visible disc to test WebGL hit detection as well as
    // the accessible list. No internal gameplay or renderer hooks.
    const globe=el('#earth')
    await globe.scrollIntoViewIfNeeded()
    const {width,height}=await globe.boundingBox()
    assert(width>200&&height>200,name+' globe is not usable')
    const radius=.421*Math.min(width,height)
    await press('#earth',{position:{x:width/2+.225*radius,y:height/2+.236*radius}})
    await visible('#zones [data-zone="7"].active')
    assert.match(await text('#zoneInfo'),/蓝潮水道.*深蓝海峡/)
    // Allow the globe's animation loop to redraw the selected marker.
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    await shot('earth')
    // The same globe must switch campaigns without mixing pins or scores.
    for(const [chapter,ids] of [['1',[10,11,14,12,13,15,16,21]],['2',[9,18,19,17,20]]]){
      await el('#chapter').selectOption(chapter)
      const actual=await el('#zones [data-zone]').evaluateAll(buttons=>buttons.map(b=>+b.dataset.zone))
      assert.deepEqual(actual,ids)
      assert.equal(await text('#zoneProgress'),'0 / '+ids.length)
      await press('[data-zone="'+ids.at(-1)+'"]')
      assert.equal(await el('#zones .active').getAttribute('data-zone'),String(ids.at(-1)))
    }
    await el('#chapter').selectOption('0')
    assert.equal(await el('#zones .active').getAttribute('data-zone'),'7')
    const zone=touch?'8':'2'
    const destination=touch?'远洋前哨':'赤砂峡谷'
    await press('[data-zone="'+zone+'"]')
    assert.equal(await el('#zones .active').getAttribute('data-zone'),zone)
    assert((await text('#zoneInfo')).includes(destination))
    await el('#faction').selectOption('2')
    await el('#power').selectOption('0')
    await press('#invade')
    await mode('地球战役',destination)
    assert.equal(await el('#badge').getAttribute('title'),'灵能星裔')
    assert.equal(await el('#earth').count(),0)
    assert(await el('#defense').isHidden())
    await shot('campaign')

    await press('#battle')
    await press('[data-menu="defense"]')
    await visible('[data-menu="defense"].active')
    await press('[data-map="0"]')
    await visible('[data-map="0"].active')
    await press('[data-menu="start"]')
    await mode('守塔模式','苍松谷地')
    await visible('#defense')
    assert.match(await text('#defense b'),/第\s*1\s*\/\s*6\s*波/)
    assert.match(await text('#defense span'),/^\d+ 秒$/)
    await shot('prepare')
    await press('#defense [data-action="wave"]')
    await hidden('#defense [data-action="wave"]')
    assert.match(await text('#defense span'),/^余 [1-9]\d*$/)
    await press('#defense [data-action="front"]')
    await press('#tabs [data-tab="train"]')
    const population=Number(await text('#pop'))
    await press('#deck [data-key="infantry"]')
    await visible('#queue button[title*="突击步兵"]')
    assert.equal(Number(await text('#pop')),population+1,'training reserves population')
    await shot('production')
    await hidden('#queue')
    assert.equal(Number(await text('#pop')),population+1,'spawned infantry still counts after training')
    await visible('#defense')
    assert.deepEqual(errors,[],name+' errors: '+errors.join('\n'))
    console.log(name+' passed globe selection, campaign deployment, first wave and infantry training')
  } catch(error) {
    await shot('failed').catch(()=>{})
    if(errors.length)console.error(errors.join('\n'))
    throw error
  } finally {
    await page.close()
  }
}
try{
  await play('desktop',{width:1440,height:900},false)
  await play('mobile',{width:844,height:390},true)
  await play('portrait',{width:390,height:844},true)
}finally{await browser.close()}
