// A single local sprite, cut from the paper and cartoon foley of PaperCatFilm.
import sprite from './handmade.mp3'

// Start (seconds), length, minimum repeat interval (ms).
const cues = {
  tap:  [.034, .185, 42],
  cut:  [.234, .248, 105],
  cut2: [.504, .247, 105],
  fold: [.784, .259, 80],
  snap: [1.074, .210, 72],
  pop:  [1.345, .208, 72],
  turn: [1.591, .654, 235],
  save: [2.266, 2.725, 700]
}

let silent = false, context, decoded, blade = false
const last = new Map()
const playing = new Set()
let motorBuffer,rolling,engaged=false
// A one-second seamless loop of motor brush chatter, gear clicks and
// filtered wheel noise. Only runs while an assembled car actually moves.
export function rollSound(enabled) {
  engaged=!!enabled
  if(rolling&&(!engaged||silent)){
    rolling.stop()
    rolling.disconnect()
    rolling=null
  }
  if(!engaged||silent||rolling)return
  try{
    if(!context)load()
    if(!context)return
    if(!motorBuffer){
      motorBuffer=context.createBuffer(1,48000,48000)
      const samples=motorBuffer.getChannelData(0)
      let seed=217,friction=0,low=0
      for(let i=0;i<samples.length;i++){
        const t=i/samples.length,a=2*Math.PI*t
        seed=seed*16807%2147483647
        const random=seed/1073741824-1
        friction+=.185*(random-friction);low+=.034*(random-low)
        const tooth=Math.exp(-16*((t*7)%1))
        samples[i]=(.10*(friction-low)+.16*low+.014*Math.sin(149*a+.8*Math.sin(4*a))+.009*Math.sin(302*a+.53*Math.cos(5*a)))*(1+.32*Math.cos(12*a))+tooth*(.055*random+.035*Math.sin(731*a))
      }
    }
    rolling=context.createBufferSource()
    rolling.loop=true;rolling.buffer=motorBuffer
    rolling.connect(context.destination)
    rolling.start()
  }catch{rolling=null}
}

function load() {
  const Engine = window.AudioContext || window.webkitAudioContext
  if (!Engine) return
  context = new Engine({latencyHint: 'interactive'})
  // No fetch, even under file://. Decode once after the first interaction.
  const bin = atob(sprite.slice(sprite.indexOf(',') + 1))
  const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0))
  decoded = context.decodeAudioData(bytes.buffer).catch(() => null)
}

export async function play(name) {
  if (silent || !Object.hasOwn(cues, name)) return
  const now = performance.now()
  if (now - (last.get(name) ?? -Infinity) < cues[name][2]) return
  last.set(name, now)
  try {
    if (!context) load()
    if (!context) return
    if (context.state !== 'running') await context.resume()
    const buffer = await decoded
    if (!buffer || silent || last.get(name) !== now || performance.now() - now > 450) return
    const [offset, duration] = cues[name === 'cut' && (blade = !blade) ? 'cut2' : name]
    const src = context.createBufferSource()
    src.buffer = buffer
    src.connect(context.destination)
    playing.add(src)
    src.onended = () => {
      playing.delete(src)
      src.disconnect()
    }
    src.start(0, offset, duration)
  } catch {
    // A browser with audio disabled must still allow the crafting actions.
  }
}

export function mute(flag) {
  silent = Boolean(flag)
  rollSound(engaged)
  if (!silent) return
  last.clear()
  for (const src of playing) src.stop()
  playing.clear()
}
