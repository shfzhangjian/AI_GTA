'use strict';
// Generate the self-contained viewer from all complete takes currently present.
// Run again after any pair or event annotations change.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const load=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const ids=['staff','spear','baton'];
const takes=ids.map(id=>{
  const file='../references/paired/'+id+'/pair.json';
  if(!fs.existsSync(path.join(__dirname,file))) return null;
  const track=JSON.parse(load(file));
  assert.equal(track.actors.length,2);
  assert(track.duration>0&&track.hit>=0&&track.hit<=1&&/^https:\/\//.test(track.source));
  assert.equal(track.actors[0].frames.length,track.actors[1].frames.length);
  const keys=['pelvis','head',...['L','R'].flatMap(s=>['hip','knee','foot','toe','shoulder','elbow','hand'].map(k=>k+s))];
  for (const actor of track.actors){
    assert(actor.frames.length>2 && ['L','R'].includes(actor.hand));
    for(const f of actor.frames) for (const k of keys) assert(f[k]?.length===3&&f[k].every(Number.isFinite),id+' '+k);
  }
  for (const evt of track.events)assert(evt.t>=0&&evt.t<=1&&[0,1].includes(evt.by));
  const {source,title,author,license,start,duration,hit,events}=track;
  const actors=track.actors.map(({hand,forward,frames})=>({hand,forward,frames}));
  return {source,title,author,license,start,duration,hit,events,actors,id};
});
assert(takes.some(Boolean),'No pair.json available');
const html=load('viewer.html').replace('/*PAIRS*/',JSON.stringify(takes).replaceAll('<','\\u003c'));
fs.writeFileSync(path.join(__dirname,'index.html'),html);
console.log('Built '+Buffer.byteLength(html)+' bytes · '+takes.filter(Boolean).map(t=>t.id+' × '+t.actors[0].frames.length).join(', '));
