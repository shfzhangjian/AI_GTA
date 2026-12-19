const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const act=(id,body,cls='',name='')=>'<button class="'+cls+'" data-act="'+id+'" '+(name?'title="'+name+'" aria-label="'+name+'"':'')+'>'+body+'</button>';
const pic=i=>'<i class="pic p'+i+'"></i>';
const icons={
sun:'<path stroke="#e79738" d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/><circle fill="#ffd569" stroke="#ec963c" cx="12" cy="12" r="6.7"/>',
settings:'<path d="M10 2h4l.8 2.5 1.9.8 2.4-1.1 2.5 3-1.3 2.4.6 1.8 2.1 1v3l-2.5.8-1.1 1.9.5 2-3.1 1.9-2.3-1.6-2 .2L11 23l-3.4-1 .1-2.7-1.9-1.4-2.5.4L1.6 15l2-1.8v-2L1.5 9 3.4 6l2.5.5 2.5-1.6z" transform="translate(.5 -.2) scale(.95)"/><circle cx="12" cy="12" r="3.5"/>',
undo:'<path d="M9 4 3 10l6 6M4 10h10q7 0 7 8v1"/>',
redo:'<path d="m15 4 6 6-6 6m5-6H10q-7 0-7 8v1"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',
check:'<path d="m4 12 5.5 5.5L20 6"/>',
done:'<circle cx="12" cy="12" r="10" fill="#75b787" stroke="none"/><path stroke="white" d="m6 12 4 4 8-8"/>',
empty:'<circle cx="12" cy="12" r="9" fill="#fffaf3" stroke="#dfa49e"/>',
heart:'<path d="M12 21S1.5 14.2 1.5 8A5.6 5.6 0 0 1 12 5.2 5.6 5.6 0 0 1 22.5 8C22.5 14.2 12 21 12 21Z" fill="currentColor" stroke="none"/>'
};
function ico(id){return '<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.3">'+icons[id]+'</svg>'}
const colors=['#ff739c','#f04762','#ffa778','#ffda76','#71dcc2','#77c5ff','#b494f6','#fffaf0'];
const names=['草莓粉','樱桃红','蜜桃橘','蜂蜜黄','薄荷绿','晴空蓝','香芋紫','奶油白'];
const fingers=['小指','无名指','中指','食指','拇指'];
const tools=['上色','闪粉','贴饰','卸甲'];
const gems=['爱心','星星','小花','月牙','水钻','蝴蝶结','贝壳','樱桃'];
const shines=['金砂','银雪','粉钻','星河','青萤','蜜糖','幻彩','玫瑰'];
const lights=['#ffda59','#ffffff','#ff8bbb','#bda2ff','#64ffdf','#ffae50','#97e6ff','#ff6686'];
// Guest, wish, recipe, shade name, charm, required finger, glitter, reaction
const orders=[
['草莓兔 · 莓莓','要五颗草莓糖一样的粉指甲，再贴一颗爱心吧！',[0],'草莓粉',0,-1,-1,'太甜啦！我要把它画在新蛋糕上。'],
['月亮魔女 · 露娜','昨晚把月亮睡丢了…调个暮色紫，在中指补一弯月牙吧！',[0,5],'暮色紫',3,2,-1,'找到了！原来它在我手上。'],
['青蛙公主 · 泡泡','王冠又掉进池塘啦。要薄荷绿，加一层金砂闪粉！',[4],'薄荷绿',-1,-1,0,'比我的小王冠还要闪亮！'],
['小吸血鬼 · 绮绮','今天戒番茄汁！调个莓果紫，给无名指加水钻。',[1,6],'莓果紫',4,1,-1,'我能在水钻里看见自己吗？'],
['蜜蜂邮差 · 蜜露','今天有一百封花信要送。蜂蜜黄配小花，拜托啦！',[3],'蜂蜜黄',2,-1,-1,'第一封花信送给你！'],
['雪狐 · 铃音','能把初雪封进指尖吗？要冰川蓝、银雪和食指星星。',[5,7],'冰川蓝',1,3,1,'连尾巴尖都凉丝丝的。'],
['辣椒魔王 · 焰焰','地狱火锅店开业，来个火焰橘！再给拇指贴樱桃。',[1,3],'火焰橘',7,4,-1,'好耶，今天的锅底免单！'],
['人鱼歌手 · 汐汐','要浅海蓝配幻彩闪粉，小指藏一枚贝壳，能听见海吗？',[4,5],'浅海蓝',6,0,6,'下一首安可曲，唱给玥玥！'],
['梦境羊 · 绵绵','想要梦幻的云朵紫，撒满星河，再系一个蝴蝶结。',[6,7],'云朵紫',5,-1,3,'今晚送你一个草莓味的梦。']
];
const key='yueyue-salon-v1', blank=()=>Array.from({length:5},()=>({c:'',g:-1,s:-1}));
let state={count:0,coins:120,rep:0,level:[0,0,0],cartoon:true,sound:true,nails:blank(),custom:'',book:[],result:null};
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('浏览器未允许存档，进度仅在本次有效')}}
let tool=0,choice=[state.custom?8:0,0,0,0],undo=[],redo=[],drops=[],audio,toastTimer;
const modal=$('#modal');
function tone(freq=620,len=.13,delay=0){
 if(!state.sound||!window.AudioContext)return;
 audio??=new AudioContext();
 const osc=audio.createOscillator(),g=audio.createGain(),start=audio.currentTime+delay;
 osc.frequency.value=freq;osc.connect(g);g.connect(audio.destination);
 g.gain.setValueAtTime(.065,start);g.gain.exponentialRampToValueAtTime(.0001,start+len);
 osc.start(start);osc.stop(start+len);
}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2100)}
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function mix(arr){return arr.length?'#'+[0,1,2].map(k=>Math.round(arr.reduce((s,i)=>s+rgb(colors[i])[k],0)/arr.length).toString(16).padStart(2,'0')).join(''):''}
function order(){
 let i=state.count%9,[name,line,recipe,shade,s,f,g,thanks]=orders[i];
 let cycle=Math.floor(state.count/9);
 if(cycle){
  let a=(cycle+i)%8,b=(a+1+(cycle+i*3)%7)%8;
  recipe=[a,b];shade='特调 '+(i+1)+' 号';s=(i+cycle)%8;f=(i+cycle)%5;g=(i*3+cycle)%8;
  line='这次想换个新配色，调一罐专属的颜色吧！';
 }
 return {i,name,line,recipe,shade,s,f,g,thanks,color:mix(recipe),base:60+10*recipe.length+10*(s>=0)+15*(g>=0)+5*(f>=0)+10*state.level[0]};
}
const shapes=[
[430,623,40,98,18,'M423 588 C430 571 458 577 456 597 C455 618 430 679 411 671 C398 665 413 608 423 588Z'],
[594,793,51,112,6,'M574 755 C579 728 617 734 619 760 C622 791 611 852 588 850 C560 848 567 786 574 755Z'],
[765,858,56,123,-2,'M738 821 C740 790 780 789 788 811 C799 839 795 919 767 920 C740 921 733 849 738 821Z'],
[957,791,51,112,-12,'M928 764 C924 737 960 726 972 747 C984 768 995 841 971 846 C951 851 933 803 928 764Z'],
[1124,494,45,121,-33,'M1087 466 C1083 447 1103 433 1119 448 C1139 467 1174 542 1159 546 C1144 553 1093 496 1087 466Z']
];
const charmPaths=[
'<path fill="#ff4677" d="M0 16C-35-7-9-24 0-10C9-24 35-7 0 16Z"/>',
'<path fill="#ffdb4a" d="M0-18L6-6 18-5 9 4 11 17 0 11-11 17-9 4-18-5-6-6Z"/>',
Array.from({length:5},(_,i)=>'<ellipse rx="6.3" ry="10" cy="-9" fill="#fff6ef" stroke="#fcb492" transform="rotate('+i*72+')"/>').join('')+'<circle r="6" fill="#ffbd43"/>',
'<path fill="#ffcf5f" d="M7-17A18 18 0 1 0 17 9Q-11 11 7-17Z"/>',
'<path fill="#a6faff" d="M-18-6 -9-15 9-15 18-6 0 16Z"/><path d="M-18-6H18M0 16-7-6 0-15 7-6 0 16" fill="#aca4ff" stroke-width="1.5"/>',
'<path fill="#fd6187" d="M0-3Q-22-24-17 4Q-16 14-5 6L-12 17-3 15 0 4 6 16 13 17 6 5Q22 14 17-10Q16-17 0-3Z"/><circle r="5" fill="#ffdc84"/>',
'<path fill="#ffbada" d="M-6 14Q-29-8-13-11Q-10-18-4-15Q1-20 5-15Q14-16 14-10Q26-5 6 14Z"/><path d="M0 12V-14M-2 11-10-10M3 11 10-9" fill="none"/>',
'<path d="M-10 6 3-14 10 5M3-14Q15-16 15-9Z" stroke="#538f52" fill="#88df73"/><circle cx="-9" cy="7" r="8" fill="#fe3758"/><circle cx="9" cy="7" r="8" fill="#fe3758"/>'
];
function charm(i){return '<g stroke="white" stroke-width="2.6" stroke-linejoin="round" style="filter:drop-shadow(0px 1.6px 1px #6e334b80)">'+charmPaths[i]+'<ellipse fill="white" stroke="none" rx="2.4" ry="3.2" cx="-7" cy="-6"/></g>'}
const sticker=i=>'<svg viewBox="-22 -22 44 44">'+charm(i)+'</svg>';
function glitter(i){
 return Array.from({length:95},(_,j)=>{
 let x=Math.sin(18.73*j+9)*24,y=Math.cos(35.3*j+12)*60,c=j%3===0?'white':lights[i];
 return '<g transform="translate('+x+' '+y+')" fill="'+c+'">'+(j%8?'<circle r="'+(.55+j%5*.34)+'" opacity=".85"/>':'<path d="M0-5 1-1 5 0 1 1 0 5-1 1-5 0-1-1Z"/>')+'</g>'
 }).join('')
}
function drawNails(){
 $('#nails').innerHTML='<defs><linearGradient id="gloss"><stop stop-color="#570524" stop-opacity=".34"/><stop offset=".13" stop-color="white" stop-opacity=".21"/><stop offset=".45" stop-color="white" stop-opacity=".03"/><stop offset=".84" stop-color="#71032a" stop-opacity=".16"/><stop offset="1" stop-color="white" stop-opacity=".34"/></linearGradient><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#92253a" stop-opacity=".19"/><stop offset=".36" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#fffce4" stop-opacity=".36"/></linearGradient></defs>'+
 shapes.map(([x,y,w,h,a,d],i)=>{
 const {c,g,s}=state.nails[i],tr='translate('+x+' '+y+') rotate('+a+')';
 return `<g><clipPath id="c${i}"><path d="${d}"/></clipPath><g clip-path="url(#c${i})">
 <g transform="${tr} scale(${w/50} ${h/110})">
 ${c?`<rect x="-34" y="-60" width="68" height="120" fill="${c}" opacity=".96"/><rect x="-27" y="-60" width="54" height="120" fill="url(#gloss)"/><rect x="-36" width="72" y="-56" height="112" fill="url(#fade)"/>`:''}
 ${g>=0?glitter(g):''}
 ${c?'<path d="M-16-35Q-14-49-10-45Q-8-43-11-31L-15-5Z" fill="white" opacity=".9"/><ellipse cx="-1" cy="-43" rx="10" ry="3" fill="white" opacity=".28"/><path d="M16 3Q17 27 5 44" stroke="white" opacity=".44" stroke-width="1.7" fill="none"/>':''}
 </g>${s>=0?'<g transform="'+tr+' scale('+w/52+')">'+charm(s)+'</g>':''}
 </g><path d="${d}" fill="none" class="target" stroke="${c?'#a436504d':'none'}" stroke-width="1.6"/>
 <ellipse tabindex="0" role="button" aria-label="${fingers[i]}" data-nail="${i}" class="hit" transform="${tr}" rx="52" ry="84"/></g>`
 }).join('');
}
function burst(i){
 const rect=$('#art').getBoundingClientRect(),[x,y]=shapes[i];
 for(let j=0;j<12;j++){
 const b=document.createElement('b'),ang=j*Math.PI/6;
 b.style.cssText='left:'+(rect.left+x*rect.width/1586)+'px;top:'+(rect.top+y*rect.height/992)+'px;width:1.5rem;height:1.5rem;--x:'+Math.cos(ang)*5+'rem;--y:'+Math.sin(ang)*5+'rem;background:'+['white','#fff392','#fff5f8'][j%3];
 $('#fx').append(b);setTimeout(()=>b.remove(),800)
 }
}
function jar(color,i){
 const id='jar'+i;
 return `<svg viewBox="0 0 96 80" class="jar"><defs>
 <linearGradient id="${id}rim"><stop stop-color="#c27559"/><stop offset=".09" stop-color="#ffeaa4"/><stop offset=".19" stop-color="#fffcec"/><stop offset=".37" stop-color="#edb169"/><stop offset=".64" stop-color="#fff3b8"/><stop offset=".88" stop-color="#c88a4b"/><stop offset="1" stop-color="#fffddd"/></linearGradient>
 <linearGradient id="${id}body"><stop stop-color="#6a1a28" stop-opacity=".46"/><stop offset=".13" stop-color="#fff" stop-opacity=".55"/><stop offset=".27" stop-color="#fff" stop-opacity=".08"/><stop offset=".71" stop-color="#fff" stop-opacity=".05"/><stop offset=".92" stop-color="#791432" stop-opacity=".36"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient>
 <linearGradient id="${id}gel" x2=".2" y2="1"><stop stop-color="#821530" stop-opacity=".38"/><stop offset=".62" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".36"/></linearGradient>
 <path id="${id}pot" d="M6 33 Q4 27 12 24 H84Q92 27 90 33L89 56C86 82 10 82 7 56Z"/>
 </defs>
 <use href="#${id}pot" fill="${color}" stroke="#b9706b" stroke-width="2"/><use href="#${id}pot" fill="url(#${id}body)"/>
 <path d="M8 53C15 75 81 75 88 53V58C79 80 16 80 8 58Z" fill="url(#${id}rim)"/>
 <path d="M7 32C13 53 83 53 89 32L89 38C80 59 15 59 7 38Z" fill="url(#${id}rim)" stroke="#be7b5b" stroke-width="1"/>
 <path d="M9 22C9 1 87 1 87 22V30C85 54 10 54 9 30Z" fill="url(#${id}rim)" stroke="#b77962" stroke-width="1.6"/>
 <ellipse cx="48" cy="22" rx="39" ry="17.8" fill="#fff4d2" stroke="#dc945e" stroke-width="1.6"/>
 <ellipse cx="48" cy="22" rx="34.5" ry="14" fill="${color}" stroke="#b66e54" stroke-width="1.4"/><ellipse cx="48" cy="22" rx="34.5" ry="14" fill="url(#${id}gel)"/>
 <path d="M22 22Q24 17 37 15" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/><ellipse cx="43" cy="14" rx="2.2" ry="1.8" fill="white"/>
 <path d="M55 31Q68 30 74 24" stroke="white" opacity=".67" stroke-width="2.6" stroke-linecap="round" fill="none"/>
 <path d="M48 65Q32 55 42 52Q46 51 48 55Q53 48 58 54Q61 58 48 65" fill="url(#${id}rim)" stroke="#b8744a" stroke-width=".9"/>
 <path d="M16 42L17 54" stroke="white" stroke-width="3.5" stroke-linecap="round" opacity=".82"/></svg>`
}
function palette(){
 $('#nails').dataset.tool=tool;$('#tools').innerHTML=tools.map((t,i)=>act('tool-'+i,pic(i+1)+t,tool===i?'active':'')).join('');
 let items=tool===0?[...names,...(state.custom?['自调色']:[])]:tool===1?shines:tool===2?gems:['卸除全部','只卸贴饰','只卸闪粉','只卸底色'];
 $('#palette').className='mode'+tool;
 $('#palette').innerHTML=items.map((t,i)=>{
 let art=tool===0?jar(colors[i]||state.custom,i):tool===1?'<span class="dust" style="--c:'+lights[i]+'">✦<em>✧</em></span>':tool===2?'<span class="sticker">'+sticker(i)+'</span>':pic([4,3,2,1][i]);
 return act('pick-'+i,art+t,choice[tool]===i?'chosen':'')
 }).join('');
}
const dot=color=>'<i class="dot" style="--c:'+color+'"></i>';
function checks(){
 const q=order(),n=state.nails;
 const matches=n.filter(x=>x.c&&Math.hypot(...rgb(x.c).map((v,j)=>v-rgb(q.color)[j]))<=14).length;
 let rows=[{good:matches===5,text:q.shade+' × 5',art:dot(q.color),v:matches/5}];
 if(q.s>=0){
 const good=n.some((x,i)=>x.s===q.s&&(q.f<0||q.f===i));
 rows.push({good,text:(q.f<0?'任一指':fingers[q.f])+' · '+gems[q.s],art:'<i class="gem">'+sticker(q.s)+'</i>',v:+good})
 }
 if(q.g>=0){
 const count=n.filter(x=>x.g===q.g).length;
 rows.push({good:count===5,text:shines[q.g]+'闪粉 × 5',v:count/5,art:'<i class="gem glitter" style="--c:'+lights[q.g]+'">✦</i>'})
 }
 return rows;
}
function status(){
 const q=order(),done=state.nails.filter(x=>x.c).length;
 $('#game').classList.toggle('real',!state.cartoon);
 $('#day').innerHTML=ico('sun')+'第 '+(1+Math.floor(state.count/3))+' 天';
 $('#money').innerHTML=pic(8)+state.coins;
 $('#menu').innerHTML=act('bakery','<i class="food shopIcon"></i>糕点店','round shop bakeEntry','前往糕点店')+act('shop',pic(6)+'布置','round shop','布置店铺与经营升级')+act('book',pic(7),'round','顾客手账')+act('settings',ico('settings'),'round','设置');
 if($('#client').dataset.id!==String(state.count)){
 $('#client').dataset.id=state.count;
 $('#client').innerHTML='<div class="face portrait p'+q.i+'"></div><div class="paper"><div class="name">'+q.name+'</div><p>'+q.line+'</p><div class="tags"></div><div class="reward">基础报酬 '+pic(8)+'<strong>'+q.base+'</strong></div></div>'
 }
 $('.tags').innerHTML=checks().map((r,i)=>act(i===0?'recipe':'guide-'+i,r.art+r.text+ico(r.good?'done':'empty'),'tag'+(r.good?' good':''))).join('');
 $('#quick').innerHTML=act('undo',ico('undo'),'quick','撤销')+act('redo',ico('redo'),'quick','重做');
 $('#quick button').disabled=!undo.length;$('#quick button:last-child').disabled=!redo.length;
 $('#action').innerHTML='<small>已上色　'+done+' / 5</small>'+act('finish',ico('check')+'完成<span>美甲</span>','primary');
 drawNails()
}
function record(){
 undo.push(structuredClone(state.nails));if(undo.length>70)undo.shift();redo=[]
}
function paint(i){
 if(i<0||state.result||modal.open)return;
 const n=state.nails[i],old=JSON.stringify(n),v=choice[tool],updated={...n};
 if(tool===0)updated.c=colors[v]||state.custom;
 if(tool===1)updated.g=v;
 if(tool===2)updated.s=v;
 if(tool===3){if(!v||v===1)updated.s=-1;if(!v||v===2)updated.g=-1;if(!v||v===3)updated.c=''}
 if(old===JSON.stringify(updated))return;
 record();state.nails[i]=updated;burst(i);tone(520+65*i+tool*100,.26);status();save();
 if(undo.length===1&&state.count===0)toast('按住划过其他指甲，接着上色吧');
 if(checks().every(r=>r.good)){tone(1046,.35,.12);toast('愿望全部达成，可以交单啦！')}
}
let brushing=false;
function brush(e){
 const rect=$('#art').getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*1586,y=(e.clientY-rect.top)/rect.height*992;
 const i=shapes.findIndex(([cx,cy,w,h,a])=>{
 let t=a*Math.PI/180,dx=x-cx,dy=y-cy;
 return Math.hypot((dx*Math.cos(t)+dy*Math.sin(t))/54,(dy*Math.cos(t)-dx*Math.sin(t))/86)<1
 });
 paint(i);
}
$('#nails').onpointerdown=e=>{brushing=true;e.currentTarget.setPointerCapture(e.pointerId);brush(e)};
$('#nails').onpointermove=e=>{if(brushing)brush(e)};
$('#nails').onlostpointercapture=()=>brushing=false;
$('#nails').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();let i=+e.target.dataset.nail;paint(i);$$('.hit')[i]?.focus()}};
function historyStep(back){
 let from=back?undo:redo,to=back?redo:undo;
 if(!from.length)return;
 to.push(state.nails);state.nails=from.pop();status();save()
}
function panel(title,body,close=true){
 modal.innerHTML='<div class="panel">'+(close?act('close',ico('close'),'close','关闭'):'')+'<h2>'+title+'</h2>'+body+'</div>';
 modal.oncancel=e=>{if(!close)e.preventDefault()};
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function formula(q){
 return q.recipe.map(i=>dot(colors[i])+names[i]+' 1 滴').join(' ＋ ');
}
function mixer(){
 const q=order(),c=mix(drops);
 panel('魔法调色罐','<div class="hint">客人想要 '+dot(q.color)+q.shade+'</div><div class="recipe">'+formula(q)+'</div>'+
 '<div class="bowl" style="--c:'+(c||'#fbe7de')+'"><i></i></div><p class="info">'+(c?(c===q.color?'调对啦！':'当前配色')+'　'+drops.length+' / 12 滴':'点击下方色珠，每次加入一滴')+'</p>'+
 '<div class="drops">'+colors.map((x,i)=>act('drop-'+i,dot(x)+names[i]+(drops.includes(i)?'<b>'+drops.filter(a=>a===i).length+'</b>':''))).join('')+'</div>'+
 '<div class="row">'+act('empty','清空','soft')+act('minus','减一滴','soft')+act('use','装罐使用','primary')+'</div>');
 for(let id of ['empty','minus','use'])$('[data-act="'+id+'"]').disabled=!drops.length;
}
function showShop(){
 const upgrades=[['招牌灯箱','每单基础报酬增加 10 金币',6],['星光灯','每笔满分小费增加 15 金币',2],['会员手账','每天打烊多收 40 金币',7]];
 panel('玥玥的小店','<div class="row">声誉 ♥ '+state.rep+'　 ·　 已接待 '+state.count+' 位　 <span class="cost">'+pic(8)+state.coins+'</span></div>'+
 upgrades.map(([title,desc,p],i)=>{
 let l=state.level[i],cost=price(i);
 return '<div class="option">'+pic(p)+'<div><b>'+title+'　Lv.'+l+'</b><small>'+desc+'</small></div>'+act('buy-'+i,l>=3?'已满级':pic(8)+cost,'soft')+'</div>'
 }).join('')+'<p class="info">每摆出一件购买的家具，满分小费增加 3 金币。<br>当前装潢加成 +'+decorBonus()+' 金币 · 每天接待 3 位客人</p>');
 $$('.option button').forEach((b,i)=>b.disabled=state.level[i]>=3||state.coins<price(i));
}
function price(i){return [100,130,150][i]*(1+state.level[i])}
function book(){
 panel('顾客手账','<p class="info">已相遇 '+Math.min(9,state.count+1)+' / 9　 ·　 记录每位客人的最高评价</p><div class="collection">'+orders.map(([name],i)=>'<div class="'+(state.count<i?'unknown':'')+'"><div class="face p'+i+'"></div><b>'+(state.count<i?'未相遇':name)+'</b><small>'+(state.book[i]?'★'.repeat(state.book[i]):i===order().i?'接待中':'♡')+'</small></div>').join('')+'</div>')
}
function settings(){
 panel('店铺设置','<div class="row">'+act('art',state.cartoon?'画风 · 卡通':'画风 · 写实','soft')+act('audio',state.sound?'音效 · 开':'音效 · 关','soft')+'</div><div class="guide"><b>店长小贴士</b><p>选一罐美甲胶，点击或划过五片指甲。点愿望单中的色块可查看调色配方。</p><p>右侧工具能加闪粉、贴饰或卸甲。贴饰只需一枚，闪粉要涂满五指。</p><p>同一片指甲可以叠加底色、闪粉和贴饰。用箭头撤销或重做，也可以按 Ctrl + Z 或 Ctrl + Y。</p><p>满足全部愿望能拿到最高小费。点小店升级，点手账查看客人评价。</p></div><p class="info">进度自动保存在当前浏览器</p>')
}
function finish(confirm=false){
 const q=order(),rows=checks(),n=state.nails.filter(x=>x.c).length;
 if(n<5){toast('还有 '+(5-n)+' 片指甲没上色，选好颜色再点指甲吧');tool=0;palette();return}
 const perfect=rows.every(r=>r.good);
 if(!perfect&&!confirm){
 panel('还有愿望未完成','<p class="info">'+rows.filter(r=>!r.good).map(r=>r.text).join('　·　')+'</p><p>现在交单会减少收入和评价。</p><div class="row">'+act('submit','直接交单','soft')+act('close','继续美甲','primary')+'</div>');return
 }
 let score=rows[0].v*.6+.4*rows.slice(1).reduce((s,r)=>s+r.v,0)/(rows.length-1);
 const stars=perfect?5:Math.min(4,1+Math.round(score*4)),base=Math.round(q.base*(.4+.6*score)),tip=perfect?30+state.level[1]*15+decorBonus():0,night=state.count%3===2,bonus=night?50+state.level[2]*40:0;
 state.coins+=base+tip+bonus;state.rep+=stars;
 state.book[q.i]=Math.max(stars,state.book[q.i]||0);
 state.result={stars,base,tip,bonus,night};save();status();showResult();
 [523,659,784,1047].forEach((f,i)=>tone(f,.46,i*.1));
}
function showResult(){
 const q=order(),{stars,base,tip,bonus,night}=state.result;
 panel(stars===5?'完美美甲！':'美甲完成','<div class="face result p'+q.i+'"></div><div class="stars">'+'★'.repeat(stars)+'<span>'+'★'.repeat(5-stars)+'</span></div><p>'+(stars===5?q.thanks:'谢谢玥玥，下次想更接近我的愿望哦！')+'</p><div class="cost">'+pic(8)+' +'+(base+tip+bonus)+'</div><p class="info">服务费 '+base+'　小费 '+tip+(night?'　打烊奖励 '+bonus:'')+'　声誉 +'+stars+'</p><div class="row">'+act('next',night?'第 '+(2+Math.floor(state.count/3))+' 天 · 开店':'接待下一位','primary')+'</div>',false)
}
function next(){
 modal.close();state.count++;state.result=null;state.nails=blank();undo=[];redo=[];drops=[];choice=[0,0,0,0];tool=0;save();status();palette();
 if(order().recipe.length>1)toast('点左下角调色罐，试试客人的专属配方')
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-act]');if(!btn)return;
 const [id,k]=btn.dataset.act.split('-'),i=+k;
 tone(740,.075);
 switch(id){
 case 'close':modal.close();break;
 case 'tool':tool=i;palette();break;
 case 'pick':choice[tool]=i;palette();break;
 case 'undo':case 'redo':historyStep(id==='undo');break;
 case 'mix':case 'recipe':mixer();break;
 case 'guide':tool=order().s>=0&&i===1?2:1;choice[tool]=tool===2?order().s:order().g;palette();toast(tool===1?'已选好闪粉，点涂五指':'已选好贴饰，点一下'+(order().f<0?'任意指甲':fingers[order().f]));break;
 case 'drop':if(drops.length<12){drops.push(i);tone(360+drops.length*46,.25);mixer();$('.bowl').animate([{transform:'rotate(-5deg)'},{transform:'rotate(4deg)'},{transform:'rotate(0)'}],250)}else $('.info').textContent='调色罐已满，最多 12 滴';break;
 case 'empty':drops=[];mixer();break;
 case 'minus':drops.pop();mixer();break;
 case 'use':state.custom=mix(drops);drops=[];tool=0;choice[0]=8;modal.close();palette();save();toast('自调色已选中，点击指甲上色');break;
 case 'shop':studio();break;
 case 'buy':if(state.coins>=price(i)&&state.level[i]<3){state.coins-=price(i);state.level[i]++;tone(980,.38,.07);save();status();roomTools();showShop()}break;
 case 'book':book();break;
 case 'settings':settings();break;
 case 'audio':state.sound=!state.sound;save();settings();break;
 case 'art':state.cartoon=!state.cartoon;save();status();settings();break;
 case 'finish':case 'submit':finish(id==='submit');break;
 case 'next':next();break;default:if($('#studio'))decorate(id,i);
 }
});
document.addEventListener('keydown',e=>{
 if(!modal.open&&!$('#bakery')&&!$("#studio")&&(e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();historyStep(e.key.toLowerCase()==='z'&&!e.shiftKey)}
});
$('.glints').innerHTML=[[36,10],[72,19],[84,27],[27,85],[72,67],[17,88],[63,51],[37,52],[24,33],[58,87]].map(([x,y],i)=>'<i style="left:'+x+'%;top:'+y+'%;width:2.2rem;height:2.2rem;animation-delay:-'+(i*.7)+'s"></i>').join('');



// Each item stores its own placement in percentages of the room.
const inventory=[
 ['美甲桌',0,28,45,60,1,48,416,352],
 ['贝壳椅',0,15,60,71,460,33,326,369],
 ['展示柜',0,19,72,45,872,7,350,407],
 ['猫咪盆栽',60,10,85,67,31,424,347,395],
 ['蕾丝地毯',80,44,48,75,391,493,470,264],
 ['落地灯',120,12,24,49,927,419,245,405],
 ['蝴蝶结镜',90,14,43,25,6,841,407,406],
 ['软软兔',160,9,16,63,429,851,378,390],
 ['薄荷沙发',220,24,17,64,817,866,437,363]
];
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const defaults=i=>({on:true,scale:1,x:inventory[i][3],y:inventory[i][4],flip:false});
state.room??=inventory.map((ar,i)=>i<3?defaults(i):null);
state.layers??=[4,6,5,2,8,3,0,1,7];
let sel=-1,drag=null;
function sprite(i){
 const [,,,,,x,y,w,h]=inventory[i];
 return 'style="--size:'+125400/w+'% '+125400/h+'%;--pos:'+x*100/(1254-w)+'% '+y*100/(1254-h)+'%;--ratio:'+w/h+';--ar:'+w+'/'+h+'"'
}
function place(i){
 const el=$('#obj'+i),r=state.room[i],box=$('#room').getBoundingClientRect();
 let width=inventory[i][2]*r.scale;
 const max=box.height/box.width*inventory[i][7]/inventory[i][8]*85;
 width=Math.min(max,width*(box.width<box.height?1.38:1));
 const height=width*inventory[i][8]/inventory[i][7]*box.width/box.height;
 r.x=clamp(r.x,width/2,100-width/2);r.y=clamp(r.y,height/2,100-height/2);
 el.style.width=width+'%';el.style.left=r.x+'%';el.style.top=r.y+'%';
 el.firstChild.style.transform=r.flip?'scaleX(-1)':'';
}
function roomTools(){
 $('#edit').innerHTML=sel<0?'拖动家具自由布置　·　点击下方家具购买或摆放':
 inventory[sel][0]+act('smaller','缩小')+act('larger','放大')+act('flip','翻转')+act('front','置顶')+act('back','置底')+act('store','收起');
 $('#catalog').innerHTML=inventory.map(([title,cost],i)=>act('item-'+i,'<div class="thumb"><i class="sample" '+sprite(i)+'></i></div>'+title+'<small>'+(state.room[i]?state.room[i].on?'已摆放':'摆放':pic(8)+cost)+'</small>',sel===i?'chosen':'')).join('');
 $('#studio .hud').innerHTML=pic(8)+state.coins
}
function renderRoom(){
 $('#room').style.setProperty('--wall',wallColors[state.wall]);$('#room').innerHTML=state.layers.filter(i=>state.room[i]?.on).map(i=>'<div class="furn '+(sel===i?'sel':'')+'" id="obj'+i+'" data-obj="'+i+'"><i '+sprite(i)+'></i></div>').join('');
 state.room.forEach((r,i)=>{if(r?.on)place(i)});roomTools()
}
const walls=['草莓奶霜','薄荷苏打','丁香花茶','蜜桃奶黄'];
const wallColors=['#ffadac','#98dcc9','#cbb2ee','#ffd78e'];
state.wall??=0;
function decorBonus(){return state.room.slice(3).filter(r=>r?.on).length*3}
function studio(){
 sel=-1;
 $('#game').insertAdjacentHTML('beforeend','<section id="studio"><div id="room"></div><div class="studioBar">'+act('leave','‹ 返回美甲','primary')+act('upgrade','经营升级','soft')+act('wall','换墙纸','soft')+act('reset','整理布局','soft')+'<div class="hud"></div></div><div id="edit"></div><footer id="catalog"></footer></section>');
 renderRoom();
 const room=$('#room');
 room.onpointerdown=e=>{
 let item=e.target.closest('.furn');
 sel=item?+item.dataset.obj:-1;
 $$('.furn').forEach(el=>el.classList.toggle('sel',el===item));roomTools();
 if(!item)return;
 const r=state.room[sel];
 drag={x:e.clientX,y:e.clientY,left:r.x,top:r.y,rect:room.getBoundingClientRect()};
 room.setPointerCapture(e.pointerId)
 };
 room.onpointermove=e=>{
 if(!drag||sel<0)return;
 let r=state.room[sel];
 r.x=drag.left+100*(e.clientX-drag.x)/drag.rect.width;r.y=drag.top+100*(e.clientY-drag.y)/drag.rect.height;place(sel)
 };
 room.onlostpointercapture=()=>{drag=null;save()};
}
window.addEventListener('resize',()=>{if($('#studio'))renderRoom()});
function decorate(id,i){
 const r=state.room[sel];
 switch(id){
 case 'leave':$('#studio').remove();sel=-1;save();status();return;
 case 'upgrade':showShop();return;
 case 'wall':panel('墙纸配色','<div class="row wallBtns">'+walls.map((name,k)=>act('wallpaper-'+k,dot(wallColors[k])+name,k===state.wall?'primary':'soft')).join('')+'</div>');return;case 'wallpaper':state.wall=i;modal.close();break;case 'reset':panel('整理布局','<p>将已摆放的家具恢复到推荐位置和大小？</p><div class="row">'+act('close','取消','soft')+act('tidy','整理','primary')+'</div>');return;
 case 'tidy':state.room=state.room.map((v,k)=>v?.on?defaults(k):v);state.layers=[4,6,5,2,8,3,0,1,7];sel=-1;modal.close();break;
 case 'item':
 if(!state.room[i]){
 const price=inventory[i][1],enough=price<=state.coins;
 panel(inventory[i][0],'<div class="preview"><i class="sample" '+sprite(i)+'></i></div><div class="cost">'+pic(8)+price+'</div><div class="row">'+(enough?act('purchase-'+i,'购买并摆放','primary'):act('close','还差 '+(price-state.coins)+' 金币','soft'))+'</div>');return
 }
 sel=i;state.room[i].on=true;break;
 case 'purchase':
 if(state.room[i]||state.coins<inventory[i][1])return;
 state.coins-=inventory[i][1];state.room[i]=defaults(i);sel=i;modal.close();tone(1046,.32,.1);break;
 case 'store':r.on=false;sel=-1;break;
 case 'front':case 'back':state.layers=state.layers.filter(k=>k!==sel);state.layers[id==='front'?'push':'unshift'](sel);break;
 case 'flip':r.flip=!r.flip;break;
 case 'smaller':case 'larger':r.scale=clamp(r.scale+(id==='larger'?.1:-.1),.5,1.6);break;
 default:return
 }
 renderRoom();save()
}




status();palette();if(state.result)showResult();
