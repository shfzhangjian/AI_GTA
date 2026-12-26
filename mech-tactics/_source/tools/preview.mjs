import {chromium} from 'playwright';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const out='checks/frames';
await mkdir(out,{recursive:true});
const {outputFiles}=await build({entryPoints:['tools/preview.js'],bundle:true,loader:{'.glb':'binary'},write:false,minify:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crashpad-for-testing']});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 page.on('console',x=>console.log(x.text().slice(0,500)));
 page.on('pageerror',x=>console.log('error',x));
 await page.addScriptTag({content:outputFiles[0].text});
 await page.waitForFunction(()=>!!window.renderFrame);
 for(const i of process.argv.length>2?process.argv.slice(2).map(Number):Array.from({length:360},(_,i)=>i)){
   const frame=await page.evaluate(num=>window.renderFrame(num),i);
   await writeFile(path.join(out,'frame_'+('0000'+i).slice(-4)+'.png'),Buffer.from(frame,'base64'));
   if(i%30===0)console.log(i);
 }
}finally{await browser.close()}
