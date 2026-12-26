import {chromium} from 'playwright';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('checks/hub/frames',{recursive:true});
const {outputFiles}=await build({entryPoints:['tools/hub/scene.js'],bundle:true,loader:{'.glb':'binary'},write:false,minify:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crashpad-for-testing']});
try{
 const page=await browser.newPage({viewport:{width:960,height:540}});
 page.on('console',x=>console.log(x.text().slice(0,500)));
 page.on('pageerror',x=>console.log('error',x));
 await page.addScriptTag({content:outputFiles[0].text});
 const pics=await page.evaluate(async f=>await window.shot(f),true);
 for(const [name,data] of Object.entries(pics)) await writeFile('checks/hub/'+name+'.webp',Buffer.from(data.split(',')[1],'base64'));
}finally{await browser.close()}
