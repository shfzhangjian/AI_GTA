import styles from './swap-ui.css'
import {seeds} from './store.js'
import {icon} from './icons.js'

const crops=Object.keys(seeds)
const keys=['coins',...crops]
const label=k=>k==='coins'?'金币':seeds[k][0]
function count(offer,k){
 const n=k==='coins'?offer?.coins:offer?.bag?.[k]
 return Number.isSafeInteger(n)&&n>0?n:0
}
const same=(a,b)=>keys.every(k=>count(a,k)===count(b,k))
const empty=offer=>keys.every(k=>!count(offer,k))
function step(k,action,text,title){
 return '<button type="button" data-swap="'+action+':'+k+'" aria-label="'+title+label(k)+'">'+text+'</button>'
}
const symbol='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 14h25l-7-7M33 26H8l7 7" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="4.6" fill="none"/></svg>'

export function createSwapUI({send,me,pic}){
 let trade,other,draft=null,publishTimer,recoveryTimer,confirming=false,cancelling=false,disposed=false
 let warning='',pressedRevision=null
 const root=document.createElement('div')
 const controller=new AbortController(),lastFocus=document.activeElement
 root.className='swap-layer'
 root.hidden=true
 const $=q=>root.querySelector(q)
 const action=a=>$('[data-swap="'+a+'"]')
 const images=Object.fromEntries(crops.map(k=>[k,pic(k)]))
 const art=k=>'<i class="swap-art">'+(k==='coins'?icon('coin'):images[k])+'</i>'
 const side=(id,title)=>'<section class="swap-basket swap-'+id+'"><header><span class="swap-dot"></span><bdi></bdi></header><div class="swap-label"><span>'+title+'</span><small></small></div><div class="swap-goods"></div></section>'
 const picker=k=>'<div class="swap-picker" data-crop="'+k+'">'+art(k)+'<div class="swap-stock"><b>'+label(k)+'</b><small></small></div><div class="swap-stepper">'+step(k,'minus','−','减少')+'<output aria-label="'+label(k)+'数量"></output>'+step(k,'plus','＋','增加')+'</div></div>'
 root.innerHTML='<style>'+styles+'</style><section class="swap-card" role="dialog" aria-modal="true" aria-label="小岛交易" tabindex="-1">'+
  '<div class="swap-heading"><i>'+icon('bag')+'</i><h2>小岛交易</h2></div>'+
  '<div class="swap-scroll"><div class="swap-baskets">'+side('mine','我给出')+'<span class="swap-arrows">'+symbol+'</span>'+side('theirs','我收到')+'</div>'+
  '<div class="swap-edit"><div class="swap-wallet">'+art('coins')+'<div class="swap-stock"><b>金币</b><small></small></div><div class="swap-money">'+step('coins','minus','−','减少')+'<input type="text" inputmode="numeric" autocomplete="off" maxlength="15" aria-label="给出的金币数量">'+step('coins','plus','＋','增加')+step('coins','ten','+10','增加十枚')+'</div></div>'+
  '<div class="swap-tools">'+crops.map(picker).join('')+'</div></div></div>'+
  '<footer><div class="swap-info" role="status" aria-live="polite"></div><div class="swap-buttons"><button type="button" class="secondary" data-swap="cancel">取消交易</button><button type="button" class="primary" data-swap="confirm">确认交换</button></div></footer></section>'
 document.body.append(root)
 const field=$('.swap-money input'),submit=action('confirm'),cancelButton=action('cancel'),info=$('.swap-info')
 function showBasket(side,id,offer,ready){
  const el=$('.swap-'+side),player=trade.players.find(p=>p.id===id)
  el.querySelector('bdi').textContent=player.name
  el.querySelector('.swap-dot').style.backgroundColor=/^#[0-9a-f]{6}$/i.test(player.color)?player.color:'#f27394'
  el.classList.toggle('swap-ready',ready)
  el.querySelector('small').textContent=ready?'✓ 已确认':'未确认'
  const goods=el.querySelector('.swap-goods')
  const sig=keys.map(k=>count(offer,k)).join()
  if(goods.dataset.amounts===sig)return
  goods.dataset.amounts=sig
  // Only fixed item keys, game-generated artwork and integers reach this markup.
  goods.innerHTML=keys.filter(k=>count(offer,k)).map(k=>'<span title="'+label(k)+'" aria-label="'+label(k)+' '+count(offer,k)+'">'+art(k)+' × '+count(offer,k)+'</span>').join('')||'<em>还没有物品</em>'
 }
 function render(){
  if(!trade||disposed)return
  const mine=draft||trade.offers[me],theirs=trade.offers[other],inventory=trade.inventory
  const myReady=!!trade.ready[me]&&!draft,peerReady=!!trade.ready[other]&&!draft
  const locked=myReady||confirming||cancelling
  const giving=!empty(mine),receiving=!empty(theirs)
  showBasket('mine',me,mine,myReady)
  showBasket('theirs',other,theirs,peerReady)
  for(const k of keys){
   const quantity=count(mine,k),stock=count(inventory,k)
   const el=k==='coins'?$('.swap-wallet'):$('[data-crop="'+k+'"]')
   el.classList.toggle('swap-active',!!quantity)
   el.querySelector('small').textContent='拥有 '+stock
   action('minus:'+k).disabled=locked||!quantity
   action('plus:'+k).disabled=locked||quantity>=stock
   if(k==='coins'){
    field.disabled=locked||!stock
    if(!(document.activeElement===field&&field.value===''&&!quantity)&&field.value!==String(quantity))field.value=quantity
    action('ten:coins').disabled=locked||quantity>=stock
   }else el.querySelector('output').textContent=quantity
  }
  cancelButton.disabled=cancelling
  cancelButton.textContent=cancelling?'正在取消…':'取消交易'
  submit.disabled=locked||!!draft||!(giving||receiving)
  submit.textContent=myReady?'已确认':confirming?'确认中…':draft?'同步中…':giving&&!receiving?'确认赠送':!giving&&receiving?'接受赠礼':'确认交换'
  let message='双方确认后才会交换，改动数量后需重新确认。'
  if(!giving&&!receiving)message='用 ＋ 选择要送出的金币或作物。'
  else if(giving&&!receiving)message='你将单向赠送这些物品，不会收到回礼。'
  else if(!giving&&receiving)message='这是对方的赠礼，你无需付出物品。'
  if(myReady)message='已确认，等待对方。成交前仍可取消。'
  if(confirming)message='正在核对双方物品…'
  if(cancelling)message='正在取消这次交易…'
  info.textContent=warning||message
  info.classList.toggle('swap-caution',!!warning||giving&&!receiving)
 }
 function update(next){
  if(disposed||!next)return
  const someone=next.players?.find(p=>p.id!==me)
  if(!someone||!next.players.some(p=>p.id===me))return
  const fresh=next.id!==trade?.id
  if(!fresh&&next.revision<trade.revision)return
  if(fresh){
   clearTimeout(publishTimer);clearTimeout(recoveryTimer)
   draft=null;confirming=false;cancelling=false;pressedRevision=null;warning=''
  }else{
   if(draft&&same(draft,next.offers[me])&&!publishTimer){
    draft=null;clearTimeout(recoveryTimer)
   }
   if(next.revision!==trade.revision){
    const changed=!same(trade.offers[other],next.offers[someone.id])
    warning=changed?'对方修改了物品，请重新核对。':''
    confirming=false
   }
   if(next.ready[me])confirming=false
  }
  trade=next;other=someone.id;root.hidden=false
  render()
  if(fresh)$('.swap-card').focus({preventScroll:true})
 }
 function change(k,n){
  if(!trade||disposed||cancelling||confirming||trade.ready[me]||!keys.includes(k))return
  const offer=draft||trade.offers[me],value=Math.max(0,Math.min(count(trade.inventory,k),Math.trunc(n)||0))
  if(value===count(offer,k)){render();return}
  // Keep the newest local edit across older server echoes. A confirmation is
  // available only after the server has sent this exact offer back.
  draft={coins:count(offer,'coins'),bag:{}}
  for(const item of crops)if(count(offer,item))draft.bag[item]=count(offer,item)
  if(k==='coins')draft.coins=value
  else if(value)draft.bag[k]=value
  else delete draft.bag[k]
  warning=''
  clearTimeout(publishTimer);clearTimeout(recoveryTimer)
  publishTimer=setTimeout(()=>{
   publishTimer=null
   if(!draft||cancelling||disposed)return
   recoveryTimer=setTimeout(()=>{
    draft=null;warning='数量未同步，请重新核对。';render()
   },4500)
   send({type:'offer',id:trade.id,offer:draft})
  },105)
  render()
 }
 function cancel(){
  if(cancelling||!trade||disposed)return
  clearTimeout(publishTimer);clearTimeout(recoveryTimer)
  cancelling=true;warning='';render()
  send({type:'cancelTrade',id:trade.id})
 }
 field.addEventListener('input',()=>change('coins',Number(field.value.replace(/[^0-9]/g,''))))
 field.addEventListener('focus',()=>field.select())
 field.addEventListener('blur',()=>{if(trade&&!field.value)field.value=count(draft||trade.offers[me],'coins')})
 submit.addEventListener('pointerdown',()=>{pressedRevision=trade?.revision})
 root.addEventListener('click',event=>{
  event.stopPropagation()
  const button=event.target.closest('[data-swap]')
  if(!button||button.disabled||!trade||disposed)return
  const [type,k]=button.dataset.swap.split(':')
  if(type==='cancel')return cancel()
  if(type==='confirm'){
   if(event.detail&&pressedRevision!==null&&pressedRevision!==trade.revision){
    pressedRevision=null;warning='物品有变化，请核对后再次确认。';render();return
   }
   pressedRevision=null;confirming=true;warning='';render()
   clearTimeout(recoveryTimer)
   recoveryTimer=setTimeout(()=>{if(confirming){confirming=false;warning='确认暂未收到回复，请重新核对。';render()}},4500)
   send({type:'confirm',id:trade.id,revision:trade.revision});return
  }
  change(k,count(draft||trade.offers[me],k)+(type==='minus'?-1:type==='ten'?10:1))
 })
 window.addEventListener('keydown',event=>{
  if(disposed||root.hidden)return
  event.stopImmediatePropagation()
  if(event.key==='Escape'){event.preventDefault();cancel()}
  if(event.key==='Tab'){
   const inputs=Array.from(root.querySelectorAll('input:enabled,button:enabled'))
   const index=inputs.indexOf(document.activeElement),n=inputs.length
   event.preventDefault()
   if(n)inputs[index<0?(event.shiftKey?n-1:0):(index+n+(event.shiftKey?-1:1))%n].focus()
  }
 },{capture:true,signal:controller.signal})
 function dispose(){
  disposed=true
  clearTimeout(publishTimer);clearTimeout(recoveryTimer)
  controller.abort();root.remove()
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
 }
 return {update,dispose}
}
