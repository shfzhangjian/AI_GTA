import {launch} from './preview.mjs';
import assert from 'node:assert/strict';
const {browser,page,errors,snap}=await launch('?test');
const frame=async(t,n)=>{
 const state=await page.evaluate(t=>{
   sim.advance(t);
   let {p,time,t:k,form,progress,hp,speed,yaw,pitch}=sim.g;
   return {p:p.toArray(),time,k,form,progress,hp,speed,yaw,pitch};
 },t);
 if(n){console.log(n,state);await snap(n)}
 return state;
}
try {
 await page.setViewportSize({width:1536,height:864});
 await frame(4,'qaStart');
 await page.keyboard.down('w');await page.keyboard.down('Shift');
 await frame(2.1,'qaSpeed');
 await frame(1.5,'qaAutoMorph');
 const auto=await frame(1.7,'qaClose');
 assert.equal(auto.form,1);
 await page.keyboard.up('w');await page.keyboard.up('Shift');
 await page.keyboard.down('Space');
 await frame(1.1,'qaCloseFight');
 await page.keyboard.up('Space');
 await page.keyboard.press('3');await frame(2.7,'qaFlight');
 await page.keyboard.down('d');await frame(1.45,'qaTurn');
 await page.keyboard.up('d');
 await page.keyboard.down('Shift');await page.keyboard.down('w');
 await frame(2.4,'qaBoost');
 await page.keyboard.up('Shift');await page.keyboard.up('w');
 await page.keyboard.press('1');await frame(2.5,'qaLanded');
 await page.keyboard.press('Escape');await page.click('#lean');await page.click('#restart');
 await frame(.2,'qaLow');
 await page.click('[data-mode="2"]');await frame(1.8,'qaJetLow');
 await page.keyboard.press('Escape');await page.click('#lean');await page.click('#restart');
 await page.setViewportSize({width:390,height:844});await frame(.5,'qaPortrait');
 await page.setViewportSize({width:844,height:390});await frame(.5,'qaLandscape');
 assert.deepEqual(errors,[]);
}finally {await browser.close()}
