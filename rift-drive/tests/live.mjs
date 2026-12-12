import {launch,game} from './preview.mjs';
import assert from 'node:assert/strict';
const {page,browser,snap,errors}=await launch();
try{
  await page.waitForTimeout(750);
  await snap('cover');
  await page.keyboard.down('w');
  const frames=await page.evaluate(()=>new Promise(resolve=>{
    const begin=performance.now();let frames=0;
    function tick(){frames++;if(performance.now()-begin>2000)resolve(frames);else requestAnimationFrame(tick)}
    requestAnimationFrame(tick)
  }));
  console.log('two second frame count',frames);
  await page.keyboard.up('w');
  await page.keyboard.press('2');await page.waitForTimeout(2340);
  await page.keyboard.down('Space');await page.waitForTimeout(1190);await snap('duel');await page.keyboard.up('Space');
  await page.keyboard.press('Escape');assert(await page.isVisible('#menu'));
  await page.click('#restart');await page.click('#sound');
  assert.equal(await page.getAttribute('#sound','aria-pressed'),'true');
  await page.click('[data-mode="2"]');await page.waitForTimeout(2670);await snap('air');
  await page.keyboard.press('f');await page.waitForTimeout(2230);
  assert.equal(await page.getAttribute('[data-mode="0"]','aria-pressed'),'true');
  const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await mobile.goto(game);
  await mobile.waitForSelector('#loading',{state:'hidden'});await mobile.waitForTimeout(310);
  await mobile.screenshot({path:'captures/mobile.jpg',quality:92});
  await mobile.setViewportSize({width:844,height:390});await mobile.waitForTimeout(370);
  await mobile.screenshot({path:'captures/touch.jpg',quality:92});
  await mobile.tap('[data-mode="1"]');await mobile.waitForTimeout(1750);
  assert.equal(await mobile.getAttribute('[data-mode="1"]','aria-pressed'),'true');
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
