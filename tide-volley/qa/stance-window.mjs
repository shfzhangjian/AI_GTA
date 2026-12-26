/** Sample actual heel and toe geometry during starts, stops, direction
 * changes, takeoff and landing. The stance measurement follows the athlete
 * in court space over two cycles at steady speed.
 */
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pose,createAthlete} from '../src/athlete.js'
import roster from '../art/roster.json' with {type:'json'}
import {moves,sampleAction,smooth} from '../src/motions.js'
const file=new URL('../assets/athlete.glb',import.meta.url)
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync(file)).buffer,'')
const hero=Number(process.env.HERO??0)
const actor=createAthlete(scene,roster[hero].default,hero)
const combo={style:Number(process.env.STYLE??0)}
const skin=actor.getObjectByName('Player')
const rest=skin.geometry.attributes.position
const feet=[[],[]],probe=new Vector3()
for(let i=0;i<rest.count;i++){
 if(rest.getY(i)<.135)feet[rest.getX(i)>0?1:0].push(i)
}
const ankles=['FootR','FootL'].map(n=>actor.getObjectByName(n))
const mm=d=>Math.round(d*1000).toString().padStart(5)
function run(action,dx=0,dz=0,ramp=false){
 const motion=dx!==0||dz!==0
 const t=motion?1.8:moves[action].length
 const frames=Math.ceil(180*t)
 const v=motion?3.4:0
 let min=Infinity,gap=0,dist=0,width=Infinity,flat=0,last=[null,null],best=0
 const foot=new Vector3(),other=new Vector3()
 for(let i=0;i<=frames;i++){
  const u=i/frames,a=sampleAction(action,u,combo)
  if(motion){
   const speed=ramp?smooth(.01,.23,u)*(1-smooth(.77,.99,u)):1
   dist+=t/frames*v*speed
   Object.assign(a,{time:u*t,moveX:v*dx*speed,moveZ:v*dz*speed,step:dist,speed:.8*speed,x:dist*dx,z:dist*dz,direction:dx<0?-1:1})
  }
  pose(actor,a)
  actor.position.set(a.x,a.y,a.z);actor.updateMatrixWorld(true)
  skin.skeleton.update()
  let y=Infinity
  for(let k=0;k<2;k++){
   let h=Infinity
   for(const j of feet[k])h=Math.min(h,skin.getVertexPosition(j,probe).applyMatrix4(skin.matrixWorld).y)
   y=Math.min(y,h)
   ankles[k].getWorldPosition(foot)
   if(k===0)other.copy(foot)
   else width=Math.min(width,other.distanceTo(foot))
   if(h>.001||!motion||ramp){last[k]=null;continue}
   if(!last[k]||foot.distanceTo(last[k].p)>.016)last[k]={p:foot.clone(),dist}
   best=Math.max(best,dist-last[k].dist)
  }
  if(y<.002)flat++
  min=Math.min(min,y)
  if(!a.jump)gap=Math.max(gap,y)
 }
 console.log(action.padEnd(11),ramp?'ramp  ':motion?(dx<0?'left  ':'steady'):'clip  ',mm(min),mm(gap),mm(width),mm(best),Math.round(100*flat/(frames+1))+'%')
 assert.ok(min>-.002,action+' foot below sand by '+(-min)+' m')
 if(motion&&!ramp)assert.ok(best>.12,action+' missing stable stance interval')
}
console.log('Hero',hero,'    mm          low   gap ankle  held contact')
for(const [action,x,z] of [['run',0,1],['run',.6,.8],['shuffle',1,0],['shuffle',-1,0],['retreat',0,-1],['retreat',-.6,-.8]]){
 run(action,x,z);run(action,x,z,true)
}
for(const action of ['approach','serve','jumpfloat','float','spike','block','aegis','surge','eclipse','relay','tandem','dive','pancake','zephyr','volt','frost','bloom','dusk','five'])run(action)
