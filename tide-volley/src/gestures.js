// Court coordinates for a pair. Player 0 is left of frame, facing +X.
// Both players start and finish at the same marks so gestures can chain.
import {Vector3} from 'three'
import {smooth} from './motions.js'

const v=(x=0,y=0,z=0)=>new Vector3(x,y,z)
const wave=(a,b,c,p)=>smooth(a,b,p)*(1-smooth(b,c,p))
const span=(a,b,c,d,p)=>smooth(a,b,p)*(1-smooth(c,d,p))
const height=[.256,.326,.293,.224]
const airTime=[.176,.198,.188,.164]

export function blockingPose(gesture,phase){
 const {kind='high',variant=0,player=0}=gesture||{}
 const side=player?-1:1, p=phase
 let distance=.47, y=0, yaw=side*Math.PI/2, jump=0
 if(kind==='hug'){
  distance-=.231*span(.101,.475,.72,.982,p)
 }else if(kind==='pat'){
  distance-=.083*span(.098,.431,.706,.953,p)
 }else if(kind==='jump'){
  const t=(p-.55)/airTime[variant]
  jump=Math.max(0,1-t*t)
  y=height[variant]*jump
  const turn=span(.184,.514,.592,.965,p)
  yaw*=1-turn
  distance-=.139*wave(.55-airTime[variant],.55,.55+airTime[variant],p)
 }
 return {x:-side*distance,y,z:0,yaw,jump}
}

// Signed side is shared by both performers, 'near' is the arm nearest
// the camera before a shoulder jump. Build a complete local pose with
// Cartesian targets; the game and the editable action bake share the IK.
const motion=[
 {lift:0,  wide:0,    swing:.14, delay:0,    arch:0,   reach:.06},
 {lift:.09,wide:.112, swing:.34, delay:.031, arch:.12, reach:.15},
 {lift:-.07,wide:.08, swing:-.18,delay:-.03, arch:.07, reach:.09},
 {lift:.04,wide:-.026,swing:.24, delay:.05,  arch:-.08,reach:.185}
]
// Model-specific corrections from skinned contact samples, in metres.
// The wardrobe changes shoulder and chest depth on the common skeleton.
const shoulder=[.009,-.016,.020,.008,-.005,-.009,.017,-.005]
const chest=[.006,-.007,.018,.013,-.003,-.006,.016,.003]
const receive=[.005,-.002,.011,.002,.001,-.001,.011,0]
export function socialPose(gesture,p,hero=0){
 const {kind='high',variant=0,player=0,loss=false}=gesture
 const side=player?-1:1, near=-side, style=motion[variant]
 const high=kind==='high'||kind==='double', double=kind==='double'
 const jump=kind==='jump', hug=kind==='hug', pat=kind==='pat'
 const active=!loss||!player
 const u=p+side*style.delay*wave(.025,.225,.455,p)
 const lead=wave(.012,.254,.498,u), recover=wave(.598,.797,.993,p)
 const step=span(.055,.34,.746,.985,u)
 const show=span(.012,.317,.732,.998,u)
 const touch=span(.282,.519,.581,.824,p)
 const close=span(.12,.488,.714,.962,p)
 const t0=.55-airTime[variant],t1=.55+airTime[variant]
 const enter=jump?wave(.043,t0-.093,t0+.022,p):0
 const absorb=jump?wave(t1-.014,t1+.078,1,p):0
 const air=jump?blockingPose(gesture,p).jump:0
 const hip={x:0,y:loss?.926:.946,z:-.021,yaw:0,roll:0}
 const body={pitch:loss?.152:.071,twist:-side*.241,roll:0}
 const open=side*(style.swing+((hero%4)-1.5)*.043)*(lead-.51*recover)

 const feet=[]
 if(high){
  hip.y+=.031*touch-(.08+style.arch*.3)*lead-.062*recover
  hip.z+=.038*touch
  body.pitch+=.014*touch+.134*lead
  body.twist=body.twist*(1-show)+(double?0:.184)*(2*touch-show)+open
  body.roll=(double?0:-.045)*(1-touch)*show
 }else if(hug){
  hip.x=.038*close
  hip.y+=(.904-hip.y)*close-.028*(lead+recover)
  hip.z+=(.068+chest[hero])*close
  body.pitch+=(.194-body.pitch)*close
  body.twist*=1-close
  body.roll=-.236*close
 }else if(jump){
  hip.x=side*shoulder[hero]*air
  hip.y+=.036*air-.19*enter-.152*absorb
  hip.z-=.071*(enter+absorb)
  body.pitch+=.33*(enter+absorb)-.085*air
  body.twist=body.twist*(1-show)-side*.13*lead
  body.roll=-side*(.138*wave(.309,.55,.719,p)-.151*recover)
 }else if(pat){
  hip.y-=(loss?.021:.03)*show+.042*lead
  hip.y+=(loss?(hero%2?-.001:.007):receive[hero])*close
  hip.z+=active?.095*close:.01*close
  body.pitch+=(active?.147:.02)*close
  body.twist=body.twist*(1-show)+(active?.17:-.096)*show
  body.roll=(active?-.042:.024)*close
 }else{
  const low=kind==='low'
  hip.y-=(low?.106:.033)*touch+(loss?.018:.059)*(lead+.48*recover)
  hip.z+=(low?.044:.075)*touch
  body.pitch+=(low?.176:.085)*touch+.096*lead
  body.twist=body.twist*(1-show)+side*.139*touch+open
  body.roll=near*(low?.14:.045)*touch
 }
 for(const s of [-1,1]){
  const first=s>0
  const foot=v(s*(.161+.006*(hero%3)),.086,s*.043)
  let toe=0
  if(jump){
   const tuck=s===side
   foot.x+=hip.x+s*(.054*enter+.048*absorb+(tuck?-.021:.13)*air)
   foot.z-=(tuck?.115:.266+style.lift)*air
   foot.y+=air*(tuck?.109:.191+style.lift)
   toe=.244*(wave(t0-.051,t0,t0+.059,p)+wave(t1-.071,t1,t1+.038,p))+(tuck?.6:.97)*air
  }else{
   const forward=hug?.231:pat?.083:loss?.038:style.reach
   const travel=hug||pat?.47-Math.abs(blockingPose(gesture,p).x):0
   foot.z-=travel
   if(first){
    foot.z+=forward*step
    if(high)toe=.105*touch
    foot.x+=s*(hug?.113:.032)*step
    foot.y+=(loss?.036:.078)*(wave(.055,.183,.34,u)+wave(.746,.854,.985,u))
   }else{
    foot.z+=(hug?.061:pat?.021:-.045)*step
    if(hug)foot.x+=.037*step
    toe=(hug?.372:pat?.212:.108)*close
   }
  }
  feet.push({pos:foot,toe})
 }
 return {kind,variant,player,side,loss,hip,body,feet,
         high,double,hug,jump,pat,active,show,lead,step,air,enter,absorb,recover,near,touch,close,style,p,u}
}

// Hit and release targets are independent of the easing on the torso.
// Use two-stage interpolation on the wrists to preserve the long arc
// around each other's shoulders, rather than passing through the chest.
export function socialArm(a,s,palm){
 const {kind,variant,side,loss,hip,near,style,p,u,show,lead,air,enter,absorb,
        high,double,hug,jump,pat,active,recover,touch,close}=a
 const wrist=v(s*.291,hip.y-.019,.115)
 const pole=v(s*.641,-.625,-.782)
 const hand=palm(s,v(s*.13,-1,.51),v(-s,.18,.247))
 let flex=.155
 const set=(x,y,z,w)=>wrist.lerp(v(x,y,z),w)
 const bend=(x,y,z,w)=>pole.lerp(v(s*x,y,z),w)
 const orient=(f,n,w)=>hand.slerp(palm(s,f,n),w)
 const arm=s===near
 const signal=lead+.85*recover
 const raise=show*(1-touch)
 if(high){
  if(double||s<0){
   const spread=.31+style.wide
   set(s*spread,1.61+style.lift,.221,show)
   wrist.z+=.138*signal
   wrist.x+=s*.065*signal
   set(s*(double?.182:.019),1.79,double?.44853:.45673,touch)
   bend(1.06-.491*touch,-.627-.32*touch,-.62+(double?.23:.288)*touch,show)
   orient(v(0,1,-.05),v(double?0:-s*.135,0,1),show)
   if(variant===2)wrist.y+=.223*recover
  }else{
   set(.318,1.136,.104-.196*touch,show)
   bend(.85,-.31,-1,show)
   if(variant===1||variant===3){
    set(.482,1.57+style.lift,.24,signal)
    orient(v(.18,1,.2),v(-1,0,.35),signal)
   }
   if(variant===2)set(.681,1.273,.061,show)
  }
  flex*=1-show
 }else if(kind==='fist'){
  if(arm){
   const accent=loss?.48:1
   set(s*(.216+style.wide),1.252+style.lift*accent,.274,show)
   bend(.722,-1,-.54,show)
   const strike=span(loss?.297:.359,.533,.581,loss?.796:.745,p)
   set(s*(.171+.19*style.wide),1.297+style.lift*accent-(loss?.132:0),.3695,strike)
   orient(v(0,0,1),v(-s,-.27,0),show)
   flex+=.845*show
   wrist.y+=accent*.169*recover
  }else{
   set(s*.262,1.133+style.lift,.091,show)
   if(!loss&&variant===1)set(s*.516,1.69,.25,recover)
   if(!loss&&variant===2)set(s*.463,1.227,.028,show)
   flex+=(loss?.091:.503)*show
  }
 }else if(kind==='low'){
  if(arm){
   const top=side*(variant%2?1:-1)
   const strike=span(.302,.547,.557,.807,p)
   const level=.986+style.lift
   set(s*(.321+style.wide),level+.241*top,.24,show)
   set(s*.168,level+.0099*top,.416,strike)
   wrist.x+=s*.117*recover
   bend(.74,-.53,-1,show)
   orient(v(0,top*.116,1),v(0,-top,0),show)
   flex*=1-show
  }else{
   set(s*(.419+style.wide),1.033+style.lift,-.108,show)
   bend(.76,-.12,-1,show)
   orient(v(s*.05,-1,-.24),v(-s,0,.1),show)
   if(variant===3)set(s*.515,1.458,.315,recover)
  }
 }else if(hug){
  const upper=s<0
  const wrap=span(.263,.521,.694,.855,p)
  const y=upper?1.435:1.183
  set(s*(.718+style.wide),y+style.lift,.223,show)
  set(s*(upper?.218:.194),y,upper?.496:.513,wrap)
  wrist.x+=s*.133*raise
  wrist.y-=.036*wave(.533,.607,.701,p)
  // Swing around the far side of the shoulder before sliding in to the
  // back. Keep the fingertips clear as the embrace opens again.
  wrist.z+=.16*wave(.266,.394,.52,p)+.138*wave(.69,.776,.88,p)+.015*wave(.543,.613,.689,p)
  bend(1,upper?.129:-.374,.182,show)
  orient(v(s*.091,-.24,1),v(-s,0,0),show)
  orient(v(-s,-.243,upper?.094:.106),v(.02,-.15,-1),wrap)
  flex=.155-.093*show
 }else if(jump){
  const inner=s===side
  set(s*.327,.848,-.217,enter)
  bend(.382,.055,-1,enter)
  const drive=span(.259,.502,.624,.846,p)
  if(inner){
   set(s*.095,1.188,.261,drive)
   bend(.042,-1,-.244,drive)
  }else{
   set(s*(.45+style.wide),1.774+style.lift,.21,drive)
   bend(1,-.25,-.418,drive)
   orient(v(s*.18,1,.246),v(-s,0,.5),drive)
   if(variant===2)set(s*.684,1.505,.263,drive)
  }
  set(s*(inner?.195:.479),1.06,inner?.21:.391,absorb)
  wrist.x+=hip.x
  wrist.z+=.214*wave((.55-airTime[variant])-.095,(.55-airTime[variant])+.013,.493,p)
  flex+=.766*drive
 }else if(pat){
  if(s<0&&active){
   const tap=span(.202,.516,.727,.891,p)
   const beat=wave(.561,.641,.726,p)
   set(-.436,1.332+style.lift,.281,show)
   set(-.243,loss?1.493:1.487,.611,tap)
   // Clear the deltoid before laying the palm down, then lighten and
   // return it once before the partners step apart.
   wrist.y+=(loss?.041:.073+style.lift*.29)*beat+.098*wave(.217,.414,.516,p)+.078*wave(.724,.789,.891,p)
   wrist.z-=(loss?.035:.071)*beat
   bend(.816,-.485,.122,show)
   orient(v(0,.22,1),v(-.076,-1,.13),show)
   flex*=1-.84*show
  }else{
   set(s*.279,loss?.958:1.095,.211,show)
   if(!active&&s>0)set(.203,1.18,.269,close)
  }
 }
 return {wrist,pole,hand,flex,thumb:high?.39*show:0}
}
