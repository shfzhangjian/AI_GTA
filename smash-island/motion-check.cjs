const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path')
const read=f=>fs.readFileSync(f,'utf8')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const w=1120,h=630
 const page=await browser.newPage({viewport:{width:w,height:h}})
 const errors=[];page.on('console',e=>console.log(e.text()))
 page.on('pageerror',e=>{console.log(e);errors.push(e)})
 const test=read('app.js').replaceAll('requestAnimationFrame(frame)','void 0')+`
 let seed=123; Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 save.sound=false;save.p=0;action('quick');seed=121
 window.check=(n,keys,action,preview)=>{
  held=keys
  if(action)input(action)
  for(let i=0;i<n;i++)step(1/120)
  const m=match,p=m.people[0],b=m.ball
  world.render(m,clock,n/120)
  if(preview&&m.time<1/30)console.log('impact',clock.toFixed(2),m.rally,p.x.toFixed(2),b.x.toFixed(2),b.tx,b.kind)
  if(preview===2)return null
  if(preview)return document.querySelector('canvas').toDataURL('image/jpeg',.925)
  return [m.state,clock.toFixed(2),m.rally,p.x.toFixed(2),p.stroke?.side,b.x.toFixed(2),b.y.toFixed(2),b.z.toFixed(2),m.freeze]
 }
 window.sample=(x,y,phase,dash,serve)=>{
  const p=match.people[0]
  Object.assign(p,{x:0,z:7.5,waiting:false,stride:2.6,run:dash?1:0,hx:Math.sign(x),dashAge:dash?.14:1,stroke:{kind:'flat',at:clock-phase,x,y,z:6.61,side:x>0?-1:1,serve}})
  Object.assign(match.ball,{x,y,z:6.61-phase*10})
  world.render(match,clock,0)
  return world.contact(p,match.ball,clock)
 }
 `
 const js=require('esbuild').buildSync({stdin:{contents:test,resolveDir:process.cwd()},bundle:true,write:false,minify:true}).outputFiles[0].text
 await page.setContent(read('shell.html').replace('/*STYLE*/',()=>read('style.css').replace('url(hero.png)','none')).replace('/*GAME*/',()=>js))
 async function shot(id){await page.screenshot({path:'checks/pose'+id+'.jpg',quality:95,clip:{x:290,y:210,width:540,height:330}})}
 if(process.argv.includes('clip')){
  const dir='checks/anim';fs.mkdirSync(dir,{recursive:true})
  for(let i=0;i<301;i++){
   const skip=false
   const r=await page.evaluate(([i,skip])=>window.check(4,{flat:i>8,right:i>=218&&i<231||i>=248&&i<258,left:i>=231&&i<248},i===9?'flat':i===238?'dash':null,skip?2:true),[i,skip])
   if(skip)continue
   fs.writeFileSync(dir+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(r.split(',')[1],'base64'))
  }
 }else{
 let i=0
 for(let n of [0,29,25,16,17]){
  console.log(await page.evaluate(([n,i])=>window.check(n,{flat:true},i===1?'flat':null,false),[n,i]))
  await shot(i++)
 }
 for(let a of [[1.16,.83,-.12],[1.16,.83,0],[1.16,.83,.17],[-1.22,.82,-.11],[-1.22,.82,0],[-1.22,.82,.15],[1.97,.54,0,true],[-1.81,.65,0,true],[.04,.73,0],[-.43,2.34,0]]){
  console.log(i,a,await page.evaluate(a=>window.sample(...a),a))
  await shot(i++)
 }
 }
 if(errors.length)throw errors[0]
}finally{await browser.close()}
})()
