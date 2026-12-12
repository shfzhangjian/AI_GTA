// 车身、翼子板和玻璃均由游戏内的截面生成。
const sedan={
 body:[[-2.26,.83,.59],[-2.14,.939,.68],[-1.88,.984,.778],[-1.35,.993,.832],[-.73,.953,.923],[-.29,.95,.943],[.67,.956,.952],[1.35,.996,.929],[1.77,.972,.908],[2.08,.942,.865],[2.23,.824,.774]],
 roof:[[-1.06,.892,.735],[-.92,.988,.752],[-.62,1.217,.735],[-.36,1.344,.715],[.02,1.437,.696],[.53,1.429,.696],[.87,1.384,.704],[1.2,1.275,.718],[1.51,1.099,.731],[1.78,.924,.812]],
 sill:.157,bend:.060,lights:.722,diffuser:.24,mirrorY:1.002,wing:1.177
}
const suv={
 body:[[-2.24,.85,.71],[-2.12,.957,.805],[-1.71,1.005,.928],[-1.35,1.018,.969],[-.72,.987,1.037],[-.27,.972,1.064],[.61,.982,1.068],[1.35,1.011,1.063],[1.73,.992,1.055],[2.07,.956,.995],[2.21,.861,.904]],
 roof:[[-1.12,.997,.750],[-.96,1.114,.758],[-.60,1.436,.752],[-.28,1.614,.736],[.05,1.716,.718],[.54,1.721,.718],[.93,1.697,.722],[1.31,1.590,.737],[1.63,1.391,.756],[1.97,1.013,.819]],
 sill:.231,bend:.047,lights:.876,diffuser:.294,mirrorY:1.169,wing:1.56
}
const wagon={
 body:[[-2.24,.87,.653],[-2.12,.965,.766],[-1.77,.994,.838],[-1.35,1.004,.879],[-.70,.967,.977],[-.26,.957,.988],[.66,.971,1.004],[1.35,1.004,1.018],[1.72,1.002,1.026],[2.04,.973,.973],[2.23,.879,.881]],
 roof:[[-1.02,.957,.741],[-.9,1.039,.748],[-.56,1.317,.755],[-.26,1.461,.741],[.15,1.55,.728],[.61,1.563,.729],[1.06,1.553,.738],[1.48,1.515,.756],[1.79,1.359,.771],[1.99,.99,.819]],
 sill:.174,bend:.047,lights:.84,diffuser:.245,mirrorY:1.089,wing:1.52
}
const shapes={'su7-ultra':sedan,'yu7-max':suv,'001-fr':wagon}
const mix=(a,b,t)=>a+(b-a)*t

export function buildElectricBody(model,build,{block,line,surface,addPlane},m){
 const shape=shapes[model.id],ultra=shape===sedan,crossover=shape===suv,hatch=shape===wagon
 const {body,roof,sill,bend,lights,diffuser,mirrorY,wing}=shape
 const {paint,glass,black,dark,brake,led,white,plate,accent}=m
 const first=body[0][0],last=body.at(-1)[0],radius=model.wheelRadius
 function profile(z){
  const upper=body.findIndex(([station])=>station>=z)
  if(upper<=0)return upper===0?body[0]:body.at(-1)
  const [a,w,h]=body[upper-1],[b,v,k]=body[upper],t=(z-a)/(b-a)
  return [z,mix(w,v,t),mix(h,k,t)]
 }
 function cross(z){
  const [,w,h]=profile(z),distance=Math.min(Math.abs(z-1.347),Math.abs(z+1.347)),archRadius=radius+.045
  const lip=distance<archRadius?radius+Math.sqrt(archRadius**2-distance**2):sill
  const shoulder=h-bend
  return [[0,h],[.54*w,h-.012],[.76*w,shoulder+.013],[.91*w,shoulder-.014],[.984*w,shoulder-.056],
   [w,Math.max(lip+.019,shoulder-.137)],[w*.992,mix(lip,shoulder,.27)],[w*.966,lip+.012],[w*.942,lip],[w*.891,lip-.018]]
 }
 function roofSide(index,u,side){
  const [z,y,w]=roof[index],[,bw,base]=profile(z)
  return [side*mix(bw*.90,w,u),mix(base-.025,y-.052,u),z]
 }
 for(const side of [-1,1]){
  surface(paint,9,168,(u,v,_,j)=>{
   const z=mix(first,last,u),[x,y]=cross(z)[j]
   return [x*side,y,z]
  },side<0)
  for(const [from,to,material] of [[0,1,paint],[1,8,glass],[8,9,paint]]){
   surface(material,6,to-from,(_u,v,i)=>roofSide(from+i,v,side),side>0)
  }
  line(black,roof.map((_,i)=>roofSide(i,.976,side)),.025)
  line(dark,roof.map((_,i)=>roofSide(i,.045,side)),.022)
  for(const i of [4,7])line(black,[0,.45,1].map(u=>roofSide(i,u,side)),i===4?.044:.033)
  for(const z of [-.14,.72]){
   const [,w,h]=profile(z)
   block(dark,.025,.034,.178,side*w,h-.125,z,.008)
  }
  for(const z of [-.33,.46,1.03]){
   const x=profile(z)[1]
   line(dark,[[side*x*.958,profile(z)[2]-bend-.043,z],
    [side*x*1.001,sill+.42,z+.022],[side*x*.96,sill+.089,z+.062]],.0075)
  }
  block(black,.12,.111,1.84,side*.922,sill+.012,-.02,.029)
  if(hatch)block(accent,.072,.031,1.92,side*.947,sill+.045,-.02,.013)
  line(black,[[side*.829,mirrorY-.086,-.64],[side*.992,mirrorY,-.65]],.033)
  block(black,.232,.092,.168,side*1.032,mirrorY,-.66,.043,0,-side*.25)
 }
 surface(glass,roof.length-1,44,(u,_v,i,j)=>{
  const [z,y,w]=roof[j],x=u*2-1
  return [w*x,y-.061*x*x,z]
 },true)
 // 模压前后保险杠与单独的灯具。
 function cap(end){
  const z=end<0?first:last,[,w,h]=profile(z)
  surface(paint,10,36,(u,v)=>{
   const x=u*2-1
   return [x*w*mix(.95,1,v),mix(sill+.06,h-.08*x*x,v),z-end*.102*x**4+end*.045*Math.sin(v*Math.PI)]
  },end<0)
 }
 cap(-1);cap(1)
 block(black,crossover?1.46:1.62,.225,.13,0,sill+.165,first-.006,.050)
 block(hatch?accent:dark,1.85,.052,.34,0,sill-.008,first+.066,.019)
 function onHood(x,z,lift){
  const rim=cross(z),width=Math.abs(x),i=rim.findIndex(([w])=>w>=width)
  if(i<=0)return [x,rim[0][1]+lift,z]
  const [w0,y0]=rim[i-1],[w1,y1]=rim[i]
  return [x,mix(y0,y1,(width-w0)/(w1-w0))+lift,z]
 }
 for(const side of [-1,1]){
  if(hatch){
   block(glass,.41,.092,.094,side*.63,lights-.203,first-.027,.032,0,-side*.15)
   for(const x of [.752,.839]){
    line(white,[onHood(side*x,-2.096,.019),onHood(side*(x+.012),-2.013,.016),
     onHood(side*(x+.002),-1.904,.012)],.014)
   }
  }else{
   function lamp(u,v,lift){
    const x=mix(.441,.914,u)*side,arch=Math.sin(Math.PI*u)**.65
    const z=first+.145+.132*u*u+(v-.5)*(.193+u*.045)*arch
    return onHood(x,z,lift)
   }
   surface(glass,8,26,(u,v)=>lamp(u,v,.009),side<0)
   line(white,Array.from({length:12},(_,i)=>lamp(.08+i*.076,.33,.018)),crossover?.013:.014)
   if(ultra)block(black,.144,.24,.083,side*.792,sill+.239,first-.004,.042,0,-side*.213)
  }
 }
 const rearZ=last+.038,rearY=shape.body.at(-1)[2]-.073
 block(black,1.7,hatch?.089:.105,.13,0,rearY-.022,rearZ-.048,.041)
 const halo=x=>rearY-(crossover?.094:.047)*Math.abs(x)**4
 for(const shift of hatch?[0]:[.029,-.025]){
  const points=Array.from({length:17},(_,i)=>{
   const x=(i/8-1)*.85
   return [x,halo(x)+shift,rearZ-.128*x**4]
  })
  line(shift>0||hatch?brake:led,points,hatch?.019:.014)
 }
 if(hatch)for(let i=0;i<7;i++)for(const side of [-1,1]){
  block(led,.034,.02,.031,side*(.53+i*.044),rearY-.019,rearZ-.059)
 }
 block(black,1.83,.191,.232,0,diffuser,last-.082,.080)
 block(hatch?accent:dark,1.51,.041,.208,0,diffuser-.071,last-.015,.014)
 block(dark,.534,.162,.073,0,rearY-.252,last+.038,.026)
 addPlane(plate,.489,.129,0,rearY-.251,last+.079)
 if(ultra){
  for(const side of [-1,1])surface(dark,2,22,(t,u)=>{
   const z=mix(-2.055,-1.112,t),[,w,h]=profile(z),x=side*(.206+(u-.5)*.117)
   return [x,h-.012*Math.abs(x)/w/.54+.003,z]
  },side<0)
 }else if(crossover){
  block(black,.213,.067,.101,0,roof[3][1]+.066,roof[3][0]+.143,.028)
 }
 if(build.wing==='lip'||(crossover&&build.wing==='stock')){
  const y=crossover?wing-.012:roof.at(-1)[1]+.055
  block(paint,1.71,.083,.221,0,y,crossover?1.564:last-.21,.035,-.12)
  block(dark,1.69,.023,.10,0,y+.043,crossover?1.654:last-.152,.009)
 }else{
  const tall=build.wing==='gt',height=wing+(tall?.20:0),z=ultra?1.874:1.806
  for(const side of [-1,1]){
   block(black,.051,ultra?.31+(tall?.20:0):.14+(tall?.20:0),.116,
    side*.473,height-(ultra?.155:.07)-(tall?.10:0),z-.052,.019,.23)
   block(black,.036,tall?.146:.096,tall?.394:.295,side*.903,height,z,.018,-.13)
  }
  block(dark,1.83,.059,tall?.388:.28,0,height,z,.025,-.10)
 }
}
