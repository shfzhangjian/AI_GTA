import {randomStream} from './progression.js'

export const RESCUE=7
export const RESCUE_BONUS=60
export const barriers={ice:'冰封',vine:'藤锁',bubble:'风泡'}
export const curseArt='<span class="starHex" aria-hidden="true"><svg viewBox="0 0 100 100"><use href="#star"/></svg></span>'
export const paw='<svg class="paw" viewBox="0 0 100 100" aria-hidden="true"><use href="#rescueHeart"/></svg>'
export function lockArt(lock,mini=false){
  if(!lock)return ''
  const {kind,left,max}=lock
  const parts=kind==='bubble'?'<use href="#windBubble"/>':kind==='ice'
    ?'<use href="#glacier"/>'+(left<max?'<use href="#fracture"/>':'')
    :'<use href="#roots"/>'+(left>1?'<use href="#branch"/>':'')+(left>2?'<use href="#runner"/>':'')
  return '<span class="shell '+kind+'Shell layer'+left+'" aria-hidden="true"><svg viewBox="0 0 100 100">'+parts+'</svg>'+
    (mini?'':'<b>'+left+'</b>')+'</span>'
}

// Leave two central lanes open on each axis, and at least two escape routes.
export function possibleSites(game,around){
  return game.open.filter(i=>!game.cells[i].fx&&!game.cells[i].lock&&![3,4].includes(i%8)&&![3,4].includes(i>>3)&&
    around(i).filter(j=>!game.cells[j].gap).length>=2)
}
export function helps(i,j,kind,around){
  return kind==='bubble'?i!==j&&(i%8===j%8||(i>>3)===(j>>3)):around(i,kind==='vine').includes(j)
}
// Spread the first four shelters over separate quadrants.
export function shelterSites(game,around){
  const {level,seed,mode}=game
  const rnd=randomStream(seed^0x26b2ef,mode,level)
  const rows=possibleSites(game,around)
  const count=4+Math.min(3,Math.floor(level/7))
  const chosen=[]
  const quadrant=i=>Number(i%8>3)+2*Number((i>>3)>3)
  for(let j=0;j<count;j++){
    const free=rows.filter(i=>chosen.every(t=>Math.abs(t.i%8-i%8)+Math.abs((t.i>>3)-(i>>3))>1))
    const preferred=free.filter(i=>j>=4||quadrant(i)===j)
    const options=preferred.length?preferred:free
    if(!options.length)break
    const interior=options.filter(i=>i%8>0&&i%8<7&&i>7&&i<56)
    const pool=interior.length?interior:options
    const i=pool[Math.floor(rnd()*pool.length)]
    const kind=(j%4===0||j%4===3)?'ice':'vine'
    const max=level>=4&&(j===0||j===1||rnd()<.3)?3:2
    chosen.push({i,kind,left:max,max})
  }
  return chosen
}

// A direct hit or any number of neighbours in one wave cause exactly one crack.
export function rescueWave(cells,hit,around){
  const targets=new Set(hit)
  const changes=[]
  cells.forEach((tile,i)=>{
    const lock=tile.lock
    if(!lock)return
    if(!targets.has(i)&&!hit.some(j=>!cells[j].lock&&helps(i,j,lock.kind,around)))return
    lock.left--
    changes.push({i,kind:lock.kind,left:lock.left,k:tile.k})
  })
  const freed=changes.filter(t=>!t.left).map(t=>t.i)
  const cleared=hit.filter(i=>!cells[i].lock).concat(freed)
  return {changes,freed,cleared}
}
