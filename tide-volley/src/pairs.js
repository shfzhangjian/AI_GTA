import {heroes,shieldMove,rescueMove} from './roster.js'

// One attack has two favorable matchups, one at the net and one in the sand.
// Columns are the four defensive specialists, rows the four attack families.
export const schools={surge:'潮涌',eclipse:'月弧',volt:'雷击',dusk:'星旋'}
export const guards=['aegis','frost','zephyr','bloom']
const chart={
 surge:  [-1, 1, 1,-1],
 eclipse:[ 1,-1,-1, 1],
 volt:   [-1, 1,-1, 1],
 dusk:   [ 1,-1, 1,-1]
}
export function matchup(attack,guard){
 return chart[attack]?.[guards.indexOf(guard)]??0
}
export function beats(a){
 const defense=shieldMove(a)||rescueMove(a)
 return heroes.filter(h=>defense?matchup(h.skill,a)<0:matchup(a,h.skill)>0)
}
export function matchupText(c){
 const h=heroes.find(h=>h.skill===c.guard)
 return c.edge>0?schools[c.school]+' 克制 '+h.name:h.name+' 克制 '+schools[c.school]
}
export const styles=['高举强扣','左翼横切','右翼回勾','后仰拉弓','快传下压','展翼分边','转肩剪步']
// For every athlete all seven approaches are available, one per partner.
// Pair, name, family, set duration, distance from center, aim X, depth,
// signed lateral spin, drive time. All lengths are metres and times seconds.
const sheets=[
 [
  ['02','碧海风翼','surge',1.31,1.46,-.86,5.85,.32,.273],
  ['13','日月同辉','eclipse',1.37,1.77,2.92,5.20,-1.23,.387],
  ['46','春雷绽放','volt',1.30,1.24,1.06,6.62,-.17,.292],
  ['57','冰河流星','dusk',1.42,1.66,-3.13,4.38,1.41,.414]
 ],[
  ['01','沸海赤刃','surge',1.27,1.34,-2.75,5.77,-.26,.319],
  ['23','风月流影','eclipse',1.32,1.58,-3.32,4.79,1.34,.403],
  ['45','雷裂冰川','volt',1.23,1.82,-2.07,6.28,.12,.307],
  ['67','落英逐星','dusk',1.35,1.42,-3.41,3.65,1.19,.391]
 ],[
  ['03','潮生弯月','eclipse',1.34,1.58,3.14,5.34,-1.46,.403],
  ['12','焰羽回锋','surge',1.29,1.41,2.71,5.01,.33,.314],
  ['47','星火惊雷','volt',1.25,1.36,2.37,6.74,-.15,.321],
  ['56','雪樱折光','dusk',1.36,1.62,3.29,3.48,-1.16,.389]
 ],[
  ['04','雷潮贯日','volt',1.33,1.25,-1.07,7.27,.18,.309],
  ['15','冰火长弓','surge',1.36,1.73,1.52,6.98,-.38,.345],
  ['26','飞花穿云','dusk',1.40,1.92,2.98,6.12,-1.33,.405],
  ['37','星月追光','eclipse',1.43,1.54,-3.24,6.41,1.52,.435]
 ],[
  ['05','碎冰涌浪','surge',1.19,1.28,-1.35,4.39,.38,.268],
  ['14','烈阳奔雷','volt',1.16,1.05,1.81,5.42,.08,.252],
  ['27','流砂疾羽','dusk',1.21,1.41,-2.67,3.28,.94,.348],
  ['36','樱月瞬切','eclipse',1.23,1.25,2.81,4.18,-1.03,.362]
 ],[
  ['06','花海回澜','surge',1.36,2.04,2.87,5.61,-.47,.328],
  ['17','金乌坠海','dusk',1.33,1.81,-3.25,4.04,1.32,.378],
  ['24','疾风掣电','volt',1.26,1.89,-2.68,6.01,.14,.302],
  ['35','冰轮展翼','eclipse',1.41,2.16,3.41,5.18,-1.67,.414]
 ],[
  ['07','金沙漩涡','dusk',1.29,1.55,3.23,3.83,-1.52,.391],
  ['16','绯焰双旋','surge',1.32,1.86,-1.98,5.63,.64,.314],
  ['25','霜风剪影','eclipse',1.38,1.92,-3.09,5.13,1.59,.405],
  ['34','雷月弧光','volt',1.25,1.63,1.35,6.53,-.69,.30]
 ]
]
export const combos=sheets.flatMap((sheet,style)=>sheet.map(([pair,name,school,period,wing,x,z,bend,flight],i)=>
 Object.freeze({id:style*4+i,pair,name,style,school,period,wing,x,z,bend,flight})))
const lookup=new Map(combos.map(o=>[o.pair,o]))
export function pairing(a,b){
 return lookup.get(''+Math.min(a,b)+Math.max(a,b))
}
