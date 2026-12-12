import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export const game=pathToFileURL(resolve('index.html')).href;
export async function launch(query="") {
  await mkdir('captures',{recursive:true});
  const browser=await chromium.launch({channel:'chromium',args:['--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu']});
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());console.log(m.type(),m.text().slice(0,450))});
  await page.goto(game+query);
  await page.waitForSelector('#loading',{state:'hidden',timeout:14000});
  const snap=async file=>page.screenshot({path:'captures/'+file+'.jpg',quality:94});
  return {browser,page,errors,snap};
}
if(process.argv[1]===resolve('tests/preview.mjs')){
  const {browser,page,snap}=await launch();
  await page.waitForTimeout(500);
  await snap('start');
  await browser.close();
}
