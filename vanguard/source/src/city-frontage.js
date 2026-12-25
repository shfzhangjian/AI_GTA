import * as T from 'three'

// Each sprite occupies one guttered cell on a single atlas. All shops and
// billboards are rendered with the facade, including its shadow and damage.
const shops=[
  ['星 乃 書 房','ほしの文庫','#125ac3'],['み な と 食 堂','定 食','#c62234'],
  ['電 脳 館','デジタル売場','#13368c'],['月 灯 珈 琲','喫茶室','#6b2841'],
  ['空 色 薬 局','くすり','#047581'],['ラ ー メ ン','紅 風','#db2e15'],
  ['青 空 映 画 館','シネマ','#1f347c'],['音 楽 堂','メロディー','#83247f'],
  ['花 風 亭','居酒屋','#b81323'],['つ ば め 旅 館','宿 泊','#095566'],
  ['星 見 楽 器','楽器工房','#103eb3'],['焼 肉 火 華','炭 火','#d83213'],
  ['小 鳥 市 場','青果店','#11775d'],['光 彩 写 真','カメラ','#1e2371'],
  ['海 風 寿 司','魚 市','#dd3030'],['ほ た る 座','劇 場','#bb2076']
]
export function shopAtlas(){
  const a=document.createElement('canvas')
  a.width=a.height=2048
  const c=a.getContext('2d')
  c.textAlign='center';c.textBaseline='middle'
  const label=(s,x,y,size,color,width)=>{
    c.font='900 '+size+'px "Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans CJK JP","PingFang SC",sans-serif'
    c.fillStyle=color;c.fillText(s,x,y,width)
  }
  for(let i=0;i<16;i++){
    const [name,tag,ink]=shops[i],paper=i%3===0?'#fff3cb':ink,color=i%3===0?ink:'#fffaef'
    const x=i*128,chars=name.split(' ')
    c.fillStyle=paper;c.fillRect(x,0,128,1024)
    c.strokeStyle=color;c.lineWidth=4;c.strokeRect(x+8,12,112,1000)
    c.fillStyle=ink;c.fillRect(x+15,28,98,99)
    c.fillStyle='#fff7b6'
    c.beginPath();c.arc(x+64,76,37,0,2*Math.PI);c.fill()
    label(chars[0],x+64,78,60,ink,70)
    chars.forEach((t,j)=>label(t,x+64,170+760*(j+.5)/chars.length,106,color,96))
    label('● ● ●',x+64,968,27,color,90)
    const u=i%2*1024,v=1024+Math.floor(i/2)*128
    c.fillStyle=ink;c.fillRect(u,v,1024,128)
    c.strokeStyle='#ffc558';c.strokeRect(u+6,v+6,1012,116)
    c.fillStyle='#fff8d9';c.fillRect(u+16,v+16,284,96)
    label(tag,u+158,v+66,60,ink,260)
    label(name,u+657,v+66,98,'#fffef2',660)
  }
  const tex=new T.CanvasTexture(a)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}
function graphic(m,x,y,z,w,h,i,wide,side=1){
  const X=w*.5*side,H=h*.5
  m.face([[x-X,y-H,z],[x+X,y-H,z],[x+X,y+H,z],[x-X,y+H,z]],0xffffff)
  const u=(wide?i%2*1024:i*128),v=wide?1024+Math.floor(i/2)*128:0
  const left=(u+4)/2048,right=(u+(wide?1020:124))/2048
  const top=1-(v+4)/2048,bottom=1-(v+(wide?124:1020))/2048
  m.surface.splice(m.surface.length-16,16,left,bottom,15,0,right,bottom,15,0,right,top,15,0,left,top,15,0)
}

const metal=0x333843,trim=0x919ca2
export function storefront(m,b,local=false){
  const {x,z,d,w,h,seed}=b,base=m.pos.length
  const facing=Math.round((x-2040)/96)*96+2040>x?1:-1
  const side=Math.round((z+1300)/96)*96-1300>z?1:-1
  const id=(b.bid*37+seed)%16
  const sign=(width,depth,slot,angle)=>{
    const start=m.pos.length,edge=depth*.5
    const u=Math.max(4.96,width*.5-4.9)*(slot%2?1:-1)
    const height=Math.min(h-2,9.1)
    for(const y of [3.8,height+2.3])m.box(u,y,edge+.61,.25,.2,1.64,metal)
    const blade=m.pos.length
    m.box(0,3.46,0,1.5,height,.36,metal,.065)
    for(const s of [-1,1])graphic(m,0,3.46+height*.5,s*.283,1.41,height-.1,slot,false,s)
    m.place(blade,u,0,edge+1.23,Math.PI/2)
    m.box(0,2.32,edge+.37,10.4,1.52,.78,metal,.04)
    graphic(m,0,3.08,edge+.87,10.22,1.44,slot,true)
    // Vending machines with recessed trays, illuminated price strips and coin slots.
    if(slot%3!==1)for(let i=0;i<2;i++){
      const vx=3.5+i*1.08
      m.box(vx,.04,edge+.59,1.04,1.81,.74,i?0x254dae:0xbd2732,.03)
      m.box(vx,.98,edge+.97,.9,.76,.04,0xcee5ed)
      for(let n=0;n<3;n++)m.box(vx,1.1+n*.216,edge+1,.83,.092,.034,n%2?0x38468e:0xca7d17)
      m.box(vx,.23,edge+.97,.76,.21,.07,metal)
    }
    m.place(start,0,0,0,angle)
  }
  sign(w,d,id,side>0?0:Math.PI)
  sign(d,w,(id+7)%16,facing*Math.PI/2)
  if(seed%3!==0&&h>9){
    const start=m.pos.length
    for(const j of [-1,1]){
      m.box(j*5.9,h+.4,0,.22,6.15,.22,metal)
      m.box(j*5.9,h+1,-.47,.23,.24,1.5,trim)
    }
    m.box(0,h+2.2,0,14.4,4.22,.58,metal,.13)
    for(const s of [-1,1])graphic(m,0,h+4.31,s*.401,14.03,3.9,(id+3)%16,true,s)
    if(seed%2)m.place(start,0,0,-side*(d*.5-1.8),0)
    else m.place(start,-facing*(w*.5-1.8),0,0,Math.PI/2)
  }
  if(!local)m.place(base,x,0,z,0)
}

// A full-height open floor, with three real embrasures along each facade.
// The same +/-3 offsets are used for the soldiers' positions in the game.
export function openFloor(m,b,clip,tint,style){
  const {x,z,w,d,h,seed}=b
  m.box(x,3.28,z,w,.92,d,tint,clip,style,0,seed)
  m.box(x,4.19,z,w,.035,d,0x3d4247,clip,0,4)
  m.box(x,6.52,z,w,h-6.52,d,tint,clip,style,0,seed)
  m.box(x,6.38,z,w,.15,d,0x656662,clip)
  m.box(x,4.21,z,w-5.6,2.18,d-5.6,0x3c3a38,.24)
  for(let side=0;side<4;side++){
    const start=m.pos.length,W=side%2?w:d,edge=(side%2?d:w)/2
    const slab=(u,y,length,height,depth,t,c,finish=0)=>m.box(u,y,edge+c,length,height,depth,t,0,finish)
    const end=W*.5-clip
    for(const s of [-1,1]){
      if(end>4.5)slab(s*(end+4.5)/2,4.2,end-4.5,2.2,.4,tint,-.2)
    }
    // Each wall owns the bevel to its left. A second face would z-fight.
    m.face([[-end,4.2,edge],[-W*.5,4.2,edge-clip],[-W*.5,6.4,edge-clip],[-end,6.4,edge]],tint)
    slab(0,4.2,9.1,.66,.35,tint,-.16,12)
    slab(0,4.86,9.18,.105,.57,0x7d8485,-.125,12)
    slab(0,6.12,9,.27,.35,tint,-.16,12)
    for(const u of [-4.5,-1.5,1.5,4.5])slab(u,4.82,.46,1.56,.36,tint,-.17,12)
    for(const u of [-3,0,3]){
      for(const s of [-1,1]){
        slab(u+1.207*s,4.91,.128,1.24,.44,metal,-.19,12)
        slab(u+1.153*s,4.91,.025,1.24,.38,trim,-.15)
      }
      slab(u,4.965,2.35,.061,.16,metal,-.04)
      slab(u,6.032,2.35,.1,.2,metal,-.04)
      slab(u,5.925,2.32,.108,.053,0x525b60,-.18)
      // Sash track, rubber lip and release lever on the room side.
      slab(u,4.946,2.38,.031,.07,metal,-.37)
      slab(u,4.968,2.38,.016,.033,trim,-.36)
      slab(u-1.18,5.34,.059,.16,.059,trim,-.43)
      slab(u-1.18,5.43,.037,.16,.063,metal,-.48)
    }
    m.place(start,x,0,z,(1-side)*Math.PI/2)
  }
}

function cable(m,x,y,z,end,sag){
  let ax=x,ay=y
  for(let j=1;j<=9;j++){
    const t=j/9,bx=x+(end-x)*t,by=y-4*t*(1-t)*sag
    m.face([[ax,ay,z],[bx,by,z],[bx,by+.048,z],[ax,ay+.048,z]],metal)
    m.face([[ax,ay,z],[ax,ay,z+.047],[bx,by,z+.047],[bx,by,z]],metal)
    m.face([[ax,ay,z],[ax,ay+.048,z],[bx,by+.048,z],[bx,by,z]],metal)
    ax=bx;ay=by
  }
}
export function utilities(m,d){
  const {x,z,nx,nz}=d
  for(let j=-nz+1;j<nz;j++){
    const pz=z+j*96-(j?8:13)
    for(let i=-nx*2;i<=nx*2;i++){
      const px=x+i*48+3
      m.box(px,0,pz,.34,10.6,.34,0x67686a,.08)
      m.box(px,9.87,pz,.19,.21,3.2,metal)
      m.box(px,7.1,pz-.42,.89,1.49,.78,0x686d71,.12)
      m.box(px,1.08,pz,.36,1.17,.36,0xf9b63a)
      for(let s=-1;s<=1;s++){
        m.box(px,10,pz+s*1.22,.22,.46,.22,trim,.07)
        if(i<2*nx)cable(m,px,10.45,pz+s*1.22,px+48,1.15+.23*s)
      }
      if(i%2||Math.abs(i)===nx*2)continue
      const left=px-3-(i?8:10)
      m.box(left,0,pz,.23,5.94,.23,metal)
      m.box(left,5.75,pz+2.94,.23,.18,6,metal)
      m.box(left,4.8,pz+5.2,.35,.9,2.67,0x242a36,.13)
      for(const s of [-1,1])for(let k=-1;k<2;k++){
        const p=[]
        for(let a=0;a<10;a++){
          const angle=a*Math.PI*.2
          p.push([left+.182*s,5.25+.31*Math.sin(angle),pz+5.2+k*.81-.31*s*Math.cos(angle)])
        }
        m.face(p,k===1?0xff351d:k===0?0x503526:0x234139)
      }
    }
  }
}
