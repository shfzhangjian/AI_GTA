// One world-space grid interval is 1.25 m. A standing 1.4-unit infantryman is 1.75 m.
// Navigation, shooting and rendering all stay in world space until formatting.
export const METRES=1.25
export const DECK_LANE=-9.6
export const metric=x=>Math.round(x*METRES)
export const measure=x=>Math.round(x*METRES*10)/10
export const oceanMap=id=>[1,4,6,7,8,20,21].includes(id)||(id>=10&&id<=17)
export const major=e=>e?.naval&&e.kind!=='boat'&&e.kind!=='usv'
export const deckShip=(a,u)=>u?.kind==='carrier'?u:a.own.find(s=>s.id===u?.carrier&&s.kind==='carrier')
export const quickShips=[['carrier','K','航母'],['destroyer','Y','驱逐舰'],['submarine','I','潜艇'],['landing','N','登陆舰']]
export function deckText(a,e){
 if(e?.kind==='carrier'){
    const u=a.own.find(f=>f.carrier===e.id&&f.deck)
    if(!u)return '召回战机'
    e=u
 }
 return ({parked:'弹射起飞',landing:'进场中',takeoff:'起飞中'})[e?.deck]||'返航着舰'
}
export const shipPower=(u,time=0)=>u?.loadingUntil>time?'登船中':u?.assault&&u.cargo&&!u.canLand?
  (!u.autoLand?'恢复航行':u.depart>time?'提前出发':'自动靠岸'):u?.kind==='submarine'?(u.submerged?'上浮':'下潜'):u?.cargo?'放下跳板':'已登陆'
