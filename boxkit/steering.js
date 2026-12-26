// Local coordinates: nose +X, up +Y, outer face of the motor side +Z.
// A parallelogram tie rod keeps both steering arms parallel to the horn.
export const limit=.61,arm=.34,stub=.185
export const clampSteer=x=>Math.max(-1,Math.min(1,x))
export const fronts=p=>(p.bores||[]).filter(h=>h.shaft).sort((a,b)=>a.xy[0]-b.xy[0])
export function rigDimensions(p){
 const [rear,front]=fronts(p)
 if(!front?.twin)return null
 const [x,y]=front.xy,depth=front.twin.depth
 const radius=Math.max(front.wheel?.outer||front.wheel?.radius||0,front.back?.outer||front.back?.radius||0)
 const offset=Math.max(.45,radius*Math.sin(limit)+.092)
 const drop=front.wheel?.radius-.14
 return {x,y,depth,offset,drop,span:x-rear.xy[0],rear:rear.xy[0],z:-depth*.5,
   near:offset,far:-depth-offset,servoX:x-2*arm,servoZ:-.225,rodY:y-drop,
   servoY:y+.089,radius}
}
export function linkage(r,steer){
 const angle=limit*clampSteer(steer)
 return {angle,delta:arm*Math.sin(angle),back:r.x-arm*Math.cos(angle),
   horn:r.servoX+arm*Math.cos(angle)}
}
// Compute a rigid turn about the rear axle. The scene origin may differ
// from the rear contact patch after the model has been centred for display.
export function advanceArc(o,dist,curvature,rearX,rearZ){
 const angle=curvature*dist,mid=o.r+angle*.5
 const chord=Math.abs(angle)<1e-8?dist:2*Math.sin(angle*.5)/curvature
 const c=Math.cos(o.r)-Math.cos(o.r+angle),s=Math.sin(o.r)-Math.sin(o.r+angle)
 return {x:o.x+chord*Math.sin(mid)+rearX*c+rearZ*s,
   z:o.z+chord*Math.cos(mid)-rearX*s+rearZ*c,r:o.r+angle}
}
// Proxies for the complete steering sweep, including the underfloor rod.
// Wheels have a separate swept profile in chassis.js.
export function controlVolumes(p){
 if(!p.rc)return []
 const r=rigDimensions(p)
 if(!r)return []
 const out=[]
 const solid=(kind,x,y,z,rad,half)=>out.push({kind,xy:[x,y],z,radius:rad,half})
 if(p.rc.servo){
   solid('servo',r.servoX,r.servoY,-.204,.296,.17)
   const length=r.servoY-r.rodY-.16
   solid('spindle',r.servoX,r.rodY+length*.5,r.servoZ,length*.5+.069,.065)
   solid('horn',r.servoX+.15,r.rodY+.039,r.servoZ,.239,.25)
 }
 if(p.rc.rx){
   solid('receiver',...p.rc.rx,-.152,.369,.12)
   const m=p.power.mounts.motor
   solid('esc',p.power.motor[0]+.546,p.power.motor[1]-.25,m.pid===p.id?-.203:-r.depth+.203,.15,.077)
 }
 if(p.rc.rod){
   solid('tie',r.x-.307,r.rodY,r.z,.091,r.depth/2+r.offset+.252)
   for(const z of [r.near,r.far]){
     solid('knuckle',r.x,r.y-r.drop*.5,z,r.drop*.5+.069,.082)
     solid('arm',r.x-.17,r.rodY+.06,z,.216,.248)
   }
 }
 return out
}
