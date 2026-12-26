export const builds=[
 ['金融中心','landmark','每月增加 160 资金'],
 ['工业园区','factory','每月增加 65 物资'],
 ['科研学院','flask-conical','每月增加 24 科研'],
 ['指挥中心','radar','每级提升全军 3% 攻击力']
]
export const techs=[
 ['自动化生产','factory','物资产出提高 30%',280,-1],
 ['数字贸易','chart-no-axes-combined','资金收入提高 25%',380,0],
 ['协同指挥','radio-tower','全军攻击力提高 15%',320,-1],
 ['复合材料','layers','全军攻击力再提高 15%',520,2],
 ['遥感成像','scan-line','卫星扫描收益翻倍',260,-1],
 ['低轨星座','satellite','解锁第三轨道与星座部署',680,4]
]
export const prices={tank:[850,340],ifv:[520,210],heli:[1150,420],jet:[1460,540],ship:[2100,840],sub:[1830,760]}
export const specialties=[
 ['财政统筹','每月资金 +120',120,0,0],
 ['工业建设','每月物资 +45',0,45,0],
 ['学术交流','每月科研 +20',0,0,20],
 ['城市规划','每月资金 +60，物资 +22',60,22,0],
 ['人才培养','每月资金 +60，科研 +10',60,0,10],
 ['工程创新','每月物资 +22，科研 +10',0,22,10]
]
export const specialty=id=>specialties[[...id].reduce((n,c)=>n*31+c.charCodeAt(0),0)%specialties.length]
export const policies=[
 ['均衡发展','维持全部基础产出','landmark',1,1,1],
 ['商业优先','资金 +30%，物资 −20%，科研 −10%','coins',1.3,.8,.9],
 ['工业优先','物资 +40%，资金 −20%，科研 −15%','factory',.8,1.4,.85],
 ['科研优先','科研 +40%，资金 −20%，物资 −15%','flask-conical',.8,.85,1.4]
]
export function start(id='CHN'){
 return {id,month:0,funds:12800,metal:3600,research:620,tech:[],towns:{[id+'-0']:[1,1,1,1]},units:{tank:4,ifv:3,heli:2,jet:1,ship:2,sub:1},treaties:[],claims:[],scanned:-1,deployed:false,wins:0,raids:0,history:[],victory:false}
}
export const date=s=>(2035+Math.floor(s.month/12))+' 年 '+String(s.month%12+1).padStart(2,'0')+' 月'
export const total=a=>Object.values(a).reduce((a,b)=>a+b,0)
export const town=(s,id,i)=>s.towns[id+'-'+i]||[0,0,0,0]
export const owned=(s,id,i)=>id===s.id||s.claims.includes(id+'-'+i)
export const cost=l=>[800+l*490,280+l*150]
export function summary(s){
 const dev=[0,0,0,0]
 Object.values(s.towns).forEach(a=>a.forEach((l,i)=>dev[i]+=l))
 const rev=(base,what)=>Math.round(base*(s.tech.includes(what)?(what===1?1.25:1.3):1))
 const bonus=1+Math.min(.2,.03*dev[3])+.15*(+s.tech.includes(2)+(+s.tech.includes(3)))
 const [,,cap,ind,res]=specialty(s.id)
 const [,,,a,b,c]=policies[s.policy||0]
 const cash=rev((480+160*dev[0]+s.treaties.length*130+90*s.claims.length+cap)*a,1)
 const goods=rev((115+65*dev[1]+40*s.claims.length+ind)*b,0)
 const science=Math.round((62+24*dev[2]+(s.deployed?100:0)+res)*c)
 const strength=Math.round((s.units.tank*105+s.units.ifv*64+s.units.heli*124+(s.units.jet||0)*91+(s.units.ship||0)*66+(s.units.sub||0)*53)*bonus)
 return {cash,goods,science,bonus,strength,dev:total(dev)}
}
export function objectives(s){
 return [['城市发展总等级',summary(s).dev,12],['贸易协定与接管城市',s.treaties.length+s.claims.length,2],['部署低轨卫星星座',Number(s.deployed),1]]
}
export function log(s,text){s.history.unshift([date(s),text]);s.history.length=Math.min(s.history.length,80)}
export function tick(s){
 s.month++
 const b=summary(s)
 s.funds+=b.cash;s.metal+=b.goods;s.research+=b.science
 if(s.month%6===0){
   s.raids++
   const loss=Math.min(s.funds,Math.max(0,1200-b.strength))
   s.funds-=loss
   log(s,loss?'边境冲突造成 '+loss+' 资金损失，扩军可减少损失。':'守备部队击退了边境袭扰。')
 }else if(s.month%4===0){
   s.metal+=300;log(s,'跨区运输抵达，获得 300 物资。')
 }
}
export function difficulty(s,c,i){
 return Math.min(1.6,.8+(i===0?.24:0)+c.cities.length*.008+Math.min(s.month,50)*.005)
}
const names=['沈砚川','阿玛拉','埃德里克','阿维什','林澄','萨米尔','艾琳娜','科菲','维拉']
const family=['洛恩','格雷','维森','罗萨','德林','麦尔','里昂','舒曼','伊萨','温特','诺瓦','荷兰','桑德','塔林','梅森','奥林','莫里','兰茨','艾文','布伦','达尔','维尔']
export function leader(c,idx){
 const byID={CHN:[0,'沈砚川'],JPN:[4,'长谷澪'],KOR:[4,'韩智恩'],PRK:[0,'尹启勋'],USA:[2,'埃利斯·霍尔特'],RUS:[8,'薇拉·奥尔洛娃'],IND:[3,'阿维什·拉奥'],GBR:[8,'蕾娜·布莱尔'],FRA:[8,'克莱尔·杜蒙'],BRA:[6,'卢西亚·席尔瓦'],DEU:[2,'费恩·克劳斯'],CAN:[2,'罗伊·格里芬'],MNG:[0,'巴图·阿朗']}
 if(byID[c.id])return byID[c.id]
 const k='SAU ARE QAT KWT IRQ EGY OMN YEM JOR LBN BHR DZA MAR LBY TUN SYR PSE'.split(' ').includes(c.id)?5:({'亚洲':[0,4,3],'非洲':[1,7],'欧洲':[8,2],'南美洲':[6,2],'大洋洲':[6,7,8],'北美洲':[2,6,1]})[c.region]?.[idx%(({'亚洲':3,'北美洲':3,'大洋洲':3})[c.region]||2)]??2
 const tails=['安','亚','恩','科','夫','纳','尔','森','克']
 return [k,names[k]+'·'+family[idx%22]+tails[Math.floor(idx/22)]]
}
