// Only this round's stock and bills are changed. The saved layout is untouched.
export const jobs={shopper:'采购员',stock:'理货员',cashier:'收银员'}
export const staff=p=>p.job==='stock'||p.job==='cashier'
export const stocker=p=>p.job==='stock'
export const cashier=p=>p.job==='cashier'
export function setupError(players){
 if(players.every(staff))return '至少需要一位采购员'
 if(players.filter(cashier).length>1)return '收银员只需一位，可切换两台收银机'
 if(players.filter(stocker).length>1)return '本局已有一位理货员'
 return ''
}
export function tell(run,p,text){
 p.msg=text;p.until=run.time+2.3
}
export function note(run,text){
 for(const p of run.players)if(!p.finish)tell(run,p,text)
}
export const tills=run=>run.levels[0].filter(o=>o.type==='cash')
export const labelTill=o=>o.x<0?'1 号台':'2 号台'
export const remain=(run,p)=>Math.max(0,Math.ceil(p.nextAction-run.time))
const now=(run,p)=>{if(remain(run,p)>0){tell(run,p,'还需等 '+remain(run,p)+' 秒');return false}return true}
export function initCrew(run){
 for(const p of run.players){
   p.nextAction=0;p.actions=0
   if(!staff(p))continue
   p.nav=false;p.id='clerk';p.cart=null
   if(cashier(p)){
     p.counterIndex=0;p.x=-3.25;p.z=11.18;p.angle=Math.PI
   }
 }
}
export function cashCommand(run,p,cmd){
 if(cmd==='prev'||cmd==='next'||cmd==='desk'){
  p.counterIndex=1-p.counterIndex
  p.x=tills(run)[p.counterIndex].x;return
 }
 if(!['use','undo'].includes(cmd)||!now(run,p))return
 const till=tills(run)[p.counterIndex]
 till.trick={type:cmd==='use'?'double':'price',who:p.n}
 p.nextAction=run.time+6;p.actions++
 p.reach=.001
 tell(run,p,labelTill(till)+'已设为'+(cmd==='use'?'重复扫码':'加价 ¥3'))
}
export function startAudit(run,p,till){
 if(!till.trick||p.reviewed===till)return false
 const {type}=till.trick
 const k=(p.n+Math.floor(run.time))%p.bag.length
 const extra=type==='double'?p.bag[k].paid:3
 p.audit={till,k,extra,type,cursor:0,delay:0}
 till.trick=null
 return true
}
export function review(run,p,cmd,j){
 const a=p.audit
 const n=p.bag.length
 if(cmd==='next'||cmd==='prev')a.cursor=(a.cursor+(cmd==='next'?1:-1)+n)%n
 if(!['use','verify'].includes(cmd)||a.delay>run.time)return
 const i=cmd==='use'?a.cursor:Number(j)
 if(i===a.k){
  p.reviewed=a.till;p.audit=null;p.cd=.13
  tell(run,p,'错账已撤销，请再次确认结账')
 }else{
  a.cursor=i;a.delay=run.time+1.25
 }
}
export function openStock(run,p,o){
 if(!now(run,p))return
 if(!o.s){tell(run,p,'请走到货架前');return}
 p.adjust={o,menu:0,value:Math.round(o.s.price*100)/100,other:0}
}
export const alternatives=(run,p)=>run.levels[p.floor].filter(v=>v.s&&v!==p.adjust.o)
export function stockCommand(run,p,cmd,j){
 const a=p.adjust,opts=alternatives(run,p)
 if(cmd==='close'||cmd==='undo'){p.adjust=null;return}
 const sign=cmd==='next'?1:-1
 if(cmd==='next'||cmd==='prev'){
  if(a.menu===0)a.value=Math.min(9999,Math.max(.1,Math.round((a.value+sign)*100)/100))
  else if(opts.length)a.other=(a.other+sign+opts.length)%opts.length
 }
 if(cmd==='nav')a.menu=1-a.menu
 if(cmd==='select')a.other=Number(j)
 if(cmd!=='use')return
 const {o}=a
 if(a.menu===0){
  o.s.override={price:a.value,until:run.time+12}
  note(run,(p.floor+1)+'F · '+o.s.idName+' 临时改价 ¥'+a.value)
 }else{
  const dest=opts[a.other]
  if(!dest){tell(run,p,'没有可互换的货架');return}
  const rotation=o.s.rot
  o.s.rot=dest.s.rot;dest.s.rot=rotation
  ;[o.s,dest.s]=[dest.s,o.s]
  note(run,(p.floor+1)+'F · '+o.s.idName+' 和 '+dest.s.idName+' 换位了')
 }
 p.reach=.001;p.side=1;p.adjust=null;p.actions++;p.nextAction=run.time+5
 for(const player of run.players){
  player.step=0
  if(player.auto===o||player.auto?.s&&a.menu===1)player.auto=null
 }
}
