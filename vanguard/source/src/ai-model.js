// Model access is opt-in. Use a direct browser request, never a public CORS
// proxy. A service receives a game summary and a small fixed action vocabulary.
import {orders} from './ai-tactics.js'

export function endpoint(input){
  if(!['openai','ollama'].includes(input?.provider))throw Error('请选择接口协议')
  let url
  try{url=new URL(input.url)}catch{throw Error('请填写完整的模型服务地址')}
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash)
    throw Error('请使用不带密钥、查询参数或片段的 HTTP / HTTPS 地址')
  const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname)
  if(!local&&url.protocol==='http:'&&location.protocol==='https:')
    throw Error('网页连接其他设备时请使用 HTTPS，或在模型电脑上打开游戏并填写 127.0.0.1')
  if(!local&&url.protocol==='http:'&&input.key)throw Error('向其他设备发送密钥时请使用 HTTPS 地址')
  const ollama=input.provider==='ollama'
  let path=url.pathname.replace(/\/+$/,'')
  const end=ollama?'/chat':'/chat/completions'
  if(path.endsWith(end))path=path.slice(0,-end.length)
  if(!path)path=ollama?'/api':'/v1'
  const base=url.origin+path
  return {provider:input.provider,url:base,model:String(input.model||'').trim(),key:input.key||'',
    chat:base+end,list:base+(ollama?'/tags':'/models')}
}
const system='你只为虚构的即时战略游戏《钢铁前线》选择下一条游戏指令，目标是保住本方指挥中心、击败对手。每回合从 actions 中精确选择一个英文键。只输出一个 JSON 对象 {"action":"英文键","reason":"一句简短中文战况说明"}。不输出其他内容，不输出思考过程。'
async function request(client,body,signal){
  const headers={Accept:'application/json'}
  if(body)headers['Content-Type']='application/json'
  if(client.key)headers.Authorization='Bearer '+client.key
  let response
  try{
    response=await fetch(body?client.chat:client.list,{
      method:body?'POST':'GET',headers,signal,body:body?JSON.stringify(body):undefined,
      credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store'
    })
  }catch{
    if(signal.aborted)throw Error('请求已取消或超时')
    throw Error('连接失败，请检查服务地址、浏览器的本地网络权限及模型服务的跨域设置')
  }
  if(!response.ok){
    const next=response.status===401||response.status===403?'请检查访问密钥和来源许可':
      response.status===404?(body?'请核对接口路径和模型名':'请手动填写已部署的模型名'):
      response.status===429?'请求过多，请调大决策间隔':'请检查模型服务和接口协议'
    throw Error('HTTP '+response.status+'，'+next)
  }
  if(Number(response.headers.get('content-length'))>1048576)throw Error('模型响应过长')
  try{return await response.json()}catch{throw Error('模型接口没有返回 JSON，请检查地址')}
}
export function parseOrder(raw,actions){
  if(typeof raw!=='string'||raw.length>64000)throw Error('没有收到有效的模型回答')
  const text=raw.replace(/<think>[\s\S]*?<\/think>/gi,'').trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'')
  let value
  try{value=JSON.parse(text)}catch{throw Error('模型未返回指令 JSON，请使用支持指令跟随的模型')}
  const act=value?.action
  if(typeof act!=='string'||!Object.hasOwn(orders,act)||!actions.includes(act))throw Error('指令不在本回合可选列表内，已拦截')
  return {action:act,reason:typeof value.reason==='string'?value.reason.replace(/[\u0000-\u001f]+/g,' ').trim().slice(0,90):''}
}
export async function query(client,state,signal,prior=[]){
  const ollama=client.provider==='ollama'
  if(!client.model){
    const list=await request(client,null,signal)
    const name=ollama?list?.models?.[0]?.name:list?.data?.[0]?.id
    if(typeof name!=='string'||!name.trim())throw Error('未发现模型，请加载模型并填写服务中的名称')
    client.model=name.trim()
  }
  const actions=Object.fromEntries(state.actions.map(key=>[key,orders[key]]))
  const messages=[{role:'system',content:system},
    {role:'user',content:JSON.stringify({...state,actions,previous:prior})}]
  const body={model:client.model,messages,stream:false,...(ollama?
    {format:'json',options:{temperature:.25,num_predict:512}}:
    {temperature:.25,max_tokens:512})}
  const data=await request(client,body,signal)
  return parseOrder(ollama?data?.message?.content:data?.choices?.[0]?.message?.content,state.actions)
}
