// Bake the WebAudio score and one-shots into PCM files for Blender/Audaspace.
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const out='art/audio'
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 const mod=fs.readFileSync('src/sound.js','utf8')
 await page.addScriptTag({content:mod.replace('export class Sound','class Sound')})
 for (const name of ['music0','music1','music2','launch','flip','nudge','wall','sling','bumper','gem','drain','blast','bonus','over','scene']){
  const data=await page.evaluate(async key=>{
   const music=key.startsWith('music'),i=music?Number(key.slice(-1)):0
   const step=30/worlds[i].bpm,beats=worlds[i].beats*16
   const dur=music?step*beats:({flip:.15,launch:.61,nudge:.5,wall:.15,sling:.38,bumper:.85,gem:1.35,drain:1.55,blast:1.78,bonus:1.65,over:2.75,scene:1.75})[key]
   const rate=24000,length=Math.round(rate*dur),tail=music?rate*4:0
   const s=new Sound();s.ctx=new OfflineAudioContext(1,length+tail,rate)
   s.scene=i;s.setup();s.out.gain.value=.88;s.active=true
   if(music){
    s.music=s.bus(s.duck,1)
    for(let n=0;n<beats;n++)s.score(n,n*step,step)
   }else s.play(key,1)
   const rendered=await s.ctx.startRendering(),ch=rendered.getChannelData(0)
   const pcm=new Int16Array(length)
   for(let n=0;n<length;n++){
    const sample=(ch[n]+(n<tail?ch[n+length]:0))*(music?1:Math.min(1,(length-n)/360))
    pcm[n]=Math.round(Math.max(-1,Math.min(1,sample))*32766)
   }
   let str='',arr=new Uint8Array(pcm.buffer)
   for(let i=0;i<arr.length;i+=16384)str+=String.fromCharCode(...arr.subarray(i,i+16384))
   return btoa(str)
  },name)
  const pcm=Buffer.from(data,'base64'),wav=Buffer.alloc(44)
  wav.write('RIFF');wav.writeUInt32LE(pcm.length+36,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16)
  wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(24000,24);wav.writeUInt32LE(48000,28)
  wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(pcm.length,40)
  fs.writeFileSync(out+'/'+name+'.wav',Buffer.concat([wav,pcm]))
  console.log(name,pcm.length/48000)
 }
}finally{await browser.close()}
