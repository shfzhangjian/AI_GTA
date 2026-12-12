// North Loop. A central engine crossing, staggered carriage gaps and a pair of
// outer service yards. The same footprints drive navigation and rendering.
const lines=[-16,-8,0,8,16]
const sides=[-1,1]
export function railMap(arena){
  return arena(5,'北环车场',74,62,[4,-9,-29,20,12,32],(pair,add)=>{
    pair('engine',0,11.9,3.42,14,4.12)
    pair('wagon',8,-5.5,3.28,12.6,3.98)
    pair('tanker',8,14,3.24,12.4,3.85)
    pair('tanker',16,-1,3.24,13.6,3.85,2)
    pair('wagon',16,-16.6,3.28,11.6,3.98,2)
    pair('shed',28,10,12,15,7.35)
    pair('dispatch',26,-12,7.8,8,8.45)
    pair('locker',-4,13.2,1.9,3.5,2.3)
    pair('locker',12,8.7,2.05,3.25,2.15)
    pair('locker',31,-2.8,3.5,2.15,2.45)
    pair('locker',-22,20.7,4.2,2.1,2.35)
    pair('barrier',-4,-4.9,3.9,1.08,1.25)
    pair('barrier',12,-20.8,3.8,1.08,1.34)
    pair('barrier',4.4,-21.9,4.6,1.08,1.38)
    pair('barrier',20,5.8,3.45,1.08,1.32)
    pair('barrier',34.2,-18.6,5.5,1.08,1.4)
    pair('barrier',27,-.5,4.8,1.08,1.35)
    pair('crate',21.1,-17.1,2,2,2.05)
    pair('crate',21,12.4,2,2,2.22)
    pair('crate',28.4,18.6,2.2,2.2,1.42)
    pair('crate',-11.1,1.9,2,2,1.34)
  })
}

export function railArt(ctx){
  const {T,W,D,box,panel,add,spar,metal,solid,far,emit,iron,coal,white,gold,range,tube,crate,barrier}=ctx
  const pi=Math.PI, amber=0xffad1c, rust=0xa9492d, red=0xe54928, steel=0x819097,
    black=0x172129, glass=0x233e50, teal=0x23787e, pale=0xdce2db, mint=0x65f7c9
  const roll=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),pi/2)
  const along=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pi/2)
  const wheel=new T.CylinderGeometry(.5,.5,1,12)
  const cyl=(x,y,z,w,h,d,c,m=metal,r=null,geo=wheel)=>add(geo,x,y,z,w,h,d,c,m,r)
  // One transparent atlas for large wayfinding, car numbers and tiny data plates.
  const sheet=document.createElement('canvas')
  sheet.width=1024;sheet.height=1024
  const g=sheet.getContext('2d')
  const text=['北 环 车 场','NORTH LOOP','NL  052','NL  084','调 度 室','整 备 库','01  /  A','02  /  B',
    '北 环 货 运','YARD  05','NC  16-72','NC  38-09','DIESEL  72','N • L','KEEP  CLEAR','检 修 线']
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'
  text.forEach((s,i)=>{
    g.font='900 102px Arial, sans-serif'
    g.fillText(s,i%2*512+256,Math.floor(i/2)*128+68,488)
  })
  const texture=new T.CanvasTexture(sheet)
  texture.anisotropy=4;texture.colorSpace=T.SRGBColorSpace
  const type=new T.MeshLambertMaterial({map:texture,alphaTest:.4,vertexColors:true})
  const label=(x,y,z,w,h,a,i,c=white)=>panel(x,y,z,w,h,a,c,type,[i%2*.5,.875-Math.floor(i/2)*.125,.5,.125])
  function face(x,z,angle) {
    const cs=Math.cos(angle),sn=Math.sin(angle)
    return {
      b:(u,y,t,w,h,d,c,m=metal)=>box(x+u*cs+t*sn,y,z-u*sn+t*cs,w,h,d,c,m,angle),
      l:(u,y,t,w,h,i,c=white)=>label(x+u*cs+t*sn,y,z-u*sn+t*cs,w,h,angle,i,c)
    }
  }
  function chassis({x,z,w,d,kind}){
    box(x,.6,z,1.79,.84,d-.72,black,metal)
    box(x,1.03,z,w,.24,d-.18,coal,metal)
    for(const s of sides){
      for(const end of sides){
        const mid=z+end*(d/2-1.95)
        for(const offset of [-.68,.68]){
          const j=mid+offset
          cyl(x+1.18*s,.52,j,.93,.24,.93,black,solid,roll)
          cyl(x+1.32*s,.52,j,.69,.07,.69,iron,metal,roll)
          cyl(x+1.39*s,.52,j,.29,.16,.29,steel,metal,roll)
        }
        box(x+s*1.39,.79,mid,.15,.24,2.25,coal,metal)
        box(x+s*1.39,.56,mid,.19,.22,.76,iron,metal)
        box(x+s*1.46,1.04,mid,.32,.13,.24,amber,solid)
        box(x+s*.97,.94,z+end*(d/2-.08),.48,.26,.22,black,metal)
      }
      box(x+s*1.35,.66,z,.28,.53,d*.38,iron,metal)
      box(x+s*1.44,.64,z,.11,.38,d*.33,black,metal)
      box(x,1,z+s*(d/2-.03),.64,.31,.18,iron,metal)
      box(x+s*(w/2-.022),1.14,z,.045,.085,d-.24,kind==='engine'?white:gold,solid)
    }
  }
  function engine(o){
    chassis(o)
    const {x,z,w,d}=o,f=d/2
    // High two-pane cabs at both ends, recessed ribbed middle and roof coolers.
    box(x,2.45,z,w-.28,2.56,d-.37,red,metal)
    box(x,3.7,z,w-.38,.39,d-.6,coal,metal)
    for(const k of sides){
      const front=f*k
      box(x,2.42,z+front-1.45*k,w-.09,2.6,2.6,red,metal)
      box(x,3.78,z+front-1.5*k,w+.07,.22,2.98,iron,metal)
      box(x,3.93,z+front-1.55*k,w-.55,.16,2.48,coal,metal)
      const {b,l}=face(x,z,k>0?0:pi)
      b(0,.58,f-.27,2.62,.54,.18,coal)
      b(0,.35,f-.22,2.93,.12,.3,iron)
      for(let n=-4;n<=4;n++)b(n*.27,.6,f-.15,.085,.36,.09,n%2?iron:black)
      b(0,.85,f-.15,.46,.39,.52,steel)
      b(0,.85,f+.11,.32,.23,.047,black)
      b(0,2.86,f-.13,3.16,1.25,.14,black)
      for(const j of sides){
        b(j*.742,2.85,f-.045,1.39,.94,.075,glass,solid)
        b(j*.742,3.18,f,1.36,.21,.018,0x476678,solid)
        spar([x+j*.25,2.39,z+k*(f+.02)],[x+j*1.14,2.78,z+k*(f+.02)],.036,black,solid)
        b(j*1.18,1.62,f-.109,.66,.52,.15,coal)
        for(const u of [.99,1.33])cyl(x+j*u,1.63,z+k*(f-.016),.24,.088,.24,0xffdf91,emit,along)
        spar([x+j*1.6,2.14,z+k*(f-.047)],[x,1.67,z+k*(f-.047)],.09,white,metal,.19)
        b(j*1.3,1.26,f-.079,.37,.084,.1,white)
      }
      b(0,1.94,f-.012,1.24,.33,.071,black)
      l(0,1.94,f+.03,1.16,.29,2+o.style)
      b(0,3.68,f-.07,.9,.26,.1,black)
      b(0,3.68,f-.002,.73,.14,.055,0xffecbb,emit)
      const side=face(x,z,k*pi/2)
      for(const j of sides){
        const p=j*(f-1.48)
        side.b(p,2.87,w/2-.034,2.18,1.02,.08,black)
        for(const u of [-.51,.51])side.b(p+u,2.86,w/2+.012,.94,.83,.04,glass,solid)
        side.b(p,2.01,w/2-.029,2.63,.24,.074,white)
        side.l(p,1.59,w/2+.017,1.53,.37,2+o.style)
        side.b(j*3.62,2.41,w/2-.097,1.05,2.32,.117,rust)
        side.b(j*3.62,2.88,w/2-.025,.77,.89,.066,black)
        side.b(j*3.16,2.15,w/2-.01,.044,1.67,.046,white)
      }
      side.b(0,2.95,w/2-.099,5.85,.96,.17,black)
      for(let i=0;i<7;i++)side.b(0,2.54+i*.135,w/2+.01,5.72,.05,.08,iron)
      for(const j of [-2.86,-.97,.97,2.86])side.b(j,2.96,w/2+.04,.094,1,.044,coal)
      side.b(0,1.98,w/2-.098,5.99,.94,.1,white)
      side.l(0,1.98,w/2-.027,3.85,.73,1,red)
      cyl(x,4,z+k*1.68,2.1,.21,2.1,iron,metal)
      cyl(x,4.11,z+k*1.68,1.9,.035,1.9,black,solid)
    }
  }
  function freight(o){
    chassis(o)
    const {x,z,w,d,h,style}=o
    const paint=[rust,teal,0x8d4834,0x305987][style]
    box(x,2.48,z,w-.12,2.65,d-.1,paint,metal)
    box(x,h-.15,z,w,.24,d,iron,metal)
    box(x,h-.035,z,w-.64,.13,d-.34,steel,metal)
    for(const s of sides){
      const side=face(x,z,s*pi/2), end=face(x,z,s>0?0:pi), f=w/2
      for(let i=0;i<6;i++){
        end.b(0,1.46+i*.38,d/2-.037,w-.25,.087,.1,paint)
        for(const k of sides)side.b(k*(2+i*(d/2-2.15)/5),2.48,f-.035,.137,2.64,.14,paint)
      }
      side.b(0,2.44,f-.045,3.8,2.57,.14,coal)
      side.b(0,2.44,f+.025,3.66,2.42,.09,paint)
      side.b(0,2.53,f+.077,3.63,.81,.037,white)
      side.l(0,2.53,f+.099,3.13,.66,8,coal)
      side.l(-2.48,2.94,f+.014,.76,.33,10+style%2)
      side.b(0,3.79,f+.012,6.18,.105,.094,iron)
      for(const j of sides){
        side.b(j*1.68,2.42,f+.067,.083,2.38,.08,black)
        side.b(j*1.68,1.92,f+.12,.19,.135,.055,gold)
        end.b(j*1.33,2.48,d/2,.13,2.6,.14,iron)
      }
      end.b(0,2.47,d/2+.027,1.99,.59,.05,coal)
      end.l(0,2.47,d/2+.066,1.87,.47,10+style%2)
    }
  }
  function tank(o){
    chassis(o)
    const {x,z,d,style}=o, y=2.43,c=style<2?0xe5dec4:0x45757a
    cyl(x,y,z,2.81,d-.83,2.81,c,metal,along,tube)
    for(const s of sides){
      for(const offset of [d/2-1.27,d/2-2.11,1.7]){
        cyl(x,y,z+s*offset,2.86,offset===1.7?.5:.135,2.86,offset===1.7?rust:iron,metal,along,tube)
      }
      cyl(x,y,z+s*(d/2-.44),2.5,.32,2.5,c,metal,along,tube)
      cyl(x,y,z+s*(d/2-.26),1.98,.074,1.98,iron,metal,along,tube)
      const f=face(x,z,s>0?0:pi)
      f.b(0,y,d/2-.21,1.73,.52,.085,amber)
      f.l(0,y,d/2-.158,1.58,.38,10+style%2,coal)
      const side=face(x,z,s*pi/2)
      side.b(0,y,1.405,2.57,.78,.106,coal)
      side.l(0,y,1.465,2.3,.59,8,white)
      for(const j of sides)side.b(2.77+j*.283,2.45,1.49,.053,2.58,.064,gold)
      for(let i=0;i<8;i++)side.b(2.77,1.31+i*.33,1.51,.621,.054,.047,gold)
    }
    box(x,3.85,z,1.18,.08,7.55,iron,metal)
    cyl(x,3.97,z,.84,.21,.84,coal,metal)
  }
  function structure(o){
    const {x,z,w,h,d,style}=o, tower=o.kind==='dispatch', c=tower?teal:rust
    box(x,h/2,z,w-.095,h,d-.095,tower?pale:0xb6b1a4,metal)
    box(x,1.82,z,w,3.64,d,c,metal)
    box(x,.35,z,w+.025,.7,d+.025,iron,metal)
    box(x,h-.18,z,w+.5,.36,d+.5,coal,metal)
    box(x,h-.72,z,w+.06,.32,d+.06,c,metal)
    const upper=tower?h-1.99:h-1.89
    for(let i=0;i<4;i++){
      const {b,l}=face(x,z,i*pi/2), a=i%2?d:w, f=(i%2?w:d)/2
      const n=Math.floor(a/1.38), pitch=(a-.5)/n
      b(0,upper,f-.013,a-.25,1.73,.195,coal)
      for(let j=0;j<n;j++){
        const p=(j-(n-1)*.5)*pitch
        b(p,upper,f+.092,pitch-.07,1.56,.04,j%4===1?0x37556a:glass,solid)
        b(p,upper+.45,f+.116,pitch-.07,.31,.017,0x587583,solid)
        if(!tower)b(p,upper-.22,f+.146,pitch,.04,.03,iron)
      }
      b(0,upper-.92,f+.1,a+.42,.16,.34,iron)
      for(const s of sides)b(s*(a*.5-.14),h/2,f,.26,h,.175,steel)
      if(!tower){
        for(const s of sides){
          const u=a*.242*s, span=a*.388
          b(u,1.87,f+.038,span,3.74,.13,black)
          b(u,1.74,f+.113,span-.34,3.47,.084,iron)
          for(let j=0;j<10;j++)b(u,.21+j*.34,f+.173,span-.38,.052,.053,coal)
          b(u,3.79,f+.24,span+.28,.18,.73,coal)
          b(u,3.56,f+.192,1.61,.13,.16,0xffedbd,emit)
          b(u,1.79,f+.205,2.4,.68,.066,amber)
          l(u,1.8,f+.253,2.08,.57,s>0?6:7,black)
        }
      }else{
        b(0,4.55,f,5.92,1.32,.11,teal)
        l(0,4.55,f+.075,4.92,1.18,i%2?4:9)
        b(-1.59,1.55,f+.022,1.68,3.06,.15,coal)
        b(-1.59,2.08,f+.11,1.35,.85,.052,glass,solid)
        b(1.43,2.16,f+.022,2.65,1.53,.149,black)
        for(let j=0;j<7;j++)b(1.43,1.54+j*.2,f+.126,2.54,.073,.076,iron)
      }
    }
    if(tower){
      box(x,h+.55,z,3.55,1.12,2.86,steel,metal)
      box(x,h+2.26,z,.11,4.56,.11,coal,metal)
      for(let j=0;j<4;j++)box(x,h+2.9+j*.4,z,2.37-j*.45,.073,.086,white,solid)
      box(x,h+4.62,z,.24,.24,.24,0xff4731,emit)
    }else{
      for(const s of sides){
        box(x+s*2.78,h+.5,z,2.34,.98,d-.95,iron,metal)
        box(x+s*2.78,h+1.02,z,2.68,.14,d-.55,coal,metal)
      }
      box(x,h+1.98,z,8.2,1.75,.23,black,metal)
      for(const s of sides)label(x,h+1.98,z+s*.147,6.8,1.49,s>0?0:pi,5,white)
    }
  }
  function cabinet({x,z,w,d,h,style}){
    const c=style?0x53746c:0x65727b
    box(x,h/2,z,w-.04,h,d-.04,c,metal)
    box(x,.19,z,w,.38,d,coal,metal)
    box(x,h-.1,z,w+.09,.19,d+.09,iron,metal)
    for(let i=0;i<4;i++){
      const {b,l}=face(x,z,i*pi/2),a=i%2?d:w,f=(i%2?w:d)/2
      b(0,1.18,f,a-.24,1.45,.06,coal)
      for(let j=0;j<6;j++)b(0,.64+j*.11,f+.044,a-.44,.052,.069,iron)
      b(0,1.56,f+.05,a-.37,.43,.071,amber)
      l(0,1.56,f+.096,Math.min(1.72,a-.55),.32,14,black)
    }
  }
  function obstacle(o,index){
    if(o.kind==='engine')engine(o)
    else if(o.kind==='tanker')tank(o)
    else if(o.kind==='wagon')freight(o)
    else if(o.kind==='shed'||o.kind==='dispatch')structure(o)
    else if(o.kind==='locker')cabinet(o)
    else if(o.kind==='barrier')barrier(o)
    else crate(o)
  }
  function scenery(){
    for(const x of lines){
      for(let z=-D/2+.2;z<D/2;z+=.78)box(x,.023,z,2.84,.048,.27,range(0,1)>.5?0x6b5849:0x554e46,far)
      for(const s of sides){
        box(x+s*.88,.079,0,.158,.09,D,0x634d40,metal)
        box(x+s*.88,.133,0,.109,.023,D,0xb3b8b8,solid)
      }
    }
    // Trussed overhead signal bridges stand outside the traversable rectangle.
    for(const z of [-20,0,20]){
      const paint=z===0?amber:iron
      for(const s of sides){
        const x=s*(W/2+.9)
        box(x,4.92,z,.49,9.84,1.36,paint,metal)
        spar([x,5.7,z],[x-s*4,8.14,z],.28,paint,metal)
        for(const y of [8.16,9.44])box(0,y,z+s*.49,W+2.52,.22,.245,paint,metal)
        for(let j=0;j<38;j++)spar([-38+j*2,8.21+(j%2)*1.19,z+s*.49],[-36+j*2,9.4-(j%2)*1.19,z+s*.49],.105,paint,metal)
      }
      for(const x of lines){
        box(x,7.83,z,.16,.77,1.13,coal,metal)
        box(x,6.82,z,.64,1.53,.42,black,metal)
        for(const s of sides)for(let j=0;j<2;j++){
          const on=j===((x+16)/8+z/20+1)%2
          cyl(x,7.13-j*.63,z+s*.238,.38,.13,.38,on?(j?mint:0xff4126):iron,on?emit:metal,along)
        }
      }
      if(!z){
        box(0,9.17,0,11.82,2.37,1.29,coal,metal)
        for(const s of sides)label(0,9.17,s*.662,9.94,2.05,s>0?0:pi,0,white)
      }
    }
    for(const x of lines)box(x,7.64,0,.029,.029,D+23,coal,far)
    for(const s of sides){
      const z=s*(D/2+.42),x=s*(W/2+.34)
      box(0,2.35,z,W+1,.83+3.87,.84,0x92989a,metal)
      box(0,4.69,z,W+1,.28,1,coal,metal)
      box(x,2,0,.68,4,D,0x879195,metal)
      box(x,4,0,.78,.19,D,coal,metal)
      for(const j of lines){
        box(j,3.05,z,5.88,6.1,.88,iron,metal)
        box(j,2.49,z-s*.055,4.82,4.99,.82,black,metal)
        for(let a=0;a<10;a++)box(j,.25+a*.47,z-s*.079,4.71,.13,.819,coal,metal)
        label(j,5.55,z-s*.46,3.22,.76,s>0?pi:0,j===0?9:15)
      }
      for(let j=-30;j<=30;j+=5)box(x,1.97,j,.84,4.02,.34,iron,metal)
      // Low industrial terraces, striped stacks and grain silos in the distance.
      for(let j=-4;j<=4;j++){
        const h=range(9,19), p=j*14, q=s*range(48,59)
        box(p,h/2,q,13,h,13,0x6d797f,far)
        box(q,h/2,p,13,h,13,0x889093,far)
        for(let k=0;k<3;k++){
          box(p,h-1.5-k*2.8,q,12.54,1.28,13.1,glass,far)
          box(q,h-1.5-k*2.8,p,13.1,1.28,12.54,glass,far)
        }
        box(p,h+1,q,7.32,2,8.7,iron,far)
        if(j%3===0){
          const height=range(23,34)
          cyl(p,height/2,q,2.26,height,2.26,pale,far)
          for(let k=0;k<3;k++)cyl(p,height-k*4-1,q,2.31,2,2.31,rust,far)
          cyl(p,height+.17,q,2.6,.34,2.6,coal,far)
        }
      }
      for(let j=-2;j<=2;j++){
        const h=17+j*.4, t=s*42,k=s*20+j*4.91
        cyl(t,h*.5,k,4.8,h,4.8,white,far)
        cyl(t,h-2.54,k,4.86,.87,4.86,teal,far)
        cyl(t,h,k,5.06,.41,5.06,iron,far)
      }
    }
    wheel.dispose()
  }
  return {obstacle,scenery}
}
