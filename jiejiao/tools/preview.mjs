import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
mkdirSync('shots',{recursive:true});
const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--enable-unsafe-swiftshader']});
try{
 const page=await b.newPage({viewport:{width:1440,height:810}});
 page.setDefaultTimeout(30000);
 let fails=0;
 page.on('pageerror',e=>{console.error('ERR',e.stack);fails++});
 page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().substring(0,550))});
 const capture=async(name)=>{await page.waitForTimeout(310);await page.screenshot({path:'shots/'+name+'.png',timeout:30000});console.log(name,await page.evaluate(()=>{let d=window.debugRace;return [d.mode,d.game?.time,d.view.ren.info.render.calls,d.view.ren.info.render.triangles]}))};
 await page.goto(pathToFileURL('index.html').href+'#check');
 await page.waitForFunction(()=>window.debugRace?.mode==='menu');
 await page.waitForTimeout(900);
 await capture('garage');
 const arg=process.argv[2];
 if(arg==='menu')process.exitCode=0;
 else {
 if(arg==='all'){
  await page.click('#help');await capture('help');await page.keyboard.press('Escape');
  for(let i=1;i<7;i++){await page.keyboard.press('ArrowRight');await capture('car'+i)}
  await page.keyboard.press('ArrowRight');
  await page.setViewportSize({width:414,height:896});await capture('portrait');
  await page.setViewportSize({width:1440,height:810});await page.waitForTimeout(250);
 }
 await page.click('#start');await capture('grid');
 await page.keyboard.down('w');
 await page.waitForFunction(()=>window.debugRace.mode==='race');
 await page.waitForFunction(()=>window.debugRace.game.time>2.7);
 await capture('race');
 await page.keyboard.press('Escape');await capture('pause');
 assert.equal(await page.evaluate(()=>window.debugRace.mode),'paused');
 await page.keyboard.up('w');
 await page.keyboard.press('Escape');
 await page.evaluate(()=>window.debugRace.view.ren.setAnimationLoop(null));
 for(const f of [.047,.155,.295,.439,.578,.78,.872]){
  await page.evaluate(f=>{
   let d=window.debugRace,g=d.game;g.p.d=d.L*f;g.p.x=0;g.p.v=30;g.p.item='shoe';g.p.roll=0;
   for(let i=1;i<6;i++){g.entries[i].d=g.p.d+i*9;g.entries[i].x=i%2?2:-3}
   d.view.camX=0;d.view.draw(g,.016,'race');d.hud(.05);
  },f);
  await capture('route'+Math.round(f*1000));
 }
 await page.evaluate(()=>{
  const d=window.debugRace;d.home();d.cycle();d.select(3);d.start();
  d.view.draw(d.game,.01,'countdown');d.hud(.02);
 });
 await capture('reverse');
 }
 assert.equal(fails,0);
}finally{await b.close()}
