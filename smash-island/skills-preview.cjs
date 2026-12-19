const {chromium}=require('playwright-core'),fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:640,height:360}})
 page.on('pageerror',console.error);page.on('console',e=>console.log(e.text()))
 await page.setContent(read('shell.html').replace('/*STYLE*/',()=>read('style.css').replace('url(hero.png)','none')))
 const test=read('app.js').replaceAll('requestAnimationFrame(frame)','void 0')+`
 let seed=123;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 save.sound=false;save.assist=false
 const dst=document.createElement('canvas');dst.width=640;dst.height=360
 const g=dst.getContext('2d')
 window.draw=(idx,frame)=>{
   if(!frame){
    save.p=idx;seed=152;action('quick')
    const m=match
    Object.assign(m.ball,{sx:0,sz:-6.61,sy:.94,x:0,z:-6.61,y:.94,kind:'flat',to:0,apex:1.72,elapsed:.52,tx:1.17,tz:5.35,duration:1.04,bounced:false,super:false})
    m.state='play';m.time=.52;m.rally=2
    m.people[0].waiting=false
    m.people[0].energy=100
    input('super');held={}
   }
   for(let s=0;s<3;s++)step(1/120)
   if(frame===30&&match.ball.skillId!==idx)throw Error('missed shot '+idx)
   world.render(match,clock,1/40)
   g.drawImage(document.querySelector('#game canvas'),0,0)
   const bio=profiles[idx]
   g.fillStyle='#061f4bec';g.beginPath();g.roundRect(12,12,210,46,17);g.fill()
   g.fillStyle=bio.shot.trail[0];g.fillRect(25,25,5,21)
   g.fillStyle='#fff';g.font='900 21px Microsoft YaHei'
   g.fillText(bio.name,39,42)
   g.fillStyle='#fff388';g.fillText(bio.skill,112,42)
   g.fillStyle='#061f4be0';g.beginPath();g.roundRect(422,313,207,36,16);g.fill()
   g.fillStyle='#fff';g.font='bold 17px Microsoft YaHei'
   g.fillText(['转髋抽击  /  落地加速','腾空兜拍  /  侧旋变线','双手卸力  /  网前短切','长臂挑击  /  底线高弹'][idx],438,337)
   g.lineWidth=3;g.strokeStyle='#072257';g.strokeRect(0,0,640,360)
   return dst.toDataURL('image/jpeg',.95).split(',')[1]
 }
 `
 const js=require('esbuild').buildSync({stdin:{contents:test,resolveDir:process.cwd()},bundle:true,write:false,minify:true}).outputFiles[0].text
 await page.addScriptTag({content:js})
 const dir='checks/skills'
 fs.mkdirSync(dir,{recursive:true})
 for(let j=0;j<4;j++)for(let i=0;i<92;i++){
  const r=await page.evaluate(({j,i})=>draw(j,i),{j,i})
  fs.writeFileSync(dir+'/'+j+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(r,'base64'))
 }
 }finally{await browser.close()}
})()
