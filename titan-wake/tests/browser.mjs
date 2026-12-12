import {mkdirSync} from 'node:fs';
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
mkdirSync('qa',{recursive:true});
export const openBrowser = () => chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
export async function openGame(browser, w=1600, h=900, search='?render=1') {
  const page=await browser.newPage({viewport:{width:w,height:h}});
  page.on('console',m=> {if(m.type()!=='debug') console.log(m.text().slice(0,1600))});
  page.on('pageerror',e=>console.error(e));
  await page.goto(pathToFileURL(resolve('index.html')).href+search);
  await page.waitForFunction(()=> window.titan?.ready,null,{timeout:25000});
  return page;
}
