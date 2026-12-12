// Offline render of the default instrumental using the practice room's synth.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const {execFileSync}=require('node:child_process')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
   const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.5})
   await p.goto(pathToFileURL(resolve('RiffLab.html')).href)
   await p.waitForTimeout(400)
   await p.screenshot({path:'RiffLab.png'})
   const length=await p.evaluate(async()=>{
     const song=window.guitarSongs[0],step=60/song.bpm
     const ctx=new OfflineAudioContext(2,Math.ceil(44100*step*song.bars*4),44100)
     const amp=new GuitarSound(ctx)
     amp.setTone(song.tone)
     for(const n of song.backing){
       const when=n.beat*step
       if(n.kind==='bass')amp.bass(n.midi,when,n.d*step,n.v)
       else if(n.kind==='guitar')amp.play(n.midi,when,n.d*step,n.v,'backing')
       else amp.drum(n.kind,when,n.v)
     }
     for(const n of song.notes)amp.play(n.f+[64,59,55,50,45,40][n.s],n.beat*step,n.d*step,n.v,'guide',n.s)
     const buffer=await ctx.startRendering(),L=buffer.getChannelData(0),R=buffer.getChannelData(1)
     const s=new Int16Array(L.length*2)
     for(let i=0;i<L.length;i++){s[i*2]=Math.round(L[i]*32767);s[i*2+1]=Math.round(R[i]*32767)}
     window.bytes=new Uint8Array(s.buffer)
     return window.bytes.length
   })
   const chunks=[]
   for(let i=0;i<length;i+=1024*1024){
     const text=await p.evaluate(offset=>{
       let s=''
       for(let i=offset;i<Math.min(offset+1024*1024,bytes.length);i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
       return btoa(s)
     },i)
     chunks.push(Buffer.from(text,'base64'))
   }
   execFileSync('ffmpeg',['-v','error','-y','-f','s16le','-ar','44100','-ac','2','-i','pipe:0','-codec:a','libmp3lame','-b:a','192k','-metadata','title=Midnight Drive','-metadata','artist=RiffLab','Midnight Drive.mp3'],{input:Buffer.concat(chunks)})
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
