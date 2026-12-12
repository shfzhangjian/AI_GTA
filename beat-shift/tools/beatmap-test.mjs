// No files or network required. Exercise actual browser decoding, the audio
// clock, beat-aligned loops, resumed playback and the custom-track hit path.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage()
  const content=(await build({
    stdin:{contents:`
      export {SoundEngine} from './src/audio.js'
      export {tracks} from './src/rhythm.js'
      export {decodeTrack,tuneTrack} from './src/beatmap.js'`,resolveDir:process.cwd()},
    bundle:true,write:false,format:'iife',globalName:'music'
  })).outputFiles[0].text
  await page.addScriptTag({content})
  const result=await page.evaluate(async()=>{
    const {SoundEngine,tracks,decodeTrack,tuneTrack}=window.music
    const rate=16000,count=rate*8.25
    const wav=new ArrayBuffer(44+2*count),v=new DataView(wav)
    const str=(i,s)=>new Uint8Array(wav).set(new TextEncoder().encode(s),i)
    const short=(i,x)=>v.setUint16(i,x,true),long=(i,x)=>v.setUint32(i,x,true)
    str(0,'RIFF');long(4,wav.byteLength-8);str(8,'WAVEfmt ')
    long(16,16);short(20,1);short(22,1);long(24,rate);long(28,rate*2)
    short(32,2);short(34,16);str(36,'data');long(40,2*count)
    for(let i=0;i<count;i++){
      const t=i/rate-.2,age=t%.5
      if(t<0||age>.1)continue
      v.setInt16(44+i*2,Math.round(25000*Math.exp(-age*30)*Math.sin(2*Math.PI*131*age)),true)
    }
    const song=await decodeTrack(wav,'Meter')
    tracks[3]=tuneTrack(song,120,.2)
    async function render(when,elapsed,times,hit=false){
      const engine=new SoundEngine(),ctx=new OfflineAudioContext(2,Math.ceil((Math.max(...times)+.1)*rate),rate)
      engine._init(ctx)
      engine.start(3,when,elapsed)
      if(hit)engine.hit(1)
      const pcm=(await ctx.startRendering()).getChannelData(0)
      return times.map(t=>{
        let peak=0
        for(let j=Math.round(rate*t);j<Math.round(rate*(t+.045));j++)peak=Math.max(peak,Math.abs(pcm[j]))
        return peak
      })
    }
    return {
      bpm:song.bpm,offset:song.offset,beats:song.loopBeats,
      // Pre-roll, start, first loop boundary and last complete beat.
      game:await render(2.25,0,[0,.25,2,2.25,2.5,10.25,65.75]),
      // Resume after a non-integral beat in the third loop.
      resumed:await render(.25,16.125,[0,.25,.625,.83]),
      hit:await render(.25,16.125,[0],true)
    }
  })
  const audible=values=>values.map(v=>v>.02)
  assert.equal(result.bpm,120)
  assert.ok(Math.abs(result.offset-.2)<.01)
  assert.equal(result.beats,16)
  assert.deepEqual(audible(result.game),[false,true,false,true,false,true,true])
  assert.deepEqual(audible(result.resumed),[false,false,true,false])
  assert.deepEqual(audible(result.hit),[true])
  console.log('PASS · imported audio, countdown, 128-beat loop, seek after pause, hit sound')
}finally{await browser.close()}
