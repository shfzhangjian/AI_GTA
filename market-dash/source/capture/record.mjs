import {build} from 'esbuild'
import {chromium} from 'playwright'
import {readdirSync,readFileSync as read,writeFileSync as write,mkdirSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
// Capture the running app at a fixed 30 Hz. Simulate controller inputs through
// its existing UI. No saved positions or mutations of the running shop state.
const base=resolve('capture')
const bundle=await build({entryPoints:['src/main.js'],write:false,bundle:true,format:'esm',plugins:[{name:'record',setup(b){
 b.onLoad({filter:/src\/main\.js$/},a=>({contents:read(a.path,'utf8').replaceAll('requestAnimationFrame(frame)','window.advance=frame').replace('Math.max(.001,Math.min(.066,(ms-last)/1000))','1/30').replace('let game=null','let game=null;window.state=()=>game?.run')}))
 b.onLoad({filter:/src\/game\.js$/},a=>({contents:read(a.path,'utf8').replace('return {frame,key,click,action','return {run,frame,key,click,action')}))
}}]})
const models=Object.fromEntries(['people','goods','carts','holiday'].map(k=>['/models/'+k+'.glb','data:model/gltf-binary;base64,'+read('public/models/'+k+'.glb').toString('base64')]))
const sounds=Object.fromEntries(readdirSync('public/audio').map(f=>[f.slice(0,-4),'data:audio/mpeg;base64,'+read('public/audio/'+f).toString('base64')]))
let page=read('index.html','utf8').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css','utf8')+'</style>').replace('<script type="module" src="game.js"></script>',()=>'<script type="module">globalThis.MARKET_AUDIO='+JSON.stringify(sounds)+';globalThis.MARKET_MODELS='+JSON.stringify(models)+';'+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
const mode=process.argv[2]||'solo'
write(base+'/'+mode+'.html',page)
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})

const preview=process.env.PREVIEW==='1'
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1})
 p.on('pageerror',e=>console.error(e.stack))
 await p.addInitScript(()=>{let seed=151;Math.random=()=>{seed=seed*16807%2147483647;return seed/2147483647}})
 const session=await p.context().newCDPSession(p)
 await p.goto(pathToFileURL(base+'/'+mode+'.html').href)
 await p.waitForSelector('.home')
 let tick=0
 const folder=base+'/'+mode
 mkdirSync(folder,{recursive:true})
 const tracks=[]
 const act=async name=>p.evaluate(key=>{let b=document.querySelector('[data-act="'+key+'"]');if(!b)throw Error('missing '+key);b.click()},name)
 const key=(code,down=true)=>down?p.keyboard.down(code):p.keyboard.up(code)
 const log=async label=>{
  const d=await p.evaluate(()=>{const v=window.state()?.players[0];return v&&[v.floor,v.x.toFixed(1),v.z.toFixed(1),v.bag.map(i=>i.id),v.choice,v.spills,v.finish]})
  console.log(tick,label,d||'');tracks.push({tick,label,d})
 }
 let prev=''
 const frames=async (n,skip=false)=>{
  for(let i=0;i<n;i++){
   const state=await p.evaluate(t=>{
    window.advance((t+1)*1000/30)
    const r=window.state()
    return r?.players.map(v=>[v.bag.length,v.spills,v.floor,v.choice,v.finish,v.reach>0]).join('|')
   },tick)
   if(state!==prev){tracks.push({tick,state});prev=state}
   if(!skip&&(!preview||tick%28===0)){
     const {data}=await session.send('Page.captureScreenshot',{format:'jpeg',quality:96,fromSurface:true})
     write(folder+'/'+String(tick).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
   }
   if(!skip)tick++
  }
 }
 if(mode==='solo'){
   await frames(43)
   await act('setup');await frames(12)
   await act('person:gran');await frames(14);await act('cart:swift');await frames(23)
   await act('play');await frames(8);await act('g:0:move')
   await frames(50);await log('promo apple')
   await key('ShiftLeft');await key('a');await frames(22);await key('a',false);await key('w')
   await frames(4);await key('w',false);await key('ShiftLeft',false);await frames(22)
   await log('spill');await key('e');await key('e',false);await frames(30)
   await log('recover')
   async function target(label){
     await act('g:0:move')
     let count=0
     while(await p.evaluate(()=>!!window.state().players[0].auto)){
       await frames(1)
       if(++count>=220)throw Error('path limit')
     }
     await log(label)
   }
   await target('milk');await frames(25)
   await target('bread');await frames(25)
   await target('lift up');await frames(25)
   await act('g:0:floor:1');await frames(20)
   await target('cake');await frames(25)
   await target('lift down');await frames(25)
   await act('g:0:floor:0');await frames(20)
   await target('arrive');await frames(31)
   await key('e');await key('e',false);await log('pay');await frames(119)
   await log('end')
 }else if(mode==='intro'){
   await act('layout');await frames(9)
   await act('slot:10');await frames(21)
   const drag=async(a,b)=>p.evaluate(([a,b])=>{
     let transfer=new DataTransfer()
     for(const [id,event] of [[a,'dragstart'],[b,'dragover'],[b,'drop']]){
        document.querySelector('[data-slot="'+id+'"]').dispatchEvent(new DragEvent(event,{dataTransfer:transfer,bubbles:true,cancelable:true}))
     }
   },[a,b])
   await drag(10,9);await frames(19)
   await act('floor:1');await act('slot:5');await frames(20)
   await act('rotate');await frames(21)
   await act('cancel')
   await act('mission');await frames(16)
   await act('mode:open');await frames(19)
   await act('mode:limit');await frames(37)
   await act('saveTask');await act('setup');await act('count:4');await frames(15)
   await act('player:2');await act('cart:swift');await frames(18)
   await act('play');await frames(5)
   for(const [i,id] of ['milk','apple','bread','cake'].entries())await act('g:'+i+':pin:'+id)
   await frames(36);await act('g:1:pin:bread');await frames(45)
   await act('g:0:pin:apple');await frames(34)
   await log('four')
 }else if(mode==='staff'){
   await act('season');await act('theme:spring');await frames(41)
   await act('setup');await act('count:2');await act('player:1');await act('job:stock')
   await frames(35);await act('play');await frames(8)
   await act('g:0:pin:milk')
   await key('ArrowUp');await frames(12);await key('ArrowUp',false)
   await key('Enter');await key('Enter',false);await frames(15)
   await key('ArrowRight');await key('ArrowRight',false);await frames(10)
   await key('ArrowRight');await key('ArrowRight',false);await frames(13)
   await key('Enter');await key('Enter',false);await frames(43);await log('retag')
   await act('g:0:pin:apple');await frames(110)
   await key('Enter');await key('Enter',false);await frames(9);await act('g:1:nav')
   await frames(11);await act('g:1:next');await frames(18);await act('g:1:use');await frames(42)
   await log('swap')
   await act('pause');await act('end');await act('mission')
   for(let i=3;i>0;i--)await act('del:'+i)
   await act('saveTask')
   await act('setup');await act('player:1');await act('job:cashier');await frames(32)
   await act('play');await frames(7);await act('g:0:move');await frames(25);await act('g:1:use')
   await frames(98);await act('g:0:desk:0')
   await frames(69);await log('wait');await act('g:0:use');await frames(37)
   await act('g:1:desk:1');await frames(12);await act('g:1:use');await frames(13)
   await act('g:0:desk:1');await frames(84);await log('second desk')
   await act('g:0:use');await frames(55);await log('bill')
   await act('g:0:verify:0');await frames(28);await key('e');await key('e',false);await frames(66);await log('paid')
 }else{
   await act('season');await act('theme:spring');await frames(32)
   await act('setup');await act('count:2');await act('player:1');await act('person:student')
   await frames(12);await act('play');await frames(4)
   await act('g:0:pin:milk');await act('g:1:pin:apple')
   await frames(68);await act('g:1:pin:bread');await frames(55)
   await act('g:0:pin:apple');await frames(50)
   await log('duo')
   await act('pause');await act('end');await act('setup');await act('count:4');await act('player:2');await act('person:gran');await act('play')
   await frames(6);for(const [i,id] of ['milk','bread','apple','cake'].entries())await act('g:'+i+':pin:'+id)
   await frames(87)
   await log('four')
 }
 write(folder+'.json',JSON.stringify(tracks,null,2))
 console.log('recorded',tick)
}finally{await browser.close()}
