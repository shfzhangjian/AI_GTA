import {chromium} from 'playwright';
import {strict as assert} from 'node:assert';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({
  ...(process.env.PLAYWRIGHT_BUNDLED?{}:{channel:'chrome'}),
  args:['--enable-unsafe-swiftshader','--disable-crashpad-for-testing']
});
const errors=[];
const file=pathToFileURL(path.resolve('dist/index.html')).href;
try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('External request '+r.url())});
  page.setDefaultTimeout(35000);
  await mkdir('checks',{recursive:true});
  await page.goto(file);
  await page.waitForSelector('#boot',{state:'hidden'});
  const input=()=>page.waitForSelector('#end:enabled');
  const btn=id=>page.locator('#'+id);
  await input();
  await page.waitForTimeout(310);
  await page.screenshot({path:'checks/board.png'});
  assert.equal(await page.locator('.tag').count(),12);
  assert.equal(await page.locator('#score .pips span').count(),12);
  for(const [i,name] of ['砾盾','飞隼','长钉','迅影','震岳','螳刃'].entries()){
    await page.keyboard.press(String(i+1));
    assert.equal(await page.locator('.unit-name h2').textContent(),name);
  }
  await page.keyboard.press('1');await page.keyboard.press('r');await page.waitForTimeout(450);
  await btn('menu').click();
  assert.equal(await btn('opt-fast').getAttribute('aria-pressed'),'true');
  await btn('resume').click();
  await btn('garage').click();
  for(const [type,label] of [['bastion','履带重坦'],['falcon','高速战机'],['lancer','架设重炮'],['viper','突击摩托'],['atlas','钻地战车'],['mantis','六足机械蛛']]){
    await page.locator('.rack [data-type='+type+']').click();
    for(const forward of [true,false]){
      await btn('demo').click();
      await page.waitForSelector('#demo:enabled');
      const text=await btn('spec').innerText();
      assert.equal(text.includes(label),forward);
    }
  }
  await btn('demo').click();await btn('back').click();
  await btn('garage').click();await page.waitForTimeout(1750);
  assert.match(await btn('spec').innerText(),/双足突击/);
  await btn('back').click();
  await page.mouse.click(720,383); // the flag sprite, above its actual cell
  await input();assert.match(await btn('mission').innerText(),/我方坚守/);
  await btn('transform').click();await input();
  assert.match(await btn('unit').innerText(),/履带重坦/);
  // Idle motion now moves the bar every frame. Aim a real mouse click
  // at the middle of the visible track without waiting for zero motion.
  const target=await page.locator('#red-bastion .hp').boundingBox();
  assert.ok(target);
  await page.mouse.click(target.x+target.width/2,target.y+target.height/2);
  await input();
  assert.equal(await page.locator('#red-bastion .hp i').evaluate(n=>parseFloat(n.style.width)<100),true);
  assert.match(await btn('unit').innerText(),/飞隼/);
  await page.mouse.move(690,435);await page.mouse.down({button:'right'});
  await page.mouse.move(753,460,{steps:4});await page.mouse.up({button:'right'});
  await page.waitForTimeout(300);
  const preserved=await btn('blue-falcon').boundingBox();
  await btn('end').click();await input();
  const after=await btn('blue-falcon').boundingBox();
  assert.ok(after&&Math.abs(after.x-preserved.x)<2,'pan preserved over AI phase');
  assert.match(await btn('score').innerText(),/02/);
  await btn('menu').click();await btn('retry').click();await btn('again').click();
  await input();
  assert.match(await btn('score').innerText(),/01/);
  for(const [width,height] of [[1280,720],[1024,768],[393,852],[852,393],[360,670]]){
    await page.setViewportSize({width,height});await page.waitForTimeout(380);
    const overflow=await page.evaluate(()=>[...document.querySelectorAll('#end,#actions button,#top button,#unit,#camera button')].filter(n=>{
      const r=n.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1;
    }).map(n=>n.id));
    assert.deepEqual(overflow,[],width+' px viewport has no clipped controls');
    if(width===393){
      await page.screenshot({path:'checks/mobile.png'});
      await btn('garage').click();await page.waitForTimeout(400);
      await page.screenshot({path:'checks/mobile-hangar.png'});
      await btn('back').click();
    }
  }
  await page.goto(file+'?hangar=mantis');
  await page.waitForSelector('#hangar:not([hidden]) #demo:enabled');
  assert.match(await btn('spec').innerText(),/螳刃/);
  await btn('back').click();await input();
  assert.equal(await page.locator('.tag').count(),12);
  assert.match(await btn('unit').innerText(),/砾盾/);
  assert.deepEqual(errors,[]);
  console.log('Offline game, six two-way transformations, hangar re-entry, capture, tank shot, AI turn, reset and six viewports passed.');
} finally {await browser.close()}
