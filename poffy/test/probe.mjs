import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',headless:true})
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
p.on('console',e=>console.log(e.type(),e.text().slice(0,150)))
let failures=0
p.on('pageerror',e=>{console.log(e);failures++})
await p.goto(pathToFileURL('index.html').href)
await p.evaluate(()=>document.fonts.ready)
await p.click('#enter')
await p.click('[data-view=tilt]')
for(const [width,height] of [[1440,900],[390,844],[768,1024],[1024,768],[600,400],[812,375],[375,667],[800,800],[320,480],[740,662]]){
 await p.setViewportSize({width,height})
 for(const angle of [16,32,47])for(const spin of [-12,-6,0,12]){
  let fail=await p.evaluate(({angle,spin})=>{
    const $=s=>document.querySelector(s)
    $('#game').style.setProperty('--spin',spin+'deg')
    $('#game').style.setProperty('--tilt',angle+'deg')
    const wrong=[]
    const pt=(r)=>[(r.left+r.right)/2,(r.top+r.bottom)/2]
    for(const e of document.querySelectorAll('.cell')){
      const b=(e.querySelector('img')||e).getBoundingClientRect()
      const t=document.elementFromPoint(...pt(b))
      if(t?.closest('.cell')!==e)wrong.push([+e.dataset.i,t?.id||t?.className||t?.tagName])
      if(b.left<0||b.right>innerWidth||b.top<0||b.bottom>innerHeight)wrong.push([+e.dataset.i,'crop'])
    }
    for(const e of document.querySelectorAll('button')){
      const b=e.getBoundingClientRect()
      if(!b.width||!b.height)continue
      if(document.elementFromPoint(...pt(b))?.closest('button')!==e)wrong.push([e.id||e.innerText,'hidden'])
    }
    return wrong
  },{angle,spin})
  if(fail.length){failures+=fail.length;console.log(width,height,angle,spin,JSON.stringify(fail))}
 }
}
await browser.close()
if(failures)throw Error(failures+' hit target failures')
console.log('3D hit testing passed on 120 layouts')
