(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function t(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=t(i);fetch(i.href,r)}})();const Lf={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};const wu=([s,e,t])=>{const n=document.createElementNS("http://www.w3.org/2000/svg",s);return Object.keys(e).forEach(i=>{e[i]!=null&&n.setAttribute(i,String(e[i]))}),t?.length&&t.forEach(i=>{const r=wu(i);n.appendChild(r)}),n},aa=(s,e={})=>{const n={...Lf,...e};return wu(["svg",n,s])};const If=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m14.31 8 5.74 9.94"}],["path",{d:"M9.69 8h11.48"}],["path",{d:"m7.38 12 5.74-9.94"}],["path",{d:"M9.69 16 3.95 6.06"}],["path",{d:"M14.31 16H2.83"}],["path",{d:"m16.62 12-5.74 9.94"}]];const Df=[["path",{d:"M10 10h4"}],["path",{d:"M19 7V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3"}],["path",{d:"M20 21a2 2 0 0 0 2-2v-3.851c0-1.39-2-2.962-2-4.829V8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2z"}],["path",{d:"M22 16H2"}],["path",{d:"M4 21a2 2 0 0 1-2-2v-3.851c0-1.39 2-2.962 2-4.829V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2z"}],["path",{d:"M9 7V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3"}]];const Uf=[["path",{d:"m6 9 6 6 6-6"}]];const Nf=[["path",{d:"m7 15 5 5 5-5"}],["path",{d:"m7 9 5-5 5 5"}]];const Ff=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5"}],["path",{d:"M12 17h.01"}]];const Au=[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M16 17H7"}],["path",{d:"M17 21H9"}]];const Of=[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"22",x2:"18",y1:"12",y2:"12"}],["line",{x1:"6",x2:"2",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"6",y2:"2"}],["line",{x1:"12",x2:"12",y1:"22",y2:"18"}]];const Ru=[["path",{d:"M10 10 7 7"}],["path",{d:"m10 14-3 3"}],["path",{d:"m14 10 3-3"}],["path",{d:"m14 14 3 3"}],["path",{d:"M14.205 4.139a4 4 0 1 1 5.439 5.863"}],["path",{d:"M19.637 14a4 4 0 1 1-5.432 5.868"}],["path",{d:"M4.367 10a4 4 0 1 1 5.438-5.862"}],["path",{d:"M9.795 19.862a4 4 0 1 1-5.429-5.873"}],["rect",{x:"10",y:"8",width:"4",height:"8",rx:"1"}]];const Bf=[["path",{d:"m15 15 6 6"}],["path",{d:"m15 9 6-6"}],["path",{d:"M21 16v5h-5"}],["path",{d:"M21 8V3h-5"}],["path",{d:"M3 16v5h5"}],["path",{d:"m3 21 6-6"}],["path",{d:"M3 8V3h5"}],["path",{d:"M9 9 3 3"}]];const kf=[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"}],["path",{d:"m2 2 20 20"}]];const zf=[["path",{d:"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"}]];const Hf=[["path",{d:"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"}]];const Vf=[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]];const Gf=[["line",{x1:"2",x2:"5",y1:"12",y2:"12"}],["line",{x1:"19",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"5"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}],["circle",{cx:"12",cy:"12",r:"7"}],["circle",{cx:"12",cy:"12",r:"3"}]];const Wf=[["path",{d:"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0"}],["path",{d:"M4.474 15h-.197a1 1 0 0 0-.969.753l-1.097 4.35a1.5 1.5 0 0 0 1.444 1.898L20.344 22a1.5 1.5 0 0 0 1.446-1.897l-1.098-4.35a1 1 0 0 0-.969-.753h-.197"}],["circle",{cx:"12",cy:"8",r:"2"}]];const Cu=[["path",{d:"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],["path",{d:"M15 5.764v15"}],["path",{d:"M9 3.236v15"}]];const Xf=[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]];const jf=[["path",{d:"M12 19v3"}],["path",{d:"M19 10v2a7 7 0 0 1-14 0v-2"}],["rect",{x:"9",y:"2",width:"6",height:"13",rx:"3"}]];const qf=[["path",{d:"m18 8 4 4-4 4"}],["path",{d:"M2 12h20"}]];const Yf=[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1"}]];const Kf=[["path",{d:"M19.07 4.93A10 10 0 0 0 6.99 3.34"}],["path",{d:"M4 6h.01"}],["path",{d:"M2.29 9.62a10 10 0 1 0 19.02-1.27"}],["path",{d:"M16.24 7.76a6 6 0 1 0-8.01 8.91"}],["path",{d:"M12 18h.01"}],["path",{d:"M17.99 11.66a6 6 0 0 1-2.22 5.01"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"m13.41 10.59 5.66-5.66"}]];const Zf=[["path",{d:"M16.247 7.761a6 6 0 0 1 0 8.478"}],["path",{d:"M19.075 4.933a10 10 0 0 1 0 14.134"}],["path",{d:"M4.925 19.067a10 10 0 0 1 0-14.134"}],["path",{d:"M7.753 16.239a6 6 0 0 1 0-8.478"}],["circle",{cx:"12",cy:"12",r:"2"}]];const $f=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}],["path",{d:"M12 7v5l4 2"}]];const Jf=[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]];const Pu=[["path",{d:"M14 11a2 2 0 1 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 1 1-20 0 11.93 11.93 0 0 1 2.42-7.22 2 2 0 1 1 3.16 2.44"}]];const Qf=[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]];const ed=[["path",{d:"m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44"}],["path",{d:"m13.56 11.747 4.332-.924"}],["path",{d:"m16 21-3.105-6.21"}],["path",{d:"M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z"}],["path",{d:"m6.158 8.633 1.114 4.456"}],["path",{d:"m8 21 3.105-6.21"}],["circle",{cx:"12",cy:"13",r:"2"}]];const td=[["line",{x1:"10",x2:"14",y1:"2",y2:"2"}],["line",{x1:"12",x2:"15",y1:"14",y2:"11"}],["circle",{cx:"12",cy:"14",r:"8"}]];const nd=[["path",{d:"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"}],["rect",{x:"2",y:"6",width:"14",height:"12",rx:"2"}]];const Lu=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]];const Iu=[["path",{d:"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"}],["path",{d:"m16.5 14.5 5-5"}],["path",{d:"m16.5 9.5 5 5"}]];const id=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]],sl=[["诺曼底战役","1944.06","法国","green","篱墙之间","狭窄农道穿过树篱和村庄。掩护先头部队穿过路口。",[1,0,2],0],["阿登战役","1944.12","比利时","winter","林中雪线","积雪覆盖林间道路。先为车队拉起烟幕，再支援前哨。",[3,1,0],0],["长津湖战役","1950.11","朝鲜半岛","winter","冰雪长津湖","中国人民志愿军第九兵团视角。你是志愿军迫击炮班班长，在严寒中支援前沿连队、接应担架队，阻滞美军车队。",[0,3,1],0],["溪山战役","1968.01","越南","green","雾中据点","围困中的据点不断传来呼叫。支援前哨并掩护补给车。",[0,2,1,3],0],["东经 73 线之战","1991.02","伊拉克","desert","沙海车辙","沙尘笼罩开阔地带。注意多处装甲集群与敌方炮火。",[2,0,1],0],["摩苏尔战役","2016.10","伊拉克","desert","城郊回声","城郊道路被废墟隔断。掩护车队，留意空中的侦察威胁。",[3,2,0,1],1],["巴赫穆特战役","2023.05","乌克兰","green","灰烬之境","村庄在炮火中损毁。支援被压制的小队，掩护伤员撤离。",[0,3,1,2],1]].map(([s,e,t,n,i,r,o,c],l)=>({name:s,date:e,place:t,biome:n,title:i,intro:r,order:o,drone:c,id:l})),Ol=[{x:12,z:-18,call:"猎鹰 01",name:"压制装甲目标",line:"村口发现敌方装甲车，我们被压制了！请求立即炮火支援！",hint:"摧毁标记的装甲车",tag:"A",armor:1},{x:-32,z:-7,call:"灰狼 02",name:"阻断增援",line:"西侧路口有敌军车队集结，请对标记区域实施覆盖！",hint:"摧毁两辆增援车",tag:"B",armor:2},{x:40,z:-36,call:"山猫 03",name:"清除装甲集群",line:"敌军坦克正在逼近，集中火力，守住这条路！",hint:"摧毁全部三辆战车",tag:"C",armor:3},{x:0,z:-51,call:"白桦 04",name:"烟幕掩护",line:"伤员需要撤离！请在标记处投放烟幕，掩护运输车通过！",hint:"在目标区投放烟幕弹",tag:"D",armor:0}],Qo=[{id:"howitzer",name:"榴弹炮",model:"M198",caliber:"155 mm",stock:18,power:144,radius:9,delay:.63,exposure:15,fly:3.7},{id:"mortar",name:"迫击炮",model:"M252",caliber:"81 mm",stock:28,power:84,radius:6,delay:.45,exposure:9,fly:3.2},{id:"rocket",name:"火箭炮",model:"BM-21",caliber:"122 mm",stock:24,power:112,radius:10,delay:.22,exposure:12,fly:3}];function sd(s,e){const t=s.order[e];return s.id!==2?Ol[t]:{...Ol[t],...{0:{call:"志愿军一连",name:"接应前沿分队",line:"迫击炮班，我是一连！美军装甲车封住山口，请支援我们接应前沿的同志！",hint:"压制山口的美军装甲车"},3:{call:"志愿军卫生队",name:"掩护担架队",line:"担架队要过公路了，同志们，快用烟幕掩护伤员！",hint:"用烟幕掩护担架队通过"},1:{call:"志愿军三连",name:"阻滞车队",line:"这里是三连，西侧公路上发现美军车队！请支援我们守住山口！",hint:"阻滞两辆美军运输车"}}[t]}}const ln=(s,e,t)=>Math.min(t,Math.max(e,s));function Tr(s,e){return String.fromCharCode(65+ln(Math.floor((s+100)/20),0,9))+"-"+(ln(Math.floor((e+90)/20),0,8)+1)}function rd(s){return[Math.floor(s/60),Math.floor(s%60)].map(e=>String(e).padStart(2,"0")).join(":")}class od{constructor(e,t,n=!1){this.emit=t,this.challenge=n,this.deadline=n?36:1/0,this.battle=sl[e],this.legacy=e===2,this.vintage=e<=2,this.cam=0,this.gun=e<=2?1:0,this.count=1,this.ammo=this.legacy?[0,22,0]:e<2?[0,28,0]:e===3?[18,28,0]:[18,28,24],this.hp=100,this.risk=0,this.time=0,this.worldTime=0,this.step=0,this.moves=0,this.started=!1,this.hidden=!1,this.move=0,this.jam=0,this.cool=0,this.drone=0,this.nextDrone=13,this.incoming=0,this.kills=0,this.spent=0,this.evacuated=!1,this.confirmed=!0,this.terrain=[],this.units=[],this.result=null,this.film=null,this.last=null,this.populate(),this.assign(),n&&(this.ammo=this.ammo.map(i=>Math.ceil(i*.58)),this.started=!0,this.nextDrone=9)}populate(){const e=(t,n,i,r,o=-1,c=0,l="idle")=>{const a=t==="soldier"?42:t==="tank"?123:t==="truck"?69:82;this.units.push({type:t,side:r,x:n,z:i,angle:c,hp:a,max:a,action:l,objective:o})};if(e("apc",12,-18,"red",0,-.78,"aim"),e("truck",-35,-6,"red",1,1.91),e(this.legacy?"truck":"apc",-27,-8,"red",1,1.91),this.battle.order.includes(2))for(let t=-1;t<=1;t++)e(t?"apc":"tank",40+t*7,-36-t*3,"red",2,-1.12,"aim");e(this.legacy?"stretcher":"truck",-2,-57,"blue",3,.22),this.legacy||(e("tank",-15,24,"blue",-1,2.77,"aim"),e("apc",15,27,"blue",-1,-2.79),e("truck",-10,36,"blue",-1,3.04));for(let t=0;t<18;t++){const n=t%6*7.9-21+Math.sin(t*14)*2,i=17+Math.floor(t/6)*7+Math.sin(t*11)*1.6;e("soldier",n,i,"blue",-1,Math.PI+(t%5-2)*.21,["aim","run","prone","observe","aim","run"][t%6])}for(let t=0;t<13;t++){const n=this.units[t%(this.battle.order.includes(2)?6:3)];e("soldier",n.x+Math.cos(t*13)*3.8,n.z+5+Math.sin(t*7)*2,"red",-1,.4*Math.sin(t),["run","aim","prone"][t%3])}}get bx(){return[0,-4,4][this.moves%3]}get bz(){return 73}get weapon(){return Qo[this.gun]}get task(){return sd(this.battle,Math.min(this.step,this.battle.order.length-1))}get objective(){return this.battle.order[this.step]}get remaining(){return this.units.filter(e=>e.objective===this.objective&&e.hp>0&&e.side==="red")}get warn(){return this.incoming>0||this.drone>0}get name(){return this.legacy?"中国人民志愿军 · 第九兵团":this.battle.title}assign(){this.lock(),this.confirmed=this.step===0,this.step===0&&(this.smoke=this.objective===3),this.count=1,this.ammo[this.gun]===0&&(this.gun=this.ammo.findIndex(e=>e>0)),this.gun<0&&(this.gun=1),this.count=this.ammo[this.gun]>=this.count?this.count:1}lock(){this.confirmed=!0;const{x:e,z:t}=this.task;this.aim={x:e,z:t},this.remaining.length&&this.remaining.length<this.task.armor&&(this.aim={x:this.remaining[0].x,z:this.remaining[0].z})}setAim(e,t){this.film||this.result||(this.confirmed=!0,this.aim={x:ln(e,-92,92),z:ln(t,-78,50)})}say(e){this.emit("note",e)}defend(e){if(!(this.film||this.result)){if(this.move>0)return this.say("炮班正在转移");if(e==="hide"&&(this.hidden=!this.hidden,this.say(this.hidden?"已隐蔽 · 暂停射击，降低暴露":"炮班返回战位")),e==="move"&&(this.move=5,this.hidden=!1,this.cam=0,this.risk=0,this.incoming=0,this.drone=0,this.say("撤离当前阵地 · 5 秒后重新部署")),e==="jam"){if(!this.battle.drone)return;if(this.cool>0)return this.say("干扰设备尚在冷却");this.jam=14,this.cool=26,this.drone&&(this.risk=Math.max(0,this.risk-28)),this.drone=0,this.say("干扰开启 · 14 秒内阻断敌机侦察")}this.started=!0}}shoot(){if(this.film||this.result)return;if(this.move)return this.say("转移完成后可射击");if(this.hidden)return this.say("请先解除隐蔽");if(!this.confirmed)return this.say("点击电台内的金色目标确认落点，或在地图上自行标定");if(!this.ammo[this.gun])return this.say("弹药耗尽，请切换武器");const e=this.weapon,t=Math.min(this.count,this.ammo[this.gun]),n=this.units.map(c=>c.hp),i=this.terrain.length,r=[];for(let c=0;c<t;c++){const l=t===1?0:t===3?[0,-4,4][c]:[0,-7,7,-3.6,3.6,0][c],a=this.aim.x+l+(Math.random()-.5)*(this.cam===1?.42:1.3),h=this.aim.z-l*.35+(Math.random()-.5)*(this.cam===1?.6:1.6);if(!this.smoke&&this.units.some(u=>u.side==="blue"&&u.hp>0&&!(u.objective===3&&this.evacuated)&&Math.hypot(u.x-a,u.z-h)<e.radius+1))return this.say("友军位于覆盖区内 · 已锁止发射");r.push({x:a,z:h,start:.55+c*e.delay,end:.55+e.fly+c*e.delay})}this.ammo[this.gun]-=t,this.spent+=t,this.started=!0,this.risk=ln(this.risk+e.exposure*(1+(t-1)*.52)*(this.challenge?2.1:1),0,100);const o={pre:n,holes:i,shells:r,gun:this.gun,smoke:this.smoke,aim:{...this.aim},bx:this.bx,worldTime:this.worldTime,duration:r.at(-1).end+2.65,objective:this.objective,evacuated:this.evacuated};this.startFilm(o,!1)}startFilm(e,t){this.film={...e,shots:e.shells.map(n=>({...n})),replay:t,t:0,paused:!1,speed:1,cut:0,hit:0,damaged:0,buildings:0,cover:!1},t&&(this.film.restore=this.units.map(n=>n.hp),this.units.forEach((n,i)=>n.hp=e.pre[i]),this.emit("restore",this.terrain.slice(0,e.holes))),this.emit("film",this.film)}replay(){if(!this.last)return this.say("完成首次射击后可回放");this.film||this.startFilm(this.last,!0)}strike(e,t){if(e.smoke)e.objective===3&&Math.hypot(t.x,t.z+51)<10&&(e.cover=!0);else{const n=Qo[e.gun],i=[t.x,t.z,n.radius*.87];e.buildings+=this.emit("destroy",i)||0,e.replay||this.terrain.push(i);for(const r of this.units){const o=Math.hypot(r.x-t.x,r.z-t.z);if(!r.hp||r.side==="blue"||o>n.radius)continue;const c=Math.round(n.power*(1-(o/n.radius)**1.55));r.hp=Math.max(0,r.hp-c),c>0&&e.damaged++,!r.hp&&r.type!=="soldier"&&e.hit++}}this.emit("hit",t)}filmStep(e,t=!1){const n=this.film;if(!n||n.paused&&!t)return;n.t=t?n.duration:Math.min(n.duration,n.t+e*n.speed);for(const m of n.shots)!m.fired&&n.t>=m.start&&(m.fired=!0,this.emit("launch",m)),!m.hit&&n.t>=m.end&&(m.hit=!0,this.strike(n,m));if(n.t<n.duration)return;if(this.film=null,n.replay){this.units.forEach((m,p)=>m.hp=n.restore[p]),this.emit("restore",this.terrain),this.emit("endFilm",n);return}const{pre:i,holes:r,shells:o,gun:c,smoke:l,aim:a,bx:h,worldTime:u,duration:f,objective:d,evacuated:g}=n;if(this.last={pre:i,holes:r,shells:o,gun:c,smoke:l,aim:a,bx:h,worldTime:u,duration:f,objective:d,evacuated:g},this.time+=f,this.worldTime+=f,this.cool=Math.max(0,this.cool-f),this.jam=Math.max(0,this.jam-f),this.kills+=n.hit,this.emit("endFilm",n),this.objective===3?n.cover:this.remaining.length===0){for(n.cover&&(this.evacuated=!0),this.step++;this.step<this.battle.order.length&&this.objective!==3&&!this.remaining.length;)this.step++;if(this.step===this.battle.order.length)return this.finish(!0);this.assign(),this.challenge&&(this.deadline=36),this.emit("call")}else this.say(n.smoke?"烟幕已投放 · 请核对任务目标":n.damaged?"命中目标 · 仍需支援":"落点偏离 · 已重新锁定目标"),this.remaining.length&&this.lock();if(!this.ammo.some(m=>m))return this.finish(!1,"弹药耗尽");this.ammo[this.gun]||(this.gun=this.ammo.findIndex(m=>m)),this.risk>=80&&!this.incoming&&this.warning()}warning(){this.incoming=this.challenge?7:10,this.emit("alarm","敌方炮火来袭，请立即转移或隐蔽！")}finish(e,t=""){this.result={success:e,reason:t},e&&localStorage.setItem("fmDone"+this.battle.id,this.challenge?"2":localStorage.getItem("fmDone"+this.battle.id)||"1"),this.emit("end")}tick(e){if(this.film){this.filmStep(e);return}if(!this.result&&(this.worldTime+=e,!!this.started)){if(this.time+=e,this.challenge&&(this.deadline-=e,this.deadline<=0))return this.finish(!1,"支援超时 · 前沿分队撤离");if(this.cool=Math.max(0,this.cool-e),this.jam=Math.max(0,this.jam-e),this.move>0){this.move=Math.max(0,this.move-e),this.move||(this.moves++,this.say("转移完成 · 炮班已就位"));return}if(this.risk=ln(this.risk+e*(this.hidden?-9:this.drone?3.2:this.challenge?1.38:.36),0,100),this.battle.drone&&this.time>=this.nextDrone&&(this.nextDrone=this.time+(this.challenge?23:38),!this.jam&&!this.hidden&&(this.drone=12,this.emit("alarm","敌方无人机接近！"))),this.drone>0&&(this.drone=Math.max(0,this.drone-e),this.hidden&&this.drone<=9&&(this.drone=0),!this.drone&&!this.hidden&&(this.risk=100)),this.risk>=80&&!this.incoming&&this.warning(),this.incoming>0&&(this.incoming=Math.max(0,this.incoming-e),!this.incoming)){const t=this.hidden?8:38;this.hp=Math.max(0,this.hp-t),this.risk=12,this.emit("incoming"),this.say("阵地遭到炮击 · 耐久 −"+t),this.hp||this.finish(!1,"阵地失守")}}}}const Or="./public/";const rl="180",ad=0,Bl=1,cd=2,Du=1,Uu=2,Ei=3,Ni=0,Rn=1,kn=2,Yi=0,ds=1,ac=2,kl=3,zl=4,ld=5,ls=100,hd=101,ud=102,fd=103,dd=104,pd=200,md=201,gd=202,_d=203,cc=204,lc=205,xd=206,vd=207,Md=208,yd=209,Sd=210,bd=211,Ed=212,Td=213,wd=214,hc=0,uc=1,fc=2,$s=3,dc=4,pc=5,mc=6,gc=7,ol=0,Ad=1,Rd=2,Ki=0,Cd=1,Pd=2,Ld=3,Nu=4,Id=5,Dd=6,Ud=7,Hl="attached",Nd="detached",Fu=300,Js=301,Qs=302,ea=303,_c=304,ca=306,Fi=1e3,oi=1001,ta=1002,bn=1003,Ou=1004,wr=1005,Kt=1006,Vo=1007,Hn=1008,hi=1009,Bu=1010,ku=1011,Br=1012,al=1013,ms=1014,An=1015,Pi=1016,cl=1017,ll=1018,kr=1020,zu=35902,Hu=35899,Vu=1021,Gu=1022,Vn=1023,zr=1026,Hr=1027,hl=1028,ul=1029,Wu=1030,fl=1031,dl=1033,Go=33776,Wo=33777,Xo=33778,jo=33779,xc=35840,vc=35841,Mc=35842,yc=35843,Sc=36196,bc=37492,Ec=37496,Tc=37808,wc=37809,Ac=37810,Rc=37811,Cc=37812,Pc=37813,Lc=37814,Ic=37815,Dc=37816,Uc=37817,Nc=37818,Fc=37819,Oc=37820,Bc=37821,kc=36492,zc=36494,Hc=36495,Vc=36283,Gc=36284,Wc=36285,Xc=36286,Vr=2300,Gr=2301,ga=2302,Vl=2400,Gl=2401,Wl=2402,Fd=2500,Od=0,Xu=1,jc=2,Bd=3200,kd=3201,pl=0,zd=1,ji="",Wt="srgb",mn="srgb-linear",na="linear",Dt="srgb",Ms=7680,Xl=519,Hd=512,Vd=513,Gd=514,ju=515,Wd=516,Xd=517,jd=518,qd=519,qc=35044,jl="300 es",ai=2e3,ia=2001;class or{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const i=n[e];if(i!==void 0){const r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,e);e.target=null}}}const dn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let ql=1234567;const Lr=Math.PI/180,er=180/Math.PI;function $n(){const s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(dn[s&255]+dn[s>>8&255]+dn[s>>16&255]+dn[s>>24&255]+"-"+dn[e&255]+dn[e>>8&255]+"-"+dn[e>>16&15|64]+dn[e>>24&255]+"-"+dn[t&63|128]+dn[t>>8&255]+"-"+dn[t>>16&255]+dn[t>>24&255]+dn[n&255]+dn[n>>8&255]+dn[n>>16&255]+dn[n>>24&255]).toLowerCase()}function gt(s,e,t){return Math.max(e,Math.min(t,s))}function ml(s,e){return(s%e+e)%e}function Yd(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function Kd(s,e,t){return s!==e?(t-s)/(e-s):0}function Ir(s,e,t){return(1-t)*s+t*e}function Zd(s,e,t,n){return Ir(s,e,1-Math.exp(-t*n))}function $d(s,e=1){return e-Math.abs(ml(s,e*2)-e)}function Jd(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function Qd(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function ep(s,e){return s+Math.floor(Math.random()*(e-s+1))}function tp(s,e){return s+Math.random()*(e-s)}function np(s){return s*(.5-Math.random())}function ip(s){s!==void 0&&(ql=s);let e=ql+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function sp(s){return s*Lr}function rp(s){return s*er}function op(s){return(s&s-1)===0&&s!==0}function ap(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function cp(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function lp(s,e,t,n,i){const r=Math.cos,o=Math.sin,c=r(t/2),l=o(t/2),a=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),f=o((e-n)/2),d=r((n-e)/2),g=o((n-e)/2);switch(i){case"XYX":s.set(c*h,l*u,l*f,c*a);break;case"YZY":s.set(l*f,c*h,l*u,c*a);break;case"ZXZ":s.set(l*u,l*f,c*h,c*a);break;case"XZX":s.set(c*h,l*g,l*d,c*a);break;case"YXY":s.set(l*d,c*h,l*g,c*a);break;case"ZYZ":s.set(l*g,l*d,c*h,c*a);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Kn(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function Pt(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const hp={DEG2RAD:Lr,RAD2DEG:er,generateUUID:$n,clamp:gt,euclideanModulo:ml,mapLinear:Yd,inverseLerp:Kd,lerp:Ir,damp:Zd,pingpong:$d,smoothstep:Jd,smootherstep:Qd,randInt:ep,randFloat:tp,randFloatSpread:np,seededRandom:ip,degToRad:sp,radToDeg:rp,isPowerOfTwo:op,ceilPowerOfTwo:ap,floorPowerOfTwo:cp,setQuaternionFromProperEuler:lp,normalize:Pt,denormalize:Kn};class Qe{constructor(e=0,t=0){Qe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(gt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*i+e.x,this.y=r*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ui{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,o,c){let l=n[i+0],a=n[i+1],h=n[i+2],u=n[i+3];const f=r[o+0],d=r[o+1],g=r[o+2],_=r[o+3];if(c===0){e[t+0]=l,e[t+1]=a,e[t+2]=h,e[t+3]=u;return}if(c===1){e[t+0]=f,e[t+1]=d,e[t+2]=g,e[t+3]=_;return}if(u!==_||l!==f||a!==d||h!==g){let m=1-c;const p=l*f+a*d+h*g+u*_,y=p>=0?1:-1,E=1-p*p;if(E>Number.EPSILON){const R=Math.sqrt(E),b=Math.atan2(R,p*y);m=Math.sin(m*b)/R,c=Math.sin(c*b)/R}const x=c*y;if(l=l*m+f*x,a=a*m+d*x,h=h*m+g*x,u=u*m+_*x,m===1-c){const R=1/Math.sqrt(l*l+a*a+h*h+u*u);l*=R,a*=R,h*=R,u*=R}}e[t]=l,e[t+1]=a,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,r,o){const c=n[i],l=n[i+1],a=n[i+2],h=n[i+3],u=r[o],f=r[o+1],d=r[o+2],g=r[o+3];return e[t]=c*g+h*u+l*d-a*f,e[t+1]=l*g+h*f+a*u-c*d,e[t+2]=a*g+h*d+c*f-l*u,e[t+3]=h*g-c*u-l*f-a*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,r=e._z,o=e._order,c=Math.cos,l=Math.sin,a=c(n/2),h=c(i/2),u=c(r/2),f=l(n/2),d=l(i/2),g=l(r/2);switch(o){case"XYZ":this._x=f*h*u+a*d*g,this._y=a*d*u-f*h*g,this._z=a*h*g+f*d*u,this._w=a*h*u-f*d*g;break;case"YXZ":this._x=f*h*u+a*d*g,this._y=a*d*u-f*h*g,this._z=a*h*g-f*d*u,this._w=a*h*u+f*d*g;break;case"ZXY":this._x=f*h*u-a*d*g,this._y=a*d*u+f*h*g,this._z=a*h*g+f*d*u,this._w=a*h*u-f*d*g;break;case"ZYX":this._x=f*h*u-a*d*g,this._y=a*d*u+f*h*g,this._z=a*h*g-f*d*u,this._w=a*h*u+f*d*g;break;case"YZX":this._x=f*h*u+a*d*g,this._y=a*d*u+f*h*g,this._z=a*h*g-f*d*u,this._w=a*h*u-f*d*g;break;case"XZY":this._x=f*h*u-a*d*g,this._y=a*d*u-f*h*g,this._z=a*h*g+f*d*u,this._w=a*h*u+f*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],r=t[8],o=t[1],c=t[5],l=t[9],a=t[2],h=t[6],u=t[10],f=n+c+u;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-a)*d,this._z=(o-i)*d}else if(n>c&&n>u){const d=2*Math.sqrt(1+n-c-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+o)/d,this._z=(r+a)/d}else if(c>u){const d=2*Math.sqrt(1+c-n-u);this._w=(r-a)/d,this._x=(i+o)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+u-n-c);this._w=(o-i)/d,this._x=(r+a)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(gt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,r=e._z,o=e._w,c=t._x,l=t._y,a=t._z,h=t._w;return this._x=n*h+o*c+i*a-r*l,this._y=i*h+o*l+r*c-n*a,this._z=r*h+o*a+n*l-i*c,this._w=o*h-n*c-i*l-r*a,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,i=this._y,r=this._z,o=this._w;let c=o*e._w+n*e._x+i*e._y+r*e._z;if(c<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,c=-c):this.copy(e),c>=1)return this._w=o,this._x=n,this._y=i,this._z=r,this;const l=1-c*c;if(l<=Number.EPSILON){const d=1-t;return this._w=d*o+t*this._w,this._x=d*n+t*this._x,this._y=d*i+t*this._y,this._z=d*r+t*this._z,this.normalize(),this}const a=Math.sqrt(l),h=Math.atan2(a,c),u=Math.sin((1-t)*h)/a,f=Math.sin(t*h)/a;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class N{constructor(e=0,t=0,n=0){N.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Yl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Yl.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,r=e.x,o=e.y,c=e.z,l=e.w,a=2*(o*i-c*n),h=2*(c*t-r*i),u=2*(r*n-o*t);return this.x=t+l*a+o*u-c*h,this.y=n+l*h+c*a-r*u,this.z=i+l*u+r*h-o*a,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this.z=gt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this.z=gt(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,r=e.z,o=t.x,c=t.y,l=t.z;return this.x=i*l-r*c,this.y=r*o-n*l,this.z=n*c-i*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return _a.copy(this).projectOnVector(e),this.sub(_a)}reflect(e){return this.sub(_a.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(gt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const _a=new N,Yl=new ui;class pt{constructor(e,t,n,i,r,o,c,l,a){pt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,c,l,a)}set(e,t,n,i,r,o,c,l,a){const h=this.elements;return h[0]=e,h[1]=i,h[2]=c,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=a,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,o=n[0],c=n[3],l=n[6],a=n[1],h=n[4],u=n[7],f=n[2],d=n[5],g=n[8],_=i[0],m=i[3],p=i[6],y=i[1],E=i[4],x=i[7],R=i[2],b=i[5],C=i[8];return r[0]=o*_+c*y+l*R,r[3]=o*m+c*E+l*b,r[6]=o*p+c*x+l*C,r[1]=a*_+h*y+u*R,r[4]=a*m+h*E+u*b,r[7]=a*p+h*x+u*C,r[2]=f*_+d*y+g*R,r[5]=f*m+d*E+g*b,r[8]=f*p+d*x+g*C,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],c=e[5],l=e[6],a=e[7],h=e[8];return t*o*h-t*c*a-n*r*h+n*c*l+i*r*a-i*o*l}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],c=e[5],l=e[6],a=e[7],h=e[8],u=h*o-c*a,f=c*l-h*r,d=a*r-o*l,g=t*u+n*f+i*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return e[0]=u*_,e[1]=(i*a-h*n)*_,e[2]=(c*n-i*o)*_,e[3]=f*_,e[4]=(h*t-i*l)*_,e[5]=(i*r-c*t)*_,e[6]=d*_,e[7]=(n*l-a*t)*_,e[8]=(o*t-n*r)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,o,c){const l=Math.cos(r),a=Math.sin(r);return this.set(n*l,n*a,-n*(l*o+a*c)+o+e,-i*a,i*l,-i*(-a*o+l*c)+c+t,0,0,1),this}scale(e,t){return this.premultiply(xa.makeScale(e,t)),this}rotate(e){return this.premultiply(xa.makeRotation(-e)),this}translate(e,t){return this.premultiply(xa.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const xa=new pt;function qu(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function Wr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function up(){const s=Wr("canvas");return s.style.display="block",s}const Kl={};function Xr(s){s in Kl||(Kl[s]=!0,console.warn(s))}function fp(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const Zl=new pt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$l=new pt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function dp(){const s={enabled:!0,workingColorSpace:mn,spaces:{},convert:function(i,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Dt&&(i.r=Di(i.r),i.g=Di(i.g),i.b=Di(i.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Dt&&(i.r=Ks(i.r),i.g=Ks(i.g),i.b=Ks(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ji?na:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,o){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,r){return Xr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(i,r)},toWorkingColorSpace:function(i,r){return Xr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(i,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[mn]:{primaries:e,whitePoint:n,transfer:na,toXYZ:Zl,fromXYZ:$l,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Wt},outputColorSpaceConfig:{drawingBufferColorSpace:Wt}},[Wt]:{primaries:e,whitePoint:n,transfer:Dt,toXYZ:Zl,fromXYZ:$l,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Wt}}}),s}const Mt=dp();function Di(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ks(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let ys;class pp{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ys===void 0&&(ys=Wr("canvas")),ys.width=e.width,ys.height=e.height;const i=ys.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=ys}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Wr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=Di(r[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Di(t[n]/255)*255):t[n]=Di(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let mp=0;class gl{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:mp++}),this.uuid=$n(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,c=i.length;o<c;o++)i[o].isDataTexture?r.push(va(i[o].image)):r.push(va(i[o]))}else r=va(i);n.url=r}return t||(e.images[this.uuid]=n),n}}function va(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?pp.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let gp=0;const Ma=new N;class sn extends or{constructor(e=sn.DEFAULT_IMAGE,t=sn.DEFAULT_MAPPING,n=oi,i=oi,r=Kt,o=Hn,c=Vn,l=hi,a=sn.DEFAULT_ANISOTROPY,h=ji){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:gp++}),this.uuid=$n(),this.name="",this.source=new gl(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=a,this.format=c,this.internalFormat=null,this.type=l,this.offset=new Qe(0,0),this.repeat=new Qe(1,1),this.center=new Qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new pt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ma).x}get height(){return this.source.getSize(Ma).y}get depth(){return this.source.getSize(Ma).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Fu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Fi:e.x=e.x-Math.floor(e.x);break;case oi:e.x=e.x<0?0:1;break;case ta:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Fi:e.y=e.y-Math.floor(e.y);break;case oi:e.y=e.y<0?0:1;break;case ta:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}sn.DEFAULT_IMAGE=null;sn.DEFAULT_MAPPING=Fu;sn.DEFAULT_ANISOTROPY=1;class At{constructor(e=0,t=0,n=0,i=1){At.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r;const l=e.elements,a=l[0],h=l[4],u=l[8],f=l[1],d=l[5],g=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+_)<.1&&Math.abs(g+m)<.1&&Math.abs(a+d+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const E=(a+1)/2,x=(d+1)/2,R=(p+1)/2,b=(h+f)/4,C=(u+_)/4,v=(g+m)/4;return E>x&&E>R?E<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(E),i=b/n,r=C/n):x>R?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=b/i,r=v/i):R<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(R),n=C/r,i=v/r),this.set(n,i,r,t),this}let y=Math.sqrt((m-g)*(m-g)+(u-_)*(u-_)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(u-_)/y,this.z=(f-h)/y,this.w=Math.acos((a+d+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this.z=gt(this.z,e.z,t.z),this.w=gt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this.z=gt(this.z,e,t),this.w=gt(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class _p extends or{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Kt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new At(0,0,e,t),this.scissorTest=!1,this.viewport=new At(0,0,e,t);const i={width:e,height:t,depth:n.depth},r=new sn(i);this.textures=[];const o=n.count;for(let c=0;c<o;c++)this.textures[c]=r.clone(),this.textures[c].isRenderTargetTexture=!0,this.textures[c].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:Kt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n,this.textures[i].isArrayTexture=this.textures[i].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const i=Object.assign({},e.textures[t].image);this.textures[t].source=new gl(i)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class gs extends _p{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Yu extends sn{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=bn,this.minFilter=bn,this.wrapR=oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class xp extends sn{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=bn,this.minFilter=bn,this.wrapR=oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class fi{constructor(e=new N(1/0,1/0,1/0),t=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Xn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Xn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Xn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,c=r.count;o<c;o++)e.isMesh===!0?e.getVertexPosition(o,Xn):Xn.fromBufferAttribute(r,o),Xn.applyMatrix4(e.matrixWorld),this.expandByPoint(Xn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),io.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),io.copy(n.boundingBox)),io.applyMatrix4(e.matrixWorld),this.union(io)}const i=e.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Xn),Xn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(fr),so.subVectors(this.max,fr),Ss.subVectors(e.a,fr),bs.subVectors(e.b,fr),Es.subVectors(e.c,fr),Oi.subVectors(bs,Ss),Bi.subVectors(Es,bs),Qi.subVectors(Ss,Es);let t=[0,-Oi.z,Oi.y,0,-Bi.z,Bi.y,0,-Qi.z,Qi.y,Oi.z,0,-Oi.x,Bi.z,0,-Bi.x,Qi.z,0,-Qi.x,-Oi.y,Oi.x,0,-Bi.y,Bi.x,0,-Qi.y,Qi.x,0];return!ya(t,Ss,bs,Es,so)||(t=[1,0,0,0,1,0,0,0,1],!ya(t,Ss,bs,Es,so))?!1:(ro.crossVectors(Oi,Bi),t=[ro.x,ro.y,ro.z],ya(t,Ss,bs,Es,so))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Xn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Xn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(pi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),pi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),pi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),pi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),pi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),pi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),pi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),pi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(pi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const pi=[new N,new N,new N,new N,new N,new N,new N,new N],Xn=new N,io=new fi,Ss=new N,bs=new N,Es=new N,Oi=new N,Bi=new N,Qi=new N,fr=new N,so=new N,ro=new N,es=new N;function ya(s,e,t,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){es.fromArray(s,r);const c=i.x*Math.abs(es.x)+i.y*Math.abs(es.y)+i.z*Math.abs(es.z),l=e.dot(es),a=t.dot(es),h=n.dot(es);if(Math.max(-Math.max(l,a,h),Math.min(l,a,h))>c)return!1}return!0}const vp=new fi,dr=new N,Sa=new N;class Jn{constructor(e=new N,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):vp.setFromPoints(e).getCenter(n);let i=0;for(let r=0,o=e.length;r<o;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;dr.subVectors(e,this.center);const t=dr.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(dr,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Sa.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(dr.copy(e.center).add(Sa)),this.expandByPoint(dr.copy(e.center).sub(Sa))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}const mi=new N,ba=new N,oo=new N,ki=new N,Ea=new N,ao=new N,Ta=new N;class $r{constructor(e=new N,t=new N(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,mi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=mi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(mi.copy(this.origin).addScaledVector(this.direction,t),mi.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){ba.copy(e).add(t).multiplyScalar(.5),oo.copy(t).sub(e).normalize(),ki.copy(this.origin).sub(ba);const r=e.distanceTo(t)*.5,o=-this.direction.dot(oo),c=ki.dot(this.direction),l=-ki.dot(oo),a=ki.lengthSq(),h=Math.abs(1-o*o);let u,f,d,g;if(h>0)if(u=o*l-c,f=o*c-l,g=r*h,u>=0)if(f>=-g)if(f<=g){const _=1/h;u*=_,f*=_,d=u*(u+o*f+2*c)+f*(o*u+f+2*l)+a}else f=r,u=Math.max(0,-(o*f+c)),d=-u*u+f*(f+2*l)+a;else f=-r,u=Math.max(0,-(o*f+c)),d=-u*u+f*(f+2*l)+a;else f<=-g?(u=Math.max(0,-(-o*r+c)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+a):f<=g?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+a):(u=Math.max(0,-(o*r+c)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+a);else f=o>0?-r:r,u=Math.max(0,-(o*f+c)),d=-u*u+f*(f+2*l)+a;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(ba).addScaledVector(oo,f),d}intersectSphere(e,t){mi.subVectors(e.center,this.origin);const n=mi.dot(this.direction),i=mi.dot(mi)-n*n,r=e.radius*e.radius;if(i>r)return null;const o=Math.sqrt(r-i),c=n-o,l=n+o;return l<0?null:c<0?this.at(l,t):this.at(c,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,o,c,l;const a=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return a>=0?(n=(e.min.x-f.x)*a,i=(e.max.x-f.x)*a):(n=(e.max.x-f.x)*a,i=(e.min.x-f.x)*a),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),u>=0?(c=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(c=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),n>l||c>i)||((c>n||n!==n)&&(n=c),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,mi)!==null}intersectTriangle(e,t,n,i,r){Ea.subVectors(t,e),ao.subVectors(n,e),Ta.crossVectors(Ea,ao);let o=this.direction.dot(Ta),c;if(o>0){if(i)return null;c=1}else if(o<0)c=-1,o=-o;else return null;ki.subVectors(this.origin,e);const l=c*this.direction.dot(ao.crossVectors(ki,ao));if(l<0)return null;const a=c*this.direction.dot(Ea.cross(ki));if(a<0||l+a>o)return null;const h=-c*ki.dot(Ta);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ft{constructor(e,t,n,i,r,o,c,l,a,h,u,f,d,g,_,m){ft.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,c,l,a,h,u,f,d,g,_,m)}set(e,t,n,i,r,o,c,l,a,h,u,f,d,g,_,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=i,p[1]=r,p[5]=o,p[9]=c,p[13]=l,p[2]=a,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ft().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,i=1/Ts.setFromMatrixColumn(e,0).length(),r=1/Ts.setFromMatrixColumn(e,1).length(),o=1/Ts.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,r=e.z,o=Math.cos(n),c=Math.sin(n),l=Math.cos(i),a=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){const f=o*h,d=o*u,g=c*h,_=c*u;t[0]=l*h,t[4]=-l*u,t[8]=a,t[1]=d+g*a,t[5]=f-_*a,t[9]=-c*l,t[2]=_-f*a,t[6]=g+d*a,t[10]=o*l}else if(e.order==="YXZ"){const f=l*h,d=l*u,g=a*h,_=a*u;t[0]=f+_*c,t[4]=g*c-d,t[8]=o*a,t[1]=o*u,t[5]=o*h,t[9]=-c,t[2]=d*c-g,t[6]=_+f*c,t[10]=o*l}else if(e.order==="ZXY"){const f=l*h,d=l*u,g=a*h,_=a*u;t[0]=f-_*c,t[4]=-o*u,t[8]=g+d*c,t[1]=d+g*c,t[5]=o*h,t[9]=_-f*c,t[2]=-o*a,t[6]=c,t[10]=o*l}else if(e.order==="ZYX"){const f=o*h,d=o*u,g=c*h,_=c*u;t[0]=l*h,t[4]=g*a-d,t[8]=f*a+_,t[1]=l*u,t[5]=_*a+f,t[9]=d*a-g,t[2]=-a,t[6]=c*l,t[10]=o*l}else if(e.order==="YZX"){const f=o*l,d=o*a,g=c*l,_=c*a;t[0]=l*h,t[4]=_-f*u,t[8]=g*u+d,t[1]=u,t[5]=o*h,t[9]=-c*h,t[2]=-a*h,t[6]=d*u+g,t[10]=f-_*u}else if(e.order==="XZY"){const f=o*l,d=o*a,g=c*l,_=c*a;t[0]=l*h,t[4]=-u,t[8]=a*h,t[1]=f*u+_,t[5]=o*h,t[9]=d*u-g,t[2]=g*u-d,t[6]=c*h,t[10]=_*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Mp,e,yp)}lookAt(e,t,n){const i=this.elements;return Ln.subVectors(e,t),Ln.lengthSq()===0&&(Ln.z=1),Ln.normalize(),zi.crossVectors(n,Ln),zi.lengthSq()===0&&(Math.abs(n.z)===1?Ln.x+=1e-4:Ln.z+=1e-4,Ln.normalize(),zi.crossVectors(n,Ln)),zi.normalize(),co.crossVectors(Ln,zi),i[0]=zi.x,i[4]=co.x,i[8]=Ln.x,i[1]=zi.y,i[5]=co.y,i[9]=Ln.y,i[2]=zi.z,i[6]=co.z,i[10]=Ln.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,o=n[0],c=n[4],l=n[8],a=n[12],h=n[1],u=n[5],f=n[9],d=n[13],g=n[2],_=n[6],m=n[10],p=n[14],y=n[3],E=n[7],x=n[11],R=n[15],b=i[0],C=i[4],v=i[8],M=i[12],S=i[1],A=i[5],F=i[9],X=i[13],q=i[2],I=i[6],V=i[10],te=i[14],$=i[3],D=i[7],ee=i[11],oe=i[15];return r[0]=o*b+c*S+l*q+a*$,r[4]=o*C+c*A+l*I+a*D,r[8]=o*v+c*F+l*V+a*ee,r[12]=o*M+c*X+l*te+a*oe,r[1]=h*b+u*S+f*q+d*$,r[5]=h*C+u*A+f*I+d*D,r[9]=h*v+u*F+f*V+d*ee,r[13]=h*M+u*X+f*te+d*oe,r[2]=g*b+_*S+m*q+p*$,r[6]=g*C+_*A+m*I+p*D,r[10]=g*v+_*F+m*V+p*ee,r[14]=g*M+_*X+m*te+p*oe,r[3]=y*b+E*S+x*q+R*$,r[7]=y*C+E*A+x*I+R*D,r[11]=y*v+E*F+x*V+R*ee,r[15]=y*M+E*X+x*te+R*oe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],o=e[1],c=e[5],l=e[9],a=e[13],h=e[2],u=e[6],f=e[10],d=e[14],g=e[3],_=e[7],m=e[11],p=e[15];return g*(+r*l*u-i*a*u-r*c*f+n*a*f+i*c*d-n*l*d)+_*(+t*l*d-t*a*f+r*o*f-i*o*d+i*a*h-r*l*h)+m*(+t*a*u-t*c*d-r*o*u+n*o*d+r*c*h-n*a*h)+p*(-i*c*h-t*l*u+t*c*f+i*o*u-n*o*f+n*l*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],c=e[5],l=e[6],a=e[7],h=e[8],u=e[9],f=e[10],d=e[11],g=e[12],_=e[13],m=e[14],p=e[15],y=u*m*a-_*f*a+_*l*d-c*m*d-u*l*p+c*f*p,E=g*f*a-h*m*a-g*l*d+o*m*d+h*l*p-o*f*p,x=h*_*a-g*u*a+g*c*d-o*_*d-h*c*p+o*u*p,R=g*u*l-h*_*l-g*c*f+o*_*f+h*c*m-o*u*m,b=t*y+n*E+i*x+r*R;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const C=1/b;return e[0]=y*C,e[1]=(_*f*r-u*m*r-_*i*d+n*m*d+u*i*p-n*f*p)*C,e[2]=(c*m*r-_*l*r+_*i*a-n*m*a-c*i*p+n*l*p)*C,e[3]=(u*l*r-c*f*r-u*i*a+n*f*a+c*i*d-n*l*d)*C,e[4]=E*C,e[5]=(h*m*r-g*f*r+g*i*d-t*m*d-h*i*p+t*f*p)*C,e[6]=(g*l*r-o*m*r-g*i*a+t*m*a+o*i*p-t*l*p)*C,e[7]=(o*f*r-h*l*r+h*i*a-t*f*a-o*i*d+t*l*d)*C,e[8]=x*C,e[9]=(g*u*r-h*_*r-g*n*d+t*_*d+h*n*p-t*u*p)*C,e[10]=(o*_*r-g*c*r+g*n*a-t*_*a-o*n*p+t*c*p)*C,e[11]=(h*c*r-o*u*r-h*n*a+t*u*a+o*n*d-t*c*d)*C,e[12]=R*C,e[13]=(h*_*i-g*u*i+g*n*f-t*_*f-h*n*m+t*u*m)*C,e[14]=(g*c*i-o*_*i-g*n*l+t*_*l+o*n*m-t*c*m)*C,e[15]=(o*u*i-h*c*i+h*n*l-t*u*l-o*n*f+t*c*f)*C,this}scale(e){const t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),r=1-n,o=e.x,c=e.y,l=e.z,a=r*o,h=r*c;return this.set(a*o+n,a*c-i*l,a*l+i*c,0,a*c+i*l,h*c+n,h*l-i*o,0,a*l-i*c,h*l+i*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,o){return this.set(1,n,r,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,r=t._x,o=t._y,c=t._z,l=t._w,a=r+r,h=o+o,u=c+c,f=r*a,d=r*h,g=r*u,_=o*h,m=o*u,p=c*u,y=l*a,E=l*h,x=l*u,R=n.x,b=n.y,C=n.z;return i[0]=(1-(_+p))*R,i[1]=(d+x)*R,i[2]=(g-E)*R,i[3]=0,i[4]=(d-x)*b,i[5]=(1-(f+p))*b,i[6]=(m+y)*b,i[7]=0,i[8]=(g+E)*C,i[9]=(m-y)*C,i[10]=(1-(f+_))*C,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;let r=Ts.set(i[0],i[1],i[2]).length();const o=Ts.set(i[4],i[5],i[6]).length(),c=Ts.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),e.x=i[12],e.y=i[13],e.z=i[14],jn.copy(this);const a=1/r,h=1/o,u=1/c;return jn.elements[0]*=a,jn.elements[1]*=a,jn.elements[2]*=a,jn.elements[4]*=h,jn.elements[5]*=h,jn.elements[6]*=h,jn.elements[8]*=u,jn.elements[9]*=u,jn.elements[10]*=u,t.setFromRotationMatrix(jn),n.x=r,n.y=o,n.z=c,this}makePerspective(e,t,n,i,r,o,c=ai,l=!1){const a=this.elements,h=2*r/(t-e),u=2*r/(n-i),f=(t+e)/(t-e),d=(n+i)/(n-i);let g,_;if(l)g=r/(o-r),_=o*r/(o-r);else if(c===ai)g=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(c===ia)g=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+c);return a[0]=h,a[4]=0,a[8]=f,a[12]=0,a[1]=0,a[5]=u,a[9]=d,a[13]=0,a[2]=0,a[6]=0,a[10]=g,a[14]=_,a[3]=0,a[7]=0,a[11]=-1,a[15]=0,this}makeOrthographic(e,t,n,i,r,o,c=ai,l=!1){const a=this.elements,h=2/(t-e),u=2/(n-i),f=-(t+e)/(t-e),d=-(n+i)/(n-i);let g,_;if(l)g=1/(o-r),_=o/(o-r);else if(c===ai)g=-2/(o-r),_=-(o+r)/(o-r);else if(c===ia)g=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+c);return a[0]=h,a[4]=0,a[8]=0,a[12]=f,a[1]=0,a[5]=u,a[9]=0,a[13]=d,a[2]=0,a[6]=0,a[10]=g,a[14]=_,a[3]=0,a[7]=0,a[11]=0,a[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Ts=new N,jn=new ft,Mp=new N(0,0,0),yp=new N(1,1,1),zi=new N,co=new N,Ln=new N,Jl=new ft,Ql=new ui;class Wn{constructor(e=0,t=0,n=0,i=Wn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,r=i[0],o=i[4],c=i[8],l=i[1],a=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(t){case"XYZ":this._y=Math.asin(gt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,a),this._z=0);break;case"YXZ":this._x=Math.asin(-gt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(c,d),this._z=Math.atan2(l,a)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(gt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,a)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-gt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,a));break;case"YZX":this._z=Math.asin(gt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,a),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(c,d));break;case"XZY":this._z=Math.asin(-gt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,a),this._y=Math.atan2(c,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Jl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Jl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ql.setFromEuler(this),this.setFromQuaternion(Ql,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Wn.DEFAULT_ORDER="XYZ";class _l{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Sp=0;const eh=new N,ws=new ui,gi=new ft,lo=new N,pr=new N,bp=new N,Ep=new ui,th=new N(1,0,0),nh=new N(0,1,0),ih=new N(0,0,1),sh={type:"added"},Tp={type:"removed"},As={type:"childadded",child:null},wa={type:"childremoved",child:null};class Ft extends or{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Sp++}),this.uuid=$n(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ft.DEFAULT_UP.clone();const e=new N,t=new Wn,n=new ui,i=new N(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ft},normalMatrix:{value:new pt}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=Ft.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ft.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new _l,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ws.setFromAxisAngle(e,t),this.quaternion.multiply(ws),this}rotateOnWorldAxis(e,t){return ws.setFromAxisAngle(e,t),this.quaternion.premultiply(ws),this}rotateX(e){return this.rotateOnAxis(th,e)}rotateY(e){return this.rotateOnAxis(nh,e)}rotateZ(e){return this.rotateOnAxis(ih,e)}translateOnAxis(e,t){return eh.copy(e).applyQuaternion(this.quaternion),this.position.add(eh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(th,e)}translateY(e){return this.translateOnAxis(nh,e)}translateZ(e){return this.translateOnAxis(ih,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(gi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?lo.copy(e):lo.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),pr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?gi.lookAt(pr,lo,this.up):gi.lookAt(lo,pr,this.up),this.quaternion.setFromRotationMatrix(gi),i&&(gi.extractRotation(i.matrixWorld),ws.setFromRotationMatrix(gi),this.quaternion.premultiply(ws.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(sh),As.child=e,this.dispatchEvent(As),As.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Tp),wa.child=e,this.dispatchEvent(wa),wa.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),gi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),gi.multiply(e.parent.matrixWorld)),e.applyMatrix4(gi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(sh),As.child=e,this.dispatchEvent(As),As.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pr,e,bp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pr,Ep,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(c=>({...c,boundingBox:c.boundingBox?c.boundingBox.toJSON():void 0,boundingSphere:c.boundingSphere?c.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(c=>({...c})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(c,l){return c[l.uuid]===void 0&&(c[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);const c=this.geometry.parameters;if(c!==void 0&&c.shapes!==void 0){const l=c.shapes;if(Array.isArray(l))for(let a=0,h=l.length;a<h;a++){const u=l[a];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const c=[];for(let l=0,a=this.material.length;l<a;l++)c.push(r(e.materials,this.material[l]));i.material=c}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let c=0;c<this.children.length;c++)i.children.push(this.children[c].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let c=0;c<this.animations.length;c++){const l=this.animations[c];i.animations.push(r(e.animations,l))}}if(t){const c=o(e.geometries),l=o(e.materials),a=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),d=o(e.animations),g=o(e.nodes);c.length>0&&(n.geometries=c),l.length>0&&(n.materials=l),a.length>0&&(n.textures=a),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=i,n;function o(c){const l=[];for(const a in c){const h=c[a];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}}Ft.DEFAULT_UP=new N(0,1,0);Ft.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ft.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const qn=new N,_i=new N,Aa=new N,xi=new N,Rs=new N,Cs=new N,rh=new N,Ra=new N,Ca=new N,Pa=new N,La=new At,Ia=new At,Da=new At;class zn{constructor(e=new N,t=new N,n=new N){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),qn.subVectors(e,t),i.cross(qn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){qn.subVectors(i,t),_i.subVectors(n,t),Aa.subVectors(e,t);const o=qn.dot(qn),c=qn.dot(_i),l=qn.dot(Aa),a=_i.dot(_i),h=_i.dot(Aa),u=o*a-c*c;if(u===0)return r.set(0,0,0),null;const f=1/u,d=(a*l-c*h)*f,g=(o*h-c*l)*f;return r.set(1-d-g,g,d)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,xi)===null?!1:xi.x>=0&&xi.y>=0&&xi.x+xi.y<=1}static getInterpolation(e,t,n,i,r,o,c,l){return this.getBarycoord(e,t,n,i,xi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,xi.x),l.addScaledVector(o,xi.y),l.addScaledVector(c,xi.z),l)}static getInterpolatedAttribute(e,t,n,i,r,o){return La.setScalar(0),Ia.setScalar(0),Da.setScalar(0),La.fromBufferAttribute(e,t),Ia.fromBufferAttribute(e,n),Da.fromBufferAttribute(e,i),o.setScalar(0),o.addScaledVector(La,r.x),o.addScaledVector(Ia,r.y),o.addScaledVector(Da,r.z),o}static isFrontFacing(e,t,n,i){return qn.subVectors(n,t),_i.subVectors(e,t),qn.cross(_i).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return qn.subVectors(this.c,this.b),_i.subVectors(this.a,this.b),qn.cross(_i).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return zn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return zn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return zn.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return zn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return zn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,r=this.c;let o,c;Rs.subVectors(i,n),Cs.subVectors(r,n),Ra.subVectors(e,n);const l=Rs.dot(Ra),a=Cs.dot(Ra);if(l<=0&&a<=0)return t.copy(n);Ca.subVectors(e,i);const h=Rs.dot(Ca),u=Cs.dot(Ca);if(h>=0&&u<=h)return t.copy(i);const f=l*u-h*a;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),t.copy(n).addScaledVector(Rs,o);Pa.subVectors(e,r);const d=Rs.dot(Pa),g=Cs.dot(Pa);if(g>=0&&d<=g)return t.copy(r);const _=d*a-l*g;if(_<=0&&a>=0&&g<=0)return c=a/(a-g),t.copy(n).addScaledVector(Cs,c);const m=h*g-d*u;if(m<=0&&u-h>=0&&d-g>=0)return rh.subVectors(r,i),c=(u-h)/(u-h+(d-g)),t.copy(i).addScaledVector(rh,c);const p=1/(m+_+f);return o=_*p,c=f*p,t.copy(n).addScaledVector(Rs,o).addScaledVector(Cs,c)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Ku={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Hi={h:0,s:0,l:0},ho={h:0,s:0,l:0};function Ua(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}class st{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Wt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Mt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=Mt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Mt.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=Mt.workingColorSpace){if(e=ml(e,1),t=gt(t,0,1),n=gt(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Ua(o,r,e+1/3),this.g=Ua(o,r,e),this.b=Ua(o,r,e-1/3)}return Mt.colorSpaceToWorking(this,i),this}setStyle(e,t=Wt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const o=i[1],c=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(c))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(c))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(c))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Wt){const n=Ku[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Di(e.r),this.g=Di(e.g),this.b=Di(e.b),this}copyLinearToSRGB(e){return this.r=Ks(e.r),this.g=Ks(e.g),this.b=Ks(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Wt){return Mt.workingToColorSpace(pn.copy(this),e),Math.round(gt(pn.r*255,0,255))*65536+Math.round(gt(pn.g*255,0,255))*256+Math.round(gt(pn.b*255,0,255))}getHexString(e=Wt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Mt.workingColorSpace){Mt.workingToColorSpace(pn.copy(this),t);const n=pn.r,i=pn.g,r=pn.b,o=Math.max(n,i,r),c=Math.min(n,i,r);let l,a;const h=(c+o)/2;if(c===o)l=0,a=0;else{const u=o-c;switch(a=h<=.5?u/(o+c):u/(2-o-c),o){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=a,e.l=h,e}getRGB(e,t=Mt.workingColorSpace){return Mt.workingToColorSpace(pn.copy(this),t),e.r=pn.r,e.g=pn.g,e.b=pn.b,e}getStyle(e=Wt){Mt.workingToColorSpace(pn.copy(this),e);const t=pn.r,n=pn.g,i=pn.b;return e!==Wt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Hi),this.setHSL(Hi.h+e,Hi.s+t,Hi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Hi),e.getHSL(ho);const n=Ir(Hi.h,ho.h,t),i=Ir(Hi.s,ho.s,t),r=Ir(Hi.l,ho.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const pn=new st;st.NAMES=Ku;let wp=0;class Gn extends or{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:wp++}),this.uuid=$n(),this.name="",this.type="Material",this.blending=ds,this.side=Ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=cc,this.blendDst=lc,this.blendEquation=ls,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new st(0,0,0),this.blendAlpha=0,this.depthFunc=$s,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Xl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ms,this.stencilZFail=Ms,this.stencilZPass=Ms,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ds&&(n.blending=this.blending),this.side!==Ni&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==cc&&(n.blendSrc=this.blendSrc),this.blendDst!==lc&&(n.blendDst=this.blendDst),this.blendEquation!==ls&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==$s&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Xl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ms&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ms&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ms&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const o=[];for(const c in r){const l=r[c];delete l.metadata,o.push(l)}return o}if(t){const r=i(e.textures),o=i(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class ci extends Gn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new st(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.combine=ol,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Ai=Ap();function Ap(){const s=new ArrayBuffer(4),e=new Float32Array(s),t=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){const a=l-127;a<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):a<-14?(n[l]=1024>>-a-14,n[l|256]=1024>>-a-14|32768,i[l]=-a-1,i[l|256]=-a-1):a<=15?(n[l]=a+15<<10,n[l|256]=a+15<<10|32768,i[l]=13,i[l|256]=13):a<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}const r=new Uint32Array(2048),o=new Uint32Array(64),c=new Uint32Array(64);for(let l=1;l<1024;++l){let a=l<<13,h=0;for(;(a&8388608)===0;)a<<=1,h-=8388608;a&=-8388609,h+=947912704,r[l]=a|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)o[l]=l<<23;o[31]=1199570944,o[32]=2147483648;for(let l=33;l<63;++l)o[l]=2147483648+(l-32<<23);o[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(c[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:o,offsetTable:c}}function Rp(s){Math.abs(s)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),s=gt(s,-65504,65504),Ai.floatView[0]=s;const e=Ai.uint32View[0],t=e>>23&511;return Ai.baseTable[t]+((e&8388607)>>Ai.shiftTable[t])}function Cp(s){const e=s>>10;return Ai.uint32View[0]=Ai.mantissaTable[Ai.offsetTable[e]+(s&1023)]+Ai.exponentTable[e],Ai.floatView[0]}class uo{static toHalfFloat(e){return Rp(e)}static fromHalfFloat(e){return Cp(e)}}const jt=new N,fo=new Qe;let Pp=0;class rn{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Pp++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=qc,this.updateRanges=[],this.gpuType=An,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)fo.fromBufferAttribute(this,t),fo.applyMatrix3(e),this.setXY(t,fo.x,fo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyMatrix3(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyMatrix4(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyNormalMatrix(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.transformDirection(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Kn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Pt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Kn(t,this.array)),t}setX(e,t){return this.normalized&&(t=Pt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Kn(t,this.array)),t}setY(e,t){return this.normalized&&(t=Pt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Kn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Pt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Kn(t,this.array)),t}setW(e,t){return this.normalized&&(t=Pt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Pt(t,this.array),n=Pt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=Pt(t,this.array),n=Pt(n,this.array),i=Pt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=Pt(t,this.array),n=Pt(n,this.array),i=Pt(i,this.array),r=Pt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==qc&&(e.usage=this.usage),e}}class xl extends rn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Zu extends rn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Nt extends rn{constructor(e,t,n){super(new Float32Array(e),t,n)}}let Lp=0;const Nn=new ft,Na=new Ft,Ps=new N,In=new fi,mr=new fi,cn=new N;class Zt extends or{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Lp++}),this.uuid=$n(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(qu(e)?Zu:xl)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new pt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Nn.makeRotationFromQuaternion(e),this.applyMatrix4(Nn),this}rotateX(e){return Nn.makeRotationX(e),this.applyMatrix4(Nn),this}rotateY(e){return Nn.makeRotationY(e),this.applyMatrix4(Nn),this}rotateZ(e){return Nn.makeRotationZ(e),this.applyMatrix4(Nn),this}translate(e,t,n){return Nn.makeTranslation(e,t,n),this.applyMatrix4(Nn),this}scale(e,t,n){return Nn.makeScale(e,t,n),this.applyMatrix4(Nn),this}lookAt(e){return Na.lookAt(e),Na.updateMatrix(),this.applyMatrix4(Na.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ps).negate(),this.translate(Ps.x,Ps.y,Ps.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let i=0,r=e.length;i<r;i++){const o=e[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Nt(n,3))}else{const n=Math.min(e.length,t.count);for(let i=0;i<n;i++){const r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new fi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const r=t[n];In.setFromBufferAttribute(r),this.morphTargetsRelative?(cn.addVectors(this.boundingBox.min,In.min),this.boundingBox.expandByPoint(cn),cn.addVectors(this.boundingBox.max,In.max),this.boundingBox.expandByPoint(cn)):(this.boundingBox.expandByPoint(In.min),this.boundingBox.expandByPoint(In.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Jn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(e){const n=this.boundingSphere.center;if(In.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){const c=t[r];mr.setFromBufferAttribute(c),this.morphTargetsRelative?(cn.addVectors(In.min,mr.min),In.expandByPoint(cn),cn.addVectors(In.max,mr.max),In.expandByPoint(cn)):(In.expandByPoint(mr.min),In.expandByPoint(mr.max))}In.getCenter(n);let i=0;for(let r=0,o=e.count;r<o;r++)cn.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(cn));if(t)for(let r=0,o=t.length;r<o;r++){const c=t[r],l=this.morphTargetsRelative;for(let a=0,h=c.count;a<h;a++)cn.fromBufferAttribute(c,a),l&&(Ps.fromBufferAttribute(e,a),cn.add(Ps)),i=Math.max(i,n.distanceToSquared(cn))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,i=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new rn(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),c=[],l=[];for(let v=0;v<n.count;v++)c[v]=new N,l[v]=new N;const a=new N,h=new N,u=new N,f=new Qe,d=new Qe,g=new Qe,_=new N,m=new N;function p(v,M,S){a.fromBufferAttribute(n,v),h.fromBufferAttribute(n,M),u.fromBufferAttribute(n,S),f.fromBufferAttribute(r,v),d.fromBufferAttribute(r,M),g.fromBufferAttribute(r,S),h.sub(a),u.sub(a),d.sub(f),g.sub(f);const A=1/(d.x*g.y-g.x*d.y);isFinite(A)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(u,-d.y).multiplyScalar(A),m.copy(u).multiplyScalar(d.x).addScaledVector(h,-g.x).multiplyScalar(A),c[v].add(_),c[M].add(_),c[S].add(_),l[v].add(m),l[M].add(m),l[S].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let v=0,M=y.length;v<M;++v){const S=y[v],A=S.start,F=S.count;for(let X=A,q=A+F;X<q;X+=3)p(e.getX(X+0),e.getX(X+1),e.getX(X+2))}const E=new N,x=new N,R=new N,b=new N;function C(v){R.fromBufferAttribute(i,v),b.copy(R);const M=c[v];E.copy(M),E.sub(R.multiplyScalar(R.dot(M))).normalize(),x.crossVectors(b,M);const A=x.dot(l[v])<0?-1:1;o.setXYZW(v,E.x,E.y,E.z,A)}for(let v=0,M=y.length;v<M;++v){const S=y[v],A=S.start,F=S.count;for(let X=A,q=A+F;X<q;X+=3)C(e.getX(X+0)),C(e.getX(X+1)),C(e.getX(X+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new rn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);const i=new N,r=new N,o=new N,c=new N,l=new N,a=new N,h=new N,u=new N;if(e)for(let f=0,d=e.count;f<d;f+=3){const g=e.getX(f+0),_=e.getX(f+1),m=e.getX(f+2);i.fromBufferAttribute(t,g),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,_),a.fromBufferAttribute(n,m),c.add(h),l.add(h),a.add(h),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,a.x,a.y,a.z)}else for(let f=0,d=t.count;f<d;f+=3)i.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)cn.fromBufferAttribute(e,t),cn.normalize(),e.setXYZ(t,cn.x,cn.y,cn.z)}toNonIndexed(){function e(c,l){const a=c.array,h=c.itemSize,u=c.normalized,f=new a.constructor(l.length*h);let d=0,g=0;for(let _=0,m=l.length;_<m;_++){c.isInterleavedBufferAttribute?d=l[_]*c.data.stride+c.offset:d=l[_]*h;for(let p=0;p<h;p++)f[g++]=a[d++]}return new rn(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Zt,n=this.index.array,i=this.attributes;for(const c in i){const l=i[c],a=e(l,n);t.setAttribute(c,a)}const r=this.morphAttributes;for(const c in r){const l=[],a=r[c];for(let h=0,u=a.length;h<u;h++){const f=a[h],d=e(f,n);l.push(d)}t.morphAttributes[c]=l}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let c=0,l=o.length;c<l;c++){const a=o[c];t.addGroup(a.start,a.count,a.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const a in l)l[a]!==void 0&&(e[a]=l[a]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const a=n[l];e.data.attributes[l]=a.toJSON(e.data)}const i={};let r=!1;for(const l in this.morphAttributes){const a=this.morphAttributes[l],h=[];for(let u=0,f=a.length;u<f;u++){const d=a[u];h.push(d.toJSON(e.data))}h.length>0&&(i[l]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const c=this.boundingSphere;return c!==null&&(e.data.boundingSphere=c.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const i=e.attributes;for(const a in i){const h=i[a];this.setAttribute(a,h.clone(t))}const r=e.morphAttributes;for(const a in r){const h=[],u=r[a];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[a]=h}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let a=0,h=o.length;a<h;a++){const u=o[a];this.addGroup(u.start,u.count,u.materialIndex)}const c=e.boundingBox;c!==null&&(this.boundingBox=c.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const oh=new ft,ts=new $r,po=new Jn,ah=new N,mo=new N,go=new N,_o=new N,Fa=new N,xo=new N,ch=new N,vo=new N;class nn extends Ft{constructor(e=new Zt,t=new ci){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){const c=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=r}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const c=this.morphTargetInfluences;if(r&&c){xo.set(0,0,0);for(let l=0,a=r.length;l<a;l++){const h=c[l],u=r[l];h!==0&&(Fa.fromBufferAttribute(u,e),o?xo.addScaledVector(Fa,h):xo.addScaledVector(Fa.sub(t),h))}t.add(xo)}return t}raycast(e,t){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),po.copy(n.boundingSphere),po.applyMatrix4(r),ts.copy(e.ray).recast(e.near),!(po.containsPoint(ts.origin)===!1&&(ts.intersectSphere(po,ah)===null||ts.origin.distanceToSquared(ah)>(e.far-e.near)**2))&&(oh.copy(r).invert(),ts.copy(e.ray).applyMatrix4(oh),!(n.boundingBox!==null&&ts.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ts)))}_computeIntersections(e,t,n){let i;const r=this.geometry,o=this.material,c=r.index,l=r.attributes.position,a=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(c!==null)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){const m=f[g],p=o[m.materialIndex],y=Math.max(m.start,d.start),E=Math.min(c.count,Math.min(m.start+m.count,d.start+d.count));for(let x=y,R=E;x<R;x+=3){const b=c.getX(x),C=c.getX(x+1),v=c.getX(x+2);i=Mo(this,p,e,n,a,h,u,b,C,v),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const g=Math.max(0,d.start),_=Math.min(c.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){const y=c.getX(m),E=c.getX(m+1),x=c.getX(m+2);i=Mo(this,o,e,n,a,h,u,y,E,x),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){const m=f[g],p=o[m.materialIndex],y=Math.max(m.start,d.start),E=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let x=y,R=E;x<R;x+=3){const b=x,C=x+1,v=x+2;i=Mo(this,p,e,n,a,h,u,b,C,v),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const g=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){const y=m,E=m+1,x=m+2;i=Mo(this,o,e,n,a,h,u,y,E,x),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}}function Ip(s,e,t,n,i,r,o,c){let l;if(e.side===Rn?l=n.intersectTriangle(o,r,i,!0,c):l=n.intersectTriangle(i,r,o,e.side===Ni,c),l===null)return null;vo.copy(c),vo.applyMatrix4(s.matrixWorld);const a=t.ray.origin.distanceTo(vo);return a<t.near||a>t.far?null:{distance:a,point:vo.clone(),object:s}}function Mo(s,e,t,n,i,r,o,c,l,a){s.getVertexPosition(c,mo),s.getVertexPosition(l,go),s.getVertexPosition(a,_o);const h=Ip(s,e,t,n,mo,go,_o,ch);if(h){const u=new N;zn.getBarycoord(ch,mo,go,_o,u),i&&(h.uv=zn.getInterpolatedAttribute(i,c,l,a,u,new Qe)),r&&(h.uv1=zn.getInterpolatedAttribute(r,c,l,a,u,new Qe)),o&&(h.normal=zn.getInterpolatedAttribute(o,c,l,a,u,new N),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const f={a:c,b:l,c:a,normal:new N,materialIndex:0};zn.getNormal(mo,go,_o,f.normal),h.face=f,h.barycoord=u}return h}class Qn extends Zt{constructor(e=1,t=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};const c=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);const l=[],a=[],h=[],u=[];let f=0,d=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,i,o,2),g("x","z","y",1,-1,e,n,-t,i,o,3),g("x","y","z",1,-1,e,t,n,i,r,4),g("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Nt(a,3)),this.setAttribute("normal",new Nt(h,3)),this.setAttribute("uv",new Nt(u,2));function g(_,m,p,y,E,x,R,b,C,v,M){const S=x/C,A=R/v,F=x/2,X=R/2,q=b/2,I=C+1,V=v+1;let te=0,$=0;const D=new N;for(let ee=0;ee<V;ee++){const oe=ee*A-X;for(let W=0;W<I;W++){const ie=W*S-F;D[_]=ie*y,D[m]=oe*E,D[p]=q,a.push(D.x,D.y,D.z),D[_]=0,D[m]=0,D[p]=b>0?1:-1,h.push(D.x,D.y,D.z),u.push(W/C),u.push(1-ee/v),te+=1}}for(let ee=0;ee<v;ee++)for(let oe=0;oe<C;oe++){const W=f+oe+I*ee,ie=f+oe+I*(ee+1),De=f+(oe+1)+I*(ee+1),Be=f+(oe+1)+I*ee;l.push(W,ie,Be),l.push(ie,De,Be),$+=6}c.addGroup(d,$,M),d+=$,f+=te}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Qn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function tr(s){const e={};for(const t in s){e[t]={};for(const n in s[t]){const i=s[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Mn(s){const e={};for(let t=0;t<s.length;t++){const n=tr(s[t]);for(const i in n)e[i]=n[i]}return e}function Dp(s){const e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function $u(s){const e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Mt.workingColorSpace}const Up={clone:tr,merge:Mn};var Np=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Fp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Zi extends Gn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Np,this.fragmentShader=Fp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=tr(e.uniforms),this.uniformsGroups=Dp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const o=this.uniforms[i].value;o&&o.isTexture?t.uniforms[i]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[i]={type:"m4",value:o.toArray()}:t.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Ju extends Ft{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=ai,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Vi=new N,lh=new Qe,hh=new Qe;class Sn extends Ju{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=er*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Lr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return er*2*Math.atan(Math.tan(Lr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Vi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Vi.x,Vi.y).multiplyScalar(-e/Vi.z),Vi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Vi.x,Vi.y).multiplyScalar(-e/Vi.z)}getViewSize(e,t){return this.getViewBounds(e,lh,hh),t.subVectors(hh,lh)}setViewOffset(e,t,n,i,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Lr*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,a=o.fullHeight;r+=o.offsetX*i/l,t-=o.offsetY*n/a,i*=o.width/l,n*=o.height/a}const c=this.filmOffset;c!==0&&(r+=e*c/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Ls=-90,Is=1;class Op extends Ft{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Sn(Ls,Is,e,t);i.layers=this.layers,this.add(i);const r=new Sn(Ls,Is,e,t);r.layers=this.layers,this.add(r);const o=new Sn(Ls,Is,e,t);o.layers=this.layers,this.add(o);const c=new Sn(Ls,Is,e,t);c.layers=this.layers,this.add(c);const l=new Sn(Ls,Is,e,t);l.layers=this.layers,this.add(l);const a=new Sn(Ls,Is,e,t);a.layers=this.layers,this.add(a)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,r,o,c,l]=t;for(const a of t)this.remove(a);if(e===ai)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),c.up.set(0,1,0),c.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ia)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),c.up.set(0,-1,0),c.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const a of t)this.add(a),a.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,o,c,l,a,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,r),e.setRenderTarget(n,1,i),e.render(t,o),e.setRenderTarget(n,2,i),e.render(t,c),e.setRenderTarget(n,3,i),e.render(t,l),e.setRenderTarget(n,4,i),e.render(t,a),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,i),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Qu extends sn{constructor(e=[],t=Js,n,i,r,o,c,l,a,h){super(e,t,n,i,r,o,c,l,a,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Bp extends gs{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Qu(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Qn(5,5,5),r=new Zi({name:"CubemapFromEquirect",uniforms:tr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Rn,blending:Yi});r.uniforms.tEquirect.value=t;const o=new nn(i,r),c=t.minFilter;return t.minFilter===Hn&&(t.minFilter=Kt),new Op(1,10,this).update(e,o),t.minFilter=c,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){const r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,i);e.setRenderTarget(r)}}class Zn extends Ft{constructor(){super(),this.isGroup=!0,this.type="Group"}}const kp={type:"move"};class Oa{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Zn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Zn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Zn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,o=null;const c=this._targetRay,l=this._grip,a=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(a&&e.hand){o=!0;for(const _ of e.hand.values()){const m=t.getJointPose(_,n),p=this._getHandJoint(a,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=a.joints["index-finger-tip"],u=a.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,g=.005;a.inputState.pinching&&f>d+g?(a.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!a.inputState.pinching&&f<=d-g&&(a.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));c!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(c.matrix.fromArray(i.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,i.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(i.linearVelocity)):c.hasLinearVelocity=!1,i.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(i.angularVelocity)):c.hasAngularVelocity=!1,this.dispatchEvent(kp)))}return c!==null&&(c.visible=i!==null),l!==null&&(l.visible=r!==null),a!==null&&(a.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Zn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class vl{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new st(e),this.density=t}clone(){return new vl(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class ef extends Ft{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Wn,this.environmentIntensity=1,this.environmentRotation=new Wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class tf{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=qc,this.updateRanges=[],this.version=0,this.uuid=$n()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=$n()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=$n()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const xn=new N;class jr{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)xn.fromBufferAttribute(this,t),xn.applyMatrix4(e),this.setXYZ(t,xn.x,xn.y,xn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)xn.fromBufferAttribute(this,t),xn.applyNormalMatrix(e),this.setXYZ(t,xn.x,xn.y,xn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)xn.fromBufferAttribute(this,t),xn.transformDirection(e),this.setXYZ(t,xn.x,xn.y,xn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Kn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Pt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Pt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Pt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Pt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Pt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Kn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Kn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Kn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Kn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Pt(t,this.array),n=Pt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=Pt(t,this.array),n=Pt(n,this.array),i=Pt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Pt(t,this.array),n=Pt(n,this.array),i=Pt(i,this.array),r=Pt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new rn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new jr(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class nf extends Gn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new st(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let Ds;const gr=new N,Us=new N,Ns=new N,Fs=new Qe,_r=new Qe,sf=new ft,yo=new N,xr=new N,So=new N,uh=new Qe,Ba=new Qe,fh=new Qe;class zp extends Ft{constructor(e=new nf){if(super(),this.isSprite=!0,this.type="Sprite",Ds===void 0){Ds=new Zt;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new tf(t,5);Ds.setIndex([0,1,2,0,2,3]),Ds.setAttribute("position",new jr(n,3,0,!1)),Ds.setAttribute("uv",new jr(n,2,3,!1))}this.geometry=Ds,this.material=e,this.center=new Qe(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Us.setFromMatrixScale(this.matrixWorld),sf.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ns.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Us.multiplyScalar(-Ns.z);const n=this.material.rotation;let i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));const o=this.center;bo(yo.set(-.5,-.5,0),Ns,o,Us,i,r),bo(xr.set(.5,-.5,0),Ns,o,Us,i,r),bo(So.set(.5,.5,0),Ns,o,Us,i,r),uh.set(0,0),Ba.set(1,0),fh.set(1,1);let c=e.ray.intersectTriangle(yo,xr,So,!1,gr);if(c===null&&(bo(xr.set(-.5,.5,0),Ns,o,Us,i,r),Ba.set(0,1),c=e.ray.intersectTriangle(yo,So,xr,!1,gr),c===null))return;const l=e.ray.origin.distanceTo(gr);l<e.near||l>e.far||t.push({distance:l,point:gr.clone(),uv:zn.getInterpolation(gr,yo,xr,So,uh,Ba,fh,new Qe),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function bo(s,e,t,n,i,r){Fs.subVectors(s,t).addScalar(.5).multiply(n),i!==void 0?(_r.x=r*Fs.x-i*Fs.y,_r.y=i*Fs.x+r*Fs.y):_r.copy(Fs),s.copy(e),s.x+=_r.x,s.y+=_r.y,s.applyMatrix4(sf)}const Eo=new N,dh=new N;class Hp extends Ft{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0}copy(e){super.copy(e,!1);const t=e.levels;for(let n=0,i=t.length;n<i;n++){const r=t[n];this.addLevel(r.object.clone(),r.distance,r.hysteresis)}return this.autoUpdate=e.autoUpdate,this}addLevel(e,t=0,n=0){t=Math.abs(t);const i=this.levels;let r;for(r=0;r<i.length&&!(t<i[r].distance);r++);return i.splice(r,0,{distance:t,hysteresis:n,object:e}),this.add(e),this}removeLevel(e){const t=this.levels;for(let n=0;n<t.length;n++)if(t[n].distance===e){const i=t.splice(n,1);return this.remove(i[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getObjectForDistance(e){const t=this.levels;if(t.length>0){let n,i;for(n=1,i=t.length;n<i;n++){let r=t[n].distance;if(t[n].object.visible&&(r-=r*t[n].hysteresis),e<r)break}return t[n-1].object}return null}raycast(e,t){if(this.levels.length>0){Eo.setFromMatrixPosition(this.matrixWorld);const i=e.ray.origin.distanceTo(Eo);this.getObjectForDistance(i).raycast(e,t)}}update(e){const t=this.levels;if(t.length>1){Eo.setFromMatrixPosition(e.matrixWorld),dh.setFromMatrixPosition(this.matrixWorld);const n=Eo.distanceTo(dh)/e.zoom;t[0].object.visible=!0;let i,r;for(i=1,r=t.length;i<r;i++){let o=t[i].distance;if(t[i].object.visible&&(o-=o*t[i].hysteresis),n>=o)t[i-1].object.visible=!1,t[i].object.visible=!0;else break}for(this._currentLevel=i-1;i<r;i++)t[i].object.visible=!1}}toJSON(e){const t=super.toJSON(e);this.autoUpdate===!1&&(t.object.autoUpdate=!1),t.object.levels=[];const n=this.levels;for(let i=0,r=n.length;i<r;i++){const o=n[i];t.object.levels.push({object:o.object.uuid,distance:o.distance,hysteresis:o.hysteresis})}return t}}const ph=new N,mh=new At,gh=new At,Vp=new N,_h=new ft,To=new N,ka=new Jn,xh=new ft,za=new $r;class Yc extends nn{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Hl,this.bindMatrix=new ft,this.bindMatrixInverse=new ft,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new fi),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,To),this.boundingBox.expandByPoint(To)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Jn),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,To),this.boundingSphere.expandByPoint(To)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){const n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ka.copy(this.boundingSphere),ka.applyMatrix4(i),e.ray.intersectsSphere(ka)!==!1&&(xh.copy(i).invert(),za.copy(e.ray).applyMatrix4(xh),!(this.boundingBox!==null&&za.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,za)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new At,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);const r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Hl?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Nd?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,i=this.geometry;mh.fromBufferAttribute(i.attributes.skinIndex,e),gh.fromBufferAttribute(i.attributes.skinWeight,e),ph.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){const o=gh.getComponent(r);if(o!==0){const c=mh.getComponent(r);_h.multiplyMatrices(n.bones[c].matrixWorld,n.boneInverses[c]),t.addScaledVector(Vp.copy(ph).applyMatrix4(_h),o)}}return t.applyMatrix4(this.bindMatrixInverse)}}class Ml extends Ft{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Jr extends sn{constructor(e=null,t=1,n=1,i,r,o,c,l,a=bn,h=bn,u,f){super(null,o,c,l,a,h,i,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const vh=new ft,Gp=new ft;class la{constructor(e=[],t=[]){this.uuid=$n(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new ft)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new ft;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,o=e.length;r<o;r++){const c=e[r]?e[r].matrixWorld:Gp;vh.multiplyMatrices(c,t[r]),vh.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new la(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new Jr(t,e,e,Vn,An);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){const r=e.bones[n];let o=t[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new Ml),this.bones.push(o),this.boneInverses.push(new ft().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){const o=t[i];e.bones.push(o.uuid);const c=n[i];e.boneInverses.push(c.toArray())}return e}}class Kc extends rn{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Os=new ft,Mh=new ft,wo=[],yh=new fi,Wp=new ft,vr=new nn,Mr=new Jn;class rf extends nn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Kc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Wp)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new fi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Os),yh.copy(e.boundingBox).applyMatrix4(Os),this.boundingBox.union(yh)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Jn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Os),Mr.copy(e.boundingSphere).applyMatrix4(Os),this.boundingSphere.union(Mr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let c=0;c<n.length;c++)n[c]=i[o+c]}raycast(e,t){const n=this.matrixWorld,i=this.count;if(vr.geometry=this.geometry,vr.material=this.material,vr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Mr.copy(this.boundingSphere),Mr.applyMatrix4(n),e.ray.intersectsSphere(Mr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Os),Mh.multiplyMatrices(n,Os),vr.matrixWorld=Mh,vr.raycast(e,wo);for(let o=0,c=wo.length;o<c;o++){const l=wo[o];l.instanceId=r,l.object=this,t.push(l)}wo.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Kc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Jr(new Float32Array(i*this.count),i,this.count,hl,An));const r=this.morphTexture.source.data.data;let o=0;for(let a=0;a<n.length;a++)o+=n[a];const c=this.geometry.morphTargetsRelative?1:1-o,l=i*e;r[l]=c,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Ha=new N,Xp=new N,jp=new pt;class os{constructor(e=new N(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=Ha.subVectors(n,t).cross(Xp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(Ha),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||jp.getNormalMatrix(e),i=this.coplanarPoint(Ha).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const ns=new Jn,qp=new Qe(.5,.5),Ao=new N;class yl{constructor(e=new os,t=new os,n=new os,i=new os,r=new os,o=new os){this.planes=[e,t,n,i,r,o]}set(e,t,n,i,r,o){const c=this.planes;return c[0].copy(e),c[1].copy(t),c[2].copy(n),c[3].copy(i),c[4].copy(r),c[5].copy(o),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ai,n=!1){const i=this.planes,r=e.elements,o=r[0],c=r[1],l=r[2],a=r[3],h=r[4],u=r[5],f=r[6],d=r[7],g=r[8],_=r[9],m=r[10],p=r[11],y=r[12],E=r[13],x=r[14],R=r[15];if(i[0].setComponents(a-o,d-h,p-g,R-y).normalize(),i[1].setComponents(a+o,d+h,p+g,R+y).normalize(),i[2].setComponents(a+c,d+u,p+_,R+E).normalize(),i[3].setComponents(a-c,d-u,p-_,R-E).normalize(),n)i[4].setComponents(l,f,m,x).normalize(),i[5].setComponents(a-l,d-f,p-m,R-x).normalize();else if(i[4].setComponents(a-l,d-f,p-m,R-x).normalize(),t===ai)i[5].setComponents(a+l,d+f,p+m,R+x).normalize();else if(t===ia)i[5].setComponents(l,f,m,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ns.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ns.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ns)}intersectsSprite(e){ns.center.set(0,0,0);const t=qp.distanceTo(e.center);return ns.radius=.7071067811865476+t,ns.applyMatrix4(e.matrixWorld),this.intersectsSphere(ns)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(Ao.x=i.normal.x>0?e.max.x:e.min.x,Ao.y=i.normal.y>0?e.max.y:e.min.y,Ao.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Ao)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class of extends Gn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new st(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const sa=new N,ra=new N,Sh=new ft,yr=new $r,Ro=new Jn,Va=new N,bh=new N;class Sl extends Ft{constructor(e=new Zt,t=new of){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)sa.fromBufferAttribute(t,i-1),ra.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=sa.distanceTo(ra);e.setAttribute("lineDistance",new Nt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ro.copy(n.boundingSphere),Ro.applyMatrix4(i),Ro.radius+=r,e.ray.intersectsSphere(Ro)===!1)return;Sh.copy(i).invert(),yr.copy(e.ray).applyMatrix4(Sh);const c=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=c*c,a=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){const d=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let _=d,m=g-1;_<m;_+=a){const p=h.getX(_),y=h.getX(_+1),E=Co(this,e,yr,l,p,y,_);E&&t.push(E)}if(this.isLineLoop){const _=h.getX(g-1),m=h.getX(d),p=Co(this,e,yr,l,_,m,g-1);p&&t.push(p)}}else{const d=Math.max(0,o.start),g=Math.min(f.count,o.start+o.count);for(let _=d,m=g-1;_<m;_+=a){const p=Co(this,e,yr,l,_,_+1,_);p&&t.push(p)}if(this.isLineLoop){const _=Co(this,e,yr,l,g-1,d,g-1);_&&t.push(_)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){const c=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=r}}}}}function Co(s,e,t,n,i,r,o){const c=s.geometry.attributes.position;if(sa.fromBufferAttribute(c,i),ra.fromBufferAttribute(c,r),t.distanceSqToSegment(sa,ra,Va,bh)>n)return;Va.applyMatrix4(s.matrixWorld);const a=e.ray.origin.distanceTo(Va);if(!(a<e.near||a>e.far))return{distance:a,point:bh.clone().applyMatrix4(s.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:s}}const Eh=new N,Th=new N;class Yp extends Sl{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)Eh.fromBufferAttribute(t,i),Th.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Eh.distanceTo(Th);e.setAttribute("lineDistance",new Nt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Kp extends Sl{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}}class bl extends Gn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new st(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const wh=new ft,Zc=new $r,Po=new Jn,Lo=new N;class af extends Ft{constructor(e=new Zt,t=new bl){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Po.copy(n.boundingSphere),Po.applyMatrix4(i),Po.radius+=r,e.ray.intersectsSphere(Po)===!1)return;wh.copy(i).invert(),Zc.copy(e.ray).applyMatrix4(wh);const c=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=c*c,a=n.index,u=n.attributes.position;if(a!==null){const f=Math.max(0,o.start),d=Math.min(a.count,o.start+o.count);for(let g=f,_=d;g<_;g++){const m=a.getX(g);Lo.fromBufferAttribute(u,m),Ah(Lo,m,l,i,e,t,this)}}else{const f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let g=f,_=d;g<_;g++)Lo.fromBufferAttribute(u,g),Ah(Lo,g,l,i,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){const c=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=r}}}}}function Ah(s,e,t,n,i,r,o){const c=Zc.distanceSqToPoint(s);if(c<t){const l=new N;Zc.closestPointToPoint(s,l),l.applyMatrix4(n);const a=i.ray.origin.distanceTo(l);if(a<i.near||a>i.far)return;r.push({distance:a,distanceToRay:Math.sqrt(c),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}class ha extends sn{constructor(e,t,n,i,r,o,c,l,a){super(e,t,n,i,r,o,c,l,a),this.isCanvasTexture=!0,this.needsUpdate=!0}}class cf extends sn{constructor(e,t,n=ms,i,r,o,c=bn,l=bn,a,h=zr,u=1){if(h!==zr&&h!==Hr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const f={width:e,height:t,depth:u};super(f,i,r,o,c,l,h,n,a),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new gl(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class lf extends sn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class li extends Zt{constructor(e=1,t=1,n=1,i=32,r=1,o=!1,c=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:o,thetaStart:c,thetaLength:l};const a=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],f=[],d=[];let g=0;const _=[],m=n/2;let p=0;y(),o===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new Nt(u,3)),this.setAttribute("normal",new Nt(f,3)),this.setAttribute("uv",new Nt(d,2));function y(){const x=new N,R=new N;let b=0;const C=(t-e)/n;for(let v=0;v<=r;v++){const M=[],S=v/r,A=S*(t-e)+e;for(let F=0;F<=i;F++){const X=F/i,q=X*l+c,I=Math.sin(q),V=Math.cos(q);R.x=A*I,R.y=-S*n+m,R.z=A*V,u.push(R.x,R.y,R.z),x.set(I,C,V).normalize(),f.push(x.x,x.y,x.z),d.push(X,1-S),M.push(g++)}_.push(M)}for(let v=0;v<i;v++)for(let M=0;M<r;M++){const S=_[M][v],A=_[M+1][v],F=_[M+1][v+1],X=_[M][v+1];(e>0||M!==0)&&(h.push(S,A,X),b+=3),(t>0||M!==r-1)&&(h.push(A,F,X),b+=3)}a.addGroup(p,b,0),p+=b}function E(x){const R=g,b=new Qe,C=new N;let v=0;const M=x===!0?e:t,S=x===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,m*S,0),f.push(0,S,0),d.push(.5,.5),g++;const A=g;for(let F=0;F<=i;F++){const q=F/i*l+c,I=Math.cos(q),V=Math.sin(q);C.x=M*V,C.y=m*S,C.z=M*I,u.push(C.x,C.y,C.z),f.push(0,S,0),b.x=I*.5+.5,b.y=V*.5*S+.5,d.push(b.x,b.y),g++}for(let F=0;F<i;F++){const X=R+F,q=A+F;x===!0?h.push(q,q+1,X):h.push(q+1,q,X),v+=3}a.addGroup(p,v,x===!0?1:2),p+=v}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new li(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class El extends li{constructor(e=1,t=1,n=32,i=1,r=!1,o=0,c=Math.PI*2){super(0,e,t,n,i,r,o,c),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:o,thetaLength:c}}static fromJSON(e){return new El(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class ua extends Zt{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};const r=[],o=[];c(i),a(n),h(),this.setAttribute("position",new Nt(r,3)),this.setAttribute("normal",new Nt(r.slice(),3)),this.setAttribute("uv",new Nt(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function c(y){const E=new N,x=new N,R=new N;for(let b=0;b<t.length;b+=3)d(t[b+0],E),d(t[b+1],x),d(t[b+2],R),l(E,x,R,y)}function l(y,E,x,R){const b=R+1,C=[];for(let v=0;v<=b;v++){C[v]=[];const M=y.clone().lerp(x,v/b),S=E.clone().lerp(x,v/b),A=b-v;for(let F=0;F<=A;F++)F===0&&v===b?C[v][F]=M:C[v][F]=M.clone().lerp(S,F/A)}for(let v=0;v<b;v++)for(let M=0;M<2*(b-v)-1;M++){const S=Math.floor(M/2);M%2===0?(f(C[v][S+1]),f(C[v+1][S]),f(C[v][S])):(f(C[v][S+1]),f(C[v+1][S+1]),f(C[v+1][S]))}}function a(y){const E=new N;for(let x=0;x<r.length;x+=3)E.x=r[x+0],E.y=r[x+1],E.z=r[x+2],E.normalize().multiplyScalar(y),r[x+0]=E.x,r[x+1]=E.y,r[x+2]=E.z}function h(){const y=new N;for(let E=0;E<r.length;E+=3){y.x=r[E+0],y.y=r[E+1],y.z=r[E+2];const x=m(y)/2/Math.PI+.5,R=p(y)/Math.PI+.5;o.push(x,1-R)}g(),u()}function u(){for(let y=0;y<o.length;y+=6){const E=o[y+0],x=o[y+2],R=o[y+4],b=Math.max(E,x,R),C=Math.min(E,x,R);b>.9&&C<.1&&(E<.2&&(o[y+0]+=1),x<.2&&(o[y+2]+=1),R<.2&&(o[y+4]+=1))}}function f(y){r.push(y.x,y.y,y.z)}function d(y,E){const x=y*3;E.x=e[x+0],E.y=e[x+1],E.z=e[x+2]}function g(){const y=new N,E=new N,x=new N,R=new N,b=new Qe,C=new Qe,v=new Qe;for(let M=0,S=0;M<r.length;M+=9,S+=6){y.set(r[M+0],r[M+1],r[M+2]),E.set(r[M+3],r[M+4],r[M+5]),x.set(r[M+6],r[M+7],r[M+8]),b.set(o[S+0],o[S+1]),C.set(o[S+2],o[S+3]),v.set(o[S+4],o[S+5]),R.copy(y).add(E).add(x).divideScalar(3);const A=m(R);_(b,S+0,y,A),_(C,S+2,E,A),_(v,S+4,x,A)}}function _(y,E,x,R){R<0&&y.x===1&&(o[E]=y.x-1),x.x===0&&x.z===0&&(o[E]=R/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function p(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ua(e.vertices,e.indices,e.radius,e.details)}}class Tl extends ua{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Tl(e.radius,e.detail)}}class wl extends ua{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new wl(e.radius,e.detail)}}class Al extends Zt{constructor(e=[new Qe(0,-.5),new Qe(.5,0),new Qe(0,.5)],t=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=gt(i,0,Math.PI*2);const r=[],o=[],c=[],l=[],a=[],h=1/t,u=new N,f=new Qe,d=new N,g=new N,_=new N;let m=0,p=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:m=e[y+1].x-e[y].x,p=e[y+1].y-e[y].y,d.x=p*1,d.y=-m,d.z=p*0,_.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case e.length-1:l.push(_.x,_.y,_.z);break;default:m=e[y+1].x-e[y].x,p=e[y+1].y-e[y].y,d.x=p*1,d.y=-m,d.z=p*0,g.copy(d),d.x+=_.x,d.y+=_.y,d.z+=_.z,d.normalize(),l.push(d.x,d.y,d.z),_.copy(g)}for(let y=0;y<=t;y++){const E=n+y*h*i,x=Math.sin(E),R=Math.cos(E);for(let b=0;b<=e.length-1;b++){u.x=e[b].x*x,u.y=e[b].y,u.z=e[b].x*R,o.push(u.x,u.y,u.z),f.x=y/t,f.y=b/(e.length-1),c.push(f.x,f.y);const C=l[3*b+0]*x,v=l[3*b+1],M=l[3*b+0]*R;a.push(C,v,M)}}for(let y=0;y<t;y++)for(let E=0;E<e.length-1;E++){const x=E+y*e.length,R=x,b=x+e.length,C=x+e.length+1,v=x+1;r.push(R,b,v),r.push(C,v,b)}this.setIndex(r),this.setAttribute("position",new Nt(o,3)),this.setAttribute("uv",new Nt(c,2)),this.setAttribute("normal",new Nt(a,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Al(e.points,e.segments,e.phiStart,e.phiLength)}}class _s extends Zt{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const r=e/2,o=t/2,c=Math.floor(n),l=Math.floor(i),a=c+1,h=l+1,u=e/c,f=t/l,d=[],g=[],_=[],m=[];for(let p=0;p<h;p++){const y=p*f-o;for(let E=0;E<a;E++){const x=E*u-r;g.push(x,-y,0),_.push(0,0,1),m.push(E/c),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<c;y++){const E=y+a*p,x=y+a*(p+1),R=y+1+a*(p+1),b=y+1+a*p;d.push(E,x,b),d.push(x,R,b)}this.setIndex(d),this.setAttribute("position",new Nt(g,3)),this.setAttribute("normal",new Nt(_,3)),this.setAttribute("uv",new Nt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new _s(e.width,e.height,e.widthSegments,e.heightSegments)}}class Rl extends Zt{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,o=0,c=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:o,thetaLength:c},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(o+c,Math.PI);let a=0;const h=[],u=new N,f=new N,d=[],g=[],_=[],m=[];for(let p=0;p<=n;p++){const y=[],E=p/n;let x=0;p===0&&o===0?x=.5/t:p===n&&l===Math.PI&&(x=-.5/t);for(let R=0;R<=t;R++){const b=R/t;u.x=-e*Math.cos(i+b*r)*Math.sin(o+E*c),u.y=e*Math.cos(o+E*c),u.z=e*Math.sin(i+b*r)*Math.sin(o+E*c),g.push(u.x,u.y,u.z),f.copy(u).normalize(),_.push(f.x,f.y,f.z),m.push(b+x,1-E),y.push(a++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<t;y++){const E=h[p][y+1],x=h[p][y],R=h[p+1][y],b=h[p+1][y+1];(p!==0||o>0)&&d.push(E,x,b),(p!==n-1||l<Math.PI)&&d.push(x,R,b)}this.setIndex(d),this.setAttribute("position",new Nt(g,3)),this.setAttribute("normal",new Nt(_,3)),this.setAttribute("uv",new Nt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Rl(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class $i extends Gn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new st(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new st(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=pl,this.normalScale=new Qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class di extends $i{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Qe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return gt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new st(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new st(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new st(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Rh extends Gn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new st(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new st(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=pl,this.normalScale=new Qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.combine=ol,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Zp extends Gn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Bd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class $p extends Gn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}function Io(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function Jp(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Qp(s){function e(i,r){return s[i]-s[r]}const t=s.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function Ch(s,e,t){const n=s.length,i=new s.constructor(n);for(let r=0,o=0;o!==n;++r){const c=t[r]*e;for(let l=0;l!==e;++l)i[o++]=s[c+l]}return i}function hf(s,e,t,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=s[i++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=s[i++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=s[i++];while(r!==void 0)}class Qr{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,i=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<i)){for(let c=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===c)break;if(r=i,i=t[++n],e<i)break e}o=t.length;break t}if(!(e>=r)){const c=t[1];e<c&&(n=2,r=c);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){const c=n+o>>>1;e<t[c]?o=c:n=c+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let o=0;o!==i;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class em extends Qr{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Vl,endingEnd:Vl}}intervalChanged_(e,t,n){const i=this.parameterPositions;let r=e-2,o=e+1,c=i[r],l=i[o];if(c===void 0)switch(this.getSettings_().endingStart){case Gl:r=e,c=2*t-n;break;case Wl:r=i.length-2,c=t+i[r]-i[r+1];break;default:r=e,c=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Gl:o=e,l=2*n-t;break;case Wl:o=1,l=n+i[1]-i[0];break;default:o=e-1,l=t}const a=(n-t)*.5,h=this.valueSize;this._weightPrev=a/(t-c),this._weightNext=a/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,i){const r=this.resultBuffer,o=this.sampleValues,c=this.valueSize,l=e*c,a=l-c,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,g=(n-t)/(i-t),_=g*g,m=_*g,p=-f*m+2*f*_-f*g,y=(1+f)*m+(-1.5-2*f)*_+(-.5+f)*g+1,E=(-1-d)*m+(1.5+d)*_+.5*g,x=d*m-d*_;for(let R=0;R!==c;++R)r[R]=p*o[h+R]+y*o[a+R]+E*o[l+R]+x*o[u+R];return r}}class tm extends Qr{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const r=this.resultBuffer,o=this.sampleValues,c=this.valueSize,l=e*c,a=l-c,h=(n-t)/(i-t),u=1-h;for(let f=0;f!==c;++f)r[f]=o[a+f]*u+o[l+f]*h;return r}}class nm extends Qr{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}}class ei{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Io(t,this.TimeBufferType),this.values=Io(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Io(e.times,Array),values:Io(e.values,Array)};const i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new nm(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new tm(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new em(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Vr:t=this.InterpolantFactoryMethodDiscrete;break;case Gr:t=this.InterpolantFactoryMethodLinear;break;case ga:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vr;case this.InterpolantFactoryMethodLinear:return Gr;case this.InterpolantFactoryMethodSmooth:return ga}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){const n=this.times,i=n.length;let r=0,o=i-1;for(;r!==i&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);const c=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*c,o*c)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let c=0;c!==r;c++){const l=n[c];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,c,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,c,l,o),e=!1;break}o=l}if(i!==void 0&&Jp(i))for(let c=0,l=i.length;c!==l;++c){const a=i[c];if(isNaN(a)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,c,a),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===ga,r=e.length-1;let o=1;for(let c=1;c<r;++c){let l=!1;const a=e[c],h=e[c+1];if(a!==h&&(c!==1||a!==e[0]))if(i)l=!0;else{const u=c*n,f=u-n,d=u+n;for(let g=0;g!==n;++g){const _=t[u+g];if(_!==t[f+g]||_!==t[d+g]){l=!0;break}}}if(l){if(c!==o){e[o]=e[c];const u=c*n,f=o*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++o}}if(r>0){e[o]=e[r];for(let c=r*n,l=o*n,a=0;a!==n;++a)t[l+a]=t[c+a];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}}ei.prototype.ValueTypeName="";ei.prototype.TimeBufferType=Float32Array;ei.prototype.ValueBufferType=Float32Array;ei.prototype.DefaultInterpolation=Gr;class ar extends ei{constructor(e,t,n){super(e,t,n)}}ar.prototype.ValueTypeName="bool";ar.prototype.ValueBufferType=Array;ar.prototype.DefaultInterpolation=Vr;ar.prototype.InterpolantFactoryMethodLinear=void 0;ar.prototype.InterpolantFactoryMethodSmooth=void 0;class uf extends ei{constructor(e,t,n,i){super(e,t,n,i)}}uf.prototype.ValueTypeName="color";class nr extends ei{constructor(e,t,n,i){super(e,t,n,i)}}nr.prototype.ValueTypeName="number";class im extends Qr{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const r=this.resultBuffer,o=this.sampleValues,c=this.valueSize,l=(n-t)/(i-t);let a=e*c;for(let h=a+c;a!==h;a+=4)ui.slerpFlat(r,0,o,a-c,o,a,l);return r}}class ir extends ei{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new im(this.times,this.values,this.getValueSize(),e)}}ir.prototype.ValueTypeName="quaternion";ir.prototype.InterpolantFactoryMethodSmooth=void 0;class cr extends ei{constructor(e,t,n){super(e,t,n)}}cr.prototype.ValueTypeName="string";cr.prototype.ValueBufferType=Array;cr.prototype.DefaultInterpolation=Vr;cr.prototype.InterpolantFactoryMethodLinear=void 0;cr.prototype.InterpolantFactoryMethodSmooth=void 0;class sr extends ei{constructor(e,t,n,i){super(e,t,n,i)}}sr.prototype.ValueTypeName="vector";class sm{constructor(e="",t=-1,n=[],i=Fd){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=$n(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){const t=[],n=e.tracks,i=1/(e.fps||1);for(let o=0,c=n.length;o!==c;++o)t.push(om(n[o]).scale(i));const r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){const t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(ei.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){const r=t.length,o=[];for(let c=0;c<r;c++){let l=[],a=[];l.push((c+r-1)%r,c,(c+1)%r),a.push(0,1,0);const h=Qp(l);l=Ch(l,1,h),a=Ch(a,1,h),!i&&l[0]===0&&(l.push(r),a.push(a[0])),o.push(new nr(".morphTargetInfluences["+t[c].name+"]",l,a).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){const i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){const i={},r=/^([\w-]*?)([\d]+)$/;for(let c=0,l=e.length;c<l;c++){const a=e[c],h=a.name.match(r);if(h&&h.length>1){const u=h[1];let f=i[u];f||(i[u]=f=[]),f.push(a)}}const o=[];for(const c in i)o.push(this.CreateFromMorphTargetSequence(c,i[c],t,n));return o}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(u,f,d,g,_){if(d.length!==0){const m=[],p=[];hf(d,m,p,g),m.length!==0&&_.push(new u(f,m,p))}},i=[],r=e.name||"default",o=e.fps||30,c=e.blendMode;let l=e.length||-1;const a=e.hierarchy||[];for(let u=0;u<a.length;u++){const f=a[u].keys;if(!(!f||f.length===0))if(f[0].morphTargets){const d={};let g;for(g=0;g<f.length;g++)if(f[g].morphTargets)for(let _=0;_<f[g].morphTargets.length;_++)d[f[g].morphTargets[_]]=-1;for(const _ in d){const m=[],p=[];for(let y=0;y!==f[g].morphTargets.length;++y){const E=f[g];m.push(E.time),p.push(E.morphTarget===_?1:0)}i.push(new nr(".morphTargetInfluence["+_+"]",m,p))}l=d.length*o}else{const d=".bones["+t[u].name+"]";n(sr,d+".position",f,"pos",i),n(ir,d+".quaternion",f,"rot",i),n(sr,d+".scale",f,"scl",i)}}return i.length===0?null:new this(r,l,i,c)}resetDuration(){const e=this.tracks;let t=0;for(let n=0,i=e.length;n!==i;++n){const r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){const e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());const t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}}function rm(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return nr;case"vector":case"vector2":case"vector3":case"vector4":return sr;case"color":return uf;case"quaternion":return ir;case"bool":case"boolean":return ar;case"string":return cr}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function om(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const e=rm(s.type);if(s.times===void 0){const t=[],n=[];hf(s.keys,t,n,"value"),s.times=t,s.values=n}return e.parse!==void 0?e.parse(s):new e(s.name,s.times,s.values,s.interpolation)}const Li={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(this.files[s]=e)},get:function(s){if(this.enabled!==!1)return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};class am{constructor(e,t,n){const i=this;let r=!1,o=0,c=0,l;const a=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){c++,r===!1&&i.onStart!==void 0&&i.onStart(h,o,c),r=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,c),o===c&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return a.push(h,u),this},this.removeHandler=function(h){const u=a.indexOf(h);return u!==-1&&a.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=a.length;u<f;u+=2){const d=a[u],g=a[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}}const cm=new am;class xs{constructor(e){this.manager=e!==void 0?e:cm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}}xs.DEFAULT_MATERIAL_NAME="__DEFAULT";const vi={};class lm extends Error{constructor(e,t){super(e),this.response=t}}class Cl extends xs{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=Li.get(`file:${e}`);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(vi[e]!==void 0){vi[e].push({onLoad:t,onProgress:n,onError:i});return}vi[e]=[],vi[e].push({onLoad:t,onProgress:n,onError:i});const o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),c=this.mimeType,l=this.responseType;fetch(o).then(a=>{if(a.status===200||a.status===0){if(a.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||a.body===void 0||a.body.getReader===void 0)return a;const h=vi[e],u=a.body.getReader(),f=a.headers.get("X-File-Size")||a.headers.get("Content-Length"),d=f?parseInt(f):0,g=d!==0;let _=0;const m=new ReadableStream({start(p){y();function y(){u.read().then(({done:E,value:x})=>{if(E)p.close();else{_+=x.byteLength;const R=new ProgressEvent("progress",{lengthComputable:g,loaded:_,total:d});for(let b=0,C=h.length;b<C;b++){const v=h[b];v.onProgress&&v.onProgress(R)}p.enqueue(x),y()}},E=>{p.error(E)})}}});return new Response(m)}else throw new lm(`fetch for "${a.url}" responded with ${a.status}: ${a.statusText}`,a)}).then(a=>{switch(l){case"arraybuffer":return a.arrayBuffer();case"blob":return a.blob();case"document":return a.text().then(h=>new DOMParser().parseFromString(h,c));case"json":return a.json();default:if(c==="")return a.text();{const u=/charset="?([^;"\s]*)"?/i.exec(c),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return a.arrayBuffer().then(g=>d.decode(g))}}}).then(a=>{Li.add(`file:${e}`,a);const h=vi[e];delete vi[e];for(let u=0,f=h.length;u<f;u++){const d=h[u];d.onLoad&&d.onLoad(a)}}).catch(a=>{const h=vi[e];if(h===void 0)throw this.manager.itemError(e),a;delete vi[e];for(let u=0,f=h.length;u<f;u++){const d=h[u];d.onError&&d.onError(a)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}const Bs=new WeakMap;class hm extends xs{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,o=Li.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let u=Bs.get(o);u===void 0&&(u=[],Bs.set(o,u)),u.push({onLoad:t,onError:i})}return o}const c=Wr("img");function l(){h(),t&&t(this);const u=Bs.get(this)||[];for(let f=0;f<u.length;f++){const d=u[f];d.onLoad&&d.onLoad(this)}Bs.delete(this),r.manager.itemEnd(e)}function a(u){h(),i&&i(u),Li.remove(`image:${e}`);const f=Bs.get(this)||[];for(let d=0;d<f.length;d++){const g=f[d];g.onError&&g.onError(u)}Bs.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){c.removeEventListener("load",l,!1),c.removeEventListener("error",a,!1)}return c.addEventListener("load",l,!1),c.addEventListener("error",a,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(c.crossOrigin=this.crossOrigin),Li.add(`image:${e}`,c),r.manager.itemStart(e),c.src=e,c}}class um extends xs{constructor(e){super(e)}load(e,t,n,i){const r=this,o=new Jr,c=new Cl(this.manager);return c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setPath(this.path),c.setWithCredentials(r.withCredentials),c.load(e,function(l){let a;try{a=r.parse(l)}catch(h){if(i!==void 0)i(h);else{console.error(h);return}}a.image!==void 0?o.image=a.image:a.data!==void 0&&(o.image.width=a.width,o.image.height=a.height,o.image.data=a.data),o.wrapS=a.wrapS!==void 0?a.wrapS:oi,o.wrapT=a.wrapT!==void 0?a.wrapT:oi,o.magFilter=a.magFilter!==void 0?a.magFilter:Kt,o.minFilter=a.minFilter!==void 0?a.minFilter:Kt,o.anisotropy=a.anisotropy!==void 0?a.anisotropy:1,a.colorSpace!==void 0&&(o.colorSpace=a.colorSpace),a.flipY!==void 0&&(o.flipY=a.flipY),a.format!==void 0&&(o.format=a.format),a.type!==void 0&&(o.type=a.type),a.mipmaps!==void 0&&(o.mipmaps=a.mipmaps,o.minFilter=Hn),a.mipmapCount===1&&(o.minFilter=Kt),a.generateMipmaps!==void 0&&(o.generateMipmaps=a.generateMipmaps),o.needsUpdate=!0,t&&t(o,a)},n,i),o}}class ff extends xs{constructor(e){super(e)}load(e,t,n,i){const r=new sn,o=new hm(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(c){r.image=c,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}}class fa extends Ft{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new st(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class df extends fa{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.groundColor=new st(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Ga=new ft,Ph=new N,Lh=new N;class Pl{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Qe(512,512),this.mapType=hi,this.map=null,this.mapPass=null,this.matrix=new ft,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yl,this._frameExtents=new Qe(1,1),this._viewportCount=1,this._viewports=[new At(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;Ph.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ph),Lh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Lh),t.updateMatrixWorld(),Ga.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ga,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Ga)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class fm extends Pl{constructor(){super(new Sn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){const t=this.camera,n=er*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class dm extends fa{constructor(e,t,n=0,i=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.target=new Ft,this.distance=n,this.angle=i,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new fm}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const Ih=new ft,Sr=new N,Wa=new N;class pm extends Pl{constructor(){super(new Sn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Qe(4,2),this._viewportCount=6,this._viewports=[new At(2,1,1,1),new At(0,1,1,1),new At(3,1,1,1),new At(1,1,1,1),new At(3,0,1,1),new At(1,0,1,1)],this._cubeDirections=[new N(1,0,0),new N(-1,0,0),new N(0,0,1),new N(0,0,-1),new N(0,1,0),new N(0,-1,0)],this._cubeUps=[new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,0,1),new N(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,i=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Sr.setFromMatrixPosition(e.matrixWorld),n.position.copy(Sr),Wa.copy(n.position),Wa.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Wa),n.updateMatrixWorld(),i.makeTranslation(-Sr.x,-Sr.y,-Sr.z),Ih.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ih,n.coordinateSystem,n.reversedDepth)}}class pf extends fa{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new pm}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class eo extends Ju{constructor(e=-1,t=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-e,o=n+e,c=i+t,l=i-t;if(this.view!==null&&this.view.enabled){const a=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=a*this.view.offsetX,o=r+a*this.view.width,c-=h*this.view.offsetY,l=c-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,c,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class mm extends Pl{constructor(){super(new eo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ll extends fa{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.target=new Ft,this.shadow=new mm}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Dr{static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}const Xa=new WeakMap;class gm extends xs{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,o=Li.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(a=>{if(Xa.has(o)===!0)i&&i(Xa.get(o)),r.manager.itemError(e),r.manager.itemEnd(e);else return t&&t(a),r.manager.itemEnd(e),a});return}return setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o}const c={};c.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",c.headers=this.requestHeader,c.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;const l=fetch(e,c).then(function(a){return a.blob()}).then(function(a){return createImageBitmap(a,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(a){return Li.add(`image-bitmap:${e}`,a),t&&t(a),r.manager.itemEnd(e),a}).catch(function(a){i&&i(a),Xa.set(l,a),Li.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Li.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}class _m extends Sn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}const Il="\\[\\]\\.:\\/",xm=new RegExp("["+Il+"]","g"),Dl="[^"+Il+"]",vm="[^"+Il.replace("\\.","")+"]",Mm=/((?:WC+[\/:])*)/.source.replace("WC",Dl),ym=/(WCOD+)?/.source.replace("WCOD",vm),Sm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Dl),bm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Dl),Em=new RegExp("^"+Mm+ym+Sm+bm+"$"),Tm=["material","materials","bones","map"];class wm{constructor(e,t,n){const i=n||Lt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class Lt{constructor(e,t,n){this.path=t,this.parsedPath=n||Lt.parseTrackName(t),this.node=Lt.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new Lt.Composite(e,t,n):new Lt(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(xm,"")}static parseTrackName(e){const t=Em.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){const r=n.nodeName.substring(i+1);Tm.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){const n=function(r){for(let o=0;o<r.length;o++){const c=r[o];if(c.name===t||c.uuid===t)return c;const l=n(c.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,n=t.objectName,i=t.propertyName;let r=t.propertyIndex;if(e||(e=Lt.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let a=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===a){a=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(a!==void 0){if(e[a]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[a]}}const o=e[i];if(o===void 0){const a=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+a+"."+i+" but it wasn't found.",e);return}let c=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?c=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(c=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][c]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}Lt.Composite=wm;Lt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Lt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Lt.prototype.GetterByBindingType=[Lt.prototype._getValue_direct,Lt.prototype._getValue_array,Lt.prototype._getValue_arrayElement,Lt.prototype._getValue_toArray];Lt.prototype.SetterByBindingTypeAndVersioning=[[Lt.prototype._setValue_direct,Lt.prototype._setValue_direct_setNeedsUpdate,Lt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Lt.prototype._setValue_array,Lt.prototype._setValue_array_setNeedsUpdate,Lt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Lt.prototype._setValue_arrayElement,Lt.prototype._setValue_arrayElement_setNeedsUpdate,Lt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Lt.prototype._setValue_fromArray,Lt.prototype._setValue_fromArray_setNeedsUpdate,Lt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];const Dh=new ft;class Am{constructor(e,t,n=0,i=1/0){this.ray=new $r(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new _l,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Dh.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Dh),this}intersectObject(e,t=!0,n=[]){return $c(e,this,n,t),n.sort(Uh),n}intersectObjects(e,t=!0,n=[]){for(let i=0,r=e.length;i<r;i++)$c(e[i],this,n,t);return n.sort(Uh),n}}function Uh(s,e){return s.distance-e.distance}function $c(s,e,t,n){let i=!0;if(s.layers.test(e.layers)&&s.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){const r=s.children;for(let o=0,c=r.length;o<c;o++)$c(r[o],e,t,!0)}}function Nh(s,e,t,n){const i=Rm(n);switch(t){case Vu:return s*e;case hl:return s*e/i.components*i.byteLength;case ul:return s*e/i.components*i.byteLength;case Wu:return s*e*2/i.components*i.byteLength;case fl:return s*e*2/i.components*i.byteLength;case Gu:return s*e*3/i.components*i.byteLength;case Vn:return s*e*4/i.components*i.byteLength;case dl:return s*e*4/i.components*i.byteLength;case Go:case Wo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Xo:case jo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case vc:case yc:return Math.max(s,16)*Math.max(e,8)/4;case xc:case Mc:return Math.max(s,8)*Math.max(e,8)/2;case Sc:case bc:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Ec:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Tc:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case wc:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case Ac:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case Rc:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case Cc:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case Pc:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case Lc:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case Ic:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case Dc:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case Uc:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case Nc:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case Fc:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case Oc:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case Bc:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case kc:case zc:case Hc:return Math.ceil(s/4)*Math.ceil(e/4)*16;case Vc:case Gc:return Math.ceil(s/4)*Math.ceil(e/4)*8;case Wc:case Xc:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Rm(s){switch(s){case hi:case Bu:return{byteLength:1,components:1};case Br:case ku:case Pi:return{byteLength:2,components:1};case cl:case ll:return{byteLength:2,components:4};case ms:case al:case An:return{byteLength:4,components:1};case zu:case Hu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:rl}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=rl);function mf(){let s=null,e=!1,t=null,n=null;function i(r,o){t(r,o),n=s.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function Cm(s){const e=new WeakMap;function t(c,l){const a=c.array,h=c.usage,u=a.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,a,h),c.onUploadCallback();let d;if(a instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&a instanceof Float16Array)d=s.HALF_FLOAT;else if(a instanceof Uint16Array)c.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(a instanceof Int16Array)d=s.SHORT;else if(a instanceof Uint32Array)d=s.UNSIGNED_INT;else if(a instanceof Int32Array)d=s.INT;else if(a instanceof Int8Array)d=s.BYTE;else if(a instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(a instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+a);return{buffer:f,type:d,bytesPerElement:a.BYTES_PER_ELEMENT,version:c.version,size:u}}function n(c,l,a){const h=l.array,u=l.updateRanges;if(s.bindBuffer(a,c),u.length===0)s.bufferSubData(a,0,h);else{u.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<u.length;d++){const g=u[f],_=u[d];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++f,u[f]=_)}u.length=f+1;for(let d=0,g=u.length;d<g;d++){const _=u[d];s.bufferSubData(a,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function r(c){c.isInterleavedBufferAttribute&&(c=c.data);const l=e.get(c);l&&(s.deleteBuffer(l.buffer),e.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){const h=e.get(c);(!h||h.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}const a=e.get(c);if(a===void 0)e.set(c,t(c,l));else if(a.version<c.version){if(a.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(a.buffer,c,l),a.version=c.version}}return{get:i,remove:r,update:o}}var Pm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Lm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Im=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Dm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Um=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Nm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Fm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Om=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Bm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,km=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,zm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Hm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Vm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Gm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Wm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Xm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,jm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,qm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ym=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Km=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Zm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$m=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Jm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Qm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,e0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,t0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,n0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,i0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,s0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,r0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,o0="gl_FragColor = linearToOutputTexel( gl_FragColor );",a0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,c0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,l0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,h0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,u0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,f0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,d0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,p0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,m0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,g0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,_0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,x0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,v0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,M0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,y0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,S0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,b0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,E0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,T0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,w0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,A0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,R0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,C0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,P0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,L0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,I0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,D0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,U0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,N0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,F0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,O0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,B0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,k0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,z0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,H0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,V0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,G0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,W0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,X0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,j0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,q0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Y0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,K0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Z0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,J0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Q0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,eg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,tg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ng=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ig=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,sg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,rg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,og=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ag=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,hg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ug=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,fg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,dg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,pg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,mg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,gg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,_g=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,xg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,vg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Mg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,yg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Sg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,bg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Eg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Tg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,wg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ag=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Rg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Cg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Pg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ig=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ug=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ng=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Fg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Og=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Bg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,kg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,zg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Vg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Gg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Wg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Yg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Zg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,$g=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Jg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,e1=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,t1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,n1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,i1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,s1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,r1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,o1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,a1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,c1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,mt={alphahash_fragment:Pm,alphahash_pars_fragment:Lm,alphamap_fragment:Im,alphamap_pars_fragment:Dm,alphatest_fragment:Um,alphatest_pars_fragment:Nm,aomap_fragment:Fm,aomap_pars_fragment:Om,batching_pars_vertex:Bm,batching_vertex:km,begin_vertex:zm,beginnormal_vertex:Hm,bsdfs:Vm,iridescence_fragment:Gm,bumpmap_pars_fragment:Wm,clipping_planes_fragment:Xm,clipping_planes_pars_fragment:jm,clipping_planes_pars_vertex:qm,clipping_planes_vertex:Ym,color_fragment:Km,color_pars_fragment:Zm,color_pars_vertex:$m,color_vertex:Jm,common:Qm,cube_uv_reflection_fragment:e0,defaultnormal_vertex:t0,displacementmap_pars_vertex:n0,displacementmap_vertex:i0,emissivemap_fragment:s0,emissivemap_pars_fragment:r0,colorspace_fragment:o0,colorspace_pars_fragment:a0,envmap_fragment:c0,envmap_common_pars_fragment:l0,envmap_pars_fragment:h0,envmap_pars_vertex:u0,envmap_physical_pars_fragment:S0,envmap_vertex:f0,fog_vertex:d0,fog_pars_vertex:p0,fog_fragment:m0,fog_pars_fragment:g0,gradientmap_pars_fragment:_0,lightmap_pars_fragment:x0,lights_lambert_fragment:v0,lights_lambert_pars_fragment:M0,lights_pars_begin:y0,lights_toon_fragment:b0,lights_toon_pars_fragment:E0,lights_phong_fragment:T0,lights_phong_pars_fragment:w0,lights_physical_fragment:A0,lights_physical_pars_fragment:R0,lights_fragment_begin:C0,lights_fragment_maps:P0,lights_fragment_end:L0,logdepthbuf_fragment:I0,logdepthbuf_pars_fragment:D0,logdepthbuf_pars_vertex:U0,logdepthbuf_vertex:N0,map_fragment:F0,map_pars_fragment:O0,map_particle_fragment:B0,map_particle_pars_fragment:k0,metalnessmap_fragment:z0,metalnessmap_pars_fragment:H0,morphinstance_vertex:V0,morphcolor_vertex:G0,morphnormal_vertex:W0,morphtarget_pars_vertex:X0,morphtarget_vertex:j0,normal_fragment_begin:q0,normal_fragment_maps:Y0,normal_pars_fragment:K0,normal_pars_vertex:Z0,normal_vertex:$0,normalmap_pars_fragment:J0,clearcoat_normal_fragment_begin:Q0,clearcoat_normal_fragment_maps:eg,clearcoat_pars_fragment:tg,iridescence_pars_fragment:ng,opaque_fragment:ig,packing:sg,premultiplied_alpha_fragment:rg,project_vertex:og,dithering_fragment:ag,dithering_pars_fragment:cg,roughnessmap_fragment:lg,roughnessmap_pars_fragment:hg,shadowmap_pars_fragment:ug,shadowmap_pars_vertex:fg,shadowmap_vertex:dg,shadowmask_pars_fragment:pg,skinbase_vertex:mg,skinning_pars_vertex:gg,skinning_vertex:_g,skinnormal_vertex:xg,specularmap_fragment:vg,specularmap_pars_fragment:Mg,tonemapping_fragment:yg,tonemapping_pars_fragment:Sg,transmission_fragment:bg,transmission_pars_fragment:Eg,uv_pars_fragment:Tg,uv_pars_vertex:wg,uv_vertex:Ag,worldpos_vertex:Rg,background_vert:Cg,background_frag:Pg,backgroundCube_vert:Lg,backgroundCube_frag:Ig,cube_vert:Dg,cube_frag:Ug,depth_vert:Ng,depth_frag:Fg,distanceRGBA_vert:Og,distanceRGBA_frag:Bg,equirect_vert:kg,equirect_frag:zg,linedashed_vert:Hg,linedashed_frag:Vg,meshbasic_vert:Gg,meshbasic_frag:Wg,meshlambert_vert:Xg,meshlambert_frag:jg,meshmatcap_vert:qg,meshmatcap_frag:Yg,meshnormal_vert:Kg,meshnormal_frag:Zg,meshphong_vert:$g,meshphong_frag:Jg,meshphysical_vert:Qg,meshphysical_frag:e1,meshtoon_vert:t1,meshtoon_frag:n1,points_vert:i1,points_frag:s1,shadow_vert:r1,shadow_frag:o1,sprite_vert:a1,sprite_frag:c1},Oe={common:{diffuse:{value:new st(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new pt},alphaMap:{value:null},alphaMapTransform:{value:new pt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new pt}},envmap:{envMap:{value:null},envMapRotation:{value:new pt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new pt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new pt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new pt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new pt},normalScale:{value:new Qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new pt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new pt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new pt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new pt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new st(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new st(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new pt},alphaTest:{value:0},uvTransform:{value:new pt}},sprite:{diffuse:{value:new st(16777215)},opacity:{value:1},center:{value:new Qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new pt},alphaMap:{value:null},alphaMapTransform:{value:new pt},alphaTest:{value:0}}},ii={basic:{uniforms:Mn([Oe.common,Oe.specularmap,Oe.envmap,Oe.aomap,Oe.lightmap,Oe.fog]),vertexShader:mt.meshbasic_vert,fragmentShader:mt.meshbasic_frag},lambert:{uniforms:Mn([Oe.common,Oe.specularmap,Oe.envmap,Oe.aomap,Oe.lightmap,Oe.emissivemap,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,Oe.fog,Oe.lights,{emissive:{value:new st(0)}}]),vertexShader:mt.meshlambert_vert,fragmentShader:mt.meshlambert_frag},phong:{uniforms:Mn([Oe.common,Oe.specularmap,Oe.envmap,Oe.aomap,Oe.lightmap,Oe.emissivemap,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,Oe.fog,Oe.lights,{emissive:{value:new st(0)},specular:{value:new st(1118481)},shininess:{value:30}}]),vertexShader:mt.meshphong_vert,fragmentShader:mt.meshphong_frag},standard:{uniforms:Mn([Oe.common,Oe.envmap,Oe.aomap,Oe.lightmap,Oe.emissivemap,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,Oe.roughnessmap,Oe.metalnessmap,Oe.fog,Oe.lights,{emissive:{value:new st(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:mt.meshphysical_vert,fragmentShader:mt.meshphysical_frag},toon:{uniforms:Mn([Oe.common,Oe.aomap,Oe.lightmap,Oe.emissivemap,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,Oe.gradientmap,Oe.fog,Oe.lights,{emissive:{value:new st(0)}}]),vertexShader:mt.meshtoon_vert,fragmentShader:mt.meshtoon_frag},matcap:{uniforms:Mn([Oe.common,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,Oe.fog,{matcap:{value:null}}]),vertexShader:mt.meshmatcap_vert,fragmentShader:mt.meshmatcap_frag},points:{uniforms:Mn([Oe.points,Oe.fog]),vertexShader:mt.points_vert,fragmentShader:mt.points_frag},dashed:{uniforms:Mn([Oe.common,Oe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:mt.linedashed_vert,fragmentShader:mt.linedashed_frag},depth:{uniforms:Mn([Oe.common,Oe.displacementmap]),vertexShader:mt.depth_vert,fragmentShader:mt.depth_frag},normal:{uniforms:Mn([Oe.common,Oe.bumpmap,Oe.normalmap,Oe.displacementmap,{opacity:{value:1}}]),vertexShader:mt.meshnormal_vert,fragmentShader:mt.meshnormal_frag},sprite:{uniforms:Mn([Oe.sprite,Oe.fog]),vertexShader:mt.sprite_vert,fragmentShader:mt.sprite_frag},background:{uniforms:{uvTransform:{value:new pt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:mt.background_vert,fragmentShader:mt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new pt}},vertexShader:mt.backgroundCube_vert,fragmentShader:mt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:mt.cube_vert,fragmentShader:mt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:mt.equirect_vert,fragmentShader:mt.equirect_frag},distanceRGBA:{uniforms:Mn([Oe.common,Oe.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:mt.distanceRGBA_vert,fragmentShader:mt.distanceRGBA_frag},shadow:{uniforms:Mn([Oe.lights,Oe.fog,{color:{value:new st(0)},opacity:{value:1}}]),vertexShader:mt.shadow_vert,fragmentShader:mt.shadow_frag}};ii.physical={uniforms:Mn([ii.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new pt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new pt},clearcoatNormalScale:{value:new Qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new pt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new pt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new pt},sheen:{value:0},sheenColor:{value:new st(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new pt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new pt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new pt},transmissionSamplerSize:{value:new Qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new pt},attenuationDistance:{value:0},attenuationColor:{value:new st(0)},specularColor:{value:new st(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new pt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new pt},anisotropyVector:{value:new Qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new pt}}]),vertexShader:mt.meshphysical_vert,fragmentShader:mt.meshphysical_frag};const Do={r:0,b:0,g:0},is=new Wn,l1=new ft;function h1(s,e,t,n,i,r,o){const c=new st(0);let l=r===!0?0:1,a,h,u=null,f=0,d=null;function g(E){let x=E.isScene===!0?E.background:null;return x&&x.isTexture&&(x=(E.backgroundBlurriness>0?t:e).get(x)),x}function _(E){let x=!1;const R=g(E);R===null?p(c,l):R&&R.isColor&&(p(R,1),x=!0);const b=s.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,o):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(s.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function m(E,x){const R=g(x);R&&(R.isCubeTexture||R.mapping===ca)?(h===void 0&&(h=new nn(new Qn(1,1,1),new Zi({name:"BackgroundCubeMaterial",uniforms:tr(ii.backgroundCube.uniforms),vertexShader:ii.backgroundCube.vertexShader,fragmentShader:ii.backgroundCube.fragmentShader,side:Rn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(b,C,v){this.matrixWorld.copyPosition(v.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),is.copy(x.backgroundRotation),is.x*=-1,is.y*=-1,is.z*=-1,R.isCubeTexture&&R.isRenderTargetTexture===!1&&(is.y*=-1,is.z*=-1),h.material.uniforms.envMap.value=R,h.material.uniforms.flipEnvMap.value=R.isCubeTexture&&R.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(l1.makeRotationFromEuler(is)),h.material.toneMapped=Mt.getTransfer(R.colorSpace)!==Dt,(u!==R||f!==R.version||d!==s.toneMapping)&&(h.material.needsUpdate=!0,u=R,f=R.version,d=s.toneMapping),h.layers.enableAll(),E.unshift(h,h.geometry,h.material,0,0,null)):R&&R.isTexture&&(a===void 0&&(a=new nn(new _s(2,2),new Zi({name:"BackgroundMaterial",uniforms:tr(ii.background.uniforms),vertexShader:ii.background.vertexShader,fragmentShader:ii.background.fragmentShader,side:Ni,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),a.geometry.deleteAttribute("normal"),Object.defineProperty(a.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(a)),a.material.uniforms.t2D.value=R,a.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,a.material.toneMapped=Mt.getTransfer(R.colorSpace)!==Dt,R.matrixAutoUpdate===!0&&R.updateMatrix(),a.material.uniforms.uvTransform.value.copy(R.matrix),(u!==R||f!==R.version||d!==s.toneMapping)&&(a.material.needsUpdate=!0,u=R,f=R.version,d=s.toneMapping),a.layers.enableAll(),E.unshift(a,a.geometry,a.material,0,0,null))}function p(E,x){E.getRGB(Do,$u(s)),n.buffers.color.setClear(Do.r,Do.g,Do.b,x,o)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),a!==void 0&&(a.geometry.dispose(),a.material.dispose(),a=void 0)}return{getClearColor:function(){return c},setClearColor:function(E,x=1){c.set(E),l=x,p(c,l)},getClearAlpha:function(){return l},setClearAlpha:function(E){l=E,p(c,l)},render:_,addToRenderList:m,dispose:y}}function u1(s,e){const t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=f(null);let r=i,o=!1;function c(S,A,F,X,q){let I=!1;const V=u(X,F,A);r!==V&&(r=V,a(r.object)),I=d(S,X,F,q),I&&g(S,X,F,q),q!==null&&e.update(q,s.ELEMENT_ARRAY_BUFFER),(I||o)&&(o=!1,x(S,A,F,X),q!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(q).buffer))}function l(){return s.createVertexArray()}function a(S){return s.bindVertexArray(S)}function h(S){return s.deleteVertexArray(S)}function u(S,A,F){const X=F.wireframe===!0;let q=n[S.id];q===void 0&&(q={},n[S.id]=q);let I=q[A.id];I===void 0&&(I={},q[A.id]=I);let V=I[X];return V===void 0&&(V=f(l()),I[X]=V),V}function f(S){const A=[],F=[],X=[];for(let q=0;q<t;q++)A[q]=0,F[q]=0,X[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:F,attributeDivisors:X,object:S,attributes:{},index:null}}function d(S,A,F,X){const q=r.attributes,I=A.attributes;let V=0;const te=F.getAttributes();for(const $ in te)if(te[$].location>=0){const ee=q[$];let oe=I[$];if(oe===void 0&&($==="instanceMatrix"&&S.instanceMatrix&&(oe=S.instanceMatrix),$==="instanceColor"&&S.instanceColor&&(oe=S.instanceColor)),ee===void 0||ee.attribute!==oe||oe&&ee.data!==oe.data)return!0;V++}return r.attributesNum!==V||r.index!==X}function g(S,A,F,X){const q={},I=A.attributes;let V=0;const te=F.getAttributes();for(const $ in te)if(te[$].location>=0){let ee=I[$];ee===void 0&&($==="instanceMatrix"&&S.instanceMatrix&&(ee=S.instanceMatrix),$==="instanceColor"&&S.instanceColor&&(ee=S.instanceColor));const oe={};oe.attribute=ee,ee&&ee.data&&(oe.data=ee.data),q[$]=oe,V++}r.attributes=q,r.attributesNum=V,r.index=X}function _(){const S=r.newAttributes;for(let A=0,F=S.length;A<F;A++)S[A]=0}function m(S){p(S,0)}function p(S,A){const F=r.newAttributes,X=r.enabledAttributes,q=r.attributeDivisors;F[S]=1,X[S]===0&&(s.enableVertexAttribArray(S),X[S]=1),q[S]!==A&&(s.vertexAttribDivisor(S,A),q[S]=A)}function y(){const S=r.newAttributes,A=r.enabledAttributes;for(let F=0,X=A.length;F<X;F++)A[F]!==S[F]&&(s.disableVertexAttribArray(F),A[F]=0)}function E(S,A,F,X,q,I,V){V===!0?s.vertexAttribIPointer(S,A,F,q,I):s.vertexAttribPointer(S,A,F,X,q,I)}function x(S,A,F,X){_();const q=X.attributes,I=F.getAttributes(),V=A.defaultAttributeValues;for(const te in I){const $=I[te];if($.location>=0){let D=q[te];if(D===void 0&&(te==="instanceMatrix"&&S.instanceMatrix&&(D=S.instanceMatrix),te==="instanceColor"&&S.instanceColor&&(D=S.instanceColor)),D!==void 0){const ee=D.normalized,oe=D.itemSize,W=e.get(D);if(W===void 0)continue;const ie=W.buffer,De=W.type,Be=W.bytesPerElement,k=De===s.INT||De===s.UNSIGNED_INT||D.gpuType===al;if(D.isInterleavedBufferAttribute){const se=D.data,we=se.stride,Fe=D.offset;if(se.isInstancedInterleavedBuffer){for(let Ee=0;Ee<$.locationSize;Ee++)p($.location+Ee,se.meshPerAttribute);S.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let Ee=0;Ee<$.locationSize;Ee++)m($.location+Ee);s.bindBuffer(s.ARRAY_BUFFER,ie);for(let Ee=0;Ee<$.locationSize;Ee++)E($.location+Ee,oe/$.locationSize,De,ee,we*Be,(Fe+oe/$.locationSize*Ee)*Be,k)}else{if(D.isInstancedBufferAttribute){for(let se=0;se<$.locationSize;se++)p($.location+se,D.meshPerAttribute);S.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=D.meshPerAttribute*D.count)}else for(let se=0;se<$.locationSize;se++)m($.location+se);s.bindBuffer(s.ARRAY_BUFFER,ie);for(let se=0;se<$.locationSize;se++)E($.location+se,oe/$.locationSize,De,ee,oe*Be,oe/$.locationSize*se*Be,k)}}else if(V!==void 0){const ee=V[te];if(ee!==void 0)switch(ee.length){case 2:s.vertexAttrib2fv($.location,ee);break;case 3:s.vertexAttrib3fv($.location,ee);break;case 4:s.vertexAttrib4fv($.location,ee);break;default:s.vertexAttrib1fv($.location,ee)}}}}y()}function R(){v();for(const S in n){const A=n[S];for(const F in A){const X=A[F];for(const q in X)h(X[q].object),delete X[q];delete A[F]}delete n[S]}}function b(S){if(n[S.id]===void 0)return;const A=n[S.id];for(const F in A){const X=A[F];for(const q in X)h(X[q].object),delete X[q];delete A[F]}delete n[S.id]}function C(S){for(const A in n){const F=n[A];if(F[S.id]===void 0)continue;const X=F[S.id];for(const q in X)h(X[q].object),delete X[q];delete F[S.id]}}function v(){M(),o=!0,r!==i&&(r=i,a(r.object))}function M(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:c,reset:v,resetDefaultState:M,dispose:R,releaseStatesOfGeometry:b,releaseStatesOfProgram:C,initAttributes:_,enableAttribute:m,disableUnusedAttributes:y}}function f1(s,e,t){let n;function i(a){n=a}function r(a,h){s.drawArrays(n,a,h),t.update(h,n,1)}function o(a,h,u){u!==0&&(s.drawArraysInstanced(n,a,h,u),t.update(h,n,u))}function c(a,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,a,0,h,0,u);let d=0;for(let g=0;g<u;g++)d+=h[g];t.update(d,n,1)}function l(a,h,u,f){if(u===0)return;const d=e.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<a.length;g++)o(a[g],h[g],f[g]);else{d.multiDrawArraysInstancedWEBGL(n,a,0,h,0,f,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_]*f[_];t.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=o,this.renderMultiDraw=c,this.renderMultiDrawInstances=l}function d1(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const C=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(C){return!(C!==Vn&&n.convert(C)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function c(C){const v=C===Pi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(C!==hi&&n.convert(C)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==An&&!v)}function l(C){if(C==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=t.precision!==void 0?t.precision:"highp";const h=l(a);h!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",h,"instead."),a=h);const u=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),E=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),R=g>0,b=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:c,precision:a,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:E,maxFragmentUniforms:x,vertexTextures:R,maxSamples:b}}function p1(s){const e=this;let t=null,n=0,i=!1,r=!1;const o=new os,c=new pt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const d=u.length!==0||f||n!==0||i;return i=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){const g=u.clippingPlanes,_=u.clipIntersection,m=u.clipShadows,p=s.get(u);if(!i||g===null||g.length===0||r&&!m)r?h(null):a();else{const y=r?0:n,E=y*4;let x=p.clippingState||null;l.value=x,x=h(g,f,E,d);for(let R=0;R!==E;++R)x[R]=t[R];p.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function a(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,d,g){const _=u!==null?u.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const p=d+_*4,y=f.matrixWorldInverse;c.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let E=0,x=d;E!==_;++E,x+=4)o.copy(u[E]).applyMatrix4(y,c),o.normal.toArray(m,x),m[x+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function m1(s){let e=new WeakMap;function t(o,c){return c===ea?o.mapping=Js:c===_c&&(o.mapping=Qs),o}function n(o){if(o&&o.isTexture){const c=o.mapping;if(c===ea||c===_c)if(e.has(o)){const l=e.get(o).texture;return t(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const a=new Bp(l.height);return a.fromEquirectangularTexture(s,o),e.set(o,a),o.addEventListener("dispose",i),t(a.texture,o.mapping)}else return null}}return o}function i(o){const c=o.target;c.removeEventListener("dispose",i);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const js=4,Fh=[.125,.215,.35,.446,.526,.582],hs=20,ja=new eo,Oh=new st;let qa=null,Ya=0,Ka=0,Za=!1;const as=(1+Math.sqrt(5))/2,ks=1/as,Bh=[new N(-as,ks,0),new N(as,ks,0),new N(-ks,0,as),new N(ks,0,as),new N(0,as,-ks),new N(0,as,ks),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],g1=new N;class kh{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100,r={}){const{size:o=256,position:c=g1}=r;qa=this._renderer.getRenderTarget(),Ya=this._renderer.getActiveCubeFace(),Ka=this._renderer.getActiveMipmapLevel(),Za=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,i,l,c),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Hh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(qa,Ya,Ka),this._renderer.xr.enabled=Za,e.scissorTest=!1,Uo(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Js||e.mapping===Qs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),qa=this._renderer.getRenderTarget(),Ya=this._renderer.getActiveCubeFace(),Ka=this._renderer.getActiveMipmapLevel(),Za=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Kt,minFilter:Kt,generateMipmaps:!1,type:Pi,format:Vn,colorSpace:mn,depthBuffer:!1},i=zh(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=zh(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=_1(r)),this._blurMaterial=x1(r,e,t)}return i}_compileMaterial(e){const t=new nn(this._lodPlanes[0],e);this._renderer.compile(t,ja)}_sceneToCubeUV(e,t,n,i,r){const l=new Sn(90,1,t,n),a=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(Oh),u.toneMapping=Ki,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(i),u.clearDepth(),u.setRenderTarget(null));const _=new ci({name:"PMREM.Background",side:Rn,depthWrite:!1,depthTest:!1}),m=new nn(new Qn,_);let p=!1;const y=e.background;y?y.isColor&&(_.color.copy(y),e.background=null,p=!0):(_.color.copy(Oh),p=!0);for(let E=0;E<6;E++){const x=E%3;x===0?(l.up.set(0,a[E],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[E],r.y,r.z)):x===1?(l.up.set(0,0,a[E]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[E],r.z)):(l.up.set(0,a[E],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[E]));const R=this._cubeSize;Uo(i,x*R,E>2?R:0,R,R),u.setRenderTarget(i),p&&u.render(m,l),u.render(e,l)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=d,u.autoClear=f,e.background=y}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===Js||e.mapping===Qs;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vh()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Hh());const r=i?this._cubemapMaterial:this._equirectMaterial,o=new nn(this._lodPlanes[0],r),c=r.uniforms;c.envMap.value=e;const l=this._cubeSize;Uo(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,ja)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),c=Bh[(i-r-1)%Bh.length];this._blur(e,r-1,r,o,c)}t.autoClear=n}_blur(e,t,n,i,r){const o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,i,"latitudinal",r),this._halfBlur(o,e,n,n,i,"longitudinal",r)}_halfBlur(e,t,n,i,r,o,c){const l=this._renderer,a=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new nn(this._lodPlanes[i],a),f=a.uniforms,d=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*hs-1),_=r/g,m=isFinite(r)?1+Math.floor(h*_):hs;m>hs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${hs}`);const p=[];let y=0;for(let C=0;C<hs;++C){const v=C/_,M=Math.exp(-v*v/2);p.push(M),C===0?y+=M:C<m&&(y+=2*M)}for(let C=0;C<p.length;C++)p[C]=p[C]/y;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=o==="latitudinal",c&&(f.poleAxis.value=c);const{_lodMax:E}=this;f.dTheta.value=g,f.mipInt.value=E-n;const x=this._sizeLods[i],R=3*x*(i>E-js?i-E+js:0),b=4*(this._cubeSize-x);Uo(t,R,b,3*x,2*x),l.setRenderTarget(t),l.render(u,ja)}}function _1(s){const e=[],t=[],n=[];let i=s;const r=s-js+1+Fh.length;for(let o=0;o<r;o++){const c=Math.pow(2,i);t.push(c);let l=1/c;o>s-js?l=Fh[o-s+js-1]:o===0&&(l=0),n.push(l);const a=1/(c-2),h=-a,u=1+a,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,g=6,_=3,m=2,p=1,y=new Float32Array(_*g*d),E=new Float32Array(m*g*d),x=new Float32Array(p*g*d);for(let b=0;b<d;b++){const C=b%3*2/3-1,v=b>2?0:-1,M=[C,v,0,C+2/3,v,0,C+2/3,v+1,0,C,v,0,C+2/3,v+1,0,C,v+1,0];y.set(M,_*g*b),E.set(f,m*g*b);const S=[b,b,b,b,b,b];x.set(S,p*g*b)}const R=new Zt;R.setAttribute("position",new rn(y,_)),R.setAttribute("uv",new rn(E,m)),R.setAttribute("faceIndex",new rn(x,p)),e.push(R),i>js&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function zh(s,e,t){const n=new gs(s,e,t);return n.texture.mapping=ca,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Uo(s,e,t,n,i){s.viewport.set(e,t,n,i),s.scissor.set(e,t,n,i)}function x1(s,e,t){const n=new Float32Array(hs),i=new N(0,1,0);return new Zi({name:"SphericalGaussianBlur",defines:{n:hs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Ul(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function Hh(){return new Zi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ul(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function Vh(){return new Zi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ul(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function Ul(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function v1(s){let e=new WeakMap,t=null;function n(c){if(c&&c.isTexture){const l=c.mapping,a=l===ea||l===_c,h=l===Js||l===Qs;if(a||h){let u=e.get(c);const f=u!==void 0?u.texture.pmremVersion:0;if(c.isRenderTargetTexture&&c.pmremVersion!==f)return t===null&&(t=new kh(s)),u=a?t.fromEquirectangular(c,u):t.fromCubemap(c,u),u.texture.pmremVersion=c.pmremVersion,e.set(c,u),u.texture;if(u!==void 0)return u.texture;{const d=c.image;return a&&d&&d.height>0||h&&d&&i(d)?(t===null&&(t=new kh(s)),u=a?t.fromEquirectangular(c):t.fromCubemap(c),u.texture.pmremVersion=c.pmremVersion,e.set(c,u),c.addEventListener("dispose",r),u.texture):null}}}return c}function i(c){let l=0;const a=6;for(let h=0;h<a;h++)c[h]!==void 0&&l++;return l===a}function r(c){const l=c.target;l.removeEventListener("dispose",r);const a=e.get(l);a!==void 0&&(e.delete(l),a.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function M1(s){const e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const i=t(n);return i===null&&Xr("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function y1(s,e,t,n){const i={},r=new WeakMap;function o(u){const f=u.target;f.index!==null&&e.remove(f.index);for(const g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",o),delete i[f.id];const d=r.get(f);d&&(e.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function c(u,f){return i[f.id]===!0||(f.addEventListener("dispose",o),i[f.id]=!0,t.memory.geometries++),f}function l(u){const f=u.attributes;for(const d in f)e.update(f[d],s.ARRAY_BUFFER)}function a(u){const f=[],d=u.index,g=u.attributes.position;let _=0;if(d!==null){const y=d.array;_=d.version;for(let E=0,x=y.length;E<x;E+=3){const R=y[E+0],b=y[E+1],C=y[E+2];f.push(R,b,b,C,C,R)}}else if(g!==void 0){const y=g.array;_=g.version;for(let E=0,x=y.length/3-1;E<x;E+=3){const R=E+0,b=E+1,C=E+2;f.push(R,b,b,C,C,R)}}else return;const m=new(qu(f)?Zu:xl)(f,1);m.version=_;const p=r.get(u);p&&e.remove(p),r.set(u,m)}function h(u){const f=r.get(u);if(f){const d=u.index;d!==null&&f.version<d.version&&a(u)}else a(u);return r.get(u)}return{get:c,update:l,getWireframeAttribute:h}}function S1(s,e,t){let n;function i(f){n=f}let r,o;function c(f){r=f.type,o=f.bytesPerElement}function l(f,d){s.drawElements(n,d,r,f*o),t.update(d,n,1)}function a(f,d,g){g!==0&&(s.drawElementsInstanced(n,d,r,f*o,g),t.update(d,n,g))}function h(f,d,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];t.update(m,n,1)}function u(f,d,g,_){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)a(f[p]/o,d[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,_,0,g);let p=0;for(let y=0;y<g;y++)p+=d[y]*_[y];t.update(p,n,1)}}this.setMode=i,this.setIndex=c,this.render=l,this.renderInstances=a,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function b1(s){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,c){switch(t.calls++,o){case s.TRIANGLES:t.triangles+=c*(r/3);break;case s.LINES:t.lines+=c*(r/2);break;case s.LINE_STRIP:t.lines+=c*(r-1);break;case s.LINE_LOOP:t.lines+=c*r;break;case s.POINTS:t.points+=c*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function E1(s,e,t){const n=new WeakMap,i=new At;function r(o,c,l){const a=o.morphTargetInfluences,h=c.morphAttributes.position||c.morphAttributes.normal||c.morphAttributes.color,u=h!==void 0?h.length:0;let f=n.get(c);if(f===void 0||f.count!==u){let S=function(){v.dispose(),n.delete(c),c.removeEventListener("dispose",S)};var d=S;f!==void 0&&f.texture.dispose();const g=c.morphAttributes.position!==void 0,_=c.morphAttributes.normal!==void 0,m=c.morphAttributes.color!==void 0,p=c.morphAttributes.position||[],y=c.morphAttributes.normal||[],E=c.morphAttributes.color||[];let x=0;g===!0&&(x=1),_===!0&&(x=2),m===!0&&(x=3);let R=c.attributes.position.count*x,b=1;R>e.maxTextureSize&&(b=Math.ceil(R/e.maxTextureSize),R=e.maxTextureSize);const C=new Float32Array(R*b*4*u),v=new Yu(C,R,b,u);v.type=An,v.needsUpdate=!0;const M=x*4;for(let A=0;A<u;A++){const F=p[A],X=y[A],q=E[A],I=R*b*4*A;for(let V=0;V<F.count;V++){const te=V*M;g===!0&&(i.fromBufferAttribute(F,V),C[I+te+0]=i.x,C[I+te+1]=i.y,C[I+te+2]=i.z,C[I+te+3]=0),_===!0&&(i.fromBufferAttribute(X,V),C[I+te+4]=i.x,C[I+te+5]=i.y,C[I+te+6]=i.z,C[I+te+7]=0),m===!0&&(i.fromBufferAttribute(q,V),C[I+te+8]=i.x,C[I+te+9]=i.y,C[I+te+10]=i.z,C[I+te+11]=q.itemSize===4?i.w:1)}}f={count:u,texture:v,size:new Qe(R,b)},n.set(c,f),c.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,t);else{let g=0;for(let m=0;m<a.length;m++)g+=a[m];const _=c.morphTargetsRelative?1:1-g;l.getUniforms().setValue(s,"morphTargetBaseInfluence",_),l.getUniforms().setValue(s,"morphTargetInfluences",a)}l.getUniforms().setValue(s,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function T1(s,e,t,n){let i=new WeakMap;function r(l){const a=n.render.frame,h=l.geometry,u=e.get(l,h);if(i.get(u)!==a&&(e.update(u),i.set(u,a)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),i.get(l)!==a&&(t.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,a))),l.isSkinnedMesh){const f=l.skeleton;i.get(f)!==a&&(f.update(),i.set(f,a))}return u}function o(){i=new WeakMap}function c(l){const a=l.target;a.removeEventListener("dispose",c),t.remove(a.instanceMatrix),a.instanceColor!==null&&t.remove(a.instanceColor)}return{update:r,dispose:o}}const gf=new sn,Gh=new cf(1,1),_f=new Yu,xf=new xp,vf=new Qu,Wh=[],Xh=[],jh=new Float32Array(16),qh=new Float32Array(9),Yh=new Float32Array(4);function lr(s,e,t){const n=s[0];if(n<=0||n>0)return s;const i=e*t;let r=Wh[i];if(r===void 0&&(r=new Float32Array(i),Wh[i]=r),e!==0){n.toArray(r,0);for(let o=1,c=0;o!==e;++o)c+=t,s[o].toArray(r,c)}return r}function on(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function an(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function da(s,e){let t=Xh[e];t===void 0&&(t=new Int32Array(e),Xh[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function w1(s,e){const t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function A1(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(on(t,e))return;s.uniform2fv(this.addr,e),an(t,e)}}function R1(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(on(t,e))return;s.uniform3fv(this.addr,e),an(t,e)}}function C1(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(on(t,e))return;s.uniform4fv(this.addr,e),an(t,e)}}function P1(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(on(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),an(t,e)}else{if(on(t,n))return;Yh.set(n),s.uniformMatrix2fv(this.addr,!1,Yh),an(t,n)}}function L1(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(on(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),an(t,e)}else{if(on(t,n))return;qh.set(n),s.uniformMatrix3fv(this.addr,!1,qh),an(t,n)}}function I1(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(on(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),an(t,e)}else{if(on(t,n))return;jh.set(n),s.uniformMatrix4fv(this.addr,!1,jh),an(t,n)}}function D1(s,e){const t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function U1(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(on(t,e))return;s.uniform2iv(this.addr,e),an(t,e)}}function N1(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(on(t,e))return;s.uniform3iv(this.addr,e),an(t,e)}}function F1(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(on(t,e))return;s.uniform4iv(this.addr,e),an(t,e)}}function O1(s,e){const t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function B1(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(on(t,e))return;s.uniform2uiv(this.addr,e),an(t,e)}}function k1(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(on(t,e))return;s.uniform3uiv(this.addr,e),an(t,e)}}function z1(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(on(t,e))return;s.uniform4uiv(this.addr,e),an(t,e)}}function H1(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(Gh.compareFunction=ju,r=Gh):r=gf,t.setTexture2D(e||r,i)}function V1(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||xf,i)}function G1(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||vf,i)}function W1(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||_f,i)}function X1(s){switch(s){case 5126:return w1;case 35664:return A1;case 35665:return R1;case 35666:return C1;case 35674:return P1;case 35675:return L1;case 35676:return I1;case 5124:case 35670:return D1;case 35667:case 35671:return U1;case 35668:case 35672:return N1;case 35669:case 35673:return F1;case 5125:return O1;case 36294:return B1;case 36295:return k1;case 36296:return z1;case 35678:case 36198:case 36298:case 36306:case 35682:return H1;case 35679:case 36299:case 36307:return V1;case 35680:case 36300:case 36308:case 36293:return G1;case 36289:case 36303:case 36311:case 36292:return W1}}function j1(s,e){s.uniform1fv(this.addr,e)}function q1(s,e){const t=lr(e,this.size,2);s.uniform2fv(this.addr,t)}function Y1(s,e){const t=lr(e,this.size,3);s.uniform3fv(this.addr,t)}function K1(s,e){const t=lr(e,this.size,4);s.uniform4fv(this.addr,t)}function Z1(s,e){const t=lr(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function $1(s,e){const t=lr(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function J1(s,e){const t=lr(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function Q1(s,e){s.uniform1iv(this.addr,e)}function e_(s,e){s.uniform2iv(this.addr,e)}function t_(s,e){s.uniform3iv(this.addr,e)}function n_(s,e){s.uniform4iv(this.addr,e)}function i_(s,e){s.uniform1uiv(this.addr,e)}function s_(s,e){s.uniform2uiv(this.addr,e)}function r_(s,e){s.uniform3uiv(this.addr,e)}function o_(s,e){s.uniform4uiv(this.addr,e)}function a_(s,e,t){const n=this.cache,i=e.length,r=da(t,i);on(n,r)||(s.uniform1iv(this.addr,r),an(n,r));for(let o=0;o!==i;++o)t.setTexture2D(e[o]||gf,r[o])}function c_(s,e,t){const n=this.cache,i=e.length,r=da(t,i);on(n,r)||(s.uniform1iv(this.addr,r),an(n,r));for(let o=0;o!==i;++o)t.setTexture3D(e[o]||xf,r[o])}function l_(s,e,t){const n=this.cache,i=e.length,r=da(t,i);on(n,r)||(s.uniform1iv(this.addr,r),an(n,r));for(let o=0;o!==i;++o)t.setTextureCube(e[o]||vf,r[o])}function h_(s,e,t){const n=this.cache,i=e.length,r=da(t,i);on(n,r)||(s.uniform1iv(this.addr,r),an(n,r));for(let o=0;o!==i;++o)t.setTexture2DArray(e[o]||_f,r[o])}function u_(s){switch(s){case 5126:return j1;case 35664:return q1;case 35665:return Y1;case 35666:return K1;case 35674:return Z1;case 35675:return $1;case 35676:return J1;case 5124:case 35670:return Q1;case 35667:case 35671:return e_;case 35668:case 35672:return t_;case 35669:case 35673:return n_;case 5125:return i_;case 36294:return s_;case 36295:return r_;case 36296:return o_;case 35678:case 36198:case 36298:case 36306:case 35682:return a_;case 35679:case 36299:case 36307:return c_;case 35680:case 36300:case 36308:case 36293:return l_;case 36289:case 36303:case 36311:case 36292:return h_}}class f_{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=X1(t.type)}}class d_{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=u_(t.type)}}class p_{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let r=0,o=i.length;r!==o;++r){const c=i[r];c.setValue(e,t[c.id],n)}}}const $a=/(\w+)(\])?(\[|\.)?/g;function Kh(s,e){s.seq.push(e),s.map[e.id]=e}function m_(s,e,t){const n=s.name,i=n.length;for($a.lastIndex=0;;){const r=$a.exec(n),o=$a.lastIndex;let c=r[1];const l=r[2]==="]",a=r[3];if(l&&(c=c|0),a===void 0||a==="["&&o+2===i){Kh(t,a===void 0?new f_(c,s,e):new d_(c,s,e));break}else{let u=t.map[c];u===void 0&&(u=new p_(c),Kh(t,u)),t=u}}}class qo{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=e.getActiveUniform(t,i),o=e.getUniformLocation(t,r.name);m_(r,o,this)}}setValue(e,t,n,i){const r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,o=t.length;r!==o;++r){const c=t[r],l=n[c.id];l.needsUpdate!==!1&&c.setValue(e,l.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,r=e.length;i!==r;++i){const o=e[i];o.id in t&&n.push(o)}return n}}function Zh(s,e,t){const n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}const g_=37297;let __=0;function x_(s,e){const t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=i;o<r;o++){const c=o+1;n.push(`${c===e?">":" "} ${c}: ${t[o]}`)}return n.join(`
`)}const $h=new pt;function v_(s){Mt._getMatrix($h,Mt.workingColorSpace,s);const e=`mat3( ${$h.elements.map(t=>t.toFixed(4))} )`;switch(Mt.getTransfer(s)){case na:return[e,"LinearTransferOETF"];case Dt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function Jh(s,e,t){const n=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const c=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+x_(s.getShaderSource(e),c)}else return r}function M_(s,e){const t=v_(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function y_(s,e){let t;switch(e){case Cd:t="Linear";break;case Pd:t="Reinhard";break;case Ld:t="Cineon";break;case Nu:t="ACESFilmic";break;case Dd:t="AgX";break;case Ud:t="Neutral";break;case Id:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const No=new N;function S_(){Mt.getLuminanceCoefficients(No);const s=No.x.toFixed(4),e=No.y.toFixed(4),t=No.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function b_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ar).join(`
`)}function E_(s){const e=[];for(const t in s){const n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function T_(s,e){const t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(e,i),o=r.name;let c=1;r.type===s.FLOAT_MAT2&&(c=2),r.type===s.FLOAT_MAT3&&(c=3),r.type===s.FLOAT_MAT4&&(c=4),t[o]={type:r.type,location:s.getAttribLocation(e,o),locationSize:c}}return t}function Ar(s){return s!==""}function Qh(s,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function eu(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const w_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Jc(s){return s.replace(w_,R_)}const A_=new Map;function R_(s,e){let t=mt[e];if(t===void 0){const n=A_.get(e);if(n!==void 0)t=mt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Jc(t)}const C_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function tu(s){return s.replace(C_,P_)}function P_(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function nu(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function L_(s){let e="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Du?e="SHADOWMAP_TYPE_PCF":s.shadowMapType===Uu?e="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Ei&&(e="SHADOWMAP_TYPE_VSM"),e}function I_(s){let e="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Js:case Qs:e="ENVMAP_TYPE_CUBE";break;case ca:e="ENVMAP_TYPE_CUBE_UV";break}return e}function D_(s){let e="ENVMAP_MODE_REFLECTION";return s.envMap&&s.envMapMode===Qs&&(e="ENVMAP_MODE_REFRACTION"),e}function U_(s){let e="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case ol:e="ENVMAP_BLENDING_MULTIPLY";break;case Ad:e="ENVMAP_BLENDING_MIX";break;case Rd:e="ENVMAP_BLENDING_ADD";break}return e}function N_(s){const e=s.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function F_(s,e,t,n){const i=s.getContext(),r=t.defines;let o=t.vertexShader,c=t.fragmentShader;const l=L_(t),a=I_(t),h=D_(t),u=U_(t),f=N_(t),d=b_(t),g=E_(r),_=i.createProgram();let m,p,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ar).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ar).join(`
`),p.length>0&&(p+=`
`)):(m=[nu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ar).join(`
`),p=[nu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+a:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ki?"#define TONE_MAPPING":"",t.toneMapping!==Ki?mt.tonemapping_pars_fragment:"",t.toneMapping!==Ki?y_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",mt.colorspace_pars_fragment,M_("linearToOutputTexel",t.outputColorSpace),S_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ar).join(`
`)),o=Jc(o),o=Qh(o,t),o=eu(o,t),c=Jc(c),c=Qh(c,t),c=eu(c,t),o=tu(o),c=tu(c),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===jl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===jl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const E=y+m+o,x=y+p+c,R=Zh(i,i.VERTEX_SHADER,E),b=Zh(i,i.FRAGMENT_SHADER,x);i.attachShader(_,R),i.attachShader(_,b),t.index0AttributeName!==void 0?i.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(_,0,"position"),i.linkProgram(_);function C(A){if(s.debug.checkShaderErrors){const F=i.getProgramInfoLog(_)||"",X=i.getShaderInfoLog(R)||"",q=i.getShaderInfoLog(b)||"",I=F.trim(),V=X.trim(),te=q.trim();let $=!0,D=!0;if(i.getProgramParameter(_,i.LINK_STATUS)===!1)if($=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,_,R,b);else{const ee=Jh(i,R,"vertex"),oe=Jh(i,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(_,i.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+I+`
`+ee+`
`+oe)}else I!==""?console.warn("THREE.WebGLProgram: Program Info Log:",I):(V===""||te==="")&&(D=!1);D&&(A.diagnostics={runnable:$,programLog:I,vertexShader:{log:V,prefix:m},fragmentShader:{log:te,prefix:p}})}i.deleteShader(R),i.deleteShader(b),v=new qo(i,_),M=T_(i,_)}let v;this.getUniforms=function(){return v===void 0&&C(this),v};let M;this.getAttributes=function(){return M===void 0&&C(this),M};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=i.getProgramParameter(_,g_)),S},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=__++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=R,this.fragmentShader=b,this}let O_=0;class B_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(i)===!1&&(o.add(i),i.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new k_(e),t.set(e,n)),n}}class k_{constructor(e){this.id=O_++,this.code=e,this.usedTimes=0}}function z_(s,e,t,n,i,r,o){const c=new _l,l=new B_,a=new Set,h=[],u=i.logarithmicDepthBuffer,f=i.vertexTextures;let d=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(M){return a.add(M),M===0?"uv":`uv${M}`}function m(M,S,A,F,X){const q=F.fog,I=X.geometry,V=M.isMeshStandardMaterial?F.environment:null,te=(M.isMeshStandardMaterial?t:e).get(M.envMap||V),$=te&&te.mapping===ca?te.image.height:null,D=g[M.type];M.precision!==null&&(d=i.getMaxPrecision(M.precision),d!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",d,"instead."));const ee=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,oe=ee!==void 0?ee.length:0;let W=0;I.morphAttributes.position!==void 0&&(W=1),I.morphAttributes.normal!==void 0&&(W=2),I.morphAttributes.color!==void 0&&(W=3);let ie,De,Be,k;if(D){const G=ii[D];ie=G.vertexShader,De=G.fragmentShader}else ie=M.vertexShader,De=M.fragmentShader,l.update(M),Be=l.getVertexShaderID(M),k=l.getFragmentShaderID(M);const se=s.getRenderTarget(),we=s.state.buffers.depth.getReversed(),Fe=X.isInstancedMesh===!0,Ee=X.isBatchedMesh===!0,je=!!M.map,et=!!M.matcap,L=!!te,dt=!!M.aoMap,Ye=!!M.lightMap,nt=!!M.bumpMap,We=!!M.normalMap,Rt=!!M.displacementMap,Ke=!!M.emissiveMap,ct=!!M.metalnessMap,yt=!!M.roughnessMap,Et=M.anisotropy>0,P=M.clearcoat>0,T=M.dispersion>0,J=M.iridescence>0,le=M.sheen>0,ve=M.transmission>0,z=Et&&!!M.anisotropyMap,ce=P&&!!M.clearcoatMap,Y=P&&!!M.clearcoatNormalMap,ae=P&&!!M.clearcoatRoughnessMap,pe=J&&!!M.iridescenceMap,me=J&&!!M.iridescenceThicknessMap,Re=le&&!!M.sheenColorMap,ze=le&&!!M.sheenRoughnessMap,Ce=!!M.specularMap,ge=!!M.specularColorMap,qe=!!M.specularIntensityMap,O=ve&&!!M.transmissionMap,_e=ve&&!!M.thicknessMap,Te=!!M.gradientMap,Xe=!!M.alphaMap,fe=M.alphaTest>0,he=!!M.alphaHash,Ve=!!M.extensions;let U=Ki;M.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(U=s.toneMapping);const Z={shaderID:D,shaderType:M.type,shaderName:M.name,vertexShader:ie,fragmentShader:De,defines:M.defines,customVertexShaderID:Be,customFragmentShaderID:k,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:d,batching:Ee,batchingColor:Ee&&X._colorsTexture!==null,instancing:Fe,instancingColor:Fe&&X.instanceColor!==null,instancingMorph:Fe&&X.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:se===null?s.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:mn,alphaToCoverage:!!M.alphaToCoverage,map:je,matcap:et,envMap:L,envMapMode:L&&te.mapping,envMapCubeUVHeight:$,aoMap:dt,lightMap:Ye,bumpMap:nt,normalMap:We,displacementMap:f&&Rt,emissiveMap:Ke,normalMapObjectSpace:We&&M.normalMapType===zd,normalMapTangentSpace:We&&M.normalMapType===pl,metalnessMap:ct,roughnessMap:yt,anisotropy:Et,anisotropyMap:z,clearcoat:P,clearcoatMap:ce,clearcoatNormalMap:Y,clearcoatRoughnessMap:ae,dispersion:T,iridescence:J,iridescenceMap:pe,iridescenceThicknessMap:me,sheen:le,sheenColorMap:Re,sheenRoughnessMap:ze,specularMap:Ce,specularColorMap:ge,specularIntensityMap:qe,transmission:ve,transmissionMap:O,thicknessMap:_e,gradientMap:Te,opaque:M.transparent===!1&&M.blending===ds&&M.alphaToCoverage===!1,alphaMap:Xe,alphaTest:fe,alphaHash:he,combine:M.combine,mapUv:je&&_(M.map.channel),aoMapUv:dt&&_(M.aoMap.channel),lightMapUv:Ye&&_(M.lightMap.channel),bumpMapUv:nt&&_(M.bumpMap.channel),normalMapUv:We&&_(M.normalMap.channel),displacementMapUv:Rt&&_(M.displacementMap.channel),emissiveMapUv:Ke&&_(M.emissiveMap.channel),metalnessMapUv:ct&&_(M.metalnessMap.channel),roughnessMapUv:yt&&_(M.roughnessMap.channel),anisotropyMapUv:z&&_(M.anisotropyMap.channel),clearcoatMapUv:ce&&_(M.clearcoatMap.channel),clearcoatNormalMapUv:Y&&_(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ae&&_(M.clearcoatRoughnessMap.channel),iridescenceMapUv:pe&&_(M.iridescenceMap.channel),iridescenceThicknessMapUv:me&&_(M.iridescenceThicknessMap.channel),sheenColorMapUv:Re&&_(M.sheenColorMap.channel),sheenRoughnessMapUv:ze&&_(M.sheenRoughnessMap.channel),specularMapUv:Ce&&_(M.specularMap.channel),specularColorMapUv:ge&&_(M.specularColorMap.channel),specularIntensityMapUv:qe&&_(M.specularIntensityMap.channel),transmissionMapUv:O&&_(M.transmissionMap.channel),thicknessMapUv:_e&&_(M.thicknessMap.channel),alphaMapUv:Xe&&_(M.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(We||Et),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:X.isPoints===!0&&!!I.attributes.uv&&(je||Xe),fog:!!q,useFog:M.fog===!0,fogExp2:!!q&&q.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:we,skinning:X.isSkinnedMesh===!0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:oe,morphTextureStride:W,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:s.shadowMap.enabled&&A.length>0,shadowMapType:s.shadowMap.type,toneMapping:U,decodeVideoTexture:je&&M.map.isVideoTexture===!0&&Mt.getTransfer(M.map.colorSpace)===Dt,decodeVideoTextureEmissive:Ke&&M.emissiveMap.isVideoTexture===!0&&Mt.getTransfer(M.emissiveMap.colorSpace)===Dt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===kn,flipSided:M.side===Rn,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Ve&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ve&&M.extensions.multiDraw===!0||Ee)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Z.vertexUv1s=a.has(1),Z.vertexUv2s=a.has(2),Z.vertexUv3s=a.has(3),a.clear(),Z}function p(M){const S=[];if(M.shaderID?S.push(M.shaderID):(S.push(M.customVertexShaderID),S.push(M.customFragmentShaderID)),M.defines!==void 0)for(const A in M.defines)S.push(A),S.push(M.defines[A]);return M.isRawShaderMaterial===!1&&(y(S,M),E(S,M),S.push(s.outputColorSpace)),S.push(M.customProgramCacheKey),S.join()}function y(M,S){M.push(S.precision),M.push(S.outputColorSpace),M.push(S.envMapMode),M.push(S.envMapCubeUVHeight),M.push(S.mapUv),M.push(S.alphaMapUv),M.push(S.lightMapUv),M.push(S.aoMapUv),M.push(S.bumpMapUv),M.push(S.normalMapUv),M.push(S.displacementMapUv),M.push(S.emissiveMapUv),M.push(S.metalnessMapUv),M.push(S.roughnessMapUv),M.push(S.anisotropyMapUv),M.push(S.clearcoatMapUv),M.push(S.clearcoatNormalMapUv),M.push(S.clearcoatRoughnessMapUv),M.push(S.iridescenceMapUv),M.push(S.iridescenceThicknessMapUv),M.push(S.sheenColorMapUv),M.push(S.sheenRoughnessMapUv),M.push(S.specularMapUv),M.push(S.specularColorMapUv),M.push(S.specularIntensityMapUv),M.push(S.transmissionMapUv),M.push(S.thicknessMapUv),M.push(S.combine),M.push(S.fogExp2),M.push(S.sizeAttenuation),M.push(S.morphTargetsCount),M.push(S.morphAttributeCount),M.push(S.numDirLights),M.push(S.numPointLights),M.push(S.numSpotLights),M.push(S.numSpotLightMaps),M.push(S.numHemiLights),M.push(S.numRectAreaLights),M.push(S.numDirLightShadows),M.push(S.numPointLightShadows),M.push(S.numSpotLightShadows),M.push(S.numSpotLightShadowsWithMaps),M.push(S.numLightProbes),M.push(S.shadowMapType),M.push(S.toneMapping),M.push(S.numClippingPlanes),M.push(S.numClipIntersection),M.push(S.depthPacking)}function E(M,S){c.disableAll(),S.supportsVertexTextures&&c.enable(0),S.instancing&&c.enable(1),S.instancingColor&&c.enable(2),S.instancingMorph&&c.enable(3),S.matcap&&c.enable(4),S.envMap&&c.enable(5),S.normalMapObjectSpace&&c.enable(6),S.normalMapTangentSpace&&c.enable(7),S.clearcoat&&c.enable(8),S.iridescence&&c.enable(9),S.alphaTest&&c.enable(10),S.vertexColors&&c.enable(11),S.vertexAlphas&&c.enable(12),S.vertexUv1s&&c.enable(13),S.vertexUv2s&&c.enable(14),S.vertexUv3s&&c.enable(15),S.vertexTangents&&c.enable(16),S.anisotropy&&c.enable(17),S.alphaHash&&c.enable(18),S.batching&&c.enable(19),S.dispersion&&c.enable(20),S.batchingColor&&c.enable(21),S.gradientMap&&c.enable(22),M.push(c.mask),c.disableAll(),S.fog&&c.enable(0),S.useFog&&c.enable(1),S.flatShading&&c.enable(2),S.logarithmicDepthBuffer&&c.enable(3),S.reversedDepthBuffer&&c.enable(4),S.skinning&&c.enable(5),S.morphTargets&&c.enable(6),S.morphNormals&&c.enable(7),S.morphColors&&c.enable(8),S.premultipliedAlpha&&c.enable(9),S.shadowMapEnabled&&c.enable(10),S.doubleSided&&c.enable(11),S.flipSided&&c.enable(12),S.useDepthPacking&&c.enable(13),S.dithering&&c.enable(14),S.transmission&&c.enable(15),S.sheen&&c.enable(16),S.opaque&&c.enable(17),S.pointsUvs&&c.enable(18),S.decodeVideoTexture&&c.enable(19),S.decodeVideoTextureEmissive&&c.enable(20),S.alphaToCoverage&&c.enable(21),M.push(c.mask)}function x(M){const S=g[M.type];let A;if(S){const F=ii[S];A=Up.clone(F.uniforms)}else A=M.uniforms;return A}function R(M,S){let A;for(let F=0,X=h.length;F<X;F++){const q=h[F];if(q.cacheKey===S){A=q,++A.usedTimes;break}}return A===void 0&&(A=new F_(s,S,M,r),h.push(A)),A}function b(M){if(--M.usedTimes===0){const S=h.indexOf(M);h[S]=h[h.length-1],h.pop(),M.destroy()}}function C(M){l.remove(M)}function v(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:R,releaseProgram:b,releaseShaderCache:C,programs:h,dispose:v}}function H_(){let s=new WeakMap;function e(o){return s.has(o)}function t(o){let c=s.get(o);return c===void 0&&(c={},s.set(o,c)),c}function n(o){s.delete(o)}function i(o,c,l){s.get(o)[c]=l}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function V_(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.z!==e.z?s.z-e.z:s.id-e.id}function iu(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function su(){const s=[];let e=0;const t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function o(u,f,d,g,_,m){let p=s[e];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:g,renderOrder:u.renderOrder,z:_,group:m},s[e]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=_,p.group=m),e++,p}function c(u,f,d,g,_,m){const p=o(u,f,d,g,_,m);d.transmission>0?n.push(p):d.transparent===!0?i.push(p):t.push(p)}function l(u,f,d,g,_,m){const p=o(u,f,d,g,_,m);d.transmission>0?n.unshift(p):d.transparent===!0?i.unshift(p):t.unshift(p)}function a(u,f){t.length>1&&t.sort(u||V_),n.length>1&&n.sort(f||iu),i.length>1&&i.sort(f||iu)}function h(){for(let u=e,f=s.length;u<f;u++){const d=s[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:c,unshift:l,finish:h,sort:a}}function G_(){let s=new WeakMap;function e(n,i){const r=s.get(n);let o;return r===void 0?(o=new su,s.set(n,[o])):i>=r.length?(o=new su,r.push(o)):o=r[i],o}function t(){s=new WeakMap}return{get:e,dispose:t}}function W_(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new N,color:new st};break;case"SpotLight":t={position:new N,direction:new N,color:new st,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new N,color:new st,distance:0,decay:0};break;case"HemisphereLight":t={direction:new N,skyColor:new st,groundColor:new st};break;case"RectAreaLight":t={color:new st,position:new N,halfWidth:new N,halfHeight:new N};break}return s[e.id]=t,t}}}function X_(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}let j_=0;function q_(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function Y_(s){const e=new W_,t=X_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let a=0;a<9;a++)n.probe.push(new N);const i=new N,r=new ft,o=new ft;function c(a){let h=0,u=0,f=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let d=0,g=0,_=0,m=0,p=0,y=0,E=0,x=0,R=0,b=0,C=0;a.sort(q_);for(let M=0,S=a.length;M<S;M++){const A=a[M],F=A.color,X=A.intensity,q=A.distance,I=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)h+=F.r*X,u+=F.g*X,f+=F.b*X;else if(A.isLightProbe){for(let V=0;V<9;V++)n.probe[V].addScaledVector(A.sh.coefficients[V],X);C++}else if(A.isDirectionalLight){const V=e.get(A);if(V.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const te=A.shadow,$=t.get(A);$.shadowIntensity=te.intensity,$.shadowBias=te.bias,$.shadowNormalBias=te.normalBias,$.shadowRadius=te.radius,$.shadowMapSize=te.mapSize,n.directionalShadow[d]=$,n.directionalShadowMap[d]=I,n.directionalShadowMatrix[d]=A.shadow.matrix,y++}n.directional[d]=V,d++}else if(A.isSpotLight){const V=e.get(A);V.position.setFromMatrixPosition(A.matrixWorld),V.color.copy(F).multiplyScalar(X),V.distance=q,V.coneCos=Math.cos(A.angle),V.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),V.decay=A.decay,n.spot[_]=V;const te=A.shadow;if(A.map&&(n.spotLightMap[R]=A.map,R++,te.updateMatrices(A),A.castShadow&&b++),n.spotLightMatrix[_]=te.matrix,A.castShadow){const $=t.get(A);$.shadowIntensity=te.intensity,$.shadowBias=te.bias,$.shadowNormalBias=te.normalBias,$.shadowRadius=te.radius,$.shadowMapSize=te.mapSize,n.spotShadow[_]=$,n.spotShadowMap[_]=I,x++}_++}else if(A.isRectAreaLight){const V=e.get(A);V.color.copy(F).multiplyScalar(X),V.halfWidth.set(A.width*.5,0,0),V.halfHeight.set(0,A.height*.5,0),n.rectArea[m]=V,m++}else if(A.isPointLight){const V=e.get(A);if(V.color.copy(A.color).multiplyScalar(A.intensity),V.distance=A.distance,V.decay=A.decay,A.castShadow){const te=A.shadow,$=t.get(A);$.shadowIntensity=te.intensity,$.shadowBias=te.bias,$.shadowNormalBias=te.normalBias,$.shadowRadius=te.radius,$.shadowMapSize=te.mapSize,$.shadowCameraNear=te.camera.near,$.shadowCameraFar=te.camera.far,n.pointShadow[g]=$,n.pointShadowMap[g]=I,n.pointShadowMatrix[g]=A.shadow.matrix,E++}n.point[g]=V,g++}else if(A.isHemisphereLight){const V=e.get(A);V.skyColor.copy(A.color).multiplyScalar(X),V.groundColor.copy(A.groundColor).multiplyScalar(X),n.hemi[p]=V,p++}}m>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Oe.LTC_FLOAT_1,n.rectAreaLTC2=Oe.LTC_FLOAT_2):(n.rectAreaLTC1=Oe.LTC_HALF_1,n.rectAreaLTC2=Oe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;const v=n.hash;(v.directionalLength!==d||v.pointLength!==g||v.spotLength!==_||v.rectAreaLength!==m||v.hemiLength!==p||v.numDirectionalShadows!==y||v.numPointShadows!==E||v.numSpotShadows!==x||v.numSpotMaps!==R||v.numLightProbes!==C)&&(n.directional.length=d,n.spot.length=_,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=E,n.pointShadowMap.length=E,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=E,n.spotLightMatrix.length=x+R-b,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=b,n.numLightProbes=C,v.directionalLength=d,v.pointLength=g,v.spotLength=_,v.rectAreaLength=m,v.hemiLength=p,v.numDirectionalShadows=y,v.numPointShadows=E,v.numSpotShadows=x,v.numSpotMaps=R,v.numLightProbes=C,n.version=j_++)}function l(a,h){let u=0,f=0,d=0,g=0,_=0;const m=h.matrixWorldInverse;for(let p=0,y=a.length;p<y;p++){const E=a[p];if(E.isDirectionalLight){const x=n.directional[u];x.direction.setFromMatrixPosition(E.matrixWorld),i.setFromMatrixPosition(E.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),u++}else if(E.isSpotLight){const x=n.spot[d];x.position.setFromMatrixPosition(E.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(E.matrixWorld),i.setFromMatrixPosition(E.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),d++}else if(E.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(E.matrixWorld),x.position.applyMatrix4(m),o.identity(),r.copy(E.matrixWorld),r.premultiply(m),o.extractRotation(r),x.halfWidth.set(E.width*.5,0,0),x.halfHeight.set(0,E.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),g++}else if(E.isPointLight){const x=n.point[f];x.position.setFromMatrixPosition(E.matrixWorld),x.position.applyMatrix4(m),f++}else if(E.isHemisphereLight){const x=n.hemi[_];x.direction.setFromMatrixPosition(E.matrixWorld),x.direction.transformDirection(m),_++}}}return{setup:c,setupView:l,state:n}}function ru(s){const e=new Y_(s),t=[],n=[];function i(h){a.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function c(){e.setup(t)}function l(h){e.setupView(t,h)}const a={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:i,state:a,setupLights:c,setupLightsView:l,pushLight:r,pushShadow:o}}function K_(s){let e=new WeakMap;function t(i,r=0){const o=e.get(i);let c;return o===void 0?(c=new ru(s),e.set(i,[c])):r>=o.length?(c=new ru(s),o.push(c)):c=o[r],c}function n(){e=new WeakMap}return{get:t,dispose:n}}const Z_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,$_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function J_(s,e,t){let n=new yl;const i=new Qe,r=new Qe,o=new At,c=new Zp({depthPacking:kd}),l=new $p,a={},h=t.maxTextureSize,u={[Ni]:Rn,[Rn]:Ni,[kn]:kn},f=new Zi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Qe},radius:{value:4}},vertexShader:Z_,fragmentShader:$_}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const g=new Zt;g.setAttribute("position",new rn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new nn(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Du;let p=this.type;this.render=function(b,C,v){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;const M=s.getRenderTarget(),S=s.getActiveCubeFace(),A=s.getActiveMipmapLevel(),F=s.state;F.setBlending(Yi),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const X=p!==Ei&&this.type===Ei,q=p===Ei&&this.type!==Ei;for(let I=0,V=b.length;I<V;I++){const te=b[I],$=te.shadow;if($===void 0){console.warn("THREE.WebGLShadowMap:",te,"has no shadow.");continue}if($.autoUpdate===!1&&$.needsUpdate===!1)continue;i.copy($.mapSize);const D=$.getFrameExtents();if(i.multiply(D),r.copy($.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/D.x),i.x=r.x*D.x,$.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/D.y),i.y=r.y*D.y,$.mapSize.y=r.y)),$.map===null||X===!0||q===!0){const oe=this.type!==Ei?{minFilter:bn,magFilter:bn}:{};$.map!==null&&$.map.dispose(),$.map=new gs(i.x,i.y,oe),$.map.texture.name=te.name+".shadowMap",$.camera.updateProjectionMatrix()}s.setRenderTarget($.map),s.clear();const ee=$.getViewportCount();for(let oe=0;oe<ee;oe++){const W=$.getViewport(oe);o.set(r.x*W.x,r.y*W.y,r.x*W.z,r.y*W.w),F.viewport(o),$.updateMatrices(te,oe),n=$.getFrustum(),x(C,v,$.camera,te,this.type)}$.isPointLightShadow!==!0&&this.type===Ei&&y($,v),$.needsUpdate=!1}p=this.type,m.needsUpdate=!1,s.setRenderTarget(M,S,A)};function y(b,C){const v=e.update(_);f.defines.VSM_SAMPLES!==b.blurSamples&&(f.defines.VSM_SAMPLES=b.blurSamples,d.defines.VSM_SAMPLES=b.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new gs(i.x,i.y)),f.uniforms.shadow_pass.value=b.map.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,s.setRenderTarget(b.mapPass),s.clear(),s.renderBufferDirect(C,null,v,f,_,null),d.uniforms.shadow_pass.value=b.mapPass.texture,d.uniforms.resolution.value=b.mapSize,d.uniforms.radius.value=b.radius,s.setRenderTarget(b.map),s.clear(),s.renderBufferDirect(C,null,v,d,_,null)}function E(b,C,v,M){let S=null;const A=v.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(A!==void 0)S=A;else if(S=v.isPointLight===!0?l:c,s.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){const F=S.uuid,X=C.uuid;let q=a[F];q===void 0&&(q={},a[F]=q);let I=q[X];I===void 0&&(I=S.clone(),q[X]=I,C.addEventListener("dispose",R)),S=I}if(S.visible=C.visible,S.wireframe=C.wireframe,M===Ei?S.side=C.shadowSide!==null?C.shadowSide:C.side:S.side=C.shadowSide!==null?C.shadowSide:u[C.side],S.alphaMap=C.alphaMap,S.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,S.map=C.map,S.clipShadows=C.clipShadows,S.clippingPlanes=C.clippingPlanes,S.clipIntersection=C.clipIntersection,S.displacementMap=C.displacementMap,S.displacementScale=C.displacementScale,S.displacementBias=C.displacementBias,S.wireframeLinewidth=C.wireframeLinewidth,S.linewidth=C.linewidth,v.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const F=s.properties.get(S);F.light=v}return S}function x(b,C,v,M,S){if(b.visible===!1)return;if(b.layers.test(C.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&S===Ei)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,b.matrixWorld);const X=e.update(b),q=b.material;if(Array.isArray(q)){const I=X.groups;for(let V=0,te=I.length;V<te;V++){const $=I[V],D=q[$.materialIndex];if(D&&D.visible){const ee=E(b,D,M,S);b.onBeforeShadow(s,b,C,v,X,ee,$),s.renderBufferDirect(v,null,X,ee,b,$),b.onAfterShadow(s,b,C,v,X,ee,$)}}}else if(q.visible){const I=E(b,q,M,S);b.onBeforeShadow(s,b,C,v,X,I,null),s.renderBufferDirect(v,null,X,I,b,null),b.onAfterShadow(s,b,C,v,X,I,null)}}const F=b.children;for(let X=0,q=F.length;X<q;X++)x(F[X],C,v,M,S)}function R(b){b.target.removeEventListener("dispose",R);for(const v in a){const M=a[v],S=b.target.uuid;S in M&&(M[S].dispose(),delete M[S])}}}const Q_={[hc]:uc,[fc]:mc,[dc]:gc,[$s]:pc,[uc]:hc,[mc]:fc,[gc]:dc,[pc]:$s};function ex(s,e){function t(){let O=!1;const _e=new At;let Te=null;const Xe=new At(0,0,0,0);return{setMask:function(fe){Te!==fe&&!O&&(s.colorMask(fe,fe,fe,fe),Te=fe)},setLocked:function(fe){O=fe},setClear:function(fe,he,Ve,U,Z){Z===!0&&(fe*=U,he*=U,Ve*=U),_e.set(fe,he,Ve,U),Xe.equals(_e)===!1&&(s.clearColor(fe,he,Ve,U),Xe.copy(_e))},reset:function(){O=!1,Te=null,Xe.set(-1,0,0,0)}}}function n(){let O=!1,_e=!1,Te=null,Xe=null,fe=null;return{setReversed:function(he){if(_e!==he){const Ve=e.get("EXT_clip_control");he?Ve.clipControlEXT(Ve.LOWER_LEFT_EXT,Ve.ZERO_TO_ONE_EXT):Ve.clipControlEXT(Ve.LOWER_LEFT_EXT,Ve.NEGATIVE_ONE_TO_ONE_EXT),_e=he;const U=fe;fe=null,this.setClear(U)}},getReversed:function(){return _e},setTest:function(he){he?se(s.DEPTH_TEST):we(s.DEPTH_TEST)},setMask:function(he){Te!==he&&!O&&(s.depthMask(he),Te=he)},setFunc:function(he){if(_e&&(he=Q_[he]),Xe!==he){switch(he){case hc:s.depthFunc(s.NEVER);break;case uc:s.depthFunc(s.ALWAYS);break;case fc:s.depthFunc(s.LESS);break;case $s:s.depthFunc(s.LEQUAL);break;case dc:s.depthFunc(s.EQUAL);break;case pc:s.depthFunc(s.GEQUAL);break;case mc:s.depthFunc(s.GREATER);break;case gc:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}Xe=he}},setLocked:function(he){O=he},setClear:function(he){fe!==he&&(_e&&(he=1-he),s.clearDepth(he),fe=he)},reset:function(){O=!1,Te=null,Xe=null,fe=null,_e=!1}}}function i(){let O=!1,_e=null,Te=null,Xe=null,fe=null,he=null,Ve=null,U=null,Z=null;return{setTest:function(G){O||(G?se(s.STENCIL_TEST):we(s.STENCIL_TEST))},setMask:function(G){_e!==G&&!O&&(s.stencilMask(G),_e=G)},setFunc:function(G,ne,ue){(Te!==G||Xe!==ne||fe!==ue)&&(s.stencilFunc(G,ne,ue),Te=G,Xe=ne,fe=ue)},setOp:function(G,ne,ue){(he!==G||Ve!==ne||U!==ue)&&(s.stencilOp(G,ne,ue),he=G,Ve=ne,U=ue)},setLocked:function(G){O=G},setClear:function(G){Z!==G&&(s.clearStencil(G),Z=G)},reset:function(){O=!1,_e=null,Te=null,Xe=null,fe=null,he=null,Ve=null,U=null,Z=null}}}const r=new t,o=new n,c=new i,l=new WeakMap,a=new WeakMap;let h={},u={},f=new WeakMap,d=[],g=null,_=!1,m=null,p=null,y=null,E=null,x=null,R=null,b=null,C=new st(0,0,0),v=0,M=!1,S=null,A=null,F=null,X=null,q=null;const I=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let V=!1,te=0;const $=s.getParameter(s.VERSION);$.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec($)[1]),V=te>=1):$.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),V=te>=2);let D=null,ee={};const oe=s.getParameter(s.SCISSOR_BOX),W=s.getParameter(s.VIEWPORT),ie=new At().fromArray(oe),De=new At().fromArray(W);function Be(O,_e,Te,Xe){const fe=new Uint8Array(4),he=s.createTexture();s.bindTexture(O,he),s.texParameteri(O,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(O,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ve=0;Ve<Te;Ve++)O===s.TEXTURE_3D||O===s.TEXTURE_2D_ARRAY?s.texImage3D(_e,0,s.RGBA,1,1,Xe,0,s.RGBA,s.UNSIGNED_BYTE,fe):s.texImage2D(_e+Ve,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,fe);return he}const k={};k[s.TEXTURE_2D]=Be(s.TEXTURE_2D,s.TEXTURE_2D,1),k[s.TEXTURE_CUBE_MAP]=Be(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),k[s.TEXTURE_2D_ARRAY]=Be(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),k[s.TEXTURE_3D]=Be(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),c.setClear(0),se(s.DEPTH_TEST),o.setFunc($s),nt(!1),We(Bl),se(s.CULL_FACE),dt(Yi);function se(O){h[O]!==!0&&(s.enable(O),h[O]=!0)}function we(O){h[O]!==!1&&(s.disable(O),h[O]=!1)}function Fe(O,_e){return u[O]!==_e?(s.bindFramebuffer(O,_e),u[O]=_e,O===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=_e),O===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=_e),!0):!1}function Ee(O,_e){let Te=d,Xe=!1;if(O){Te=f.get(_e),Te===void 0&&(Te=[],f.set(_e,Te));const fe=O.textures;if(Te.length!==fe.length||Te[0]!==s.COLOR_ATTACHMENT0){for(let he=0,Ve=fe.length;he<Ve;he++)Te[he]=s.COLOR_ATTACHMENT0+he;Te.length=fe.length,Xe=!0}}else Te[0]!==s.BACK&&(Te[0]=s.BACK,Xe=!0);Xe&&s.drawBuffers(Te)}function je(O){return g!==O?(s.useProgram(O),g=O,!0):!1}const et={[ls]:s.FUNC_ADD,[hd]:s.FUNC_SUBTRACT,[ud]:s.FUNC_REVERSE_SUBTRACT};et[fd]=s.MIN,et[dd]=s.MAX;const L={[pd]:s.ZERO,[md]:s.ONE,[gd]:s.SRC_COLOR,[cc]:s.SRC_ALPHA,[Sd]:s.SRC_ALPHA_SATURATE,[Md]:s.DST_COLOR,[xd]:s.DST_ALPHA,[_d]:s.ONE_MINUS_SRC_COLOR,[lc]:s.ONE_MINUS_SRC_ALPHA,[yd]:s.ONE_MINUS_DST_COLOR,[vd]:s.ONE_MINUS_DST_ALPHA,[bd]:s.CONSTANT_COLOR,[Ed]:s.ONE_MINUS_CONSTANT_COLOR,[Td]:s.CONSTANT_ALPHA,[wd]:s.ONE_MINUS_CONSTANT_ALPHA};function dt(O,_e,Te,Xe,fe,he,Ve,U,Z,G){if(O===Yi){_===!0&&(we(s.BLEND),_=!1);return}if(_===!1&&(se(s.BLEND),_=!0),O!==ld){if(O!==m||G!==M){if((p!==ls||x!==ls)&&(s.blendEquation(s.FUNC_ADD),p=ls,x=ls),G)switch(O){case ds:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ac:s.blendFunc(s.ONE,s.ONE);break;case kl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case zl:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case ds:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ac:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case kl:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case zl:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}y=null,E=null,R=null,b=null,C.set(0,0,0),v=0,m=O,M=G}return}fe=fe||_e,he=he||Te,Ve=Ve||Xe,(_e!==p||fe!==x)&&(s.blendEquationSeparate(et[_e],et[fe]),p=_e,x=fe),(Te!==y||Xe!==E||he!==R||Ve!==b)&&(s.blendFuncSeparate(L[Te],L[Xe],L[he],L[Ve]),y=Te,E=Xe,R=he,b=Ve),(U.equals(C)===!1||Z!==v)&&(s.blendColor(U.r,U.g,U.b,Z),C.copy(U),v=Z),m=O,M=!1}function Ye(O,_e){O.side===kn?we(s.CULL_FACE):se(s.CULL_FACE);let Te=O.side===Rn;_e&&(Te=!Te),nt(Te),O.blending===ds&&O.transparent===!1?dt(Yi):dt(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),o.setFunc(O.depthFunc),o.setTest(O.depthTest),o.setMask(O.depthWrite),r.setMask(O.colorWrite);const Xe=O.stencilWrite;c.setTest(Xe),Xe&&(c.setMask(O.stencilWriteMask),c.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),c.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),Ke(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?se(s.SAMPLE_ALPHA_TO_COVERAGE):we(s.SAMPLE_ALPHA_TO_COVERAGE)}function nt(O){S!==O&&(O?s.frontFace(s.CW):s.frontFace(s.CCW),S=O)}function We(O){O!==ad?(se(s.CULL_FACE),O!==A&&(O===Bl?s.cullFace(s.BACK):O===cd?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):we(s.CULL_FACE),A=O}function Rt(O){O!==F&&(V&&s.lineWidth(O),F=O)}function Ke(O,_e,Te){O?(se(s.POLYGON_OFFSET_FILL),(X!==_e||q!==Te)&&(s.polygonOffset(_e,Te),X=_e,q=Te)):we(s.POLYGON_OFFSET_FILL)}function ct(O){O?se(s.SCISSOR_TEST):we(s.SCISSOR_TEST)}function yt(O){O===void 0&&(O=s.TEXTURE0+I-1),D!==O&&(s.activeTexture(O),D=O)}function Et(O,_e,Te){Te===void 0&&(D===null?Te=s.TEXTURE0+I-1:Te=D);let Xe=ee[Te];Xe===void 0&&(Xe={type:void 0,texture:void 0},ee[Te]=Xe),(Xe.type!==O||Xe.texture!==_e)&&(D!==Te&&(s.activeTexture(Te),D=Te),s.bindTexture(O,_e||k[O]),Xe.type=O,Xe.texture=_e)}function P(){const O=ee[D];O!==void 0&&O.type!==void 0&&(s.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function T(){try{s.compressedTexImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function J(){try{s.compressedTexImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function le(){try{s.texSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ve(){try{s.texSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function z(){try{s.compressedTexSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ce(){try{s.compressedTexSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Y(){try{s.texStorage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ae(){try{s.texStorage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function pe(){try{s.texImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function me(){try{s.texImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Re(O){ie.equals(O)===!1&&(s.scissor(O.x,O.y,O.z,O.w),ie.copy(O))}function ze(O){De.equals(O)===!1&&(s.viewport(O.x,O.y,O.z,O.w),De.copy(O))}function Ce(O,_e){let Te=a.get(_e);Te===void 0&&(Te=new WeakMap,a.set(_e,Te));let Xe=Te.get(O);Xe===void 0&&(Xe=s.getUniformBlockIndex(_e,O.name),Te.set(O,Xe))}function ge(O,_e){const Xe=a.get(_e).get(O);l.get(_e)!==Xe&&(s.uniformBlockBinding(_e,Xe,O.__bindingPointIndex),l.set(_e,Xe))}function qe(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},D=null,ee={},u={},f=new WeakMap,d=[],g=null,_=!1,m=null,p=null,y=null,E=null,x=null,R=null,b=null,C=new st(0,0,0),v=0,M=!1,S=null,A=null,F=null,X=null,q=null,ie.set(0,0,s.canvas.width,s.canvas.height),De.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),c.reset()}return{buffers:{color:r,depth:o,stencil:c},enable:se,disable:we,bindFramebuffer:Fe,drawBuffers:Ee,useProgram:je,setBlending:dt,setMaterial:Ye,setFlipSided:nt,setCullFace:We,setLineWidth:Rt,setPolygonOffset:Ke,setScissorTest:ct,activeTexture:yt,bindTexture:Et,unbindTexture:P,compressedTexImage2D:T,compressedTexImage3D:J,texImage2D:pe,texImage3D:me,updateUBOMapping:Ce,uniformBlockBinding:ge,texStorage2D:Y,texStorage3D:ae,texSubImage2D:le,texSubImage3D:ve,compressedTexSubImage2D:z,compressedTexSubImage3D:ce,scissor:Re,viewport:ze,reset:qe}}function tx(s,e,t,n,i,r,o){const c=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),a=new Qe,h=new WeakMap;let u;const f=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,T){return d?new OffscreenCanvas(P,T):Wr("canvas")}function _(P,T,J){let le=1;const ve=Et(P);if((ve.width>J||ve.height>J)&&(le=J/Math.max(ve.width,ve.height)),le<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){const z=Math.floor(le*ve.width),ce=Math.floor(le*ve.height);u===void 0&&(u=g(z,ce));const Y=T?g(z,ce):u;return Y.width=z,Y.height=ce,Y.getContext("2d").drawImage(P,0,0,z,ce),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ve.width+"x"+ve.height+") to ("+z+"x"+ce+")."),Y}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ve.width+"x"+ve.height+")."),P;return P}function m(P){return P.generateMipmaps}function p(P){s.generateMipmap(P)}function y(P){return P.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?s.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function E(P,T,J,le,ve=!1){if(P!==null){if(s[P]!==void 0)return s[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let z=T;if(T===s.RED&&(J===s.FLOAT&&(z=s.R32F),J===s.HALF_FLOAT&&(z=s.R16F),J===s.UNSIGNED_BYTE&&(z=s.R8)),T===s.RED_INTEGER&&(J===s.UNSIGNED_BYTE&&(z=s.R8UI),J===s.UNSIGNED_SHORT&&(z=s.R16UI),J===s.UNSIGNED_INT&&(z=s.R32UI),J===s.BYTE&&(z=s.R8I),J===s.SHORT&&(z=s.R16I),J===s.INT&&(z=s.R32I)),T===s.RG&&(J===s.FLOAT&&(z=s.RG32F),J===s.HALF_FLOAT&&(z=s.RG16F),J===s.UNSIGNED_BYTE&&(z=s.RG8)),T===s.RG_INTEGER&&(J===s.UNSIGNED_BYTE&&(z=s.RG8UI),J===s.UNSIGNED_SHORT&&(z=s.RG16UI),J===s.UNSIGNED_INT&&(z=s.RG32UI),J===s.BYTE&&(z=s.RG8I),J===s.SHORT&&(z=s.RG16I),J===s.INT&&(z=s.RG32I)),T===s.RGB_INTEGER&&(J===s.UNSIGNED_BYTE&&(z=s.RGB8UI),J===s.UNSIGNED_SHORT&&(z=s.RGB16UI),J===s.UNSIGNED_INT&&(z=s.RGB32UI),J===s.BYTE&&(z=s.RGB8I),J===s.SHORT&&(z=s.RGB16I),J===s.INT&&(z=s.RGB32I)),T===s.RGBA_INTEGER&&(J===s.UNSIGNED_BYTE&&(z=s.RGBA8UI),J===s.UNSIGNED_SHORT&&(z=s.RGBA16UI),J===s.UNSIGNED_INT&&(z=s.RGBA32UI),J===s.BYTE&&(z=s.RGBA8I),J===s.SHORT&&(z=s.RGBA16I),J===s.INT&&(z=s.RGBA32I)),T===s.RGB&&(J===s.UNSIGNED_INT_5_9_9_9_REV&&(z=s.RGB9_E5),J===s.UNSIGNED_INT_10F_11F_11F_REV&&(z=s.R11F_G11F_B10F)),T===s.RGBA){const ce=ve?na:Mt.getTransfer(le);J===s.FLOAT&&(z=s.RGBA32F),J===s.HALF_FLOAT&&(z=s.RGBA16F),J===s.UNSIGNED_BYTE&&(z=ce===Dt?s.SRGB8_ALPHA8:s.RGBA8),J===s.UNSIGNED_SHORT_4_4_4_4&&(z=s.RGBA4),J===s.UNSIGNED_SHORT_5_5_5_1&&(z=s.RGB5_A1)}return(z===s.R16F||z===s.R32F||z===s.RG16F||z===s.RG32F||z===s.RGBA16F||z===s.RGBA32F)&&e.get("EXT_color_buffer_float"),z}function x(P,T){let J;return P?T===null||T===ms||T===kr?J=s.DEPTH24_STENCIL8:T===An?J=s.DEPTH32F_STENCIL8:T===Br&&(J=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===ms||T===kr?J=s.DEPTH_COMPONENT24:T===An?J=s.DEPTH_COMPONENT32F:T===Br&&(J=s.DEPTH_COMPONENT16),J}function R(P,T){return m(P)===!0||P.isFramebufferTexture&&P.minFilter!==bn&&P.minFilter!==Kt?Math.log2(Math.max(T.width,T.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?T.mipmaps.length:1}function b(P){const T=P.target;T.removeEventListener("dispose",b),v(T),T.isVideoTexture&&h.delete(T)}function C(P){const T=P.target;T.removeEventListener("dispose",C),S(T)}function v(P){const T=n.get(P);if(T.__webglInit===void 0)return;const J=P.source,le=f.get(J);if(le){const ve=le[T.__cacheKey];ve.usedTimes--,ve.usedTimes===0&&M(P),Object.keys(le).length===0&&f.delete(J)}n.remove(P)}function M(P){const T=n.get(P);s.deleteTexture(T.__webglTexture);const J=P.source,le=f.get(J);delete le[T.__cacheKey],o.memory.textures--}function S(P){const T=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let le=0;le<6;le++){if(Array.isArray(T.__webglFramebuffer[le]))for(let ve=0;ve<T.__webglFramebuffer[le].length;ve++)s.deleteFramebuffer(T.__webglFramebuffer[le][ve]);else s.deleteFramebuffer(T.__webglFramebuffer[le]);T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer[le])}else{if(Array.isArray(T.__webglFramebuffer))for(let le=0;le<T.__webglFramebuffer.length;le++)s.deleteFramebuffer(T.__webglFramebuffer[le]);else s.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&s.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let le=0;le<T.__webglColorRenderbuffer.length;le++)T.__webglColorRenderbuffer[le]&&s.deleteRenderbuffer(T.__webglColorRenderbuffer[le]);T.__webglDepthRenderbuffer&&s.deleteRenderbuffer(T.__webglDepthRenderbuffer)}const J=P.textures;for(let le=0,ve=J.length;le<ve;le++){const z=n.get(J[le]);z.__webglTexture&&(s.deleteTexture(z.__webglTexture),o.memory.textures--),n.remove(J[le])}n.remove(P)}let A=0;function F(){A=0}function X(){const P=A;return P>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+i.maxTextures),A+=1,P}function q(P){const T=[];return T.push(P.wrapS),T.push(P.wrapT),T.push(P.wrapR||0),T.push(P.magFilter),T.push(P.minFilter),T.push(P.anisotropy),T.push(P.internalFormat),T.push(P.format),T.push(P.type),T.push(P.generateMipmaps),T.push(P.premultiplyAlpha),T.push(P.flipY),T.push(P.unpackAlignment),T.push(P.colorSpace),T.join()}function I(P,T){const J=n.get(P);if(P.isVideoTexture&&ct(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&J.__version!==P.version){const le=P.image;if(le===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{k(J,P,T);return}}else P.isExternalTexture&&(J.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,J.__webglTexture,s.TEXTURE0+T)}function V(P,T){const J=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&J.__version!==P.version){k(J,P,T);return}t.bindTexture(s.TEXTURE_2D_ARRAY,J.__webglTexture,s.TEXTURE0+T)}function te(P,T){const J=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&J.__version!==P.version){k(J,P,T);return}t.bindTexture(s.TEXTURE_3D,J.__webglTexture,s.TEXTURE0+T)}function $(P,T){const J=n.get(P);if(P.version>0&&J.__version!==P.version){se(J,P,T);return}t.bindTexture(s.TEXTURE_CUBE_MAP,J.__webglTexture,s.TEXTURE0+T)}const D={[Fi]:s.REPEAT,[oi]:s.CLAMP_TO_EDGE,[ta]:s.MIRRORED_REPEAT},ee={[bn]:s.NEAREST,[Ou]:s.NEAREST_MIPMAP_NEAREST,[wr]:s.NEAREST_MIPMAP_LINEAR,[Kt]:s.LINEAR,[Vo]:s.LINEAR_MIPMAP_NEAREST,[Hn]:s.LINEAR_MIPMAP_LINEAR},oe={[Hd]:s.NEVER,[qd]:s.ALWAYS,[Vd]:s.LESS,[ju]:s.LEQUAL,[Gd]:s.EQUAL,[jd]:s.GEQUAL,[Wd]:s.GREATER,[Xd]:s.NOTEQUAL};function W(P,T){if(T.type===An&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===Kt||T.magFilter===Vo||T.magFilter===wr||T.magFilter===Hn||T.minFilter===Kt||T.minFilter===Vo||T.minFilter===wr||T.minFilter===Hn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(P,s.TEXTURE_WRAP_S,D[T.wrapS]),s.texParameteri(P,s.TEXTURE_WRAP_T,D[T.wrapT]),(P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY)&&s.texParameteri(P,s.TEXTURE_WRAP_R,D[T.wrapR]),s.texParameteri(P,s.TEXTURE_MAG_FILTER,ee[T.magFilter]),s.texParameteri(P,s.TEXTURE_MIN_FILTER,ee[T.minFilter]),T.compareFunction&&(s.texParameteri(P,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(P,s.TEXTURE_COMPARE_FUNC,oe[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===bn||T.minFilter!==wr&&T.minFilter!==Hn||T.type===An&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){const J=e.get("EXT_texture_filter_anisotropic");s.texParameterf(P,J.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,i.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function ie(P,T){let J=!1;P.__webglInit===void 0&&(P.__webglInit=!0,T.addEventListener("dispose",b));const le=T.source;let ve=f.get(le);ve===void 0&&(ve={},f.set(le,ve));const z=q(T);if(z!==P.__cacheKey){ve[z]===void 0&&(ve[z]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,J=!0),ve[z].usedTimes++;const ce=ve[P.__cacheKey];ce!==void 0&&(ve[P.__cacheKey].usedTimes--,ce.usedTimes===0&&M(T)),P.__cacheKey=z,P.__webglTexture=ve[z].texture}return J}function De(P,T,J){return Math.floor(Math.floor(P/J)/T)}function Be(P,T,J,le){const z=P.updateRanges;if(z.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,T.width,T.height,J,le,T.data);else{z.sort((me,Re)=>me.start-Re.start);let ce=0;for(let me=1;me<z.length;me++){const Re=z[ce],ze=z[me],Ce=Re.start+Re.count,ge=De(ze.start,T.width,4),qe=De(Re.start,T.width,4);ze.start<=Ce+1&&ge===qe&&De(ze.start+ze.count-1,T.width,4)===ge?Re.count=Math.max(Re.count,ze.start+ze.count-Re.start):(++ce,z[ce]=ze)}z.length=ce+1;const Y=s.getParameter(s.UNPACK_ROW_LENGTH),ae=s.getParameter(s.UNPACK_SKIP_PIXELS),pe=s.getParameter(s.UNPACK_SKIP_ROWS);s.pixelStorei(s.UNPACK_ROW_LENGTH,T.width);for(let me=0,Re=z.length;me<Re;me++){const ze=z[me],Ce=Math.floor(ze.start/4),ge=Math.ceil(ze.count/4),qe=Ce%T.width,O=Math.floor(Ce/T.width),_e=ge,Te=1;s.pixelStorei(s.UNPACK_SKIP_PIXELS,qe),s.pixelStorei(s.UNPACK_SKIP_ROWS,O),t.texSubImage2D(s.TEXTURE_2D,0,qe,O,_e,Te,J,le,T.data)}P.clearUpdateRanges(),s.pixelStorei(s.UNPACK_ROW_LENGTH,Y),s.pixelStorei(s.UNPACK_SKIP_PIXELS,ae),s.pixelStorei(s.UNPACK_SKIP_ROWS,pe)}}function k(P,T,J){let le=s.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(le=s.TEXTURE_2D_ARRAY),T.isData3DTexture&&(le=s.TEXTURE_3D);const ve=ie(P,T),z=T.source;t.bindTexture(le,P.__webglTexture,s.TEXTURE0+J);const ce=n.get(z);if(z.version!==ce.__version||ve===!0){t.activeTexture(s.TEXTURE0+J);const Y=Mt.getPrimaries(Mt.workingColorSpace),ae=T.colorSpace===ji?null:Mt.getPrimaries(T.colorSpace),pe=T.colorSpace===ji||Y===ae?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,pe);let me=_(T.image,!1,i.maxTextureSize);me=yt(T,me);const Re=r.convert(T.format,T.colorSpace),ze=r.convert(T.type);let Ce=E(T.internalFormat,Re,ze,T.colorSpace,T.isVideoTexture);W(le,T);let ge;const qe=T.mipmaps,O=T.isVideoTexture!==!0,_e=ce.__version===void 0||ve===!0,Te=z.dataReady,Xe=R(T,me);if(T.isDepthTexture)Ce=x(T.format===Hr,T.type),_e&&(O?t.texStorage2D(s.TEXTURE_2D,1,Ce,me.width,me.height):t.texImage2D(s.TEXTURE_2D,0,Ce,me.width,me.height,0,Re,ze,null));else if(T.isDataTexture)if(qe.length>0){O&&_e&&t.texStorage2D(s.TEXTURE_2D,Xe,Ce,qe[0].width,qe[0].height);for(let fe=0,he=qe.length;fe<he;fe++)ge=qe[fe],O?Te&&t.texSubImage2D(s.TEXTURE_2D,fe,0,0,ge.width,ge.height,Re,ze,ge.data):t.texImage2D(s.TEXTURE_2D,fe,Ce,ge.width,ge.height,0,Re,ze,ge.data);T.generateMipmaps=!1}else O?(_e&&t.texStorage2D(s.TEXTURE_2D,Xe,Ce,me.width,me.height),Te&&Be(T,me,Re,ze)):t.texImage2D(s.TEXTURE_2D,0,Ce,me.width,me.height,0,Re,ze,me.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){O&&_e&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Xe,Ce,qe[0].width,qe[0].height,me.depth);for(let fe=0,he=qe.length;fe<he;fe++)if(ge=qe[fe],T.format!==Vn)if(Re!==null)if(O){if(Te)if(T.layerUpdates.size>0){const Ve=Nh(ge.width,ge.height,T.format,T.type);for(const U of T.layerUpdates){const Z=ge.data.subarray(U*Ve/ge.data.BYTES_PER_ELEMENT,(U+1)*Ve/ge.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,fe,0,0,U,ge.width,ge.height,1,Re,Z)}T.clearLayerUpdates()}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,fe,0,0,0,ge.width,ge.height,me.depth,Re,ge.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,fe,Ce,ge.width,ge.height,me.depth,0,ge.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else O?Te&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,fe,0,0,0,ge.width,ge.height,me.depth,Re,ze,ge.data):t.texImage3D(s.TEXTURE_2D_ARRAY,fe,Ce,ge.width,ge.height,me.depth,0,Re,ze,ge.data)}else{O&&_e&&t.texStorage2D(s.TEXTURE_2D,Xe,Ce,qe[0].width,qe[0].height);for(let fe=0,he=qe.length;fe<he;fe++)ge=qe[fe],T.format!==Vn?Re!==null?O?Te&&t.compressedTexSubImage2D(s.TEXTURE_2D,fe,0,0,ge.width,ge.height,Re,ge.data):t.compressedTexImage2D(s.TEXTURE_2D,fe,Ce,ge.width,ge.height,0,ge.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):O?Te&&t.texSubImage2D(s.TEXTURE_2D,fe,0,0,ge.width,ge.height,Re,ze,ge.data):t.texImage2D(s.TEXTURE_2D,fe,Ce,ge.width,ge.height,0,Re,ze,ge.data)}else if(T.isDataArrayTexture)if(O){if(_e&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Xe,Ce,me.width,me.height,me.depth),Te)if(T.layerUpdates.size>0){const fe=Nh(me.width,me.height,T.format,T.type);for(const he of T.layerUpdates){const Ve=me.data.subarray(he*fe/me.data.BYTES_PER_ELEMENT,(he+1)*fe/me.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,he,me.width,me.height,1,Re,ze,Ve)}T.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,me.width,me.height,me.depth,Re,ze,me.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,Ce,me.width,me.height,me.depth,0,Re,ze,me.data);else if(T.isData3DTexture)O?(_e&&t.texStorage3D(s.TEXTURE_3D,Xe,Ce,me.width,me.height,me.depth),Te&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,me.width,me.height,me.depth,Re,ze,me.data)):t.texImage3D(s.TEXTURE_3D,0,Ce,me.width,me.height,me.depth,0,Re,ze,me.data);else if(T.isFramebufferTexture){if(_e)if(O)t.texStorage2D(s.TEXTURE_2D,Xe,Ce,me.width,me.height);else{let fe=me.width,he=me.height;for(let Ve=0;Ve<Xe;Ve++)t.texImage2D(s.TEXTURE_2D,Ve,Ce,fe,he,0,Re,ze,null),fe>>=1,he>>=1}}else if(qe.length>0){if(O&&_e){const fe=Et(qe[0]);t.texStorage2D(s.TEXTURE_2D,Xe,Ce,fe.width,fe.height)}for(let fe=0,he=qe.length;fe<he;fe++)ge=qe[fe],O?Te&&t.texSubImage2D(s.TEXTURE_2D,fe,0,0,Re,ze,ge):t.texImage2D(s.TEXTURE_2D,fe,Ce,Re,ze,ge);T.generateMipmaps=!1}else if(O){if(_e){const fe=Et(me);t.texStorage2D(s.TEXTURE_2D,Xe,Ce,fe.width,fe.height)}Te&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,Re,ze,me)}else t.texImage2D(s.TEXTURE_2D,0,Ce,Re,ze,me);m(T)&&p(le),ce.__version=z.version,T.onUpdate&&T.onUpdate(T)}P.__version=T.version}function se(P,T,J){if(T.image.length!==6)return;const le=ie(P,T),ve=T.source;t.bindTexture(s.TEXTURE_CUBE_MAP,P.__webglTexture,s.TEXTURE0+J);const z=n.get(ve);if(ve.version!==z.__version||le===!0){t.activeTexture(s.TEXTURE0+J);const ce=Mt.getPrimaries(Mt.workingColorSpace),Y=T.colorSpace===ji?null:Mt.getPrimaries(T.colorSpace),ae=T.colorSpace===ji||ce===Y?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ae);const pe=T.isCompressedTexture||T.image[0].isCompressedTexture,me=T.image[0]&&T.image[0].isDataTexture,Re=[];for(let he=0;he<6;he++)!pe&&!me?Re[he]=_(T.image[he],!0,i.maxCubemapSize):Re[he]=me?T.image[he].image:T.image[he],Re[he]=yt(T,Re[he]);const ze=Re[0],Ce=r.convert(T.format,T.colorSpace),ge=r.convert(T.type),qe=E(T.internalFormat,Ce,ge,T.colorSpace),O=T.isVideoTexture!==!0,_e=z.__version===void 0||le===!0,Te=ve.dataReady;let Xe=R(T,ze);W(s.TEXTURE_CUBE_MAP,T);let fe;if(pe){O&&_e&&t.texStorage2D(s.TEXTURE_CUBE_MAP,Xe,qe,ze.width,ze.height);for(let he=0;he<6;he++){fe=Re[he].mipmaps;for(let Ve=0;Ve<fe.length;Ve++){const U=fe[Ve];T.format!==Vn?Ce!==null?O?Te&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,Ve,0,0,U.width,U.height,Ce,U.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,Ve,qe,U.width,U.height,0,U.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):O?Te&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,Ve,0,0,U.width,U.height,Ce,ge,U.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,Ve,qe,U.width,U.height,0,Ce,ge,U.data)}}}else{if(fe=T.mipmaps,O&&_e){fe.length>0&&Xe++;const he=Et(Re[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,Xe,qe,he.width,he.height)}for(let he=0;he<6;he++)if(me){O?Te&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,0,0,Re[he].width,Re[he].height,Ce,ge,Re[he].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,qe,Re[he].width,Re[he].height,0,Ce,ge,Re[he].data);for(let Ve=0;Ve<fe.length;Ve++){const Z=fe[Ve].image[he].image;O?Te&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,Ve+1,0,0,Z.width,Z.height,Ce,ge,Z.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,Ve+1,qe,Z.width,Z.height,0,Ce,ge,Z.data)}}else{O?Te&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,0,0,Ce,ge,Re[he]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,qe,Ce,ge,Re[he]);for(let Ve=0;Ve<fe.length;Ve++){const U=fe[Ve];O?Te&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,Ve+1,0,0,Ce,ge,U.image[he]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+he,Ve+1,qe,Ce,ge,U.image[he])}}}m(T)&&p(s.TEXTURE_CUBE_MAP),z.__version=ve.version,T.onUpdate&&T.onUpdate(T)}P.__version=T.version}function we(P,T,J,le,ve,z){const ce=r.convert(J.format,J.colorSpace),Y=r.convert(J.type),ae=E(J.internalFormat,ce,Y,J.colorSpace),pe=n.get(T),me=n.get(J);if(me.__renderTarget=T,!pe.__hasExternalTextures){const Re=Math.max(1,T.width>>z),ze=Math.max(1,T.height>>z);ve===s.TEXTURE_3D||ve===s.TEXTURE_2D_ARRAY?t.texImage3D(ve,z,ae,Re,ze,T.depth,0,ce,Y,null):t.texImage2D(ve,z,ae,Re,ze,0,ce,Y,null)}t.bindFramebuffer(s.FRAMEBUFFER,P),Ke(T)?c.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,le,ve,me.__webglTexture,0,Rt(T)):(ve===s.TEXTURE_2D||ve>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&ve<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,le,ve,me.__webglTexture,z),t.bindFramebuffer(s.FRAMEBUFFER,null)}function Fe(P,T,J){if(s.bindRenderbuffer(s.RENDERBUFFER,P),T.depthBuffer){const le=T.depthTexture,ve=le&&le.isDepthTexture?le.type:null,z=x(T.stencilBuffer,ve),ce=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Y=Rt(T);Ke(T)?c.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Y,z,T.width,T.height):J?s.renderbufferStorageMultisample(s.RENDERBUFFER,Y,z,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,z,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ce,s.RENDERBUFFER,P)}else{const le=T.textures;for(let ve=0;ve<le.length;ve++){const z=le[ve],ce=r.convert(z.format,z.colorSpace),Y=r.convert(z.type),ae=E(z.internalFormat,ce,Y,z.colorSpace),pe=Rt(T);J&&Ke(T)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,pe,ae,T.width,T.height):Ke(T)?c.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,pe,ae,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,ae,T.width,T.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Ee(P,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(s.FRAMEBUFFER,P),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const le=n.get(T.depthTexture);le.__renderTarget=T,(!le.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),I(T.depthTexture,0);const ve=le.__webglTexture,z=Rt(T);if(T.depthTexture.format===zr)Ke(T)?c.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,ve,0,z):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,ve,0);else if(T.depthTexture.format===Hr)Ke(T)?c.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,ve,0,z):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,ve,0);else throw new Error("Unknown depthTexture format")}function je(P){const T=n.get(P),J=P.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==P.depthTexture){const le=P.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),le){const ve=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,le.removeEventListener("dispose",ve)};le.addEventListener("dispose",ve),T.__depthDisposeCallback=ve}T.__boundDepthTexture=le}if(P.depthTexture&&!T.__autoAllocateDepthBuffer){if(J)throw new Error("target.depthTexture not supported in Cube render targets");const le=P.texture.mipmaps;le&&le.length>0?Ee(T.__webglFramebuffer[0],P):Ee(T.__webglFramebuffer,P)}else if(J){T.__webglDepthbuffer=[];for(let le=0;le<6;le++)if(t.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[le]),T.__webglDepthbuffer[le]===void 0)T.__webglDepthbuffer[le]=s.createRenderbuffer(),Fe(T.__webglDepthbuffer[le],P,!1);else{const ve=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,z=T.__webglDepthbuffer[le];s.bindRenderbuffer(s.RENDERBUFFER,z),s.framebufferRenderbuffer(s.FRAMEBUFFER,ve,s.RENDERBUFFER,z)}}else{const le=P.texture.mipmaps;if(le&&le.length>0?t.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=s.createRenderbuffer(),Fe(T.__webglDepthbuffer,P,!1);else{const ve=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,z=T.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,z),s.framebufferRenderbuffer(s.FRAMEBUFFER,ve,s.RENDERBUFFER,z)}}t.bindFramebuffer(s.FRAMEBUFFER,null)}function et(P,T,J){const le=n.get(P);T!==void 0&&we(le.__webglFramebuffer,P,P.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),J!==void 0&&je(P)}function L(P){const T=P.texture,J=n.get(P),le=n.get(T);P.addEventListener("dispose",C);const ve=P.textures,z=P.isWebGLCubeRenderTarget===!0,ce=ve.length>1;if(ce||(le.__webglTexture===void 0&&(le.__webglTexture=s.createTexture()),le.__version=T.version,o.memory.textures++),z){J.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(T.mipmaps&&T.mipmaps.length>0){J.__webglFramebuffer[Y]=[];for(let ae=0;ae<T.mipmaps.length;ae++)J.__webglFramebuffer[Y][ae]=s.createFramebuffer()}else J.__webglFramebuffer[Y]=s.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){J.__webglFramebuffer=[];for(let Y=0;Y<T.mipmaps.length;Y++)J.__webglFramebuffer[Y]=s.createFramebuffer()}else J.__webglFramebuffer=s.createFramebuffer();if(ce)for(let Y=0,ae=ve.length;Y<ae;Y++){const pe=n.get(ve[Y]);pe.__webglTexture===void 0&&(pe.__webglTexture=s.createTexture(),o.memory.textures++)}if(P.samples>0&&Ke(P)===!1){J.__webglMultisampledFramebuffer=s.createFramebuffer(),J.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,J.__webglMultisampledFramebuffer);for(let Y=0;Y<ve.length;Y++){const ae=ve[Y];J.__webglColorRenderbuffer[Y]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,J.__webglColorRenderbuffer[Y]);const pe=r.convert(ae.format,ae.colorSpace),me=r.convert(ae.type),Re=E(ae.internalFormat,pe,me,ae.colorSpace,P.isXRRenderTarget===!0),ze=Rt(P);s.renderbufferStorageMultisample(s.RENDERBUFFER,ze,Re,P.width,P.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Y,s.RENDERBUFFER,J.__webglColorRenderbuffer[Y])}s.bindRenderbuffer(s.RENDERBUFFER,null),P.depthBuffer&&(J.__webglDepthRenderbuffer=s.createRenderbuffer(),Fe(J.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(z){t.bindTexture(s.TEXTURE_CUBE_MAP,le.__webglTexture),W(s.TEXTURE_CUBE_MAP,T);for(let Y=0;Y<6;Y++)if(T.mipmaps&&T.mipmaps.length>0)for(let ae=0;ae<T.mipmaps.length;ae++)we(J.__webglFramebuffer[Y][ae],P,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Y,ae);else we(J.__webglFramebuffer[Y],P,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);m(T)&&p(s.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ce){for(let Y=0,ae=ve.length;Y<ae;Y++){const pe=ve[Y],me=n.get(pe);let Re=s.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Re=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(Re,me.__webglTexture),W(Re,pe),we(J.__webglFramebuffer,P,pe,s.COLOR_ATTACHMENT0+Y,Re,0),m(pe)&&p(Re)}t.unbindTexture()}else{let Y=s.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Y=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(Y,le.__webglTexture),W(Y,T),T.mipmaps&&T.mipmaps.length>0)for(let ae=0;ae<T.mipmaps.length;ae++)we(J.__webglFramebuffer[ae],P,T,s.COLOR_ATTACHMENT0,Y,ae);else we(J.__webglFramebuffer,P,T,s.COLOR_ATTACHMENT0,Y,0);m(T)&&p(Y),t.unbindTexture()}P.depthBuffer&&je(P)}function dt(P){const T=P.textures;for(let J=0,le=T.length;J<le;J++){const ve=T[J];if(m(ve)){const z=y(P),ce=n.get(ve).__webglTexture;t.bindTexture(z,ce),p(z),t.unbindTexture()}}}const Ye=[],nt=[];function We(P){if(P.samples>0){if(Ke(P)===!1){const T=P.textures,J=P.width,le=P.height;let ve=s.COLOR_BUFFER_BIT;const z=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ce=n.get(P),Y=T.length>1;if(Y)for(let pe=0;pe<T.length;pe++)t.bindFramebuffer(s.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+pe,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,ce.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+pe,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,ce.__webglMultisampledFramebuffer);const ae=P.texture.mipmaps;ae&&ae.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ce.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ce.__webglFramebuffer);for(let pe=0;pe<T.length;pe++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(ve|=s.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(ve|=s.STENCIL_BUFFER_BIT)),Y){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ce.__webglColorRenderbuffer[pe]);const me=n.get(T[pe]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,me,0)}s.blitFramebuffer(0,0,J,le,0,0,J,le,ve,s.NEAREST),l===!0&&(Ye.length=0,nt.length=0,Ye.push(s.COLOR_ATTACHMENT0+pe),P.depthBuffer&&P.resolveDepthBuffer===!1&&(Ye.push(z),nt.push(z),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,nt)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ye))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Y)for(let pe=0;pe<T.length;pe++){t.bindFramebuffer(s.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+pe,s.RENDERBUFFER,ce.__webglColorRenderbuffer[pe]);const me=n.get(T[pe]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,ce.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+pe,s.TEXTURE_2D,me,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ce.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&l){const T=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[T])}}}function Rt(P){return Math.min(i.maxSamples,P.samples)}function Ke(P){const T=n.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function ct(P){const T=o.render.frame;h.get(P)!==T&&(h.set(P,T),P.update())}function yt(P,T){const J=P.colorSpace,le=P.format,ve=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||J!==mn&&J!==ji&&(Mt.getTransfer(J)===Dt?(le!==Vn||ve!==hi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",J)),T}function Et(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(a.width=P.naturalWidth||P.width,a.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(a.width=P.displayWidth,a.height=P.displayHeight):(a.width=P.width,a.height=P.height),a}this.allocateTextureUnit=X,this.resetTextureUnits=F,this.setTexture2D=I,this.setTexture2DArray=V,this.setTexture3D=te,this.setTextureCube=$,this.rebindTextures=et,this.setupRenderTarget=L,this.updateRenderTargetMipmap=dt,this.updateMultisampleRenderTarget=We,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=we,this.useMultisampledRTT=Ke}function nx(s,e){function t(n,i=ji){let r;const o=Mt.getTransfer(i);if(n===hi)return s.UNSIGNED_BYTE;if(n===cl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===ll)return s.UNSIGNED_SHORT_5_5_5_1;if(n===zu)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Hu)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Bu)return s.BYTE;if(n===ku)return s.SHORT;if(n===Br)return s.UNSIGNED_SHORT;if(n===al)return s.INT;if(n===ms)return s.UNSIGNED_INT;if(n===An)return s.FLOAT;if(n===Pi)return s.HALF_FLOAT;if(n===Vu)return s.ALPHA;if(n===Gu)return s.RGB;if(n===Vn)return s.RGBA;if(n===zr)return s.DEPTH_COMPONENT;if(n===Hr)return s.DEPTH_STENCIL;if(n===hl)return s.RED;if(n===ul)return s.RED_INTEGER;if(n===Wu)return s.RG;if(n===fl)return s.RG_INTEGER;if(n===dl)return s.RGBA_INTEGER;if(n===Go||n===Wo||n===Xo||n===jo)if(o===Dt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Go)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Wo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===jo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Go)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Wo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Xo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===jo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===xc||n===vc||n===Mc||n===yc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===xc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===vc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Mc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===yc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Sc||n===bc||n===Ec)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Sc||n===bc)return o===Dt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ec)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Tc||n===wc||n===Ac||n===Rc||n===Cc||n===Pc||n===Lc||n===Ic||n===Dc||n===Uc||n===Nc||n===Fc||n===Oc||n===Bc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Tc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===wc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ac)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Rc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Cc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Pc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Lc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ic)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Dc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Uc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Nc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Fc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Oc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Bc)return o===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===kc||n===zc||n===Hc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===kc)return o===Dt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===zc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Hc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Vc||n===Gc||n===Wc||n===Xc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Vc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Gc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Wc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Xc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===kr?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}const ix=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class rx{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new lf(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Zi({vertexShader:ix,fragmentShader:sx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new nn(new _s(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ox extends or{constructor(e,t){super();const n=this;let i=null,r=1,o=null,c="local-floor",l=1,a=null,h=null,u=null,f=null,d=null,g=null;const _=typeof XRWebGLBinding<"u",m=new rx,p={},y=t.getContextAttributes();let E=null,x=null;const R=[],b=[],C=new Qe;let v=null;const M=new Sn;M.viewport=new At;const S=new Sn;S.viewport=new At;const A=[M,S],F=new _m;let X=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(k){let se=R[k];return se===void 0&&(se=new Oa,R[k]=se),se.getTargetRaySpace()},this.getControllerGrip=function(k){let se=R[k];return se===void 0&&(se=new Oa,R[k]=se),se.getGripSpace()},this.getHand=function(k){let se=R[k];return se===void 0&&(se=new Oa,R[k]=se),se.getHandSpace()};function I(k){const se=b.indexOf(k.inputSource);if(se===-1)return;const we=R[se];we!==void 0&&(we.update(k.inputSource,k.frame,a||o),we.dispatchEvent({type:k.type,data:k.inputSource}))}function V(){i.removeEventListener("select",I),i.removeEventListener("selectstart",I),i.removeEventListener("selectend",I),i.removeEventListener("squeeze",I),i.removeEventListener("squeezestart",I),i.removeEventListener("squeezeend",I),i.removeEventListener("end",V),i.removeEventListener("inputsourceschange",te);for(let k=0;k<R.length;k++){const se=b[k];se!==null&&(b[k]=null,R[k].disconnect(se))}X=null,q=null,m.reset();for(const k in p)delete p[k];e.setRenderTarget(E),d=null,f=null,u=null,i=null,x=null,Be.stop(),n.isPresenting=!1,e.setPixelRatio(v),e.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(k){r=k,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(k){c=k,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return a||o},this.setReferenceSpace=function(k){a=k},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(i,t)),u},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(k){if(i=k,i!==null){if(E=e.getRenderTarget(),i.addEventListener("select",I),i.addEventListener("selectstart",I),i.addEventListener("selectend",I),i.addEventListener("squeeze",I),i.addEventListener("squeezestart",I),i.addEventListener("squeezeend",I),i.addEventListener("end",V),i.addEventListener("inputsourceschange",te),y.xrCompatible!==!0&&await t.makeXRCompatible(),v=e.getPixelRatio(),e.getSize(C),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let we=null,Fe=null,Ee=null;y.depth&&(Ee=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,we=y.stencil?Hr:zr,Fe=y.stencil?kr:ms);const je={colorFormat:t.RGBA8,depthFormat:Ee,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(je),i.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),x=new gs(f.textureWidth,f.textureHeight,{format:Vn,type:hi,depthTexture:new cf(f.textureWidth,f.textureHeight,Fe,void 0,void 0,void 0,void 0,void 0,void 0,we),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{const we={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,t,we),i.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),x=new gs(d.framebufferWidth,d.framebufferHeight,{format:Vn,type:hi,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),a=null,o=await i.requestReferenceSpace(c),Be.setContext(i),Be.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function te(k){for(let se=0;se<k.removed.length;se++){const we=k.removed[se],Fe=b.indexOf(we);Fe>=0&&(b[Fe]=null,R[Fe].disconnect(we))}for(let se=0;se<k.added.length;se++){const we=k.added[se];let Fe=b.indexOf(we);if(Fe===-1){for(let je=0;je<R.length;je++)if(je>=b.length){b.push(we),Fe=je;break}else if(b[je]===null){b[je]=we,Fe=je;break}if(Fe===-1)break}const Ee=R[Fe];Ee&&Ee.connect(we)}}const $=new N,D=new N;function ee(k,se,we){$.setFromMatrixPosition(se.matrixWorld),D.setFromMatrixPosition(we.matrixWorld);const Fe=$.distanceTo(D),Ee=se.projectionMatrix.elements,je=we.projectionMatrix.elements,et=Ee[14]/(Ee[10]-1),L=Ee[14]/(Ee[10]+1),dt=(Ee[9]+1)/Ee[5],Ye=(Ee[9]-1)/Ee[5],nt=(Ee[8]-1)/Ee[0],We=(je[8]+1)/je[0],Rt=et*nt,Ke=et*We,ct=Fe/(-nt+We),yt=ct*-nt;if(se.matrixWorld.decompose(k.position,k.quaternion,k.scale),k.translateX(yt),k.translateZ(ct),k.matrixWorld.compose(k.position,k.quaternion,k.scale),k.matrixWorldInverse.copy(k.matrixWorld).invert(),Ee[10]===-1)k.projectionMatrix.copy(se.projectionMatrix),k.projectionMatrixInverse.copy(se.projectionMatrixInverse);else{const Et=et+ct,P=L+ct,T=Rt-yt,J=Ke+(Fe-yt),le=dt*L/P*Et,ve=Ye*L/P*Et;k.projectionMatrix.makePerspective(T,J,le,ve,Et,P),k.projectionMatrixInverse.copy(k.projectionMatrix).invert()}}function oe(k,se){se===null?k.matrixWorld.copy(k.matrix):k.matrixWorld.multiplyMatrices(se.matrixWorld,k.matrix),k.matrixWorldInverse.copy(k.matrixWorld).invert()}this.updateCamera=function(k){if(i===null)return;let se=k.near,we=k.far;m.texture!==null&&(m.depthNear>0&&(se=m.depthNear),m.depthFar>0&&(we=m.depthFar)),F.near=S.near=M.near=se,F.far=S.far=M.far=we,(X!==F.near||q!==F.far)&&(i.updateRenderState({depthNear:F.near,depthFar:F.far}),X=F.near,q=F.far),F.layers.mask=k.layers.mask|6,M.layers.mask=F.layers.mask&3,S.layers.mask=F.layers.mask&5;const Fe=k.parent,Ee=F.cameras;oe(F,Fe);for(let je=0;je<Ee.length;je++)oe(Ee[je],Fe);Ee.length===2?ee(F,M,S):F.projectionMatrix.copy(M.projectionMatrix),W(k,F,Fe)};function W(k,se,we){we===null?k.matrix.copy(se.matrixWorld):(k.matrix.copy(we.matrixWorld),k.matrix.invert(),k.matrix.multiply(se.matrixWorld)),k.matrix.decompose(k.position,k.quaternion,k.scale),k.updateMatrixWorld(!0),k.projectionMatrix.copy(se.projectionMatrix),k.projectionMatrixInverse.copy(se.projectionMatrixInverse),k.isPerspectiveCamera&&(k.fov=er*2*Math.atan(1/k.projectionMatrix.elements[5]),k.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(k){l=k,f!==null&&(f.fixedFoveation=k),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=k)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(F)},this.getCameraTexture=function(k){return p[k]};let ie=null;function De(k,se){if(h=se.getViewerPose(a||o),g=se,h!==null){const we=h.views;d!==null&&(e.setRenderTargetFramebuffer(x,d.framebuffer),e.setRenderTarget(x));let Fe=!1;we.length!==F.cameras.length&&(F.cameras.length=0,Fe=!0);for(let L=0;L<we.length;L++){const dt=we[L];let Ye=null;if(d!==null)Ye=d.getViewport(dt);else{const We=u.getViewSubImage(f,dt);Ye=We.viewport,L===0&&(e.setRenderTargetTextures(x,We.colorTexture,We.depthStencilTexture),e.setRenderTarget(x))}let nt=A[L];nt===void 0&&(nt=new Sn,nt.layers.enable(L),nt.viewport=new At,A[L]=nt),nt.matrix.fromArray(dt.transform.matrix),nt.matrix.decompose(nt.position,nt.quaternion,nt.scale),nt.projectionMatrix.fromArray(dt.projectionMatrix),nt.projectionMatrixInverse.copy(nt.projectionMatrix).invert(),nt.viewport.set(Ye.x,Ye.y,Ye.width,Ye.height),L===0&&(F.matrix.copy(nt.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),Fe===!0&&F.cameras.push(nt)}const Ee=i.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&_){u=n.getBinding();const L=u.getDepthInformation(we[0]);L&&L.isValid&&L.texture&&m.init(L,i.renderState)}if(Ee&&Ee.includes("camera-access")&&_){e.state.unbindTexture(),u=n.getBinding();for(let L=0;L<we.length;L++){const dt=we[L].camera;if(dt){let Ye=p[dt];Ye||(Ye=new lf,p[dt]=Ye);const nt=u.getCameraImage(dt);Ye.sourceTexture=nt}}}}for(let we=0;we<R.length;we++){const Fe=b[we],Ee=R[we];Fe!==null&&Ee!==void 0&&Ee.update(Fe,se,a||o)}ie&&ie(k,se),se.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:se}),g=null}const Be=new mf;Be.setAnimationLoop(De),this.setAnimationLoop=function(k){ie=k},this.dispose=function(){}}}const ss=new Wn,ax=new ft;function cx(s,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,$u(s)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,y,E,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,x)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&c(m,p)):p.isPointsMaterial?l(m,p,y,E):p.isSpriteMaterial?a(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Rn&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Rn&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const y=e.get(p),E=y.envMap,x=y.envMapRotation;E&&(m.envMap.value=E,ss.copy(x),ss.x*=-1,ss.y*=-1,ss.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(ss.y*=-1,ss.z*=-1),m.envMapRotation.value.setFromMatrix4(ax.makeRotationFromEuler(ss)),m.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function c(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,y,E){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=E*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Rn&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const y=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function lx(s,e,t,n){let i={},r={},o=[];const c=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,E){const x=E.program;n.uniformBlockBinding(y,x)}function a(y,E){let x=i[y.id];x===void 0&&(g(y),x=h(y),i[y.id]=x,y.addEventListener("dispose",m));const R=E.program;n.updateUBOMapping(y,R);const b=e.render.frame;r[y.id]!==b&&(f(y),r[y.id]=b)}function h(y){const E=u();y.__bindingPointIndex=E;const x=s.createBuffer(),R=y.__size,b=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,R,b),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,E,x),x}function u(){for(let y=0;y<c;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(y){const E=i[y.id],x=y.uniforms,R=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,E);for(let b=0,C=x.length;b<C;b++){const v=Array.isArray(x[b])?x[b]:[x[b]];for(let M=0,S=v.length;M<S;M++){const A=v[M];if(d(A,b,M,R)===!0){const F=A.__offset,X=Array.isArray(A.value)?A.value:[A.value];let q=0;for(let I=0;I<X.length;I++){const V=X[I],te=_(V);typeof V=="number"||typeof V=="boolean"?(A.__data[0]=V,s.bufferSubData(s.UNIFORM_BUFFER,F+q,A.__data)):V.isMatrix3?(A.__data[0]=V.elements[0],A.__data[1]=V.elements[1],A.__data[2]=V.elements[2],A.__data[3]=0,A.__data[4]=V.elements[3],A.__data[5]=V.elements[4],A.__data[6]=V.elements[5],A.__data[7]=0,A.__data[8]=V.elements[6],A.__data[9]=V.elements[7],A.__data[10]=V.elements[8],A.__data[11]=0):(V.toArray(A.__data,q),q+=te.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,F,A.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function d(y,E,x,R){const b=y.value,C=E+"_"+x;if(R[C]===void 0)return typeof b=="number"||typeof b=="boolean"?R[C]=b:R[C]=b.clone(),!0;{const v=R[C];if(typeof b=="number"||typeof b=="boolean"){if(v!==b)return R[C]=b,!0}else if(v.equals(b)===!1)return v.copy(b),!0}return!1}function g(y){const E=y.uniforms;let x=0;const R=16;for(let C=0,v=E.length;C<v;C++){const M=Array.isArray(E[C])?E[C]:[E[C]];for(let S=0,A=M.length;S<A;S++){const F=M[S],X=Array.isArray(F.value)?F.value:[F.value];for(let q=0,I=X.length;q<I;q++){const V=X[q],te=_(V),$=x%R,D=$%te.boundary,ee=$+D;x+=D,ee!==0&&R-ee<te.storage&&(x+=R-ee),F.__data=new Float32Array(te.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=x,x+=te.storage}}}const b=x%R;return b>0&&(x+=R-b),y.__size=x,y.__cache={},this}function _(y){const E={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(E.boundary=4,E.storage=4):y.isVector2?(E.boundary=8,E.storage=8):y.isVector3||y.isColor?(E.boundary=16,E.storage=12):y.isVector4?(E.boundary=16,E.storage=16):y.isMatrix3?(E.boundary=48,E.storage=48):y.isMatrix4?(E.boundary=64,E.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),E}function m(y){const E=y.target;E.removeEventListener("dispose",m);const x=o.indexOf(E.__bindingPointIndex);o.splice(x,1),s.deleteBuffer(i[E.id]),delete i[E.id],delete r[E.id]}function p(){for(const y in i)s.deleteBuffer(i[y]);o=[],i={},r={}}return{bind:l,update:a,dispose:p}}class hx{constructor(e={}){const{canvas:t=up(),context:n=null,depth:i=!0,stencil:r=!1,alpha:o=!1,antialias:c=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:a=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,p=null;const y=[],E=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ki,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const x=this;let R=!1;this._outputColorSpace=Wt;let b=0,C=0,v=null,M=-1,S=null;const A=new At,F=new At;let X=null;const q=new st(0);let I=0,V=t.width,te=t.height,$=1,D=null,ee=null;const oe=new At(0,0,V,te),W=new At(0,0,V,te);let ie=!1;const De=new yl;let Be=!1,k=!1;const se=new ft,we=new N,Fe=new At,Ee={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let je=!1;function et(){return v===null?$:1}let L=n;function dt(w,B){return t.getContext(w,B)}try{const w={alpha:!0,depth:i,stencil:r,antialias:c,premultipliedAlpha:l,preserveDrawingBuffer:a,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${rl}`),t.addEventListener("webglcontextlost",Te,!1),t.addEventListener("webglcontextrestored",Xe,!1),t.addEventListener("webglcontextcreationerror",fe,!1),L===null){const B="webgl2";if(L=dt(B,w),L===null)throw dt(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let Ye,nt,We,Rt,Ke,ct,yt,Et,P,T,J,le,ve,z,ce,Y,ae,pe,me,Re,ze,Ce,ge,qe;function O(){Ye=new M1(L),Ye.init(),Ce=new nx(L,Ye),nt=new d1(L,Ye,e,Ce),We=new ex(L,Ye),nt.reversedDepthBuffer&&f&&We.buffers.depth.setReversed(!0),Rt=new b1(L),Ke=new H_,ct=new tx(L,Ye,We,Ke,nt,Ce,Rt),yt=new m1(x),Et=new v1(x),P=new Cm(L),ge=new u1(L,P),T=new y1(L,P,Rt,ge),J=new T1(L,T,P,Rt),me=new E1(L,nt,ct),Y=new p1(Ke),le=new z_(x,yt,Et,Ye,nt,ge,Y),ve=new cx(x,Ke),z=new G_,ce=new K_(Ye),pe=new h1(x,yt,Et,We,J,d,l),ae=new J_(x,J,nt),qe=new lx(L,Rt,nt,We),Re=new f1(L,Ye,Rt),ze=new S1(L,Ye,Rt),Rt.programs=le.programs,x.capabilities=nt,x.extensions=Ye,x.properties=Ke,x.renderLists=z,x.shadowMap=ae,x.state=We,x.info=Rt}O();const _e=new ox(x,L);this.xr=_e,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const w=Ye.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=Ye.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return $},this.setPixelRatio=function(w){w!==void 0&&($=w,this.setSize(V,te,!1))},this.getSize=function(w){return w.set(V,te)},this.setSize=function(w,B,j=!0){if(_e.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}V=w,te=B,t.width=Math.floor(w*$),t.height=Math.floor(B*$),j===!0&&(t.style.width=w+"px",t.style.height=B+"px"),this.setViewport(0,0,w,B)},this.getDrawingBufferSize=function(w){return w.set(V*$,te*$).floor()},this.setDrawingBufferSize=function(w,B,j){V=w,te=B,$=j,t.width=Math.floor(w*j),t.height=Math.floor(B*j),this.setViewport(0,0,w,B)},this.getCurrentViewport=function(w){return w.copy(A)},this.getViewport=function(w){return w.copy(oe)},this.setViewport=function(w,B,j,K){w.isVector4?oe.set(w.x,w.y,w.z,w.w):oe.set(w,B,j,K),We.viewport(A.copy(oe).multiplyScalar($).round())},this.getScissor=function(w){return w.copy(W)},this.setScissor=function(w,B,j,K){w.isVector4?W.set(w.x,w.y,w.z,w.w):W.set(w,B,j,K),We.scissor(F.copy(W).multiplyScalar($).round())},this.getScissorTest=function(){return ie},this.setScissorTest=function(w){We.setScissorTest(ie=w)},this.setOpaqueSort=function(w){D=w},this.setTransparentSort=function(w){ee=w},this.getClearColor=function(w){return w.copy(pe.getClearColor())},this.setClearColor=function(){pe.setClearColor(...arguments)},this.getClearAlpha=function(){return pe.getClearAlpha()},this.setClearAlpha=function(){pe.setClearAlpha(...arguments)},this.clear=function(w=!0,B=!0,j=!0){let K=0;if(w){let H=!1;if(v!==null){const re=v.texture.format;H=re===dl||re===fl||re===ul}if(H){const re=v.texture.type,Me=re===hi||re===ms||re===Br||re===kr||re===cl||re===ll,Pe=pe.getClearColor(),Ie=pe.getClearAlpha(),Ze=Pe.r,$e=Pe.g,He=Pe.b;Me?(g[0]=Ze,g[1]=$e,g[2]=He,g[3]=Ie,L.clearBufferuiv(L.COLOR,0,g)):(_[0]=Ze,_[1]=$e,_[2]=He,_[3]=Ie,L.clearBufferiv(L.COLOR,0,_))}else K|=L.COLOR_BUFFER_BIT}B&&(K|=L.DEPTH_BUFFER_BIT),j&&(K|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(K)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Te,!1),t.removeEventListener("webglcontextrestored",Xe,!1),t.removeEventListener("webglcontextcreationerror",fe,!1),pe.dispose(),z.dispose(),ce.dispose(),Ke.dispose(),yt.dispose(),Et.dispose(),J.dispose(),ge.dispose(),qe.dispose(),le.dispose(),_e.dispose(),_e.removeEventListener("sessionstart",ue),_e.removeEventListener("sessionend",Le),xe.stop()};function Te(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),R=!0}function Xe(){console.log("THREE.WebGLRenderer: Context Restored."),R=!1;const w=Rt.autoReset,B=ae.enabled,j=ae.autoUpdate,K=ae.needsUpdate,H=ae.type;O(),Rt.autoReset=w,ae.enabled=B,ae.autoUpdate=j,ae.needsUpdate=K,ae.type=H}function fe(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function he(w){const B=w.target;B.removeEventListener("dispose",he),Ve(B)}function Ve(w){U(w),Ke.remove(w)}function U(w){const B=Ke.get(w).programs;B!==void 0&&(B.forEach(function(j){le.releaseProgram(j)}),w.isShaderMaterial&&le.releaseShaderCache(w))}this.renderBufferDirect=function(w,B,j,K,H,re){B===null&&(B=Ee);const Me=H.isMesh&&H.matrixWorld.determinant()<0,Pe=lt(w,B,j,K,H);We.setMaterial(K,Me);let Ie=j.index,Ze=1;if(K.wireframe===!0){if(Ie=T.getWireframeAttribute(j),Ie===void 0)return;Ze=2}const $e=j.drawRange,He=j.attributes.position;let ut=$e.start*Ze,vt=($e.start+$e.count)*Ze;re!==null&&(ut=Math.max(ut,re.start*Ze),vt=Math.min(vt,(re.start+re.count)*Ze)),Ie!==null?(ut=Math.max(ut,0),vt=Math.min(vt,Ie.count)):He!=null&&(ut=Math.max(ut,0),vt=Math.min(vt,He.count));const Bt=vt-ut;if(Bt<0||Bt===1/0)return;ge.setup(H,K,Pe,j,Ie);let kt,Ut=Re;if(Ie!==null&&(kt=P.get(Ie),Ut=ze,Ut.setIndex(kt)),H.isMesh)K.wireframe===!0?(We.setLineWidth(K.wireframeLinewidth*et()),Ut.setMode(L.LINES)):Ut.setMode(L.TRIANGLES);else if(H.isLine){let it=K.linewidth;it===void 0&&(it=1),We.setLineWidth(it*et()),H.isLineSegments?Ut.setMode(L.LINES):H.isLineLoop?Ut.setMode(L.LINE_LOOP):Ut.setMode(L.LINE_STRIP)}else H.isPoints?Ut.setMode(L.POINTS):H.isSprite&&Ut.setMode(L.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)Xr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Ut.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(Ye.get("WEBGL_multi_draw"))Ut.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const it=H._multiDrawStarts,Ht=H._multiDrawCounts,Tt=H._multiDrawCount,Cn=Ie?P.get(Ie).bytesPerElement:1,vs=Ke.get(K).currentProgram.getUniforms();for(let Pn=0;Pn<Tt;Pn++)vs.setValue(L,"_gl_DrawID",Pn),Ut.render(it[Pn]/Cn,Ht[Pn])}else if(H.isInstancedMesh)Ut.renderInstances(ut,Bt,H.count);else if(j.isInstancedBufferGeometry){const it=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,Ht=Math.min(j.instanceCount,it);Ut.renderInstances(ut,Bt,Ht)}else Ut.render(ut,Bt)};function Z(w,B,j){w.transparent===!0&&w.side===kn&&w.forceSinglePass===!1?(w.side=Rn,w.needsUpdate=!0,ke(w,B,j),w.side=Ni,w.needsUpdate=!0,ke(w,B,j),w.side=kn):ke(w,B,j)}this.compile=function(w,B,j=null){j===null&&(j=w),p=ce.get(j),p.init(B),E.push(p),j.traverseVisible(function(H){H.isLight&&H.layers.test(B.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),w!==j&&w.traverseVisible(function(H){H.isLight&&H.layers.test(B.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),p.setupLights();const K=new Set;return w.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const re=H.material;if(re)if(Array.isArray(re))for(let Me=0;Me<re.length;Me++){const Pe=re[Me];Z(Pe,j,H),K.add(Pe)}else Z(re,j,H),K.add(re)}),p=E.pop(),K},this.compileAsync=function(w,B,j=null){const K=this.compile(w,B,j);return new Promise(H=>{function re(){if(K.forEach(function(Me){Ke.get(Me).currentProgram.isReady()&&K.delete(Me)}),K.size===0){H(w);return}setTimeout(re,10)}Ye.get("KHR_parallel_shader_compile")!==null?re():setTimeout(re,10)})};let G=null;function ne(w){G&&G(w)}function ue(){xe.stop()}function Le(){xe.start()}const xe=new mf;xe.setAnimationLoop(ne),typeof self<"u"&&xe.setContext(self),this.setAnimationLoop=function(w){G=w,_e.setAnimationLoop(w),w===null?xe.stop():xe.start()},_e.addEventListener("sessionstart",ue),_e.addEventListener("sessionend",Le),this.render=function(w,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),_e.enabled===!0&&_e.isPresenting===!0&&(_e.cameraAutoUpdate===!0&&_e.updateCamera(B),B=_e.getCamera()),w.isScene===!0&&w.onBeforeRender(x,w,B,v),p=ce.get(w,E.length),p.init(B),E.push(p),se.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),De.setFromProjectionMatrix(se,ai,B.reversedDepth),k=this.localClippingEnabled,Be=Y.init(this.clippingPlanes,k),m=z.get(w,y.length),m.init(),y.push(m),_e.enabled===!0&&_e.isPresenting===!0){const re=x.xr.getDepthSensingMesh();re!==null&&de(re,B,-1/0,x.sortObjects)}de(w,B,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(D,ee),je=_e.enabled===!1||_e.isPresenting===!1||_e.hasDepthSensing()===!1,je&&pe.addToRenderList(m,w),this.info.render.frame++,Be===!0&&Y.beginShadows();const j=p.state.shadowsArray;ae.render(j,w,B),Be===!0&&Y.endShadows(),this.info.autoReset===!0&&this.info.reset();const K=m.opaque,H=m.transmissive;if(p.setupLights(),B.isArrayCamera){const re=B.cameras;if(H.length>0)for(let Me=0,Pe=re.length;Me<Pe;Me++){const Ie=re[Me];ye(K,H,w,Ie)}je&&pe.render(w);for(let Me=0,Pe=re.length;Me<Pe;Me++){const Ie=re[Me];be(m,w,Ie,Ie.viewport)}}else H.length>0&&ye(K,H,w,B),je&&pe.render(w),be(m,w,B);v!==null&&C===0&&(ct.updateMultisampleRenderTarget(v),ct.updateRenderTargetMipmap(v)),w.isScene===!0&&w.onAfterRender(x,w,B),ge.resetDefaultState(),M=-1,S=null,E.pop(),E.length>0?(p=E[E.length-1],Be===!0&&Y.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?m=y[y.length-1]:m=null};function de(w,B,j,K){if(w.visible===!1)return;if(w.layers.test(B.layers)){if(w.isGroup)j=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(B);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||De.intersectsSprite(w)){K&&Fe.setFromMatrixPosition(w.matrixWorld).applyMatrix4(se);const Me=J.update(w),Pe=w.material;Pe.visible&&m.push(w,Me,Pe,j,Fe.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||De.intersectsObject(w))){const Me=J.update(w),Pe=w.material;if(K&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Fe.copy(w.boundingSphere.center)):(Me.boundingSphere===null&&Me.computeBoundingSphere(),Fe.copy(Me.boundingSphere.center)),Fe.applyMatrix4(w.matrixWorld).applyMatrix4(se)),Array.isArray(Pe)){const Ie=Me.groups;for(let Ze=0,$e=Ie.length;Ze<$e;Ze++){const He=Ie[Ze],ut=Pe[He.materialIndex];ut&&ut.visible&&m.push(w,Me,ut,j,Fe.z,He)}}else Pe.visible&&m.push(w,Me,Pe,j,Fe.z,null)}}const re=w.children;for(let Me=0,Pe=re.length;Me<Pe;Me++)de(re[Me],B,j,K)}function be(w,B,j,K){const H=w.opaque,re=w.transmissive,Me=w.transparent;p.setupLightsView(j),Be===!0&&Y.setGlobalState(x.clippingPlanes,j),K&&We.viewport(A.copy(K)),H.length>0&&Se(H,B,j),re.length>0&&Se(re,B,j),Me.length>0&&Se(Me,B,j),We.buffers.depth.setTest(!0),We.buffers.depth.setMask(!0),We.buffers.color.setMask(!0),We.setPolygonOffset(!1)}function ye(w,B,j,K){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[K.id]===void 0&&(p.state.transmissionRenderTarget[K.id]=new gs(1,1,{generateMipmaps:!0,type:Ye.has("EXT_color_buffer_half_float")||Ye.has("EXT_color_buffer_float")?Pi:hi,minFilter:Hn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Mt.workingColorSpace}));const re=p.state.transmissionRenderTarget[K.id],Me=K.viewport||A;re.setSize(Me.z*x.transmissionResolutionScale,Me.w*x.transmissionResolutionScale);const Pe=x.getRenderTarget(),Ie=x.getActiveCubeFace(),Ze=x.getActiveMipmapLevel();x.setRenderTarget(re),x.getClearColor(q),I=x.getClearAlpha(),I<1&&x.setClearColor(16777215,.5),x.clear(),je&&pe.render(j);const $e=x.toneMapping;x.toneMapping=Ki;const He=K.viewport;if(K.viewport!==void 0&&(K.viewport=void 0),p.setupLightsView(K),Be===!0&&Y.setGlobalState(x.clippingPlanes,K),Se(w,j,K),ct.updateMultisampleRenderTarget(re),ct.updateRenderTargetMipmap(re),Ye.has("WEBGL_multisampled_render_to_texture")===!1){let ut=!1;for(let vt=0,Bt=B.length;vt<Bt;vt++){const kt=B[vt],Ut=kt.object,it=kt.geometry,Ht=kt.material,Tt=kt.group;if(Ht.side===kn&&Ut.layers.test(K.layers)){const Cn=Ht.side;Ht.side=Rn,Ht.needsUpdate=!0,Ae(Ut,j,K,it,Ht,Tt),Ht.side=Cn,Ht.needsUpdate=!0,ut=!0}}ut===!0&&(ct.updateMultisampleRenderTarget(re),ct.updateRenderTargetMipmap(re))}x.setRenderTarget(Pe,Ie,Ze),x.setClearColor(q,I),He!==void 0&&(K.viewport=He),x.toneMapping=$e}function Se(w,B,j){const K=B.isScene===!0?B.overrideMaterial:null;for(let H=0,re=w.length;H<re;H++){const Me=w[H],Pe=Me.object,Ie=Me.geometry,Ze=Me.group;let $e=Me.material;$e.allowOverride===!0&&K!==null&&($e=K),Pe.layers.test(j.layers)&&Ae(Pe,B,j,Ie,$e,Ze)}}function Ae(w,B,j,K,H,re){w.onBeforeRender(x,B,j,K,H,re),w.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),H.onBeforeRender(x,B,j,K,w,re),H.transparent===!0&&H.side===kn&&H.forceSinglePass===!1?(H.side=Rn,H.needsUpdate=!0,x.renderBufferDirect(j,B,K,H,w,re),H.side=Ni,H.needsUpdate=!0,x.renderBufferDirect(j,B,K,H,w,re),H.side=kn):x.renderBufferDirect(j,B,K,H,w,re),w.onAfterRender(x,B,j,K,H,re)}function ke(w,B,j){B.isScene!==!0&&(B=Ee);const K=Ke.get(w),H=p.state.lights,re=p.state.shadowsArray,Me=H.state.version,Pe=le.getParameters(w,H.state,re,B,j),Ie=le.getProgramCacheKey(Pe);let Ze=K.programs;K.environment=w.isMeshStandardMaterial?B.environment:null,K.fog=B.fog,K.envMap=(w.isMeshStandardMaterial?Et:yt).get(w.envMap||K.environment),K.envMapRotation=K.environment!==null&&w.envMap===null?B.environmentRotation:w.envMapRotation,Ze===void 0&&(w.addEventListener("dispose",he),Ze=new Map,K.programs=Ze);let $e=Ze.get(Ie);if($e!==void 0){if(K.currentProgram===$e&&K.lightsStateVersion===Me)return Ue(w,Pe),$e}else Pe.uniforms=le.getUniforms(w),w.onBeforeCompile(Pe,x),$e=le.acquireProgram(Pe,Ie),Ze.set(Ie,$e),K.uniforms=Pe.uniforms;const He=K.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(He.clippingPlanes=Y.uniform),Ue(w,Pe),K.needsLights=rt(w),K.lightsStateVersion=Me,K.needsLights&&(He.ambientLightColor.value=H.state.ambient,He.lightProbe.value=H.state.probe,He.directionalLights.value=H.state.directional,He.directionalLightShadows.value=H.state.directionalShadow,He.spotLights.value=H.state.spot,He.spotLightShadows.value=H.state.spotShadow,He.rectAreaLights.value=H.state.rectArea,He.ltc_1.value=H.state.rectAreaLTC1,He.ltc_2.value=H.state.rectAreaLTC2,He.pointLights.value=H.state.point,He.pointLightShadows.value=H.state.pointShadow,He.hemisphereLights.value=H.state.hemi,He.directionalShadowMap.value=H.state.directionalShadowMap,He.directionalShadowMatrix.value=H.state.directionalShadowMatrix,He.spotShadowMap.value=H.state.spotShadowMap,He.spotLightMatrix.value=H.state.spotLightMatrix,He.spotLightMap.value=H.state.spotLightMap,He.pointShadowMap.value=H.state.pointShadowMap,He.pointShadowMatrix.value=H.state.pointShadowMatrix),K.currentProgram=$e,K.uniformsList=null,$e}function Ne(w){if(w.uniformsList===null){const B=w.currentProgram.getUniforms();w.uniformsList=qo.seqWithValue(B.seq,w.uniforms)}return w.uniformsList}function Ue(w,B){const j=Ke.get(w);j.outputColorSpace=B.outputColorSpace,j.batching=B.batching,j.batchingColor=B.batchingColor,j.instancing=B.instancing,j.instancingColor=B.instancingColor,j.instancingMorph=B.instancingMorph,j.skinning=B.skinning,j.morphTargets=B.morphTargets,j.morphNormals=B.morphNormals,j.morphColors=B.morphColors,j.morphTargetsCount=B.morphTargetsCount,j.numClippingPlanes=B.numClippingPlanes,j.numIntersection=B.numClipIntersection,j.vertexAlphas=B.vertexAlphas,j.vertexTangents=B.vertexTangents,j.toneMapping=B.toneMapping}function lt(w,B,j,K,H){B.isScene!==!0&&(B=Ee),ct.resetTextureUnits();const re=B.fog,Me=K.isMeshStandardMaterial?B.environment:null,Pe=v===null?x.outputColorSpace:v.isXRRenderTarget===!0?v.texture.colorSpace:mn,Ie=(K.isMeshStandardMaterial?Et:yt).get(K.envMap||Me),Ze=K.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,$e=!!j.attributes.tangent&&(!!K.normalMap||K.anisotropy>0),He=!!j.morphAttributes.position,ut=!!j.morphAttributes.normal,vt=!!j.morphAttributes.color;let Bt=Ki;K.toneMapped&&(v===null||v.isXRRenderTarget===!0)&&(Bt=x.toneMapping);const kt=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,Ut=kt!==void 0?kt.length:0,it=Ke.get(K),Ht=p.state.lights;if(Be===!0&&(k===!0||w!==S)){const _n=w===S&&K.id===M;Y.setState(K,w,_n)}let Tt=!1;K.version===it.__version?(it.needsLights&&it.lightsStateVersion!==Ht.state.version||it.outputColorSpace!==Pe||H.isBatchedMesh&&it.batching===!1||!H.isBatchedMesh&&it.batching===!0||H.isBatchedMesh&&it.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&it.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&it.instancing===!1||!H.isInstancedMesh&&it.instancing===!0||H.isSkinnedMesh&&it.skinning===!1||!H.isSkinnedMesh&&it.skinning===!0||H.isInstancedMesh&&it.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&it.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&it.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&it.instancingMorph===!1&&H.morphTexture!==null||it.envMap!==Ie||K.fog===!0&&it.fog!==re||it.numClippingPlanes!==void 0&&(it.numClippingPlanes!==Y.numPlanes||it.numIntersection!==Y.numIntersection)||it.vertexAlphas!==Ze||it.vertexTangents!==$e||it.morphTargets!==He||it.morphNormals!==ut||it.morphColors!==vt||it.toneMapping!==Bt||it.morphTargetsCount!==Ut)&&(Tt=!0):(Tt=!0,it.__version=K.version);let Cn=it.currentProgram;Tt===!0&&(Cn=ke(K,B,H));let vs=!1,Pn=!1,ur=!1;const Vt=Cn.getUniforms(),Dn=it.uniforms;if(We.useProgram(Cn.program)&&(vs=!0,Pn=!0,ur=!0),K.id!==M&&(M=K.id,Pn=!0),vs||S!==w){We.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),Vt.setValue(L,"projectionMatrix",w.projectionMatrix),Vt.setValue(L,"viewMatrix",w.matrixWorldInverse);const En=Vt.map.cameraPosition;En!==void 0&&En.setValue(L,we.setFromMatrixPosition(w.matrixWorld)),nt.logarithmicDepthBuffer&&Vt.setValue(L,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(K.isMeshPhongMaterial||K.isMeshToonMaterial||K.isMeshLambertMaterial||K.isMeshBasicMaterial||K.isMeshStandardMaterial||K.isShaderMaterial)&&Vt.setValue(L,"isOrthographic",w.isOrthographicCamera===!0),S!==w&&(S=w,Pn=!0,ur=!0)}if(H.isSkinnedMesh){Vt.setOptional(L,H,"bindMatrix"),Vt.setOptional(L,H,"bindMatrixInverse");const _n=H.skeleton;_n&&(_n.boneTexture===null&&_n.computeBoneTexture(),Vt.setValue(L,"boneTexture",_n.boneTexture,ct))}H.isBatchedMesh&&(Vt.setOptional(L,H,"batchingTexture"),Vt.setValue(L,"batchingTexture",H._matricesTexture,ct),Vt.setOptional(L,H,"batchingIdTexture"),Vt.setValue(L,"batchingIdTexture",H._indirectTexture,ct),Vt.setOptional(L,H,"batchingColorTexture"),H._colorsTexture!==null&&Vt.setValue(L,"batchingColorTexture",H._colorsTexture,ct));const Un=j.morphAttributes;if((Un.position!==void 0||Un.normal!==void 0||Un.color!==void 0)&&me.update(H,j,Cn),(Pn||it.receiveShadow!==H.receiveShadow)&&(it.receiveShadow=H.receiveShadow,Vt.setValue(L,"receiveShadow",H.receiveShadow)),K.isMeshGouraudMaterial&&K.envMap!==null&&(Dn.envMap.value=Ie,Dn.flipEnvMap.value=Ie.isCubeTexture&&Ie.isRenderTargetTexture===!1?-1:1),K.isMeshStandardMaterial&&K.envMap===null&&B.environment!==null&&(Dn.envMapIntensity.value=B.environmentIntensity),Pn&&(Vt.setValue(L,"toneMappingExposure",x.toneMappingExposure),it.needsLights&&_t(Dn,ur),re&&K.fog===!0&&ve.refreshFogUniforms(Dn,re),ve.refreshMaterialUniforms(Dn,K,$,te,p.state.transmissionRenderTarget[w.id]),qo.upload(L,Ne(it),Dn,ct)),K.isShaderMaterial&&K.uniformsNeedUpdate===!0&&(qo.upload(L,Ne(it),Dn,ct),K.uniformsNeedUpdate=!1),K.isSpriteMaterial&&Vt.setValue(L,"center",H.center),Vt.setValue(L,"modelViewMatrix",H.modelViewMatrix),Vt.setValue(L,"normalMatrix",H.normalMatrix),Vt.setValue(L,"modelMatrix",H.matrixWorld),K.isShaderMaterial||K.isRawShaderMaterial){const _n=K.uniformsGroups;for(let En=0,ma=_n.length;En<ma;En++){const Ji=_n[En];qe.update(Ji,Cn),qe.bind(Ji,Cn)}}return Cn}function _t(w,B){w.ambientLightColor.needsUpdate=B,w.lightProbe.needsUpdate=B,w.directionalLights.needsUpdate=B,w.directionalLightShadows.needsUpdate=B,w.pointLights.needsUpdate=B,w.pointLightShadows.needsUpdate=B,w.spotLights.needsUpdate=B,w.spotLightShadows.needsUpdate=B,w.rectAreaLights.needsUpdate=B,w.hemisphereLights.needsUpdate=B}function rt(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return v},this.setRenderTargetTextures=function(w,B,j){const K=Ke.get(w);K.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,K.__autoAllocateDepthBuffer===!1&&(K.__useRenderToTexture=!1),Ke.get(w.texture).__webglTexture=B,Ke.get(w.depthTexture).__webglTexture=K.__autoAllocateDepthBuffer?void 0:j,K.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,B){const j=Ke.get(w);j.__webglFramebuffer=B,j.__useDefaultFramebuffer=B===void 0};const at=L.createFramebuffer();this.setRenderTarget=function(w,B=0,j=0){v=w,b=B,C=j;let K=!0,H=null,re=!1,Me=!1;if(w){const Ie=Ke.get(w);if(Ie.__useDefaultFramebuffer!==void 0)We.bindFramebuffer(L.FRAMEBUFFER,null),K=!1;else if(Ie.__webglFramebuffer===void 0)ct.setupRenderTarget(w);else if(Ie.__hasExternalTextures)ct.rebindTextures(w,Ke.get(w.texture).__webglTexture,Ke.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const He=w.depthTexture;if(Ie.__boundDepthTexture!==He){if(He!==null&&Ke.has(He)&&(w.width!==He.image.width||w.height!==He.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");ct.setupDepthRenderbuffer(w)}}const Ze=w.texture;(Ze.isData3DTexture||Ze.isDataArrayTexture||Ze.isCompressedArrayTexture)&&(Me=!0);const $e=Ke.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray($e[B])?H=$e[B][j]:H=$e[B],re=!0):w.samples>0&&ct.useMultisampledRTT(w)===!1?H=Ke.get(w).__webglMultisampledFramebuffer:Array.isArray($e)?H=$e[j]:H=$e,A.copy(w.viewport),F.copy(w.scissor),X=w.scissorTest}else A.copy(oe).multiplyScalar($).floor(),F.copy(W).multiplyScalar($).floor(),X=ie;if(j!==0&&(H=at),We.bindFramebuffer(L.FRAMEBUFFER,H)&&K&&We.drawBuffers(w,H),We.viewport(A),We.scissor(F),We.setScissorTest(X),re){const Ie=Ke.get(w.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+B,Ie.__webglTexture,j)}else if(Me){const Ie=B;for(let Ze=0;Ze<w.textures.length;Ze++){const $e=Ke.get(w.textures[Ze]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+Ze,$e.__webglTexture,j,Ie)}}else if(w!==null&&j!==0){const Ie=Ke.get(w.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Ie.__webglTexture,j)}M=-1},this.readRenderTargetPixels=function(w,B,j,K,H,re,Me,Pe=0){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ie=Ke.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Me!==void 0&&(Ie=Ie[Me]),Ie){We.bindFramebuffer(L.FRAMEBUFFER,Ie);try{const Ze=w.textures[Pe],$e=Ze.format,He=Ze.type;if(!nt.textureFormatReadable($e)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!nt.textureTypeReadable(He)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=w.width-K&&j>=0&&j<=w.height-H&&(w.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+Pe),L.readPixels(B,j,K,H,Ce.convert($e),Ce.convert(He),re))}finally{const Ze=v!==null?Ke.get(v).__webglFramebuffer:null;We.bindFramebuffer(L.FRAMEBUFFER,Ze)}}},this.readRenderTargetPixelsAsync=async function(w,B,j,K,H,re,Me,Pe=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ie=Ke.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Me!==void 0&&(Ie=Ie[Me]),Ie)if(B>=0&&B<=w.width-K&&j>=0&&j<=w.height-H){We.bindFramebuffer(L.FRAMEBUFFER,Ie);const Ze=w.textures[Pe],$e=Ze.format,He=Ze.type;if(!nt.textureFormatReadable($e))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!nt.textureTypeReadable(He))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const ut=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,ut),L.bufferData(L.PIXEL_PACK_BUFFER,re.byteLength,L.STREAM_READ),w.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+Pe),L.readPixels(B,j,K,H,Ce.convert($e),Ce.convert(He),0);const vt=v!==null?Ke.get(v).__webglFramebuffer:null;We.bindFramebuffer(L.FRAMEBUFFER,vt);const Bt=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await fp(L,Bt,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,ut),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,re),L.deleteBuffer(ut),L.deleteSync(Bt),re}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,B=null,j=0){const K=Math.pow(2,-j),H=Math.floor(w.image.width*K),re=Math.floor(w.image.height*K),Me=B!==null?B.x:0,Pe=B!==null?B.y:0;ct.setTexture2D(w,0),L.copyTexSubImage2D(L.TEXTURE_2D,j,0,0,Me,Pe,H,re),We.unbindTexture()};const ht=L.createFramebuffer(),Je=L.createFramebuffer();this.copyTextureToTexture=function(w,B,j=null,K=null,H=0,re=null){re===null&&(H!==0?(Xr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),re=H,H=0):re=0);let Me,Pe,Ie,Ze,$e,He,ut,vt,Bt;const kt=w.isCompressedTexture?w.mipmaps[re]:w.image;if(j!==null)Me=j.max.x-j.min.x,Pe=j.max.y-j.min.y,Ie=j.isBox3?j.max.z-j.min.z:1,Ze=j.min.x,$e=j.min.y,He=j.isBox3?j.min.z:0;else{const Un=Math.pow(2,-H);Me=Math.floor(kt.width*Un),Pe=Math.floor(kt.height*Un),w.isDataArrayTexture?Ie=kt.depth:w.isData3DTexture?Ie=Math.floor(kt.depth*Un):Ie=1,Ze=0,$e=0,He=0}K!==null?(ut=K.x,vt=K.y,Bt=K.z):(ut=0,vt=0,Bt=0);const Ut=Ce.convert(B.format),it=Ce.convert(B.type);let Ht;B.isData3DTexture?(ct.setTexture3D(B,0),Ht=L.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(ct.setTexture2DArray(B,0),Ht=L.TEXTURE_2D_ARRAY):(ct.setTexture2D(B,0),Ht=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,B.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,B.unpackAlignment);const Tt=L.getParameter(L.UNPACK_ROW_LENGTH),Cn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),vs=L.getParameter(L.UNPACK_SKIP_PIXELS),Pn=L.getParameter(L.UNPACK_SKIP_ROWS),ur=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,kt.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,kt.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ze),L.pixelStorei(L.UNPACK_SKIP_ROWS,$e),L.pixelStorei(L.UNPACK_SKIP_IMAGES,He);const Vt=w.isDataArrayTexture||w.isData3DTexture,Dn=B.isDataArrayTexture||B.isData3DTexture;if(w.isDepthTexture){const Un=Ke.get(w),_n=Ke.get(B),En=Ke.get(Un.__renderTarget),ma=Ke.get(_n.__renderTarget);We.bindFramebuffer(L.READ_FRAMEBUFFER,En.__webglFramebuffer),We.bindFramebuffer(L.DRAW_FRAMEBUFFER,ma.__webglFramebuffer);for(let Ji=0;Ji<Ie;Ji++)Vt&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ke.get(w).__webglTexture,H,He+Ji),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ke.get(B).__webglTexture,re,Bt+Ji)),L.blitFramebuffer(Ze,$e,Me,Pe,ut,vt,Me,Pe,L.DEPTH_BUFFER_BIT,L.NEAREST);We.bindFramebuffer(L.READ_FRAMEBUFFER,null),We.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(H!==0||w.isRenderTargetTexture||Ke.has(w)){const Un=Ke.get(w),_n=Ke.get(B);We.bindFramebuffer(L.READ_FRAMEBUFFER,ht),We.bindFramebuffer(L.DRAW_FRAMEBUFFER,Je);for(let En=0;En<Ie;En++)Vt?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Un.__webglTexture,H,He+En):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Un.__webglTexture,H),Dn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,_n.__webglTexture,re,Bt+En):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,_n.__webglTexture,re),H!==0?L.blitFramebuffer(Ze,$e,Me,Pe,ut,vt,Me,Pe,L.COLOR_BUFFER_BIT,L.NEAREST):Dn?L.copyTexSubImage3D(Ht,re,ut,vt,Bt+En,Ze,$e,Me,Pe):L.copyTexSubImage2D(Ht,re,ut,vt,Ze,$e,Me,Pe);We.bindFramebuffer(L.READ_FRAMEBUFFER,null),We.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else Dn?w.isDataTexture||w.isData3DTexture?L.texSubImage3D(Ht,re,ut,vt,Bt,Me,Pe,Ie,Ut,it,kt.data):B.isCompressedArrayTexture?L.compressedTexSubImage3D(Ht,re,ut,vt,Bt,Me,Pe,Ie,Ut,kt.data):L.texSubImage3D(Ht,re,ut,vt,Bt,Me,Pe,Ie,Ut,it,kt):w.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,re,ut,vt,Me,Pe,Ut,it,kt.data):w.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,re,ut,vt,kt.width,kt.height,Ut,kt.data):L.texSubImage2D(L.TEXTURE_2D,re,ut,vt,Me,Pe,Ut,it,kt);L.pixelStorei(L.UNPACK_ROW_LENGTH,Tt),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Cn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,vs),L.pixelStorei(L.UNPACK_SKIP_ROWS,Pn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,ur),re===0&&B.generateMipmaps&&L.generateMipmap(Ht),We.unbindTexture()},this.initRenderTarget=function(w){Ke.get(w).__webglFramebuffer===void 0&&ct.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?ct.setTextureCube(w,0):w.isData3DTexture?ct.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?ct.setTexture2DArray(w,0):ct.setTexture2D(w,0),We.unbindTexture()},this.resetState=function(){b=0,C=0,v=null,We.reset(),ge.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Mt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Mt._getUnpackColorSpace()}}class ux extends um{constructor(e){super(e),this.type=Pi}parse(e){const o=function(v,M){switch(v){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(M||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(M||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(M||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(M||""))}},u=function(v,M,S){M=M||1024;let F=v.pos,X=-1,q=0,I="",V=String.fromCharCode.apply(null,new Uint16Array(v.subarray(F,F+128)));for(;0>(X=V.indexOf(`
`))&&q<M&&F<v.byteLength;)I+=V,q+=V.length,F+=128,V+=String.fromCharCode.apply(null,new Uint16Array(v.subarray(F,F+128)));return-1<X?(v.pos+=q+X+1,I+V.slice(0,X)):!1},f=function(v){const M=/^#\?(\S+)/,S=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,A=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,F=/^\s*FORMAT=(\S+)\s*$/,X=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,q={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0};let I,V;for((v.pos>=v.byteLength||!(I=u(v)))&&o(1,"no header found"),(V=I.match(M))||o(3,"bad initial token"),q.valid|=1,q.programtype=V[1],q.string+=I+`
`;I=u(v),I!==!1;){if(q.string+=I+`
`,I.charAt(0)==="#"){q.comments+=I+`
`;continue}if((V=I.match(S))&&(q.gamma=parseFloat(V[1])),(V=I.match(A))&&(q.exposure=parseFloat(V[1])),(V=I.match(F))&&(q.valid|=2,q.format=V[1]),(V=I.match(X))&&(q.valid|=4,q.height=parseInt(V[1],10),q.width=parseInt(V[2],10)),q.valid&2&&q.valid&4)break}return q.valid&2||o(3,"missing format specifier"),q.valid&4||o(3,"missing image size specifier"),q},d=function(v,M,S){const A=M;if(A<8||A>32767||v[0]!==2||v[1]!==2||v[2]&128)return new Uint8Array(v);A!==(v[2]<<8|v[3])&&o(3,"wrong scanline width");const F=new Uint8Array(4*M*S);F.length||o(4,"unable to allocate buffer space");let X=0,q=0;const I=4*A,V=new Uint8Array(4),te=new Uint8Array(I);let $=S;for(;$>0&&q<v.byteLength;){q+4>v.byteLength&&o(1),V[0]=v[q++],V[1]=v[q++],V[2]=v[q++],V[3]=v[q++],(V[0]!=2||V[1]!=2||(V[2]<<8|V[3])!=A)&&o(3,"bad rgbe scanline format");let D=0,ee;for(;D<I&&q<v.byteLength;){ee=v[q++];const W=ee>128;if(W&&(ee-=128),(ee===0||D+ee>I)&&o(3,"bad scanline data"),W){const ie=v[q++];for(let De=0;De<ee;De++)te[D++]=ie}else te.set(v.subarray(q,q+ee),D),D+=ee,q+=ee}const oe=A;for(let W=0;W<oe;W++){let ie=0;F[X]=te[W+ie],ie+=A,F[X+1]=te[W+ie],ie+=A,F[X+2]=te[W+ie],ie+=A,F[X+3]=te[W+ie],X+=4}$--}return F},g=function(v,M,S,A){const F=v[M+3],X=Math.pow(2,F-128)/255;S[A+0]=v[M+0]*X,S[A+1]=v[M+1]*X,S[A+2]=v[M+2]*X,S[A+3]=1},_=function(v,M,S,A){const F=v[M+3],X=Math.pow(2,F-128)/255;S[A+0]=uo.toHalfFloat(Math.min(v[M+0]*X,65504)),S[A+1]=uo.toHalfFloat(Math.min(v[M+1]*X,65504)),S[A+2]=uo.toHalfFloat(Math.min(v[M+2]*X,65504)),S[A+3]=uo.toHalfFloat(1)},m=new Uint8Array(e);m.pos=0;const p=f(m),y=p.width,E=p.height,x=d(m.subarray(m.pos),y,E);let R,b,C;switch(this.type){case An:C=x.length/4;const v=new Float32Array(C*4);for(let S=0;S<C;S++)g(x,S*4,v,S*4);R=v,b=An;break;case Pi:C=x.length/4;const M=new Uint16Array(C*4);for(let S=0;S<C;S++)_(x,S*4,M,S*4);R=M,b=Pi;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:y,height:E,data:R,header:p.string,gamma:p.gamma,exposure:p.exposure,type:b}}setDataType(e){return this.type=e,this}load(e,t,n,i){function r(o,c){switch(o.type){case An:case Pi:o.colorSpace=mn,o.minFilter=Kt,o.magFilter=Kt,o.generateMipmaps=!1,o.flipY=!0;break}t&&t(o,c)}return super.load(e,r,n,i)}}const{sin:zt,cos:qt,abs:Yt,sqrt:Yo,floor:Ti,max:un,min:tn,PI:$t}=Math,Mf=s=>un(0,tn(1,s)),Qc=s=>s*s*(3-2*s),vn=(s,e,t)=>Qc(Mf((t-s)/(e-s))),Gt=(s,e,t)=>s+t*(e-s);function Ri(s,e){let t=Math.imul(s,71367907)^Math.imul(e,48033429);return t=Math.imul(t^t>>>16,73244475),((t^t>>>16)>>>0)/4294967296}function Fn(s,e){const t=Ti(s),n=Ti(e),i=Qc(s-t);return Gt(Gt(Ri(t,n),Ri(t+1,n),i),Gt(Ri(t,n+1),Ri(t+1,n+1),i),Qc(e-n))}const zs=[[-500,72],[-107,19],[-70,9],[-32,-7],[0,-13],[12,-18],[40,-36],[96,-50],[480,-225]],Hs=[[-62,-410],[-12,-77],[0,-51],[5,-27],[12,-18],[5,0],[-6,19],[-10,36],[-5,52],[0,73],[2,93],[132,440]],Ja=[[[-69,-19],[-57,-23],[-47,-21],[-44,-24],[-37,-24],[-34,-27],[-18,-29]],[[-43,15],[-36,10],[-33,12],[-24,8],[-22,10],[-17,8],[-14,4],[-4,3]],[[4,16],[9,14],[13,16],[17,12],[28,12],[30,15],[36,12],[44,11]],[[-45,48],[-39,45],[-29,44],[-27,42],[-21,44],[-17,43]],[[19,-50],[26,-51],[29,-54],[35,-53],[39,-56],[46,-57]]];function Tn(s,e,t,n=!1){let i=1e7,r=1;for(let o=1;o<t.length;o++){const c=t[o-1],l=t[o],a=l[0]-c[0],h=l[1]-c[1],u=s-c[0],f=e-c[1],d=Mf((u*a+f*h)/(a*a+h*h)),g=(u-d*a)**2+(f-d*h)**2;g<i&&(i=g,r=f*a<u*h?-1:1)}return(n?r:1)*Yo(i)}function fx(s,e="green"){const t=e==="chosin",n=e==="winter"||t,i=e==="desert";function r(U,Z){if(!t)return 1e3;const G=Math.hypot((U+66)*.55,Z+61)-29,ne=Math.hypot(U+53,(Z+95)*.54)-24;return tn(G,ne)+zt(U*.19+Z*.052)*2+(Fn(U*.087,Z*.084)-.5)*5}let o=12731;const c=()=>(o=Math.imul(o,16807)>>>0)/4294967296,l=U=>U[Ti(c()*U.length)],a=(U,Z)=>Gt(U,Z,c()),h=new Zn;h.name="Landscape",s.add(h);const u=[],f=new ff;function d(U){const Z=f.load(Or+"terrain/"+U+".jpg");return Z.wrapS=Z.wrapT=Fi,Z.anisotropy=4,Z.colorSpace=Wt,u.push(Z),Z}const g=d("forrest_ground_01"),_=d("gravelly_sand"),m=d("aerial_grass_rock"),p=new Rh({map:_,vertexColors:!0});p.onBeforeCompile=U=>{U.uniforms.floorMap={value:g},U.uniforms.mossMap={value:m},U.uniforms.climate={value:t?3:n?1:i?2:0};const Z=`varying vec4 vLand; varying vec2 vXZ; varying vec2 vFrost;
`;U.vertexShader=Z+`attribute vec4 land;
`+U.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vLand=land; vXZ=position.xz; vFrost=uv;`),U.fragmentShader=Z+`uniform sampler2D floorMap, mossMap; uniform int climate;
`+U.fragmentShader.replace("#include <map_fragment>",`
      vec3 dirt=texture2D(map,vXZ*.224).rgb;
      vec3 low=texture2D(mossMap,vXZ*.0238).rgb;
      vec3 fleck=texture2D(floorMap,vXZ*vec2(.156,.156)).rgb;
      float lumps=low.g*2.8+fleck.g*.65-.47;
      float grain=dirt.r*2.08+fleck.g*1.36+.312;
      float scatter=texture2D(mossMap,vXZ*.104).g;
      float pitted=texture2D(map,vXZ*.84).g;
      float apron=length(vXZ-vec2(0,73));
      float nearPad=1.-smoothstep(5.,17.,apron);
      float abrasion=smoothstep(.18,.35,scatter+.4*fleck.g);
      grain*=.843+scatter*.65+pitted*.82;
      vec2 paths=abs(vLand.xy + vec2(lumps*.51,.11-lumps*.3));
      float rd=min(paths.x,paths.y*1.18);
      float rut=1.-smoothstep(.07,.29,abs(rd-1.02));
      float tire=1.-smoothstep(.01,.048,abs(abs(rd-1.02)-.19));
      float tread=max(0.,sin(vXZ.y*38.+vXZ.x*4.+rd*17.))*.161*nearPad;
      float ditch=1.-smoothstep(.16,.6,abs(rd-2.82));
      float road=1.-smoothstep(1.9,3.9,rd+lumps*2.);
      float pad=1.-smoothstep(1.84,6.7,apron+lumps*6.);
      float worn=max(max(road,pad),clamp(vLand.z+lumps*.56,0.,1.));
      vec3 field=mix(vec3(.058,.079,.028),vec3(.178,.147,.061),vLand.w);
      vec3 clay=vec3(.154,.124,.093);
      float rows=sin(vXZ.x*5.1 + vXZ.y*1.36 + low.g*.75)*(1.-smoothstep(71.,117.,length(vXZ)));
      field*=1.+min(1.,vLand.w*2.)*rows*.14;
      if(climate==1 || climate==3){
        field=mix(vec3(.53,.59,.627),vec3(.383,.382,.352),vLand.w);
        clay=vec3(.318,.303,.29);
      }else if(climate==2){
        field=mix(vec3(.32,.224,.14),vec3(.453,.332,.201),vLand.w);
        clay=vec3(.265,.18,.118);
      }
      vec3 grass=field*(grain+lumps*.84)*mix(1.,(fleck.r+fleck.g)*1.97,.46);
      vec3 rock=clay*(dirt*.65+vec3(.92,1.,1.07)) * (grain+.46*(dirt.r-.19));
      vec3 surface=mix(grass,rock,worn);
      surface*=1.-road*(rut*(.36+tread)+tire*.24)-ditch*.28;
      surface*=mix(1.,.45+2.7*pitted+.29*abrasion+.54*scatter,nearPad);
      surface*=mix(1.,.6+scatter*1.64,1.-smoothstep(.38,.8, vLand.z));
      if(climate==3){
        // Striated rock faces, brighter wind-packed snow on exposed slopes.
        float slope=length(vec2(dFdx(vFrost.y),dFdy(vFrost.y))) /
          max(.0001,length(dFdx(vXZ))+length(dFdy(vXZ)));
        float ridge=smoothstep(.6,6.5,vFrost.y);
        float slab=smoothstep(.11,.58,slope+low.g*.66+fleck.r*.35);
        vec3 granite=mix(vec3(.64,.74,.84),vec3(.098,.128,.157),slab);
        surface=mix(surface,granite*(grain*.68+.31),ridge);
        float frost=smoothstep(.08,.32,texture2D(mossMap,vXZ*vec2(.021,.083)).r);
        vec3 ice=mix(vec3(.023,.088,.139),vec3(.219,.359,.462),frost*.64+scatter*.61);
        ice+=vec3(.38,.43,.44)*smoothstep(.17,.62,.54-vFrost.x+.38*fleck.g);
        surface=mix(surface,ice,smoothstep(.03,.68,vFrost.x+lumps*.07));
      }
      diffuseColor.rgb*=max(vec3(.002),surface);
    `)};const y=.94,E=140,x=E*2+1,R=x*x,b=new Float32Array(R*3),C=new Float32Array(R*3),v=new Float32Array(R*4),M=new Float32Array(R*2),S=new Uint32Array((x-1)**2*6),A=U=>(U-E)*y+Math.sign(U-E)*un(0,Yt(U-E)-112)**2*.395;let F=0;for(let U=0;U<x;U++)for(let Z=0;Z<x;Z++){const G=U*x+Z,ne=A(Z),ue=A(U),Le=Yo(ne*ne+ue*ue),xe=vn(85,205,Le),de=vn(13,38,Math.hypot(ne,ue-73)),be=Tn(ne,ue,zs,!0),ye=Tn(ne,ue,Hs,!0),Se=tn(Yt(be),Yt(ye)),Ae=Fn(ne*.039,ue*.039),ke=Fn(ne*.145,ue*.145),Ne=Fn(ne*.53,ue*.53),Ue=Fn(Ti((ne+ue*.26)/27),Ti((ue-ne*.26+13)/45)),lt=vn(.04,.47,Ue-.06)*vn(2,10,Se),_t=Fn(ne*.087-11,ue*.087+9),rt=.49+Ae*.58+ke*.29+Ne*.22,at=xe*(1+Fn(ne*.011,ue*.011)*13+Ae*4+ke*1.4);let ht=99;if(!xe)for(const H of Ja)ht=tn(ht,Tn(ne,ue,H));const Je=vn(2.4,1.25,ht),w=vn(1.36,.4,ht),B=(1-vn(.2,.85,Yt(Se-3.45)))*.15;let j=de*((Fn(ne*.017+3,ue*.017-2)-.56)*3.5+(Ae-.55)*1.04+(ke-.57)*.33+(Ne-.47)*.129+at-B+Je*(.31+.19*Ne)-w*1.42-1.89);if(t){const H=r(ne,ue),re=vn(77,129,Le),Me=1-Yt(2*Fn(ne*.017+4,ue*.024-1)-1),Pe=1-Yt(2*Ae-1),Ie=re*(2+Me*15+Pe*6+ke*2+Fn(ne*.005,ue*.006)*7),Ze=1-vn(0,7,H);j=Gt(j+Ie*de*vn(1,27,H),-4.9,Ze),M[G*2]=vn(.8,-2.3,H),M[G*2+1]=j}b[3*G]=ne,b[3*G+1]=j,b[3*G+2]=ue;const K=rt*(1-.68*w)*(.91+.11*Ue);C[G*3]=K,C[G*3+1]=K,C[G*3+2]=K,v[G*4]=be,v[G*4+1]=ye,v[G*4+2]=un(Je,_t*1.4+ke*.55-.8),v[G*4+3]=lt,Z<x-1&&U<x-1&&(S[F++]=G,S[F++]=G+x,S[F++]=G+1,S[F++]=G+1,S[F++]=G+x,S[F++]=G+x+1)}const X=new Zt;for(const[U,Z,G]of[["position",b,3],["color",C,3],["land",v,4],["uv",M,2]])X.setAttribute(U,new rn(Z,G));X.setIndex(new rn(S,1));const q=new nn(X,p);q.name="Ground",q.receiveShadow=!0,h.add(q);function I(U,Z){const G=un(0,tn(x-1.001,U/y+E)),ne=un(0,tn(x-1.001,Z/y+E)),ue=Ti(G),Le=Ti(ne),xe=G-ue,de=ne-Le,be=(Le*x+ue)*3+1,ye=b[be],Se=b[be+3],Ae=b[be+x*3],ke=b[be+x*3+3];return xe+de<1?ye+xe*(Se-ye)+de*(Ae-ye):ke+(1-xe)*(Ae-ke)+(1-de)*(Se-ke)}function V(U,Z,G,ne,ue=0,Le=0){const xe=Math.ceil(G/y)+1,de=Math.round(U/y)+E,be=Math.round(Z/y)+E;for(let ye=un(0,be-xe);ye<=tn(x-1,be+xe);ye++)for(let Se=un(0,de-xe);Se<=tn(x-1,de+xe);Se++){const Ae=ye*x+Se,ke=Yo((b[Ae*3]-U)**2+(b[Ae*3+2]-Z)**2)/G,Ne=Ri(Se,ye),Ue=ke*(.91+Ne*.21);if(Ue>1)continue;const lt=1-ne*vn(1,.12,Ue)*(.88+Ne*.21);C[Ae*3]*=lt,C[Ae*3+1]*=lt,C[Ae*3+2]*=lt,Le&&(v[Ae*4+2]=un(v[Ae*4+2],vn(1,.51,Ue)*Le)),ue&&b[Ae*3]**2+(b[Ae*3+2]-73)**2>158&&(b[Ae*3+1]+=ue*(.32*vn(.19,.02,Yt(Ue-.53))-vn(.52,.15,Ue)))}}for(let U=0;U<118;U++){const Z=a(-78,78),G=a(-60,44);r(Z,G)<4||tn(Tn(Z,G,zs),Tn(Z,G,Hs))>3&&V(Z,G,a(1.8,5.6),.88,a(.33,.89),1)}const te=[],$=[],D=new Qn,ee=new li(.38,.5,1,6),oe=new wl(.5);function W(U,Z,G={},ne=!0){const ue=new Rh({vertexColors:!1,...G}),Le={name:U,geometry:Z,mat:ue,matrices:[],colors:[],shadow:ne};return te.push(Le),Le}const ie=W("Masonry",D,{map:d("rough_plaster_broken")}),De=W("Tile",D,{map:d("roof_tiles_14")}),Be=W("Brick",D,{map:d("red_brick_03")});ie.mat.onBeforeCompile=U=>{U.vertexShader=U.vertexShader.replace("#include <uv_vertex>",`
      #include <uv_vertex>
      vec3 q=(instanceMatrix * vec4(position, 1.)).xyz;
      vec3 n=abs(mat3(instanceMatrix)*normal);
      vMapUv=vec2(n.x>n.z?q.z:q.x,q.y)*.274;
    `)};const k=W("Frames",D),se=W("Trunks",ee),we=W("Stones",oe,{},!1),Fe=W("Debris",D,{},!1),Ee=new Ft;let je=null;function et(U,Z,G,ne,ue,Le,xe,de,be=0,ye=0,Se=0){Ee.rotation.set(ye,be,Se,"YXZ"),Ee.position.set(G,ne,ue),Ee.scale.set(Le,xe,de),Ee.updateMatrix(),je&&je.parts.push([U,U.matrices.length]),U.matrices.push(Ee.matrix.clone()),U.colors.push(Z)}function L(U,Z,G,ne,ue,Le,xe,de,be){const ye=new N(Le-G,xe-ne,de-ue);Ee.position.set((G+Le)/2,(ne+xe)/2,(ue+de)/2),Ee.scale.set(be,ye.length(),be),Ee.quaternion.setFromUnitVectors(new N(0,1,0),ye.normalize()),Ee.updateMatrix(),je&&je.parts.push([U,U.matrices.length]),U.matrices.push(Ee.matrix.clone()),U.colors.push(Z)}const dt=[2630944,2630691,4011054,3025190,4668723],Ye=[6309426,4668209,5456694,7426107],nt=n?[9738393,7302504,8750468]:i?[10716518,9203284,8084550]:[6510924,4867131,8090468,6840920],We=t?[[25,-10,9,5.2,.52,!0],[38,-18,8,4.6,.49],[50,-26,8.7,5,.22,!1,!0],[24,1,7,4,.06,!1,!0],[46,-2,10,5.1,.1,!0],[59,-8,6.2,4,.09],[-6,-27,8,4.5,.19,!1,!0],[17,-36,7.4,4.3,.42],[31,-45,7.2,4,.35,!1,!0],[-16,-4,7.7,4.7,.24,!1,!0],[-52,16,9.4,5,-.63,!0],[-58,26,6.4,4.5,.85],[-32,40,7.3,4.3,-.51,!0],[-43,33,6.1,4,-.32,!1,!0],[60,12,8,4,.24],[11,-64,7,4,.26],[55,-53,8.4,4.2,.21,!0]]:[[25,-10,11,7,.53,2],[38,-18,9,7,.52,1],[54,-29,10,6,.29,2],[24,1,9,6,.03,1,!0],[47,-1,14,8,.32,1],[61,-8,10,7,.08,2,!0],[-6,-27,10,6,.21,1,!0],[17,-36,8,5,.46,1],[31,-45,9,6,.35,1,!0],[-16,-4,8,6,.19,1,!0],[-52,16,12,8,-.55,2,!1,!0],[-57,30,11,6,-.35,1,!0],[57,21,9,6,.4,1,!0],[-72,-6,9,6,.13,1],[-17,-64,9,7,.4,1],[63,-61,12,8,.35,2,!1,!1],[75,-53,10,6,.27,1]];function Rt(U,Z,G,ne){je={x:U,z:Z,r:G,type:ne,parts:[],destroyed:!1},$.push(je)}const Ke=W("Tower spire",new El(.71,1,4));function ct(U,Z,G,ne,ue,Le,xe=!1,de=!1){const be=I(U,Z)-.06,ye=Le*3.05,Se=G/2,Ae=ne/2,ke=qt(ue),Ne=zt(ue),Ue=l(i?[16771022,14799812,16775404]:[12043732,15198445,11843259,15722216]),lt=l([14391429,15433560,10066329,10844257,7833234]),_t=l(dt),rt=(at,ht,Je,w,B,j,K,H,re=0,Me=0,Pe=0)=>et(at,ht,U+Je*ke+B*Ne,be+w,Z+B*ke-Je*Ne,j,K,H,ue+re,Me,Pe);V(U,Z,G,.58,0,1),rt(ie,7631214,0,-.5,0,G+.45,1.17,ne+.45),rt(k,2696992,0,.1,0,G,.055,ne);for(let at=0;at<(xe?155:57);at++){const ht=a(-Se-2,Se+2),Je=a(-Ae-2,Ae+2),w=xe?a(.23,1.23):a(.14,.52),B=U+ht*ke+Je*Ne,j=Z+Je*ke-ht*Ne;Yt(ht)<Se&&Yt(Je)<Ae&&!xe||et(Fe,l([...nt,5456183,5651510]),B,un(be+.12,I(B,j))+.06*w,j,a(.3,1.2)*w,a(.21,.51)*w,a(.35,1.15)*w,c()*$t,a(-.74,.74),a(-.62,.62))}Rt(U,Z,Se*.85,"building");for(let at=0;at<4;at++){const ht=at%2?ne:G,Je=at%2?Se:Ae,w=$t/2*at,B=(H,re,Me,Pe,Ie,Ze,$e,He,ut=0)=>rt(H,re,Me*qt(w)+(Je+Ie)*zt(w),Pe,(Je+Ie)*qt(w)-Me*zt(w),Ze,$e,He,w,0,ut),j=Math.max(2,Math.round(ht/2.72)),K=ht/j;for(let H=0;H<Le;H++)for(let re=0;re<j;re++){const Me=-ht/2+K*(re+.5),Pe=H*3.05,Ie=H===0&&at===0&&re===1;if(xe&&(re===j-1||c()<.39)){for(let vt=0;vt<4;vt++){const Bt=a(.1,1.21);B(Be,l([12497319,8486269,10059385]),Me+(vt-1.5)*K/4,Bt*.5,0,K/4,Bt,.32)}continue}const $e=xe?3221536:l([4671297,3420451,5586477,4740426]),He=xe?8812660:Ue,ut=xe&&c()<.53?Be:ie;Ie||B(ut,He,Me,Pe+.438,0,K,.88,.32);for(let vt of[-1,1])B(ut,He,Me+vt*(K+1.08)*.25,Pe+(Ie?1.13:1.573),0,(K-1.08)/2,Ie?2.26:1.39,.32);if((!xe||c()>.29)&&B(ut,He,Me,Pe+2.654,0,K,.8,.32),(!xe||Ie)&&B(k,Ie?$e:1053718,Me,Pe+(Ie?1.13:1.56),-.042,1.11,Ie?2.26:1.39,.1),!Ie&&(B(k,10459016,Me,Pe+.86,.087,1.41,.115,.38),!xe&&(B(k,$e,Me,Pe+1.87,.027,1.12,.069,.09),B(k,$e,Me,Pe+1.56,.023,.065,1.4,.08),re%2===1)))for(let vt of[-1,1])B(k,$e,Me+vt*.79,Pe+1.55,.206,.46,1.36,.084,a(-.06,.06));xe||B(k,11182990,Me,Pe+2.33,.133,1.34,.145,.18)}if(xe||B(k,5262148,0,ye-.064,0,ht+.33,.17,.48),!xe&&!i&&at%2){for(let H=0;H<11;H++){const re=(1-(Yt(H-5)+.34)/5.5)*Ae*.63;B(ie,Ue,ne*(H-5)/11,ye+re/2,0,ne/11,re,.29)}B(k,2697256,0,ye+.88,.172,.69,.72,.07)}}if(i){if(!xe){rt(ie,16774632,0,ye,0,G+.48,.24,ne+.4);for(let at of[-1,1])rt(ie,Ue,at*Se,ye+.24,0,.18,.55,ne),rt(ie,Ue,0,ye+.24,at*Ae,G,.55,.18);rt(k,10064262,-Se*.6,ye+.6,-Ae*.53,1.83,.93,1.1),rt(se,4668982,-Se*.75,ye+1.4,Ae*.53,.054,2.9,.055)}}else{const at=Math.atan(.63);for(let ht of[-1,1])if(!xe)rt(n?k:De,n?12371662:lt,0,ye+.26*Ae,ht*(Ae/2+.22),G+.94,.23,(Ae+.63)/qt(at),0,ht*at),rt(k,_t,0,ye-.335,ht*(Ae+.45),G+.89,.18,.11);else for(let Je=-Se;Je<Se;Je+=.81)c()<.41||rt(k,_t,Je,ye+.22*Ae,ht*Ae/2,.145,.162,Ae*a(.8,1.23),0,ht*at+a(-.28,.26));xe||rt(k,5455668,0,ye+Ae*.62,0,G+.93,.17,.16),rt(Be,12828342,-Se*.54,ye+.98,1.18,.79,3,.71),rt(k,4405037,-Se*.54,ye+2.5,1.18,.9,.16,.79)}if(de){const at=-Se,ht=.2;rt(ie,Ue,at,6.31,ht,4.28,13.18,4.28);for(let Je of[6.52,9.7,12.69])rt(k,6643024,at,Je,ht,4.67,.3,4.67);for(let Je=0;Je<4;Je++){const w=Je*$t/2;for(let B of[-.62,.62])rt(k,2367772,at+2.157*zt(w)+B*qt(w),11.24,ht+2.157*qt(w)-B*zt(w),.79,1.86,.1,w)}i?rt(ie,Ue,at,13.05,ht,4.43,.4,4.43):(rt(Ke,n?8490648:4147528,at,16.62,ht,4.85,7.52,4.85,$t/4),rt(k,1776407,at,20.43,ht,.076,1.98,.072),rt(k,1776407,at,20.98,ht,.83,.075,.086))}je=null}if(t){const U=new _s(1,1,24,12);U.rotateX(-$t/2);const Z=U.attributes.position;for(let ue=0;ue<Z.count;ue++){const Le=Yt(2*Z.getX(ue)),xe=Yt(2*Z.getZ(ue)),de=un(xe,(Le-.46)/.54);Z.setY(ue,(1-de)**1.27+.145*Le**5*(.64+.36*xe)+.016*zt(17*Le+3*xe))}U.computeVertexNormals();const G=W("Snow and thatch",U,{side:kn}),ne=W("Earthenware",new Al([new Qe(.22,0),new Qe(.32,.18),new Qe(.34,.44),new Qe(.22,.61),new Qe(.25,.65),new Qe(0,.66)],9));for(const[ue,Le,xe,de,be,ye,Se]of We){const Ae=qt(be),ke=zt(be),Ne=xe/2,Ue=de/2,lt=I(ue,Le)+.08,_t=a(2.26,2.56),rt=l(Ye),at=l([16773080,14669514,12168864]),ht=l([13358553,12175310,14737885]),Je=(j,K,H,re,Me,Pe,Ie,Ze,$e=0,He=0,ut=0)=>et(j,K,ue+H*Ae+Me*ke,lt+re,Le+Me*Ae-H*ke,Pe,Ie,Ze,be+$e,He,ut);V(ue,Le,xe*.88,.39,0,.88),Je(ie,9079948,0,-.41,0,xe+.4,1.14,de+.42),Je(k,3747620,0,.18,0,xe+.2,.13,de+.3),Rt(ue,Le,Ne*.87,"building");const w=Math.round(xe/2.4),B=xe/w;for(let j of[-1,1]){for(let H=0;H<w;H++){const re=(H+.5)*B-Ne,Me=Se&&H>=w/2-.5,Pe=Me?a(.15,1.21):_t-.12;if(Je(ie,Se?10127744:at,re,.16+Pe/2,j*Ue,B,Pe,.19),Je(k,rt,re-B*.5,Pe*.5+.12,j*Ue,.16,Pe+.23,.27),Me||j===-1)continue;const Ie=H===1,Ze=Ie?1.75:1.06,$e=2-Ze/2;Je(k,rt,re,$e,Ue+.106,B*.75,Ze,.102),Je(k,Se?2696227:l([9668725,11840660,5787975]),re,$e,Ue+.161,B*.689,Ze-.17,.019);for(let He=-3;He<=3;He++)Je(k,rt,re+He*B*.093,$e,Ue+.182,He===0?.075:.029,Ze,.031);for(let He of[-.28,0,.28])Je(k,rt,re,$e+He*Ze,Ue+.188,B*.695,.034,.023)}const K=Se&&j===1?.67:_t;Je(ie,at,j*Ne,K/2+.12,0,.16,K,de),Je(k,rt,j*Ne,K*.5+.14,Ue,.17,K+.1,.27),Se||(Je(k,rt,0,_t-.22,j*Ue,xe+.62,.188,.28),Je(k,rt,j*(Ne-.05),_t-.29,0,.29,.14,de+1.23))}if(Se){for(let j=0;j<14;j++)Je(k,l(dt),a(-Ne,Ne),a(.28,1.36),a(-1,1),.14,.13,a(1.8,4.1),a(-.6,.6),a(-.7,.7));for(let j=0;j<65;j++)Je(Fe,l(nt),a(-Ne-.6,Ne+.6),.29,a(-Ue-.75,Ue+.75),a(.18,.65),a(.15,.44),a(.16,.65),a(0,$t),a(-.3,.3))}else{const j=a(1.18,1.64),K=xe+1.69,H=de+1.6;Je(G,8545862,0,_t-.28,0,K,j,H),Je(G,ht,0,_t-.107,0,K-.11,j+.07,H-.09),Je(k,9143414,0,_t+j-.135,0,xe*.51,.21,.23),Je(k,ht,0,_t+j-.026,0,xe*.52,.12,.25);for(let re=-Ne-.55;re<=Ne+.58;re+=.32)Je(k,rt,re,_t-.316+.129*(Yt(re)/(Ne+.55))**4,Ue+.41,.095,.114,.72,0,.12);Je(ie,9864568,-Ne-.72,1.55,-Ue+.6,.48,3.5,.51),Je(k,5128244,-Ne-.72,3.32,-Ue+.6,.64,.18,.64),Je(k,ht,-Ne-.72,3.44,-Ue+.6,.6,.08,.59);for(let re=0;re<3;re++)Je(k,l(Ye),0,.189,Ue+.22+re*.23,xe-.12,.12,.22);for(let re=0;re<(ye?4:2);re++){const Me=a(.76,1.14);Je(ne,l([3548701,6175013,4601903]),Ne+.65,.02,Ue-.8*re,Me,Me,Me),Je(se,ht,Ne+.65,Me*.69,Ue-.8*re,.54*Me,.07,.54*Me)}}if(ye){for(const j of[-1,1]){const K=Ne+1.49;Je(ie,11310981,j*K,.34,Ue+1,.35,1.21,4.5),Je(k,ht,j*K,.99,Ue+1,.44,.12,4.53),Je(ie,11838097,j*(K+1)*.5,.34,Ue+3.25,K-1,1.21,.35),Je(k,ht,j*(K+1)*.5,.99,Ue+3.25,K-.96,.115,.44),Je(k,rt,j*1.04,.86,Ue+3.25,.23,2.4,.24)}Je(k,rt,0,2.05,Ue+3.25,2.86,.18,.42),Je(G,ht,0,2.09,Ue+3.25,3.15,.57,1.65)}je=null}for(let ue=0;ue<41;ue++){let Le=a(-92,-17),xe=a(-99,-32),de=a(0,$t*2);for(let be=0;be<9;be++){de+=a(-.62,.62);const ye=Le+a(1,4)*qt(de),Se=xe+a(1,4)*zt(de);if(r(Le,xe)>-2||r(ye,Se)>-2)break;L(Fe,12570835,Le,-4.867,xe,ye,-4.867,Se,a(.04,.14)),Le=ye,xe=Se}}}else for(const U of We)ct(...U);for(const U of Ja)for(let Z=1;Z<U.length;Z++){const[G,ne]=U[Z-1],[ue,Le]=U[Z],xe=Math.hypot(ue-G,Le-ne),de=Math.atan2(ne-Le,ue-G),be=Math.ceil(xe/.86);for(let ye=0;ye<be;ye++){const Se=Gt(G,ue,(ye+.5)/be),Ae=Gt(ne,Le,(ye+.5)/be),ke=I(Se,Ae);ye%3===1&&et(Fe,l(Ye),Se,ke+.12,Ae,.77,.07,.92,de);for(let Ne of[-1,1]){const Ue=Se+zt(de)*Ne*.82,lt=Ae+qt(de)*Ne*.82,_t=I(Ue+zt(de)*Ne*.67,lt+qt(de)*Ne*.67);if(et(k,l(Ye),Ue,(ke+_t)*.5-.18,lt,xe/be+.04,un(.36,_t-ke+.27),.083,de),ye%2===0&&et(k,l(dt),Ue-Ne*zt(de)*.09,(ke+_t)*.5,lt-Ne*qt(de)*.09,.113,un(.37,_t-ke+.33),.13,de),Ne===-1&&c()<.67){const rt=Ue-.77*zt(de),at=lt-.77*qt(de);et(we,l(nt),rt,I(rt,at)+.04,at,.98,.38,.57,de)}}}}function yt(U,Z,G,ne){const ue=Math.hypot(G-U,ne-Z),Le=Math.atan2(Z-ne,G-U),xe=Math.ceil(ue/2.56);for(let de=0;de<=xe;de++){const be=Gt(U,G,de/xe),ye=Gt(Z,ne,de/xe),Se=I(be,ye),Ae=a(.87,1.26);if(et(k,l(Ye),be,Se+Ae/2-.12,ye,.165,Ae+.23,.165,Le,a(-.13,.13)),de===xe||c()<.18)continue;const ke=Gt(U,G,(de+.5)/xe),Ne=Gt(Z,ne,(de+.5)/xe);for(let Ue of[.34,.83])c()>.16&&et(k,l(Ye),ke,I(ke,Ne)+Ue,Ne,ue/xe+.1,.135,.066,Le,0,a(-.11,.11))}}yt(-53,5,-21,-5),yt(17,6,42,5),yt(26,-50,54,-63),yt(57,-13,67,2),yt(-29,50,-14,53),yt(-34,57,-18,65),yt(-18,65,-18,74),yt(13,70,29,53),yt(16,58,13,70);let Et;for(const[U,Z]of[[-89,18],[-69,11],[-51,4],[-28,1.5],[-14,-6],[2,-9],[19,-16],[42,-27],[58,-36],[78,-38]]){const G=I(U,Z),ne=G+a(6.4,7.3);et(se,3879205,U,(G+ne)*.5,Z,.25,ne-G+.6,.25);for(let ue=0;ue<2;ue++)et(k,4076331,U,ne-ue*.47,Z,.135,.117,1.84,.35);for(let ue of[-.74,.74]){const Le=Z+ue;if(et(se,9802122,U,ne+.088,Le,.111,.22,.122),Et&&Et[0]!==-14){let[xe,de,be]=Et;be+=ue;for(let ye=1;ye<=7;ye++){const Se=ye/7,Ae=(ye-1)/7;L(Fe,2170392,Gt(xe,U,Ae),Gt(de,ne,Ae)-zt(Ae*$t)*.58+.15,Gt(be,Le,Ae),Gt(xe,U,Se),Gt(de,ne,Se)-zt(Se*$t)*.58+.15,Gt(be,Le,Se),.021)}}}Et=[U,ne,Z]}function P(U){const Z=document.createElement("canvas");Z.width=Z.height=U==="grass"?256:512;const G=Z.getContext("2d");G.scale(Z.width/512,Z.height/512),G.lineCap="round";const ne=de=>"rgb("+[de,de,de].join(",")+")";function ue(de,be,ye,Se,Ae,ke){G.beginPath(),G.moveTo(de,be),G.lineTo(ye,Se),G.lineWidth=Ae,G.strokeStyle=ne(ke),G.stroke()}if(U==="grass"){const de=G.createLinearGradient(0,499,0,0);de.addColorStop(0,"#514b39"),de.addColorStop(.38,"#bcb58e"),de.addColorStop(1,"#fff8e7");for(let be=0;be<68;be++){const ye=a(22,490),Se=a(129,451)-99*(1-Yt(ye-256)/231),Ae=ye+a(-76,76)+(ye-256)*.34;G.fillStyle=de,G.beginPath(),G.moveTo(ye-2,515),G.quadraticCurveTo(ye,Se+94,Ae,Se),G.quadraticCurveTo(ye+5,Se+114,ye+3,515),G.fill(),be%8===1&&ue(Ae,Se,Gt(Ae,ye,.22),Se+36,a(2,6),a(160,255))}}else if(U==="spruce"){ue(256,480,256,9,8,94);for(let de=0;de<83;de++){const be=a(24,406),ye=de%2?1:-1,Se=ye*(.46*be+4)*a(.5,1.22),Ae=be+Yt(Se)*a(.12,.39)-6,ke=256+Se;ue(256,be,ke,Ae,3.4,112);for(let Ne=0;Ne<36;Ne++){const Ue=c(),lt=256+Ue*Se,_t=Gt(be,Ae,Ue),rt=a(-.65,2.4),at=a(7,29)*(.81-Ue*.43)+be*.052,ht=a(122,241);ue(lt,_t,lt+at*qt(rt)*ye,_t+at*zt(rt),3.7,ht);for(let Je=0;Je<6;Je++){const w=a(0,at),B=lt+w*qt(rt)*ye,j=_t+w*zt(rt);ue(B,j,B+a(-10,12),j+a(-11,14),a(1.7,4.7),ht+a(-49,37))}}}}else if(U==="pine"){for(let de=0;de<177;de++){const be=a(28,505),ye=a(.38,1)*(de%2?1:-1)*(.45*be+15),Se=be-a(13,57);ue(256,be,256+ye,Se,2,98);for(let Ae=0;Ae<48;Ae++){const ke=c(),Ne=256+ye*ke,Ue=Gt(be,Se,ke),lt=a(9,31)*(Ae%2?1:-1);ue(Ne,Ue,Ne+ye*.1,Ue+lt-10,a(1,4),a(115,249))}}ue(256,520,256,42,11,83)}else{let de=function(be,ye,Se,Ae,ke){const Ne=be+zt(Se)*Ae,Ue=ye-qt(Se)*Ae;if(ue(be,ye,Ne,Ue,ke*ke*.6+1,a(74,137)),ke===0){if(n&&c()<.74)return;for(let lt=0;lt<23;lt++){const _t=Ne+a(-23,23),rt=Ue+a(-19,19),at=a(92,236)+(440-rt)*.04;G.fillStyle=ne(at),G.beginPath(),G.ellipse(_t,rt,a(4,10),a(2,6),a(0,$t),0,2*$t),G.fill()}return}for(let lt=-1;lt<=1;lt++)de(Ne,Ue,Se+lt*a(.39,1.01)+a(-.29,.29),Ae*a(.56,.88),ke-1)};var xe=de;for(let be=-1;be<=1;be++)de(256,510,be*.51,119,4)}const Le=new ha(Z);return Le.colorSpace=Wt,u.push(Le),Le}const T=new _s;function J(U,Z,G=!0){const ne=W(U,T,{map:P(Z),alphaTest:.29,side:kn},G);return ne.mat.onBeforeCompile=ue=>{ue.fragmentShader=ue.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
normal=normalize(normal*.65 + mat3(viewMatrix)*vec3(0.,1.,0.));`)},ne}const le=J("Spruce canopy","spruce"),ve=J("Hardwood boughs","oak"),z=J("Conifer branches","pine"),ce=J("Field grass","grass",!1),Y=n?[11909288,7894894,6842971]:i?[9008712,10586717,8942675]:[8491847,7828788,5462307,6384441,10319929,8225336,11701821,10380340],ae=n?[11450284,8883587,6779754]:[4150837,5003316,4806451,3360817,3491115],pe=[];function me(U,Z,G,ne){if(r(U,Z)<2)return;const ue=I(U,Z)-.15,Le=G*.044,xe=l(Ye);if(pe.push([U,Z,G]),V(U,Z,G*.52,.64),Rt(U,Z,.94,"tree"),et(se,xe,U,ue+.38*G,Z,Le,G*.81,Le,a(0,6),a(-.03,.03),a(-.025,.025)),ne==="pine"||ne==="palm"){const de=ne==="palm",be=l(ae),ye=de?16:13;if(!de)for(let Se=0;Se<4;Se++)et(le,be,U,ue+G*.49,Z,G*.55,G*1.02,1,Se*$t/4,0,a(-.025,.025));for(let Se=0;Se<ye;Se++){const Ae=Se*2.4,ke=(Se+.5)/ye,Ne=(de?.39:(1-ke)*.232+.085)*G*a(.86,1.16),Ue=Ne*(de?.38:.35),lt=de?.76*G+zt(ke*$t)*.07*G:G*(.19+ke*.79),_t=de?9144908:n&&Se%3===0?14080475:be;et(z,_t,U+zt(Ae)*Ue,ue+lt,Z+qt(Ae)*Ue,Ne*(de?.45:1.09),Ne,1,Ae,de?Gt(2.43,.51,ke):a(1.35,2.1)-ke*.68,a(-.25,.25))}}else{const de=ne==="dead",be=l(Y),ye=de?6:11;for(let Se=0;Se<ye;Se++){const Ae=(Se+.5)/ye,ke=Se*2.4+a(-.31,.31),Ne=G*a(.11,.26)*(1-.75*Ae*Ae),Ue=U+zt(ke)*Ne,lt=Z+qt(ke)*Ne,_t=ue+G*(.5+Ae*.4);if(L(se,xe,U,ue+G*(.22+Ae*.48),Z,Ue,_t,lt,Le*(de?.26:.41)),de){L(se,l(dt),Ue,_t,lt,Ue+G*.089*zt(ke-.76),_t+G*a(.05,.26),lt+G*.1*qt(ke-.76),Le*.173);continue}const rt=G*a(.26,.405);for(let at=0;at<3;at++){const ht=at===0?a(1.11,1.82):a(-.87,.87);et(ve,be,Ue,_t,lt,rt,rt,1,ke+at*1.37,ht,a(-1.1,1.1))}}}je=null}const Re=[[12,-18],[-32,-7],[40,-36],[0,-51]];function ze(U,Z){return r(U,Z)>3&&Yt(U)<101&&Yt(Z)<103&&!(Yt(U)<43&&Z>16&&Z<40)&&Math.hypot(U,Z-73)>13&&Tn(U,Z,zs)>4.7&&Tn(U,Z,Hs)>4.7&&!We.some(([G,ne,ue])=>(U-G)**2+(Z-ne)**2<(ue/2+2.5)**2)&&!Re.some(([G,ne])=>(U-G)**2+(Z-ne)**2<81)&&!pe.some(([G,ne])=>(U-G)**2+(Z-ne)**2<6.25)&&!Ja.some(G=>Tn(U,Z,G)<1.8)}for(const[U,Z,G,ne]of[[-15,72,11,"pine"],[-16,68,9,"oak"],[-14,63,7,"dead"],[t?-21:-18,57,6,"dead"],[5,58,8,"oak"],[12,62,13,"pine"],[15,66,7,"oak"],[-22,67,13,"pine"],[-33,48,8,"dead"],[t?-17:-30,42,7,"oak"],[t?-37:-24,50,8,"dead"],[-28,6,9,"dead"],[-17,2,6,"dead"],[-3,-4,8,"oak"],[24,-31,6,"dead"],[34,-9,8,"oak"],[51,-25,8,"dead"],[-26,-22,8,"pine"]])me(U,Z,G,i?ne==="dead"?"dead":"palm":ne);const Ce=[[-71,60,42,14],[-61,37,21,9],[-79,5,19,15],[-87,-55,25,29],[-44,-43,15,7],[-51,-14,18,5],[-44,8,8,4],[-26,-25,16,5],[-16,-52,6,16],[-31,-83,55,13],[-7,48,8,4],[6,59,8,5],[29,55,18,6],[33,77,14,11],[57,44,32,7],[77,15,11,36],[36,3,20,5],[23,-29,8,4],[6,-64,34,5],[70,-84,32,15],[83,-32,28,7],[-25,88,17,12],[-59,81,23,14],[67,86,22,14],[87,68,10,12]];for(const[U,Z,G,ne]of Ce)for(let ue=0;ue<(i?6:32);ue++){const Le=a(0,$t*2),xe=Yo(c()),de=U+qt(Le)*xe*G,be=Z+zt(Le)*xe*ne;if(!ze(de,be))continue;const ye=(8-de)/(81-be);if(be>15&&be<74&&ye>.23&&ye<.82||be>0&&be<12&&de>9&&de<20||t&&be>29&&be<64&&Yt(de-be*.76+54)<7.5||be>46&&de<0&&de>-60&&Yt(de-be+73)<8)continue;const Se=t?a(3.3,8.4):a(4.9,12.8);me(de,be,Se,c()<.13?"dead":i?"palm":c()<(n?.84:.52)?"pine":"oak")}if(!i)for(let U=0;U<470;U++){const Z=U<304,G=Z?a(-103,103):a(-103,-90),ne=Z?a(-104,-81):a(-85,96);if(r(G,ne)<5||Tn(G,ne,Hs)<6||Tn(G,ne,zs)<6)continue;const ue=Fn(G*.045,ne*.047);if(ue<.26)continue;const Le=a(3,8)+6*ue,xe=l(ae),de=I(G,ne)+Le*.44;for(let be=0;be<2;be++)et(le,xe,G,de,ne,Le*.63,Le,1,be*1.57)}const ge=n?[12957853,10656649,7169362]:i?[11573865,12495492,11374940]:[12099669,11181413,8487242,7369524,13939312,9539656];function qe(U,Z,G){const ne=I(U,Z)+G*.315,ue=c()*$t,Le=l(ge);G>.17&&V(U,Z,G*1.29,.31);for(let xe=0;xe<2;xe++)et(ce,Le,U,ne,Z,G*1.63,G,1,ue+xe*1.57,a(-.34,.34),a(-.23,.23))}for(let U=0;U<3240;U++){const Z=U<580,G=Z?a(-15,15):a(-90,90),ne=Z?a(55,88):a(-78,62);if(r(G,ne)<1.5)continue;const ue=Math.hypot(G,ne-73);if(ue<6.36||tn(Tn(G,ne,zs),Tn(G,ne,Hs))<2.5)continue;const Le=Fn(G*.111,ne*.111);if(!(Le<.21||!Z&&Le<.45)){if(U%9===0&&ue>13&&Tn(G,ne,Hs)>4.51&&Tn(G,ne,zs)>4.36){const xe=l(Y),de=I(G,ne)+.51;for(let be=0;be<5;be++)et(ve,xe,G,de,ne,a(1.17,2.26),a(1,1.84),1,be*1.58,a(-.83,.83),a(-1,1))}for(let xe=0;xe<(i||n?2:5);xe++)qe(G+a(-1.2,1.2),ne+a(-.81,.81),a(.29,.88)*Le)}}for(let U=0;U<2690;U++){const Z=U<1100,G=Z?a(-11,11):a(-86,86),ne=Z?a(60,84):a(-77,60);if(r(G,ne)<1.7)continue;const ue=Z?a(.019,.19):a(.1,.65),Le=I(G,ne);if(!(Z&&Math.hypot(G,ne-73)<3&&ue>.11)&&(et(we,l(nt),G,Le,ne,ue,ue*a(.34,.91),ue*a(.46,1.2),a(0,$t),a(-.5,.5),a(-.4,.4)),!Z&&U%9===0&&ze(G,ne))){const xe=a(1,3);V(G,ne,xe,.47);for(let de=0;de<3;de++){const be=G+a(-1.5,1.5),ye=ne+a(-1.4,1.4);et(we,l(nt),be,I(be,ye),ye,xe,xe*a(.37,.75),xe*a(.5,1),a(0,$t),a(-.13,.13),a(-.31,.31))}}}for(const U of te){if(!U.matrices.length)continue;const Z=new rf(U.geometry,U.mat,U.matrices.length);Z.name=U.name;const G=new st;for(let ne=0;ne<U.matrices.length;ne++)Z.setMatrixAt(ne,U.matrices[ne]),Z.setColorAt(ne,G.setHex(U.colors[ne]));Z.castShadow=U.shadow,Z.receiveShadow=!0,U.mesh=Z,h.add(Z)}function O(){for(const U of["position","land","color"])X.attributes[U].needsUpdate=!0;X.computeVertexNormals()}O();const _e=[b.slice(),C.slice(),v.slice()];function Te(U,Z=!1){U.destroyed=!Z;let G=0;const ne=U.type==="tree",ue=Ri(Ti(U.x),Ti(U.z))*$t*2,Le=qt(ue),xe=zt(ue),de=I(U.x,U.z),be=new st;for(const[ye,Se]of U.parts){G++;const Ae=ye.matrices[Se];if(be.setHex(ye.colors[Se]),Z)ye.mesh.setMatrixAt(Se,Ae);else{Ae.decompose(Ee.position,Ee.quaternion,Ee.scale);const ke=Ee.position,Ne=Ri(Se,G),Ue=Ri(G,Se+17);if(ne)if(ye===se){const lt=ke.y-de;ke.set(U.x+xe*lt,de+.23+.25*Ne,U.z+Le*lt),Ee.rotation.set(1.47,ue,0,"YXZ")}else Ee.scale.setScalar(1e-4);else{ke.x+=(Ne-.5)*3,ke.z+=(Ue-.5)*3;const lt=I(ke.x,ke.z);ke.y=lt+tn(.94,un(.06,(ke.y-de)*.149))*(.4+Ue),Ee.scale.y=tn(.74,Ee.scale.y),Ee.scale.x=tn(3.8,Ee.scale.x),Ee.scale.z=tn(3.8,Ee.scale.z),Ee.rotation.set((Ue-.5)*1.03,Ne*$t,(Ri(Se+5,G)-.5)*1.17)}Ee.updateMatrix(),ye.mesh.setMatrixAt(Se,Ee.matrix),be.multiplyScalar(.44)}ye.mesh.setColorAt(Se,be),ye.mesh.instanceColor.needsUpdate=!0,ye.mesh.instanceMatrix.needsUpdate=!0}}function Xe(U,Z,G){const ne=Math.ceil(G/y)+2,ue=Math.round(U/y)+E,Le=Math.round(Z/y)+E,xe=un(1,ue-ne),de=tn(x-2,ue+ne),be=un(1,Le-ne),ye=tn(x-2,Le+ne),Se=X.attributes.normal.array;for(let Ae=be;Ae<=ye;Ae++)for(let ke=xe;ke<=de;ke++){const Ne=(Ae*x+ke)*3+1,Ue=_e[0][Ne];b[Ne]=tn(Ue+.45,un(Ue-1.32,b[Ne]))}for(let Ae=be;Ae<=ye;Ae++)for(let ke=xe;ke<=de;ke++){const Ne=(Ae*x+ke)*3+1,Ue=b[Ne-3]-b[Ne+3],lt=b[Ne-x*3]-b[Ne+x*3],_t=1/Math.hypot(Ue,2*y,lt);Se[Ne-1]=Ue*_t,Se[Ne]=2*y*_t,Se[Ne+1]=lt*_t}for(const Ae of["position","land","color","normal"])X.attributes[Ae].needsUpdate=!0}function fe(U,Z,G=8){const ne=tn(8,un(2.4,G*.71));V(U,Z,ne,.96,tn(1.18,ne*.16),1.5),Xe(U,Z,ne);let ue=0;for(const Le of $)!Le.destroyed&&Math.hypot(U-Le.x,Z-Le.z)<=G+Le.r&&(Te(Le),Le.type==="building"&&ue++);return ue}function he(){b.set(_e[0]),C.set(_e[1]),v.set(_e[2]),O();for(const U of $)U.destroyed&&Te(U,!0)}function Ve(){s.remove(h);for(const U of u)U.dispose();for(const U of te)U.mesh?.dispose(),U.mat.dispose();for(const U of new Set(te.map(Z=>Z.geometry)))U.dispose();X.dispose(),p.dispose()}return{height:I,destroy:fe,reset:he,dispose:Ve}}const br=new N;function On(s,e,t,n,i,r){const o=2*Math.PI*i/4,c=Math.max(r-2*i,0),l=Math.PI/4;br.copy(e),br[n]=0,br.normalize();const a=.5*o/(o+c),h=1-br.angleTo(s)/l;return Math.sign(br[t])===1?h*a:c/(o+c)+a+a*(1-h)}class qr extends Qn{constructor(e=1,t=1,n=1,i=2,r=.1){const o=i*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:i,radius:r},o===1)return;const c=this.toNonIndexed();this.index=null,this.attributes.position=c.attributes.position,this.attributes.normal=c.attributes.normal,this.attributes.uv=c.attributes.uv;const l=new N,a=new N,h=new N(e,t,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,g=u.length/6,_=new N,m=.5/o;for(let p=0,y=0;p<u.length;p+=3,y+=2)switch(l.fromArray(u,p),a.copy(l),a.x-=Math.sign(a.x)*m,a.y-=Math.sign(a.y)*m,a.z-=Math.sign(a.z)*m,a.normalize(),u[p+0]=h.x*Math.sign(l.x)+a.x*r,u[p+1]=h.y*Math.sign(l.y)+a.y*r,u[p+2]=h.z*Math.sign(l.z)+a.z*r,f[p+0]=a.x,f[p+1]=a.y,f[p+2]=a.z,Math.floor(p/g)){case 0:_.set(1,0,0),d[y+0]=On(_,a,"z","y",r,n),d[y+1]=1-On(_,a,"y","z",r,t);break;case 1:_.set(-1,0,0),d[y+0]=1-On(_,a,"z","y",r,n),d[y+1]=1-On(_,a,"y","z",r,t);break;case 2:_.set(0,1,0),d[y+0]=1-On(_,a,"x","z",r,e),d[y+1]=On(_,a,"z","x",r,n);break;case 3:_.set(0,-1,0),d[y+0]=1-On(_,a,"x","z",r,e),d[y+1]=1-On(_,a,"z","x",r,n);break;case 4:_.set(0,0,1),d[y+0]=1-On(_,a,"x","y",r,e),d[y+1]=1-On(_,a,"y","x",r,t);break;case 5:_.set(0,0,-1),d[y+0]=On(_,a,"x","y",r,e),d[y+1]=1-On(_,a,"y","x",r,t);break}}static fromJSON(e){return new qr(e.width,e.height,e.depth,e.segments,e.radius)}}const gn=N,si=Math.PI,tt=si/2,{sin:Xt,cos:yn,sqrt:dx,max:us,min:yf}=Math,Vs=new Map,Qa=new Map,Rr=new WeakMap,bt=[-1,1],ot=3684660,Jt=2631715,Qt=5590845,wt=4145202,Mi=8486251,Gs=1448212,Gi=3229258,ou=new Qn,px=new qr(1,1,1,1,.16),mx=new Rl(1,9,6),Fo=new st,hn=new gn,yi=new gn,Oo=new ui,gx=new Wn,_x=new gn(0,-1,0),xx=new gn(0,1,0),Ci=(s,e)=>{const t=Math.imul(s,727)+Math.imul(e,96827),n=Math.imul(t^t>>>9,461845907);return((n^n>>>16)>>>0)/4294967296};function vx(){const e=new Uint8Array(1048576),t=(i,r,o)=>{const c=i*o/512,l=r*o/512,a=Math.floor(c),h=Math.floor(l),u=(a+1)%o,f=(h+1)%o,d=c-a,g=l-h;return(Ci(a,h)*(1-d)+Ci(u,h)*d)*(1-g)+(Ci(a,f)*(1-d)+Ci(u,f)*d)*g};for(let i=0;i<512;i++)for(let r=0;r<512;r++){const o=t(r,i,6)*.51+t(r,i,12)*.22+t(r,i,29)*.17+t(r,i,92)*.1,c=o<.36?[85,90,72]:o<.45?[153,130,99]:o<.53?[161,178,144]:o<.61?[193,194,154]:[237,218,176],l=1+(Ci(r+1,i)-.5)*.38+(t(r,i,68)-.5)*.12,a=(r+i*512)*4;for(let h=0;h<3;h++)e[a+h]=yf(255,c[h]*l);e[a+3]=255}const n=new Jr(e,512,512);return n.minFilter=Hn,n.magFilter=Kt,n.wrapS=n.wrapT=Fi,n.generateMipmaps=!0,n.needsUpdate=!0,n}let Cr,Ko,ec;function Mx(s=!1){if(s){if(!ec){const t=new Uint8Array(1048576);for(let i=0;i<512;i++)for(let r=0;r<512;r++){const o=Ci(r+11,i+103),c=171+Xt(r*si/2)*Xt(i*si/2)*12+o*43+Ci(r>>3,i>>3)*11+Ci(r>>1,i>>1)*13,l=(i*512+r)*4;t[l]=t[l+1]=t[l+2]=c,t[l+3]=255}const n=new Jr(t,512,512);n.minFilter=Hn,n.magFilter=Kt,n.wrapS=n.wrapT=Fi,n.generateMipmaps=n.needsUpdate=!0,ec=new $i({map:n,vertexColors:!0,roughness:.94,metalness:0})}return ec}return Cr||(Cr=new $i({map:vx(),vertexColors:!0,roughness:.84,metalness:.12}),Ko=Cr.clone(),Ko.color.set(7626842),Ko.roughness=1),Cr}function au(s,e,t,n=!1){const i=t===!0,r=t==="chosin",o=e==="blue",c=r&&o,l=r?o?8682852:7041102:o?i?9671785:9013085:i?11311470:9996641,a=r?o?6445897:5461567:o?7435349:8811861,h=r?14539463:o?3048343:12275763,u=r?o?9668716:7698779:o?9801320:10651748,f=[],d=[],g=[],_=[],m=[],p=[],y=[],E=[],x={};let R;const b=(I,V=0,te=0,$=0)=>{R=E.length,E.push(I),x[I]=[V,te,$]};function C(I,V,te,$,D,ee,oe,W,ie=0,De=0,Be=0){if(n&&us(ee,oe,W)<.095)return;const k=f.length/3,se=I.attributes;Fo.set(V);const we=V===l||V===a||V===u,Fe=s==="soldier"&&r?1.76:we?i?s==="soldier"?1.6:.25:.095:.04;ie?.isQuaternion?Oo.copy(ie):Oo.setFromEuler(gx.set(ie,De,Be,"YXZ"));const Ee=.9+Ci(k+5,R)*.2;for(let je=0;je<se.position.count;je++){hn.fromBufferAttribute(se.position,je),hn.set(hn.x*ee,hn.y*oe,hn.z*W).applyQuaternion(Oo),hn.x+=te,hn.y+=$,hn.z+=D,yi.fromBufferAttribute(se.normal,je),yi.set(yi.x/ee,yi.y/oe,yi.z/W).normalize().applyQuaternion(Oo);const et=(.89+.11*yi.y)*Ee*(we?1.25:1.48);g.push(Fo.r*et,Fo.g*et,Fo.b*et),f.push(hn.x,hn.y,hn.z),d.push(yi.x,yi.y,yi.z),_.push((hn.x-.68*hn.z+.19*hn.y)*Fe+R*.17,(hn.y+.44*hn.z+.36*hn.x)*Fe+.15),p.push(R,0,0,0),y.push(1,0,0,0)}if(I.index)for(const je of I.index.array)m.push(k+je);else for(let je=0;je<se.position.count;je++)m.push(k+je)}const v=(...I)=>C(ou,...I),M=(...I)=>C(n?ou:px,...I),S=(...I)=>{n||C(mx,...I)},A=(I,V,te,$,D,ee,oe=0,W=0,ie=0,De=12,Be=1)=>{if(n){if(D<.031&&ee<.22)return;De=6}const k=De+"_"+Be;Qa.has(k)||Qa.set(k,new li(Be,1,1,De)),C(Qa.get(k),I,V,te,$,D,ee,D,oe,W,ie)},F=(I,V,te,$,D=7)=>{const ee=new gn().fromArray(te).sub(new gn().fromArray(V)),oe=ee.length(),W=new ui().setFromUnitVectors(xx,ee.normalize());A(I,(V[0]+te[0])/2,(V[1]+te[1])/2,(V[2]+te[2])/2,$,oe,W,0,0,D)};function X(I,V,te=10,$=0,D=0,ee=0){if(n){if(V.every(k=>k[1]<.046))return;if(V.length>4){const k=V.length-1;V=[V[0],V[Math.round(k*.3)],V[Math.round(k*.7)],V[k]]}te=6,ee=0}const oe=[],W=[],ie=$?8:te;for(let k=0;k<V.length;k++){const[se,we,Fe,Ee=0,je=0]=V[k],et=yf(we*.9,Fe*.9,$);if($)oe.push(we-et,se,Fe+Ee,-we+et,se,Fe+Ee,-we,se,Fe-et+Ee,-we,se,-Fe+et+Ee,-we+et,se,-Fe+Ee,we-et,se,-Fe+Ee,we,se,-Fe+et+Ee,we,se,Fe-et+Ee);else for(let L=0;L<ie;L++){const dt=L*2*si/ie,Ye=ee*(Xt(dt*3+k*.5+R)+.52*yn(dt*4-R*.47-k*.76));oe.push(je+(we+Ye*.36)*yn(dt),se+Ye+ee*.5*Xt(dt+R)*yn(k*.57),(Fe+Ye*.44)*Xt(dt)+Ee)}for(let L=0;k>0&&L<ie;L++){const dt=(k-1)*ie+L,Ye=(k-1)*ie+(L+1)%ie;W.push(dt,dt+ie,Ye,Ye,dt+ie,Ye+ie)}}const De=ie*(V.length-1);for(let k=1;k<ie-1;k++)W.push(0,k,k+1,De,De+k+1,De+k);let Be=new Zt;Be.setAttribute("position",new Nt(oe,3)),Be.setIndex(W),$&&(Be=Be.toNonIndexed()),Be.computeVertexNormals(),C(Be,I,0,0,0,1,1,1,D)}if(s==="soldier"){const I=(D,ee,oe=.006)=>X(D,ee,12,0,0,oe),V=(D,ee,oe=.0035)=>{for(let W=1;W<ee.length;W++)F(D,ee[W-1],ee[W],oe,5)};if(b("torso"),I(l,[[-.102,.184,.126],[-.084,.195,.139],[-.063,.193,.14],[-.037,.205,.148],[.01,.191,.138],[.04,.182,.128],[.078,.178,.128],[.113,.201,.152],[.13,.189,.135],[.15,.203,.146],[.223,.205,.142],[.318,.223,.148],[.387,.226,.151],[.441,.235,.138],[.48,.226,.126],[.526,.147,.102],[.558,.089,.086]],.009),X(Qt,[[.04,.19,.142],[.052,.192,.143],[.093,.192,.147],[.102,.188,.141]],16),v(7497812,0,.073,.148,.069,.052,.018),v(wt,0,.073,.155,.051,.038,.008),!i){I(a,[[.444,.155,.116],[.489,.144,.127],[.523,.119,.133],[.555,.113,.115],[.572,.091,.102]],.004),I(u,[[.518,.123,.126],[.535,.126,.128],[.551,.122,.129]],.003),V(a,[[.004,.089,.143],[.005,.269,.147],[.005,.379,.153],[.006,.479,.131]],.007);for(const D of[.164,.254,.347,.443])A(wt,.004,D,D>.404?.14:.15,.011,.009,tt,0,0,7);for(const D of bt)M(l,D*.092,.36,.131,.122,.114,.027,0,D*.25),M(u,D*.095,.394,.142,.129,.038,.028,0,D*.25,-D*.056),A(a,D*.092,.385,.157,.009,.008,tt,D*.25,0,7)}i&&M(a,0,.328,.065,.39,.332,.202);for(const D of bt){const ee=i?.032:.022;V(Qt,[[D*.141,.368,-.147],[D*.132,.486,-.093],[D*.127,.532,-.038],[D*.128,.538,.027],[D*.135,.485,.096],[D*.146,.382,.128],[D*.153,.255,.12]],ee),v(wt,D*.143,.431,.132,.066,.025,.016,.18,D*.25),M(a,D*.196,.068,-.05,.096,.13,.12),M(a,D*.191,.082,-.052,.104,.038,.134),M(u,D*.104,.238,.178,.098,.164,.072),v(Qt,D*.104,.276,.213,.095,.029,.012),v(wt,D*.104,.222,.218,.019,.094,.011)}M(a,0,.228,.184,.097,.155,.067),v(wt,0,.263,.222,.089,.038,.016),I(u,[[.094,.111,.055,-.221],[.13,.163,.104,-.222],[.175,.192,.129,-.221],[.243,.184,.124,-.219],[.329,.177,.125,-.217],[.353,.19,.126,-.216],[.452,.178,.121,-.212],[.49,.151,.096,-.208],[.512,.098,.062,-.197]]),I(a,[[.125,.119,.047,-.287],[.154,.156,.077,-.283],[.193,.171,.081,-.277],[.312,.161,.088,-.281],[.355,.14,.073,-.276],[.369,.122,.059,-.273]],.004),I(l,[[.333,.163,.069,-.284],[.355,.174,.083,-.282],[.418,.182,.078,-.279],[.464,.159,.059,-.281],[.47,.145,.048,-.283]],.004);for(const D of bt)v(wt,D*.092,.294,-.353,.024,.284,.013),v(wt,D*.092,.447,-.325,.024,.106,.013,.611),v(wt,D*.092,.131,-.327,.024,.081,.013,-.861),v(Mi,D*.092,.327,-.363,.036,.032,.012),v(Qt,D*.092,.327,-.372,.023,.019,.009),v(a,D*.092,.275,-.362,.019,.071,.008,-.093);if(i)v(wt,.182,.405,-.22,.085,.225,.088),F(ot,[.185,.5,-.22],[.187,.897,-.32],.005);else{A(u,0,.514,-.223,.063,.4,0,0,tt,14);for(const D of bt)A(wt,D*.122,.514,-.223,.066,.024,0,0,tt),A(a,D*.201,.514,-.223,.056,.006,0,0,tt),A(u,D*.204,.514,-.223,.043,.008,0,0,tt),A(a,D*.209,.514,-.223,.023,.006,0,0,tt)}b("head");const te=c?11566431:11634025;A(i?wt:a,0,.004,0,.073,.118),X(te,[[.012,.031,.034,.064],[.021,.047,.051,.053],[.034,.061,.069,.035],[.054,.073,.083,.021],[.074,.079,.093,.011],[.092,.085,.101,.005],[.11,.084,.096,.002],[.123,.084,.098,.002],[.137,.085,.105,.003],[.159,.087,.105,.002],[.196,.084,.096],[.226,.067,.086],[.238,.031,.042]],16),i?I(wt,[[.001,.074,.084,.027],[.039,.096,.099,.014],[.059,.093,.093,.014],[.078,.094,.105,.018],[.093,.092,.108,.014]],.003):(I(a,[[-.042,.094,.084],[-.007,.099,.102],[.008,.091,.091],[.021,.081,.089]],.004),S(8933950,0,.051,.104,.026,.005,.004),S(7488305,0,.045,.104,.022,.002,.003),S(12749162,0,.041,.104,.021,.004,.005));for(const D of bt)S(10447182,D*.081,.093,-.007,.014,.031,.018,-.144),S(9132097,D*.031,.111,.09,.023,.011,.008,0,D*.35),S(5914160,D*.032,.119,.094,.023,.005,.006,0,D*.338,.103*D),S(4206631,D*.032,.106,.096,.014,.003,.004,0,D*.309),S(3615525,D*.028,.105,.097,.004,.005,.004),c||V(Qt,[[D*.087,.154,.012],[D*.078,.077,.04],[D*.062,.024,.044],[D*.027,.011,.062]],.01),i&&(M(Jt,.089*D,.115,-.022,.061,.119,.082),A(a,.114*D,.115,-.02,.044,.019,0,0,tt),M(ot,D*.045,.122,.104,.088,.049,.031,0,D*.25),v(Gi,D*.045,.123,.12,.071,.032,.011,0,D*.25));if(X(te,[[.069,.012,.014,.099],[.076,.019,.017,.108],[.084,.015,.022,.107],[.091,.012,.016,.107],[.111,.011,.011,.099],[.128,.008,.009,.097]],9),c){I(a,[[.131,.107,.117],[.148,.112,.122],[.184,.118,.121]],.002),I(l,[[.145,.113,.125],[.189,.119,.129],[.215,.116,.124],[.229,.107,.117],[.247,.079,.099],[.254,.049,.061],[.255,.01,.015]],.003),I(l,[[.028,.069,.041,-.071],[.061,.096,.069,-.06],[.125,.106,.071,-.061],[.168,.113,.067,-.057]],.004),V(a,[[0,.212,.119],[0,.238,.109],[0,.256,.056],[0,.258,.01],[0,.255,-.064],[0,.24,-.107],[0,.207,-.125]],.0024);for(const D of bt)I(5655869,[[.022,.012,.019,-.003,D*.089],[.035,.017,.04,-.006,D*.09],[.07,.021,.065,-.021,D*.095],[.12,.022,.085,-.031,D*.098],[.171,.018,.081,-.031,D*.101],[.18,.016,.061,-.033,D*.105]],.002),I(l,[[.026,.008,.013,-.008,D*.095],[.037,.014,.03,-.009,D*.099],[.071,.016,.053,-.019,D*.106],[.123,.021,.081,-.032,D*.104],[.167,.022,.076,-.026,D*.107],[.19,.016,.064,-.026,D*.106],[.196,.01,.043,-.026,D*.103]],.002),V(a,[[D*.111,.179,.036],[D*.117,.121,.04],[D*.114,.074,.026],[D*.108,.044,.014],[D*.096,.026,-.014]],.0028),V(a,[[D*.096,.027,.003],[D*.074,.012,.037],[D*.061,.004,.079]],.005),A(a,D*.126,.132,-.021,.009,.008,0,0,tt,7);I(7103056,[[.139,.077,.025,.097],[.16,.091,.035,.093],[.181,.089,.031,.098],[.194,.081,.022,.098],[.199,.056,.019,.102]],.001),X(a,[[.137,.072,.044,.114],[.143,.087,.051,.103],[.149,.079,.041,.105]],14)}else X(l,[[.145,.13,.151,.002],[.184,.131,.151],[.242,.112,.132],[.278,.067,.078],[.285,.028,.039]],14),X(wt,[[.142,.133,.153,.001],[.156,.134,.154,.001]],14);i?(v(Qt,0,.192,.141,.062,.065,.021,-.27),v(ot,0,.187,.156,.04,.042,.017,-.27),F(ot,[-.119,.105,.003],[-.067,.048,.139],.006),S(Jt,-.059,.049,.138,.022,.013,.012)):c||X(a,[[.139,.146,.179,.006],[.151,.139,.164,.006]],14);for(const D of bt){if(b("thigh"+D),I(l,[[-.485,.049,.052],[-.448,.078,.077],[-.417,.081,.086],[-.39,.084,.093],[-.369,.079,.085],[-.351,.092,.102],[-.325,.087,.086],[-.279,.097,.106],[-.211,.1,.103],[-.181,.102,.112],[-.139,.098,.106],[-.107,.106,.111],[-.062,.109,.111],[.021,.099,.09]],.012),i&&(M(a,.081*D,-.195,.015,.066,.147,.134),v(u,.112*D,-.158,.015,.018,.043,.142)),b("shin"+D),I(l,[[-.406,.051,.051],[-.34,.053,.056],[-.321,.058,.06],[-.29,.063,.062],[-.273,.061,.06],[-.193,.067,.069,-.008],[-.135,.074,.075,-.011],[-.109,.077,.086,-.008],[-.089,.086,.091],[-.075,.078,.082],[-.051,.084,.09],[.017,.08,.083],[.046,.064,.064]],.007),c){for(let oe=0;oe<5;oe++){const W=.065+oe*.004,ie=-.347+oe*.044;I(oe%2?6840654:a,[[ie-.017,W,W,-.007],[ie-.007,W+.006,W+.006,-.007],[ie+.046,W+.003,W+.004,-.007]],.004)}V(a,[[D*.082,-.118,.006],[D*.096,-.14,.015],[D*.094,-.192,.025]],.008)}i&&(M(Qt,0,-.014,.068,.136,.154,.063),M(wt,0,-.006,.092,.105,.117,.029)),b("boot"+D);const ee=c?4604729:Qt;X(Jt,[[-.104,.063,.128,.055],[-.097,.069,.138,.055],[-.078,.071,.141,.055],[-.071,.069,.14,.055]],14),X(ee,[[-.075,.068,.138,.055],[-.051,.071,.138,.056],[-.034,.069,.134,.055],[-.013,.067,.109,.037],[.005,.065,.084,.011],[.033,.063,.069,0],[.069,.064,.064,-.005],[.083,.067,.067,-.005],[.09,.062,.064,-.005]],14),S(ee,0,-.043,.124,.067,.039,.066,-.104);for(let oe=0;oe<4;oe++)F(wt,[-.035,.003+oe*.014,.093-oe*.007],[.035,.009+oe*.014,.086-oe*.007],.004,5);b("upper"+D),I(l,[[-.348,.059,.064],[-.315,.076,.072],[-.298,.073,.064],[-.267,.08,.077],[-.244,.072,.075],[-.209,.086,.082],[-.186,.078,.08],[-.14,.085,.083],[-.101,.087,.091],[-.082,.082,.084],[-.054,.092,.094],[-.021,.096,.1],[.012,.092,.089],[.043,.078,.079],[.067,.056,.057],[.077,.026,.028]],.008),r||I(h,[[-.162,.09,.091],[-.121,.092,.093]],.002),b("fore"+D),I(l,[[-.243,.05,.047],[-.212,.067,.066],[-.188,.061,.059],[-.158,.071,.067],[-.137,.065,.068],[-.102,.079,.077],[-.067,.071,.069],[-.033,.082,.081],[.009,.081,.073],[.042,.074,.069],[.059,.051,.058]],.008),I(a,[[-.267,.046,.049],[-.258,.051,.055],[-.216,.053,.056],[-.21,.062,.063]],.003),X(Qt,[[-.354,.027,.033,.011],[-.336,.043,.044,.008],[-.307,.047,.05,.003],[-.28,.044,.045,-.002],[-.252,.038,.036,-.002]],9),S(Qt,-D*.037,-.298,.028,.024,.039,.019,.553,D*.09,-D*.258);for(let oe=0;oe<4;oe++)S(oe%2?Qt:4868154,.003,-.337+.002*oe,-.027+oe*.023,.041,.019,.014,0,0,D*.179)}b("rifle");const $=i?ot:7950906;if(v($,0,-.021,-.158,.057,.097,.224,.09),v(Jt,0,-.034,-.265,.061,.137,.033),v(ot,0,.008,.027,.066,.089,.233),i?v(ot,0,-.066,-.016,.046,.114,.054,.32):(v($,0,-.039,.083,.061,.048,.364),v($,0,-.006,.476,.056,.048,.319),A(ot,0,.013,.736,.016,.261,tt),v(ot,0,.041,.824,.017,.056,.036),A(ot,-.053,.01,.039,.012,.077,0,0,tt),S(ot,-.087,.01,.039,.018,.018,.018)),v(i?ot:$,0,.007,.245,.066,.082,.267),A(ot,0,.013,.49,.019,.305,tt,0,0,8),A(Jt,0,.013,.636,.027,.064,tt,0,0,8),v(Gs,0,.043,.356,.016,.092,.029),i){v(ot,0,-.104,.094,.05,.181,.073,-.2),v(wt,0,.055,.139,.039,.022,.405),v(Gs,0,.076,.04,.043,.035,.052),A(Jt,0,.099,.034,.032,.118,tt,0,0,8);for(let D=0;D<6;D++)v(Jt,0,.013,.167+D*.031,.071,.068,.011)}b("binos"),v(ot,0,.001,.001,.14,.05,.108);for(const D of bt)A(Jt,D*.053,0,0,.036,.169,tt,0,0,10,1.32),A(Gi,D*.053,0,.085,.04,.009,tt);if(b("shell"),r){X(a,[[-.089,.021,.021],[-.022,.04,.04],[.083,.042,.042],[.131,.031,.031],[.161,.018,.018]],12,0,tt),A(Mi,0,0,.17,.016,.027,tt,0,0,10,.76),A(wt,0,0,-.135,.017,.127,tt);for(let D=0;D<6;D++){const ee=D*si/3;v(a,.024*yn(ee),.024*Xt(ee),-.162,.033,.004,.07,0,0,ee)}}else A(a,0,0,0,.064,.343,tt),A(12556363,0,0,-.15,.067,.023,tt),A(ot,0,0,.239,.064,.137,tt,0,0,12,.24)}if(s==="tank"||s==="truck"||s==="apc"){const I=!i&&s==="apc",V=s==="tank",te=s==="truck"||I,$=V?1.78:te?1.197:1.41;if(b("hull"),V){X(a,[[.37,.99,2.82,-.16],[.82,1.15,3.46],[1.32,1.23,3.25,-.02]],0,.2),X(l,[[1.017,1.67,3.47],[1.23,1.695,3.59],[1.55,1.59,3.07,-.37]],0,.23);for(const W of bt){v(ot,1.395*W,.82,-.005,.601,.66,6.17);for(let De=0;De<9;De++){const Be=De===0||De===8?.802:.48,k=(De-4)*.776,se=De===0||De===8?.33:.378;A(Jt,1.432*W,Be,k,se,.46,0,0,tt,14),A(a,1.66*W,Be,k,se*.823,.076,0,0,tt,14),A(wt,1.703*W,Be,k,se*.62,.017,0,0,tt),A(l,1.734*W,Be,k,se*.359,.076,0,0,tt,10);for(let we=0;we<6;we++){const Fe=we*si/3;A(Mi,1.722*W,Be+se*.511*Xt(Fe),k+se*.511*yn(Fe),.022,.032,0,0,tt,5)}}const ie=[[-3.446,.73],[-3.345,.451],[-2.572,.07],[2.601,.07],[3.335,.426],[3.451,.671],[3.41,1.139],[-3.406,1.139],[-3.446,.73]];for(let De=1;De<ie.length;De++){const[Be,k]=ie[De-1],se=ie[De][0]-Be,we=ie[De][1]-k,Fe=Math.hypot(se,we),Ee=-Math.atan2(we,se),je=Math.ceil(Fe/.183);v(Jt,W*1.411,k+we/2,Be+se/2,.61,.078,Fe,Ee);for(let et=0;et<je;et++){const L=(et+.5)/je;v(ot,1.41*W,k+L*we,Be+L*se,.646,.126,.88*Fe/je,Ee),v(Mi,1.731*W,k+L*we,Be+L*se,.049,.069,.59*Fe/je,Ee)}}v(wt,W*1.726,1.256,0,.151,i?.44:.173,6.53);for(let De=0;i&&De<8;De++){const Be=(De-3.5)*.82;v(De%3===0?a:l,W*1.764,1.155,Be,.147,.65,.802),v(a,W*1.834,.894,Be,.031,.067,.772);for(const k of bt)v(Mi,W*1.841,1.36,Be+.299*k,.015,.049,.055)}v(a,W*1.425,1.501,-.117,.713,.097,6.52);for(let De=0;De<4;De++)v(l,W*1.431,1.562,-2.77+.96*De,.562,.104,.921),v(wt,W*1.43,1.627,-2.77+.96*De,.198,.04,.042);v(wt,W*.665,1.561,-2.606,1.056,.069,1.317);for(let De=0;De<12;De++)v(a,W*.665,1.607,-3.182+De*.105,1.014,.057,.055,.36);A(a,W*.569,1.561,1.973,.317,.066,0,0,0,14),v(l,W*.567,1.618,2.096,.348,.064,.127),v(Gi,W*.567,1.621,2.162,.306,.051,.018),v(12208940,W*1.492,1.378,-3.482,.234,.088,.06),v(a,W*1.47,1.411,3.088,.486,.264,.621,.23),A(ot,W*1.461,1.379,3.397,.108,.068,tt),A(16309665,W*1.461,1.379,3.431,.083,.015,tt)}if(b("turret",0,1.56,.03),A(ot,0,.036,0,1.235,.134,0,0,0,18),i){X(l,[[.074,1.39,1.63,-.089],[.23,1.52,1.851,-.039],[.719,1.271,1.553,-.167],[.763,1.221,1.521,-.168]],0,.61);for(const W of bt){for(let ie=0;ie<5;ie++)v(ie%2?l:a,W*1.44,.391,-1.427+ie*.506,.244,.532,.49,0,0,W*.196),v(Mi,W*1.547,.484,-1.43+ie*.506,.024,.043,.247);for(let ie=0;ie<4;ie++)v(a,W*.822,.363,1.596-ie*.065,.277,.126,.213,-.443,-W*.336);v(a,W*.815,.5,1.478,.919,.62,.438,-.438,W*-.469);for(let ie=0;ie<3;ie++)A(ot,W*(1.334+.09*ie),.616,.659,.069,.424,.74,W*.54);F(ot,[W*1.146,.628,-1.269],[W*1.213,2.229,-1.521],.013)}v(a,0,.34,-1.92,2.41,.444,.515);for(let W=0;W<6;W++)v(l,(W-2.5)*.39,.583,-1.927,.362,.071,.499);for(let W=0;W<3;W++)v(wt,0,.159+.172*W,-2.219,2.566,.047,.057)}else{X(l,[[.064,1.243,1.482,-.09],[.286,1.435,1.536,-.13],[.679,1.235,1.345,-.16],[.831,.943,1.126,-.149]],16);for(const W of bt)A(a,W*1.326,.441,-.55,.183,1.176,tt);A(u,0,.552,-1.534,.219,1.654,0,0,tt)}const D=i?.767:.831;for(const W of bt){const ie=W*.615;A(wt,ie,D,-.379,.391,.076,0,0,0,18),A(a,ie,D+.06,-.379,.358,.108,0,0,0,18),A(l,ie,D+.119,-.379,.296,.04,0,0,0,18),v(wt,ie,D+.16,-.473,.172,.047,.059),v(a,ie,D+.105,.245,.347,.256,.288),v(Gi,ie,D+.135,.396,.257,.106,.021),i&&v(h,W*1.57,.354,-.405,.02,.168,.305)}A(ot,-.847,D+.266,-.166,.042,.455),v(ot,-.847,D+.467,.024,.148,.137,.574),v(Qt,-.699,D+.442,.075,.199,.226,.262),A(Jt,-.847,D+.471,.69,.028,.827,tt),v(a,0,.414,1.489,.832,.616,.721),A(ot,0,.426,1.805,.311,.469,tt);const ee=i?1:.805,oe=i?[[.231,2.122,.434,a],[.186,2.833,1.109,l],[.222,3.545,.469,a],[.133,5.113,2.841,l],[.168,6.458,.197,a],[.104,6.562,.019,Gs]]:[[.164,2.152,.706,a],[.101,4.318,3.673,l],[.147,6.308,.381,ot],[.092,6.512,.022,Gs]];for(const[W,ie,De,Be]of oe)A(Be,0,.415+.034*ie,1.82+ee*(ie-1.82),W,De*ee,-.034+tt,0,0,14);if(i)for(const W of[2.398,3.249,3.882,4.88,5.894])A(wt,0,.415+.034*W,1.82+ee*(W-1.82),W<3.4?.19:.14,.055,tt-.034)}else{if(te){v(ot,0,.735,-.053,1.659,.34,6.265),v(a,0,1.136,-1.122,2.376,.219,4.239);for(let W=0;W<4;W++)v(a,0,1.301+W*.141,-1.122,2.402,.125,4.24);if(I){v(l,0,1.726,-1.123,2.319,.821,4.229),v(ot,0,2.124,-1.123,2.156,.062,4.011);for(const W of bt){v(a,W*.829,2.179,-1.281,.391,.164,3.418),v(ot,W*1.029,.535,-1.447,.441,.989,3.394);for(let ie=0;ie<6;ie++)A(Jt,W*1.162,.387,-2.81+ie*.545,.271,.21,0,0,tt),A(a,W*1.267,.387,-2.81+ie*.545,.196,.053,0,0,tt);for(let ie=0;ie<19;ie++)v(Qt,W*1.087,.069,-3.043+ie*.177,.447,.129,.149)}A(wt,0,2.396,.546,.056,.606),v(ot,0,2.689,.741,.136,.169,.63),A(ot,0,2.711,1.466,.035,.888,tt),v(l,.185,2.626,.76,.205,.216,.291)}else{const W=i?2.96:2.83;X(u,[[1.839,1.196,2.13,-1.116],[W-.293,1.18,2.103,-1.116],[W-.067,.926,2.074,-1.116],[W,.336,2.067,-1.116]],0,.031),v(wt,0,2.175,-3.249,1.933,.782,.032),v(a,0,2.162,-3.275,1.849,.758,.035);for(const ie of bt){for(let De=0;De<7;De++){const Be=-3.193+De*.686;v(Qt,ie*1.197,1.53,Be,.092,.632,.071),v(a,ie*1.19,(1.825+W-.272)*.5,Be,.055,W-.272-1.825,.062),F(a,[ie*1.198,W-.284,Be],[ie*.921,W-.053,Be],.027),F(a,[ie*.921,W-.053,Be],[0,W+.011,Be],.027)}v(a,ie*.794,.746,-3.247,.542,.189,.154),v(12008488,ie*.794,.756,-3.333,.247,.094,.038),v(a,ie*.917,.645,-.083,.411,.474,1.073),v(ot,ie*1.107,.686,1.183,.335,.114,.86)}}const ee=i?2.189:1.856,oe=i?2.102:1.434;v(l,0,1.387,ee,2.275,.884,oe),v(Gi,0,2.023,ee,2.139,.89,oe-.06),v(a,0,2.521,ee,2.273,.135,oe+.04),v(l,0,2.146,ee+oe/2,.062,.644,.085),v(a,0,2.119,ee-oe/2,2.21,.773,.091);for(const W of bt){for(const ie of bt)v(l,W*1.069,2.087,ee+ie*(oe*.5-.056),.14,.814,.152);v(l,W*1.091,2.089,ee-.431,.109,.791,.112),v(a,W*1.171,1.528,ee+.074,.099,.606,1.04),v(ot,W*1.226,1.65,ee-.308,.039,.053,.182),v(h,W*1.227,1.514,ee,.019,.13,.292),v(a,W*1.012,1.172,2.287,.586,.134,1.388),F(ot,[W*1.091,2.356,ee+.51],[W*1.391,2.222,ee+.572],.026),v(Jt,W*1.372,2.102,ee+.591,.147,.29,.091)}v(a,0,1.388,2.913,1.658,.572,.856),v(Jt,0,1.309,3.351,1.467,.494,.039);for(let W=0;W<13;W++)v(a,(W-6)*.113,1.316,3.382,.05,.475,.039);v(ot,0,.844,3.323,2.478,.229,.18);for(const W of bt)A(ot,W*.945,1.296,3.268,.16,.142,tt),A(14800559,W*.945,1.296,3.347,.126,.029,tt)}else{X(a,[[.453,.956,2.82],[1.117,1.32,3.309],[1.483,1.446,3.367],[2.15,1.158,2.794,-.261]],0,.265),X(l,[[1.594,1.437,3.296],[2.164,1.184,2.817,-.256]],0,.262);for(const ee of bt){for(let oe=0;oe<5;oe++){const W=-2.53+oe*1.01;v(oe%2?a:l,ee*1.378,1.69,W,.132,.589,.974,0,0,ee*.341),v(ot,ee*1.348,1.904,W,.071,.094,.276,0,0,ee*.341)}v(a,ee*1.358,1.198,0,.358,.196,5.946),v(h,ee*1.444,1.732,-.518,.039,.131,.386,0,0,ee*.341),A(a,ee*.659,2.176,1.764,.365,.087),v(a,ee*.666,2.267,1.949,.53,.149,.144),v(Gi,ee*.666,2.274,2.024,.461,.081,.028),v(wt,ee*.591,2.178,-1.91,1.046,.081,1.625),v(l,ee*.591,2.24,-1.91,.997,.062,1.58);for(let oe=0;oe<3;oe++)v(Mi,ee*1.029,2.283,-2.557+oe*.648,.128,.066,.125);A(ot,ee*1.047,1.713,3.127,.131,.153,tt),A(15064234,ee*1.047,1.713,3.21,.103,.014,tt),v(a,ee*.493,1.435,-3.272,.955,1.019,.116,.133),v(wt,ee*.206,1.429,-3.347,.099,.24,.115,.133)}b("turret",0,2.168,.231),A(wt,0,.031,0,.87,.135,0,0,0,14),X(l,[[.051,.776,.846],[.24,.864,.866],[.571,.692,.661]],0,.241),A(a,.118,.608,-.128,.361,.127),v(Qt,.348,.698,.395,.345,.253,.29),v(Gi,.348,.719,.544,.272,.134,.023),v(a,-.075,.352,.862,.517,.391,.33),A(ot,-.073,.365,1.588,.091,1.336,tt-.046),A(a,-.073,.419,2.726,.057,1.316,tt-.046),A(ot,-.073,.446,3.311,.082,.196,tt-.046),F(ot,[-.497,.501,-.506],[-.487,1.78,-.64],.011)}const D=I?[2.311]:te?[-2.456,-1.239,2.311]:[-2.187,-.731,.731,2.187];for(const ee of D){b("axle"+ee,0,.55,ee),A(ot,0,0,0,.116,$*1.664,0,0,tt);for(const oe of bt){const W=$-.16;A(Jt,oe*W,0,0,.535,.425,0,0,tt,18),A(ot,oe*(W+.211),0,0,.402,.038,0,0,tt,18),A(a,oe*(W+.235),0,0,.319,.062,0,0,tt,16),A(wt,oe*(W+.267),0,0,.219,.032,0,0,tt,14),A(l,oe*(W+.304),0,0,.139,.104,0,0,tt,12);for(let ie=0;ie<22;ie++){const De=si*ie/11;v(3487022,oe*W,.539*yn(De),.539*Xt(De),.445,.051,.111,De,0,.135)}for(let ie=0;ie<8;ie++)A(Mi,oe*(W+.303),.18*yn(ie*si/4),.18*Xt(ie*si/4),.021,.04,0,0,tt,6)}}}}if(s==="stretcher"){b("cot"),v(u,0,0,0,.608,.038,1.896);for(const I of bt){F(9858115,[I*.313,.019,-1.426],[I*.313,.019,1.426],.027,10);for(const V of bt)v(Qt,I*.308,.016,V*.868,.065,.071,.081),F(Qt,[I*.313,.019,V*1.102],[I*.313,.019,V*1.336],.032,9);v(7424816,0,-.037,I*.744,.687,.053,.071),M(Qt,I*.115,.108,.81,.144,.239,.268)}M(a,0,.066,-.707,.423,.106,.319),S(12421734,0,.172,-.729,.112,.112,.137),S(4010792,0,.163,-.775,.116,.116,.112),v(15720902,0,.238,-.769,.216,.067,.073,-.118);for(const I of bt)v(wt,I*.045,.271,-.704,.05,.008,.01);S(11830119,0,.275,-.677,.014,.017,.028),X(l,[[-.625,.108,.092,-.157],[-.562,.214,.127,-.157],[-.489,.249,.146,-.157],[-.335,.24,.143,-.162],[-.232,.247,.13,-.143],[-.121,.207,.127,-.149],[.056,.215,.13,-.148],[.199,.197,.115,-.157],[.291,.189,.123,-.169],[.474,.171,.114,-.131],[.683,.151,.09,-.117],[.751,.13,.067,-.129]],14,0,tt);for(const I of bt)S(a,I*.216,.196,-.339,.078,.093,.227,.023,-.133*I),S(a,I*.128,.313,-.271,.073,.063,.171,.458,I*.827),M(Qt,I*.034,.359,-.169,.104,.068,.098,.131),S(a,I*.102,.156,.283,.103,.121,.341,.05);S(12891800,0,.191,-.598,.149,.101,.066);for(let I=0;I<3;I++)S(u,0,.228-I*.006,.114+.232*I,.202-.015*I,.036,.023,-.024,I%2?.116:-.101)}if(s==="drone"){b("body"),M(ot,0,.224,0,.295,.166,.481),M(a,0,.303,-.029,.232,.117,.379),A(Jt,0,.116,.166,.103,.127),M(ot,0,.085,.171,.174,.17,.166),A(Gs,0,.083,.252,.062,.086,tt),A(Gi,0,.083,.299,.053,.015,tt);for(const I of bt){F(ot,[I*.068,.17,-.093],[I*.171,.024,-.142],.015),F(ot,[I*.068,.17,.093],[I*.171,.024,.142],.015),F(Jt,[I*.171,.024,-.213],[I*.171,.024,.213],.018);for(const V of bt){const te=I*.426,$=V*.372;F(Jt,[I*.092,.212,V*.094],[te,.297,$],.034,10),A(ot,te,.297,$,.068,.116),A(h,te,.279,$,.07,.021),A(Gs,te,.356,$,.023,.074)}}for(const I of bt)for(const V of bt)b("rotor"+I+"_"+V,I*.426,.382,V*.372),v(Jt,0,0,0,.641,.011,.049),v(ot,0,0,0,.051,.012,.641),A(Mi,0,.008,0,.021,.031)}const q=new Zt;return q.setAttribute("position",new Nt(f,3)),q.setAttribute("normal",new Nt(d,3)),q.setAttribute("color",new Nt(g,3)),q.setAttribute("uv",new Nt(_,2)),q.setAttribute("skinIndex",new xl(p,4)),q.setAttribute("skinWeight",new Nt(y,4)),q.setIndex(m),{geometry:q,bones:E,pivots:x}}const tc=new gn,ri=new gn,Bo=new gn,cu=new gn,lu=new gn,Wi=new gn,hu=new gn,ti=new gn,ko=new gn;function uu(s,e,t){s.position.copy(e),s.quaternion.setFromUnitVectors(_x,ri.subVectors(t,e).normalize())}function fu(s,e,t,n,i,r,o,c,l){ri.subVectors(n,t);const a=us(.001,ri.length());ri.divideScalar(a);const h=(i*i-r*r+a*a)/(2*a);Bo.set(o,c,l),Bo.addScaledVector(ri,-Bo.dot(ri)).normalize(),tc.copy(t).addScaledVector(ri,h).addScaledVector(Bo,dx(us(0,i*i-h*h))),uu(s,t,tc),uu(e,tc,n)}function Ws(s,e,t,n,i=0,r=0,o=0){s.position.set(e,t,n),s.rotation.set(i,r,o,"YXZ")}function Si(s,e,t,n,i){return s.set(t,n,i).applyQuaternion(e.quaternion).add(e.position)}function yx(s,e,t){const n=s.bones,i=t==="carry",r=t==="crew",o=r?Xt(.85*e+s.phase):0,c=t==="run"||t==="move",l=t==="aim",a=t==="prone",h=t==="dead",u=a||h,f=t==="load",d=t==="observe",g=e*10.67+s.phase,_=Xt(g),m=Xt(e*2.38+s.phase)*.009,p=(1+yn(e*3.14+s.phase))*.5,y=f?.5+.51*p:c?.34:u?h?1.578:1.24:l?.253:i?.128:.096,E=i?.887+.021*yn(2*g):u?h?.229:.22:l?.512:f?.78-.185*p:c?.84+.057*yn(2*g):.932+m,x=u?-.204:l?-.138:f?-.179:c?-.09:0,R=c?.067*_:f?.218*p:h?.109:l?-.103:.028*Xt(e*1.467+s.phase);Ws(n.torso,.028*o,E,x,y+(h?0:m)+(r?.093:0),R+.086*o,h?-.24:c?.055*_:o*.042),Si(lu,n.torso,0,.543,.016),n.head.position.copy(lu),n.head.rotation.set(h?1.51:a?.33:c?.13:f?.291+.308*p:l?.097:r?.214+.11*o:.012+m,h?-1.282:d?.084*Xt(e+s.phase):c?.08*_:l?-.09:.341*Xt(e*1.247+s.phase),h?-.1:a||l?.106:0,"YXZ");for(const b of bt){const C=n["boot"+b];Si(hu,n.torso,.105*b,0,0);let v=0;if(u)Wi.set(b*(h?b>0?.519:.137:.269),.115,-1.001+(h&&b===1?.083:0)),v=.521;else if(l)b===1?Wi.set(.198,.104,.298):(Wi.set(-.183,.214,-.53),v=1.22);else if(i){const M=us(0,yn(g)*b);Wi.set(b*.14,.105+.096*M,b*.231*_),v=.245*M}else if(c){const M=_*b,S=us(0,yn(g)*b);Wi.set(b*.122,.105+.318*S+.093*us(0,-M),M*.367-.105-.134*S),v=.83*S+.326*us(0,-M)}else Wi.set(b*(f?.292:.186),.106,b*(f?.095:.107));fu(n["thigh"+b],n["shin"+b],hu,Wi,.442,.406,u?b*.5:b*.16,u?-1:0,1),C.position.copy(Wi),C.rotation.set(v,u?b*.92:b*.148,u?b*.381:0)}n.shell.scale.setScalar(f?1:1e-4),n.binos.scale.setScalar(d?1:1e-4),n.rifle.scale.setScalar(d||f||i||r?1e-4:1);for(const b of[n.rifle,n.shell,n.binos])b.scale.x<.01&&b.position.copy(n.torso.position);d?(Si(cu,n.head,0,.108,.221),n.binos.position.copy(cu),n.binos.quaternion.copy(n.head.quaternion)):f?Ws(n.shell,.18*p,E+.334-.411*p,.542+.074*(1-p),-.441*p,-.388+.463*p,.147*p):h?Ws(n.rifle,-.546,.072,.323,0,-.431,tt):a?Ws(n.rifle,-.113,.367+m,.563,-.024,-.031):l?Ws(n.rifle,-.091,E+.514+m,x+.435,-.038,-.056):!i&&!r&&Ws(n.rifle,-.066,E+.372+m,x+.34+.142*y,c?.32+.056*_:.426,c?1.029-.089*_:1.105,-.107);for(const b of bt)Si(ko,n.torso,.205*b,.456,0),r?Si(ti,n.torso,b*(.159+.021*o),b>0?.114+.073*o:.032-.022*o,.191+.021*o):i?ti.set(.313*b,E-.14,0):d?Si(ti,n.binos,.098*b,-.018,.002):f?Si(ti,n.shell,b*.074,-.021,b*.101):h?ti.set(b*(b>0?.619:.399),.075,b>0?.063:.577):b<0?Si(ti,n.rifle,0,-.06,-.009):Si(ti,n.rifle,.017,-.027,.233),ri.subVectors(ti,ko),ri.lengthSq()>.618*.618&&ti.copy(ko).addScaledVector(ri.normalize(),.618),fu(n["upper"+b],n["fore"+b],ko,ti,.319,.301,b*(a?.323:.609),h?0:-1,h?-.8:a?-.11:-.37)}let Sx=0;function Sf(s,e,t=!0){const n=s+":"+e+":"+t;Vs.has(n)||Vs.set(n,au(s,e,t));const{geometry:i,bones:r,pivots:o}=Vs.get(n),c=new Zn;c.name=e+"_"+s;const l=new Yc(i,Mx(t==="chosin"&&(s==="soldier"||s==="stretcher"))),a={},h=r.map(_=>{const m=new Ml;return m.name=_,a[_]=m,l.add(m),m}),u=new la(h);l.bind(u),l.name=c.name+"_rig",l.castShadow=l.receiveShadow=!0,l.boundingSphere=new Jn(new gn(0,s==="soldier"?.83:1,0),s==="soldier"?1.91:s==="drone"?1.51:s==="tank"?7.6:5.44);const f=[];for(const _ of h)_.position.fromArray(o[_.name]),_.name.startsWith("axle")&&f.push(_);const d=++Sx*2.3999632%(2*si),g={bones:a,mesh:l,type:s,phase:d,pivots:o,axles:f,previous:null};if(Rr.set(c,g),s==="soldier"){const _=n+":distant";Vs.has(_)||Vs.set(_,au(s,e,t,!0));const m=new Yc(Vs.get(_).geometry,l.material);m.name=l.name+"_distant",m.bind(u,new ft),m.boundingSphere=l.boundingSphere,m.castShadow=m.receiveShadow=!0;const p=new Hp;p.addLevel(l,0),p.addLevel(m,18,.09),c.add(p)}else c.add(l);return c.userData.dispose=()=>{u.dispose(),Rr.delete(c)},s==="stretcher"&&(g.team=bt.map(_=>{const m=Sf("soldier",e,t);return m.position.z=_*1.221,Rr.get(m).phase=d,c.add(m),m}),c.userData.dispose=()=>{for(const _ of g.team)_.userData.dispose();u.dispose(),Rr.delete(c)}),qs(c,0,"idle"),c}function qs(s,e,t="idle"){const n=Rr.get(s);if(!n)return;const{type:i,bones:r,phase:o,mesh:c,pivots:l}=n,a=t==="dead",h=t==="move"||t==="run";if(!(a&&n.previous==="dead")){if(n.previous=t,i==="soldier"){yx(n,e,t);return}if(i==="stretcher"){const u=h?e*.63:0;for(const f of n.team)qs(f,u,a?"dead":"carry");r.cot.position.y=a?.072:.728+.021*yn(2*(u*10.67+o));return}if(c.material=a?Ko:Cr,i==="drone"){const u=a?1.034:h?.159:.048*Xt(4*e+o),f=a?-.368:.037*yn(3.56*e+o);c.rotation.set(u,0,f);for(const d of bt)for(const g of bt)r["rotor"+d+"_"+g].rotation.y=a?d*g*.4:e*93.7*d*g+o;return}c.rotation.set(a?.039:h?.018*Xt(10*e+o):0,0,a?-.095:h?.015*yn(7*e+o):0),c.position.y=a?-.157:h?.031*Xt(12*e+o):0,r.turret&&(r.turret.position.fromArray(l.turret),a?(r.turret.position.x-=.494,r.turret.position.y+=.153,r.turret.position.z-=.189,r.turret.rotation.set(.34,1.113,-.252,"YXZ")):r.turret.rotation.set(-.015,t==="aim"?.012*Xt(1.24*e+o):.183*Xt(e*.52+o),0,"YXZ"));for(const u of n.axles)u.rotation.x=h?e*7:0,u.rotation.z=a?.14*Xt(u.position.z*2):0}}const bi=(s,e,t)=>new N(s,e,t),St=(s,e)=>s+Math.random()*(e-s);function zo(s,e=!1){const t=document.createElement("canvas"),n=192;t.width=t.height=n;const i=t.getContext("2d"),r=i.createImageData(n,n);function o(a,h){let u=Math.sin(a*43+h*177.9+s)*43758.5453;return u-Math.floor(u)}function c(a,h){const u=Math.floor(a),f=Math.floor(h);let d=a-u,g=h-f;return d=d*d*(3-2*d),g=g*g*(3-2*g),(o(u,f)*(1-d)+o(u+1,f)*d)*(1-g)+(o(u,f+1)*(1-d)+o(u+1,f+1)*d)*g}for(let a=0;a<n;a++)for(let h=0;h<n;h++){const u=h/n,f=a/n,d=Math.hypot(u-.5,f-.5)*2,g=4*(a*n+h);let _=0;for(let y=3,E=.54;y<185;y*=2,E*=.5)_+=E*c(u*y,f*y);const m=e?Math.exp(-d*d*8)*Math.max(0,1-d):ln((1-d*1.24+(_-.47)*1.34)*1.75,0,1)*ln(7*(1-d),0,1),p=e?255:ln(60+240*_+65*(.55-f),0,255);r.data.set([p,p,p,255*m],g)}i.putImageData(r,0,0);const l=new ha(t);return l.colorSpace=Wt,l}function bx(s){const e=[zo(1),zo(3),zo(7)],t=zo(0,!0),n=[],i=[],r=[],o=new Tl(.12,0),c=new $i({color:3549217}),l=new ci({color:16760168,toneMapped:!1}),a=new Qn(.03,.03,.48),h=new pf(16756569,0,26);s.add(h);let u=0;function f(y,E,x,R,b,C,v,M=!1,S=.9){let A=n.pop();A||(A=new zp(new nf({transparent:!0,depthWrite:!1,fog:!0})),s.add(A)),A.visible=!0,A.position.copy(y),A.scale.setScalar(x),A.material.color.set(C),A.material.map=M===!0?t:e[Math.floor(St(0,3))],A.renderOrder=M?2:1,A.material.toneMapped=!M,A.material.blending=M?ac:ds,A.material.rotation=St(-3.14,3.14),A.material.opacity=v,i.push({m:A,v:E,s:x,b:R,life:b,density:v,hot:M,t:0,rot:St(-.55,.55),drag:S})}function d(y,E=1,x=!1,R=!1){const b=E*(R?.64:1);if(!x){u=Math.min(.46,u+.27*b),h.position.copy(y),h.position.y+=1,h.intensity=780*b,f(y,bi(0,.5,0),9*b,28*b,.42,16764548,1,!0);for(let C=0;C<12;C++){let v=bi(St(-7,7),St(.3,12),St(-7,7)).multiplyScalar(b);f(y,v,St(1,3)*b,St(4,12)*b,St(.32,.93),C%3?16738065:16773033,1,!0,2.6)}for(let C=0;C<(R?3:16);C++){const v=C*2.4,M=bi(Math.cos(v)*5,St(2,12),Math.sin(v)*5).multiplyScalar(b);f(y,M,1.1*b,St(2.5,6.4)*b,St(.46,1.25),C%3===0?16768363:16141319,.88,2,1.52)}for(let C=0;C<(R?4:42);C++){let v=C%3===0||R;const M=new nn(v?a:o,v?l:c);M.position.copy(y),M.scale.setScalar(St(.3,1.7)*b),s.add(M),r.push({m:M,v:bi(St(-10,10),St(2,17),St(-10,10)).multiplyScalar(b),life:St(.4,1.95),spark:v})}}for(let C=0;C<(R?10:28);C++){const v=C*2.4,M=C%3===1,S=St(1.4,11)*b,A=bi(S*Math.cos(v),M?St(.1,1.6):St(2,12),S*Math.sin(v)),F=x?15658730:R?15064005:M?12293747:C%2?5456954:2828324;f(y,A,.6*b,St(4,10)*b*(x?1.55:1),x?St(12,21):St(3,8)*(R?.55:1),F,.88,!1,1.55)}if(!x&&!R)for(let C=0;C<8;C++){const v=bi(St(-8,8),St(6,17),St(-8,8)).multiplyScalar(b);for(let M=1;M<8;M++)f(y,v.clone().multiplyScalar(M/6),.34,St(.7,2.2)*b,St(1.25,2.45),6902337,.95,!1,1.7)}}function g(y,E=1){const x=bi(St(-.2,1.3),St(1.6,2.8),St(-.45,.45));f(y,x.clone().multiplyScalar(1.52),1.34*E,2.4*E,St(.63,.95),Math.random()<.75?16735244:16759085,.93,2),f(y,x,1.3*E,5*E,St(4,8),Math.random()<.5?2630946:5064514,.84,!1,.15)}function _(y,E){f(y,bi(.2,.16,0),.16,E?1.53:.62,E?2.6:1.4,15656144,E?.8:.38),f(y,bi(0,0,0),E?2:.77,.14,.16,16750919,.82,!0)}function m(y){u*=Math.exp(-8*y),h.intensity*=Math.exp(-10*y);for(let E=i.length-1;E>=0;E--){const x=i[E],{m:R,v:b}=x;if(x.t+=y,x.t>x.life){R.visible=!1,n.push(R),i.splice(E,1);continue}const C=x.t/x.life;R.position.addScaledVector(b,y),b.multiplyScalar(Math.exp(-y*x.drag)),x.hot||(b.x+=y*.78,b.y+=y*.44),R.scale.setScalar(x.s+(x.b-x.s)*(1-Math.pow(1-C,3))),R.material.opacity=x.density*(x.hot?(1-C)**1.7:1-C**1.32),R.material.rotation+=y*x.rot}for(let E=r.length-1;E>=0;E--){const x=r[E];if(x.life-=y,x.life<0){s.remove(x.m),r.splice(E,1);continue}x.v.y-=15*y,x.m.position.addScaledVector(x.v,y),x.spark?x.m.lookAt(x.m.position.clone().add(x.v)):(x.m.rotation.x+=y*8,x.m.rotation.y+=y*5)}}function p(){for(let y of i)y.m.visible=!1,n.push(y.m);for(let y of r)s.remove(y.m);i.length=r.length=0,u=h.intensity=0}return{blast:d,puff:f,trail:_,fire:g,update:m,clear:p,get kick(){return u}}}function Ex(s,e=!1){const t=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},o={},c=s[0].morphTargetsRelative,l=new Zt;let a=0;for(let h=0;h<s.length;++h){const u=s[h];let f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const d in u.attributes){if(!n.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;r[d]===void 0&&(r[d]=[]),r[d].push(u.attributes[d]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(c!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const d in u.morphAttributes){if(!i.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[d]===void 0&&(o[d]=[]),o[d].push(u.morphAttributes[d])}if(e){let d;if(t)d=u.index.count;else if(u.attributes.position!==void 0)d=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(a,d,h),a+=d}}if(t){let h=0;const u=[];for(let f=0;f<s.length;++f){const d=s[f].index;for(let g=0;g<d.count;++g)u.push(d.getX(g)+h);h+=s[f].attributes.position.count}l.setIndex(u)}for(const h in r){const u=du(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(const h in o){const u=o[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){const d=[];for(let _=0;_<o[h].length;++_)d.push(o[h][_][f]);const g=du(d);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function du(s){let e,t,n,i=-1,r=0;for(let a=0;a<s.length;++a){const h=s[a];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}const o=new e(r),c=new rn(o,t,n);let l=0;for(let a=0;a<s.length;++a){const h=s[a];if(h.isInterleavedBufferAttribute){const u=l/t;for(let f=0,d=h.count;f<d;f++)for(let g=0;g<t;g++){const _=h.getComponent(f,g);c.setComponent(f+u,g,_)}}else o.set(h.array,l);l+=h.count*t}return i!==void 0&&(c.gpuType=i),c}function pu(s,e){if(e===Od)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===jc||e===Xu){let t=s.getIndex();if(t===null){const o=[],c=s.getAttribute("position");if(c!==void 0){for(let l=0;l<c.count;l++)o.push(l);s.setIndex(o),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}const n=t.count-2,i=[];if(e===jc)for(let o=1;o<=n;o++)i.push(t.getX(0)),i.push(t.getX(o)),i.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(i.push(t.getX(o)),i.push(t.getX(o+1)),i.push(t.getX(o+2))):(i.push(t.getX(o+2)),i.push(t.getX(o+1)),i.push(t.getX(o)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const r=s.clone();return r.setIndex(i),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}class Tx extends xs{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Px(t)}),this.register(function(t){return new Lx(t)}),this.register(function(t){return new zx(t)}),this.register(function(t){return new Hx(t)}),this.register(function(t){return new Vx(t)}),this.register(function(t){return new Dx(t)}),this.register(function(t){return new Ux(t)}),this.register(function(t){return new Nx(t)}),this.register(function(t){return new Fx(t)}),this.register(function(t){return new Cx(t)}),this.register(function(t){return new Ox(t)}),this.register(function(t){return new Ix(t)}),this.register(function(t){return new kx(t)}),this.register(function(t){return new Bx(t)}),this.register(function(t){return new Ax(t)}),this.register(function(t){return new Gx(t)}),this.register(function(t){return new Wx(t)})}load(e,t,n,i){const r=this;let o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){const a=Dr.extractUrlBase(e);o=Dr.resolveURL(a,this.path)}else o=Dr.extractUrlBase(e);this.manager.itemStart(e);const c=function(a){i?i(a):console.error(a),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Cl(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(a){try{r.parse(a,o,function(h){t(h),r.manager.itemEnd(e)},c)}catch(h){c(h)}},n,c)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r;const o={},c={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===bf){try{o[xt.KHR_BINARY_GLTF]=new Xx(e)}catch(u){i&&i(u);return}r=JSON.parse(o[xt.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const a=new sv(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});a.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){const u=this.pluginCallbacks[h](a);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),c[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){const u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case xt.KHR_MATERIALS_UNLIT:o[u]=new Rx;break;case xt.KHR_DRACO_MESH_COMPRESSION:o[u]=new jx(r,this.dracoLoader);break;case xt.KHR_TEXTURE_TRANSFORM:o[u]=new qx;break;case xt.KHR_MESH_QUANTIZATION:o[u]=new Yx;break;default:f.indexOf(u)>=0&&c[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}a.setExtensions(o),a.setPlugins(c),a.parse(n,i)}parseAsync(e,t){const n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}}function wx(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}const xt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class Ax{constructor(e){this.parser=e,this.name=xt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){const r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){const t=this.parser,n="light:"+e;let i=t.cache.get(n);if(i)return i;const r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e];let a;const h=new st(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],mn);const u=l.range!==void 0?l.range:0;switch(l.type){case"directional":a=new Ll(h),a.target.position.set(0,0,-1),a.add(a.target);break;case"point":a=new pf(h),a.distance=u;break;case"spot":a=new dm(h),a.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,a.angle=l.spot.outerConeAngle,a.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,a.target.position.set(0,0,-1),a.add(a.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return a.position.set(0,0,0),ni(a,l),l.intensity!==void 0&&(a.intensity=l.intensity),a.name=t.createUniqueName(l.name||"light_"+e),i=Promise.resolve(a),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){const t=this,n=this.parser,r=n.json.nodes[e],c=(r.extensions&&r.extensions[this.name]||{}).light;return c===void 0?null:this._loadLight(c).then(function(l){return n._getNodeRef(t.cache,c,l)})}}class Rx{constructor(){this.name=xt.KHR_MATERIALS_UNLIT}getMaterialType(){return ci}extendParams(e,t,n){const i=[];e.color=new st(1,1,1),e.opacity=1;const r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){const o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],mn),e.opacity=o[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,Wt))}return Promise.all(i)}}class Cx{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){const i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=i.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}}class Px{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:di}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],o=i.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){const c=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Qe(c,c)}return Promise.all(r)}}class Lx{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_DISPERSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:di}extendMaterialParams(e,t){const i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=i.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}}class Ix{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:di}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],o=i.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}}class Dx{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_SHEEN}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:di}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[];t.sheenColor=new st(0,0,0),t.sheenRoughness=0,t.sheen=1;const o=i.extensions[this.name];if(o.sheenColorFactor!==void 0){const c=o.sheenColorFactor;t.sheenColor.setRGB(c[0],c[1],c[2],mn)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,Wt)),o.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}}class Ux{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:di}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],o=i.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(r)}}class Nx{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_VOLUME}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:di}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],o=i.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;const c=o.attenuationColor||[1,1,1];return t.attenuationColor=new st().setRGB(c[0],c[1],c[2],mn),Promise.all(r)}}class Fx{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_IOR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:di}extendMaterialParams(e,t){const i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=i.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}}class Ox{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_SPECULAR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:di}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],o=i.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));const c=o.specularColorFactor||[1,1,1];return t.specularColor=new st().setRGB(c[0],c[1],c[2],mn),o.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,Wt)),Promise.all(r)}}class Bx{constructor(e){this.parser=e,this.name=xt.EXT_MATERIALS_BUMP}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:di}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],o=i.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(r)}}class kx{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:di}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],o=i.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}}class zx{constructor(e){this.parser=e,this.name=xt.KHR_TEXTURE_BASISU}loadTexture(e){const t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;const r=i.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}}class Hx{constructor(e){this.parser=e,this.name=xt.EXT_TEXTURE_WEBP}loadTexture(e){const t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;const o=r.extensions[t],c=i.images[o.source];let l=n.textureLoader;if(c.uri){const a=n.options.manager.getHandler(c.uri);a!==null&&(l=a)}return n.loadTextureImage(e,o.source,l)}}class Vx{constructor(e){this.parser=e,this.name=xt.EXT_TEXTURE_AVIF}loadTexture(e){const t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;const o=r.extensions[t],c=i.images[o.source];let l=n.textureLoader;if(c.uri){const a=n.options.manager.getHandler(c.uri);a!==null&&(l=a)}return n.loadTextureImage(e,o.source,l)}}class Gx{constructor(e){this.name=xt.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){const t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){const i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(c){const l=i.byteOffset||0,a=i.byteLength||0,h=i.count,u=i.byteStride,f=new Uint8Array(c,l,a);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,f,i.mode,i.filter).then(function(d){return d.buffer}):o.ready.then(function(){const d=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(d),h,u,f,i.mode,i.filter),d})})}else return null}}class Wx{constructor(e){this.name=xt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){const t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;const i=t.meshes[n.mesh];for(const a of i.primitives)if(a.mode!==Bn.TRIANGLES&&a.mode!==Bn.TRIANGLE_STRIP&&a.mode!==Bn.TRIANGLE_FAN&&a.mode!==void 0)return null;const o=n.extensions[this.name].attributes,c=[],l={};for(const a in o)c.push(this.parser.getDependency("accessor",o[a]).then(h=>(l[a]=h,l[a])));return c.length<1?null:(c.push(this.parser.createNodeMesh(e)),Promise.all(c).then(a=>{const h=a.pop(),u=h.isGroup?h.children:[h],f=a[0].count,d=[];for(const g of u){const _=new ft,m=new N,p=new ui,y=new N(1,1,1),E=new rf(g.geometry,g.material,f);for(let x=0;x<f;x++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,x),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,x),l.SCALE&&y.fromBufferAttribute(l.SCALE,x),E.setMatrixAt(x,_.compose(m,p,y));for(const x in l)if(x==="_COLOR_0"){const R=l[x];E.instanceColor=new Kc(R.array,R.itemSize,R.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&g.geometry.setAttribute(x,l[x]);Ft.prototype.copy.call(E,g),this.parser.assignFinalMaterial(E),d.push(E)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}}const bf="glTF",Er=12,mu={JSON:1313821514,BIN:5130562};class Xx{constructor(e){this.name=xt.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(e,0,Er),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==bf)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const i=this.header.length-Er,r=new DataView(e,Er);let o=0;for(;o<i;){const c=r.getUint32(o,!0);o+=4;const l=r.getUint32(o,!0);if(o+=4,l===mu.JSON){const a=new Uint8Array(e,Er+o,c);this.content=n.decode(a)}else if(l===mu.BIN){const a=Er+o;this.body=e.slice(a,a+c)}o+=c}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class jx{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=xt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){const n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,c={},l={},a={};for(const h in o){const u=el[h]||h.toLowerCase();c[u]=o[h]}for(const h in e.attributes){const u=el[h]||h.toLowerCase();if(o[h]!==void 0){const f=n.accessors[e.attributes[h]],d=Zs[f.componentType];a[u]=d.name,l[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){i.decodeDracoFile(h,function(d){for(const g in d.attributes){const _=d.attributes[g],m=l[g];m!==void 0&&(_.normalized=m)}u(d)},c,a,mn,f)})})}}class qx{constructor(){this.name=xt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}}class Yx{constructor(){this.name=xt.KHR_MESH_QUANTIZATION}}class Ef extends Qr{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let o=0;o!==i;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,i){const r=this.resultBuffer,o=this.sampleValues,c=this.valueSize,l=c*2,a=c*3,h=i-t,u=(n-t)/h,f=u*u,d=f*u,g=e*a,_=g-a,m=-2*d+3*f,p=d-f,y=1-m,E=p-f+u;for(let x=0;x!==c;x++){const R=o[_+x+c],b=o[_+x+l]*h,C=o[g+x+c],v=o[g+x]*h;r[x]=y*R+E*b+m*C+p*v}return r}}const Kx=new ui;class Zx extends Ef{interpolate_(e,t,n,i){const r=super.interpolate_(e,t,n,i);return Kx.fromArray(r).normalize().toArray(r),r}}const Bn={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},Zs={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},gu={9728:bn,9729:Kt,9984:Ou,9985:Vo,9986:wr,9987:Hn},_u={33071:oi,33648:ta,10497:Fi},nc={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},el={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Xi={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},$x={CUBICSPLINE:void 0,LINEAR:Gr,STEP:Vr},ic={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Jx(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new $i({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Ni})),s.DefaultMaterial}function rs(s,e,t){for(const n in t.extensions)s[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function ni(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Qx(s,e,t){let n=!1,i=!1,r=!1;for(let a=0,h=e.length;a<h;a++){const u=e[a];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);const o=[],c=[],l=[];for(let a=0,h=e.length;a<h;a++){const u=e[a];if(n){const f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):s.attributes.position;o.push(f)}if(i){const f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):s.attributes.normal;c.push(f)}if(r){const f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):s.attributes.color;l.push(f)}}return Promise.all([Promise.all(o),Promise.all(c),Promise.all(l)]).then(function(a){const h=a[0],u=a[1],f=a[2];return n&&(s.morphAttributes.position=h),i&&(s.morphAttributes.normal=u),r&&(s.morphAttributes.color=f),s.morphTargetsRelative=!0,s})}function ev(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){const t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)s.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function tv(s){let e;const t=s.extensions&&s.extensions[xt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+sc(t.attributes):e=s.indices+":"+sc(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)e+=":"+sc(s.targets[n]);return e}function sc(s){let e="";const t=Object.keys(s).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+s[t[n]]+";";return e}function tl(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function nv(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const iv=new ft;class sv{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new wx,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,r=!1,o=-1;if(typeof navigator<"u"){const c=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(c)===!0;const l=c.match(/Version\/(\d+)/);i=n&&l?parseInt(l[1],10):-1,r=c.indexOf("Firefox")>-1,o=r?c.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&o<98?this.textureLoader=new ff(this.options.manager):this.textureLoader=new gm(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Cl(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){const n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){const c={scene:o[0][i.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:i.asset,parser:n,userData:{}};return rs(r,c,i),ni(c,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(c)})).then(function(){for(const l of c.scenes)l.updateMatrixWorld();e(c)})}).catch(t)}_markDefs(){const e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){const o=t[i].joints;for(let c=0,l=o.length;c<l;c++)e[o[c]].isBone=!0}for(let i=0,r=e.length;i<r;i++){const o=e[i];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;const i=n.clone(),r=(o,c)=>{const l=this.associations.get(o);l!=null&&this.associations.set(c,l);for(const[a,h]of o.children.entries())r(h,c.children[a])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){const t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){const i=e(t[n]);if(i)return i}return null}_invokeAll(e){const t=Object.values(this.plugins);t.unshift(this);const n=[];for(let i=0;i<t.length;i++){const r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){const n=e+":"+t;let i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){const n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){const t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[xt.KHR_BINARY_GLTF].body);const i=this.options;return new Promise(function(r,o){n.load(Dr.resolveURL(t.uri,i.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){const t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){const i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){const t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){const o=nc[i.type],c=Zs[i.componentType],l=i.normalized===!0,a=new c(i.count*o);return Promise.resolve(new rn(a,o,l))}const r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(o){const c=o[0],l=nc[i.type],a=Zs[i.componentType],h=a.BYTES_PER_ELEMENT,u=h*l,f=i.byteOffset||0,d=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,g=i.normalized===!0;let _,m;if(d&&d!==u){const p=Math.floor(f/d),y="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count;let E=t.cache.get(y);E||(_=new a(c,p*d,i.count*d/h),E=new tf(_,d/h),t.cache.add(y,E)),m=new jr(E,l,f%d/h,g)}else c===null?_=new a(i.count*l):_=new a(c,f,i.count*l),m=new rn(_,l,g);if(i.sparse!==void 0){const p=nc.SCALAR,y=Zs[i.sparse.indices.componentType],E=i.sparse.indices.byteOffset||0,x=i.sparse.values.byteOffset||0,R=new y(o[1],E,i.sparse.count*p),b=new a(o[2],x,i.sparse.count*l);c!==null&&(m=new rn(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let C=0,v=R.length;C<v;C++){const M=R[C];if(m.setX(M,b[C*l]),l>=2&&m.setY(M,b[C*l+1]),l>=3&&m.setZ(M,b[C*l+2]),l>=4&&m.setW(M,b[C*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=g}return m})}loadTexture(e){const t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r];let c=this.textureLoader;if(o.uri){const l=n.manager.getHandler(o.uri);l!==null&&(c=l)}return this.loadTextureImage(e,r,c)}loadTextureImage(e,t,n){const i=this,r=this.json,o=r.textures[e],c=r.images[t],l=(c.uri||c.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];const a=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||c.name||"",h.name===""&&typeof c.uri=="string"&&c.uri.startsWith("data:image/")===!1&&(h.name=c.uri);const f=(r.samplers||{})[o.sampler]||{};return h.magFilter=gu[f.magFilter]||Kt,h.minFilter=gu[f.minFilter]||Hn,h.wrapS=_u[f.wrapS]||Fi,h.wrapT=_u[f.wrapT]||Fi,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==bn&&h.minFilter!==Kt,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=a,a}loadImageSource(e,t){const n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());const o=i.images[e],c=self.URL||self.webkitURL;let l=o.uri||"",a=!1;if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(u){a=!0;const f=new Blob([u],{type:o.mimeType});return l=c.createObjectURL(f),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");const h=Promise.resolve(l).then(function(u){return new Promise(function(f,d){let g=f;t.isImageBitmapLoader===!0&&(g=function(_){const m=new sn(_);m.needsUpdate=!0,f(m)}),t.load(Dr.resolveURL(u,r.path),g,void 0,d)})}).then(function(u){return a===!0&&c.revokeObjectURL(l),ni(u,o),u.userData.mimeType=o.mimeType||nv(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){const r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[xt.KHR_TEXTURE_TRANSFORM]){const c=n.extensions!==void 0?n.extensions[xt.KHR_TEXTURE_TRANSFORM]:void 0;if(c){const l=r.associations.get(o);o=r.extensions[xt.KHR_TEXTURE_TRANSFORM].extendTexture(o,c),r.associations.set(o,l)}}return i!==void 0&&(o.colorSpace=i),e[t]=o,o})}assignFinalMaterial(e){const t=e.geometry;let n=e.material;const i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){const c="PointsMaterial:"+n.uuid;let l=this.cache.get(c);l||(l=new bl,Gn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(c,l)),n=l}else if(e.isLine){const c="LineBasicMaterial:"+n.uuid;let l=this.cache.get(c);l||(l=new of,Gn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(c,l)),n=l}if(i||r||o){let c="ClonedMaterial:"+n.uuid+":";i&&(c+="derivative-tangents:"),r&&(c+="vertex-colors:"),o&&(c+="flat-shading:");let l=this.cache.get(c);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(c,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return $i}loadMaterial(e){const t=this,n=this.json,i=this.extensions,r=n.materials[e];let o;const c={},l=r.extensions||{},a=[];if(l[xt.KHR_MATERIALS_UNLIT]){const u=i[xt.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),a.push(u.extendParams(c,r,t))}else{const u=r.pbrMetallicRoughness||{};if(c.color=new st(1,1,1),c.opacity=1,Array.isArray(u.baseColorFactor)){const f=u.baseColorFactor;c.color.setRGB(f[0],f[1],f[2],mn),c.opacity=f[3]}u.baseColorTexture!==void 0&&a.push(t.assignTexture(c,"map",u.baseColorTexture,Wt)),c.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,c.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(a.push(t.assignTexture(c,"metalnessMap",u.metallicRoughnessTexture)),a.push(t.assignTexture(c,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),a.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,c)})))}r.doubleSided===!0&&(c.side=kn);const h=r.alphaMode||ic.OPAQUE;if(h===ic.BLEND?(c.transparent=!0,c.depthWrite=!1):(c.transparent=!1,h===ic.MASK&&(c.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==ci&&(a.push(t.assignTexture(c,"normalMap",r.normalTexture)),c.normalScale=new Qe(1,1),r.normalTexture.scale!==void 0)){const u=r.normalTexture.scale;c.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==ci&&(a.push(t.assignTexture(c,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(c.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==ci){const u=r.emissiveFactor;c.emissive=new st().setRGB(u[0],u[1],u[2],mn)}return r.emissiveTexture!==void 0&&o!==ci&&a.push(t.assignTexture(c,"emissiveMap",r.emissiveTexture,Wt)),Promise.all(a).then(function(){const u=new o(c);return r.name&&(u.name=r.name),ni(u,r),t.associations.set(u,{materials:e}),r.extensions&&rs(i,u,r),u})}createUniqueName(e){const t=Lt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){const t=this,n=this.extensions,i=this.primitiveCache;function r(c){return n[xt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(c,t).then(function(l){return xu(l,c,t)})}const o=[];for(let c=0,l=e.length;c<l;c++){const a=e[c],h=tv(a),u=i[h];if(u)o.push(u.promise);else{let f;a.extensions&&a.extensions[xt.KHR_DRACO_MESH_COMPRESSION]?f=r(a):f=xu(new Zt,a,t),i[h]={primitive:a,promise:f},o.push(f)}}return Promise.all(o)}loadMesh(e){const t=this,n=this.json,i=this.extensions,r=n.meshes[e],o=r.primitives,c=[];for(let l=0,a=o.length;l<a;l++){const h=o[l].material===void 0?Jx(this.cache):this.getDependency("material",o[l].material);c.push(h)}return c.push(t.loadGeometries(o)),Promise.all(c).then(function(l){const a=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let d=0,g=h.length;d<g;d++){const _=h[d],m=o[d];let p;const y=a[d];if(m.mode===Bn.TRIANGLES||m.mode===Bn.TRIANGLE_STRIP||m.mode===Bn.TRIANGLE_FAN||m.mode===void 0)p=r.isSkinnedMesh===!0?new Yc(_,y):new nn(_,y),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),m.mode===Bn.TRIANGLE_STRIP?p.geometry=pu(p.geometry,Xu):m.mode===Bn.TRIANGLE_FAN&&(p.geometry=pu(p.geometry,jc));else if(m.mode===Bn.LINES)p=new Yp(_,y);else if(m.mode===Bn.LINE_STRIP)p=new Sl(_,y);else if(m.mode===Bn.LINE_LOOP)p=new Kp(_,y);else if(m.mode===Bn.POINTS)p=new af(_,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(p.geometry.morphAttributes).length>0&&ev(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),ni(p,r),m.extensions&&rs(i,p,m),t.assignFinalMaterial(p),u.push(p)}for(let d=0,g=u.length;d<g;d++)t.associations.set(u[d],{meshes:e,primitives:d});if(u.length===1)return r.extensions&&rs(i,u[0],r),u[0];const f=new Zn;r.extensions&&rs(i,f,r),t.associations.set(f,{meshes:e});for(let d=0,g=u.length;d<g;d++)f.add(u[d]);return f})}loadCamera(e){let t;const n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Sn(hp.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new eo(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),ni(t,n),Promise.resolve(t)}loadSkin(e){const t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){const r=i.pop(),o=i,c=[],l=[];for(let a=0,h=o.length;a<h;a++){const u=o[a];if(u){c.push(u);const f=new ft;r!==null&&f.fromArray(r.array,a*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[a])}return new la(c,l)})}loadAnimation(e){const t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,o=[],c=[],l=[],a=[],h=[];for(let u=0,f=i.channels.length;u<f;u++){const d=i.channels[u],g=i.samplers[d.sampler],_=d.target,m=_.node,p=i.parameters!==void 0?i.parameters[g.input]:g.input,y=i.parameters!==void 0?i.parameters[g.output]:g.output;_.node!==void 0&&(o.push(this.getDependency("node",m)),c.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",y)),a.push(g),h.push(_))}return Promise.all([Promise.all(o),Promise.all(c),Promise.all(l),Promise.all(a),Promise.all(h)]).then(function(u){const f=u[0],d=u[1],g=u[2],_=u[3],m=u[4],p=[];for(let E=0,x=f.length;E<x;E++){const R=f[E],b=d[E],C=g[E],v=_[E],M=m[E];if(R===void 0)continue;R.updateMatrix&&R.updateMatrix();const S=n._createAnimationTracks(R,b,C,v,M);if(S)for(let A=0;A<S.length;A++)p.push(S[A])}const y=new sm(r,void 0,p);return ni(y,i),y})}createNodeMesh(e){const t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){const o=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&o.traverse(function(c){if(c.isMesh)for(let l=0,a=i.weights.length;l<a;l++)c.morphTargetInfluences[l]=i.weights[l]}),o})}loadNode(e){const t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),o=[],c=i.children||[];for(let a=0,h=c.length;a<h;a++)o.push(n.getDependency("node",c[a]));const l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(o),l]).then(function(a){const h=a[0],u=a[1],f=a[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,iv)});for(let d=0,g=u.length;d<g;d++)h.add(u[d]);return h})}_loadNodeShallow(e){const t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];const r=t.nodes[e],o=r.name?i.createUniqueName(r.name):"",c=[],l=i._invokeOne(function(a){return a.createNodeMesh&&a.createNodeMesh(e)});return l&&c.push(l),r.camera!==void 0&&c.push(i.getDependency("camera",r.camera).then(function(a){return i._getNodeRef(i.cameraCache,r.camera,a)})),i._invokeAll(function(a){return a.createNodeAttachment&&a.createNodeAttachment(e)}).forEach(function(a){c.push(a)}),this.nodeCache[e]=Promise.all(c).then(function(a){let h;if(r.isBone===!0?h=new Ml:a.length>1?h=new Zn:a.length===1?h=a[0]:h=new Ft,h!==a[0])for(let u=0,f=a.length;u<f;u++)h.add(a[u]);if(r.name&&(h.userData.name=r.name,h.name=o),ni(h,r),r.extensions&&rs(n,h,r),r.matrix!==void 0){const u=new ft;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(r.mesh!==void 0&&i.meshCache.refs[r.mesh]>1){const u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){const t=this.extensions,n=this.json.scenes[e],i=this,r=new Zn;n.name&&(r.name=i.createUniqueName(n.name)),ni(r,n),n.extensions&&rs(t,r,n);const o=n.nodes||[],c=[];for(let l=0,a=o.length;l<a;l++)c.push(i.getDependency("node",o[l]));return Promise.all(c).then(function(l){for(let h=0,u=l.length;h<u;h++)r.add(l[h]);const a=h=>{const u=new Map;for(const[f,d]of i.associations)(f instanceof Gn||f instanceof sn)&&u.set(f,d);return h.traverse(f=>{const d=i.associations.get(f);d!=null&&u.set(f,d)}),u};return i.associations=a(r),r})}_createAnimationTracks(e,t,n,i,r){const o=[],c=e.name?e.name:e.uuid,l=[];Xi[r.path]===Xi.weights?e.traverse(function(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}):l.push(c);let a;switch(Xi[r.path]){case Xi.weights:a=nr;break;case Xi.rotation:a=ir;break;case Xi.translation:case Xi.scale:a=sr;break;default:n.itemSize===1?a=nr:a=sr;break}const h=i.interpolation!==void 0?$x[i.interpolation]:Gr,u=this._getArrayFromAccessor(n);for(let f=0,d=l.length;f<d;f++){const g=new a(l[f]+"."+Xi[r.path],t.array,u,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),o.push(g)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){const n=tl(t.constructor),i=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){const i=this instanceof ir?Zx:Ef;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function rv(s,e,t){const n=e.attributes,i=new fi;if(n.POSITION!==void 0){const c=t.json.accessors[n.POSITION],l=c.min,a=c.max;if(l!==void 0&&a!==void 0){if(i.set(new N(l[0],l[1],l[2]),new N(a[0],a[1],a[2])),c.normalized){const h=tl(Zs[c.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const r=e.targets;if(r!==void 0){const c=new N,l=new N;for(let a=0,h=r.length;a<h;a++){const u=r[a];if(u.POSITION!==void 0){const f=t.json.accessors[u.POSITION],d=f.min,g=f.max;if(d!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(d[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(d[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(d[2]),Math.abs(g[2]))),f.normalized){const _=tl(Zs[f.componentType]);l.multiplyScalar(_)}c.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(c)}s.boundingBox=i;const o=new Jn;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=o}function xu(s,e,t){const n=e.attributes,i=[];function r(o,c){return t.getDependency("accessor",o).then(function(l){s.setAttribute(c,l)})}for(const o in n){const c=el[o]||o.toLowerCase();c in s.attributes||i.push(r(n[o],c))}if(e.indices!==void 0&&!s.index){const o=t.getDependency("accessor",e.indices).then(function(c){s.setIndex(c)});i.push(o)}return Mt.workingColorSpace!==mn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Mt.workingColorSpace}" not supported.`),ni(s,e),rv(s,e,t),Promise.all(i).then(function(){return e.targets!==void 0?Qx(s,e.targets,t):s})}const ov=new Tx;async function av(){return Promise.all([...Qo.map(s=>s.id),"legacy"].map(async s=>{let e=(await ov.loadAsync(Or+"models/"+s+".glb")).scene;return e.traverse(t=>{t.isMesh&&(t.castShadow=!0,t.receiveShadow=!0)}),e}))}function cv(s,e){const i=new ef,r=new Ll(16774615,3.5);r.position.set(3,5,-2),i.add(new df(16776952,13154981,2.1),r);const o=new eo(-288/132,288/132,1,-1,.1,100),c=s.getSize(new Qe);s.setSize(288,132,!1),s.setClearColor(0,0);const l=e.map(a=>{i.add(a);const h=new fi().setFromObject(a),u=h.getSize(new N),f=h.getCenter(new N);o.position.copy(f).add(new N(-15,3,5)),o.lookAt(f),o.zoom=1.84/Math.max(u.y+.19*u.x,(u.z+.22*u.x)*132/288),o.updateProjectionMatrix(),s.render(i,o);const d=s.domElement.toDataURL();return i.remove(a),d});return s.setSize(c.x,c.y,!1),l}function lv(){const s=new Zn,e=document.createElement("canvas");e.width=e.height=256;const t=e.getContext("2d"),n=t.createImageData(256,256);for(let f=0;f<65536;f++){const d=f%256,g=f>>8,_=Math.min(255,176+Math.random()*68+11*(d%2-g%2)+12*Math.sin(.14*d)*Math.cos(.11*g)+26*Math.random());n.data.set([_,_,_,255],f*4)}t.putImageData(n,0,0);const i=new ha(e);i.colorSpace=Wt,i.anisotropy=4;const r={},o=(f,d=.07)=>new $i({color:f,roughness:.8,metalness:d}),c={sand:o(8418129),hemp:o(10061671),seam:o(6904640),olive:o(5067059),rail:o(6513734),steel:o(2500386,.6),brass:o(10384445,.72),yellow:o(14068821)};for(const f of["sand","hemp","olive","rail","brass"]){const d=c[f];d.map=d.bumpMap=i,d.bumpScale=.012}const l=(f,d,g,_,m,p=0,y=0,E=0)=>{f.rotateX(E),f.rotateZ(y),f.rotateY(p),f.translate(g,_,m),(r[d]??=[]).push(f.index?f.toNonIndexed():f)};let a=297;const h=()=>(a=Math.imul(16807,a)>>>0)/4294967296;for(let f=0;f<4;f++)for(let d=0;d<43;d++){if(d>14&&d<29||d===6||d===36||f===3&&d%8<2)continue;const g=(d+f*.5)*Math.PI*2/43,_=6.2-f*.06,m=_*Math.sin(g),p=-_*Math.cos(g),y=.108+f*.198+h()*.031,E=new qr(.92,.238,.48,2,.117),x=E.attributes.position;for(let R=0;R<x.count;R++){const b=x.getX(R),C=x.getY(R),v=x.getZ(R);x.setY(R,C*(1.05-b*b*1.3)+Math.cos(b*15)*.011),x.setZ(R,v*(1.05-b*b*.83)+Math.sin(b*23)*.005)}l(E,h()>.42?"sand":"hemp",m,y,p,-g+.08*h(),(h()-.5)*.1),l(new qr(.91,.014,.491,1,.007),"seam",m,y,p,-g)}function u(f,d,g,_){const m=(p,y,E,x,R,b,C)=>l(new Qn(p,y,E),C,f+x*Math.cos(_)+b*Math.sin(_),d+R,g-x*Math.sin(_)+b*Math.cos(_),_);m(1.12,.36,.49,0,.19,0,"olive"),m(1.14,.07,.51,0,.405,0,"rail");for(const p of[-.42,.42])m(.095,.464,.55,p,.232,0,"rail"),m(.032,.47,.561,p,.235,0,"steel");for(const p of[-.21,.21])m(.055,.103,.016,p,.32,.254,"steel");for(let p=0;p<3;p++)m(.23-.05*p,.015,.004,0,.24-.036*p,.246,"yellow")}for(const f of[-1,1]){for(let d=0;d<2;d++)u(3.2*f,.47*d,2,.18*f+d*.06);u(3.5*f,0,1.24,-.07*f),u(f*4.3,0,-1.8,-f*.93);for(let d=0;d<5;d++){const g=f*(2.9+d*.19),_=2.52+d%2*.07;l(new li(.072,.085,.49,14),"shell-brass",g,.245,_),l(new li(.069,.072,.24,14),"shell-olive",g,.61,_),l(new li(.069,.074,.032,14),"shell-yellow",g,.682,_),l(new li(.021,.069,.15,14),"shell-steel",g,.805,_)}}for(const[f,d]of Object.entries(r)){const g=new nn(Ex(d),c[f.replace("shell-","")]);g.name=f,g.receiveShadow=g.castShadow=!0,s.add(g)}return s}let Ot,Ii,Zo,ps,Ur,vu,$o,Nr,nl,Xs=!1,Yr=Number(localStorage.getItem("fmVolume")??.72);const fs=window.speechSynthesis;fs?.getVoices();function hv(s){Yr=s,localStorage.setItem("fmVolume",s),Ii&&(Ii.gain.value=s),s||fs?.cancel()}const uv=()=>Yr;function Tf(s){Ur&&(Ur.gain.value=s?0:.66),s&&fs?.cancel()}async function Mu(s){return Ot.decodeAudioData(await(await fetch(s)).arrayBuffer())}async function fv(){if(Ot){Ot.state==="suspended"&&Ot.resume();return}Ot=new AudioContext,Ii=Ot.createGain(),Ii.connect(Ot.destination),Ii.gain.value=Yr;const s=Ot.createBuffer(1,Ot.sampleRate*3,Ot.sampleRate),e=s.getChannelData(0);for(let i=0;i<e.length;i++)e[i]=Math.random()*2-1;ps=s;const t=Mu(Or+"audio/24.mp3");Zo=await Mu(Or+"audio/16.mp3");const n=Ot.createBufferSource();n.buffer=await t,n.loop=!0,Ur=Ot.createGain(),Ur.gain.value=.66,n.connect(Ur).connect(Ii),n.start(),$o&&(Nl($o),$o=null)}function wi(s,e,t,n,i,r=0,o=0,c=0){if(!Ot||!s)return;const l=Ot.createBufferSource(),a=Ot.createGain(),h=Ot.currentTime+r;if(l.buffer=s,l.playbackRate.value=n,a.gain.setValueAtTime(i,h),o){const u=Ot.createBiquadFilter();u.type="lowpass",u.frequency.setValueAtTime(o,h),u.frequency.exponentialRampToValueAtTime(c,h+t/n),l.connect(u).connect(a),a.gain.exponentialRampToValueAtTime(1e-4,h+t/n)}else l.connect(a);a.connect(Ii),l.start(h,e,t)}function Ys(s=880,e=.08,t=.06,n=0){if(!Ot)return;const i=Ot.currentTime+n,r=Ot.createOscillator(),o=Ot.createGain();r.frequency.value=s,o.gain.setValueAtTime(t,i),o.gain.exponentialRampToValueAtTime(1e-4,i+e),r.connect(o).connect(Ii),r.start(i),r.stop(i+e)}function Nl(s){if(!Ot){$o=s;return}if(Ys(1250,.1),Ys(915,.08,.05,.1),wi(ps,0,.55,1,.25,0,3200,500),!Yr||!fs)return;fs.cancel();const e=new SpeechSynthesisUtterance(s);e.lang="zh-CN";const t=fs.getVoices(),n=t.find(i=>i.localService&&/kangkang/i.test(i.name))||t.find(i=>i.localService&&/zh[-_]CN/i.test(i.lang));n&&(e.voice=n),e.rate=1.13,e.pitch=.81,e.volume=Yr*.88,e.onend=()=>wi(ps,0,.24,1,.11,0,2400,380),vu=e,fs.speak(vu)}function Fr(s,e,t=!1){if(Ot)if(s==="launch")wi(Zo,[0,3.98,7.99][e],3.96,.94+.1*Math.random(),e===2?.66:.9),wi(ps,0,1.8,1,e===2?.3:.4,0,e===2?1650:360,42),Ys([64,115,88][e],.6,.21);else if(s==="hit"){const n=(t?1.54:[.83,1.22,.99][e])*(.96+Math.random()*.09);wi(Zo,11.97,3.99,n,t?.35:.88),wi(ps,0,2.9,n,t?.19:.7,.04,t?2300:620,60),t||(wi(Zo,0,3.86,n*.8,.39,.13),Ys(48*n,1.15,.3))}else s==="alarm"?(Ys(700,.4,.16),Ys(700,.4,.16,.31)):wi(ps,0,.14,1,.06,0,1900,200)}async function dv(s){if(!Xs){Xs=!0;try{const e=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!0},video:!1});if(!Xs){e.getTracks().forEach(i=>i.stop());return}const t=new MediaRecorder(e),n=[];Nr=t,t.ondataavailable=i=>n.push(i.data),t.onstop=()=>{e.getTracks().forEach(i=>i.stop()),nl=new Blob(n,{type:t.mimeType}),Xs=!1,s("通话结束 · 可在电台收听本次录音",!1),Nr=null},t.start(),s("电台发话中 · 松开结束",!0),setTimeout(()=>{Nr===t&&Jo()},12e3)}catch{Xs=!1,s("麦克风不可用，请检查浏览器权限",!1)}}}function Jo(){Xs=!1,Nr?.state==="recording"&&Nr.stop()}async function pv(){if(!nl)return!1;try{const s=await Ot.decodeAudioData(await nl.arrayBuffer()),e=Ot.createBufferSource(),t=Ot.createBiquadFilter();return e.buffer=s,t.type="bandpass",t.frequency.value=1400,t.Q.value=.56,e.connect(t).connect(Ii),e.start(),wi(ps,0,.25,1,.12,0,2800,300),!0}catch{return!1}}const en=(s=0,e=0,t=0)=>new N(s,e,t),wn=(s,e)=>s+Math.random()*(e-s),rc=(s,e)=>Math.atan2(s,e);async function mv(s){const e=new hx({canvas:s,antialias:!0,powerPreference:"high-performance",alpha:!0}),t=new ef,n=new Sn(38,innerWidth/innerHeight,.07,680),i=new Ll(16768940,3.6),r=new df(14741503,12889489,1.42);i.castShadow=!0,i.shadow.mapSize.set(2048,2048),i.shadow.normalBias=.026,i.shadow.bias=-22e-5,e.shadowMap.enabled=!0,e.shadowMap.type=Uu,e.toneMapping=Nu,e.toneMappingExposure=1.09,t.add(i,i.target,r);const[o,c]=await Promise.all([new ux().loadAsync(Or+"sky.hdr"),av()]),l=cv(e,c);o.mapping=ea,t.background=t.environment=o,t.backgroundIntensity=.72,t.environmentIntensity=.68,t.backgroundRotation.y=t.environmentRotation.y=-.65;const a=()=>{e.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(26e5/(innerWidth*innerHeight)))),e.setSize(innerWidth,innerHeight,!1),n.aspect=innerWidth/innerHeight,n.updateProjectionMatrix()};a(),window.addEventListener("resize",a);const h=bx(t),u=lv(),f=new Zn;t.add(f),f.add(u,...c);const d=document.createElement("canvas");d.width=d.height=128;const g=d.getContext("2d"),_=g.createRadialGradient(64,64,0,64,64,64);_.addColorStop(0,"#000b"),_.addColorStop(.35,"#0007"),_.addColorStop(1,"#0000"),g.fillStyle=_,g.fillRect(0,0,128,128);const m=new ci({map:new ha(d),transparent:!0,depthWrite:!1}),p=new _s(1,1).rotateX(-Math.PI/2),y=(z,ce,Y,ae,pe)=>{const me=new nn(p,m);return me.scale.set(ae,1,pe),me.position.set(ce,.018,Y),z.add(me),me},E=y(f,0,0,4,5),x=Array.from({length:5},()=>y(t,0,0,1.15,1));for(const z of[-1,1])y(f,z*3.3,1.9,2.4,2.9),y(f,z*4.3,-1.8,2.2,1.8);const R=c[0].getObjectByName("Recoil"),b=R?.position.clone(),C=new Am,v=new eo(-100,100,90,-90,.1,400),M=document.createElement("canvas");M.width=800,M.height=720;const S=new Zt,A=new Float32Array(6500*3);for(let z=0;z<A.length;z+=3)A[z]=wn(-115,115),A[z+1]=wn(0,52),A[z+2]=wn(-110,110);S.setAttribute("position",new rn(A,3));const F=new af(S,new bl({color:16120319,size:.067,transparent:!0,opacity:.81,depthWrite:!1}));t.add(F);let X,q,I=[],V=[],te,$,D=0,ee=0,oe=1,W=0,ie="",De=0,Be=0,k=0,se=en(),we=en();const Fe=new li(.086,.08,.64,12);Fe.rotateX(Math.PI/2);const Ee=new $i({color:5327153,metalness:.45}),je=Array.from({length:6},()=>{const z=new nn(Fe,Ee);return z.visible=!1,t.add(z),z}),et=Array.from({length:10},()=>{const z=new nn(new Qn(.023,.023,2.8),new ci({color:16759146,toneMapped:!1}));return t.add(z),z.visible=!1,z}),L=(z,ce,Y=0)=>en(z,X.height(z,ce)+Y,ce);function dt(){v.position.set(0,170,0),v.up.set(0,0,-1),v.lookAt(0,0,0);const z=t.fog;t.fog=null,F.visible=!1,e.setSize(800,720,!1),e.render(t,v);const ce=M.getContext("2d");ce.filter="grayscale(.68) sepia(.25) brightness(.8) contrast(.85)",ce.drawImage(s,0,0,800,720),ce.filter="none",ce.fillStyle="#15231f63",ce.fillRect(0,0,800,720);for(let Y=0;Y<800;Y+=80)for(let ae=0;ae<720;ae+=80)ce.strokeStyle="#f1e9bb50",ce.strokeRect(Y,ae,80,80),ce.fillStyle="#fff9ce8c",ce.font="14px Consolas",ce.fillText(String.fromCharCode(65+Y/80)+(1+ae/80),Y+3,ae+16);t.fog=z,F.visible=q.battle.biome==="winter",a()}function Ye(z,ce){const Y=Sf(z,ce,q.legacy?"chosin":q.battle.id>=4);return t.add(Y),Y}function nt(z){q=z,h.clear(),ie="";for(const ae of[...I,...V,te,$])ae&&(ae.removeFromParent(),ae.userData.dispose?.());X?.dispose(),X=fx(t,q.legacy?"chosin":q.battle.biome);const ce=q.battle.biome==="winter",Y=q.battle.biome==="desert";t.fog=new vl(ce?12042951:Y?14861726:12234132,q.legacy?.0061:ce?.0087:Y?.007:.0065),i.color.set(ce?16773081:16765340),i.intensity=ce?2.05:4.15,r.color.set(ce?12047340:14741503),r.intensity=ce?1.75:1.18,t.environmentIntensity=ce?.55:.45,t.backgroundIntensity=.48,f.visible=!1,i.position.set(-45,65,0),i.target.position.set(0,0,-8),dt(),f.visible=!0,I=z.units.map(ae=>Ye(ae.type,ae.side)),V=Array.from({length:5},()=>Ye("soldier","blue")),te=z.battle.drone?Ye("drone","blue"):null,$=z.battle.drone?Ye("drone","red"):null,We(0);for(let ae=0;ae<60;ae++)yt(.26,!0),h.update(.26)}function We(z){q.cam=z,D=ee=0,oe=1}function Rt(z,ce){D-=z*.005,ee=ln(ee+ce*.004,-.45,.78)}function Ke(z,ce){return q.cam!==1?void 0:(C.setFromCamera({x:z/innerWidth*2-1,y:1-ce/innerHeight*2},n),C.intersectObject(t.getObjectByName("Ground"))[0]?.point)}const ct=[[-66,-6,1.2],[-27,24,.57],[-17,-14,.72],[35,-18,.92],[58,4,.6],[-73,-68,1.42],[4,-87,1.22],[63,-55,1.5]];function yt(z,ce=!1){if(De-=z,Be-=z,k-=z,Be<=0){Be=.5;for(const[Y,ae,pe]of ct)h.puff(L(Y,ae,4),en(wn(.9,2.4),wn(2.5,5.5)*pe,wn(-1,1)),4*pe,21*pe,14,Math.random()<.5?4472374:2566443,.78,!1,.046)}if(De<=0){De=.24;for(const[Y,ae,pe]of ct)h.fire(L(Y,ae,.9),pe*1.72);for(const Y of q.units)!Y.hp&&Y.type!=="soldier"&&h.fire(L(Y.x,Y.z,1.3),1.2)}if(k<=0&&!ce){k=wn(2.7,6.8);const Y=wn(-55,56),ae=wn(-57,4);h.puff(L(Y,ae),en(0,3,0),3,19,.51,16748833,1,!0);for(let pe=0;pe<8;pe++)h.puff(L(Y,ae),en(wn(-3,3),wn(1,8),wn(-2,2)),1,9,6,6445131,.85,!1,.38)}}function Et(z,ce,Y){Y!==ie&&(ie=Y,i.target.position.copy(z),i.position.copy(z).add(en(-50,46,-28)),Object.assign(i.shadow.camera,{left:-ce,right:ce,top:ce,bottom:-ce,near:1,far:210}),i.shadow.camera.updateProjectionMatrix())}function P(z,ce){if(z==="film"){if(W=0,ce.replay){h.clear();for(let Y=0;Y<45;Y++)yt(.26,!0),h.update(.26)}return}if(z==="restore"){X.reset();for(const[Y,ae,pe]of ce)X.destroy(Y,ae,pe);return}if(z==="destroy")return X.destroy(...ce);if(z==="incoming"&&(h.blast(en(q.bx+3,.25,q.bz+2),1.38),Fr("hit",0)),z==="endFilm"){for(const Y of je)Y.visible=!1;if(ce.replay){h.clear();for(let Y=0;Y<45;Y++)yt(.26,!0),h.update(.26)}}if(z==="launch"){const Y=q.film,ae=c[q.vintage?3:Y.gun];ae.rotation.y=rc(Y.aim.x-Y.bx,Y.aim.z-q.bz),f.position.set(Y.bx,0,q.bz),ce.from=ae.getObjectByName("Muzzle").getWorldPosition(en()),ce.to=L(ce.x,ce.z,.4),h.blast(ce.from,[1.12,.56,.73][Y.gun],!1,!0),W=1,Fr("launch",Y.gun)}if(z==="hit"){const Y=q.film;h.blast(ce.to,[1.24,.82,1.06][Y.gun],Y.smoke),Fr("hit",Y.gun,Y.smoke)}}function T(z,ce){for(const[Y,ae]of z.shots.entries()){const pe=je[Y];if(pe.visible=!!ae.fired&&!ae.hit,!pe.visible)continue;const me=ln((z.t-ae.start)/(ae.end-ae.start),0,1),Re=[26,41,16][z.gun],ze=4*me*(1-me)*Re,Ce=pe.position.clone();pe.position.lerpVectors(ae.from,ae.to,me),pe.position.y+=ze;const ge=ae.to.clone().sub(ae.from);ge.y+=4*(1-2*me)*Re,ge.normalize(),pe.lookAt(pe.position.clone().add(ge)),pe.scale.setScalar(z.gun===2?1.85:1),ce>0&&(ae.trailed&&Ce.distanceTo(pe.position)>1&&h.trail(Ce.lerp(pe.position,.5),z.gun===2),h.trail(pe.position,z.gun===2),ae.trailed=!0),Y===0&&(se.copy(pe.position).addScaledVector(ge,2),we.copy(pe.position).addScaledVector(ge,-4.9).add(en(2.6,1.32,.17)))}}function J(z,ce,Y,ae){const pe=q;for(const[ze,Ce]of I.entries()){const ge=pe.units[ze],qe=ge.hp?ge.action:"dead";let O=ge.x,_e=ge.z;if(Ce.rotation.y=ge.angle,ge.side==="blue"&&ge.type==="truck"&&ge.objective===-1){const Te=z*.95%24;_e+=Math.min(Te,24-Te),O+=(_e-ge.z)*.32,Ce.rotation.y=.31+Math.PI*ln((Te-11.32)/1.36,0,1)}if(qe==="run"){const Te=Math.sin(z*.6+ze);_e+=Te*4.1,O+=Te*.8,Ce.rotation.y=.18+(Math.cos(z*.6+ze)<0?Math.PI:0)}if(Ce.visible=!(ge.objective===3&&(ae?ae.evacuated:pe.evacuated)),!!Ce.visible){if(ge.objective===3&&ae?.cover){const Te=ln((ae.t-ae.shots[0].end)/2.55,0,1);O+=Te*4,_e+=Te*11}Ce.position.copy(L(O,_e)),qs(Ce,z,ge.objective===3&&ae?.cover||ge.type==="truck"&&ge.side==="blue"&&ge.objective===-1?"move":qe)}}const Re=Y===1?[[-.87,.29,1.94],[1.32,-.55,-1.26],[1.68,1.86,-1.8],[-1.96,1.3,1.96],[-2.85,-1.72,3.1]]:Y===2?[[-2.1,.8,1.8],[2.4,-1,-1.3],[2.42,1.2,-2.4],[-2,2,1.8],[-2.85,-2,3.1]]:[[-1.37,.97,2.1],[1.61,.75,-1.3],[2.25,1.57,-2],[-2.1,1.73,1.97],[-2.74,-1.34,2.87]];for(const[ze,Ce]of V.entries()){const[ge,qe,O]=Re[ze];Ce.position.copy(ce).add(en(ge,0,qe)),Ce.rotation.y=O,pe.move&&!ae&&(Ce.position.z+=Math.sin(Math.PI*pe.move/5)*5,Ce.rotation.y=pe.move>2.5?0:Math.PI),x[ze].position.set(Ce.position.x,.019,Ce.position.z);const _e=!ae&&pe.hidden?"prone":!ae&&pe.move?"run":W>.15?"prone":["load","crew","load","crew","observe"][ze];qs(Ce,z,_e)}te&&(te.visible=pe.cam!==1&&!ae,te.position.copy(L(pe.aim.x+Math.cos(z*.3)*14,pe.aim.z+Math.sin(z*.3)*14,17)),qs(te,z,"move"),$.visible=pe.drone>0&&!ae,$.position.set(pe.bx+Math.sin(z)*5,5.6+Math.cos(z),pe.bz-11),qs($,z,"move")),et.forEach((ze,Ce)=>{const ge=(z*.87+Ce*.64)%1;if(ze.visible=ge<.21,ze.visible){const qe=I[8+Ce].position,O=I[I.length-Ce-1].position;ze.position.lerpVectors(qe,O,Ce%2?ge/.21:1-ge/.21),ze.position.y+=1.25,ze.lookAt(O)}})}function le(z){const ce=q,Y=ce.film,ae=Y?Y.paused?0:z*Y.speed:z,pe=Y?.gun??ce.gun,me=Y?.aim??ce.aim,Re=en(Y?.bx??ce.bx,0,ce.bz),ze=L(me.x,me.z,1),Ce=Y?Y.worldTime+Y.t:ce.worldTime;f.position.copy(Re),E.scale.set(pe===1?1.5:4.5,1,pe===1?1.7:pe===2?8.7:5.8),E.rotation.y=rc(me.x-Re.x,me.z-Re.z);for(const fe of u.children)fe.visible=!fe.name.startsWith("shell-")||pe===0;for(let fe=0;fe<c.length;fe++){const he=c[fe];he.visible=(ce.vintage?3:pe)===fe,he.rotation.y=rc(me.x-Re.x,me.z-Re.z)}if(R&&R.position.copy(b).addScaledVector(en(0,-.423,-.906),W*.31),W=Math.max(0,W-ae*2.8),J(Ce,Re,pe,Y),Y&&T(Y,ae),yt(ae),h.update(ae),F.visible){for(let fe=1;fe<A.length;fe+=3)A[fe]-=ae*(1+fe%3+.65),A[fe]<0&&(A[fe]+=52);S.attributes.position.needsUpdate=!0,F.position.x=2*Math.sin(Ce*.3)}let ge,qe,O=38,_e=Y?Y.cut===1?0:Y.cut===2?3:Y.t<1.48?0:Y.t<Y.shots[0].end-.71?4:3:ce.cam;const Te=(fe,he,Ve,U)=>fe.clone().add(en(Math.sin(he)*Ve,U,Math.cos(he)*Ve));if(_e===0){const fe=(Y?pe===1?-.8:.95:pe===1?-.31:.58)+(Y?-Y.t*.16:D),he=[11.1,6.75,12.3][pe]*(Y?1.08:oe),Ve=[1.57,.89,1.81][pe];qe=Re.clone().add(en(0,Ve,0));const U=Y?.21:ln((pe===1?.235:.093)+ee,-.025,1.06);ge=Te(qe,fe,he*Math.cos(U),he*Math.sin(U)),Et(Re,15,"base"+Re.x)}else if(_e===1){qe=en(me.x*(1-Math.min(.44,oe*.35)),0,me.z*(1-Math.min(.44,oe*.35)));const fe=ln(.72+ee,.37,1.48),he=100*oe;ge=Te(qe,.27+D,he*Math.cos(fe),he*Math.sin(fe)),O=49,Et(en(),98,"aerial")}else if(_e===2)qe=en(ce.legacy?-2:10,X.height(ce.legacy?-2:10,23)+1.3,23),ge=Te(qe,.28+D,10*oe,ln(2.5+ee*14,.8,12)),Et(qe,27,"front");else if(_e===4)ge=we.clone(),qe=se.clone(),O=51,Et(ze,49,"arc"+me.x);else{const fe=Y.t-Y.shots[0].end;qe=ze.clone(),qe.y+=.84,ge=Te(qe,(Y.objective===3?-.81:-.38)+.091*fe,20+fe*.8,15+fe*.8),O=46,Et(ze,36,"strike"+me.x)}return n.fov=O,n.position.copy(ge),h.kick>0&&ae&&n.position.add(en(wn(-1,1),wn(-1,1),0).multiplyScalar(h.kick*(_e===3?1.7:.38))),n.lookAt(qe),n.updateProjectionMatrix(),e.render(t,n),{heading:(Math.atan2(qe.x-ge.x,ge.z-qe.z)*180/Math.PI+360)%360,mode:_e,stats:e.info.render}}function ve(z,ce,Y){const ae=L(z,ce,Y).project(n);return{x:(ae.x+1)*50,y:(1-ae.y)*50,visible:ae.z>0&&ae.z<1}}return{render:le,reset:nt,view:We,events:P,pics:l,drag:Rt,groundHit:Ke,project:ve,chart:M,zoomBy:z=>oe=ln(oe*Math.exp(z*.001),q.cam===1?.18:.49,1.65)}}const gv={Map:Cu,ChevronDown:Uf,Timer:td,Volume2:Lu,VolumeX:Iu,CircleHelp:Ff,Maximize:Xf,Pause:Yf,Radio:Zf,Scan:Jf,LocateFixed:Gf,Mic:jf,Headphones:Hf,Aperture:If,Drone:Ru,Binoculars:Df,History:$f,MapPinned:Wf,Expand:Bf,ShieldCheck:Qf,EyeOff:kf,MoveRight:qf,Radar:Kf,Shell:Pu,ChevronsUpDown:Nf,Layers:Vf,Crosshair:Of,Video:nd,X:id,Flag:zf,CloudFog:Au,Telescope:ed},Ge=s=>document.querySelector(s),Kr=s=>Array.from(document.querySelectorAll(s)),Ct=(s,e)=>{const t=Ge(s);t.textContent!==String(e)&&(t.textContent=e)},It=(s,e)=>Ge(s).addEventListener("click",e);function wf(){Kr("[data-i]").forEach(s=>s.replaceWith(aa(gv[s.dataset.i])))}wf();Ge("#waves").innerHTML=Array.from({length:13},(s,e)=>'<i style="height:'+(5+Math.abs(Math.sin(e*5.1))*16)+"px;animation-delay:-"+e*.37+'s"></i>').join("");const Ui=Ge("#modal"),cs=Ge("#scene"),Af=Ge("#map"),Yn=Ge("#mapBox"),_v=Af.getContext("2d"),xv=Ge("#compass canvas").getContext("2d");let fn,Q,yu,rr=!1,il=0,Su=-200,Ho=-1,Zr=6,Pr=new Set;function qi(s,e=3e3){clearTimeout(yu),Ct("#notice",s),Ge("#notice").hidden=!1,yu=setTimeout(()=>Ge("#notice").hidden=!0,e)}const Fl=()=>Nl(Q.task.call+"呼叫。"+Q.task.line);function vv(s,e){if(s==="call")Fl(),qi("新呼叫 · 点击电台金色目标确认落点",4800);else if(s==="note")qi(e);else if(s==="alarm")Fr("alarm"),Nl(e);else if(s==="end")oa();else return s==="film"&&(Yn.classList.remove("big"),Ge("#notice").hidden=!0),s==="endFilm"&&Q.result&&oa(),fn.events(s,e)}function Mv(){const s=Ge("#weapons");s.innerHTML="",Qo.forEach((e,t)=>{if(Q.battle.id<=2&&t!==1||Q.battle.id===3&&t===2)return;const n=document.createElement("button");n.className="weapon",n.dataset.gun=t,n.title=Q.battle.id<=2?"八二迫击炮":e.model+" · "+e.caliber;const i=Q.battle.id<=2?"八二迫击炮":e.name;n.innerHTML='<img src="'+fn.pics[Q.vintage?3:t]+'"><label>'+i+"<b></b></label>",n.onclick=()=>{if(!Q.ammo[t])return qi("该武器弹药耗尽");Q.gun=t,Q.count=t===2?6:Q.objective===1?3:1,fn.view(0)},s.append(n)})}function pa(s,e=!1){hr(),Zr=s,rr=!1,Ge("#loading").hidden=!1,Yn.classList.remove("big"),Ge("#notice").hidden=!0,requestAnimationFrame(()=>requestAnimationFrame(()=>{try{Q=new od(s,vv,e),fn.reset(Q),Mv(),Ge("#contacts").replaceChildren();for(const n of Q.units.filter(i=>i.type!=="soldier")){const i=document.createElement("div");i.className="contact "+n.side,i.unit=n,Ge("#contacts").append(i)}Ge("#chapter").innerHTML=Q.battle.name+"<em>"+Q.battle.date.slice(0,4)+"</em>",Ge('[data-cam="1"] span').textContent=Q.battle.drone?"无人侦察":"战术俯瞰",Ge('[data-cam="1"] svg').replaceWith(aa(Q.battle.drone?Ru:Cu)),Ge("#jam").hidden=!Q.battle.drone,Ge("#faction").textContent=Q.name,Ge("#priority").textContent=Q.legacy?"志愿军":"紧急",rr=!0,il=performance.now();const t=fn.render(0);Cf(t),Ge("#loading").hidden=!0,Fl()}catch(t){Rf(t)}}))}function Rf(s){console.error(s),rr=!1,Ge("#loading").hidden=!1,Ct("#loading span","载入失败 · "+s.message)}function yv(s){if(Math.round(s)===Ho)return;Ho=Math.round(s)%360;const e=xv;e.clearRect(0,0,900,100),e.textAlign="center",e.font="600 25px Bahnschrift,Consolas";for(let t=-42;t<=42;t++){const n=450+t*10,i=(Ho+t+360)%360;i%5||(e.fillStyle=i%45?"#e2e3dc":"#f5ba65",e.fillRect(n-1,40,2,i%15?8:18),i%15===0&&e.fillText(["N","NE","E","SE","S","SW","W","NW"][i/45]??String(i),n,28))}Ct("#compass strong",String(Ho).padStart(3,"0")+"°")}function Sv(s){const e=_v;e.drawImage(fn.chart,0,0);const t=(f,d)=>[(f+100)*4,(d+90)*4],n=Yn.classList.contains("big"),i=n?.58:1,[r,o]=t(Q.bx,Q.bz);e.save(),e.translate(r,o),e.rotate(s*Math.PI/180);const c=e.createLinearGradient(0,0,0,-270);c.addColorStop(0,"#ffe3a055"),c.addColorStop(1,"#ffda9200"),e.fillStyle=c,e.beginPath(),e.moveTo(0,0),e.lineTo(-175,-285),e.lineTo(175,-285),e.fill(),e.restore();for(const f of Q.units){if(!f.hp||f.type==="soldier"||f.objective===3&&Q.evacuated)continue;const[d,g]=t(f.x,f.z);e.save(),e.translate(d,g),e.scale(i,i),e.fillStyle=f.side==="blue"?"#83d8ff":"#ff795a",f.side==="blue"?(e.beginPath(),e.moveTo(0,-15),e.lineTo(14,12),e.lineTo(-14,12),e.fill()):f.objective!==Q.objective&&(Q.cam===1||Q.battle.drone)&&e.fillRect(-7,-7,14,14),e.restore()}e.fillStyle="#efb04e",e.fillRect(r-13*i,o-13*i,26*i,26*i);const[l,a]=t(Q.task.x,Q.task.z),[h,u]=t(Q.aim.x,Q.aim.z);e.save(),e.translate(l,a),e.scale(i,i),e.rotate(Math.PI/4),e.fillStyle="#fa6548",e.fillRect(-14,-14,28,28),e.strokeStyle="#ff9175",e.lineWidth=4,e.strokeRect(-21,-21,42,42),e.restore(),e.strokeStyle="#ffe1a3",e.lineWidth=4*i,e.beginPath(),e.arc(h,u,Q.weapon.radius*4+Q.count*1.5,0,Math.PI*2),e.stroke(),e.fillStyle="#fff5cc",e.fillRect(h-3,u-3,6,6),e.fillStyle="#f2f3ef",e.font="bold 36px Bahnschrift",e.fillText("N",744,49),e.beginPath(),e.moveTo(755,59),e.lineTo(770,98),e.lineTo(755,87),e.lineTo(740,98),e.fill()}function bu(s,e,t,n){const i=fn.project(e,t,n),r=Ge(s);r.hidden=!i.visible||i.y<14||i.y>78||i.x<2||i.x>98||i.x>84&&i.y<40||i.x<22&&i.y<43,r.style.left=i.x+"%",r.style.top=i.y+"%"}function Cf(s){yv(s.heading);const e=Q.film;if(Ge("#recon").hidden=!!e||Q.cam!==1||!Q.battle.drone,!Ge("#recon").hidden)for(const n of Ge("#contacts").children){const i=n.unit,r=fn.project(i.x,i.z,2.2);n.hidden=!i.hp||i.objective===3&&Q.evacuated||!r.visible||r.y<14||r.y>76||r.x<21||r.x>84,n.style.left=r.x+"%",n.style.top=r.y+"%",n.textContent=i.side==="blue"?"▲":Math.round(i.hp/i.max*100)+"%"}if(Ge("#interface").classList.toggle("filming",!!e),Ge("#film").hidden=!e,e){const n=e.t<e.shots[0].start?"准备发射":e.t<e.shots[0].end?"弹道跟踪":"毁伤观察";Ct("#film b",(e.replay?"回放":"实况")+"　/　"+n),Ct("#film .flex span",e.t>=e.shots[0].end?e.smoke?"烟幕已展开":"摧毁车辆 "+e.hit+" · 建筑 "+e.buildings:e.t.toFixed(1)+" / "+e.duration.toFixed(1)+" s"),Ct("#speed",e.speed.toFixed(1)+"×"),Ct("#filmPause",e.paused?"继续":"暂停"),Ct("#cut",["自动运镜","炮位镜头","落点镜头"][e.cut]),Ct("#skip",e.replay?"退出回放":"跳过"),Ge(".timeline div").style.width=e.t/e.duration*100+"%",Ge("#alert").hidden=!0;return}Sv(s.heading);const t=Q.task;Ct("#phase",(Q.challenge?"限时 "+Math.ceil(Q.deadline)+" s":"支援任务")+"　"+Math.min(Q.step+1,Q.battle.order.length)+" / "+Q.battle.order.length),Ge("#phase").style.color=Q.deadline<=10?"#ff8a6c":"",Ge("#progress").dataset.id!==Zr+"-"+Q.step&&(Ge("#progress").innerHTML=Q.battle.order.map((n,i)=>'<span class="'+(Q.step>i?"done":Q.step===i?"current":"")+'"></span>').join(""),Ge("#progress").dataset.id=Zr+"-"+Q.step),Ct("#clock span",rd(Q.time)),Ct("#call",t.call),Ct("#line",t.line),Ct("#target span",Tr(t.x,t.z)+"　"+t.hint),Ge("#target").classList.toggle("unlocked",!Q.confirmed),Ct(".mapTitle span",Tr(Q.aim.x,Q.aim.z)),Ct("#channel",Q.legacy?"九兵团":"CH 0"+((Q.objective??0)+1)),Ct("#marker b",t.name),Ct("#marker span",Tr(t.x,t.z)),bu("#marker",t.x,t.z,Q.cam===1?8:4),bu("#reticle",Q.aim.x,Q.aim.z,1),Math.hypot(Q.aim.x-t.x,Q.aim.z-t.z)<2&&(Ge("#reticle").hidden=!0),Kr(".weapon").forEach(n=>{const i=Number(n.dataset.gun);n.classList.toggle("selected",Q.gun===i),n.querySelector("b").textContent=String(Q.ammo[i]).padStart(2,"0"),n.disabled=!Q.ammo[i]}),Kr("[data-cam]").forEach(n=>n.classList.toggle("selected",Number(n.dataset.cam)===Q.cam)),Ge("#replay").classList.toggle("inactive",!Q.last),Ge("#ammo").dataset.smoke!==String(Q.smoke)&&(Ge("#ammo").dataset.smoke=Q.smoke,Ge("#ammo svg").replaceWith(aa(Q.smoke?Au:Pu))),Ge("#ammo").classList.toggle("selected",Q.smoke),Ct("#ammo span",Q.smoke?"烟幕弹":"高爆弹"),Ct("#burst span",Q.count===1?"单发":Q.count+" 发覆盖"),Ct("#position",(Q.battle.id<=2?"82 mm":Q.weapon.model+" · "+Q.weapon.caliber)+"　/　"+Tr(Q.aim.x,Q.aim.z)),Ct("#state",Q.move?"转移中 "+Math.ceil(Q.move)+" s":Q.hidden?"已隐蔽":Q.confirmed?"射击就绪":"待确认目标"),Ct("#fire strong",Q.confirmed?"开 火":"确认目标"),Ge(".status").classList.toggle("unlocked",!Q.confirmed),Ge("#fire").disabled=!!Q.move||Q.hidden,Ct("#safe",Q.incoming?"炮火来袭":Q.drone?"敌机接近":Q.hidden?"隐蔽中":Q.move?"转移中":Q.risk>50?"警戒":"安全"),Ge("#safe").style.color=Q.warn?"#ff8767":Q.risk>50?"var(--gold)":"var(--green)",Ct("#hide span",Q.hidden?"解除":"隐蔽"),Ge("#hide").classList.toggle("active",Q.hidden),Ct("#jam span",Q.jam?"干扰 "+Math.ceil(Q.jam):Q.cool?"冷却 "+Math.ceil(Q.cool):"反无人机"),Ge("#jam").classList.toggle("active",!!Q.jam);for(const[n,i]of[["hp",Q.hp],["risk",Math.floor(Q.risk)]])Ct("#"+n+" span",i+"%"),Ge("#"+n+" .bar div").style.width=i+"%";Ge("#alert").hidden=!Q.warn,Ct("#alert",Q.incoming?"敌方炮火来袭　"+Math.ceil(Q.incoming)+" s　立即转移或隐蔽":"侦察无人机接近　"+Math.ceil(Q.drone)+" s　开启干扰或隐蔽")}function to(s,e,t="Flag"){Tf(!0),Pr.clear(),Yn.classList.remove("big"),Ui.innerHTML='<h2><i data-i="'+t+'"></i>'+s+'<button id="cross"><i data-i="X"></i></button></h2>'+e,wf(),Ui.open||Ui.showModal(),Ge("#cross").onclick=()=>Q.result?no():hr()}function hr(){Ui.open&&Ui.close(),Tf(!1)}function no(){const s=sl.map(e=>'<button class="row '+(e.id===Q.battle.id?"active":"")+'" data-level="'+e.id+'"><small>'+e.date+"</small><b>"+e.name+"</b><span>"+(e.id===2?"中国人民志愿军":e.title)+({1:"　✓",2:"　★"}[localStorage.getItem("fmDone"+e.id)]||"")+"</span></button>").join("");to("选择战役",s+"<p>关卡取材于历史战役。部队呼号、支援任务与地图为游戏创作。选择战役可查看简报。</p>","Map"),Q.result&&(Ge("#cross").onclick=oa),Kr("[data-level]").forEach(e=>e.onclick=()=>bv(Number(e.dataset.level)))}function bv(s){const e=sl[s];to(e.name,"<p>"+e.date+"　 / 　"+e.place+"　 / 　"+e.order.length+" 项支援任务</p><p>"+e.intro+"</p><p>"+(s<=2?"老式迫击炮 · 地面观察哨":s===3?"榴弹炮 · 迫击炮 · 地面观察哨":"榴弹炮 · 迫击炮 · 火箭炮 · "+(e.drone?"无人机":"地面观察哨"))+'</p><label class="challenge"><input type="checkbox" id="challenge">限时挑战　每次呼叫限时 36 秒，弹药减少，暴露加快</label><div class="flex"><button id="back" class="action secondary">返回战役</button><button id="begin" class="action">进入战场</button></div>'),It("#back",no),It("#begin",()=>pa(s,Ge("#challenge").checked))}function oc(){to("战场暂停","<p>"+Q.battle.name+"　/　"+Q.name+'</p><div class="flex"><button class="action secondary" id="new">重新开始</button><button class="action secondary" id="choose">选择战役</button><button class="action" id="resume">继续游戏</button></div>',"Pause"),It("#resume",hr),It("#new",()=>pa(Zr,Q.challenge)),It("#choose",no)}function Eu(){to("操作指南",'<p>首次呼叫已预选目标和弹种。后续呼叫请确认目标，按需更换弹种和发射模式。完成全部呼叫即可过关。</p><p>拖动场景旋转镜头，滚轮缩放。按 1 / 2 / 3 切换视角。点击战术地图或俯瞰画面可修改落点，点击电台金色目标可重新锁定。M 展开地图。</p><p>点击武器、弹种和发射模式切换配置。空格确认或开火。高爆弹打击装甲，烟幕弹掩护撤离。R 回放上次齐射，可减速观察毁伤。</p><p>敌方侦察时可隐蔽或开启干扰。收到炮击警报后及时转移。隐蔽会减轻损伤，需解除后才能开火。转移用时 5 秒。</p><p>按住 V 录入本地通话，松开结束，耳机键回听。仅保留最近一次，关闭页面即清除。扬声器键重听中文呼叫，需系统支持中文语音。</p><button class="action" id="ok">返回战场</button>',"CircleHelp"),It("#ok",hr)}function oa(){const{success:s,reason:e}=Q.result;to(s?"支援任务完成":e,"<p>"+Q.battle.name+"　 / 　"+Q.name+"</p><p>完成呼叫　"+Q.step+" / "+Q.battle.order.length+"　　 发射弹药　"+Q.spent+" 发</p><p>摧毁车辆　"+Q.kills+"　　 阵地耐久　"+Q.hp+'%</p><div class="flex"><button class="action secondary" id="again">重新开始</button>'+(Q.last?'<button class="action secondary" id="last">最后一击回放</button>':"")+'<button class="action" id="choose">选择战役</button></div>'),It("#choose",no),It("#again",()=>pa(Zr,Q.challenge)),Q.last&&It("#last",()=>{hr(),Q.replay()})}function Tu(){dv((s,e)=>{Ge("#mic").classList.toggle("active",e),qi(s,e?12e3:2400)})}function Ev(){const s=()=>{fv().catch(console.error)};window.addEventListener("pointerdown",s),window.addEventListener("keydown",s),window.addEventListener("pointerdown",n=>{n.target.closest("#volumePanel,#audio")||(Ge("#volumePanel").hidden=!0),n.target.closest("button")&&Fr("ui")}),It("#campaign",no),It("#pause",oc),It("#help",Eu),It("#repeat",Fl),It("#target",()=>{Q.lock(),fn.view(1),qi("已锁定 · "+Q.task.name)}),It("#recording",async()=>{await pv()||qi("按住 V 录制一条本地通话")}),Ge("#mic").onpointerdown=n=>{n.preventDefault(),Ge("#mic").setPointerCapture(n.pointerId),Tu()},Ge("#mic").onpointerup=Ge("#mic").onpointercancel=Jo,It("#expand",()=>Yn.classList.toggle("big")),It("#map",n=>{const i=Af.getBoundingClientRect();Q.setAim((n.clientX-i.left)/i.width*200-100,(n.clientY-i.top)/i.height*180-90),Yn.classList.remove("big"),fn.view(1),qi("已调整落点 · "+Tr(Q.aim.x,Q.aim.z),1200)}),It("#full",async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{qi("当前窗口不支持全屏")}}),It("#audio",()=>Ge("#volumePanel").hidden=!Ge("#volumePanel").hidden);const e=()=>{const n=Number(Ge("#vol").value);hv(n/100),Ct("#volumePanel span",n+"%"),Ge("#audio svg").replaceWith(aa(n?Lu:Iu))};Ge("#vol").value=Math.round(uv()*100),Ge("#vol").oninput=e,e();for(const n of["hide","move","jam"])It("#"+n,()=>Q.defend(n));Kr("[data-cam]").forEach(n=>n.onclick=()=>fn.view(Number(n.dataset.cam))),It("#replay",()=>Q.replay()),It("#fire",()=>Q.confirmed?Q.shoot():Ge("#target").click()),It("#ammo",()=>Q.smoke=!Q.smoke),It("#burst",()=>Q.count={1:3,3:6,6:1}[Q.count]),It("#skip",()=>Q.filmStep(0,!0)),It("#filmPause",()=>Q.film.paused=!Q.film.paused),It("#speed",()=>{const n=Q.film;n.speed=n.speed===1?.5:n.speed===.5?2:1}),It("#cut",()=>Q.film.cut=(Q.film.cut+1)%3),Ui.oncancel=n=>{n.preventDefault(),Q.result?oa():hr()},window.onblur=()=>{Pr.clear(),Jo()},window.addEventListener("keyup",n=>{Pr.delete(n.code),n.code==="KeyV"&&Jo()}),window.addEventListener("keydown",n=>{if(!(Ui.open||!rr)&&((n.code==="Space"||n.code==="Escape")&&n.preventDefault(),!(n.repeat||Pr.has(n.code)))){if(Pr.add(n.code),Q.film){n.code==="Escape"?Q.filmStep(0,!0):n.code==="Space"&&(Q.film.paused=!Q.film.paused);return}/^Digit[123]$/.test(n.code)&&fn.view(Number(n.key)-1),n.code==="Escape"&&(Yn.classList.contains("big")?Yn.classList.remove("big"):oc()),n.code==="KeyV"&&Tu(),n.code==="KeyH"&&Eu(),n.code==="KeyM"&&Yn.classList.toggle("big"),n.code==="KeyR"&&Q.replay(),n.code==="Space"&&Ge("#fire").click()}});let t;cs.onpointerdown=n=>{if(!Q.film){if(Yn.classList.contains("big")){Yn.classList.remove("big");return}t={x:n.clientX,y:n.clientY,drag:0},cs.setPointerCapture(n.pointerId)}},cs.onpointermove=n=>{if(!t)return;const i=n.clientX-t.x,r=n.clientY-t.y;t.drag+=Math.abs(i)+Math.abs(r),fn.drag(i,r),t.x=n.clientX,t.y=n.clientY},cs.onpointerup=n=>{if(t?.drag<5){const i=fn.groundHit(n.clientX,n.clientY);i&&Q.setAim(i.x,i.z)}t=null},cs.onpointercancel=()=>t=null,cs.onwheel=n=>{Q.film||fn.zoomBy(n.deltaY)},document.addEventListener("visibilitychange",()=>{document.hidden&&rr&&!Ui.open&&!Q.result&&oc()})}function Pf(s){const e=ln((s-il)/1e3,0,.12);if(il=s,rr&&!Ui.open){Q.tick(e);const t=fn.render(e);s-Su>55&&(Cf(t),Su=s)}requestAnimationFrame(Pf)}async function Tv(){fn=await mv(cs),Ev(),pa(location.hash==="#chosin"?2:6),requestAnimationFrame(Pf)}Tv().catch(Rf);
