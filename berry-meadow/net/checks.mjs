// Walkable farm snapshots are public only inside the group. Never deserialize
// storage, currency, quiz history or arbitrary mesh names from another browser.
const plants=['strawberry','carrot','pumpkin','cabbage','daisy','blueberry']
export const goods=['coins',...plants]
const props=new Set('grass fence bush0 bush1 bush2 flower0 flower1 flower2 flower3 apple lime cherry cottage mill beacon pot choco bench lamp well arch mail palm parasol shells fir snowman candy snowbush'.split(' '))
export function check(ok,msg='数据有误，请重新操作'){if(!ok)throw new Error(msg)}
export function text(v,n=60){
 check(typeof v==='string')
 const clean=v.normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu,' ').replace(/\s+/g,' ').trim()
 check(clean.length&&[...clean].length<=n,'请输入合适长度的文字')
 check(!/(?:https?:|www\.|\b\S+@\S+\.\S+|(?:\d[ .-]*){7}|(?:微信|加我|手机号|住址|密码|qq号))/i.test(clean),'请别分享链接、联系方式或隐私信息')
 return clean
}
function num(v,min=-32,max=32){
 check(Number.isFinite(v)&&v>=min&&v<=max)
 return Math.round(v*10000)/10000
}
const xy=p=>[num(p[0]),num(p[1])]
const rows=(v,n,fn)=>{check(Array.isArray(v)&&v.length<=n);return v.map(fn)}
const object=p=>{check(Array.isArray(p)&&props.has(p[0]));return [p[0],num(p[1]),num(p[2]),num(p[3]% (2*Math.PI)),num(p[4]??1,.06,3)]}
export function landscape(s){
 check(s&&/^(meadow|beach|snow)(-free)?$/.test(s.current))
 const residents=['bunny','chick','chick','sheep','sheep','duck','duck']
 check(s.fields.length===s.layout.length&&s.residents.length===residents.length)
 const fed={}
 residents.forEach((_,i)=>fed[i]=num(s.fed?.[i]||0,0,3))
 let name='我的小岛'
 try{name=text(s.name,10)}catch{}
 return {name,current:s.current,roof:/^#[a-f0-9]{6}$/i.test(s.roof)?s.roof:'original',fed,
  layout:rows(s.layout,32,xy),fields:rows(s.fields,32,f=>{
   if(!f)return null
   check(plants.includes(f.kind))
   return {kind:f.kind,planted:num(f.planted,0,1e13),ready:num(f.ready,0,1e13),wet:!!f.wet}
  }),
  scenery:rows(s.scenery,1500,object),furniture:rows(s.furniture,700,object),
  residents:rows(s.residents,7,(p,i)=>[residents[i],num(p[1]),num(p[2]),num(p[3]%(Math.PI*2)),num(p[4],.3,1.8),!!p[5]]),
  crossing:s.crossing?[...xy(s.crossing),num(s.crossing[2]),num(s.crossing[3],.75,1.6)]:null,
  trails:rows(s.trails,420,path=>rows(path,24,xy)),streamOffset:num(s.streamOffset,-2,2)}
}
export const available=(w,k)=>k==='coins'?w.coins:w.bag[k]||0
export function adjust(w,k,delta){
 const x=available(w,k)+delta
 check(Number.isSafeInteger(x)&&x>=0&&x<=1e9,'背包数量不足或已达上限')
 if(k==='coins')w.coins=x
 else w.bag[k]=x
}
export function offer(w,v){
 const out={coins:0,bag:{}}
 for(const k of goods){
  const n=available(v,k)
  check(Number.isSafeInteger(n)&&n>=0&&n<=available(w,k),'可交换的物品不足')
  adjust(out,k,n)
 }
 return out
}
