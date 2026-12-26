// Public reference data. No real weapon performance is used to tune combat.
const commons = 'https://commons.wikimedia.org/wiki/File:'
const ar = 'https://www.armyrecognition.com/military-products/army/main-battle-tanks/main-battle-tanks/'
export const ground = {
  'chn-tank': {
    name:'ZTZ-99A',series:'99A 式',role:'主战坦克',
    specs:[['车宽','约 3.70 米'],['车顶高度','约 2.35 米'],['乘员','3 人'],['主炮口径','125 毫米']],
    note:'两侧各六个负重轮，分段裙板下沿折起。炮塔前脸呈楔形，后部伸出一对矩形储物箱。',
    source:ar+'type-99a-99-a2-ztz-99a-main-battle-tank-china-11408171',
    photos:[['chn-tank.jpg','Tyg728 / CC BY-SA 4.0',commons+'ZTZ-99A_tank_20170919.jpg']]
  },
  'chn-ifv': {
    name:'ZBD-04A',series:'04A 式',role:'步兵战车',
    specs:[['车长','约 7.52 米'],['车宽','约 3.30 米'],['乘员','3 人'],['载员','7 人']],
    note:'宽大的斜面车首与方正车厢相接。车侧裙板呈波浪形，炮塔后部带有弧形金属储物栏。',
    source:'https://www.mnd.gov.tw/en/File/33992#page=5',
    photos:[['chn-ifv.jpg','Tyg728 / CC BY-SA 4.0',commons+'ZBD-04A_front_left_view_20170919.jpg']]
  },
  'rus-tank': {
    name:'T-90M',series:'突破',role:'主战坦克',
    specs:[['车宽','约 3.78 米'],['车高','约 2.23 米'],['乘员','3 人'],['主炮口径','125 毫米']],
    note:'低矮的多面炮塔前缘搭接成锐角。车尾有外露的格栅，侧面是分层的矩形挂板和锯齿状下裙板。',
    source:ar+'t-90m-model-2017-mbt-main-battle-tank-technical-data-sheet',
    photos:[['rus-tank.jpg','Mil.ru / CC BY 4.0',commons+'T-90M.jpg']]
  },
  'rus-ifv': {
    name:'BMP-3',series:'БМП-3',role:'步兵战车',
    specs:[['战斗全重','约 18.7 吨'],['乘员','3 人'],['标准载员','7 人'],['主炮口径','100 毫米']],
    note:'宽阔的船形车首两角设有带框车灯。圆锥形炮塔较低，车侧的六个大负重轮大部分外露。',
    source:'https://roe.ru/pdfs/pdf_6378.pdf#page=1',
    photos:[['rus-ifv.jpg','Vitaliy Ragulin / CC BY-SA 3.0',commons+'BMP-3_amphibious_infantry_fighting_vehicle.jpg']]
  }
}
