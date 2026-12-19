import { chromium } from 'playwright'
import fs from 'node:fs'
const b = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', '--enable-webgl'] })
const p = await b.newPage({ viewport: { width: 960, height: 850 } })
console.log(
  await p.evaluate(() => {
    let gl = document.createElement('canvas').getContext('webgl2')
    return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  }),
)
await p.setContent(
  '<body style="margin:0;display:grid;grid-template-columns:repeat(4,240px);align-content:start">' +
    fs
      .readdirSync('src/media')
      .map(
        (f) =>
          '<div style="font:13px monospace">' +
          f +
          '<br><img width="240" src="data:image/webp;base64,' +
          fs.readFileSync('src/media/' + f).toString('base64') +
          '"></div>',
      )
      .join(''),
)
await p.screenshot({ path: '/tmp/iftex.jpg' })
await b.close()
