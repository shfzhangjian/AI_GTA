import test from 'node:test'
import assert from 'node:assert/strict'
import {analyzeTrack, decodeTrack, tuneTrack, trackId, MAX_TRACK_BYTES} from '../src/beatmap.js'
import {tracks, makeChart, Round, maxScore} from '../src/rhythm.js'
import {Cypher, Chase} from '../src/course.js'

function beatTrack(bpm,offset=0,duration=27) {
  const sampleRate=8000, length=Math.floor(sampleRate*duration)
  const a=new Float32Array(length)
  for(let i=0;offset+i*60/bpm<duration;i++){
    const f=Math.floor((offset+i*60/bpm)*sampleRate)
    for(let j=0;j<sampleRate*.15 && f+j<length;j++){
      const t=j/sampleRate, hz=i%2 ? 700 : 83
      a[f+j]=Math.exp(-25*t)*Math.sin(t*2*Math.PI*hz)
    }
  }
  return {sampleRate,length,duration,numberOfChannels:1,getChannelData:()=>a}
}

test('Detect fixed beats after a lead-in from 70 through 180 BPM',()=>{
  for(const bpm of [70,75,89.25,94,100,112,120,125.3,128,144,160,171,180]){
    const song=analyzeTrack(beatTrack(bpm,.413),'Test','beef')
    assert.ok(Math.abs(song.bpm-bpm)<.06, `expected ${bpm}, got ${song.bpm}`)
    assert.ok(Math.abs(song.offset-.413)<.012)
    assert.ok(song.confidence>.65)
    assert.equal(song.detectedBpm,song.bpm)
    assert.equal(song.detectedOffset,song.offset)
    assert.equal(song.wave.length,160)
    assert.ok(song.wave.every(v=>v>=0 && v<=1))
    assert.match(song.grid,/^[0-9a-f]{256}$/)
  }
})

test('Tempo and offset edits keep loops on an integral number of bars',()=>{
  const song=analyzeTrack(beatTrack(120,0,23),'Test','id')
  const a=tuneTrack(song,120,2.435)
  assert.equal(a.offset,2.435)
  assert.equal(a.loopBeats,40)
  assert.equal(a.grid.slice(0,80),a.grid.slice(80,160))
  assert.equal(song.offset,0)
  const b=tuneTrack(song,999,999)
  assert.equal(b.bpm,180)
  assert.equal(b.loopBeats,4)
  assert.ok(b.offset+b.loopBeats*60/b.bpm<=b.duration)
  assert.equal(tuneTrack(song,-1,-1).bpm,70)
  assert.equal(tuneTrack(song,-1,-1).offset,0)
  assert.equal(analyzeTrack(beatTrack(144,0,74),'Test','id').loopBeats,128)
})

test('Encoded audio IDs are deterministic and independent of filename',()=>{
  const bytes=new Uint8Array([1,0,211,0,255])
  assert.match(trackId(bytes),/^[0-9a-f]{16}$/)
  assert.equal(trackId(bytes),trackId(bytes.slice()))
  assert.notEqual(trackId(bytes),trackId(bytes.slice(1)))
  assert.notEqual(trackId(bytes),trackId(bytes.reverse()))
})

test('Silent, too short, oversized, and empty inputs give useful errors',async()=>{
  const silent=beatTrack(120)
  silent.getChannelData(0).fill(0)
  assert.throws(()=>analyzeTrack(silent),/声音/)
  assert.throws(()=>analyzeTrack(beatTrack(120,0,3)),/4 秒/)
  await assert.rejects(decodeTrack(new ArrayBuffer(0)),/文件为空/)
  await assert.rejects(decodeTrack({byteLength:MAX_TRACK_BYTES+1}),/32 MB/)
})

test('Imported and shared charts follow the grid and have playable scores',()=>{
  const song=analyzeTrack(beatTrack(117,.2),'My Song','test')
  tracks[3]=song
  try{
    let previous=0
    for(let level=0;level<3;level++){
      const reference=makeChart(3,level)
      tracks[3]={bpm:song.bpm,grid:song.grid}
      assert.deepEqual(makeChart(3,level),reference)
      assert.ok(reference.length>previous)
      previous=reference.length
      assert.equal(new Set(reference.map(n=>n.lane)).size,4)
      for(const game of [new Round(3,level),new Cypher(3,level)]){
        for(const n of game.notes){
          assert.ok(Math.abs(n.time-n.beat*60/song.bpm)<1e-8)
          assert.equal(game.tap(n.lane,n.time),'perfect')
        }
        assert.equal(game.score,maxScore)
      }
      for(const kind of ['skate','run']){
        const game=new Chase(kind,3,level)
        assert.equal(game.period,60/song.bpm)
        game.advance(128*game.period)
        assert.ok(game.finished)
      }
    }
  } finally {tracks.pop()}
})
