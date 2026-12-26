/** node art/bake.mjs rebuilds both Blender scenes. Use --solo or --partners
 * to refresh one scene, and BLENDER_EXE for a non-default Blender 5.3 path.
 */
import {fps,figure,bake} from './bake-samples.mjs'
import {moves,sampleAction,diving,comboMotions} from '../src/motions.js'

function solo(){
  const lead=figure(0)
  const data={fps,bones:lead.names,clips:[],bind:lead.bind}
  const priority=['spike','block','dive','pancake','softblock','serve','dig','set','roll','pokey','lunge','tomahawk','backset','bump','float','under','sky','run','shuffle','retreat','ready','cheer','hold']
  // Preserve the original reel's labelled frames. Append the new specials
  // after the regular attack and defence studies.
  const specials=['aegis','zephyr','eclipse','relay','tandem','volt','frost','bloom','dusk','five']
  const order=new Set([...priority,...Object.keys(moves).filter(k=>!specials.includes(k)),...specials])
  const studies=Array.from(order,action=>({action,name:action}))
  for(let style=1;style<comboMotions.length;style++)for(const action of ['relay','tandem']){
    studies.push({action,name:action+' '+(style+1),combo:{style}})
  }
  studies.push({action:'five',name:'five double',festival:true})
  for(const {action,name,combo,festival} of studies){
    const move=moves[action]
    if(!move)continue
    const spec=Number.isFinite(move.length)&&move.length>0?move.length:1.2
    const steps=Math.max(2,Math.round(spec*fps))
    const contact=(move.offset||action==='five')&&action!=='hold'&&move.contact>0&&move.contact<1?move.contact:null
    const at=contact?Math.max(1,Math.min(steps-1,Math.round(steps*contact))):null
    const pair=action==='relay'||action==='tandem'
    const label=festival?'双手击掌':pair?move.label+' · '+comboMotions[combo?.style??0]:move.label
    const clip={name,at,label,tip:move.tip,seconds:spec,keys:[],checks:{},events:[]}
    const frameAt=u=>Math.round(!at?steps*u:u<contact?at*u/contact:at+(steps-at)*(u-contact)/(1-contact))
    if(move.height>0){
      const flight=Math.sqrt(move.height/4.905)/spec
      clip.events.push([frameAt(move.contact-flight),'Take-off'],[frameAt(move.contact+flight),'Landing'])
    }
    if(diving(action))clip.events.push([frameAt(.486),'Slide'],[frameAt(.625),'Push-up'],[frameAt(.805),'Kneel'])
    if(action==='five')clip.events.push([frameAt(.519),'Palms meet'],[frameAt(.581),'Release'])
    // Land the contact on a frame, preserving the endpoints of the source clip.
    const marks=new Set([0,at,steps,...[.17,.35,.61,.82,.91].map(t=>Math.round(t*steps)),...clip.events.map(([i])=>i)])
    for(let i=0;i<=steps;i++){
      const phase=at===null?i/steps:i<=at?contact*i/at:contact+(1-contact)*(i-at)/(steps-at)
      const args=sampleAction(action,phase,combo)
      if(festival)args.festival=true
      lead.sample(clip,args,marks.has(i))
    }
    data.clips.push(clip)
  }
  if(!data.clips.length)throw Error('No actions in src/motions.js')
  bake('art/bake.py',data)
}

if(!process.argv.includes('--partners'))solo()
if(!process.argv.includes('--solo'))await import('./bake-partners.mjs')
