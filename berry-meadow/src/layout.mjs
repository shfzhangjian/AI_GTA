export const randgen=(a=9876)=>()=>{a=(1664525*a+1013904223)>>>0;return a/4294967296}
const valleyRiver=z=>-8.63+Math.sin(z*1.15)*.316+.61*z+.062*z*Math.abs(z)
const valleyWidth=z=>1.74+.27*Math.cos(z*.986+1.6)+.36*Math.sin(z*.624)**2
export const plots=Array.from({length:12},(_,i)=>[-1.08+i%4*1.722,-1.09+Math.floor(i/4)*1.722])
export const starters=['carrot','carrot','daisy','daisy','strawberry','strawberry','cabbage','pumpkin','strawberry',null,'carrot','pumpkin']
const valleyPaths=[
 [[-6,1.55],[-4.74,1.404],[-3.09,1.633],[-2.185,3.496],[-.2,4.117],[4,4.074],[5.71,3.48],[9.225,3.61],[13,6.65]],
 [[-4.822,-.62],[-4.75,1.404]],
 [[5.71,3.48],[5.657,-1.72],[4.91,-3.73],[3.511,-4.3],[1,-4.02],[-1.082,-4.641],[-3.4,-7.3],[-3.45,-14]]
]
export function clear(x,z,margin=.7){
 if(Math.abs(x-river(z))<width(z)+margin)return false
 for(const path of paths)for(let i=1;i<path.length;i++){
  let [a,b]=path[i-1],[c,d]=path[i],l=c-a,h=d-b,t=Math.max(0,Math.min(1,((x-a)*l+(z-b)*h)/(l*l+h*h)))
  if(Math.hypot(x-a-t*l,z-b-t*h)<.525+margin)return false
 }
 return !((x>-7.1-margin&&x<-2.446+margin&&z>-4.27-margin&&z<.15+margin)||(x>-1.88-margin&&x<4.923+margin&&z>-1.91-margin&&z<3.186+margin)||Math.hypot(x-3.96,z+6.1)<1.54+margin)
}
export const props=[['mail',-2.64,.505,-.21],['well',7.718,-2.137,-.35],['pot',-6.026,.084,0],['bench',.295,-5.433,.15],['lamp',5.1,-2.297,.09],['choco',-1.099,-2.525,0],['choco',.447,-2.525,0],['choco',1.993,-2.525,0],['choco',3.539,-2.525,0]]
const valleyPets=[['bunny',-2.633,2.4,.625,1.02],['chick',-1.717,3.614,.309,.941],['chick',-2.313,3.395,1,.728],['sheep',7.364,1.387,-.32,1.021],['sheep',8.776,.22,-.187,.79],['duck',-3.039,5.249,1.111,.939],['duck',-3.996,4.584,1.03,.78]]
export const cropOffsets=[[-.362,-.362],[.362,-.362],[-.362,.362],[.362,.362]]
function valleyLayout(){
 let group='小屋与风车',all=[],rng=randgen(96416)
 const put=(k,x,z,a=0,s=1,y=0)=>all.push([k,x,y,z,a,s,group])
 put('cottage',-4.764,-2.208,.095)
 put('mill',3.96,-6.1,-.036)
 put('bridge',river(2.53),2.53,.533,1.104)
 group='围栏'
 for(let i=0;i<5;i++)put('fence',6.618+i*1.54,-3.664)
 for(let i=0;i<3;i++)put('fence',7.249+i*1.54,2.789)
 for(let i=0;i<3;i++)put('fence',6.419,-2.934+i*1.54,Math.PI/2)
 for(let i=0;i<4;i++)put('fence',-8.993+i*1.54,-5.606)
 for(let i=0;i<5;i++)put('fence',-.532+i*1.54,-8.379)
 for(let i=0;i<5;i++)put('fence',2.1+i*1.54,5.157)
 for(let i=0;i<4;i++)put('fence',-14.265+i*1.54,5.01)
 for(let i=0;i<2;i++)put('fence',-1.351+i*1.54,-6.764)
 group='果林'
 const tree=(x,z,k='apple',s=1)=>put(k,x,z,rng()*6.2,s)
 tree(-8.183,-3.46,'cherry',1.316);tree(-6.712,-5.73,'apple',1.381)
 tree(-1.725,-6.582,'cherry',1.149);tree(1.256,-7.9,'apple',1.076)
 tree(7.34,-5.933,'cherry',1.285);tree(9.52,-4.118,'lime',1.117)
 tree(10.387,-.52,'apple',1.04);tree(-10.205,1.233,'lime',1.139)
 tree(-7.544,5.782,'cherry',1.074);tree(-9.242,5.47,'apple',1.09)
 tree(9.617,7.52,'apple',1.146);tree(11.06,6.983,'cherry',1.302)
 tree(6.94,9.44,'cherry',1.096);tree(2.713,9.923,'lime',.95)
 for(let i=0;i<3;i++)for(let j=-6;j<=6;j++){
  let x=2.986*j+rng()*1.303,z=-10.012-i*2.72-rng()*.966
  if(Math.abs(x+3.45)>1.27)tree(x,z,['apple','lime','cherry','lime'][Math.floor(rng()*4)],.986+rng()*.73)
 }
 for(let i=0;i<11;i++){
  tree(-13.9+1.3*rng(),i*2.52-9.429,'lime',1.22)
  tree(13.05+2*rng(),i*2.52-9.429,i%2?'apple':'cherry',1.239)
 }
 group='花园'
 for(let j=0;j<170;j++){
  let x=rng()*33-16.4,z=rng()*23-13
  if(Math.abs(x-river(z))<width(z)+.74||Math.hypot(x-.16,z+5.518)<1.52)continue
  if((Math.abs(x)<10.27&&z>-7.69&&z<7.730)&&!(x<-8.357||z<-5.99&&x<1.93||x>9.65||z>7.339&&x>2.837))continue
  put('bush'+(j%3),x,z,rng()*3,.793+rng()*.75)
 }
 for(let [x,z] of [[-6.614,-.125],[-7.342,-1.068],[-7.849,-1.836],[2.56,-5.675],[5.513,-5.927],[6.68,-4.314],[7.37,-3.69],[-2.14,-4.178],[-2.373,-3.341],[4.518,5.443],[1.984,5.083],[-2.361,-2.64],[.869,-6.912],[1.355,-6.46],[1.985,-6.553],[-6.32,4.927],[9.417,2.54]])put('bush'+Math.floor(rng()*3),x,z,rng(),1.22)
 for(let i=0;i<240;i++){
  let x=rng()*23.1-11.56,z=rng()*14.18-8.876
  if(!clear(x,z,.12)||x>6&&x<9.6&&z>-2.747&&z<2.45&&rng()<.74)continue
  put('flower'+Math.floor(rng()*3.49),x,z,rng()*2-.65,rng()*.61+.727)
 }
 for(let i=0;i<552;i++){
  let x=rng()*25.102-12.5,z=rng()*16.355-9.3
  if(clear(x,z,.072))put('grass',x,z,rng()*5.9,rng()*.705+.646)
 }
 group='远郊果园'
 for(let i=-4;i<6;i++){
  tree(i*2.85+rng(),13.95+rng()*1.7,i%3?'apple':'cherry',1.06+rng()*.47)
  tree(i*3.232+rng(),16.88+rng()*1.5,i%2?'lime':'apple',1.18+rng()*.654)
  tree(i*3.462+rng(),20.9+rng()*1.915,i%3?'apple':'cherry',1.36+rng()*.801)
 }
 tree(-5.769,11.744,'apple',.936);tree(-9.556,11.722,'lime',1.089)
 tree(-2.328,-13.51,'cherry',1.16);tree(-4.875,-14.215,'lime',1.15)
 for(let j=0;j<120;j++){
  const x=rng()*17.25-10,z=rng()*6+7.739
  if(z<12.68&&Math.abs(x-river(z))<width(z)+.46)continue
  put(j%3?'flower'+(j%4):'bush'+(j%3),x,z,rng(),.795+rng()*.627)
 }
 return all
}
export function land(){
 const data=[]
 for(let s of [-1,1]){
  let verts=[],faces=[]
  for(let j=0;j<=336;j++){
   let z=j/6-28,u=Math.max(-12.35,Math.min(12.35,z)),x=river(u)+s*width(u),n=verts.length
   verts.push([x-s*.126,-.382,z],[x,-.109,z],[x+.125*s,0,z],[s*32,0,z])
   if(j)for(let i=n;i<n+3;i++)faces.push(s==1?[i-4,i,i+1,i-3]:[i-4,i-3,i+1,i])
  }
  data.push(['草地',verts,faces,theme.ground])
 }
 data.push(['河水',[[-32,-.201,-28],[-32,-.201,28],[32,-.201,28],[32,-.201,-28]],[[0,1,2,3]],theme.water])
 return data
}

// 每张地图拥有自己的水岸、地标、居民、路网和起始农田。
const shore=z=>7.9+1.25*Math.sin(.54*z+.35)-.077*(z-1)**2
const snowRiver=z=>7.63+Math.sin(.5*z-.2)-.057*z*z
const field=(x,z,columns,rows)=>Array.from({length:columns*rows},(_,i)=>[x+i%columns*1.722,z+Math.floor(i/columns)*1.722])
export const maps={
 meadow:{
  name:'莓莓溪谷',about:'樱花林与木桥',landmark:'mill',ground:'98de68',water:'5cd9ee',road:'fbdb92',roof:'original',
  river:valleyRiver,width:valleyWidth,bridge:[valleyRiver(2.53),2.53,.533,1.104],paths:valleyPaths,
  pets:valleyPets,furniture:props,plots:plots.map(p=>p.slice()),spawn:[5.56,2.54],freeSpawn:[.45,1.76]
 },
 beach:{
  name:'椰椰海湾',about:'沙滩与糖果灯塔',landmark:'beacon',ground:'ffe0a0',water:'42d7e5',road:'fff2ce',roof:'#18bc92',
  river:z=>(shore(z)+26)*.5,width:z=>(26-shore(z))*.5,bridge:null,spawn:[.5,2.23],freeSpawn:[.5,2.23],
  paths:[[[3.54,2.87],[2.14,3.54],[.14,3.45],[-.903,2.115],[-.869,-.678],[.144,-2.665],[2.44,-3.012],[3.65,-3.247]],
   [[-.524,2.77],[-1.755,4.202],[-4.36,4.321],[-7.298,3.83],[-9.13,1.865],[-9.1,-3.8]],
   [[.144,-2.665],[-.911,-5.04],[-3.958,-5.47],[-9.1,-3.8]]],
  pets:[['bunny',-.865,.76,.13,1],['chick',-1.41,3.699,-.48,.94],['chick',-2.18,3.88,.43,.81],['sheep',-7.943,-.24,.64,1.09],['sheep',-8.875,.36,.301,.85],['duck',8.78,5.267,-.74,.94],['duck',9.699,4.34,-.822,.786]],
  plots:field(-6.37,-2.54,3,4),furniture:[['mail',2.038,2.37,-.39],['parasol',-.231,-5.232,.09],['pot',5.48,3.23,0],['bench',-4.153,-4.496,-.07],['well',-8.587,-2.59,.33],['lamp',-1.677,-2.976,0],['palm',-6.742,7.63,0],['shells',6.176,4.784,0],['choco',-6.295,3.678,.07],['choco',-4.735,3.594,.07]]
 },
 snow:{
  name:'雪糖小镇',about:'飘雪松林与冰溪',landmark:'mill',ground:'d1e5fb',water:'80c8f7',road:'f6d5b1',roof:'#7873e2',
  river:snowRiver,width:z=>1.353+.166*Math.cos(z*1.08),bridge:[snowRiver(2.34),2.34,.025,1.04],
  spawn:[-.743,2.047],freeSpawn:[-.743,2.047],
  paths:[[[2.231,-2.34],[1.73,-1.37],[-.712,-1.201],[-.978,1.087],[-.83,4.302],[.328,6.579],[.57,9.11]],
   [[-.943,-.93],[-2.432,-2.968],[-4.871,-3.735],[-6.13,-4.984]],
   [[6.529,2.278],[4.82,2.251],[4.81,4.415],[2.042,4.683],[-.825,4.291],[-4.33,4.411],[-8.78,3.86],[-9.37,-2.55]]],
  pets:[['bunny',-1.004,-.127,-.04,1.039],['chick',-1.445,3.664,.24,1],['chick',-.896,3.476,-.38,.787],['sheep',-7.899,1.637,.62,1.006],['sheep',-8.766,2.313,.447,.82],['duck',7.068,4.22,-.297,.94],['duck',6.457,5.053,-.29,.764]],
  plots:[...field(-5.98,-1.226,3,3),...field(.584,1.297,2,2).slice(0,3)],
  furniture:[['mail',.205,-1.766,.04],['lamp',-.787,-2.497,.04],['candy',-6.848,-2.496,.311],['snowman',3.805,2.822,-.164],['bench',2.711,-.776,-.11],['snowbush',-2.192,-2.384,.12],['well',-8.672,-.872,.25],['lamp',4.764,1.053,0]]
 }
}
export let theme=maps.meadow,river=theme.river,width=theme.width,paths=theme.paths,bridge=theme.bridge,pets=theme.pets,free=false
export function selectMap(key){
 const [id,variant]=key.split('-')
 theme=maps[id]
 free=variant==='free'
 river=theme.river;width=theme.width;paths=free?[]:theme.paths;bridge=theme.bridge
 pets=theme.pets.map(v=>[...v])
 if(free)pets.slice(0,5).forEach((p,i)=>{[p[1],p[2]]=[[-2.94,2.869],[-2.14,3.487],[-1.51,3.696],[-6.71,-.698],[-5.61,-.095]][i]})
}
function resort(){
 const snow=theme===maps.snow,rng=randgen(snow?3719:13875),all=[]
 const put=(k,x,z,a=0,s=1)=>all.push([k,x,0,z,a,s,'特色景观'])
 const above=(x,z,m=.6)=>Math.abs(river(z)-x)>width(z)+m
 if(snow){
  put('bridge',...bridge)
  put('cottage',1.846,-4.021,-.1);put('mill',-5.538,-5.885,.24)
  for(const [x,z,s] of [[-1.544,-5.20,1.28],[-3.253,-6.63,1.09],[5.218,-3.271,1.27],[-7.865,-3.233,1.21],[-9.69,.77,1.104],[-8.642,6.356,1.08],[-3.6,8.047,.993],[4.01,7.94,.772],[10.571,-1.773,1.39],[10.126,5.798,1.061]])put('fir',x,z,rng()*6,s)
  for(let j=0;j<3;j++){put('fence',-6.045+j*1.542,3.157);put('fence',-7.154,-1.29+j*1.542,Math.PI/2)}
  put('snowman',-3.535,-3.613);put('snowman',-6.372,5.054,.22,.84)
  put('candy',4.183,-1.79,-.33,.991);put('candy',-2.61,5.136,.17,.81)
  for(let i=0;i<4;i++)put('fence',-5.47+i*1.54,-7.077)
  for(let i=0;i<3;i++)put('fence',.94+i*1.54,5.541)
 }else{
  put('cottage',4.515,.228,-.491);put('beacon',2.655,-4.038,-.117)
  for(const [x,z,s] of [[-7.064,-4.36,1.192],[-2.464,-5.589,1.077],[.769,-7.078,1.093],[-9.653,2.972,1.206],[-8.988,6.956,1.02],[5.431,-1.67,.882],[3.72,7.037,.704],[-1.85,10.35,1.04]])put('palm',x,z,rng()*6,s)
  put('parasol',-2.686,5.859,.37,1.173);put('parasol',-10.418,-.748,.56,1.031)
  for(let i=0;i<5;i++)put('fence',-7.343,-3.473+i*1.54,Math.PI/2)
  for(let i=0;i<4;i++)put('fence',-7.387+i*1.55,-6.02)
 }
 for(let i=0;i<7;i++)for(let j=-6;j<7;j++){
  const x=2.781*j+rng()*1.36,z=(i<4?-1:1)*((i<4?i: i-4)*2.891+8.78+rng()*1.646)
  if(above(x,z,1.11)&&(z<0||z>11))put(snow?'fir':rng()>.31?'palm':'lime',x,z,rng()*6,1.079+rng()*.596)
 }
 for(let i=0;i<17;i++)for(let s of [-1,1]){
  const x=s*(11.743+rng()*2.19),z=i*1.919-15.465
  if(above(x,z,1.083)&&!(s===1&&z>0&&z<6.3))put(snow?'fir':'palm',x,z,rng()*6,1+rng()*.538)
 }
 for(let i=0;i<315;i++){
  const x=rng()*30.576-15.183,z=rng()*27-12.855
  if(!above(x,z))continue
  if(x> -9.61&&x<10.52&&z> -6.347&&z<6.497)continue
  put(snow?'snowbush':rng()<.754?'bush'+i%3:'shells',x,z,rng()*3,.82+rng()*.778)
 }
 for(let i=0;i<85;i++){
  let x=rng()*23-12,z=rng()*14-7
  if(!above(x,z,.315)||theme.plots.some(([u,v])=>Math.abs(x-u)<.95&&Math.abs(z-v)<.98))continue
  if(Math.hypot(x-theme.spawn[0],z-theme.spawn[1])<1||theme.pets.some(([,u,v])=>Math.hypot(x-u,z-v)<.77))continue
  put(snow?'snowbush':i%3===0?'shells':'flower'+i%4,x,z,rng()*2-.84,rng()*.486+.393)
 }
 return all
}
export function layout(){
 const all=theme===maps.meadow?valleyLayout():resort()
 if(!free)return all
 return all.filter(([k,x,,z])=>k==='bridge'||(!['cottage','mill','beacon','fence','parasol','snowman','candy'].includes(k)&&
  (Math.abs(x)>9.1||z< -6.3||z>7.25||Math.abs(x-river(z))<width(z)+.47)))
}

// 运行时引用仅指向当前地图的可编辑副本，保留预设用于首次游玩。
export function applyLandscape(data){
 pets=data.residents
 bridge=data.crossing
 paths=data.trails
 const offset=data.streamOffset||0
 const base=theme.river
 river=z=>base(z)+offset
}
