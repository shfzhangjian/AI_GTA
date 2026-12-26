import {chromium} from 'playwright';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('checks/hub/frames',{recursive:true});
const {outputFiles}=await build({entryPoints:['tools/hub/stage.js'],bundle:true,loader:{'.glb':'binary'},write:false,minify:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crashpad-for-testing']});
const sample=process.argv.slice(2).map(Number), start=Date.now();
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 page.on('console',x=>console.log(x.text().slice(0,500)));
 page.on('pageerror',x=>console.log('error',x));
 await page.addScriptTag({content:outputFiles[0].text});
 await page.waitForFunction(()=>!!window.take);
 for(let i=0;i<360;i++){
   const draw=!sample.length||sample.includes(i);
   const frame=await page.evaluate(args=>window.take(...args),[i,draw]);
   if(draw)await writeFile('checks/hub/frames/f'+String(i).padStart(4,'0')+'.jpg',Buffer.from(frame,'base64'));
   if(i%24===0)console.log(i,(Date.now()-start)/1000);
 }
}finally{await browser.close()}
