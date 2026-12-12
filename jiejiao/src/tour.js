import {cities} from './cities.js';
import {trackFor} from './track.js';
import {covers,voices} from 'vehicles';
import {dialects,voiceTypes} from './dialect.js';
import {localIcon} from './localIcons.js';

const el=id=>document.getElementById(id);
const channel=new Audio();
let captionTime=0,voiceID=0;
export function silence(){
 channel.pause();captionTime=0;voiceID++;el('subtitle').hidden=true;
}
export function dub(city,index,enabled=true,preview=false){
 const key=city.id+index,[words,translation]=dialects[city.id][index];
 if(!preview){
  if(index>2&&captionTime>0)return;
  const box=el('subtitle');
  box.innerHTML='<b>'+city.name+'</b><strong>'+words+'</strong><span>'+translation+'</span>';
  box.hidden=false;captionTime=2.62;
 }
 if(!voices[key]||!enabled)return;
 const uid=++voiceID;
 channel.pause();channel.src=voices[key];channel.volume=.88;
 channel.play().catch(()=>{if(uid===voiceID)channel.pause()});
}
export function subTick(dt){
 captionTime-=dt;
 if(captionTime<=0)el('subtitle').hidden=true;
}
function trace(city){
 const {coords,mapPos}=trackFor(city.id);
 const d=coords.filter((_,i)=>!(i%4)).map(p=>mapPos(p).map(x=>x.toFixed(1)).join(',')).join(' ');
 return '<svg class="routeLine" viewBox="0 0 380 340" aria-hidden="true"><polygon points="'+d+'" fill="#04132577" stroke="#fff" stroke-width="19" stroke-linejoin="round"/></svg>';
}
export class Tour {
 constructor(view,{enter,get,cup,play,record}){
  this.view=view;this.enter=enter;this.play=play;this.record=record;this.sample=0;
  this.cards=cities.map((c,i)=>{
   let card=document.createElement('button');
   card.className='post';card.dataset.city=c.id;card.style.setProperty('--accent',c.color);
   card.innerHTML='<div class="pic" style="background-image:url('+ (covers[c.id]||'')+')"><div class="postn"></div>'+trace(c)+'<div class="postname">'+c.name+'</div></div>'+
    '<div class="postbody"><div class="posttrack">'+c.title+'</div><img alt="" src="'+view.thumbs[6+i]+'"><div class="postcar">'+c.special[0]+'</div><div class="power">'+localIcon(c.id)+'<span>'+c.item[0]+'</span></div></div><div class="medal">'+cup+'</div>';
   card.querySelector('.postn').textContent=String(i+1).padStart(2,'0');
   el('cities').appendChild(card);
   let hover;
   card.onpointerenter=e=>{if(e.pointerType==='mouse')hover=setTimeout(()=>this.highlight(i),155)};
   card.onpointerleave=()=>clearTimeout(hover);
   card.onfocus=()=>this.highlight(i);
   card.onclick=()=>{this.highlight(i);this.choose()};
   return card;
  });
  this.get=get;
  el('leave').onclick=()=>this.choose();
  el('listen').onclick=()=>{
   const c=cities[this.index],j=[0,3,4,1,2][this.sample++%5];
   const [words,translation]=dialects[c.id][j];
   el('brief').textContent='“'+words+'”　'+translation;
   this.play(c,j);
  };
 }
 refresh(city){
  const wins=this.get('crowns',[]);
  el('cups').textContent=wins.length+' / 10';
  this.cards.forEach((card,i)=>card.classList.toggle('won',wins.includes(cities[i].id)));
  this.highlight(city.index,true);
 }
 highlight(i,force=false){
  i=(i+10)%10;
  if(this.index===i&&!force)return;
  this.index=i;this.sample=0;
  const c=cities[i],t=trackFor(c.id),best=this.record(c);
  this.cards.forEach((b,j)=>{b.classList.toggle('current',i===j);b.setAttribute('aria-pressed',String(i===j))});
  el('chosenName').textContent=c.name+' · '+c.title;
  el('length').textContent=(t.L/1000).toFixed(2)+' KM'+(best?'   /   '+best:'');
  el('brief').textContent=c.desc;
  el('listen').querySelector('span').innerHTML='听听当地话<small>'+voiceTypes[c.id]+'配音</small>';
 }
 choose(){silence();this.enter(cities[this.index])}
 key(k){
  const step={ArrowRight:1,KeyD:1,ArrowLeft:-1,KeyA:-1,ArrowDown:5,KeyS:5,ArrowUp:-5,KeyW:-5}[k];
  if(step){this.highlight(this.index+step);this.cards[this.index].focus()}
  if(k==='Enter'||k==='Space')this.choose();
  if(k==='KeyV')el('listen').click();
 }
}
