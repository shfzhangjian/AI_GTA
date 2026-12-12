import * as T from 'three'

// Local coordinates in metres, +Z facing the street. The four cities share
// the same compact texture sheet. A complete building uses one draw call.
const PI=Math.PI, TAU=PI*2, {cos,sin,sqrt}=Math
const ivory=0xfff1d2, snow=0xfffff8, jade=0x087878, pine=0x144c51, blue=0x255584
const gold=0xffc347, red=0xdf3026, plum=0x852525, umber=0x622d20, black=0x162737
const stone=0xbab6ad, grey=0x636c78, green=0x528d43, grass=0x8aba42, lime=0xb6d760
const glass=0x498cac, mint=0x71daca, tangerine=0xfd712d
const signs=[
  ['洪崖洞',plum,gold],['山城火锅',red,ivory],['李子坝站',jade,snow],['两江汇',blue,snow],
  ['成都',pine,ivory],['竹里茶社',plum,gold],['安顺廊桥',umber,gold],['盖碗茶',jade,ivory],
  ['广州塔',jade,snow],['西关茶楼',plum,gold],['广府糖水',red,ivory],['骑楼冰室',jade,snow],
  ['三亚湾',jade,snow],['海风乐园',blue,ivory],['椰林度假村',pine,ivory],['冲浪俱乐部',tangerine,snow]
]
const tile={solid:[8,8,20,20],timber:[520,8,496,240],glass:[520,264,496,240],
  flats:[520,520,496,240],arch:[520,776,240,240],shutter:[776,776,240,240]}
let shared
function texture(){
  if(shared)return shared
  const canvas=document.createElement('canvas')
  canvas.width=2048
  canvas.height=1024
  const c=canvas.getContext('2d')
  const hex=n=>'#'+n.toString(16).padStart(6,'0')
  function r(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  r(0,0,2048,1024,'#fff')
  signs.forEach(([text,bg,fg],i)=>{
    const x=1024+512*(i%2), y=128*Math.floor(i/2)
    tile[i]=[x+4,y+4,504,120]
    r(x,y,512,128,hex(bg));r(x+10,y+9,492,110,hex(fg));r(x+13,y+12,486,104,hex(bg))
    c.textAlign='center';c.textBaseline='middle'
    c.font='900 91px KaiTi,STKaiti,Microsoft YaHei,SimSun,sans-serif'
    c.fillStyle=hex(fg);c.fillText(text,x+256,y+64,470)
  })
  r(512,0,512,256,'#602419')
  for(let j=0;j<4;j++){
    const x=526+j*124
    r(x,16,104,221,'#361b1d');r(x+7,23,90,162,j%2?'#ffa326':'#ffe37e')
    for(let i=0;i<3;i++)r(x+25+24*i,23,6,162,'#8c3518')
    for(let i=0;i<5;i++)r(x,27+37*i,102,5,'#8c3518')
    r(x+9,197,86,32,'#bd491c');r(x+13,201,78,24,'#703020')
  }
  const sky=c.createLinearGradient(0,256,0,512)
  sky.addColorStop(0,'#3776a0');sky.addColorStop(.2,'#86d7ee');sky.addColorStop(.75,'#448ab1');sky.addColorStop(1,'#164363')
  r(512,256,512,256,sky)
  for(let i=0;i<12;i++)r(512+i*44,256,3,256,'#235077')
  for(const y of [262,481,498])r(512,y,512,4,'#abc8d0')
  r(512,512,512,256,'#dfd8ba')
  for(let j=0;j<4;j++){
    const x=526+j*124
    r(x,551,100,146,'#3b4956');r(x+5,557,88,129,j%2?'#54758d':'#8cbac4')
    r(x+44,554,5,141,'#dfd9c2');r(x,590,98,5,'#dfd9c2')
    r(x-7,702,115,9,'#a18e79')
    if(j%3===0){r(x+52,687,60,45,'#685a51');r(x+49,679,55,38,'#f9f3d9');r(x+54,685,28,25,'#949496')}
  }
  for(let n=0;n<2;n++) {
    const x=512+n*256
    r(x,768,256,256,'#c6d6cb')
    c.beginPath();c.arc(x+128,892,108,PI,TAU);c.lineTo(x+236,1024);c.lineTo(x+20,1024)
    c.fillStyle='#294751';c.fill()
    for(let i=0;i<3;i++){
      r(x+31+i*67,893,60,124,'#467088')
      r(x+30+i*67,884,5,140,'#ead2a3')
    }
    if(n)for(let j=0;j<10;j++)r(x+22,896+13*j,213,9,j%2?'#579180':'#25635e')
    r(x+21,891,214,8,'#f4dcbb');r(x+125,792,6,100,'#f4dcbb')
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  shared=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
  return shared
}

function kit(){
  texture()
  const pos=[],col=[],uv=[],index=[]
  const color=new T.Color()
  function quad(a,b,c,d,tint,skin='solid'){
    const i=pos.length/3
    pos.push(...a,...b,...c,...d)
    color.setHex(tint)
    for(let k=0;k<4;k++)col.push(color.r,color.g,color.b)
    const [x,y,w,h]=tile[skin]
    const l=x/2048,r=(x+w)/2048,top=1-y/1024,bottom=1-(y+h)/1024
    uv.push(l,bottom,r,bottom,r,top,l,top)
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  function box(x,y,z,w,h,d,tint){
    const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2
    const a=[x0,y0,z1],b=[x1,y0,z1],c=[x1,y1,z1],e=[x0,y1,z1]
    const f=[x0,y0,z0],g=[x1,y0,z0],j=[x1,y1,z0],k=[x0,y1,z0]
    quad(a,b,c,e,tint);quad(g,f,k,j,tint);quad(e,c,j,k,tint)
    quad(f,g,b,a,tint);quad(b,g,j,c,tint);quad(f,a,e,k,tint)
  }
  function panel(x,y,z,w,h,skin,angle=0,tint=snow){
    const a=w*cos(angle)/2,b=w*sin(angle)/2
    quad([x-a,y-h/2,z+b],[x+a,y-h/2,z-b],[x+a,y+h/2,z-b],[x-a,y+h/2,z+b],tint,skin)
  }
  function beam(a,b,r,tint,r2=r,n=5){
    const axis=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).normalize()
    const u=new T.Vector3(0,1,0)
    if(Math.abs(axis.y)>.96)u.set(0,0,1)
    u.cross(axis).normalize()
    const v=new T.Vector3().crossVectors(axis,u)
    function point(i,p,R){
      const s=TAU*i/n
      return new T.Vector3(...p).addScaledVector(u,R*cos(s)).addScaledVector(v,R*sin(s)).toArray()
    }
    for(let i=0;i<n;i++)quad(point(i,a,r),point(i+1,a,r),point(i+1,b,r2),point(i,b,r2),tint)
  }
  function oval(x,y,z,w,h,d,tint,n=8,m=5,tilt=0){
    const at=(i,j)=>{
      const a=TAU*i/n,b=PI*(j/m-.5),xx=w*sin(a)*cos(b),yy=h*sin(b)
      return [x+xx*cos(tilt)-yy*sin(tilt),y+yy*cos(tilt)+xx*sin(tilt),z+d*cos(a)*cos(b)]
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++)
      quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),tint)
  }
  function finish(name){
    const g=new T.BufferGeometry()
    for(const [key,a,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(a,n))
    g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
    const mesh=new T.Mesh(g,texture())
    mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
    const root=new T.Group();root.name=name;root.add(mesh)
    return root
  }
  return {quad,box,beam,panel,oval,finish}
}

// Upturned hipped eaves with a deep shadow line and a gilded fascia.
function roof(k,x,y,z,w,d,h,tint=pine,edge=gold){
  const {quad,beam}=k
  for(const s of [-1,1]){
    function point(t,u) {
      return [x+t*w*(.5-.183*u),y+h*(u*u+.31*Math.pow(Math.abs(t),5)*(1-u)),z+s*d*.5*(1-u)]
    }
    for(let j=0;j<3;j++)for(let i=0;i<12;i++){
      const t=i/6-1,q=t+1/6,u=j/3,v=u+1/3
      const a=point(t,u),b=point(q,u),c=point(q,v),e=point(t,v)
      quad(a,b,c,e,tint)
      if(!j){
        quad([a[0],a[1]-.33,a[2]],[b[0],b[1]-.33,b[2]],b,a,umber)
        beam(a,b,.092,edge,.092,4)
      }
      if(i===0||i===11) {
        const m=i===0?a:b,n=i===0?e:c,start=[m[0],m[1],z],end=[n[0],n[1],z]
        quad(m,n,end,start,tint);beam(m,n,.11,edge)
      }
    }
  }
  beam([x-w*.338,y+h,z],[x+w*.338,y+h,z],.18,edge)
}

function sign(k,id,x,y,z,w,h){
  k.box(x,y,z,w+.25,h+.24,.29,umber)
  k.panel(x,y,z+.168,w,h,id)
}
function lantern(k,x,y,z,s=1){
  k.oval(x,y,z,.43*s,.56*s,.43*s,red,7,4)
  for(const t of [-1,1])k.box(x,y+.5*t*s,z,.47*s,.1*s,.47*s,gold)
  k.box(x,y-.76*s,z,.095*s,.47*s,.095*s,tangerine)
}
function lodge(k,x,y,z,w,d,levels){
  const {box,panel}=k
  const n=Math.round(w/3.5)
  box(x,y+levels*1.82,z,w,levels*3.64,d,umber)
  for(let i=0;i<levels;i++){
    const h=y+i*3.64,f=z+d/2
    box(x,h+.22,z,w+1.16,.41,d+1.39,i%2?plum:umber)
    for(let j=0;j<n;j++){
      const xx=x+(j+.5-n/2)*w/n
      panel(xx,h+1.87,f+.03,w/n-.18,2.81,'timber')
      box(xx-w/n/2,h+1.8,f+.3,.21,3.6,.33,red)
      if(j%2===0)lantern(k,xx,h+2.75,f+1,.75)
    }
    for(const s of [-1,1]){
      panel(x+s*(w/2+.03),h+1.92,z,d-.26,2.75,'timber',s*PI/2)
      box(x+s*(w/2+.34),h+1.29,z,.13,.14,d+1.12,gold)
    }
    for(let j=0;j<=n*3;j++)box(x-w/2+w*j/(n*3),h+.85,f+.6,.098,.87,.1,red)
    box(x,h+1.29,f+.6,w+.4,.14,.14,gold)
    if(i%2===1 && i<levels-1)roof(k,x,h+3.57,z,w+2.68,d+2.87,1.26)
  }
  roof(k,x,y+levels*3.64,z,w+3.14,d+3.36,Math.min(3.4,w*.21))
}

function hongya(){
  const k=kit(), {box,beam,oval}=k
  box(0,-.65,0,57,1.62,27,stone)
  for(let i=0;i<9;i++){
    const x=i*5.72-23
    oval(x,3.8,-4,5,6.5+i%3,6.7,i%2?grey:0x877059,7,5)
    oval(x,8.4,-3,4.7,3.4,4.2,i%2?green:grass,7,4)
  }
  for(const [x,z,w,n,h] of [[-18,-6,13,6,5],[-2.7,-6,15,7,7.2],[14.6,-6,16,6,4.9],
    [-18,5.3,14,3,3.3],[-2,5,13,5,2.5],[15,5.6,15,3,4.9]]){
    for(let j=0;j<=4;j++){
      const xx=x+(j-2)*w*.24
      box(xx,h/2,z+3.8,.57,h,.57,umber)
      if(j)beam([xx,0,z+3.8],[xx-w*.24,h,z+3.8],.16,plum)
    }
    lodge(k,x,h,z,w,8.1,n)
  }
  sign(k,0,-2,18.42,10.5,11,3.1)
  sign(k,1,-18,9.82,10.81,9.7,2.37)
  for(let i=0;i<11;i++)box(-2,.12*i,12.2-i*.27,6.6,.3,1.33,i%2?stone:jointColor)
  for(const x of [-24.2,-10,6,22])for(let y=1.5;y<10;y+=1.7)lantern(k,x,y,11.1)
  return k.finish('洪崖洞吊脚楼')
}
const jointColor=0xa39987

function monorail(){
  const k=kit(), {box,panel,beam,oval}=k
  box(0,-.6,-1,68,1.55,17,stone)
  for(const [x,z,w,h,y] of [[-7,0,18,11,0],[-7,0,18,31,16.3],[-23,-3,12,35,0],[15,-5,13,28,0]]) {
    box(x,y+h/2,z,w,h,9,ivory)
    const floors=Math.floor(h/3.25)
    for(let j=0;j<floors;j++) {
      const yy=y+(j+.5)*h/floors
      for(const s of [-1,1]){
        panel(x+s*w/4,yy,z+4.55,w/2-.19,2.76,'flats')
        panel(x+s*(w/2+.06),yy,z,8.76,2.8,'flats',s*PI/2)
      }
      box(x,yy-1.4,z+4.55,w+.29,.22,.5,stone)
    }
    for(const s of [-1,1])box(x+s*(w/2-.2),y+h/2,z+4.7,.48,h,.6,0xd08758)
    box(x,y+h+.24,z,w+.6,.51,9.5,stone)
    box(x,y+h+1,z,4.9,1.5,5,ivory)
  }
  box(-7,13.64,-2.8,18,5.6,3.5,black)
  for(const x of [-15.5,1.5])box(x,13.68,4.05,1,5.78,.85,stone)
  box(0,11.18,2,76,.8,3.23,stone);box(0,11.82,2,76,.59,1.1,grey)
  for(const x of [-33,-19,5,24,36]){
    box(x,5.5,2,1.4,11,1.75,stone)
    box(x,10.4,2,3.55,.77,3.5,grey)
    for(const s of [-1,1])beam([x,8.33,2],[x+1.57*s,10.4,2],.42,stone)
  }
  for(let i=0;i<5;i++){
    const x=29-i*10.64
    box(x,13.83,2,10.46,3.23,2.91,snow)
    box(x,12.76,2,10.48,.66,2.99,0x118cb1)
    box(x,13.19,2,10.49,.12,3,tangerine)
    box(x,15.58,2,8.8,.32,2.25,stone)
    for(let j=-2;j<=2;j++)box(x+2*j,14.1,3.49,1.72,1.34,.12,black)
    for(const s of [-1,1])box(x+s*3.01,13.75,3.59,.07,2.74,.05,grey)
    if(i===0||i===4){
      const sign=i===0?1:-1
      oval(x+sign*5.04,13.82,2,1.72,1.61,1.46,snow)
      oval(x+sign*5.38,14.23,2,1.58,1.02,1.51,black)
      for(const s of [-1,1])oval(x+sign*6.42,13.21,2+.64*s,.17,.13,.24,gold)
    }
  }
  sign(k,2,-7,10.21,4.95,8.9,2.12)
  return k.finish('李子坝穿楼轻轨')
}

function crystal(){
  const k=kit(),{box,panel,oval}=k
  box(0,1.9,0,52,4.2,19.8,ivory)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*12.1
    for(let j=0;j<15;j++){
      const xx=x+(i-1.5)*Math.pow(j/14,2)*2.5
      box(xx,4+j*3.35,0,9.31,3.45,11,glass)
      panel(xx,4+j*3.35,5.57,9.31,3.21,'glass')
      for(const s of [-1,1]){
        panel(xx+s*4.69,4+j*3.35,0,10.94,3.25,'glass',s*PI/2)
        box(xx+s*4.52,4+j*3.35,5.5,.34,3.35,.32,snow)
      }
    }
  }
  box(0,53.17,0,58,4.25,11,blue)
  for(let i=-4;i<=4;i++)panel(i*6.4,53.17,5.57,6.37,4.16,'glass')
  for(const y of [50.97,55.37])box(0,y,0,58.4,.48,11.49,ivory)
  for(let i=-7;i<=7;i++)oval(i*3.74,55.9,0,1.88,1.2,2,green,6,3)
  sign(k,3,0,3.41,10.09,8,1.88)
  return k.finish('两江空中连廊')
}

function bamboo(k,x,y,z,h){
  const {beam,quad}=k
  const sway=sin(12*x+z)*.76
  beam([x,y,z],[x+sway,y+h,z],.123,green,.065)
  for(let i=1;i<=6;i++){
    const q=i/7,a=x+q*sway,b=y+q*h
    beam([a,b,z],[a,b+.059,z],.136,grass)
    if(i<3)continue
    const side=i%2===0?-1:1
    const tip=[a+side*1.26,b+.69,z+sin(i)]
    beam([a,b,z],tip,.055,green,.012,3)
    for(let j=0;j<6;j++){
      const p=j/6,dx=a+side*1.25*p,dy=b+.69*p,dz=z+sin(i)*p
      const c=j%3===0?lime:j%3===1?green:grass
      quad([dx,dy,dz],[dx+.52*side,dy+.13,dz+.1],
        [dx+side*(.44+j*.107),dy-.5+.5*sin(j*2),dz+.56*cos(j*3)],
        [dx+.32*side,dy-.19,dz-.065],c)
    }
  }
}
function pandaArt(){
  const k=kit(),{oval,beam}=k
  const fur=0x22222b
  oval(0,7.8,0,6.8,6.5,5.4,snow,22,14)
  oval(0,11,0,7,4.1,5.9,fur,18,12)
  oval(0,16.4,.65,7.58,6.48,6.15,snow,28,16)
  for(const s of [-1,1]){
    oval(s*5.48,21.12,.1,2.09,2.34,1.5,fur,14,9,-s*.39)
    oval(s*2.94,16.82,5.95,1.56,2.28,.65,fur,15,9,s*.59)
    oval(s*2.7,17.1,6.48,.81,.85,.51,black,10,7)
    oval(s*2.55,17.35,6.92,.33,.33,.15,snow)
    oval(s*4.11,14.66,5.59,.69,.34,.23,0xffada6)
    oval(s*4.2,4.11,3.8,2.61,2.84,2.15,fur,13,9)
    oval(s*4.2,3.7,5.82,1.18,1.21,.34,0x605461)
    for(let j=-1;j<=1;j++)oval(s*4.2+.86*j,5.53-.15*j*j,5.71,.34,.41,.28,0x655062)
    oval(s*6.28,10.08,3.64,2.08,3.53,1.95,fur,13,9,-s*.48)
    beam([0,14.52,6.75],[s*.72,14.26,6.68],.086,fur)
    beam([s*.72,14.26,6.68],[s*1.21,14.51,6.53],.086,fur)
  }
  oval(0,15.22,6.77,.84,.48,.48,fur,12,7)
  beam([0,15,6.84],[0,14.52,6.75],.075,fur)
  beam([-9.4,4.7,4.4],[9.4,12.9,6.35],.39,grass)
  for(let j=0;j<9;j++){
    const x=-8+j*2
    beam([x,8.8+x*.436,5.4+x*.104],[x+.16,8.87+x*.436,5.42+x*.104],.44,green)
  }
  for(let j=0;j<5;j++)oval(9.6+.51*j,13+.79*sin(j*3),6.3,.5,1.69,.24,j%2?lime:green,6,4,1.07-j*.67)
  return k.finish('抱竹熊猫')
}
function pandaGarden(){
  const k=kit(),{box,oval}=k
  box(0,-.51,0,45,1.32,22,green)
  oval(0,.43,0,18,1.87,9,grass,22,7)
  for(let i=0;i<24;i++){
    const x=(i%2?-1:1)*(10.8+i%6*1.77), z=i%4*3.5-6
    bamboo(k,x,0,z,7.2+5*(1+sin(i*3.21)))
    oval(x,.7,z,1.52,1.52,1.53,i%3?green:grass,6,4)
  }
  sign(k,4,0,1.68,9.1,8,2.38)
  const root=k.finish('熊猫竹林')
  const p=pandaArt()
  p.rotation.y=.59;root.add(p)
  return root
}

function umbrella(k,x,z,y,r,tint,trim=snow){
  k.beam([x,y,z],[x,y+r*2,z],r*.038,umber)
  for(let j=0;j<12;j++){
    const at=(a,q)=>[x+q*r*cos(a*PI/6),y+r*(2-.36*q),z+q*r*sin(a*PI/6)]
    k.quad(at(j,1),at(j+1,1),at(j+1,0),at(j,0),j%2?tint:trim)
    const a=at(j,1),b=at(j+1,1)
    k.quad(a,b,[b[0],b[1]-.13,b[2]],[a[0],a[1]-.13,a[2]],j%2?tint:trim)
  }
}
function teaGarden(){
  const k=kit(),{box,oval,beam}=k
  box(0,-.47,0,38,1.18,20,stone)
  lodge(k,0,.12,-3.5,23.3,8.9,3)
  sign(k,5,0,8.82,2.2,9,2.44)
  for(let i=0;i<12;i++)bamboo(k,(i%2?-1:1)*(13.1+(i%3)*1.27),0,(i%6)*2.4-6,8+sin(i)*2)
  for(const x of [-10,-5,5,10]){
    umbrella(k,x,6.42,.14,2.06,red,gold)
    oval(x,1,6.42,1.12,.13,1.12,umber)
    for(const s of [-1,1]){
      box(x+s*1.48,.45,6.4,.69,.15,.69,umber)
      box(x+s*1.82,.72,6.4,.1,1.1,.69,umber)
      oval(x+s*.62,1.21,6.92,.21,.14,.21,snow)
    }
  }
  oval(0,1.25,6.82,2.46,.39,2.46,blue)
  beam([0,1.3,6.82],[0,3.4,6.82],1.12,ivory,2.41,20)
  oval(0,3.55,6.82,2.34,.63,2.34,snow,16,6)
  oval(0,4.2,6.82,.78,.22,.78,blue)
  sign(k,7,0,2.66,9,3.6,.91)
  return k.finish('竹里茶社')
}

function anshun(){
  const k=kit(),{box,quad}=k
  box(0,-.33,0,51,.72,21,0x419ea3)
  for(let i=-1;i<=1;i++){
    const x=i*14.8
    box(x-7.41,2.68,0,2.64,5.28,9.48,stone)
    const a=j=>[x+6.14*cos(PI*j/18),.11+5.1*sin(PI*j/18)]
    for(let j=0;j<18;j++){
      const [x0,h0]=a(j),[x1,h1]=a(j+1)
      for(const z of [-4.7,4.7])quad([x0,h0,z],[x1,h1,z],[x1,6.02,z],[x0,6.02,z],j%2?stone:ivory)
      quad([x0,h0,-4.7],[x0,h0,4.7],[x1,h1,4.7],[x1,h1,-4.7],grey)
    }
    lodge(k,x,6.8,0,14.6,7.31,i===0?3:2)
  }
  box(22.21,2.68,0,2.64,5.28,9.48,stone)
  box(0,6.12,0,47.21,1.42,10.8,ivory)
  sign(k,6,0,6.17,5.7,7.42,1.74)
  return k.finish('安顺廊桥')
}

function canton(){
  const k=kit(),{box,oval,beam,quad}=k
  box(0,.65,0,31,2.05,25,ivory)
  oval(0,2.15,0,14.42,1.74,10.26,blue,26,6)
  // Both rings of the hyperboloid are joined by straight, skewed struts.
  const n=26, height=57, twist=PI*.78
  function point(i,t,s=1){
    const a=TAU*i/n
    return [s*(11.8*(1-t)*cos(a)+8.23*t*cos(a+twist)),2.5+t*height,
      s*(10.61*(1-t)*sin(a)+7.45*t*sin(a+twist))]
  }
  for(let i=0;i<n;i++) {
    beam(point(i,0),point(i,1),.24,snow,.17,6)
    for(let j=0;j<27;j++){
      const t=j/27,u=t+1/27
      const a=point(i,t,.87),b=point(i+1,t,.87),c=point(i+1,u,.87),d=point(i,u,.87)
      quad(a,b,c,d,j%5===0?blue:glass,'glass')
      beam(point(i,t),point(i+1,t),j%4?.087:.166,j%4?0xc8deef:ivory,.089,4)
      if(j%2===0)beam(point(i+1,t),point(i,u),.058,snow,.058,3)
    }
  }
  for(const [y,w,h,c] of [[55,7.6,1.1,blue],[58.1,8.37,1.4,glass],[59.69,8.57,.62,snow],[60.7,7.89,.72,blue]])
    oval(0,y,0,w,h,w*.93,c,26,5)
  for(let i=0;i<12;i++)oval(7.3*cos(i*PI/6),61.25,6.73*sin(i*PI/6),.65,.66,.67,i%2?red:snow)
  beam([0,60.11,0],[0,77,0],1.49,stone,.29,12)
  for(let i=0;i<9;i++)beam([0,72+i*1.46,0],[0,73.46+i*1.46,0],.58-.046*i,i%2?red:snow,.54-.046*i)
  sign(k,8,0,3.41,10.45,8.93,2.12)
  return k.finish('广州塔')
}

function arcade(){
  const k=kit(),{box,panel,oval}=k
  box(0,-.6,0,54,1.61,16,stone)
  for(let i=0;i<5;i++){
    const x=(i-2)*10.42,h=2+(i%2===0?1:0),wall=[0xe7c38d,0xf4ceb5,0x9ecaad,0xf8dc9c,0xe8b092][i]
    box(x,2,-1.95,10.42,4.3,8.44,wall)
    panel(x,2.2,2.32,9.4,3.73,'timber')
    box(x,4.4+h*2,-.2,10.42,h*4+.58,12.2,wall)
    for(let j=0;j<h;j++){
      const y=6.33+j*4
      for(const n of [-1,0,1]){
        const xx=x+n*3.28
        panel(xx,y,5.96,2.31,3.27,i%2?'arch':'shutter')
        box(xx,y-1.68,6.09,2.76,.16,.48,ivory)
        box(xx+1.39,y,6,.19,3.75,.39,ivory)
        if(!j){
          box(xx+1.62,2.25,5.44,.52,4.46,.65,ivory)
          box(xx+1.62,.54,5.44,.71,.75,.78,wall)
          box(xx+1.62,3.92,5.44,.86,.37,.78,stone)
        }
      }
      box(x,y-1.8,6.39,10.37,.28,1.34,ivory)
      box(x,y-.88,6.79,10.34,.13,.16,ivory)
      for(let u=-9;u<=9;u++)box(x+u*.52,y-1.33,6.79,.12,.82,.12,ivory)
      for(const s of [-1,1])for(const t of [-1,0,1])
        panel(x+s*5.23,y,t*3.79,2.31,3.24,'arch',s*PI/2)
    }
    box(x,4.53+h*4,0,10.8,.49,12.46,ivory)
    box(x,5.11+h*4,5.91,8.96,1.2,.52,wall)
    oval(x,5.66+h*4,5.96,3.57,1.38,.39,ivory,16,7)
    oval(x,5.66+h*4,6.08,1.11,1.02,.4,jade,14,7)
    sign(k,9+i%3,x,4.03,6.72,6.76,1.38)
    for(const s of [-1,1])lantern(k,x+s*4.42,3.7,6.82,.89)
  }
  return k.finish('西关骑楼')
}

function goldenRing(){
  const k=kit(),{box,quad,beam}=k
  function p(i,r,z){return [cos(i*PI/32)*r,23.8+sin(i*PI/32)*r,z]}
  for(let i=0;i<64;i++){
    const tint=i%2?gold:0xe2a043
    for(const z of [-6.4,6.4]){
      for(const [r,R,c] of [[8.14,9.33,tint],[9.33,21.98,0xc1822b],[21.98,23.42,tint]]){
        quad(p(i,r,z),p(i,R,z),p(i+1,R,z),p(i+1,r,z),c)
      }
      beam(p(i,8.3,z),p(i,23,z),.147,tint,.14,4)
      for(const r of [9.5,13,16,19,21.89])beam(p(i,r,z),p(i+1,r,z),.14,tint,.14,4)
    }
    for(const r of [8.14,23.42])quad(p(i,r,-6.4),p(i+1,r,-6.4),p(i+1,r,6.4),p(i,r,6.4),ivory,'glass')
  }
  for(let j=-9;j<=9;j++){
    const y=2.15*j
    for(const s of [-1,1]){
      const x=sqrt(21.68**2-y*y),x2=sqrt(Math.max(0,9.46**2-y*y))
      box((x+x2)*s/2,y+23.8,6.69,x-x2,.63,.22,0x924b23)
      box((x+x2)*s/2,y+24.22,6.79,x-x2,.14,.25,gold)
    }
  }
  box(0,1,0,34,2.42,18,jade)
  box(0,3.4,0,24,3.7,15.2,0xc78a37)
  return k.finish('广州圆')
}

function palm(k,x,y,z,h,a){
  const {beam,quad,oval}=k
  const crown=[x+cos(a)*h*.133,y+h,z+sin(a)*h*.133]
  function at(t){
    return [x+cos(a)*h*.133*sin(t*1.83),y+t*h,z+sin(a)*h*.133*sin(t*1.83)]
  }
  for(let i=0;i<8;i++)
    beam(at(i/8),at((i+1)/8),.267-i*.009,i%2?0x947052:0xb98151,.212-i*.009,6)
  for(let i=0;i<12;i++){
    const dir=a+i*2.39996,length=(.38+.07*cos(i*5))*h,rise=cos(i*3.22)*.34+.3
    function leaf(t,s=0){
      const side=length*.142*sin(t*PI*.91)*s
      return [crown[0]+length*t*cos(dir)-side*sin(dir),
        crown[1]+length*(t*rise+.22*sin(t*PI)-t*t*.52)-Math.abs(side)*.48,
        crown[2]+length*t*sin(dir)+side*cos(dir)]
    }
    for(let j=0;j<5;j++){
      const u=j/5,v=(j+1)/5
      for(const s of [-1,1]){
        const color=rise>.5?s<0?0x80bc37:0xb0d345:rise>.22?s<0?0x26964d:0x71bf42:s<0?0x138058:0x3f9e49
        quad(leaf(u),leaf(v),leaf(Math.min(1,v+.035),s),leaf(u+.071,s),color)
      }
    }
  }
  for(let i=0;i<4;i++)oval(crown[0]+.27*cos(i*1.57),crown[1]-.29,crown[2]+.27*sin(i*1.57),.21,.29,.21,i%2?0xc9b437:0x785131,5,3)
}
function cabana(i){
  const k=kit(),{box,beam,oval}=k
  const tint=[0xf85c49,0xffb01d,0x00b8bc,0x3c64a6][i]
  umbrella(k,0,0,.18,1.7,tint)
  for(const s of [-1,1]){
    const x=s*1.18
    box(x,.55,1.1,.88,.12,1.37,snow)
    box(x,.64,1.1,.81,.11,1.32,tint)
    for(const z of [.58,1.61])box(x,.33,z,.83,.48,.1,ivory)
    for(const j of [-1,1])beam([x+.42*j,.54,.41],[x+.42*j,1.43,-.04],.068,ivory)
    k.quad([x-.42,.6,.46],[x+.42,.6,.46],[x+.42,1.4,0],[x-.42,1.4,0],tint)
  }
  oval(2.5,.52,1.52,.39,.39,.39,ivory,10,6)
  oval(2.5,.52,1.52,.28,.407,.407,tint,10,6)
  return k.finish('沙滩躺椅')
}

function sailHotels(){
  const k=kit(),{quad,box,oval,beam}=k
  oval(0,.25,0,29,2.28,13.41,ivory,32,7)
  box(0,2.61,0,50.4,2.75,12.18,jade)
  box(0,4.11,0,51,.6,13,ivory)
  for(let j=-1;j<=1;j++){
    const count=[12,17,13][j+1]
    const x=j*17.86
    function wall(a,t,extra=0){
      const r=5.65+2.35*sin(PI*t)-1.72*t*t+extra
      const dx=t*t*3.7-1.66
      return [x+cos(a)*r+dx,4.33+count*2.86*t+t*t*t*cos(a)*3.56,sin(a)*r*.85]
    }
    for(let i=0;i<16;i++){
      const a=i*PI/8,b=(i+1)*PI/8
      for(let m=0;m<count;m++){
        const t=m/count,u=(m+1)/count
        quad(wall(a,t),wall(b,t),wall(b,u),wall(a,u),i%8===2?snow:0xa9f0f9,'glass')
        for(const [p,q,r] of [[0,.005,.21],[.005,.01,.11]]){
          quad(wall(a,t+p,r),wall(b,t+p,r),wall(b,t+q,r),wall(a,t+q,r),ivory)
        }
        if(i%4===0)beam(wall(a,t,.21),wall(a,u,.21),.41,snow,.4)
      }
      const top=[x+2,4.33+count*2.86,0]
      quad(wall(a,1),wall(b,1),top,top,ivory)
      beam(wall(a,1),wall(b,1),.42,snow)
    }
  }
  sign(k,12,0,3.12,6.92,9.1,2.27)
  for(const s of [-1,1])for(let j=0;j<3;j++)palm(k,s*(5+j*6.5),1.71,8,6.88+sin(j),j+s)
  return k.finish('凤凰岛帆船酒店群')
}
function wheel(){
  const k=kit(),{box,beam,oval}=k
  const point=(a,r=21,z=0)=>[cos(a)*r,24.62+sin(a)*r,z]
  box(0,.36,0,43,1.2,14,ivory)
  box(0,2.51,0,34,3.13,9.8,jade)
  box(0,4.23,0,34.83,.55,10.8,snow)
  for(const s of [-1,1]){
    for(const t of [-1,1])beam([s*11.3,2.4,t*5.4],[0,24.62,t*2.76],1.15,snow,.53,10)
    oval(0,24.62,s*3.12,2.12,2.12,.63,red,16,9)
    oval(0,24.62,s*3.66,1.36,1.36,.4,gold,12,7)
  }
  beam([0,24.62,-3],[0,24.62,3],1.68,stone,1.68,12)
  for(let j=0;j<40;j++){
    const a=j*PI/20,b=(j+1)*PI/20
    for(const s of [-1,1]){
      for(const r of [19.7,21])beam(point(a,r,s*1.27),point(b,r,s*1.27),.14,snow)
      beam(point(a,19.7,s*1.27),point(b,21,s*1.27),.09,mint)
      if(j%2===0)beam(point(a,0,s*1.54),point(a,19.7,s*1.27),.087,ivory)
    }
    if(j%2===0){
      const [x,y]=point(a),c=[red,tangerine,gold,jade,0xec547e][j/2%5]
      beam([x,y,-1.5],[x,y,1.5],.14,grey)
      box(x,y-1.17,0,2.64,1.89,2.43,c)
      box(x,y-.95,0,2.78,1.08,2.56,0x225876)
      for(const s of [-1,1])box(x+s*.53,y-.96,0,.13,1.11,2.61,ivory)
      box(x,y-.29,0,2.92,.31,2.65,c)
    }
  }
  sign(k,13,0,2.85,5.21,12,2.3)
  return k.finish('海岸摩天轮')
}

function resort(){
  const k=kit(),{box,panel}=k
  box(0,.23,0,53,1.17,27,ivory)
  for(let i=-1;i<=1;i++){
    const x=16.8*i, levels=4-Math.abs(i)*2
    box(x,levels*1.9,-3,16.7,levels*3.8,11,ivory)
    for(let j=0;j<levels;j++){
      const h=j*3.8
      panel(x,h+2,2.58,16.49,3.44,'glass')
      box(x,h+.39,3.61,16.72,.32,2.4,snow)
      for(let a=-3;a<=3;a++)box(x+a*2.58,h+1.06,4.72,.087,1.51,.135,snow)
      box(x,h+1.58,4.72,16.65,.11,.15,umber)
    }
    roof(k,x,levels*3.8,-3,18.23,15.25,3.18,0xdd663e,ivory)
  }
  box(0,.83,9.19,28,.2,7.25,0x29c4d7)
  sign(k,14,0,10.85,5.07,12,2.72)
  for(const s of [-1,1])for(let j=0;j<3;j++)palm(k,s*(16+3*j),.77,8+(j%2)*3,7.26+j,2*j+s)
  for(const x of [-9,-4,4,9])umbrella(k,x,6,.82,1.59,red)
  return k.finish('椰林度假村')
}

function yacht(i){
  const k=kit(),{quad,oval,beam,box}=k,c=[red,tangerine,jade][i]
  oval(0,-.71,0,6.87,1.43,2.57,ivory,16,7)
  box(0,.66,0,7,.57,3.2,blue)
  beam([0,.8,0],[0,15.32,0],.123,grey,.09)
  for(const s of [-1,1]){
    const h=s>0?14.93:11.43
    for(let j=0;j<6;j++){
      const p=(t,u)=>[5.5*t*(1-u)*s,1.42+h*u,1.14*sin(PI*t)*(1-u)]
      quad(p(0,j/6),p(1,j/6),p(1,(j+1)/6),p(0,(j+1)/6),j%5===1||s<0?c:snow)
    }
    beam([6*s,.1,0],[0,h+1.43,0],.032,snow)
  }
  return k.finish('三亚湾帆船')
}

function ornaments(api,id){
  if(id==='sy'){
    const palms=[0,1,2].map(j=>{
      const k=kit();palm(k,0,.1,0,7.6+j*1.13,j*2.4)
      return k.finish('椰子树')
    })
    const chairs=[0,1,2,3].map(cabana)
    for(let i=0;i<83;i++){
      for(const s of [-1,1]){
        const f=(i+(s===1?.28:.65))/83
        const beach=s===1 && (f<.15 || f>.9)
        api.prop(palms[(i+1+s)%3].clone(),f,s,beach?16.4+sin(i*1.26):10.61+.58*cos(i))
        if(beach && (f<.043||f>.094)){
          api.prop(chairs[i%4].clone(),f+.004,1,21.9+1.53*sin(i))
          api.prop(palms[(i+2)%3].clone(),f,1,30.32+sin(i)*2)
        }
      }
    }
    for(const [i,f,d] of [[0,.012,59],[1,.117,51],[2,.928,65],[0,.978,49]])
      api.prop(yacht(i),f,1,d)
  }else if(id==='cd'){
    const k=kit()
    for(let i=0;i<5;i++)bamboo(k,i*.62-1.26,0,sin(i)*.66,4.88+1.88*cos(i*4.38))
    const grove=k.finish('竹径')
    for(let i=0;i<74;i++)if(i%3===0||(i>24&&i<43))
      for(const side of [-1,1])api.prop(grove.clone(),(i+.44+.18*side)/74,side,11.3)
  }else{
    const k=kit()
    k.box(0,2.68,0,.18,5.36,.18,umber)
    k.box(0,5.39,.44,.22,.22,1.26,plum)
    if(id==='cq') {
      for(let i=0;i<3;i++)lantern(k,0,4.86-1.08*i,.91,.85)
    }else{
      sign(k,10,0,4.62,.1,2.94,1.24)
      lantern(k,0,3.48,.88,.83)
    }
    const pole=k.finish('坊间灯笼')
    for(let i=0;i<28;i++)api.prop(pole.clone(),(i+.36)/28,i%2===0?1:-1,11.24)
  }
}

export function district(id,api){
  const sites={
    cq:[[hongya,.067,30,59],[monorail,.675,25,79],[crystal,.85,31,60]],
    cd:[[pandaGarden,.067,27,47],[anshun,.225,27,54],[teaGarden,.675,25,41]],
    gz:[[canton,.067,27,35],[arcade,.42,22,56],[goldenRing,.65,27,51]],
    sy:[[sailHotels,.067,36,61],[wheel,.31,26,47],[resort,.65,30,57]]
  }[id]
  if(!sites)return
  for(const [make,f,d,w] of sites)api.landmark(make(),f,1,d,w)
  ornaments(api,id)
}
