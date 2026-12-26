// Exercise the exported HTML using the normal browser input API.
const path=require('node:path'), assert=require('node:assert/strict'), {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const {chromium}=require(path.join(process.env.SWEEP_MODULES||path.join(root,'node_modules'),'playwright-core'));
(async()=>{
 const b=await chromium.launch({channel:process.env.SWEEP_BROWSER||'chrome',args:['--enable-unsafe-swiftshader']});
 const page=await b.newPage({offline:true,viewport:{width:1366,height:768}});
 const errors=[];
 const capture=async id=>{
   await page.waitForTimeout(225);
   if(process.env.SWEEP_SHOTS)await page.screenshot({path:path.join(process.env.SWEEP_SHOTS,id+'.jpg'),quality:95});
 };
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,250))});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!r.url().endsWith('.html')&&!/^(data:|blob:)/.test(r.url()))errors.push('external '+r.url().slice(0,80))});
 try{
   await page.addInitScript(()=>{
     const decode=AudioContext.prototype.decodeAudioData;
     window.buffers=0;
     AudioContext.prototype.decodeAudioData=async function(...args){
       const result=await decode.apply(this,args);window.buffers++;return result;
     };
   });
   await page.goto(pathToFileURL(path.join(root,'净时光3D-轮胎工坊版.html')).href);
   const $=q=>page.locator(q);
   await $('#loading').waitFor({state:'hidden',timeout:30000});
   await capture('initial');
   assert.equal(await page.evaluate(()=>[...document.images].filter(i=>i.naturalWidth).length),18);
   await $('#sound').click();await page.waitForFunction(()=>window.buffers===13,null,{timeout:9000});
   await $('#mute').click();assert.equal(await $('#slider').inputValue(),'0');
   await $('#mute').click();await $('#sound').click();
   const m=page.mouse;
   await m.move(652,326);await m.down({button:'right'});await m.move(516,262,{steps:7});await m.up({button:'right'});
   await m.wheel(0,-212);await m.wheel(0,-245);await m.wheel(0,-200);
   await capture('free-camera');
   assert(parseFloat(await $('#ratio').innerText())>2);
   await m.down({button:'middle'});await m.move(614,359,{steps:4});await m.up({button:'middle'});
   await $('#home').click();assert.equal(await $('#ratio').innerText(),'1.0×');
   await page.keyboard.press('3');await $('#softer').click();
   assert.equal(await $('#pressure').inputValue(),'12');
   await m.move(490,322);await m.down();await m.move(644,326,{steps:7});
   await m.wheel(0,-105);await page.waitForFunction(()=>+document.querySelector('#pressure').value>12);
   await page.keyboard.down('Space');assert.equal(await $('#pressure').inputValue(),'100');
   await page.keyboard.up('Space');await m.up();await $('#firmer').click();
   assert.equal(await $('#pressure').inputValue(),'100');
   await page.evaluate(()=>{
     const stage=document.querySelector('#stage');
     const p=(type,v)=>stage.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:1,pointerType:'pen',bubbles:true,clientX:650,clientY:295,pressure:v}));
     const old=stage.setPointerCapture;stage.setPointerCapture=()=>{};
     try{
       p('down',.16);p('move',.78);
       if(document.querySelector('#pressure').value!=='78')throw new Error('Stylus pressure lost');
       p('up',0);
     }finally{stage.setPointerCapture=old}
   });
   for(let k of [1,2,3,4,6,5,7,8]){
     await page.keyboard.press(String(k));await m.move(334,266+51*((k-1)%4));await m.down();await m.move(780,282+51*((k-1)%4),{steps:18});await capture('tool-'+k);await m.up();
   }
   assert(parseInt(await $('#score').innerText())>0);
   await $('#reset').click();await $('#ok').click();assert.equal(await $('#score').innerText(),'0%');
   for(let i=0;i<14;i++){
     const filter=[1,1,1,1,1,1,2,2,3,3,4,4,4,4][i];
     await $('#select').click();await $('.filters button').nth(filter).click();
     await $('.choices button').nth(i).click();await capture('object-'+i);
     if(i===0||i===9){
       await page.keyboard.press('3');await page.keyboard.press('b');
       assert(parseFloat(await $('#ratio').innerText())>4);
       await m.move(433,343);await m.down();await m.move(697,339,{steps:14});
       await capture('near-brush-'+i);await m.up();await page.keyboard.press('b');
     }
     await page.keyboard.press('2');await m.move(455,312);await m.down();await m.move(803,406,{steps:19});await m.up();
     const progress=parseInt(await $('#score').innerText());assert(progress>0,'No cleaning on '+i);
     console.log(i,await $('#name').innerText(),progress);
   }
   const settleView=async side=>page.waitForFunction(v=>{
     const b=document.querySelector('#sideCam');
     return b.getAttribute('aria-pressed')===String(v)&&b.getAttribute('aria-busy')==='false';
   },side,{timeout:9000});
   for(let i=14;i<17;i++){
     await $('#select').click();await $('.filters button').nth(5).click();
     await $('.choices button').nth(i).click();await capture('object-'+i);
     assert.equal(await $('#status span').innerText(),'修复度');
     assert.equal(await $('[data-tool=soap]').getAttribute('aria-pressed'),'true');
     await page.keyboard.press('v');await settleView(true);
     assert.equal(await $('#sideCam').getAttribute('aria-pressed'),'true');
     assert((await $('#reading').innerText()).includes('接地长度'));
     await capture('profile-'+i);
     await page.keyboard.press('5');
     await m.move(590,290);await m.down();await m.move(814,300,{steps:12});await m.up();
     await page.waitForTimeout(520);
     await $('#rollNext').click();
     await page.waitForSelector('#guide:not([hidden])',{timeout:6500});
     const marker=await $('#guide').boundingBox();
     const x=marker.x+marker.width/2,y=marker.y+marker.height/2;
     async function work(key,dx,dy,tag,ms){
       await page.keyboard.press(String(key));await m.move(x,y);await m.down();
       await page.waitForTimeout(260);await m.move(x+dx,y+dy,{steps:7});
       await capture(tag+'-'+i);
       await page.waitForTimeout(ms);
       if(key!==4)await page.waitForFunction(()=>!document.querySelector('#siteCount span').textContent.endsWith('中'),null,{timeout:6000});
       await m.up();
     }
     await work(4,2,1,'foam',520);
     await work(1,42,-58,'grip',2540);
     await $('#sideCam').click();await settleView(true);
     assert.equal(await $('#sideCam').getAttribute('aria-pressed'),'true');
     const low=Number(await $('#psi').innerText());
     await $('#airPump').click();await page.waitForTimeout(660);
     assert(Number(await $('#psi').innerText())>low,'Pump should raise pressure');
     await $('#sideCam').click();await settleView(false);
     await work(2,0,0,'patch',1640);
     await work(3,54,0,'trim',970);
     await work(4,2,0,'check',840);
     await page.waitForFunction(()=>document.querySelector('#siteCount span').textContent.includes('已验 1'),null,{timeout:6000});
     console.log(i,await $('#name').innerText(),await $('#score').innerText());
   }
   await page.setViewportSize({width:390,height:844});
   await capture('tyre-phone');
   for(const el of await page.locator('#repair button').all())assert((await el.boundingBox()).x>=0);
   await page.setViewportSize({width:740,height:360});await capture('tyre-landscape');
   await page.setViewportSize({width:390,height:844});
   await $('#select').click();await $('.filters button').first().click();await $('.choices button').first().click();
   await capture('phone');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.deepEqual(errors,[]);console.log('Offline UI and WebGL smoke test passed.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

