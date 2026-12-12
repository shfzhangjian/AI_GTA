// The city is built in seven recyclable blocks. Bake visible faces to one
// mesh per block plus one soft-light pass, sharing a single procedural atlas.
import * as T from 'three'

const LENGTH=28, BLOCKS=7, N=LENGTH*BLOCKS, SIZE=2048
const NEON=['#50eafa','#fe6a9f','#ff8544','#69adff','#aa81ff','#fb637f']
const SIGN_COLORS=[0,1,2,4,0,5,3,2].map(i=>NEON[i])
function random(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
function atlas(){
  const image=document.createElement('canvas')
  image.width=image.height=SIZE
  const ctx=image.getContext('2d'),r=random(64312)
  function fill(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function border(color,x,y,w,h,t){
    ctx.strokeStyle=color;ctx.lineWidth=t;ctx.strokeRect(x,y,w,h)
  }
  function gradient(a,b,c){
    const g=ctx.createLinearGradient(0,0,0,512)
    g.addColorStop(0,a);g.addColorStop(.55,b);g.addColorStop(1,c);return g
  }
  function begin(x,y,w,h){
    ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
  }
  function glow(c,n){ctx.shadowBlur=n;ctx.shadowColor=c}
  function label(str,x,y,font,color){
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font;ctx.fillText(str,x,y)
  }
  // Eight different glass curtain walls. Reflected sky, concrete spandrels,
  // office clusters and an occasional illuminated floor break up repetition.
  for(let k=0;k<8;k++){
    begin(k%4*512,(k>>2)*512,512,512)
    const c=NEON[[0,3,1,3,4,0,2,3][k]]
    fill(gradient('#182446','#0b142e','#040a20'),0,0,512,512)
    const cols=[8,10,12,7,14,10,5,15][k],rows=[9,12,12,10,13,8,8,15][k]
    const w=512/cols,h=512/rows
    for(let i=0;i<rows;i++){
      const y=i*h, bright=r()<.105
      fill('#02071ecb',0,y,512,4)
      fill('#7fbbf438',0,y+4,512,1)
      let lit=false
      for(let j=0;j<cols;j++){
        const x=j*w,bar=k===3||k===5?2:5
        fill('#02081c',x,y+4,bar,h)
        if(r()<.65)lit=r()<(k%2 ? .43 : .35)
        const room=r()
        const tint=bright?c:room<.08?'#ffb169':room<.25?c:room<.63?'#44aeff':'#96c9ff'
        const tw=w-bar-3,th=h*(k===6 ? .55 : .48),yy=y+h*.24
        fill('#0e2142',x+bar,yy,tw,th)
        ctx.globalAlpha=(lit||bright) ? .23+.58*r() : .02+.11*r()
        fill(tint,x+bar,yy,tw,th)
        fill(tint,x+bar,yy,tw,3)
        ctx.globalAlpha=1
        if(!bright&&r()<.55)fill('#02091e95',x+bar,yy+th*.44,tw,th*.56)
        if(k!==4&&k!==7)fill('#02081bba',x+w*.54,yy,2,th)
      }
      if(i%4===1)fill('#141b33',0,y+h-6,512,6)
    }
    if(k===1||k===2||k===6){
      glow(c,18);fill(c,12,0,4,512);fill(c,498,0,3,512);glow(c,0)
    }
    if(k===3||k===4||k===0)for(let j=0;j<3;j++){
      const x=j*175+5
      fill('#040b1bec',x,0,16,512);fill('#4665a46b',x,0,3,512)
    }
    // Glancing magenta / cyan reflections on the glass.
    const sheen=ctx.createLinearGradient(0,0,512,0)
    sheen.addColorStop(0,c+'41');sheen.addColorStop(.28,c+'06')
    sheen.addColorStop(.75,'#07082c23');sheen.addColorStop(1,'#01041a88')
    fill(sheen,0,0,512,512)
    ctx.restore()
  }
  const kanji=['夜光','音速','ネオン','飛躍','未来','リズム','疾走','夜空']
  for(let k=0;k<8;k++){
    const color=SIGN_COLORS[k]
    begin(k*256,1024,256,704)
    fill('#060a20',0,0,256,704)
    fill(color+'38',8,8,240,688)
    glow(color,21)
    border(color,15,15,226,674,7)
    border('#ffffffac',15,15,226,674,2)
    glow(color,13)
    for(let j=0;j<6;j++)fill(color,40+j*30,46,16,10)
    const text=kanji[k]
    for(let i=0;i<text.length;i++){
      const y=83+(i+.5)*500/text.length
      label(text[i],128,y,'900 '+(text.length===2?178:159)+'px "Hiragino Kaku Gothic ProN","PingFang SC",sans-serif',color)
      label(text[i],127,y-2,'900 '+(text.length===2?176:157)+'px "Hiragino Kaku Gothic ProN","PingFang SC",sans-serif','#fffeff')
    }
    label(['NIGHT','SONIC','NEON','LEAP','FUTURE','BEAT','SPEED','SKY'][k],128,635,'italic 950 40px Arial',color)
    glow(color,0)
    for(let y=0;y<704;y+=6)fill('#02081e44',0,y,256,2)
    ctx.restore()
  }
  for(let k=0;k<4;k++){
    const c=NEON[[1,0,2,4][k]]
    begin(k*512,1728,512,256)
    fill('#070925',0,0,512,256);fill(c+'28',0,0,512,256)
    border(c,9,9,494,238,6)
    glow(c,18)
    if(k%2===0){
      ctx.beginPath();ctx.arc(158,130,96,0,Math.PI*2)
      ctx.fillStyle=c;ctx.fill()
      glow(c,0)
      for(let i=0;i<7;i++)fill('#0c112f',52,111+i*17,212,4+i)
      ctx.save();ctx.translate(299,85);ctx.transform(1,-.13,-.2,1,0,0)
      label(k===0?'TOKYO':'BEAT',0,0,'italic 900 88px Arial','#ffffff')
      label(k===0?'RUN':'SHIFT',16,80,'italic 900 88px Arial',c)
      ctx.restore()
    }else{
      for(let i=0;i<33;i++){
        const h=18+Math.sin(i*.3)**2*(60+102*r())
        fill(c,39+i*13.5,132-h/2,7,h)
      }
      glow(c,0);fill('#060c23db',35,83,442,92)
      label(k===1?'FREQUENCY':'MIDNIGHT',256,132,'italic 900 61px Arial','#eaf8ff')
    }
    for(let j=0;j<256;j+=4)fill('#00113333',0,j,512,1)
    ctx.restore()
  }
  fill('white',0,1984,64,64)
  const bloom=ctx.createRadialGradient(128,2016,0,128,2016,31)
  bloom.addColorStop(0,'white');bloom.addColorStop(.12,'#ffffffbe');bloom.addColorStop(.36,'#ffffff4d')
  bloom.addColorStop(1,'#ffffff00');fill(bloom,96,1984,64,64)
  const tex=new T.CanvasTexture(image)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}

const solid=[26,2010,12,12], glowTile=[97,1985,62,62]
const glass=i=>[i%4*512+3,(i>>2)*512+3,506,506]
const sign=i=>[i*256+3,1027,250,698]
const ad=i=>[i*512+3,1731,506,250]
class Batch {
  constructor(){this.p=[];this.c=[];this.uv=[];this.idx=[]}
  // The vector (dx,dz) runs from the left to the right of the visible face.
  panel(x,y,z,dx,dz,h,col,tile=solid,dy=0){
    const [a,b,w,v]=tile,i=this.p.length/3,c=new T.Color(col)
    this.p.push(x,y,z,x+dx,y+dy,z+dz,x+dx,y+h+dy,z+dz,x,y+h,z)
    for(let k=0;k<4;k++)this.c.push(c.r,c.g,c.b)
    this.uv.push(a/SIZE,1-(b+v)/SIZE,(a+w)/SIZE,1-(b+v)/SIZE,(a+w)/SIZE,1-b/SIZE,a/SIZE,1-b/SIZE)
    this.idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  // Road-facing and front surfaces. All buildings remain outside the roadway.
  box(x,y,z,w,h,d,front,side,top=0x20375b,tile=solid){
    const s=Math.sign(x)
    this.panel(x-w/2,y,z,w,0,h,front,tile)
    this.panel(x-s*w/2,y,z-(1+s)*d/2,0,s*d,h,side,tile)
    if(top){
      const i=this.p.length/3
      this.panel(x-w/2,y+h,z,w,0,0,top)
      this.p[i*3+8]-=d;this.p[i*3+11]-=d
    }
  }
  mesh(mat){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geometry.setIndex(this.idx)
    return new T.Mesh(geometry,mat)
  }
}

function cityBlock(seed,walls,lights){
  const r=random(3239+seed*1709)
  const pick=n=>Math.floor(r()*n)
  const body=new Batch(),light=new Batch()
  const dark=0x080f26,steel=0x223358,shadow=0x101836
  const lamp=(x,y,z,c,size)=>{
    light.panel(x-size/2,y-size/2,z,size,0,size,c,glowTile)
  }
  function tower(s,edge,roof,z,w,d,layer,style){
    const x=s*(edge+w/2),color=NEON[pick(6)]
    const tint=layer===2?0xabc0ff:layer===1?0xc5d6ff:0xfafaff
    const base=-16
    // Horizontal bands form recessed structural breaks and equipment floors.
    const floors=Math.max(1,Math.round((roof-base)/Math.max(w,d)))
    const height=(roof-base)/floors
    for(let i=0;i<floors;i++){
      const y=base+i*height
      const face=glass(i%3===1?style^1:style)
      const dim=i===0 ? .69 : i%3===1 ? .82 : 1
      body.box(x,y,z,w,height,d,new T.Color(tint).multiplyScalar(dim),new T.Color(0xb9caff).multiplyScalar(dim),0,face)
      if(layer<2)body.box(x,y+height-.22,z+.07,w+.12,.24,d+.14,shadow,dark,steel)
    }
    body.box(x,roof,z+.12,w+.21,.25,d+.24,steel,shadow,0x2b4779)
    const sx=x-s*w*.5
    if(style%3!==1){
      const hh=Math.min(18,roof+13)
      body.box(sx+s*.11,roof-hh,z+.14,.26,hh,.27,dark,steel)
      body.panel(sx+s*.11-.032,roof-hh,z+.16,.064,0,hh,color)
      body.panel(sx-s*.03,roof-hh,z-.15-s*.044,0,s*.088,hh,color)
      light.panel(sx-.52,roof-hh-.6,z+.17,1.04,0,hh+1.2,color,glowTile)
    }
    if(style%2===0){
      body.box(x,roof-.13,z+.16,w+.24,.077,d+.31,color,color,0)
      body.box(x,roof-.37,z+.13,w+.2,.037,d+.26,0x70aeff,0x70aeff,0)
    }
    if(layer<2&&style%3===1){
      // Diagonal bracing and a recessed aqua edge on the taller glass towers.
      for(let j=0;j<floors;j++){
        const dy=height*(j%2?1:-1),by=base+j*height+Math.max(0,-dy)
        body.panel(x-w/2,by,z+.08,w,0,.35,0x101835,solid,dy)
        body.panel(x-w/2,by+.35,z+.09,w,0,.04,0x3193bf,solid,dy)
        body.panel(sx-s*.1,by,z-(1+s)*d/2,0,s*d,.29,dark,solid,dy)
      }
    }
    if(r()<.82){
      const rh=1+r()*2.4
      body.box(x,roof+.24,z-.51,w*.61,rh,d*.65,shadow,dark,steel)
      body.box(x,roof+rh+.2,z-.48,w*.63,.17,d*.68,steel,shadow)
      const mast=1+r()*3
      const mx=x+w*.19,mz=z-.94
      body.box(mx,roof+rh+.35,mz,.13,mast,.14,steel,dark,0)
      body.box(mx,roof+rh+mast+.32,mz+.025,.17,.17,.17,0xff6260,0xff4858)
      lamp(mx,roof+rh+mast+.4,mz+.06,0xff353a,1.32)
      if(layer<2){
        for(let j=0;j<4;j++){
          body.panel(x-w*.26,roof+.53+j*.118,z-.495,w*.39,0,.044,0x426197)
          body.panel(x-s*w*.31,roof+.53+j*.118,z-.8-(s+1)*d*.23,0,s*d*.46,.046,0x253d69)
        }
        body.panel(x+w*.235,roof+.57,z-.487,.17,0,.10,0xff7544)
      }
    }
  }
  for(const s of [-1,1]){
    // Alternate tall shafts with gaps down to the rooftops and a second,
    // more distant set of towers to give the track a strong parallax cue.
    for(let row=0;row<3;row++){
      const z=-row*LENGTH/3-r()*.6
      tower(s,29+r()*9,6+32*r(),z,8+r()*6,7.5+r(),2,pick(8))
      tower(s,17+r()*3,2+20*r(),z-1,6+r()*4,6+r()*2,1,pick(8))
    }
    for(let row=0;row<2;row++){
      const k=seed*2+row+(s>0?1:0)
      const z=-row*14-.6-r()*2
      const edge=7.2+r()*4, w=4.5+3*r(), d=6.2+r()*4.65
      const roof=k%3===1?-2+r()*2.8:4+r()*9
      tower(s,edge,roof,z,w,d,0,pick(8))
      if(k%3===1){
        // A low mechanical roof and access rail occasionally break the canyon.
        const sx=s*(edge+.18)
        for(let i=0;i<=6;i++)body.box(sx,roof+.2,z-d*i/6,.075,.96,.074,steel,dark)
        for(const dy of [.57,1.03])body.box(sx,roof+dy,z+.05,.082,.045,d+.1,steel,dy>1?0x466eae:shadow)
        for(const dx of [0,.33]){
          const bx=s*(edge+.65+dx)
          body.box(bx,roof+.25,z-.25,.16,.16,d-.68,shadow,dark,0x496299)
          for(let i=0;i<4;i++)body.box(bx,roof+.25,z-.58-i*(d-2)/3,.22,.18,.12,steel,dark,shadow)
        }
        if(r()<.8){
          const cx=s*(edge+2.9)
          for(const dz of [-1,1]){
            body.box(cx+dz*1.9,roof,z-.1,.13,4.52,.14,steel,dark)
          }
          body.box(cx,roof+1.75,z,5.8,2.93,.28,dark,steel)
          body.panel(cx-2.85,roof+1.81,z+.025,5.7,0,2.8,0xffffff,ad((k+seed)%4))
        }
        continue
      }
      // Blade signs stand perpendicular to the frontage, visible at speed.
      const y=.55+r()*1.5,sh=Math.min(4.35+r()*1.95,roof-y+.8)
      const sw=Math.min(edge-5.73,sh*.35),ex=Math.max(5.52,edge-sw-.84)
      const cx=s*(ex+sw/2)
      for(const dy of [.35,sh-.35]){
        body.box(s*(edge+ex+sw)*.5,y+dy,z-.4,edge-ex-sw+.22,.17,.22,steel,shadow)
      }
      body.box(cx,y-.07,z-.2,sw+.13,sh+.14,.38,dark,steel)
      const poster=(k+seed+(s>0?2:0))%8
      body.panel(cx-sw/2,y,z-.17,sw,0,sh,0xffffff,sign(poster))
      const hue=SIGN_COLORS[poster]
      body.panel(s*(ex-.074),y+.04,z-.38-s*.039,0,s*.078,sh-.08,hue)
      light.panel(s*(edge-.16),y-sh*.5,z-1-d*.34*(1+s),0,s*d*.68,sh*2,hue,glowTile)
      // Open steel service decks sit below the signs.
      const balcony=s*(edge-.54)
      body.box(balcony,-1.32,z-.1,1.22,.22,d-.2,steel,dark,steel)
      body.box(balcony-s*.6,-1.22,z-.1,.06,.055,d-.2,hue,hue)
      for(let j=0;j<=5;j++)body.box(balcony-s*.54,-1.14,z-.14-j*(d-.31)/5,.071,.81,.077,steel,shadow)
      for(const h of [-.42,-.8])body.box(balcony-s*.54,h,z-.1,.083,.041,d-.2,0x243759,0x25395a)
      if(roof>6&&k%3===0){
        const h=2.45
        body.box(s*(edge-.125),1.42,z-1.9,.28,h+.22,5.15,steel,dark)
        body.panel(s*(edge-.28),1.52,z-1.97-(s+1)*2.5,0,s*5,h,0xffffff,ad(pick(4)))
      }
    }
  }
  const group=new T.Group()
  group.add(body.mesh(walls),light.mesh(lights))
  return group
}

export class City{
  constructor(){
    this.group=new T.Group()
    const map=atlas()
    const walls=new T.MeshBasicMaterial({vertexColors:true,map,toneMapped:false})
    this.lights=new T.MeshBasicMaterial({vertexColors:true,map,transparent:true,depthWrite:false,toneMapped:false})
    for(let i=0;i<BLOCKS;i++)this.group.add(cityBlock(i,walls,this.lights))
    this.update(0,0,'run')
  }
  update(distance,beat,kind){
    // Recycling happens entirely behind the viewer and past the far fog.
    const origin=distance+(kind==='skate'?62:0)
    for(let i=0;i<BLOCKS;i++){
      this.group.children[i].position.z=((origin-i*LENGTH+N*2-38)%N)-(N-38)
    }
    this.lights.opacity=(kind==='skate' ? .53 : .4)+.26*(.5+.5*Math.cos(beat*Math.PI*2))**3
  }
}
