const fs=require('fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 let p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 p.on('console',msg=>console.log(msg.text().slice(0,400)))
 let src=fs.readFileSync('game.js','utf8')+`
 window.sim={
  play,duel,control,ability,home,tryDunk,
  init(x,z){play("timed");pos.set(x,0,z);update(0)},
  snap(){return {left,mode,ended,points,tries,hits,combo,pressed,shot,paused,x:pos.x,z:pos.z,ball:ball.position.toArray()}},
  run(seconds){for(let t=0;t<seconds-1e-7&&!paused&&!ended;t+=1/60)update(Math.min(1/60,seconds-t));return this.snap()},
  shoot(t){start();this.run(t??sweet);release()},
  draw(){renderer.render(scene,cam)},
  buzzer(){left=.1}
 }
 `
 let js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:__dirname},bundle:true,minify:true,write:false,loader:{'.jpg':'dataurl'}}).outputFiles[0].text
 await p.setContent(fs.readFileSync('shell.html','utf8').replace('/*MENU*/',fs.readFileSync('menu.css','utf8')).replace('/*APP*/','window.requestAnimationFrame=()=>0'))
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>window.sim!==undefined,undefined,{polling:100})
 await p.waitForTimeout(250)
 let tests=await p.evaluate(()=>{
 let log=[]
 for(let [x,z] of [[0,1.83],[0,4],[0,6.68],[0,7.4],[7,.62],[-7,.62],[7,11.1],[-7,11.1],[0,11]]){
 sim.init(x,z);sim.shoot();let s=sim.run(3.8)
 log.push({x,z,points:s.points,mode:s.mode,expected:Math.hypot(x,z)>6.75?3:2})}
 return log})
 console.table(tests)
 for(let t of tests)assert.equal(t.points,t.expected)
 let seq=await p.evaluate(()=>{
 sim.init(0,7.4);sim.shoot();sim.run(3.6);sim.shoot();sim.run(3.6);sim.shoot(.2);return sim.run(5)})
 assert.equal(seq.tries,3);assert.equal(seq.hits,2);assert.equal(seq.combo,0)
 await p.keyboard.press('Escape')
 let frozen=await p.evaluate(()=>sim.run(3))
 assert.equal(seq.left,frozen.left)
 await p.click('#resume')
 await p.keyboard.down('KeyW');let move=await p.evaluate(()=>sim.run(.6));await p.keyboard.up('KeyW')
 assert.ok(move.z<seq.z-1)
 let buzzer=await p.evaluate(()=>{sim.init(0,4);sim.shoot();sim.buzzer();return sim.run(3)})
 assert.equal(buzzer.points,2);assert.ok(buzzer.ended)
 await p.click('#restart')
 let again=await p.evaluate(()=>sim.run(65))
 assert.equal(again.left,60)
 let end=await p.evaluate(()=>{sim.shoot(.72);return sim.run(65)})
 assert.ok(end.ended&&end.left===0)
 console.log('PASS: scoring, miss, pause, resume, movement, buzzer, restart, clock')
 let report=await p.evaluate(()=>{
 let results={}
 function check(value,name){
 if(!value)throw Error(name+' '+JSON.stringify(sim.snap()))
 results[name]=true}
 const state=()=>sim.duel.info()
 function shoot(i=state().owner){
 sim.control(i,true);sim.run(state().sweet);sim.control(i,false)
 }
 sim.init(0,3.09);sim.tryDunk(0)
 check(sim.snap().mode==='dribble','dunk range gate')
 for(let x of [-2.25,0,2.25]){
 sim.init(x,1.87);sim.tryDunk(0);sim.tryDunk(0)
 sim.run(.59)
 check(sim.snap().points===0,'no points before contact')
 let s=sim.run(1.8)
 check(s.points===2&&s.hits===1&&s.tries===1&&s.mode==='dribble','clean rim crossing '+x)
 }
 sim.init(0,1.9);sim.tryDunk(0);sim.buzzer()
 check(sim.run(3).points===2&&sim.snap().ended,'buzzer dunk')
 sim.play('local')
 state().players[0].pos.set(0,0,2.7)
 sim.tryDunk(0);sim.run(2.6)
 check(state().players[0].points===2&&state().owner===1,'P1 dunk')
 state().players[1].pos.set(-1,0,2)
 sim.tryDunk(1);sim.run(2.6)
 check(state().players[1].points===2&&state().owner===0,'P2 dunk')
 sim.play('local')
 state().players[0].pos.set(0,0,2.67)
 state().players[1].pos.set(.12,0,1.48)
 sim.tryDunk(0);sim.run(.28);sim.control(1,true);sim.run(.44)
 check(state().players[1].blocks===1,'defender swats dunk')
 sim.run(2.5)
 check(state().players[0].points===0&&state().players[0].boards+state().players[1].boards===1,'blocked dunk gives live rebound')
 sim.play('spots')
 sim.tryDunk(0);check(sim.snap().mode==='dribble','no fixed point dunks')
 for(let i=0;i<15;i++){sim.shoot();sim.run(3.5)}
 check(sim.snap().ended&&sim.snap().points===20&&sim.snap().tries===15,'15 shots / double money ball')
 sim.play('survival')
 sim.shoot();sim.run(3.6)
 for(let i=0;i<3;i++){sim.shoot(.08);sim.run(4.5)}
 check(sim.snap().ended&&sim.snap().hits===1&&sim.snap().tries===4,'3 misses end survival')
 sim.play('local')
 sim.run(12.65)
 check(state().owner===1&&state().round===1,'12 second turnover')
 shoot(1);sim.run(3.7)
 check(state().players[1].points===3&&state().owner===0,'player 2 scores and switches')
 sim.play('local')
 for(let i=0;i<7;i++){
 shoot();sim.run(3.65)
 }
 check(sim.snap().ended&&state().players[0].points===12&&state().players[1].points===9,'11 point win')
 sim.play('local')
 let [a,b]=state().players
 a.pos.set(0,0,6);b.pos.set(.39,0,5.13)
 sim.run(.2);sim.ability(1);sim.run(.38)
 check(state().owner===1&&b.steals===1,'timed steal')
 sim.play('local');[a,b]=state().players
 a.pos.set(0,0,6);b.pos.set(0,0,5)
 shoot(0);sim.control(1,true);sim.run(.39)
 check(b.blocks===1&&state().state==='flight','block')
 sim.run(1.5)
 check(a.boards+b.boards===1,'loose ball rebound')
 sim.play('local')
 sim.control(0,true);sim.run(.55);sim.ability(0);sim.control(0,false);sim.run(.16)
 check(state().state==='live'&&state().players[0].dash>0,'fake and drive')
 sim.play('cpu');sim.run(13)
 check(state().round>0,'AI turnover or steal')
 for(let i=0;i<40&&!state().players[1].points;i++)sim.run(4)
 check(state().players[1].points>0,'AI scores')
 return results
 })
 console.log(report)
 await p.evaluate(()=>sim.play('local'))
 await p.keyboard.down('ArrowRight');await p.evaluate(()=>sim.run(.34));await p.keyboard.up('ArrowRight')
 assert.ok(await p.evaluate(()=>sim.duel.info().players[1].pos.x>1))
 await p.keyboard.down('Space');await p.evaluate(()=>sim.run(.69));await p.keyboard.up('Space')
 await p.evaluate(()=>sim.run(3.8))
 assert.equal(await p.evaluate(()=>sim.duel.info().owner),1)
 await p.keyboard.down('Enter');await p.evaluate(()=>sim.run(sim.duel.info().sweet));await p.keyboard.up('Enter')
 await p.evaluate(()=>sim.run(3.8))
 assert.equal(await p.evaluate(()=>sim.duel.info().players[1].points),3)
 console.log('PASS: simultaneous keyboard mapping')
 for(let [name,x,z,t] of [['corner',7,.62,0],['close',0,1.83,0],['three',0,7.36,0],['deep',7,11,0],['apex',0,7.36,.97]]){
 await p.evaluate(([x,z,t])=>{sim.init(x,z);sim.run(.25);if(t){sim.shoot();sim.run(t)}sim.draw()},[x,z,t])
 await p.screenshot({path:name+'.png'})}
 }finally{await browser.close()}
})()
