// Check CSS size independently from the WebGL drawing buffer. On a Retina
// screen the in-game projection can be correct while the canvas is twice
// the intended size. A DOM-only check of the HP bars misses this bug.
import {chromium} from 'playwright';
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({...(process.env.PLAYWRIGHT_BUNDLED?{}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader','--disable-crashpad-for-testing']});
try{
  await mkdir('checks/display',{recursive:true});
  for(const [ratio,sizes] of [
    [2,[[1000,700],[1100,720],[640,780],[390,680],[320,568],[414,736],[760,806],[852,393],[1440,900]]],
    [1.25,[[1152,720],[1280,800]]],
    [3,[[393,852]]],
    [1,[[1440,900]]]
  ]){
    const page=await browser.newPage({deviceScaleFactor:ratio,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const [w,h]=sizes[0];
    await page.setViewportSize({width:w,height:h});
    await page.goto(pathToFileURL(path.resolve(process.argv[2]||'dist/index.html')).href);
    await page.waitForSelector('#end:enabled',{timeout:25000});
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height});await page.waitForTimeout(430);
      const id=width+'x'+height+'@'+ratio;
      const info=await page.evaluate(()=>{
        const canvas=document.querySelector('#playfield');
        const rect=canvas.getBoundingClientRect();
        const bars=[...document.querySelectorAll('.tag .hp')].map(el=>{
          const r=el.getBoundingClientRect(),x=r.left+r.width*.5,y=r.top+r.height*.5;
          return {id:el.parentNode.id,x,y,hit:document.elementFromPoint(x,y)?.closest('.tag')===el.parentNode};
        });
        return {css:[rect.left,rect.top,rect.width,rect.height],buffer:[canvas.width,canvas.height],bars};
      });
      await page.screenshot({path:'checks/display/'+id+'.png',scale:'css'});
      assert.deepEqual(info.css,[0,0,width,height],id+' canvas layout');
      const density=Math.min(ratio,2,Math.sqrt(3540000/(width*height)));
      assert.deepEqual(info.buffer,[Math.floor(width*density),Math.floor(height*density)],id+' rendering resolution');
      assert.equal(info.bars.length,12);
      assert.deepEqual(info.bars.filter(b=>!b.hit),[],id+' all bars reachable');
      if(id==='1100x720@2'){
        // Coordinates sampled on the rendered mechs, away from their labels.
        await page.mouse.move(806,262);
        const tip=page.locator('#tip');await tip.waitFor({state:'visible'});
        assert.match(await tip.innerText(),/砾盾/);
        const r=await tip.boundingBox();
        assert.ok(r.y+r.height<info.bars.find(b=>b.id==='red-bastion').y-4,'tooltip must not obscure the HP track');
        await page.mouse.click(235,219);
        assert.match(await page.locator('#unit').innerText(),/飞隼/);
        await page.mouse.click(285,345);
        assert.match(await page.locator('#unit').innerText(),/砾盾/);
        await page.mouse.move(13,201);
      }
      if(id==='640x780@2'){
        for(const bar of info.bars.filter(b=>b.id.startsWith('blue-'))){
          await page.touchscreen.tap(bar.x,bar.y);
          assert.equal(await page.locator('.tag.active').getAttribute('id'),bar.id);
        }
        await page.keyboard.press('1');await page.keyboard.press('r');await page.waitForTimeout(800);
      }
      console.log('OK',id);
    }
    assert.deepEqual(errors,[]);await page.close();
  }
}finally{await browser.close()}
