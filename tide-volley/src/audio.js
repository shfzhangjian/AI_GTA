import bump from '../assets/bump.mp3'
import five from '../assets/five.mp3'
import relay from '../assets/relay.mp3'
import tandem from '../assets/tandem.mp3'
import clash from '../assets/clash.mp3'
import track from '../assets/music.mp3'
import waves from '../assets/waves.mp3'
import aegis from '../assets/aegis.mp3'
import zephyr from '../assets/zephyr.mp3'
import eclipse from '../assets/eclipse.mp3'
import surge from '../assets/surge.mp3'
import {impactMix} from './impact.js'
import hit from '../assets/hit.mp3'
export function sound(options){
 let context,master,decoded={},tracks={}
 function start(){
  if(!context){
   context=new AudioContext()
   master=context.createGain();master.connect(context.destination)
   for(const [key,data] of Object.entries({track,waves,hit,five,bump,relay,tandem,clash,surge,aegis,zephyr,eclipse})){
    const bytes=Uint8Array.from(atob(data),x=>x.charCodeAt(0))
    context.decodeAudioData(bytes.buffer).then(buffer=>{
     if(key!=='track'&&key!=='waves'){decoded[key]=buffer;return}
     const source=context.createBufferSource(),gain=context.createGain()
     source.loop=true;source.buffer=buffer;source.connect(gain);gain.connect(master);tracks[key]=gain
     gain.gain.value=0;source.start();sync()
    })
   }
  }
  if(context.state==='suspended')context.resume()
  sync()
 }
 function sync(){
  if(!context)return
  master.gain.setTargetAtTime(options.audio&&!document.hidden?1:0,context.currentTime,.025)
  tracks.track?.gain.setTargetAtTime(options.music*.007,context.currentTime,.1)
  tracks.waves?.gain.setTargetAtTime(options.surf*.0076,context.currentTime,.14)
 }
 function impact(action,replay=false){
  if(!decoded.hit||!options.audio)return
  for(const [key,speed,volume] of impactMix(action,replay)){
  if(!decoded[key])continue
  const source=context.createBufferSource(),gain=context.createGain()
  source.buffer=decoded[key];source.connect(gain);gain.connect(master)
  source.playbackRate.value=speed
  gain.gain.value=volume;source.start()
  }
 }
 return {start,sync,impact}
}
