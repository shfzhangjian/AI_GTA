let online=window.PullUpNative?PullUpNative.enabled():document.documentElement.hasAttribute('data-lan'),profile=null,cloudStatus=online?'正在同步':'单机模式',chain=Promise.resolve()
function showStatus(){
 for(let el of document.querySelectorAll('.cloud'))el.textContent=cloudStatus
 if($('#rankview'))$('#rankview').innerHTML=rankBody()
}
let board=0
function ranking(){
 board=view==="cup"?1:0
 modal('好友排行榜','<div id="rankview">'+rankBody()+'</div>')
 if(online)syncNow()
}
function rankBody(){
 if(!online&&window.PullUpNative)return '<p>连接电脑上的局域网服务器后，可以同步训练记录并自选参加排名。</p>'+mainBtn('connect','连接服务器','cup')
 if(!online)return '<p>此试玩版只在当前浏览器保存记录。想和朋友一起上榜，请在电脑运行随项目提供的局域网服务器，使用同一网络的手机扫码进入。</p><a href="https://github.com/shfzhangjian/AI_GTA/tree/main/pullup#局域网排行榜" target="_blank" rel="noopener">查看搭建说明 ↗</a>'
 let p=profile
 if(!p)return '<p>'+cloudStatus+'</p>'+mainBtn('refresh','刷新榜单','cup')
 let rows=board?p.stages:p.top,rank=board?p.levelRank:p.rank
 return `<div class="options tabs"><button data-do="board-0" class="${board?'':'selected'}">音游榜</button><button data-do="board-1" class="${board?'selected':''}">闯关榜</button></div>
 <div class="rankcard"><div>${p.name}<small>${cloudStatus}</small></div><strong>${board?state.done+" 关":p.best+" 分"}</strong></div>
 <p>${p.shared?(rank?'你的排名 · 第 '+rank+' 名':board?'已加入，成功通过一关即可上榜。':'已加入，完成一局音游即可上榜。'):'加入两榜后，仅公开代号、通关数和音游最高分。训练明细保持私密。'}</p>
 <div class="options">${button('share',p.shared?'退出排名':'加入排名',p.shared?'退出排名':'加入排名','secondary')}${button('refresh','刷新榜单','刷新榜单','secondary')}</div>
 ${title(board?'已过关卡':'最高分榜',tag('TOP 30'))}
 ${rows.map(r=>'<div class="rankline '+(p.name===r.name?'mine':'')+'"><b>'+pad(r.rank)+'</b><span>'+r.name+'</span><strong>'+r.best+(board?' 关':' 分')+'</strong></div>').join('')||'<p>暂时还没有上榜的成绩。</p>'}
 <small>局域网 · 同分并列，重复练习不会增加通关数。每个浏览器有独立代号，清除浏览器数据会丢失身份。</small>
 ${board?mainBtn('map','查看关卡','map'):mainBtn('game','去玩音游','game')}`
}
function syncNow(shared){
 if(!online)return
 chain=chain.then(async()=>{
  cloudStatus='正在同步';showStatus()
  let ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),5500)
  try{
   const res=await (window.PullUpNative?nativeSync:fetch)('/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({plays:state.plays,best:state.best,records:state.records,shared}),signal:ctrl.signal})
   if(!res.ok)throw Error()
   const obj=await res.json()
   if(!/^[\u4e00-\u9fff]{2}-[0-9A-F]{6}$/.test(obj.name)||![obj.best,obj.plays].every(Number.isSafeInteger)||![obj.rank,obj.levelRank].every(v=>v===null||Number.isSafeInteger(v))||!Array.isArray(obj.records)||!obj.records.every(r=>Number.isSafeInteger(r.n)&&r.n>=0&&r.n<6&&Number.isSafeInteger(r.time)&&typeof r.ok==='boolean')||!Array.isArray(obj.top)||!Array.isArray(obj.stages)||![...obj.top,...obj.stages].every(r=>/^[\u4e00-\u9fff]{2}-[0-9A-F]{6}$/.test(r.name)&&Number.isInteger(r.best)&&Number.isInteger(r.rank)))throw Error()
   profile=obj
   const before=state.records.length,oldBest=state.best
   const union=new Map([...obj.records,...state.records].map(r=>[r.time,r]))
   state.records=Array.from(union.values()).sort((a,b)=>a.time-b.time)
   state.best=Math.max(state.best,obj.best);state.plays=Math.max(state.plays,obj.plays)
   let count=0
   for(const r of state.records)if(r.n===count&&r.ok&&count<6)count++
   let moved=state.done<count
   state.done=Math.max(count,state.done)
   if(moved&&!run&&!pop.open)sel=Math.min(5,state.done)
   cloudStatus='已同步到服务器'
   save(false)
   if((moved||before!==state.records.length||state.best!==oldBest)&&!pop.open&&['cup','home','game','map'].includes(view))render()
  }catch{cloudStatus=stored?'离线 · 等待同步':'未连接 · 仅本页有效'}
  finally{clearTimeout(tm);showStatus()}
 })
}
function rankButton(){return button('rank','好友排行榜',icon('cup',18)+'好友排行榜 '+icon('right',15),'rankbtn')}
window.addEventListener('online',()=>syncNow())
