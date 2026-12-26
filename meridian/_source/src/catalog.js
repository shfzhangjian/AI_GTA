import {ground} from './ground.js'
import {air} from './air.js'
import {naval} from './naval.js'
import {arsenal} from './arsenal.js'

export const TYPES=['tank','ifv','heli','jet','ship','sub']
export const countries=['CHN','USA','RUS']
export const faction=id=>countries.includes(id)?id:'USA'
export const isSea=t=>t==='ship'||t==='sub'
export const isAir=t=>t==='heli'||t==='jet'
export const forces={tank:4,ifv:3,heli:2,jet:1,ship:2,sub:1}
export const defaultUnits=units=>Object.fromEntries(TYPES.map(t=>[t,units[t]??forces[t]]))
const data={...ground,...air,...naval}
for(const [type,o] of Object.entries(arsenal)){
 const photos=[[{tank:'M1A2_9405274',ifv:'M2A3_7809104',heli:'AH64E_7484131'}[type]+'.jpg',o.credit+' · Public Domain',o.photo]]
 if(type==='ifv')photos.push(['M2A3_6681042.jpg','Benjamin Tomlinson / Public Domain','https://www.dvidshub.net/image/6681042/bradley-sunrise'],['M2A3_8186553.jpg','Lara Poirrier / Public Domain','https://www.dvidshub.net/image/8186553/m2a3-bradley-fighting-vehicle'])
 data['usa-'+type]={...o,photos,model:type}
}
export function equipment(id,type){
 const key=faction(id).toLowerCase()+'-'+type
 return {model:key,...data[key]}
}
// Abstract game values chosen for balance. They never use public dimensions.
const tables={
 tank:['坦克',135,18,14,3.2,1.45],ifv:['步战',92,6,12,4,.55],heli:['武直',76,12,15,5.5,.85],
 jet:['战机',82,15,16,9.6,1.13],ship:['舰艇',224,26,21,3.8,1.7],sub:['潜艇',147,29,16,4.4,1.95]
}
export function stats(id,type){
 const [label,hp,damage,range,speed,reload]=tables[type]
 const tune={CHN:[1.02,.98,1.07],USA:[1,1.03,1],RUS:[1.08,1,.94]}[faction(id)]
 return {label,hp:Math.round(hp*tune[0]),damage:Math.round(damage*tune[1]*10)/10,range,speed:speed*tune[2],reload}
}
