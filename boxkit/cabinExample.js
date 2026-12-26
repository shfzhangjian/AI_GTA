import {readyVan,named} from './van.js'
import {axles} from './chassis.js'
import {fitMount,fitGear} from './mounts.js'
import {pierce,linkCable} from './feedthrough.js'

export function cabinVan(kind=0,complete=true){
 const doc=readyVan(kind),p=named(doc,'near'),roof=named(doc,'roof')
 delete p.power
 for(const h of axles(p))delete h.gear
 if(!complete)return doc
 function check(msg){if(msg)throw Error(msg)}
 check(fitMount(doc,p,'motor',p,-1,[-1.43,.02]))
 check(fitGear(doc,p,axles(p)[0]))
 check(fitMount(doc,p,'battery',roof,-1,[-.1,0]))
 check(fitMount(doc,p,'switch',p,1,[.64,.13]))
 const holes=[[.15,-.15],[1.24,.08]]
 for(const xy of holes)check(pierce(doc,p,p,xy))
 check(linkCable(doc,p,'B+','S1',[{pid:p.id,xy:holes[0],from:-1}]))
 check(linkCable(doc,p,'S2','M+',[{pid:p.id,xy:holes[1],from:1}]))
 check(linkCable(doc,p,'M-','B-'))
 return doc
}
