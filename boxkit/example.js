// An editable paper toy. Every piece, pen stroke, hinge and joint uses
// the same document format and transforms as a player's own work.
import {blank,addSheet,markFold,flex,bond,ids} from './craftdata.js'
const cocoa='#40201a',brown='#ae552b',blush='#fa7866',pink='#ff9180',cream='#fff3db'
const arc=(x,y,rx,ry,a=0,b=2*Math.PI,n=26)=>Array.from({length:n+1},(_,i)=>{
 const t=a+(b-a)*i/n
 return [x+rx*Math.cos(t),y+ry*Math.sin(t)]
})
function line(p,c,w,...pts){p.ink.push({face:1,c,w,pts})}
export function kitty(){
 const d=blank()
 const shape=(r,k=0)=>{const p=addSheet(d,k);p.r=[r];return p}
 const body=shape([[-.79,-2.29],[.79,-2.29],[.79,-1.66],[.99,-1.61],[1.08,-1.42],[1,-.83],[.69,-.25],[-.72,-.22],[-1,-.93],[-1.06,-1.42],[-.99,-1.61],[-.79,-1.66]])
 line(body,cream,.51,[-.41,-1.34],[-.24,-.91],[0,-.78],[.27,-.99],[.44,-1.34])
 line(body,'#ee4939',.14,[-.85,-.63],[-.12,-.73],[.84,-.61])
 const fold=markFold(d,body,[1,-1.65],[-1,-1.65])
 flex(d,fold,90)
 const trunk=ids(d,fold.a)
 const tail=shape([[.71,-1.48],[1.04,-1.53],[1.48,-1.45],[1.83,-1.23],[2.14,-.78],[2.19,-.39],[2.15,-.18],[1.99,-.074],[1.76,-.14],[1.67,-.28],[1.62,-.68],[1.43,-.88],[1.14,-1.01],[.65,-1.02]])
 line(tail,brown,.15,[1.54,-.55],[2.24,-.62])
 line(tail,brown,.15,[1.33,-.91],[1.68,-1.41])
 line(tail,cream,.28,[1.81,-.21],[2.12,-.225])
 bond(d,tail,trunk,[.84,-1.2],[.84,-1.2],-1,false,-1)
 const face=shape([[-1.45,.61],[-1.36,1.8],[-1.25,1.89],[-1.16,1.87],[-.57,1.28],[-.32,1.31],[.31,1.32],[.64,1.28],[1.26,1.88],[1.4,1.85],[1.49,.67],[1.6,.4],[1.62,.04],[1.52,-.22],[1.27,-.4],[.85,-.54],[.26,-.61],[-.38,-.6],[-.92,-.53],[-1.29,-.36],[-1.53,-.16],[-1.6,.19],[-1.56,.4]])
 for(let s of [-1,1]){
  const pt=(x,y)=>[s*x,y]
  line(face,pink,.14,pt(1.27,1.56),pt(.93,1.18),pt(1.29,1),pt(1.27,1.43),pt(1.13,1.18),pt(1.22,1.16))
  line(face,brown,.137,pt(.34,1.37),pt(.29,.99))
  line(face,cocoa,.325,pt(.68,.38),pt(.68,.29))
  line(face,cream,.099,[s*.68-.046,.41])
  line(face,blush,.16,pt(.84,.016),pt(1.07,.054))
  for(let j=0;j<2;j++)line(face,cocoa,.036,pt(1.13,.16-j*.115),pt(1.56,.236-j*.24))
 }
 line(face,brown,.16,[0,1.4],[-.02,.89])
 line(face,cream,.425,[-.245,.026],[0,.082],[.24,.03])
 line(face,cocoa,.112,[-.079,.18],[.073,.187],[0,.103],[-.069,.176])
 line(face,cocoa,.044,[0,.14],[0,.025])
 for(let i of [-1,1])line(face,cocoa,.047,...arc(.147*i,.043,.146,.126,Math.PI,2*Math.PI,12))
 bond(d,face,trunk,[0,-.39],[0,-.39])
 const fish=shape([[-.84,-.02],[-.77,.139],[-.65,.23],[-.32,.29],[.12,.223],[.48,.073],[.82,.292],[.808,-.253],[.498,-.08],[.137,-.224],[-.36,-.289],[-.62,-.226],[-.766,-.149]])
 line(fish,'#ffb624',.56,[-.72,0],[.71,0])
 line(fish,cocoa,.112,[-.554,.126])
 line(fish,cocoa,.052,[-.33,.31],[-.286,.166],[-.269,.04],[-.288,-.123],[-.34,-.305])
 line(fish,cocoa,.04,[.5,.17],[.489,-.12])
 line(fish,cream,.064,[-.13,.123],[.09,.103])
 bond(d,fish,trunk,[0,0],[.06,-1.04])
 for(let s of [-1,1]){
   const paw=shape(arc(0,0,.283,.221).slice(0,-1))
   line(paw,cream,.46,[-.069,0],[.061,0])
   line(paw,blush,.136,[-.023,-.053],[.03,-.049])
   for(let i of [-1,0,1])line(paw,pink,.078,[i*.107,.114-Math.abs(i)*.039])
   bond(d,paw,fish,[0,.06],[s*.57-.012,-.138])
 }
 return d
}
