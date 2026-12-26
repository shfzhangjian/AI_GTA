import * as T from 'three'
import {random,clamp} from './flight.mjs'
const {abs,hypot,cos,sin,PI,max,min}=Math

// Shared sign atlas. Panels are built at their actual aspect ratios and
// lit independently of the building surface behind them.
function signage(sh,night,gold,sz){
 const c=document.createElement('canvas'); c.width=c.height=2048
 const g=c.getContext('2d')
 const text=(s,x,y,size,col,width=469,weight=750)=>{
   g.font=weight+' '+size+'px "Microsoft YaHei",sans-serif'
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=col
   g.fillText(s,x,y,width)
 }
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const words=sz?['深南大道','鹏城影城','福田中心','湾区剧院','南山书局','华强北街','海岸茶楼','星港饭店']:sh?['海上影城','夜上海','东方商厦','浦江饭店','虹口书店','城隍茶楼','万象百货','外滩剧场']:['燕京茶楼','长安大街','北平剧场','京华百货','朝阳书城','国贸饭店','胡同小馆','东城商厦']
 const palette=['#ff341e','#00d4fc','#ffbc3e','#ff5071','#60ede2','#fd5927','#617fff','#f0549b']
 for(let n=0;n<16;n++){
   g.save();g.translate(n%4*512,Math.floor(n/4)*512)
   g.beginPath();g.rect(0,0,512,512);g.clip()
   rect(0,0,512,512,'#080e19')
   const p=palette[n%8]
   if(n<8){
    if(n%3===0)rect(18,5,476,502,p)
    else{
     g.strokeStyle=p;g.lineWidth=13;g.strokeRect(19,7,474,498)
     g.strokeStyle='#ffa460';g.lineWidth=3;g.strokeRect(43,12,426,488)
    }
    const s=words[n]
    g.scale(4,1)
    for(let k=0;k<s.length;k++){
     const x=64,y=256+(k-(s.length-1)*.5)*112
     g.shadowBlur=night?22:5;g.shadowColor=p
     text(s[k],x,y,94,n%3===0?'#fff4cd':p,112)
    }
   }else if(n===8||n===9){
    rect(0,0,512,512,n===9?'#0e5170':'#135240')
    g.strokeStyle='#fff';g.lineWidth=7;g.strokeRect(8,11,496,490)
    g.scale(1,3.4)
    text(n===8?(sz?'深南大道':sh?'外 滩':'东长安街'):(sz?'福田区':sh?'浦东新区':'朝阳区'),209,58,57,'#f4ffff',316)
    text(n===8?(sz?'Shennan Ave':sh?'The Bund':'E. Chang’an Ave'):(sz?'Futian':sh?'Pudong':'Chaoyang'),208,112,25,'#fafafa',342)
    text(n===8?'↑':'↗',438,74,87,'#fff',95)
   }else{
    const grd=g.createLinearGradient(0,0,514,411)
    grd.addColorStop(0,p);grd.addColorStop(.68,'#12233f');grd.addColorStop(1,'#270d28')
    rect(0,0,512,512,grd)
    g.fillStyle='#fff2c8';g.beginPath();g.arc(359,155,92,0,2*PI);g.fill()
    for(let j=0;j<22;j++){
      g.fillStyle=j===21?p:'rgba(8,15,34,.57)';g.beginPath()
      for(let x=0;x<=532;x+=4)g.lineTo(x,176+10*j+60*sin(.013*x+j*.19)+45*sin(.021*x+j*.14))
      g.lineTo(520,520);g.lineTo(0,520);g.fill()
    }
    text(['晨 光','流 云','潮 生','长 风','星 河','远 行'][n-10],244,252,111,'#fff3df',434)
    text(['AURORA','MIST','TIDES','WIND','STARDUST','VOYAGE'][n-10],245,352,26,'#fef6f0')
    text(sz?'深 圳    /    SHENZHEN':sh?'上 海    /    SHANGHAI':'北 京    /    BEIJING',249,451,19,'#ffc179')
   }
   g.restore()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{map:{value:map},gain:{value:night?2.82:gold?1.55:1.04}},vertexShader:`
 varying vec2 st; varying float d;void main(){st=uv;d=length(cameraPosition-position);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
 `,fragmentShader:`uniform sampler2D map;uniform float gain;varying vec2 st;varying float d;
 void main(){
 vec3 colour=texture2D(map,st).rgb;
 colour*=gain*(.94+.06*cos(st.y*1990.)*(1.-smoothstep(9.,35.,d)));
 gl_FragColor=vec4(mix(colour,vec3(.12,.17,.24),1.-exp(-d*.00087)),1.);
 }`})
}

export function createViaduct(scene,city,weather){
 const sz=city==='shenzhen',sh=city==='shanghai'||sz,rain=weather==='rain'||weather==='night',gold=weather==='dusk'
 const r=random(sh?89245:828)
 const root=new T.Group();root.name='City | bridge works';scene.add(root)
 const tmp=new T.Object3D(),axis=new T.Vector3(0,1,0),v=new T.Vector3()
 const carriage=new T.Group();root.add(carriage)
 let rail=false
 const pieces=[[],[],[],[],[],[]],positions=[],coords=[],idx=[],plates=[]
 const steel=sh?0x657779:0x675c53,edge=0xc1b7a6,coal=0x243339
 const cyan=0x40c7ff,amber=0xff952e,white=0xffe2ad,red=0xff3121
 const outline=sh?cyan:amber
 function box(x,h,s,w,H,d,col,k=0,rz=0){
   tmp.position.set(x+36,h+198,-s);tmp.rotation.set(0,0,rz)
   tmp.scale.set(w,H,d);tmp.updateMatrix();pieces[k+(rail?3:0)].push([tmp.matrix.clone(),col])
 }
 function beam(a,b,w,c,k=0,d=w){
   v.set(b[0]-a[0],b[1]-a[1],a[2]-b[2])
   tmp.position.set(36+(a[0]+b[0])*.5,198+(a[1]+b[1])*.5,-(a[2]+b[2])*.5)
   tmp.scale.set(w,v.length()+.05,d);tmp.quaternion.setFromUnitVectors(axis,v.normalize())
   tmp.updateMatrix();pieces[k+(rail?3:0)].push([tmp.matrix.clone(),c])
 }
 function sign(x,h,s,w,H,id,rot=0){
  const off=positions.length/3
  for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    positions.push(36+x+dx*w*.5*cos(rot),198+h+dy*H*.5,-s-dx*w*.5*sin(rot))
    coords.push((id%4+.5+dx*.491)*.25,1-(Math.floor(id/4)+.5-dy*.491)*.25)
  }
  idx.push(off,off+1,off+2,off,off+2,off+3)
 }
 // Two genuine overpasses. Ribbed undersides and transverse joints give the
 // helmet a sequence of strong occluders even when the sun is behind the deck.
 for(const [s,y,d] of [[5650,14.35,9.6],[5760,12.31,7.6]]){
   const width=s===5650?102:42
   plates.push([s,d,y,width])
   box(0,y+1.41,s,width,1.18,d,0x948c80)
   box(0,y+2.03,s,width,.11,d,0x252d33)
   for(let i=-5;i<=5;i++){
    box(0,y+.42,s+d*i/11,width,.83,.39,steel)
    box(0,y+.076,s+d*i/11,width,.131,.64,coal)
    if(i%3===0)for(let j=-2;j<=2;j++)box(j*4,y-.01,s+d*i/11,2.17,.064,.14,white,1)
   }
   for(const side of [-1,1]){
    const x=side*12.25,outer=s+side*d*.5
    box(x,y*.5,s,1.61,y,d*.77,0x777975)
    box(x,y-.58,s,2.04,1.21,d*.86,steel)
    for(let i=-1;i<=1;i+=2){
     beam([x,y*.65,s+2.1*i],[x-side*4.3,y+.15,s+2.1*i],.71,steel,0,1)
     beam([x-.82*side,y*.65,s+2.1*i],[x-side*5.1,y+.15,s+2.1*i],.11,outline,1,.12)
    }
    box(x-.84*side,5.3,s,.08,10,1.5,0x262c32)
    for(let a=0;a<11;a++)box(x-.897*side,1.4+.73*a,s,.12,.13,1.57,outline,1)
    for(let a=1;a<4;a++)box(0,y+2.04+a*.38,outer,width,.066,.075,steel)
    for(let j=-width*.5;j<=width*.5;j+=1.54)box(j,y+2.6,outer,.085,1.25,.085,steel)
    box(0,y+1,outer,width,.95,.34,coal)
    box(0,y+1.47,outer,width,.18,.37,edge)
    box(0,y+.64,outer,width,.092,.39,outline,1)
    box(0,y+1.88,outer,width,.20,.45,0x85898a)
    for(let i=-5;i<=5;i++)box(i*2.2,y+.02,outer,.132,.19,.1,white,1)
   }
   for(let i=0;i<2;i++){
    const c=(i-.5)*8.4
    box(c,y+2.29,s-d*.5-.397,8.14,2.46,.18,coal)
    sign(c,y+2.29,s-d*.5-.624,8.04,2.37,i+8)
   }
   // elevated metro train at the first crossing, continuous platform glazing at the second
   if(s===5650){
    rail=true
    for(let a=-2;a<=2;a++){
     const X=11.76*a
     box(X,y+3.86,s,11.57,3.19,3,0xb6bdbe)
     box(X,y+3.01,s,11.6,.28,3.1,sh?0x316782:0xc82e1b)
     box(X,y+5.56,s,10.84,.28,2.6,0x676762)
     for(let j=-4;j<=4;j++){
      box(X+j*1.23,y+4.09,s-1.506,1.03,1.31,.045,0x10232e)
      box(X+j*1.23,y+4.32,s-1.54,.94,.69,.06,j%3?white:cyan,2)
      box(X+j*1.23,y+4.52,s-1.581,.93,.079,.06,white,1)
      box(X+j*1.23,y+4.06,s-1.571,.084,1.26,.06,coal)
     }
    }
    rail=false
   }
 }
 // Market streets. Project signs over the pavement, outside the flyable centre strip.
 for(const side of [-1,1]){
   for(const [a,b] of [[5462,5492],[5506,5539],[5701,5728],[5740,5754],[5765,5767],[5777,5801]]){
    let j=0
    for(let s=a;s<b;s+=4.42+r()*1.45){
     let x=side*(17.24+r()*1.55),h=6.45+3.54*r(),w=1.64+r()*.83
     const id=(Math.floor(s*1.7)+j*3+(side>0?1:4))%8,y=6.87+h*.5+5*r()
     box(x,y,s,w+.16,h+.27,.41,coal)
     sign(x,y,s-.302,w,h,id)
     for(const k of [-1,1]){
       box(side*19.36,y+k*h*.37,s,4.02,.18,.18,steel)
       box(x+k*w*.5,y,s-.24,.046,h,.05,[red,cyan,amber,white][id%4],1)
     }
     if(j++%3===0&&s+6.4<b){
      const Y=23+6*r()
      sign(20.34*side,Y,s+2,8.61,10,10+Math.floor(r()*6),-side*1.568)
     }
     for(let k=0;k<3;k++)box(side*20.24,3.5+.2*k,s,.12,.101,4.55,[amber,red,cyan][(id+k)%3],1)
    }
   }
   for(let s=5542;s<=5698;s+=8.6){
     if(abs(s-5650)<9)continue
     const x=side*17.92
     box(x,5.23,s,.14,10.5,.14,steel)
     box(x,9.4,s,1.44,.16,.19,steel)
     box(x,10.51,s,1.4,.085,.195,white,1)
     if(sh){
      box(x,6.24,s,1.52,6.3,.15,coal)
      sign(x,6.24,s-.151,1.48,6.24,Math.floor(r()*8))
     }else{
      for(let j=-1;j<=1;j+=2){
       box(x+.78*j,9.39,s,.94,.11,.18,coal)
       for(let m=0;m<6;m++){
         const w=.53+.49*sin(PI*m/5)
         box(x+.78*j,9.23-m*.26,s,w,.266,w,red,2)
       }
       box(x+.78*j,7.77,s,.57,.12,.58,amber,1)
       box(x+.78*j,7.35,s,.19,.7,.19,amber,2)
      }
     }
   }
 }
 // Shanghai: riveted, double-sided through truss on the waterfront.
 if(sh&&!sz){
   const length=67.2,z=5806.4,n=8,span=length/n
   for(const d of [-1,1]){
    const x=d*12.86
    for(let j=0;j<=n;j++){
      const s=z+j*span
      box(x,9.53,s,.88,19.06,.86,steel)
      box(x-d*.45,9.43,s,.075,19.01,.39,amber,1)
      box(x,2.1,s,1.6,4.2,1.6,coal)
      box(x,18.6,s,1.34,1.64,1.14,coal)
      if(d===1){
       box(0,18.4,s,26.22,.86,.84,steel)
       box(0,17.96,s-.41,25.42,.11,.12,outline,1)
      }
      if(j===n)break
      for(let m of [-1,1]){
       beam([x,10.4+8*m,s],[x,10.4-8*m,s+span],.36,steel)
       if(d===1)beam([x*m,18.65,s],[-x*m,18.65,s+span],.32,steel)
      }
      for(let k=0;k<4;k++)box(x,1+k*.26,s+.5*span,.12,.13,span,edge)
    }
    box(x,18.95,5840,.85,.55,length,steel)
    box(x,19.23,5840,.36,.11,length,amber,1)
   }
 }
 for(const [batch,arr] of pieces.entries()){
   const k=batch%3
   if(!arr.length)continue
   const gain=k===1?(rain?3.42:gold?1.48:1.09):rain?.95:.60
   const mat=k?new T.MeshBasicMaterial({color:new T.Color(gain,gain,gain)}):new T.MeshStandardMaterial({roughness:rain?.36:.62,metalness:.33})
   const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,arr.length)
   arr.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
   if(batch>2)carriage.add(mesh);else root.add(mesh)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(coords,2));geometry.setIndex(idx)
 root.add(new T.Mesh(geometry,signage(sh,rain,gold,sz)))
 function gap(x,y,s){
   if(s<5610||s>5900)return 1e3
   const a=abs(x-36),h=y-198
   let gap=1e3
   for(const [at,d,H,w] of plates){
    const z=max(0,abs(s-at)-d*.5)
    gap=min(gap,hypot(max(0,a-w*.5),z,max(0,H-h,h-H-(at===5650?5.78:3.55))),
       hypot(max(0,abs(a-12.25)-1.01),z,max(0,h-H)))
   }
   if(sh&&!sz&&s>5805&&s<5875){
    gap=min(gap,hypot(max(0,abs(a-12.86)-.57),max(0,h-19.48)),hypot(max(0,a-13.36),max(0,17.94-h,h-19.58)))
   }
   return gap
 }
 const hit=(x,y,s)=>gap(x,y,s)<.60?'高架桥':null
 hit.gap=gap
 hit.update=(s,t)=>{root.visible=s>4270;carriage.position.x=18.4*sin(t*.56+.29)}
 return hit
}
