// Resize a partly used sheet, then exercise keyboard and rapid pointer input.
const { chromium } = require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.join(__dirname,'..','index.html')).href;
const problems=[];
function verify(ok,message){
  if(!ok){problems.push(message);console.error(message)}
}
async function resize(page,[width,height]){
  await page.setViewportSize({width,height});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))));
}
async function snapshot(page,stage){
  const state=await page.evaluate(()=>{
    const $=s=>document.querySelector(s);
    const box=s=>$(s).getBoundingClientRect();
    const problems=[];
    const list=['h1','.score','#sound','#expand','#palette','#size','#refresh','#hint','#wrap','#menu'];
    const visible=list.filter(s=>box(s).width>0);
    visible.forEach((s,i)=>{
      const a=box(s);
      if(a.x<-.5||a.y<-.5||a.right>innerWidth+.5||a.bottom>innerHeight+.5)problems.push([s,'clipped',Math.round(a.x),Math.round(a.right)]);
      for(const t of visible.slice(0,i)){
        if([s,t].includes('#menu')&&[s,t].includes('#wrap'))continue;
        const b=box(t);
        const overlapX=Math.min(a.right,b.right)-Math.max(a.left,b.left);
        const overlapY=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
        if(overlapX>1&&overlapY>1)problems.push([s,t,Math.round(overlapX),Math.round(overlapY)]);
      }
    });
    return {vp:innerWidth+'x'+innerHeight,wrap:Math.round(box('#wrap').width)+'x'+Math.round(box('#wrap').height),
      cols:+$('#wrap').dataset.cols,rows:+$('#wrap').dataset.rows,count:+$('#count').textContent,total:+$('#total').textContent,problems};
  });
  verify(!state.problems.length,stage+' '+JSON.stringify(state));
  return state;
}
async function test(browser,mobile){
  const initial=mobile?[390,844]:[1440,900];
  const page=await browser.newPage({viewport:{width:initial[0],height:initial[1]},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>verify(false,e.message));
  await page.goto(url);
  await page.waitForFunction(()=>window.__ready);
  await page.evaluate(()=>document.fonts.ready);
  const count=()=>page.locator('#count').evaluate(el=>+el.textContent);
  const focus=()=>page.evaluate(()=>document.activeElement.id);
  const key=k=>page.keyboard.press(k);
  const settle=()=>page.waitForTimeout(300);
  const canvas=page.locator('#wrap');
  await page.click('#sound');
  const fresh=await snapshot(page,'initial');
  await canvas.focus();
  await key('ArrowRight');
  await key('Space');
  await settle();
  const sizes=mobile?[[844,390],[667,375],[568,320],[640,280],[360,800],[320,568],[360,640],[390,844]]:
    [[1280,720],[1024,768],[900,900],[768,1024],[820,1180],[768,576],[800,600],[720,540],[640,480],[1024,320],[1920,1080],[1440,900]];
  for(const size of sizes){
    await resize(page,size);
    const s=await snapshot(page,'after first pop');
    verify(s.count===1&&s.total===fresh.total,'resize lost progress at '+s.vp);
    const box=await canvas.boundingBox();
    const ring=await page.locator('#focus').boundingBox();
    verify(ring && ring.x>=box.x && ring.y>=box.y && ring.x+ring.width<=box.x+box.width && ring.y+ring.height<=box.y+box.height,'invalid keyboard focus after resize '+s.vp);
    if(ring&&size===sizes.at(-1)){
      const x=ring.x+ring.width/2, y=ring.y+ring.height/2;
      if(mobile)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
      await settle();
      verify(await count()===1,'same bubble counted twice at '+s.vp);
    }
  }
  await resize(page,initial);
  await page.click('#refresh');await canvas.focus();
  await key('ArrowRight');await key('Enter');await settle();
  verify(await count()===1,'Enter failed to pop');
  for(let i=0;i<6;i++)await key('Space');
  await settle();
  verify(await count()===7,'rapid Space presses lost at '+initial+' result '+await count()+'/7');
  await page.click('#refresh');
  const box=await canvas.boundingBox();
  for(let i=0;i<fresh.cols;i++){
    const x=box.x+box.width*(i+.665)/(fresh.cols+.33),y=box.y+box.height*.66/(fresh.rows+.32);
    if(mobile)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
  }
  await settle();
  verify(await count()===fresh.cols,'rapid pointer clicks lost at '+initial+' result '+await count()+'/'+fresh.cols);
  await page.locator('#size').focus();
  await key('Enter');await key('ArrowUp');
  verify(await page.evaluate(()=>document.activeElement.dataset.size)==='0','size menu ArrowUp');
  await key('Escape');
  verify(await focus()==='size'&&await page.locator('#menu').isHidden(),'size menu Escape');
  await key('Space');await key('ArrowDown');await key('Enter');
  verify(await count()===0&&await focus()==='size'&&await page.locator('#menu').isHidden(),'size menu Enter');
  for(const size of sizes){
    await resize(page,size);
    await snapshot(page,'new large sheet');
    await key('Enter');
    await snapshot(page,'open menu');
    await key('Escape');
  }
  await page.close();
}
(async()=>{
  const options={args:[process.argv.includes('cpu')?'--disable-webgl':'--enable-unsafe-swiftshader']};
  const browser=await chromium.launch(options).catch(()=>chromium.launch({...options,channel:'chrome'}));
  try{
    for(const mobile of [true,false])await test(browser,mobile);
  } finally {await browser.close()}
  console.log('Responsive QA',problems.length,'issues');
  if(problems.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
