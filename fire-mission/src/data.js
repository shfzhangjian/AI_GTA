export const battles = [
  ['诺曼底战役','1944.06','法国','green','篱墙之间','狭窄农道穿过树篱和村庄。掩护先头部队穿过路口。',[1,0,2],0],
  ['阿登战役','1944.12','比利时','winter','林中雪线','积雪覆盖林间道路。先为车队拉起烟幕，再支援前哨。',[3,1,0],0],
  ['长津湖战役','1950.11','朝鲜半岛','winter','冰雪长津湖','中国人民志愿军第九兵团视角。你是志愿军迫击炮班班长，在严寒中支援前沿连队、接应担架队，阻滞美军车队。',[0,3,1],0],
  ['溪山战役','1968.01','越南','green','雾中据点','围困中的据点不断传来呼叫。支援前哨并掩护补给车。',[0,2,1,3],0],
  ['东经 73 线之战','1991.02','伊拉克','desert','沙海车辙','沙尘笼罩开阔地带。注意多处装甲集群与敌方炮火。',[2,0,1],0],
  ['摩苏尔战役','2016.10','伊拉克','desert','城郊回声','城郊道路被废墟隔断。掩护车队，留意空中的侦察威胁。',[3,2,0,1],1],
  ['巴赫穆特战役','2023.05','乌克兰','green','灰烬之境','村庄在炮火中损毁。支援被压制的小队，掩护伤员撤离。',[0,3,1,2],1]
].map(([name,date,place,biome,title,intro,order,drone],id)=>({name,date,place,biome,title,intro,order,drone,id}))
export const tasks=[
  {x:12,z:-18,call:'猎鹰 01',name:'压制装甲目标',line:'村口发现敌方装甲车，我们被压制了！请求立即炮火支援！',hint:'摧毁标记的装甲车',tag:'A',armor:1},
  {x:-32,z:-7,call:'灰狼 02',name:'阻断增援',line:'西侧路口有敌军车队集结，请对标记区域实施覆盖！',hint:'摧毁两辆增援车',tag:'B',armor:2},
  {x:40,z:-36,call:'山猫 03',name:'清除装甲集群',line:'敌军坦克正在逼近，集中火力，守住这条路！',hint:'摧毁全部三辆战车',tag:'C',armor:3},
  {x:0,z:-51,call:'白桦 04',name:'烟幕掩护',line:'伤员需要撤离！请在标记处投放烟幕，掩护运输车通过！',hint:'在目标区投放烟幕弹',tag:'D',armor:0}
]
export const weapons=[
  {id:'howitzer',name:'榴弹炮',model:'M198',caliber:'155 mm',stock:18,power:144,radius:9,delay:.63,exposure:15,fly:3.7},
  {id:'mortar',name:'迫击炮',model:'M252',caliber:'81 mm',stock:28,power:84,radius:6,delay:.45,exposure:9,fly:3.2},
  {id:'rocket',name:'火箭炮',model:'BM-21',caliber:'122 mm',stock:24,power:112,radius:10,delay:.22,exposure:12,fly:3.0}
]
export function getTask(battle,step){
  const i=battle.order[step]
  if(battle.id!==2)return tasks[i]
  return {...tasks[i], ...({
    0:{call:'志愿军一连',name:'接应前沿分队',line:'迫击炮班，我是一连！美军装甲车封住山口，请支援我们接应前沿的同志！',hint:'压制山口的美军装甲车'},
    3:{call:'志愿军卫生队',name:'掩护担架队',line:'担架队要过公路了，同志们，快用烟幕掩护伤员！',hint:'用烟幕掩护担架队通过'},
    1:{call:'志愿军三连',name:'阻滞车队',line:'这里是三连，西侧公路上发现美军车队！请支援我们守住山口！',hint:'阻滞两辆美军运输车'}
  })[i]}
}
export const clamp=(n,l,h)=>Math.min(h,Math.max(l,n))
export function sector(x,z){return String.fromCharCode(65+clamp(Math.floor((x+100)/20),0,9))+'-'+(clamp(Math.floor((z+90)/20),0,8)+1)}
export function clock(t){return [Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':')}
