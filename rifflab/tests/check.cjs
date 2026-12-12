// Run from the project folder with playwright-core and desktop Chrome installed.
const {chromium}=require("playwright-core"), {pathToFileURL}=require('url'),path=require("path"), assert=require('node:assert/strict')
function wav(){
  const rate=44100, secs=6,len=rate*secs
  const file=Buffer.alloc(len*2+44)
  file.write('RIFF');file.writeUInt32LE(len*2+36,4);file.write('WAVEfmt ',8);file.writeUInt32LE(16,16)
  file.writeUInt16LE(1,20);file.writeUInt16LE(1,22);file.writeUInt32LE(rate,24);file.writeUInt32LE(rate*2,28)
  file.writeUInt16LE(2,32);file.writeUInt16LE(16,34);file.write('data',36);file.writeUInt32LE(len*2,40)
  for(let i=0;i<len;i++){
    const t=(i/rate)%.5,freq=[196,246.94,329.63,293.66][Math.floor(i/rate*2)%4]
    file.writeInt16LE(Math.floor(Math.sin(2*Math.PI*freq*t)*Math.exp(-t*6)*20000),44+2*i)
  }
  return {name:'Practice & <Music>.wav',mimeType:'audio/wav',buffer:file}
}
;(async()=>{
  const browser=await chromium.launch({headless:true,channel:process.env.TEST_BROWSER||'chrome',args:['--autoplay-policy=no-user-gesture-required']})
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}})
    const errors=[]
    p.setDefaultTimeout(4000)
    p.on('pageerror',e=>{errors.push(e);console.log('ERROR',e)})
    p.on('console',e=>{if(e.type()==='error'){console.log(e.text());errors.push(e.text())}})
    await p.addInitScript(()=>{
      window.levels=[]
      const orig=window.AudioContext
      window.AudioContext=class extends orig{constructor(...args){
        super(...args);const create=this.createAnalyser;this.createAnalyser=()=>{
          const analyser=create.call(this);const data=new Float32Array(512)
          setInterval(()=>{analyser.getFloatTimeDomainData(data);window.levels.push(Math.max(...data))},25)
          return analyser
        }
      }}
    })
    await p.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href)
    const click=async sel=>p.locator(sel).click(),txt=async sel=>p.locator(sel).innerText(),wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k)
    const loud=()=>p.evaluate(()=>Math.max(...levels.splice(0)))
    const play=()=>click('#play'),choose=async (id,val)=>{await click('#'+id);await click('[data-value="'+val+'"]')}
    const shot=async name=>{await wait(185);await p.screenshot({path:'tests/check-'+name+'.png'})}
    await wait(250)
    assert.equal(await txt('#title'),'Midnight Drive')
    await click('#history');assert((await txt('#content')).includes('还没有练习记录'));await click('#close')
    await click('#prefs');await click('[data-pref="wait"]');await click('#pref-done')
    await play();await wait(170);await click('#volume');await key('j');await wait(830)
    assert.equal(await txt('#combo'),'1');assert.equal(await txt('#accuracy'),'100%')
    assert((await loud())>.05)
    await key('d');await wait(450);await key('d');await wait(430)
    assert.equal(await txt('#combo'),'3')
    const before=await txt('#position');await click('#history');await click('#close');await play();await wait(120)
    assert.equal(await txt('#position'),before)
    await key('l');assert.equal(await txt('#combo'),'0');assert.equal(await txt('#accuracy'),'75%')
    await play();await wait(400);await loud();await wait(300);assert((await loud())<.0001)
    await click('#prefs');await click('[data-pref="wait"]');await click('#pref-done')
    await key('r');await key('Space');await wait(1285);await key('j');await wait(200)
    assert.equal(await txt('#accuracy'),'100%')
    await key('Space')
    console.log('Step mode, audio, accuracy, count-in, keyboard and pause OK')
    await click('[data-mode="demo"]');await choose('speed','1.5');await play();await wait(1550)
    assert.equal(await txt('#position'),'00:02');await shot('demo')
    await click('#loop');await p.fill('#from','3');await p.fill('#to','3');await click('#loop-on')
    await wait(2200)
    assert((await txt('#bar')).includes('3 /'));assert.equal(await txt('#position'),'00:05')
    await click('#loop');await click('#loop-off')
    await p.locator('#play').focus();await key('ArrowRight');await wait(100);assert((await txt('#bar')).includes('4 /'))
    await click('#full-sheet');await shot('sheet');await click('[data-bar="9"]');await wait(100)
    assert.equal(await txt('#position'),'00:22')
    await click('#history');assert((await txt('#content')).includes('Midnight Drive'));await click('#close')
    console.log('Demo, speed, loop, seek, history OK')
    await click('[data-mode="free"]');await choose('tone','drive');await wait(1100);await loud()
    await key('a');await wait(230);assert((await loud())>.04)
    await wait(700);await key('Digit5');await p.locator('#board').click({position:{x:163,y:110}});await wait(300)
    assert((await loud())>.04)
    await click('#mute');await wait(1500);await loud();await key('s');await wait(200)
    assert((await loud())<.001);await click('#mute')
    await click('#mix');await shot('mix');await key('Escape')
    await click('#click');assert.equal(await p.getAttribute('#click','aria-pressed'),'true')
    await click('#click');await choose('input','mic');assert((await txt('#content')).includes('麦克风'));await click('#cancel')
    await click('#guide');await shot('guide');await p.keyboard.press('Escape')
    for(let i=0;i<5;i++){
      await click('#library');await click('[data-track="'+i+'"]');await play()
      await wait(330);assert((await loud())>.02);await play()
    }
    console.log('Tone, pointer pluck, mix and all backing tracks OK')
    await click('#upload');await shot('import')
    await p.setInputFiles('#file',wav());await p.fill('#bpm','120');await click('#analyse')
    await p.waitForSelector('dialog',{state:'hidden'})
    assert.equal(await txt('#title'),'Practice & <Music>');assert.equal(await txt('#tempo'),'120')
    await loud();await play();await wait(1200);assert.equal(await txt('#position'),'00:01');assert((await loud())>.02)
    await play();await shot('local')
    await click('[data-mode="learn"]')
    await click('#prefs');await click('[data-pref=count]');await click('#pref-done')
    await play();await wait(4350);assert.equal(await txt('#dialog-title'),'练习完成')
    await shot('finish');await click('#again');await wait(350);await play();await click('#library');await click('[data-track="0"]')
    console.log('Local WAV, tempo override, playback, end and replay OK')
    for(let [width,height] of [[320,640],[390,844],[768,1024],[1024,768],[1280,720],[2560,1080]]){
      await p.setViewportSize({width,height});await wait(140)
      assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth),'width '+width)
    }
    assert.deepEqual(errors,[]);console.log('Viewport + browser exception checks passed.')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
