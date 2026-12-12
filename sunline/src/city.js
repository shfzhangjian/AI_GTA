import * as T from 'three'

// All four elevations share one orientation convention. The first facade looks
// south, and +u is always to the viewer's right when facing a facade.
const X = [0,1,0,-1], Z = [1,0,-1,0]
const SIZE = 2048
const rect = (x,y,w,h) => [(x+.8)/SIZE,1-(y+h-.8)/SIZE,(x+w-.8)/SIZE,1-(y+.8)/SIZE]
const shopRect = i => rect(i%4*512,Math.floor(i/4)*384,512,384)
const nameRect = i => rect(i%4*512,768+Math.floor(i/4)*128,512,128)
const artRect = i => rect(i*256,1536,256,512)
const labels = [
  ['LUNA','#05354a','#ffda9e'],['洛汐唱片','#b82e3b','#fff0bc'],['RIVIERA','#116268','#ffe8cd'],['海风剧场','#292135','#ffb28c'],
  ['KŌRI','#ebcc90','#442727'],['九里百货','#142f3b','#85ffe4'],['ECHO 84','#3c253a','#ff9975'],['MARÉ','#23598a','#fff7bb'],
  ['NORD','#17181b','#cecaba'],['湾区电讯','#2f6089','#eefbff'],['洛汐银行','#6c3832','#edda9e'],['LA VIDA','#d96446','#fff1d4'],
  ['花园食堂','#346447','#fff4b1'],['OCN–01','#172636','#c5f8fa'],['SOMI','#7062a6','#fff7ee'],['隆昌记','#941e27','#ffd391'],
  ['PORTO','#774338','#fdcd8a'],['VOLT','#183b44','#affc65'],['汐见亭','#27201e','#ffeab9'],['银海集团','#364b5c','#e4efff'],
  ['LINEA','#d7c8b0','#342621'],['ARROW','#222938','#f97035'],['南岸冰室','#eef1c6','#17807b'],['小野书店','#514635','#ffdda1']
]
function rng(seed){
  return () => ((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
}
function sheet(){
  const c=document.createElement('canvas')
  c.width=c.height=SIZE
  const g=c.getContext('2d'),tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  const fill=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  function fade(y,h,...colors){
    const grad=g.createLinearGradient(0,y,0,y+h)
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
    return grad
  }
  function disc(color,x,y,r){
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  function title(s,x,y,width,height,ink,style='900'){
    g.save()
    g.font=style+' '+height+'px "Arial", "Microsoft YaHei", sans-serif'
    g.textAlign='center';g.textBaseline='middle'
    g.fillStyle=ink;g.translate(x,y)
    g.scale(width/g.measureText(s).width,1);g.fillText(s,0,0)
    g.restore()
  }
  return {g,tex,fill,fade,disc,title}
}
function facadeSheet(){
  const {g,tex,fill,fade}=sheet(), r=rng(273)
  const tones=[
    ['#86b8d4','#4a778f','#233a4a'],['#89a9ba','#5c777f','#26303e'],['#b7c3c8','#59727b','#384955'],['#edc193','#938887','#41465a'],
    ['#e5ded1','#d2c2b0','#beac9e'],['#dededb','#c0bbad','#a8a398'],['#e1b9a3','#bd9183','#ab7c6d'],['#adc3c5','#92a6a6','#657776']
  ]
  for(let i=0;i<8;i++){
    g.save();g.translate(i%4*512,Math.floor(i/4)*1024)
    fill(fade(0,1024,...tones[i]),0,0,512,1024)
    // Distorted skyline silhouettes beneath the layered glazing.
    if(i<4) for(let j=0;j<43;j++){
      const h=120+r()*410
      fill('rgba(8,19,34,.14)',Math.floor(r()*512),1024-h,18+r()*59,h)
    }
    for(let y=0;y<1024;y+=64)for(let x=0;x<512;x+=64){
      const apartment=i>=4, left=apartment?x+10:x, top=apartment?y+8:y
      const w=apartment?44:64,h=apartment?40:64
      if(apartment){
        fill('#ffffff80',left-2,top-2,w+4,h+6)
        fill('#51473c',left-1,top-1,w+2,h+1)
        fill(fade(top,h,'#1b3040','#485462','#6c7373'),left,top,w,h)
        fill('#372c3526',x,y+53,64,3)
        fill('#090c2440',x,y+57,64,7)
        fill('#ffffff44',x,y,64,2)
      }
      const lit=r()<(apartment?.19:.12)
      if(lit){
        fill(fade(top,h,'#775b46',r()<.7?'#ffd391':'#ffe8be','#886250','#3e3435'),left,top,w,h)
        fill('#ffffd4',left+w*.26,top+h*.2,w*.44,2)
        fill('#3b292778',left+6+r()*22,top+h*.48,5,h*.5)
        for(let a=0;a<4;a++) fill('#2c192a55',left+r()*(w-12),top+h*.7,11,11)
      }else if(r()<.34){
        const n=Math.floor(3+r()*10)
        fill('#d4d8c135',left,top,w,n*3)
        for(let k=0;k<n;k++)fill('#1029343d',left,top+k*3,w,1)
      }
      fill('rgba(4,16,27,'+r()*.27+')',left,top,w,h)
      fill('#102133',left,top,2,h)
      fill('#e6f2fa65',left+2,top,1,h)
      fill('#0b1829',left,top,w,2)
      fill('#1c293b66',left,top+2,w,3)
      if(apartment||i===2){
        fill('#212936',left+w*.5,top,2,h)
        fill('#d0d8d9a8',left+w*.5+2,top,1,h)
      }
      if(!apartment){
        const belt=[4,12,17,7][i]
        fill('#162734aa',x,y+64-belt,64,belt)
        fill('#dee7ee91',x,y+64-belt,64,1)
        if(i===1||i===3){
          fill(i===1?'#d5ced0':'#997963',x+1,y,6,64)
          fill('#1c22365f',x+7,y,3,64)
        }
      }
    }
    for(let j=0;j<2200;j++)fill(j%2?'#1009110b':'#ffffff09',r()*512,r()*1024,1+r()*3,1+r()*7)
    g.restore()
  }
  return tex
}

// Roof plaques are a single extra batch. The grilles have raised frames and
// darker contact patches around the housings to remain readable in flight.
function roofSheet(){
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d'),tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  function paint(col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function circle(col,r){g.fillStyle=col;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()}
  for(let y=0;y<512;y+=256)for(let x=0;x<512;x+=256){
    g.save();g.translate(x+128,y+128)
    paint('#43494b',-128,-128,256,256)
    paint('#bab6ac',-114,-114,228,228)
    paint('#757777',-109,-109,218,218)
    circle('#45474b',104);circle('#b7b6ad',99);circle('#252b2e',94)
    for(let k=0;k<11;k++){
      g.rotate(2*Math.PI/11);g.beginPath();g.moveTo(-8,-6)
      g.quadraticCurveTo(-19,-54,1,-88);g.lineTo(28,-85)
      g.quadraticCurveTo(6,-61,10,-6)
      g.fillStyle='#757778';g.fill()
    }
    circle('#302f31',27);circle('#a29e94',19)
    g.strokeStyle='#464445';g.lineWidth=2
    for(let k=0;k<6;k++){
      g.beginPath();g.arc(0,0,31+10*k,0,Math.PI*2);g.stroke()
    }
    g.restore()
  }
  return tex
}
function streetSheet(){
  const {g,tex,fill,fade,disc,title}=sheet(),r=rng(512)
  for(let i=0;i<8;i++){
    g.save();g.translate(i%4*512,Math.floor(i/4)*384)
    const glow=['#ffb362','#e5836b','#ffe29d','#93d3d4','#d8be91','#da9384','#7fbdd6','#a2d3b1'][i]
    fill(fade(0,384,'#1a1518','#755a42',glow,'#332727','#0b1422'),0,0,512,384)
    const oval=(c,x,y,w,h)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
    const pot=(x,y,h)=>{
      fill('#664735',x-10,y-30,20,30)
      fill('#c89d6b',x-11,y-34,22,5)
      for(let j=0;j<28;j++){
        const dx=44*r()-22,dy=h*(.35+.65*r())
        g.strokeStyle=j%2?'#273528':'#413d1e'
        g.lineWidth=2
        g.beginPath();g.moveTo(x,y-33);g.lineTo(x+dx,y-dy);g.stroke()
        oval(j%2?'#283722':'#4d5627',x+dx,y-dy,2.4,9+r()*12)
      }
    }
    // Compose independent storefronts instead of repeating the same office aperture.
    if(i===0){
      // Hotel reception and two fluted brass walls.
      fill('#373129',0,78,512,170)
      for(let x=0;x<512;x+=7)if(x<180||x>332){
        fill('#c28047',x,80,3,166)
        fill('#ffdd98',x+1,80,1,166)
      }
      fill('#ffd789',176,80,2,166);fill('#ffd789',335,80,2,166)
      title('L U N A',256,139,98,46,'#ffce68')
      fill('#2b201a',163,219,178,68);fill('#ffc884',163,222,178,4)
      for(let x of [82,174,345,420])pot(x,302,157)
      for(let x of [92,388]){
        fill('#7f3428',x,242,70,62);fill('#b14f30',x,273,70,24)
      }
    }else if(i===1){
      fill('#723736',0,93,512,132)
      for(let x=0;x<512;x+=64){
        fill('#f4c795',x+6,96,44,114)
        oval('#171322',x+28,150,21,52)
        oval(x%128?'#e98549':'#d75241',x+28,150,8,20)
        for(let j=0;j<22;j++)fill(['#972914','#413444','#f5ba72','#1f2027'][Math.floor(r()*4)],x+2*j,224+r()*17,2,60)
        fill('#291913',x,276,60,39)
      }
    }else if(i===2||i===7){
      fill(i===2?'#715236':'#283126',0,88,512,158)
      for(let x=4;x<512;x+=80){
        fill('#211e19',x,111,68,85)
        for(let y=122;y<192;y+=11)for(let j=0;j<3;j++)
          fill('#dec096',x+4+j*20,y,8+r()*9,2)
      }
      fill('#2f1e18',0,213,512,5)
      fill(i===2?'#aa6644':'#1f3839',0,218,512,68)
      fill('#fcc371',0,221,512,4)
      for(let x=31;x<512;x+=76){
        fill('#321e1a',x-2,241,4,85);fill('#583527',x-23,237,46,9)
        fill('#ffefcc',x+2,220,7,17)
        for(let dx of [-24,22]){
          fill('#30211b',x+dx,214,3,109)
          fill('#30211b',x+dx-9,265,19,6)
        }
      }
      for(let x of [79,431])pot(x,313,157)
    }else if(i===5){
      fill('#e2cab1',0,70,512,216)
      for(let x of [36,90,156,354,420,476]){
        oval('#ae8174',x,135,6,16)
        fill('#37293d',x-11,152,23,65)
        for(let a of [-1,1]){
          fill('#37293d',x+a*13-2,157,4,67)
          fill('#472b31',x+a*6-3,217,6,72)
        }
        fill(['#d7714c','#253842','#626644'][Math.floor(r()*3)],x-12,167,25,53)
      }
      fill('#96674b',0,289,512,20)
    }else if(i===6){
      fill(fade(0,384,'#1e2528','#5b5c5a','#3d4448'),0,0,512,384)
      for(let y=8;y<384;y+=8){
        fill('#fffcda46',0,y,512,1)
        fill('#10161b',0,y+1,512,2)
      }
      for(let x=0;x<512;x+=170)fill('#1d1c20',x,0,4,384)
      title('24',250,163,69,140,'#ffd589b5','italic 900')
      title('P A R K I N G',250,265,112,36,'#ffe4b6b0')
      g.restore()
      continue
    }else{
      for(let x=18;x<512;x+=59){
        fill('#2c222568',x,99,50,190)
        for(let y=135;y<286;y+=50){
          for(let a=0;a<6;a++){
            const h=11+r()*30
            fill(['#382523','#503336','#374954','#bd866a','#e4bc8b'][Math.floor(r()*5)],x+a*8,y-h,7,h)
          }
          fill('#422a2b',x,y,52,4);fill('#fce6b4',x,y,52,1)
        }
      }
    }
    // Recessed ceiling pendants, second-surface reflections and bronzed glass doors.
    for(let x=38;x<512;x+=72){
      const y=72+r()*30
      fill('#2b2120',x,0,1,y)
      oval('#ffeaac',x,y,5,11)
      const grad=g.createRadialGradient(x,y,1,x,y,55)
      grad.addColorStop(0,'#ffd580dc');grad.addColorStop(1,'#ffd98900')
      fill(grad,x-54,y-55,108,110)
    }
    fill(fade(0,384,'#1b202cd9','#648b9b55','#13223728','#091424b7'),0,0,512,384)
    for(let x=0;x<512;x+=32)fill('#1726382e',x,104+r()*82,32,164)
    for(let x=0;x<512;x+=8)fill('#d9b78825',x,177,5,8)
    for(let x=0;x<510;x+=64){
      fill('#0c1723',x,0,5,384);fill('#caaf97',x+5,0,1,384)
      fill('#d7d3be12',x+7,0,10,384)
      fill('#e9ddc430',x+7,210,57,6)
    }
    fill('#101c24',0,48,512,9);fill('#a89a85',0,57,512,2)
    fill('#141d24',0,364,512,20)
    for(let x of [246,267]){
      fill('#241617',x-1,168,5,95);fill('#fce7b2',x,168,2,95)
    }
    g.restore()
  }
  labels.forEach(([s,b,c],i)=>{
    g.save();g.translate(i%4*512,768+Math.floor(i/4)*128)
    fill(b,0,0,512,128)
    if(i%3!==2){
      for(let y of [10,115])fill(c,10,y,492,2)
      if(i%3===0)for(let y of [16,109])fill(c,10,y,492,1)
    }
    if(i===0){
      for(let k=0;k<8;k++)fill(c,34-4*k,40+6*k,4*k+34,3)
      disc(c,78,64,27)
      title('L U N A',306,67,317,76,c,'bold italic')
    } else title(s,256,67,390,i%3===2?88:74,c,i%4===3?'italic bold':'900')
    g.restore()
  })
  // Vertical road-facing posters.
  for(let i=0;i<8;i++){
    const [s,b,c]=labels[[0,1,2,3,17,6,21,7][i]]
    g.save();g.translate(256*i,1536);g.beginPath();g.rect(0,0,256,512);g.clip()
    fill(b,0,0,256,512)
    title(s,128,54,207,49,c)
    title('L U O X I    C I T Y',128,102,170,13,c)
    if(i%2===0){
      fill(fade(132,267,'#e05242','#ffa873','#eeae82'),0,132,256,267)
      disc('#ffe3a5',148,258,86)
      for(let k=0;k<9;k++)fill('#f7996a',0,270+k*8,256,k*.65+1)
      for(let k=-4;k<7;k++){
        const h=17+r()*91
        fill(b,28+k*38,380-h,33,h)
        for(let j=0;j<5;j++)fill(c,30+k*38,380-h+j*6,22,2)
      }
      fill(b,0,362,256,39)
    }else{
      disc('#100f1b',110,267,137)
      g.lineWidth=1;g.strokeStyle='#9f917b88'
      for(let k=0;k<21;k++){
        g.beginPath();g.arc(110,267,60+k*3.5,0,Math.PI*2);g.stroke()
      }
      disc(c,110,267,52);disc(b,110,267,9)
    }
    title(['HOTEL','VINYL','BEACH','LIVE','WAVE','RADIO','DRIVE','CLUB'][i],128,446,207,44,c,'italic bold')
    title('S U N L I N E    /    0'+(i+1),128,488,141,14,c)
    g.restore()
  }
  return tex
}

// The helicopter samples the actual horizontal faces of the block beneath it,
// including roof machinery, ledges, canopy overhangs and antenna tips.
const roofs=new Map()
const key=(x,z)=>Math.floor(x/80)*256+Math.floor(z/80)
function registerRoof(x,y,z,w,l){
  for(let ix=Math.floor((x-w*.5)/80);ix<=Math.floor((x+w*.5)/80);ix++)
    for(let iz=Math.floor((z-l*.5)/80);iz<=Math.floor((z+l*.5)/80);iz++){
      const k=ix*256+iz
      if(!roofs.has(k))roofs.set(k,[])
      roofs.get(k).push({x,z,y,w:w*.5,l:l*.5})
    }
}
export function roofAt(x,z){
  const list=roofs.get(key(x,z))
  if(!list)return 0
  for(const p of list)if(Math.abs(x-p.x)<=p.w&&Math.abs(z-p.z)<=p.l)return p.y
  return 0
}

// Chunk meshes by quadrant and surface. Shared indices keep the static detail
// affordable, while chunky frustum culling leaves offscreen districts alone.
class Batch{
  constructor(mat){
    this.mat=mat
    this.pos=[];this.idx=[];this.uv=[];this.nor=[];this.col=[]
    this.rgb=new T.Color()
  }
  quad(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,nx,ny,nz,color,uv){
    const i=this.pos.length/3
    this.pos.push(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz)
    this.idx.push(i,i+1,i+2,i+2,i+3,i)
    const {r,g,b}=this.rgb.set(color)
    for(let k=0;k<4;k++){
      this.nor.push(nx,ny,nz)
      this.col.push(r,g,b)
    }
    if(uv)this.uv.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3])
  }
  front(x,y,z,d,w,h,c,uv){
    const u=Z[d]*w/2,v=-X[d]*w/2
    this.quad(x-u,y,z-v,x+u,y,z+v,x+u,y+h,z+v,x-u,y+h,z-v,X[d],0,Z[d],c,uv)
  }
  cap(x,y,z,w,l,c,up=1,uv){
    if(up===1)registerRoof(x,y,z,w,l)
    const a=x-w/2,b=x+w/2,f=z+l*.5*up,t=z-l*.5*up
    this.quad(a,y,f,b,y,f,b,y,t,a,y,t,0,up,0,c,uv)
  }
  box(x,y,z,w,h,l,c,base=true){
    for(let i=0;i<4;i++)this.front(x+X[i]*w/2,y,z+Z[i]*l/2,i,i%2?l:w,h,c)
    this.cap(x,y+h,z,w,l,c)
    if(base)this.cap(x,y,z,w,l,c,-1)
  }
  mount(group,name,shadow){
    if(!this.pos.length)return
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(this.nor,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.col,3))
    if(this.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geo.setIndex(this.idx);geo.computeBoundingSphere()
    const m=new T.Mesh(geo,this.mat)
    m.castShadow=shadow;m.receiveShadow=!this.mat.isMeshBasicMaterial
    m.name=name;m.matrixAutoUpdate=false;group.add(m)
  }
}
const palettes=[
  [0xe3ac92,0x288789,0xffebcd,0xa4463b],
  [0xf0ce91,0xaa604f,0xffe6bb,0x214356],
  [0xa3ccbe,0x205774,0xffefce,0xe18464],
  [0xe29584,0x7c3442,0xffddad,0x373454],
  [0xc0b7ad,0x3d505d,0xdcd4c6,0x854d44],
  [0x8ea5a8,0x273c4a,0xc5d0c6,0x97744e],
  [0xcba484,0x844942,0xe3c49e,0x473a3a],
  [0xa9a2a3,0x372d42,0xcdc4ab,0x313947]
]
export function buildCity(scene){
  roofs.clear()
  const r=rng(3174319), int=n=>Math.floor(r()*n)
  const world=new T.Group();world.name='洛汐市 / 建筑'
  const facades=facadeSheet(), streets=streetSheet()
  const trim=new T.MeshStandardMaterial({vertexColors:true,roughness:.73,metalness:.12})
  const glass=new T.MeshStandardMaterial({map:facades,vertexColors:true,metalness:.27,roughness:.34,envMapIntensity:.76})
  const lit=new T.MeshBasicMaterial({map:streets,vertexColors:true,color:new T.Color(1.65,1.57,1.5)})
  const strip=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(3.7,3.4,3.1)})
  const fans=new Batch(new T.MeshStandardMaterial({map:roofSheet(),vertexColors:true,roughness:.74}))
  let shell,wall,sign,light
  function openChunk(){
    shell=new Batch(trim);wall=new Batch(glass);sign=new Batch(lit);light=new Batch(strip)
  }
  function closeChunk(name,shadow=true){
    shell.mount(world,name+' 围护结构',shadow)
    wall.mount(world,name+' 楼面',shadow)
    sign.mount(world,name+' 灯箱',false)
    light.mount(world,name+' 灯带',false)
  }
  // Local facade helpers. Outward coordinate is measured from footprint centre.
  function facing(x,z,d){
    const a=X[d],b=Z[d]
    return {
      box(u,y,t,w,h,l,c){shell.box(x+a*t+b*u,y,z+b*t-a*u,d%2?l:w,h,d%2?w:l,c)},
      panel(u,y,t,w,h,c){shell.front(x+a*t+b*u,y,z+b*t-a*u,d,w,h,c)},
      sign(u,y,t,w,h,uv,c=0xffffff){sign.front(x+a*t+b*u,y,z+b*t-a*u,d,w,h,c,uv)},
      band(u,y,t,w,h,c){light.front(x+a*t+b*u,y,z+b*t-a*u,d,w,h,c)}
    }
  }
  function glazing(x,y,z,w,l,h,style,rows,brightness=0xffffff){
    for(let d=0;d<4;d++){
      const wide=(d%2?l:w),cols=Math.max(2,Math.round(wide/(style<4?3.5:3.9)))
      const step=wide/cols
      for(let k=0;k<cols;k+=8){
        const n=Math.min(8,cols-k),u=(k+n/2)*step-wide/2
        for(let row=0;row<rows;row+=16){
          const m=Math.min(16,rows-row)
          const uv=rect(style%4*512+int(9-n)*64,Math.floor(style/4)*1024+(16-m)*64,n*64,m*64)
          wall.front(x+X[d]*w/2+Z[d]*u,y+h*row/rows,z+Z[d]*l/2-X[d]*u,d,n*step,h*m/rows,brightness,uv)
        }
      }
    }
  }
  function spire(x,z,y,height,tint){
    shell.box(x,y,z,.48,height*.4,.48,tint,false)
    shell.box(x,y+height*.4,z,.18,height*.6,.18,0x60616a,false)
    light.box(x,y+height,z,.39,.49,.39,0xff241d,false)
  }
  function gantry(x,z,y,w,l){
    const s=Math.min(5.4,w*.33,l*.33)
    const along=w<l
    for(let n of [-1,1]){
      const a=x+(along?0:w*.25*n),b=z+(along?l*.25*n:0)
      shell.box(a,y,b,s+.22,.87,s+.22,0x54575a,false)
      fans.cap(a,y+.89,b,s,s,0xffffff,1,[0,0,1,1])
      shell.box(a+s*.5,y+.2,b,s*.25,.23,s*.53,0xbdb7ac,false)
    }
    shell.box(x,y+.045,z,along?.49:w*.5,.33,along?l*.5:.49,0x7a7b80,false)
  }
  // Each civic lot has an unbroken pedestrian-level podium.
  function retail(x,z,pal,beach,hotel){
    const [stucco,dark,cream,accent]=pal
    shell.box(x,-.1,z,50,6.24,50,dark,false)
    shell.box(x,5.75,z,50.55,.32,50.55,cream)
    for(let d=0;d<4;d++){
      const face=facing(x,z,d),home=hotel&&d===3
      const ids=home?[1,0,2,22]:Array.from({length:4},(_,k)=>(k*7+int(5)+d*4+Math.round(x/80)+33)%24)
      for(let k=0;k<4;k++){
        const u=k*12.5-18.75, id=ids[k],sunshade=beach||r()>.53
        const store=[0,1,2,1,5,4,1,7,5,3,0,7,2,6,5,4,0,3,2,0,5,6,2,4][id]
        face.sign(u,.24,25.025,12.18,3.63,shopRect(store),0xd2c9be)
        face.box(u-6,.15,25.06,.46,5.54,.29,stucco)
        face.box(u,3.76,25.20,12.22,1.78,.51,id%2?accent:dark)
        face.box(u,3.68,sunshade?25.68:25.31,12.32,.21,sunshade?1.62:.84,home?dark:cream)
        face.band(u,3.69,sunshade?26.495:25.737,12.11,.048,beach?0xffbd6d:0xffe3c3)
        const span=home&&id===0?9.4:5.2+r()*2.7
        if(home&&id===0){
          for(let j=-2;j<=2;j++)
            face.band(u,4.55+.16*j,25.465,9.5-Math.abs(j)*1.56,.063,0xffcc86)
        }else face.sign(u,3.935,25.465,span,1.55,nameRect(id))
        if(store!==6){
          for(let j of [-1,1])face.panel(u+j*3.04,.16,25.075,.11,3.53,0x28252a)
          if(store===2||store===7){
            face.box(u,3.23,25.06,11.82,.1,.13,0x5e3425)
            for(let j of [-4,-3,-2,2,3,4])face.panel(u+j,.15,25.09,.084,.63,0x503b28)
          }
        }
        if(sunshade){
          for(let j=-1;j<=1;j++)
            light.box(x+X[d]*26.12+Z[d]*(u+j*3.55),3.645,z+Z[d]*26.12-X[d]*(u+j*3.55),.21,.037,.21,0xffc578,false)
        }
      }
      face.box(24.78,.15,25.06,.43,5.54,.31,stucco)
      if(r()<.57||home){
        // Two-sided illuminated banner projecting over the sidewalk.
        const u=home?-12.5:r()<.5?12.5:-12.5,poster=artRect(home?0:int(8))
        face.box(u,5.24,26.02,.37,4.5,2.26,dark)
        for(let n of [-1,1]){
          const b=(d+n+4)%4
          sign.front(x+X[d]*26.04+Z[d]*(u+n*.193),5.35,z+Z[d]*26.04-X[d]*(u+n*.193),b,2.11,4.24,0xffffff,poster)
        }
        face.band(u,5.32,27.16,.159,4.32,0xffc289)
      }
    }
  }
  function hotelWing(x,z,y,w,l,n,pal,luna){
    const [stucco,dark,cream,accent]=pal,h=n*3.28
    glazing(x,y,z,w,l,h,luna?5:4+int(4),n,luna?0xffe9d4:0xffffff)
    shell.cap(x,y+h,z,w,l,dark)
    // Streamline Moderne balconies, belt courses and a stepped roof.
    for(let i=1;i<=n;i++){
      shell.box(x,y+3.28*i-.24,z,w+.94,.28,l+.94,i===n?dark:cream)
      if(i!==n&&i%2===1)shell.box(x,y+3.28*i+.05,z,w+.65,.48,l+.65,stucco)
    }
    shell.box(x,y+h+.06,z,w*.73,1.38,l*.8,stucco,false)
    shell.box(x,y+h+1.45,z,w*.75,.18,l*.82,cream)
    shell.box(x,y+h+1.63,z,w*.55,1.62,l*.56,accent,false)
    gantry(x,z,y+h+3.25,w*.55,l*.56)
    for(let d=0;d<4;d++){
      const f=facing(x,z,d),width=d%2?l:w,t=(d%2?w:l)/2
      for(let side of [-1,1])f.box(side*(width/2-.68),y,t+.12,1.32,h+.49,.83,stucco)
      if(width<20||(!luna&&r()<.48))continue
      const u=luna&&d===3?-6.25:0
      f.box(u,y,t+.14,6,h+3,1,stucco)
      f.box(u,y+.03,t+.69,4.35,h+3.68,.48,dark)
      for(let j=-1;j<=1;j++){
        f.box(u+j*1.37,y+.13,t+.95,.38,h+4.72-Math.abs(j)*.7,.44,cream)
        f.band(u+j*1.37,y+.43,t+1.19,.103,h+4.15-Math.abs(j)*.7,0xffb879)
      }
      const id=luna?0:[2,3,7,11,16][int(5)]
      f.box(u,y+.63,t+1.2,11.24,2.92,.53,dark)
      f.sign(u,y+.71,t+1.48,11.03,2.76,nameRect(id))
      f.band(0,y+h-.18,t+.49,width-1.5,.088,luna?0x61fff6:0xffce85)
    }
  }
  function tower(x,z,y,w,l,n,style,pal,landmark=false){
    const [stucco,dark,cream,accent]=pal,h=n*3.52
    glazing(x,y,z,w,l,h,style,n)
    shell.cap(x,y+h,z,w,l,dark)
    for(let i of [-1,1])for(let j of [-1,1])
      shell.box(x+i*(w/2-.19),y,z+j*(l/2-.19),.69,h+.58,.69,style%2?stucco:dark,false)
    const strips=style===1?6:style===2?3:8
    for(let k=strips;k<n;k+=strips){
      shell.box(x,y+k*3.52-.22,z,w+.6,.48,l+.6,style%2?dark:stucco)
    }
    shell.box(x,y+h-.19,z,w+.58,.85,l+.58,cream)
    const crown=landmark?7:1.7+r()*3
    shell.box(x,y+h+.66,z,w*.78,crown,l*.77,dark,false)
    shell.box(x,y+h+.66+crown,z,w*.53,2.68,l*.52,stucco,false)
    gantry(x,z,y+h+3.34+crown,w*.53,l*.52)
    if(landmark||r()<.35)spire(x,z,y+h+3.32+crown,landmark?21:5+r()*6,dark)
    const id=[8,10,13,17,19,20,21][int(7)]
    for(let d=0;d<4;d++){
      const f=facing(x,z,d),width=d%2?l:w,t=(d%2?w:l)/2
      f.band(0,y+h+.05,t+.306,width,.18,style%2?0xffb553:0x73d4ff)
      if(landmark||style===1||style===3){
        for(let n of [-1,1]){
          const u=n*width*.28
          f.box(u,y,t+.15,.92,h+1.82,.86,accent)
          if(landmark)f.band(u,y+.25,t+.60,.23,h+1.14,0xffbf75)
        }
      }
      if(n>14&&(landmark||d%2)){
        f.box(0,y+h-5.38,t+.51,12.84,3.28,.51,dark)
        f.sign(0,y+h-5.34,t+.78,12.64,3.16,nameRect(id))
      }
    }
  }
  function block(i,j){
    const x=-280+i*80,z=-280+j*80
    const beach=i===0,hotel=beach&&j===6
    const cbd=i>=2&&i<=5&&j>=1&&j<=5
    const pal=palettes[hotel?0:beach?(j*3+1)%4:4+int(4)]
    retail(x,z,pal,beach,hotel)
    if(beach){
      hotelWing(x-11,z,6.14,26,47,hotel?4:3+int(4),pal,hotel)
      tower(x+13.7,z,6.14,19.8,42,5+int(7),int(4),pal)
      return
    }
    if(i===3&&j===3){
      // The double cantilever over the exchange is a navigation landmark.
      for(let n of [-1,1])tower(x+n*13,z,6.14,20.6,36,n<0?38:43,1,pal,true)
      shell.box(x,116,z,47.55,6.4,13,pal[1])
      shell.box(x,122.4,z,48,.62,13.6,pal[2])
      for(let d of [0,1,2,3]){
        const front=facing(x,z,d)
        const dist=d%2?23.765:6.513, width=d%2?12.90:47
        front.band(0,116.45,dist,width,.3,0xffd469)
        if(d%2)front.sign(0,118.12,dist,11,2.75,nameRect(19))
      }
      return
    }
    if(cbd&&r()<.66){
      const n=16+int(17)
      tower(x,z,6.14,42,40,n,int(4),pal,n>28)
      return
    }
    const split=r()<.5
    for(let n of [-1,1]){
      const a=x+(split?0:n*12.54),b=z+(split?n*12.54:0)
      const w=split?46:22,l=split?22:46
      if(!cbd&&r()<.35){
        hotelWing(a,b,6.14,w,l,3+int(5),pal,false)
      }else{
        tower(a,b,6.14,w,l,cbd?8+int(16):5+int(i===1?10:13),int(cbd?4:8),pal)
      }
    }
  }
  for(let i=0;i<8;i+=2)for(let j=0;j<8;j+=2){
    openChunk()
    for(let a=0;a<2;a++)for(let b=0;b<2;b++)block(i+a,j+b)
    closeChunk('街区 '+i+'-'+j)
  }
  // Distant skyline is shallow on the shore side to preserve sunset views.
  for(let d of [0,1,2]){
    openChunk()
    for(let row=0;row<3;row++)for(let a=0;a<17;a++){
      const u=-320+a*43+r()*7,t=398+row*48+r()*16
      const x=d===1?t:u,z=d===1?u:t*Z[d]
      if(x< -309)continue
      const levels=4+int(x< -188?8:row?32:15),w=23+r()*14,l=24+r()*11
      const h=levels*3.6
      glazing(x,-3,z,w,l,h+3,int(5),levels,0xb9c1ce)
      shell.cap(x,h,z,w,l,0x868583)
      shell.box(x,h,z,w*.7,2+r()*4,l*.65,0x777572,false)
      if(levels>18)spire(x,z,h+4,8+r()*14,0x645f65)
    }
    closeChunk('远景 '+d,false)
  }
  fans.mount(world,'空调外机',false)
  for(const list of roofs.values())list.sort((a,b)=>b.y-a.y)
  scene.add(world)
  return world
}
