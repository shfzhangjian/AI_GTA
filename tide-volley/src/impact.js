import {moves} from './motions.js'
const defaults=[[1,.3],[1.03,.74],[.965,.54],[1.18,.34],[.87,1.03],[.89,.82]]
export function impactMix(action,replay=false){
 if(action==='jump')return [['bump',replay?.89:.97,.91]]
 if(action==='fist')return [['bump',1.34,.45]]
 if(action==='pat')return [['bump',1.17,.27]]
 if(action==='five')return [['five',1,.92]]
 if(action==='clash')return [['clash',replay?.87:1,replay?.57:.72]]
 const base=({frost:'aegis',bloom:'zephyr',dusk:'eclipse',volt:'surge'})[action]??action
 const [pitch,gain]=({frost:[.99,.77],volt:[.88,.90],bloom:[1.07,.80],dusk:[.89,.94],sand:[.72,.16],aegis:[.74,.8],zephyr:[.93,.84],eclipse:[.83,.92],surge:[.78,.9],roll:[1.04,.63],pokey:[1.16,.52],dive:[.91,.68],cut:[.96,.8]})[action]||defaults[moves[action]?.group]||[1,.52]
 const layers=[['hit',pitch*(replay?.81:1),gain*(replay?.7:1)]]
 const fx=({tandem:.92,relay:1.1,surge:.78,aegis:.78,zephyr:1.06,eclipse:.97})[base]
 if(fx)layers.push([base,(replay?.82:1)*(base===action?1:1.17),fx*(replay?.8:1)])
 return layers
}
