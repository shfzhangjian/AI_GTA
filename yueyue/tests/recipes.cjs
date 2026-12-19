const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch(),p=await b.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.context().setOffline(true);await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../index.html')).href);
 const stats=await p.evaluate(()=>{
 const c=id=>{const btn=document.querySelector('[data-act="'+id+'"]');if(!btn||btn.disabled)throw Error(id);btn.click()};
 c('bakery');c('bSound');
 function make(base,cream,fruit){
 for(let i of [[0,1,1,4],[0,0,1,3,4],[0,1,2]][base])c('add-'+i);
 c('mixBatter');c('whisk');c('whisk');c('whisk');c('takeOut');c('icing-0');if(cream)c('icing-'+cream);c('frost');c('fruit-'+fruit);c('plate');c('deliver')
 }
 make(2,2,1);if(state.coins!==120||state.bakery.album.length!==1)throw Error('trial');c('again');
 for(let n=0;n<27;n++){
 let x=n%3,y=Math.floor(n%9/3);make(x,(x+y)%3,(x+2*y+Math.floor(n/9))%3);
 if(!state.bakery.paid)throw Error('order '+n);
 c('another')
 }
 c('returnSalon');return [state.bakery.count,new Set(state.bakery.album).size,state.rep]
 });console.log(stats,errors);assert.deepEqual(stats,[27,27,135]);assert.deepEqual(errors,[]);await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
