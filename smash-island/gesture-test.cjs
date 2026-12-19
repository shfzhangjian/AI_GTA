const {motionReader,poseReader}=require('./gestures.js')
const assert=require('node:assert/strict')
for(const [strength,kind] of [[7,'soft'],[14,'flat'],[24,'heavy']]){
 const events=[],read=motionReader(e=>events.push(e),()=>1)
 for(let i=0;i<40;i++){
  const x=i<15?0:i<19?strength:i<24?-strength:0
  read({acceleration:{x,y:0,z:0}},i*25)
 }
 assert.equal(events.length,1)
 assert.equal(events[0].kind,kind)
 assert.equal(events[0].dir,1)
}
for(const wrist of [15,16])for(const d of [-1,0,1]){
 const events=[],read=poseReader(e=>events.push(e),()=>1)
 const j=[]
 const joint=(x,y)=>({x,y,visibility:.98})
 j[11]=joint(.4,.46);j[12]=joint(.6,.46)
 j[wrist-2]=joint(.51,.52)
 for(let k=0;k<24;k++){
  const progress=Math.min(3,Math.max(0,k-9))
  j[wrist]=joint(.5-.06*d*progress,.43-(d?0:.062)*progress)
  read(j,50*k,1.4)
 }
 assert.equal(events.length,1)
 assert.equal(events[0].dir,d)
 assert.equal(events[0].kind,d?'flat':'lob')
 j[wrist].visibility=.1
 assert.equal(read(j,1250,1.4),null)
}
console.log('Motion strength, follow-through suppression and both arms passed')
