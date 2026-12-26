// node qa/color-layout.cjs [--shots]
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.join(__dirname, '..', 'index.html')).href + '?qa';
const sizes = [[320,568],[360,800],[390,844],[430,932],[768,1024],[568,320],[844,390],[940,700],[1024,768],[1280,720]];
const issues = [];

function inspect() {
  const all = Array.from(document.querySelectorAll('h1,.score,#wrap,#hint,#modes button,#sound,#expand,#palette button,#oddChoice button,#refresh'));
  const name = el => el.id || el.dataset.odd || el.dataset.mode ||
    (el.dataset.color ? 'palette' + el.dataset.color : el.className || el.tagName);
  const hit = el => {
    const r = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
  };
  const visible = all.filter(el => el.checkVisibility({checkOpacity: true, checkVisibilityCSS: true}) && el.getBoundingClientRect().width);
  const controls = Array.from(document.querySelectorAll('#palette button,#oddChoice button,#refresh'));
  const problems = [];
  for (const el of controls) {
    if (!visible.includes(el)) problems.push(name(el)+' hidden');
    else if (!hit(el)) problems.push(name(el)+' blocked');
  }
  for (const [i, el] of visible.entries()) {
    const a = el.getBoundingClientRect();
    if (a.x < -.5 || a.y < -.5 || a.right > innerWidth+.5 || a.bottom > innerHeight+.5) {
      problems.push(name(el)+' clipped');
    }
    if (el.matches('button') && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) {
      problems.push(name(el)+' content overflow');
    }
    for (const other of visible.slice(0,i)) {
      const b = other.getBoundingClientRect();
      const dx = Math.min(a.right,b.right)-Math.max(a.left,b.left);
      const dy = Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
      if (dx > 1 && dy > 1) problems.push(name(el)+' overlaps '+name(other)+' '+Math.round(dx)+'x'+Math.round(dy));
    }
  }
  return {
    problems, canTap: controls.filter(el=>visible.includes(el) && hit(el)).map(name),
    hint: document.querySelector('#hint').innerText,
    width: document.querySelector('main').clientWidth,
    layout: controls.filter(el=>visible.includes(el)).map(el=>{
      const r=el.getBoundingClientRect();
      return [name(el),Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)];
    }),
  };
}

async function test(browser, [width,height]) {
  const label = width+'x'+height;
  const phone = Math.min(width,height)<=480 || width===768;
  const page = await browser.newPage({viewport: {width,height}, locale: 'zh-CN', isMobile: phone, hasTouch: phone});
  page.setDefaultTimeout(4000);
  const press = sel => phone ? page.tap(sel) : page.click(sel);
  const report = msg => { issues.push(label+' '+msg); console.error(label,msg); };
  page.on('pageerror', e=>report(e.message));
  async function check(stage) {
    await page.waitForTimeout(390);
    const state = await page.evaluate(inspect);
    if (state.problems.length) report(stage+' '+state.problems.join(', ')+' main='+state.width+' '+state.hint);
    if (process.argv.includes('--shots') && stage==='color' && [320,360,568,844,940].includes(width)) {
      await page.screenshot({path:path.join(__dirname,'color-layout-'+label+'.png')});
    }
    return state;
  }
  try {
    await page.goto(url,{waitUntil:'load',timeout:20000});
    await page.waitForFunction(()=>window.__ready,null,{timeout:15000});
    await page.evaluate(()=>document.fonts.ready);
    await press('[data-mode="odd"]');
    await check('shape');
    await press('[data-odd="color"]');
    const color = await check('color');
    for (let i=1;i<=4;i++) {
      const index=i%4;
      if (!color.canTap.includes('palette'+index)) continue;
      const selector = 'button[data-color="'+index+'"]';
      await press(selector);
      if (await page.getAttribute(selector,'aria-pressed')!=='true') report('did not select '+selector);
    }
    await press('#refresh');
    if(await page.getAttribute('[data-odd="color"]','aria-pressed')!=='true') report('refresh lost color mode');
    await press('[data-odd="shape"]');
    if(await page.getAttribute('[data-odd="shape"]','aria-pressed')!=='true') report('shape switch failed');
    console.log(label,'main='+color.width,JSON.stringify(color.layout));
  } catch (e) {
    report(e.message.slice(0,350));
  } finally {
    await page.close();
  }
}

(async()=>{
  const options = {args: ['--enable-unsafe-swiftshader']};
  const browser = await chromium.launch(options).catch(() => chromium.launch({...options, channel: 'chrome'}));
  try {
    for (let i=0;i<sizes.length;i+=2) await Promise.all(sizes.slice(i,i+2).map(size=>test(browser,size)));
  } finally { await browser.close(); }
  console.log('Layout issues:',issues.length);
  if (issues.length) process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
