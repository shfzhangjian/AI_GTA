import { chromium } from 'playwright'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { listen,lanAddress } from '../online/server.mjs'
import assert from 'node:assert/strict'
const real = process.env.GAME_URL
const server=real?null:await listen({file:'index.html',host:lanAddress(),port:0})
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-renderer-backgrounding']})
const path=join(tmpdir(),'sf-qr-'+process.pid+'.png')
try{
 const host=await browser.newPage({viewport:{width:1440,height:900}})
 const guest=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:852,height:393}})
 const errors=[]
 for(const p of [host,guest])p.on('pageerror',e=>errors.push(e.message))
 await host.goto(real||server.url)
 await host.click('#multiplayer')
 await host.fill('#pilot','白鹿')
 await host.click('[data-net=create]')
 await host.waitForSelector('#qr')
 await host.locator('#qr').screenshot({path})
 const link=execFileSync('swift',['tests/decode.swift',path],{encoding:'utf8'}).trim()
 assert.equal(link,await host.inputValue('.invite'))
 console.log('Decoded QR matches invite',link)
 await guest.goto(link)
 await guest.waitForSelector('#roomCode')
 assert.equal(await guest.inputValue('#roomCode'),link.split('#')[1])
 await guest.fill('#pilot','飞鱼')
 await guest.tap('[data-net=join]')
 await guest.waitForSelector('.lobby')
 await guest.tap('[data-net=side]')
 await guest.waitForSelector('.s1 .mySeat')
 await guest.tap('[data-net=pick-moon]')
 await guest.waitForSelector('[data-net=pick-moon].picked')
 await guest.tap('[data-net=ready]')
 await host.waitForSelector('[data-net=begin]:enabled')
 await guest.waitForSelector('.mySeat:has-text("已准备")')
 await guest.screenshot({path:'shots/手机组队.png'})
 await host.click('[data-net=begin]')
 await guest.waitForSelector('#battle')
 await guest.waitForSelector('#signal:has-text("赤曜军")')
 await guest.tap('[data-act="0"]')
 await guest.waitForTimeout(500)
 await guest.screenshot({path:'shots/手机对战.png'})
 await guest.tap('[data-go=pause]')
 await guest.tap('[data-go=quit]')
 await guest.tap('[data-go=menu]')
 await guest.waitForSelector('#menu')
 assert.deepEqual(errors,[])
 await host.keyboard.press('Escape')
 await host.click('[data-go=quit]')
 await host.click('[data-go=menu]')
 console.log('Desktop host and mobile guest joined opposite teams, played, quit.')
}finally{fs.rmSync(path,{force:true});await browser.close();server?.stop()}
