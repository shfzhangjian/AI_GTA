// Geography inspires the scenery. Each roster, spawn and mission is fictional.
export const chapters=[
  ['经典',[0,7,8,1,2,3,4,6,5]],
  ['岛屿与海岸',[10,11,14,12,13,15,16,21]],
  ['城市与机场',[9,18,19,22]],
  ['烬湾战事',[17,20]]
]
export const scenes={
  9:['棱港新城','城市攻坚','穿过商业街与工业区，步兵可进驻沿街楼房。'],
  10:['双帆水道','海岛登陆','舰队在外海集结，三批登陆舰将在舰炮与空中支援下抢滩。选中登陆舰，点「登陆兵视角」随队上岸。'],
  11:['长岬海峡','海岛登陆','远程火箭从大陆出发，蓝方装甲部队随舰渡海。红方依托战壕与碉堡守卫港口。'],
  12:['环星浅礁','海岛攻防','环礁与沙洲星罗棋布。双方从不同小岛出发，在战区图点「登陆队」可切换到滩头。'],
  13:['苍羽列岛','海岛攻防','山脊自海面隆起。指挥驱逐舰迎战，为后续登陆舰护航。'],
  14:['流光群岛','海岛登陆','舰队掩护三批登陆队接近长岛，守岛援军将陆续赶来。可从甲板跟随步兵进入滩头。'],
  15:['翡翠海岸','海岸防守','林木覆盖的海岸遍布海湾。蓝方守卫战壕和碉堡，阻击红方登陆舰队，等待岛内援军。'],
  16:['双月群岛','海岛攻防','双方主岛分处大洋两端，舰队已在海上接触。可从战区图转到对岸的登陆舰。'],
  17:['烬湾海战','舰队交锋','苍穹远征舰队与赤曜海防舰队在沙岩岛外海交锋。接管舰桥，或在战区图上选择登陆队。'],
  18:['林荫大道','城市攻坚','钟楼与板式住宅围绕宽阔的林荫主街，步兵可从两翼街巷穿行。'],
  19:['旧城广场','城市攻坚','穿过坡屋顶街区，在喷泉广场迎战，注意街角的掩体。'],
  20:['烬湾空袭','空袭与拦截','苍穹机群接近赤曜基地，守军战机升空迎击。可以切换到座舱驾驶，或指挥地面防空部队。'],
  22:['北风机场','机场守塔','守住货运枢纽，拦截空降与直升机增援，抵御六波进攻。'],
  21:['断潮群岛','四岛战役','抢占四处滩头后，沿长浦商店街攻占市内指挥中心。步兵按 E 驻楼，注意炮击坍塌。红方调集装甲部队反击，坚守 24 分钟或摧毁蓝方指挥中心。']
}
export function sides(id){
  if(id===21)return ['联合舰队','列岛守备军']
  return id===17?['苍穹远征舰队','赤曜海防舰队']:id===20?['苍穹航空队','赤曜防空部队']:['蓝方','红方']
}
export function firstUnit(scenario,own,team){
  const {type,focus}=scenario
  const kind=({quartet:team?'bomber':'destroyer',landing:team?'scout':'landing',defend:team?'landing':'scout',
    city:'tank',islands:'destroyer',air:team?'fighter':'bomber'})[type]
  const distance=e=>Math.hypot(e.x-focus.x,e.z-focus.z)
  const options=own.filter(e=>e.kind===kind&&!e.deck)
  if(kind==='landing'){
    const lead=options.find(e=>e.assault===1)
    if(lead)return lead
  }
  return options.sort((a,b)=>distance(a)-distance(b))[0]
}
