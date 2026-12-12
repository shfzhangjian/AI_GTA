import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
execFileSync(process.execPath,['build.mjs','--qa'])
const b=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist']})
const errors=[]
try{
 const p=await b.newPage({viewport:{width:1440,height:810}})
 p.on('pageerror',e=>{console.error('pageerror',e.message);errors.push(e.message)})
 p.on('console',c=>{if(['warning','error'].includes(c.type()))console.log(c.text());if(c.type()==='error')errors.push(c.text())})
 await p.goto(new URL('./check.html',import.meta.url).href)
 await p.waitForFunction(()=>window.qa?.ui.page==='menu',null,{timeout:8000})
 await p.evaluate(()=>window.qa.freeze())
 const run=async n=>p.evaluate(n=>{qa.run(n); for(let i=0;i<12;i++)qa.run(0)},n)
 const log=async()=>console.log(await p.evaluate(()=>[qa.ui.page,qa.state.phase,Math.round(qa.state.time),qa.state.kill,qa.state.hull,qa.state.warning,qa.state.fail,qa.state.pos.toArray().map(Math.round)]))
 const shot=async name=>p.screenshot({path:'tests/'+name+'.jpg',quality:94})
 await p.waitForTimeout(890);await shot('menu')
 await p.click('#guide');await shot('guide');await p.keyboard.press('Escape')
 await p.click('#fly')
 await run(2);await shot('start')
 await p.keyboard.down('w');await run(7);await log();await shot('deck');await p.keyboard.up('w')
 await p.keyboard.press('c');await run(.75);await shot('cockpit')
 await p.keyboard.press('c');await run(2);await log();await shot('air')
 await p.keyboard.press('c');await p.keyboard.down('f');await run(3.7);await log();await shot('follow')
 await p.keyboard.down('Space');await run(.32);await shot('fight')
 await run(.43);await log();await shot('first')
 await p.keyboard.press('Escape');await shot('pause');await p.keyboard.press('Escape')
 await p.keyboard.up('f');await p.keyboard.up('Space')
 await p.keyboard.down('f');await p.keyboard.down('Space')
 for(let j=0;j<8;j++){await run(17);if(await p.evaluate(()=>qa.ui.page==='results'))break}
 await log();await shot('result')
 assert.equal(await p.evaluate(()=>qa.state.phase),'clear')
 await p.keyboard.up('f');await p.keyboard.up('Space');await p.click('#buttons button:first-child')
 await p.keyboard.down('f')
 await run(34);await shot('return');await log();await run(80);await log();await shot('end')
 assert.equal(await p.evaluate(()=>qa.state.phase),'landed')
 await p.click('#buttons button:last-child')
 for(const [width,height] of [[1280,800],[900,580],[390,844],[844,390]]){
   await p.setViewportSize({width,height});await run(0);await p.waitForTimeout(320);await run(0);await shot('menu'+width)
 }
 assert.equal(errors.length,0)
}finally{await b.close()}
