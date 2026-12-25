import * as T from 'three'
import {BLOCK} from './city.js'
import {groundHeight,coastDistance} from './islands.js'
import {shopAtlas,storefront,openFloor,utilities} from './city-frontage.js'
import {streetBattle,addObstacles} from './city-damage.js'

// Detailed fenestration, pavement and asphalt are evaluated on the face,
// so the number of windows does not change mesh or draw-call counts.
const surfaceGLSL=/* glsl */`
varying vec4 citySurface;
varying vec4 burn;
float tileNoise(vec2 q){
  vec3 p=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float charNoise(vec2 q){
  vec2 i=floor(q),t=fract(q);
  t=t*t*(3.-2.*t);
  return mix(mix(tileNoise(i),tileNoise(i+vec2(1.,0.)),t.x),
             mix(tileNoise(i+vec2(0.,1.)),tileNoise(i+vec2(1.)),t.x),t.y);
}
float ink(float distanceToEdge,float pixel){
  return 1.-smoothstep(-pixel,pixel,distanceToEdge);
}
vec3 street(vec2 p,vec3 asphalt,vec2 dp){
  // p is relative to district centre. A block includes half the streets
  // on both sides so crossings meet on the same grid as the lots.
  vec2 signedRoad=mod(p+48.,96.)-48.;
  vec2 s=abs(signedRoad);
  vec2 halfWidth=mix(vec2(6.5),vec2(8.5,11.5),1.-step(48.,abs(p)));
  bool east=s.y/halfWidth.y<s.x/halfWidth.x;
  vec2 q=east?s:s.yx;
  vec2 hw=east?halfWidth:halfWidth.yx;
  float pixel=clamp(max(dp.x,dp.y)*.55,.012,.65);
  float along=q.x-hw.x;
  float edge=hw.y-q.y;
  float grit=mix(tileNoise(floor(p*12.)),.5,smoothstep(.025,.11,pixel));
  vec3 road=asphalt*(.94+.10*tileNoise(floor(p*.25))+.25*(grit-.5));
  road*=1.-.16*ink(edge-.49,pixel);
  float dash=ink(abs(fract(q.x/6.4)-.5)*6.4-1.44,pixel);
  float lane=ink(abs(mod(q.y+1.52,3.04)-1.52)-.094,pixel);
  float doubleYellow=ink(abs(q.y-.18)-.081,pixel);
  float arrow=ink(max(abs(along-12.)-1.7,abs(q.y-1.54)-.094),pixel);
  float signArrow=(east?1.:-1.)*sign(signedRoad.x*signedRoad.y);
  float tip=(along-12.)*signArrow;
  arrow=max(arrow,ink(max(abs(tip-1.18)-.58,abs(q.y-1.54)-.49*(1.76-tip)),pixel));
  float stripes=ink(abs(fract(q.y/.98)-.5)*.98-.282,pixel);
  float crosswalk=ink(abs(along-3.)-1.56,pixel)*stripes;
  float divider=ink(abs(edge-.52)-.11,pixel);
  float white=max(divider,max(lane*dash*step(.91,q.y)*step(1.5,edge),arrow));
  white=white*smoothstep(5.,5.3,along)+crosswalk+ink(abs(along-5.6)-.16,pixel);
  vec3 paint=mix(vec3(.84,.83,.74),vec3(.95,.61,.12),step(.74,edge)*step(q.y,.75)*step(6.,along));
  float strength=max(white,doubleYellow*step(6.,along))*(.68+.21*grit);
  return mix(road,paint,min(1.,strength)*(1.-smoothstep(.27,.68,pixel)));
}
vec3 wall(vec2 p,float style,float seed,vec3 tint,vec2 dp){
  bool glass=style<1.5;
  bool heritage=style>2.1&&style<2.5;
  bool brick=style>1.6&&style<1.9;
  bool depot=style>2.5;
  vec2 pitch=vec2(glass?1.86:depot?2.1:3.13,2.55);
  vec2 uv=p/pitch;
  vec2 c=abs(fract(uv)-.5);
  vec2 footprint=dp/pitch;
  float density=max(footprint.x,footprint.y);
  float soft=clamp(density*.55,.008,.46);
  float fade=smoothstep(.28,.86,density);
  float panel=tileNoise(floor(uv)+seed);
  vec2 margin=glass?vec2(.458,.377):depot?vec2(.449,.23):vec2(.318,.306);
  if(heritage)margin=vec2(.22,.36);
  float pane=max(c.x-margin.x,c.y-margin.y);
  float window=ink(pane,soft);
  float mullion=ink(.478-c.x,soft);
  float reveal=ink(.421-c.y,soft);
  float frame=max(mullion,reveal);
  float stop=1.-smoothstep(.24,.46,soft);
  vec3 glassTint=mix(vec3(.029,.089,.142),vec3(.23,.38,.46),panel*.61+min(.42,p.y*.01));
  glassTint*=.76+.28*fract(uv.y);
  glassTint=mix(glassTint,vec3(1.,.67,.32),step(.96,panel)*.86);
  vec3 finish=tint*mix(1.,.80,frame*stop);
  if(depot){
    finish*=.94+.06*cos(p.x*10.)*stop;
    window*=step(2.52,p.y);
  }
  if(!glass&&!depot){
    glassTint*=.60+.4*smoothstep(-soft,soft,c.x);
    float sash=ink(c.x-.017,soft);
    if(heritage){
      finish=mix(finish,vec3(.95,.84,.65),ink(pane-.049,soft)*stop);
      sash=max(sash,ink(abs(fract(uv.y)-.61)-.018,soft));
    }
    glassTint=mix(glassTint,tint,sash*stop);
    if(brick){
      vec2 course=p*vec2(3.6,9.);
      course.x+=floor(course.y)*.5;
      vec2 grout=abs(fract(course)-.5);
      float joint=ink(.463-max(grout.x,grout.y),soft*4.);
      finish+=vec3(.087,.087,.069)*joint*(1.-smoothstep(.025,.15,dp.y));
    }
  }
  vec3 facade=mix(finish,glassTint,mix(glass?.63:depot?.18:.39,window,stop));
  vec3 average=mix(tint*.97,vec3(.098,.17,.23),glass?.63:depot?.18:.39);
  return mix(facade,average,fade);
}
vec3 cityPaint(vec4 data,vec3 tint){
  vec2 p=data.xy;
  vec2 dp=fwidth(p);
  float style=data.z;
  if(style<.5)return tint;
  if(style>13.5&&style<14.5){
    vec2 q=p*1.32;
    float dist=max(abs(fract(q.x)-.5),abs(fract(q.y)-.5));
    float px=max(dp.x,dp.y);
    float seam=smoothstep(.485-min(.14,px*.52),.499,dist)*(1.-smoothstep(.09,.53,px));
    float finish=.96+.066*tileNoise(floor(q))+.12*(charNoise(p*2.9)-.5);
    return tint*finish*(1.-.41*seam);
  }
  if(style>11.5){
    float pixel=max(dp.x,dp.y);
    float chips=mix(tileNoise(floor(p*185.)),.5,smoothstep(.002,.008,pixel));
    float fine=mix(charNoise(p*76.),.5,smoothstep(.005,.021,pixel));
    return tint*(.71+.22*chips+.17*fine+.16*charNoise(p*6.));
  }
  if(style<3.5)return wall(p,style,data.w,tint,dp);
  if(style>5.5&&style<6.5)return street(p,tint,dp);
  vec2 cell=style<4.5?vec2(2.5):style<5.5?vec2(1.8):style>7.5?vec2(.82,1.38):vec2(4.5);
  vec2 q=p/cell;
  vec2 line=abs(fract(q)-.5);
  float pixel=max(dp.x,dp.y);
  float mortar=ink(.481-max(line.x,line.y),min(.22,.01+pixel*.27));
  float grain=tileNoise(floor(p*18.))-.5;
  float slab=tileNoise(floor(q));
  vec3 base=tint*(.91+.135*slab+.17*grain*(1.-smoothstep(.04,.4,pixel)));
  if(style>8.5&&style<9.5){
    vec2 rib=abs(fract(p*vec2(3.,2.))-.5);
    return base*(1.-.2*smoothstep(.32,.48,max(rib.x,rib.y))*(1.-smoothstep(.08,.3,pixel)));
  }
  if(style>10.5){
    vec2 lane=abs(p);
    float debris=tileNoise(floor(3.*p));
    float tread=1.-smoothstep(.07,.23+min(pixel,.23),abs(abs(lane.x-1.75)-.76));
    float fine=1.-smoothstep(.092,.49,pixel);
    float weather=.92+.031*slab+(.55*grain+.115*debris)*fine-.17*tread;
    vec3 road=tint*weather;
    if(data.w>.5){
      float dune=p.y+.48*sin(2.8*p.x)+.35*debris;
      if(dune<.01)discard;
      road=mix(vec3(.58,.41,.21)*(.85+.18*debris),road,smoothstep(.03,3.2,dune));
    }
    return road;
  }
  if(style>9.5){
    float marking=ink(abs(fract(p.x/2.4)-.5)*2.4-.055,clamp(pixel*.55,.014,.2));
    return mix(tint,vec3(.81,.8,.71),marking*(1.-smoothstep(.24,.51,pixel)));
  }
  if(style>6.5&&style<7.5)return tint*(.97+.1*sin(q.y*3.)+.074*grain);
  vec3 edge=style>7.5?vec3(.46,.58,.62):tint*.59;
  return mix(base,edge,mortar*(1.-smoothstep(.06,.48,pixel)));
}
`

function material(atlas){
  const m=new T.MeshLambertMaterial({vertexColors:true})
  m.customProgramCacheKey=()=> 'vanguard-city-damage'+!!atlas
  m.onBeforeCompile=s=>{
    if(atlas)s.uniforms.signs={value:atlas}
    s.vertexShader='attribute vec4 surface; attribute float damage; varying vec4 citySurface; varying vec4 burn;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n citySurface=surface; burn=vec4(position,damage);')
    s.fragmentShader=surfaceGLSL+(atlas?'uniform sampler2D signs;\n':'')+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
       diffuseColor.rgb=cityPaint(citySurface,diffuseColor.rgb);
       if(abs(citySurface.z-13.)<.1)totalEmissiveRadiance+=vec3(1.,.89,.64);
       if(abs(citySurface.z-14.)<.1||abs(citySurface.z-12.5)<.1){
         vec2 lamp=vec2(burn.x+.05,burn.z-clamp(floor(burn.z*.25+.5),-1.,1.)*4.);
         float glow=exp(-dot(lamp,lamp)*.17);
         totalEmissiveRadiance+=vec3(1.,.82,.54)*glow*diffuseColor.rgb*.46;
         diffuseColor.rgb*=.87+.14*glow;
         if(citySurface.z>13.5){
           float edge=abs(abs(burn.x)-2.15);
           diffuseColor.rgb*=.76+.24*smoothstep(.08,.72,edge);
           vec2 size=max(abs(lamp)-vec2(.76,.42),vec2(0.));
           totalEmissiveRadiance+=vec3(.14,.12,.093)*exp(-dot(size,size)*2.9);
         }
       }
       ${atlas?'if(citySurface.z>14.){diffuseColor.rgb=texture2D(signs,citySurface.xy).rgb;totalEmissiveRadiance+=diffuseColor.rgb*.48;}':''}
       if(burn.w>.001){
         vec2 b=vec2(burn.x+.74*burn.z,.93*burn.y+.74*burn.z-.26*burn.x);
         float coarse=charNoise(b*.29),grain=charNoise(b*4.16);
         float chipped=charNoise(b*.91+vec2(grain,.25*coarse));
         float scar=.53*coarse+.29*chipped+.18*grain+burn.w*.79;
         float soot=smoothstep(.52,.94,scar);
         float spall=smoothstep(.95,1.29,scar);
         float fissure=1.-smoothstep(.004,.03,abs(chipped-.39));
         vec3 ash=vec3(.038,.032,.031)*(.6+.83*grain);
         diffuseColor.rgb=mix(diffuseColor.rgb,ash,.94*soot)*(1.-.87*fissure*soot);
         totalEmissiveRadiance=totalEmissiveRadiance*(1.-soot)+vec3(1.,.12,.017)*fissure*spall*.79;
       }`)
  }
  return m
}

const colors=new Map()
function rgb(hex){
  if(!colors.has(hex)){
    const c=new T.Color(hex)
    colors.set(hex,[Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255)])
  }
  return colors.get(hex)
}

// Split by neighbourhood for shadow-map and frustum culling. Positions
// remain in world coordinates so the road marks join without seams.
export class Batch {
  pos=[]; tint=[]; surface=[]; index=[]
  face(points,col,style=0,seed=0,w=0,h=0){
    const base=this.pos.length/3,[r,g,b]=rgb(col)
    for(let i=0;i<points.length;i++){
      const [x,y,z]=points[i]
      this.pos.push(x,y,z)
      this.tint.push(r,g,b)
      if(style===12||style===12.5)this.surface.push(x+.67*z,y+.45*z,style,seed)
      else if(style>3)this.surface.push(x-w,z-h,style,seed)
      else this.surface.push(i<2?0:w,i===1||i===2?h:0,style,seed)
      if(i>=2)this.index.push(base,base+i-1,base+i)
    }
  }
  plate(x,z,w,d,y,c,style=0,ox=0,oz=0){
    w/=2;d/=2
    this.face([[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d]],c,style,0,ox,oz)
  }
  box(x,y,z,w,h,d,col,cut=0,wall=0,roof=0,seed=0){
    const l=x-w*.5,r=x+w*.5,b=z-d*.5,f=z+d*.5,k=cut
    const corners=k?[[l+k,b],[r-k,b],[r,b+k],[r,f-k],[r-k,f],[l+k,f],[l,f-k],[l,b+k]]:
      [[l,b],[r,b],[r,f],[l,f]]
    const cap=[]
    for(let i=0;i<corners.length;i++){
      const [ax,az]=corners[i],[bx,bz]=corners[(i+1)%corners.length]
      const span=Math.hypot(bx-ax,bz-az)
      this.face([[ax,y,az],[ax,y+h,az],[bx,y+h,bz],[bx,y,bz]],col,wall,seed+i*17,span,h)
      cap.push([ax,y+h,az])
    }
    if(y>1)this.face(cap.map(([px,,pz])=>[px,y,pz]),col)
    this.face(cap.reverse(),col,roof)
  }
  place(from,x,y,z,yaw){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    for(let i=from;i<this.pos.length;i+=3){
      const u=this.pos[i],v=this.pos[i+2]
      this.pos[i]=x+c*u+s*v
      this.pos[i+1]+=y
      this.pos[i+2]=z-s*u+c*v
    }
  }
  flush(group,mat,shadow){
    if(!this.index.length)return
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geo.setAttribute('color',new T.Uint8BufferAttribute(this.tint,3,true))
    geo.setAttribute('surface',new T.Float32BufferAttribute(this.surface,4))
    geo.setAttribute('damage',new T.BufferAttribute(new Float32Array(this.pos.length/3),1))
    geo.setIndex(this.index)
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    const m=new T.Mesh(geo,mat)
    m.castShadow=shadow
    m.receiveShadow=true
    m.name=shadow?'City blocks':'Streets and pavements'
    group.add(m)
    this.pos=this.tint=this.surface=this.index=null
    return m
  }
}

const sides=[-1,1]
const walls=[0xdcd7bb,0xb8bbb4,0xd6c4ac,0xe5d6bc,0x99aab4,0xc4cac9]
const accents=[0x16839a,0xb55539,0xeb9839,0x39749a,0x8e6345]
const white=0xe7e8da,dark=0x465360
function building(m,b){
  const {x,z,w,d,h,type,crown,seed}=b
  if(type==='heritage')return heritage(m,b)
  if(type==='clock')return tower(m,b)
  if(type==='fountain')return fountain(m,b)
  const office=type==='office',depot=type==='depot',panel=type==='panel',brick=type==='brick'
  const stone=walls[seed%walls.length],band=accents[seed%accents.length]
  const trim=office?0x79909a:depot?0x98a2a8:brick?0xa35039:stone,clip=panel||brick?.45:Math.min(w,d)*.16
  m.box(x,0,z,w+.6,.52,d+.6,0x7d817c,clip)
  m.box(x,.52,z,w,2.4,d,0x587481,clip,1,0,seed)
  m.box(x,2.92,z,w+.54,.36,d+.54,office?white:band,clip)
  const style=office?1:depot?3:brick?1.75:2
  if(b.bid)openFloor(m,b,clip,trim,style)
  else m.box(x,3.28,z,w,h-3.28,d,trim,clip,style,0,seed)
  // Stair cores and projecting service bays give each frontage a deep reveal.
  const side=seed%2?-1:1
  const base=b.bid?6.65:.44
  m.box(x+side*(w*.5-.61),base,z,2.52,h+.36-base,4.7,office?stone:0xa2a59d,.2)
  m.box(x+side*(w*.5+.71),b.bid?base:2.55,z,.18,h-.74-(b.bid?base:2.55),1.15,band)
  m.box(x,h,z,w+.34,.54,d+.34,office?white:0xb1ada2,clip)
  m.box(x,h+.54,z,w-.6,.08,d-.6,depot?0x839aa3:0x939698,clip-.3,0,4)
  m.box(x,h+.61,z,5.2,1.86,3.65,trim,.22)
  m.box(x,h+2.47,z,5.47,.21,3.89,0x626f7a,.18)
  // Awnings, sun shades, freight doors and roof-top plant.
  m.box(x,2.46,z+side*(d*.5+.53),w*.58,.49,1.43,band)
  if(depot){
    m.box(x,.18,z+side*(d*.5+.03),6.8,2.34,.14,dark)
    for(const s of sides)m.box(x+s*4,h+.64,z,2.4,.34,d-4,0x668598,.12,0,8)
  }else{
    if(panel||brick){
      m.box(x,2.23,z,w+.87,.85,d+.87,brick?white:0x8d4937,.35)
      for(let y=3.28;y<h-1;y+=5.1)m.box(x,y,z,w+.67,.18,d+.67,white,.36)
      for(const sign of sides){
        m.box(x+sign*w*.32,3.1,z+d*.5,.89,h-2.3,.58,white,.1)
        m.box(x+sign*w*.26,h+.7,z-6,2.5,1.28,1.63,0x7e8585,.14)
      }
    }
    if(office){
      for(const s of sides)m.box(x+s*w*.27,2.8,z-side*d*.5,.59,h-2.75,.48,white)
      m.box(x,h*.64,z,w+.44,.42,d+.44,white,clip)
    }
    if(seed%3===0)for(const s of sides)m.box(x,h+.69,z+5*s,w-9,.32,4.61,0x3a556b,0,0,8)
    else for(const s of sides){
      m.box(x+s*4.7,h+.6,z+3.4,3.06,1.06,2.22,0xc6c8c2,.17)
      m.box(x+s*4.7,h+1.66,z+3.4,2.28,.1,1.44,dark,.48)
    }
  }
  if(crown){
    m.box(x,h+.62,z,14,6.1,13,0x3583a1,3,1)
    m.box(x,h+6.72,z,14.6,.86,13.6,white,3.2)
    m.box(x,h+7.58,z,5.5,2.2,4,0x8198a1,.34)
    m.box(x,h+9.78,z,.69,11.2,.69,white)
    m.box(x,h+20.98,z,.72,.92,.72,0xff7130)
  }
}

// A rectangular hipped roof or a tapered octagonal steeple.
function hip(m,x,y,z,w,d,h,capX,capZ,tint,octagon=false){
  const corners=octagon?[[-.4,-1],[.4,-1],[1,-.4],[1,.4],[.4,1],[-.4,1],[-1,.4],[-1,-.4]]:
    [[-1,-1],[1,-1],[1,1],[-1,1]]
  const a=corners.map(([u,v])=>[x+u*w*.5,y,z+v*d*.5])
  const b=corners.map(([u,v])=>[x+u*capX*.5,y+h,z+v*capZ*.5])
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    m.face([a[i],b[i],b[j],a[j]],tint,9)
  }
  m.face(a,tint)
  m.face(b.reverse(),tint,9)
}

function tower(m,{x,z,w,d,h,seed}){
  const brick=0xa34731,limestone=0xf4eace,metal=0x38776b,brass=0xe5ad4b
  m.box(x,0,z,w+.9,.9,d+.9,0xb4aea0,1.24)
  m.box(x,.9,z,w,10.2,d,brick,1.1,1.75,0,seed)
  m.box(x,11.1,z,w+.92,.85,d+.92,limestone,1.2)
  m.box(x,11.95,z,10.7,6.4,10.7,brick,.51,1.75,0,seed)
  m.box(x,18.35,z,12,.65,12,limestone,.83)
  m.box(x,19,z,10.7,6.4,10.7,brick,.51)
  m.box(x,h-.6,z,12.2,.6,12.2,limestone,.8)
  for(const i of sides)for(const j of sides){
    m.box(x+i*4.71,11.95,z+j*4.71,.82,13.6,.82,limestone,.1)
    m.box(x+i*6.4,.9,z+j*6.4,2.1,11.4,2.1,limestone,.16)
    hip(m,x+i*6.4,12.3,z+j*6.4,2.72,2.72,3.72,.13,.13,metal,true)
  }
  for(const sign of sides)for(const alongZ of [false,true]){
    for(const [radius,distance,color] of [[2.8,5.41,brass],[2.46,5.48,limestone]]){
      const face=[]
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,u=radius*Math.cos(a),v=radius*Math.sin(a)
        face.push(alongZ?[x+u*sign,22.19+v,z+distance*sign]:[x+distance*sign,22.19+v,z-u*sign])
      }
      m.face(face,color)
    }
    const dx=alongZ?0:sign*5.56,dz=alongZ?sign*5.56:0
    m.box(x+dx,22.15,z+dz,.2,1.93,.2,dark)
    m.box(x+dx+(alongZ?.7*sign:0),22.05,z+dz+(alongZ?0:-.7*sign),alongZ?1.5:.23,.28,alongZ?.23:1.5,dark)
  }
  hip(m,x,h,z,12.4,12.4,4.4,6.9,6.9,metal,true)
  m.box(x,h+4.4,z,6.56,2.94,6.56,limestone,1.81,2.25,0,seed)
  hip(m,x,h+7.34,z,8.24,8.24,8.45,.76,.76,metal,true)
  m.box(x,h+15.79,z,1,1,1,brass,.29)
  m.box(x,h+16.79,z,.19,3.4,.19,brass)
}

const plaster=[0xd6b875,0xc58464,0x99b9a5,0xe2ca9f,0x91abba,0xc48883,0xebcf86]
const clay=[0xb76042,0x985442,0x59717c,0xc5633b,0x836655]
function heritage(m,b){
  const {x,z,w,d,h,seed}=b
  const trim=0xffeed1,roof=clay[seed%clay.length]
  const facade=plaster[seed%plaster.length]
  m.box(x,0,z,w+.4,.56,d+.4,0x968a7b,.33)
  m.box(x,.56,z,w,2.45,d,0xa59c8b,.29,1,0,seed)
  m.box(x,3.01,z,w+.81,.27,d+.81,trim,.3)
  if(b.bid)openFloor(m,b,.32,facade,2.25)
  else m.box(x,3.28,z,w,h-3.28,d,facade,.32,2.25,0,seed)
  m.box(x,h,z,w+.93,.56,d+.93,trim,.35)
  for(const i of sides){
    for(const j of sides)m.box(x+i*(w*.5-.52),.56,z+j*(d*.5-.52),1.37,h-.56,1.37,trim,.16)
    m.box(x,2.16,z+i*(d*.5+.36),w-4,.47,1.53,accents[seed%accents.length])
    m.box(x,3.32,z+i*(d*.5+.13),w*.34,.74,1.1,trim,.13)
  }
  hip(m,x,h+.56,z,w+1.56,d+1.56,4.25,w*.61,.46,roof)
  m.box(x,h+4.81,z,w*.61+.35,.27,.64,roof)
  for(const i of sides){
    m.box(x+i*w*.22,h+2.35,z+i*3.46,1.21,2.5,1.36,facade)
    m.box(x+i*w*.22,h+4.85,z+i*3.46,1.53,.34,1.58,trim)
  }
}

function fountain(m,{x,z}){
  const stone=0xebddbc,water=0x54afbd
  m.box(x,0,z,11,.55,11,stone,3.2)
  m.box(x,.55,z,10.1,.04,10.1,water,2.96)
  m.box(x,.59,z,2.04,1.1,2.04,stone,.59)
  m.box(x,1.69,z,5.6,.33,5.6,stone,1.64)
  m.box(x,2.02,z,5,.06,5,water,1.46)
  m.box(x,2.08,z,1.51,1.37,1.51,stone,.44)
  m.box(x,3.45,z,2.2,.28,2.2,0xc29858,.64)
}

function canopy(m,x,z,h,r,seed,poplar=false){
  const tau=Math.PI*2
  const greens=[0x577e39,0x678b46,0x719849,0x417554,0x6e8744]
  const bright=[0x789d45,0x80a451,0x8dac43,0x569160,0x819b4c]
  const n=seed%greens.length
  m.box(x,0,z,.32,h*.58,.32,0x554534)
  const top=[x,h,z],base=[x,h*.28,z],belt=[],peak=[]
  for(let i=0;i<6;i++){
    const a=i*tau/6+seed
    const k=r*(.93+.14*Math.sin(seed+i*24))
    belt.push([x+k*Math.sin(a),h*.5,z+k*Math.cos(a)])
    peak.push([x+k*.81*Math.sin(a+.38),h*(poplar?.69:.81),z+k*.81*Math.cos(a+.38)])
  }
  for(let i=0;i<6;i++){
    const j=(i+1)%6
    m.face([belt[i],base,belt[j]],0x456734)
    m.face([belt[i],belt[j],peak[j],peak[i]],greens[n])
    m.face([peak[i],peak[j],top],bright[n])
  }
}

function parterre(f,m,x,z,l,w,seed,tall=false){
  f.box(x,.056,z,l,.038,w,0xaca898,.64)
  f.box(x,.094,z,l-.5,.014,w-.5,0x7b994b,.56,0,7)
  const n=Math.max(1,Math.floor(l/7.5))
  for(let i=0;i<n;i++){
    const px=x+((i+.5)/n-.5)*l
    canopy(m,px,z,(tall?9.5:5.3)+(seed+i)%3,tall?2.19:2.95,seed+i,tall)
  }
}

// Passable parking courts and shallow gardens keep the approaches to
// the central crossing free of unseen gameplay obstacles.
function court(f,m,x,z,seed,id){
  if(id===18){
    f.box(x,.042,z,26,.014,25,0x849957,2.74,0,7)
    for(const s of sides){
      f.box(x,.056,z+s*7,19,.012,7,0x6c873d,1.66,0,7)
      for(const t of sides)canopy(m,x+t*7,z+s*7,9+(seed+t)%3,3.3,seed+s+t,true)
    }
    f.plate(x,z,3,25,.071,0xcec4a2,5)
    f.plate(x,z,26,3,.079,0xcec4a2,5)
  }else if(id===19){
    for(const s of sides)parterre(f,m,x,z+s*10,18,4.6,seed+s)
    f.box(x,.056,z,12,.012,12,0x9f7251,3.52,0,5)
    f.box(x,.068,z,10,.014,10,0xf3dcae,2.92,0,5)
    f.box(x,.082,z,6,.012,6,0xad8367,1.75,0,5)
  }else{
    f.box(x,.042,z,23,.013,18,0x848886,.8)
    for(const s of sides){
      f.plate(x,z+s*5.7,21.6,4.8,.07,0x939793,10)
      f.plate(x,z+s*8.12,21.6,.1,.074,white)
      parterre(f,m,x,z+s*11,20,3.85,seed+s)
    }
  }
}

function paving(f,m,d,id){
  const {x,z,nx,nz,port}=d
  const w=nx*BLOCK*2+13,h=nz*BLOCK*2+13
  const pavement=id===19?0xd3bb9f:id===18?0xadafaa:0xbcbcb3
  const asphalt=id===19?0x847970:id===18?0x666d72:0x616a73
  f.plate(x,z,w,h,.014,asphalt,6,x,z)
  if(!port)for(const side of sides){
    const l=840-w*.5
    f.plate(x+side*(w+l)*.5,z,l,23,.015,asphalt)
    for(const s of sides)f.plate(x+side*(w+l)*.5,z+s*.23,l,.19,.026,0xe7c066)
  }
  for(const lot of d.lots){
    const {i,j,park,seed}=lot
    const left=lot.x-48+(i===0?8.5:6.5),right=lot.x+48-(i===-1?8.5:6.5)
    const back=lot.z-48+(j===0?11.5:6.5),front=lot.z+48-(j===-1?11.5:6.5)
    const cx=(left+right)*.5,cz=(front+back)*.5,a=right-left,b=front-back
    f.box(cx,.019,cz,a,.018,b,pavement,3.1,0,5)
    const plaza=id===19&&Math.abs(i+.5)<2&&Math.abs(j+.5)<1
    if(park||plaza){
      for(const sx of sides)for(const sz of sides){
        const u=cx+sx*17,v=cz+sz*17
        f.box(u,.04,v,29,.01,29,park?0x7b9c50:0xdcc9ae,3,0,park?7:5)
        if(park)for(let n=0;n<4;n++)canopy(m,u+(n%2?7:-7),v+(n<2?-7:7),6+n,3.5,seed+n)
      }
      if(park&&seed%2){
        m.box(cx,.06,cz,8,.45,8,white,2)
        m.box(cx,.51,cz,7.3,.06,7.3,0x3c99aa,2)
      }
    }
    if(!port&&!park){
      for(const [u,v] of lot.open){
        const choice=(seed+(Math.abs(u)>Math.abs(lot.x)?2:1)+(v>lot.z?3:1))%5
        court(f,m,u,v,seed,choice===1?18:choice===0&&id===18?9:id)
      }
      if(Math.abs(i+.5)<4&&Math.abs(j+.5)<2){
        const near=j<0?front-5:back+5
        if(id===18){
          parterre(f,m,cx,near,61,4.23,seed,true)
          parterre(f,m,cx,j<0?back+4:front-4,55,4.23,seed+1,true)
        }else{
          for(const sign of sides){
            if(!lot.open.some(([u,v])=>Math.abs(u-cx-sign*19)<14&&Math.abs(v-near)<20))
              parterre(f,m,cx+sign*19,near,15.52,3.5,seed+sign)
          }
        }
      }
    }
    // Lamps along curb lines, out of the centre of each traffic lane.
    if(Math.abs(i+.5)<4&&Math.abs(j+.5)<3){
      for(const sx of sides){
        const px=cx+sx*(a*.5-5),pz=cz+(j<0?1:-1)*(b*.5-1.15)
        m.box(px,0,pz,.21,6,.21,dark)
        m.box(px,5.94,pz+(j<0?.9:-.9),.24,.19,2.1,dark)
        m.box(px,5.82,pz+(j<0?1.67:-1.67),.53,.19,.96,white)
        if(Math.abs(j+.5)===.5){
          m.box(px,3.48,pz,.97,2.27,.23,dark)
          m.box(px,4.69,pz,.79,.56,.28,0xfb5329)
          m.box(px,3.68,pz,.79,.52,.28,0x51dbc2)
        }
      }
    }
    for(const sx of sides){
      const px=cx+sx*(a*.5-2.7)
      for(let j=-1;j<2;j++){
        const pz=cz+j*22
        if(j===0||park||Math.abs(lot.j+.5)<1){
          f.box(px,.044,pz,3.7,.012,6.5,0x77954c,.69)
          canopy(m,px,pz,(id===18?10:5.5)+(seed+j)%3,2.54,seed+j,id===18)
        }
      }
    }
  }
}

// Coastal architecture uses a local quay frame. The shared batch rotates
// each lot into the shore tangent only once, before normals are computed.
function drum(m,y,r,h,tint,top=r,n=16){
  const a=[],b=[]
  for(let i=0;i<n;i++){
    const angle=i*Math.PI*2/n,c=Math.cos(angle),s=Math.sin(angle)
    a.push([r*c,y,r*s]);b.push([top*c,y+h,top*s])
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    m.face([a[i],b[i],b[j],a[j]],tint)
  }
  m.face(b.reverse(),tint)
  m.face(a,tint)
}

const oxide=0xba4430,ochre=0xe29b2a,steel=0x54636e,waterGlass=0x75bdd1
function lighthouse(m){
  drum(m,.23,4.25,1.48,steel,3.32)
  for(let i=0;i<5;i++)drum(m,1.71+3.31*i,3.19-i*.238,3.31,i%2?oxide:white,3.19-(i+1)*.238)
  drum(m,18.26,3.16,.54,dark)
  drum(m,18.8,1.88,.86,oxide)
  drum(m,19.66,1.76,2.28,0xffda82)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a)
    m.box(c*2.88,18.8,s*2.88,.099,1.12,.099,white)
    if(i%2===0)m.box(c*1.79,19.6,s*1.79,.21,2.36,.21,dark)
  }
  drum(m,21.94,2.18,1.7,oxide,.39)
  drum(m,23.64,.34,.77,white)
  m.box(0,.44,-3.26,1.69,2.67,.32,dark)
}

function tankFarm(m){
  drum(m,.22,6.61,.81,steel)
  drum(m,1.03,6.2,8.54,0xd7d4c4)
  for(const y of [2.3,5.8,9.12])drum(m,y,6.27,.35,y===5.8?oxide:0x989f9d)
  drum(m,9.57,6.26,1.18,0xaab4b3,1.4)
  drum(m,10.75,1.11,.47,white)
  for(const s of sides)m.box(s*.49,.38,-6.31,.14,10.6,.14,ochre)
  for(let i=0;i<15;i++)m.box(0,.72+i*.68,-6.31,1.14,.08,.15,steel)
  for(const s of sides)m.box(s*4.6,.28,-5.15,1.42,1.14,1.41,oxide,.3)
}

const enamel=[0x256581,0x9d4738,0x376e6b,0xc47b31,0x8b969e,0x444d63]
function container(m,x,y,z,seed){
  const color=enamel[seed%enamel.length]
  m.box(x,y,z,8.1,2.04,2.12,color,.06)
  for(const side of sides){
    m.box(x+side*3.94,y,z,.14,2.08,2.24,dark)
    m.box(x+side*4.07,y+.12,z,.08,1.72,1.76,steel)
    for(let i=-2;i<=2;i++)m.box(x+i*1.37,y+.1,z+side*1.07,.11,1.84,.09,color)
  }
}

function datePalm(m,x,z,h,seed){
  m.box(x,.1,z,.36,h,.36,0x8c6645,.08)
  for(let i=0;i<9;i++){
    const a=i*2.39+seed,dx=Math.cos(a),dz=Math.sin(a)
    const length=2.6+(i%3)*.53
    const point=(r,y,w)=>[x+length*dx*r+dz*w,h+y,z+length*dz*r-dx*w]
    const stem=point(0,0,0),bend=point(.54,1.32,0),left=point(.5,.92,.58)
    const right=point(.5,.92,-.58),tip=point(1,-.55+.24*(i%4),0)
    for(const leaf of [[stem,bend,left],[stem,right,bend],[bend,tip,left],[bend,right,tip]]){
      m.face(leaf,i%2?0x599042:0x7e9b47)
      m.face(leaf.reverse(),0x536f32)
    }
  }
}

function forecourt(m,{w,d,type,seed}){
  const light=0xd1c8ad,corner=w*.5+1.27,side=seed%2?1:-1
  m.box(0,-.22,0,w+3.6,.36,d+3.1,light,1.84,0,5)
  const x=corner*side,z=d*.34
  m.box(x,.14,z,.57,.54,.57,dark,.13)
  m.box(x,.68,z,.15,4.91,.15,steel)
  m.box(x+side*.45,5.59,z,1.21,.16,.21,dark)
  m.box(x+side*.83,5.43,z,.75,.16,.46,white)
  if(type==='house'||type==='signal'||type==='beacon'){
    m.box(-x,.14,-z,1.16,.3,2.4,0x7e9648,.42)
    datePalm(m,-x,-z,5.7+seed%3,seed)
    if(type==='house')datePalm(m,-x,z,4.4+seed%3,seed+1)
  }else if(type==='hangar'||type==='freight'){
    for(let i=0;i<4;i++){
      const pos=1.55*i-3.1
      m.box(-x,.14,pos,1.41,1.25,1.44,0xb48555,.08)
      if(i%3===1)m.box(-x,1.39,pos,1.22,.94,1.14,0x936438,.08)
    }
  }
}

function shoreBuilding(m,b){
  const {w,d,type,seed,h}=b
  forecourt(m,b)
  m.box(0,-1.65,0,w+1.07,1.91,d+1.07,0x98978e,.63,0,5)
  if(type==='beacon')return lighthouse(m)
  if(type==='oil')return tankFarm(m)
  if(type==='signal'){
    m.box(0,.26,0,7.6,9.34,7.6,0xbfb9a6,.4,2,0,seed)
    m.box(0,9.6,0,10.15,.64,9.93,steel,.87)
    m.box(0,10.24,0,8.55,3.3,8.3,waterGlass,.92,1,0,seed)
    m.box(0,13.54,0,9.72,.61,9.49,white,.91)
    m.box(-2,14.15,1.32,2.24,1.08,1.64,steel,.28)
    m.box(2,14.15,0,.17,5.3,.17,dark)
    m.box(2,19.45,0,.28,.35,.28,oxide)
    m.box(0,.23,-3.86,3.39,2.54,.64,dark)
    return
  }
  if(type==='freight'){
    for(let i=0;i<4;i++){
      const z=-4.71+i*3.14
      for(const s of sides)container(m,s*4.18,.27,z,seed+i+s)
      if(i%2)container(m,4.18,2.31,z,seed+i*3)
    }
    return
  }
  if(type==='quay'){
    for(const s of sides){
      m.box(s*4,.26,1,1.6,.94,11.69,steel)
      for(const t of sides)m.box(s*4,1.2,1+t*3.13,.9,10.86,.9,ochre)
      m.box(s*4,12.06,1,.93,1.06,10.69,ochre)
      m.box(0,12.07,1+s*3.13,12.4,1.06,.83,ochre)
      container(m,0,.26,1+2*s,seed+s)
    }
    m.box(-3,10.22,-2.81,2.04,2,2.22,dark,.2,1)
    m.box(1,13.13,-.4,3.34,1.58,4.29,ochre,.35)
    for(const s of sides)m.box(1+s,6.6,-.4,.09,5.5,.09,dark)
    m.box(1,6.19,-.4,3.8,.46,.91,steel)
    return
  }
  const house=type==='house',color=enamel[seed%enamel.length]
  const wall=house?plaster[seed%plaster.length]:0xb4b8b7,base=h-2.33
  m.box(0,.26,0,w,base-.26,d,wall,.23,house?2:3,0,seed)
  m.box(0,base,0,w+.35,.38,d+.35,white,.28)
  hip(m,0,base+.38,0,w+.76,d+.76,2.19,w-(house?6:1),.36,house?clay[seed%clay.length]:color)
  if(house){
    m.box(0,.26,-d*.5,2.6,2.28,.53,steel)
    m.box(0,2.54,-d*.5-.23,w*.61,.37,1.34,color)
    m.box(w*.28,h-1,.85,.95,2.37,1.01,white)
  }else{
    for(const s of sides){
      const x=s*w*.221
      m.box(x,.29,-d*.5,6.12,4.37,.42,dark)
      m.box(x,.29,-d*.5-.28,5.68,4.06,.21,steel)
      for(let i=0;i<4;i++)m.box(x,1+i*.82,-d*.5-.44,5.65,.09,.12,0x82919b)
      m.box(x,4.73,-d*.5-.16,6.3,.39,1.36,color)
    }
    m.box(0,h+.22,0,w-.31,.32,.54,white)
  }
}

// Sample road strips on the same height field as movement. Closely
// spaced vertices keep the pavement seated across the terraced slopes.
function driveway(m,b,roads,map){
  let target=null,distance=36
  for(const {path:[[x,z],[tx,tz]]} of roads){
    const u=tx-x,v=tz-z
    const t=Math.max(0,Math.min(1,((b.x-x)*u+(b.z-z)*v)/(u*u+v*v)))
    const px=x+t*u,pz=z+t*v,d=Math.hypot(px-b.x,pz-b.z)
    if(d<distance){target=[px,pz];distance=d}
  }
  if(!target||distance<5)return
  const dx=(target[0]-b.x)/distance,dz=(target[1]-b.z)/distance
  const width=b.type==='hangar'||b.type==='quay'?3.14:1.98
  const n=Math.ceil((distance-3.42)/2)
  let edge
  for(let i=0;i<=n;i++){
    const t=(distance-3.42)*i/n
    const x=b.x+dx*t,z=b.z+dz*t
    if(coastDistance(map,x,z)>-width-1)break
    const next=[-width,0,width].map(w=>{
      const px=x-dz*w,pz=z+dx*w
      return [px,groundHeight(map,px,pz)+.107,pz]
    })
    if(edge)for(let j=0;j<2;j++)
      m.face([edge[j],edge[j+1],next[j+1],next[j]],0xbab59f,5)
    edge=next
  }
}

function shoreRoads(group,map,mat){
  const m=new Batch()
  const roads=map.roads.filter(r=>r.coastal)
  for(const b of map.city.buildings)if(b.coastal)driveway(m,b,roads,map)
  for(const road of roads){
    const [[x,z],[tx,tz]]=road.path
    const len=Math.hypot(tx-x,tz-z),dx=(tx-x)/len,dz=(tz-z)/len
    const n=Math.ceil(len/2),asphalt=map.geo.desert?0x877c6d:0x747a7c
    const apron=map.scenario.beaches.some(b=>Math.hypot(x-b.x,z-b.z)<21)
    const point=(i,w)=>{
      const a=x+dx*len*i/n-dz*w,b=z+dz*len*i/n+dx*w
      return [a,groundHeight(map,a,b)+.11,b]
    }
    const track=[-3.5,-3.31,-3.14,-1.6,-.09,.09,1.6,3.14,3.31,3.5]
    let last=track.map(w=>point(0,w))
    for(let i=1;i<=n;i++){
      const next=track.map(w=>point(i,w))
      for(let j=0;j<track.length-1;j++){
        const paint=j===1||j===7?0xd3d4c7:j===4&&i%4<2?0xd9b672:asphalt
        m.face([last[j],last[j+1],next[j+1],next[j]],paint,11,apron?1:0)
        for(let k=0;k<4;k++){
          const ix=m.surface.length-16+4*k
          m.surface[ix]=track[j+(k===1||k===2?1:0)]
          m.surface[ix+1]=len*(i-(k<2?1:0))/n
        }
      }
      // Give the edge a real, dark lip when seen at road level.
      for(const k of [0,track.length-1]){
        const a=k?last[k]:next[k],b=k?next[k]:last[k]
        m.face([a,b,[b[0],b[1]-.34,b[2]],[a[0],a[1]-.34,a[2]]],0x524e44)
      }
      last=next
    }
  }
  m.flush(group,mat,false)
}

// The city has no gameplay callbacks. Every visible building and road is
// recreated from the same map data as the authoritative navigation mesh.
export function addCity(root,map){
  if(!map.city)return
  const atlas=map.id===21&&typeof document!=='undefined'?shopAtlas():null
  const group=new T.Group(),mat=material(atlas),streetMat=material()
  group.name='Urban districts'
  streetMat.polygonOffset=true
  streetMat.polygonOffsetFactor=0
  streetMat.polygonOffsetUnits=-1
  root.add(group)
  const sectors=new Map(),blocks=new Map()
  if(map.city.harbors)shoreRoads(group,map,streetMat)
  for(const district of map.city.districts){
    const pavingMesh=new Batch(),furniture=new Batch()
    paving(pavingMesh,furniture,district,map.id)
    if(atlas&&district.x>0&&district.nx>1)utilities(furniture,district)
    if(district.port){
      const y=groundHeight(map,district.x,district.z)
      for(const m of [pavingMesh,furniture])if(y)m.place(0,0,y,0,0)
    }
    pavingMesh.flush(group,streetMat,false)
    furniture.flush(group,mat,true)
  }
  for(const b of map.city.buildings){
    const key=Math.floor(b.x/192)*256+Math.floor(b.z/192)
    if(!sectors.has(key))sectors.set(key,new Batch())
    const mesh=sectors.get(key),start=mesh.pos.length,first=mesh.index.length
    if(b.coastal){
      shoreBuilding(mesh,b)
      mesh.place(start,b.x,b.y??groundHeight(map,b.x,b.z),b.z,b.yaw)
      continue
    }
    if(b.type==='fountain'){
      mesh.box(b.x,.053,b.z,23,.021,23,0x9f7251,6.74,0,5)
      mesh.box(b.x,.074,b.z,21,.014,21,0xf3dcae,6.15,0,5)
      mesh.box(b.x,.088,b.z,16,.012,16,0x6f908d,4.69,0,5)
      for(const sign of sides){
        for(const dx of [-6,6])mesh.box(b.x+dx,.1,b.z+sign*10.5,2.7,.52,.84,0xa68768,.13)
      }
    }
    building(mesh,b)
    if(atlas&&b.bid)storefront(mesh,b)
    if(b.y)mesh.place(start,0,b.y,0,0)
    if(b.bid)blocks.set(b.bid,{b,key,first,last:mesh.index.length,start:start/3,end:mesh.pos.length/3})
  }
  for(const [key,m] of sectors)sectors.set(key,m.flush(group,mat,true))
  for(const block of blocks.values())block.mesh=sectors.get(block.key)
  const cover=new Batch()
  for(const {x,z} of map.city.cover){
    cover.box(x,0,z,5.02,.38,1.89,0x858886,.23)
    cover.box(x,.38,z,4.68,1.07,1.1,0xb5afa1,.14)
    for(const s of sides)cover.box(x+s*1.33,.5,z,.79,.96,1.15,0xe79a32)
  }
  addObstacles(map,cover)
  cover.flush(group,mat,true)
  if(blocks.size)return streetBattle(group,map,blocks,Batch,mat,atlas)
  atlas?.dispose()
}
