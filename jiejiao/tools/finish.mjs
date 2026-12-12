// Exercise the published file using the browser's animation clock and keyboard events.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',e=>{if(/^https?:/.test(e.url()))errors.push(e.url())});
 mkdirSync('shots',{recursive:true});
 await page.goto(pathToFileURL('index.html').href+'#check');
 await page.waitForFunction(()=>window.debugRace?.mode==='menu');
 await page.evaluate(()=>window.debugRace.visit('hrb'));
 await page.click('.choice:nth-child(5)');
 await page.click('#course');
 await page.click('#start');
 await page.waitForFunction(()=>window.debugRace.mode==='race');
 await page.keyboard.press('h');
 await page.evaluate(()=>{
  const d=window.debugRace,g=d.game,p=g.p,held=new Set();
  const key=(code,down)=>{
   if(held.has(code)===down)return;
   if(down)held.add(code);else held.delete(code);
   window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
  };
  window.runInfo={frames:0,time:performance.now()};
  let next=0;
  function tick(){
   if(d.mode==='result'){
    window.runInfo.seconds=(performance.now()-window.runInfo.time)*.001;
    return;
   }
   window.runInfo.frames++;
   if(g.time>=next){
    next=g.time+.09;
    const curve=d.frame(p.d+10,0,g.dir).curve;
    const err=curve*p.v*p.v*.065-p.x-p.vx*.245;
    key('KeyW',true);key('KeyA',err<-.44);key('KeyD',err>.44);
    key('ShiftLeft',Math.abs(curve)>.009&&p.charge<1.4);
    key('Space',!!p.item&&!p.roll&&!p.stun);
   }
   requestAnimationFrame(tick);
  }
  tick();
 });
 await page.waitForFunction(()=>window.debugRace.mode==='result',null,{timeout:270000});
 await page.waitForTimeout(350);
 console.log('finished',await page.evaluate(()=>{const d=window.debugRace;return {
  ...window.runInfo,car:d.game.p.car.id,dir:d.game.dir,rank:d.game.p.rank,items:d.game.p.used,drifts:d.game.p.drifts,time:d.game.time,
  lapTimes:d.game.p.splits,renderFps:Math.round(runInfo.frames/runInfo.seconds)
 }}));
 await page.screenshot({path:'shots/result.png'});
 await page.click('#buttons button:last-child');
 await page.waitForFunction(()=>window.debugRace.mode==='countdown');
 await page.keyboard.press('Escape');
 await page.click('#buttons button:first-child');
 assert.equal(await page.evaluate(()=>window.debugRace.mode),'menu');
 assert.deepEqual(errors,[]);
 console.log('Replay and garage OK, no remote requests or JS errors.');
}finally{await browser.close()}
