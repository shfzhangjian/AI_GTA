// Catalog metadata only. The RTS does not use these dimensions as gameplay values.
const wiki = 'https://commons.wikimedia.org/wiki/File:'
export const air = {
  'chn-jet': {
    name: '歼-20', series: 'J-20', role: '隐身战斗机',
    specs: [['机长', '约 21.2 米'], ['翼展', '约 13.0 米'], ['机高', '约 4.7 米'], ['乘员', '1 人']],
    note: '前翼紧邻座舱后方，主翼向后展开成三角形。两片尾翼外倾，尾部装有两个圆形喷口。单座型尺寸为公开估计值。',
    source: 'https://planesizes.com/aircraft/chengdu-j-20/',
    photos: [['Air_J20.jpg', 'Alert5 · CC BY-SA 4.0', wiki + 'J-20_at_Airshow_China_2016.jpg']]
  },
  'usa-jet': {
    name: 'F-22A', series: 'Raptor', role: '隐身战斗机',
    specs: [['机长', '18.9 米'], ['翼展', '13.6 米'], ['机高', '5.1 米'], ['乘员', '1 人']],
    note: '座舱盖呈金褐色，主翼轮廓接近菱形。两片外倾垂尾之间是并排的扁平喷口，翼面边缘有浅色条带。',
    source: 'https://www.jble.af.mil/Portals/46/F-22%20Fact%20Sheet.pdf#page=3',
    photos: [['Air_F22.jpg', 'U.S. Air Force · Public Domain', wiki + 'F22_Training.jpg']]
  },
  'rus-jet': {
    name: '苏-57', series: 'Su-57', role: '多用途战斗机',
    specs: [['机长', '20.1 米'], ['翼展', '14.1 米'], ['机高', '4.6 米'], ['乘员', '1 人']],
    note: '宽扁机身下方有两个相距较远的发动机舱，向后收束成圆形喷口。涂装参考航展原型机的蓝灰色块。',
    source: 'https://en.wikipedia.org/wiki/Sukhoi_Su-57#Specifications_(Su-57)',
    photos: [['Air_Su57.jpg', 'President of Russia · CC BY 4.0', wiki + 'Su-57_052_and_Su-57_051_in_MAKS_2019.jpg']]
  },
  'chn-heli': {
    name: '直-10', series: 'Z-10', role: '武装直升机',
    specs: [['机长', '约 14.15 米'], ['旋翼直径', '约 13 米'], ['机高', '约 3.85 米'], ['乘员', '2 人']],
    note: '串列座舱前低后高，两侧发动机短舱突出。五叶主旋翼搭配尾桨，机身采用深绿与棕色迷彩。尺寸取公开资料估值。',
    source: 'https://armedforces.eu/air_forces/helicopter/CAIC_Z-10',
    photos: [['Air_Z10.jpg', '乘号同学 · CC0 1.0', wiki + 'Z-10_at_ZhuHai_Air_Show_2018.jpg']]
  },
  'rus-heli': {
    name: 'Ka-52', series: 'Alligator', role: '武装直升机',
    specs: [['全长', '16.00 米'], ['旋翼直径', '14.50 米'], ['机高', '4.95 米'], ['乘员', '2 人']],
    note: '两名乘员并排就座，机头宽圆。上下两副三叶旋翼同轴反转，机尾只有垂直尾翼和水平稳定面。',
    source: 'https://www.flugzeuginfo.net/acdata_php/acdata_ka52_en.php',
    photos: [['Air_Ka52.jpg', 'Fedor Leukhin · CC BY-SA 2.0', wiki + 'Russian_Air_Force_Kamov_Ka-52_(19443796929).jpg']]
  }
}
