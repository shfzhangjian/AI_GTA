// Regression tests against the packaged file. Camera motion is measured on the
// actual projected HP bars without a debug API or a mock Three.js scene.
import {chromium} from 'playwright';
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {deployment} from './projected-units.mjs';
const browser=await chromium.launch({...(process.env.PLAYWRIGHT_BUNDLED?{}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader','--disable-crashpad-for-testing']});
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||'dist/index.html')).href);
  await page.waitForSelector('#end:enabled',{timeout:15000});
  const settle=()=>page.waitForTimeout(510);
  const position=async(id='blue-bastion')=>{
    const b=await page.locator('#'+id).boundingBox();return {x:b.x+b.width*.5,y:b.y+b.height*.5}
  };
  const dist=(p,q)=>Math.hypot(q.x-p.x,q.y-p.y);
  const delta=(p,q)=>[(p.x-q.x).toFixed(2),(p.y-q.y).toFixed(2)];
  const near=(p,q,err,msg)=>assert.ok(dist(p,q)<err,msg+' Δ='+delta(p,q));
  const drag=async(x,y,dx,dy,button='left')=>{
    await page.mouse.move(x,y);await page.mouse.down({button});
    await page.mouse.move(x+dx,y+dy,{steps:5});await page.mouse.up({button});await settle();
  };
  await settle();
  const orig=await position();
  await drag(720,520,172,69,'right');
  const moved=await position();
  near(moved,{x:orig.x+172,y:orig.y+69},3,'right pan');
  await page.mouse.wheel(0,1);await settle();
  near(await position(),moved,4,'small wheel step must not reset pan');
  for(let j=0;j<10;j++)await page.mouse.wheel(0,-1);
  await settle();near(await position(),moved,10,'trackpad micro-scroll');
  await page.keyboard.press('r');await settle();near(await position(),orig,3,'reset');
  const bar=await position('blue-falcon');
  await drag(bar.x,bar.y,-91,44,'right');
  near(await position(),{x:orig.x-91,y:orig.y+44},3,'drag from hp bar');
  assert.match(await page.locator('#unit').innerText(),/砾盾/);
  await page.keyboard.press('p');await drag(714,563,40,-103);
  near(await position(),{x:orig.x-51,y:orig.y-59},3,'pan toggle');
  await page.keyboard.press('r');await settle();
  // Measure the scale using model silhouettes in the corresponding view.
  // Their centers shift relative to the foot positions as the board rotates.
  const normal=deployment(-.255,.681);
  const readBars=()=>page.locator('.tag').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>{
    const r=n.querySelector('.hp').getBoundingClientRect();
    return [n.id,{x:r.left+r.width/2,y:r.bottom+r.height}];
  })));
  const pixelsPerUnit=(bars,ref)=>dist(bars['blue-bastion'],bars['red-bastion'])/dist(ref['blue-bastion'],ref['red-bastion']);
  const checkAnchors=async(ref,cx=720,cy=400.5)=>{
    const bars=await readBars(),scale=pixelsPerUnit(bars,ref);
    assert.equal(Object.keys(bars).length,12);
    for(const [id,p] of Object.entries(ref)){
      near(bars[id],{x:cx+scale*p.x,y:cy+scale*p.y},1.35,'HP anchor '+id);
    }
    return scale;
  };
  const r0=await checkAnchors(normal);
  await drag(715,484,164,0);
  const orbital=deployment(-.255-.0055*164,.681);
  const r1=await checkAnchors(orbital);
  assert.ok(Math.abs(r1/r0-1)<.008,'rotation preserves scale');
  const rotated=await position();
  await drag(716,480,82,33,'right');
  near(await position(),{x:rotated.x+82,y:rotated.y+33},3,'rotated pan');
  await page.keyboard.press('r');await settle();
  await page.mouse.move(522,418);await page.mouse.wheel(0,-110);await settle();
  const zoomed=await position();
  assert.ok(zoomed.x<orig.x-25,'zoom in should move the unit away from cursor');
  await page.mouse.wheel(0,110);await settle();near(await position(),orig,3,'zoom-in/out around cursor');
  const client=await page.context().newCDPSession(page);
  const touch=async(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({x,y,id:i}))});
  await touch('touchStart',[[560,500],[800,500]]);
  await touch('touchMove',[[620,543],[860,543]]);
  await touch('touchEnd',[]);await settle();
  near(await position(),{x:orig.x+60,y:orig.y+43},4,'two-finger pan');
  await touch('touchStart',[[580,480],[740,480]]);
  await touch('touchMove',[[540,480],[780,480]]);
  await touch('touchEnd',[]);await settle();
  assert.ok(Math.abs(pixelsPerUnit(await readBars(),normal)/r0-1.5)<.016,'pinch zoom');
  await page.keyboard.press('r');await settle();near(await position(),orig,3,'reset after pinch');
  const cls=await page.locator('#unit .unit-name h2').textContent();
  assert.equal(cls,'砾盾');
  await page.setViewportSize({width:393,height:852});await settle();
  await checkAnchors(deployment(1.51,.96),393/2,852*.465);
  assert.deepEqual(errors,[]);
  console.log('Camera passed: drag, touchpad, pan toggle, rotated pan, orbit scale, pointer zoom, multi-touch, HP bars, reset');
}finally{await browser.close()}
