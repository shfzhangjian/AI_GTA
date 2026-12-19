const T=require('three'),{createRig}=require('./rig.js'),{footwork}=require('./steps.js')
const loc=o=>o.getWorldPosition(new T.Vector3())
function probe(name,x,y,run,serve){
 const rig=createRig(0,1)
 const b={x,y,z:serve?.79:.89}
 const p={x:0,z:0,hx:0,hz:0,run:0,dashAge:1,stride:0}
 if(!run)p.stroke={...b,side:x>0?1:-1,at:0,serve,kind:'flat'}
 let before,peak=0,when=0,hit=0,foot=0,under=0,held=0,drift=0,off=0,shoe=[]
 let min=100
 for(let i=-70;i<=78;i++){
  const v=run?Math.min(run,(i+70)*.67,Math.max(0,(65-i)*.67)):0
  p.run=Math.min(1,v/5.25);p.hx=1;p.stride+=Math.min(v*3.38,22)/120
  p.x+=v/120
  footwork(p,1/120,v,0)
  rig.pose(p,b,i/120)
  const pt=loc(rig.face)
  if(before){
    let speed=before.distanceTo(pt)*120
    if(peak<speed){peak=speed;when=i}
    if(i===0)hit=speed
  }
  before=pt
  min=Math.min(min,pt.y)
  rig.legs.forEach((l,k)=>{
    const ankle=loc(l.end)
    if(run&&shoe[k]&&!p.gait.feet[k].swing){
     held++
     const delta=Math.hypot(ankle.x-p.gait.feet[k].x,ankle.z-p.gait.feet[k].z)
     drift+=delta;foot=Math.max(foot,delta)
     off+=ankle.y>.17?1:0
    }
    shoe[k]=ankle
    under=Math.min(under,loc(l.toe).y-.065)
  })
 }
 console.log(name,'peak',peak.toFixed(2),'at',when,'contact',hit.toFixed(2),'minRacket',min.toFixed(2),'maxPlant',foot.toFixed(3),'avgPlant',(drift/(held||1)).toFixed(3),'float',off,'belowGround',under.toFixed(2))
}
for(let args of [['serve',-.77,3.38,0,true],['forehand',-1.32,.93],['backhand',1.24,.86],['wide',-2.06,.58],['run',0,1,5.5],['sprint',0,1,9],['dash',0,1,14]])probe(...args)
