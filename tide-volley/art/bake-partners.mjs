/** Bind each actor to the same numbered kit used in the match scene. */
import {Vector3} from 'three'
import {fps,figure,bake} from './bake-samples.mjs'
import roster from './roster.json' with {type:'json'}
import {duetSample,reaction,gestureNames} from '../src/reactions.js'
import {combos} from '../src/pairs.js'

const figures=new Map()
const data={fps,names:roster.map(a=>a.name),bind:{},clips:[]}
function actor(id,role){
  const key=id+'-'+role
  if(!figures.has(key)){
    const a=figure(id,role)
    figures.set(key,a)
    data.bind[key]=a.bind
    data.bones??=a.names
  }
  return figures.get(key)
}

// Place every gesture's principal beat on a whole frame without shifting
// either endpoint. Between those anchors interpolate the source clock.
function routine(ids,loss){
  const {name,length,steps}=reaction(ids,loss)
  const actors=ids.map(actor)
  const n=Math.round(length*fps)
  const moments=steps.map(({kind,at,variant})=>({kind,label:gestureNames[kind],at,variant,frame:Math.round(at*fps)}))
  const times=[{frame:0,at:0},...moments,{frame:n,at:length}]
  const checks=new Set([0,n,...[.13,.44,.72,.91].map(u=>Math.round(n*u))])
  for(const beat of moments){
    checks.add(beat.frame)
    checks.add(beat.frame-2)
    checks.add(beat.frame+2)
  }
  const tracks=ids.map(id=>({name:name+' / '+roster[id].key,keys:[],checks:{}}))
  const focus=[]
  for(let i=0;i<=n;i++){
    const b=times.findIndex(k=>k.frame>=i)
    const next=times[b],prev=times[Math.max(0,b-1)]
    const t=i===next.frame?next.at:prev.at+(next.at-prev.at)*(i-prev.frame)/(next.frame-prev.frame)
    const args=duetSample(ids,loss,t/length,t)
    if(i===next.frame&&next.kind&&args.some(p=>p.gesture.kind!==next.kind||Math.abs(p.phase-.55)>1e-6)){
      throw Error(name+' beat does not match the source gesture at '+t)
    }
    const eyes=new Vector3()
    actors.forEach((a,role)=>{
      a.sample(tracks[role],args[role],checks.has(i))
      eyes.add(a.group.getObjectByName('Eyes').getWorldPosition(new Vector3()))
    })
    focus.push(eyes.multiplyScalar(.5).toArray())
  }
  return {name,ids,loss,moments,tracks,focus}
}
const losses=[[4,6],[0,1],[0,2],[0,3]]
for(const {pair} of combos)data.clips.push(routine([...pair].map(Number),false))
for(const ids of losses)data.clips.push(routine(ids,true))
bake('art/partners.py',data)
