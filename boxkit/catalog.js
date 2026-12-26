export const toyNames=['铃铛小猫','草莓兔兔','竹叶熊猫','星际小宝','绒绒小羊','奶糖小狗','蛋壳小鸡','桃桃小猪','小飞机','履带坦克','小汽车']
export const colorsByToy=[0,4,1,0,2,0,0,3,0,2,3]
export const stocksByToy=[0,1,2,3,0,0,3,1,0,0,0]
export const sample=id=>({id,stock:stocksByToy[id],color:colorsByToy[id],smile:false,stickers:[]})
