// The two stores use one wallet. A saved batch is independent of the nail order.
(()=>{
const fresh=()=>({counts:[0,0,0,0,0],step:0,base:-1,cream:-1,fruit:-1,stirs:0,bonus:0});
const b=state.bakery??={open:false,count:0,batch:fresh(),album:[],paid:null};
const stock=['面粉','鸡蛋','牛奶','黄油','砂糖','鲜奶油','巧克力','抹茶粉','草莓','蓝莓','芒果'];
const bases=['海绵蛋糕','酥皮挞','厚松饼'],creams=['原味','巧克力','抹茶'],fruits=stock.slice(8);
const formulas=[[1,2,0,0,1],[2,1,0,1,1],[1,1,1,0,0]];
const wishes=['今天是兔子茶会，要一份','想边看星星边吃一份','池塘派对还缺一份','想给小蝙蝠们带一份','送完信啦，我想吃一份','雪山上也能吃到','请给我这位魔王来一份','演唱会前想要一份','今晚的甜梦里要有'];
const messages=['这一口就是茶会的主角！','星星都被香味吸引过来啦。','池塘里的朋友们一定喜欢！','小蝙蝠们开心得倒挂起来了！','好甜呀，比花蜜还香。','要和我的九条尾巴一起分享！','本魔王宣布，这是今日最佳甜品！','我想为它唱一首甜甜的歌。','呼……梦里还有一块。'];
const bookName=(base,c,f)=>fruits[f]+(c?creams[c]:'奶油')+bases[base];
const code=(base,c,f)=>base*9+c*3+f;
function ticket(){
 const n=b.count,guest=n%9,round=Math.floor(guest/3),base=n%3;
 const c=(base+round)%3,f=(base+round*2+Math.floor(n/9))%3;
 return {guest,base,c,f,title:bookName(base,c,f),pay:90+[10,20,0][base]+(c?10:0)}
}
const food=(i)=>'<i class="food" style="background-position:'+(i%4)*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>';
const layer=(i,cls)=>'<i class="layer p'+i+' '+cls+'"></i>';
function cake(base,c=-1,f=-1){
 return '<div class="cake base'+base+'">'+layer(base,'bottomCake')+(c<0?'':layer(c+3,'frosting'))+(f<0?'':layer(f+6,'fruit'))+'</div>'
}
const formulaText=i=>formulas[i].map((qty,k)=>qty?stock[k]+'×'+qty:'').filter(Boolean).join('　');
const steps=['配料','搅拌','烘烤','裱花','放水果','交单'];
let ovenStart=0,swipe=null;
function enter(){
 if($('#bakery')||state.result)return;
 $('#toast').classList.remove('show');b.open=true;save();
 $('#game').insertAdjacentHTML('beforeend','<section id="bakery"><div class="kitchen"></div><div class="bTop"></div><aside id="bGuest"></aside><div id="bStage"></div><section id="instructions"></section><footer id="pantry"></footer></section>');
 document.title='玥玥糕点店';
 for(let node of $('#game').children)if(!['bakery','toast','modal'].includes(node.id))node.inert=true;
 render();
 if(b.paid)receipt()
}
function leave(){
 $('#toast').classList.remove('show');b.open=false;save();$('#bakery').remove();document.title='玥玥美甲店';
 for(let node of $('#game').children)node.inert=false;
 status()
}
function render(){
 const {step,counts,base,cream,fruit,stirs}=b.batch,q=ticket();
 $('.bTop').innerHTML='<div class="bTitle">'+food(15)+'玥玥糕点店</div><div class="hud">'+ico('sun')+'第 '+(Math.floor(b.count/3)+1)+' 天</div><div class="hud money">'+pic(8)+state.coins+'</div>'+act('recipes',food(11)+'食谱','round shop')+act('returnSalon',pic(0)+'美甲店','round shop')+act('bSound',state.sound?'♪':'×','round',state.sound?'关闭声音':'开启声音');
 if($('#bGuest').dataset.count!==String(b.count)){
 $('#bGuest').dataset.count=b.count;
 $('#bGuest').innerHTML='<div class="face portrait p'+q.guest+'"></div><div class="paper"><div class="name">'+orders[q.guest][0]+'</div><p>'+wishes[q.guest]+'<strong>'+q.title+'</strong>'+(q.guest===5?'吗？':'！')+'</p>'+cake(q.base,q.c,q.f)+'<div class="reward">订单报酬 '+pic(8)+'<strong>'+q.pay+'</strong></div></div>'
 }
 const match=formulas.findIndex(row=>row.every((v,i)=>v===counts[i]));
 const recipe=formulas[q.base];
 const progress=steps.map((name,i)=>'<span class="'+(step===i?'now':step>i?'past':'')+'">'+(i<step?'✓ ':i+1+' ')+name+'</span>').join('');
 let visual='',hint='',list='',tray='',button='',event='',enabled=true;
 if(step===0){
 visual=food(12)+'<div class="inBowl">'+counts.map((n,i)=>n?'<i class="raw raw'+i+'" style="--n:'+n+'"></i>':'').join('')+'</div>';
 hint='点击下方食材，按配方加入碗中';
 list=recipe.map((qty,i)=>qty||counts[i]?'<div class="amount '+(qty===counts[i]?'ok':counts[i]>qty?'extra':'')+'">'+food(i)+stock[i]+'<b>'+counts[i]+' / '+qty+'</b>'+act('less-'+i,'−','','减一份'+stock[i])+'</div>':'').join('');
 list+='<small>点减号取回食材</small>';
 tray=stock.slice(0,5).map((name,i)=>act('add-'+i,food(i)+name+(counts[i]?'<b>'+counts[i]+'</b>':''),'ingredient'+(counts[i]?' picked':''))).join('');
 event='mixBatter';button='开始搅拌';enabled=match>=0;
 if(match>=0)hint='可以制作'+bases[match]+(match!==q.base?'，和订单不同':'啦！');
 else if(counts.some((x,i)=>x>recipe[i]))hint='有多放的食材，点减号取回';
 }else if(step===1){
 visual=act('whisk',food(13),'whisk','搅拌面糊');
 hint='在碗里滑动，或点击搅拌';
 list='<div class="stirCount">'+stirs+' / 3</div><p>把材料搅成细腻面糊。</p>';
 tray='<div class="benchLabel">'+counts.map((n,i)=>n?food(i)+' × '+n:'').join('')+'</div>';
 event='whisk';button='搅拌一次'
 }else if(step===2){
 visual=food(14);hint='指针进入金色区时出炉，多赚 15 金币';
 list='<p>烤至金黄，趁热取出！</p><small>错过也能正常出炉</small>';
 tray='<div class="heat"><i></i></div>';button='出炉';event='takeOut';
 }else{
 visual=cake(base,cream,fruit);
 const vals=[base,cream,fruit],target=[q.base,q.c,q.f];
 list=target.map((v,i)=>'<div class="bCheck '+(v===vals[i]?'ok':'')+'">'+[bases,creams,fruits][i][v]+(i===1?'奶油':'')+ico(vals[i]===v?'done':'empty')+'</div>').join('');
 if(step===3){
 hint=cream<0?'先加鲜奶油，再选口味':'当前是'+creams[cream]+'奶油，点鲜奶油可恢复原味';
 tray=[5,6,7].map((i,j)=>act('icing-'+j,food(i)+stock[i],'ingredient'+(cream===j||cream>=0&&!j?' picked':''))).join('');
 button='裱花完成';event='frost';enabled=cream>=0
 }else if(step===4){
 hint='挑选一款水果，放在奶油上';
 tray=fruits.map((name,i)=>act('fruit-'+i,food(i+8)+name,'ingredient'+(fruit===i?' picked':''))).join('');
 button='装盘';event='plate';enabled=fruit>=0
 }else{
 const title=bookName(base,cream,fruit);
 hint=title===q.title?'和订单一模一样，可以交单啦！':'和订单不同，可以修改或收藏试做品';
 tray='<div class="benchLabel">'+food(11)+title+'</div>';
 button=title===q.title?'交给客人':'收藏试做品';event='deliver'
 }
 }
 $('#bStage').innerHTML='<div class="steps">'+progress+'</div><div class="bVisual step'+step+'">'+visual+'</div><div class="bHint">'+hint+'</div>';
 $('#instructions').innerHTML='<div class="paper"><h3>'+(step<3?bases[step?base:q.base]:steps[step])+'</h3>'+list+'</div>';
 $('#pantry').innerHTML='<div class="bEdit">'+act('restart','重新制作','soft')+(step>=3?act('revisit',step===3?'重选配料':'上一步','soft'):'')+'</div><div class="ingredients">'+tray+'</div>'+act(event,button,'primary bGo');
 $('.bGo').disabled=!enabled;
 if(step===2){ovenStart=performance.now();$('.heat i').style.animation='scan 1.55s linear infinite alternate'}
}
function showRecipes(){
 const q=ticket();
 panel('玥玥的烘焙食谱','<p>本单需要 <b>'+q.title+'</b></p><div class="formulas">'+bases.map((name,i)=>'<div class="'+(q.base===i?'needed':'')+'">'+cake(i)+'<div><b>'+name+'</b><small>'+formulaText(i)+'</small></div></div>').join('')+'</div><p class="recipeHelp">鲜奶油可以直接裱花，也可以加入巧克力或抹茶粉。最后放上草莓、蓝莓或芒果。</p><div class="row">'+act('collection','糕点图鉴 '+b.album.length+' / 27','soft')+act('close','继续制作','primary')+'</div>')
}
function collection(i=0){
 panel('糕点图鉴 · '+b.album.length+' / 27','<div class="row tabs">'+bases.map((t,j)=>act('cakes-'+j,t,j===i?'primary':'soft')).join('')+'</div><div class="cakeGrid">'+Array.from({length:9},(_,j)=>{
 let c=Math.floor(j/3),f=j%3,known=b.album.includes(code(i,c,f));
 return '<div class="'+(known?'known':'missing')+'">'+cake(i,c,f)+fruits[f]+creams[c]+'</div>'
 }).join('')+'</div><p class="info">完成交单或收藏试做品，即可点亮。</p>')
}
function receipt(){
 const q=ticket(),{gain,bonus,day}=b.paid;
 panel('甜蜜交付！',cake(q.base,q.c,q.f)+'<p>'+messages[q.guest]+'</p><div class="cost">'+pic(8)+' +'+gain+'</div><p class="info">订单 '+q.pay+'　火候奖励 '+bonus+(day?'　打烊奖励 '+day:'')+'　声誉 +5</p><div class="row">'+act('another',day?'新一天 · 开店':'接待下一位','primary')+'</div>',false)
}
function deliver(){
 const {base,cream,fruit,bonus}=b.batch,q=ticket(),id=code(base,cream,fruit);
 if(!b.album.includes(id))b.album.push(id);
 if(id!==code(q.base,q.c,q.f)){
 panel('已收入糕点图鉴',cake(base,cream,fruit)+'<p>'+bookName(base,cream,fruit)+'制作成功！</p><p class="info">客人还在等'+q.title+'，试做品不计报酬。</p><div class="row">'+act('again','再做一份','primary')+'</div>',false);
 b.batch=fresh();save();render();return
 }
 const day=b.count%3===2?50:0,gain=q.pay+bonus+day;
 state.coins+=gain;state.rep+=5;b.paid={gain,day,bonus};save();render();receipt();
 [523,659,784,1047].forEach((n,i)=>tone(n,.4,i*.09))
}
function stir(){
 const m=b.batch;if(m.step!==1)return;
 if(++m.stirs===3){m.step=2;swipe=null}
 tone(330+m.stirs*92,.25);save();render();
 $('.whisk')?.animate([{transform:'rotate(-10deg)'},{transform:'rotate(9deg)'},{transform:'rotate(0deg)'}],260)
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.whisk'))return;
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY,len:0};
 $('#bakery').setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
 if(!swipe||e.pointerId!==swipe.id)return;
 swipe.len+=Math.hypot(swipe.x-e.clientX,swipe.y-e.clientY);swipe.x=e.clientX;swipe.y=e.clientY;
 if(swipe.len>$('.whisk').clientWidth*.45){swipe.len=0;swipe.moved=true;stir()}
});
document.addEventListener('pointerup',e=>{
 if(swipe&&swipe.id===e.pointerId){if(!swipe.moved)stir();swipe=null}
});
document.addEventListener('pointercancel',()=>swipe=null);
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-act]');if(!btn)return;
 const [id,k]=btn.dataset.act.split('-'),i=Number(k),m=b.batch;
 if(id==='bakery'){enter();return}
 if(!b.open||b.paid&&id!=='another')return;
 switch(id){
 case 'returnSalon':leave();return;
 case 'recipes':showRecipes();return;
 case 'collection':collection();return;
 case 'cakes':collection(i);return;
 case 'bSound':state.sound=!state.sound;break;
 case 'restart':case 'revisit':
 if(id==='revisit'&&m.step>3){m.step--;break}
 if(m.step||m.counts.some(Boolean)){panel('重新配料？','<p>本次制作会清空，客人的订单仍会保留。</p><div class="row">'+act('close','取消','soft')+act('again','重新制作','primary')+'</div>');return}
 return;
 case 'again':modal.close();b.batch=fresh();break;
 case 'add':if(m.counts[i]>=3){toast('这份食材最多加 3 份');return}m.counts[i]++;break;
 case 'less':if(!m.counts[i])return;m.counts[i]--;break;
 case 'mixBatter':m.base=formulas.findIndex(row=>row.every((v,j)=>v===m.counts[j]));if(m.base<0)return;m.step=1;break;
 case 'whisk':if(!btn.classList.contains('whisk')||!e.detail)stir();return;
 case 'takeOut':{
 const phase=(performance.now()-ovenStart)%3100/1550;
 m.bonus=Math.abs(phase-1)<.30?15:0;m.step=3;
 toast(m.bonus?'完美火候！交单额外 +15 金币':'香喷喷的'+bases[m.base]+'出炉啦！');break
 }
 case 'icing':if(i&&m.cream<0){toast('先加入鲜奶油，再调味哦');return}m.cream=i;break;
 case 'frost':m.step=4;break;
 case 'fruit':m.fruit=i;break;
 case 'plate':m.step=5;break;
 case 'deliver':deliver();return;
 case 'another':b.count++;b.paid=null;b.batch=fresh();modal.close();break;
 default:return
 }
 save();render();
 if(id==='icing'||id==='fruit'){const part=$(id==='fruit'?'.bVisual .fruit':'.bVisual .frosting');part?.animate([{opacity:0,translate:'0 -5rem'},{opacity:1,translate:'0 0'}],320)}
 if(id==='add'){
 const icon=$('.raw'+i);if(icon)icon.animate([{transform:'translateY(-6rem) scale(1.25)'},{transform:'translateY(0)'}],260)
 }
});
const entry=new URLSearchParams(location.search).get('shop');
if(entry==='bakery'||entry==='salon'){
 b.open=entry==='bakery'&&!state.result;
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname);
 save();
}
if(b.open)enter();
})();
