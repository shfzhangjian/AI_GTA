// Public reference data only. The simulation has its own balance and distance scale.
const handbook = 'https://asc.army.mil/docs/wsh2/2003-wsh.pdf'
export const arsenal = {
  tank: {
    name: 'M1A2', series: 'Abrams', role: '主战坦克',
    specs: [['全长', '9.77 米'], ['车宽', '3.66 米'], ['乘员', '4 人'], ['主炮口径', '120 毫米']],
    note: '低矮的车体两侧各有七个负重轮，楔形炮塔后方装有外置储物架。',
    photo: 'https://www.dvidshub.net/image/9405274/m1a2-abrams-tank',
    source: handbook + '#page=219',
    credit: 'Jerron Bruce / U.S. Army',
  },
  ifv: {
    name: 'M2A3', series: 'Bradley', role: '步兵战车',
    specs: [['车长', '6.55 米'], ['车高', '3.60 米'], ['乘员', '3 人'], ['机炮口径', '25 毫米']],
    note: '高车厢向前收成斜面。炮塔一侧有双筒挂架，前灯分列两翼。',
    photo: 'https://www.dvidshub.net/image/7809104/army-day-2023',
    source: handbook + '#page=225',
    credit: 'Rhema Eggleston / U.S. Army',
  },
  heli: {
    name: 'AH-64E', series: 'Apache', role: '武装直升机',
    specs: [['机长', '14.7 米'], ['机高', '4.7 米'], ['乘员', '2 人'], ['旋翼直径', '14.6 米']],
    note: '两名乘员前后错层而坐。四叶旋翼上方是扁圆形雷达罩，尾梁细长。',
    photo: 'https://www.dvidshub.net/image/7484131/apache-guardian',
    source: 'https://www.boeing.com/defense/military-rotorcraft/ah-64-apache',
    credit: 'Andy Thaggard / U.S. Army',
  },
}
