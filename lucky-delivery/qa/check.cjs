// Exercise the simulation with a deterministic clock in an isolated browser context.
const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const pg=await b.newPage({viewport:{width:1120,height:630}})
 pg.on('pageerror',e=>console.log('Page error',e))
 await pg.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 const src=fs.readFileSync('src/app.js','utf8').replace('home();requestAnimationFrame(frame)','home()')
 const js=require('esbuild').buildSync({stdin:{contents:src+'\n'+`
 window.qa={playKind,viewScene:(id,t)=>{$('#sceneTitle strong').textContent=helpers[id][2];render(p,target,[],0,sim,{type:'good',id,t})},read:()=>({requestLeft,p,state,phase,time,quality,profile,helped,pranked,traveled,tip,tipLive}),action,
 start:async i=>{profile.next=i;phone();await accept();helpAt=17.2;delayAt=32},
 set:(o)=>Object.assign(p,o),tick:(n,k={})=>{keys=k;for(let i=0;i<n&&state==='ride';i++)step(.02)},
 at:()=>{p.x=target.x;p.z=target.z;p.v=0;step(.02)},
 snap:()=>{if(state==='ride')render(p,target,hud(),profile.view,sim)},
 timer:v=>time=v,crash,profile,
 patrol:()=>({cop:p?.police,paid:p?.paid,cash:profile.cash,pending:profile.pending,debt:profile.debt}),
 hitFromCar(){
  Object.assign(p,{x:2.75,z:21,v:0,a:0,contact:null,bump:0})
  let c=cars.find(c=>c.axis===0&&c.s===0&&c.dir===-1)
  Object.assign(c,{x:2.75,z:24,l:24,wait:0,braking:0})
  hit=0;incident=pranked=true
  keys={};step(.02);step(.02)
 },
 impact(kind){
  phase=1;target=places[1];incident=true;pranked=true;time=70;hit=0;quality=100;profile.up[0]=3
  let o
  if(kind==='walker'){
   o=pedestrians.find(v=>v.ax===0&&v.az===8)
   Object.assign(o,{u:0,x:0,z:8,wait:1})
  }else if(kind==='car'){
   o=cars.find(c=>c.axis===0&&c.s===0&&c.dir===-1)
   Object.assign(o,{x:2.75,z:22,l:22,wait:.7})
  }else o=fixtures.find(o=>o.kind==='post'&&o.x===6.62&&o.z===14)
  const x=kind==='post'?o.x-3.4:o.x,z=kind==='post'?o.z:o.z+4.6
  Object.assign(p,{x,z,a:kind==='post'?Math.PI/2:0,v:26,bump:0,fx:null,contact:null})
  keys={throttle:true}
  for(let i=0;i<24&&!p.fx;i++)step(.0125)
  for(let i=0;i<8;i++)step(.0125)
  render(p,target,hud(),profile.view,sim)
  const result={kind:p.fx?.kind,quality,time,v:p.v,gap:dist(p,o)}
  for(let i=0;i<55;i++)step(.0125)
  return {...result,after:quality,gapAfter:dist(p,o)}
 },
 clearCars:()=>{cars.splice(0);pedestrians.splice(0)},save}
 `,resolveDir:process.cwd()+'/src'},bundle:true,write:false,loader:{'.glb':'dataurl'}}).outputFiles[0].text
 await pg.evaluate(html=>{document.open();document.write(html);document.close()},fs.readFileSync('src/page.html','utf8').replace('/*STYLE*/',fs.readFileSync('src/style.css','utf8')+fs.readFileSync('src/extra.css','utf8')+fs.readFileSync('src/mobile.css','utf8')))
 await pg.addScriptTag({content:js})
 const run=f=>pg.evaluate(f),snap=async file=>{await pg.waitForTimeout(310);await pg.screenshot({path:'qa/'+file+'.jpg',quality:90})}
 await run(()=>qa.start(0))
 console.log('Start',await run(()=>qa.read()))
 await run(()=>qa.tick(54,{throttle:true}))
 assert.equal(await run(()=>qa.read().p.v),20)
 console.log('PASS 72 km/h in 1.08s')
 await run(()=>{qa.tick(18,{throttle:true});qa.snap()})
 assert(await run(()=>qa.read().requestLeft)>0)
 await snap('encounter')
 await run(()=>qa.action('assist'))
 assert.equal(await run(()=>qa.read().state),'kind')
 for(const id of [0,1,2,3]){
  await pg.evaluate(i=>qa.viewScene(i,[2.25,2.07,1.74,2.29][i]),id)
  await pg.screenshot({path:'qa/deed'+id+'.jpg',quality:93})
 }
 await run(()=>qa.playKind(5))
 assert((await run(()=>qa.read().time))>81)
 console.log('helped',await run(()=>qa.read().p))
 // Drive from actual spawn up the first street under acceleration and coast to stop.
 await run(()=>{
  for(let i=0;qa.read().p.z>-21.6&&i<400;i++)qa.tick(1,{throttle:true})
  qa.tick(125);qa.snap()
 })
 console.log('pickup',await run(()=>qa.read()))
 assert.equal(await run(()=>qa.read().phase),1)
 await snap('pickup')
 await run(()=>{
  for(let i=0;qa.read().p.z>-41.1&&i<250;i++)qa.tick(1,{throttle:true})
  for(let i=0;i<70&&qa.read().p.a<1.5;i++)qa.tick(1,{right:true})
  qa.tick(4,{throttle:true});qa.snap()
 })
 await snap('corner')
 console.log('corner',await run(()=>qa.read()))
 await run(()=>{
  for(let i=0;i<700&&qa.read().state==='ride'&&qa.read().p.x<47;i++)qa.tick(1,{throttle:true})
  qa.tick(130);qa.snap()
 })
 console.log('arrival',await run(()=>qa.read()))
 if(await run(()=>qa.read().state)==='ride'){await snap('arrival')}

 let r=await run(()=>qa.read());assert.equal(r.state,'result');assert(r.profile.cash>90&&r.tip>0&&r.pranked)
 await snap('result')
 await run(()=>qa.action('shop'));await snap('shop')
 await run(()=>qa.action('buy4'))
 assert.equal(await run(()=>qa.read().profile.cash),r.profile.cash-55)
 await run(async()=>qa.start(0))
 for(const kind of ['walker','car','post']){
  const r=await pg.evaluate(k=>qa.impact(k),kind)
  console.log('impact',kind,r)
  assert.equal(r.kind,kind);assert(r.v<0);assert.equal(r.quality,85);assert.equal(r.after,85)
  assert(r.time<=(kind==='walker'?67:68));assert(r.gapAfter>=(kind==='walker'?1.46:kind==='car'?2.93:1.2))
  await pg.screenshot({path:'qa/'+kind+'.jpg',quality:91})
  const a=await run(()=>qa.patrol())
  if(kind==='post'){assert(!a.cop);continue}
  assert(a.cop.kind===kind&&!a.cop.chasing)
  await run(()=>{qa.tick(278);qa.snap()})
  const during=await run(()=>qa.patrol())
  console.log('Officer',during.cop?.writing)
  assert(during.cop.writing>0)
  await snap('ticket-'+kind)
  await run(()=>qa.tick(186))
  const after=await run(()=>qa.patrol())
  assert(!after.cop&&!after.pending)
  assert.equal(a.cash-after.cash,kind==='car'?20:35)
  console.log('PASS waiting',kind,a.cash-after.cash)
 }
 await run(()=>qa.hitFromCar())
 assert.equal((await run(()=>qa.patrol())).cop?.kind,'car')
 await run(()=>qa.tick(430))
 assert(!(await run(()=>qa.patrol())).cop)
 console.log('PASS moving car struck stationary rider')
 await run(()=>qa.impact('walker'))
 await run(()=>{qa.clearCars();qa.set({a:Math.PI});qa.tick(75,{throttle:true});qa.snap()})
 const pursuing=await run(()=>qa.patrol())
 console.log('Chase',pursuing)
 assert(pursuing.cop.chasing&&pursuing.pending===85)
 await snap('chase')
 await run(()=>{qa.tick(88,{stop:true});qa.snap()})
 await snap('closing')
 await run(()=>qa.tick(600))
 const paid=await run(()=>qa.patrol())
 assert(!paid.pending&&!paid.cop&&paid.debt>0)
 console.log('PASS chase and fine',paid)
 await run(()=>{qa.clearCars();qa.profile.up[0]=0;qa.set({x:1,z:13,a:0})})
 for(let i=1;i<8;i++){
  let res=await pg.evaluate(async i=>{await qa.start(i);qa.set({x:0,z:30,a:0});qa.tick(75,{throttle:true});qa.action('assist');qa.playKind(5);let t=qa.read().time;qa.at();qa.at();return [qa.read(),t]},i)
  const [q,t]=res;console.log('Order',i+1,q.state,q.profile.orders,'cash',q.profile.cash,'live',q.tipLive,'time',t)
  assert(q.profile.orders===i+1&&q.tipLive>0&&q.helped)
  if([2,4,7].includes(i))assert(t<[0,0,78,0,76,0,0,105][i])
 }
 await run(async()=>{await qa.start(0);qa.at();qa.set({x:-5.8,z:0,a:0,v:12});qa.tick(25,{throttle:true,right:true})})
 assert((await run(()=>qa.read().quality))<100)
 await run(()=>{qa.timer(.01);qa.tick(1)})
 assert.equal(await run(()=>qa.read().state),'result')
 await run(()=>qa.action('retry'));await pg.waitForTimeout(500)
 await run(()=>{qa.tick(78,{throttle:true});qa.action('pass');qa.at();qa.set({x:-5.8,z:0,a:0,v:12});qa.tick(225,{throttle:true,right:true})})
 assert((await run(()=>qa.read().quality))<60); console.log('PASS soup damage')
 await run(async()=>{qa.action('home');qa.profile.up[0]=3;await qa.start(0);qa.set({x:0,z:30,a:0});qa.tick(54,{throttle:true})})
 assert.equal(await run(()=>qa.read().p.v),26)
 console.log('PASS 93.6 km/h at level 3')
 await run(()=>{qa.profile.up[0]=0;qa.save()})
 const balance=await run(()=>qa.read().profile.cash)
 await pg.reload()
 assert.equal(+await pg.locator('#balance').innerText(),balance)
 console.log('PASS balance after reload',balance)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
