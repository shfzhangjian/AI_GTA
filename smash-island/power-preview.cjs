const {chromium}=require('playwright-core'),fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:864,height:486}})
 page.on('pageerror',console.error);page.on('console',e=>console.log(e.text()))
 await page.setContent(read('shell.html').replace('/*STYLE*/',()=>read('style.css').replace('url(hero.png)','none')))
 const test=read('app.js').replaceAll('requestAnimationFrame(frame)','void 0')+`
 let seed=123;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 save.sound=false;save.p=0;save.assist=false;action('quick')
 const m=match,canvas=document.querySelector('canvas')
 const dst=document.createElement('canvas');dst.width=480;dst.height=520
 const g=dst.getContext('2d')
 const modes=['soft','flat','heavy']
 window.draw=(idx,frame)=>{
   const section=Math.floor(frame/56)
   const i=frame%56
   const kind=modes[idx]
   if(i===0){
    held={};serve(m);seed=152;m.freeze=0;m.shake=0
    world.setup(0,[0,1]);world.render(m,clock,0)
    if(section<2){
      let tx=section===0?1.17:-1.14,tz=5.35
      Object.assign(m.ball,{sx:0,sz:-6.61,sy:.94,x:0,z:-6.61,y:.94,kind:'flat',to:0,apex:1.72,elapsed:.52,tx,tz,duration:1.04,bounced:false,super:false})
      m.state='play';m.time=.52;m.rally=2
      m.people[0].waiting=false
    }
    input(kind)
   }
   for(let s=0;s<3;s++)step(1/120)
   if(i===33){
     console.log(idx,section,m.state,m.ball.kind,m.ball.effort,m.ball.tz)
     if(m.ball.kind!==kind||m.ball.to!==1)throw Error('missed shot')
   }
   world.render(m,clock,1/40)
   g.fillStyle='#082351';g.fillRect(0,0,480,520)
   g.drawImage(canvas,250,122,364,328,2,69,476,429)
   g.fillStyle=['#8df9ff','#fff','#ffcb64'][idx]
   g.font='900 28px Microsoft YaHei'
   g.fillText(['U   轻挡','J   平击','I    蓄力重击'][idx],26,45)
   g.fillStyle='#d8ecff';g.font='bold 21px Microsoft YaHei';g.fillText(['正手','反手','发球'][section],393,44)
   g.fillStyle=['#5aebe3','#ffec67','#ff7232'][idx]
   g.fillRect(2,501,476*Math.min(1,m.people[0].stroke?.effort??0),5)
   return dst.toDataURL('image/jpeg',.95).split(',')[1]
 }
 `
 const js=require('esbuild').buildSync({stdin:{contents:test,resolveDir:process.cwd()},bundle:true,write:false,minify:true}).outputFiles[0].text
 await page.addScriptTag({content:js})
 const dir='checks/force'
 fs.mkdirSync(dir,{recursive:true})
 for(let j=0;j<3;j++)for(let i=0;i<168;i++){
  const r=await page.evaluate(({j,i})=>draw(j,i),{j,i})
  fs.writeFileSync(dir+'/'+j+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(r,'base64'))
 }
 }finally{await browser.close()}
})()
