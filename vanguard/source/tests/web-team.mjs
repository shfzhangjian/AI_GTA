// node tests/web-team.mjs [--pages] [--islands|--quartet|--airport] [--versus|--coop] [--players=2|4] [--upload|--no-upload]
// The only request routed in local mode is the gameplay HTML document.
// No service mocks, session sharing, camera permissions or logged invitations.
import {chromium,devices} from 'playwright'
import {PNG} from 'pngjs'
import jsqr from 'jsqr'
import {setTimeout as delay} from 'node:timers/promises'

const args=process.argv.slice(2)
const live=args.includes('--pages')
const airport=args.includes('--airport')
const quartet=args.includes('--quartet')
const islands=quartet||args.includes('--islands')
const base=new URL('https://shfzhangjian.github.io/AI_GTA/vanguard/')
const entry=live?null:'dist/index.html'
const count=Number(args.find(x=>x.startsWith('--players='))?.split('=')[1]||4)
if(![2,4].includes(count))throw new Error('Choose 2 or 4 players')
const modes=airport?['coop']:args.includes('--versus')?['versus']:args.includes('--coop')?['coop']:['versus','coop']
const menu=key=>'[data-menu="'+key+'"]'
const time=()=>Math.round((Date.now()-start)/1000)
const start=Date.now()
const log=(...msg)=>console.log(time()+'s',...msg)
let stage='browser startup'
const check=(condition,description)=>{if(!condition){stage=description;throw new Error('Check failed')}}
const wait=async (fn,label,ms=45000)=>{
  stage=label
  const end=Date.now()+ms
  do{
    if(await fn())return
    await delay(175)
  }while(Date.now()<end)
  throw new Error('Time limit')
}
const browser=await chromium.launch({channel:'chrome',headless:true,args:[
  '--enable-unsafe-swiftshader','--disable-background-timer-throttling',
  '--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding'
]})
const users=[]
const active=async(p,sel)=>p.locator(sel).first().isVisible()
const text=async(p,sel)=>p.locator(sel).first().textContent()
async function press(user,sel){
  stage=user.label+' action '+sel
  const target=user.p.locator(sel).first()
  await user.p.bringToFront()
  if(user.mobile)await target.tap()
  else await target.click()
}
async function player(n,url=base.href){
  const mobile=n%2===1
  const label='P'+(n+1)+(mobile?' mobile':' desktop')
  stage=label+' create browser'
  const c=await browser.newContext({
    ...(mobile?devices[n===3?'Pixel 7':'Pixel 7 landscape']:{viewport:{width:1120,height:700}}),
    deviceScaleFactor:1,locale:'zh-CN'
  })
  const p=await c.newPage()
  const user={p,c,mobile,label,errors:0,ws:0,opened:0,closed:0}
  users.push(user)
  p.on('pageerror',()=>user.errors++)
  p.on('websocket',ws=>{user.ws++;ws.on('framereceived',()=>user.opened=1);ws.on('close',()=>user.closed++)})
  p.setDefaultTimeout(35000)
  if(!live)await p.route(u=>u.origin===base.origin&&u.pathname===base.pathname,
    r=>r.request().resourceType()==='document'?r.fulfill({path:entry,contentType:'text/html; charset=utf-8'}):r.continue())
  stage=label+' load game'
  const loaded=await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
  check(loaded?.ok(),label+' document status')
  await p.locator('#hud').waitFor({state:'visible'})
  return user
}
async function qr(host){
  const {p}=host
  stage='host room and QR render'
  await p.locator('#roomcode').waitFor({state:'visible',timeout:65000})
  const el=p.locator('#qr').first()
  await el.waitFor({state:'visible'})
  let png, invitation
  await wait(async()=>{
    png=await el.screenshot({type:'png',timeout:10000})
    const im=PNG.sync.read(png)
    const decoded=jsqr(new Uint8ClampedArray(im.data),im.width,im.height)
    if(!decoded?.data)return false
    invitation=new URL(decoded.data)
    return true
  },'decode actual displayed QR pixels',15000)
  check(invitation.origin===base.origin&&invitation.pathname===base.pathname&&!invitation.search,
    'decoded invite points to expected game path only')
  const code=new URLSearchParams(invitation.hash.slice(1)).get('room')
  const clean=s=>String(s).trim().replace(/[\s-]/g,'').toUpperCase()
  check(code&&clean(code)===clean(await text(p,'#roomcode')),'QR room matches displayed code')
  if(await active(p,'.address')){
    const shown=await p.locator('.address').first().evaluate(el=>el.href||el.value||el.textContent)
    check(shown.trim()===invitation.href,'QR matches visible invitation')
  }
  log('QR decoded and destination validated')
  return {url:invitation.href,code,clean,png}
}
async function join(inv,n,upload){
  const user=await player(n,upload?base.href:inv.url)
  const p=user.p
  if(upload){
    await press(user,'#lan')
    await press(user,menu('scan'))
    stage='upload QR image from memory'
    await p.locator('#scan-file').setInputFiles({name:'invite.png',mimeType:'image/png',buffer:inv.png})
  }
  await wait(async()=>await active(p,'#code')&&inv.clean(await p.locator('#code').inputValue())===inv.clean(inv.code),
    user.label+(upload?' image upload':' QR fragment')+' opens correct room')
  await press(user,menu('join'))
  stage=user.label+' join room'
  await p.locator('#teams').waitFor({state:'visible',timeout:65000})
  log(user.label,upload?'joined using uploaded QR':'joined using scanned link')
}
const all=async fn=>(await Promise.all(users.map(fn))).every(Boolean)
const states=()=>Promise.all(users.map(({p})=>p.evaluate(()=>{
  const q=s=>document.querySelector(s)
  const t=s=>q(s)?.textContent.trim()||''
  const sec=t('time').split(':').map(Number)
  return {red:q('#battle')?.classList.contains('red'),mode:t('#mode'),map:t('#mapname'),
    side:t('#side'),pop:+t('#pop'),clock:sec[0]*60+sec[1],wave:t('#defense b'),
    detail:t('#defense span'),paused:!!q('#pause')?.hidden,modal:!q('#modal')?.hidden,
    defense:!q('#defense')?.hidden,queue:!!q('#queue button[title*="步兵"]')}
})))
async function production(coop){
  const before=await states()
  // Capture transient queue visibility at both ends even if a slow test tab skips polling it.
  await Promise.all(users.map(({p})=>p.evaluate(()=>{
    const q=document.getElementById('queue')
    window.__testSawInfantry=false
    new MutationObserver(()=>{if(q.querySelector('button[title*="步兵"]'))window.__testSawInfantry=true})
      .observe(q,{childList:true})
  })))
  // Exercise a guest command, then check only their own side gets the new population.
  const index=1,target=users[index]
  await press(target,'#tabs [data-tab="train"]')
  await press(target,'#deck [data-key="infantry"]')
  const own=before.map(s=>s.red===before[index].red)
  await wait(()=>all(async({p},i)=>!own[i]||await p.evaluate(()=>window.__testSawInfantry)),
    'infantry queued on each teammate HUD',16000)
  await wait(async()=>(await states()).every((s,i)=>!s.modal&&!s.queue&&s.pop===before[i].pop+Number(own[i])),
    'production finished and only friendly population increased',22000)
  const seen=await Promise.all(users.map(({p})=>p.evaluate(()=>window.__testSawInfantry)))
  check(seen.every((v,i)=>v===own[i]),'team-specific queue visibility')
  log(coop?'Co-op':'Versus','guest infantry order, team queue and population change verified')
}
async function scenario(mode){
  const coop=mode==='coop'
  const size=coop&&!args.includes('--full')?2:count
  const expected=coop?'合作守塔':'组队对抗'
  log(live?'Pages':'Local document',mode,size+' clients')
  const host=await player(0)
  const {p}=host
  await press(host,'#lan')
  await press(host,menu(mode))
  if(airport){
    await press(host,'[data-chapter="2"]')
    await press(host,'[data-map="22"]')
  }else if(islands){
    await press(host,'[data-chapter="1"]')
    await press(host,quartet?'[data-map="21"]':coop?'[data-map="15"]':'[data-map="10"]')
  }else await press(host,'[data-map="0"]')
  await press(host,menu('host'))
  const invite=await qr(host)
  check(!(await active(p,menu('launch'))&&await p.locator(menu('launch')).isEnabled()),
    'host must wait for another player')
  for(let n=1;n<size;n++){
    const upload=n===size-1&&!args.includes('--no-upload')&&(size===4||args.includes('--upload'))
    await join(invite,n,upload)
    await wait(()=>all(async({p})=>await p.locator('#teams [data-player]').count()===n+1),
      'matching participant list for '+(n+1)+' players',25000)
    if(!coop&&n===1){
      const guest=users[n]
      await press(guest,'[data-team="0"]')
      await wait(()=>p.locator(menu('launch')).isDisabled(),'same-side players cannot start versus',10000)
      await press(guest,'[data-team="1"]')
      await wait(()=>p.locator(menu('launch')).isEnabled(),'start enabled after team switch',10000)
      log('Team change and start restrictions verified')
    }
  }
  if(size===4&&!coop){
    await press(host,'[data-swap="1"]')
    await wait(()=>all(({p})=>active(p,'.red [data-player="0"]')),'full room host switches to red')
    await press(host,'[data-swap="1"]')
    await wait(()=>all(({p})=>active(p,'.blue [data-player="0"]')),'full room host switches to blue')
    log('Four-player team swap verified')
  }
  await delay(800)
  check(await all(async({p})=>await active(p,'#teams')),'all players remain in lobby until manual launch')
  check(await all(async({p},i)=>!!i?!(await active(p,menu('launch'))&&await p.locator(menu('launch')).isEnabled()):
    await active(p,menu('launch'))&&await p.locator(menu('launch')).isEnabled()),'only host can launch')
  await press(host,menu('launch'))
  await wait(async()=>(await states()).every(s=>!s.modal&&s.mode===expected&&s.clock>=1),
    'all clients started and clocks advancing',50000)
  const s=await states()
  check(s.every(v=>v.map===s[0].map&&v.paused&&v.defense===coop),'matching map, online HUD and mode')
  check(s.filter(v=>v.red).length===(coop?0:size/2)&&s.every(v=>v.side===(v.red?'红方':'蓝方')),
    'balanced teams and HUD side labels')
  log(expected,'manual launch',s.map(v=>v.side).join(' / '),'game clocks',s.map(v=>v.clock).join('/'))
  if(airport)check(s.every(v=>v.map==='北风机场'&&v.wave.includes('跑道空降')),'all peers defending the airfield')
  if(islands)check(s.every(v=>v.map===(quartet?'断潮群岛':coop?'翡翠海岸':'双帆水道')),'chosen theater on all clients')
  if(quartet&&!coop){
    check(await all(({p})=>p.locator('[data-q-front]').count().then(n=>n===4)),'four island objectives on each peer')
    await wait(()=>all(async({p})=>await text(p,'#q-event strong')==='四港登船'),'embarkation synchronized',32000)
    await press(host,'#theater')
    await wait(()=>all(async({p})=>await text(p,'#q-event strong')==='联合出航'),'convoys depart even while chart open',42000)
    check((await p.locator('[data-transports]').count())===4,'all four fleets can be selected from chart')
    await press(host,'[data-transports="1"]')
    await wait(()=>active(p,'[data-action=marine]'),'host can board',9000)
    await press(host,'[data-action=marine]')
    await wait(()=>active(p,'body.fp.riding'),'host observing passenger',10000)
    check(await all(async({p},i)=>!i||!await active(p,'body.fp.riding')),'personal camera remains local')
    log('Verified four fronts, synchronized departure, passenger view and independent cameras')
  }else if(islands&&!coop){
    const ramp='#ship-orders [data-action="special"]'
    const landed=async({p})=>await text(p,ramp+' span')==='已登陆'
    check(await all(async({p})=>await p.locator('#waves [data-wave]').count()===3),'all peers see three transports')
    await press(host,ramp)
    await wait(async()=>(await Promise.all(users.map((u,i)=>s[i].red||landed(u)))).every(Boolean),'landing synchronized for friendly fleet',65000)
    log('Landing verified across friendly clients')
    await wait(()=>all(async({p})=>await active(p,'#reserves')&&(await text(p,'#reserves')).includes('2/4')),
      'both sides received their first reinforcements',95000)
    log('Both factions reached wave two countdown')
  }else if(!airport)await production(coop)
  if(coop){
    check((await states()).every(v=>v.detail.includes('秒')),'all teammates in preparation')
    await press(host,'#defense [data-action="wave"]')
    await wait(async()=>{
      const w=await states()
      return w.every(v=>/第\s*1\s*\/\s*6\s*波/.test(v.wave)&&/余\s*[1-9]/.test(v.detail)&&v.detail===w[0].detail&&!v.modal)
    },'synchronized first co-op wave',15000)
    log('First co-op wave', (await states()).map(v=>v.detail).join(' / '))
  }
  check(users.every(user=>!user.errors),'browser page errors')
  log(mode,'passed')
}
async function diagnostics(){
  for(const user of users){
    const {p}=user
    const info=await Promise.race([p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const txt=s=>q(s)?.textContent.trim()||''
      const is=s=>!!q(s)?.getClientRects().length
      const reason=['无效','超时','加载失败','连接失败','无法连接','掉线','重试','已满','已断开','已结束','断线','连接中','失败','不支持','加入','创建','异常']
        .filter(word=>['#reason','#status','#notice','#loading'].some(s=>is(s)&&txt(s).includes(word)))
      const shown=['#qr','#code','#teams','#modal','#hud','#queue','#defense','[data-menu="host"]','[data-menu="join"]','[data-menu="launch"]'].filter(is)
      const mode=['合作守塔','组队对抗','人机遭遇战'].find(name=>txt('#mode')===name)
      return {shown,mode,reason,seats:document.querySelectorAll('#teams [data-player]').length,
        red:q('#battle')?.classList.contains('red'),queue:window.__testSawInfantry,pop:+txt('#pop')}
    }).catch(()=>null),delay(2000).then(()=>null)])
    log(user.label,'errors',user.errors,'ws',user.ws,user.opened,user.closed,info)
  }
}
try{
  for(const mode of modes){
    try{await scenario(mode)}
    catch(e){log('FAILED',stage,e.name==='TimeoutError'?'timeout':'');await diagnostics();process.exitCode=1;break}
    finally{await Promise.all(users.splice(0).map(x=>x.c.close().catch(()=>{})))}
  }
}finally{await browser.close()}
