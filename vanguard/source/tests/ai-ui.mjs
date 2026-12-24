// node tests/ai-ui.mjs [--pages] [--desktop|--mobile] [--duel]
// Model traffic is always restricted to this script's ephemeral loopback port.
import {createServer} from 'node:http'
import {setTimeout as delay} from 'node:timers/promises'
import {chromium,devices} from 'playwright'
const flags=new Set(process.argv.slice(2))
const live=flags.has('--pages'), probe=flags.has('--check-service')
const game=new URL('https://shfzhangjian.github.io/AI_GTA/vanguard/')
const file=live||probe?null:'dist/index.html'
const routes={openai:'/v1/chat/completions',ollama:'/api/chat'}
const model='local-browser-fixture'
const dummy='fictional-ui-fixture-only'
const body=JSON.stringify({action:'infantry',reason:'测试'})
const start=Date.now()
const log=(...args)=>console.log(Math.floor((Date.now()-start)/1000)+'s',...args)
let stage='launch',session,base
const check=(condition,what)=>{if(!condition){stage=what;throw Error('Assertion failed')}}
const wait=async(what,predicate,timeout=14000)=>{
  stage=what
  const until=Date.now()+timeout
  while(Date.now()<until){
    if(await predicate())return
    await delay(100)
  }
  throw Error('Timed out')
}
const server=createServer(async(req,res)=>{
  const send=(code,obj)=>{
    res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
    res.end(obj?JSON.stringify(obj):'')
  }
  if(req.socket.remoteAddress!=='127.0.0.1'||req.headers.host!==new URL(base).host||req.headers.origin!==game.origin)
    return send(403)
  res.setHeader('Access-Control-Allow-Origin',game.origin)
  res.setHeader('Vary','Origin')
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type, Accept')
  res.setHeader('Access-Control-Allow-Private-Network','true')
  const s=session
  if(!s)return send(503)
  if(req.method==='OPTIONS'){s.cors++;return send(204)}
  const provider=Object.keys(routes).find(id=>routes[id]===req.url)
  if(req.method!=='POST'||!provider||(s.side!=='duel'&&provider!==s.provider)){s.invalid++;return send(404)}
  const red=s.side==='duel'&&provider==='ollama'
  let payload=''
  for await(const chunk of req){
    if(payload.length+chunk.length>512000){s.invalid++;return send(413)}
    payload+=chunk
  }
  let valid=false
  try{
    const data=JSON.parse(payload)
    valid=data.model===model+(red?'-red':'')&&Array.isArray(data.messages)&&data.messages.some(m=>m.role==='user'&&m.content)&&
      !data.stream&&!payload.includes(dummy)&&
      (provider==='openai'?req.headers.authorization==='Bearer '+dummy:!req.headers.authorization)
    if(s.side==='duel'){
      const brief=JSON.parse(data.messages.find(m=>m.role==='user').content)
      valid=valid&&brief.team===Number(red)&&Number.isFinite(brief.pop)&&Boolean(brief.actions?.[red?'tank':'infantry'])
      if(!s.first[brief.team])s.first[brief.team]={pop:brief.pop,time:brief.seconds}
    }
  }catch{}
  if(!valid){s.invalid++;return send(400,{error:{message:'Unexpected request shape'}})}
  s.posts++
  if(s.fail)return send(503,{error:{message:'模拟服务暂不可用'}})
  const message={role:'assistant',content:red?JSON.stringify({action:'tank',reason:'红方测试'}):body}
  return send(200,provider==='openai'?{choices:[{index:0,message,finish_reason:'stop'}]}:{message,done:true})
})
await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
server.unref()
base='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const vis=(p,sel)=>p.locator(sel).first().isVisible()
const txt=(p,sel)=>p.locator(sel).first().textContent({timeout:2000}).catch(()=>'')
const click=async(p,sel)=>{
  stage='click '+sel
  const b=p.locator(sel).first()
  if(session.mobile)await b.tap()
  else await b.click()
}
async function open(s){
  const c=s.context=await browser.newContext({
    ...(s.mobile?devices['Pixel 7 landscape']:{viewport:{width:1320,height:810}}),
    deviceScaleFactor:1,locale:'zh-CN',serviceWorkers:'block'
  })
  await c.grantPermissions(['local-network-access'],{origin:game.origin})
  await c.routeWebSocket('**/*',ws=>{s.remote++;ws.close()})
  await c.route('**/*',async r=>{
    const req=r.request(),u=new URL(req.url())
    if(u.href===game.href&&req.method()==='GET'&&req.resourceType()==='document'){
      const headers={'Content-Security-Policy':"default-src 'none'; connect-src "+base+" data: blob:; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; worker-src blob:; font-src data:; form-action 'none'"}
      if(probe)return r.fulfill({headers,contentType:'text/html',body:'<!doctype html><title>Loopback check</title>'})
      if(live){
        const response=await r.fetch({maxRedirects:0})
        if(response.status()!==200)return r.abort('failed')
        return r.fulfill({response,headers:{...response.headers(),...headers}})
      }
      return r.fulfill({path:file,contentType:'text/html; charset=utf-8',headers})
    }
    if(u.origin===base&&['OPTIONS','POST'].includes(req.method()))return r.continue()
    if(['http:','https:'].includes(u.protocol)){s.remote++;return r.abort('blockedbyclient')}
    return r.continue()
  })
  const p=s.p=await c.newPage()
  p.setDefaultTimeout(14000)
  p.on('pageerror',()=>s.errors++)
  await p.exposeFunction('reportBlockedRequest',()=>{s.remote++})
  await p.addInitScript(()=>document.addEventListener('securitypolicyviolation',e=>{
    if(e.violatedDirective==='connect-src')window.reportBlockedRequest()
  }))
  stage='load gameplay document'
  const response=await p.goto(game.href,{waitUntil:'domcontentloaded',timeout:45000})
  check(response?.ok(),'document HTTP status')
  // Removing CDP Fetch interception lets Chromium run its own OPTIONS preflight.
  // The document CSP still allows only this loopback server.
  await c.unrouteAll({behavior:'wait'})
  if(!probe)await p.locator('#hud').waitFor({state:'visible',timeout:30000})
  return p
}
async function serviceCheck(s){
  const reply=await s.p.evaluate(async({url,model,token})=>{
    const headers={'Content-Type':'application/json'}
    if(token)headers.Authorization='Bearer '+token
    const result=await fetch(url,{method:'POST',headers,body:JSON.stringify({model,messages:[{role:'user',content:'local fixture'}],stream:false})})
    return result.json()
  },{url:base+routes[s.provider],model,token:s.provider==='openai'?dummy:null})
  check((reply.choices?.[0].message.content||reply.message?.content)===body,'loopback response')
  log('Loopback probe',s.provider,'OK','POST',s.posts,'OPTIONS',s.cors)
}
async function settings(p){
  await click(p,'[data-action=settings],#settings')
  await click(p,'[data-menu=ai]')
  stage='settings dialog'
  await p.locator('#ai-settings').waitFor({state:'visible'})
}
async function configure(s){
  const p=s.p
  stage='local AI configuration'
  await p.locator('#ai-provider').selectOption(s.provider)
  await p.locator('#ai-side').selectOption(s.side)
  await p.locator('#ai-url').fill(base+(s.provider==='openai'?'/v1':''))
  await p.locator('#ai-model').fill(model)
  if(s.provider==='openai')await p.locator('#ai-key').fill(dummy)
  if(s.side==='duel'){
    await p.locator('#ai-red-provider').selectOption('ollama')
    await p.locator('#ai-red-url').fill(base)
    await p.locator('#ai-red-model').fill(model+'-red')
  }
  const field=p.locator('#ai-interval')
  if(await field.evaluate(e=>e.tagName)==='SELECT')await field.selectOption('5')
  else await field.fill('5')
}
async function storage(s){
  const leaked=await s.p.evaluate(value=>[localStorage,sessionStorage].some(k=>Object.values(k).some(v=>v.includes(value)))||
    document.body.innerText.includes(value),dummy)
  check(!leaked,'no dummy credential in visible text or local/session storage')
}
async function run(s){
  const p=await open(s)
  if(probe)return serviceCheck(s)
  // Wait past one interval before enabling an AI. Check opening and closing settings also makes no model request.
  await delay(5500)
  check(!await vis(p,'#ai-console'),'console hidden by default')
  await settings(p)
  check(await p.locator('#ai-side option[value=opponent]').isEnabled(),'solo opponent option available')
  check(await p.locator('#ai-key').getAttribute('type')==='password','credential input masked')
  check(await p.locator('#ai-interval').getAttribute('min')==='5','five second minimum interval')
  await configure(s)
  await click(p,'#ai-cancel')
  await wait('settings close on cancel',async()=>!await vis(p,'#ai-settings'))
  check(!s.posts&&!s.cors&&!s.remote&&!s.invalid,'no network activity by default or on cancel')
  if(await vis(p,'[data-menu=ai]'))await click(p,'[data-menu=ai]')
  else await settings(p)
  await configure(s)
  log(s.provider,s.mobile?'mobile':'desktop','default and cancel made no requests')
  const initial=Number(await txt(p,'#pop'))
  await p.evaluate(()=>{
    const q=document.getElementById('queue')
    window.__fixtureInfantry=false
    new MutationObserver(()=>{if(q.querySelector('button[title*="步兵"]'))window.__fixtureInfantry=true}).observe(q,{childList:true})
  })
  await click(p,'#ai-connect')
  await wait('connect and show AI console',async()=>s.posts>0&&await vis(p,'#ai-console')&&!await vis(p,'#ai-settings'))
  await storage(s)
  check(s.cors>0,'browser ran the cross-origin preflight')
  check(await p.locator('#ai-key').inputValue()==='','credential input cleared after connection')
  check((await txt(p,'#ai-status')).trim().length>0,'console status visible')
  await wait('decision appears in history',async()=>/测试|步兵/.test(await txt(p,'#ai-history')))
  if(s.side==='duel'){
    check(s.first[0]&&s.first[1]&&s.first[0].time===s.first[1].time,'both AIs saw the opening turn')
    await wait('both decisions logged under the right team',()=>p.locator('#ai-history article').evaluateAll(rows=>
      rows.some(r=>/蓝方.*步兵/.test(r.textContent))&&rows.some(r=>/红方.*坦克/.test(r.textContent))))
    const populations=[]
    for(const team of [1,0]){
      await click(p,'#watch-bar [data-watch-team="'+team+'"]')
      const expected=s.first[team].pop+(team===1?3:1)
      await wait('watch '+(team?'red tank':'blue infantry')+' population after first command',async()=>Number(await txt(p,'#pop'))===expected,3500)
      populations[team]=expected
    }
    check(await vis(p,'#ai-share'),'spectator invitation available')
    log('Duel records and team switching passed','blue infantry',s.first[0].pop,'to',populations[0],'red tank',s.first[1].pop,'to',populations[1])
  }
  if(s.side==='advice'){
    check(initial===Number(await txt(p,'#pop'))&&!await p.evaluate(()=>window.__fixtureInfantry),'advice leaves production unchanged')
    await click(p,'#ai-apply')
  }
  if(s.side!=='duel'){
    await wait('infantry queued and population changed',async()=>Number(await txt(p,'#pop'))>initial&&await p.evaluate(()=>window.__fixtureInfantry))
    log(s.provider,s.side,'infantry queue observed, population',initial,'to',Number(await txt(p,'#pop')))
  }
  await click(p,'#ai-fold')
  await wait('collapse console',async()=>!await vis(p,'#ai-history'))
  await click(p,'#ai-fold')
  await wait('expand console',()=>vis(p,'#ai-history'))
  await click(p,'#ai-pause')
  await wait('pause control changes to resume',async()=>/恢复|继续/.test(await txt(p,'#ai-pause')))
  const before=s.posts
  await delay(5700)
  check(s.posts===before,'no calls during pause')
  await click(p,'#ai-pause')
  await wait('resume automatic interval',()=>s.posts>before,9000)
  const after=s.posts
  await click(p,'#ai-decide')
  await wait('manual decision request',()=>s.posts>after,4000)
  await storage(s)
  log(s.provider,'pause, resume and manual decision passed')
  if(s.mobile){
    await click(p,'#ai-config')
    await click(p,'#ai-disconnect')
  }else await click(p,'#ai-stop')
  await wait('console hidden after disconnect',async()=>!await vis(p,'#ai-console'))
  const stopped=s.posts
  await delay(5400)
  check(s.posts===stopped,'requests stop after disconnect')
  if(!await vis(p,'#ai-settings'))await settings(p)
  await configure(s)
  s.fail=true
  await click(p,'#ai-connect')
  await wait('HTTP failure visible to player',async()=>{
    if(s.posts<=stopped)return false
    for(const selector of ['#ai-message','#ai-status','#ai-history']){
      if(await vis(p,selector)&&/503|失败|不可用|错误|异常|暂时|未能/.test(await txt(p,selector)))return true
    }
    return false
  })
  await storage(s)
  check(!s.remote&&!s.errors&&!s.invalid,'no attempted remote model traffic, invalid payloads or page errors')
  log(s.provider,'disconnect and visible 503 passed','POST',s.posts,'OPTIONS',s.cors)
}
async function fail(s){
  let visible=[],labels=[]
  try{
    visible=await s.p.evaluate(()=>['#ai-settings','#ai-console','#ai-apply','#ai-history','#ai-message','#ai-pause','#modal'].filter(sel=>document.querySelector(sel)?.getClientRects().length))
    const status=await s.p.evaluate(()=>['#ai-status','#ai-message','#ai-history','#ai-pause'].map(sel=>document.querySelector(sel)?.textContent||'').join(' '))
    labels=['暂停','恢复','继续','失败','密钥','错误','等待','连接','测试','步兵','中断','503','无效','超时','拒绝','不可用','支持','安全','请求','停止','执行','建议','冷却'].filter(label=>status.includes(label))
  }catch{}
  log('FAILED',s.provider,stage,{posts:s.posts,cors:s.cors,invalid:s.invalid,blocked:s.remote,errors:s.errors,visible,labels})
}
try{
  log(probe?'Service only':live?'Pages with loopback fixture':'Local HTML with loopback fixture')
  const scenarios=flags.has('--duel')&&!probe?[['openai',flags.has('--mobile'),'duel']]:[['openai',false,'advice'],['ollama',true,'auto']]
  for(const [provider,mobile,side] of scenarios){
    if(mobile?flags.has('--desktop'):flags.has('--mobile'))continue
    session={provider,mobile,side,first:[],posts:0,invalid:0,cors:0,remote:0,errors:0,fail:false}
    try{await run(session)}
    catch{await fail(session);process.exitCode=1}
    finally{await session.context?.close().catch(()=>{});session=null}
  }
}finally{
  await browser.close()
  server.close()
  server.closeAllConnections()
}
