import assert from 'node:assert/strict';
import {openBrowser,openGame} from './browser.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
mkdirSync('qa',{recursive:true});
const b=await openBrowser(),errors=[],results={};
function watch(page){
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.url().startsWith('http'))errors.push('Unexpected network request')});
}
try{
  const p=await openGame(b,1280,720); watch(p);
  const f=n=>p.evaluate(n=>titan.frame(n),n);
  const key=k=>p.keyboard.press(k);
  const shot=(name,page=p)=>page.screenshot({path:'qa/'+name+'.jpg',quality:90});
  await p.click('#helpButton');assert(await p.locator('#guide').isVisible());await shot('keys');
  await key('Escape');await key('Enter');
  assert.equal((await f(345)).phase,'flight');
  await p.keyboard.down('KeyA');await p.keyboard.down('KeyW');
  const a=await f(32);assert(a.x<-5&&a.altitude>98);
  await p.keyboard.up('KeyA');await p.keyboard.up('KeyW');
  await key('KeyP');const paused=await f(110);
  assert.equal(paused.time,a.time);assert(paused.pause);await shot('paused');
  await p.click('#resume'); const flight=await f(240);
  assert.equal(flight.got,1);
  const fight=await f(800);assert.equal(fight.phase,'fight');
  await p.mouse.move(640,363);await p.mouse.down();
  const hit=await f(65);assert(hit.hits>0);await p.mouse.up();
  const lost=await f(1040);assert.equal(lost.hp,0);assert.equal(lost.phase,'lost');await shot('lost');
  results.failure={elapsed:lost.time,hits:lost.hits,firstGate:flight.got};
  await p.click('#retry');assert.equal((await f(1)).hp,100);
  await p.keyboard.down('Space');await f(1380);
  for(let i=0;i<7;i++){
    const k=i%2?'KeyA':'KeyD';
    await p.keyboard.down(k);
    let v=await f(120);
    await p.keyboard.up(k);v=await f(180);
    if(v.end)break;
  }
  const win=await f(800);await p.keyboard.up('Space');
  assert.equal(win.phase,'done');assert.equal(win.demo,false);assert(win.hits>=45);
  results.manual={elapsed:win.time,hits:win.hits,armor:win.hp};
  await p.click('#back');await shot('return');
  await key('KeyV');
  const auto=await f(2400);assert.equal(auto.phase,'finale');assert.equal(auto.elapsed,0);
  const auto2=await f(359);assert.equal(auto2.phase,'finale');assert(auto2.eye);
  const done=await f(1);assert.equal(done.phase,'done');assert(done.demo&&done.got===3);
  results.demo={duration:Math.round(done.time*120)/120,finale:Math.round((done.time-auto.time)*120)/120,armor:done.hp,gates:done.got};
  for(const [width,height] of [[1024,768],[2560,1080],[1280,720]]){
    await p.setViewportSize({width,height});await p.evaluate(()=>{titan.home();titan.frame(4)});
    await shot('display'+width);
    const overflow=await p.evaluate(()=>[...document.querySelectorAll('#home button')].some(el=>el.getBoundingClientRect().bottom>innerHeight||el.scrollWidth>el.clientWidth+2));
    assert(!overflow);
  }
  await p.close();
  const phone=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:736,height:330}});
  watch(phone);await phone.goto(pathToFileURL(resolve('index.html')).href+'?render=1');
  await phone.waitForFunction(()=>window.titan?.ready);await shot('phone',phone);await phone.tap('#helpButton');
  await shot('phone-guide',phone);await phone.tap('#back');await phone.tap('#start');
  await phone.evaluate(()=>titan.frame(500));await shot('phone-flight',phone);await phone.close();
  const live=await openGame(b,1366,768,'');watch(live);
  await live.click('#start');await live.waitForFunction(()=>titan.status().phase==='flight');
  await live.keyboard.down('Shift');await live.waitForFunction(()=>titan.status().speed>165);await live.keyboard.up('Shift');
  await live.setViewportSize({width:440,height:920});await live.waitForFunction(()=>titan.status().pause);
  await live.setViewportSize({width:1366,height:768});await live.click('#resume');
  await live.keyboard.press('KeyM');await live.keyboard.press('KeyM');
  await live.waitForFunction(()=>titan.status().phase==='fight');
  await live.keyboard.down('Space');await live.waitForFunction(()=>titan.status().hits>4);
  let active=await live.evaluate(()=>titan.status());
  results.live={phase:active.phase,hits:active.hits,calls:active.calls,triangles:active.triangles};
  await live.keyboard.up('Space');
  await live.keyboard.press('Escape');await live.click('#back');await live.click('#demo');
  await live.waitForFunction(()=>titan.status().demo&&titan.status().time>.3);
  await live.keyboard.press('KeyP');await live.click('#back');
  assert.deepEqual(errors,[]);
  results.errors=errors;
  writeFileSync('qa/test-results.json',JSON.stringify(results,null,2));
  console.log(results);
}finally{await b.close()}
