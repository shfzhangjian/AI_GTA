import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';
import {cities} from '../src/cities.js';
import assert from 'node:assert/strict';
mkdirSync('shots/tour',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:1536,height:864}});
 const errors=[];
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,230))});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.goto(pathToFileURL(process.argv.includes('--dev')?'dev.html':'index.html').href);
 await p.waitForSelector('#atlas:visible');
 await p.mouse.move(0,0);
 const shot=async label=>{await p.waitForTimeout(360);await p.screenshot({path:'shots/tour/'+label+'.jpg',quality:92})};
 await shot('cities');
 await p.setViewportSize({width:414,height:896});await shot('mobile');
 await p.setViewportSize({width:1440,height:810});
 await p.click('[data-city=gz]');
 await shot('gz');await p.click('#localVoice');await shot('voice');
 assert.match(await p.locator('#voiceTip').innerText(),/粤语配音/);
 await p.setViewportSize({width:414,height:896});await shot('garage-mobile');await p.setViewportSize({width:1440,height:810});
 await p.click('#help');await shot('help');
 await p.keyboard.press('Escape');
 await p.click('#maps');await p.hover('[data-city=cd]');await p.waitForSelector('[data-city=cd].current');await p.click('#listen');
 await shot('listen');
 await p.click('[data-city=cd]');await shot('cd');
 if(!process.argv.includes('--quick')){
  await p.click('#start');
  await p.keyboard.down('w');
  await p.waitForFunction(()=>document.body.dataset.mode==='race');
  await shot('go');
  await p.waitForTimeout(2300);
  await shot('onroad');
  await p.keyboard.press('Escape');await p.keyboard.up('w');await p.click('#buttons button:first-child');
  await p.click('#maps');
  for(const c of cities){
   await p.click('[data-city='+c.id+']');
   assert.equal(await p.locator('#carName').textContent(),c.special[0]);
   await p.click('#start');
   await shot(c.id+'-start');
   await p.keyboard.press('Escape');await p.click('#buttons button:first-child');await p.click('#maps');
   console.log('PASS',c.name);
  }
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
