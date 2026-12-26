// The example uses ordinary editable strokes and a real cut-paper outline.
// Both versions share the same face. No animated parts are baked into its art.
import {blank,addSheet} from './craftdata.js'
import {standardWires} from './wiring.js'
import {circle,drill,mountShaft,wheelFrom,mountWheel,fitDevice,installGear,driveInfo} from './chassis.js'

const cream='#fff3d3',red='#ee5543',sun='#ffb632',ink='#422932',blush='#fb8c77'
const sea='#217e78',mint='#58bbac',navy='#214751',honey='#e9a85e',choc='#8c472c'
const tau=2*Math.PI
const arc=(x,y,rx,ry,a,b,n=12)=>Array.from({length:n+1},(_,i)=>{
  const t=a+(b-a)*i/n
  return [x+rx*Math.cos(t),y+ry*Math.sin(t)]
})
const rounded=ps=>ps.map(p=>p.map(v=>+v.toFixed(4)))
function markers(p){
  function line(c,w,...pts){
    p.ink.push({face:1,c,w,pts:rounded(pts)})
  }
  function fill(c,...clip){
    const xs=clip.map(q=>q[0]),ys=clip.map(q=>q[1])
    const lo=Math.min(...ys),hi=Math.max(...ys),y=(lo+hi)/2
    line(c,+(hi-lo+.03).toFixed(4),[Math.min(...xs),y],[Math.max(...xs),y])
    p.ink.at(-1).clip=rounded(clip)
  }
  function star(x,y,r,c){
    fill(c,...Array.from({length:10},(_,i)=>{
      const d=i%2?r*.465:r,a=Math.PI*i/5+.12
      return [x+d*Math.sin(a),y+d*Math.cos(a)]
    }))
  }
  function heart(x,y,r,c){
    const q=(u,v)=>[x+u*r,y+v*r]
    fill(c,q(0,-.9),q(-.84,-.01),q(-.91,.38),q(-.74,.68),q(-.39,.76),q(0,.52),q(.36,.76),q(.71,.71),q(.92,.34),q(.84,0))
  }
  return {line,fill,star,heart}
}
function truck(p){
  p.r=[[[-2.69,-.82],[-2.69,-.56],[-2.6,-.49],[-2.6,1.45],[-2.54,1.57],[-2.39,1.65],
   [.21,1.65],[.349,1.579],[.38,1.394],[1.582,1.394],[1.711,1.366],[1.85,1.24],
   [2.21,.283],[2.485,.224],[2.614,.108],[2.625,-.508],[2.698,-.569],[2.698,-.815],
   [2.41,-.88],[2.28,-1.097],[-2.32,-1.097],[-2.453,-.885]]]
  const {line,fill,star,heart}=markers(p)
  // Tape on the sill, a row of rivets and two cross-hairs for the axle holes.
  line(navy,.19,[-2.5,-1.037],[2.49,-1.037])
  line(cream,.042,[-2.5,-.91],[2.49,-.91])
  for(const s of [-1,1]){
    line(red,.186,[2.7*s,-.69],[2.48*s,-.69])
    line(cream,.052,[2.59*s,-.652],[2.64*s,-.652])
    line(cream,.055,[2.47*s,-.829])
    line(choc,.042,[1.76*s,-.82],[1.60*s,-.82])
    line(choc,.042,[1.68*s,-.74],[1.68*s,-.9])
  }
  line(red,.112,[-2.54,.01],[-2.54,-.253])
  line(cream,.068,[-2.54,-.322],[-2.54,-.4])
  // Winged envelope and a paw-print cancellation on the parcel box.
  fill(sea,[-2.53,.39],[-2.53,1.438],[-2.423,1.558],[.185,1.558],[.29,1.47],[.29,.39])
  line(mint,.05,[-2.427,1.488],[.193,1.488])
  line(cream,.055,[-2.48,.469],[.237,.469])
  for(let i=0;i<5;i++)line(sun,.071,[-2.465+i*.534,.376],[-2.238+i*.534,.376])
  const mail=[[-1.72,.65],[-1.72,1.309],[-.66,1.309],[-.66,.65]]
  fill(cream,...mail)
  line('#f3b06c',.033,[-1.703,.661],[-1.201,1.089],[-.684,.66])
  line(choc,.042,[-1.697,1.27],[-1.196,.944],[-.679,1.27])
  heart(-1.19,.956,.193,red)
  for(let j=0;j<3;j++){
    line(cream,.06,[-2.296+j*.12,1.206-j*.137],[-1.86,1.206-j*.137])
  }
  star(-2.25,.71,.099,sun)
  line(sun,.145,[-.19,.895],[-.09,.895])
  for(const [x,y] of [[-.306,1.045],[-.178,1.144],[-.037,1.144],[.063,1.032]])line(sun,.102,[x,y])
  // Cab and sloping windshield.
  fill(red,[.398,.22],[.398,1.354],[1.63,1.354],[1.774,1.212],[2.177,.207])
  fill(navy,[.487,.325],[.487,1.242],[1.565,1.242],[1.698,1.147],[2.039,.325])
  line(mint,.09,[1.787,.77],[1.759,.498])
  line(cream,.038,[1.91,.522],[1.882,.42])
  line(sun,.071,[.419,1.333],[1.658,1.333])
  // A honey-coloured bear wearing a postal cap.
  line(sea,.382,[.943,.407],[1.353,.407])
  for(const s of [-1,1]){
    line(choc,.3,[1.112+s*.349,.997])
    line(blush,.155,[1.112+s*.349,.997])
  }
  line(honey,.744,[1.018,.748],[1.237,.748])
  line(sea,.158,[.945,1.14],[1.272,1.14])
  line(mint,.076,[1.06,1.062],[1.393,1.062])
  star(1.068,1.151,.072,sun)
  for(const s of [-1,1]){
    line(ink,.084,[1.169+s*.18,.796],[1.169+s*.18,.765])
    line(cream,.023,[1.158+s*.18,.797])
    line(blush,.061,[1.161+s*.289,.675],[1.161+s*.327,.675])
  }
  line(cream,.218,[1.116,.657],[1.229,.657])
  line(ink,.062,[1.146,.701],[1.2,.701])
  line(ink,.023,[1.169,.698],[1.169,.634])
  line(ink,.023,...arc(1.169,.677,.076,.064,3.55,5.91))
  line(ink,.053,[1.736,.297],[1.612,.509])
  line(ink,.062,[1.531,.572],[1.7,.483])
  line(honey,.147,[1.543,.502],[1.566,.541])
  line(red,.131,[.445,.267],[2.153,.267])
  line(cream,.062,[.439,.167],[2.442,.167])
  line(cream,.184,[.754,.271],[.802,.271])
  for(const x of [.734,.776,.818])line(choc,.014,[x,.257],[x,.288])
  // Little headlamp and the nose of the cab.
  line(choc,.233,[2.526,-.035],[2.526,-.169])
  line(sun,.184,[2.54,-.035],[2.54,-.169])
  line(cream,.054,[2.54,-.044],[2.54,-.087])
  line(choc,.035,...arc(2.454,-.254,.128,.126,3.454,5.975))
  for(let i=0;i<3;i++)line(choc,.034,[1.246+i*.125,.029],[1.189+i*.125,-.087])
  // A second side remains visible from behind and can be edited independently.
  p.ink.push(...p.ink.map(stroke=>({...structuredClone(stroke),face:-1})))
}
function checked(message){
  if(message)throw new Error('小熊快递车：'+message)
}
function paperWheel(){
  const q=addSheet(blank())
  q.r=[circle([0,0],.63,64)]
  const {line,star}=markers(q)
  const at=(r,t)=>[r*Math.cos(t),r*Math.sin(t)]
  line(ink,1.275,[0,0])
  line(cream,1.022,[0,0])
  line(sea,.881,[0,0])
  for(let i=0;i<18;i++){
    let a=tau*i/18
    line('#765254',.029,at(.58,a),at(.617,a+.025))
  }
  for(let i=0;i<6;i++){
    let a=tau*i/6
    line(i?mint:sun,.098,at(.18,a),at(.385,a+.151))
    line(cream,.043,at(.36,a+.151))
  }
  line(red,.39,[0,0])
  line(cream,.302,[0,0])
  star(-.238,.14,.074,sun)
  q.ink.push(...q.ink.map(stroke=>({...structuredClone(stroke),face:-1})))
  checked(drill(q,[0,0]))
  return wheelFrom(q)
}
export function carExample(complete=true){
  const doc=blank(),body=addSheet(doc)
  truck(body)
  if(!complete)return doc
  const wheel=paperWheel()
  for(const x of [-1.68,1.68]){
    checked(drill(body,[x,-.82]))
    const hole=body.bores.at(-1)
    checked(mountShaft(body,hole))
    checked(mountWheel(body,hole,wheel))
  }
  checked(fitDevice(body,'motor',[-1.68,-.04]))
  checked(installGear(body,body.bores[0]))
  checked(fitDevice(body,'battery',[-.36,-.22]))
  checked(fitDevice(body,'switch',[.65,-.3]))
  body.power.wired=true
  body.power.wires=standardWires()
  body.power.on=false
  const info=driveInfo(doc)
  if(!info.ready)checked(info.reason)
  return doc
}
