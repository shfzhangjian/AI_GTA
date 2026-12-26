// Input integration tests. Send real contacts through Chrome's input pipeline.
const assert=require('node:assert/strict');
const { chromium } = require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const options={args:[process.argv.includes('cpu')?'--disable-webgl':'--enable-unsafe-swiftshader']};
  const browser=await chromium.launch(options).catch(()=>chromium.launch({...options,channel:'chrome'}));
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,offline:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href+'?qa');
    await page.waitForFunction(()=>window.__ready);
    const cdp=await page.context().newCDPSession(page);
    const board=page.locator('#wrap');
    const grid=async()=>{
      const r=await board.boundingBox();
      return board.evaluate(el=>JSON.parse(el.dataset.pockets)).then(cells=>cells.map(b=>({...b,x:r.x+b.x*r.width,y:r.y+b.y*r.height})));
    };
    const state=()=>page.locator('#count').evaluate(e=>Number(e.textContent));
    const waitCount=n=>page.waitForFunction(n=>+document.getElementById('count').textContent===n,n,{timeout:2200});
    const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(({x,y},id)=>({x,y,id,force:.5}))});
    const pen=(type,point,force)=>cdp.send('Input.dispatchMouseEvent',{type,x:point.x,y:point.y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1,pointerType:'pen',force});
    const [p,q]=await grid();
    await pen('mousePressed',p,.15);
    await page.waitForTimeout(450);
    assert.equal(await state(),0,'light stylus hold ruptured');
    await pen('mouseReleased',p,0);
    await page.waitForTimeout(225);
    assert.equal(await state(),0,'light stylus did not recover');
    await pen('mousePressed',p,.18);await pen('mouseMoved',p,.94);await waitCount(1);
    await pen('mouseReleased',p,0);
    const pair=dx=>[{x:q.x-dx,y:q.y},{x:q.x+dx,y:q.y}];
    await touch('touchStart',pair(24));
    await touch('touchMove',pair(8));
    await waitCount(2);
    await touch('touchEnd',[]);
    await page.waitForTimeout(300);
    assert.equal(await state(),2);
    await page.tap('[data-mode=shape]');
    await page.waitForTimeout(390);
    let cells=await grid();
    assert(cells.some(c=>c.kind===1&&c.goal));
    await page.tap('#target');
    assert((await grid()).some(c=>c.kind===2&&c.goal));
    await page.tap('[data-color="3"]');
    assert((await grid()).some(c=>c.kind===2&&c.goal));
    await page.tap('[data-mode=memory]');
    for(let i=1;i<=5;i++){
      await page.tap('#go');
      await page.locator('#progress').waitFor({state:'hidden',timeout:4300});
      const goals=(await grid()).filter(c=>c.goal);
      assert.equal(goals.length,i+2);
      for(const b of goals)await page.touchscreen.tap(b.x,b.y);
      await waitCount(i+2);
      await page.waitForTimeout(120);
    }
    assert(await page.locator('#complete').isVisible());
    assert.deepEqual(errors,[]);
    console.log('PASS offline',await board.getAttribute('data-renderer'),'light/heavy stylus, pinch, target changes, five memory rounds');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
