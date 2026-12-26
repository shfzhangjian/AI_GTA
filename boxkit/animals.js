// The four additional toys are built from folded boxes and cut-out layers.
// Keep one mesh per finish per assembly, with the root at the soles.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {stock} from './pack.js'

export const animalParts=[
 ['羊毛外套','左羊角','右羊角','羊咩咩','铃铛围巾'],
 ['小狗身体','左垂耳','右垂耳','吐舌小脸','骨头吊牌'],
 ['蛋壳身体','左翅膀','右翅膀','鸡冠小脸','小领结'],
 ['小猪身体','左猪耳','右猪耳','圆鼻小脸','背带裤']
]
const pins=(x,y,z,tag=1.07)=>[[-.68,.61,.97],[-x,y,z],[x,y,z],[0,2.63,1.23],[0,tag,1.185]]
export const animalPins=[pins(1.24,3.47,1.09),pins(1.54,2.93,1),pins(1.38,1.62,1),pins(1.18,3.81,.64,.89)]
const accents=[0xf64732,0xf9b220,0x22a58e,0x3087e6,0xc067cf,0x503332]
const paper='stock',accent='paint',milk=0xfff5d8,cream=0xffe4b4,latte=0xc57b3f,caramel=0xa55527,coffee=0x713821,ink=0x361e22,
 blush=0xff796e,pink=0xff98a5,rose=0xdc5665,butter=0xffca39,amber=0xff8924,leaf=0x2eac79,white=0xfffdf4,scarlet=0xf44c36
const pi=Math.PI, cache=[],inks=new Map()
const kind=c=>c===paper||c===accent?c:'matte'
const v=(x,y,z)=>new T.Vector3(x,y,z)
function texture(width,height,pixel){
 const bytes=new Uint8Array(width*height*4)
 for(let i=0;i<width*height;i++)bytes.set([...pixel(i%width,(i/width)|0),255],4*i)
 const t=new T.DataTexture(bytes,width,height);t.colorSpace=T.SRGBColorSpace
 t.generateMipmaps=true;t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;return t
}
let seed=2027
const fuzz=texture(256,256,(x,y)=>{
 seed=seed*16807%2147483647
 const b=Math.min(255,246+seed%14-7+3*Math.sin(x*pi/8));return [b,b,b]
})
const flutes=texture(128,32,(x,y)=>{
 const f=Math.abs(y-15.5-11*Math.sin(x*pi/16))
 return y<4||y>27?[230,168,104]:f<2?[211,143,83]:[115,65,38]
})
function mat(id,cfg){
 const code=id==='paint'?id+cfg.color:id==='stock'?id+cfg.stock:id
 if(inks.has(code))return inks.get(code)
 let props={vertexColors:true,roughness:.9,map:fuzz,bumpMap:fuzz,bumpScale:.008}
 if(id==='stock'){
   if(typeof document!=='undefined'){
     const tex=new T.CanvasTexture(stock(cfg.stock));tex.colorSpace=T.SRGBColorSpace
     tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;props.map=tex
   }else props.color=0xe0a367
 }else if(id==='paint')props.color=accents[cfg.color]??accents[0]
 else if(id==='rib')props={map:flutes,roughness:.98}
 else if(id==='gloss')props={vertexColors:true,roughness:.23,envMapIntensity:.68}
 else if(id==='bell')props={vertexColors:true,roughness:.31,metalness:.47,envMapIntensity:2}
 const m=new T.MeshStandardMaterial(props);inks.set(code,m);return m
}
// Cache only the local geometry. Changing box stock or accessory colour
// swaps materials without regenerating the scalloped and fluted contours.
function builder(){
 const packs={};for(const p of ['body','earL','earR','face','charm','eyes','happy'])packs[p]={}
 const colors=new Map()
 function add(p,g,c,x,y,z,a=0,finish=kind(c),cardDepth=0){
   if(a)g.rotateZ(a)
   g.translate(x,y,z)
   const {normal:n,position:pt,uv}=g.attributes
   const bins=packs[p]
   const color=typeof c==='string'?0xffffff:c
   if(!colors.has(color))colors.set(color,new T.Color(color))
   const rgb=colors.get(color)
   function batch(id,start,count){
     const b=bins[id]??={p:[],n:[],c:[],uv:[],i:[]},base=b.p.length/3
     for(let i=start;i<start+count;i++){
       b.p.push(pt.getX(i),pt.getY(i),pt.getZ(i));b.n.push(n.getX(i),n.getY(i),n.getZ(i))
       b.c.push(rgb.r,rgb.g,rgb.b)
       if(id==='rib'){
         const j=start+Math.floor((i-start)/6)*6
         b.uv.push(2.63*Math.hypot(pt.getX(i)-pt.getX(j),pt.getY(i)-pt.getY(j)),Math.abs(pt.getZ(i)-z)/cardDepth)
       }else b.uv.push(uv.getX(i),uv.getY(i))
     }
     if(g.index)for(let i=0;i<g.index.count;i++)b.i.push(base+g.index.getX(i))
     else for(let i=0;i<count;i++)b.i.push(base+i)
   }
   if(cardDepth){
     const caps=g.groups[0].count
     batch(finish,0,caps);batch('rib',caps,pt.count-caps)
   }else batch(finish,0,pt.count)
   g.dispose()
 }
 function finish(){
   const models={}
   for(const [p,bins] of Object.entries(packs)){
     const b=models[p]={}
     for(const [k,t] of Object.entries(bins)){
       const g=b[k]=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(t.p,3))
       g.setAttribute('normal',new T.Float32BufferAttribute(t.n,3))
       g.setAttribute('color',new T.Float32BufferAttribute(t.c,3))
       g.setAttribute('uv',new T.Float32BufferAttribute(t.uv,2))
       g.setIndex(t.i);g.computeBoundingSphere()
     }
   }
   return models
 }
 function box(p,c,x,y,z,w,h,d,r=.05,a=0){
   const g=r?new RoundedBoxGeometry(w,h,d,r<.06?1:2,r):new T.BoxGeometry(w,h,d)
   add(p,g,c,x,y,z,a)
 }
 function card(p,c,x,y,z,path,d=.09,a=0,rib=d>=.07){
   const s=new T.Shape()
   s.moveTo(...path[0])
   for(let j=1;j<path.length;j++){
     const pt=path[j]
     if(pt.length===2)s.lineTo(...pt)
     if(pt.length===4)s.quadraticCurveTo(...pt)
     if(pt.length===6)s.bezierCurveTo(...pt)
   }
   s.closePath()
   const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:7,steps:1})
   add(p,g,c,x,y,z,a,kind(c),rib?d:0)
 }
 function oval(p,c,x,y,z,w,h,d=.036,a=0){
   const g=new T.CylinderGeometry(1,1,d,w>.42?42:24).rotateX(pi/2).scale(w,h,1)
   add(p,g,c,x,y,z+d/2,a)
 }
 function bead(p,c,x,y,z,w,h,d,finish='gloss'){
   const g=new T.SphereGeometry(1,w>.09?22:12,w>.09?12:8).scale(w,h,d)
   add(p,g,c,x,y,z,0,finish)
 }
 function line(p,c,x,y,z,path,r=.022){
   const curve=new T.CatmullRomCurve3(path.map(([a,b,k=0])=>v(a,b,k)))
   const g=new T.TubeGeometry(curve,Math.max(8,path.length*3),r,7,false)
   add(p,g,c,x,y,z)
   for(let i of [0,path.length-1]){
     const [a,b,k=0]=path[i]
     bead(p,c,x+a,y+b,z+k,r,r,r,kind(c))
   }
 }
 return {finish,box,card,oval,bead,line}
}
const mirror=(coords,s=1,scale=1)=>coords.map(pair=>pair.map((v,i)=>v*scale*(i%2?1:s)))
function cloud(rx,ry,n,puff=.095){
 return Array.from({length:n*8},(_,j)=>{
   let a=j*pi/(n*4),r=1-puff*(1-Math.sqrt((1+Math.cos(a*n))/2))
   return [Math.cos(a)*rx*r,Math.sin(a)*ry*r]
 })
}
function design(id){
 const {finish,box,card,oval,bead,line}=builder()
 const sheep=id===4,dog=id===5,chick=id===6,pig=id===7
 const B='body',F='face',C='charm',E='eyes',H='happy'
 const head=chick?0xffd342:pig?0xffacb5:paper
 const wool=0xfff5df
 const bodyColor=chick?butter:sheep?wool:paper
 const toe=chick?amber:pig?0x8f4746:sheep?coffee:paper
 const legs=chick?.62:.748, eyeZ=pig||chick||sheep?1.009:.936
 // Rolled-over lid, folded sides, paper seams and a small print on the back.
 box(F,paper,0,2.555,0,2.86,2.008,1.836,.119)
 box(F,paper,0,3.554,0,2.69,.052,1.72,.023)
 for(let s of [-1,1]){
   box(F,0x956041,1.43*s,2.55,-.36,.008,1.78,.021,0)
   box(F,cream,1.431*s,2.55,-.393,.01,1.78,.022,0)
   for(let i=0;i<2;i++)box(F,latte,1.431*s,2.04+i*.065,.01,.009,.027,.235,0)
 }
 box(F,cream,0,2.484,-.928,.884,.49,.024,.012)
 for(let j=0;j<20;j++)box(F,coffee,-.37+j*.039,2.49,-.944,j%4?.014:.031,j%3?.303:.347,.006,0)
 box(B,bodyColor,0,.838,-.037,1.987,1.5,1.626,.178)
 if(sheep)card(B,wool,0,.847,.765,cloud(1.106,.806,15,.082),.072)
 if(chick){
   card(B,milk,0,.52,.745,[[-.99,.47],[-.711,.144],[-.43,.438],[-.104,.124],[.155,.41],[.44,.139],[.73,.455],[.976,.225],[.963,-.22],[.924,-.436,.68,-.44],[-.68,-.44],[-.97,-.454,-.988,-.245]],.086)
   for(let i=0;i<3;i++)oval(B,[blush,0x55bea5,butter][i],(i-1)*.247,.383+i%2*.051,.832,.052,.052,.009)
 }
 if(dog||pig)oval(B,milk,0,.81,.765,.567,.625,.062)
 if(sheep||dog||pig){
   for(let s of [-1,1]){
     box(B,sheep?wool:paper,s*1.019,.937,.321,.398,.968,.609,.147,.16*s)
     if(!dog)box(B,toe,s*1.063,.564,.341,.375,.26,.593,.089,.16*s)
   }
 }
 for(let s of [-1,1]){
   const P=s<0?'earL':'earR'
   if(chick){
     for(let i=-1;i<=1;i++)box(B,amber,legs*s+i*.179,.139,.733,.209,.276,.861,.099,i*.074)
     const wing=[[0,-.114],[.165,.46,.843,.677],[1.11,.76,1.049,.49],[.984,.274,.741,.09],[1.041,.178,.91,-.106],[.762,-.372,.501,-.41],[.702,-.446,.52,-.578],[.249,-.797,-.023,-.49,0,-.114]]
     card(P,0xffb72d,.906*s,1.492,.298,mirror(wing,s),.149)
     card(P,butter,.936*s,1.496,.449,mirror(wing,s,.922),.036)
     for(let i=0;i<2;i++)oval(P,cream,s*(1.276+i*.153),1.35+i*.136,.488,.092,.034,.023,s*.78)
   }else{
     box(B,sheep?wool:paper,s*legs,.375,.663,.714,.725,.899,.211)
     box(B,toe,s*legs,.363,1.051,.64,.607,.248,.115)
     if(dog){
       oval(B,milk,s*legs,.361,1.173,.276,.255)
       oval(B,blush,s*legs,.282,1.212,.122,.088,.024)
       for(let j=-1;j<=1;j++)oval(B,blush,s*legs+j*.139,.48-.044*j*j,1.212,.046,.057,.024)
     }else line(B,ink,s*legs,.124,1.177,[[0,0],[0,.155]],.017)
   }
   if(sheep){
     const ear=[[0,.04],[.13,.295,.364,.199],[.626,.118,.735,-.168],[.711,-.372,.49,-.435],[.192,-.454,.083,-.259,0,.04]]
     card(P,cream,1.192*s,3.116,.54,mirror(ear,s),.161)
     card(P,pink,1.281*s,3.098,.704,mirror(ear,s,.667),.034)
     const x=s*1.232
     oval(P,latte,x,3.555,.47,.483,.46,.425)
     oval(P,0xeeab62,x,3.555,.888,.44,.413,.072)
     const spiral=Array.from({length:35},(_,j)=>{
       const a=j*.247+1.97,r=.357-.0088*j
       return [Math.cos(a)*r*s,Math.sin(a)*r]
     })
     line(P,caramel,x,3.555,.969,spiral,.036)
   }
   if(dog){
     const path=[[-.17,.105],[-.127,.235,.155,.283,.31,.12],[.566,-.15,.689,-.691,.678,-1.007],[.676,-1.361,.329,-1.569,.058,-1.441],[-.148,-1.357,-.191,-1.128,-.161,-.821],[-.084,-.229,-.168,.063,-.17,.105]]
     card(P,coffee,1.292*s,3.432,.75,mirror(path,s),.243)
     card(P,0x995029,1.302*s,3.432,.995,mirror(path,s,.961),.033)
     for(let i=0;i<2;i++)oval(P,latte,s*(1.674+i*.104),2.251+i*.091,1.029,.027,.081,.018,-.62*s)
     box(P,caramel,s*1.262,3.494,.421,.34,.174,.96,.083)
   }
   if(pig){
     const flap=[[-.41,-.16],[-.334,.271,-.102,.634,.126,.69],[.306,.72,.583,.494,.618,.18],[.557,-.057,.37,-.17,.259,-.228],[.111,-.044,-.243,-.046,-.41,-.16]]
     card(P,0xf87c88,s*1.043,3.517,.264,mirror(flap,s),.297)
     card(P,0xffb0bc,s*1.043,3.517,.564,mirror(flap,s,.843),.052)
     card(P,rose,s*1.043,3.517,.619,mirror(flap,s,.611),.029)
     card(P,0xff9da6,s*1.043,3.517,.65,mirror([[.056,.607],[.383,.648,.562,.416,.555,.157],[.528,.072,.361,-.024,.338,-.064]],s),.075)
   }
 }
 if(chick||pig){
   box(F,head,0,2.555,.932,2.773,1.928,.114,.052)
 }
 if(sheep){
   card(F,wool,0,2.727,.877,cloud(1.612,1.316,20,.071),.13)
   oval(F,paper,0,2.508,1.006,1.203,.859,.066)
   for(let j=-2;j<=2;j++)oval(F,wool,.328*j,3.354+.043*j*j,1.067,.253,.268,.1)
   const pos=1.169
   line(F,cream,0,3.446,pos,[[-.149,.067],[-.061,-.067],[.097,-.048],[.139,.062],[.052,.115],[-.002,.072]],.026)
   oval(B,wool,0,.854,-1.036,.296,.281,.289)
 }
 if(dog){
   card(F,caramel,-.695,2.814,.92,[[-.45,.426],[-.427,.793,.27,.859,.39,.41],[.58,-.046,.233,-.488,-.163,-.421],[-.566,-.353,-.553,.159,-.45,.426]],.048)
   const tail=[[-.774,-.44],[-.039,-.508,.133,-.223,.21,.201],[.232,.6,.827,.651,.834,.147],[.85,-.524,.351,-.876,-.311,-.906],[-.754,-.896]]
   card(B,paper,1.006,1.089,-.604,tail,.162)
   card(B,milk,1.006,1.089,-.438,[[.21,.201],[.232,.6,.827,.651,.834,.147],[.811,.017],[.648,.081],[.501,-.017],[.361,.1],[.188,.048]],.031)
 }
 if(pig){
   const curl=Array.from({length:36},(_,j)=>{
     let a=j*.238-1.53,r=.421-.009*j
     return [Math.cos(a)*r,Math.sin(a)*r,.076*Math.sin(a)]
   })
   line(B,0xff8d94,1.358,1.097,-.449,[[-.607,-.36],[-.259,-.433],...curl],.079)
 }
 if(chick){
   const comb=[[-.671,-.081],[-1,.257,-.691,.674,-.332,.395],[-.439,.911,.364,.928,.309,.42],[.689,.685,.97,.26,.65,-.078]]
   card(F,scarlet,0,3.606,.317,comb,.248)
   line(F,0xff9b77,0,3.606,.571,[[-.194,.56],[-.143,.648],[-.051,.68]],.028)
   card(B,butter,0,1.119,-.864,[[-.41,-.254],[-.831,.371,-.409,.775,-.187,.336],[.062,.912,.56,.521,.391,.196],[.656,.499,.882,.149,.428,-.183]],.124)
 }
 for(let s of [-1,1]){
   const x=s*(sheep?.534:.688),ey=2.675,z=sheep?1.082:dog?.979:eyeZ
   bead(E,ink,x,ey,z,.203,.242,.099)
   bead(E,white,x-.066,ey+.076,z+.09,.061,.061,.035)
   bead(E,cream,x+.066,ey-.046,z+.095,.027,.027,.018)
   line(H,ink,x,ey,z+.011,[[-.181,-.063],[-.107,.074],[0,.136],[.104,.074],[.181,-.063]],.044)
   const cheek=s*(sheep?.787:.967)
   oval(F,blush,cheek,2.365,z,.184,.091,.024)
   for(let i=-1;i<=1;i++)oval(F,0xffcdab,cheek+i*.087,2.365,z+.027,.009,.04,.011,-.339)
 }
 if(chick){
   oval(F,0xd15e26,0,2.329,1.004,.278,.16,.095)
   card(F,amber,0,2.404,1.098,[[-.34,0],[-.174,.236,.174,.236,.34,0],[.241,-.145,-.241,-.145,-.34,0]],.11,0,false)
   line(F,cream,0,2.404,1.211,[[-.153,.04],[-.086,.083],[.001,.089]],.015)
   for(let s of [-1,1]){
     const wing=[[0,.116],[.534,.513,.617,.244,.527,-.222],[.491,-.298,.35,-.282,.011,-.101]]
     card(C,accent,0,1.265,.801,mirror(wing,s),.149)
     oval(C,white,.345*s,1.296,.953,.04,.048,.012)
   }
   box(C,accent,0,1.293,1.002,.264,.287,.155,.053)
 }else if(pig){
   line(F,coffee,0,2.031,1.021,[[-.231,.02],[-.096,-.062],[.088,-.065],[.223,.031]],.03)
   oval(F,rose,0,2.423,.987,.508,.328,.191)
   oval(F,0xff919d,0,2.444,1.17,.482,.298,.057)
   for(let s of [-1,1])oval(F,0xac3b43,s*.184,2.448,1.231,.08,.118,.033)
   box(C,accent,0,.657,.827,1.438,.783,.123,.06)
   for(let s of [-1,1]){
     box(C,accent,s*.567,1.225,.854,.226,.621,.089,.038,-s*.257)
     oval(C,butter,s*.511,1.022,.899,.097,.097,.043)
     for(let i=-1;i<=1;i+=2)oval(C,caramel,s*.511+.029*i,1.022,.944,.01,.014,.01)
   }
   card(C,milk,0,.743,.898,[[-.291,.154],[.291,.154],[.287,-.051],[0,-.196],[-.287,-.051]],.034)
   card(C,blush,0,.734,.939,[[0,-.08],[-.212,.019,-.078,.153,0,.072],[.078,.153,.212,.019,0,-.08]],.018)
 }else{
   const z=sheep?1.079:.922
   oval(F,milk,0,2.283,z,.486,.293,.104)
   if(dog){
     oval(F,blush,0,2.084,z+.11,.128,.161,.05)
     line(F,rose,0,2.011,z+.162,[[0,0],[0,.128]],.011)
     for(let s of [-1,1])for(let i=0;i<3;i++)oval(F,latte,(.293+.045*i)*s,2.284+(i%2)*.043,z+.108,.015,.015,.013)
   }
   for(let s of [-1,1])line(F,ink,0,2.262,z+.127,[[0,.044],[.136*s,-.069],[.242*s,.041]],.022)
   bead(F,ink,0,2.426,z+.129,dog?.195:.132,dog?.124:.083,.075)
   bead(F,milk,-.048,2.452,z+.198,.036,.014,.008)
   box(C,accent,0,1.425,0,2.096,.205,1.751,.072)
   for(let i=-2;i<=2;i++)oval(C,cream,i*.375,1.428,.879,.021,.021,.011)
   oval(C,caramel,0,1.342,.913,.123,.123,.056)
   if(dog){
     box(C,milk,0,1.14,1.012,.588,.158,.089,.031)
     for(let s of [-1,1])for(let i of [-1,1])oval(C,milk,s*.262,1.14+i*.066,.956,.1,.1,.115)
     oval(C,blush,0,1.14,1.058,.047,.047,.014)
   }else{
     bead(C,0xffb32f,0,1.114,.994,.243,.242,.211,'bell')
     line(C,coffee,0,1.07,1.204,[[-.177,.011,-.055],[0,0],[.177,.011,-.055]],.018)
     oval(C,coffee,0,1.063,1.209,.047,.047,.011)
   }
 }
 return finish()
}
export function makeAnimal(cfg){
 const models=cache[cfg.id]??=design(cfg.id)
 const root=new T.Group(),parts={}
 for(let [k,groups] of Object.entries(models)){
   const p=parts[k]=new T.Group();root.add(p);p.name='kit'+k
   for(let [finish,g] of Object.entries(groups)){
     const o=new T.Mesh(g,mat(finish,cfg))
     o.castShadow=o.receiveShadow=true;p.add(o)
   }
 }
 parts.eyes.visible=!cfg.smile;parts.happy.visible=!!cfg.smile
 // Mesh geometry and finishes are shared by all copies and the album.
 return {root,parts,drop(){}}
}
