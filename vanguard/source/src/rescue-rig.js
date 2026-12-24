import * as T from 'three'
import {assembly,part,finish,lit,sides,TAU} from './model-forge.js'
import {makeRescueTorso} from './models.js'

const V=T.Vector3, Y=new V(0,1,0)
const plate=0xe7eef8, light=0x93a6bb, dark=0x15212d, steel=0x465a70, fabric=0x2b3f52
const green=0x0ab67b, lamp=lit(0x31fcb2), orange=0xff7430, caution=0xffb721, blue=lit(0x66daff,3)
const teamColor=[0x0970db,0xe63232]
const templates=new Map()

// Reuse one geometry per hinged part. A stretcher team can be assembled
// anywhere in the world without a second copy of the regular troop models.
function build(key,fn){
  if(!templates.has(key)){
    const item=assembly()
    fn(item)
    item.name=key
    templates.set(key,finish(item))
  }
  return templates.get(key).clone()
}
function cross(m,x,y,z,r,tint=lamp){
  m.box(tint,x,y,z,r,.012,r*.292)
  m.box(tint,x,y+.001,z,r*.292,.012,r)
}

function limbs(team,kind){
  return build('articulated-'+team+kind,root=>{
    const tint=teamColor[team],c=kind==='medic'?green:kind==='engineer'?caution:tint
    for(const s of sides){
      const arm=part(root,'shoulder'+s),fore=part(root,'elbow'+s)
      arm.cyl(fabric,0,.11,0,.076,.218,8,.067)
      arm.box(plate,0,.036,0,.156,.164,.182,.032,.02)
      arm.box(c,s*.077,.044,0,.036,.117,.148,.016)
      arm.box(c,0,.135,0,.143,.046,.154,.029)
      fore.box(dark,0,0,0,.146,.145,.134,.029)
      fore.cyl(steel,0,.092,0,.082,.181,8,.061)
      fore.cyl(c,0,.142,0,.078,.045,8)
      fore.cyl(light,0,.171,0,.072,.018,8)
      fore.box(dark,0,.207,0,.137,.125,.14,.029,.019)
      for(let k=-1;k<=1;k++)fore.box(steel,s*.05,.23,k*.034,.038,.061,.025,.006)

      const thigh=part(root,'hip'+s),calf=part(root,'knee'+s)
      thigh.cyl(fabric,0,.147,0,.1,.298,9,.083)
      thigh.box(steel,s*.056,.155,0,.106,.13,.16,.021)
      calf.cyl(dark,0,.118,0,.083,.235,9,.07)
      calf.box(steel,0,0,0,.174,.151,.176,.037)
      calf.cyl(c,0,.105,0,.084,.083,8)
      calf.cyl(light,0,.071,0,.086,.017,8)
      const boot=part(root,'boot'+s)
      boot.box(dark,0,-.005,.028,.165,.15,.24,.027,.012)
      boot.box(steel,0,-.021,.113,.168,.078,.104,.018)
      boot.box(0x101927,0,-.066,.034,.175,.037,.249,.024)
    }
  })
}

// Analytic two-link IK. Feet can stay on the ground while knees bend on
// pickup, and hands remain on both rails throughout the alternating stride.
const axis=new V(),joint=new V(),mid=new V()
function link(mesh,start,end,l){
  mesh.position.copy(start)
  mid.subVectors(end,start)
  mesh.scale.y=mid.length()/l
  mesh.quaternion.setFromUnitVectors(Y,mid.normalize())
}
function solve(a,b,start,end,pole,upper,lower) {
  axis.subVectors(end,start)
  const d=Math.max(.016,axis.length())
  axis.divideScalar(d)
  const reach=Math.min(d,upper+lower)
  const along=(upper*upper-lower*lower+reach*reach)/(2*reach)
  const bend=Math.sqrt(Math.max(0,upper*upper-along*along))
  joint.copy(pole).addScaledVector(axis,-pole.dot(axis)).normalize()
    .multiplyScalar(bend).addScaledVector(axis,d>reach?d*upper/(upper+lower):along).add(start)
  link(a,start,joint,upper)
  link(b,joint,end,lower)
}
const start=new V(),pole=new V(),end=new V()
export class Rig {
  constructor(kind,team,race){
    const model=this.root=new T.Group()
    model.name='Field '+kind
    const torso=makeRescueTorso(kind,team,race)
    this.torso=torso.getObjectByName('aim')
    const legs=limbs(team,kind)
    model.add(torso,legs)
    this.joints=Object.fromEntries(legs.children.map(m=>[m.name,m]))
  }
  body(y,tilt,roll=0){
    const torso=this.torso
    torso.position.set(0,y,0)
    torso.rotation.set(tilt,0,roll)
  }
  arm(s,x,y,z,spread=.7){
    const b=this.joints
    start.set(s*.192,.34,.008).applyQuaternion(this.torso.quaternion).add(this.torso.position)
    solve(b['shoulder'+s],b['elbow'+s],start,end.set(x,y,z),pole.set(spread*s,-1,-.57),.218,.209)
  }
  leg(s,x,y,z,angle=0){
    const b=this.joints,boot=b['boot'+s]
    start.set(s*.101,this.torso.position.y,0)
    end.set(x,y,z)
    solve(b['hip'+s],b['knee'+s],start,end,pole.set(.18*s,-.07,1),.299,.239)
    boot.position.copy(end)
    boot.rotation.set(angle,s*.094,0)
  }
  // The central pivot is at the pelvis, with the rear plate on the canvas.
  patient(fall,sit,t,height){
    const tilt=1.515*fall
    const breath=.008*Math.sin(3.5*t)
    this.root.rotation.x=-tilt
    this.root.position.set(0,height+.605-.35*fall+.052*sit,.105*fall)
    this.body(0,.05+breath+.19*sit)
    for(const s of sides){
      this.leg(s,.128*s,-.524+.08*sit+(s>0?.027:0),.031-.158*fall+.18*sit)
      this.arm(s,s*.146,.065+breath,.18+.031*s,.31)
    }
  }
  porter(t,sign,bend,stride,hand,lift){
    const swing=Math.sin(stride*9.6+sign*.23)
    const bob=lift*.024*Math.abs(swing)
    const hip=.603-.248*bend-bob
    this.body(hip,.093+.74*bend+.015*Math.sin(t*4),.018*swing)
    for(const s of sides){
      const dz=swing*s*.203*lift + bend*(s>0?.176:-.28)
      const dh=.061*lift*Math.max(0,Math.cos(stride*9.6)*s)
      this.leg(s,s*(.126+.049*bend),.084+dh,dz,dh*2.51)
      this.arm(s,s*.313,hand,.024+bend*(.323+.054*Math.sin(7*t+s)))
    }
  }
  weld(t){
    this.body(.371,.48+.024*Math.sin(t*3))
    this.leg(1,.164,.086,-.267,.37)
    this.leg(-1,-.16,.086,.226)
    this.arm(1,.108,.638,.398)
    this.arm(-1,.014,.665,.51)
  }
}

export function litter(solo){
  return build('Rescue litter '+solo,root=>{
    const frame=part(root)
    frame.box(0x084d50,0,.003,0,.616,.064,1.52,.055)
    frame.box(0xf4ebd7,0,.045,0,.572,.051,1.46,.038)
    frame.box(plate,0,.12,-.519,.44,.161,.329,.035,.019)
    for(const s of sides){
      const x=.313*s
      frame.rod(steel,[x,0,-1.217],[x,0,1.217],.035,8)
      frame.rod(orange,[x,.018,-.84],[x,.018,.84],.05,8)
      for(const k of sides){
        frame.rod(dark,[x,0,k*.96],[x,0,k*1.198],.041,8)
        frame.rod(lamp,[x,0,k*.862],[x,0,k*.914],.039,8)
        frame.rod(plate,[x,.024,k*.57],[x,.024,k*.645],.054,8)
        frame.rod(steel,[x,.015,k*.265],[x,.198,k*.265],.026)
      }
      frame.rod(orange,[x,.198,-.28],[x,.198,.28],.031)
      // Retaining straps and buckles arch over the casualty's legs and waist.
      for(const z of [.46,.095]){
        const h=z>.4?.365:.437
        frame.rod(0x365561,[x,0,z],[s*.185,h,z],.026)
        frame.box(0x173d49,s*.092,h,z,.19,.034,.066)
      }
      if(solo){
        frame.rod(steel,[x,.018,-.71],[x,-.271,-.71],.035)
        frame.rod(dark,[x-s*.05,-.271,-.71],[x+s*.053,-.271,-.71],.107)
        frame.rod(lamp,[x+s*.052,-.271,-.71],[x+s*.062,-.271,-.71],.053)
      }
    }
    frame.box(plate,0,.453,.095,.22,.045,.181,.016)
    cross(frame,0,.484,.095,.153,green)
    frame.box(light,0,.381,.46,.079,.021,.079)
  })
}

export function supplyPack(){
  return build('Medical pack',root=>{
    const p=part(root)
    p.box(fabric,0,.116,0,.332,.214,.424,.044)
    p.box(plate,0,.174,0,.347,.139,.434,.042,.018)
    p.box(steel,0,.126,0,.351,.048,.44,.037)
    cross(p,0,.251,0,.274,green)
    for(const s of sides)p.box(lamp,.138*s,.087,.223,.038,.064,.008)
  })
}
export function torch(){
  return build('Arc welder',root=>{
    const p=part(root)
    p.box(dark,0,-.058,.018,.084,.144,.093,.016)
    p.box(steel,0,.038,.075,.141,.143,.278,.026)
    p.box(caution,0,.063,.051,.153,.111,.196,.031)
    p.rod(dark,[0,.034,.131],[0,.034,.327],.053)
    p.rod(blue,[0,.034,.191],[0,.034,.266],.061)
    p.rod(light,[0,.034,.315],[0,.028,.379],.038,8,.016)
    for(const s of sides)p.box(dark,s*.071,.102,.042,.01,.008,.144)
  })
}
export function serviceDrone(team){
  return build('Maintenance drone '+team,root=>{
    const p=part(root)
    p.box(dark,0,0,0,.424,.159,.316,.061)
    p.box(caution,0,.069,0,.369,.121,.269,.047,.013)
    p.box(teamColor[team],0,.104,.018,.114,.102,.277,.026)
    p.box(plate,0,-.013,.16,.254,.092,.079,.019)
    p.box(blue,0,-.018,.206,.123,.041,.02)
    for(const s of sides){
      p.box(caution,s*.223,.013,0,.15,.143,.126,.035)
      const x=s*.374
      p.cyl(steel,x,.015,0,.096,.115,10)
      p.cyl(blue,x,.078,0,.047,.02,8)
      for(let i=0;i<12;i++){
        const a=TAU*i/12,b=TAU*(i+1)/12
        p.rod(dark,[x+Math.cos(a)*.188,.027,.188*Math.sin(a)],
          [x+Math.cos(b)*.188,.027,.188*Math.sin(b)],.021,5)
      }
      const blades=part(root,s>0?'port':'starboard',x,.062,0)
      blades.box(plate,0,0,0,.331,.013,.051,.014)
      blades.box(light,0,0,0,.048,.013,.318,.015)
      p.rod(light,[.073*s,-.044,.069],[.11*s,-.201,.111],.024)
      p.rod(caution,[.11*s,-.201,.111],[.038*s,-.26,.265],.029)
    }
    p.rod(steel,[0,-.253,.242],[0,-.326,.32],.052)
    p.rod(blue,[0,-.326,.32],[0,-.389,.397],.033,8,.017)
  })
}
export function crossBadge(){
  return build('Medical signal',root=>{
    const p=part(root)
    p.box(0x0a5446,0,0,0,.518,.518,.039,.081)
    p.box(lamp,0,0,.035,.389,.116,.023,.016)
    p.box(lamp,0,0,.036,.116,.389,.023,.016)
  })
}
