const factory={power:1,grip:1,braking:1,steer:1,drag:1,downforce:1,handGrip:.33,width:1,length:1,wheelbase:2.69,wheelRadius:.349,electric:false,rollScale:1,wetGrip:.76}
export const fleet=[
 {id:'coast',name:'极岸 GT',type:'均衡型 GT',color:'#ffbe02',description:'动力和抓地均衡，适合熟悉比赛路线。'},
 {id:'apex',name:'逐风 R',type:'轻量赛道版',color:'#25c6da',description:'短轴距搭配敏捷转向，适合连续弯。',width:1.035,length:.95,wheelbase:2.55,roof:.83,roofShift:.11,power:.94,grip:1.07,steer:1.13,braking:1.07,drag:.94},
 {id:'vortex',name:'雷暴 V8',type:'大马力旗舰',color:'#ff7049',description:'出弯有更强的加速，入弯时需要更早刹车。',width:1.05,length:1.055,wheelbase:2.84,roof:.93,roofShift:.22,power:1.19,grip:.94,steer:.93,braking:.94,drag:1.06},
 {id:'slide',name:'夜行 RS',type:'漂移调校版',color:'#c297ff',description:'转向灵敏，手刹介入时更容易摆动车尾。',width:.95,length:.97,wheelbase:2.61,roof:1.16,roofShift:-.16,power:1.04,grip:.98,steer:1.09,handGrip:.23},
 {id:'su7-ultra',name:'小米 SU7 Ultra',type:'纯电性能轿车',color:'#f0e826',plate:'SU7 ULTRA',
  description:'电机出弯响应最快，前铲与固定尾翼让高速弯更稳。',electric:true,width:1.04,length:1.12,wheelbase:3.01,wheelRadius:.377,power:1.32,grip:1.08,braking:1.17,steer:.96,drag:.95,downforce:1.24},
 {id:'yu7-max',name:'小米 YU7 Max',type:'纯电轿跑 SUV',color:'#156e51',plate:'YU7 MAX',
  description:'车身高、入弯动作更缓，油门容易掌控，适合用平顺走线守住速度。',electric:true,width:1.065,length:1.10,wheelbase:2.98,wheelRadius:.410,power:1.08,grip:1.03,braking:.94,steer:.87,drag:1.08,downforce:.92,rollScale:1.32},
 {id:'001-fr',name:'极氪 001 FR',type:'纯电性能猎装',color:'#f3f5f6',plate:'001 FR',
  description:'制动更强，转向响应直接，适合连续重刹的街道赛。',electric:true,width:1.065,length:1.115,wheelbase:3,wheelRadius:.388,power:1.23,grip:1.11,braking:1.24,steer:1.05,drag:1.02,downforce:1.15,rollScale:1.1}
]
export const carById=id=>fleet.find(car=>car.id===id)??fleet[0]
export const paintColors=[
 ['#ffbe02','赛道黄'],['#ff7049','熔岩橙'],['#25c6da','冰川蓝'],['#c297ff','暮紫'],['#f3f5f6','珍珠白'],['#495664','石墨灰'],['#f0e826','闪电黄'],['#156e51','宝石绿']
]
export const parts={
 engine:{label:'引擎',choices:[
  ['stock','原厂','标定动力，出弯油门容易控制。'],
  ['sport','运动','动力提升 12%。',{power:1.12}],
  ['race','竞赛','动力提升 24%。',{power:1.24}]
 ]},
 tyres:{label:'轮胎',choices:[
  ['stock','公路','均衡抓地，适合日常驾驶。'],
  ['slick','热熔','干地抓地提升 13%，高速过弯更稳，遇积水时抓地下降明显。',{grip:1.13,wetGrip:.78}],
  ['drift','漂移','抓地降低 8%，手刹时更容易滑动。',{grip:.92,handGrip:.7}],
  ['wet','雨胎','湿地抓地更强，干地抓地略低。',{grip:.94,wetGrip:1.29}]
 ]},
 brakes:{label:'刹车',choices:[
  ['stock','原厂','原厂制动，保留稳定的入弯节奏。'],
  ['sport','运动','制动力提升 12%，受轮胎抓地限制。',{braking:1.12}],
  ['race','碳陶','制动力提升 24%，受轮胎抓地限制。',{braking:1.24}]
 ]},
 wing:{label:'尾翼',choices:[
  ['stock','原厂','标准的高速下压力与阻力。'],
  ['lip','小鸭尾','减小高速阻力和下压力。',{drag:.94,downforce:.88}],
  ['gt','高置 GT','高速过弯更稳，直线阻力增加。',{drag:1.10,downforce:1.37}]
 ]},
 wheels:{label:'轮毂',choices:[
  ['stock','原厂','深灰多辐，抛光外圈。'],
  ['bronze','锻造铜','青铜色六辐轮毂。'],
  ['black','哑光黑','哑黑色五辐轮毂。']
 ]}
}
export function normalizeBuild(model,stored={}){
 const build={paint:paintColors.some(([value])=>value===stored?.paint)?stored.paint:model.color}
 for(const [key,part] of Object.entries(parts)){
  build[key]=part.choices.find(([value])=>value===stored?.[key])?.[0]??'stock'
 }
 return build
}
export function carSpec(model=fleet[0],build={}){
 const spec={...factory}
 for(const key of Object.keys(spec))spec[key]=model[key]??spec[key]
 for(const [key,part] of Object.entries(parts)){
  const bonuses=part.choices.find(([value])=>value===build[key])?.[3]
  for(const [stat,multiplier] of Object.entries(bonuses??{}))spec[stat]*=multiplier
 }
 return spec
}
