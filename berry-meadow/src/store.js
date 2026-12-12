import {plots,props,starters,maps,selectMap,layout,applyLandscape,pets,bridge,paths} from './layout.mjs'
const key='strawberry.meadow.save.1'
export const seeds={
 strawberry:['草莓',26,9,27],carrot:['胡萝卜',14,0,12],pumpkin:['小南瓜',38,15,38],
 cabbage:['卷心菜',20,5,20],daisy:['向日葵',31,11,30],blueberry:['蓝莓',34,10,46,'math']
}
export const decor={
 fence:['白色栅栏',18,.69],bush0:['青草丛',15,.48],grass:['小草',1,.103],
 flower0:['白雏菊',5,.201],flower1:['金盏花',5,.201],flower2:['粉星花',5,.201],flower3:['紫罗兰',5,.201],
 bunny:['莓莓兔',0,.402],chick:['柠檬小鸡',0,.318],duck:['糯米小鸭',0,.332],sheep:['棉花小羊',0,.521],
 bridge:['木桥',0,1.64],
 pot:['花花盆栽',36,.45],choco:['爱心篱笆',28,.69],bench:['蜜桃长椅',85,.773],lamp:['草莓路灯',66,.341],well:['许愿井',145,.832],
 apple:['苹果树',98,1.076],cherry:['樱花树',10,1.179,'gem'],arch:['玫瑰拱门',85,.952,'english'],
 mail:['小信箱',75,.38],lime:['青柠树',54,1.08],bush1:['绣球花丛',29,.53],bush2:['茉莉花丛',29,.53],
 soil:['菜地',0,.846],cottage:['草莓小屋',0,2.23],mill:['旋转风车',0,1.51],beacon:['糖果灯塔',0,1.29],
 palm:['椰子树',52,.81],parasol:['太阳伞',64,.957],shells:['海星贝壳',20,.421],
 fir:['雪松',62,1.007],snowman:['雪人',55,.52],candy:['糖果棒',40,.407],snowbush:['冬青',21,.524]
}
export const friends={bunny:'莓莓兔',chick:'柠檬小鸡',sheep:'棉花小羊',duck:'糯米小鸭'}
export const tasks=[
 ['harvest','收获 3 块菜地',3,50,1],['plant','播下 3 份种子',3,55,1],['water','给作物浇水 3 次',3,65,2],
 ['pet','摸摸两只小动物',2,40,1],['build','为农场添一件新装饰',1,55,2],['race','完成一次游乐园挑战',1,66,3],
 ['quiz','累计答对 5 道英数题',5,75,4],['order','完成 2 份订单',2,120,4],['harvest','累计收获 30 块菜地',30,150,6],
 ['plant','累计播种 60 次',60,200,8],['build','购入 8 件装饰',8,260,9],['quiz','累计答对 50 道题',50,300,10],['catch','钓到 3 条鱼',3,60,2],['species','发现 9 种鱼',9,180,8]
]
export const orders=[['strawberry',2,'草莓果酱'],['carrot',3,'兔兔便当'],['pumpkin',2,'南瓜浓汤'],['daisy',2,'阳光花束'],['cabbage',3,'卷心菜沙拉']]
export let persistent=true
const defaults={
 fish:{},current:'meadow',homesteads:{},position:null,name:'莓莓小农场',roof:'original',fed:{},coins:360,gems:12,xp:0,bag:{},counts:{},claimed:[],unlocks:{},orders:0,grade:4,stats:{},pats:{},music:false,sound:true,
 fields:starters.map((kind,i)=>kind?{kind,planted:0,ready:0,wet:false}:null),layout:plots.map(p=>[...p]),furniture:props,storage:{},records:{}
}
let raw={}
try {raw=JSON.parse(localStorage.getItem(key)||'{}')}catch{persistent=false}
export const S={...defaults,...raw}
export const gardenKeys=['fields','layout','furniture','storage','scenery','stock','residents','crossing','trails','streamOffset']
const localKeys=['name','roof','position',...gardenKeys]
export function loadGarden(){
 selectMap(S.current)
 S.scenery??=layout().filter(([k])=>k!=='bridge').map(([k,x,y,z,a,s])=>[k,x,z,a,s])
 if(S.crossing===undefined)S.crossing=bridge?.slice()||null
 S.trails??=paths.map(p=>p.map(v=>v.slice()))
 S.residents??=pets.map(p=>p.slice())
 // Early empty plots placed a sheep just inside the western river bank.
 const lamb=S.residents[4]
 if(S.current.endsWith('-free')&&lamb?.[1]===-7.433&&lamb[2]===-.145){lamb[1]=-5.61;lamb[2]=-.095}
 S.stock??={}
 S.streamOffset??=0
 applyLandscape(S)
 plots.splice(0,plots.length,...S.layout)
}
loadGarden()
export function switchMap(key){
 if(key===S.current)return
 S.layout=plots.map(p=>p.slice())
 S.homesteads[S.current]=Object.fromEntries(localKeys.map(k=>[k,S[k]]))
 const [id,variant]=key.split('-'),m=maps[id]
 const free=variant==='free'
 const start={
  name:free?'我的小花园':m.name,roof:m.roof,position:null,
  fields:free?[]:starters.map(kind=>kind?{kind,planted:0,ready:0,wet:false}:null),
  layout:free?[]:m.plots.map(p=>p.slice()),furniture:free?[]:m.furniture.map(p=>p.slice()),
  storage:free?{soil:12,cottage:1,[m.landmark]:1,pot:2,bench:1,choco:6,lamp:2,mail:1,well:1,
   ...(id==='beach'?{palm:4,shells:4,parasol:2}:id==='snow'?{fir:4,candy:3,snowman:2}:{cherry:2,apple:2})}:{}
 }
 for(const k of localKeys)delete S[k]
 Object.assign(S,S.homesteads[key]||start)
 delete S.homesteads[key]
 S.current=key
 loadGarden()
 save()
}
// The visit only swaps render data. The original home always owns the save slot.
const sharedKeys=['current','name','roof','fed',...gardenKeys.filter(k=>!['storage','stock'].includes(k))]
let realHome=null,changed=()=>{}
export const watching=()=>!!realHome
export const onSaved=fn=>{changed=fn}
export function snapshot(){
 return Object.fromEntries(sharedKeys.map(k=>[k,k==='layout'?plots:S[k]]))
}
export function displayIsland(scene,position=null){
 if(scene){
  if(!realHome)realHome=JSON.parse(JSON.stringify({...snapshot(),position:S.position}))
  Object.assign(S,scene,{position})
 }else{
  if(!realHome)return
  Object.assign(S,realHome)
  realHome=null
 }
 loadGarden()
}
export function save(){
 S.layout=plots
 try{localStorage.setItem(key,JSON.stringify(realHome?{...S,...realHome}:S));if(!realHome)changed()}catch{persistent=false}
}
export function count(k,n=1){S.counts[k]=(S.counts[k]||0)+n}
export const level=()=>Math.floor(S.xp/100)+1
export const stage=f=>Date.now()>=f.ready?2:Date.now()>f.planted+(f.ready-f.planted)*.42?1:0
export const readyTask=i=>(S.counts[tasks[i][0]]||0)>=tasks[i][2]&&!S.claimed.includes(i)
export const currentOrder=()=>orders[S.orders%orders.length]
export const valueOrder=()=>{let [k,n]=currentOrder();return n*seeds[k][3]+35}
