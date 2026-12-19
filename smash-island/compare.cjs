// Feed both builds the same balls, without altering their character animation.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path')
const read=f=>fs.readFileSync(f,'utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 page.on('pageerror',console.error)
 page.on('console',e=>console.log(e.text()))
 await page.setContent(read('shell.html').replace('/*STYLE*/',()=>read('style.css').replace('url(hero.png)','none')))
 for(const [idx,folder] of ['checks/v1/',''].entries()){
 const test=read(folder+'app.js').replaceAll('requestAnimationFrame(frame)','void 0')+`
 let seed=123;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 save.sound=false;save.p=0;action('quick')
 const m=match
 const canvas=document.querySelector('canvas')
 canvas.id='court${idx}'
 window.draw${idx}=(frame)=>{
   held={flat:true}
   if(frame===8)input('flat')
   const n=frame-49
   if(n===0||n===61||n===122){
    let tx=n===0?2.91:n===61?-3.55:3.89
    let tz=5.35
    Object.assign(m.ball,{sx:0,sz:-6.61,sy:.94,x:0,z:-6.61,y:.94,kind:'flat',to:0,apex:1.72,elapsed:0,tx,tz,duration:1.04,bounced:false,super:false})
    m.state='play';m.time=0;m.rally+=2;m.people[0].splitAt=clock-.043
   }
   if(n>122&&n<134)held.left=true
   if(n===139)input('dash')
   for(let i=0;i<4;i++)step(1/120)
   world.render(m,clock,1/30)
   if(m.state==='point'&&m.time<.04)console.log('point',frame)
   return {canvas,x:m.people[0].x}
 }
 `
 const js=require('esbuild').buildSync({stdin:{contents:test,resolveDir:path.resolve(folder||'.')},bundle:true,write:false,minify:true}).outputFiles[0].text
 await page.addScriptTag({content:js})
 }
 await page.evaluate(()=>{
  const dst=document.createElement('canvas');dst.width=1280;dst.height=520
  const g=dst.getContext('2d')
  window.shot=i=>{
   const a=draw0(i),b=draw1(i)
   g.fillStyle='#0a2155';g.fillRect(0,0,1280,520)
   for(const [k,data] of [a,b].entries()){
    const x=640*k
    g.drawImage(data.canvas,Math.max(0,Math.min(480,240+data.x*22)),168,480,330,x+3,68,634,436)
    g.fillStyle=k?'#ffe455':'#ffffff';g.font='bold 28px Microsoft YaHei';g.fillText(k?'新版':'上一版',x+26,44)
    g.fillStyle='#b7d8ff';g.font='bold 22px Microsoft YaHei'
    g.fillText(i<49?'发球':i<110?'正手':i<171?'反手':'追球',x+526,43)
   }
   return dst.toDataURL('image/jpeg',.943).split(',')[1]
  }
 })
 fs.mkdirSync('checks/sync',{recursive:true})
 for(let i=0;i<232;i++){
   const r=await page.evaluate(i=>shot(i),i)
   fs.writeFileSync('checks/sync/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(r,'base64'))
 }
 }finally{await browser.close()}
})()
