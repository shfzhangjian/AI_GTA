import { catalog, policies } from './sim.js'
import { river, size } from './map.js'

// Store the very same v1 JSON in the browser and in portable files. The browser
// may isolate file:// storage by path, so the file never depends on the slot.
const prefix='lanjiang-city.v1.'
const maxBytes=512*1024
const slotKey=slot=>['auto','1','2','3',1,2,3].includes(slot)?prefix+slot:null
const goalIds='settle green upgrade books service work south events climate skyline capital'.split(' ')
const events={
  ferry:'两岸通勤提案', congestion:'高峰车流回堵', fire:'仓库失火', smog:'空气质量预警',
  market:'老街夜市', cup:'区域足球联赛', school:'新学期扩招', ill:'季节性流感',
  river:'江水上涨', peak:'用电高峰', water:'供水管网检修', trash:'回收站接近满载',
  tour:'江景摄影季', investment:'创新企业选址', festival:'滨江音乐节', housing:'青年租房计划',
  renovate:'老社区改造', patrol:'夜间照明盲区', green:'屋顶绿化倡议', tourism:'城市观景台',
  budget:'省级专项拨款', survey:'市民开放日', debt:'财政赤字预警'
}
const effectIds='happy debt traffic pollution health safety education power water waste revenue migration'.split(' ')
const stateKeys='version size mode tiles month seed tax money pop log history effects event nextEvent recent policies awarded resolved streak upgraded built initial'.split(' ')
const maxResidents=size*size*960
const maxMoney=10**14
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const int=(x,min=0,max=10**9)=>Number.isSafeInteger(x)&&x>=min&&x<=max
const money=x=>int(x,-maxMoney,maxMoney)
const list=(x,min,max,test)=>Array.isArray(x)&&x.length>=min&&x.length<=max&&x.every(test)
const shape=(x,required,optional=[])=>object(x)&&required.every(k=>Object.hasOwn(x,k))&&
  Object.keys(x).every(k=>required.includes(k)||optional.includes(k))
// All rendered prose comes from the Chinese simulation. Reject control characters,
// HTML syntax, entities and unexpected punctuation, even in nested entries.
const prose=(x,limit=260)=>typeof x==='string'&&x.length>0&&x.length<=limit&&
  !/[^\u3400-\u9fff0-9 ，。、！？·「」：,％%+\-]/u.test(x)&&x.trim().length>0

function effect(e){
  if(!shape(e,['name','desc','months'],effectIds)||!prose(e.name,36)||!prose(e.desc)||!int(e.months,1,24))return false
  const fields=effectIds.filter(k=>Object.hasOwn(e,k))
  return fields.length>0&&fields.every(k=>k==='debt'?int(e[k],1,maxMoney):int(e[k],-100,100))
}

function validEvent(e,s){
  if(e===null)return true
  if(!shape(e,['key','title','desc','options'],['index'])||typeof e.key!=='string'||
     !Object.hasOwn(events,e.key)||e.title!==events[e.key]||!prose(e.desc))return false
  const debt=e.key==='debt'
  if(debt){
    if(Object.hasOwn(e,'index')||s.money>=0||s.mode==='sandbox')return false
  }else if(!int(e.index,0,size*size-1))return false
  const n=debt?2:3
  return list(e.options,n,n,(o,i)=>{
    if(!shape(o,['title','cash','desc'],['disabled','effect'])||!prose(o.title,36)||!prose(o.desc))return false
    if(Object.hasOwn(o,'disabled')&&!prose(o.disabled,60))return false
    if(Object.hasOwn(o,'effect')&&(!effect(o.effect)||o.effect.name!==o.title))return false
    if(debt)return o.cash===(i===0?1800:4600)-s.money&&o.effect?.months===(i===0?10:24)
    return int(o.cash,-285,285)
  })&&e.options.some(o=>!o.disabled&&(o.cash>=0||s.money+o.cash>=0))
}

function valid(s){
  if(!shape(s,stateKeys)||s.version!==1||s.size!==size||!['normal','sandbox','empty'].includes(s.mode))return false
  if(!int(s.month)||!int(s.seed,0,0xffffffff)||!int(s.tax,5,20)||!money(s.money)||
     !int(s.pop,0,maxResidents)||!int(s.nextEvent,s.month,s.month+5)||
     !int(s.resolved,0,s.month)||!int(s.streak,0,s.month)||!int(s.upgraded))return false
  let halls=0
  if(!list(s.tiles,size*size,size*size,(t,i)=>{
    if(t===null)return true
    if(!shape(t,['id','level','rot'])||typeof t.id!=='string'||!Object.hasOwn(catalog,t.id))return false
    if(t.id==='hall')halls++
    const fixed=['hall','bridge','road'].includes(t.id)
    return river(Math.floor(i/size))===(t.id==='bridge')&&int(t.level,1,fixed?1:3)&&int(t.rot,0,3)
  })||halls!==1)return false
  if(!shape(s.policies,Object.keys(policies))||!Object.values(s.policies).every(v=>typeof v==='boolean'))return false
  if(!shape(s.built,Object.keys(catalog))||!Object.values(s.built).every(v=>int(v)))return false
  if(!shape(s.initial,['pop','homes','jobs','park'])||!Object.values(s.initial).every(v=>int(v)))return false
  if(!list(s.awarded,0,goalIds.length,k=>goalIds.includes(k))||new Set(s.awarded).size!==s.awarded.length)return false
  if(!list(s.recent,0,6,k=>typeof k==='string'&&Object.hasOwn(events,k)))return false
  if(!list(s.log,1,36,line=>prose(line))||!list(s.effects,0,24,effect))return false
  const length=Math.min(s.month+1,48)
  if(!list(s.history,length,length,h=>shape(h,['pop','net','happy','money'])&&int(h.pop,0,maxResidents)&&
    int(h.happy,0,100)&&money(h.money)&&money(h.net)))return false
  return validEvent(s.event,s)
}

function parse(text){
  if(typeof text!=='string'||text.length>maxBytes)throw new Error('存档内容过大或无法读取。')
  let state
  try{state=JSON.parse(text.replace(/^\uFEFF/,''))}
  catch{throw new Error('无法识别文件，请选择澜江市导出的 JSON 存档。')}
  if(!valid(state))throw new Error('存档内容有误或版本不兼容，请选择其他澜江市存档。')
  return state
}

function encode(s){
  const text=JSON.stringify(s)
  parse(text)
  return text
}

export function save(s,slot='auto'){
  const key=slotKey(slot)
  if(!key)return '无效的存档槽位。'
  let text
  try{text=encode(s)}
  catch{return '存档数据异常，已保留原有进度。'}
  try{
    localStorage.setItem(key,text)
    return ''
  }catch{
    return '浏览器无法保存进度，请导出 JSON 存档。'
  }
}

export function load(slot='auto'){
  const key=slotKey(slot)
  if(!key)return null
  try{return parse(localStorage.getItem(key))}
  catch{return null}
}

export function download(s){
  let text
  try{text=encode(s)}
  catch{return '存档数据异常，无法导出。'}
  let url,link
  try{
    url=URL.createObjectURL(new Blob([text],{type:'application/json;charset=utf-8'}))
    link=document.createElement('a')
    link.href=url
    link.download='澜江市_'+(2030+Math.floor(s.month/12))+'年'+String(s.month%12+1).padStart(2,'0')+'月.json'
    link.hidden=true
    document.body.appendChild(link)
    link.click()
    return ''
  }catch{
    return '下载失败，请检查浏览器的下载权限。'
  }finally{
    link?.remove()
    if(url)setTimeout(()=>URL.revokeObjectURL(url),5000)
  }
}

export async function importSave(file){
  if(!file||typeof file.text!=='function')throw new Error('请选择澜江市 JSON 存档。')
  if(file.size>maxBytes)throw new Error('文件过大，请选择小于 512 KB 的澜江市存档。')
  let text
  try{text=await file.text()}
  catch{throw new Error('无法读取文件，请检查文件是否可用。')}
  return parse(text)
}
