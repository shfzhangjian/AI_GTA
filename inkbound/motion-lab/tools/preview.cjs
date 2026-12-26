const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const build = require('esbuild').buildSync({
  stdin: {
    contents: `
import {create} from './src/studio.js';import {run} from './src/motion.js';
const studio=create(document.querySelector('canvas')),seqs=[run(false),run(true)];
console.log(JSON.stringify(studio.counts))
window.view=(t,mode,custom)=>studio.draw(seqs,t,mode,{camera:'film',inspect:false,fx:true,zoom:1,manual:false,...custom})`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'iife',
}).outputFiles[0].text;
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await b.newPage({ viewport: { width: 1140, height: 590 } });
    p.on('console', (m) => console.log(m.text().slice(0, 750)));
    p.on('pageerror', (e) => console.error(e.message));
    await p.setContent(
      '<body style="margin:0;background:black"><canvas style="width:100%;height:100%"></canvas></body>',
    );
    await p.addScriptTag({ content: build });
    for (const [t, mode, c] of [
      [3.806, 1],
      [2.112, 2, { camera: 'side' }],
      [0.7, 1],
      [1.71, 1],
      [3.69, 2],
      [3.93, 2],
    ]) {
      await p.evaluate(
        (args) => {
          view(...args);
        },
        [t, mode, c],
      );
      await p.screenshot({ path: 'work/look' + t + '.jpg', quality: 90 });
    }
  } finally {
    await b.close();
  }
})();
