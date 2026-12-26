import * as T from 'three'

// A profile row sets temple, cheek, chin and jaw widths in millimetres.
// Features are placed on the same anatomical surface in portrait coordinates.
const profiles=[
  {shape:[142,138,129,97],skin:'#f3af7e',hair:0x291d2b,lit:0x54303a,brow:'#351c22',iris:'#934a20',glint:'#ffbb58',eyes:50,width:26,height:18,slant:-2,browW:9,nose:23,lip:37,grin:.66},
  {shape:[134,140,122,73],skin:'#ffcfad',hair:0x893927,lit:0xd36a35,brow:'#823922',iris:'#096885',glint:'#4eeae5',eyes:54,width:27,height:22,slant:1,browW:6,nose:17,lip:33,grin:.8},
  {shape:[141,145,134,103],skin:'#b96a49',hair:0x281827,lit:0x4c2634,brow:'#331a1c',iris:'#704027',glint:'#ffbc65',eyes:53,width:26,height:19,slant:4,browW:10,nose:25,lip:41,grin:.83},
  {shape:[129,130,116,78],skin:'#ffd4ae',hair:0x422031,lit:0x813858,brow:'#572635',iris:'#466b4d',glint:'#c1f284',eyes:49,width:25,height:17,slant:3,browW:6,nose:16,lip:32,grin:.55},
  {shape:[139,143,131,105],skin:'#e9ac83',hair:0x838493,lit:0xc2c4d1,brow:'#544655',iris:'#326b8e',glint:'#abdfe6',eyes:52,width:24,height:15,slant:-3,browW:10,nose:24,lip:37,grin:.67},
  {shape:[136,135,118,91],skin:'#9f573e',hair:0x211926,lit:0x43262b,brow:'#251621',iris:'#683f31',glint:'#d88945',eyes:51,width:26,height:21,slant:2,browW:7,nose:22,lip:39,grin:.78}
]
const {sin,cos,max,min,exp,abs,PI}=Math
const sat=x=>min(1,max(0,x))
const ease=x=>(x=sat(x),x*x*(3-2*x))
const bump=(x,y,ax,ay)=>exp(-((x/ax)**2+(y/ay)**2))
const shapes=new Map()

function sculpt(i){
  const {shape:[temple,cheek,jaw,chin],nose,eyes}=profiles[i]
  const rings=[
    [-143,4,6,-47],[-137,chin*.58,66,-42],[-120,chin,103,-24],[-89,jaw,129,-12],
    [-46,cheek,145,-4],[0,temple,153,1],[52,temple*.98,151,2],[90,temple*.9,124,4],[135,61,77,9],[153,2,4,12]
  ]
  const points=[],tri=[],uv=[],morphs=[[],[],[],[]]
  // Use a smooth cubic cross section so a turn in profile reads as a chin,
  // cheekbone, orbital socket and nasal bridge without separate floating pieces.
  const cols=43,rows=39
  for(let row=0;row<=rows;row++){
    const h=-143+296*row/rows
    let k=0
    while(k<rings.length-2&&h>rings[k+1][0])k++
    const [a,b,c,d]=[rings[max(0,k-1)],rings[k],rings[k+1],rings[min(rings.length-1,k+2)]]
    const t=(h-b[0])/(c[0]-b[0])
    const smooth=j=>b[j]+.5*t*(c[j]-a[j]+t*(2*a[j]-5*b[j]+4*c[j]-d[j]+t*(3*(b[j]-c[j])+d[j]-a[j])))
    const rx=smooth(1),rz=smooth(2),off=smooth(3)
    for(let j=0;j<cols;j++){
      const theta=PI*(j/(cols-1)-.5)
      const x=rx*sin(theta),u=abs(x)
      const cheekbone=bump(u-75,h+38,43,28)
      const socket=bump(u-eyes,h-5,30,21)
      const forehead=bump(u-eyes,h-34,42,16)
      const lips=bump(x,h+67,42,14)
      const sculptedNose=bump(x,h+31,nose*.89,14)*(.68*nose)+bump(x,h+11,13,33)*10+
           bump(u-nose*.66,h+34,10,8)*4.6
      const z=off-rz*cos(theta)-sculptedNose-6*cheekbone+3.1*socket-4*forehead-4.1*lips-
        6*bump(x,h+106,41,21)
      const drop=ease((-h-38)/68)
      points.push(x*.001,h*.001,z*.001)
      uv.push(.5-x/320,(h+160)/320)
      morphs[0].push(0,-.015*drop,.003*drop+.007*lips)
      morphs[1].push(.003*x/100*cheekbone,.005*cheekbone,-.004*cheekbone)
      morphs[2].push(0,.005*forehead,-.002*forehead)
      morphs[3].push(0,0,-.0021*socket)
      if(row&&j){
        const p=row*cols+j
        tri.push(p-cols-1,p-1,p-cols,p-cols,p-1,p)
      }
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setIndex(tri)
  mesh.setAttribute('position',new T.Float32BufferAttribute(points,3))
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  mesh.morphTargetsRelative=true
  mesh.morphAttributes.position=morphs.map(arr=>new T.Float32BufferAttribute(arr,3))
  mesh.computeVertexNormals()
  return mesh
}

// Hair, ears, helmet and knit details stay in the rigid suit draw. The top
// profile of the goggles sits well above the brows even on the helmeted skier.
export function winterHead({loft,oval,strip},i,coat,mid,dark,accent) {
  const {hair,lit,skin}=profiles[i],ink=0x152443,white=0xfff8e8
  const helmet=i===2||i===5
  const cap=i===1?white:coat
  const trim=i===3?0x293554:i===1?coat:mid
  const ear=i===0?0xe69037:i===1?white:i===3?0xffba75:ink
  const lock=(x,y,z,dx,length,w,depth,col=hair,sweep=0)=>{
    loft(col,x,y,z,[
      [-length,w*.08,depth*.21,.68,sweep,dx],
      [-length*.77,w*.59,depth*.72,.88,sweep*.74,dx*.59],
      [-length*.35,w,depth,1,sweep*.2,dx*.14],
      [0,w*.9,depth*.91,.8,0,0],
      [.011,w*.4,depth*.41,.55,0,0]
    ],9)
  }
  // Nape and short side burns.
  oval(hair,0,.02,.054,.155,.161,.128,18,10)
  for(const s of [-1,1]){
    oval(skin,s*.139,-.015,.002,.021,.051,.037)
    lock(s*.136,.084,-.046,-s*.012,.167,.031,.053,hair,-.024)
    lock(s*.119,.078,-.085,s*.001,.101,.021,.027,lit,-.021)
    oval(ink,s*.151,.006,.011,.033,.075,.075)
    oval(ear,s*.169,.008,.01,.031,.061,.062)
    oval(i===1?accent:trim,s*.189,.009,.01,.016,.046,.045)
    oval(i===1?white:accent,s*.202,.011,.009,.007,.022,.022,8,4)
  }
  // Four distinct hair silhouettes, including rope braids and a tucked bob.
  if(i===0||i===4){
    for(let j=0;j<6;j++){
      const x=-.112+j*.042
      const z=-.141+.56*x*x/.14
      lock(x,.081,z,i===0?.029:-.026,.041+.011*sin(j*1.77),.029,.02,hair,-.009)
      lock(x-.008,.078,z-.015,i===0?.026:-.02,.032+.009*sin(j*1.77),.007,.006,lit,-.006)
    }
    for(let j=-3;j<=3;j++) lock(j*.033,.05,.149-j*j*.005,.018,.139+.014*sin(j),.035,.034)
  }else if(i===1){
    for(const s of [-1,1]){
      lock(s*.058,.078,-.131,s*.058,.064,.047,.023)
      lock(s*.046,.069,-.153,s*.052,.045,.019,.009,lit,.018)
      lock(s*.106,.056,-.105,s*.019,.151,.018,.017,hair,-.013)
      // Alternating convex links make each plait read from front and back.
      for(let j=0;j<6;j++){
        const z=.101+j*.011,x=s*(.119+.009*j)
        oval(j%2?hair:lit,x+s*.009*(j%2?1:-1),-.063-j*.031,z,.039-j*.0018,.048,.041,9,5)
        oval(j%2?lit:hair,x-s*.013*(j%2?1:-1),-.074-j*.031,z-.015,.025,.031,.027,9,5)
      }
      oval(accent,s*.165,-.237,.159,.038,.022,.045,10,5)
      lock(s*.166,-.241,.155,s*.017,.064,.032,.033,hair,.02)
    }
  }else if(i===2||i===5){
    for(let j=-5;j<=5;j++){
      const x=j*.023
      oval(j%3?hair:lit,x,.077+.004*sin(j*1.1),-.136+x*x*3.62,.027,.027,.032,9,5)
    }
    for(let j=-3;j<=3;j++)oval(hair,j*.036,-.067+.01*sin(j*1.58),.132-.005*j*j,.046,.04,.048)
    for(const s of [-1,1]){
      oval(hair,.124*s,.03,-.089,.029,.039,.036)
      oval(0xffc475,s*.16,-.046,-.017,.011,.013,.012)
    }
  }else{
    for(const s of [-1,1]){
      lock(s*.116,.083,.032,s*.043,.229,.051,.093,hair,.028)
      lock(s*.121,.09,-.065,s*.039,.234,.034,.051,lit,.029)
      lock(s*.105,.086,-.11,s*.036,.184,.024,.035,hair,-.006)
      for(let j=0;j<3;j++)lock(s*(.024+j*.04),.031,.152-j*.009,s*.023,.187-.012*j,.039,.053)
    }
    for(let j=0;j<5;j++)lock(-.078+j*.041,.098,-.146+.012*abs(j-2),-.05,.085-.009*j,.033,.031,hair,-.007)
    for(let j=0;j<2;j++)strip(0xffcb5b,.116,.028+j*.011,-.139,.033,.005,.005,-.42)
    // Tortoiseshell rims follow the temples in 3D, with a floating brass bridge.
    for(const s of [-1,1]){
      for(const half of [-1,1]){
        const rim=[]
        for(let n=0;n<=16;n++){
          const t=PI*(n/16-.5),x=s*.051+half*.041*cos(t)
          rim.push([.01+.035*sin(t),.0032/max(.25,cos(t)),.0034,1,-.172+x*x*2.19,x])
        }
        loft(0x3a1b25,0,0,0,rim,6)
      }
      oval(0xffbb75,s*.092,.017,-.155,.005,.005,.006,8,4)
      loft(0x3a1b25,0,0,0,[[.011,.004,.009,1,-.057,s*.149],
        [.017,.005,.008,1,-.121,s*.132],[.02,.005,.005,1,-.154,s*.092]],6)
    }
    strip(0xba713d,0,.017,-.172,.023,.006,.005)
  }
  if(!helmet){
    const brim=i===3?0x303653:i===1?white:dark
    const top=i===3?.203:.223
    loft(cap,0,0,0,[
      [.069,.162,.176],[.121,.168,.182],[.16,.144,.164],[.191,.108,.125,1,.009],
      [top,.051,.074,1,.027,.013],[top+.004,.017,.036,1,.035,.018]
    ],22)
    loft(brim,0,0,0,[[.062,.162,.174],[.065,.173,.186],[.083,.176,.19],[.118,.171,.184],[.126,.157,.174]],22)
    loft(i===1?coat:accent,0,0,0,[[.075,.176,.19],[.086,.177,.192]],22)
    loft(i===1?accent:white,0,0,0,[[.134,.162,.179],[.148,.155,.172]],22)
    for(let j=0;j<32;j++){
      const a=PI*2*j/32
      oval(i===1?0xeee4d0:trim,.171*cos(a),.105,.184*sin(a),.006,.016,.006,5,3)
    }
    if(i===3){
      for(const s of [-1,1]){
        oval(mid,.117*s,.178,.031,.051,.061,.061)
        oval(coat,.118*s,.183,.022,.046,.054,.057)
        oval(white,.124*s,.186,-.021,.031,.035,.017)
      }
    }else{
      oval(accent,.018,.238,.039,.057,.054,.056,13,7)
      for(let j=0;j<8;j++)oval(accent,.018+.041*cos(j*.785),.246+.016*sin(j*2.1),.039+.04*sin(j*.785),.019,.021,.019,6,4)
    }
    // Stitched mountain patch and back tab.
    strip(trim,.001,.097,.191,.068,.042,.009)
    strip(white,.001,.097,.198,.042,.013,.007)
    if(i===0){
      strip(white,0,.103,-.192,.079,.059,.01)
      strip(ink,0,.103,-.199,.071,.05,.006)
      strip(white,-.011,.105,-.205,.008,.039,.005,-.63)
      strip(white,.01,.105,-.205,.008,.039,.005,.63)
      oval(accent,-.021,.116,-.206,.006,.006,.003,6,4)
    }else{
      for(let j=0;j<3;j++)strip(i===1?accent:white,-.012,.103,-.195,.008,.058,.005,j*PI/3)
      oval(i===1?coat:accent,-.012,.103,-.201,.012,.012,.005,8,4)
    }
  }else{
    loft(coat,0,0,0,[[.072,.173,.187],[.123,.17,.184],[.166,.138,.151],[.203,.071,.084],[.216,.018,.023]],22)
    loft(ink,0,0,0,[[.074,.177,.19],[.111,.177,.19]],22)
    loft(accent,0,0,0,[[.083,.179,.191],[.094,.178,.191]],22)
    strip(white,0,.092,.191,.062,.024,.01)
    for(let j=-1;j<=1;j++)strip(ink,j*.035,.147,.168,.014,.036,.008)
    // Raised goggles, amber or glacier-tinted lens with bright upper reflection.
    strip(ink,0,.122,-.185,.091,.057,.052)
    for(const s of [-1,1]){
      const x=s*.07
      oval(ink,x,.118,-.173,.091,.055,.033,14,8)
      oval(i===2?0x0e4673:0x9a3b22,x,.119,-.186,.083,.046,.031,14,8)
      oval(i===2?0x21bedc:0xf98734,x,.127,-.192,.078,.034,.029,14,8)
      oval(i===2?0x8bf9fa:0xffcf6e,x,.141,-.204,.061,.013,.013,12,6)
      strip(0xd2ffff,x,.125,-.221,.011,.045,.004,-.58)
      strip(white,x-.018,.12,-.221,.005,.032,.004,-.58)
    }
  }
}

const portraitSize=448
const underpainting=new Map()
function sheet(){
  const surface=typeof OffscreenCanvas==='function'?new OffscreenCanvas(portraitSize,portraitSize):document.createElement('canvas')
  surface.width=surface.height=portraitSize
  const c=surface.getContext('2d')
  c.scale(portraitSize/320,portraitSize/320)
  c.translate(160,160)
  return c
}
function oval(c,x,y,rx,ry,color,a=0){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,rx,ry,a,0,PI*2)
  c.fill()
}
function glow(c,x,y,rx,ry,col){
  c.save()
  c.translate(x,y)
  c.scale(rx,ry)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,col)
  g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g
  c.fillRect(-1,-1,2,2)
  c.restore()
}
function stroke(c,color,width){
  c.strokeStyle=color
  c.lineWidth=width
  c.lineCap='round'
  c.lineJoin='round'
  c.stroke()
}
function skinTone(i){
  if(underpainting.has(i))return underpainting.get(i)
  const p=profiles[i],c=sheet(),dark=i===2||i===5
  c.fillStyle=p.skin;c.fillRect(-160,-160,320,320)
  const shade=c.createLinearGradient(0,-85,0,133)
  shade.addColorStop(0,'#883b31ad')
  shade.addColorStop(.24,'#a4452d00')
  shade.addColorStop(.67,'#e47b4200')
  shade.addColorStop(1,'#a3352c75')
  c.fillStyle=shade;c.fillRect(-160,-160,320,320)
  glow(c,0,9,144,140,dark?'#ffae6536':'#fff4c659')
  for(const s of [-1,1]){
    glow(c,128*s,6,51,126,'#a741354b')
    glow(c,78*s,32,53,33,dark?'#d3443655':'#ff574e75')
    glow(c,p.eyes*s,-8,41,26,'#ae463450')
    glow(c,p.eyes*s,15,27,17,'#ffd3ad46')
    glow(c,p.nose*s*.73,12,12,24,'#9a4d3217')
    if(i===1||i===0||i===4){
      for(let j=0;j<(i===1?12:6);j++){
        const x=s*(40+(j*37+(s+1)*5)%59),y=22+9*sin(j*32+s)+(j%3)*5
        oval(c,x,y,1.3+(j%3)*.41,1.25+(j%2)*.46,i===1?'#ae533987':'#a4462c5e')
      }
    }
  }
  glow(c,0,31,p.nose*1.7,18,dark?'#ed684878':'#fc6c5883')
  glow(c,0,30,10,7,'#fff3bb8c')
  glow(c,0,42,p.nose*.98,5,'#7f332c48')
  for(const s of [-1,1]) oval(c,p.nose*.55*s,38,4.1,1.85,dark?'#5120219d':'#9a3e327a',s*.21)
  oval(c,-3,27,4,1.8,'#fff9d891',-.12)
  glow(c,0,66,52,17,'#d0524c32')
  if(i===3)oval(c,82,25,2.4,2.1,'#62222eb8')
  if(i===4){
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      c.fillStyle='#665452'
      c.beginPath();c.moveTo(-2,52);c.quadraticCurveTo(18,37,42,52)
      c.quadraticCurveTo(53,61,55,48);c.quadraticCurveTo(50,71,24,58)
      c.lineTo(0,56);c.fill();c.restore()
    }
  }
  underpainting.set(i,c.canvas)
  return c.canvas
}

// Paint a single eyelid in local coordinates. The iris is clipped by two
// independent lids, so a blink preserves the highlights and closes naturally.
function eye(c,i,p,s,state){
  const {blink,shock,ache,grin,wind,look,lift,side,relief}=state
  const flex=1+.2*s*side
  const tilt=p.slant+s*.54
  const pinch=sat(ache*flex)
  const wince=i===3?1.45:i===1?(s>0?1.36:.59):i===2?.86:1
  const smileLid=[.18,.085,.31,.145,.24,.11][i]
  const lid=sat(max(blink,pinch*wince,wind*.47+grin*smileLid+s*(i===0?.073:.017)*grin))
  const w=p.width+shock*1.2
  const h=(1-lid)*p.height*(1+.29*shock)
  const eyeY=(i===2?-2:0)+sin(1.9*i+s)*.97
  c.save()
  c.translate(s*p.eyes,eyeY)
  c.scale(s,1)
  const inner=2+pinch*6,outer=1-tilt+pinch*.4
  const top=-h*1.33-6*grin+4*pinch
  const bottom=top+(2.5+shock*.15)*h
  const topPath=()=>{
    c.beginPath()
    c.moveTo(-w,inner)
    c.bezierCurveTo(-w*.48,top,w*.66,top-.56,w,outer)
  }
  c.beginPath()
  c.moveTo(-w*.76,inner-8)
  c.bezierCurveTo(-w*.42,top-8,w*.55,top-8,w*.94,outer-8)
  stroke(c,p.brow+'4a',1.9)
  if(h>1){
    topPath()
    c.bezierCurveTo(w*.66,bottom,-w*.58,bottom,-w,inner)
    const gloss=c.createLinearGradient(0,top*.8,0,h*.7)
    gloss.addColorStop(0,'#b6a4b4')
    gloss.addColorStop(.42,'#fff9e9')
    gloss.addColorStop(1,'#fff5e3')
    c.fillStyle=gloss;c.fill()
    stroke(c,'#792e315a',1.4)
    c.save()
    c.clip()
    const x=-1.7+s*look,y=1.2+lift
    const r=(i===1?18.3:i===3?15.5:16.9)*(1-.12*shock)
    const iris=c.createLinearGradient(0,y-r,0,y+r)
    iris.addColorStop(0,'#150e22')
    iris.addColorStop(.46,p.iris)
    iris.addColorStop(1,p.glint)
    oval(c,x,y,r+.8,r+1.6,'#201422')
    oval(c,x,y,r-1.2,r-.5,iris)
    for(let k=0;k<7;k++){
      const a=.44+.364*k
      c.beginPath()
      c.moveTo(x+cos(a)*r*.6,y+sin(a)*r*.6)
      c.lineTo(x+cos(a)*r*.82,y+sin(a)*r*.82)
      stroke(c,p.glint+'91',1.1)
    }
    oval(c,x,y-1,r*.54,r*.65,'#161222')
    oval(c,x-s*r*.34,y-r*.42,r*.283,r*.301,'#fffdf3')
    oval(c,x+s*r*.44,y+r*.253,r*.133,r*.127,'#dffffc')
    oval(c,x+s*r*.42,y-r*.49,r*.075,r*.075,'#cdedff')
    c.restore()
  }
  // Tapered upper lashes and a short reflected line on the lower rim.
  const wing=i===1||i===3?8:3
  topPath()
  c.lineTo(w+wing,outer-4-grin*3)
  c.quadraticCurveTo(w-.8,outer-1,w*.83,outer-4)
  c.bezierCurveTo(w*.48,top-9,-w*.61,top-6,-w,inner)
  c.closePath()
  c.fillStyle='#311727';c.fill()
  topPath()
  stroke(c,'#271426',2.8+lid)
  if(wing>4){
    c.beginPath();c.moveTo(w-5,outer-5);c.lineTo(w+3,outer-12);stroke(c,'#2c1425',2.5)
  }
  if(ache>.3||grin>.7){
    c.beginPath();c.moveTo(w+4,5);c.lineTo(w+10,7+grin*3)
    stroke(c,p.brow+'70',1.7)
  }
  // Brow shape is intentionally asymmetric and reacts to the impact side.
  const habit=i===0?-4*s:i===2?2.7*s:i===1?-2.5:3
  const y=-30-shock*(i===2?6:11)-3*grin-2.5*relief-1.4*s*side+habit*(.8+shock)
  const y0=y+(i===0?10:i===2?5:i===3?2:6)+wind*8-ache*(i===3?13:9)*flex
  const peak=y-(i===1?10:i===3?2:i===2?1:6)+3.7*ache
  const end=y+(i===0?-2:i===1?9:3)+ache*(i===1?6:15)
  c.beginPath()
  c.moveTo(-w+1,y0)
  c.bezierCurveTo(-w*.63,y0-4,2,peak-2,w+5,end)
  if(i===0||i===2)c.lineTo(w*.42,peak-p.browW+1)
  c.quadraticCurveTo(w*.37,peak-p.browW-6,-w+2,y0-p.browW)
  c.quadraticCurveTo(-w-4,y0-p.browW/2,-w+1,y0)
  c.fillStyle=p.brow;c.fill()
  c.beginPath();c.moveTo(-w+1,y0-3);c.quadraticCurveTo(w*.13,peak-2,w+5,end)
  stroke(c,p.brow,2)
  c.restore()
}
function mouth(c,i,p,e){
  const {grin,open,shock,ache,relief,side}=e
  const width=p.lip*(.81+.23*grin-[.31,.47,-.09,.47,.29,.16][i]*shock-[.13,-.12,.08,.34,.09,.05][i]*ache)
  const level=65+(i===2?1:-1)
  const tilt=grin*[.16,-.052,-.12,.094,-.044,.059][i]+ache*side*(i===1?-.18:.105)+shock*(i===2?.088:-.034)
  const corners=-[12,15,17,11,15,13][i]*grin+(i===1?5:10)*ache+(i===2?8.8:1.2)*shock
  const depth=1+20*open+shock*2
  c.save()
  c.translate(0,level)
  c.rotate(tilt)
  glow(c,0,depth*.56+9,width*.78,10,'#8c293530')
  for(const s of [-1,1]){
    glow(c,(width+8)*s,corners-1,11,10,'#c34c425b')
    if(grin>.63){
      c.beginPath();c.moveTo(s*(width-1),corners-3)
      c.quadraticCurveTo(s*(width+5),corners-1,s*(width+5),corners+4)
      stroke(c,'#ad4a4266',1.95)
    }
  }
  // Mouth aperture is shaped by lip corners, jaw drop and a small cupid's bow.
  const upper=()=>{
    c.beginPath();c.moveTo(-width,corners)
    c.bezierCurveTo(-width*.7,-7*shock,-width*.31,-3-shock*8,0,-.6-shock*8)
    c.bezierCurveTo(width*.31,-3-shock*8,width*.7,-7*shock,width,corners)
  }
  if(i===3&&ache>.3){
    const d=8*ache
    c.beginPath()
    c.moveTo(-width,d)
    c.quadraticCurveTo(-width*.5,-5,0,d*.26)
    c.quadraticCurveTo(width*.5,-5,width,d)
    stroke(c,'#862737',4.8)
    c.beginPath();c.moveTo(-5,d+3);c.quadraticCurveTo(1,d+7,9,d+2);stroke(c,'#de715d',3)
    c.restore()
    return
  }
  upper()
  const flesh=i===2||i===5?'#7e2835':'#bc504b'
  stroke(c,flesh,5.3)
  upper()
  c.bezierCurveTo(width*.71,depth*1.58,-width*.71,depth*1.58,-width,corners)
  c.fillStyle='#471b2b';c.fill()
  stroke(c,'#682334',2.6)
  c.save()
  c.clip()
  if(open>.055||grin>.58){
    const gum=c.createLinearGradient(0,0,0,16)
    gum.addColorStop(0,'#a8394d');gum.addColorStop(1,'#ff8d83')
    oval(c,3,depth*1.16,width*.65,depth*.58,gum)
    if(shock<.46||i===2){
      const tooth=min(depth*.75+grin*1.5,8)
      c.beginPath();c.moveTo(-width,-16);c.lineTo(-width*.92,corners-3)
      c.bezierCurveTo(-width*.72,tooth*1.27,width*.72,tooth*1.27,width*.92,corners-3)
      c.lineTo(width,-16);c.closePath();c.fillStyle=ache>.45?'#ffebd6':'#fffbed';c.fill()
      if(i===2&&open>.34){
        c.beginPath();c.moveTo(0,tooth);c.lineTo(-.5,tooth-3);stroke(c,'#9c6061',1.4)
      }
    }
  }
  c.restore()
  if(open<.2){
    c.beginPath();c.moveTo(-8,11);c.quadraticCurveTo(1,14,9,10)
    stroke(c,'#fff5d489',2.2)
  }
  if(relief>.25)oval(c,-11,depth*.72,3,1.2,'#ffb6a8a3')
  c.restore()
}
function draw(c,i,e){
  const p=profiles[i]
  c.drawImage(skinTone(i),-160,-160,320,320)
  for(const s of [-1,1]){
    c.globalAlpha=.31*e.grin+.58*e.wind+.41*e.ache
    glow(c,78*s,29,46,23,'#f64243ac')
    c.globalAlpha=1
    eye(c,i,p,s,e)
  }
  mouth(c,i,p,e)
}

function expression(i,index,mode,t,speed,turn,motion,pose){
  const p=profiles[i],seed=index*2.389
  const wave=mode==='wave'||mode==='rideWave'
  const riding=mode==='ride'||mode==='tube'||mode==='rideWave'
  let shock=0,ache=0,relief=0,side=0
  const hit=motion?.impact
  if(hit){
    const age=max(0,hit.age||0),duration=max(.12,hit.duration||.58)
    const u=age/duration,w=.55+.45*sat(hit.strength??.75)
    const flinch=min(.185,.24*duration)
    side=(hit.side||1)*(1-ease((u-.6)/.4))
    shock=(1-ease((age-.56*flinch)/(.67*flinch)))*w
    ache=ease((age-.59*flinch)/(.73*flinch))*(1-ease((u-.43)/.25))*min(1,w+(hit.fall?.21:.08))
    relief=ease((u-.53)/.24)*(1-ease((u-.81)/.22))
  }
  const active=mode==='ski'||mode==='skate'||mode==='tube'
  const wind=(active?sat((speed-.8)/17):sat(speed/15)*.54)*(1-max(shock,ache,relief))
  const beat=(t+.719*index+2.93)%(3.8+.2*sin(seed))
  const blinkAt=d=>ease(d/.059)*(1-ease((d-.079)/.107))
  const blink=max(blinkAt(beat),i%2?blinkAt(beat-.274)*.9:0)*(1-shock)
  const happy=wave||riding||mode==='jump'
  const breathing=.5+.5*sin(2.72*t+seed)
  const grin=sat((happy?.94:p.grin-.12)+.18*breathing-.21*wind+.43*relief)*(1-max(shock,ache))
  const resting=[.036,.012,.42,.02,.18,.237][i]
  const laughing=[.52,.39,.79,.29,.36,.68][i]
  const open=sat((1-max(shock,ache))*((happy?laughing+.115*breathing:resting)*(1+.26*sin(t*3.4+seed))+
      .135*wind+relief*.31)+shock*(i===2?.56:.79)+ache*(i===3?.075:.32))
  const gaze=sin(t*1.32+seed)*.65+.35*sin(t*.61-3*seed)
  const look=(3.9*Math.tanh(3*gaze)-turn*4+sin(t*5.3+seed)*.42)*(1-shock)-side*shock*3
  const lift=sin(t*2.1+seed)*1.15-1.9*shock+wind*1.94
  Object.assign(pose,{shock,ache,relief,side,wind,blink,grin,open,look,lift})
}
const cameraPoint=new T.Vector3()
export function attachFace(parent,head,index,variant){
  if(!shapes.has(variant))shapes.set(variant,sculpt(variant))
  const paint=new T.MeshStandardMaterial({
    color:profiles[variant].skin,roughness:.77,metalness:0,emissive:0x201312
  })
  const mesh=new T.Mesh(shapes.get(variant),paint)
  mesh.name='Portrait '+index
  mesh.castShadow=true
  parent.add(mesh)
  const state={}
  let last=-Infinity,now=0,canvas=null
  const forward=new T.Vector3()
  mesh.onBeforeRender=(renderer,scene,camera)=>{
    if(typeof OffscreenCanvas==='undefined'&&typeof CanvasRenderingContext2D==='undefined')return
    cameraPoint.setFromMatrixPosition(camera.matrixWorld)
    forward.setFromMatrixPosition(mesh.matrixWorld)
    cameraPoint.sub(forward)
    const distance=cameraPoint.length()
    const e=mesh.matrixWorld.elements
    const facing=cameraPoint.x*e[8]+cameraPoint.y*e[9]+cameraPoint.z*e[10]
    if(facing>distance*.28)return
    const interval=distance<4.2?.028:distance<9?.058:.27
    if(canvas&&abs(now-last)<interval)return
    if(!canvas){
      canvas=sheet()
      const map=new T.CanvasTexture(canvas.canvas)
      map.colorSpace=T.SRGBColorSpace
      map.generateMipmaps=false
      map.minFilter=T.LinearFilter
      paint.map=paint.emissiveMap=map
      paint.color.set(0xffffff)
      paint.emissive.set(0xffeadc)
      paint.emissiveIntensity=.39
      paint.needsUpdate=true
    }
    draw(canvas,variant,state)
    paint.map.needsUpdate=true
    last=now
  }
  function sync(){
    mesh.position.copy(head.position)
    mesh.quaternion.copy(head.quaternion)
    mesh.translateY(.01)
  }
  function update(mode,time,speed,steer,motion){
    now=time
    sync()
    expression(variant,index,mode,time,speed,steer,motion,state)
    const w=mesh.morphTargetInfluences
    w[0]=state.open
    w[1]=state.grin
    w[2]=state.shock
    w[3]=max(state.blink,state.ache)
  }
  update.sync=sync
  update.dispose=()=>{paint.map?.dispose();paint.dispose()}
  return update
}
