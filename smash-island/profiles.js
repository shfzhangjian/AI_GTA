// Lengths use court units. Cadence and swing timing are dimensionless.
export const profiles=[
 {name:'阿焰',animal:'赤狐',role:'爆发型',fur:'#ff8127',color:'#175cec',accent:'#ff622b',
  passive:'重击蓄力更快，适合抢攻。',move:'沉肩蓄力，蹬地转髋挥拍。',skill:'烈焰穿场',effect:'压低弧线直击空当，落地后再次加速。',notes:[294,440,588,880],
  leg:.477,arm:.489,hip:.209,shoulder:.358,neck:.817,waist:.843,width:.46,racket:1,serve:3.38,high:2.68,reach:1.82,
  pace:8.7,assist:0,agility:79,cadence:1,power:1.07,charge:.33,cool:2,step:1,
  shot:{speed:1.55,depth:5.42,loft:1.04,rebound:1.32,up:5.42,spin:0,trail:['#ff4622','#ffdc29']}},
 {name:'米露',animal:'雪兔',role:'敏捷型',fur:'#fff8ed',color:'#ea306a',accent:'#ff479a',
  passive:'冲刺恢复快，急停后更容易发力。',move:'小碎步轻跳，空中侧身兜拍。',skill:'弦月回旋',effect:'先向反侧绕行，落地后向边线急拐。',notes:[523,784,988,1568],
  leg:.43,arm:.462,hip:.181,shoulder:.316,neck:.756,waist:.765,width:.395,racket:.968,serve:3.21,high:2.56,reach:1.75,
  pace:10.8,assist:.43,agility:106,cadence:1.2,power:.975,charge:.42,cool:1.26,step:1.22,
  shot:{speed:1.26,depth:5.04,loft:2.1,rebound:.94,up:6.8,spin:2.94,trail:['#ff3295','#fff1fc']}},
 {name:'竹丸',animal:'熊猫',role:'防守型',fur:'#fff9ec',color:'#008267',accent:'#06ad86',
  passive:'加长球拍，左右两侧都能多够一步。',move:'宽站低重心，双手稳拍卸力。',skill:'竹影短切',effect:'削出低弹短球，迫使对手离开底线。',notes:[196,247,294,392],
  leg:.45,arm:.536,hip:.268,shoulder:.439,neck:.859,waist:.755,width:.576,racket:1.18,serve:3.34,high:2.75,reach:2.19,
  pace:7.54,assist:-.32,agility:65,cadence:.89,power:1.025,charge:.47,cool:2.16,step:.73,
  shot:{speed:1.07,depth:4.01,loft:1.13,rebound:.62,up:5.1,spin:0,trail:['#10e698','#e3ff68']}},
 {name:'星遥',animal:'长颈鹿',role:'高点型',fur:'#ffc349',color:'#743fc9',accent:'#9160ff',
  passive:'臂展和拦截高度出众，适合上网。',move:'长步跨越，高举拍头向上挑击。',skill:'星落天际',effect:'越过网前对手，陡落到底线并高弹。',notes:[392,659,988,1318],
  leg:.564,arm:.573,hip:.196,shoulder:.337,neck:1.18,waist:.973,width:.452,racket:1.04,serve:3.72,high:3.25,reach:2.04,
  pace:8.35,assist:-.1,agility:71,cadence:.86,power:1,charge:.42,cool:2.07,step:1.08,
  shot:{speed:1.02,depth:7.14,loft:5.36,rebound:1.18,up:9.32,spin:0,trail:['#b975ff','#83ebff']}}
]
export function pathX(b,u){
 return b.sx+(b.tx-b.sx)*u+4*(b.wind||0)*u*(1-u)-(b.spin||0)*Math.sign(b.tx)*Math.sin(Math.PI*u)
}
