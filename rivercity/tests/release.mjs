import {chromium} from 'playwright'
import {mkdtempSync,copyFileSync,rmSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const folder=mkdtempSync(join(tmpdir(),'lanjiang-test-'))
const game=join(folder,'澜江市.html')
copyFileSync('index.html',game)
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true,viewport:{width:1680,height:990}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('request',r=>{if(r.url().startsWith('http'))errors.push('external URL')})
 await p.goto(pathToFileURL(game).href)
 await p.waitForFunction(()=>!document.querySelector('#loading'),null,{timeout:12500})
 await p.waitForTimeout(800)
 await p.screenshot({path:'tests/day.jpg',quality:87})
 const button=name=>p.locator('[data-a="'+name+'"]').first().click()
 await button('speed:0')
 await p.goto(pathToFileURL(game).href+'?view=night')
 await p.waitForFunction(()=>!document.querySelector('#loading'))
 assert.ok(await p.locator('[data-a="night"][aria-label="切换日景"]').count())
 await button('speed:0')
 await p.mouse.move(913,370);await p.mouse.wheel(0,-150)
 await p.waitForTimeout(1200)
 await p.screenshot({path:'tests/night.jpg',quality:87})
 await button('advance')
 await button('advance')
 assert.equal(await p.locator('.option').count(),3)
 await button('locate')
 await p.waitForTimeout(1400)
 await p.screenshot({path:'tests/incident.jpg',quality:87})
 await button('choice:1')
 await p.reload()
 await p.waitForFunction(()=>!document.querySelector('#loading'),null,{timeout:12500})
 assert.ok((await p.locator('.date').textContent()).includes('03'))
 assert.deepEqual(errors,[])
 console.log('Standalone file verified offline, including events and saved game.')
}finally{
 await b.close()
 rmSync(game)
 rmdirSync(folder)
}
