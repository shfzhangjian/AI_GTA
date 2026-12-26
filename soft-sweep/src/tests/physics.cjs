// Run with node tests/physics.cjs. Set SWEEP_BROWSER=msedge for Microsoft Edge.
// Optional arguments are surface IDs, e.g. node tests/physics.cjs keyboard glass.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const modules = process.env.SWEEP_MODULES || path.join(root, 'node_modules');
const esbuild = require(path.join(modules, 'esbuild'));
const { chromium } = require(path.join(modules, 'playwright-core'));
const read = (name, encoding = 'utf8') => fs.readFileSync(path.join(root, name), encoding);

function testBundle() {
  const main = read('main.js');
  const startup = main.lastIndexOf('\nstart().catch(');
  assert(startup > 0, 'Cannot locate the main.js startup call');
  // Keep the game implementation and imports intact. The driver replaces only
  // the application startup and runs the physics clock without WebGL draws.
  const source = main.slice(0, startup) + '\n' + read('tests/probe.js') + '\n' + read('tests/touch-probe.js') + '\n' + read('tests/resistance-probe.js') + '\n' + read('tests/pressure-probe.js') + '\n' + read('tests/tyre-probe.js');
  const app = esbuild.buildSync({
    stdin: { resolveDir: root, contents: source },
    bundle: true, write: false, nodePaths: [modules],
    format: 'iife', minify: true, target: 'es2020'
  }).outputFiles[0].text;
  const photos = { model: read('assets/keyboard.glb', 'base64') };
  for (const file of fs.readdirSync(path.join(root, 'assets'))) {
    if (!/\.(webp|jpg)$/.test(file)) continue;
    photos[path.parse(file).name] = 'data:image/'+(file.endsWith('jpg')?'jpeg':'webp')+';base64,' + read('assets/' + file, 'base64');
  }
  return [
    'window.photos=' + JSON.stringify(photos),
    ...['assets/keyboard-data.js', 'audio.js', 'pieces.js', 'hood.js', 'stove.js'].map(f => read(f)),
    app
  ].join('\n;\n');
}

async function openBrowser() {
  if (process.env.SWEEP_BROWSER) return chromium.launch({channel: process.env.SWEEP_BROWSER});
  for (const channel of ['chrome', 'msedge']) {
    try { return await chromium.launch({channel}); } catch { /* Try the next installation. */ }
  }
  return chromium.launch();
}

async function main() {
  const entry = testBundle();
  const browser = await openBrowser();
  const pageErrors = [];
  const failures = [];
  try {
    const page = await browser.newPage({viewport: {width: 1440, height: 900}});
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(pathToFileURL(path.join(root, 'index.html')).href);
    await page.addScriptTag({content: entry});
    const ids = await page.evaluate(() => window.physicsReady);
    assert.equal(ids.length, 14);
    const pressure=await page.evaluate(()=>window.pressureChecks());
    console.log('Pressure and capillarity',JSON.stringify(pressure));
    const {light,hard,normal,wet}=pressure;
    assert(hard.drag>light.drag*1.5&&hard.load>light.load&&hard.root<light.root,'Force changes drag, height and load');
    assert(hard.bend>light.bend*1.5&&hard.width>light.width*1.15,'Force changes flex and fan width');
    assert(wet.moist>.1&&wet.spread<normal.spread*.8&&wet.beads>0,'Wet filaments must bind into tufts');
    assert(!normal.lost&&!hard.lost&&wet.lost>wet.moving&&wet.flown>0,'Airborne water only after absorption');
    const tyres=await page.evaluate(()=>window.repairChecks());
    console.log('Repair checks',JSON.stringify(tyres));
    assert.equal(tyres.length,3);
    const drag=await page.evaluate(()=>window.resistanceChecks());
    console.log('Drag (mm)',JSON.stringify(drag));
    for(const tool of ['brush','cloth','squeegee']){
      const m=drag[tool];
      assert(m.rug.lag>m.glass.lag*1.5 && m.against.lag>m.withPile.lag,'Directional resistance on '+tool);
      assert(m.wetGlass.lag<m.glass.lag && m.foam.lag<m.brick.lag,'Lubricated contact on '+tool);
      assert(Object.values(m).every(v=>v.end<.05),'Tool did not settle');
    }
    assert(Math.abs(drag.rug30.lag-drag.rug120.lag)<.2,'Damping should be time based');
    const mist=await page.evaluate(()=>window.mistChecks());
    console.log('Spray flight',JSON.stringify(mist));
    for(const v of Object.values(mist))assert(v.start>0&&!v.early&&v.hits>15&&!v.remaining,'Mist travel, arrival and dissipation');
    const touch=await page.evaluate(()=>window.touchChecks());
    console.log('Contact',JSON.stringify(touch));
    for(const v of Object.values(touch)){
      assert(v.shaftRowHigh>=5&&v.shaftRowLow>=5,'Simultaneous high and low contacts in a single row');
      assert(!v.penetrations&&v.maxStretch<1.01,'Contact constraints');
    }
    assert(touch.keyboard.rowHigh>=10 && touch.keyboard.rowLow>=10 && touch.keyboard.lifted>10,'Keys, slots and debris');
    const still=await page.evaluate(()=>window.staticChecks());
    console.log('Static friction',JSON.stringify(still));
    assert(still.every(v=>v.slip<.0001&&v.removed<.0001&&v.wake>.005),'Static friction must settle and break away');
    const fluid=await page.evaluate(()=>window.washChecks());
    console.log('Wash checks',JSON.stringify(fluid));
    assert(fluid.dryOil>0 && fluid.dryFoam===0, 'Dry brush pickup');
    assert(fluid.suds>50 && fluid.residual<fluid.suds*.35, 'Rinsing should flush the lather');
    assert(fluid.afterOil<fluid.grease, 'Rinse should remove loose emulsion');
    assert(fluid.fall.length===2 && fluid.fall[0]>10 && Math.abs(fluid.fall[1])<4 && fluid.wetTrace>0, 'Drop coalescence, gravity and pinning');
    const t=await page.evaluate(()=>window.toolChecks());
    console.log('Tool checks',JSON.stringify(t));
    assert(t.froth>20 && t.afterJet<t.froth,'Jet must clear deposited lather');
    assert(t.onBlade>.5 && t.wetBehind<.45 && t.released===0,'Blade must collect and release water');
    assert(t.contact>650 && t.left-t.right>2 && t.traces,'Independent tips must trail, flex and leave tracks');
    assert(t.wet>.05 && t.soiled>.01 && t.dry===0 && t.clean===0,'Cloth must absorb, soil and wring out');
    const requests = process.argv.slice(2);
    const selection = requests.includes('--contacts') ? [] : requests.length ? requests : ids;
    for (const id of selection) {
      assert(ids.includes(id), 'Unknown item ' + id);
      const result = await page.evaluate(id => window.runPhysics(id), id);
      console.log(JSON.stringify(result));
      if (!result.done || result.percent !== 100 || result.invalid || result.regressions ||
          result.worstReleaseJump > 9) failures.push(id);
      if (id === 'keyboard') {
        assert(result.deepCount >= 100, 'Too few grains in deep keyboard seams');
        assert(result.lifted > result.deepCount * .75, 'Blower did not lift enough trapped grains');
        assert(result.entered > 20, 'Vacuum did not collect enough particles');
        assert(result.insideTube > result.entered * .8, 'Particles did not travel into the vacuum');
      }
    }
    assert.deepEqual(pageErrors, []);
    assert.deepEqual(failures, [], 'Failed surfaces: ' + failures.join(', '));
    console.log(selection.length + ' surfaces completed.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
