const td=n=>()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,Va=(n,t)=>{const e=document.createElement("canvas");return e.width=n,e.height=t,e.getContext("2d")},bu={F:[46,"M0 0L43 1L42 16L17 16L17 29L39 29L38 45L17 45L17 70L1 70Z"],R:[50,"M0 70L1 2Q49 -7 47 22Q47 36 35 40L50 70L30 70L19 45L17 45L17 69Z M17 16L17 31Q31 31 30 22Q30 14 17 16Z"],O:[53,"M27 0Q52 -2 51 35Q52 71 26 70Q0 71 1 35Q0 0 27 0ZM26 15C15 15 14 55 26 55C37 55 36 15 26 15Z"],T:[51,"M0 1L49 0L49 17L33 17L34 70L16 69L17 17L0 17Z"],A:[54,"M-1 70L15 0L38 0L54 69L36 69L34 57L19 57L17 70Z M21 43L31 43L26 17Z"],M:[63,"M1 70L1 0L22 1L31 28L42 0L61 0L62 70L46 70L45 26L35 52L26 52L17 24L17 69Z"],P:[49,"M0 70L1 2Q49 -6 46 23Q45 43 17 44L17 69Z M17 16L17 31Q31 31 30 22Q30 14 17 16Z"],E:[45,"M1 0L42 1L41 15L18 15L18 28L37 27L37 40L18 41L17 54L42 53L41 69L0 70Z"],N:[54,"M1 70L0 1L17 0L34 38L33 0L49 0L50 69L34 70L16 32L17 70Z"],C:[48,"M45 6L39 20Q18 7 18 37Q18 61 40 49L45 63Q36 72 20 69C-9 63 -6 6 18 1Q33 -3 45 6Z"],I:[22,"M2 0L19 1L18 69L1 70Z"],L:[45,"M0 0L17 0L17 54L41 53L41 70L1 69Z"],S:[48,"M44 5L39 19C25 12 11 16 22 25C37 32 51 37 43 57Q33 78 0 65L5 49C20 59 39 52 21 43C8 37 -6 30 3 11Q14 -7 44 5Z"],K:[51,"M0 70L1 0L17 0L17 28L31 0L49 1L30 34L50 70L31 70L17 41L17 70Z"],Y:[53,"M1 1L18 0L27 26L35 0L52 1L34 43L33 69L16 70L17 43Z"]};function Tf(n,t,e,i,s,r,o,a=1){n.save(),n.fillStyle=s,n.fill(t,"evenodd"),n.clip(t,"evenodd");for(let l=0;l<e*i*.33*a;l++){let c=o()*(e+30)-18,h=o()*(i+24)-12,f=o()*16+4;n.lineWidth=.2+o()*1.25,n.strokeStyle=l%4?"#fffde7":r,n.globalAlpha=.04+o()**3*.49,n.beginPath(),n.moveTo(c,h),n.lineTo(c+f,h-f*(.55+o()*.48)),n.stroke()}n.restore(),n.lineWidth=1.9,n.strokeStyle=r,n.stroke(t),n.save(),n.translate(.7,-.65),n.globalAlpha=.68,n.lineWidth=.85,n.stroke(t),n.restore()}function Eu(n){const t=document.documentElement.style,e=td(60),i=document.querySelector("#logo");i.width=1040,i.height=540;let s=i.getContext("2d");s.scale(3,3),s.lineJoin="round",s.lineCap="round",s.translate(33,30),s.transform(1,-.092,-.19,1,0,0);for(let l=0;l<2;l++){s.save(),l&&(s.translate(9,75),s.scale(1.055,.94));for(let c of l?"FORCE":"PENCIL"){const[h,f]=bu[c],d=new Path2D(f);let u=l?"#851f26":"#113866";s.save(),s.rotate((e()-.4)*.065),s.translate(0,e()*4),s.strokeStyle="#fffdf3",s.lineWidth=7,s.stroke(d),s.fillStyle=u;for(let S=0;S<=6;S++)s.translate(-.52,.7),s.fill(d,"evenodd");s.translate(3.64,-4.9),Tf(s,d,h,74,l?"#e53023":"#125fc0",u,e),s.restore(),s.translate(h+4,0)}s.restore()}s.scale(1.64,1),s.strokeStyle="#ba2c21";for(let l=0;l<4;l++)s.lineWidth=.8+e()*1.6,s.beginPath(),s.moveTo(6+10*e(),153+e()*4),s.quadraticCurveTo(67,150,154+17*e(),153+4*e()),s.stroke();const r=Va(320,320),o=r.createImageData(320,320);for(let l=0;l<o.data.length;l+=4){const c=Math.round(118+(e()+e()-1)*117);o.data[l]=o.data[l+1]=o.data[l+2]=c,o.data[l+3]=255}r.putImageData(o,0,0),t.setProperty("--grain","url("+r.canvas.toDataURL()+")"),s=Va(660,210),s.scale(2,2),s.lineCap="round",s.lineJoin="round",s.translate(10,10);const a=new Path2D("M3 5Q161 0 309 4L306 91Q127 87 1 91Z");s.save(),s.translate(-1.3,4),s.fillStyle="#7d261e",s.fill(a),s.restore(),Tf(s,a,320,95,"#eb3224","#90201f",e,.62);for(let l=0;l<115;l++){const c=e()*316,h=l%2?e()*4+89:e()*5;s.lineWidth=e()*2+.14,s.strokeStyle=l%3?"#be2b21":"#ea3227",s.beginPath(),s.moveTo(c-3,h+3),s.lineTo(c+e()*11,h-e()*5),s.stroke()}t.setProperty("--button","url("+s.canvas.toDataURL()+")"),s=Va(376,54),s.scale(2,2);for(let l=0;l<2400;l++){let c=e()*212-12,h=e()*32;s.beginPath(),s.moveTo(c,h),s.lineTo(c+e()*14,h-12),s.strokeStyle=l%4?"#fff":"#051836",s.globalAlpha=e()*.52,s.lineWidth=e()*1.2,s.stroke()}t.setProperty("--hatch","url("+s.canvas.toDataURL()+")")}function Tu(n){const t=document.getElementById("edges"),e=t.width=innerWidth,i=t.height=innerHeight,s=t.getContext("2d"),r=td(14),o=Math.min(e,i),a=o*(n?.023:.012),l="#fffdf4";for(let c=0;c<4;c++){s.save(),s.translate(c===1||c===2?e:0,c>=2?i:0),s.rotate(c*Math.PI/2);const h=c%2?i:e;s.strokeStyle=l,s.lineCap="round";for(let f=-100;f<h+100;f+=.9){const d=a*(.79+.23*Math.sin(.054*f)+.13*Math.cos(.095*f)+r()**3*1.5);s.globalAlpha=.4+r()*.58,s.lineWidth=.8+r()*3.5,s.beginPath(),s.moveTo(f,-6),s.lineTo(f+d*.75,d),s.stroke()}s.restore()}if(n){const c=document.getElementById("brand").getBoundingClientRect(),h=c.right+20;s.fillStyle=l;let f=s.createRadialGradient(0,0,h*.5,0,0,h*1.5);f.addColorStop(0,l),f.addColorStop(.4,"#fffdf4dc"),f.addColorStop(1,"#fffdf400"),s.fillStyle=f,s.fillRect(0,0,e,i);for(let d=0;d<1400;d++){let u=r()*h*1.3,S=r()*c.height*1.85;(u/h)**2+(S/c.height/1.6)**2>1.4||(s.lineWidth=r()*5,s.strokeStyle="rgba(255,253,244,"+(.07+r()*.28)+")",s.beginPath(),s.moveTo(u,S),s.lineTo(u-90,S+62),s.stroke())}}}const wu={left:"M30 5L10 20L30 35 27 24 39 23 39 16 27 16Z",right:"M10 5L30 20L10 35 13 24 1 23 1 16 13 16Z",keyboard:"M2 10L37 9 38 31 2 32Z M7 15h2m4 0h2m4 0h2m4 0h2m4 0h1M7 20h2m4 0h2m4 0h2m4 0h2m4 0h1M12 26h16",gear:"M17 3h6l1 5 4 2 5-2 3 6-4 4v5l4 4-4 6-5-2-4 2-1 5h-6l-1-5-4-2-5 2-3-6 4-4v-5l-4-4 3-6 5 2 5-2Z M26 20a6 6 0 1 0-12 0 6 6 0 0 0 12 0",speed:"M4 29a17 17 0 1 1 32 0H4 M18 24l10-10-6 12zm-9-5 2 1m4-8 1 3m5-4v3m9 6 2-1",turn:"M6 27c0-26 27-25 28-10C36 32 14 32 8 17 M17 20 7 15 8 25 M4 33q20 3 30-4",shield:"M20 3Q26 9 35 9Q36 29 20 37Q3 28 5 9Q13 8 20 3Z M20 10v20Q29 24 29 14Z",rotor:"M2 3H27 M14 3V8 M18 9L6 11L2 17L4 21H17L24 16L37 13L39 4L35 5L32 9L22 10Z M10 21V25H20 M19 21V25 M8 25H24",armor:"M4 15H35L31 22H9Z M8 15L13 7H24L28 15 M9 10H1",plane:"M3 20 14 17 20 4 25 4 23 16 35 13Q49 16 35 20L23 23 25 36 20 36 14 24 4 25 0 30 0 15Z",pin:"M20 37Q2 18 10 9A13 13 0 0 1 31 10Q37 20 20 37 M25 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0",star:"M20 3L25 14 38 15 28 24 31 37 20 30 8 37 11 23 2 15 15 14Z"};function Ni(n,t="none"){return'<svg aria-hidden="true" viewBox="0 0 40 40" fill="'+t+'" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="'+wu[n]+'"/></svg>'}function ed(n){return'<span class="stars" aria-label="'+n+' 星">'+[0,1,2].map(t=>Ni("star",t<n?"#ffca1f":"none")).join("")+"</span>"}const{pow:Au,abs:Ga,floor:wf,imul:Ko,max:nd,min:Ru}=Math,Cu=n=>Ru(1,nd(0,n));function we(n,t,e){const i=Cu((e-n)/(t-n));return i*i*(3-2*i)}function oo(n,t){let e=Ko(n,73856093)^Ko(t,19349663)^68216137;return e=Ko(e^e>>>15,73244475),((e^e>>>16)>>>0)/4294967296}function On(n,t){const e=wf(n),i=wf(t);return n-=e,t-=i,n*=n*(3-2*n),t*=t*(3-2*t),(oo(e,i)*(1-n)+oo(e+1,i)*n)*(1-t)+(oo(e,i+1)*(1-n)+oo(e+1,i+1)*n)*t}function Le(n,t,e){const i=Ga(t),s=nd(i,Ga(e));if(s<=60)return 0;const r=On((t+370)/167,e/172),o=On(t/39,e/49),a=On(t/329+n,e/277),l=we(0,174,i);let c=((a-.5)*24+(r-.5)*12+(o-.5)*1.7)*(.37+.63*l);if(n===1&&(c+=we(110,790,i)*(7+10*On(t/225,e/206))),n===2&&(c+=we(50,998,i)*(13+22*On(t/243,e/310))),s<1500)return c*we(60,148,s);const h=Au(1-Ga(2*On(t/534,e/412)-1),2),f=n===1?169+255*we(.32,.57,a)+o*14+r*47:n===2?240+395*a+510*h+o*69:75+128*a+96*h+32*r;if(n===0&&t<-1500)return c-(c+52)*we(1502,1850,i);const d=1500+308*On(t/378,e/464);return c+we(d,d+532+186*a,s)*f}const Wa=new Map;function Yc(n){if(Wa.has(n))return Wa.get(n);let t=2601+n;const e=()=>(t=Ko(t,1664525)+1013904223>>>0)/4294967296,i=[];for(let s=0;s<108;s++){let r,o,a,l;const c=s%6;do r=(s%2?1:-1)*(88+e()**1.68*1268),o=(e()-.5)*2780,a=c<2?6.4:c===2?4.5:c===3?5.3:4+e()*7,l=c<2?8.8:c===2?4.8:c===3?2.28:a*(n===1?2.5:.94);while(i.some(h=>(h.x-r)**2+(h.z-o)**2<(a+h.r+32)**2));i.push({x:r,z:o,r:a,h:l})}return Wa.set(n,i),i}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const $c="180",Pu=0,Af=1,Lu=2,id=1,Du=2,mi=3,Gi=0,Ve=1,Ke=2,Bi=0,er=1,Rf=2,Cf=3,Pf=4,Iu=5,fs=100,Uu=101,Nu=102,Fu=103,ku=104,Ou=200,Bu=201,zu=202,Hu=203,Wl=204,Xl=205,Vu=206,Gu=207,Wu=208,Xu=209,qu=210,Yu=211,$u=212,ju=213,Ku=214,ql=0,Yl=1,$l=2,cr=3,jl=4,Kl=5,Zl=6,Jl=7,jc=0,Zu=1,Ju=2,zi=0,Qu=1,t0=2,e0=3,n0=4,i0=5,s0=6,r0=7,sd=300,fr=301,hr=302,Ql=303,tc=304,Aa=306,ca=1e3,ds=1001,ec=1002,An=1003,o0=1004,ao=1005,ei=1006,Xa=1007,us=1008,ri=1009,rd=1010,od=1011,Yr=1012,Kc=1013,Es=1014,ni=1015,to=1016,Zc=1017,Jc=1018,$r=1020,ad=35902,ld=35899,cd=1021,fd=1022,Gn=1023,jr=1026,Kr=1027,Qc=1028,tf=1029,hd=1030,ef=1031,nf=1033,Zo=33776,Jo=33777,Qo=33778,ta=33779,nc=35840,ic=35841,sc=35842,rc=35843,oc=36196,ac=37492,lc=37496,cc=37808,fc=37809,hc=37810,dc=37811,uc=37812,pc=37813,mc=37814,gc=37815,_c=37816,vc=37817,xc=37818,Mc=37819,yc=37820,Sc=37821,bc=36492,Ec=36494,Tc=36495,wc=36283,Ac=36284,Rc=36285,Cc=36286,a0=3200,l0=3201,dd=0,c0=1,Ui="",yn="srgb",dr="srgb-linear",fa="linear",ge="srgb",Cs=7680,Lf=519,f0=512,h0=513,d0=514,ud=515,u0=516,p0=517,m0=518,g0=519,Df=35044,pd=35048,If="300 es",ii=2e3,ha=2001;class mr{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const s=i[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const Qe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ea=Math.PI/180,Pc=180/Math.PI;function eo(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Qe[n&255]+Qe[n>>8&255]+Qe[n>>16&255]+Qe[n>>24&255]+"-"+Qe[t&255]+Qe[t>>8&255]+"-"+Qe[t>>16&15|64]+Qe[t>>24&255]+"-"+Qe[e&63|128]+Qe[e>>8&255]+"-"+Qe[e>>16&255]+Qe[e>>24&255]+Qe[i&255]+Qe[i>>8&255]+Qe[i>>16&255]+Qe[i>>24&255]).toLowerCase()}function ie(n,t,e){return Math.max(t,Math.min(e,n))}function _0(n,t){return(n%t+t)%t}function qa(n,t,e){return(1-e)*n+e*t}function Sr(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function gn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}class oe{constructor(t=0,e=0){oe.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ie(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(ie(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class As{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],f=i[s+3];const d=r[o+0],u=r[o+1],S=r[o+2],T=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f;return}if(a===1){t[e+0]=d,t[e+1]=u,t[e+2]=S,t[e+3]=T;return}if(f!==T||l!==d||c!==u||h!==S){let M=1-a;const m=l*d+c*u+h*S+f*T,p=m>=0?1:-1,y=1-m*m;if(y>Number.EPSILON){const g=Math.sqrt(y),_=Math.atan2(g,m*p);M=Math.sin(M*_)/g,a=Math.sin(a*_)/g}const x=a*p;if(l=l*M+d*x,c=c*M+u*x,h=h*M+S*x,f=f*M+T*x,M===1-a){const g=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=g,c*=g,h*=g,f*=g}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,s,r,o){const a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],f=r[o],d=r[o+1],u=r[o+2],S=r[o+3];return t[e]=a*S+h*f+l*u-c*d,t[e+1]=l*S+h*d+c*f-a*u,t[e+2]=c*S+h*u+a*d-l*f,t[e+3]=h*S-a*f-l*d-c*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),f=a(r/2),d=l(i/2),u=l(s/2),S=l(r/2);switch(o){case"XYZ":this._x=d*h*f+c*u*S,this._y=c*u*f-d*h*S,this._z=c*h*S+d*u*f,this._w=c*h*f-d*u*S;break;case"YXZ":this._x=d*h*f+c*u*S,this._y=c*u*f-d*h*S,this._z=c*h*S-d*u*f,this._w=c*h*f+d*u*S;break;case"ZXY":this._x=d*h*f-c*u*S,this._y=c*u*f+d*h*S,this._z=c*h*S+d*u*f,this._w=c*h*f-d*u*S;break;case"ZYX":this._x=d*h*f-c*u*S,this._y=c*u*f+d*h*S,this._z=c*h*S-d*u*f,this._w=c*h*f+d*u*S;break;case"YZX":this._x=d*h*f+c*u*S,this._y=c*u*f+d*h*S,this._z=c*h*S-d*u*f,this._w=c*h*f-d*u*S;break;case"XZY":this._x=d*h*f-c*u*S,this._y=c*u*f-d*h*S,this._z=c*h*S+d*u*f,this._w=c*h*f+d*u*S;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],f=e[10],d=i+a+f;if(d>0){const u=.5/Math.sqrt(d+1);this._w=.25/u,this._x=(h-l)*u,this._y=(r-c)*u,this._z=(o-s)*u}else if(i>a&&i>f){const u=2*Math.sqrt(1+i-a-f);this._w=(h-l)/u,this._x=.25*u,this._y=(s+o)/u,this._z=(r+c)/u}else if(a>f){const u=2*Math.sqrt(1+a-i-f);this._w=(r-c)/u,this._x=(s+o)/u,this._y=.25*u,this._z=(l+h)/u}else{const u=2*Math.sqrt(1+f-i-a);this._w=(o-s)/u,this._x=(r+c)/u,this._y=(l+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ie(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const u=1-e;return this._w=u*o+e*this._w,this._x=u*i+e*this._x,this._y=u*s+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,a),f=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=o*f+this._w*d,this._x=i*f+this._x*d,this._y=s*f+this._y*d,this._z=r*f+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class Z{constructor(t=0,e=0,i=0){Z.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Uf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Uf.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*i),h=2*(a*e-r*s),f=2*(r*i-o*e);return this.x=e+l*c+o*f-a*h,this.y=i+l*h+a*c-r*f,this.z=s+l*f+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this.z=ie(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this.z=ie(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ie(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Ya.copy(this).projectOnVector(t),this.sub(Ya)}reflect(t){return this.sub(Ya.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(ie(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ya=new Z,Uf=new As;class jt{constructor(t,e,i,s,r,o,a,l,c){jt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c)}set(t,e,i,s,r,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],f=i[7],d=i[2],u=i[5],S=i[8],T=s[0],M=s[3],m=s[6],p=s[1],y=s[4],x=s[7],g=s[2],_=s[5],E=s[8];return r[0]=o*T+a*p+l*g,r[3]=o*M+a*y+l*_,r[6]=o*m+a*x+l*E,r[1]=c*T+h*p+f*g,r[4]=c*M+h*y+f*_,r[7]=c*m+h*x+f*E,r[2]=d*T+u*p+S*g,r[5]=d*M+u*y+S*_,r[8]=d*m+u*x+S*E,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],f=h*o-a*c,d=a*l-h*r,u=c*r-o*l,S=e*f+i*d+s*u;if(S===0)return this.set(0,0,0,0,0,0,0,0,0);const T=1/S;return t[0]=f*T,t[1]=(s*c-h*i)*T,t[2]=(a*i-s*o)*T,t[3]=d*T,t[4]=(h*e-s*l)*T,t[5]=(s*r-a*e)*T,t[6]=u*T,t[7]=(i*l-c*e)*T,t[8]=(o*e-i*r)*T,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply($a.makeScale(t,e)),this}rotate(t){return this.premultiply($a.makeRotation(-t)),this}translate(t,e){return this.premultiply($a.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const $a=new jt;function md(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function da(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function v0(){const n=da("canvas");return n.style.display="block",n}const Nf={};function Zr(n){n in Nf||(Nf[n]=!0,console.warn(n))}function x0(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}const Ff=new jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),kf=new jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function M0(){const n={enabled:!0,workingColorSpace:dr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ge&&(s.r=Mi(s.r),s.g=Mi(s.g),s.b=Mi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ge&&(s.r=nr(s.r),s.g=nr(s.g),s.b=nr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ui?fa:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Zr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Zr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[dr]:{primaries:t,whitePoint:i,transfer:fa,toXYZ:Ff,fromXYZ:kf,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:yn},outputColorSpaceConfig:{drawingBufferColorSpace:yn}},[yn]:{primaries:t,whitePoint:i,transfer:ge,toXYZ:Ff,fromXYZ:kf,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:yn}}}),n}const fe=M0();function Mi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function nr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Ps;class y0{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Ps===void 0&&(Ps=da("canvas")),Ps.width=t.width,Ps.height=t.height;const s=Ps.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Ps}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=da("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Mi(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Mi(e[i]/255)*255):e[i]=Mi(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let S0=0;class sf{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:S0++}),this.uuid=eo(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(ja(s[o].image)):r.push(ja(s[o]))}else r=ja(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function ja(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?y0.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let b0=0;const Ka=new Z;class an extends mr{constructor(t=an.DEFAULT_IMAGE,e=an.DEFAULT_MAPPING,i=ds,s=ds,r=ei,o=us,a=Gn,l=ri,c=an.DEFAULT_ANISOTROPY,h=Ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:b0++}),this.uuid=eo(),this.name="",this.source=new sf(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new oe(0,0),this.repeat=new oe(1,1),this.center=new oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new jt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ka).x}get height(){return this.source.getSize(Ka).y}get depth(){return this.source.getSize(Ka).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==sd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ca:t.x=t.x-Math.floor(t.x);break;case ds:t.x=t.x<0?0:1;break;case ec:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ca:t.y=t.y-Math.floor(t.y);break;case ds:t.y=t.y<0?0:1;break;case ec:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}an.DEFAULT_IMAGE=null;an.DEFAULT_MAPPING=sd;an.DEFAULT_ANISOTROPY=1;class Ue{constructor(t=0,e=0,i=0,s=1){Ue.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r;const l=t.elements,c=l[0],h=l[4],f=l[8],d=l[1],u=l[5],S=l[9],T=l[2],M=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(f-T)<.01&&Math.abs(S-M)<.01){if(Math.abs(h+d)<.1&&Math.abs(f+T)<.1&&Math.abs(S+M)<.1&&Math.abs(c+u+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const y=(c+1)/2,x=(u+1)/2,g=(m+1)/2,_=(h+d)/4,E=(f+T)/4,w=(S+M)/4;return y>x&&y>g?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=_/i,r=E/i):x>g?x<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),i=_/s,r=w/s):g<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(g),i=E/r,s=w/r),this.set(i,s,r,e),this}let p=Math.sqrt((M-S)*(M-S)+(f-T)*(f-T)+(d-h)*(d-h));return Math.abs(p)<.001&&(p=1),this.x=(M-S)/p,this.y=(f-T)/p,this.z=(d-h)/p,this.w=Math.acos((c+u+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this.z=ie(this.z,t.z,e.z),this.w=ie(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this.z=ie(this.z,t,e),this.w=ie(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(ie(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class E0 extends mr{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ei,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Ue(0,0,t,e),this.scissorTest=!1,this.viewport=new Ue(0,0,t,e);const s={width:t,height:e,depth:i.depth},r=new an(s);this.textures=[];const o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(t={}){const e={minFilter:ei,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new sf(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ts extends E0{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class gd extends an{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=An,this.minFilter=An,this.wrapR=ds,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class T0 extends an{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=An,this.minFilter=An,this.wrapR=ds,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class qi{constructor(t=new Z(1/0,1/0,1/0),e=new Z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Un.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Un.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=Un.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Un):Un.fromBufferAttribute(r,o),Un.applyMatrix4(t.matrixWorld),this.expandByPoint(Un);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),lo.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),lo.copy(i.boundingBox)),lo.applyMatrix4(t.matrixWorld),this.union(lo)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Un),Un.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(br),co.subVectors(this.max,br),Ls.subVectors(t.a,br),Ds.subVectors(t.b,br),Is.subVectors(t.c,br),Ei.subVectors(Ds,Ls),Ti.subVectors(Is,Ds),Ki.subVectors(Ls,Is);let e=[0,-Ei.z,Ei.y,0,-Ti.z,Ti.y,0,-Ki.z,Ki.y,Ei.z,0,-Ei.x,Ti.z,0,-Ti.x,Ki.z,0,-Ki.x,-Ei.y,Ei.x,0,-Ti.y,Ti.x,0,-Ki.y,Ki.x,0];return!Za(e,Ls,Ds,Is,co)||(e=[1,0,0,0,1,0,0,0,1],!Za(e,Ls,Ds,Is,co))?!1:(fo.crossVectors(Ei,Ti),e=[fo.x,fo.y,fo.z],Za(e,Ls,Ds,Is,co))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Un).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Un).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ai[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ai[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ai[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ai[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ai[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ai[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ai[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ai[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ai),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const ai=[new Z,new Z,new Z,new Z,new Z,new Z,new Z,new Z],Un=new Z,lo=new qi,Ls=new Z,Ds=new Z,Is=new Z,Ei=new Z,Ti=new Z,Ki=new Z,br=new Z,co=new Z,fo=new Z,Zi=new Z;function Za(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Zi.fromArray(n,r);const a=s.x*Math.abs(Zi.x)+s.y*Math.abs(Zi.y)+s.z*Math.abs(Zi.z),l=t.dot(Zi),c=e.dot(Zi),h=i.dot(Zi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const w0=new qi,Er=new Z,Ja=new Z;class gr{constructor(t=new Z,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):w0.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Er.subVectors(t,this.center);const e=Er.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Er,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ja.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Er.copy(t.center).add(Ja)),this.expandByPoint(Er.copy(t.center).sub(Ja))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}const li=new Z,Qa=new Z,ho=new Z,wi=new Z,tl=new Z,uo=new Z,el=new Z;class Ra{constructor(t=new Z,e=new Z(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,li)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=li.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(li.copy(this.origin).addScaledVector(this.direction,e),li.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Qa.copy(t).add(e).multiplyScalar(.5),ho.copy(e).sub(t).normalize(),wi.copy(this.origin).sub(Qa);const r=t.distanceTo(e)*.5,o=-this.direction.dot(ho),a=wi.dot(this.direction),l=-wi.dot(ho),c=wi.lengthSq(),h=Math.abs(1-o*o);let f,d,u,S;if(h>0)if(f=o*l-a,d=o*a-l,S=r*h,f>=0)if(d>=-S)if(d<=S){const T=1/h;f*=T,d*=T,u=f*(f+o*d+2*a)+d*(o*f+d+2*l)+c}else d=r,f=Math.max(0,-(o*d+a)),u=-f*f+d*(d+2*l)+c;else d=-r,f=Math.max(0,-(o*d+a)),u=-f*f+d*(d+2*l)+c;else d<=-S?(f=Math.max(0,-(-o*r+a)),d=f>0?-r:Math.min(Math.max(-r,-l),r),u=-f*f+d*(d+2*l)+c):d<=S?(f=0,d=Math.min(Math.max(-r,-l),r),u=d*(d+2*l)+c):(f=Math.max(0,-(o*r+a)),d=f>0?r:Math.min(Math.max(-r,-l),r),u=-f*f+d*(d+2*l)+c);else d=o>0?-r:r,f=Math.max(0,-(o*d+a)),u=-f*f+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Qa).addScaledVector(ho,d),u}intersectSphere(t,e){li.subVectors(t.center,this.origin);const i=li.dot(this.direction),s=li.dot(li)-i*i,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(t.min.z-d.z)*f,l=(t.max.z-d.z)*f):(a=(t.max.z-d.z)*f,l=(t.min.z-d.z)*f),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,li)!==null}intersectTriangle(t,e,i,s,r){tl.subVectors(e,t),uo.subVectors(i,t),el.crossVectors(tl,uo);let o=this.direction.dot(el),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;wi.subVectors(this.origin,t);const l=a*this.direction.dot(uo.crossVectors(wi,uo));if(l<0)return null;const c=a*this.direction.dot(tl.cross(wi));if(c<0||l+c>o)return null;const h=-a*wi.dot(el);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Se{constructor(t,e,i,s,r,o,a,l,c,h,f,d,u,S,T,M){Se.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c,h,f,d,u,S,T,M)}set(t,e,i,s,r,o,a,l,c,h,f,d,u,S,T,M){const m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=f,m[14]=d,m[3]=u,m[7]=S,m[11]=T,m[15]=M,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Se().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,s=1/Us.setFromMatrixColumn(t,0).length(),r=1/Us.setFromMatrixColumn(t,1).length(),o=1/Us.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){const d=o*h,u=o*f,S=a*h,T=a*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=u+S*c,e[5]=d-T*c,e[9]=-a*l,e[2]=T-d*c,e[6]=S+u*c,e[10]=o*l}else if(t.order==="YXZ"){const d=l*h,u=l*f,S=c*h,T=c*f;e[0]=d+T*a,e[4]=S*a-u,e[8]=o*c,e[1]=o*f,e[5]=o*h,e[9]=-a,e[2]=u*a-S,e[6]=T+d*a,e[10]=o*l}else if(t.order==="ZXY"){const d=l*h,u=l*f,S=c*h,T=c*f;e[0]=d-T*a,e[4]=-o*f,e[8]=S+u*a,e[1]=u+S*a,e[5]=o*h,e[9]=T-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const d=o*h,u=o*f,S=a*h,T=a*f;e[0]=l*h,e[4]=S*c-u,e[8]=d*c+T,e[1]=l*f,e[5]=T*c+d,e[9]=u*c-S,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const d=o*l,u=o*c,S=a*l,T=a*c;e[0]=l*h,e[4]=T-d*f,e[8]=S*f+u,e[1]=f,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=u*f+S,e[10]=d-T*f}else if(t.order==="XZY"){const d=o*l,u=o*c,S=a*l,T=a*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=d*f+T,e[5]=o*h,e[9]=u*f-S,e[2]=S*f-u,e[6]=a*h,e[10]=T*f+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(A0,t,R0)}lookAt(t,e,i){const s=this.elements;return En.subVectors(t,e),En.lengthSq()===0&&(En.z=1),En.normalize(),Ai.crossVectors(i,En),Ai.lengthSq()===0&&(Math.abs(i.z)===1?En.x+=1e-4:En.z+=1e-4,En.normalize(),Ai.crossVectors(i,En)),Ai.normalize(),po.crossVectors(En,Ai),s[0]=Ai.x,s[4]=po.x,s[8]=En.x,s[1]=Ai.y,s[5]=po.y,s[9]=En.y,s[2]=Ai.z,s[6]=po.z,s[10]=En.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],f=i[5],d=i[9],u=i[13],S=i[2],T=i[6],M=i[10],m=i[14],p=i[3],y=i[7],x=i[11],g=i[15],_=s[0],E=s[4],w=s[8],v=s[12],b=s[1],A=s[5],R=s[9],C=s[13],P=s[2],L=s[6],O=s[10],H=s[14],B=s[3],z=s[7],V=s[11],q=s[15];return r[0]=o*_+a*b+l*P+c*B,r[4]=o*E+a*A+l*L+c*z,r[8]=o*w+a*R+l*O+c*V,r[12]=o*v+a*C+l*H+c*q,r[1]=h*_+f*b+d*P+u*B,r[5]=h*E+f*A+d*L+u*z,r[9]=h*w+f*R+d*O+u*V,r[13]=h*v+f*C+d*H+u*q,r[2]=S*_+T*b+M*P+m*B,r[6]=S*E+T*A+M*L+m*z,r[10]=S*w+T*R+M*O+m*V,r[14]=S*v+T*C+M*H+m*q,r[3]=p*_+y*b+x*P+g*B,r[7]=p*E+y*A+x*L+g*z,r[11]=p*w+y*R+x*O+g*V,r[15]=p*v+y*C+x*H+g*q,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],f=t[6],d=t[10],u=t[14],S=t[3],T=t[7],M=t[11],m=t[15];return S*(+r*l*f-s*c*f-r*a*d+i*c*d+s*a*u-i*l*u)+T*(+e*l*u-e*c*d+r*o*d-s*o*u+s*c*h-r*l*h)+M*(+e*c*f-e*a*u-r*o*f+i*o*u+r*a*h-i*c*h)+m*(-s*a*h-e*l*f+e*a*d+s*o*f-i*o*d+i*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],f=t[9],d=t[10],u=t[11],S=t[12],T=t[13],M=t[14],m=t[15],p=f*M*c-T*d*c+T*l*u-a*M*u-f*l*m+a*d*m,y=S*d*c-h*M*c-S*l*u+o*M*u+h*l*m-o*d*m,x=h*T*c-S*f*c+S*a*u-o*T*u-h*a*m+o*f*m,g=S*f*l-h*T*l-S*a*d+o*T*d+h*a*M-o*f*M,_=e*p+i*y+s*x+r*g;if(_===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const E=1/_;return t[0]=p*E,t[1]=(T*d*r-f*M*r-T*s*u+i*M*u+f*s*m-i*d*m)*E,t[2]=(a*M*r-T*l*r+T*s*c-i*M*c-a*s*m+i*l*m)*E,t[3]=(f*l*r-a*d*r-f*s*c+i*d*c+a*s*u-i*l*u)*E,t[4]=y*E,t[5]=(h*M*r-S*d*r+S*s*u-e*M*u-h*s*m+e*d*m)*E,t[6]=(S*l*r-o*M*r-S*s*c+e*M*c+o*s*m-e*l*m)*E,t[7]=(o*d*r-h*l*r+h*s*c-e*d*c-o*s*u+e*l*u)*E,t[8]=x*E,t[9]=(S*f*r-h*T*r-S*i*u+e*T*u+h*i*m-e*f*m)*E,t[10]=(o*T*r-S*a*r+S*i*c-e*T*c-o*i*m+e*a*m)*E,t[11]=(h*a*r-o*f*r-h*i*c+e*f*c+o*i*u-e*a*u)*E,t[12]=g*E,t[13]=(h*T*s-S*f*s+S*i*d-e*T*d-h*i*M+e*f*M)*E,t[14]=(S*a*s-o*T*s-S*i*l+e*T*l+o*i*M-e*a*M)*E,t[15]=(o*f*s-h*a*s+h*i*l-e*f*l-o*i*d+e*a*d)*E,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,f=a+a,d=r*c,u=r*h,S=r*f,T=o*h,M=o*f,m=a*f,p=l*c,y=l*h,x=l*f,g=i.x,_=i.y,E=i.z;return s[0]=(1-(T+m))*g,s[1]=(u+x)*g,s[2]=(S-y)*g,s[3]=0,s[4]=(u-x)*_,s[5]=(1-(d+m))*_,s[6]=(M+p)*_,s[7]=0,s[8]=(S+y)*E,s[9]=(M-p)*E,s[10]=(1-(d+T))*E,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;let r=Us.set(s[0],s[1],s[2]).length();const o=Us.set(s[4],s[5],s[6]).length(),a=Us.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Nn.copy(this);const c=1/r,h=1/o,f=1/a;return Nn.elements[0]*=c,Nn.elements[1]*=c,Nn.elements[2]*=c,Nn.elements[4]*=h,Nn.elements[5]*=h,Nn.elements[6]*=h,Nn.elements[8]*=f,Nn.elements[9]*=f,Nn.elements[10]*=f,e.setFromRotationMatrix(Nn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=ii,l=!1){const c=this.elements,h=2*r/(e-t),f=2*r/(i-s),d=(e+t)/(e-t),u=(i+s)/(i-s);let S,T;if(l)S=r/(o-r),T=o*r/(o-r);else if(a===ii)S=-(o+r)/(o-r),T=-2*o*r/(o-r);else if(a===ha)S=-o/(o-r),T=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=f,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=S,c[14]=T,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=ii,l=!1){const c=this.elements,h=2/(e-t),f=2/(i-s),d=-(e+t)/(e-t),u=-(i+s)/(i-s);let S,T;if(l)S=1/(o-r),T=o/(o-r);else if(a===ii)S=-2/(o-r),T=-(o+r)/(o-r);else if(a===ha)S=-1/(o-r),T=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=f,c[9]=0,c[13]=u,c[2]=0,c[6]=0,c[10]=S,c[14]=T,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Us=new Z,Nn=new Se,A0=new Z(0,0,0),R0=new Z(1,1,1),Ai=new Z,po=new Z,En=new Z,Of=new Se,Bf=new As;class Yn{constructor(t=0,e=0,i=0,s=Yn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],f=s[2],d=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(ie(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ie(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,u),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(ie(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,u),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ie(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,u),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ie(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,u));break;case"XZY":this._z=Math.asin(-ie(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Of.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Of,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Bf.setFromEuler(this),this.setFromQuaternion(Bf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Yn.DEFAULT_ORDER="XYZ";class _d{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let C0=0;const zf=new Z,Ns=new As,ci=new Se,mo=new Z,Tr=new Z,P0=new Z,L0=new As,Hf=new Z(1,0,0),Vf=new Z(0,1,0),Gf=new Z(0,0,1),Wf={type:"added"},D0={type:"removed"},Fs={type:"childadded",child:null},nl={type:"childremoved",child:null};class Ge extends mr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:C0++}),this.uuid=eo(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ge.DEFAULT_UP.clone();const t=new Z,e=new Yn,i=new As,s=new Z(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Se},normalMatrix:{value:new jt}}),this.matrix=new Se,this.matrixWorld=new Se,this.matrixAutoUpdate=Ge.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ge.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new _d,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ns.setFromAxisAngle(t,e),this.quaternion.multiply(Ns),this}rotateOnWorldAxis(t,e){return Ns.setFromAxisAngle(t,e),this.quaternion.premultiply(Ns),this}rotateX(t){return this.rotateOnAxis(Hf,t)}rotateY(t){return this.rotateOnAxis(Vf,t)}rotateZ(t){return this.rotateOnAxis(Gf,t)}translateOnAxis(t,e){return zf.copy(t).applyQuaternion(this.quaternion),this.position.add(zf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Hf,t)}translateY(t){return this.translateOnAxis(Vf,t)}translateZ(t){return this.translateOnAxis(Gf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ci.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?mo.copy(t):mo.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Tr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ci.lookAt(Tr,mo,this.up):ci.lookAt(mo,Tr,this.up),this.quaternion.setFromRotationMatrix(ci),s&&(ci.extractRotation(s.matrixWorld),Ns.setFromRotationMatrix(ci),this.quaternion.premultiply(Ns.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Wf),Fs.child=t,this.dispatchEvent(Fs),Fs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(D0),nl.child=t,this.dispatchEvent(nl),nl.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ci.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ci.multiply(t.parent.matrixWorld)),t.applyMatrix4(ci),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Wf),Fs.child=t,this.dispatchEvent(Fs),Fs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,t,P0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,L0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),f=o(t.shapes),d=o(t.skeletons),u=o(t.animations),S=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),f.length>0&&(i.shapes=f),d.length>0&&(i.skeletons=d),u.length>0&&(i.animations=u),S.length>0&&(i.nodes=S)}return i.object=s,i;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}}Ge.DEFAULT_UP=new Z(0,1,0);Ge.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ge.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Fn=new Z,fi=new Z,il=new Z,hi=new Z,ks=new Z,Os=new Z,Xf=new Z,sl=new Z,rl=new Z,ol=new Z,al=new Ue,ll=new Ue,cl=new Ue;class Dn{constructor(t=new Z,e=new Z,i=new Z){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Fn.subVectors(t,e),s.cross(Fn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){Fn.subVectors(s,e),fi.subVectors(i,e),il.subVectors(t,e);const o=Fn.dot(Fn),a=Fn.dot(fi),l=Fn.dot(il),c=fi.dot(fi),h=fi.dot(il),f=o*c-a*a;if(f===0)return r.set(0,0,0),null;const d=1/f,u=(c*l-a*h)*d,S=(o*h-a*l)*d;return r.set(1-u-S,S,u)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,hi)===null?!1:hi.x>=0&&hi.y>=0&&hi.x+hi.y<=1}static getInterpolation(t,e,i,s,r,o,a,l){return this.getBarycoord(t,e,i,s,hi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,hi.x),l.addScaledVector(o,hi.y),l.addScaledVector(a,hi.z),l)}static getInterpolatedAttribute(t,e,i,s,r,o){return al.setScalar(0),ll.setScalar(0),cl.setScalar(0),al.fromBufferAttribute(t,e),ll.fromBufferAttribute(t,i),cl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(al,r.x),o.addScaledVector(ll,r.y),o.addScaledVector(cl,r.z),o}static isFrontFacing(t,e,i,s){return Fn.subVectors(i,e),fi.subVectors(t,e),Fn.cross(fi).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Fn.subVectors(this.c,this.b),fi.subVectors(this.a,this.b),Fn.cross(fi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Dn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Dn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return Dn.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return Dn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Dn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,s=this.b,r=this.c;let o,a;ks.subVectors(s,i),Os.subVectors(r,i),sl.subVectors(t,i);const l=ks.dot(sl),c=Os.dot(sl);if(l<=0&&c<=0)return e.copy(i);rl.subVectors(t,s);const h=ks.dot(rl),f=Os.dot(rl);if(h>=0&&f<=h)return e.copy(s);const d=l*f-h*c;if(d<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(i).addScaledVector(ks,o);ol.subVectors(t,r);const u=ks.dot(ol),S=Os.dot(ol);if(S>=0&&u<=S)return e.copy(r);const T=u*c-l*S;if(T<=0&&c>=0&&S<=0)return a=c/(c-S),e.copy(i).addScaledVector(Os,a);const M=h*S-u*f;if(M<=0&&f-h>=0&&u-S>=0)return Xf.subVectors(r,s),a=(f-h)/(f-h+(u-S)),e.copy(s).addScaledVector(Xf,a);const m=1/(M+T+d);return o=T*m,a=d*m,e.copy(i).addScaledVector(ks,o).addScaledVector(Os,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const vd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ri={h:0,s:0,l:0},go={h:0,s:0,l:0};function fl(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class te{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=yn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,fe.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=fe.workingColorSpace){return this.r=t,this.g=e,this.b=i,fe.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=fe.workingColorSpace){if(t=_0(t,1),e=ie(e,0,1),i=ie(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=fl(o,r,t+1/3),this.g=fl(o,r,t),this.b=fl(o,r,t-1/3)}return fe.colorSpaceToWorking(this,s),this}setStyle(t,e=yn){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=yn){const i=vd[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Mi(t.r),this.g=Mi(t.g),this.b=Mi(t.b),this}copyLinearToSRGB(t){return this.r=nr(t.r),this.g=nr(t.g),this.b=nr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=yn){return fe.workingToColorSpace(tn.copy(this),t),Math.round(ie(tn.r*255,0,255))*65536+Math.round(ie(tn.g*255,0,255))*256+Math.round(ie(tn.b*255,0,255))}getHexString(t=yn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=fe.workingColorSpace){fe.workingToColorSpace(tn.copy(this),e);const i=tn.r,s=tn.g,r=tn.b,o=Math.max(i,s,r),a=Math.min(i,s,r);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const f=o-a;switch(c=h<=.5?f/(o+a):f/(2-o-a),o){case i:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-i)/f+2;break;case r:l=(i-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=fe.workingColorSpace){return fe.workingToColorSpace(tn.copy(this),e),t.r=tn.r,t.g=tn.g,t.b=tn.b,t}getStyle(t=yn){fe.workingToColorSpace(tn.copy(this),t);const e=tn.r,i=tn.g,s=tn.b;return t!==yn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Ri),this.setHSL(Ri.h+t,Ri.s+e,Ri.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ri),t.getHSL(go);const i=qa(Ri.h,go.h,e),s=qa(Ri.s,go.s,e),r=qa(Ri.l,go.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const tn=new te;te.NAMES=vd;let I0=0;class _r extends mr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:I0++}),this.uuid=eo(),this.name="",this.type="Material",this.blending=er,this.side=Gi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Wl,this.blendDst=Xl,this.blendEquation=fs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new te(0,0,0),this.blendAlpha=0,this.depthFunc=cr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Lf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Cs,this.stencilZFail=Cs,this.stencilZPass=Cs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==er&&(i.blending=this.blending),this.side!==Gi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Wl&&(i.blendSrc=this.blendSrc),this.blendDst!==Xl&&(i.blendDst=this.blendDst),this.blendEquation!==fs&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==cr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Lf&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Cs&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Cs&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Cs&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class xe extends _r{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.combine=jc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ke=new Z,_o=new oe;let U0=0;class un{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:U0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Df,this.updateRanges=[],this.gpuType=ni,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)_o.fromBufferAttribute(this,e),_o.applyMatrix3(t),this.setXY(e,_o.x,_o.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix3(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix4(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ke.fromBufferAttribute(this,e),ke.applyNormalMatrix(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ke.fromBufferAttribute(this,e),ke.transformDirection(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Sr(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=gn(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Sr(e,this.array)),e}setX(t,e){return this.normalized&&(e=gn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Sr(e,this.array)),e}setY(t,e){return this.normalized&&(e=gn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Sr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=gn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Sr(e,this.array)),e}setW(t,e){return this.normalized&&(e=gn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=gn(e,this.array),i=gn(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=gn(e,this.array),i=gn(i,this.array),s=gn(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=gn(e,this.array),i=gn(i,this.array),s=gn(s,this.array),r=gn(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Df&&(t.usage=this.usage),t}}class xd extends un{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Md extends un{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Wt extends un{constructor(t,e,i){super(new Float32Array(t),e,i)}}let N0=0;const Pn=new Se,hl=new Ge,Bs=new Z,Tn=new qi,wr=new qi,Ye=new Z;class _e extends mr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:N0++}),this.uuid=eo(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(md(t)?Md:xd)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new jt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Pn.makeRotationFromQuaternion(t),this.applyMatrix4(Pn),this}rotateX(t){return Pn.makeRotationX(t),this.applyMatrix4(Pn),this}rotateY(t){return Pn.makeRotationY(t),this.applyMatrix4(Pn),this}rotateZ(t){return Pn.makeRotationZ(t),this.applyMatrix4(Pn),this}translate(t,e,i){return Pn.makeTranslation(t,e,i),this.applyMatrix4(Pn),this}scale(t,e,i){return Pn.makeScale(t,e,i),this.applyMatrix4(Pn),this}lookAt(t){return hl.lookAt(t),hl.updateMatrix(),this.applyMatrix4(hl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Bs).negate(),this.translate(Bs.x,Bs.y,Bs.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Wt(i,3))}else{const i=Math.min(t.length,e.count);for(let s=0;s<i;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new qi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new Z(-1/0,-1/0,-1/0),new Z(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){const r=e[i];Tn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ye.addVectors(this.boundingBox.min,Tn.min),this.boundingBox.expandByPoint(Ye),Ye.addVectors(this.boundingBox.max,Tn.max),this.boundingBox.expandByPoint(Ye)):(this.boundingBox.expandByPoint(Tn.min),this.boundingBox.expandByPoint(Tn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new Z,1/0);return}if(t){const i=this.boundingSphere.center;if(Tn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];wr.setFromBufferAttribute(a),this.morphTargetsRelative?(Ye.addVectors(Tn.min,wr.min),Tn.expandByPoint(Ye),Ye.addVectors(Tn.max,wr.max),Tn.expandByPoint(Ye)):(Tn.expandByPoint(wr.min),Tn.expandByPoint(wr.max))}Tn.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)Ye.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Ye));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Ye.fromBufferAttribute(a,c),l&&(Bs.fromBufferAttribute(t,c),Ye.add(Bs)),s=Math.max(s,i.distanceToSquared(Ye))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new un(new Float32Array(4*i.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let w=0;w<i.count;w++)a[w]=new Z,l[w]=new Z;const c=new Z,h=new Z,f=new Z,d=new oe,u=new oe,S=new oe,T=new Z,M=new Z;function m(w,v,b){c.fromBufferAttribute(i,w),h.fromBufferAttribute(i,v),f.fromBufferAttribute(i,b),d.fromBufferAttribute(r,w),u.fromBufferAttribute(r,v),S.fromBufferAttribute(r,b),h.sub(c),f.sub(c),u.sub(d),S.sub(d);const A=1/(u.x*S.y-S.x*u.y);isFinite(A)&&(T.copy(h).multiplyScalar(S.y).addScaledVector(f,-u.y).multiplyScalar(A),M.copy(f).multiplyScalar(u.x).addScaledVector(h,-S.x).multiplyScalar(A),a[w].add(T),a[v].add(T),a[b].add(T),l[w].add(M),l[v].add(M),l[b].add(M))}let p=this.groups;p.length===0&&(p=[{start:0,count:t.count}]);for(let w=0,v=p.length;w<v;++w){const b=p[w],A=b.start,R=b.count;for(let C=A,P=A+R;C<P;C+=3)m(t.getX(C+0),t.getX(C+1),t.getX(C+2))}const y=new Z,x=new Z,g=new Z,_=new Z;function E(w){g.fromBufferAttribute(s,w),_.copy(g);const v=a[w];y.copy(v),y.sub(g.multiplyScalar(g.dot(v))).normalize(),x.crossVectors(_,v);const A=x.dot(l[w])<0?-1:1;o.setXYZW(w,y.x,y.y,y.z,A)}for(let w=0,v=p.length;w<v;++w){const b=p[w],A=b.start,R=b.count;for(let C=A,P=A+R;C<P;C+=3)E(t.getX(C+0)),E(t.getX(C+1)),E(t.getX(C+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new un(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,u=i.count;d<u;d++)i.setXYZ(d,0,0,0);const s=new Z,r=new Z,o=new Z,a=new Z,l=new Z,c=new Z,h=new Z,f=new Z;if(t)for(let d=0,u=t.count;d<u;d+=3){const S=t.getX(d+0),T=t.getX(d+1),M=t.getX(d+2);s.fromBufferAttribute(e,S),r.fromBufferAttribute(e,T),o.fromBufferAttribute(e,M),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),a.fromBufferAttribute(i,S),l.fromBufferAttribute(i,T),c.fromBufferAttribute(i,M),a.add(h),l.add(h),c.add(h),i.setXYZ(S,a.x,a.y,a.z),i.setXYZ(T,l.x,l.y,l.z),i.setXYZ(M,c.x,c.y,c.z)}else for(let d=0,u=e.count;d<u;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ye.fromBufferAttribute(t,e),Ye.normalize(),t.setXYZ(e,Ye.x,Ye.y,Ye.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,f=a.normalized,d=new c.constructor(l.length*h);let u=0,S=0;for(let T=0,M=l.length;T<M;T++){a.isInterleavedBufferAttribute?u=l[T]*a.data.stride+a.offset:u=l[T]*h;for(let m=0;m<h;m++)d[S++]=c[u++]}return new un(d,h,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new _e,i=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=t(l,i);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let h=0,f=c.length;h<f;h++){const d=c[h],u=t(d,i);l.push(u)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let f=0,d=c.length;f<d;f++){const u=c[f];h.push(u.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],f=r[c];for(let d=0,u=f.length;d<u;d++)h.push(f[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const f=o[c];this.addGroup(f.start,f.count,f.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const qf=new Se,Ji=new Ra,vo=new gr,Yf=new Z,xo=new Z,Mo=new Z,yo=new Z,dl=new Z,So=new Z,$f=new Z,bo=new Z;class Ht extends Ge{constructor(t=new _e,e=new xe){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){So.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=a[l],f=r[l];h!==0&&(dl.fromBufferAttribute(f,t),o?So.addScaledVector(dl,h):So.addScaledVector(dl.sub(e),h))}e.add(So)}return e}raycast(t,e){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),vo.copy(i.boundingSphere),vo.applyMatrix4(r),Ji.copy(t.ray).recast(t.near),!(vo.containsPoint(Ji.origin)===!1&&(Ji.intersectSphere(vo,Yf)===null||Ji.origin.distanceToSquared(Yf)>(t.far-t.near)**2))&&(qf.copy(r).invert(),Ji.copy(t.ray).applyMatrix4(qf),!(i.boundingBox!==null&&Ji.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Ji)))}_computeIntersections(t,e,i){let s;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,d=r.groups,u=r.drawRange;if(a!==null)if(Array.isArray(o))for(let S=0,T=d.length;S<T;S++){const M=d[S],m=o[M.materialIndex],p=Math.max(M.start,u.start),y=Math.min(a.count,Math.min(M.start+M.count,u.start+u.count));for(let x=p,g=y;x<g;x+=3){const _=a.getX(x),E=a.getX(x+1),w=a.getX(x+2);s=Eo(this,m,t,i,c,h,f,_,E,w),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=M.materialIndex,e.push(s))}}else{const S=Math.max(0,u.start),T=Math.min(a.count,u.start+u.count);for(let M=S,m=T;M<m;M+=3){const p=a.getX(M),y=a.getX(M+1),x=a.getX(M+2);s=Eo(this,o,t,i,c,h,f,p,y,x),s&&(s.faceIndex=Math.floor(M/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let S=0,T=d.length;S<T;S++){const M=d[S],m=o[M.materialIndex],p=Math.max(M.start,u.start),y=Math.min(l.count,Math.min(M.start+M.count,u.start+u.count));for(let x=p,g=y;x<g;x+=3){const _=x,E=x+1,w=x+2;s=Eo(this,m,t,i,c,h,f,_,E,w),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=M.materialIndex,e.push(s))}}else{const S=Math.max(0,u.start),T=Math.min(l.count,u.start+u.count);for(let M=S,m=T;M<m;M+=3){const p=M,y=M+1,x=M+2;s=Eo(this,o,t,i,c,h,f,p,y,x),s&&(s.faceIndex=Math.floor(M/3),e.push(s))}}}}function F0(n,t,e,i,s,r,o,a){let l;if(t.side===Ve?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,t.side===Gi,a),l===null)return null;bo.copy(a),bo.applyMatrix4(n.matrixWorld);const c=e.ray.origin.distanceTo(bo);return c<e.near||c>e.far?null:{distance:c,point:bo.clone(),object:n}}function Eo(n,t,e,i,s,r,o,a,l,c){n.getVertexPosition(a,xo),n.getVertexPosition(l,Mo),n.getVertexPosition(c,yo);const h=F0(n,t,e,i,xo,Mo,yo,$f);if(h){const f=new Z;Dn.getBarycoord($f,xo,Mo,yo,f),s&&(h.uv=Dn.getInterpolatedAttribute(s,a,l,c,f,new oe)),r&&(h.uv1=Dn.getInterpolatedAttribute(r,a,l,c,f,new oe)),o&&(h.normal=Dn.getInterpolatedAttribute(o,a,l,c,f,new Z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new Z,materialIndex:0};Dn.getNormal(xo,Mo,yo,d.normal),h.face=d,h.barycoord=f}return h}class Wi extends _e{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],h=[],f=[];let d=0,u=0;S("z","y","x",-1,-1,i,e,t,o,r,0),S("z","y","x",1,-1,i,e,-t,o,r,1),S("x","z","y",1,1,t,i,e,s,o,2),S("x","z","y",1,-1,t,i,-e,s,o,3),S("x","y","z",1,-1,t,e,i,s,r,4),S("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Wt(c,3)),this.setAttribute("normal",new Wt(h,3)),this.setAttribute("uv",new Wt(f,2));function S(T,M,m,p,y,x,g,_,E,w,v){const b=x/E,A=g/w,R=x/2,C=g/2,P=_/2,L=E+1,O=w+1;let H=0,B=0;const z=new Z;for(let V=0;V<O;V++){const q=V*A-C;for(let Q=0;Q<L;Q++){const j=Q*b-R;z[T]=j*p,z[M]=q*y,z[m]=P,c.push(z.x,z.y,z.z),z[T]=0,z[M]=0,z[m]=_>0?1:-1,h.push(z.x,z.y,z.z),f.push(Q/E),f.push(1-V/w),H+=1}}for(let V=0;V<w;V++)for(let q=0;q<E;q++){const Q=d+q+L*V,j=d+q+L*(V+1),rt=d+(q+1)+L*(V+1),G=d+(q+1)+L*V;l.push(Q,j,G),l.push(j,rt,G),B+=6}a.addGroup(u,B,v),u+=B,d+=H}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Wi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function ur(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function cn(n){const t={};for(let e=0;e<n.length;e++){const i=ur(n[e]);for(const s in i)t[s]=i[s]}return t}function k0(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function yd(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:fe.workingColorSpace}const O0={clone:ur,merge:cn};var B0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,z0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Xi extends _r{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=B0,this.fragmentShader=z0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ur(t.uniforms),this.uniformsGroups=k0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class Sd extends Ge{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Se,this.projectionMatrix=new Se,this.projectionMatrixInverse=new Se,this.coordinateSystem=ii,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Ci=new Z,jf=new oe,Kf=new oe;class wn extends Sd{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Pc*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ea*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Pc*2*Math.atan(Math.tan(ea*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Ci.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ci.x,Ci.y).multiplyScalar(-t/Ci.z),Ci.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ci.x,Ci.y).multiplyScalar(-t/Ci.z)}getViewSize(t,e){return this.getViewBounds(t,jf,Kf),e.subVectors(Kf,jf)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ea*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const zs=-90,Hs=1;class H0 extends Ge{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new wn(zs,Hs,t,e);s.layers=this.layers,this.add(s);const r=new wn(zs,Hs,t,e);r.layers=this.layers,this.add(r);const o=new wn(zs,Hs,t,e);o.layers=this.layers,this.add(o);const a=new wn(zs,Hs,t,e);a.layers=this.layers,this.add(a);const l=new wn(zs,Hs,t,e);l.layers=this.layers,this.add(l);const c=new wn(zs,Hs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===ii)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ha)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,h]=this.children,f=t.getRenderTarget(),d=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),S=t.xr.enabled;t.xr.enabled=!1;const T=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,l),t.setRenderTarget(i,4,s),t.render(e,c),i.texture.generateMipmaps=T,t.setRenderTarget(i,5,s),t.render(e,h),t.setRenderTarget(f,d,u),t.xr.enabled=S,i.texture.needsPMREMUpdate=!0}}class bd extends an{constructor(t=[],e=fr,i,s,r,o,a,l,c,h){super(t,e,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class V0 extends Ts{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new bd(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Wi(5,5,5),r=new Xi({name:"CubemapFromEquirect",uniforms:ur(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ve,blending:Bi});r.uniforms.tEquirect.value=e;const o=new Ht(s,r),a=e.minFilter;return e.minFilter===us&&(e.minFilter=ei),new H0(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}}class Ae extends Ge{constructor(){super(),this.isGroup=!0,this.type="Group"}}const G0={type:"move"};class ul{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ae,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ae,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new Z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new Z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ae,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new Z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new Z),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const T of t.hand.values()){const M=e.getJointPose(T,i),m=this._getHandJoint(c,T);M!==null&&(m.matrix.fromArray(M.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=M.radius),m.visible=M!==null}const h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],d=h.position.distanceTo(f.position),u=.02,S=.005;c.inputState.pinching&&d>u+S?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=u-S&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(G0)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Ae;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}class Ca{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new te(t),this.density=e}clone(){return new Ca(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class ua extends Ge{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Yn,this.environmentIntensity=1,this.environmentRotation=new Yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class W0 extends an{constructor(t=null,e=1,i=1,s,r,o,a,l,c=An,h=An,f,d){super(null,o,a,l,c,h,s,r,f,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Zf extends un{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Vs=new Se,Jf=new Se,To=[],Qf=new qi,X0=new Se,Ar=new Ht,Rr=new gr;class Ed extends Ht{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Zf(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,X0)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new qi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Vs),Qf.copy(t.boundingBox).applyMatrix4(Vs),this.boundingBox.union(Qf)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new gr),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Vs),Rr.copy(t.boundingSphere).applyMatrix4(Vs),this.boundingSphere.union(Rr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(t,e){const i=this.matrixWorld,s=this.count;if(Ar.geometry=this.geometry,Ar.material=this.material,Ar.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Rr.copy(this.boundingSphere),Rr.applyMatrix4(i),t.ray.intersectsSphere(Rr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Vs),Jf.multiplyMatrices(i,Vs),Ar.matrixWorld=Jf,Ar.raycast(t,To);for(let o=0,a=To.length;o<a;o++){const l=To[o];l.instanceId=r,l.object=this,e.push(l)}To.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Zf(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new W0(new Float32Array(s*this.count),s,this.count,Qc,ni));const r=this.morphTexture.source.data.data;let o=0;for(let c=0;c<i.length;c++)o+=i[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;r[l]=a,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const pl=new Z,q0=new Z,Y0=new jt;class ls{constructor(t=new Z(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const s=pl.subVectors(i,e).cross(q0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(pl),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Y0.getNormalMatrix(t),s=this.coplanarPoint(pl).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Qi=new gr,$0=new oe(.5,.5),wo=new Z;class rf{constructor(t=new ls,e=new ls,i=new ls,s=new ls,r=new ls,o=new ls){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=ii,i=!1){const s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],f=r[5],d=r[6],u=r[7],S=r[8],T=r[9],M=r[10],m=r[11],p=r[12],y=r[13],x=r[14],g=r[15];if(s[0].setComponents(c-o,u-h,m-S,g-p).normalize(),s[1].setComponents(c+o,u+h,m+S,g+p).normalize(),s[2].setComponents(c+a,u+f,m+T,g+y).normalize(),s[3].setComponents(c-a,u-f,m-T,g-y).normalize(),i)s[4].setComponents(l,d,M,x).normalize(),s[5].setComponents(c-l,u-d,m-M,g-x).normalize();else if(s[4].setComponents(c-l,u-d,m-M,g-x).normalize(),e===ii)s[5].setComponents(c+l,u+d,m+M,g+x).normalize();else if(e===ha)s[5].setComponents(l,d,M,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Qi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Qi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Qi)}intersectsSprite(t){Qi.center.set(0,0,0);const e=$0.distanceTo(t.center);return Qi.radius=.7071067811865476+e,Qi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Qi)}intersectsSphere(t){const e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const s=e[i];if(wo.x=s.normal.x>0?t.max.x:t.min.x,wo.y=s.normal.y>0?t.max.y:t.min.y,wo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(wo)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class In extends _r{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new te(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const pa=new Z,ma=new Z,th=new Se,Cr=new Ra,Ao=new gr,ml=new Z,eh=new Z;class Td extends Ge{constructor(t=new _e,e=new In){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)pa.fromBufferAttribute(e,s-1),ma.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=pa.distanceTo(ma);t.setAttribute("lineDistance",new Wt(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ao.copy(i.boundingSphere),Ao.applyMatrix4(s),Ao.radius+=r,t.ray.intersectsSphere(Ao)===!1)return;th.copy(s).invert(),Cr.copy(t.ray).applyMatrix4(th);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=i.index,d=i.attributes.position;if(h!==null){const u=Math.max(0,o.start),S=Math.min(h.count,o.start+o.count);for(let T=u,M=S-1;T<M;T+=c){const m=h.getX(T),p=h.getX(T+1),y=Ro(this,t,Cr,l,m,p,T);y&&e.push(y)}if(this.isLineLoop){const T=h.getX(S-1),M=h.getX(u),m=Ro(this,t,Cr,l,T,M,S-1);m&&e.push(m)}}else{const u=Math.max(0,o.start),S=Math.min(d.count,o.start+o.count);for(let T=u,M=S-1;T<M;T+=c){const m=Ro(this,t,Cr,l,T,T+1,T);m&&e.push(m)}if(this.isLineLoop){const T=Ro(this,t,Cr,l,S-1,u,S-1);T&&e.push(T)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Ro(n,t,e,i,s,r,o){const a=n.geometry.attributes.position;if(pa.fromBufferAttribute(a,s),ma.fromBufferAttribute(a,r),e.distanceSqToSegment(pa,ma,ml,eh)>i)return;ml.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(ml);if(!(c<t.near||c>t.far))return{distance:c,point:eh.clone().applyMatrix4(n.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:n}}const nh=new Z,ih=new Z;class si extends Td{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let s=0,r=e.count;s<r;s+=2)nh.fromBufferAttribute(e,s),ih.fromBufferAttribute(e,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+nh.distanceTo(ih);t.setAttribute("lineDistance",new Wt(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class wd extends an{constructor(t,e,i,s,r,o,a,l,c){super(t,e,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ad extends an{constructor(t,e,i=Es,s,r,o,a=An,l=An,c,h=jr,f=1){if(h!==jr&&h!==Kr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:f};super(d,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new sf(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Rd extends an{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Ms extends _e{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],f=[],d=[],u=[];let S=0;const T=[],M=i/2;let m=0;p(),o===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Wt(f,3)),this.setAttribute("normal",new Wt(d,3)),this.setAttribute("uv",new Wt(u,2));function p(){const x=new Z,g=new Z;let _=0;const E=(e-t)/i;for(let w=0;w<=r;w++){const v=[],b=w/r,A=b*(e-t)+t;for(let R=0;R<=s;R++){const C=R/s,P=C*l+a,L=Math.sin(P),O=Math.cos(P);g.x=A*L,g.y=-b*i+M,g.z=A*O,f.push(g.x,g.y,g.z),x.set(L,E,O).normalize(),d.push(x.x,x.y,x.z),u.push(C,1-b),v.push(S++)}T.push(v)}for(let w=0;w<s;w++)for(let v=0;v<r;v++){const b=T[v][w],A=T[v+1][w],R=T[v+1][w+1],C=T[v][w+1];(t>0||v!==0)&&(h.push(b,A,C),_+=3),(e>0||v!==r-1)&&(h.push(A,R,C),_+=3)}c.addGroup(m,_,0),m+=_}function y(x){const g=S,_=new oe,E=new Z;let w=0;const v=x===!0?t:e,b=x===!0?1:-1;for(let R=1;R<=s;R++)f.push(0,M*b,0),d.push(0,b,0),u.push(.5,.5),S++;const A=S;for(let R=0;R<=s;R++){const P=R/s*l+a,L=Math.cos(P),O=Math.sin(P);E.x=v*O,E.y=M*b,E.z=v*L,f.push(E.x,E.y,E.z),d.push(0,b,0),_.x=L*.5+.5,_.y=O*.5*b+.5,u.push(_.x,_.y),S++}for(let R=0;R<s;R++){const C=g+R,P=A+R;x===!0?h.push(P,P+1,C):h.push(P+1,P,C),w+=3}c.addGroup(m,w,x===!0?1:2),m+=w}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ms(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}const Co=new Z,Po=new Z,gl=new Z,Lo=new Dn;class Lc extends _e{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const s=Math.pow(10,4),r=Math.cos(ea*e),o=t.getIndex(),a=t.getAttribute("position"),l=o?o.count:a.count,c=[0,0,0],h=["a","b","c"],f=new Array(3),d={},u=[];for(let S=0;S<l;S+=3){o?(c[0]=o.getX(S),c[1]=o.getX(S+1),c[2]=o.getX(S+2)):(c[0]=S,c[1]=S+1,c[2]=S+2);const{a:T,b:M,c:m}=Lo;if(T.fromBufferAttribute(a,c[0]),M.fromBufferAttribute(a,c[1]),m.fromBufferAttribute(a,c[2]),Lo.getNormal(gl),f[0]=`${Math.round(T.x*s)},${Math.round(T.y*s)},${Math.round(T.z*s)}`,f[1]=`${Math.round(M.x*s)},${Math.round(M.y*s)},${Math.round(M.z*s)}`,f[2]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,!(f[0]===f[1]||f[1]===f[2]||f[2]===f[0]))for(let p=0;p<3;p++){const y=(p+1)%3,x=f[p],g=f[y],_=Lo[h[p]],E=Lo[h[y]],w=`${x}_${g}`,v=`${g}_${x}`;v in d&&d[v]?(gl.dot(d[v].normal)<=r&&(u.push(_.x,_.y,_.z),u.push(E.x,E.y,E.z)),d[v]=null):w in d||(d[w]={index0:c[p],index1:c[y],normal:gl.clone()})}}for(const S in d)if(d[S]){const{index0:T,index1:M}=d[S];Co.fromBufferAttribute(a,T),Po.fromBufferAttribute(a,M),u.push(Co.x,Co.y,Co.z),u.push(Po.x,Po.y,Po.z)}this.setAttribute("position",new Wt(u,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class Je extends _e{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,f=t/a,d=e/l,u=[],S=[],T=[],M=[];for(let m=0;m<h;m++){const p=m*d-o;for(let y=0;y<c;y++){const x=y*f-r;S.push(x,-p,0),T.push(0,0,1),M.push(y/a),M.push(1-m/l)}}for(let m=0;m<l;m++)for(let p=0;p<a;p++){const y=p+c*m,x=p+c*(m+1),g=p+1+c*(m+1),_=p+1+c*m;u.push(y,x,_),u.push(x,g,_)}this.setIndex(u),this.setAttribute("position",new Wt(S,3)),this.setAttribute("normal",new Wt(T,3)),this.setAttribute("uv",new Wt(M,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Je(t.width,t.height,t.widthSegments,t.heightSegments)}}class ga extends _e{constructor(t=.5,e=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);const a=[],l=[],c=[],h=[];let f=t;const d=(e-t)/s,u=new Z,S=new oe;for(let T=0;T<=s;T++){for(let M=0;M<=i;M++){const m=r+M/i*o;u.x=f*Math.cos(m),u.y=f*Math.sin(m),l.push(u.x,u.y,u.z),c.push(0,0,1),S.x=(u.x/e+1)/2,S.y=(u.y/e+1)/2,h.push(S.x,S.y)}f+=d}for(let T=0;T<s;T++){const M=T*(i+1);for(let m=0;m<i;m++){const p=m+M,y=p,x=p+i+1,g=p+i+2,_=p+1;a.push(y,x,_),a.push(x,g,_)}}this.setIndex(a),this.setAttribute("position",new Wt(l,3)),this.setAttribute("normal",new Wt(c,3)),this.setAttribute("uv",new Wt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ga(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class vr extends _e{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const l=Math.min(o+a,Math.PI);let c=0;const h=[],f=new Z,d=new Z,u=[],S=[],T=[],M=[];for(let m=0;m<=i;m++){const p=[],y=m/i;let x=0;m===0&&o===0?x=.5/e:m===i&&l===Math.PI&&(x=-.5/e);for(let g=0;g<=e;g++){const _=g/e;f.x=-t*Math.cos(s+_*r)*Math.sin(o+y*a),f.y=t*Math.cos(o+y*a),f.z=t*Math.sin(s+_*r)*Math.sin(o+y*a),S.push(f.x,f.y,f.z),d.copy(f).normalize(),T.push(d.x,d.y,d.z),M.push(_+x,1-y),p.push(c++)}h.push(p)}for(let m=0;m<i;m++)for(let p=0;p<e;p++){const y=h[m][p+1],x=h[m][p],g=h[m+1][p],_=h[m+1][p+1];(m!==0||o>0)&&u.push(y,x,_),(m!==i-1||l<Math.PI)&&u.push(x,g,_)}this.setIndex(u),this.setAttribute("position",new Wt(S,3)),this.setAttribute("normal",new Wt(T,3)),this.setAttribute("uv",new Wt(M,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new vr(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Jr extends _e{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);const o=[],a=[],l=[],c=[],h=new Z,f=new Z,d=new Z;for(let u=0;u<=i;u++)for(let S=0;S<=s;S++){const T=S/s*r,M=u/i*Math.PI*2;f.x=(t+e*Math.cos(M))*Math.cos(T),f.y=(t+e*Math.cos(M))*Math.sin(T),f.z=e*Math.sin(M),a.push(f.x,f.y,f.z),h.x=t*Math.cos(T),h.y=t*Math.sin(T),d.subVectors(f,h).normalize(),l.push(d.x,d.y,d.z),c.push(S/s),c.push(u/i)}for(let u=1;u<=i;u++)for(let S=1;S<=s;S++){const T=(s+1)*u+S-1,M=(s+1)*(u-1)+S-1,m=(s+1)*(u-1)+S,p=(s+1)*u+S;o.push(T,M,p),o.push(M,m,p)}this.setIndex(o),this.setAttribute("position",new Wt(a,3)),this.setAttribute("normal",new Wt(l,3)),this.setAttribute("uv",new Wt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Jr(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class j0 extends _r{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new te(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=dd,this.normalScale=new oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.combine=jc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class K0 extends _r{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=a0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Z0 extends _r{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Cd extends Ge{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new te(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Pd extends Cd{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ge.DEFAULT_UP),this.updateMatrix(),this.groundColor=new te(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const _l=new Se,sh=new Z,rh=new Z;class J0{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new oe(512,512),this.mapType=ri,this.map=null,this.mapPass=null,this.matrix=new Se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new rf,this._frameExtents=new oe(1,1),this._viewportCount=1,this._viewports=[new Ue(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;sh.setFromMatrixPosition(t.matrixWorld),e.position.copy(sh),rh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(rh),e.updateMatrixWorld(),_l.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(_l,e.coordinateSystem,e.reversedDepth),e.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(_l)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Ld extends Sd{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-t,o=i+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Q0 extends J0{constructor(){super(new Ld(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Dd extends Cd{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ge.DEFAULT_UP),this.updateMatrix(),this.target=new Ge,this.shadow=new Q0}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class tp extends wn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}function oh(n,t,e,i){const s=ep(i);switch(e){case cd:return n*t;case Qc:return n*t/s.components*s.byteLength;case tf:return n*t/s.components*s.byteLength;case hd:return n*t*2/s.components*s.byteLength;case ef:return n*t*2/s.components*s.byteLength;case fd:return n*t*3/s.components*s.byteLength;case Gn:return n*t*4/s.components*s.byteLength;case nf:return n*t*4/s.components*s.byteLength;case Zo:case Jo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Qo:case ta:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case ic:case rc:return Math.max(n,16)*Math.max(t,8)/4;case nc:case sc:return Math.max(n,8)*Math.max(t,8)/2;case oc:case ac:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case lc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case cc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case fc:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case hc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case dc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case uc:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case pc:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case mc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case gc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case _c:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case vc:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case xc:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Mc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case yc:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Sc:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case bc:case Ec:case Tc:return Math.ceil(n/4)*Math.ceil(t/4)*16;case wc:case Ac:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Rc:case Cc:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function ep(n){switch(n){case ri:case rd:return{byteLength:1,components:1};case Yr:case od:case to:return{byteLength:2,components:1};case Zc:case Jc:return{byteLength:2,components:4};case Es:case Kc:case ni:return{byteLength:4,components:1};case ad:case ld:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:$c}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=$c);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Id(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function np(n){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,f=c.byteLength,d=n.createBuffer();n.bindBuffer(l,d),n.bufferData(l,c,h),a.onUploadCallback();let u;if(c instanceof Float32Array)u=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)u=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?u=n.HALF_FLOAT:u=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)u=n.SHORT;else if(c instanceof Uint32Array)u=n.UNSIGNED_INT;else if(c instanceof Int32Array)u=n.INT;else if(c instanceof Int8Array)u=n.BYTE;else if(c instanceof Uint8Array)u=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)u=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:u,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:f}}function i(a,l,c){const h=l.array,f=l.updateRanges;if(n.bindBuffer(c,a),f.length===0)n.bufferSubData(c,0,h);else{f.sort((u,S)=>u.start-S.start);let d=0;for(let u=1;u<f.length;u++){const S=f[d],T=f[u];T.start<=S.start+S.count+1?S.count=Math.max(S.count,T.start+T.count-S.start):(++d,f[d]=T)}f.length=d+1;for(let u=0,S=f.length;u<S;u++){const T=f[u];n.bufferSubData(c,T.start*h.BYTES_PER_ELEMENT,h,T.start,T.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(n.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var ip=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,sp=`#ifdef USE_ALPHAHASH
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
#endif`,rp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,op=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ap=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,lp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,cp=`#ifdef USE_AOMAP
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
#endif`,fp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,hp=`#ifdef USE_BATCHING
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
#endif`,dp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,up=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,pp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,mp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,gp=`#ifdef USE_IRIDESCENCE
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
#endif`,_p=`#ifdef USE_BUMPMAP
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
#endif`,vp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,xp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Mp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,yp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Sp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,bp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Ep=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Tp=`#if defined( USE_COLOR_ALPHA )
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
#endif`,wp=`#define PI 3.141592653589793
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
} // validated`,Ap=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Rp=`vec3 transformedNormal = objectNormal;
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
#endif`,Cp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Pp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Lp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Dp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ip="gl_FragColor = linearToOutputTexel( gl_FragColor );",Up=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Np=`#ifdef USE_ENVMAP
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
#endif`,Fp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,kp=`#ifdef USE_ENVMAP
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
#endif`,Op=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Bp=`#ifdef USE_ENVMAP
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
#endif`,zp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Hp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Vp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Gp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Wp=`#ifdef USE_GRADIENTMAP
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
}`,Xp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,qp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Yp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,$p=`uniform bool receiveShadow;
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
#endif`,jp=`#ifdef USE_ENVMAP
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
#endif`,Kp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Zp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Jp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Qp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,t1=`PhysicalMaterial material;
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
#endif`,e1=`struct PhysicalMaterial {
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
}`,n1=`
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
#endif`,i1=`#if defined( RE_IndirectDiffuse )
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
#endif`,s1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,r1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,o1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,a1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,l1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,c1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,f1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,h1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,d1=`#if defined( USE_POINTS_UV )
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
#endif`,u1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,p1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,m1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,g1=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,_1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,v1=`#ifdef USE_MORPHTARGETS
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
#endif`,x1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,M1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,y1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,S1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,b1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,E1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,T1=`#ifdef USE_NORMALMAP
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
#endif`,w1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,A1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,R1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,C1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,P1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,L1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,D1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,I1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,U1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,N1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,F1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,k1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,O1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,B1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,z1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,H1=`float getShadowMask() {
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
}`,V1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,G1=`#ifdef USE_SKINNING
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
#endif`,W1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,X1=`#ifdef USE_SKINNING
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
#endif`,q1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Y1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,$1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,j1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,K1=`#ifdef USE_TRANSMISSION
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
#endif`,Z1=`#ifdef USE_TRANSMISSION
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
#endif`,J1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Q1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,em=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const nm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,im=`uniform sampler2D t2D;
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
}`,sm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rm=`#ifdef ENVMAP_TYPE_CUBE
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
}`,om=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,am=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lm=`#include <common>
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
}`,cm=`#if DEPTH_PACKING == 3200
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
}`,fm=`#define DISTANCE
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
}`,hm=`#define DISTANCE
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
}`,dm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,um=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pm=`uniform float scale;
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
}`,mm=`uniform vec3 diffuse;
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
}`,gm=`#include <common>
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
}`,_m=`uniform vec3 diffuse;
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
}`,vm=`#define LAMBERT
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
}`,xm=`#define LAMBERT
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
}`,Mm=`#define MATCAP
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
}`,ym=`#define MATCAP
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
}`,Sm=`#define NORMAL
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
}`,bm=`#define NORMAL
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
}`,Em=`#define PHONG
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
}`,Tm=`#define PHONG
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
}`,wm=`#define STANDARD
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
}`,Am=`#define STANDARD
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
}`,Rm=`#define TOON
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
}`,Cm=`#define TOON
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
}`,Pm=`uniform float size;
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
}`,Lm=`uniform vec3 diffuse;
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
}`,Dm=`#include <common>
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
}`,Im=`uniform vec3 color;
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
}`,Um=`uniform float rotation;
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
}`,Nm=`uniform vec3 diffuse;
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
}`,Zt={alphahash_fragment:ip,alphahash_pars_fragment:sp,alphamap_fragment:rp,alphamap_pars_fragment:op,alphatest_fragment:ap,alphatest_pars_fragment:lp,aomap_fragment:cp,aomap_pars_fragment:fp,batching_pars_vertex:hp,batching_vertex:dp,begin_vertex:up,beginnormal_vertex:pp,bsdfs:mp,iridescence_fragment:gp,bumpmap_pars_fragment:_p,clipping_planes_fragment:vp,clipping_planes_pars_fragment:xp,clipping_planes_pars_vertex:Mp,clipping_planes_vertex:yp,color_fragment:Sp,color_pars_fragment:bp,color_pars_vertex:Ep,color_vertex:Tp,common:wp,cube_uv_reflection_fragment:Ap,defaultnormal_vertex:Rp,displacementmap_pars_vertex:Cp,displacementmap_vertex:Pp,emissivemap_fragment:Lp,emissivemap_pars_fragment:Dp,colorspace_fragment:Ip,colorspace_pars_fragment:Up,envmap_fragment:Np,envmap_common_pars_fragment:Fp,envmap_pars_fragment:kp,envmap_pars_vertex:Op,envmap_physical_pars_fragment:jp,envmap_vertex:Bp,fog_vertex:zp,fog_pars_vertex:Hp,fog_fragment:Vp,fog_pars_fragment:Gp,gradientmap_pars_fragment:Wp,lightmap_pars_fragment:Xp,lights_lambert_fragment:qp,lights_lambert_pars_fragment:Yp,lights_pars_begin:$p,lights_toon_fragment:Kp,lights_toon_pars_fragment:Zp,lights_phong_fragment:Jp,lights_phong_pars_fragment:Qp,lights_physical_fragment:t1,lights_physical_pars_fragment:e1,lights_fragment_begin:n1,lights_fragment_maps:i1,lights_fragment_end:s1,logdepthbuf_fragment:r1,logdepthbuf_pars_fragment:o1,logdepthbuf_pars_vertex:a1,logdepthbuf_vertex:l1,map_fragment:c1,map_pars_fragment:f1,map_particle_fragment:h1,map_particle_pars_fragment:d1,metalnessmap_fragment:u1,metalnessmap_pars_fragment:p1,morphinstance_vertex:m1,morphcolor_vertex:g1,morphnormal_vertex:_1,morphtarget_pars_vertex:v1,morphtarget_vertex:x1,normal_fragment_begin:M1,normal_fragment_maps:y1,normal_pars_fragment:S1,normal_pars_vertex:b1,normal_vertex:E1,normalmap_pars_fragment:T1,clearcoat_normal_fragment_begin:w1,clearcoat_normal_fragment_maps:A1,clearcoat_pars_fragment:R1,iridescence_pars_fragment:C1,opaque_fragment:P1,packing:L1,premultiplied_alpha_fragment:D1,project_vertex:I1,dithering_fragment:U1,dithering_pars_fragment:N1,roughnessmap_fragment:F1,roughnessmap_pars_fragment:k1,shadowmap_pars_fragment:O1,shadowmap_pars_vertex:B1,shadowmap_vertex:z1,shadowmask_pars_fragment:H1,skinbase_vertex:V1,skinning_pars_vertex:G1,skinning_vertex:W1,skinnormal_vertex:X1,specularmap_fragment:q1,specularmap_pars_fragment:Y1,tonemapping_fragment:$1,tonemapping_pars_fragment:j1,transmission_fragment:K1,transmission_pars_fragment:Z1,uv_pars_fragment:J1,uv_pars_vertex:Q1,uv_vertex:tm,worldpos_vertex:em,background_vert:nm,background_frag:im,backgroundCube_vert:sm,backgroundCube_frag:rm,cube_vert:om,cube_frag:am,depth_vert:lm,depth_frag:cm,distanceRGBA_vert:fm,distanceRGBA_frag:hm,equirect_vert:dm,equirect_frag:um,linedashed_vert:pm,linedashed_frag:mm,meshbasic_vert:gm,meshbasic_frag:_m,meshlambert_vert:vm,meshlambert_frag:xm,meshmatcap_vert:Mm,meshmatcap_frag:ym,meshnormal_vert:Sm,meshnormal_frag:bm,meshphong_vert:Em,meshphong_frag:Tm,meshphysical_vert:wm,meshphysical_frag:Am,meshtoon_vert:Rm,meshtoon_frag:Cm,points_vert:Pm,points_frag:Lm,shadow_vert:Dm,shadow_frag:Im,sprite_vert:Um,sprite_frag:Nm},_t={common:{diffuse:{value:new te(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new jt}},envmap:{envMap:{value:null},envMapRotation:{value:new jt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new jt},normalScale:{value:new oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new te(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new te(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0},uvTransform:{value:new jt}},sprite:{diffuse:{value:new te(16777215)},opacity:{value:1},center:{value:new oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}}},ti={basic:{uniforms:cn([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.fog]),vertexShader:Zt.meshbasic_vert,fragmentShader:Zt.meshbasic_frag},lambert:{uniforms:cn([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,_t.lights,{emissive:{value:new te(0)}}]),vertexShader:Zt.meshlambert_vert,fragmentShader:Zt.meshlambert_frag},phong:{uniforms:cn([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,_t.lights,{emissive:{value:new te(0)},specular:{value:new te(1118481)},shininess:{value:30}}]),vertexShader:Zt.meshphong_vert,fragmentShader:Zt.meshphong_frag},standard:{uniforms:cn([_t.common,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.roughnessmap,_t.metalnessmap,_t.fog,_t.lights,{emissive:{value:new te(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag},toon:{uniforms:cn([_t.common,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.gradientmap,_t.fog,_t.lights,{emissive:{value:new te(0)}}]),vertexShader:Zt.meshtoon_vert,fragmentShader:Zt.meshtoon_frag},matcap:{uniforms:cn([_t.common,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,{matcap:{value:null}}]),vertexShader:Zt.meshmatcap_vert,fragmentShader:Zt.meshmatcap_frag},points:{uniforms:cn([_t.points,_t.fog]),vertexShader:Zt.points_vert,fragmentShader:Zt.points_frag},dashed:{uniforms:cn([_t.common,_t.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Zt.linedashed_vert,fragmentShader:Zt.linedashed_frag},depth:{uniforms:cn([_t.common,_t.displacementmap]),vertexShader:Zt.depth_vert,fragmentShader:Zt.depth_frag},normal:{uniforms:cn([_t.common,_t.bumpmap,_t.normalmap,_t.displacementmap,{opacity:{value:1}}]),vertexShader:Zt.meshnormal_vert,fragmentShader:Zt.meshnormal_frag},sprite:{uniforms:cn([_t.sprite,_t.fog]),vertexShader:Zt.sprite_vert,fragmentShader:Zt.sprite_frag},background:{uniforms:{uvTransform:{value:new jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Zt.background_vert,fragmentShader:Zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new jt}},vertexShader:Zt.backgroundCube_vert,fragmentShader:Zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Zt.cube_vert,fragmentShader:Zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Zt.equirect_vert,fragmentShader:Zt.equirect_frag},distanceRGBA:{uniforms:cn([_t.common,_t.displacementmap,{referencePosition:{value:new Z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Zt.distanceRGBA_vert,fragmentShader:Zt.distanceRGBA_frag},shadow:{uniforms:cn([_t.lights,_t.fog,{color:{value:new te(0)},opacity:{value:1}}]),vertexShader:Zt.shadow_vert,fragmentShader:Zt.shadow_frag}};ti.physical={uniforms:cn([ti.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new jt},clearcoatNormalScale:{value:new oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new jt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new jt},sheen:{value:0},sheenColor:{value:new te(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new jt},transmissionSamplerSize:{value:new oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new jt},attenuationDistance:{value:0},attenuationColor:{value:new te(0)},specularColor:{value:new te(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new jt},anisotropyVector:{value:new oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new jt}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag};const Do={r:0,b:0,g:0},ts=new Yn,Fm=new Se;function km(n,t,e,i,s,r,o){const a=new te(0);let l=r===!0?0:1,c,h,f=null,d=0,u=null;function S(y){let x=y.isScene===!0?y.background:null;return x&&x.isTexture&&(x=(y.backgroundBlurriness>0?e:t).get(x)),x}function T(y){let x=!1;const g=S(y);g===null?m(a,l):g&&g.isColor&&(m(g,1),x=!0);const _=n.xr.getEnvironmentBlendMode();_==="additive"?i.buffers.color.setClear(0,0,0,1,o):_==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||x)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(y,x){const g=S(x);g&&(g.isCubeTexture||g.mapping===Aa)?(h===void 0&&(h=new Ht(new Wi(1,1,1),new Xi({name:"BackgroundCubeMaterial",uniforms:ur(ti.backgroundCube.uniforms),vertexShader:ti.backgroundCube.vertexShader,fragmentShader:ti.backgroundCube.fragmentShader,side:Ve,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(_,E,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),ts.copy(x.backgroundRotation),ts.x*=-1,ts.y*=-1,ts.z*=-1,g.isCubeTexture&&g.isRenderTargetTexture===!1&&(ts.y*=-1,ts.z*=-1),h.material.uniforms.envMap.value=g,h.material.uniforms.flipEnvMap.value=g.isCubeTexture&&g.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Fm.makeRotationFromEuler(ts)),h.material.toneMapped=fe.getTransfer(g.colorSpace)!==ge,(f!==g||d!==g.version||u!==n.toneMapping)&&(h.material.needsUpdate=!0,f=g,d=g.version,u=n.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):g&&g.isTexture&&(c===void 0&&(c=new Ht(new Je(2,2),new Xi({name:"BackgroundMaterial",uniforms:ur(ti.background.uniforms),vertexShader:ti.background.vertexShader,fragmentShader:ti.background.fragmentShader,side:Gi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=g,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=fe.getTransfer(g.colorSpace)!==ge,g.matrixAutoUpdate===!0&&g.updateMatrix(),c.material.uniforms.uvTransform.value.copy(g.matrix),(f!==g||d!==g.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,f=g,d=g.version,u=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function m(y,x){y.getRGB(Do,yd(n)),i.buffers.color.setClear(Do.r,Do.g,Do.b,x,o)}function p(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,x=1){a.set(y),l=x,m(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,m(a,l)},render:T,addToRenderList:M,dispose:p}}function Om(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null);let r=s,o=!1;function a(b,A,R,C,P){let L=!1;const O=f(C,R,A);r!==O&&(r=O,c(r.object)),L=u(b,C,R,P),L&&S(b,C,R,P),P!==null&&t.update(P,n.ELEMENT_ARRAY_BUFFER),(L||o)&&(o=!1,x(b,A,R,C),P!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(P).buffer))}function l(){return n.createVertexArray()}function c(b){return n.bindVertexArray(b)}function h(b){return n.deleteVertexArray(b)}function f(b,A,R){const C=R.wireframe===!0;let P=i[b.id];P===void 0&&(P={},i[b.id]=P);let L=P[A.id];L===void 0&&(L={},P[A.id]=L);let O=L[C];return O===void 0&&(O=d(l()),L[C]=O),O}function d(b){const A=[],R=[],C=[];for(let P=0;P<e;P++)A[P]=0,R[P]=0,C[P]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:R,attributeDivisors:C,object:b,attributes:{},index:null}}function u(b,A,R,C){const P=r.attributes,L=A.attributes;let O=0;const H=R.getAttributes();for(const B in H)if(H[B].location>=0){const V=P[B];let q=L[B];if(q===void 0&&(B==="instanceMatrix"&&b.instanceMatrix&&(q=b.instanceMatrix),B==="instanceColor"&&b.instanceColor&&(q=b.instanceColor)),V===void 0||V.attribute!==q||q&&V.data!==q.data)return!0;O++}return r.attributesNum!==O||r.index!==C}function S(b,A,R,C){const P={},L=A.attributes;let O=0;const H=R.getAttributes();for(const B in H)if(H[B].location>=0){let V=L[B];V===void 0&&(B==="instanceMatrix"&&b.instanceMatrix&&(V=b.instanceMatrix),B==="instanceColor"&&b.instanceColor&&(V=b.instanceColor));const q={};q.attribute=V,V&&V.data&&(q.data=V.data),P[B]=q,O++}r.attributes=P,r.attributesNum=O,r.index=C}function T(){const b=r.newAttributes;for(let A=0,R=b.length;A<R;A++)b[A]=0}function M(b){m(b,0)}function m(b,A){const R=r.newAttributes,C=r.enabledAttributes,P=r.attributeDivisors;R[b]=1,C[b]===0&&(n.enableVertexAttribArray(b),C[b]=1),P[b]!==A&&(n.vertexAttribDivisor(b,A),P[b]=A)}function p(){const b=r.newAttributes,A=r.enabledAttributes;for(let R=0,C=A.length;R<C;R++)A[R]!==b[R]&&(n.disableVertexAttribArray(R),A[R]=0)}function y(b,A,R,C,P,L,O){O===!0?n.vertexAttribIPointer(b,A,R,P,L):n.vertexAttribPointer(b,A,R,C,P,L)}function x(b,A,R,C){T();const P=C.attributes,L=R.getAttributes(),O=A.defaultAttributeValues;for(const H in L){const B=L[H];if(B.location>=0){let z=P[H];if(z===void 0&&(H==="instanceMatrix"&&b.instanceMatrix&&(z=b.instanceMatrix),H==="instanceColor"&&b.instanceColor&&(z=b.instanceColor)),z!==void 0){const V=z.normalized,q=z.itemSize,Q=t.get(z);if(Q===void 0)continue;const j=Q.buffer,rt=Q.type,G=Q.bytesPerElement,I=rt===n.INT||rt===n.UNSIGNED_INT||z.gpuType===Kc;if(z.isInterleavedBufferAttribute){const N=z.data,W=N.stride,Y=z.offset;if(N.isInstancedInterleavedBuffer){for(let J=0;J<B.locationSize;J++)m(B.location+J,N.meshPerAttribute);b.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=N.meshPerAttribute*N.count)}else for(let J=0;J<B.locationSize;J++)M(B.location+J);n.bindBuffer(n.ARRAY_BUFFER,j);for(let J=0;J<B.locationSize;J++)y(B.location+J,q/B.locationSize,rt,V,W*G,(Y+q/B.locationSize*J)*G,I)}else{if(z.isInstancedBufferAttribute){for(let N=0;N<B.locationSize;N++)m(B.location+N,z.meshPerAttribute);b.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=z.meshPerAttribute*z.count)}else for(let N=0;N<B.locationSize;N++)M(B.location+N);n.bindBuffer(n.ARRAY_BUFFER,j);for(let N=0;N<B.locationSize;N++)y(B.location+N,q/B.locationSize,rt,V,q*G,q/B.locationSize*N*G,I)}}else if(O!==void 0){const V=O[H];if(V!==void 0)switch(V.length){case 2:n.vertexAttrib2fv(B.location,V);break;case 3:n.vertexAttrib3fv(B.location,V);break;case 4:n.vertexAttrib4fv(B.location,V);break;default:n.vertexAttrib1fv(B.location,V)}}}}p()}function g(){w();for(const b in i){const A=i[b];for(const R in A){const C=A[R];for(const P in C)h(C[P].object),delete C[P];delete A[R]}delete i[b]}}function _(b){if(i[b.id]===void 0)return;const A=i[b.id];for(const R in A){const C=A[R];for(const P in C)h(C[P].object),delete C[P];delete A[R]}delete i[b.id]}function E(b){for(const A in i){const R=i[A];if(R[b.id]===void 0)continue;const C=R[b.id];for(const P in C)h(C[P].object),delete C[P];delete R[b.id]}}function w(){v(),o=!0,r!==s&&(r=s,c(r.object))}function v(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:w,resetDefaultState:v,dispose:g,releaseStatesOfGeometry:_,releaseStatesOfProgram:E,initAttributes:T,enableAttribute:M,disableUnusedAttributes:p}}function Bm(n,t,e){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),e.update(h,i,1)}function o(c,h,f){f!==0&&(n.drawArraysInstanced(i,c,h,f),e.update(h,i,f))}function a(c,h,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,f);let u=0;for(let S=0;S<f;S++)u+=h[S];e.update(u,i,1)}function l(c,h,f,d){if(f===0)return;const u=t.get("WEBGL_multi_draw");if(u===null)for(let S=0;S<c.length;S++)o(c[S],h[S],d[S]);else{u.multiDrawArraysInstancedWEBGL(i,c,0,h,0,d,0,f);let S=0;for(let T=0;T<f;T++)S+=h[T]*d[T];e.update(S,i,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function zm(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const E=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(E){return!(E!==Gn&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){const w=E===to&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==ri&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==ni&&!w)}function l(E){if(E==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const f=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),S=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),T=n.getParameter(n.MAX_TEXTURE_SIZE),M=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),p=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),x=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),g=S>0,_=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:u,maxVertexTextures:S,maxTextureSize:T,maxCubemapSize:M,maxAttributes:m,maxVertexUniforms:p,maxVaryings:y,maxFragmentUniforms:x,vertexTextures:g,maxSamples:_}}function Hm(n){const t=this;let e=null,i=0,s=!1,r=!1;const o=new ls,a=new jt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,d){const u=f.length!==0||d||i!==0||s;return s=d,i=f.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,d){e=h(f,d,0)},this.setState=function(f,d,u){const S=f.clippingPlanes,T=f.clipIntersection,M=f.clipShadows,m=n.get(f);if(!s||S===null||S.length===0||r&&!M)r?h(null):c();else{const p=r?0:i,y=p*4;let x=m.clippingState||null;l.value=x,x=h(S,d,y,u);for(let g=0;g!==y;++g)x[g]=e[g];m.clippingState=x,this.numIntersection=T?this.numPlanes:0,this.numPlanes+=p}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(f,d,u,S){const T=f!==null?f.length:0;let M=null;if(T!==0){if(M=l.value,S!==!0||M===null){const m=u+T*4,p=d.matrixWorldInverse;a.getNormalMatrix(p),(M===null||M.length<m)&&(M=new Float32Array(m));for(let y=0,x=u;y!==T;++y,x+=4)o.copy(f[y]).applyMatrix4(p,a),o.normal.toArray(M,x),M[x+3]=o.constant}l.value=M,l.needsUpdate=!0}return t.numPlanes=T,t.numIntersection=0,M}}function Vm(n){let t=new WeakMap;function e(o,a){return a===Ql?o.mapping=fr:a===tc&&(o.mapping=hr),o}function i(o){if(o&&o.isTexture){const a=o.mapping;if(a===Ql||a===tc)if(t.has(o)){const l=t.get(o).texture;return e(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new V0(l.height);return c.fromEquirectangularTexture(n,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}const $s=4,ah=[.125,.215,.35,.446,.526,.582],hs=20,vl=new Ld,lh=new te;let xl=null,Ml=0,yl=0,Sl=!1;const cs=(1+Math.sqrt(5))/2,Gs=1/cs,ch=[new Z(-cs,Gs,0),new Z(cs,Gs,0),new Z(-Gs,0,cs),new Z(Gs,0,cs),new Z(0,cs,-Gs),new Z(0,cs,Gs),new Z(-1,1,-1),new Z(1,1,-1),new Z(-1,1,1),new Z(1,1,1)],Gm=new Z;class fh{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100,r={}){const{size:o=256,position:a=Gm}=r;xl=this._renderer.getRenderTarget(),Ml=this._renderer.getActiveCubeFace(),yl=this._renderer.getActiveMipmapLevel(),Sl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,s,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=uh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=dh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(xl,Ml,yl),this._renderer.xr.enabled=Sl,t.scissorTest=!1,Io(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===fr||t.mapping===hr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),xl=this._renderer.getRenderTarget(),Ml=this._renderer.getActiveCubeFace(),yl=this._renderer.getActiveMipmapLevel(),Sl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:ei,minFilter:ei,generateMipmaps:!1,type:to,format:Gn,colorSpace:dr,depthBuffer:!1},s=hh(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=hh(t,e,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Wm(r)),this._blurMaterial=Xm(r,t,e)}return s}_compileMaterial(t){const e=new Ht(this._lodPlanes[0],t);this._renderer.compile(e,vl)}_sceneToCubeUV(t,e,i,s,r){const l=new wn(90,1,e,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,d=f.autoClear,u=f.toneMapping;f.getClearColor(lh),f.toneMapping=zi,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(s),f.clearDepth(),f.setRenderTarget(null));const T=new xe({name:"PMREM.Background",side:Ve,depthWrite:!1,depthTest:!1}),M=new Ht(new Wi,T);let m=!1;const p=t.background;p?p.isColor&&(T.color.copy(p),t.background=null,m=!0):(T.color.copy(lh),m=!0);for(let y=0;y<6;y++){const x=y%3;x===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[y],r.y,r.z)):x===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[y]));const g=this._cubeSize;Io(s,x*g,y>2?g:0,g,g),f.setRenderTarget(s),m&&f.render(M,l),f.render(t,l)}M.geometry.dispose(),M.material.dispose(),f.toneMapping=u,f.autoClear=d,t.background=p}_textureToCubeUV(t,e){const i=this._renderer,s=t.mapping===fr||t.mapping===hr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=uh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=dh());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new Ht(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const l=this._cubeSize;Io(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(o,vl)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=ch[(s-r-1)%ch.length];this._blur(t,r-1,r,o,a)}e.autoClear=i}_blur(t,e,i,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,f=new Ht(this._lodPlanes[s],c),d=c.uniforms,u=this._sizeLods[i]-1,S=isFinite(r)?Math.PI/(2*u):2*Math.PI/(2*hs-1),T=r/S,M=isFinite(r)?1+Math.floor(h*T):hs;M>hs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${M} samples when the maximum is set to ${hs}`);const m=[];let p=0;for(let E=0;E<hs;++E){const w=E/T,v=Math.exp(-w*w/2);m.push(v),E===0?p+=v:E<M&&(p+=2*v)}for(let E=0;E<m.length;E++)m[E]=m[E]/p;d.envMap.value=t.texture,d.samples.value=M,d.weights.value=m,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:y}=this;d.dTheta.value=S,d.mipInt.value=y-i;const x=this._sizeLods[s],g=3*x*(s>y-$s?s-y+$s:0),_=4*(this._cubeSize-x);Io(e,g,_,3*x,2*x),l.setRenderTarget(e),l.render(f,vl)}}function Wm(n){const t=[],e=[],i=[];let s=n;const r=n-$s+1+ah.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let l=1/a;o>n-$s?l=ah[o-n+$s-1]:o===0&&(l=0),i.push(l);const c=1/(a-2),h=-c,f=1+c,d=[h,h,f,h,f,f,h,h,f,f,h,f],u=6,S=6,T=3,M=2,m=1,p=new Float32Array(T*S*u),y=new Float32Array(M*S*u),x=new Float32Array(m*S*u);for(let _=0;_<u;_++){const E=_%3*2/3-1,w=_>2?0:-1,v=[E,w,0,E+2/3,w,0,E+2/3,w+1,0,E,w,0,E+2/3,w+1,0,E,w+1,0];p.set(v,T*S*_),y.set(d,M*S*_);const b=[_,_,_,_,_,_];x.set(b,m*S*_)}const g=new _e;g.setAttribute("position",new un(p,T)),g.setAttribute("uv",new un(y,M)),g.setAttribute("faceIndex",new un(x,m)),t.push(g),s>$s&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function hh(n,t,e){const i=new Ts(n,t,e);return i.texture.mapping=Aa,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Io(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function Xm(n,t,e){const i=new Float32Array(hs),s=new Z(0,1,0);return new Xi({name:"SphericalGaussianBlur",defines:{n:hs,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:of(),fragmentShader:`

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
		`,blending:Bi,depthTest:!1,depthWrite:!1})}function dh(){return new Xi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:of(),fragmentShader:`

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
		`,blending:Bi,depthTest:!1,depthWrite:!1})}function uh(){return new Xi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:of(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Bi,depthTest:!1,depthWrite:!1})}function of(){return`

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
	`}function qm(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){const l=a.mapping,c=l===Ql||l===tc,h=l===fr||l===hr;if(c||h){let f=t.get(a);const d=f!==void 0?f.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new fh(n)),f=c?e.fromEquirectangular(a,f):e.fromCubemap(a,f),f.texture.pmremVersion=a.pmremVersion,t.set(a,f),f.texture;if(f!==void 0)return f.texture;{const u=a.image;return c&&u&&u.height>0||h&&u&&s(u)?(e===null&&(e=new fh(n)),f=c?e.fromEquirectangular(a):e.fromCubemap(a),f.texture.pmremVersion=a.pmremVersion,t.set(a,f),a.addEventListener("dispose",r),f.texture):null}}}return a}function s(a){let l=0;const c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function Ym(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const s=e(i);return s===null&&Zr("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function $m(n,t,e,i){const s={},r=new WeakMap;function o(f){const d=f.target;d.index!==null&&t.remove(d.index);for(const S in d.attributes)t.remove(d.attributes[S]);d.removeEventListener("dispose",o),delete s[d.id];const u=r.get(d);u&&(t.remove(u),r.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(f,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function l(f){const d=f.attributes;for(const u in d)t.update(d[u],n.ARRAY_BUFFER)}function c(f){const d=[],u=f.index,S=f.attributes.position;let T=0;if(u!==null){const p=u.array;T=u.version;for(let y=0,x=p.length;y<x;y+=3){const g=p[y+0],_=p[y+1],E=p[y+2];d.push(g,_,_,E,E,g)}}else if(S!==void 0){const p=S.array;T=S.version;for(let y=0,x=p.length/3-1;y<x;y+=3){const g=y+0,_=y+1,E=y+2;d.push(g,_,_,E,E,g)}}else return;const M=new(md(d)?Md:xd)(d,1);M.version=T;const m=r.get(f);m&&t.remove(m),r.set(f,M)}function h(f){const d=r.get(f);if(d){const u=f.index;u!==null&&d.version<u.version&&c(f)}else c(f);return r.get(f)}return{get:a,update:l,getWireframeAttribute:h}}function jm(n,t,e){let i;function s(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,u){n.drawElements(i,u,r,d*o),e.update(u,i,1)}function c(d,u,S){S!==0&&(n.drawElementsInstanced(i,u,r,d*o,S),e.update(u,i,S))}function h(d,u,S){if(S===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,r,d,0,S);let M=0;for(let m=0;m<S;m++)M+=u[m];e.update(M,i,1)}function f(d,u,S,T){if(S===0)return;const M=t.get("WEBGL_multi_draw");if(M===null)for(let m=0;m<d.length;m++)c(d[m]/o,u[m],T[m]);else{M.multiDrawElementsInstancedWEBGL(i,u,0,r,d,0,T,0,S);let m=0;for(let p=0;p<S;p++)m+=u[p]*T[p];e.update(m,i,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function Km(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function Zm(n,t,e){const i=new WeakMap,s=new Ue;function r(o,a,l){const c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=h!==void 0?h.length:0;let d=i.get(a);if(d===void 0||d.count!==f){let b=function(){w.dispose(),i.delete(a),a.removeEventListener("dispose",b)};var u=b;d!==void 0&&d.texture.dispose();const S=a.morphAttributes.position!==void 0,T=a.morphAttributes.normal!==void 0,M=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],y=a.morphAttributes.color||[];let x=0;S===!0&&(x=1),T===!0&&(x=2),M===!0&&(x=3);let g=a.attributes.position.count*x,_=1;g>t.maxTextureSize&&(_=Math.ceil(g/t.maxTextureSize),g=t.maxTextureSize);const E=new Float32Array(g*_*4*f),w=new gd(E,g,_,f);w.type=ni,w.needsUpdate=!0;const v=x*4;for(let A=0;A<f;A++){const R=m[A],C=p[A],P=y[A],L=g*_*4*A;for(let O=0;O<R.count;O++){const H=O*v;S===!0&&(s.fromBufferAttribute(R,O),E[L+H+0]=s.x,E[L+H+1]=s.y,E[L+H+2]=s.z,E[L+H+3]=0),T===!0&&(s.fromBufferAttribute(C,O),E[L+H+4]=s.x,E[L+H+5]=s.y,E[L+H+6]=s.z,E[L+H+7]=0),M===!0&&(s.fromBufferAttribute(P,O),E[L+H+8]=s.x,E[L+H+9]=s.y,E[L+H+10]=s.z,E[L+H+11]=P.itemSize===4?s.w:1)}}d={count:f,texture:w,size:new oe(g,_)},i.set(a,d),a.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let S=0;for(let M=0;M<c.length;M++)S+=c[M];const T=a.morphTargetsRelative?1:1-S;l.getUniforms().setValue(n,"morphTargetBaseInfluence",T),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function Jm(n,t,e,i){let s=new WeakMap;function r(l){const c=i.render.frame,h=l.geometry,f=t.get(l,h);if(s.get(f)!==c&&(t.update(f),s.set(f,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return f}function o(){s=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}const Ud=new an,ph=new Ad(1,1),Nd=new gd,Fd=new T0,kd=new bd,mh=[],gh=[],_h=new Float32Array(16),vh=new Float32Array(9),xh=new Float32Array(4);function xr(n,t,e){const i=n[0];if(i<=0||i>0)return n;const s=t*e;let r=mh[s];if(r===void 0&&(r=new Float32Array(s),mh[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function We(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Xe(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Pa(n,t){let e=gh[t];e===void 0&&(e=new Int32Array(t),gh[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function Qm(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function t2(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;n.uniform2fv(this.addr,t),Xe(e,t)}}function e2(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(We(e,t))return;n.uniform3fv(this.addr,t),Xe(e,t)}}function n2(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;n.uniform4fv(this.addr,t),Xe(e,t)}}function i2(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(We(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,i))return;xh.set(i),n.uniformMatrix2fv(this.addr,!1,xh),Xe(e,i)}}function s2(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(We(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,i))return;vh.set(i),n.uniformMatrix3fv(this.addr,!1,vh),Xe(e,i)}}function r2(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(We(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,i))return;_h.set(i),n.uniformMatrix4fv(this.addr,!1,_h),Xe(e,i)}}function o2(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function a2(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;n.uniform2iv(this.addr,t),Xe(e,t)}}function l2(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(We(e,t))return;n.uniform3iv(this.addr,t),Xe(e,t)}}function c2(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;n.uniform4iv(this.addr,t),Xe(e,t)}}function f2(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function h2(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;n.uniform2uiv(this.addr,t),Xe(e,t)}}function d2(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(We(e,t))return;n.uniform3uiv(this.addr,t),Xe(e,t)}}function u2(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;n.uniform4uiv(this.addr,t),Xe(e,t)}}function p2(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(ph.compareFunction=ud,r=ph):r=Ud,e.setTexture2D(t||r,s)}function m2(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Fd,s)}function g2(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||kd,s)}function _2(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||Nd,s)}function v2(n){switch(n){case 5126:return Qm;case 35664:return t2;case 35665:return e2;case 35666:return n2;case 35674:return i2;case 35675:return s2;case 35676:return r2;case 5124:case 35670:return o2;case 35667:case 35671:return a2;case 35668:case 35672:return l2;case 35669:case 35673:return c2;case 5125:return f2;case 36294:return h2;case 36295:return d2;case 36296:return u2;case 35678:case 36198:case 36298:case 36306:case 35682:return p2;case 35679:case 36299:case 36307:return m2;case 35680:case 36300:case 36308:case 36293:return g2;case 36289:case 36303:case 36311:case 36292:return _2}}function x2(n,t){n.uniform1fv(this.addr,t)}function M2(n,t){const e=xr(t,this.size,2);n.uniform2fv(this.addr,e)}function y2(n,t){const e=xr(t,this.size,3);n.uniform3fv(this.addr,e)}function S2(n,t){const e=xr(t,this.size,4);n.uniform4fv(this.addr,e)}function b2(n,t){const e=xr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function E2(n,t){const e=xr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function T2(n,t){const e=xr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function w2(n,t){n.uniform1iv(this.addr,t)}function A2(n,t){n.uniform2iv(this.addr,t)}function R2(n,t){n.uniform3iv(this.addr,t)}function C2(n,t){n.uniform4iv(this.addr,t)}function P2(n,t){n.uniform1uiv(this.addr,t)}function L2(n,t){n.uniform2uiv(this.addr,t)}function D2(n,t){n.uniform3uiv(this.addr,t)}function I2(n,t){n.uniform4uiv(this.addr,t)}function U2(n,t,e){const i=this.cache,s=t.length,r=Pa(e,s);We(i,r)||(n.uniform1iv(this.addr,r),Xe(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Ud,r[o])}function N2(n,t,e){const i=this.cache,s=t.length,r=Pa(e,s);We(i,r)||(n.uniform1iv(this.addr,r),Xe(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Fd,r[o])}function F2(n,t,e){const i=this.cache,s=t.length,r=Pa(e,s);We(i,r)||(n.uniform1iv(this.addr,r),Xe(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||kd,r[o])}function k2(n,t,e){const i=this.cache,s=t.length,r=Pa(e,s);We(i,r)||(n.uniform1iv(this.addr,r),Xe(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Nd,r[o])}function O2(n){switch(n){case 5126:return x2;case 35664:return M2;case 35665:return y2;case 35666:return S2;case 35674:return b2;case 35675:return E2;case 35676:return T2;case 5124:case 35670:return w2;case 35667:case 35671:return A2;case 35668:case 35672:return R2;case 35669:case 35673:return C2;case 5125:return P2;case 36294:return L2;case 36295:return D2;case 36296:return I2;case 35678:case 36198:case 36298:case 36306:case 35682:return U2;case 35679:case 36299:case 36307:return N2;case 35680:case 36300:case 36308:case 36293:return F2;case 36289:case 36303:case 36311:case 36292:return k2}}class B2{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=v2(e.type)}}class z2{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=O2(e.type)}}class H2{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],i)}}}const bl=/(\w+)(\])?(\[|\.)?/g;function Mh(n,t){n.seq.push(t),n.map[t.id]=t}function V2(n,t,e){const i=n.name,s=i.length;for(bl.lastIndex=0;;){const r=bl.exec(i),o=bl.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Mh(e,c===void 0?new B2(a,n,t):new z2(a,n,t));break}else{let f=e.map[a];f===void 0&&(f=new H2(a),Mh(e,f)),e=f}}}class na{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);V2(r,o,this)}}setValue(t,e,i,s){const r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){const s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){const i=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&i.push(o)}return i}}function yh(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const G2=37297;let W2=0;function X2(n,t){const e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}const Sh=new jt;function q2(n){fe._getMatrix(Sh,fe.workingColorSpace,n);const t=`mat3( ${Sh.elements.map(e=>e.toFixed(4))} )`;switch(fe.getTransfer(n)){case fa:return[t,"LinearTransferOETF"];case ge:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function bh(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+X2(n.getShaderSource(t),a)}else return r}function Y2(n,t){const e=q2(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function $2(n,t){let e;switch(t){case Qu:e="Linear";break;case t0:e="Reinhard";break;case e0:e="Cineon";break;case n0:e="ACESFilmic";break;case s0:e="AgX";break;case r0:e="Neutral";break;case i0:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Uo=new Z;function j2(){fe.getLuminanceCoefficients(Uo);const n=Uo.x.toFixed(4),t=Uo.y.toFixed(4),e=Uo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function K2(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ir).join(`
`)}function Z2(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function J2(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(t,s),o=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function Ir(n){return n!==""}function Eh(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Th(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Q2=/^[ \t]*#include +<([\w\d./]+)>/gm;function Dc(n){return n.replace(Q2,eg)}const tg=new Map;function eg(n,t){let e=Zt[t];if(e===void 0){const i=tg.get(t);if(i!==void 0)e=Zt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Dc(e)}const ng=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function wh(n){return n.replace(ng,ig)}function ig(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ah(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function sg(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===id?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Du?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===mi&&(t="SHADOWMAP_TYPE_VSM"),t}function rg(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case fr:case hr:t="ENVMAP_TYPE_CUBE";break;case Aa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function og(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case hr:t="ENVMAP_MODE_REFRACTION";break}return t}function ag(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case jc:t="ENVMAP_BLENDING_MULTIPLY";break;case Zu:t="ENVMAP_BLENDING_MIX";break;case Ju:t="ENVMAP_BLENDING_ADD";break}return t}function lg(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function cg(n,t,e,i){const s=n.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=sg(e),c=rg(e),h=og(e),f=ag(e),d=lg(e),u=K2(e),S=Z2(r),T=s.createProgram();let M,m,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(M=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,S].filter(Ir).join(`
`),M.length>0&&(M+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,S].filter(Ir).join(`
`),m.length>0&&(m+=`
`)):(M=[Ah(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,S,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ir).join(`
`),m=[Ah(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,S,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==zi?"#define TONE_MAPPING":"",e.toneMapping!==zi?Zt.tonemapping_pars_fragment:"",e.toneMapping!==zi?$2("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Zt.colorspace_pars_fragment,Y2("linearToOutputTexel",e.outputColorSpace),j2(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ir).join(`
`)),o=Dc(o),o=Eh(o,e),o=Th(o,e),a=Dc(a),a=Eh(a,e),a=Th(a,e),o=wh(o),a=wh(a),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,M=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,m=["#define varying in",e.glslVersion===If?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===If?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const y=p+M+o,x=p+m+a,g=yh(s,s.VERTEX_SHADER,y),_=yh(s,s.FRAGMENT_SHADER,x);s.attachShader(T,g),s.attachShader(T,_),e.index0AttributeName!==void 0?s.bindAttribLocation(T,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(T,0,"position"),s.linkProgram(T);function E(A){if(n.debug.checkShaderErrors){const R=s.getProgramInfoLog(T)||"",C=s.getShaderInfoLog(g)||"",P=s.getShaderInfoLog(_)||"",L=R.trim(),O=C.trim(),H=P.trim();let B=!0,z=!0;if(s.getProgramParameter(T,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,T,g,_);else{const V=bh(s,g,"vertex"),q=bh(s,_,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(T,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+L+`
`+V+`
`+q)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(O===""||H==="")&&(z=!1);z&&(A.diagnostics={runnable:B,programLog:L,vertexShader:{log:O,prefix:M},fragmentShader:{log:H,prefix:m}})}s.deleteShader(g),s.deleteShader(_),w=new na(s,T),v=J2(s,T)}let w;this.getUniforms=function(){return w===void 0&&E(this),w};let v;this.getAttributes=function(){return v===void 0&&E(this),v};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(T,G2)),b},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(T),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=W2++,this.cacheKey=t,this.usedTimes=1,this.program=T,this.vertexShader=g,this.fragmentShader=_,this}let fg=0;class hg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new dg(t),e.set(t,i)),i}}class dg{constructor(t){this.id=fg++,this.code=t,this.usedTimes=0}}function ug(n,t,e,i,s,r,o){const a=new _d,l=new hg,c=new Set,h=[],f=s.logarithmicDepthBuffer,d=s.vertexTextures;let u=s.precision;const S={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function T(v){return c.add(v),v===0?"uv":`uv${v}`}function M(v,b,A,R,C){const P=R.fog,L=C.geometry,O=v.isMeshStandardMaterial?R.environment:null,H=(v.isMeshStandardMaterial?e:t).get(v.envMap||O),B=H&&H.mapping===Aa?H.image.height:null,z=S[v.type];v.precision!==null&&(u=s.getMaxPrecision(v.precision),u!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",u,"instead."));const V=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,q=V!==void 0?V.length:0;let Q=0;L.morphAttributes.position!==void 0&&(Q=1),L.morphAttributes.normal!==void 0&&(Q=2),L.morphAttributes.color!==void 0&&(Q=3);let j,rt,G,I;if(z){const de=ti[z];j=de.vertexShader,rt=de.fragmentShader}else j=v.vertexShader,rt=v.fragmentShader,l.update(v),G=l.getVertexShaderID(v),I=l.getFragmentShaderID(v);const N=n.getRenderTarget(),W=n.state.buffers.depth.getReversed(),Y=C.isInstancedMesh===!0,J=C.isBatchedMesh===!0,lt=!!v.map,Mt=!!v.matcap,k=!!H,Ut=!!v.aoMap,bt=!!v.lightMap,Et=!!v.bumpMap,yt=!!v.normalMap,ee=!!v.displacementMap,Tt=!!v.emissiveMap,Kt=!!v.metalnessMap,qe=!!v.roughnessMap,Ne=v.anisotropy>0,F=v.clearcoat>0,D=v.dispersion>0,tt=v.iridescence>0,ot=v.sheen>0,ct=v.transmission>0,st=Ne&&!!v.anisotropyMap,It=F&&!!v.clearcoatMap,pt=F&&!!v.clearcoatNormalMap,Pt=F&&!!v.clearcoatRoughnessMap,Lt=tt&&!!v.iridescenceMap,dt=tt&&!!v.iridescenceThicknessMap,St=ot&&!!v.sheenColorMap,Vt=ot&&!!v.sheenRoughnessMap,Dt=!!v.specularMap,vt=!!v.specularColorMap,$t=!!v.specularIntensityMap,X=ct&&!!v.transmissionMap,ut=ct&&!!v.thicknessMap,mt=!!v.gradientMap,At=!!v.alphaMap,ft=v.alphaTest>0,at=!!v.alphaHash,Ct=!!v.extensions;let qt=zi;v.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(qt=n.toneMapping);const ye={shaderID:z,shaderType:v.type,shaderName:v.name,vertexShader:j,fragmentShader:rt,defines:v.defines,customVertexShaderID:G,customFragmentShaderID:I,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:u,batching:J,batchingColor:J&&C._colorsTexture!==null,instancing:Y,instancingColor:Y&&C.instanceColor!==null,instancingMorph:Y&&C.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:N===null?n.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:dr,alphaToCoverage:!!v.alphaToCoverage,map:lt,matcap:Mt,envMap:k,envMapMode:k&&H.mapping,envMapCubeUVHeight:B,aoMap:Ut,lightMap:bt,bumpMap:Et,normalMap:yt,displacementMap:d&&ee,emissiveMap:Tt,normalMapObjectSpace:yt&&v.normalMapType===c0,normalMapTangentSpace:yt&&v.normalMapType===dd,metalnessMap:Kt,roughnessMap:qe,anisotropy:Ne,anisotropyMap:st,clearcoat:F,clearcoatMap:It,clearcoatNormalMap:pt,clearcoatRoughnessMap:Pt,dispersion:D,iridescence:tt,iridescenceMap:Lt,iridescenceThicknessMap:dt,sheen:ot,sheenColorMap:St,sheenRoughnessMap:Vt,specularMap:Dt,specularColorMap:vt,specularIntensityMap:$t,transmission:ct,transmissionMap:X,thicknessMap:ut,gradientMap:mt,opaque:v.transparent===!1&&v.blending===er&&v.alphaToCoverage===!1,alphaMap:At,alphaTest:ft,alphaHash:at,combine:v.combine,mapUv:lt&&T(v.map.channel),aoMapUv:Ut&&T(v.aoMap.channel),lightMapUv:bt&&T(v.lightMap.channel),bumpMapUv:Et&&T(v.bumpMap.channel),normalMapUv:yt&&T(v.normalMap.channel),displacementMapUv:ee&&T(v.displacementMap.channel),emissiveMapUv:Tt&&T(v.emissiveMap.channel),metalnessMapUv:Kt&&T(v.metalnessMap.channel),roughnessMapUv:qe&&T(v.roughnessMap.channel),anisotropyMapUv:st&&T(v.anisotropyMap.channel),clearcoatMapUv:It&&T(v.clearcoatMap.channel),clearcoatNormalMapUv:pt&&T(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Pt&&T(v.clearcoatRoughnessMap.channel),iridescenceMapUv:Lt&&T(v.iridescenceMap.channel),iridescenceThicknessMapUv:dt&&T(v.iridescenceThicknessMap.channel),sheenColorMapUv:St&&T(v.sheenColorMap.channel),sheenRoughnessMapUv:Vt&&T(v.sheenRoughnessMap.channel),specularMapUv:Dt&&T(v.specularMap.channel),specularColorMapUv:vt&&T(v.specularColorMap.channel),specularIntensityMapUv:$t&&T(v.specularIntensityMap.channel),transmissionMapUv:X&&T(v.transmissionMap.channel),thicknessMapUv:ut&&T(v.thicknessMap.channel),alphaMapUv:At&&T(v.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(yt||Ne),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!L.attributes.uv&&(lt||At),fog:!!P,useFog:v.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:v.flatShading===!0&&v.wireframe===!1,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:W,skinning:C.isSkinnedMesh===!0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:q,morphTextureStride:Q,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&A.length>0,shadowMapType:n.shadowMap.type,toneMapping:qt,decodeVideoTexture:lt&&v.map.isVideoTexture===!0&&fe.getTransfer(v.map.colorSpace)===ge,decodeVideoTextureEmissive:Tt&&v.emissiveMap.isVideoTexture===!0&&fe.getTransfer(v.emissiveMap.colorSpace)===ge,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Ke,flipSided:v.side===Ve,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Ct&&v.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ct&&v.extensions.multiDraw===!0||J)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return ye.vertexUv1s=c.has(1),ye.vertexUv2s=c.has(2),ye.vertexUv3s=c.has(3),c.clear(),ye}function m(v){const b=[];if(v.shaderID?b.push(v.shaderID):(b.push(v.customVertexShaderID),b.push(v.customFragmentShaderID)),v.defines!==void 0)for(const A in v.defines)b.push(A),b.push(v.defines[A]);return v.isRawShaderMaterial===!1&&(p(b,v),y(b,v),b.push(n.outputColorSpace)),b.push(v.customProgramCacheKey),b.join()}function p(v,b){v.push(b.precision),v.push(b.outputColorSpace),v.push(b.envMapMode),v.push(b.envMapCubeUVHeight),v.push(b.mapUv),v.push(b.alphaMapUv),v.push(b.lightMapUv),v.push(b.aoMapUv),v.push(b.bumpMapUv),v.push(b.normalMapUv),v.push(b.displacementMapUv),v.push(b.emissiveMapUv),v.push(b.metalnessMapUv),v.push(b.roughnessMapUv),v.push(b.anisotropyMapUv),v.push(b.clearcoatMapUv),v.push(b.clearcoatNormalMapUv),v.push(b.clearcoatRoughnessMapUv),v.push(b.iridescenceMapUv),v.push(b.iridescenceThicknessMapUv),v.push(b.sheenColorMapUv),v.push(b.sheenRoughnessMapUv),v.push(b.specularMapUv),v.push(b.specularColorMapUv),v.push(b.specularIntensityMapUv),v.push(b.transmissionMapUv),v.push(b.thicknessMapUv),v.push(b.combine),v.push(b.fogExp2),v.push(b.sizeAttenuation),v.push(b.morphTargetsCount),v.push(b.morphAttributeCount),v.push(b.numDirLights),v.push(b.numPointLights),v.push(b.numSpotLights),v.push(b.numSpotLightMaps),v.push(b.numHemiLights),v.push(b.numRectAreaLights),v.push(b.numDirLightShadows),v.push(b.numPointLightShadows),v.push(b.numSpotLightShadows),v.push(b.numSpotLightShadowsWithMaps),v.push(b.numLightProbes),v.push(b.shadowMapType),v.push(b.toneMapping),v.push(b.numClippingPlanes),v.push(b.numClipIntersection),v.push(b.depthPacking)}function y(v,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),b.gradientMap&&a.enable(22),v.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),v.push(a.mask)}function x(v){const b=S[v.type];let A;if(b){const R=ti[b];A=O0.clone(R.uniforms)}else A=v.uniforms;return A}function g(v,b){let A;for(let R=0,C=h.length;R<C;R++){const P=h[R];if(P.cacheKey===b){A=P,++A.usedTimes;break}}return A===void 0&&(A=new cg(n,b,v,r),h.push(A)),A}function _(v){if(--v.usedTimes===0){const b=h.indexOf(v);h[b]=h[h.length-1],h.pop(),v.destroy()}}function E(v){l.remove(v)}function w(){l.dispose()}return{getParameters:M,getProgramCacheKey:m,getUniforms:x,acquireProgram:g,releaseProgram:_,releaseShaderCache:E,programs:h,dispose:w}}function pg(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function mg(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Rh(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Ch(){const n=[];let t=0;const e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(f,d,u,S,T,M){let m=n[t];return m===void 0?(m={id:f.id,object:f,geometry:d,material:u,groupOrder:S,renderOrder:f.renderOrder,z:T,group:M},n[t]=m):(m.id=f.id,m.object=f,m.geometry=d,m.material=u,m.groupOrder=S,m.renderOrder=f.renderOrder,m.z=T,m.group=M),t++,m}function a(f,d,u,S,T,M){const m=o(f,d,u,S,T,M);u.transmission>0?i.push(m):u.transparent===!0?s.push(m):e.push(m)}function l(f,d,u,S,T,M){const m=o(f,d,u,S,T,M);u.transmission>0?i.unshift(m):u.transparent===!0?s.unshift(m):e.unshift(m)}function c(f,d){e.length>1&&e.sort(f||mg),i.length>1&&i.sort(d||Rh),s.length>1&&s.sort(d||Rh)}function h(){for(let f=t,d=n.length;f<d;f++){const u=n[f];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function gg(){let n=new WeakMap;function t(i,s){const r=n.get(i);let o;return r===void 0?(o=new Ch,n.set(i,[o])):s>=r.length?(o=new Ch,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function _g(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new Z,color:new te};break;case"SpotLight":e={position:new Z,direction:new Z,color:new te,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new Z,color:new te,distance:0,decay:0};break;case"HemisphereLight":e={direction:new Z,skyColor:new te,groundColor:new te};break;case"RectAreaLight":e={color:new te,position:new Z,halfWidth:new Z,halfHeight:new Z};break}return n[t.id]=e,e}}}function vg(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let xg=0;function Mg(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function yg(n){const t=new _g,e=vg(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new Z);const s=new Z,r=new Se,o=new Se;function a(c){let h=0,f=0,d=0;for(let v=0;v<9;v++)i.probe[v].set(0,0,0);let u=0,S=0,T=0,M=0,m=0,p=0,y=0,x=0,g=0,_=0,E=0;c.sort(Mg);for(let v=0,b=c.length;v<b;v++){const A=c[v],R=A.color,C=A.intensity,P=A.distance,L=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)h+=R.r*C,f+=R.g*C,d+=R.b*C;else if(A.isLightProbe){for(let O=0;O<9;O++)i.probe[O].addScaledVector(A.sh.coefficients[O],C);E++}else if(A.isDirectionalLight){const O=t.get(A);if(O.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const H=A.shadow,B=e.get(A);B.shadowIntensity=H.intensity,B.shadowBias=H.bias,B.shadowNormalBias=H.normalBias,B.shadowRadius=H.radius,B.shadowMapSize=H.mapSize,i.directionalShadow[u]=B,i.directionalShadowMap[u]=L,i.directionalShadowMatrix[u]=A.shadow.matrix,p++}i.directional[u]=O,u++}else if(A.isSpotLight){const O=t.get(A);O.position.setFromMatrixPosition(A.matrixWorld),O.color.copy(R).multiplyScalar(C),O.distance=P,O.coneCos=Math.cos(A.angle),O.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),O.decay=A.decay,i.spot[T]=O;const H=A.shadow;if(A.map&&(i.spotLightMap[g]=A.map,g++,H.updateMatrices(A),A.castShadow&&_++),i.spotLightMatrix[T]=H.matrix,A.castShadow){const B=e.get(A);B.shadowIntensity=H.intensity,B.shadowBias=H.bias,B.shadowNormalBias=H.normalBias,B.shadowRadius=H.radius,B.shadowMapSize=H.mapSize,i.spotShadow[T]=B,i.spotShadowMap[T]=L,x++}T++}else if(A.isRectAreaLight){const O=t.get(A);O.color.copy(R).multiplyScalar(C),O.halfWidth.set(A.width*.5,0,0),O.halfHeight.set(0,A.height*.5,0),i.rectArea[M]=O,M++}else if(A.isPointLight){const O=t.get(A);if(O.color.copy(A.color).multiplyScalar(A.intensity),O.distance=A.distance,O.decay=A.decay,A.castShadow){const H=A.shadow,B=e.get(A);B.shadowIntensity=H.intensity,B.shadowBias=H.bias,B.shadowNormalBias=H.normalBias,B.shadowRadius=H.radius,B.shadowMapSize=H.mapSize,B.shadowCameraNear=H.camera.near,B.shadowCameraFar=H.camera.far,i.pointShadow[S]=B,i.pointShadowMap[S]=L,i.pointShadowMatrix[S]=A.shadow.matrix,y++}i.point[S]=O,S++}else if(A.isHemisphereLight){const O=t.get(A);O.skyColor.copy(A.color).multiplyScalar(C),O.groundColor.copy(A.groundColor).multiplyScalar(C),i.hemi[m]=O,m++}}M>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=_t.LTC_FLOAT_1,i.rectAreaLTC2=_t.LTC_FLOAT_2):(i.rectAreaLTC1=_t.LTC_HALF_1,i.rectAreaLTC2=_t.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=f,i.ambient[2]=d;const w=i.hash;(w.directionalLength!==u||w.pointLength!==S||w.spotLength!==T||w.rectAreaLength!==M||w.hemiLength!==m||w.numDirectionalShadows!==p||w.numPointShadows!==y||w.numSpotShadows!==x||w.numSpotMaps!==g||w.numLightProbes!==E)&&(i.directional.length=u,i.spot.length=T,i.rectArea.length=M,i.point.length=S,i.hemi.length=m,i.directionalShadow.length=p,i.directionalShadowMap.length=p,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=x,i.spotShadowMap.length=x,i.directionalShadowMatrix.length=p,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=x+g-_,i.spotLightMap.length=g,i.numSpotLightShadowsWithMaps=_,i.numLightProbes=E,w.directionalLength=u,w.pointLength=S,w.spotLength=T,w.rectAreaLength=M,w.hemiLength=m,w.numDirectionalShadows=p,w.numPointShadows=y,w.numSpotShadows=x,w.numSpotMaps=g,w.numLightProbes=E,i.version=xg++)}function l(c,h){let f=0,d=0,u=0,S=0,T=0;const M=h.matrixWorldInverse;for(let m=0,p=c.length;m<p;m++){const y=c[m];if(y.isDirectionalLight){const x=i.directional[f];x.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(M),f++}else if(y.isSpotLight){const x=i.spot[u];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(M),x.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(M),u++}else if(y.isRectAreaLight){const x=i.rectArea[S];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(M),o.identity(),r.copy(y.matrixWorld),r.premultiply(M),o.extractRotation(r),x.halfWidth.set(y.width*.5,0,0),x.halfHeight.set(0,y.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),S++}else if(y.isPointLight){const x=i.point[d];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(M),d++}else if(y.isHemisphereLight){const x=i.hemi[T];x.direction.setFromMatrixPosition(y.matrixWorld),x.direction.transformDirection(M),T++}}}return{setup:a,setupView:l,state:i}}function Ph(n){const t=new yg(n),e=[],i=[];function s(h){c.camera=h,e.length=0,i.length=0}function r(h){e.push(h)}function o(h){i.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Sg(n){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new Ph(n),t.set(s,[a])):r>=o.length?(a=new Ph(n),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}const bg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Eg=`uniform sampler2D shadow_pass;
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
}`;function Tg(n,t,e){let i=new rf;const s=new oe,r=new oe,o=new Ue,a=new K0({depthPacking:l0}),l=new Z0,c={},h=e.maxTextureSize,f={[Gi]:Ve,[Ve]:Gi,[Ke]:Ke},d=new Xi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new oe},radius:{value:4}},vertexShader:bg,fragmentShader:Eg}),u=d.clone();u.defines.HORIZONTAL_PASS=1;const S=new _e;S.setAttribute("position",new un(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const T=new Ht(S,d),M=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=id;let m=this.type;this.render=function(_,E,w){if(M.enabled===!1||M.autoUpdate===!1&&M.needsUpdate===!1||_.length===0)return;const v=n.getRenderTarget(),b=n.getActiveCubeFace(),A=n.getActiveMipmapLevel(),R=n.state;R.setBlending(Bi),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);const C=m!==mi&&this.type===mi,P=m===mi&&this.type!==mi;for(let L=0,O=_.length;L<O;L++){const H=_[L],B=H.shadow;if(B===void 0){console.warn("THREE.WebGLShadowMap:",H,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);const z=B.getFrameExtents();if(s.multiply(z),r.copy(B.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/z.x),s.x=r.x*z.x,B.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/z.y),s.y=r.y*z.y,B.mapSize.y=r.y)),B.map===null||C===!0||P===!0){const q=this.type!==mi?{minFilter:An,magFilter:An}:{};B.map!==null&&B.map.dispose(),B.map=new Ts(s.x,s.y,q),B.map.texture.name=H.name+".shadowMap",B.camera.updateProjectionMatrix()}n.setRenderTarget(B.map),n.clear();const V=B.getViewportCount();for(let q=0;q<V;q++){const Q=B.getViewport(q);o.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),R.viewport(o),B.updateMatrices(H,q),i=B.getFrustum(),x(E,w,B.camera,H,this.type)}B.isPointLightShadow!==!0&&this.type===mi&&p(B,w),B.needsUpdate=!1}m=this.type,M.needsUpdate=!1,n.setRenderTarget(v,b,A)};function p(_,E){const w=t.update(T);d.defines.VSM_SAMPLES!==_.blurSamples&&(d.defines.VSM_SAMPLES=_.blurSamples,u.defines.VSM_SAMPLES=_.blurSamples,d.needsUpdate=!0,u.needsUpdate=!0),_.mapPass===null&&(_.mapPass=new Ts(s.x,s.y)),d.uniforms.shadow_pass.value=_.map.texture,d.uniforms.resolution.value=_.mapSize,d.uniforms.radius.value=_.radius,n.setRenderTarget(_.mapPass),n.clear(),n.renderBufferDirect(E,null,w,d,T,null),u.uniforms.shadow_pass.value=_.mapPass.texture,u.uniforms.resolution.value=_.mapSize,u.uniforms.radius.value=_.radius,n.setRenderTarget(_.map),n.clear(),n.renderBufferDirect(E,null,w,u,T,null)}function y(_,E,w,v){let b=null;const A=w.isPointLight===!0?_.customDistanceMaterial:_.customDepthMaterial;if(A!==void 0)b=A;else if(b=w.isPointLight===!0?l:a,n.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){const R=b.uuid,C=E.uuid;let P=c[R];P===void 0&&(P={},c[R]=P);let L=P[C];L===void 0&&(L=b.clone(),P[C]=L,E.addEventListener("dispose",g)),b=L}if(b.visible=E.visible,b.wireframe=E.wireframe,v===mi?b.side=E.shadowSide!==null?E.shadowSide:E.side:b.side=E.shadowSide!==null?E.shadowSide:f[E.side],b.alphaMap=E.alphaMap,b.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,b.map=E.map,b.clipShadows=E.clipShadows,b.clippingPlanes=E.clippingPlanes,b.clipIntersection=E.clipIntersection,b.displacementMap=E.displacementMap,b.displacementScale=E.displacementScale,b.displacementBias=E.displacementBias,b.wireframeLinewidth=E.wireframeLinewidth,b.linewidth=E.linewidth,w.isPointLight===!0&&b.isMeshDistanceMaterial===!0){const R=n.properties.get(b);R.light=w}return b}function x(_,E,w,v,b){if(_.visible===!1)return;if(_.layers.test(E.layers)&&(_.isMesh||_.isLine||_.isPoints)&&(_.castShadow||_.receiveShadow&&b===mi)&&(!_.frustumCulled||i.intersectsObject(_))){_.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,_.matrixWorld);const C=t.update(_),P=_.material;if(Array.isArray(P)){const L=C.groups;for(let O=0,H=L.length;O<H;O++){const B=L[O],z=P[B.materialIndex];if(z&&z.visible){const V=y(_,z,v,b);_.onBeforeShadow(n,_,E,w,C,V,B),n.renderBufferDirect(w,null,C,V,_,B),_.onAfterShadow(n,_,E,w,C,V,B)}}}else if(P.visible){const L=y(_,P,v,b);_.onBeforeShadow(n,_,E,w,C,L,null),n.renderBufferDirect(w,null,C,L,_,null),_.onAfterShadow(n,_,E,w,C,L,null)}}const R=_.children;for(let C=0,P=R.length;C<P;C++)x(R[C],E,w,v,b)}function g(_){_.target.removeEventListener("dispose",g);for(const w in c){const v=c[w],b=_.target.uuid;b in v&&(v[b].dispose(),delete v[b])}}}const wg={[ql]:Yl,[$l]:Zl,[jl]:Jl,[cr]:Kl,[Yl]:ql,[Zl]:$l,[Jl]:jl,[Kl]:cr};function Ag(n,t){function e(){let X=!1;const ut=new Ue;let mt=null;const At=new Ue(0,0,0,0);return{setMask:function(ft){mt!==ft&&!X&&(n.colorMask(ft,ft,ft,ft),mt=ft)},setLocked:function(ft){X=ft},setClear:function(ft,at,Ct,qt,ye){ye===!0&&(ft*=qt,at*=qt,Ct*=qt),ut.set(ft,at,Ct,qt),At.equals(ut)===!1&&(n.clearColor(ft,at,Ct,qt),At.copy(ut))},reset:function(){X=!1,mt=null,At.set(-1,0,0,0)}}}function i(){let X=!1,ut=!1,mt=null,At=null,ft=null;return{setReversed:function(at){if(ut!==at){const Ct=t.get("EXT_clip_control");at?Ct.clipControlEXT(Ct.LOWER_LEFT_EXT,Ct.ZERO_TO_ONE_EXT):Ct.clipControlEXT(Ct.LOWER_LEFT_EXT,Ct.NEGATIVE_ONE_TO_ONE_EXT),ut=at;const qt=ft;ft=null,this.setClear(qt)}},getReversed:function(){return ut},setTest:function(at){at?N(n.DEPTH_TEST):W(n.DEPTH_TEST)},setMask:function(at){mt!==at&&!X&&(n.depthMask(at),mt=at)},setFunc:function(at){if(ut&&(at=wg[at]),At!==at){switch(at){case ql:n.depthFunc(n.NEVER);break;case Yl:n.depthFunc(n.ALWAYS);break;case $l:n.depthFunc(n.LESS);break;case cr:n.depthFunc(n.LEQUAL);break;case jl:n.depthFunc(n.EQUAL);break;case Kl:n.depthFunc(n.GEQUAL);break;case Zl:n.depthFunc(n.GREATER);break;case Jl:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}At=at}},setLocked:function(at){X=at},setClear:function(at){ft!==at&&(ut&&(at=1-at),n.clearDepth(at),ft=at)},reset:function(){X=!1,mt=null,At=null,ft=null,ut=!1}}}function s(){let X=!1,ut=null,mt=null,At=null,ft=null,at=null,Ct=null,qt=null,ye=null;return{setTest:function(de){X||(de?N(n.STENCIL_TEST):W(n.STENCIL_TEST))},setMask:function(de){ut!==de&&!X&&(n.stencilMask(de),ut=de)},setFunc:function(de,oi,jn){(mt!==de||At!==oi||ft!==jn)&&(n.stencilFunc(de,oi,jn),mt=de,At=oi,ft=jn)},setOp:function(de,oi,jn){(at!==de||Ct!==oi||qt!==jn)&&(n.stencilOp(de,oi,jn),at=de,Ct=oi,qt=jn)},setLocked:function(de){X=de},setClear:function(de){ye!==de&&(n.clearStencil(de),ye=de)},reset:function(){X=!1,ut=null,mt=null,At=null,ft=null,at=null,Ct=null,qt=null,ye=null}}}const r=new e,o=new i,a=new s,l=new WeakMap,c=new WeakMap;let h={},f={},d=new WeakMap,u=[],S=null,T=!1,M=null,m=null,p=null,y=null,x=null,g=null,_=null,E=new te(0,0,0),w=0,v=!1,b=null,A=null,R=null,C=null,P=null;const L=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,H=0;const B=n.getParameter(n.VERSION);B.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(B)[1]),O=H>=1):B.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),O=H>=2);let z=null,V={};const q=n.getParameter(n.SCISSOR_BOX),Q=n.getParameter(n.VIEWPORT),j=new Ue().fromArray(q),rt=new Ue().fromArray(Q);function G(X,ut,mt,At){const ft=new Uint8Array(4),at=n.createTexture();n.bindTexture(X,at),n.texParameteri(X,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(X,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ct=0;Ct<mt;Ct++)X===n.TEXTURE_3D||X===n.TEXTURE_2D_ARRAY?n.texImage3D(ut,0,n.RGBA,1,1,At,0,n.RGBA,n.UNSIGNED_BYTE,ft):n.texImage2D(ut+Ct,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ft);return at}const I={};I[n.TEXTURE_2D]=G(n.TEXTURE_2D,n.TEXTURE_2D,1),I[n.TEXTURE_CUBE_MAP]=G(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),I[n.TEXTURE_2D_ARRAY]=G(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),I[n.TEXTURE_3D]=G(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),N(n.DEPTH_TEST),o.setFunc(cr),Et(!1),yt(Af),N(n.CULL_FACE),Ut(Bi);function N(X){h[X]!==!0&&(n.enable(X),h[X]=!0)}function W(X){h[X]!==!1&&(n.disable(X),h[X]=!1)}function Y(X,ut){return f[X]!==ut?(n.bindFramebuffer(X,ut),f[X]=ut,X===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=ut),X===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=ut),!0):!1}function J(X,ut){let mt=u,At=!1;if(X){mt=d.get(ut),mt===void 0&&(mt=[],d.set(ut,mt));const ft=X.textures;if(mt.length!==ft.length||mt[0]!==n.COLOR_ATTACHMENT0){for(let at=0,Ct=ft.length;at<Ct;at++)mt[at]=n.COLOR_ATTACHMENT0+at;mt.length=ft.length,At=!0}}else mt[0]!==n.BACK&&(mt[0]=n.BACK,At=!0);At&&n.drawBuffers(mt)}function lt(X){return S!==X?(n.useProgram(X),S=X,!0):!1}const Mt={[fs]:n.FUNC_ADD,[Uu]:n.FUNC_SUBTRACT,[Nu]:n.FUNC_REVERSE_SUBTRACT};Mt[Fu]=n.MIN,Mt[ku]=n.MAX;const k={[Ou]:n.ZERO,[Bu]:n.ONE,[zu]:n.SRC_COLOR,[Wl]:n.SRC_ALPHA,[qu]:n.SRC_ALPHA_SATURATE,[Wu]:n.DST_COLOR,[Vu]:n.DST_ALPHA,[Hu]:n.ONE_MINUS_SRC_COLOR,[Xl]:n.ONE_MINUS_SRC_ALPHA,[Xu]:n.ONE_MINUS_DST_COLOR,[Gu]:n.ONE_MINUS_DST_ALPHA,[Yu]:n.CONSTANT_COLOR,[$u]:n.ONE_MINUS_CONSTANT_COLOR,[ju]:n.CONSTANT_ALPHA,[Ku]:n.ONE_MINUS_CONSTANT_ALPHA};function Ut(X,ut,mt,At,ft,at,Ct,qt,ye,de){if(X===Bi){T===!0&&(W(n.BLEND),T=!1);return}if(T===!1&&(N(n.BLEND),T=!0),X!==Iu){if(X!==M||de!==v){if((m!==fs||x!==fs)&&(n.blendEquation(n.FUNC_ADD),m=fs,x=fs),de)switch(X){case er:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Rf:n.blendFunc(n.ONE,n.ONE);break;case Cf:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Pf:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",X);break}else switch(X){case er:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Rf:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Cf:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Pf:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",X);break}p=null,y=null,g=null,_=null,E.set(0,0,0),w=0,M=X,v=de}return}ft=ft||ut,at=at||mt,Ct=Ct||At,(ut!==m||ft!==x)&&(n.blendEquationSeparate(Mt[ut],Mt[ft]),m=ut,x=ft),(mt!==p||At!==y||at!==g||Ct!==_)&&(n.blendFuncSeparate(k[mt],k[At],k[at],k[Ct]),p=mt,y=At,g=at,_=Ct),(qt.equals(E)===!1||ye!==w)&&(n.blendColor(qt.r,qt.g,qt.b,ye),E.copy(qt),w=ye),M=X,v=!1}function bt(X,ut){X.side===Ke?W(n.CULL_FACE):N(n.CULL_FACE);let mt=X.side===Ve;ut&&(mt=!mt),Et(mt),X.blending===er&&X.transparent===!1?Ut(Bi):Ut(X.blending,X.blendEquation,X.blendSrc,X.blendDst,X.blendEquationAlpha,X.blendSrcAlpha,X.blendDstAlpha,X.blendColor,X.blendAlpha,X.premultipliedAlpha),o.setFunc(X.depthFunc),o.setTest(X.depthTest),o.setMask(X.depthWrite),r.setMask(X.colorWrite);const At=X.stencilWrite;a.setTest(At),At&&(a.setMask(X.stencilWriteMask),a.setFunc(X.stencilFunc,X.stencilRef,X.stencilFuncMask),a.setOp(X.stencilFail,X.stencilZFail,X.stencilZPass)),Tt(X.polygonOffset,X.polygonOffsetFactor,X.polygonOffsetUnits),X.alphaToCoverage===!0?N(n.SAMPLE_ALPHA_TO_COVERAGE):W(n.SAMPLE_ALPHA_TO_COVERAGE)}function Et(X){b!==X&&(X?n.frontFace(n.CW):n.frontFace(n.CCW),b=X)}function yt(X){X!==Pu?(N(n.CULL_FACE),X!==A&&(X===Af?n.cullFace(n.BACK):X===Lu?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):W(n.CULL_FACE),A=X}function ee(X){X!==R&&(O&&n.lineWidth(X),R=X)}function Tt(X,ut,mt){X?(N(n.POLYGON_OFFSET_FILL),(C!==ut||P!==mt)&&(n.polygonOffset(ut,mt),C=ut,P=mt)):W(n.POLYGON_OFFSET_FILL)}function Kt(X){X?N(n.SCISSOR_TEST):W(n.SCISSOR_TEST)}function qe(X){X===void 0&&(X=n.TEXTURE0+L-1),z!==X&&(n.activeTexture(X),z=X)}function Ne(X,ut,mt){mt===void 0&&(z===null?mt=n.TEXTURE0+L-1:mt=z);let At=V[mt];At===void 0&&(At={type:void 0,texture:void 0},V[mt]=At),(At.type!==X||At.texture!==ut)&&(z!==mt&&(n.activeTexture(mt),z=mt),n.bindTexture(X,ut||I[X]),At.type=X,At.texture=ut)}function F(){const X=V[z];X!==void 0&&X.type!==void 0&&(n.bindTexture(X.type,null),X.type=void 0,X.texture=void 0)}function D(){try{n.compressedTexImage2D(...arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function tt(){try{n.compressedTexImage3D(...arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function ot(){try{n.texSubImage2D(...arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function ct(){try{n.texSubImage3D(...arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function st(){try{n.compressedTexSubImage2D(...arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function It(){try{n.compressedTexSubImage3D(...arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function pt(){try{n.texStorage2D(...arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function Pt(){try{n.texStorage3D(...arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function Lt(){try{n.texImage2D(...arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function dt(){try{n.texImage3D(...arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function St(X){j.equals(X)===!1&&(n.scissor(X.x,X.y,X.z,X.w),j.copy(X))}function Vt(X){rt.equals(X)===!1&&(n.viewport(X.x,X.y,X.z,X.w),rt.copy(X))}function Dt(X,ut){let mt=c.get(ut);mt===void 0&&(mt=new WeakMap,c.set(ut,mt));let At=mt.get(X);At===void 0&&(At=n.getUniformBlockIndex(ut,X.name),mt.set(X,At))}function vt(X,ut){const At=c.get(ut).get(X);l.get(ut)!==At&&(n.uniformBlockBinding(ut,At,X.__bindingPointIndex),l.set(ut,At))}function $t(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},z=null,V={},f={},d=new WeakMap,u=[],S=null,T=!1,M=null,m=null,p=null,y=null,x=null,g=null,_=null,E=new te(0,0,0),w=0,v=!1,b=null,A=null,R=null,C=null,P=null,j.set(0,0,n.canvas.width,n.canvas.height),rt.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:N,disable:W,bindFramebuffer:Y,drawBuffers:J,useProgram:lt,setBlending:Ut,setMaterial:bt,setFlipSided:Et,setCullFace:yt,setLineWidth:ee,setPolygonOffset:Tt,setScissorTest:Kt,activeTexture:qe,bindTexture:Ne,unbindTexture:F,compressedTexImage2D:D,compressedTexImage3D:tt,texImage2D:Lt,texImage3D:dt,updateUBOMapping:Dt,uniformBlockBinding:vt,texStorage2D:pt,texStorage3D:Pt,texSubImage2D:ot,texSubImage3D:ct,compressedTexSubImage2D:st,compressedTexSubImage3D:It,scissor:St,viewport:Vt,reset:$t}}function Rg(n,t,e,i,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new oe,h=new WeakMap;let f;const d=new WeakMap;let u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function S(F,D){return u?new OffscreenCanvas(F,D):da("canvas")}function T(F,D,tt){let ot=1;const ct=Ne(F);if((ct.width>tt||ct.height>tt)&&(ot=tt/Math.max(ct.width,ct.height)),ot<1)if(typeof HTMLImageElement<"u"&&F instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&F instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&F instanceof ImageBitmap||typeof VideoFrame<"u"&&F instanceof VideoFrame){const st=Math.floor(ot*ct.width),It=Math.floor(ot*ct.height);f===void 0&&(f=S(st,It));const pt=D?S(st,It):f;return pt.width=st,pt.height=It,pt.getContext("2d").drawImage(F,0,0,st,It),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ct.width+"x"+ct.height+") to ("+st+"x"+It+")."),pt}else return"data"in F&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ct.width+"x"+ct.height+")."),F;return F}function M(F){return F.generateMipmaps}function m(F){n.generateMipmap(F)}function p(F){return F.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:F.isWebGL3DRenderTarget?n.TEXTURE_3D:F.isWebGLArrayRenderTarget||F.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(F,D,tt,ot,ct=!1){if(F!==null){if(n[F]!==void 0)return n[F];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+F+"'")}let st=D;if(D===n.RED&&(tt===n.FLOAT&&(st=n.R32F),tt===n.HALF_FLOAT&&(st=n.R16F),tt===n.UNSIGNED_BYTE&&(st=n.R8)),D===n.RED_INTEGER&&(tt===n.UNSIGNED_BYTE&&(st=n.R8UI),tt===n.UNSIGNED_SHORT&&(st=n.R16UI),tt===n.UNSIGNED_INT&&(st=n.R32UI),tt===n.BYTE&&(st=n.R8I),tt===n.SHORT&&(st=n.R16I),tt===n.INT&&(st=n.R32I)),D===n.RG&&(tt===n.FLOAT&&(st=n.RG32F),tt===n.HALF_FLOAT&&(st=n.RG16F),tt===n.UNSIGNED_BYTE&&(st=n.RG8)),D===n.RG_INTEGER&&(tt===n.UNSIGNED_BYTE&&(st=n.RG8UI),tt===n.UNSIGNED_SHORT&&(st=n.RG16UI),tt===n.UNSIGNED_INT&&(st=n.RG32UI),tt===n.BYTE&&(st=n.RG8I),tt===n.SHORT&&(st=n.RG16I),tt===n.INT&&(st=n.RG32I)),D===n.RGB_INTEGER&&(tt===n.UNSIGNED_BYTE&&(st=n.RGB8UI),tt===n.UNSIGNED_SHORT&&(st=n.RGB16UI),tt===n.UNSIGNED_INT&&(st=n.RGB32UI),tt===n.BYTE&&(st=n.RGB8I),tt===n.SHORT&&(st=n.RGB16I),tt===n.INT&&(st=n.RGB32I)),D===n.RGBA_INTEGER&&(tt===n.UNSIGNED_BYTE&&(st=n.RGBA8UI),tt===n.UNSIGNED_SHORT&&(st=n.RGBA16UI),tt===n.UNSIGNED_INT&&(st=n.RGBA32UI),tt===n.BYTE&&(st=n.RGBA8I),tt===n.SHORT&&(st=n.RGBA16I),tt===n.INT&&(st=n.RGBA32I)),D===n.RGB&&(tt===n.UNSIGNED_INT_5_9_9_9_REV&&(st=n.RGB9_E5),tt===n.UNSIGNED_INT_10F_11F_11F_REV&&(st=n.R11F_G11F_B10F)),D===n.RGBA){const It=ct?fa:fe.getTransfer(ot);tt===n.FLOAT&&(st=n.RGBA32F),tt===n.HALF_FLOAT&&(st=n.RGBA16F),tt===n.UNSIGNED_BYTE&&(st=It===ge?n.SRGB8_ALPHA8:n.RGBA8),tt===n.UNSIGNED_SHORT_4_4_4_4&&(st=n.RGBA4),tt===n.UNSIGNED_SHORT_5_5_5_1&&(st=n.RGB5_A1)}return(st===n.R16F||st===n.R32F||st===n.RG16F||st===n.RG32F||st===n.RGBA16F||st===n.RGBA32F)&&t.get("EXT_color_buffer_float"),st}function x(F,D){let tt;return F?D===null||D===Es||D===$r?tt=n.DEPTH24_STENCIL8:D===ni?tt=n.DEPTH32F_STENCIL8:D===Yr&&(tt=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):D===null||D===Es||D===$r?tt=n.DEPTH_COMPONENT24:D===ni?tt=n.DEPTH_COMPONENT32F:D===Yr&&(tt=n.DEPTH_COMPONENT16),tt}function g(F,D){return M(F)===!0||F.isFramebufferTexture&&F.minFilter!==An&&F.minFilter!==ei?Math.log2(Math.max(D.width,D.height))+1:F.mipmaps!==void 0&&F.mipmaps.length>0?F.mipmaps.length:F.isCompressedTexture&&Array.isArray(F.image)?D.mipmaps.length:1}function _(F){const D=F.target;D.removeEventListener("dispose",_),w(D),D.isVideoTexture&&h.delete(D)}function E(F){const D=F.target;D.removeEventListener("dispose",E),b(D)}function w(F){const D=i.get(F);if(D.__webglInit===void 0)return;const tt=F.source,ot=d.get(tt);if(ot){const ct=ot[D.__cacheKey];ct.usedTimes--,ct.usedTimes===0&&v(F),Object.keys(ot).length===0&&d.delete(tt)}i.remove(F)}function v(F){const D=i.get(F);n.deleteTexture(D.__webglTexture);const tt=F.source,ot=d.get(tt);delete ot[D.__cacheKey],o.memory.textures--}function b(F){const D=i.get(F);if(F.depthTexture&&(F.depthTexture.dispose(),i.remove(F.depthTexture)),F.isWebGLCubeRenderTarget)for(let ot=0;ot<6;ot++){if(Array.isArray(D.__webglFramebuffer[ot]))for(let ct=0;ct<D.__webglFramebuffer[ot].length;ct++)n.deleteFramebuffer(D.__webglFramebuffer[ot][ct]);else n.deleteFramebuffer(D.__webglFramebuffer[ot]);D.__webglDepthbuffer&&n.deleteRenderbuffer(D.__webglDepthbuffer[ot])}else{if(Array.isArray(D.__webglFramebuffer))for(let ot=0;ot<D.__webglFramebuffer.length;ot++)n.deleteFramebuffer(D.__webglFramebuffer[ot]);else n.deleteFramebuffer(D.__webglFramebuffer);if(D.__webglDepthbuffer&&n.deleteRenderbuffer(D.__webglDepthbuffer),D.__webglMultisampledFramebuffer&&n.deleteFramebuffer(D.__webglMultisampledFramebuffer),D.__webglColorRenderbuffer)for(let ot=0;ot<D.__webglColorRenderbuffer.length;ot++)D.__webglColorRenderbuffer[ot]&&n.deleteRenderbuffer(D.__webglColorRenderbuffer[ot]);D.__webglDepthRenderbuffer&&n.deleteRenderbuffer(D.__webglDepthRenderbuffer)}const tt=F.textures;for(let ot=0,ct=tt.length;ot<ct;ot++){const st=i.get(tt[ot]);st.__webglTexture&&(n.deleteTexture(st.__webglTexture),o.memory.textures--),i.remove(tt[ot])}i.remove(F)}let A=0;function R(){A=0}function C(){const F=A;return F>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+F+" texture units while this GPU supports only "+s.maxTextures),A+=1,F}function P(F){const D=[];return D.push(F.wrapS),D.push(F.wrapT),D.push(F.wrapR||0),D.push(F.magFilter),D.push(F.minFilter),D.push(F.anisotropy),D.push(F.internalFormat),D.push(F.format),D.push(F.type),D.push(F.generateMipmaps),D.push(F.premultiplyAlpha),D.push(F.flipY),D.push(F.unpackAlignment),D.push(F.colorSpace),D.join()}function L(F,D){const tt=i.get(F);if(F.isVideoTexture&&Kt(F),F.isRenderTargetTexture===!1&&F.isExternalTexture!==!0&&F.version>0&&tt.__version!==F.version){const ot=F.image;if(ot===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ot.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{I(tt,F,D);return}}else F.isExternalTexture&&(tt.__webglTexture=F.sourceTexture?F.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,tt.__webglTexture,n.TEXTURE0+D)}function O(F,D){const tt=i.get(F);if(F.isRenderTargetTexture===!1&&F.version>0&&tt.__version!==F.version){I(tt,F,D);return}e.bindTexture(n.TEXTURE_2D_ARRAY,tt.__webglTexture,n.TEXTURE0+D)}function H(F,D){const tt=i.get(F);if(F.isRenderTargetTexture===!1&&F.version>0&&tt.__version!==F.version){I(tt,F,D);return}e.bindTexture(n.TEXTURE_3D,tt.__webglTexture,n.TEXTURE0+D)}function B(F,D){const tt=i.get(F);if(F.version>0&&tt.__version!==F.version){N(tt,F,D);return}e.bindTexture(n.TEXTURE_CUBE_MAP,tt.__webglTexture,n.TEXTURE0+D)}const z={[ca]:n.REPEAT,[ds]:n.CLAMP_TO_EDGE,[ec]:n.MIRRORED_REPEAT},V={[An]:n.NEAREST,[o0]:n.NEAREST_MIPMAP_NEAREST,[ao]:n.NEAREST_MIPMAP_LINEAR,[ei]:n.LINEAR,[Xa]:n.LINEAR_MIPMAP_NEAREST,[us]:n.LINEAR_MIPMAP_LINEAR},q={[f0]:n.NEVER,[g0]:n.ALWAYS,[h0]:n.LESS,[ud]:n.LEQUAL,[d0]:n.EQUAL,[m0]:n.GEQUAL,[u0]:n.GREATER,[p0]:n.NOTEQUAL};function Q(F,D){if(D.type===ni&&t.has("OES_texture_float_linear")===!1&&(D.magFilter===ei||D.magFilter===Xa||D.magFilter===ao||D.magFilter===us||D.minFilter===ei||D.minFilter===Xa||D.minFilter===ao||D.minFilter===us)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(F,n.TEXTURE_WRAP_S,z[D.wrapS]),n.texParameteri(F,n.TEXTURE_WRAP_T,z[D.wrapT]),(F===n.TEXTURE_3D||F===n.TEXTURE_2D_ARRAY)&&n.texParameteri(F,n.TEXTURE_WRAP_R,z[D.wrapR]),n.texParameteri(F,n.TEXTURE_MAG_FILTER,V[D.magFilter]),n.texParameteri(F,n.TEXTURE_MIN_FILTER,V[D.minFilter]),D.compareFunction&&(n.texParameteri(F,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(F,n.TEXTURE_COMPARE_FUNC,q[D.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(D.magFilter===An||D.minFilter!==ao&&D.minFilter!==us||D.type===ni&&t.has("OES_texture_float_linear")===!1)return;if(D.anisotropy>1||i.get(D).__currentAnisotropy){const tt=t.get("EXT_texture_filter_anisotropic");n.texParameterf(F,tt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(D.anisotropy,s.getMaxAnisotropy())),i.get(D).__currentAnisotropy=D.anisotropy}}}function j(F,D){let tt=!1;F.__webglInit===void 0&&(F.__webglInit=!0,D.addEventListener("dispose",_));const ot=D.source;let ct=d.get(ot);ct===void 0&&(ct={},d.set(ot,ct));const st=P(D);if(st!==F.__cacheKey){ct[st]===void 0&&(ct[st]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,tt=!0),ct[st].usedTimes++;const It=ct[F.__cacheKey];It!==void 0&&(ct[F.__cacheKey].usedTimes--,It.usedTimes===0&&v(D)),F.__cacheKey=st,F.__webglTexture=ct[st].texture}return tt}function rt(F,D,tt){return Math.floor(Math.floor(F/tt)/D)}function G(F,D,tt,ot){const st=F.updateRanges;if(st.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,D.width,D.height,tt,ot,D.data);else{st.sort((dt,St)=>dt.start-St.start);let It=0;for(let dt=1;dt<st.length;dt++){const St=st[It],Vt=st[dt],Dt=St.start+St.count,vt=rt(Vt.start,D.width,4),$t=rt(St.start,D.width,4);Vt.start<=Dt+1&&vt===$t&&rt(Vt.start+Vt.count-1,D.width,4)===vt?St.count=Math.max(St.count,Vt.start+Vt.count-St.start):(++It,st[It]=Vt)}st.length=It+1;const pt=n.getParameter(n.UNPACK_ROW_LENGTH),Pt=n.getParameter(n.UNPACK_SKIP_PIXELS),Lt=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,D.width);for(let dt=0,St=st.length;dt<St;dt++){const Vt=st[dt],Dt=Math.floor(Vt.start/4),vt=Math.ceil(Vt.count/4),$t=Dt%D.width,X=Math.floor(Dt/D.width),ut=vt,mt=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,$t),n.pixelStorei(n.UNPACK_SKIP_ROWS,X),e.texSubImage2D(n.TEXTURE_2D,0,$t,X,ut,mt,tt,ot,D.data)}F.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,pt),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Pt),n.pixelStorei(n.UNPACK_SKIP_ROWS,Lt)}}function I(F,D,tt){let ot=n.TEXTURE_2D;(D.isDataArrayTexture||D.isCompressedArrayTexture)&&(ot=n.TEXTURE_2D_ARRAY),D.isData3DTexture&&(ot=n.TEXTURE_3D);const ct=j(F,D),st=D.source;e.bindTexture(ot,F.__webglTexture,n.TEXTURE0+tt);const It=i.get(st);if(st.version!==It.__version||ct===!0){e.activeTexture(n.TEXTURE0+tt);const pt=fe.getPrimaries(fe.workingColorSpace),Pt=D.colorSpace===Ui?null:fe.getPrimaries(D.colorSpace),Lt=D.colorSpace===Ui||pt===Pt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,D.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,D.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Lt);let dt=T(D.image,!1,s.maxTextureSize);dt=qe(D,dt);const St=r.convert(D.format,D.colorSpace),Vt=r.convert(D.type);let Dt=y(D.internalFormat,St,Vt,D.colorSpace,D.isVideoTexture);Q(ot,D);let vt;const $t=D.mipmaps,X=D.isVideoTexture!==!0,ut=It.__version===void 0||ct===!0,mt=st.dataReady,At=g(D,dt);if(D.isDepthTexture)Dt=x(D.format===Kr,D.type),ut&&(X?e.texStorage2D(n.TEXTURE_2D,1,Dt,dt.width,dt.height):e.texImage2D(n.TEXTURE_2D,0,Dt,dt.width,dt.height,0,St,Vt,null));else if(D.isDataTexture)if($t.length>0){X&&ut&&e.texStorage2D(n.TEXTURE_2D,At,Dt,$t[0].width,$t[0].height);for(let ft=0,at=$t.length;ft<at;ft++)vt=$t[ft],X?mt&&e.texSubImage2D(n.TEXTURE_2D,ft,0,0,vt.width,vt.height,St,Vt,vt.data):e.texImage2D(n.TEXTURE_2D,ft,Dt,vt.width,vt.height,0,St,Vt,vt.data);D.generateMipmaps=!1}else X?(ut&&e.texStorage2D(n.TEXTURE_2D,At,Dt,dt.width,dt.height),mt&&G(D,dt,St,Vt)):e.texImage2D(n.TEXTURE_2D,0,Dt,dt.width,dt.height,0,St,Vt,dt.data);else if(D.isCompressedTexture)if(D.isCompressedArrayTexture){X&&ut&&e.texStorage3D(n.TEXTURE_2D_ARRAY,At,Dt,$t[0].width,$t[0].height,dt.depth);for(let ft=0,at=$t.length;ft<at;ft++)if(vt=$t[ft],D.format!==Gn)if(St!==null)if(X){if(mt)if(D.layerUpdates.size>0){const Ct=oh(vt.width,vt.height,D.format,D.type);for(const qt of D.layerUpdates){const ye=vt.data.subarray(qt*Ct/vt.data.BYTES_PER_ELEMENT,(qt+1)*Ct/vt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ft,0,0,qt,vt.width,vt.height,1,St,ye)}D.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ft,0,0,0,vt.width,vt.height,dt.depth,St,vt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ft,Dt,vt.width,vt.height,dt.depth,0,vt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else X?mt&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,ft,0,0,0,vt.width,vt.height,dt.depth,St,Vt,vt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,ft,Dt,vt.width,vt.height,dt.depth,0,St,Vt,vt.data)}else{X&&ut&&e.texStorage2D(n.TEXTURE_2D,At,Dt,$t[0].width,$t[0].height);for(let ft=0,at=$t.length;ft<at;ft++)vt=$t[ft],D.format!==Gn?St!==null?X?mt&&e.compressedTexSubImage2D(n.TEXTURE_2D,ft,0,0,vt.width,vt.height,St,vt.data):e.compressedTexImage2D(n.TEXTURE_2D,ft,Dt,vt.width,vt.height,0,vt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):X?mt&&e.texSubImage2D(n.TEXTURE_2D,ft,0,0,vt.width,vt.height,St,Vt,vt.data):e.texImage2D(n.TEXTURE_2D,ft,Dt,vt.width,vt.height,0,St,Vt,vt.data)}else if(D.isDataArrayTexture)if(X){if(ut&&e.texStorage3D(n.TEXTURE_2D_ARRAY,At,Dt,dt.width,dt.height,dt.depth),mt)if(D.layerUpdates.size>0){const ft=oh(dt.width,dt.height,D.format,D.type);for(const at of D.layerUpdates){const Ct=dt.data.subarray(at*ft/dt.data.BYTES_PER_ELEMENT,(at+1)*ft/dt.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,at,dt.width,dt.height,1,St,Vt,Ct)}D.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,dt.width,dt.height,dt.depth,St,Vt,dt.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Dt,dt.width,dt.height,dt.depth,0,St,Vt,dt.data);else if(D.isData3DTexture)X?(ut&&e.texStorage3D(n.TEXTURE_3D,At,Dt,dt.width,dt.height,dt.depth),mt&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,dt.width,dt.height,dt.depth,St,Vt,dt.data)):e.texImage3D(n.TEXTURE_3D,0,Dt,dt.width,dt.height,dt.depth,0,St,Vt,dt.data);else if(D.isFramebufferTexture){if(ut)if(X)e.texStorage2D(n.TEXTURE_2D,At,Dt,dt.width,dt.height);else{let ft=dt.width,at=dt.height;for(let Ct=0;Ct<At;Ct++)e.texImage2D(n.TEXTURE_2D,Ct,Dt,ft,at,0,St,Vt,null),ft>>=1,at>>=1}}else if($t.length>0){if(X&&ut){const ft=Ne($t[0]);e.texStorage2D(n.TEXTURE_2D,At,Dt,ft.width,ft.height)}for(let ft=0,at=$t.length;ft<at;ft++)vt=$t[ft],X?mt&&e.texSubImage2D(n.TEXTURE_2D,ft,0,0,St,Vt,vt):e.texImage2D(n.TEXTURE_2D,ft,Dt,St,Vt,vt);D.generateMipmaps=!1}else if(X){if(ut){const ft=Ne(dt);e.texStorage2D(n.TEXTURE_2D,At,Dt,ft.width,ft.height)}mt&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,St,Vt,dt)}else e.texImage2D(n.TEXTURE_2D,0,Dt,St,Vt,dt);M(D)&&m(ot),It.__version=st.version,D.onUpdate&&D.onUpdate(D)}F.__version=D.version}function N(F,D,tt){if(D.image.length!==6)return;const ot=j(F,D),ct=D.source;e.bindTexture(n.TEXTURE_CUBE_MAP,F.__webglTexture,n.TEXTURE0+tt);const st=i.get(ct);if(ct.version!==st.__version||ot===!0){e.activeTexture(n.TEXTURE0+tt);const It=fe.getPrimaries(fe.workingColorSpace),pt=D.colorSpace===Ui?null:fe.getPrimaries(D.colorSpace),Pt=D.colorSpace===Ui||It===pt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,D.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,D.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pt);const Lt=D.isCompressedTexture||D.image[0].isCompressedTexture,dt=D.image[0]&&D.image[0].isDataTexture,St=[];for(let at=0;at<6;at++)!Lt&&!dt?St[at]=T(D.image[at],!0,s.maxCubemapSize):St[at]=dt?D.image[at].image:D.image[at],St[at]=qe(D,St[at]);const Vt=St[0],Dt=r.convert(D.format,D.colorSpace),vt=r.convert(D.type),$t=y(D.internalFormat,Dt,vt,D.colorSpace),X=D.isVideoTexture!==!0,ut=st.__version===void 0||ot===!0,mt=ct.dataReady;let At=g(D,Vt);Q(n.TEXTURE_CUBE_MAP,D);let ft;if(Lt){X&&ut&&e.texStorage2D(n.TEXTURE_CUBE_MAP,At,$t,Vt.width,Vt.height);for(let at=0;at<6;at++){ft=St[at].mipmaps;for(let Ct=0;Ct<ft.length;Ct++){const qt=ft[Ct];D.format!==Gn?Dt!==null?X?mt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,Ct,0,0,qt.width,qt.height,Dt,qt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,Ct,$t,qt.width,qt.height,0,qt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):X?mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,Ct,0,0,qt.width,qt.height,Dt,vt,qt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,Ct,$t,qt.width,qt.height,0,Dt,vt,qt.data)}}}else{if(ft=D.mipmaps,X&&ut){ft.length>0&&At++;const at=Ne(St[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,At,$t,at.width,at.height)}for(let at=0;at<6;at++)if(dt){X?mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,0,0,St[at].width,St[at].height,Dt,vt,St[at].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,$t,St[at].width,St[at].height,0,Dt,vt,St[at].data);for(let Ct=0;Ct<ft.length;Ct++){const ye=ft[Ct].image[at].image;X?mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,Ct+1,0,0,ye.width,ye.height,Dt,vt,ye.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,Ct+1,$t,ye.width,ye.height,0,Dt,vt,ye.data)}}else{X?mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,0,0,Dt,vt,St[at]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,$t,Dt,vt,St[at]);for(let Ct=0;Ct<ft.length;Ct++){const qt=ft[Ct];X?mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,Ct+1,0,0,Dt,vt,qt.image[at]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+at,Ct+1,$t,Dt,vt,qt.image[at])}}}M(D)&&m(n.TEXTURE_CUBE_MAP),st.__version=ct.version,D.onUpdate&&D.onUpdate(D)}F.__version=D.version}function W(F,D,tt,ot,ct,st){const It=r.convert(tt.format,tt.colorSpace),pt=r.convert(tt.type),Pt=y(tt.internalFormat,It,pt,tt.colorSpace),Lt=i.get(D),dt=i.get(tt);if(dt.__renderTarget=D,!Lt.__hasExternalTextures){const St=Math.max(1,D.width>>st),Vt=Math.max(1,D.height>>st);ct===n.TEXTURE_3D||ct===n.TEXTURE_2D_ARRAY?e.texImage3D(ct,st,Pt,St,Vt,D.depth,0,It,pt,null):e.texImage2D(ct,st,Pt,St,Vt,0,It,pt,null)}e.bindFramebuffer(n.FRAMEBUFFER,F),Tt(D)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ot,ct,dt.__webglTexture,0,ee(D)):(ct===n.TEXTURE_2D||ct>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ct<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ot,ct,dt.__webglTexture,st),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Y(F,D,tt){if(n.bindRenderbuffer(n.RENDERBUFFER,F),D.depthBuffer){const ot=D.depthTexture,ct=ot&&ot.isDepthTexture?ot.type:null,st=x(D.stencilBuffer,ct),It=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,pt=ee(D);Tt(D)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,pt,st,D.width,D.height):tt?n.renderbufferStorageMultisample(n.RENDERBUFFER,pt,st,D.width,D.height):n.renderbufferStorage(n.RENDERBUFFER,st,D.width,D.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,It,n.RENDERBUFFER,F)}else{const ot=D.textures;for(let ct=0;ct<ot.length;ct++){const st=ot[ct],It=r.convert(st.format,st.colorSpace),pt=r.convert(st.type),Pt=y(st.internalFormat,It,pt,st.colorSpace),Lt=ee(D);tt&&Tt(D)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Lt,Pt,D.width,D.height):Tt(D)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Lt,Pt,D.width,D.height):n.renderbufferStorage(n.RENDERBUFFER,Pt,D.width,D.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function J(F,D){if(D&&D.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,F),!(D.depthTexture&&D.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const ot=i.get(D.depthTexture);ot.__renderTarget=D,(!ot.__webglTexture||D.depthTexture.image.width!==D.width||D.depthTexture.image.height!==D.height)&&(D.depthTexture.image.width=D.width,D.depthTexture.image.height=D.height,D.depthTexture.needsUpdate=!0),L(D.depthTexture,0);const ct=ot.__webglTexture,st=ee(D);if(D.depthTexture.format===jr)Tt(D)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ct,0,st):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ct,0);else if(D.depthTexture.format===Kr)Tt(D)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ct,0,st):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ct,0);else throw new Error("Unknown depthTexture format")}function lt(F){const D=i.get(F),tt=F.isWebGLCubeRenderTarget===!0;if(D.__boundDepthTexture!==F.depthTexture){const ot=F.depthTexture;if(D.__depthDisposeCallback&&D.__depthDisposeCallback(),ot){const ct=()=>{delete D.__boundDepthTexture,delete D.__depthDisposeCallback,ot.removeEventListener("dispose",ct)};ot.addEventListener("dispose",ct),D.__depthDisposeCallback=ct}D.__boundDepthTexture=ot}if(F.depthTexture&&!D.__autoAllocateDepthBuffer){if(tt)throw new Error("target.depthTexture not supported in Cube render targets");const ot=F.texture.mipmaps;ot&&ot.length>0?J(D.__webglFramebuffer[0],F):J(D.__webglFramebuffer,F)}else if(tt){D.__webglDepthbuffer=[];for(let ot=0;ot<6;ot++)if(e.bindFramebuffer(n.FRAMEBUFFER,D.__webglFramebuffer[ot]),D.__webglDepthbuffer[ot]===void 0)D.__webglDepthbuffer[ot]=n.createRenderbuffer(),Y(D.__webglDepthbuffer[ot],F,!1);else{const ct=F.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,st=D.__webglDepthbuffer[ot];n.bindRenderbuffer(n.RENDERBUFFER,st),n.framebufferRenderbuffer(n.FRAMEBUFFER,ct,n.RENDERBUFFER,st)}}else{const ot=F.texture.mipmaps;if(ot&&ot.length>0?e.bindFramebuffer(n.FRAMEBUFFER,D.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,D.__webglFramebuffer),D.__webglDepthbuffer===void 0)D.__webglDepthbuffer=n.createRenderbuffer(),Y(D.__webglDepthbuffer,F,!1);else{const ct=F.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,st=D.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,st),n.framebufferRenderbuffer(n.FRAMEBUFFER,ct,n.RENDERBUFFER,st)}}e.bindFramebuffer(n.FRAMEBUFFER,null)}function Mt(F,D,tt){const ot=i.get(F);D!==void 0&&W(ot.__webglFramebuffer,F,F.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),tt!==void 0&&lt(F)}function k(F){const D=F.texture,tt=i.get(F),ot=i.get(D);F.addEventListener("dispose",E);const ct=F.textures,st=F.isWebGLCubeRenderTarget===!0,It=ct.length>1;if(It||(ot.__webglTexture===void 0&&(ot.__webglTexture=n.createTexture()),ot.__version=D.version,o.memory.textures++),st){tt.__webglFramebuffer=[];for(let pt=0;pt<6;pt++)if(D.mipmaps&&D.mipmaps.length>0){tt.__webglFramebuffer[pt]=[];for(let Pt=0;Pt<D.mipmaps.length;Pt++)tt.__webglFramebuffer[pt][Pt]=n.createFramebuffer()}else tt.__webglFramebuffer[pt]=n.createFramebuffer()}else{if(D.mipmaps&&D.mipmaps.length>0){tt.__webglFramebuffer=[];for(let pt=0;pt<D.mipmaps.length;pt++)tt.__webglFramebuffer[pt]=n.createFramebuffer()}else tt.__webglFramebuffer=n.createFramebuffer();if(It)for(let pt=0,Pt=ct.length;pt<Pt;pt++){const Lt=i.get(ct[pt]);Lt.__webglTexture===void 0&&(Lt.__webglTexture=n.createTexture(),o.memory.textures++)}if(F.samples>0&&Tt(F)===!1){tt.__webglMultisampledFramebuffer=n.createFramebuffer(),tt.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,tt.__webglMultisampledFramebuffer);for(let pt=0;pt<ct.length;pt++){const Pt=ct[pt];tt.__webglColorRenderbuffer[pt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,tt.__webglColorRenderbuffer[pt]);const Lt=r.convert(Pt.format,Pt.colorSpace),dt=r.convert(Pt.type),St=y(Pt.internalFormat,Lt,dt,Pt.colorSpace,F.isXRRenderTarget===!0),Vt=ee(F);n.renderbufferStorageMultisample(n.RENDERBUFFER,Vt,St,F.width,F.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pt,n.RENDERBUFFER,tt.__webglColorRenderbuffer[pt])}n.bindRenderbuffer(n.RENDERBUFFER,null),F.depthBuffer&&(tt.__webglDepthRenderbuffer=n.createRenderbuffer(),Y(tt.__webglDepthRenderbuffer,F,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(st){e.bindTexture(n.TEXTURE_CUBE_MAP,ot.__webglTexture),Q(n.TEXTURE_CUBE_MAP,D);for(let pt=0;pt<6;pt++)if(D.mipmaps&&D.mipmaps.length>0)for(let Pt=0;Pt<D.mipmaps.length;Pt++)W(tt.__webglFramebuffer[pt][Pt],F,D,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Pt);else W(tt.__webglFramebuffer[pt],F,D,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0);M(D)&&m(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(It){for(let pt=0,Pt=ct.length;pt<Pt;pt++){const Lt=ct[pt],dt=i.get(Lt);let St=n.TEXTURE_2D;(F.isWebGL3DRenderTarget||F.isWebGLArrayRenderTarget)&&(St=F.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(St,dt.__webglTexture),Q(St,Lt),W(tt.__webglFramebuffer,F,Lt,n.COLOR_ATTACHMENT0+pt,St,0),M(Lt)&&m(St)}e.unbindTexture()}else{let pt=n.TEXTURE_2D;if((F.isWebGL3DRenderTarget||F.isWebGLArrayRenderTarget)&&(pt=F.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(pt,ot.__webglTexture),Q(pt,D),D.mipmaps&&D.mipmaps.length>0)for(let Pt=0;Pt<D.mipmaps.length;Pt++)W(tt.__webglFramebuffer[Pt],F,D,n.COLOR_ATTACHMENT0,pt,Pt);else W(tt.__webglFramebuffer,F,D,n.COLOR_ATTACHMENT0,pt,0);M(D)&&m(pt),e.unbindTexture()}F.depthBuffer&&lt(F)}function Ut(F){const D=F.textures;for(let tt=0,ot=D.length;tt<ot;tt++){const ct=D[tt];if(M(ct)){const st=p(F),It=i.get(ct).__webglTexture;e.bindTexture(st,It),m(st),e.unbindTexture()}}}const bt=[],Et=[];function yt(F){if(F.samples>0){if(Tt(F)===!1){const D=F.textures,tt=F.width,ot=F.height;let ct=n.COLOR_BUFFER_BIT;const st=F.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,It=i.get(F),pt=D.length>1;if(pt)for(let Lt=0;Lt<D.length;Lt++)e.bindFramebuffer(n.FRAMEBUFFER,It.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Lt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,It.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Lt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,It.__webglMultisampledFramebuffer);const Pt=F.texture.mipmaps;Pt&&Pt.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,It.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,It.__webglFramebuffer);for(let Lt=0;Lt<D.length;Lt++){if(F.resolveDepthBuffer&&(F.depthBuffer&&(ct|=n.DEPTH_BUFFER_BIT),F.stencilBuffer&&F.resolveStencilBuffer&&(ct|=n.STENCIL_BUFFER_BIT)),pt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,It.__webglColorRenderbuffer[Lt]);const dt=i.get(D[Lt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,dt,0)}n.blitFramebuffer(0,0,tt,ot,0,0,tt,ot,ct,n.NEAREST),l===!0&&(bt.length=0,Et.length=0,bt.push(n.COLOR_ATTACHMENT0+Lt),F.depthBuffer&&F.resolveDepthBuffer===!1&&(bt.push(st),Et.push(st),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Et)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,bt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),pt)for(let Lt=0;Lt<D.length;Lt++){e.bindFramebuffer(n.FRAMEBUFFER,It.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Lt,n.RENDERBUFFER,It.__webglColorRenderbuffer[Lt]);const dt=i.get(D[Lt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,It.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Lt,n.TEXTURE_2D,dt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,It.__webglMultisampledFramebuffer)}else if(F.depthBuffer&&F.resolveDepthBuffer===!1&&l){const D=F.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[D])}}}function ee(F){return Math.min(s.maxSamples,F.samples)}function Tt(F){const D=i.get(F);return F.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&D.__useRenderToTexture!==!1}function Kt(F){const D=o.render.frame;h.get(F)!==D&&(h.set(F,D),F.update())}function qe(F,D){const tt=F.colorSpace,ot=F.format,ct=F.type;return F.isCompressedTexture===!0||F.isVideoTexture===!0||tt!==dr&&tt!==Ui&&(fe.getTransfer(tt)===ge?(ot!==Gn||ct!==ri)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",tt)),D}function Ne(F){return typeof HTMLImageElement<"u"&&F instanceof HTMLImageElement?(c.width=F.naturalWidth||F.width,c.height=F.naturalHeight||F.height):typeof VideoFrame<"u"&&F instanceof VideoFrame?(c.width=F.displayWidth,c.height=F.displayHeight):(c.width=F.width,c.height=F.height),c}this.allocateTextureUnit=C,this.resetTextureUnits=R,this.setTexture2D=L,this.setTexture2DArray=O,this.setTexture3D=H,this.setTextureCube=B,this.rebindTextures=Mt,this.setupRenderTarget=k,this.updateRenderTargetMipmap=Ut,this.updateMultisampleRenderTarget=yt,this.setupDepthRenderbuffer=lt,this.setupFrameBufferTexture=W,this.useMultisampledRTT=Tt}function Cg(n,t){function e(i,s=Ui){let r;const o=fe.getTransfer(s);if(i===ri)return n.UNSIGNED_BYTE;if(i===Zc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Jc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===ad)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===ld)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===rd)return n.BYTE;if(i===od)return n.SHORT;if(i===Yr)return n.UNSIGNED_SHORT;if(i===Kc)return n.INT;if(i===Es)return n.UNSIGNED_INT;if(i===ni)return n.FLOAT;if(i===to)return n.HALF_FLOAT;if(i===cd)return n.ALPHA;if(i===fd)return n.RGB;if(i===Gn)return n.RGBA;if(i===jr)return n.DEPTH_COMPONENT;if(i===Kr)return n.DEPTH_STENCIL;if(i===Qc)return n.RED;if(i===tf)return n.RED_INTEGER;if(i===hd)return n.RG;if(i===ef)return n.RG_INTEGER;if(i===nf)return n.RGBA_INTEGER;if(i===Zo||i===Jo||i===Qo||i===ta)if(o===ge)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Zo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Jo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Qo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ta)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Zo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Jo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Qo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ta)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===nc||i===ic||i===sc||i===rc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===nc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ic)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===sc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===rc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===oc||i===ac||i===lc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===oc||i===ac)return o===ge?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===lc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===cc||i===fc||i===hc||i===dc||i===uc||i===pc||i===mc||i===gc||i===_c||i===vc||i===xc||i===Mc||i===yc||i===Sc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===cc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===fc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===hc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===dc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===uc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===pc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===mc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===gc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===_c)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===vc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===xc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Mc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===yc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Sc)return o===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===bc||i===Ec||i===Tc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===bc)return o===ge?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ec)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Tc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===wc||i===Ac||i===Rc||i===Cc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===wc)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Ac)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Rc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Cc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===$r?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}const Pg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Lg=`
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

}`;class Dg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const i=new Rd(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new Xi({vertexShader:Pg,fragmentShader:Lg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ht(new Je(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ig extends mr{constructor(t,e){super();const i=this;let s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,f=null,d=null,u=null,S=null;const T=typeof XRWebGLBinding<"u",M=new Dg,m={},p=e.getContextAttributes();let y=null,x=null;const g=[],_=[],E=new oe;let w=null;const v=new wn;v.viewport=new Ue;const b=new wn;b.viewport=new Ue;const A=[v,b],R=new tp;let C=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(I){let N=g[I];return N===void 0&&(N=new ul,g[I]=N),N.getTargetRaySpace()},this.getControllerGrip=function(I){let N=g[I];return N===void 0&&(N=new ul,g[I]=N),N.getGripSpace()},this.getHand=function(I){let N=g[I];return N===void 0&&(N=new ul,g[I]=N),N.getHandSpace()};function L(I){const N=_.indexOf(I.inputSource);if(N===-1)return;const W=g[N];W!==void 0&&(W.update(I.inputSource,I.frame,c||o),W.dispatchEvent({type:I.type,data:I.inputSource}))}function O(){s.removeEventListener("select",L),s.removeEventListener("selectstart",L),s.removeEventListener("selectend",L),s.removeEventListener("squeeze",L),s.removeEventListener("squeezestart",L),s.removeEventListener("squeezeend",L),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",H);for(let I=0;I<g.length;I++){const N=_[I];N!==null&&(_[I]=null,g[I].disconnect(N))}C=null,P=null,M.reset();for(const I in m)delete m[I];t.setRenderTarget(y),u=null,d=null,f=null,s=null,x=null,G.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(E.width,E.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(I){r=I,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(I){a=I,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(I){c=I},this.getBaseLayer=function(){return d!==null?d:u},this.getBinding=function(){return f===null&&T&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return S},this.getSession=function(){return s},this.setSession=async function(I){if(s=I,s!==null){if(y=t.getRenderTarget(),s.addEventListener("select",L),s.addEventListener("selectstart",L),s.addEventListener("selectend",L),s.addEventListener("squeeze",L),s.addEventListener("squeezestart",L),s.addEventListener("squeezeend",L),s.addEventListener("end",O),s.addEventListener("inputsourceschange",H),p.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(E),T&&"createProjectionLayer"in XRWebGLBinding.prototype){let W=null,Y=null,J=null;p.depth&&(J=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,W=p.stencil?Kr:jr,Y=p.stencil?$r:Es);const lt={colorFormat:e.RGBA8,depthFormat:J,scaleFactor:r};f=this.getBinding(),d=f.createProjectionLayer(lt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),x=new Ts(d.textureWidth,d.textureHeight,{format:Gn,type:ri,depthTexture:new Ad(d.textureWidth,d.textureHeight,Y,void 0,void 0,void 0,void 0,void 0,void 0,W),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const W={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,e,W),s.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),x=new Ts(u.framebufferWidth,u.framebufferHeight,{format:Gn,type:ri,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),G.setContext(s),G.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return M.getDepthTexture()};function H(I){for(let N=0;N<I.removed.length;N++){const W=I.removed[N],Y=_.indexOf(W);Y>=0&&(_[Y]=null,g[Y].disconnect(W))}for(let N=0;N<I.added.length;N++){const W=I.added[N];let Y=_.indexOf(W);if(Y===-1){for(let lt=0;lt<g.length;lt++)if(lt>=_.length){_.push(W),Y=lt;break}else if(_[lt]===null){_[lt]=W,Y=lt;break}if(Y===-1)break}const J=g[Y];J&&J.connect(W)}}const B=new Z,z=new Z;function V(I,N,W){B.setFromMatrixPosition(N.matrixWorld),z.setFromMatrixPosition(W.matrixWorld);const Y=B.distanceTo(z),J=N.projectionMatrix.elements,lt=W.projectionMatrix.elements,Mt=J[14]/(J[10]-1),k=J[14]/(J[10]+1),Ut=(J[9]+1)/J[5],bt=(J[9]-1)/J[5],Et=(J[8]-1)/J[0],yt=(lt[8]+1)/lt[0],ee=Mt*Et,Tt=Mt*yt,Kt=Y/(-Et+yt),qe=Kt*-Et;if(N.matrixWorld.decompose(I.position,I.quaternion,I.scale),I.translateX(qe),I.translateZ(Kt),I.matrixWorld.compose(I.position,I.quaternion,I.scale),I.matrixWorldInverse.copy(I.matrixWorld).invert(),J[10]===-1)I.projectionMatrix.copy(N.projectionMatrix),I.projectionMatrixInverse.copy(N.projectionMatrixInverse);else{const Ne=Mt+Kt,F=k+Kt,D=ee-qe,tt=Tt+(Y-qe),ot=Ut*k/F*Ne,ct=bt*k/F*Ne;I.projectionMatrix.makePerspective(D,tt,ot,ct,Ne,F),I.projectionMatrixInverse.copy(I.projectionMatrix).invert()}}function q(I,N){N===null?I.matrixWorld.copy(I.matrix):I.matrixWorld.multiplyMatrices(N.matrixWorld,I.matrix),I.matrixWorldInverse.copy(I.matrixWorld).invert()}this.updateCamera=function(I){if(s===null)return;let N=I.near,W=I.far;M.texture!==null&&(M.depthNear>0&&(N=M.depthNear),M.depthFar>0&&(W=M.depthFar)),R.near=b.near=v.near=N,R.far=b.far=v.far=W,(C!==R.near||P!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),C=R.near,P=R.far),R.layers.mask=I.layers.mask|6,v.layers.mask=R.layers.mask&3,b.layers.mask=R.layers.mask&5;const Y=I.parent,J=R.cameras;q(R,Y);for(let lt=0;lt<J.length;lt++)q(J[lt],Y);J.length===2?V(R,v,b):R.projectionMatrix.copy(v.projectionMatrix),Q(I,R,Y)};function Q(I,N,W){W===null?I.matrix.copy(N.matrixWorld):(I.matrix.copy(W.matrixWorld),I.matrix.invert(),I.matrix.multiply(N.matrixWorld)),I.matrix.decompose(I.position,I.quaternion,I.scale),I.updateMatrixWorld(!0),I.projectionMatrix.copy(N.projectionMatrix),I.projectionMatrixInverse.copy(N.projectionMatrixInverse),I.isPerspectiveCamera&&(I.fov=Pc*2*Math.atan(1/I.projectionMatrix.elements[5]),I.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(d===null&&u===null))return l},this.setFoveation=function(I){l=I,d!==null&&(d.fixedFoveation=I),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=I)},this.hasDepthSensing=function(){return M.texture!==null},this.getDepthSensingMesh=function(){return M.getMesh(R)},this.getCameraTexture=function(I){return m[I]};let j=null;function rt(I,N){if(h=N.getViewerPose(c||o),S=N,h!==null){const W=h.views;u!==null&&(t.setRenderTargetFramebuffer(x,u.framebuffer),t.setRenderTarget(x));let Y=!1;W.length!==R.cameras.length&&(R.cameras.length=0,Y=!0);for(let k=0;k<W.length;k++){const Ut=W[k];let bt=null;if(u!==null)bt=u.getViewport(Ut);else{const yt=f.getViewSubImage(d,Ut);bt=yt.viewport,k===0&&(t.setRenderTargetTextures(x,yt.colorTexture,yt.depthStencilTexture),t.setRenderTarget(x))}let Et=A[k];Et===void 0&&(Et=new wn,Et.layers.enable(k),Et.viewport=new Ue,A[k]=Et),Et.matrix.fromArray(Ut.transform.matrix),Et.matrix.decompose(Et.position,Et.quaternion,Et.scale),Et.projectionMatrix.fromArray(Ut.projectionMatrix),Et.projectionMatrixInverse.copy(Et.projectionMatrix).invert(),Et.viewport.set(bt.x,bt.y,bt.width,bt.height),k===0&&(R.matrix.copy(Et.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),Y===!0&&R.cameras.push(Et)}const J=s.enabledFeatures;if(J&&J.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&T){f=i.getBinding();const k=f.getDepthInformation(W[0]);k&&k.isValid&&k.texture&&M.init(k,s.renderState)}if(J&&J.includes("camera-access")&&T){t.state.unbindTexture(),f=i.getBinding();for(let k=0;k<W.length;k++){const Ut=W[k].camera;if(Ut){let bt=m[Ut];bt||(bt=new Rd,m[Ut]=bt);const Et=f.getCameraImage(Ut);bt.sourceTexture=Et}}}}for(let W=0;W<g.length;W++){const Y=_[W],J=g[W];Y!==null&&J!==void 0&&J.update(Y,N,c||o)}j&&j(I,N),N.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:N}),S=null}const G=new Id;G.setAnimationLoop(rt),this.setAnimationLoop=function(I){j=I},this.dispose=function(){}}}const es=new Yn,Ug=new Se;function Ng(n,t){function e(M,m){M.matrixAutoUpdate===!0&&M.updateMatrix(),m.value.copy(M.matrix)}function i(M,m){m.color.getRGB(M.fogColor.value,yd(n)),m.isFog?(M.fogNear.value=m.near,M.fogFar.value=m.far):m.isFogExp2&&(M.fogDensity.value=m.density)}function s(M,m,p,y,x){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(M,m):m.isMeshToonMaterial?(r(M,m),f(M,m)):m.isMeshPhongMaterial?(r(M,m),h(M,m)):m.isMeshStandardMaterial?(r(M,m),d(M,m),m.isMeshPhysicalMaterial&&u(M,m,x)):m.isMeshMatcapMaterial?(r(M,m),S(M,m)):m.isMeshDepthMaterial?r(M,m):m.isMeshDistanceMaterial?(r(M,m),T(M,m)):m.isMeshNormalMaterial?r(M,m):m.isLineBasicMaterial?(o(M,m),m.isLineDashedMaterial&&a(M,m)):m.isPointsMaterial?l(M,m,p,y):m.isSpriteMaterial?c(M,m):m.isShadowMaterial?(M.color.value.copy(m.color),M.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(M,m){M.opacity.value=m.opacity,m.color&&M.diffuse.value.copy(m.color),m.emissive&&M.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(M.map.value=m.map,e(m.map,M.mapTransform)),m.alphaMap&&(M.alphaMap.value=m.alphaMap,e(m.alphaMap,M.alphaMapTransform)),m.bumpMap&&(M.bumpMap.value=m.bumpMap,e(m.bumpMap,M.bumpMapTransform),M.bumpScale.value=m.bumpScale,m.side===Ve&&(M.bumpScale.value*=-1)),m.normalMap&&(M.normalMap.value=m.normalMap,e(m.normalMap,M.normalMapTransform),M.normalScale.value.copy(m.normalScale),m.side===Ve&&M.normalScale.value.negate()),m.displacementMap&&(M.displacementMap.value=m.displacementMap,e(m.displacementMap,M.displacementMapTransform),M.displacementScale.value=m.displacementScale,M.displacementBias.value=m.displacementBias),m.emissiveMap&&(M.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,M.emissiveMapTransform)),m.specularMap&&(M.specularMap.value=m.specularMap,e(m.specularMap,M.specularMapTransform)),m.alphaTest>0&&(M.alphaTest.value=m.alphaTest);const p=t.get(m),y=p.envMap,x=p.envMapRotation;y&&(M.envMap.value=y,es.copy(x),es.x*=-1,es.y*=-1,es.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(es.y*=-1,es.z*=-1),M.envMapRotation.value.setFromMatrix4(Ug.makeRotationFromEuler(es)),M.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,M.reflectivity.value=m.reflectivity,M.ior.value=m.ior,M.refractionRatio.value=m.refractionRatio),m.lightMap&&(M.lightMap.value=m.lightMap,M.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,M.lightMapTransform)),m.aoMap&&(M.aoMap.value=m.aoMap,M.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,M.aoMapTransform))}function o(M,m){M.diffuse.value.copy(m.color),M.opacity.value=m.opacity,m.map&&(M.map.value=m.map,e(m.map,M.mapTransform))}function a(M,m){M.dashSize.value=m.dashSize,M.totalSize.value=m.dashSize+m.gapSize,M.scale.value=m.scale}function l(M,m,p,y){M.diffuse.value.copy(m.color),M.opacity.value=m.opacity,M.size.value=m.size*p,M.scale.value=y*.5,m.map&&(M.map.value=m.map,e(m.map,M.uvTransform)),m.alphaMap&&(M.alphaMap.value=m.alphaMap,e(m.alphaMap,M.alphaMapTransform)),m.alphaTest>0&&(M.alphaTest.value=m.alphaTest)}function c(M,m){M.diffuse.value.copy(m.color),M.opacity.value=m.opacity,M.rotation.value=m.rotation,m.map&&(M.map.value=m.map,e(m.map,M.mapTransform)),m.alphaMap&&(M.alphaMap.value=m.alphaMap,e(m.alphaMap,M.alphaMapTransform)),m.alphaTest>0&&(M.alphaTest.value=m.alphaTest)}function h(M,m){M.specular.value.copy(m.specular),M.shininess.value=Math.max(m.shininess,1e-4)}function f(M,m){m.gradientMap&&(M.gradientMap.value=m.gradientMap)}function d(M,m){M.metalness.value=m.metalness,m.metalnessMap&&(M.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,M.metalnessMapTransform)),M.roughness.value=m.roughness,m.roughnessMap&&(M.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,M.roughnessMapTransform)),m.envMap&&(M.envMapIntensity.value=m.envMapIntensity)}function u(M,m,p){M.ior.value=m.ior,m.sheen>0&&(M.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),M.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(M.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,M.sheenColorMapTransform)),m.sheenRoughnessMap&&(M.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,M.sheenRoughnessMapTransform))),m.clearcoat>0&&(M.clearcoat.value=m.clearcoat,M.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(M.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,M.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(M.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,M.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(M.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,M.clearcoatNormalMapTransform),M.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Ve&&M.clearcoatNormalScale.value.negate())),m.dispersion>0&&(M.dispersion.value=m.dispersion),m.iridescence>0&&(M.iridescence.value=m.iridescence,M.iridescenceIOR.value=m.iridescenceIOR,M.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],M.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(M.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,M.iridescenceMapTransform)),m.iridescenceThicknessMap&&(M.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,M.iridescenceThicknessMapTransform))),m.transmission>0&&(M.transmission.value=m.transmission,M.transmissionSamplerMap.value=p.texture,M.transmissionSamplerSize.value.set(p.width,p.height),m.transmissionMap&&(M.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,M.transmissionMapTransform)),M.thickness.value=m.thickness,m.thicknessMap&&(M.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,M.thicknessMapTransform)),M.attenuationDistance.value=m.attenuationDistance,M.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(M.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(M.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,M.anisotropyMapTransform))),M.specularIntensity.value=m.specularIntensity,M.specularColor.value.copy(m.specularColor),m.specularColorMap&&(M.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,M.specularColorMapTransform)),m.specularIntensityMap&&(M.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,M.specularIntensityMapTransform))}function S(M,m){m.matcap&&(M.matcap.value=m.matcap)}function T(M,m){const p=t.get(m).light;M.referencePosition.value.setFromMatrixPosition(p.matrixWorld),M.nearDistance.value=p.shadow.camera.near,M.farDistance.value=p.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Fg(n,t,e,i){let s={},r={},o=[];const a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(p,y){const x=y.program;i.uniformBlockBinding(p,x)}function c(p,y){let x=s[p.id];x===void 0&&(S(p),x=h(p),s[p.id]=x,p.addEventListener("dispose",M));const g=y.program;i.updateUBOMapping(p,g);const _=t.render.frame;r[p.id]!==_&&(d(p),r[p.id]=_)}function h(p){const y=f();p.__bindingPointIndex=y;const x=n.createBuffer(),g=p.__size,_=p.usage;return n.bindBuffer(n.UNIFORM_BUFFER,x),n.bufferData(n.UNIFORM_BUFFER,g,_),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,y,x),x}function f(){for(let p=0;p<a;p++)if(o.indexOf(p)===-1)return o.push(p),p;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(p){const y=s[p.id],x=p.uniforms,g=p.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let _=0,E=x.length;_<E;_++){const w=Array.isArray(x[_])?x[_]:[x[_]];for(let v=0,b=w.length;v<b;v++){const A=w[v];if(u(A,_,v,g)===!0){const R=A.__offset,C=Array.isArray(A.value)?A.value:[A.value];let P=0;for(let L=0;L<C.length;L++){const O=C[L],H=T(O);typeof O=="number"||typeof O=="boolean"?(A.__data[0]=O,n.bufferSubData(n.UNIFORM_BUFFER,R+P,A.__data)):O.isMatrix3?(A.__data[0]=O.elements[0],A.__data[1]=O.elements[1],A.__data[2]=O.elements[2],A.__data[3]=0,A.__data[4]=O.elements[3],A.__data[5]=O.elements[4],A.__data[6]=O.elements[5],A.__data[7]=0,A.__data[8]=O.elements[6],A.__data[9]=O.elements[7],A.__data[10]=O.elements[8],A.__data[11]=0):(O.toArray(A.__data,P),P+=H.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,R,A.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(p,y,x,g){const _=p.value,E=y+"_"+x;if(g[E]===void 0)return typeof _=="number"||typeof _=="boolean"?g[E]=_:g[E]=_.clone(),!0;{const w=g[E];if(typeof _=="number"||typeof _=="boolean"){if(w!==_)return g[E]=_,!0}else if(w.equals(_)===!1)return w.copy(_),!0}return!1}function S(p){const y=p.uniforms;let x=0;const g=16;for(let E=0,w=y.length;E<w;E++){const v=Array.isArray(y[E])?y[E]:[y[E]];for(let b=0,A=v.length;b<A;b++){const R=v[b],C=Array.isArray(R.value)?R.value:[R.value];for(let P=0,L=C.length;P<L;P++){const O=C[P],H=T(O),B=x%g,z=B%H.boundary,V=B+z;x+=z,V!==0&&g-V<H.storage&&(x+=g-V),R.__data=new Float32Array(H.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=x,x+=H.storage}}}const _=x%g;return _>0&&(x+=g-_),p.__size=x,p.__cache={},this}function T(p){const y={boundary:0,storage:0};return typeof p=="number"||typeof p=="boolean"?(y.boundary=4,y.storage=4):p.isVector2?(y.boundary=8,y.storage=8):p.isVector3||p.isColor?(y.boundary=16,y.storage=12):p.isVector4?(y.boundary=16,y.storage=16):p.isMatrix3?(y.boundary=48,y.storage=48):p.isMatrix4?(y.boundary=64,y.storage=64):p.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",p),y}function M(p){const y=p.target;y.removeEventListener("dispose",M);const x=o.indexOf(y.__bindingPointIndex);o.splice(x,1),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function m(){for(const p in s)n.deleteBuffer(s[p]);o=[],s={},r={}}return{bind:l,update:c,dispose:m}}class Od{constructor(t={}){const{canvas:e=v0(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let u;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");u=i.getContextAttributes().alpha}else u=o;const S=new Uint32Array(4),T=new Int32Array(4);let M=null,m=null;const p=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=zi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const x=this;let g=!1;this._outputColorSpace=yn;let _=0,E=0,w=null,v=-1,b=null;const A=new Ue,R=new Ue;let C=null;const P=new te(0);let L=0,O=e.width,H=e.height,B=1,z=null,V=null;const q=new Ue(0,0,O,H),Q=new Ue(0,0,O,H);let j=!1;const rt=new rf;let G=!1,I=!1;const N=new Se,W=new Z,Y=new Ue,J={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let lt=!1;function Mt(){return w===null?B:1}let k=i;function Ut(U,$){return e.getContext(U,$)}try{const U={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${$c}`),e.addEventListener("webglcontextlost",mt,!1),e.addEventListener("webglcontextrestored",At,!1),e.addEventListener("webglcontextcreationerror",ft,!1),k===null){const $="webgl2";if(k=Ut($,U),k===null)throw Ut($)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(U){throw console.error("THREE.WebGLRenderer: "+U.message),U}let bt,Et,yt,ee,Tt,Kt,qe,Ne,F,D,tt,ot,ct,st,It,pt,Pt,Lt,dt,St,Vt,Dt,vt,$t;function X(){bt=new Ym(k),bt.init(),Dt=new Cg(k,bt),Et=new zm(k,bt,t,Dt),yt=new Ag(k,bt),Et.reversedDepthBuffer&&d&&yt.buffers.depth.setReversed(!0),ee=new Km(k),Tt=new pg,Kt=new Rg(k,bt,yt,Tt,Et,Dt,ee),qe=new Vm(x),Ne=new qm(x),F=new np(k),vt=new Om(k,F),D=new $m(k,F,ee,vt),tt=new Jm(k,D,F,ee),dt=new Zm(k,Et,Kt),pt=new Hm(Tt),ot=new ug(x,qe,Ne,bt,Et,vt,pt),ct=new Ng(x,Tt),st=new gg,It=new Sg(bt),Lt=new km(x,qe,Ne,yt,tt,u,l),Pt=new Tg(x,tt,Et),$t=new Fg(k,ee,Et,yt),St=new Bm(k,bt,ee),Vt=new jm(k,bt,ee),ee.programs=ot.programs,x.capabilities=Et,x.extensions=bt,x.properties=Tt,x.renderLists=st,x.shadowMap=Pt,x.state=yt,x.info=ee}X();const ut=new Ig(x,k);this.xr=ut,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){const U=bt.get("WEBGL_lose_context");U&&U.loseContext()},this.forceContextRestore=function(){const U=bt.get("WEBGL_lose_context");U&&U.restoreContext()},this.getPixelRatio=function(){return B},this.setPixelRatio=function(U){U!==void 0&&(B=U,this.setSize(O,H,!1))},this.getSize=function(U){return U.set(O,H)},this.setSize=function(U,$,et=!0){if(ut.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}O=U,H=$,e.width=Math.floor(U*B),e.height=Math.floor($*B),et===!0&&(e.style.width=U+"px",e.style.height=$+"px"),this.setViewport(0,0,U,$)},this.getDrawingBufferSize=function(U){return U.set(O*B,H*B).floor()},this.setDrawingBufferSize=function(U,$,et){O=U,H=$,B=et,e.width=Math.floor(U*et),e.height=Math.floor($*et),this.setViewport(0,0,U,$)},this.getCurrentViewport=function(U){return U.copy(A)},this.getViewport=function(U){return U.copy(q)},this.setViewport=function(U,$,et,it){U.isVector4?q.set(U.x,U.y,U.z,U.w):q.set(U,$,et,it),yt.viewport(A.copy(q).multiplyScalar(B).round())},this.getScissor=function(U){return U.copy(Q)},this.setScissor=function(U,$,et,it){U.isVector4?Q.set(U.x,U.y,U.z,U.w):Q.set(U,$,et,it),yt.scissor(R.copy(Q).multiplyScalar(B).round())},this.getScissorTest=function(){return j},this.setScissorTest=function(U){yt.setScissorTest(j=U)},this.setOpaqueSort=function(U){z=U},this.setTransparentSort=function(U){V=U},this.getClearColor=function(U){return U.copy(Lt.getClearColor())},this.setClearColor=function(){Lt.setClearColor(...arguments)},this.getClearAlpha=function(){return Lt.getClearAlpha()},this.setClearAlpha=function(){Lt.setClearAlpha(...arguments)},this.clear=function(U=!0,$=!0,et=!0){let it=0;if(U){let K=!1;if(w!==null){const ht=w.texture.format;K=ht===nf||ht===ef||ht===tf}if(K){const ht=w.texture.type,xt=ht===ri||ht===Es||ht===Yr||ht===$r||ht===Zc||ht===Jc,Rt=Lt.getClearColor(),wt=Lt.getClearAlpha(),zt=Rt.r,Gt=Rt.g,Ft=Rt.b;xt?(S[0]=zt,S[1]=Gt,S[2]=Ft,S[3]=wt,k.clearBufferuiv(k.COLOR,0,S)):(T[0]=zt,T[1]=Gt,T[2]=Ft,T[3]=wt,k.clearBufferiv(k.COLOR,0,T))}else it|=k.COLOR_BUFFER_BIT}$&&(it|=k.DEPTH_BUFFER_BIT),et&&(it|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(it)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",mt,!1),e.removeEventListener("webglcontextrestored",At,!1),e.removeEventListener("webglcontextcreationerror",ft,!1),Lt.dispose(),st.dispose(),It.dispose(),Tt.dispose(),qe.dispose(),Ne.dispose(),tt.dispose(),vt.dispose(),$t.dispose(),ot.dispose(),ut.dispose(),ut.removeEventListener("sessionstart",jn),ut.removeEventListener("sessionend",xf),$i.stop()};function mt(U){U.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),g=!0}function At(){console.log("THREE.WebGLRenderer: Context Restored."),g=!1;const U=ee.autoReset,$=Pt.enabled,et=Pt.autoUpdate,it=Pt.needsUpdate,K=Pt.type;X(),ee.autoReset=U,Pt.enabled=$,Pt.autoUpdate=et,Pt.needsUpdate=it,Pt.type=K}function ft(U){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",U.statusMessage)}function at(U){const $=U.target;$.removeEventListener("dispose",at),Ct($)}function Ct(U){qt(U),Tt.remove(U)}function qt(U){const $=Tt.get(U).programs;$!==void 0&&($.forEach(function(et){ot.releaseProgram(et)}),U.isShaderMaterial&&ot.releaseShaderCache(U))}this.renderBufferDirect=function(U,$,et,it,K,ht){$===null&&($=J);const xt=K.isMesh&&K.matrixWorld.determinant()<0,Rt=_u(U,$,et,it,K);yt.setMaterial(it,xt);let wt=et.index,zt=1;if(it.wireframe===!0){if(wt=D.getWireframeAttribute(et),wt===void 0)return;zt=2}const Gt=et.drawRange,Ft=et.attributes.position;let ne=Gt.start*zt,me=(Gt.start+Gt.count)*zt;ht!==null&&(ne=Math.max(ne,ht.start*zt),me=Math.min(me,(ht.start+ht.count)*zt)),wt!==null?(ne=Math.max(ne,0),me=Math.min(me,wt.count)):Ft!=null&&(ne=Math.max(ne,0),me=Math.min(me,Ft.count));const De=me-ne;if(De<0||De===1/0)return;vt.setup(K,it,Rt,et,wt);let be,ve=St;if(wt!==null&&(be=F.get(wt),ve=Vt,ve.setIndex(be)),K.isMesh)it.wireframe===!0?(yt.setLineWidth(it.wireframeLinewidth*Mt()),ve.setMode(k.LINES)):ve.setMode(k.TRIANGLES);else if(K.isLine){let Ot=it.linewidth;Ot===void 0&&(Ot=1),yt.setLineWidth(Ot*Mt()),K.isLineSegments?ve.setMode(k.LINES):K.isLineLoop?ve.setMode(k.LINE_LOOP):ve.setMode(k.LINE_STRIP)}else K.isPoints?ve.setMode(k.POINTS):K.isSprite&&ve.setMode(k.TRIANGLES);if(K.isBatchedMesh)if(K._multiDrawInstances!==null)Zr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ve.renderMultiDrawInstances(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount,K._multiDrawInstances);else if(bt.get("WEBGL_multi_draw"))ve.renderMultiDraw(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount);else{const Ot=K._multiDrawStarts,Re=K._multiDrawCounts,le=K._multiDrawCount,Sn=wt?F.get(wt).bytesPerElement:1,Rs=Tt.get(it).currentProgram.getUniforms();for(let bn=0;bn<le;bn++)Rs.setValue(k,"_gl_DrawID",bn),ve.render(Ot[bn]/Sn,Re[bn])}else if(K.isInstancedMesh)ve.renderInstances(ne,De,K.count);else if(et.isInstancedBufferGeometry){const Ot=et._maxInstanceCount!==void 0?et._maxInstanceCount:1/0,Re=Math.min(et.instanceCount,Ot);ve.renderInstances(ne,De,Re)}else ve.render(ne,De)};function ye(U,$,et){U.transparent===!0&&U.side===Ke&&U.forceSinglePass===!1?(U.side=Ve,U.needsUpdate=!0,ro(U,$,et),U.side=Gi,U.needsUpdate=!0,ro(U,$,et),U.side=Ke):ro(U,$,et)}this.compile=function(U,$,et=null){et===null&&(et=U),m=It.get(et),m.init($),y.push(m),et.traverseVisible(function(K){K.isLight&&K.layers.test($.layers)&&(m.pushLight(K),K.castShadow&&m.pushShadow(K))}),U!==et&&U.traverseVisible(function(K){K.isLight&&K.layers.test($.layers)&&(m.pushLight(K),K.castShadow&&m.pushShadow(K))}),m.setupLights();const it=new Set;return U.traverse(function(K){if(!(K.isMesh||K.isPoints||K.isLine||K.isSprite))return;const ht=K.material;if(ht)if(Array.isArray(ht))for(let xt=0;xt<ht.length;xt++){const Rt=ht[xt];ye(Rt,et,K),it.add(Rt)}else ye(ht,et,K),it.add(ht)}),m=y.pop(),it},this.compileAsync=function(U,$,et=null){const it=this.compile(U,$,et);return new Promise(K=>{function ht(){if(it.forEach(function(xt){Tt.get(xt).currentProgram.isReady()&&it.delete(xt)}),it.size===0){K(U);return}setTimeout(ht,10)}bt.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let de=null;function oi(U){de&&de(U)}function jn(){$i.stop()}function xf(){$i.start()}const $i=new Id;$i.setAnimationLoop(oi),typeof self<"u"&&$i.setContext(self),this.setAnimationLoop=function(U){de=U,ut.setAnimationLoop(U),U===null?$i.stop():$i.start()},ut.addEventListener("sessionstart",jn),ut.addEventListener("sessionend",xf),this.render=function(U,$){if($!==void 0&&$.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(g===!0)return;if(U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),$.parent===null&&$.matrixWorldAutoUpdate===!0&&$.updateMatrixWorld(),ut.enabled===!0&&ut.isPresenting===!0&&(ut.cameraAutoUpdate===!0&&ut.updateCamera($),$=ut.getCamera()),U.isScene===!0&&U.onBeforeRender(x,U,$,w),m=It.get(U,y.length),m.init($),y.push(m),N.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),rt.setFromProjectionMatrix(N,ii,$.reversedDepth),I=this.localClippingEnabled,G=pt.init(this.clippingPlanes,I),M=st.get(U,p.length),M.init(),p.push(M),ut.enabled===!0&&ut.isPresenting===!0){const ht=x.xr.getDepthSensingMesh();ht!==null&&za(ht,$,-1/0,x.sortObjects)}za(U,$,0,x.sortObjects),M.finish(),x.sortObjects===!0&&M.sort(z,V),lt=ut.enabled===!1||ut.isPresenting===!1||ut.hasDepthSensing()===!1,lt&&Lt.addToRenderList(M,U),this.info.render.frame++,G===!0&&pt.beginShadows();const et=m.state.shadowsArray;Pt.render(et,U,$),G===!0&&pt.endShadows(),this.info.autoReset===!0&&this.info.reset();const it=M.opaque,K=M.transmissive;if(m.setupLights(),$.isArrayCamera){const ht=$.cameras;if(K.length>0)for(let xt=0,Rt=ht.length;xt<Rt;xt++){const wt=ht[xt];yf(it,K,U,wt)}lt&&Lt.render(U);for(let xt=0,Rt=ht.length;xt<Rt;xt++){const wt=ht[xt];Mf(M,U,wt,wt.viewport)}}else K.length>0&&yf(it,K,U,$),lt&&Lt.render(U),Mf(M,U,$);w!==null&&E===0&&(Kt.updateMultisampleRenderTarget(w),Kt.updateRenderTargetMipmap(w)),U.isScene===!0&&U.onAfterRender(x,U,$),vt.resetDefaultState(),v=-1,b=null,y.pop(),y.length>0?(m=y[y.length-1],G===!0&&pt.setGlobalState(x.clippingPlanes,m.state.camera)):m=null,p.pop(),p.length>0?M=p[p.length-1]:M=null};function za(U,$,et,it){if(U.visible===!1)return;if(U.layers.test($.layers)){if(U.isGroup)et=U.renderOrder;else if(U.isLOD)U.autoUpdate===!0&&U.update($);else if(U.isLight)m.pushLight(U),U.castShadow&&m.pushShadow(U);else if(U.isSprite){if(!U.frustumCulled||rt.intersectsSprite(U)){it&&Y.setFromMatrixPosition(U.matrixWorld).applyMatrix4(N);const xt=tt.update(U),Rt=U.material;Rt.visible&&M.push(U,xt,Rt,et,Y.z,null)}}else if((U.isMesh||U.isLine||U.isPoints)&&(!U.frustumCulled||rt.intersectsObject(U))){const xt=tt.update(U),Rt=U.material;if(it&&(U.boundingSphere!==void 0?(U.boundingSphere===null&&U.computeBoundingSphere(),Y.copy(U.boundingSphere.center)):(xt.boundingSphere===null&&xt.computeBoundingSphere(),Y.copy(xt.boundingSphere.center)),Y.applyMatrix4(U.matrixWorld).applyMatrix4(N)),Array.isArray(Rt)){const wt=xt.groups;for(let zt=0,Gt=wt.length;zt<Gt;zt++){const Ft=wt[zt],ne=Rt[Ft.materialIndex];ne&&ne.visible&&M.push(U,xt,ne,et,Y.z,Ft)}}else Rt.visible&&M.push(U,xt,Rt,et,Y.z,null)}}const ht=U.children;for(let xt=0,Rt=ht.length;xt<Rt;xt++)za(ht[xt],$,et,it)}function Mf(U,$,et,it){const K=U.opaque,ht=U.transmissive,xt=U.transparent;m.setupLightsView(et),G===!0&&pt.setGlobalState(x.clippingPlanes,et),it&&yt.viewport(A.copy(it)),K.length>0&&so(K,$,et),ht.length>0&&so(ht,$,et),xt.length>0&&so(xt,$,et),yt.buffers.depth.setTest(!0),yt.buffers.depth.setMask(!0),yt.buffers.color.setMask(!0),yt.setPolygonOffset(!1)}function yf(U,$,et,it){if((et.isScene===!0?et.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[it.id]===void 0&&(m.state.transmissionRenderTarget[it.id]=new Ts(1,1,{generateMipmaps:!0,type:bt.has("EXT_color_buffer_half_float")||bt.has("EXT_color_buffer_float")?to:ri,minFilter:us,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:fe.workingColorSpace}));const ht=m.state.transmissionRenderTarget[it.id],xt=it.viewport||A;ht.setSize(xt.z*x.transmissionResolutionScale,xt.w*x.transmissionResolutionScale);const Rt=x.getRenderTarget(),wt=x.getActiveCubeFace(),zt=x.getActiveMipmapLevel();x.setRenderTarget(ht),x.getClearColor(P),L=x.getClearAlpha(),L<1&&x.setClearColor(16777215,.5),x.clear(),lt&&Lt.render(et);const Gt=x.toneMapping;x.toneMapping=zi;const Ft=it.viewport;if(it.viewport!==void 0&&(it.viewport=void 0),m.setupLightsView(it),G===!0&&pt.setGlobalState(x.clippingPlanes,it),so(U,et,it),Kt.updateMultisampleRenderTarget(ht),Kt.updateRenderTargetMipmap(ht),bt.has("WEBGL_multisampled_render_to_texture")===!1){let ne=!1;for(let me=0,De=$.length;me<De;me++){const be=$[me],ve=be.object,Ot=be.geometry,Re=be.material,le=be.group;if(Re.side===Ke&&ve.layers.test(it.layers)){const Sn=Re.side;Re.side=Ve,Re.needsUpdate=!0,Sf(ve,et,it,Ot,Re,le),Re.side=Sn,Re.needsUpdate=!0,ne=!0}}ne===!0&&(Kt.updateMultisampleRenderTarget(ht),Kt.updateRenderTargetMipmap(ht))}x.setRenderTarget(Rt,wt,zt),x.setClearColor(P,L),Ft!==void 0&&(it.viewport=Ft),x.toneMapping=Gt}function so(U,$,et){const it=$.isScene===!0?$.overrideMaterial:null;for(let K=0,ht=U.length;K<ht;K++){const xt=U[K],Rt=xt.object,wt=xt.geometry,zt=xt.group;let Gt=xt.material;Gt.allowOverride===!0&&it!==null&&(Gt=it),Rt.layers.test(et.layers)&&Sf(Rt,$,et,wt,Gt,zt)}}function Sf(U,$,et,it,K,ht){U.onBeforeRender(x,$,et,it,K,ht),U.modelViewMatrix.multiplyMatrices(et.matrixWorldInverse,U.matrixWorld),U.normalMatrix.getNormalMatrix(U.modelViewMatrix),K.onBeforeRender(x,$,et,it,U,ht),K.transparent===!0&&K.side===Ke&&K.forceSinglePass===!1?(K.side=Ve,K.needsUpdate=!0,x.renderBufferDirect(et,$,it,K,U,ht),K.side=Gi,K.needsUpdate=!0,x.renderBufferDirect(et,$,it,K,U,ht),K.side=Ke):x.renderBufferDirect(et,$,it,K,U,ht),U.onAfterRender(x,$,et,it,K,ht)}function ro(U,$,et){$.isScene!==!0&&($=J);const it=Tt.get(U),K=m.state.lights,ht=m.state.shadowsArray,xt=K.state.version,Rt=ot.getParameters(U,K.state,ht,$,et),wt=ot.getProgramCacheKey(Rt);let zt=it.programs;it.environment=U.isMeshStandardMaterial?$.environment:null,it.fog=$.fog,it.envMap=(U.isMeshStandardMaterial?Ne:qe).get(U.envMap||it.environment),it.envMapRotation=it.environment!==null&&U.envMap===null?$.environmentRotation:U.envMapRotation,zt===void 0&&(U.addEventListener("dispose",at),zt=new Map,it.programs=zt);let Gt=zt.get(wt);if(Gt!==void 0){if(it.currentProgram===Gt&&it.lightsStateVersion===xt)return Ef(U,Rt),Gt}else Rt.uniforms=ot.getUniforms(U),U.onBeforeCompile(Rt,x),Gt=ot.acquireProgram(Rt,wt),zt.set(wt,Gt),it.uniforms=Rt.uniforms;const Ft=it.uniforms;return(!U.isShaderMaterial&&!U.isRawShaderMaterial||U.clipping===!0)&&(Ft.clippingPlanes=pt.uniform),Ef(U,Rt),it.needsLights=xu(U),it.lightsStateVersion=xt,it.needsLights&&(Ft.ambientLightColor.value=K.state.ambient,Ft.lightProbe.value=K.state.probe,Ft.directionalLights.value=K.state.directional,Ft.directionalLightShadows.value=K.state.directionalShadow,Ft.spotLights.value=K.state.spot,Ft.spotLightShadows.value=K.state.spotShadow,Ft.rectAreaLights.value=K.state.rectArea,Ft.ltc_1.value=K.state.rectAreaLTC1,Ft.ltc_2.value=K.state.rectAreaLTC2,Ft.pointLights.value=K.state.point,Ft.pointLightShadows.value=K.state.pointShadow,Ft.hemisphereLights.value=K.state.hemi,Ft.directionalShadowMap.value=K.state.directionalShadowMap,Ft.directionalShadowMatrix.value=K.state.directionalShadowMatrix,Ft.spotShadowMap.value=K.state.spotShadowMap,Ft.spotLightMatrix.value=K.state.spotLightMatrix,Ft.spotLightMap.value=K.state.spotLightMap,Ft.pointShadowMap.value=K.state.pointShadowMap,Ft.pointShadowMatrix.value=K.state.pointShadowMatrix),it.currentProgram=Gt,it.uniformsList=null,Gt}function bf(U){if(U.uniformsList===null){const $=U.currentProgram.getUniforms();U.uniformsList=na.seqWithValue($.seq,U.uniforms)}return U.uniformsList}function Ef(U,$){const et=Tt.get(U);et.outputColorSpace=$.outputColorSpace,et.batching=$.batching,et.batchingColor=$.batchingColor,et.instancing=$.instancing,et.instancingColor=$.instancingColor,et.instancingMorph=$.instancingMorph,et.skinning=$.skinning,et.morphTargets=$.morphTargets,et.morphNormals=$.morphNormals,et.morphColors=$.morphColors,et.morphTargetsCount=$.morphTargetsCount,et.numClippingPlanes=$.numClippingPlanes,et.numIntersection=$.numClipIntersection,et.vertexAlphas=$.vertexAlphas,et.vertexTangents=$.vertexTangents,et.toneMapping=$.toneMapping}function _u(U,$,et,it,K){$.isScene!==!0&&($=J),Kt.resetTextureUnits();const ht=$.fog,xt=it.isMeshStandardMaterial?$.environment:null,Rt=w===null?x.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:dr,wt=(it.isMeshStandardMaterial?Ne:qe).get(it.envMap||xt),zt=it.vertexColors===!0&&!!et.attributes.color&&et.attributes.color.itemSize===4,Gt=!!et.attributes.tangent&&(!!it.normalMap||it.anisotropy>0),Ft=!!et.morphAttributes.position,ne=!!et.morphAttributes.normal,me=!!et.morphAttributes.color;let De=zi;it.toneMapped&&(w===null||w.isXRRenderTarget===!0)&&(De=x.toneMapping);const be=et.morphAttributes.position||et.morphAttributes.normal||et.morphAttributes.color,ve=be!==void 0?be.length:0,Ot=Tt.get(it),Re=m.state.lights;if(G===!0&&(I===!0||U!==b)){const ln=U===b&&it.id===v;pt.setState(it,U,ln)}let le=!1;it.version===Ot.__version?(Ot.needsLights&&Ot.lightsStateVersion!==Re.state.version||Ot.outputColorSpace!==Rt||K.isBatchedMesh&&Ot.batching===!1||!K.isBatchedMesh&&Ot.batching===!0||K.isBatchedMesh&&Ot.batchingColor===!0&&K.colorTexture===null||K.isBatchedMesh&&Ot.batchingColor===!1&&K.colorTexture!==null||K.isInstancedMesh&&Ot.instancing===!1||!K.isInstancedMesh&&Ot.instancing===!0||K.isSkinnedMesh&&Ot.skinning===!1||!K.isSkinnedMesh&&Ot.skinning===!0||K.isInstancedMesh&&Ot.instancingColor===!0&&K.instanceColor===null||K.isInstancedMesh&&Ot.instancingColor===!1&&K.instanceColor!==null||K.isInstancedMesh&&Ot.instancingMorph===!0&&K.morphTexture===null||K.isInstancedMesh&&Ot.instancingMorph===!1&&K.morphTexture!==null||Ot.envMap!==wt||it.fog===!0&&Ot.fog!==ht||Ot.numClippingPlanes!==void 0&&(Ot.numClippingPlanes!==pt.numPlanes||Ot.numIntersection!==pt.numIntersection)||Ot.vertexAlphas!==zt||Ot.vertexTangents!==Gt||Ot.morphTargets!==Ft||Ot.morphNormals!==ne||Ot.morphColors!==me||Ot.toneMapping!==De||Ot.morphTargetsCount!==ve)&&(le=!0):(le=!0,Ot.__version=it.version);let Sn=Ot.currentProgram;le===!0&&(Sn=ro(it,$,K));let Rs=!1,bn=!1,yr=!1;const Ce=Sn.getUniforms(),Rn=Ot.uniforms;if(yt.useProgram(Sn.program)&&(Rs=!0,bn=!0,yr=!0),it.id!==v&&(v=it.id,bn=!0),Rs||b!==U){yt.buffers.depth.getReversed()&&U.reversedDepth!==!0&&(U._reversedDepth=!0,U.updateProjectionMatrix()),Ce.setValue(k,"projectionMatrix",U.projectionMatrix),Ce.setValue(k,"viewMatrix",U.matrixWorldInverse);const mn=Ce.map.cameraPosition;mn!==void 0&&mn.setValue(k,W.setFromMatrixPosition(U.matrixWorld)),Et.logarithmicDepthBuffer&&Ce.setValue(k,"logDepthBufFC",2/(Math.log(U.far+1)/Math.LN2)),(it.isMeshPhongMaterial||it.isMeshToonMaterial||it.isMeshLambertMaterial||it.isMeshBasicMaterial||it.isMeshStandardMaterial||it.isShaderMaterial)&&Ce.setValue(k,"isOrthographic",U.isOrthographicCamera===!0),b!==U&&(b=U,bn=!0,yr=!0)}if(K.isSkinnedMesh){Ce.setOptional(k,K,"bindMatrix"),Ce.setOptional(k,K,"bindMatrixInverse");const ln=K.skeleton;ln&&(ln.boneTexture===null&&ln.computeBoneTexture(),Ce.setValue(k,"boneTexture",ln.boneTexture,Kt))}K.isBatchedMesh&&(Ce.setOptional(k,K,"batchingTexture"),Ce.setValue(k,"batchingTexture",K._matricesTexture,Kt),Ce.setOptional(k,K,"batchingIdTexture"),Ce.setValue(k,"batchingIdTexture",K._indirectTexture,Kt),Ce.setOptional(k,K,"batchingColorTexture"),K._colorsTexture!==null&&Ce.setValue(k,"batchingColorTexture",K._colorsTexture,Kt));const Cn=et.morphAttributes;if((Cn.position!==void 0||Cn.normal!==void 0||Cn.color!==void 0)&&dt.update(K,et,Sn),(bn||Ot.receiveShadow!==K.receiveShadow)&&(Ot.receiveShadow=K.receiveShadow,Ce.setValue(k,"receiveShadow",K.receiveShadow)),it.isMeshGouraudMaterial&&it.envMap!==null&&(Rn.envMap.value=wt,Rn.flipEnvMap.value=wt.isCubeTexture&&wt.isRenderTargetTexture===!1?-1:1),it.isMeshStandardMaterial&&it.envMap===null&&$.environment!==null&&(Rn.envMapIntensity.value=$.environmentIntensity),bn&&(Ce.setValue(k,"toneMappingExposure",x.toneMappingExposure),Ot.needsLights&&vu(Rn,yr),ht&&it.fog===!0&&ct.refreshFogUniforms(Rn,ht),ct.refreshMaterialUniforms(Rn,it,B,H,m.state.transmissionRenderTarget[U.id]),na.upload(k,bf(Ot),Rn,Kt)),it.isShaderMaterial&&it.uniformsNeedUpdate===!0&&(na.upload(k,bf(Ot),Rn,Kt),it.uniformsNeedUpdate=!1),it.isSpriteMaterial&&Ce.setValue(k,"center",K.center),Ce.setValue(k,"modelViewMatrix",K.modelViewMatrix),Ce.setValue(k,"normalMatrix",K.normalMatrix),Ce.setValue(k,"modelMatrix",K.matrixWorld),it.isShaderMaterial||it.isRawShaderMaterial){const ln=it.uniformsGroups;for(let mn=0,Ha=ln.length;mn<Ha;mn++){const ji=ln[mn];$t.update(ji,Sn),$t.bind(ji,Sn)}}return Sn}function vu(U,$){U.ambientLightColor.needsUpdate=$,U.lightProbe.needsUpdate=$,U.directionalLights.needsUpdate=$,U.directionalLightShadows.needsUpdate=$,U.pointLights.needsUpdate=$,U.pointLightShadows.needsUpdate=$,U.spotLights.needsUpdate=$,U.spotLightShadows.needsUpdate=$,U.rectAreaLights.needsUpdate=$,U.hemisphereLights.needsUpdate=$}function xu(U){return U.isMeshLambertMaterial||U.isMeshToonMaterial||U.isMeshPhongMaterial||U.isMeshStandardMaterial||U.isShadowMaterial||U.isShaderMaterial&&U.lights===!0}this.getActiveCubeFace=function(){return _},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(U,$,et){const it=Tt.get(U);it.__autoAllocateDepthBuffer=U.resolveDepthBuffer===!1,it.__autoAllocateDepthBuffer===!1&&(it.__useRenderToTexture=!1),Tt.get(U.texture).__webglTexture=$,Tt.get(U.depthTexture).__webglTexture=it.__autoAllocateDepthBuffer?void 0:et,it.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(U,$){const et=Tt.get(U);et.__webglFramebuffer=$,et.__useDefaultFramebuffer=$===void 0};const Mu=k.createFramebuffer();this.setRenderTarget=function(U,$=0,et=0){w=U,_=$,E=et;let it=!0,K=null,ht=!1,xt=!1;if(U){const wt=Tt.get(U);if(wt.__useDefaultFramebuffer!==void 0)yt.bindFramebuffer(k.FRAMEBUFFER,null),it=!1;else if(wt.__webglFramebuffer===void 0)Kt.setupRenderTarget(U);else if(wt.__hasExternalTextures)Kt.rebindTextures(U,Tt.get(U.texture).__webglTexture,Tt.get(U.depthTexture).__webglTexture);else if(U.depthBuffer){const Ft=U.depthTexture;if(wt.__boundDepthTexture!==Ft){if(Ft!==null&&Tt.has(Ft)&&(U.width!==Ft.image.width||U.height!==Ft.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Kt.setupDepthRenderbuffer(U)}}const zt=U.texture;(zt.isData3DTexture||zt.isDataArrayTexture||zt.isCompressedArrayTexture)&&(xt=!0);const Gt=Tt.get(U).__webglFramebuffer;U.isWebGLCubeRenderTarget?(Array.isArray(Gt[$])?K=Gt[$][et]:K=Gt[$],ht=!0):U.samples>0&&Kt.useMultisampledRTT(U)===!1?K=Tt.get(U).__webglMultisampledFramebuffer:Array.isArray(Gt)?K=Gt[et]:K=Gt,A.copy(U.viewport),R.copy(U.scissor),C=U.scissorTest}else A.copy(q).multiplyScalar(B).floor(),R.copy(Q).multiplyScalar(B).floor(),C=j;if(et!==0&&(K=Mu),yt.bindFramebuffer(k.FRAMEBUFFER,K)&&it&&yt.drawBuffers(U,K),yt.viewport(A),yt.scissor(R),yt.setScissorTest(C),ht){const wt=Tt.get(U.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+$,wt.__webglTexture,et)}else if(xt){const wt=$;for(let zt=0;zt<U.textures.length;zt++){const Gt=Tt.get(U.textures[zt]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+zt,Gt.__webglTexture,et,wt)}}else if(U!==null&&et!==0){const wt=Tt.get(U.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,wt.__webglTexture,et)}v=-1},this.readRenderTargetPixels=function(U,$,et,it,K,ht,xt,Rt=0){if(!(U&&U.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let wt=Tt.get(U).__webglFramebuffer;if(U.isWebGLCubeRenderTarget&&xt!==void 0&&(wt=wt[xt]),wt){yt.bindFramebuffer(k.FRAMEBUFFER,wt);try{const zt=U.textures[Rt],Gt=zt.format,Ft=zt.type;if(!Et.textureFormatReadable(Gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Et.textureTypeReadable(Ft)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}$>=0&&$<=U.width-it&&et>=0&&et<=U.height-K&&(U.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+Rt),k.readPixels($,et,it,K,Dt.convert(Gt),Dt.convert(Ft),ht))}finally{const zt=w!==null?Tt.get(w).__webglFramebuffer:null;yt.bindFramebuffer(k.FRAMEBUFFER,zt)}}},this.readRenderTargetPixelsAsync=async function(U,$,et,it,K,ht,xt,Rt=0){if(!(U&&U.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let wt=Tt.get(U).__webglFramebuffer;if(U.isWebGLCubeRenderTarget&&xt!==void 0&&(wt=wt[xt]),wt)if($>=0&&$<=U.width-it&&et>=0&&et<=U.height-K){yt.bindFramebuffer(k.FRAMEBUFFER,wt);const zt=U.textures[Rt],Gt=zt.format,Ft=zt.type;if(!Et.textureFormatReadable(Gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Et.textureTypeReadable(Ft))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const ne=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,ne),k.bufferData(k.PIXEL_PACK_BUFFER,ht.byteLength,k.STREAM_READ),U.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+Rt),k.readPixels($,et,it,K,Dt.convert(Gt),Dt.convert(Ft),0);const me=w!==null?Tt.get(w).__webglFramebuffer:null;yt.bindFramebuffer(k.FRAMEBUFFER,me);const De=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await x0(k,De,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,ne),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,ht),k.deleteBuffer(ne),k.deleteSync(De),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(U,$=null,et=0){const it=Math.pow(2,-et),K=Math.floor(U.image.width*it),ht=Math.floor(U.image.height*it),xt=$!==null?$.x:0,Rt=$!==null?$.y:0;Kt.setTexture2D(U,0),k.copyTexSubImage2D(k.TEXTURE_2D,et,0,0,xt,Rt,K,ht),yt.unbindTexture()};const yu=k.createFramebuffer(),Su=k.createFramebuffer();this.copyTextureToTexture=function(U,$,et=null,it=null,K=0,ht=null){ht===null&&(K!==0?(Zr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ht=K,K=0):ht=0);let xt,Rt,wt,zt,Gt,Ft,ne,me,De;const be=U.isCompressedTexture?U.mipmaps[ht]:U.image;if(et!==null)xt=et.max.x-et.min.x,Rt=et.max.y-et.min.y,wt=et.isBox3?et.max.z-et.min.z:1,zt=et.min.x,Gt=et.min.y,Ft=et.isBox3?et.min.z:0;else{const Cn=Math.pow(2,-K);xt=Math.floor(be.width*Cn),Rt=Math.floor(be.height*Cn),U.isDataArrayTexture?wt=be.depth:U.isData3DTexture?wt=Math.floor(be.depth*Cn):wt=1,zt=0,Gt=0,Ft=0}it!==null?(ne=it.x,me=it.y,De=it.z):(ne=0,me=0,De=0);const ve=Dt.convert($.format),Ot=Dt.convert($.type);let Re;$.isData3DTexture?(Kt.setTexture3D($,0),Re=k.TEXTURE_3D):$.isDataArrayTexture||$.isCompressedArrayTexture?(Kt.setTexture2DArray($,0),Re=k.TEXTURE_2D_ARRAY):(Kt.setTexture2D($,0),Re=k.TEXTURE_2D),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,$.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,$.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,$.unpackAlignment);const le=k.getParameter(k.UNPACK_ROW_LENGTH),Sn=k.getParameter(k.UNPACK_IMAGE_HEIGHT),Rs=k.getParameter(k.UNPACK_SKIP_PIXELS),bn=k.getParameter(k.UNPACK_SKIP_ROWS),yr=k.getParameter(k.UNPACK_SKIP_IMAGES);k.pixelStorei(k.UNPACK_ROW_LENGTH,be.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,be.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,zt),k.pixelStorei(k.UNPACK_SKIP_ROWS,Gt),k.pixelStorei(k.UNPACK_SKIP_IMAGES,Ft);const Ce=U.isDataArrayTexture||U.isData3DTexture,Rn=$.isDataArrayTexture||$.isData3DTexture;if(U.isDepthTexture){const Cn=Tt.get(U),ln=Tt.get($),mn=Tt.get(Cn.__renderTarget),Ha=Tt.get(ln.__renderTarget);yt.bindFramebuffer(k.READ_FRAMEBUFFER,mn.__webglFramebuffer),yt.bindFramebuffer(k.DRAW_FRAMEBUFFER,Ha.__webglFramebuffer);for(let ji=0;ji<wt;ji++)Ce&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Tt.get(U).__webglTexture,K,Ft+ji),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Tt.get($).__webglTexture,ht,De+ji)),k.blitFramebuffer(zt,Gt,xt,Rt,ne,me,xt,Rt,k.DEPTH_BUFFER_BIT,k.NEAREST);yt.bindFramebuffer(k.READ_FRAMEBUFFER,null),yt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(K!==0||U.isRenderTargetTexture||Tt.has(U)){const Cn=Tt.get(U),ln=Tt.get($);yt.bindFramebuffer(k.READ_FRAMEBUFFER,yu),yt.bindFramebuffer(k.DRAW_FRAMEBUFFER,Su);for(let mn=0;mn<wt;mn++)Ce?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Cn.__webglTexture,K,Ft+mn):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Cn.__webglTexture,K),Rn?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,ln.__webglTexture,ht,De+mn):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,ln.__webglTexture,ht),K!==0?k.blitFramebuffer(zt,Gt,xt,Rt,ne,me,xt,Rt,k.COLOR_BUFFER_BIT,k.NEAREST):Rn?k.copyTexSubImage3D(Re,ht,ne,me,De+mn,zt,Gt,xt,Rt):k.copyTexSubImage2D(Re,ht,ne,me,zt,Gt,xt,Rt);yt.bindFramebuffer(k.READ_FRAMEBUFFER,null),yt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Rn?U.isDataTexture||U.isData3DTexture?k.texSubImage3D(Re,ht,ne,me,De,xt,Rt,wt,ve,Ot,be.data):$.isCompressedArrayTexture?k.compressedTexSubImage3D(Re,ht,ne,me,De,xt,Rt,wt,ve,be.data):k.texSubImage3D(Re,ht,ne,me,De,xt,Rt,wt,ve,Ot,be):U.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,ht,ne,me,xt,Rt,ve,Ot,be.data):U.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,ht,ne,me,be.width,be.height,ve,be.data):k.texSubImage2D(k.TEXTURE_2D,ht,ne,me,xt,Rt,ve,Ot,be);k.pixelStorei(k.UNPACK_ROW_LENGTH,le),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Sn),k.pixelStorei(k.UNPACK_SKIP_PIXELS,Rs),k.pixelStorei(k.UNPACK_SKIP_ROWS,bn),k.pixelStorei(k.UNPACK_SKIP_IMAGES,yr),ht===0&&$.generateMipmaps&&k.generateMipmap(Re),yt.unbindTexture()},this.initRenderTarget=function(U){Tt.get(U).__webglFramebuffer===void 0&&Kt.setupRenderTarget(U)},this.initTexture=function(U){U.isCubeTexture?Kt.setTextureCube(U,0):U.isData3DTexture?Kt.setTexture3D(U,0):U.isDataArrayTexture||U.isCompressedArrayTexture?Kt.setTexture2DArray(U,0):Kt.setTexture2D(U,0),yt.unbindTexture()},this.resetState=function(){_=0,E=0,w=null,yt.reset(),vt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ii}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=fe._getDrawingBufferColorSpace(t),e.unpackColorSpace=fe._getUnpackColorSpace()}}const he=(n,t,e)=>new Z(n,t,e),Fe=(n,t,e)=>Math.max(t,Math.min(e,n)),La=n=>Math.atan2(Math.sin(n),Math.cos(n)),ps=9.81,_a=(n,t,e)=>n+Fe(t-n,-e,e),Hr=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z),rn=n=>he(Math.sin(n),0,-Math.cos(n)),Da=he(0,1,0),kg=new Yn,Ia=n=>new As().setFromEuler(kg.set(n.pitch,-n.yaw,-n.roll,"YXZ")),Bd={heli:[{name:"AH-64A",hp:105,speed:84,gun:780,ammo:6,decoys:16,mass:6510,lift:112e3,response:1.28,reloadMax:.091},{name:"AH-64D",hp:135,speed:78,gun:1e3,ammo:8,decoys:22,mass:7710,lift:126e3,response:1,reloadMax:.094},{name:"AH-64E",hp:172,speed:71,gun:1200,ammo:12,decoys:28,mass:9020,lift:141e3,response:.83,reloadMax:.097}],tank:[{name:"M4A1",hp:158,speed:23,gun:32,ammo:550,decoys:5,mass:41800,power:962e3,response:1.25,reloadMax:2.65},{name:"M4A2",hp:211,speed:20.4,gun:40,ammo:700,decoys:7,mass:53400,power:109e4,response:1,reloadMax:3.08},{name:"M4A3",hp:272,speed:17.5,gun:46,ammo:850,decoys:9,mass:64200,power:113e4,response:.8,reloadMax:3.65}]};function No(n,t,e,i,s,r,o,a=0){const l=Bd[t][o],c=he(i,Le(n.map,i,s)+a,s),h={...l,id:n.next++,type:t,team:e,variant:o,config:l,pos:c,prev:c.clone(),vel:he(),yaw:r,prevYaw:r,pitch:0,prevPitch:0,roll:0,prevRoll:0,turret:0,prevTurret:0,elevation:0,prevElevation:0,speed:0,agl:a,onGround:a===0,maxHp:l.hp,recoil:0,reload:0,altReload:0,cooldown:0,cover:0,rotor:0,track:0,turnRate:0,collective:0,trim:c.y,steering:{},thinkAt:0,lock:0,readyAt:n.time+1.6,engagement:null,stationary:!1,age:0};return n.units.push(h),h}function Og(n,t,e,i){t.prev.copy(t.pos),t.prevYaw=t.yaw,t.prevPitch=t.pitch,t.prevRoll=t.roll,t.prevTurret=t.turret,t.prevElevation=t.elevation;for(const o of["reload","altReload","cooldown","cover"])t[o]=Math.max(0,t[o]-i);t.recoil*=Math.exp(-i*8),t.age+=i,t.type==="heli"?Bg(n,t,e,i):zg(n,t,e,i);const s=t.type==="heli"?4.8:2.4,r=t.pos;for(const o of n.cover){if(r.y>=o.top+.2||Math.abs(r.x-o.x)>s+o.r||Math.abs(r.z-o.z)>s+o.r)continue;const a=Math.hypot(r.x-o.x,r.z-o.z);if(a<s+o.r){const l=(s+o.r)/(a||.01);r.x=o.x+(r.x-o.x)*l,r.z=o.z+(r.z-o.z)*l,t.type==="heli"&&t.speed>8&&n.damage(t,t.speed*1.05,null,"碰撞障碍物"),t.speed=0,t.vel.x=0,t.vel.z=0}}for(const o of n.units){if(o===t||o.hp<=0||Math.abs(r.y-o.pos.y)>3.5)continue;const a=Hr(r,o.pos);if(a>0&&a<6.7){const l=(6.7-a)/a;r.x+=(r.x-o.pos.x)*l,r.z+=(r.z-o.pos.z)*l,t.speed=0,t.vel.x=0,t.vel.z=0}}Math.max(Math.abs(r.x),Math.abs(r.z))>1450&&(r.x=Fe(r.x,-1450,1450),r.z=Fe(r.z,-1450,1450),t.vel.x=0,t.vel.z=0,t.speed=0,t===n.player&&!n.message&&n.say("已到地图边缘 · 请调头")),t.type==="tank"&&(r.y=Le(n.map,r.x,r.z))}function Bg(n,t,e,i){const s=t.config,r=t.pos,o=t.vel,a=e.turn||0,l=s.response;t.turnRate=_a(t.turnRate,a*1.06*l,2.8*l*i),t.yaw+=t.turnRate*i;const c=rn(t.yaw),h=rn(t.yaw+Math.PI/2),f=o.dot(c),d=o.dot(h),u=s.speed,S=e.brake?0:(e.forward||0)*u*((e.forward||0)<0?.46:1),T=e.brake?0:(e.strafe||0)*u*.37,M=e.brake?1.9:.92,m=Fe((f-S)*M/ps,-.47,.42),p=Fe((T-d)*M/ps+.12*a,-.56,.56),y=1-Math.exp(-i*4.6*l);t.pitch+=((t.onGround?0:m)-t.pitch)*y,t.roll+=((t.onGround?0:p)-t.roll)*y,t.rotor+=i*30.25;const x=e.lift||0;Math.abs(x)>.005&&(t.trim=r.y+o.y*Math.abs(o.y)/10.4);const g=x>0?x*12:x<0?x*(t.agl<10?3.1:8):Fe((t.trim-r.y)*1.4,-5,5);if(t.onGround&&x<=0){t.trim=r.y,t.collective=0,t.speed=0,o.set(0,0,0);return}const _=Da.clone().applyQuaternion(Ia(t)),E=1+.14*Math.exp(-t.agl/4.2),w=1+.07*Fe((t.speed-4)/16,0,1),v=s.lift/s.mass*E*w*Math.exp(-r.y/8200),b=Fe((g-o.y)*2.65,-6,6),A=(ps+b)/(v*Math.max(.58,_.y));t.collective+=(Fe(A,0,1)-t.collective)*(1-Math.exp(-i*8)),o.addScaledVector(_,t.collective*v*i),o.y-=ps*i;const R=.004+4.85*t.speed/(u*u);o.x*=1-R*i,o.z*=1-R*i,t.speed=Math.hypot(o.x,o.z),r.addScaledVector(o,i);const C=Le(n.map,r.x,r.z);if(r.y>285&&(r.y=285,o.y=Math.min(0,o.y),t.trim=285),t.agl=r.y-C,t.agl<=0){if(!t.onGround){n.event("touchdown",t);const P=Math.max(0,-o.y-4.8)+.35*Math.max(0,t.speed-8);P>0&&n.damage(t,Math.ceil(P*24),null,"重着陆")}t.agl=0,t.onGround=!0,r.y=C,t.trim=C,o.set(0,0,0),t.speed=0}else t.onGround=!1}function zg(n,t,e,i){const s=t.config,r=t.pos,o=e.forward||0,a=(e.turn||0)*s.response*1.09/(1+Math.abs(t.speed)*.054);t.turnRate=_a(t.turnRate,a,i*2.55*s.response),t.yaw+=t.turnRate*i;const l=rn(t.yaw),c=rn(t.yaw+Math.PI/2),h=(p,y)=>Le(n.map,r.x+p.x*y,r.z+p.z*y),f=Math.atan2(h(l,2.75)-h(l,-2.75),5.5),d=Math.atan2(h(c,-1.4)-h(c,1.4),2.8),u=s.mass,T=Math.min(u*4.75*s.response,s.power/Math.max(3,Math.abs(t.speed)))*o-u*ps*Math.sin(f)-u*t.speed*Math.abs(t.turnRate)*.22;t.speed+=i*T/u;const M=e.brake?10:o?Math.sign(t.speed)!==Math.sign(o)?4:.38:3.45;t.speed=Fe(_a(t.speed,0,i*M),-s.speed*.52,s.speed),e.brake&&Math.abs(t.speed)<.1&&(t.speed=0);const m=1-Math.exp(-i*9);t.pitch+=(f+.017*o-t.pitch)*m,t.roll+=(d-t.turnRate*t.speed*.0024-t.roll)*m,t.track+=t.speed*i,t.vel.copy(l).multiplyScalar(t.speed),t.vel.y=t.speed*Math.sin(f),r.addScaledVector(t.vel,i)}const ia={shell:1120,gun:806,mg:870,missile:115},El=new qi,Ws=new Ra,Ic=he(),zn=he(),nn=n=>n.pos.clone().addScaledVector(Da,n.type==="tank"?1.48:1.82),zd=(n,t)=>{for(const e of n.cover)if(t.y<e.top&&Math.abs(t.x-e.x)<e.r&&Math.abs(t.z-e.z)<e.r&&(t.x-e.x)**2+(t.z-e.z)**2<e.r**2)return!0;return!1};function va(n,t,e){const i=Math.ceil(t.distanceTo(e)/5);for(let s=1;s<i;s++)if(zn.lerpVectors(t,e,s/i),zn.y<Le(n.map,zn.x,zn.z)||zd(n,zn))return!1;return!0}function Tl(n,t){if(t.cooldown>0||t.decoys<=0){t===n.player&&n.say(t.decoys?"防御系统冷却中":"防御弹药已用完",1.2);return}t.decoys--;const e=t.type==="heli";t.cooldown=e?2.4:9,t.cover=e?1.35:5.2,n.event(e?"flare":"smoke",t,nn(t));for(const i of n.shots)i.target===t&&(i.target=null,i.vel.addScaledVector(Da,48).addScaledVector(rn(t.yaw+Math.PI/2),66));t===n.player&&n.say(e?"已投放诱饵弹":"烟幕掩护",1.25)}function wl(n,t,e,i,s,r){const o=s.clone().multiplyScalar(ia[e]).add(t.vel);if(t!==n.player){const a=(t.team?[.021,.012,.005][n.difficulty]:.007)*Math.max(.5,130/Math.max(1,i.distanceTo(r.pos)));o.addScaledVector(Da,(n.random()-.5)*a*ia[e]),o.addScaledVector(rn(t.yaw+Math.PI/2),(n.random()-.5)*a*ia[e])}n.shots.push({id:n.next++,kind:e,pos:i,prev:i.clone(),vel:o,age:0,team:t.team,owner:t,target:e==="missile"?r:null}),n.event("fire",t,i,e),(e==="shell"||e==="gun")&&(t.recoil=1)}function Lh(n,t,e,i,s){var w;const r=t===n.player,o=t.type==="heli",a=e.alt&&!o?"mg":o?"gun":"shell",l=Ia(t),c=he(0,o?.86:2.21,o?-4.32:-.09).applyQuaternion(l).add(t.pos),h=(w=e.aim)!=null&&w.isVector3?e.aim.clone():i?nn(i):he(0,0,-520).applyQuaternion(l).add(c),f=h.clone().sub(c),d=f.length(),u=d/ia[a];i&&!e.aim&&f.addScaledVector(i.vel,u),f.addScaledVector(t.vel,-u),f.y+=ps*u*u*.5;const S=f.clone().applyQuaternion(l.clone().invert()),T=o?1.89:Math.PI,M=Fe(Math.atan2(S.x,-S.z),-T,T),m=Fe(Math.atan2(S.y,Math.hypot(S.x,S.z)),o?-1.05:-.23,o?.29:.47),p=(o?2.65:.96)*t.config.response;t.turret+=Fe(La(M-t.turret),-p*s,p*s),t.elevation=_a(t.elevation,m,(o?2.2:.65)*s);const y=rn(t.turret).multiplyScalar(Math.cos(t.elevation));y.y=Math.sin(t.elevation),y.applyQuaternion(l);const x=c.clone();o||x.addScaledVector(rn(t.turret).applyQuaternion(l),1.52);const g=x.addScaledVector(y,o?1.73:4.19-t.recoil*.31),_=y.dot(f.clone().normalize())>Math.cos(Fe(1.15/d,.0018,.028));let E="";if(o){const v=i?nn(i).sub(c):null,b=(v==null?void 0:v.length())||0;t.ammo?i?b>1250?E="太远":b<27?E="太近":v.dot(rn(t.yaw))<.55*b?E="机头对准目标":i.cover>0?E="目标受干扰":va(n,c,nn(i))?t.altReload>0&&(E="导弹装填中"):E="地形遮挡":E="没有目标":E="导弹用完了";const A=t.lock;t.lock=E?0:Math.min(1,t.lock+s/.94),t.lock===1&&A<1&&n.event("lock",t)}if(r&&(n.aim=h,n.lead=i?f.clone().add(c):null,n.lock=t.lock,n.lockReason=E||(t.lock===1?"已锁定":"锁定中"),n.bore=y.clone().multiplyScalar(Math.max(0,d-c.distanceTo(g))).add(g)),r&&!o&&e.fire&&i&&!e.aim&&t.reload<=0&&(t.queued=i,t.queueUntil=n.time+1.1),t.queued&&(t.queued!==i||n.time>t.queueUntil||e.aim)&&(t.queued=null),(e.fire||t.queued)&&t.reload<=0&&(_||r&&(o||e.aim||!i))&&(t.queued=null,t.gun>0?(wl(n,t,o?"gun":"shell",g,y,i),t.gun--,t.reload=t.reloadMax):r&&!n.message&&n.say("主武器弹药用完了",1)),e.alt&&o&&t.lock===1&&i){const v=he(t.ammo%2?2.25:-2.25,1.6,-1.92).applyQuaternion(l).add(t.pos);wl(n,t,"missile",v,nn(i).sub(v).normalize(),i),t.ammo--,t.lock=0,t.altReload=2.5,r&&n.say("导弹已发射",1)}else e.alt&&!o&&t.altReload<=0&&t.ammo>0&&(r||_)?(wl(n,t,"mg",g.clone().addScaledVector(rn(t.yaw+t.turret+Math.PI/2),.28),y,i),t.ammo--,t.altReload=.079):e.alt&&r&&!n.message&&!e.assist&&(o?n.say(n.lockReason,.65):t.ammo||n.say("机枪弹药用完了",1))}function Hg(n,t,e){const i=e.type==="tank",s=Ia(e).invert();Ws.origin.subVectors(n,e.pos).applyQuaternion(s),Ws.direction.subVectors(t,n).applyQuaternion(s);const r=Ws.direction.length();return Ws.direction.normalize(),El.min.set(i?-1.9:-1.5,.03,i?-3.55:-4.15),El.max.set(i?1.9:1.5,i?2.95:3.6,i?3.55:4.32),!(!Ws.intersectBox(El,Ic)||Ic.distanceTo(Ws.origin)>r)}function Vg(n,t,e){const i=t.owner===n.player,s=t.kind==="shell",r=t.kind==="missile",o=e.type==="tank",a=t.vel.clone().normalize(),l=-a.dot(rn(e.yaw)),c=a.y<-.22;let h={shell:127,missile:155,gun:12,mg:4.25}[t.kind];if(o&&(c?h*=1.34:l>.73?h*=s?.78:r?.82:t.kind==="mg"?.22:.5:l<-.53&&(h*=1.48),!r&&!c&&l>.73&&(s?Math.abs(a.y)<.05&&l<.78:n.random()<.26))){n.event("ricochet",e,t.pos,t.kind);return}s&&(h*=1+t.owner.variant*.11),i||(h*=t.team?[.195,.325,.52][n.difficulty]:.38),!o&&s&&!i&&(h*=.54),!o&&r&&!i&&(h*=.72),!i&&e.cover>0&&(h*=.22),n.event("hit",e,t.pos,t.kind),n.damage(e,h,t.owner,"遭敌方火力击毁")}function Gg(n,t,e){if(t.prev.copy(t.pos),t.age+=e,t.kind==="missile"){const s=Math.min(346,t.vel.length()+e*185);if(t.vel.normalize(),t.target&&t.target.hp>0){const r=nn(t.target),o=r.distanceTo(t.pos)/s,a=r.addScaledVector(t.target.vel,o*.93).sub(t.pos).normalize();t.vel.lerp(a,Math.min(1,e*14)).normalize()}else t.target=null;t.vel.multiplyScalar(s)}else t.vel.y-=ps*e;t.pos.addScaledVector(t.vel,e);for(const s of n.units)if(!(s.team===t.team||s.hp<=0||Math.abs(s.pos.x-t.pos.x)>21||Math.abs(s.pos.z-t.pos.z)>21)&&Hg(t.prev,t.pos,s))return t.pos.copy(Ic).applyQuaternion(Ia(s)).add(s.pos),Vg(n,t,s),(t.kind==="missile"||t.kind==="shell")&&n.event("blast",t.owner,t.pos,t.kind),!1;const i=t.kind==="shell"?3:2;for(let s=1;s<=i;s++)if(zn.lerpVectors(t.prev,t.pos,s/i),zn.y<=Le(n.map,zn.x,zn.z)||zd(n,zn))return n.event(t.kind==="shell"||t.kind==="missile"?"blast":"hit",t.owner,zn,t.kind),!1;return t.age<(t.kind==="missile"?6:2.1)}function Wg(n,t){n.shots=n.shots.filter(e=>Gg(n,e,t)),n.incoming=n.shots.find(e=>e.target===n.player)||null}const Dh=[[0,0],[0,1],[1,0],[2,2],[1,3],[0,2],[2,3]];function Ih(n){return n.map(([t,e],i)=>({name:t,brief:e,map:Dh[i][0],weather:Dh[i][1]}))}const af={heli:Ih([["初次悬停","离地悬停，穿过两个航点，在终点降落。"],["黄昏猎手","与僚机配合，摧毁沿海公路的装甲巡逻队。"],["贴地突袭","在六十米以下穿越峡谷，接敌后摧毁伏兵。"],["雪谷驰援","清除山谷火力，在雪地接应点降落。"],["双旋决斗","峡谷晨雾中，迎战敌军王牌直升机。"],["风暴前线","在风暴中迎战无尽增援，每波结束补给。"],["自由飞行","自在探索雪峰与山谷，随时结束飞行。"]]),tank:Ih([["初次出击","摧毁两辆靶车，驶入训练区并停车。"],["黄昏伏击","与友军组成交叉火力，歼灭敌军巡逻队。"],["峡谷突破","夺取两处路口，消灭守卫峡谷的敌军。"],["雪谷坚守","协同友军拦截装甲纵队，守住后方基地。"],["钢铁决斗","黎明时分，击败重装王牌坦克。"],["风暴前线","在风暴中迎战无尽增援，每波结束补给。"],["自由驾驶","越过雪地与山坡，随时结束驾驶。"]])},Xg=["cycle","decoy","finish"],Vr=(n,t)=>n.pos.distanceTo(t.pos),Uh=(n,t)=>t.reduce((e,i)=>!e||Vr(n,i)<Vr(n,e)?i:e,null);let qg=class{constructor(t,e=0,i=0,s=1){const r=af[t][e];Object.assign(this,{kind:t,mission:e,variant:i,difficulty:s,time:0,map:r.map,weather:r.weather,score:0,stars:0,kills:0,wave:0,units:[],shots:[],events:[],next:1,state:"playing",reason:"",message:"",objective:"",until:0,target:null,waypoint:null,lock:0,lockReason:"",incoming:null,aim:he(),lead:null,bore:he(),buttons:{},seed:3181+e,stage:0,exposed:0,path:[],heli:t==="heli",landing:!1,radius:0,hold:0,cleared:0,defended:!1}),this.cover=Yc(this.map).map(o=>({...o,top:Le(this.map,o.x,o.z)+o.h})),this.player=No(this,t,0,0,0,0,i,this.heli?[0,23,32,36,19,22,44][e]:0),this.player.readyAt=0,this.setup(),this.select(),this.progress(0),Lh(this,this.player,{},this.target,0)}setup(){const t=this.mission,e=this.heli;if(t===0)if(e)this.path=[this.point(0,0,16),this.point(14,-134,22),this.point(-18,-294,26),this.point(0,-410)];else{for(const[i,s]of[[-18,-83],[31,-133]]){const r=this.enemy("tank",i,s,0);r.name="训练靶车",r.hp=r.maxHp=64,r.stationary=!0}this.path=[this.point(0,-188)]}if(t===1&&(No(this,this.kind,0,-14,4,0,0,e?17:0),this.enemy("tank",18,-79,0),this.enemy("tank",-35,-164,1),this.enemy("tank",39,-293,1)),t===2&&(this.path=e?[this.point(-32,-139,24),this.point(37,-356,30),this.point(-21,-548,22)]:[this.point(-17,-140),this.point(21,-321)],e||this.enemy("tank",32,-119,1)),t===3)if(e)this.path=[this.point(0,-415)],this.enemy("tank",23,-116,1),this.enemy("heli",-27,-195,1,32),this.enemy("tank",42,-339,2);else{No(this,"tank",0,-16,4,0,1);for(const[i,s]of[[21,-159],[-34,-264],[9,-346],[42,-454]]){const r=this.enemy("tank",i,s,1);r.advancing=!0}}if(t===4){const i=this.enemy(this.kind,e?34:26,e?-93:-87,2,e?25:0);i.name=e?"旋翼王牌":"重装王牌",i.hp=i.maxHp=e?260:309,i.ace=!0,e&&(i.readyAt=1.12)}t===5&&this.reinforce()}point(t,e,i=0){return he(t,Le(this.map,t,e)+i,e)}enemy(t,e,i,s=0,r=0){const o=Math.atan2(this.player.pos.x-e,i-this.player.pos.z),a=No(this,t,1,e,i,o,s,r);a.name=t==="tank"?"敌方坦克":"敌方直升机",a.hp=a.maxHp=Math.round(a.maxHp*(t==="heli"?.76:.54));const l=Math.min(3.2,Hr(a.pos,this.player.pos)/98);return a.readyAt=this.time+2.8+a.id%3*.72-this.difficulty*.42+l,a}random(){return this.seed=Math.imul(this.seed,1664525)+1013904223>>>0,this.seed/4294967296}say(t,e=1.8){this.message=t,this.until=this.time+e}event(t,e,i=e.pos,s=e.type){this.events.push({type:t,unit:e,team:e.team,pos:i.clone(),kind:s})}select(t=!1){const e=this.units.filter(i=>i.team===1&&i.hp>0);this.target=t?e[(e.indexOf(this.target)+1)%e.length]||null:Uh(this.player,e),this.player.lock=0,this.lock=0}press(t){this.state==="playing"&&(t==="cycle"?(this.select(!0),this.say(this.target?"目标 · "+this.target.name:"没有敌方目标",1)):t==="decoy"?Tl(this,this.player):t==="finish"&&this.mission>=5&&this.end(!0,this.heli?"飞行结束":"行动结束"))}damage(t,e,i,s){if(!(t.hp<=0||this.cleared)&&(t.hp=Math.max(0,t.hp-e),t===this.player&&this.event("hurt",t,nn(t)),!(t.hp>0))){if(this.event("explosion",t,nn(t)),t===this.player){this.end(!1,s);return}t.team===1?(this.kills++,this.score+=t.ace?810:t.stationary?175:t.type==="heli"?525:360,this.say((i===this.player?"摧毁 ":"友军摧毁 ")+t.name,1.3)):this.say("友军遭到击毁",1.5)}}reinforce(){this.wave++,this.supply=0;const t=this.player;this.wave>1&&(t.gun=t.config.gun,t.ammo=t.config.ammo,t.decoys=Math.min(t.config.decoys,t.decoys+2),t.hp=Math.min(t.maxHp,t.hp+t.maxHp*.31),this.say("第 "+this.wave+" 波 · 补给完成",1.8));const e=Math.min(5,1+Math.floor(this.wave/2)),i=Math.max(Math.abs(t.pos.x),Math.abs(t.pos.z))<935?t.yaw:Math.atan2(-t.pos.x,t.pos.z);for(let s=0;s<e;s++){const r=i+.29*(s-(e-1)/2),o=t.pos.clone().addScaledVector(rn(r),110+s*67);for(const l of this.cover)Hr(o,l)<l.r+9&&(o.x=l.x+l.r+15);const a=this.heli&&s%2===1;this.enemy(a?"heli":"tank",o.x,o.z,Math.min(2,(this.wave+s)%3),a?24:0)}}rate(){const t=this.player.hp/this.player.maxHp;this.mission===5?this.stars=+(this.kills>0)+(this.kills>=4)+(this.kills>=9):this.mission===6?this.stars=1+(this.time>=45)+(this.time>=120):this.stars=this.state==="won"?1+(t>.55)+(this.time<[100,68,128,110,52][this.mission]):0}end(t,e){this.state==="playing"&&(this.state=t?"won":"lost",this.reason=e,t&&(this.score+=Math.round(240*this.player.hp/this.player.maxHp+95*this.difficulty+Math.max(0,180-this.time))),this.rate())}checkpoint(){this.event("checkpoint",this.player,this.waypoint||this.player.pos),this.score+=140,this.stage++,this.hold=0,this.waypoint=this.path[this.stage]||null}progress(t){if(this.state!=="playing")return;const e=this.player,i=this.mission,s=this.heli;this.units=this.units.filter(o=>o.hp>0);const r=this.units.filter(o=>o.team===1);if((!this.target||this.target.hp<=0)&&this.select(),this.waypoint=this.path[this.stage]||null,this.radius=s?19:12,i===0)s&&this.stage===0?(this.objective="升至 12 米以上 · 悬停 2 秒",this.hold=e.agl>=12&&e.speed<6?this.hold+t:0,this.hold>=2&&this.checkpoint()):s&&this.stage<3?(this.objective="穿过航点  "+(this.stage-1)+" / 2",e.pos.distanceTo(this.waypoint)<this.radius&&this.checkpoint()):!s&&r.length?(this.objective="摧毁靶车  "+(2-r.length)+" / 2",this.waypoint=null):this.park(t);else if(i===2)if(this.waypoint){if(this.objective=s?"低空穿越  "+this.stage+" / 3 · 限高 60 m":"占领路口  "+this.stage+" / 2",s&&e.agl>60){if(this.exposed+=t,this.objective="超过限高 · 立即下降",this.exposed>4)return this.end(!1,"遭敌方雷达发现")}else this.exposed=0;e.pos.distanceTo(this.waypoint)<this.radius&&(!s||e.agl>6)&&(this.checkpoint(),s&&this.stage===3&&(this.enemy("tank",14,-645,1),this.enemy("tank",-44,-749,0),this.say("解除限高 · 发现伏兵")),!s&&this.stage===1&&(this.enemy("tank",-31,-254,0),this.enemy("tank",33,-326,1)),this.target||this.select())}else r.length?this.objective="消灭剩余守军 · "+r.length:this.victory("峡谷通道已打通");else if(i===5)r.length||(this.reinforce(),this.select()),this.objective="第 "+this.wave+" 波 · 摧毁 "+this.kills,this.rate();else if(i===6)this.objective=s?"自由飞行 · 雪谷":"自由驾驶 · 雪谷",this.score=Math.floor(this.time*2),this.rate();else if(i===3&&s&&!r.length)this.park(t);else{if(this.waypoint=null,i===3&&!s&&r.some(a=>a.pos.z>=42))return this.end(!1,"敌军突破了防线");const o=i===1?"歼灭巡逻队":i===4?"迎战王牌":s?"清除火力":"守住基地";this.objective=o+" · 剩余 "+r.length,r.length||(i===1&&this.stage===0?(this.stage=1,this.say("公路北侧出现增援"),this.enemy("tank",-48,-410,2),this.enemy("tank",58,-496,1),this.select()):this.victory(i===4?"王牌已被击败":"作战目标达成"))}this.target&&!e.gun&&!e.ammo&&(this.supply||(this.supply=this.time+7),this.time>=this.supply?(e.gun=s?180:8,e.ammo=s?2:110,this.supply=0,this.say("紧急弹药补给完成")):this.objective="紧急补给 · "+Math.ceil(this.supply-this.time)+" 秒")}victory(t){this.objective=t,this.cleared||(this.cleared=this.time),this.time-this.cleared>=1.35&&this.end(!0,t)}park(t){const e=this.player;this.landing=!0,this.radius=this.heli?14:12;const i=Hr(e.pos,this.waypoint)<this.radius;this.objective=i?this.heli?"缓慢下降 · 保持停稳":"刹车并停稳":this.heli?"前往接应点降落":"驶入停车区",this.hold=i&&e.onGround&&Math.abs(e.speed)<.46?this.hold+t:0,this.hold>.75&&this.end(!0,this.heli?"安全着陆":"停车完成")}step(t,e={}){if(this.state!=="playing")return;this.time+=t,this.time>=this.until&&(this.message="");for(const s of Xg)e[s]&&!this.buttons[s]&&this.press(s),this.buttons[s]=!!e[s];if(this.state!=="playing")return;const i=this.player;for(const s of this.units){if(s.hp<=0)continue;const r=s===i;!r&&this.time>=s.thinkAt&&this.think(s);const o=r?e.assist?this.assisted():e:s.steering;Og(this,s,o,t),!(s.hp<=0)&&Lh(this,s,o,r?this.target:s.engagement,t)}Wg(this,t),this.progress(t)}assisted(){const t=this.player,e=this.target,i=this.heli;let s={brake:!0};if(this.waypoint&&(!e||this.mission===2))s=Fo(t,this.waypoint,this.landing);else if(e){const r=Vr(t,e),o=i?Le(this.map,t.pos.x,t.pos.z)+Fe(r*.19,12,44):0,a=e.pos.clone().setY(o);s=Fo(t,a,!1,i?65:46),i&&(s.strafe=.32*Math.sin(this.time*.71),s.brake=!1)}if(e){const r=va(this,nn(t),nn(e)),o=this.bore.distanceTo(nn(e))<Math.max(2,Vr(t,e)*.029);s.fire=r&&o&&this.time>.6&&e.cover<=0,s.alt=i?this.time>1.15&&t.lock===1:r&&o&&this.time>1.2&&e.cover<=0&&t.reload>0,(this.incoming||t.hp<t.maxHp*.73)&&t.cooldown<=0&&t.decoys&&Tl(this,t)}return s.assist=!0,s}think(t){if(t.thinkAt=this.time+.085,t.stationary)return;const e=Uh(t,this.units.filter(c=>c.team!==t.team&&c.hp>0));if(e!==t.engagement&&(t.lock=0,t.engagement=e),!e){t.steering={brake:!0};return}const i=Vr(t,e),s=t.type==="heli",r=va(this,nn(t),nn(e)),o=e.pos.clone(),a=this.time*.55+t.id*1.24;s&&(o.y=Le(this.map,t.pos.x,t.pos.z)+23+Math.sin(a)*6);const l=Fo(t,o,!1,r?s?80:t.ace?36:54:12);if(t.advancing?(Object.assign(l,Fo(t,he(t.pos.x,0,63),!1,0)),l.forward*=.64):s?(l.strafe=(t.ace?.65:.38)*Math.sin(a),l.brake=!1):!r&&i>27?l.turn=Fe(l.turn+.58*Math.cos(a),-1,1):t.ace&&i<67&&(l.forward=.44*Math.cos(a*.62),l.turn=.47*Math.sin(a*.75),l.brake=!1),t.cooldown<=0&&t.decoys&&t.team===1&&(this.shots.some(c=>c.target===t)&&this.random()<[.013,.043,.13][this.difficulty]||t.hp<t.maxHp*.42&&t.ace&&t.decoys===t.config.decoys)&&Tl(this,t),r&&e.cover<=0&&i<820&&this.time>=t.readyAt){const c=(this.time+t.id*.11)%1.75;l.fire=s?c<.52:e.type==="tank"||i>140&&c<.26,l.alt=s?t.lock===1&&this.time>t.readyAt+1.5:c<.85&&e.type==="heli"}t.steering=l}};function Fo(n,t,e=!1,i=0){const s=Hr(n.pos,t),r=La(Math.atan2(t.x-n.pos.x,n.pos.z-t.z)-n.yaw),o=s>i+1,a={turn:s<2?0:Fe(r*2.1,-1,1)},l=Math.max(0,s-i);if(n.type==="heli"){const c=Math.min(44,Math.sqrt(l*5.55)),h=rn(n.yaw),f=n.vel.dot(h),d=n.vel.dot(rn(n.yaw+Math.PI/2));a.forward=Fe((c*Math.cos(r)-.16*f)/n.config.speed,-.52,.8),a.strafe=Fe((c*Math.sin(r)-.28*d)/(n.config.speed*.37),-.48,.48);const S=(e?t.y+Math.min(19,Math.max(-1.5,(s-5)*.26)):t.y)-n.pos.y;a.lift=Fe(S*.17-n.vel.y*.046,-.85,1),e&&s<7&&(a.lift=-.64)}else a.forward=o&&Math.abs(r)<1.24?Fe((Math.sqrt(l*8.2)-n.speed)*.52,0,1):0,a.brake=!o||l*8.2<n.speed*n.speed-1;return a}const Yg=new URLSearchParams(location.search),bi=[["apache","阿帕齐","武装直升机","heli",0],["m4","M4","主战坦克","tank",0],["j20","歼-20","重型双发战机","jet",2],["j35","歼-35","中型双发战机","jet",1],["j10","歼-10C","轻型单发战机","jet",0]];let Ze,Yt,re,dn;const $g=["training","sunset","canyon","snow","duel","survival","free"],Wn=(n,t,e)=>Math.max(t,Math.min(n,e));function Hd(n){dn=n,Ze=bi[n][3],Yt=Ze==="heli",re=Ze==="jet"}let Uc=0;try{Uc=Number(localStorage.getItem("force-active"))||0}catch{}const Nh=Yg.get("unit");Hd(Nh?Math.max(0,bi.findIndex(n=>n[0]===Nh)):bi[Uc]?Uc:0);const pe=(n=117)=>()=>(n=Math.imul(1664525,n)+1013904223>>>0)/4294967296;function ae(n,t=n){const e=document.createElement("canvas");return e.width=n,e.height=t,e.getContext("2d",{willReadFrequently:!0})}function Me(n,t=!1){const e=new wd(n.canvas);return e.colorSpace=yn,t&&(e.wrapS=e.wrapT=ca),e.anisotropy=4,e}function nt(n,t,e,i,s,r,o=1,a=1){n.globalAlpha=a,n.strokeStyle=t,n.lineWidth=o,n.lineCap="round",n.beginPath(),n.moveTo(e,i),n.lineTo(s,r),n.stroke(),n.globalAlpha=1}function Ua(n,t){const e=n.createLinearGradient(0,0,0,n.canvas.height);t.forEach((i,s)=>e.addColorStop(s/(t.length-1),i)),n.fillStyle=e,n.fillRect(0,0,n.canvas.width,n.canvas.height)}function kt(n,t,e,i,s=1){n.beginPath();for(let r=0;r<t.length;r+=2)n.lineTo(t[r],t[r+1]);e&&(n.closePath(),n.fillStyle=e,n.fill()),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke())}function Be(n,t=1,e=60){const i=pe(e),{width:s,height:r}=n.canvas,o=n.getImageData(0,0,s,r),a=o.data;for(let l=0;l<a.length;l+=4){if(!a[l+3])continue;const c=(i()+i()-1)*32*t,h=i(),f=h>.75?(h-.75)**2*9*t:0;for(let d=l;d<l+3;d++)a[d]=a[d]+c+f*(253-a[d])}n.putImageData(o,0,0)}function Qt(n,t=-.45,e=1100,i=110,s=1,r=71,o=["#fffef6","#fefbec","#294970"],a=1){const l=pe(r),c=n.canvas.width,h=n.canvas.height;n.lineCap="round";for(let f=0;f<e;f++){const d=l()*c,u=l()*h,S=t+.14*(l()-.5)+.09*Math.sin(6*d/c+3*u/h),T=i*(.15+l()),M=Math.cos(S)*T,m=Math.sin(S)*T,p=o[Math.floor(l()*o.length)];n.globalAlpha=(.038+.19*l())*s,n.lineWidth=(.65+l()*1.85)*a,n.strokeStyle=p,n.beginPath(),n.moveTo(d-M*.5,u-m*.5),n.quadraticCurveTo(d+(l()-.5)*4,u+(l()-.5)*4,d+M*.5,u+m*.5),l()<.33&&n.lineTo(d-M*.38,u-m*.38+3),n.stroke()}n.globalAlpha=1}function Qr(n="#e3e0cf",t=-.56,e=32){const i=ae(512);return i.fillStyle=n,i.fillRect(0,0,512,512),Qt(i,t,2400,122,1.16,e),Qt(i,t+1.17,560,65,.9,e+45),Be(i,1.1,e),Me(i,!0)}function Vd(n,t){const e=pe(n),i=ae(768,384),[s,r,o]=t,a=[];function l(u,S,T,M){a.push([u,S,T,M])}l(365,261,296,56);for(let u=0;u<11;u++){const S=100+u*56+e()*33,T=1-Math.abs(S-365)/340;l(S,245-e()*T*92,36+e()*58,37+e()*76*T)}l(290+e()*160,157,81+e()*54,64+e()*65);let c=[],h=[];for(let u=8;u<760;u+=2){let S=999,T=0;for(const[m,p,y,x]of a){const g=1-((u-m)/y)**2;if(g<0)continue;const _=Math.sqrt(g)*x;S=Math.min(S,p-_),T=Math.max(T,p+_*.72)}if(S>T)continue;const M=Math.sin(u*.17)*1.05+Math.sin(u*.084)*1.85+(e()-.5)*3;c.push(u,S+M),h.unshift(u,T+M)}const f=c.concat(h);kt(i,f,s),i.save(),i.clip(),i.globalAlpha=.52,kt(i,[0,242,88,223,132,244,217,230,274,256,350,248,405,259,475,206,527,226,582,191,626,220,728,190,770,375,0,375],r),i.globalAlpha=1,i.save(),i.clip(),Qt(i,-.56,1450,103,1.65,n*3,[o,r,s]),Qt(i,.39,800,100,1,n*2),i.restore(),Qt(i,-.32,730,174,.78,n);for(let u=0;u<4;u++){const S=e()*5+1;i.save(),i.translate(1,-S),i.globalAlpha=.22,kt(i,h,null,o,e()*2+1),i.restore()}i.restore();for(let u=0;u<c.length-8;u+=2)e()<.7&&nt(i,o,c[u],c[u+1],c[u+4],c[u+5],.7+1.5*e(),.14+e()*.5),e()<.08&&nt(i,s,c[u],c[u+1],c[u]+35,c[u+1]-12,1+e()*2,.55);for(let u=0;u<69;u++){const S=e()*550+40,T=273+e()*60;nt(i,e()<.9?s:o,S,T,S+e()*167,T-5+e()*6,1+e()*3,.65)}return Be(i,.68,n+6),Me(i)}const lf={fus:[6,6,1380,340],glass:[6,360,630,230],duct:[656,360,700,230],wing:[6,610,810,1e3],fin:[840,610,650,500],fore:[840,1130,490,460],nozzle:[1410,6,610,320],aft:[1510,350,520,685],missile:[1350,1130,680,200]},Gd=["ink","navy","trim","paper","base","metal","tire","orange","red","bright","main","nose","dark","cyan","lamp","shadow"];Gd.forEach((n,t)=>lf[n]=[6+t%8*255,1638+Math.floor(t/8)*201,240,188]);const jg=[["#e0ebf0","#52617c","#bbcbd6","J","10C"],["#7493b2","#414e63","#d3e0e7","J","35"],["#647280","#39435b","#abbac1","J","20"],["#c33327","#565461","#aeb4bc","I","13"],["#a32d26","#514955","#9d9b95","P","40"],["#773443","#8d3431","#b9c5c9","S","08"],["#e94334","#ffc133","#43404f","A","00"]];let Al;function Kg(){if(Al)return Al;const n=document.createElement("canvas");n.width=n.height=512;const t=n.getContext("2d");let e=12345;const i=()=>((e=e*16807%2147483647)-1)/2147483646;for(let o=0;o<3;o++)for(let a=0;a<7300;a++){const l=i()*672-80,c=i()*672-80,h=i()*75+8,f=[-.35,-.6,.85][o]+i()*.26;t.lineWidth=.45+i()*1.6,t.globalAlpha=(.015+i()*.11)*(o===2?.68:1),t.strokeStyle=i()<.6?"#fffaf4":"#1b2744",t.beginPath(),t.moveTo(l,c),t.lineTo(l+h,c+h*f),t.stroke()}const s=t.getImageData(0,0,512,512),r=s.data;for(let o=0;o<r.length;o+=4){const a=i()**6*.38,l=i()>.32?255:27,c=r[o+3]/255*(1-a);for(let h=0;h<3;h++)r[o+h]=(r[o+h]*c+l*a)/(c+a);r[o+3]=(c+a)*255}return t.putImageData(s,0,0),Al=n}function Zg(n){const t=document.createElement("canvas"),e=n<3?1:.5;t.height=t.width=e*2048;const i=t.getContext("2d");i.scale(e,e);let s=2138;const r=()=>((s=s*16807%2147483647)-1)/2147483646,[o,a,l,c,h]=jg[n],f="#172943",d=["#3374b2","#425f84","#374358"][n]||"#153e7a",u="#ffbe16",S="#fffdf1",T="#d7382b",M="#627797",m=[f,d,u,S,l,"#778899","#222838","#ff7e28",T,"#ffe876",o,a,"#101929","#75d9fb","#fffcee","#3f5770"];i.fillStyle=l,i.fillRect(0,0,2048,2048),i.lineCap=i.lineJoin="round";const p=(R,C,P,L,O)=>{i.fillStyle=R,i.fillRect(C,P,L,O)};function y(R,C=!1){i.beginPath(),R.forEach(([P,L],O)=>O?i.lineTo(P,L):i.moveTo(P,L)),C&&i.closePath()}function x(R,...C){y(C,!0),i.fillStyle=R,i.fill()}function g(R,C,...P){i.strokeStyle=R,i.lineWidth=C;for(let L=1;L<P.length;L++){let[O,H]=P[L-1],[B,z]=P[L];const V=Math.max(1,Math.ceil(Math.hypot(B-O,z-H)/19));i.beginPath(),i.moveTo(O,H);for(let q=1;q<V;q++)i.lineTo(O+(B-O)*q/V+r()*1.15-.57,H+(z-H)*q/V+r()*1.15-.57);i.lineTo(B,z),i.stroke()}}const _=(R,C,P,L)=>{i.beginPath(),i.arc(C,P,L,0,2*Math.PI),i.fillStyle=R,i.fill()},E=(R,C,P,L,O)=>{i.fillStyle=R,i.font="italic 900 "+C+'px "Arial Black",Arial,sans-serif',i.fillText(P,L,O)};function w(R,C,P,L=1){if(i.save(),i.translate(R,C),i.scale(P/100,P/100*L),n<3){p(u,-158,-20,316,40),p(T,-152,-14,304,28);for(const[O,H]of[[110,u],[90,T]])x(H,...Array.from({length:10},(B,z)=>[Math.sin(z*Math.PI/5)*(z%2?.46:1)*O,-Math.cos(z*Math.PI/5)*(z%2?.46:1)*O]));i.restore();return}_(S,0,0,101),_(n<3?d:T,0,0,93),x(S,[-75,28],[55,-56],[23,59],[-5,22],[27,-28],[-26,19]),x(n<3?u:f,[-14,26],[17,-10],[-16,49]),i.restore()}function v(R,C,P,L,O=1){i.save(),i.beginPath(),i.rect(R,C,P,L),i.clip();for(let H=0;H<2;H++)for(let B=0;B<P+L;B+=3+r()*6){let z=R+B,V=z-L;i.globalAlpha=(r()*.16+.04)*O,g(f,r()*2.2+.5,[z,C+(H?L:0)],[V,C+(H?0:L)])}i.restore()}function b(R,C,P){const[L,O,H,B]=lf[R];i.save(),i.translate(L,O),i.beginPath(),i.rect(-4,-4,H+8,B+8),i.clip(),p(C,-5,-5,H+10,B+10),P&&P(H,B),i.restore()}Gd.forEach((R,C)=>b(R,m[C],(P,L)=>{(C===0||C===5||C===6||C===12||C===15)&&v(0,0,P,L)})),b("fus",l,(R,C)=>{p(o,164,0,R,45),x(o,[400,63],[966,143],[1360,143],[1380,73],[1280,5],[400,5]),x(d,[404,68],[924,139],[1360,141],[1380,151],[896,150]),p(o,184,0,59,C),p(f,182,0,5,C),p(f,242,0,2,C),p(a,-5,-5,192,C+10),p(S,174,-5,7,C+10);for(const P of[164,252,303,420,550,760,888,1085,1190,1300]){g(f,1.8,[P,-2],[P,72],[P+9,94],[P+9,202],[P,240],[P,C]);for(let L=3;L<C;L+=15)_(f,P+(L>86&&L<237?14:5),L,1.3)}for(const P of[99,216,293])g(f,1.45,[10,P],[285,P],[329,P+6],[1102,P+6],[1125,P],[1380,P]);v(-4,186,R+8,155,.71),v(-4,231,R+8,116,.84),g(S,5,[42,104],[105,92],[153,92]),g(S,2,[15,99],[92,80]),E(n===6?S:f,53,h,275,197),w(485,165,42),x(f,[370,139],[409,139],[389,185]),x(T,[374,142],[405,142],[389,178]),x(S,[382,147],[397,147],[389,166]),p(u,328,125,30,9),x(u,[358,119],[371,129],[358,138]);for(let P=0;P<7;P++)g(f,4,[564+8*P,163],[557+8*P,192]);for(let P=0;P<11;P++)g(f,3,[1145+7*P,65],[1140+7*P,85]);p(T,253,177,14,5),p(T,253,185,14,5),p(f,435,202,36,3),p(f,448,208,23,2)}),b("glass","#24497b",(R,C)=>{x("#398dc4",[-5,124],[-5,-5],[R+5,-5],[R,94],[411,80],[173,131]),x("#70c6e8",[0,96],[45,0],[R,0],[558,61],[260,46]),x("#a8e5f6",[40,75],[160,0],[490,0],[212,35]),x("#142541",[0,200],[2,152],[200,140],[232,170],[355,159],[372,85],[472,71],[489,138],[630,155],[636,232],[0,235]),_("#172943",329,121,49),_("#788e9d",326,118,40),x("#0e2547",[275,111],[328,112],[326,138],[283,139]),g(S,3,[297,101],[323,88],[343,95]),x("#9de4ef",[177,144],[270,43],[326,49],[201,143]),x(S,[219,161],[369,26],[387,25],[249,147]),g(S,5,[37,112],[68,82],[154,54]),g(S,3,[47,116],[80,90],[150,67]);for(const P of[8,150,531,626]){const L=P>300?36:-27;g(f,19,[P,0],[P+L,100],[P+L*1.18,210]),g(M,7,[P-5,0],[P-5+L,100],[P-5+L*1.18,210]),g(S,1.8,[P-6,0],[P-6+L,100],[P-6+L*1.18,210])}p(f,0,200,R,30),p(M,0,206,R,8),v(0,152,R,78)}),b("duct",l,(R,C)=>{x(o,[0,26],[382,57],[710,73],[710,112],[454,103],[230,88],[0,123]),g(f,3,[0,124],[230,89],[454,104],[710,113]),p(o,0,0,36,C),p(f,34,0,3,C),v(0,123,R,C,1.2);for(const P of[80,202,339,510,651])g(f,1.6,[P,0],[P,107],[P+10,119],[P+10,C]);for(let P=0;P<12;P++)g(f,4,[450+P*9,55],[448+P*9,79]);for(let P=0;P<6;P++)g(f,5,[127+P*12,88],[112+P*12,122]);E(f,19,"P-FORCE",249,80),x(T,[43,84],[65,96],[43,111])}),b("wing",o,(R,C)=>{x(l,[-5,200],[R+5,674],[R+5,C+10],[0,C+10]),g(f,3,[0,204],[R,674]),p(d,680,-6,43,C+15),p(S,724,-6,12,C+15),p(o,736,-6,90,C+15),p(d,785,0,35,C+5),x(o,[-5,748],[R+4,651],[R+4,785],[0,911]);for(let P of[260,527,670]){g(f,2,[P,0],[P,512],[P-24,535],[P-24,C]);for(let L=0;L<C;L+=18)_(f,P+(L>525?-19:6),L,1.35)}for(const P of[205,498,748,832])g(f,2,[0,P],[R,P-97]);g(f,4,[138,744],[638,683],[681,697],[790,677]),v(0,728,240,144,.6),w(464,n===0||n===5?607:549,86,.73);for(let P=0;P<3;P++)g(T,4,[213+P*14,457],[213+P*14,563]);for(let P=0;P<8;P++)g(f,4,[145+P*10,338+P*4],[145+P*10,378+P*4]);for(let P=0;P<4;P++)g(f,3,[303+P*16,652],[303+P*16,675])}),b("fin",o,(R,C)=>{x(d,[0,0],[299,0],[67,C],[0,C]),x(d,[0,500],[R,329],[R,409],[0,548]),g(S,12,[0,466],[R,292]),g(f,2,[0,449],[R,275]),p(d,0,0,R,52),p(S,0,52,R,10),g(f,3,[544,0],[567,383],[607,439],[608,C]);for(let P=0;P<26;P++)_(f,537+P,73+P*12,2);v(0,416,R,90,.9),w(406,178,104),E(n===1||n===6?S:f,82,c+"-"+h,220,357)});for(const R of["fore","aft"])b(R,l,(C,P)=>{x(o,[0,-5],[C+4,-5],[C+4,P*.82],[0,P*.28]),p(d,C-84,-5,35,P+10),p(o,C-35,-5,45,P+10),g(f,3,[0,P*.28],[C,P*.82]),g(f,3,[0,P*.68],[C,P*.74]),g(f,2,[C*.49,0],[C*.49,P])});b("nozzle","#4d6074",(R,C)=>{for(let P=0;P<11;P++){const L=P*C/11;p("#26334b",0,L,R,5),p("#99aec3",0,L+6,R,4),x("#8392a0",[115,L+4],[374,L+10],[347,L+24],[115,L+24])}v(400,0,203,C);for(let P of[25,103,391,562])p(f,P,0,10,C)}),b("missile",S,(R,C)=>{p(f,0,0,88,C),p(o,126,0,28,C),p(d,462,0,23,C),p(T,578,0,15,C);for(let P=0;P<4;P++)p(M,184,72+P*16,97,5);v(0,131,R,69)}),i.fillStyle=i.createPattern(Kg(),"repeat"),i.fillRect(0,0,2048,2048);const A=new wd(t);return A.colorSpace=yn,A.anisotropy=4,A}const Rl=new Map,Jg=new In({color:1517638}),gt=(n,t,e)=>new Z(n,t,e),Fi=(n,t,e,i)=>gt(n.x+t,n.y+e,n.z+i);function no(n){const t=[],e=[],i=[],s=[];function r(u,S,T,M,m){t.push(u.x,u.y,u.z);const[p,y,x,g]=lf[S];e.push((p+T*x)/2048,1-(y+M*g)/2048),i.push(m*.97,m,m+(1-m)*.19)}function o(u,S,T,M,m=.85,p=[0,0],y=[1,0],x=[1,1]){r(u,M,...p,m),r(S,M,...y,m),r(T,M,...x,m)}function a(u,S,T,M,m,p=.85,y=[0,0],x=[1,0],g=[1,1],_=[0,1]){o(u,S,T,m,p,y,x,g),o(T,M,u,m,p,g,_,y)}function l(...u){for(let S=1;S<u.length;S++)s.push(...u[S-1].toArray(),...u[S].toArray())}function c(u){const S=new _e;S.setAttribute("position",new Wt(t,3)),S.setAttribute("uv",new Wt(e,2)),S.setAttribute("color",new Wt(i,3));const T=new Ht(S,n);if(T.name=u,s.length){const M=new _e;M.setAttribute("position",new Wt(s,3)),T.add(new si(M,Jg))}return T}function h(u,S,T=0,M=10,m=!1,p=u,y=u,x=[],g=1){const _=E=>Math.sign(E)*Math.pow(Math.abs(E),g);for(const E of[-1,1]){let w;const[v]=S[0],[b]=S.at(-1);S.forEach(([A,R,C,P=0,L=0],O)=>{const H=[],B=(A-v)/(b-v);for(let z=0;z<=M;z++){const V=z/M,q=Math.PI*(m?.5:1)*V,Q=gt(T+E*R*_(Math.sin(q)),P+C*_(Math.cos(q)),A+L*Math.cos(q));if(H.push(Q),z){if(w){const j=(z-1)/M,rt=.2+.796*((Math.cos((q+j*Math.PI*(m?.5:1))/2)+1)*.5)**.95;a(w.ring[z-1],H[z-1],Q,w.ring[z],u,rt,[w.u,j],[B,j],[B,V],[w.u,V])}!O&&p&&o(gt(T,P,A),H[z-1],Q,p,.82),O===S.length-1&&y&&o(gt(T,P,A),H[z-1],Q,y,.57),x.includes(O)&&l(H[z-1],Q)}w&&(z===0||z===M)&&l(w.ring[z],Q)}w={u:B,ring:H}})}}function f(u,S,T="x",M="z",m=.08,p=!1,y="ink"){const x=u.map(P=>Math.abs(P[T])),g=u.map(P=>P[M]),_=Math.min(...x),E=Math.max(...x)-_,w=Math.min(...g),v=Math.max(...g)-w,b=u.map((P,L)=>{let O=(x[L]-_)/E,H=(g[L]-w)/v;return[p?1-O:O,M==="y"?1-H:H]}),A=T==="x"?gt(0,1,0):gt(1,0,0),R=u.map(P=>P.clone().addScaledVector(A,m*.5)),C=u.map(P=>P.clone().addScaledVector(A,-m*.5));for(let P=1;P<u.length-1;P++)for(const L of[R,C]){const O=T==="x"?L===R?.98:.46:.92;o(L[0],L[P],L[P+1],S,O,b[0],b[P],b[P+1])}for(let P=0;P<u.length;P++){const L=(P+1)%u.length;a(R[P],C[P],C[L],R[L],y,.68),l(R[P],R[L])}}function d(u,S,T,M="metal",m=!1,p=8,y=T){const x=S.clone().sub(u).normalize(),g=gt(0,1,0);Math.abs(x.y)>.91&&g.set(1,0,0),g.cross(x).normalize();const _=g.clone().cross(x).normalize();let E,w;for(let v=0;v<=p;v++){const b=v/p*Math.PI*2,A=g.clone().multiplyScalar(Math.cos(b)).addScaledVector(_,Math.sin(b)),R=u.clone().addScaledVector(A,T),C=S.clone().addScaledVector(A,y);v&&(a(E,w,C,R,M,.65+.34*A.y),o(u,E,R,M,.75),o(S,w,C,M,.75),m&&(l(E,R),l(w,C))),E=R,w=C}}return{face:o,quad:a,stroke:l,loft:h,panel:f,rod:d,finish:c}}function Qg(n){const{loft:t,stroke:e,rod:i,panel:s,finish:r}=no(n);t("fus",[[-7.19,.13,.14,-.17],[-6.96,.46,.55,-.06],[-6.22,.701,.79,.01],[-5.34,.813,.927,.041],[-3.24,.86,.995,.04],[-2.6,.88,1.02,.05],[0,.89,1.026,.05],[2.54,.865,.968,.07],[4.53,.593,.74,.22],[5.88,.399,.428,.406],[6.74,.282,.307,.57]],0,10,!1,"ink","shadow",[2,5,7,9]),t("glass",[[-6.46,.25,.114,.693],[-5.9,.623,.52,.668],[-5.24,.646,.553,.717],[-4.82,.61,.49,.741]],0,6,!0,"ink","ink",[0,1,2,3]),t("base",[[-4.84,.617,.49,.739],[-4.42,.604,.431,.829],[-3.3,.536,.32,.82],[-1.7,.26,.117,.97]],0,7,!0,"shadow",null,[0]),s([[2.31,.64],[3.45,1.62],[4.81,3.83],[5.99,3.85],[6.18,.571]].map(([o,a])=>gt(0,a,o)),"fin","z","y",.134),i(gt(0,3.83,4.66),gt(0,3.85,6.05),.092,"navy");for(const o of[-1,1]){s([[.52,-2.38],[2.36,-1.44],[6.12,1.51],[6.12,2.61],[3.21,2.05],[.52,1.48]].map(([a,l])=>gt(a*o,.428-.041*a,l)),"wing","x","z",.171),s([[.31,4.24],[2.76,5.88],[2.71,6.5],[.31,5.86]].map(([a,l])=>gt(a*o,.547+.083*a,l)),"aft","x","z",.086);for(const[a,l]of[[1.69,-1.64],[3.28,-.83]]){const c=gt(a*o,.428-.041*a,l+.73);s([Fi(c,0,0,-.69),Fi(c,0,0,.83),Fi(c,0,-.746,.35),Fi(c,0,-.746,-.77)],"shadow","z","y",.117),t("duct",[[l-.93,.377,.464,-.491],[l-.66,.383,.51,-.491],[l+.5,.399,.54,-.491],[l+1.69,.3,.389,-.495]],a*o,8,!1,"ink",null,[0,1,3]),t("nozzle",[[l+1.49,.33,.434,-.495],[l+1.911,.281,.337,-.491]],a*o,8,!1,null,"dark",[0,1])}i(gt(.153*o,.533,6.59),gt(.159*o,.607,7.476),.071,"ink",!0,6),i(gt(.153*o,.597,7.32),gt(.159*o,.607,7.487),.084,"metal",!0,6),e(gt(.856*o,.35,-3.69),gt(.892*o,.332,1.93))}return{result:r("body"),engines:[]}}function t_(n,t){const{loft:e,stroke:i,rod:s,panel:r,finish:o}=no(n),a=t===0||t===5;if(t===4)return Qg(n);const l=t===2,c=a?.83:l?1.35:1.18,h=[[-7.25,.042,.042,-.045],[-6.8,.23,.216,-.01],[-6.1,.405,.38,.015],[-5.27,.534,.494,.016],[-4.45,.587,.57,.039],[-3.45,.673,.657,.071],[-2.2,.736,.738,.101],[-1.16,c*.91,.82,.112],[.38,c,.785,.087],[2.2,c,.75,.046],[3.79,c*.944,.701,.026],[5.32,c*.755,.617,.036],[6.12,c*.671,.56,.022],[6.37,c*.622,.524,0]];e("fus",h,0,12,!1,"ink","shadow",[3,8,12]),s(gt(0,-.045,-7.24),gt(0,-.045,-7.52),.033,"ink",!1,6,.008);const f=[[-4.5,.03,.014,.59],[-4.14,.31,.36,.59],[-3.62,.47,.662,.617],[-3.1,.537,.793,.646],[-2.44,.573,.826,.691],[-1.9,.557,.758,.73],[-1.28,.48,.595,.79],[-.83,.41,.41,.83],[-.54,.34,.23,.87]];e("glass",f,0,8,!0,"ink","ink",[0,2,6,8]),e("main",[[-1.25,.39,.6,.76],[-.56,.471,.42,.79],[.57,.46,.369,.73],[2.4,.348,.31,.685],[4.93,.246,.09,.59]],0,7,!0,null,null,[1,3]);for(const S of[-1,1]){const T=f.map(([E,w,v,b])=>gt(w*S,b,E));i(...T);for(let E=1;E<T.length;E++)s(T[E-1],T[E],.029,"ink",!1,4);s(gt(.61*S,.18,-3.65),gt(S*.81,.19,-3.82),.023,"ink");const M=(a?.807:l?1.185:1.063)*S,m=a?.412:l?.57:.49,p=a?-1.95:-2.4;e("duct",[[p,m,.525,-.066,.188],[p+.16,m*1.05,.566,-.08,.177],[-.32,m*1.189,.617,-.06],[1.83,m*1.08,.588,-.033],[3.96,m*.63,.54,-.022],[5.65,.058,.33,0]],M,6,!1,null,"metal",[0,1,3],.52),e("shadow",[[p-.01,m*.98,.508,-.067,.188],[p+.12,m*.824,.413,-.08,.154]],M,6,!1,null,"dark",[0,1],.52),a||e("base",[[1,.51,.56,-.015],[3.59,.64,.669,.01],[5.51,.639,.63,0],[6.46,.55,.55,0]],S*.696,9,!1,null,"metal",[2,3]);const y=a?[[.42,-1.49],[1.88,-.13],[5.08,3.42],[5.12,4.48],[.52,5.14]]:l?[[.53,-1.23],[5.12,3.18],[5.12,4.45],[.56,4.94]]:[[.56,-1.65],[5.12,1.95],[5.12,3.58],[.56,3.12]];r(y.map(([E,w])=>gt(S*E,.152-(E-.5)*.028,w)),"wing","x","z",.106);const[x,g]=y.at(-3),[,_]=y.at(-2);if(s(gt(S*x,.03,g-.29),gt(S*x,.005,_+.16),.071,"navy",!0,6),s(gt(S*x,.03,g-.38),gt(S*x,.03,g-.25),.065,S<0?"red":"cyan"),a||l?r([[.49,-2.25],[l?2.94:2.32,-1.48],[l?2.92:2.25,-.91],[.54,l?-.37:-.82]].map(([E,w])=>gt(S*E,.35+.026*E,w)),"fore","x","z",.061):r([[.55,3.62],[2.87,5.61],[2.86,6.36],[.55,6.12]].map(([E,w])=>gt(S*E,-.02-.039*E,w)),"aft","x","z",.072),l&&r([gt(S*.85,-.23,3.97),gt(S*1.48,-1.27,5.78),gt(S*1.47,-1.3,6.5),gt(S*.86,-.25,6)],"aft","z","y",.075),!a||S===1){const w=[[2.21,.37],[3.53,1.45],[l?4.06:4.77,a?3.44:2.86],[l?5.47:5.93,a?3.42:2.82],[6.29,.37]].map(([v,b])=>gt(a?0:S*(l?1.08+b*.415:t===1?.87+b*.35:.74+b*.237),b,v));r(w,"fin","z","y",.104),s(w[2],w[3],.056,"navy"),s(w[3],Fi(w[3],0,0,.12),.044,"red")}}const d=a?[0]:[-.692,.692];for(const S of d)e("nozzle",[[5.84,.636,.642],[6.17,.681,.69],[6.67,.638,.642],[7.06,.541,.541]],S,11,!1,null,"dark",[0,1,2,3]),s(gt(S,0,7.05),gt(S,0,7.078),.421,"shadow",!0,14),s(gt(S,0,7.079),gt(S,0,7.09),.342,"dark",!0,14);return{result:o("body"),engines:d}}function e_(n){const{rod:t,panel:e,finish:i}=no(n);function s(r,o,a,l){const c=gt(r-.122,l,o),h=gt(r+.122,l,o);t(c,h,a,"tire",!0,16);for(const f of[-1,1]){const d=gt(r+f*.112,l,o);t(d,Fi(d,f*.02,0,0),a*.63,"metal",!0,12),t(d,Fi(d,f*.031,0,0),a*.42,"paper",!1,10),t(d,Fi(d,f*.04,0,0),a*.175,"ink",!1,8)}}for(const r of[-1,1]){s(1.39*r,1.55,.328,-1.472);const o=gt(1.24*r,-1.472,1.55),a=gt(r*.95,-.16,1.29);t(o,a,.067,"metal",!0),t(a,gt(r*1.17,-1.047,1.46),.092,"paper",!0),t(o,gt(r*1.398,-1.48,1.55),.072),t(gt(.36*r,-.53,1.29),gt(1.23*r,-1.21,1.53),.041,"shadow"),t(gt(r*1.058,-.85,1.44),gt(r*.65,-.39,.85),.057),e([gt(1.27*r,-.24,.94),gt(1.39*r,-.97,1.22),gt(1.39*r,-.98,1.85),gt(1.27*r,-.24,2.07)],"base","z","y",.04)}s(0,-3.81,.259,-1.541),t(gt(0,-.36,-3.926),gt(0,-1.18,-3.826),.092,"paper",!0),t(gt(0,-1.11,-3.84),gt(0,-1.54,-3.81),.068,"metal",!0),t(gt(0,-1.22,-3.84),gt(0,-.33,-3.12),.049,"shadow");for(const r of[-1,1])t(gt(0,-1.14,-3.854),gt(.146*r,-1.54,-3.81),.038,"shadow",!0,6);return t(gt(0,-.922,-3.9),gt(0,-.922,-3.991),.113,"lamp",!0),e([gt(-.156,-.384,-4.213),gt(-.156,-.821,-4.208),gt(-.156,-.752,-3.47),gt(-.156,-.382,-3.18)],"main","z","y",.036),i("gear")}function Fh(n,t){const{loft:e,panel:i,rod:s,finish:r}=no(n),o=t?1.66:1.375;e("missile",[[-o,.018,.018],[-o+.34,.087,.087],[-.87,.104,.104],[o-.03,.104,.104],[o,.092,.092]],0,4,!1,"ink","ink",[1,4]);for(const a of[-1,1])for(const[l,c,h]of[[o-.095,.58,.28],[-.51,.428,.196]]){const f=[[.073,l-c],[h,l-.227],[h,l],[.074,l-.041]];i(f.map(([d,u])=>gt(a*d,0,u)),"base","x","z",.026),(a<0||l>0)&&i(f.map(([d,u])=>gt(0,a*d,u)),t?"navy":"paper","z","y",.026)}return s(gt(0,.05,-.165),gt(0,.401,-.162),.079,"shadow"),s(gt(0,.07,.301),gt(0,.403,.3),.077,"metal"),r(t?"radar":"ir")}function n_(n,t){const{loft:e,face:i,finish:s}=no(n);e("orange",[[0,.417,.417],[.19,.404,.397],[.84,.265,.267],[1.816,.031,.033]],0,7),e("bright",[[0,.32,.317],[.42,.372,.37],[1.28,.128,.147],[2.166,.011,.012]],0,6);const r=(a,l,c)=>gt(Math.cos(a)*l,Math.sin(a)*l,c);for(let a=0;a<26;a++){const l=a/26*Math.PI*2,c=1.32+.84*(.5+.5*Math.sin(a*17.487));i(r(l-.152,.398,.227),r(l+.152,.395,.231),r(l+.133,.247,c),"orange",1),i(r(l-.08,.413,.33),r(l+.08,.41,.344),r(l,.341,c*.82),a%3?"bright":"lamp",1),i(r(l,.477,.201),r(l+.06,.483,.227),r(l-.04,.433,c*.65),"red",1),i(r(l,.227,.9),r(l+.4,.223,.873),r(l+.03,.091,c*1.177),"lamp",1)}const o=s("burner");return o.position.set(t,0,7.09),o}function i_(n){const t=new xe({map:Zg(n),vertexColors:!0,side:Ke,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}),{result:e,engines:i}=t_(t,n),s=new Ae;s.add(e,e_(t));for(const r of i)s.add(n_(t,r));if(n!==4&&n!==5&&n!==6){const r=[[4.928,3.667],[3.904,2.879],[2.217,1.13],[3.025,1.98],[.557,.14]],o=[3,4,5,3][n],a=Fh(t,!1),l=Fh(t,!0);for(let c=0;c<o;c++)for(const h of[-1,1]){const f=(c>=2?l:a).clone(),[d,u]=r[c];f.position.set(d*h,c===4?-1.037:-.278-d*.027,u-(n===0?0:n===2?.347:.76)),f.userData.ordinal=c%2*2+(c===4?4:0)+(h===1?1:0),s.add(f)}}return s.scale.set([1,1.087,1.25,1.09,2.72,.91,1.014][n],n===4?1.944:1,[1.06,1.13,1.406,1.08,2.72,.966,1.066][n]),s}function kh(n=0){Rl.has(n)||Rl.set(n,i_(n));const t=Rl.get(n).clone();return Wd(t,!0,!1,4,6,0),t}function Wd(n,t,e,i,s,r=0,o=0){for(const a of n.children)switch(a.name){case"body":a.children[0].visible=o<380;break;case"gear":a.visible=!!t&&o<380;break;case"burner":a.visible=!!e&&o<1800,a.children[0].visible=o<240,a.visible&&(a.scale.z=.926+.057*Math.sin(51*r)+.04*Math.cos(73*r));break;case"ir":a.visible=o<380&&a.userData.ordinal<i;break;case"radar":a.visible=o<380&&a.userData.ordinal<s;break}}const{sin:js,cos:s_,pow:Oh,abs:Xs,floor:Bh,imul:Cl,max:Nc,min:Xd}=Math,r_=n=>Xd(1,Nc(0,n));function ce(n,t,e){const i=r_((e-n)/(t-n));return i*i*(3-2*i)}function ko(n,t){let e=Cl(n,73856093)^Cl(t,19349663)^68216137;return e=Cl(e^e>>>15,73244475),((e^e>>>16)>>>0)/4294967296}function en(n,t){const e=Bh(n),i=Bh(t);return n-=e,t-=i,n*=n*(3-2*n),t*=t*(3-2*t),(ko(e,i)*(1-n)+ko(e+1,i)*n)*(1-t)+(ko(e,i+1)*(1-n)+ko(e+1,i+1)*n)*t}function ki(n){return(800*js(n/2400)*s_(n/3600)+180*js(n/1300))*(1-ce(3e3,5900,n))}function o_(n,t){return Xd(n+2280+800*js(t/2400)+335*js(t/800),t+2350+600*js(n/1500)+240*js(n/570))+220*(en(n/340,t/340)-.5)}function xa(n,t,e){const i=Xs(t),s=Xs(e-8500),r=Nc(i-560,s-1730);if(r<=0)return 20;const o=en(t/1400,e/1400)-.5,a=en(t/350,e/350),l=Xs(t-ki(e));let c;if(n===1){const h=l+o*410+a*85,f=ce(520,1310,h),d=en(t/2800,e/2800);c=8+ce(130,500,l)*(18+44*a+63*o)+f*(690+460*d+360*o+169*a)+ce(1550,4600,h)*ce(.28,.58,en(t/1820,e/1620))*(235+850*d+184*a)}else if(n===2){const h=Xs(t-1.25*ki(e)),f=Xs(en(t/2300+o*.31,e/2e3)*2-1),d=Oh(1-f,2.6),u=1-Xs(en(t/920,e/830)*2-1),S=en(t/4270,e/4840);c=76+ce(380,2990,h)*(450+d*(820+1570*S)+u*u*520+a*290+o*630)+ce(50,620,h)*(80+140*a+75*o)+182*en(t/2780,e/1400)}else{const h=o_(t,e);c=h<0?Nc(-120,h*.09):h*.035*(1-ce(120,420,h))+ce(60,1280,h)*(17+Oh(en(t/2300,e/2150),2.8)*(490+830*ce(3100,7400,i))+49*a+50*o+42*en(t/640,e/700))}return 20+(c-20)*ce(0,n===0?720:1380,r)}const Pl=new Map;function Pr(n,t){return Pl.has(n)||Pl.set(n,t()),Pl.get(n).clone()}const Te="#2d4864",Mn="#fff7d7",Jn="#1e3855";function zh(n){const t=ae(1536,640),e=pe(141),i=(s,r,o,a,l)=>{t.fillStyle=l,t.fillRect(s,r,o,a)};Ua(t,n?["#4a97ca","#1771b5","#5394bf"]:["#8fb7c6","#345d9c","#245691"]);for(let s=0;s<1536;s+=12)nt(t,"#173c6e",s,0,s+3*e(),640,3,.25+e()*.4),nt(t,Mn,s+3,0,s+2,640,3,e()*.52);if(n){i(116,99,1306,550,Jn),i(124,124,1276,516,"#23486b");for(let s=190;s<1390;s+=142)nt(t,Jn,s,158,s-220,390,15),nt(t,"#56738e",s,158,s-220,390,2),nt(t,Jn,s,158,s,640,12);for(let s=114;s<1434;s+=24)nt(t,s%48?"#102955":"#273452",s,154,s+2,640,16,.25);for(const[s,r]of[[92,588],[985,1449]]){i(s,115,r-s,526,"#226db2");for(let o=s;o<r;o+=11)nt(t,Jn,o,115,o+2,640,3,.28+e()*.42),nt(t,"#cfdcea",o+4+e()*2,115,o+5,640,2,.23+e()*.39);for(const o of[s,r-7]){i(o-3,109,10,531,Te),i(o-1,109,5,531,"#b8d2d5");for(let a=380;a<640;a+=22)nt(t,Mn,o,a,o+1,a+14,6)}i(s+8,142,r-s-14,85,Te);for(let o=s+14;o<r-28;o+=37)for(let a=149;a<226;a+=39)i(o,a,32,33,e()<.75?"#90c4d9":"#dee7d8"),nt(t,Mn,o+1,a+19,o+19,a+1,3,.55),nt(t,Te,o+4,a+32,o+31,a+6,2,.33);i(s,230,r-s,7,Mn),i(s,239,r-s,4,Jn),i(s,585,r-s,27,Te),i(s,584,r-s,3,Mn)}t.font="bold 214px Arial",t.fillStyle=Mn,t.fillText("07",225,500),i(253,533,189,6,Mn),i(179,435,42,8,Mn),i(474,435,42,8,Mn),i(1286,462,93,178,Jn),i(1295,468,76,166,"#5591b1"),i(1303,478,60,56,Te),i(1310,482,48,48,"#bae3df"),i(112,84,1311,29,Jn),i(96,74,1340,13,Mn);for(let s=76;s<=1460;s+=114)nt(t,Te,s,31,s+54,71,4),nt(t,Te,s+54,71,s+114,31,4),nt(t,Mn,s,28,s+54,68,2)}else for(let s=50;s<1510;s+=165){i(s,129,148,117,Jn);for(let r=s+7;r<s+142;r+=35)for(let o=137;o<241;o+=34)i(r,o,29,29,e()<.75?"#bddfe1":"#95bacd");i(s+150,0,6,640,Te),i(s+157,0,5,640,"#b5c6cf")}return i(0,0,1536,25,Te),i(0,6,1536,9,Mn),i(0,618,1536,22,Te),Qt(t,-.56,5600,174,1.07,281),Qt(t,.62,3100,78,.64,631),Be(t,1.2),Me(t)}function a_(){const n=ae(1536),t=pe(662);n.fillStyle="#e6e4d4",n.fillRect(0,0,1536,1536);for(let e=0;e<4;e++)for(let i=0;i<4;i++){let s=e*384,r=i*384;n.fillStyle=["#d3d4ce","#dcded4","#f0e7d9","#dedfda","#e4decc"][Math.floor(5*t())],n.fillRect(s,r,384,384),nt(n,"#fffdf1",s+4,r,s+3,r+384,3,.8),nt(n,"#fffdf1",s,r+3,s+384,r+2,4,.8),nt(n,"#384b5c",s,r,s+1,r+384,3,.74),nt(n,"#384b5c",s,r,s+384,r+1,3,.69);for(let o=0;o<12;o++){let a=s+t()*338,l=r+t()*360;nt(n,"#244464",a,l,a+t()*93,l-10-t()*21,t()*3,.16)}t()>.52&&kt(n,[s+2,r+32,s+34,r+39,s+52,r+79,s+97,r+98,s+124,r+136],null,"#435369",1)}return Qt(n,-.38,12e3,132,.91,91),Qt(n,.61,4100,112,.68,81),Be(n,1.48),Me(n,!0)}function l_(){const n=ae(512,2048),t=pe(66);n.fillStyle="#8d969c",n.fillRect(0,0,512,2048);for(let i=0;i<2048;i+=64)nt(n,"#334862",0,i,512,i,1,.4);for(let i=0;i<512;i+=64)nt(n,"#334862",i,0,i+3,2048,1,.3);for(let i=0;i<2048;i+=256)nt(n,"#fff9e3",256,i,256,i+128,9);for(let i of[12,500])nt(n,"#fff9e3",i,0,i,2048,8);for(let i=0;i<280;i++){let s=256+(t()-.5)*140,r=t()*2048;nt(n,"#273548",s,r,s+5*t(),r+360*t(),1+t()*3,.09)}Qt(n,-.5,4800,130,.91,96),Qt(n,.61,2400,117,.67,85),Be(n,1.31);const e=Me(n,!0);return e.repeat.set(1,9),e}function c_(n,t){const e=new Ae;n.add(e),e.position.set(0,20,t?0:8500),t&&(e.rotation.y=-2.159);const[i,s,r,o]=["#6f9fc3","#ffbc19","#fdf5dc","#e0533e"].map(g=>Pr(g,()=>Qr(g))),a=Pr("front",()=>zh(!0)),l=Pr("side",()=>zh(!1)),c=new Map;function h(g){return g.isMaterial?g:(c.has(g)||c.set(g,new xe(g.isTexture?{map:g}:{color:g})),c.get(g))}function f(g,_,E,w,v,b,A,R,C=!0){const P=new Wi(v,b,A),L=new Ht(P,Array.isArray(R)?R.map(h):h(R));if(g.add(L),L.position.set(_,E,w),C){const O=new si(new Lc(P),new In({color:"#263856",transparent:!0,opacity:.92}));L.add(O)}return L}function d(g,_,E,w,v,b,A=.04){const R=new Ht(new Je(w,v),h(b));return g.add(R),R.position.set(_,A,E),R.rotation.x=-Math.PI/2,R}function u(g,_,E,w=1){const v=new Ae;v.position.set(g,0,_),v.rotation.y=E,v.scale.setScalar(w),e.add(v),f(v,0,4,-10,20,8,20,[l,l,i,Te,a,l]),f(v,0,7.93,-10,20.9,.32,20.9,r),f(v,0,7.72,-10,20.5,.17,20.5,Jn);for(let A of[1,-1]){const R=f(v,A*5.1,8.87,-10,10.69,.29,21,i);R.rotation.z=A*-.176,f(R,0,0,10.54,10.77,.31,.08,r),f(R,0,-.14,10.6,10.77,.06,.08,Te,!1),f(v,A*9.85,3.92,.07,.17,7.73,.31,r)}const b=new _e;b.setAttribute("position",new Wt([-10,8,.1,10,8,.1,0,9.88,.1],3)),b.setAttribute("uv",new Wt([0,0,1,0,.5,1],2)),v.add(new Ht(b,h(i)));for(let A=-5;A<=5;A++)f(v,A*.45,8.49,.17,.28,.74-.031*Math.abs(A),.1,Jn);if(d(v,0,1,20,2,"#8f9eac",.065),t){const A=f(v,4.7,10.52,-9,.083,4.8,.083,Te);f(A,0,2.44,0,.17,.23,.16,o),f(A,0,1.3,0,1.48,.05,.06,Te),f(A,0,1.8,0,1.23,.05,.06,Te)}}function S(g,_,E){const w=new Ae;e.add(w),w.position.set(g,0,_),w.scale.setScalar(E),f(w,0,5,0,3,10,3,r),f(w,0,7.9,0,3.06,.87,3.06,o),f(w,0,9.95,0,5,.54,5,i),f(w,0,11.26,0,4.4,2.21,4.4,"#5485a4"),f(w,0,12.47,0,5.1,.33,5.1,r),f(w,0,12.81,0,3.92,.36,3.84,o);for(let v=-2;v<=2;v++)f(w,v*1.07,11.27,2.21,.085,2.25,.083,Te),f(w,-2.21,11.27,v*1.07,.083,2.25,.085,Te);for(let v=0;v<4;v++)f(w,.6,1.44+v*1.61,1.53,1,.68,.05,Te);f(w,.7,14.44,0,.11,3.2,.11,Te),f(w,.7,16.11,0,.19,.29,.19,o),f(w,-1,13.94,0,.1,2.4,.1,Te)}function T(g,_,E){const w=new Ae;e.add(w),w.position.set(g,0,_),w.scale.setScalar(E),f(w,0,2.59,0,.077,5.18,.077,Te),f(w,0,.19,0,.5,.39,.51,r),f(w,0,5.19,0,.148,.14,.148,o);for(let v=0;v<5;v++){const b=.388-v*.042,A=new Ht(new Ms(b-.042,b,.51,13,1,!0),h(v%2?r:o));A.rotation.z=Math.PI*.55,A.position.set(-.43-v*.5,4.73-v*.083,0),w.add(A)}f(w,-.183,4.75,0,.088,.81,.09,o)}const M=Pr("concrete",a_);if(t){M.repeat.set(6,6),d(e,0,0,144,144,M,.005),d(e,0,-8,124,.21,s),d(e,0,-8.43,124,.17,s);const g=d(e,-1,4,70,.21,s);g.rotation.z=.14,d(e,-8.5,-1.46,.18,13.1,s);for(let _=-4;_<=4;_++)d(e,_*1.18,4.47-.166*_,.68,.082,r).rotation.z=.14;u(8.13,-18,-.51,1.01),S(-9.75,-67,.84),T(-5.35,-9,1.25);for(let _=0;_<5;_++){let E=-47+8*_,w=_===4?1.3:1.74+_*.1;f(e,E,w,-49,7.8,w*2,7,_%3===2?i:r),f(e,E,2*w,-49,8.1,.31,7.4,_%3===2?o:i),f(e,E,2*w-.78,-45.42,6.5,.86,.11,"#4e7390");for(let v=-3;v<4;v++)f(e,E+v,2*w-.78,-45.29,.061,.87,.11,Mn,!1);f(e,E+2.4,.86,-45.32,.9,1.71,.13,i)}for(let _=0;_<18;_++)f(e,-12+_,.85,-35,.061,1.7,.06,Te),f(e,-12+_,1.32,-35,1,.058,.05,Te,!1),f(e,-12+_,.72,-35,1,.058,.05,Te,!1);for(let _=0;_<6;_++)for(let E=0;E<2;E++)f(e,-6.73+_*.63,1.62+E*.63,-33,.623,.62,.07,(_+E)%2?r:o,!1);for(let _=0;_<6;_++){let E=.4+_*1.48;f(e,E,.35,-11,.21,.7,.22,o),f(e,E,.42,-11,.22,.18,.23,r,!1),f(e,E,.08,-11,.36,.15,.36,Te)}}else{d(e,0,0,80,2700,Pr("runway",l_),.12),M.repeat.set(12,49),d(e,210,0,273,1240,M,.08);for(let _=-1;_<=1;_++)d(e,67,_*559,60,34,"#bab9b2",.09),d(e,119,_*559,166,.92,s,.16);for(let _ of[-1,1]){for(let A=-31;A<32;A+=5.2)d(e,A,_*1290,3,81,r,.2);const E=ae(256);E.font="900 207px Arial",E.fillStyle=Mn,E.textAlign="center",E.fillText(_===1?"36":"18",128,204);const w=Me(E),v=h(w);v.transparent=!0,v.alphaTest=.25;const b=d(e,0,_*1202,33,50,v,.18);_<0&&(b.rotation.z=Math.PI);for(let A=0;A<5;A++)d(e,_*18,900-A*440,5,35,r,.19);for(let A=0;A<3;A++)u(287,_*(117+A*141),-Math.PI/2,4.7);T(-69,_*1090,2.9)}S(150,0,3.6);const g=new Ed(new Wi(1.37,.58,1.31),h(s),92);e.add(g);for(let _=0;_<92;_++)g.setMatrixAt(_,new Se().makeTranslation(_%2?-41:41,.3,-1350+Math.floor(_/2)*60))}e.updateMatrixWorld();const m=new Map,p=new In({color:"#283951",transparent:!0,opacity:.9}),y=new Z;e.traverse(g=>{if(!g.geometry||g.isInstancedMesh)return;const{index:_,attributes:{position:E,uv:w},groups:v}=g.geometry,b=(A,R,C)=>{m.has(A)||m.set(A,{positions:[],uvs:[]});const{positions:P,uvs:L}=m.get(A);for(let O=R;O<R+C;O++){const H=_?_.getX(O):O;y.fromBufferAttribute(E,H).applyMatrix4(g.matrixWorld),P.push(y.x,y.y,y.z),w&&L.push(w.getX(H),w.getY(H))}};if(Array.isArray(g.material))for(const A of v)b(g.material[A.materialIndex],A.start,A.count);else b(g.isLineSegments?p:g.material,0,(_||E).count)});const x=e.children.find(g=>g.isInstancedMesh);x&&n.attach(x),n.remove(e);for(const[g,{positions:_,uvs:E}]of m){const w=new _e;w.setAttribute("position",new Wt(_,3)),E.length&&w.setAttribute("uv",new Wt(E,2)),n.add(g===p?new si(w,g):new Ht(w,g))}}const Na=[["#397bc3","#69b6ec","#d5e6e7","#fff9e9","#9cb8dd","#416896","#62b7c5","#e2e9de"],["#545990","#c488b1","#ffdb9b","#fff0c0","#bf8297","#744874","#637aa4","#ffd994"],["#4677b7","#7bb9d2","#ffe2b4","#fff0d6","#c8a093","#714f60","#47a9aa","#fff1ca"],["#467fb7","#9bc8de","#eef4f2","#fffefa","#9fb5d2","#607495","#82afb6","#f9fbff"],["#6d69aa","#c094bc","#ffe0b7","#fff2d1","#bd98b1","#825d88","#83afba","#ffecd7"],["#243853","#586c86","#a1b1bd","#bdc1c5","#506081","#273a50","#427584","#d1d4db"]],{sin:Di,cos:Ks,abs:di,max:Zs,PI:ms,pow:f_,floor:Ur}=Math;function h_(n,t,e){const[i,s,r,o,a,l]=Na[t],c=ae(1024,1280);Ua(c,[i,i,s,s,r,r]);const h=pe(13);Qt(c,-.4,9e3,202,.92,43,["#ffffff","#fffef0",s,i],1.15),Qt(c,.27,4700,146,.78,17,["#ffffff",i,i],.9);for(let g=0;g<610;g++){const _=h()*1030,E=920+h()*148;nt(c,o,_,E,_+h()*116,E-5*h(),h()*4+.5,h()*.44)}if(Be(c,1.04),!e){const g=c.createLinearGradient(0,888,0,1130);g.addColorStop(0,r+"00"),g.addColorStop(1,r),c.fillStyle=g,c.fillRect(0,888,1024,400)}const f=Me(c,!0),d=new vr(24,72,48),u=d.getAttribute("uv");for(let g=0;g<u.count;g++){const _=u.getY(g);u.setXY(g,u.getX(g)*9,_>.68?.86-(_-.68)*.57:Zs(.01,(_-.46)*3.91))}const S=new xe({map:f,side:Ve,fog:!1,depthWrite:!1,depthTest:!1}),T=new Ht(d,S);T.renderOrder=-999,T.frustumCulled=!1,n.add(T);let M;if(t===1||t===4){const g=ae(512);for(let _=0;_<70;_++)g.globalAlpha=.041,g.fillStyle="#ffd663",g.beginPath(),g.arc(256,256,225-_*2.46,0,ms*2),g.fill();g.globalAlpha=1,g.fillStyle="#fffbce",g.beginPath();for(let _=0;_<350;_++){const E=_*.018,w=84+h()*2;g.lineTo(256+w*Ks(E),256+w*Di(E))}g.fill();for(let _=0;_<60;_++){const E=100+h()*121,w=178+h()*198;nt(g,"#fff3ae",E,w,E+143*h(),w-3,h()*3+.5,.64)}Be(g,.85),M=new Ht(new Je(5100,5100),new xe({map:Me(g),fog:!1,transparent:!0,depthWrite:!1})),M.renderOrder=-997,n.add(M)}const m=Array.from({length:5},(g,_)=>Vd(100+312*_,[o,a,l])),p=[],y=new Je(1,1);function x(g,_,E,w,v,b,A=1){const R=new xe({map:m[b%m.length],side:Ke,transparent:!0,opacity:A,fog:!e,depthWrite:!1,forceSinglePass:!0}),C=new Ht(y,R);C.position.set(g,_,E),C.scale.set(w,v,1),e?C.rotation.y=-2.159:C.rotation.y=Math.atan2(-g,-E),C.userData.base=A,n.add(C),p.push(C)}if(e){const g=[[-.87,.34,.67,.27],[-.37,.153,.44,.19],[.28,.293,.48,.21],[.74,.285,.61,.33],[-.67,.135,.58,.19],[.046,.076,.31,.096],[.53,.155,.57,.18],[1,.31,.57,.19],[-.63,.56,.5,.16],[.04,.56,.48,.17],[.6,.57,.59,.22]];for(let _=0;_<g.length;_++){const[E,w,v,b]=g[_],A=457+_*13;x(A*(.832-.555*E),21+A*w,A*(.555+.832*E),v*A,b*A,_)}}else for(let g=0;g<(t===5?116:74);g++){const _=h()*2*ms,E=2600+22800*h(),w=(t===5?870:1490)+f_(h(),1.2)*3900,v=1550+h()*5150,b=v*(.21+h()*.22),A=Di(_)*E,R=Ks(_)*E;x(A,w,R,v,b,g,.9),g%3===0&&x(A+.25*v,w-.12*b,R-.32*b,v*.71,b*.71,g+2,.85)}return g=>{if(T.position.copy(g.position),e)return;M&&(M.position.set(-4180,1790,-17400).add(g.position),M.rotation.y=.23);let _=0;for(const E of p){const w=g.position,v=E.position,b=w.distanceTo(v),A=Math.hypot(w.x-v.x,w.z-v.z),R=(w.y-v.y)/E.scale.y,C=A/E.scale.x;_=Zs(_,1-ce(.12,.42,Math.hypot(C,R))),E.rotation.y=Math.atan2(w.x-v.x,w.z-v.z);const P=ce(73,E.scale.x*.32,b),L=1-ce(16e3,24400,b);E.material.opacity=E.userData.base*P*L,E.visible=E.material.opacity>.015}return _}}function d_(n){const t=pe(716),e=[],i=new _e,s=650,r=156,o=new un(new Float32Array(s*6),3);o.setUsage(pd),i.setAttribute("position",o);const a=new In({color:"#c1d2df",transparent:!0,opacity:.52,depthWrite:!1}),l=new si(i,a);l.frustumCulled=!1,n.add(l);for(let h=0;h<s;h++)e.push([t()*r,t()*r,t()*r,.48+t()*1.53]);const c=(h,f)=>h-Math.round((h-f)/r)*r;return(h,f)=>{for(let d=0;d<s;d++){const[u,S,T,M]=e[d],m=c(u-12*f,h.x),p=c(S-(27+M)*f,h.y),y=c(T,h.z);o.setXYZ(2*d,m,p,y),o.setXYZ(2*d+1,m+M*.37,p+M,y)}o.needsUpdate=!0,a.opacity=(1-ce(1850,3300,h.y))*.53,l.visible=a.opacity>.01}}function qd(n,t=!1){const e=ae(768),i=pe(150);e.fillStyle=n,e.fillRect(0,0,768,768),Qt(e,.12,3200,114,1.08,42),Qt(e,-.44,1700,93,.92,72);for(let s=0;s<1320;s++){const r=i()*768,o=i()*768,a=3+i()*63,l=.4+i()*2.7;nt(e,i()<.72?"#fffdf6":"#25558a",r,o,r+a,o+(i()-.5)*4,l,.1+i()*.52),!t&&i()<.31&&nt(e,"#ffffed",r+a*.18,o+4,r+a*.7,o+3,l*.57,.69)}return Be(e,1.19),Me(e,!0)}function u_(n,t){const e=qd(Na[t][6]),i=new Je(105e3,105e3);e.repeat.set(116,133);const s=new Ht(i,new xe({map:e}));s.material.customProgramCacheKey=()=>"wave"+t,s.material.onBeforeCompile=r=>{r.vertexShader=`varying vec3 delta;
`+r.vertexShader,r.vertexShader=r.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
delta=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;`),r.fragmentShader=`varying vec3 delta;
`+r.fragmentShader,r.fragmentShader=r.fragmentShader.replace("#include <map_fragment>",`
        #include <map_fragment>
        vec2 drift=(delta.xz+cameraPosition.xz)/vec2(7190.,2360.);
        vec3 wash=texture2D(map,drift).rgb;
        diffuseColor.rgb*=.72+wash.g*.59;
        diffuseColor.rgb+=vec3(.15,.24,.26)*smoothstep(.62,.87,wash.r);
        ${t===1?`float distanceFog=smoothstep(.03,.28,-normalize(delta).y);
        float alignment=abs(normalize(delta.xz).x+.24)+step(.0,delta.z);
        float ribbon=1.-smoothstep(.0,.055+.077*distanceFog,alignment);
        float sparkle=smoothstep(.13,.33,diffuseColor.g);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.645,.273),ribbon*sparkle);`:""}
      `)},s.rotation.x=-ms/2,s.position.y=0,n.add(s)}const Nr=n=>new te(n);function p_(){const n=ae(1024),t=pe(130);n.fillStyle="#b8cb8b",n.fillRect(0,0,1024,1024);for(let e=0;e<12;e++){let i=-t()*138;const s=e*86;for(;i<1024;){const r=84+t()*160;n.fillStyle=["#decb7c","#a8c174","#b4c278","#91b06b","#c4cd87","#bbc67d","#e5d686","#99b264"][Ur(t()*8)],n.fillRect(i,s,r,86);for(let o=0;o<28;o++)nt(n,"#657443",i+o*r/28,s,i+o*r/28,s+86,1.5,.28);nt(n,"#f7eac0",i,s,i+r,s,2.8,.9),nt(n,"#736744",i,s,i,s+86,1.4,.78),nt(n,"#597047",i+3,s,i+3,s+86,2,.78),i+=r}}return Qt(n,-.6,6e3,130,.91),Be(n,.88),Me(n,!0)}function m_(n,t,e,i){const s=new Map,r=[],o=pe(195),a=Na[e],l=(t===2?["#36535a","#506774","#38636c","#315767"]:["#3c674c","#5a843c","#56794f","#69904e","#84a141"]).map(Nr),c=Nr(a[7]);function h(R,C,P,L){const O=Ur(R/(i?150:8e3))+100*Ur(P/(i?150:8e3));s.has(O)||s.set(O,{treePos:[],treeCols:[],treeUvs:[]});const{treePos:H,treeCols:B,treeUvs:z}=s.get(O),V=l[Ur(o()*l.length)].clone().multiply(c),q=V.clone().multiplyScalar(t===2?3.4:1.49),Q=V.clone().multiplyScalar(.51),j=L*(t===2?.34:.56);for(let rt=0;rt<2;rt++){const G=Ks(rt*ms/2+.47)*j,I=Di(rt*ms/2+.47)*j;H.push(R-G,C,P-I,R-G,C+L,P-I,R+G,C,P+I,R+G,C,P+I,R-G,C+L,P-I,R+G,C+L,P+I),B.push(...Q,...q,...V,...V,...q,...q),z.push(0,0,0,1,1,0,1,0,0,1,1,1)}}const f=Qr("#efe9d7",-.59),d=t===0?p_():qd(a[6],t===2),u=new xe({map:f,vertexColors:!0,side:Ke});u.customProgramCacheKey=()=>"paint"+t+i,u.userData.fields=d,u.onBeforeCompile=R=>{R.uniforms.fields={value:d},R.vertexShader=`varying vec3 wpos;
`+R.vertexShader,R.vertexShader=R.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
wpos=position;`),R.fragmentShader=`uniform sampler2D fields;
varying vec3 wpos;
`+R.fragmentShader,R.fragmentShader=R.fragmentShader.replace("#include <map_fragment>","").replace("#include <color_fragment>",`
      #include <color_fragment>
      vec2 coord=wpos.xz+vec2(-.43,.75)*wpos.y;
      vec3 hatch=texture2D(map,coord/${i?"24.0":"610.0"}).rgb;
      vec3 contour=texture2D(map,(coord.yx+vec2(.21,-.13)*wpos.y)/${i?"6.0":"88.0"}).rgb;
      diffuseColor.rgb *= (hatch*.76+.485) * (contour*.62+.57);
      ${t===1?`
        float wall=smoothstep(70.,360.,wpos.y);
        float tilt=wpos.y*.094+sin(wpos.z*.0035)*1.47+sin(wpos.x*.0097)*.72;
        float erosion=.57*sin(tilt)+.27*sin(tilt*2.22+.5)+.13*sin(tilt*5.23);
        float ink=smoothstep(.05,.19,erosion)*(1.-smoothstep(.12,.64,erosion));
        diffuseColor.rgb*=vec3(1.,.97,.98)-wall*(ink*.128+.092*sin(tilt*.41));
        diffuseColor.rgb+=smoothstep(.35,.6,hatch.b)*.015;
      `:""}
      ${t===2?`
        float ridge=clamp((.56-diffuseColor.r)*3.,0.,1.);
        vec3 pen=texture2D(map,vec2(wpos.x+wpos.z*.34,wpos.y*.41)/850.).rgb;
        diffuseColor.rgb*=mix(vec3(1.),pen*1.05+.087,ridge);
      `:""}

      ${t===0?`vec3 field=texture2D(fields,mat2(.85,.526,-.526,.85)*wpos.xz/${i?"102.0":"3190.0"}).rgb;
        float farmland=(1.-smoothstep(60.,370.,wpos.y))*smoothstep(5.,23.,wpos.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.36+field*vec3(1.73,1.39,3.2)),.87*farmland);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.91,.82),1.-smoothstep(.3,2.1,wpos.y));
      `:`
        // River coordinates live on the terrain mesh, eliminating distant z-fighting.
        float bank=abs(vMapUv.x)-vMapUv.y+(hatch.g-.64)*5.;
        vec3 current=texture2D(fields,wpos.xz/421.).rgb;
        float edge=smoothstep(-16.,-1.,bank)*(1.-smoothstep(-1.,3.,bank));
        current=mix(current,vec3(.90,.97,.99),edge*.65);
        diffuseColor.rgb=mix(current,diffuseColor.rgb,smoothstep(-2.,2.,bank));
      `}
    `)};const S=[["#e4d29b","#adc877","#729950","#627b54","#547781","#e9c885"],["#e2ae7a","#c77047","#ae543e","#8d483c","#744241","#f8c276"],["#dbe9ee","#fefdf0","#b1ccdf","#7596b9","#466279","#fefefa"]][t].map(Nr),[T,M,m,p,y,x]=S,g=i?1:8,_=i?3:85,E=i?210:62,w=Nr("#ffffff"),v=(R,C)=>{const P=Math.sqrt(R*R+C*C);return 19.97+ce(66,119,P)*(1.9+3*en(R/22,C/22))+ce(116,193,P)*(2+6*en(R/62,C/72)+1.8*en(R/20,C/20))},b=i?v:(R,C)=>xa(t,R,C),A=R=>i?R:R+Math.sign(R)*Zs(0,di(R)-20500)**2*.082;for(let R=0;R<g;R++)for(let C=0;C<g;C++){const P=(C-g*.5)*E*_,L=(R-g*.5)*E*_,O=new Je(1,1,E,E),H=O.attributes.position,B=new Float32Array(H.count*3);let z=-1e4;for(let V=0;V<H.count;V++){const q=A(P+V%(E+1)*_),Q=A(L+Ur(V/(E+1))*_),j=b(q,Q);if(z=Zs(z,j),H.setXYZ(V,q,j,Q),t!==0){const rt=ki(Q)*(t===2?1.25:1),G=(63+44*en(30,Q/900))*ce(1950,2490,di(Q-8500));O.attributes.uv.setXY(V,q-rt,G-6)}}if(!(z<0)){for(let V=0;V<H.count;V++){const q=H.getX(V),Q=H.getY(V),j=H.getZ(V),rt=E+1,G=((V%rt===E?b(q+_,j):H.getY(V+1))-(V%rt===0?b(q-_,j):H.getY(V-1)))/(_*2),I=((V>=E*rt?b(q,j+_):H.getY(V+rt))-(V<rt?b(q,j-_):H.getY(V-rt)))/(_*2),N=di(G)+di(I),W=Math.min(1,G*.48+I*.72),Y=i?69:1,J=en(q*Y/870,j*Y/870);let lt=!1;if(t===0?(w.copy(T).lerp(M,ce(1,15,Q)).lerp(m,ce(120,360,Q)).lerp(y,ce(390,980,Q)),Q>13&&(w.lerp(p,ce(.47,.69,J)*.84),lt=J>.61),Q<1.25&&w.lerp(x,.16),i&&w.lerp(y,ce(70,190,Math.sqrt(q*q+j*j))*.83),w.multiplyScalar(Zs(.53,1+W*.89))):t===1?(w.copy(T).lerp(M,ce(43,310,Q)).lerp(m,ce(.43,.98,N)),w.lerp(y,.49*ce(0,.61,-W)),w.lerp(x,.72*ce(.3,1,W)),w.multiplyScalar(.87+.11*Di(Q*.047+J*.5)+.085*Di(Q*.023)+.11*J)):(w.copy(M).lerp(m,ce(.09,.81,N)).lerp(p,ce(.3,1.4,-W)),w.lerp(y,ce(.91,2.02,N)).lerp(x,ce(.16,.85,W)),w.lerp(T,ce(1310,2230,Q)*.31),Q<729&&J>.61&&(w.lerp(y,.35),lt=!0)),lt&&(!i||q*q+j*j>5500)&&(i||di(q)>700||di(j-8500)>2010)&&Zs(di(q),di(j))<21e3&&(t!==2||di(q-1.25*ki(j))>132)&&o()<.68){const Mt=i?2:3;for(let k=0;k<Mt;k++){const Ut=q+(o()-.5)*_,bt=j+(o()-.5)*_;h(Ut,b(Ut,bt)-(i?.45:5),bt,i?.85+o()*3.1:17+o()*24)}}t!==0&&w.multiplyScalar(1.035),w.multiply(c).multiplyScalar(1.066),w.toArray(B,V*3)}O.setAttribute("color",new un(B,3)),n.add(new Ht(O,u))}}if(i)for(let R=0;R<410;R++){const C=o()*ms*2,P=68+o()*49,L=Ks(C)*P,O=Di(C)*P;h(L,v(L,O)-.4,O,1.75+o()*3.1)}if(s.size){const R=ae(128),C=(L,O,H)=>{const B=new Path2D;for(let z=0;z<36;z++){const V=H*(.84+o()*.28),q=z*ms/18;B.lineTo(L+Ks(q)*V,O+Di(q)*V)}B.closePath(),R.fillStyle=o()<.5?"#efe9be":"#f7f5e5",R.fill(B),R.lineWidth=1.7,R.strokeStyle="#716f5b",R.stroke(B)};if(R.fillStyle="#866958",R.fillRect(59,43,10,85),t===2)for(let L=5;L>0;L--){const H=L*15-11,B=L*6+9;R.beginPath(),R.moveTo(64,H-5),R.lineTo(64+B,H+39),R.lineTo(64,H+32),R.lineTo(64-B,H+39),R.closePath(),R.fillStyle="#dddcca",R.fill(),R.strokeStyle="#73685b",R.stroke()}else{for(let L=0;L<15;L++){const O=L*2.3,H=24+o()*14;C(64+Ks(O)*H,58+Di(O)*H,18+o()*10)}C(59,48,25)}R.globalCompositeOperation="source-atop",Qt(R,-.48,290,38,1.68),Be(R,1.4);const P=new xe({map:Me(R),alphaTest:.34,vertexColors:!0,side:Ke});for(const{treePos:L,treeCols:O,treeUvs:H}of s.values()){const B=new _e;B.setAttribute("position",new Wt(L,3)),B.setAttribute("color",new Wt(O,3)),B.setAttribute("uv",new Wt(H,2)),B.computeBoundingSphere();const z=new Ht(B,P);r.push(z),n.add(z)}}return r}function Hh(n,t=0,e=0,i=!1){const s=new Ae;s.name="Painted landscape",n.add(s);const r=Na[e];n.background=new te(r[2]);const o=n.fog=new Ca(r[2],i?.0042:e===5?111e-6:69e-6),a=new Pd(r[7],16772310,2.05),l=new Dd(r[7],1.9);l.position.set(-30,50,-24),s.add(a,l);const c=h_(s,e,i),h=o.density,f=o.color.clone(),d=Nr(r[3]),u=e===5?d_(s):null,S=m_(s,t,e,i);return!i&&t===0&&u_(s,e),c_(s,i),{update(T,M){if(!i)for(const p of S){const y=p.geometry.boundingSphere;p.visible=y.center.distanceTo(T.position)<y.radius+17500}const m=c(T)||0;o.density=h+.00165*m,o.color.copy(f).lerp(d,m*.94),u&&u(T.position,M)},dispose(){s.removeFromParent(),n.fog===o&&(n.fog=null);const T=new Set,M=m=>{m&&!T.has(m)&&(m.dispose(),T.add(m))};s.traverse(m=>{if(m.isInstancedMesh&&m.dispose(),M(m.geometry),m.material)for(const p of[m.material].flat())M(p.map),M(p.userData.fields),M(p)})}}}const Vn=9.80665,Ii=Math.PI,Yd=21.8,se=(n,t,e)=>Math.max(t,Math.min(e,n)),Fc=n=>Math.atan2(Math.sin(n),Math.cos(n)),Mr=(n,t,e)=>Math.max(0,xa(n,t,e)),Xt=(n,t,e)=>new Z(n,t,e);function g_(n,t){return Math.abs(n)<40&&Math.abs(t-8500)<=1350}const Js=[{name:"J-10C",type:"quill",mass:7900,area:35,thrust:65500,induced:.089,cd:.021,rollRate:3.8,response:1.16,limit:9,maxHp:76,gun:420,ir:4,radar:2,flares:24},{name:"J-35",type:"compass",mass:11700,area:48,thrust:101e3,induced:.106,cd:.02,rollRate:3.05,response:1,limit:9,maxHp:105,gun:500,ir:4,radar:4,flares:30},{name:"J-20",type:"ruler",mass:17400,area:66,thrust:171e3,induced:.138,cd:.018,rollRate:2.55,response:.88,limit:8.5,maxHp:148,gun:600,ir:4,radar:6,flares:40}],__={ink:{name:"Ink Blot",jet:1,maxHp:62,ir:2,radar:1,flares:12},bomber:{name:"Paperweight",jet:2,mass:57e3,area:238,thrust:288e3,cd:.028,limit:3.2,response:.53,rollRate:1.1,maxHp:116,gun:900,ir:0,radar:0,flares:16},scout:{name:"侦察机",jet:0,maxHp:40,gun:0,ir:0,radar:0,flares:6},ace:{name:"王牌",jet:0,maxHp:92,gun:900,ir:0,radar:0,flares:0}},v_=(n,t,e)=>n+se(t-n,-e,e),Vh=(n,t,e)=>n.set(Math.cos(e)*Math.sin(t),Math.sin(e),-Math.cos(e)*Math.cos(t));function $d(n){const{yaw:t,pitch:e,roll:i}=n;Vh(n.forward,t,e),n.right.set(Math.cos(t),0,Math.sin(t)).applyAxisAngle(n.forward,i),n.up.crossVectors(n.right,n.forward),Vh(n.vel,t,n.gamma).multiplyScalar(n.speed)}function Kn(n,t,e,i,s,r){const o=__[t],a=o?o.jet:t,l={...Js[a],...o},c={...l,jet:a,type:o?t:l.type,team:r,id:n.next++,pos:e,prev:e.clone(),vel:Xt(),forward:Xt(),right:Xt(),up:Xt(),speed:s,yaw:i,prevYaw:i,pitch:0,prevPitch:0,gamma:0,roll:0,prevRoll:0,aoa:0,throttle:s?.48:0,ab:!1,g:1,stall:!1,gear:!s,onGround:!s,agl:e.y-Mr(n.map,e.x,e.z),fuel:1,hp:l.maxHp,triggerAt:0,launchAt:n.time+3+n.next%4,flareAt:0,lastHit:-5,gunFx:-1,guide:{},lastThink:-2};return $d(c),n.planes.push(c),c}function Ma(n,t,e,i=!0,s=0){const r=t.x-n.pos.x,o=t.z-n.pos.z,a=Math.hypot(r,o),l=Fc(Math.atan2(r,-o)-n.yaw);let c=se(Math.atan2(t.y-n.pos.y,Math.max(110,a)),-.68,.72),h=0;if(i)for(let m=1;m<=5;m++){const p=m*1.1,y=Mr(s,n.pos.x+n.vel.x*p,n.pos.z+n.vel.z*p),x=Math.atan2(y+110-n.pos.y,n.speed*(p+.45));x>c&&(c=Math.min(1,x),h=Math.max(h,x-n.gamma))}const f=se((n.speed-55)/62,.4,1)*n.response,d=se(l*1.55*n.speed*Math.cos(n.gamma)/Vn,-n.limit,n.limit)*f,u=Math.cos(n.gamma)+se((c-n.gamma)*n.speed*(1.6+h)/Vn,-3.7,7);let S=se(Math.atan2(d,Math.max(.5,u)),-1.44,1.44);h>.14&&(S*=.45);const T=n.speed-e,M=.09+.3*(e/280)**2+(n.gear?.13:0)+.85*Math.sin(c);return{load:u/Math.cos(S),bank:S,throttle:se(M-T*.055,0,1),brake:T>7||c<-.1&&T>1,yaw:se(l*4,-1,1)}}function Gh(n,t,e,i){t.prev.copy(t.pos),t.prevPitch=t.pitch,t.prevYaw=t.yaw,t.prevRoll=t.roll;const s=t.speed,r=t.pos.y,o=i.bank!=null;t.throttle=t.fuel>0?se(o?i.throttle:t.throttle+(i.throttle||0)*e*.6,0,1):0,t.ab=t.throttle>.88;const a=Math.exp(-Math.max(0,r)/9300),l=.5*1.225*a*s*s*t.area,c=t.mass*Vn,h=t.thrust*(Math.min(1,t.throttle/.88)+Math.max(0,t.throttle-.88)*4.6)*a**.69;t.fuel=Math.max(0,t.fuel-e*(t.throttle*82e-5+(t.ab?.0021:0)));const f=i.yaw||0,d=i.pitch||0,u=o?i.bank:1.46*se(i.roll||0,-1,1),S=t.onGround?0:u;t.roll=v_(t.roll,S,e*t.rollRate*Math.min(1,Math.abs(S-t.roll)*2.6));const T=Math.cos(t.gamma),M=Math.sin(t.gamma),m=T/Math.max(.1,Math.cos(t.roll)),p=se(o?i.load:m+d*(d>=0?t.limit:4.5)*t.response,-3.5,t.limit),y=.14+(t.gear?.17:0),x=se((p*c-l*y)/Math.max(1,4.55*l+h),-.225,t.gear?.256:.365),g=t.onGround&&s>=69&&(d>.05||o&&i.load>1.01),_=t.onGround&&!g?0:x;t.aoa+=(_-t.aoa)*(1-Math.exp(-e*12*t.response));const E=Math.max(0,t.aoa-.286),w=y+4.55*t.aoa-10*E,v=l*w,b=.019*se((s-285)/95,0,1),A=l*(t.cd+t.induced*w*w+b+(t.gear?.028:0)+(i.brake?.105:0)+E*.7);t.stall=!t.onGround&&(E>.014||l*1.45<c*.9);const R=(h*Math.cos(t.aoa)-A)/t.mass-Vn*M,C=(v+h*Math.sin(t.aoa))/t.mass;if(t.g=C/Vn,t.onGround?(t.g=1,t.speed=Math.max(0,s+e*(R-(i.brake?6.8:.32))),t.yaw+=(f+(i.roll||0))*Math.min(s*.048,.61)*e,g&&C>Vn*1.03&&(t.onGround=!1,t.gamma=.018,t.pos.y+=.02)):(t.speed=Math.max(25,s+R*e),t.gamma=se(t.gamma+e*(C*Math.cos(t.roll)-Vn*T)/Math.max(40,s),-1.26,1.18),t.yaw+=e*(C*Math.sin(t.roll)/Math.max(40,s*T)+(o?0:f*.17))),t.pitch=se(t.gamma+t.aoa*Math.cos(t.roll),-1.4,1.4),$d(t),t.pos.addScaledVector(t.vel,e),t.agl=t.pos.y-Mr(n.map,t.pos.x,t.pos.z),t.agl<=1.8001||t.onGround){const P=g_(t.pos.x,t.pos.z),L=t.vel.y<-8.8||Math.abs(t.roll)>.3||s>113||Math.abs(Math.sin(t.yaw))>.27;if(!P||!t.gear||!t.onGround&&L){n.destroy(t,P?t.gear?"着陆过重或偏离跑道":"起落架未放下":"撞击地面");return}t.onGround||(n.fx("touchdown",t),t.onGround=!0),t.gamma=0,t.pos.y=Yd,t.agl=1.8}}let Ll;function x_(){if(!Ll){const t=ae(512),e=pe(96);t.translate(256,256),t.fillStyle="#243550",t.beginPath();const i=[[0,-226],[20,-155],[31,-80],[42,-59],[156,79],[159,111],[42,78],[30,120],[82,188],[77,211],[29,191],[21,210],[0,211]];for(const[s,r]of i)t.lineTo(s,r);for(const[s,r]of i.reverse())t.lineTo(-s,r);t.closePath(),t.shadowBlur=13,t.shadowColor="#243550",t.fill(),t.shadowBlur=0,t.globalCompositeOperation="destination-out";for(let s=0;s<1350;s++){t.globalAlpha=e()*.66,t.lineWidth=.4+e()*2;let r=e()*400-235,o=e()*490-245;t.beginPath(),t.moveTo(r,o),t.lineTo(r+75,o-34-e()*8),t.stroke()}Ll=Me(t)}const n=new Ht(new Je(17,17),new xe({map:Ll,transparent:!0,opacity:.54,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));return n.rotation.x=-Math.PI/2,n}const M_={quill:0,compass:1,ruler:2,ink:3,bomber:4,scout:5,ace:6},sa=(n,t,e)=>n+(t-n)*e;function y_(n,t,e,i,s){n.position.lerpVectors(t.prev,t.pos,e),n.rotation.set(sa(t.prevPitch,t.pitch,e),-sa(t.prevYaw,t.yaw,e),-sa(t.prevRoll,t.roll,e),"YXZ"),Wd(n,t.gear,t.ab,t.ir,t.radar,i,s)}function S_(n){const t=new Ae,e=new Map;if(n.balloons.length){const i=ae(320),s=pe(45);i.fillStyle="#ed3323",i.fillRect(0,0,320,320),i.fillStyle="#ffefc0",i.fillRect(0,183,320,40),Qt(i,-.89,1900,44,1.7);for(let a=0;a<690;a++){i.strokeStyle=s()>.6?"#92262c59":"#ffd29d77",i.beginPath();let l=s()*320,c=s()*320;i.moveTo(l,c),i.lineTo(l+s()*14,c-19),i.stroke()}const r=new j0({map:Me(i)}),o=new xe({color:6758189,side:Ve});for(let a of n.balloons){const l=new Ae,c=new Ht(new vr(a.radius,32,20),r),h=new Ht(c.geometry,o);h.scale.setScalar(1.04);const f=new Td(new _e().setFromPoints(Array.from({length:24},(d,u)=>Xt(3*Math.sin(u*.6),-26-u*2.4,0))),new In({color:3552598}));l.add(c,h,f),l.position.copy(a.pos),l.scale.y=1.15,t.add(l),e.set(a,l)}}for(const i of n.rings){const s=ae(256);s.fillStyle="#ffc720",s.fillRect(0,0,256,256),s.fillStyle="#fff8e6",s.fillRect(64,0,21,256),s.fillRect(97,0,8,256),Qt(s,.8,1320,55,2);const r=Me(s,!0);r.repeat.x=10;const o=new Ht(new Jr(i.radius,7,10,96),new xe({map:r}));o.add(new Ht(new Jr(i.radius,8.8,10,96),new xe({color:4271925,side:Ve}))),o.position.copy(i.pos),o.quaternion.setFromUnitVectors(Xt(0,0,1),i.normal),t.add(o),e.set(i,o)}return{group:t,update(){for(let[i,s]of e)s.visible=n.balloons.includes(i)||n.rings.includes(i),i.type||s.material.color.set(i===n.rings[0]?16777215:11847903)},dispose(){t.traverse(i=>{var s,r,o,a;(s=i.geometry)==null||s.dispose(),(o=(r=i.material)==null?void 0:r.map)==null||o.dispose(),(a=i.material)==null||a.dispose()})}}}let b_=class{constructor(t){this.renderer=t||new Od({canvas:document.getElementById("sky"),antialias:!0,powerPreference:"high-performance"}),this.camera=new wn(42,1,.38,5e4),this.hangar=new ua,this.airfield=Hh(this.hangar,0,0,!0),this.ground=x_(),this.hangar.add(this.ground),this.roster=new Map,this.stores=new Map,this.camDir=Xt(),this.camUp=Xt(),this.cameraGoal=Xt(),this.zoom=0}resize(t){const e=Math.min([.8,1.35,2][t],devicePixelRatio);this.renderer.setPixelRatio(Math.min(e,Math.sqrt(41e5/(innerWidth*innerHeight)))),this.renderer.setSize(innerWidth,innerHeight,!1),this.dirty=!0,this.camera.aspect=innerWidth/innerHeight,this.camera.clearViewOffset()}select(t){var e;this.dirty=!0,(e=this.display)==null||e.removeFromParent(),this.display=kh(t),this.display.position.y=21.8,this.hangar.add(this.display),this.ground.visible=!0,this.ground.scale.copy(this.display.scale),this.ground.position.set(.45,20.044,.55),this.angle=0,this.size=[1,1.116,1.31][t]}menu(t,e){var r;const i=this.camera;this.display.rotation.y=this.angle,this.ground.rotation.set(-Math.PI/2,this.angle,0,"YXZ");const s=e?Math.max(17.7,i.aspect*33.5):29.4;this.lastAngle===this.angle&&!this.dirty||(this.lastAngle=this.angle,this.dirty=!1,i.fov=360/Math.PI*Math.atan(s/50.48/i.aspect),i.position.set(-21*this.size,22.9+4.7*this.size,-14*this.size),i.up.set(0,1,0),i.lookAt(0,22.85,0),e?i.setViewOffset(innerWidth,innerHeight,0,innerHeight*(i.aspect<.75?.201:.215),innerWidth,innerHeight):(r=i.view)!=null&&r.enabled&&i.clearViewOffset(),i.updateProjectionMatrix(),this.airfield.update(i,t),this.renderer.render(this.hangar,i))}start(t){this.stop();const e=this.scene=new ua;this.world=Hh(e,t.map,[0,1,2,3,4,5,4][t.mission]),this.props=S_(t),e.add(this.props.group,this.ground),this.camera.clearViewOffset(),this.camDir.copy(t.player.forward),this.camUp.set(0,1,0),this.zoom=0,this.lastView=-1}stop(){this.scene&&(this.world.dispose(),this.props.dispose(),this.hangar.add(this.ground),this.ground.material.opacity=.54,this.roster.clear(),this.stores.clear(),this.scene=null)}fly(t,e,i,s,r,o){var m,p;const a=t.player,l=this.camera;for(let[y,x]of this.roster)t.planes.includes(y)||(x.removeFromParent(),this.roster.delete(y));for(let y of t.planes){if(!this.roster.has(y)){const g=kh(M_[y.type]);this.scene.add(g),this.roster.set(y,g)}const x=this.roster.get(y);x.visible=y!==a||s!==1,y_(x,y,i,t.time,a.pos.distanceTo(y.pos))}for(const[y,x]of this.stores)t.missiles.includes(y)||(x.removeFromParent(),this.stores.delete(y));for(const y of t.missiles){if(!this.stores.has(y)){const _=(m=(this.roster.get(y.owner)||this.roster.get(a)).getObjectByName(y.kind.toLowerCase()))==null?void 0:m.clone();if(!_)continue;this.scene.add(_),this.stores.set(y,_)}const x=this.stores.get(y);x.position.lerpVectors(y.prev,y.pos,i),x.quaternion.setFromUnitVectors(Xt(0,0,-1),y.vel.clone().normalize()),x.visible=y.pos.distanceToSquared(a.pos)<1050**2}const c=this.roster.get(a),h=c.position;this.ground.position.set(h.x+.55,Math.max(0,xa(t.map,h.x,h.z))+.225,h.z+.45),this.ground.rotation.set(-Math.PI/2,c.rotation.y,0,"YXZ"),this.ground.material.opacity=.56*Math.max(0,1-a.agl/180),this.ground.visible=this.ground.material.opacity>.005;let f=Xt(0,0,-1).applyQuaternion(c.quaternion),d=Xt(0,1,0).applyQuaternion(c.quaternion);const u=this.lastView!==s;this.lastView=s,this.zoom=sa(this.zoom,r?1:0,1-Math.exp(-e*14));const S=(a.stall?.036:a.ab?.009:0)*(o?1:0),T=l.aspect,M=T<1;if(l.fov=(s===1?72:56+(M?14:0)+se((a.speed-120)/30,0,9))*(1-.52*this.zoom),s===1)l.position.copy(h).addScaledVector(f,3.1).addScaledVector(d,1.09),l.quaternion.copy(c.quaternion),l.rotateX(S*.12*Math.sin(t.time*39));else{const y=s===2?((p=t.target)==null?void 0:p.pos)||t.waypoint:null;let x=y?y.clone().sub(h).normalize():f;const g=u||y?1:1-Math.exp(-e*7);this.camDir.lerp(x,g).normalize(),this.camUp.lerp(y?Xt(0,1,0):Xt(0,1,0).lerp(d,.46),u?1:1-Math.exp(-e*5)).normalize();const _=(22+Math.min(11,a.speed*.026))*(1+a.jet*.11)*(M?Math.min(1.84,1/T):1),E=_*(y?.28:.22)*(1-.4*this.zoom);l.position.copy(h).addScaledVector(this.camDir,-_).addScaledVector(this.camUp,E),l.position.y=Math.max(l.position.y,xa(t.map,l.position.x,l.position.z)+2.45,2.45),l.up.copy(this.camUp),this.cameraGoal.copy(h).addScaledVector(y?x:f,_*(y?2.6:1.95)).addScaledVector(this.camUp,_*(y?.14:.045)),this.cameraGoal.x+=S*Math.sin(t.time*53)*7,this.cameraGoal.y+=S*Math.cos(t.time*38)*8,l.lookAt(this.cameraGoal)}l.updateProjectionMatrix(),l.updateMatrixWorld(),this.props.update(),this.world.update(l,t.time),this.renderer.render(this.scene,l)}};const ue="#192d43",fn="#fff9df",Ln="#101f35",Lr="#ffc220",Dl="#124887",Oo="#cb3929",E_={heli:[["#85924d","#54683e","#bfca69","#ffc321","#274569","07"],["#ddb46b","#ab7142","#f4d49d","#ca3426","#193655","19"],["#668fba","#355384","#bcd8e6","#f69a23","#143655","31"]],tank:[["#e5b361","#a97442","#ffe19f","#1960a6","#ffe395","04"],["#819455","#455d3d","#c2ca78","#ffbf15","#31415e","12"],["#dae1ee","#7191af","#f9f5de","#d63222","#475c7a","26"]]},T_=["#a06160","#743e4a","#d49989","#c92827","#292f44","13"],cf={skin:[8,8,1008,412],unit:[1032,8,1008,412],pilot:[8,436,496,414],glass:[520,436,496,414],vent:[1032,436,496,414],badge:[1544,436,496,414],wheel:[8,866,496,496],shield:[520,866,496,496],fan:[1032,866,496,496],wing:[1544,866,496,496],blade:[8,1378,1008,190],rocket:[1032,1378,1008,190]},jd=["base","shadow","light","accent","contrast","steel","ink","rubber","paper","black","lens","red","lamp","navy","gold","track"];jd.forEach((n,t)=>cf[n]=[8+t%8*256,1584+Math.floor(t/8)*232,240,214]);let Il;function w_(){if(!Il){const n=ae(512);n.fillStyle="#8d92a0",n.fillRect(0,0,512,512),Qt(n,-.56,6200,121,1.45,19,[fn,"#fffaf7","#091427","#233655"],1.06),Qt(n,.72,1390,78,1.25,8,[fn,ue],.71),Be(n,1.05),Il=n.canvas}return Il}function A_(n,t,e=!1){const i=pe(33291),s=ae(2048),[r,o,a,l,c,h]=e?T_:E_[n][t],f=[r,o,a,l,c,"#8499b1",ue,"#242d3c",fn,Ln,"#52ced9",Oo,"#ffffc1",Dl,Lr,"#485267"];s.lineCap="round",s.lineJoin="round",s.fillStyle=o,s.fillRect(0,0,2048,2048);const d=(w,v,b,A,R)=>{s.fillStyle=w,s.fillRect(v,b,A,R)},u=(w,...v)=>kt(s,v,w);function S(w,v,...b){kt(s,b,null,w,v)}function T(w,v,b,A,R=null,C=4){s.beginPath(),s.arc(v,b,A,0,Math.PI*2),s.fillStyle=w,s.fill(),R&&(s.lineWidth=C,s.strokeStyle=R,s.stroke())}const M=(w,v,b=4)=>{T(ue,w,v,b),T(fn,w-b*.29,v-b*.38,b*.5)},m=(w,v,b,A,R=14,C=3.1)=>{for(let P=0;P<=R;P++)M(w+(b-w)*P/R,v+(A-v)*P/R,C)},p=(w,v,b,A,R=fn,C="Arial Black")=>{s.fillStyle=R,s.font="italic 900 "+A+'px "'+C+'", sans-serif',s.textAlign="center",s.fillText(w,v,b)};function y(w,v,b,A){s.strokeStyle=a,s.lineWidth=3,s.strokeRect(w+2,v+2,b,A),s.strokeStyle=ue,s.lineWidth=2,s.strokeRect(w,v,b,A);for(const R of[w+9,w+b-9])for(const C of[v+9,v+A-9])M(R,C)}function x(w,v,b=0){for(const[A,R,C]of[[0,1,l],[.19,.42,c],[.47,.5,fn]])u(C,w+A*v,0,w+R*v,0,w+R*v+b,512,w+A*v+b,512)}function g(w,v,b,A){s.save(),s.beginPath(),s.rect(w,v,b,A),s.clip();for(let R=-A;R<b;R+=2+i()*5)s.globalAlpha=i()*.32+.05,S(ue,.75+i()*2,w+R,v+A,w+R+A,v),i()>.4&&S(ue,1,w+R,v,w+R+A,v+A);s.restore()}function _(w,v,b){s.save(),s.translate(w,v),s.scale(b/100,b/100),T(fn,0,0,99,ue,4),T(e?Oo:Dl,0,0,88),n==="tank"?(u(fn,-75,-18,-24,-18,0,-75,24,-18,75,-18,35,18,47,68,0,40,-47,68,-35,18),u(Lr,-26,5,-8,4,0,-15,7,4,24,5,9,15,13,31,0,22,-13,31,-10,15)):(u(fn,-74,28,62,-55,28,55,-8,21,34,-22,-26,17),u(Lr,-13,27,22,-10,-16,48)),s.restore()}function E(w,v,b){const[A,R,C,P]=cf[w];s.save(),s.translate(A,R),s.beginPath(),s.rect(-5,-5,C+10,P+10),s.clip(),d(v,-6,-6,C+12,P+12),b==null||b(C,P),s.restore()}jd.forEach((w,v)=>E(w,f[v],(b,A)=>{[1,5,6,7,9,15].includes(v)&&g(0,0,b,A)})),E("skin",r,(w,v)=>{u(o,-10,321,296,380,506,324,830,354,w,275,w,v+10,-10,v+10),u(a,-10,0,327,18,482,56,793,3,1040,8,1030,-10,-10,-10);for(let b of[16,242,458,858,990])S(ue,2,b,0,b+3,412),m(b+12,14,b+16,400,12);y(54,56,148,148),y(271,68,155,239),x(747,84,-46),_(594,178,81),p(h,344,232,95),m(24,394,991,394,35),m(21,17,986,17,35),g(0,353,w,v-353);for(let b=0;b<5;b++)d(Ln,896,186+b*21,77,10),d(a,896,196+b*21,77,2);u(Oo,98,102,157,102,129,151),u(fn,109,111,145,111,128,141)}),E("unit",r,(w,v)=>{u(a,0,0,w,0,w,39,227,77,12,45),u(o,0,349,300,319,w,332,w,v,0,v),x(738,141,-65),y(22,34,935,344),m(33,46,942,46,32),m(31,364,942,364,35),S(ue,2,380,0,380,410),S(ue,2,895,0,895,410);const b=n==="tank"?239:201,A=n==="tank"?209:247;p(h,b+5,299,A,ue),p(h,b,291,A,fn),p(n==="tank"?"M4":"AH-64",533,195,97,ue),p("P E N C I L",530,266,41,fn),g(0,336,w,76)});for(const w of[!1,!0])E(w?"pilot":"glass",Dl,(v,b)=>{const A=s.createLinearGradient(v*.26,0,v*.46,b);["#235183","#468ebb","#80b1cd","#1a3962","#13233d"].forEach((R,C)=>A.addColorStop(C*.25,R)),d(A,-4,-4,v+8,b+8),w&&(u(Ln,252,410,305,90,395,56,428,110,455,410),u(ue,121,410,144,303,182,246,262,252,319,312,347,420),T(ue,226,180,87),u("#7696ad",142,180,172,109,225,89,275,103,309,153,306,213,243,242,176,213),u("#b4cddd",154,149,175,109,230,92,269,105,274,121,185,150),u(Ln,139,157,230,145,203,218,153,218,134,187),u("#5bb6e5",159,166,208,160,162,185),T(ue,253,194,34),T("#6c8faf",253,194,23),S(Ln,13,254,198,221,245,155,230),S("#537594",19,258,268,217,389),S("#76a4c7",6,218,320,188,355),u(Ln,0,415,0,292,86,306,114,410)),g(0,298,v,120),u("#ecffff67",14,-8,103,-8,-32,298,-10,78),u("#d4fbff92",340,0,394,-6,163,420,103,417),u("#ffffff92",415,0,428,0,204,414,184,416),S(fn,5,16,35,332,14),S("#95ecff",4,34,49,149,42),y(3,3,v-7,b-7)});return E("vent",o,(w,v)=>{y(6,6,w-12,v-12),d(Ln,26,21,w-52,v-42);for(let b=0;b<13;b++){let A=34+b*34;u(r,A,32,A+18,32,A+9,380,A-7,380),S(a,3,A+18,34,A+10,372)}S(ue,10,20,184,w-25,184),S(a,2,20,181,w-25,181)}),E("badge",r,(w,v)=>{x(331,97,17),_(180,152,100),p(h,176,350,136,ue),S(ue,3,465,20,465,414),m(450,41,452,392),g(0,370,w,v-370)}),E("wheel",o,(w,v)=>{T(r,248,248,233,ue,12),T(o,248,248,189,a,14);for(let b=0;b<10;b++)s.save(),s.translate(248,248),s.rotate(Math.PI*b*.2),T(ue,0,-154,29),T(Ln,0,-158,24),u(r,0,-82,31,-103,57,-188,44,-110,32,-65),s.restore();T(r,248,248,111,ue,6);for(let b=0;b<8;b++){let A=b*Math.PI/4;M(248+86*Math.cos(A),248+86*Math.sin(A),12)}T(a,248,248,56,ue,4),T(o,248,248,34)}),E("shield",r,(w,v)=>{u(a,0,0,w,0,w-33,28,28,36,0,v),u(o,w-20,0,w,0,w,v,0,v,42,v-42,w-35,v-41),g(0,v-41,w,42),y(29,36,w-58,v-75);for(const b of[65,431])for(const A of[78,413])M(b,A,16);for(let b=0;b<4;b++)S(ue,3,114,352+b*11,207,352+b*11);S(ue,6,362,343,380,370,342,370,362,343)}),E("fan",Ln,()=>{for(let w=0;w<16;w++)s.save(),s.translate(248,248),s.rotate(Math.PI/8*w),u("#415568",-20,36,44,200,82,225,9,75),S("#718498",5,68,208,15,80),s.restore();T(ue,248,248,64,"#92a3ad"),T("#8097a8",248,248,42)}),E("wing",r,(w,v)=>{d(o,0,v-114,w,114),g(0,v-102,w,102),y(3,3,w-7,v-7),x(367,93),m(6,21,w-9,21,19),S(ue,4,0,382,w,382),_(201,196,107)}),E("blade","#394a5a",(w,v)=>{d("#8796a2",0,0,w,37),d(Ln,0,v-30,w,30),d(Lr,w-92,-4,99,v+10),d(ue,w-82,0,16,v),d(fn,w-142,0,16,v),d(r,0,0,190,v),S(fn,2,0,12,w,12);for(let b=82;b<920;b+=140)S(Ln,1,b,0,b,v)}),E("rocket","#d4d6c8",(w,v)=>{d("#919fa4",0,121,w,69),d(ue,39,0,18,v),d(Lr,60,0,27,v),d(Oo,687,0,22,v),d(Ln,745,0,17,v),p("F-4",435,126,72,ue)}),s.globalCompositeOperation="overlay",s.globalAlpha=.95,s.fillStyle=s.createPattern(w_(),"repeat"),s.fillRect(0,0,2048,2048),Me(s)}const Ul=new Map,$e=[-1,1],ya=Math.PI*2,Bo=n=>new Z(...n),kc=[[0,0],[1,0],[1,1],[0,1]],Oc=[[1,0],[0,0],[0,1],[1,1]];function Hn(n,t,e){const i=new Ae;return i.name=t,i.position.set(...e),n.add(i),i}function R_(n,t,e){const i=new Ae,s=new xe({map:A_(n,t,e),side:Ke,vertexColors:!0,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}),r=new In({color:1450035});let o=[],a=[],l=[],c=[];function h(p=i){const y=new _e;if(y.setAttribute("position",new Wt(o,3)),y.setAttribute("uv",new Wt(a,2)),y.setAttribute("color",new Wt(l,3)),p.add(new Ht(y,s)),c.length){const x=new _e;x.setAttribute("position",new Wt(c,3)),p.add(new si(x,r))}o=[],a=[],l=[],c=[]}function f(...p){for(let y=1;y<p.length;y++)c.push(...p[y-1],...p[y])}function d(p,y="base",x=1,g=!0,_=kc){const[E,w,v,b]=cf[y];for(let A=2;A<p.length;A++)for(const R of[0,A-1,A]){const[C,P]=_[R];o.push(...p[R]),a.push((E+C*v)/2048,1-(w+P*b)/2048),l.push(x,x,x)}g&&f(...p,p[0])}function u([p,y,x],[g,_,E],w="base",v=w,b=w,A=w,R=!0){g/=2,_/=2,E/=2;const C=[p-g,y+_,x-E],P=[p+g,y+_,x-E],L=[p+g,y+_,x+E],O=[p-g,y+_,x+E],H=[p-g,y-_,x-E],B=[p+g,y-_,x-E],z=[p+g,y-_,x+E],V=[p-g,y-_,x+E];d([C,P,L,O],A,1,!1),d([H,B,z,V],w,.44,!1),d([C,O,V,H],v,.93,!1),d([L,P,B,z],v,.84,!1),d([P,C,H,B],b,.98,!1),d([O,L,z,V],b,.72,!1),R&&(f(C,P,L,O,C,H,B,z,V,H),f(P,B),f(L,z),f(O,V))}function S(p,y,x,g="base",_=10,E=x,w=g,v=g,b=!0){const A=Bo(y).sub(Bo(p)).normalize(),R=Math.abs(A.y)>.97?new Z(0,0,1):new Z(0,1,0),C=new Z().crossVectors(A,R).normalize();R.crossVectors(C,A);const P=[],L=[],O=[],H=[];for(let B=0;B<_;B++){const z=ya*(B+.5)/_,V=Math.cos(z),q=Math.sin(z),Q=R.clone().multiplyScalar(q).addScaledVector(C,V);P.push(Bo(p).addScaledVector(Q,x).toArray()),L.push(Bo(y).addScaledVector(Q,E).toArray()),H.push(.74+.27*Q.y-.085*Q.x-.07*Q.z),O.push([.5+V*.5,.5-q*.5])}for(let B=0;B<_;B++){const z=(B+1)%_;d([P[B],L[B],L[z],P[z]],g,(H[B]+H[z])*.5,!1),b&&_<=8&&B%2===0&&f(P[B],L[B])}w&&d(P,w,.96,b,O),v&&d(L,v,.85,b,O)}function T(p,y,x=.04,g="ink"){S(p,y,x,g,6,x,g,g,!1)}function M(p,y,x=[],g="shadow"){let _;y.forEach(([E,w,v,b,A=b*.7],R)=>{const C=v-w,P=[[-A,v],[A,v],[b,v-.2*C],[b,w+.22*C],[A,w],[-A,w],[-b,w+.22*C],[-b,v-.2*C]].map(([L,O])=>[L+p,O,E]);if(_){const L=x[R-1]||"base",O=[1,.96,.8,.62,.42,.57,.96,1];for(let H=0;H<8;H++){const B=(H+1)%8;d([_[H],P[H],P[B],_[B]],H===2||H===6?L:H===0?"light":H>=3&&H<=5?"shadow":"base",O[H],!1,H===2?Oc:H===6?[[0,1],[1,1],[1,0],[0,0]]:kc),H!==4&&H!==3&&f(_[H],P[H])}}f(...P,P[0]),(!_||R===y.length-1)&&d(P,g,.85,!1,P.map(([L,O])=>[(L-p)/b*.5+.5,(v-O)/C])),_=P})}function m(p,y,x="base",g="light"){const _=p.length;for(const E of[p,y]){const w=E.map(R=>R[0]),v=E.map(R=>R[2]),b=Math.min(...w),A=Math.min(...v);d(E,E===p?"shadow":g,E===p?.54:1,!0,E.map(([R,C,P])=>[(R-b)/(Math.max(...w)-b),(P-A)/(Math.max(...v)-A)]))}for(let E=0;E<_;E++){const w=(E+1)%_;d([y[E],y[w],p[w],p[E]],Array.isArray(x)?x[E]:x,.87+.08*Math.sin(E*ya/_),!1,Oc),f(y[E],p[E])}}return{group:i,face:d,line:f,box:u,tube:S,rod:T,finish:h,shell:M,slab:m}}function C_(n,t){const{group:e,face:i,line:s,box:r,tube:o,rod:a,finish:l,shell:c,slab:h}=n;c(0,[[-6.73,1.36,1.84,.36],[-5.9,1.12,2.07,.68],[-4.9,1,2.06,.78],[-2.95,.92,2.15,.86],[-1.26,.87,2.34,.94],[.92,.98,2.44,.86],[2.18,1.39,2.51,.68],[2.56,1.6,2.47,.57]],["base","shield","skin","base","skin","vent","base"]),c(0,[[-2.25,2.02,2.84,.65],[-1.59,2.05,3.47,.75],[-.47,2.1,3.44,.77],[1.29,2.14,3.03,.65],[2.68,2.09,2.44,.43]],["shadow","vent","skin","base"]),c(0,[[1.57,1.56,2.6,.6],[2.9,1.61,2.39,.49],[5.46,1.91,2.5,.295],[6.35,1.99,2.58,.25],[7.37,2.12,2.61,.19]],["vent","unit","accent","base"]);function f(y,x,g,_,E,w,v,b){const A=(I,N,W,Y=v)=>[I*Y,N,W],R=(I,N)=>{a(I,N,.055,"ink"),a([I[0],I[1]+.027,I[2]],[N[0],N[1]+.027,N[2]],.031,"light")},C=[];for(const I of $e){const N=A(I,E,y,v+.05),W=A(I,w,x,v-.11),Y=A(I,w-.04,g,v-.09),J=A(I,E+.06,_,v+.06),lt=A(I,E+.02,x,v+.07),Mt=A(I,b,y,v+.07),k=A(I,b-.04,_,v+.12);if(i([W,Y,J,lt],"pilot",1,!0,I===1?Oc:kc),i([W,lt,N],"glass",.9),i([N,J,k,Mt],"shadow",.99),i([N,lt,J],"base",.92),R(W,Y),R(N,W),R(Y,J),R(N,J),a(W,lt,.036,"ink"),!t){a(lt,[lt[0],lt[1],lt[2]+.32],.034,"accent");const Ut=I*(v+.11);r([Ut,E-.085,g-.2],[.08,.048,.26],"steel");for(const bt of[.07,.78])r([Ut,E-.14,x+bt],[.086,.079,.097],"ink");s([Ut,E-.14,x+.04],[Ut,E-.15,g-.34])}C.push([N,W,Y,J,Mt,k])}const[P,L,O,H,B,z]=C[0],[V,q,Q,j,rt,G]=C[1];i([q,L,P,V],"glass"),i([L,q,Q,O],"base"),i([O,Q,j,H],"shadow"),i([P,V,rt,B],"base"),i([H,j,G,z],"base"),R(P,V),R(L,q),R(O,Q),t||(a([-.19,P[1]+.01,y-.046],[.22,w-.23,x-.244],.02,"ink"),a([.16,w-.28,x-.298],[.35,w-.11,x-.142],.028,"ink"),r([0,w+.014,(x+g)/2],[(v-.17)*2,.053,g-x-.06],"shadow","ink","ink","glass"))}f(-5.83,-4.96,-3.98,-3.45,2.02,2.98,.601,1.69),f(-4.12,-3.28,-1.84,-1.38,2.43,3.51,.673,1.8),o([0,1.34,-6.64],[0,2.1,-6.64],.415,"shadow",12,.415,"ink","ink"),o([-.43,1.61,-6.68],[.43,1.61,-6.68],.399,"shadow",12,.399,"shield","shield"),r([0,1.655,-6.957],[.73,.4,.18],"ink","rubber","black");for(const y of $e){const x=.176*y;o([x,1.66,-7.116],[x,1.66,-7.03],y>0?.14:.119,"steel",12,y>0?.14:.119,y>0?"lens":"navy"),o([x-.04,1.702,-7.128],[x-.04,1.702,-7.115],.031,"lamp",7)}o([-.276,2.044,-6.66],[.276,2.044,-6.66],.262,"base",10,.262,"ink","ink"),r([0,2.082,-6.857],[.396,.231,.16],"rubber","ink","navy"),r([-.052,2.116,-6.946],[.208,.068,.022],"lens"),a([0,1.22,-5.32],[0,1.5,-6.83],.105,"shadow");for(const y of $e){if(c(y*.772,[[-5.21,1.39,1.62,.117],[-4.71,1.266,1.77,.233],[-2.16,1.146,1.814,.33],[-1.07,1.29,1.95,.261]],["accent","skin","vent"]),r([y*.645,1.654,-5.64],[.153,.244,.381],"base","shield","ink"),r([y*.505,1.927,-5.975],[.195,.211,.27],"shadow","base",y<0?"lamp":"lens"),!t){a([y*.549,1.927,-6.06],[y*.62,1.91,-6.935],.026,"ink");for(const b of[-4.75,-3.25])a([y*.884,1.235,b],[y*1.152,1.057,b],.027,"ink"),a([y*.884,1.215,b+.62],[y*1.152,1.057,b+.62],.027,"ink"),a([y*1.152,1.057,b],[y*1.152,1.057,b+.62],.04,"steel")}const x=[y*1.303,.394,-2.63];a([y*.62,1.5,-3.1],x,.116,"shadow"),a([y*.73,1.28,-1.49],x,.097,"ink"),a([y*.943,1.355,-2.384],x,.072,"steel"),a([y*.943,1.355,-2.384],[y*1.156,.819,-2.522],.102,"base"),o([y*1.254,.394,-2.63],[y*1.542,.394,-2.63],.4,"rubber",18,.4,"ink","rubber"),o([y*1.542,.394,-2.63],[y*1.57,.394,-2.63],.222,"steel",14,.215,"ink","wheel");const g=y*1.139,_=2.633;c(g,[[-1.387,2.146,3.122,.467],[-.98,2.069,3.208,.572],[1,2.122,3.178,.542],[1.55,2.198,3.024,.49],[2.156,2.365,2.945,.463]],["base","skin","vent","shadow"],"ink"),o([g,_,-1.53],[g,_,-1.16],.462,"shadow",14,.501,"steel"),o([g,_,-1.604],[g,_,-1.513],.46,"base",14,.455,"light"),o([g,_,-1.62],[g,_,-1.59],.413,"rubber",14,.412,"fan"),o([g,_,-1.69],[g,_,-1.625],.059,"steel",9,.142,"ink"),r([g,2.644,2.145],[.822,.503,.45],"ink","track","black","vent"),r([g,2.684,2.378],[.72,.304,.041],"black");for(const b of[-1,0,1])r([g+b*.19,2.683,2.402],[.048,.285,.082],"track","ink","steel");if(!t){r([g,3.204,-.275],[.51,.11,.75],"base","shadow","ink","vent"),a([g+y*.475,2.94,-.945],[g+y*.445,2.925,.9],.021,"light"),r([g+y*.579,2.611,-.78],[.078,.155,.248],"shadow","red");for(let b=0;b<4;b++)r([g+y*.53,2.379,.23+b*.132],[.073,.102,.064],"ink")}const E=[[.69,-1.156],[2.994,-.647],[3.01,.556],[.738,.768]],w=b=>E.map(([A,R])=>[A*y,b-A*.064,R]);h(w(1.901),w(2.082),["base","accent","shadow","ink"],"wing"),r([2.971*y,1.824,-.075],[.137,.214,1.271],"accent","shadow",y===1?"lens":"red");for(const b of[1.556,2.508])r([b*y,1.662,-.071],[.198,.431,1.063],"shadow","shield");const v=b=>[1.556*y,1.206,b];o(v(-1.421),v(.84),.369,"shadow",14,.369,"ink","track"),o(v(-1.4),v(-1.241),.38,"accent",14),o(v(.36),v(.452),.38,"ink",14),o(v(-1.505),v(-1.419),.357,"steel",14,.369,"track");for(let b=0;b<(t?7:19);b++){const A=(b-1)*ya/(b>6?12:6),R=b?b<=6?.125:.249:0,C=[1.556*y+Math.cos(A)*R,1.206+Math.sin(A)*R,-1.524];o(C,[C[0],C[1],-1.5],.049,"steel",6,.056,"black","ink",!1)}r([2.508*y,1.445,.015],[.657,.119,1.15],"ink","track"),r([2.508*y,1.225,-.03],[.076,.451,1.035],"ink");for(const b of $e)for(const A of[1.014,1.329]){const R=2.508*y+.186*b,C=L=>[R,A,L],P=t?6:9;if(o(C(-1.31),C(.836),.102,"rocket",P,.102,"ink","black",!1),o(C(-1.6),C(-1.303),.036,"ink",P,.101,"lens","ink",!1),!t){s([R+.096*y,A,-1.303],[R+.096*y,A,.836]);for(const L of $e)i([[R,A,.347],[R+L*.17,A,.576],[R+L*.17,A,.85],[R,A,.793]],"base"),i([[R,A,.347],[R,A+L*.156,.576],[R,A+L*.156,.85],[R,A,.793]],"paper")}}}o([0,.815,-4.32],[0,1.15,-4.32],.299,"ink",12),r([0,1.798,5.338],[.32,.376,1.26],"shadow");for(const y of $e)a([y*.116,1.894,5.153],[y*.046,.606,6.443],.072,"ink"),a([y*.142,1.978,6.46],[y*.046,.606,6.443],.058,"steel"),a([y*.046,.606,6.443],[y*.095,.269,6.687],.052,"base");o([-.101,.268,6.687],[.101,.268,6.687],.272,"rubber",13,.272,"rubber","rubber"),o([-.132,.268,6.687],[.132,.268,6.687],.153,"shadow",12,.153,"wheel","wheel");for(const y of $e){const x=g=>[[.06*y,g,6.943],[1.681*y,g-.112,6.606],[1.63*y,g-.116,7.423],[.08*y,g,7.86]];h(x(2.016),x(2.119),["shadow","accent","base","shadow"],"wing")}h([[-.228,2.06,5.98],[.228,2.06,5.98],[.229,2.06,7.579],[-.229,2.06,7.579]],[[-.089,4.093,7.272],[.089,4.093,7.272],[.089,4.093,8.19],[-.089,4.093,8.19]],["shadow","badge","accent","badge"]),r([0,4.108,7.732],[.208,.118,.968],"accent"),r([0,4.209,7.952],[.118,.137,.141],"red"),a([-.388,3.429,7.552],[.418,3.429,7.552],.17,"ink"),a([0,2.461,4.033],[0,2.91,4.1],.051,"shadow"),a([0,2.44,3.915],[0,2.91,4.1],.051,"base"),a([0,2.777,1.76],[0,3.18,2.106],.042,"ink");const d=y=>[0,y,-1.05];for(const[y,x,g,_]of[[3.416,3.717,.33,"shadow"],[3.707,3.838,.467,"track"],[3.806,4.601,.181,"steel"],[4.055,4.271,.293,"ink"],[4.42,4.62,.329,"shadow"],[4.626,4.85,.783,"rubber"]])o(d(y),d(x),g,_,16);o(d(4.5),d(4.63),.31,"track",16,.781),o(d(4.842),d(4.98),.779,"track",16,.492,"ink","steel");for(const y of $e)a([y*.492,3.334,-.68],[y*.145,3.854,-1.037],.062,"steel"),a([y*.33,3.254,-1.372],[y*.16,3.839,-1.119],.062,"steel");l();function u(y,x,g,_){const E=(P,L,O)=>{const H=P*Math.cos(y)-O*Math.sin(y),B=O*Math.cos(y)+P*Math.sin(y);return _?[L,B,H]:[H,L,B]},w=.74*g,v=x,b=.265*g,A=P=>[E(w,P,-b*.76),E(v,P-.153*g,-b*.54),E(v-.086*g,P-.13*g,b*1.27),E(w,P,b*.85)],R=A(-.031*g),C=A(.042*g);i(R,"blade",.72),i(C,"blade");for(let P=0;P<4;P++){const L=(P+1)%4;i([R[P],R[L],C[L],C[P]],P===1?"gold":"ink",.91,!1)}a([0,0,0],E(1.245*g,0,0),.109*g,"steel"),o(E(.648*g,0,0),E(.903*g,0,0),.147*g,"ink",7),_||(a(E(.159,-.249,0),E(.678,.019,.101),.037,"steel"),a(E(.171,.096,0),E(.902,.06,-.055),.046,"ink"))}const S=Hn(e,"rotor",d(4.09));for(let y=0;y<4;y++)u(ya*y/4,7.32,1,!1);l(S);const T=Hn(e,"tail",[-.413,3.429,7.552]);for(const y of[0,1.07,Math.PI,Math.PI+1.07])u(y,1.113,.334,!0);o([-.127,0,0],[.126,0,0],.118,"steel",9,.118,"accent"),l(T);const M=Hn(e,"turret",[0,.86,-4.32]),m=Hn(M,"elevation",[0,0,0]),p=Hn(m,"recoil",[0,0,0]);o([-.24,0,0],[.24,0,0],.177,"shadow",9,.177,"shield","shield"),r([0,-.031,-.125],[.289,.211,.655],"track","vent"),a([0,0,-.254],[0,0,-.675],.102,"ink"),a([0,0,-.497],[0,0,-1.721],.066,"track"),o([0,0,-1.73],[0,0,-1.569],.092,"steel",9,.092,"black"),a([-.111,.084,-.23],[-.063,.087,-.934],.033,"ink"),l(p),Hn(p,"muzzle",[0,0,-1.73])}const Nl=new WeakMap;function Wh(n,t=0,e=!1){const i=e?0:Math.max(0,Math.min(2,Number(t)||0)),s=n+i+(e?"-opfor":"");if(!Ul.has(s)){const o=R_(n,i,e);n==="heli"?C_(o,e):L_(o,e),Ul.set(s,o.group)}const r=Ul.get(s).clone();return r.name=n,Bc(r,{}),r}function P_(n){if(!Nl.has(n)){const t={wheels:[]};n.traverse(e=>{e.name==="wheel"?t.wheels.push(e):e.name&&(t[e.name]=e)}),Nl.set(n,t)}return Nl.get(n)}function Bc(n,{time:t=0,spin:e=1,turret:i=0,elevation:s=0,travel:r=0,recoil:o=0}={}){const a=P_(n);if(a.rotor)a.rotor.rotation.y=.28+t*30.2*e,a.tail.rotation.x=.5-t*113*e;else for(const l of a.wheels)l.rotation.x=-r/l.userData.radius;a.turret.rotation.y=-i,a.elevation.rotation.x=s,a.recoil.position.z=o*(a.rotor?.069:.31)}function L_(n,t){const{group:e,face:i,line:s,box:r,tube:o,rod:a,finish:l,slab:c}=n;function h(p,y){return y.map(([x,g])=>[x,p,g])}function f(p,y,x,g,_=.15){return h(p,[[-y+_,x],[y-_,x],[y,x+_],[y,g-_],[y-_,g],[-y+_,g],[-y,g-_],[-y,x+_]])}for(const p of $e){const y=p*1.331,x=[[.009,-2.528],[.009,2.528],[.442,3.39],[.651,3.56],[.934,3.564],[1.239,3.21],[1.239,-3.21],[.934,-3.564],[.651,-3.56],[.442,-3.39]];for(let g=0;g<x.length;g++){const[_,E]=x[g],[w,v]=x[(g+1)%x.length],b=Math.hypot(w-_,v-E),A=(C,P,L)=>[C,_+(w-_)*P+(v-E)*L/b,E+(v-E)*P-(w-_)*L/b],R=(C,P,L,O,H,B)=>{const z=y-H,V=y+H,q=[A(z,C,L),A(V,C,L),A(V,P,L),A(z,P,L)],Q=[A(z,C,O),A(V,C,O),A(V,P,O),A(z,P,O)];i(q,B,.88,!1),i(Q,"rubber",.61,!1);for(let j=0;j<4;j++)i([q[j],q[(j+1)%4],Q[(j+1)%4],Q[j]],j%2?B:"ink",.75,!1)};if(R(0,1,0,.114,.34,"rubber"),!t&&_<1.2){const C=Math.ceil(b/.199);for(let P=0;P<C;P++){const L=P/C,O=(P+.87)/C;R(L,O,-.015,.088,.365,"track"),s(A(y-.353,L,-.016),A(y+.353,L,-.016)),g>0&&i([A(y-.24,L+.1/C,-.018),A(y+.24,L+.1/C,-.018),A(y+.24,L+.75/C,-.018),A(y-.24,L+.75/C,-.018)],"rubber",.9,!1)}}}r([y,.846,0],[.38,.764,6.435],"ink");for(let g=-3;g<=3;g++){const _=g*.824;o([y-.267,.519,_],[y+.267,.519,_],.405,"rubber",t?10:16,.405,"rubber","rubber"),t&&o([y,.519,_],[y+p*.284,.519,_],.334,"shadow",10,.334,"base","wheel",!1)}for(const g of $e)o([y-.241,.861,g*3.142],[y+.241,.861,g*3.142],.322,"shadow",12,.322,"ink","ink"),o([y,.861,g*3.142],[y+p*.274,.861,g*3.142],.269,"steel",12,.269,"ink","wheel")}c(f(.339,.96,-2.911,3.174),f(1.068,1.329,-3.777,3.509),["shield","shadow","shadow","shadow","skin","shadow","shadow","shadow"],"shadow"),c(f(1.05,1.753,-3.777,3.591,.363),f(1.546,1.639,-2.366,3.499,.195),["base","light","base","shadow","vent","shadow","base","light"],"base");const d=(p,y,x=0)=>[p,1.05+.496*y+x,-3.777+1.411*y];for(let p=-2;p<=2;p++){const y=p*.534,x=(g,_,E)=>[d(y-.259,g,E),d(y+.259,g,E),d(y+.259,_,E),d(y-.259,_,E)];c(x(.016,.918,0),x(.074,.953,.071),"shadow",p===0?"wing":"shield"),t||(a(d(y-.208,.173,.08),d(y-.208,.173,.132),.023,"ink"),a(d(y+.208,.173,.08),d(y+.208,.173,.132),.023,"ink"),a(d(y-.208,.173,.132),d(y+.208,.173,.132),.022,"steel"))}r([0,1.049,-3.748],[2.765,.106,.112],"shadow"),r([0,.772,-3.472],[.623,.218,.087],"ink","ink","unit"),r([0,1.559,-2.126],[.866,.099,.438],"base","shadow","shadow","shield"),r([0,1.661,-2.171],[.576,.154,.223],"shadow","ink","navy"),r([0,1.686,-2.296],[.463,.036,.033],"lens");for(const p of $e){r([p*1.509,1.349,.079],[.558,.518,6.88],"shadow","shadow","base","base"),r([p*1.712,.944,.17],[.139,.395,6.477],"rubber","track");for(let y=0;y<7;y++){const x=-2.773+y*.927,g=p*1.792;if(r([g,1.202,x],[.185,.654,.901],"base",y===4?"badge":"shield","shadow","light"),!t){for(const _ of $e)r([g,1.536,x+_*.253],[.245,.096,.081],"track"),r([g+p*.095,.891,x+_*.301],[.031,.056,.09],"shadow");r([g+p*.101,1.481,x],[.036,.066,.313],"ink")}}r([1.445*p,1.259,-3.431],[.602,.292,.369],"shadow","shield","track");for(const y of $e){const x=1.445*p+.129*y;o([x,1.26,-3.659],[x,1.26,-3.585],.104,"ink",8,.116,y===p?"gold":"lamp"),a([x,1.296,-3.682],[x,1.296,-3.654],.026,"paper")}a([1.148*p,1.45,-3.534],[1.743*p,1.45,-3.534],.028,"ink");for(const y of[1.148,1.743])a([y*p,1.45,-3.534],[y*p,1.22,-3.68],.028,"ink");r([1.521*p,1.237,3.552],[.454,.287,.158],"shadow","track","ink"),r([1.521*p,1.254,3.642],[.334,.142,.058],"red","ink","red");for(const y of $e){const x=[p*.892,.791,3.577*y],g=[p*.88,.728,3.748*y],_=[p*.69,.728,3.748*y],E=[p*.673,.791,3.577*y];a(x,g,.043,"steel"),a(g,_,.043,"steel"),a(_,E,.043,"steel"),r([p*.782,.824,3.508*y],[.351,.21,.154],"shadow")}for(let y=0;y<3;y++)r([p*.651,1.582,2.14+.512*y],[1.204,.131,.464],"shadow","base","shadow","vent");r([1.516*p,1.589,2.641],[.381,.105,1.447],"base","shadow","base","shield"),t||(a([p*1.478,1.692,2.125],[p*1.537,1.692,3.17],.039,"track"),o([p*1.539,1.557,3.184],[p*1.539,1.709,3.184],.088,"ink",8))}if(r([0,1.1,3.601],[1.287,.122,.146],"shadow"),o([0,1.492,-.09],[0,1.766,-.09],1.142,"rubber",20),l(),!t)for(let p=-3;p<=3;p++){const y=Hn(e,"wheel",[0,.519,p*.824]);y.userData.radius=.405;for(const x of $e)o([x*1.572,0,0],[x*1.617,0,0],.346,"shadow",16,.338,"ink","wheel",!1),o([x*1.615,0,0],[x*1.653,0,0],.089,"base",8,.081,"ink","light",!1);l(y)}const u=Hn(e,"turret",[0,1.56,-.09]),S=(p,y,x,g,_,E,w)=>h(p,[[-y,x],[y,x],[g,_],[g,E],[g-.297,w],[-g+.297,w],[-g,E],[-g,_]]);c(S(.121,.585,-1.714,1.356,-.85,1.505,1.972),S(.475,.626,-1.94,1.622,-.817,1.591,2.154),["shadow","shadow","shadow","base","vent","base","shadow","shadow"],"base"),c(S(.469,.626,-1.94,1.622,-.817,1.591,2.154),S(1.103,.593,-1.127,1.289,-.507,1.455,1.853),["base","shield","unit","accent","skin","accent","unit","shield"],"light");for(const p of $e){const y=(x,g,_,E,w)=>h(x,[[.358*p,E],[g*p,E],[_*p,w],[_*p,w+.458],[.374*p,w+.092]]);c(y(.374,.746,1.509,-1.952,-1.054),y(.581,.765,1.662,-2.018,-1.019),["base","shadow","ink","shadow","shadow"],"base"),c(y(.58,.765,1.662,-2.018,-1.019),y(1.121,.778,1.369,-1.387,-.644),["base","shield","base","base","shadow"],"base"),r([p*.787,1.134,-.835],[.567,.08,.573],"shadow","base","ink","shield");for(let x=0;x<3;x++){const g=[1.391*p,.778,-.82+.212*x],_=[1.722*p,1.064,-1.044+.212*x];o(g,_,.096,"shadow",8,.098,"ink","black")}if(!t){a([p*1.124,1.162,.218],[p*1.124,1.162,1.334],.029,"track");for(const x of[.218,.727,1.334])a([p*1.124,1.066,x],[p*1.124,1.162,x],.03,"track")}r([p*1.272,.773,1.779],[.448,.502,.594],"shadow","shield","shield","light"),o([p*.942,1.072,1.441],[p*.942,1.336,1.441],.082,"track",8,.055),o([p*.942,1.336,1.441],[p*.969,p<0?2.536:2.221,1.619],.018,"ink",5,.012,"ink","ink",!1)}r([0,.738,2.06],[2.141,.438,.409],"base","shadow","unit","shield");for(const p of[-.91,-.529,.529,.91])r([p,.734,2.271],[.041,.468,.058],"track");for(const p of $e){const y=p*.567,x=p<0?.447:.624;o([y,1.1,x],[y,1.249,x],.484,"shadow",16,.462,"shadow","base"),o([y,1.23,x],[y,1.334,x],.425,"base",16,.422,"shadow","shield");for(let g=-1;g<=1;g++)r([y+g*.189,1.313,x-.369+.046*Math.abs(g)],[.157,.147,.159],"shadow","ink","navy"),r([y+g*.189,1.341,x-.455+.046*Math.abs(g)],[.108,.024,.031],"lens");a([y-.12,1.39,x+.114],[y+.12,1.39,x+.114],.026,"ink");for(const g of $e)a([y+.12*g,1.39,x+.114],[y+.12*g,1.32,x+.114],.027,"ink")}r([.683,1.254,-.397],[.618,.376,.513],"shadow","shield","ink","base"),r([.683,1.293,-.669],[.454,.157,.048],"navy"),r([.62,1.326,-.695],[.276,.048,.013],"lens"),o([-.712,1.083,-.174],[-.712,1.575,-.174],.135,"track",9,.091),r([-.712,1.579,-.256],[.154,.208,.759],"ink","track"),r([-.917,1.523,-.212],[.238,.274,.393],"shadow","shield"),a([-.712,1.605,-.573],[-.712,1.605,-1.645],.042,"ink"),o([-.712,1.605,-1.69],[-.712,1.605,-1.522],.064,"steel",8,.064,"black"),r([-.712,1.728,-.499],[.082,.104,.17],"track"),l(u);const T=Hn(u,"elevation",[0,.65,-1.52]);o([-.417,0,0],[.417,0,0],.393,"shadow",12,.393,"shield","shield"),r([0,.006,-.311],[.756,.594,.542],"shadow","shield","track","base"),o([0,0,-.735],[0,0,-.444],.265,"shadow",12,.328,"ink"),l(T);const M=Hn(T,"recoil",[0,0,0]);function m(p,y,x,g,_=x,E=g){o([0,0,-y],[0,0,-p],x,g,12,_,E,"shadow")}m(.21,4.182,.109,"track"),m(.422,1.251,.158,"base",.207),m(1.22,1.306,.181,"shadow"),m(1.271,1.78,.153,"base"),m(1.449,1.571,.159,"accent"),m(1.745,2.384,.218,"shadow",.216),m(1.812,2.29,.224,"base"),m(2.382,3.882,.139,"base",.15),m(3.393,3.552,.145,"accent"),m(3.603,3.661,.145,"ink"),m(3.847,4.182,.167,"shadow",.169,"steel"),m(4.18,4.19,.112,"ink",.111,"black"),s([-.113,.081,-2.398],[-.114,.081,-3.849]),s([.113,.081,-2.398],[.114,.081,-3.849]),l(M),Hn(M,"muzzle",[0,0,-4.19])}const Fl=new Map;function qs(n,t){return Fl.has(n)||Fl.set(n,t()),Fl.get(n).clone()}const Ie="#2d4864",hn="#fff7d7",kn="#1e3855";function Xh(n,t){const e=ae(1536,640),i=pe(141),s=(r,o,a,l,c)=>{e.fillStyle=c,e.fillRect(r,o,a,l)};Ua(e,n?t?["#72989b","#38677b","#557d86"]:["#54aabd","#1d78a2","#458bb1"]:["#8fb7c6","#345d9c","#245691"]);for(let r=0;r<1536;r+=12)nt(e,"#173c6e",r,0,r+3*i(),640,3,.25+i()*.4),nt(e,hn,r+3,0,r+2,640,3,i()*.52);if(n){s(116,99,1306,550,kn),s(124,124,1276,516,"#23486b");for(let r=190;r<1390;r+=142)nt(e,kn,r,158,r-220,390,15),nt(e,"#56738e",r,158,r-220,390,2),nt(e,kn,r,158,r,640,12);for(let r=114;r<1434;r+=24)nt(e,r%48?"#102955":"#273452",r,154,r+2,640,16,.25);for(const[r,o]of[[92,588],[985,1449]]){s(r,115,o-r,526,t?"#365e79":"#2174a4");for(let a=r;a<o;a+=11)nt(e,kn,a,115,a+2,640,3,.28+i()*.42),nt(e,"#cfdcea",a+4+i()*2,115,a+5,640,2,.23+i()*.39);for(const a of[r,o-7]){s(a-3,109,10,531,Ie),s(a-1,109,5,531,"#b8d2d5");for(let l=380;l<640;l+=22)nt(e,hn,a,l,a+1,l+14,6)}s(r+8,142,o-r-14,85,Ie);for(let a=r+14;a<o-28;a+=37)for(let l=149;l<226;l+=39)s(a,l,32,33,i()<.75?"#90c4d9":"#dee7d8"),nt(e,hn,a+1,l+19,a+19,l+1,3,.55),nt(e,Ie,a+4,l+32,a+31,l+6,2,.33);s(r,230,o-r,7,hn),s(r,239,o-r,4,kn),s(r,585,o-r,27,Ie),s(r,584,o-r,3,hn)}e.font="bold 188px Arial",e.fillStyle=hn,e.fillText(t?"12":"04",234,435),s(253,458,189,6,hn),s(179,387,42,8,hn),s(474,387,42,8,hn),s(1286,462,93,178,kn),s(1295,468,76,166,"#5591b1"),s(1303,478,60,56,Ie),s(1310,482,48,48,"#bae3df"),s(112,84,1311,29,kn),s(96,74,1340,13,hn);for(let r=76;r<=1460;r+=114)nt(e,Ie,r,31,r+54,71,4),nt(e,Ie,r+54,71,r+114,31,4),nt(e,hn,r,28,r+54,68,2)}else for(let r=50;r<1510;r+=165){s(r,129,148,117,kn);for(let o=r+7;o<r+142;o+=35)for(let a=137;a<241;a+=34)s(o,a,29,29,i()<.75?"#bddfe1":"#95bacd");s(r+150,0,6,640,Ie),s(r+157,0,5,640,"#b5c6cf")}return s(0,0,1536,25,Ie),s(0,6,1536,9,hn),s(0,618,1536,22,Ie),Qt(e,-.56,5600,174,1.07,281),Qt(e,.62,3100,78,.64,631),Be(e,1.2),Me(e)}function qh(){const n=ae(1536),t=pe(662);n.fillStyle="#e6e4d4",n.fillRect(0,0,1536,1536);for(let e=0;e<4;e++)for(let i=0;i<4;i++){let s=e*384,r=i*384;n.fillStyle=["#d3d4ce","#dcded4","#f0e7d9","#dedfda","#e4decc"][Math.floor(5*t())],n.fillRect(s,r,384,384),nt(n,"#fffdf1",s+4,r,s+3,r+384,3,.8),nt(n,"#fffdf1",s,r+3,s+384,r+2,4,.8),nt(n,"#384b5c",s,r,s+1,r+384,3,.74),nt(n,"#384b5c",s,r,s+384,r+1,3,.69);for(let o=0;o<12;o++){let a=s+t()*338,l=r+t()*360;nt(n,"#244464",a,l,a+t()*93,l-10-t()*21,t()*3,.16)}t()>.52&&kt(n,[s+2,r+32,s+34,r+39,s+52,r+79,s+97,r+98,s+124,r+136],null,"#435369",1)}return Qt(n,-.38,12e3,132,.91,91),Qt(n,.61,4100,112,.68,81),Be(n,1.48),Me(n,!0)}function D_(n,t,e,i){const s=new Ae;n.add(s);const r=e==="tank",o=pe(1231+t);i&&(s.rotation.y=-2.239);const[a,l,c,h,f]=["#d5b273","#819057","#a74a34","#b68b58","#52677e"].map(z=>qs(z,()=>Qr(z))),[d,u,S,T]=["#6f9fc3","#ffbc19","#fdf5dc","#e0533e"].map(z=>qs(z,()=>Qr(z))),M=i&&qs("front"+e,()=>Xh(!0,r)),m=i&&qs("side",()=>Xh(!1)),p=new Map;function y(z){return z.isMaterial?z:(p.has(z)||p.set(z,new xe(z.isTexture?{map:z}:{color:z})),p.get(z))}function x(z,V,q,Q,j,rt,G,I,N=!0){const W=new Wi(j,rt,G),Y=new Ht(W,Array.isArray(I)?I.map(y):y(I));if(z.add(Y),Y.position.set(V,q,Q),N){const J=new si(new Lc(W),new In({color:"#263856",transparent:!0,opacity:.92}));Y.add(J)}return Y}function g(z,V,q,Q,j,rt,G=.04){const I=new Ht(new Je(Q,j),y(rt));return z.add(I),I.position.set(V,G,q),I.rotation.x=-Math.PI/2,I}function _(z,V,q,Q=1){const j=new Ae;j.position.set(z,0,V),j.rotation.y=q,j.scale.setScalar(Q),s.add(j),x(j,0,4,-10,20,8,20,[m,m,d,Ie,M,m]),x(j,0,7.93,-10,20.9,.32,20.9,S),x(j,0,7.72,-10,20.5,.17,20.5,kn);for(let G of[1,-1]){const I=x(j,G*5.1,8.87,-10,10.69,.29,21,d);I.rotation.z=G*-.176,x(I,0,0,10.54,10.77,.31,.08,S),x(I,0,-.14,10.6,10.77,.06,.08,Ie,!1),x(j,G*9.85,3.92,.07,.17,7.73,.31,S)}const rt=new _e;rt.setAttribute("position",new Wt([-10,8,.1,10,8,.1,0,9.88,.1],3)),rt.setAttribute("uv",new Wt([0,0,1,0,.5,1],2)),j.add(new Ht(rt,y(d)));for(let G=-5;G<=5;G++)x(j,G*.45,8.49,.17,.28,.74-.031*Math.abs(G),.1,kn);if(g(j,0,1,20,2,"#8f9eac",.022),v(j),i){const G=x(j,4.7,10.52,-9,.083,4.8,.083,Ie);x(G,0,2.44,0,.17,.23,.16,T),x(G,0,1.3,0,1.48,.05,.06,Ie),x(G,0,1.8,0,1.23,.05,.06,Ie)}}function E(z,V,q){const Q=new Ae;s.add(Q),Q.position.set(z,0,V),Q.scale.setScalar(q),x(Q,0,5,0,3,10,3,S),x(Q,0,7.9,0,3.06,.87,3.06,T),x(Q,0,9.95,0,5,.54,5,d),x(Q,0,11.26,0,4.4,2.21,4.4,"#5485a4"),x(Q,0,12.47,0,5.1,.33,5.1,S),x(Q,0,12.81,0,3.92,.36,3.84,T);for(let j=-2;j<=2;j++)x(Q,j*1.07,11.27,2.21,.085,2.25,.083,Ie),x(Q,-2.21,11.27,j*1.07,.083,2.25,.085,Ie);for(let j=0;j<4;j++)x(Q,.6,1.44+j*1.61,1.53,1,.68,.05,Ie);x(Q,.7,14.44,0,.11,3.2,.11,Ie),x(Q,.7,16.11,0,.19,.29,.19,T),x(Q,-1,13.94,0,.1,2.4,.1,Ie)}function w(z,V,q){const Q=new Ae;s.add(Q),Q.position.set(z,0,V),Q.scale.setScalar(q),x(Q,0,2.59,0,.077,5.18,.077,Ie),x(Q,0,.19,0,.5,.39,.51,S),x(Q,0,5.19,0,.148,.14,.148,T);for(let j=0;j<5;j++){const rt=.388-j*.042,G=new Ht(new Ms(rt-.042,rt,.51,13,1,!0),y(j%2?S:T));G.rotation.z=Math.PI*.55,G.position.set(-.43-j*.5,4.73-j*.083,0),Q.add(G)}x(Q,-.183,4.75,0,.088,.81,.09,T)}function v(z){for(let V=0;V<22;V++){const q=x(z,-9.45+V*.89,.072,.58,.46,.032,.74,u,!1);q.rotation.y=-.48}}function b(z,V,q,Q,j){const rt=new Ae;z.add(rt),rt.position.set(V,q,Q),rt.scale.setScalar(j),rt.rotation.y=(o()-.5)*.23,x(rt,0,.54,0,1.72,1.08,1.24,h);for(const G of[-1,1])x(rt,.72*G,.55,0,.135,1.13,1.32,a),x(rt,0,.54+.45*G,.635,1.37,.12,.056,a),x(rt,0,.54,.648,1.32,.108,.051,a).rotation.z=.51*G;x(rt,0,.62,.7,.35,.24,.013,S,!1)}function A(z,V,q,Q=3,j=5,rt=.65){for(let G=0;G<Q;G++)for(let I=0;I<j;I++){const N=new Ht(new vr(rt,7,5),y((I+G)%3?a:h));if(N.position.set(V+(I-(j-1)/2+G%2*.4)*rt*1.87,.29+G*rt*.71,q+o()*.14),N.scale.set(1.14,.54+o()*.11,.65),N.rotation.z=.11*(o()-.5),N.rotation.y=.27*(o()-.5),z.add(N),i){const W=[];for(let J=0;J<15;J++)for(const lt of[J*2*Math.PI/15,(J+1)*2*Math.PI/15])W.push(new Z(1.028*rt*Math.cos(lt),1.024*rt*Math.sin(lt),.067));const Y=new si(new _e().setFromPoints(W),new In({color:"#534b3c"}));N.add(Y)}}}function R(z,V,q,Q){const j=new Ae;z.add(j),j.position.set(V,0,q),j.scale.setScalar(Q),x(j,0,3.5,0,.075,7,.075,hn),x(j,0,7.07,0,.147,.14,.147,u);for(let rt=0;rt<6;rt++){const G=rt*.418;x(j,G+.22,6.13+.126*Math.sin(G*3),.14*Math.sin(2*G),.436,1.26,.07,rt===1?S:T,!1)}return x(j,.14,6.16,.24,.14,1.21,.018,S,!1),x(j,1.51,6.16,.184,.49,.13,.043,u,!1),x(j,1.51,6.16,.183,.13,.49,.041,u,!1),j}function C(z,V,q,Q){const j=new Ae;s.add(j),j.position.set(z,0,V),j.rotation.y=q,j.scale.setScalar(Q),x(j,0,1.7,0,9,3.4,6,S),x(j,0,3.48,0,9.35,.32,6.35,T),x(j,0,2.31,3.04,7.8,.78,.09,f);for(let rt=-4;rt<=4;rt++)x(j,rt*.85,2.32,3.1,.086,.78,.08,S,!1);x(j,-2,1.04,3.1,1.2,2.1,.1,d)}function P(z,V,q){x(z,0,2.32,0,9.35,6.71,8.4,q%2?a:S),x(z,0,.15,0,9.61,.68,8.54,f);const Q=V===2?S:q%2?c:d;for(const G of[-1,1]){x(z,2.48*G,6.91,0,5.91,.27,9.38,Q).rotation.z=-.52*G,x(z,0,1.64,4.22*G,1.5,2.9,.13,h);for(const I of[-1,1])x(z,I*2.73,2.41,G*4.21,1.73,1.98,.15,f),x(z,I*2.73,2.39,G*4.31,1.86,.12,.08,hn,!1),x(z,I*2.73,2.41,G*4.31,.11,2,.07,hn,!1),x(z,I*4.72,2.41,G*1.82,.13,1.8,1.9,f)}const j=new Ms(1,1,8.4,3);j.rotateX(Math.PI*.5);const rt=new Ht(j,y(S));rt.scale.set(5.48,1.9,1),rt.position.y=6.44,z.add(rt),x(z,-2.63,7.17,-1.72,.94,3.03,.93,c),x(z,-2.63,8.71,-1.72,1.16,.24,1.17,S)}if(i){const z=qs("concrete",qh);z.repeat.set(4,4),g(s,0,0,69,67,z,.003),_(r?8.1:10.22,r?-21:-24,r?-.61:-.53,r?.76:1.04),g(s,2.9,-9.91,5.1,1.44,"#9da2a7",.018),g(s,-4.3,-9.19,4.65,1.03,"#9da2a7",.018),g(s,7.1,-7.97,4.8,1.12,"#9da2a7",.018),E(-7.38,-48,.62),C(-15.6,-34,.09,.89),C(-25,-34,.13,1.04),r?R(s,-6.15,-11,.69):w(-6.18,-12,1.23);for(let V=0;V<3;V++)b(s,1.14+V*1.66,0,-9.94-V*.23,.93),V===1&&b(s,2.74,1.05,-10.24,.81);A(s,-4.37,-9,3,4,.51),A(s,7,-7.7,2,4,.52);for(let V=0;V<6;V++)x(s,-13.32+V*.74,.42,-8,.71,.83,.44,V%2?S:T);if(r){for(const V of[-1,1]){for(let q=-38;q<58;q++){const Q=g(s,V*1.33+.03*Math.cos(q*.45),q*.28,.55,.178,"#b2b1a7",.011);Q.rotation.z=V*.12}g(s,V*3.41,-.5,.14,9,u,.017);for(let q=0;q<2;q++)g(s,V*2.96,q?4:-5,.92,.12,u,.017)}g(s,0,4.7,14,.103,S,.015)}else{const V=new Ht(new ga(7.19,7.54,96),y(u));V.rotation.x=-Math.PI/2,V.position.y=.014,s.add(V);for(const q of[-1,1])g(s,q*2.12,0,1.03,7.92,S,.015),g(s,0,q*8.1,18.1,.15,u,.012),g(s,q*9,0,.15,16.2,u,.012);g(s,0,0,3.2,1.16,S,.015)}}else{const z=qs("concrete",qh);z.repeat.set(2,2),g(s,0,0,42,38,z,.008);for(const V of[-1,1]){g(s,V*9.12,0,.16,38,u,.015),r||g(s,V*2.04,0,1.2,8.4,S,.016);for(let q=0;q<9;q++)g(s,V*6.54,q*4-16,.15,2.26,S,.022)}if(!r){g(s,0,0,3.1,1.12,S,.016);const V=new Ht(new ga(7.08,7.42,66),y(u));V.rotation.x=-Math.PI/2,V.position.y=.014,s.add(V)}for(const[V,q]of Yc(t).entries()){const Q=new Ae;s.add(Q),Q.position.set(q.x,Le(t,q.x,q.z),q.z),Q.rotation.y=o()*.45;const j=V%6;if(j<2)P(Q,t,V);else if(j===2)x(Q,0,1.55,0,7.31,4.6,5.4,l),x(Q,0,4.11,0,8.14,1.07,6.19,f),x(Q,0,2.97,0,7.52,.76,5.62,Ie),x(Q,0,1.26,2.91,2.05,2.53,.26,h),V%3===2&&(R(Q,1.3,0,.79).position.y=4.68);else if(j===3)x(Q,0,.52,-1.5,8.8,2.6,2.8,h),A(Q,0,.19,3,6,.82),b(Q,-2.02,0,1.43,1.12);else{const rt=t===1?3:2;for(let G=0;G<rt;G++){const I=q.r*(1-G*.215),N=new Ms(I*(t===1?.93:.57),I,q.h/rt+.53,7,1),W=new Ht(N,y(t===1?G===1?c:h:t===2&&G===rt-1?S:f));W.position.y=(G+.5)*q.h/rt-.22,W.rotation.y=G*.19,Q.add(W);const Y=new si(new Lc(N),new In({color:kn}));W.add(Y)}}}}s.updateMatrixWorld();const L=new Map,O=new In({color:"#283951",transparent:!0,opacity:.9}),H=new Z;s.traverse(z=>{if(!z.geometry||z.isInstancedMesh)return;const{index:V,attributes:{position:q,uv:Q},groups:j}=z.geometry,rt=(G,I,N)=>{L.has(G)||L.set(G,{positions:[],uvs:[]});const{positions:W,uvs:Y}=L.get(G);for(let J=I;J<I+N;J++){const lt=V?V.getX(J):J;H.fromBufferAttribute(q,lt).applyMatrix4(z.matrixWorld),W.push(H.x,H.y,H.z),Q&&Y.push(Q.getX(lt),Q.getY(lt))}};if(Array.isArray(z.material))for(const G of j)rt(z.material[G.materialIndex],G.start,G.count);else rt(z.isLineSegments?O:z.material,0,(V||q).count)});const B=s.children.find(z=>z.isInstancedMesh);B&&n.attach(B),n.remove(s);for(const[z,{positions:V,uvs:q}]of L){const Q=new _e;Q.setAttribute("position",new Wt(V,3)),q.length&&Q.setAttribute("uv",new Wt(q,2)),n.add(z===O?new si(Q,z):new Ht(Q,z))}}const Fa=[["#397bc3","#69b6ec","#d5e6e7","#fff9e9","#9cb8dd","#416896","#62b7c5","#e2e9de"],["#545990","#c488b1","#ffdb9b","#fff0c0","#bf8297","#744874","#637aa4","#ffd994"],["#4677b7","#7bb9d2","#ffe2b4","#fff0d6","#c8a093","#714f60","#47a9aa","#fff1ca"],["#467fb7","#9bc8de","#eef4f2","#fffefa","#9fb5d2","#607495","#82afb6","#f9fbff"],["#6d69aa","#c094bc","#ffe0b7","#fff2d1","#bd98b1","#825d88","#83afba","#ffecd7"],["#243853","#586c86","#a1b1bd","#bdc1c5","#506081","#273a50","#427584","#d1d4db"]],{sin:gs,cos:_s,abs:Qn,min:I_,max:Gr,PI:_i,pow:Sa,floor:Oi}=Math;function U_(n,t,e){const[i,s,r,o,a,l]=Fa[t],c=ae(1024,1280);Ua(c,[i,i,s,s,r,r]);const h=pe(13);Qt(c,-.4,9e3,202,.92,43,["#ffffff","#fffef0",s,i],1.15),Qt(c,.27,4700,146,.78,17,["#ffffff",i,i],.9);for(let g=0;g<610;g++){const _=h()*1030,E=920+h()*148;nt(c,o,_,E,_+h()*116,E-5*h(),h()*4+.5,h()*.44)}if(Be(c,1.04),!e){const g=c.createLinearGradient(0,888,0,1130);g.addColorStop(0,r+"00"),g.addColorStop(1,r),c.fillStyle=g,c.fillRect(0,888,1024,400)}const f=Me(c,!0),d=new vr(24,72,48),u=d.getAttribute("uv");for(let g=0;g<u.count;g++){const _=u.getY(g);u.setXY(g,u.getX(g)*9,_>.68?.86-(_-.68)*.57:Gr(.01,(_-.46)*3.91))}const S=new xe({map:f,side:Ve,fog:!1,depthWrite:!1,depthTest:!1}),T=new Ht(d,S);T.renderOrder=-999,T.frustumCulled=!1,n.add(T);let M;if(t===1||t===4){const g=ae(512);for(let _=0;_<70;_++)g.globalAlpha=.041,g.fillStyle="#ffd663",g.beginPath(),g.arc(256,256,225-_*2.46,0,_i*2),g.fill();g.globalAlpha=1,g.fillStyle="#fffbce",g.beginPath();for(let _=0;_<350;_++){const E=_*.018,w=84+h()*2;g.lineTo(256+w*_s(E),256+w*gs(E))}g.fill();for(let _=0;_<60;_++){const E=100+h()*121,w=178+h()*198;nt(g,"#fff3ae",E,w,E+143*h(),w-3,h()*3+.5,.64)}Be(g,.85),M=new Ht(new Je(1240,1240),new xe({map:Me(g),fog:!1,transparent:!0,depthWrite:!1})),M.renderOrder=-997,n.add(M)}const m=Array.from({length:5},(g,_)=>Vd(100+312*_,[o,a,l])),p=[],y=new Je(1,1);function x(g,_,E,w,v,b,A=1){const R=new xe({map:m[b%m.length],side:Ke,transparent:!0,opacity:A,fog:!1,depthWrite:!1,forceSinglePass:!0}),C=new Ht(y,R);C.position.set(g,_,E),C.scale.set(w,v,1),e?C.rotation.y=-2.239:C.rotation.y=Math.atan2(-g,-E),C.userData.base=A,n.add(C),p.push(C)}if(e){const g=[[-.87,.34,.67,.27],[-.37,.153,.44,.19],[.28,.293,.48,.21],[.74,.285,.61,.33],[-.67,.135,.58,.19],[0,.121,.35,.119],[.53,.155,.57,.18],[1,.31,.57,.19],[-.63,.56,.5,.16],[.04,.56,.48,.17],[.6,.57,.59,.22]];for(let _=0;_<g.length;_++){const[E,w,v,b]=g[_],A=457+_*13;x(A*(.784-.62*E),A*w,A*(.62+.784*E),v*A,b*A,_)}}else for(let g=0;g<(t===5?116:74);g++){const _=h()*2*_i,E=1050+2380*h(),w=(t===5?215:297)+Sa(h(),1.42)*780,v=420+h()*1050,b=v*(.21+h()*.22),A=gs(_)*E,R=_s(_)*E;x(A,w,R,v,b,g,.9),g%3===0&&x(A+.25*v,w-.12*b,R-.32*b,v*.71,b*.71,g+2,.85)}return g=>{if(T.position.copy(g.position),e)return;M&&(M.position.set(-1030,967,-4220).add(g.position),M.rotation.y=.23);let _=0;for(const E of p){const w=g.position,v=E.position,b=w.distanceTo(v),A=Math.hypot(w.x-v.x,w.z-v.z),R=(w.y-v.y)/E.scale.y,C=A/E.scale.x;_=Gr(_,1-we(.12,.42,Math.hypot(C,R))),E.rotation.y=Math.atan2(w.x-v.x,w.z-v.z);const P=we(73,E.scale.x*.32,b),L=1-we(3500,5200,b);E.material.opacity=E.userData.base*P*L,E.visible=E.material.opacity>.015}return _}}function N_(n){const t=pe(716),e=[],i=new _e,s=530,r=156,o=new un(new Float32Array(s*6),3);o.setUsage(pd),i.setAttribute("position",o);const a=new In({color:"#c1d2df",transparent:!0,opacity:.52,depthWrite:!1}),l=new si(i,a);l.frustumCulled=!1,n.add(l);for(let h=0;h<s;h++)e.push([t()*r,t()*r,t()*r,.48+t()*1.53]);const c=(h,f)=>h-Math.round((h-f)/r)*r;return(h,f)=>{for(let d=0;d<s;d++){const[u,S,T,M]=e[d],m=c(u-12*f,h.x),p=c(S-(27+M)*f,h.y),y=c(T,h.z);o.setXYZ(2*d,m,p,y),o.setXYZ(2*d+1,m+M*.37,p+M,y)}o.needsUpdate=!0,a.opacity=(1-we(1850,3300,h.y))*.53,l.visible=a.opacity>.01}}function F_(n,t=!1){const e=ae(768),i=pe(150);e.fillStyle=n,e.fillRect(0,0,768,768),Qt(e,.12,3200,114,1.08,42),Qt(e,-.44,1700,93,.92,72);for(let s=0;s<1320;s++){const r=i()*768,o=i()*768,a=3+i()*63,l=.4+i()*2.7;nt(e,i()<.72?"#fffdf6":"#25558a",r,o,r+a,o+(i()-.5)*4,l,.1+i()*.52),!t&&i()<.31&&nt(e,"#ffffed",r+a*.18,o+4,r+a*.7,o+3,l*.57,.69)}return Be(e,1.19),Me(e,!0)}function k_(n,t){const e=F_(Fa[t][6]),i=new Je(12500,12500);e.repeat.set(116,133);const s=new Ht(i,new xe({map:e}));s.material.customProgramCacheKey=()=>"wave"+t,s.material.onBeforeCompile=r=>{r.vertexShader=`varying vec3 delta;
`+r.vertexShader,r.vertexShader=r.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
delta=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;`),r.fragmentShader=`varying vec3 delta;
`+r.fragmentShader,r.fragmentShader=r.fragmentShader.replace("#include <map_fragment>",`
        #include <map_fragment>
        vec2 drift=(delta.xz+cameraPosition.xz)/vec2(7190.,2360.);
        vec3 wash=texture2D(map,drift).rgb;
        diffuseColor.rgb*=.72+wash.g*.59;
        diffuseColor.rgb+=vec3(.15,.24,.26)*smoothstep(.62,.87,wash.r);
        ${t===1?`float distanceFog=smoothstep(.03,.28,-normalize(delta).y);
        float alignment=abs(normalize(delta.xz).x+.24)+step(.0,delta.z);
        float ribbon=1.-smoothstep(.0,.055+.077*distanceFog,alignment);
        float sparkle=smoothstep(.13,.33,diffuseColor.g);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.645,.273),ribbon*sparkle);`:""}
      `)},s.rotation.x=-_i/2,s.position.y=-25,n.add(s)}const Fr=n=>new te(n);function O_(){const n=ae(1024),t=pe(130);n.fillStyle="#b8cb8b",n.fillRect(0,0,1024,1024);for(let e=0;e<12;e++){let i=-t()*138;const s=e*86;for(;i<1024;){const r=84+t()*160;n.fillStyle=["#decb7c","#a8c174","#b4c278","#91b06b","#c4cd87","#bbc67d","#e5d686","#99b264"][Oi(t()*8)],n.fillRect(i,s,r,86);for(let o=0;o<28;o++)nt(n,"#657443",i+o*r/28,s,i+o*r/28,s+86,1.5,.28);nt(n,"#f7eac0",i,s,i+r,s,2.8,.9),nt(n,"#736744",i,s,i,s+86,1.4,.78),nt(n,"#597047",i+3,s,i+3,s+86,2,.78),i+=r}}return Qt(n,-.6,6e3,130,.91),Be(n,.88),Me(n,!0)}function B_(n,t,e,i){const s=new Map,r=[],o=pe(195),a=Fa[e],l=(t===2?["#36535a","#506774","#38636c","#315767"]:["#3c674c","#5a843c","#56794f","#69904e","#84a141"]).map(Fr),c=Fr(a[7]);function h(L,O,H,B){T(L,H,B*.32,B);const z=Oi(L/(i?160:504))+100*Oi(H/(i?160:504));s.has(z)||s.set(z,{treePos:[],treeCols:[],treeUvs:[]});const{treePos:V,treeCols:q,treeUvs:Q}=s.get(z),j=l[Oi(o()*l.length)].clone().multiply(c),rt=j.clone().multiplyScalar(t===2?3.4:1.49),G=j.clone().multiplyScalar(.51),I=B*(t===2?.34:.56);for(let N=0;N<2;N++){const W=_s(N*_i/2+.47)*I,Y=gs(N*_i/2+.47)*I;V.push(L-W,O,H-Y,L-W,O+B,H-Y,L+W,O,H+Y,L+W,O,H+Y,L-W,O+B,H-Y,L+W,O+B,H+Y),q.push(...G,...rt,...j,...j,...rt,...rt),Q.push(0,0,0,1,1,0,1,0,0,1,1,1)}}const f=Qr("#efe9d7",-.59),d=t===0?O_():f,u=ae(i?512:1536),S=i?460:3220;u.fillStyle="white",u.fillRect(0,0,u.canvas.width,u.canvas.width),u.translate(u.canvas.width/2,u.canvas.height/2),u.scale(u.canvas.width/S,u.canvas.height/S);const T=(L,O,H,B)=>{u.fillStyle="#28385262",u.beginPath(),u.ellipse(L+B*.26,O+B*.17,H+B*.34,H,.54,0,_i*2),u.fill()},M=Me(u),m=new xe({map:f,vertexColors:!0,side:Ke});m.customProgramCacheKey=()=>"field"+t+i,m.userData.fields=d,m.userData.contact=M,m.onBeforeCompile=L=>{L.uniforms.fields={value:d},L.uniforms.contact={value:M},L.vertexShader=`varying vec3 spot;
`+L.vertexShader,L.vertexShader=L.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
spot=position;`),L.fragmentShader=`uniform sampler2D contact;
uniform sampler2D fields;
varying vec3 spot;
`+L.fragmentShader,L.fragmentShader=L.fragmentShader.replace("#include <map_fragment>","").replace("#include <color_fragment>",`
      #include <color_fragment>
      vec2 p=spot.xz;
      vec2 uv=p+vec2(.62,-.47)*spot.y;
      vec3 fine=texture2D(map,uv/3.5).rgb;
      vec3 pencil=texture2D(map,uv.yx/28.).rgb;
      vec3 broad=texture2D(map,uv/137.).rgb;
      ${t===0?`
        vec3 field=texture2D(fields,mat2(.95,.31,-.31,.95)*p/748.).rgb;
        float plain=1.-smoothstep(41.,116.,spot.y);
        diffuseColor.rgb*=mix(vec3(1.),.31+field*vec3(1.71,1.54,2.62),plain*.85);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.71,.37),1.-smoothstep(-19.,-11.,spot.y));
      `:t===1?`
        float contour=.78*sin(spot.y*.355+sin(p.y*.055))+.21*sin(spot.y*.87);
        diffuseColor.rgb*=1.-smoothstep(34.,127.,spot.y)*(.19*contour+.16*sin(spot.y*.138));
      `:`
        vec3 shale=texture2D(map,vec2(p.x+p.y*.61,spot.y*.42)/152.).rgb;
        diffuseColor.rgb*=mix(vec3(1.),shale*1.13+.13,smoothstep(50.,242.,spot.y));
      `}
      ${i?"":`
        float ruts=.23*sin(spot.z*.184)+.39*sin(spot.z*.089);
        float x=abs(p.x+ruts);
        float side=abs(mod(p.y+.098*p.x+217.,434.)-217.);
        float broken=(.91-fine.b)*1.3+(.84-pencil.g)*1.27;
        float lane=1.-smoothstep(5.6,6.5,x+broken);
        float yard=1.-smoothstep(2.47,3.12,side+broken);
        vec3 dust=vec3(${t===0?".76,.556,.275":t===1?".69,.347,.162":".59,.619,.627"});
        float roll=min(abs(x-1.32),abs(x-3.51));
        float pair=smoothstep(.15,.67,roll+broken*.27);
        dust*=.77+.22*pair+.11*pencil.b;
        diffuseColor.rgb=mix(diffuseColor.rgb,dust,max(lane,yard*.85)*(1.-smoothstep(1430.,1490.,max(abs(p.x),abs(p.y)))));
      `}
      vec3 shade=texture2D(contact,.5+vec2(p.x,-p.y)/${S}.0).rgb;
      float aoWeight=1.-smoothstep(${(S*.46).toFixed(2)},${(S*.5).toFixed(2)},max(abs(p.x),abs(p.y)));
      diffuseColor.rgb*=mix(vec3(1.),shade,.68*aoWeight);
      float heights = smoothstep(46.,142.,spot.y);
      vec3 scribe = texture2D(map,uv/325.).rgb;
      diffuseColor.rgb *= mix(vec3(1.),scribe*1.1+.138,heights);
      diffuseColor.rgb *= (fine*.73+.423) * (pencil*.96+.28) * (broad*.72+.54);
    `)};const p=[["#acc86a","#668c47","#4d805d","#4d7192","#698ba4"],["#edbd73","#cd7847","#ad593d","#a05443","#f6ad70"],["#eaf0f1","#b9cbda","#a2bbce","#57789d","#fefefe"]][t].map(Fr),[y,x,g,_,E]=p,w=i?2:8,v=i?58:55,b=Fr("#ffffff"),A=L=>i?L*4:L*8+Math.sign(L)*Sa(Gr(0,Qn(L)-188),2)*3.4;function R(L,O){if(!i)return Le(t,L,O);const H=Math.hypot(L,O);return H<52?-.012:we(52,96,H)*(1.3+3.2*On(L/29,O/26))+we(98,188,H)*(4+12*On(L/73,O/78)+2.6*On(L/22,O/23))}for(let L=0;L<w;L++)for(let O=0;O<w;O++){const H=(O-w*.5)*v,B=(L-w*.5)*v,z=new Je(1,1,v,v),V=z.attributes.position,q=new Float32Array(V.count*3);for(let j=0;j<V.count;j++){const rt=A(H+j%(v+1)),G=A(B+Oi(j/(v+1)));V.setXYZ(j,rt,R(rt,G),G)}for(let j=0;j<V.count;j++){const rt=V.getX(j),G=V.getZ(j),I=V.getY(j),N=v+1,W=((j%N===v?R(rt+8,G):V.getY(j+1))-(j%N===0?R(rt-8,G):V.getY(j-1)))/16,Y=((j>=v*N?R(rt,G+8):V.getY(j+N))-(j<N?R(rt,G-8):V.getY(j-N)))/16,J=i?.5:1+Gr(0,Qn(rt)-1500,Qn(G)-1500)**.5*.26,lt=(Qn(W)+Qn(Y))/J,Mt=Gr(-1,I_(1,(.83*W+.66*Y)/J)),k=On(rt/81,G/67),Ut=Math.max(Qn(rt),Qn(G));t===0?(b.copy(y).lerp(x,we(.4,.88,k)*.91).lerp(g,we(21,92,I)),b.lerp(_,we(96,205,I)),i&&b.lerp(_,we(73,181,Ut)*.59)):t===1?(b.copy(y).lerp(x,we(.08,.93,k)*.55).lerp(g,we(33,145,I)),b.lerp(E,we(.3,.86,Mt)*.83).lerp(_,we(.45,.96,-Mt))):(b.copy(y).lerp(x,k*.55).lerp(_,we(.3,1.36,lt)).lerp(E,we(.12,.82,Mt)),b.lerp(E,.56*we(432,834,I))),b.multiplyScalar((1+.56*Mt)*1.045).multiply(c),b.toArray(q,j*3)}z.setAttribute("color",new un(q,3));const Q=new Ht(z,m);n.add(Q)}const C=Yc(t);if(!i)for(const L of C)T(L.x,L.z,L.r,L.h);const P=(L,O)=>C.some(H=>(H.x-L)**2+(H.z-O)**2<(H.r+2.4)**2);for(let L=0;L<(i?340:t===1?160:600);L++){const O=i?(o()-.5)*410:(o()>.5?1:-1)*(82+o()*1460),H=(o()-.5)*(i?390:3060);if(i&&Math.hypot(O,H)<65)continue;const B=i?13:t===1?4:26;for(let z=0;z<B;z++){const V=o()*_i*2,q=Math.sqrt(o())*(i?13:41),Q=O+_s(V)*q,j=H+gs(V)*q;if(!i&&(Math.abs(Q)<56||P(Q,j)||Math.abs((j+Q*.098+2387)%434-217)<5))continue;const rt=i?2+o()*4:t===1?2.5+o()*3.5:5.2+o()*(t===2?15:9);h(Q,R(Q,j)-.32,j,rt)}}if(!i)for(let L=0;L<88;L++){const O=(o()-.5)*2860;for(let H of[-1,1]){const B=(19+o()*35)*H;h(B,Le(t,B,O)-.22,O,t===1?2+o()*2:4+o()*6.6)}}if(s.size){const L=ae(128),O=(B,z,V)=>{const q=new Path2D;for(let Q=0;Q<36;Q++){const j=V*(.84+o()*.28),rt=Q*_i/18;q.lineTo(B+_s(rt)*j,z+gs(rt)*j)}q.closePath(),L.fillStyle=o()<.5?"#efe9be":"#f7f5e5",L.fill(q),L.lineWidth=1.7,L.strokeStyle="#716f5b",L.stroke(q)};if(L.fillStyle="#866958",L.fillRect(59,43,10,85),t===1){nt(L,"#cbcd7c",62,128,62,17,21);for(const B of[-1,1]){const z=B<0?77:53;nt(L,"#cfd683",62,z,62+B*29,z,14),nt(L,"#cfd683",62+B*29,z,62+B*29,z-31,14)}}else if(t===2)for(let B=5;B>0;B--){const V=B*15-11,q=B*6+9;L.beginPath(),L.moveTo(64,V-5),L.lineTo(64+q,V+39),L.lineTo(64,V+32),L.lineTo(64-q,V+39),L.closePath(),L.fillStyle="#dddcca",L.fill(),L.strokeStyle="#73685b",L.stroke()}else{for(let B=0;B<15;B++){const z=B*2.3,V=24+o()*14;O(64+_s(z)*V,58+gs(z)*V,18+o()*10)}O(59,48,25)}L.globalCompositeOperation="source-atop",Qt(L,-.48,290,38,1.68),Be(L,1.4);const H=new xe({map:Me(L),alphaTest:.34,vertexColors:!0,side:Ke});for(const{treePos:B,treeCols:z,treeUvs:V}of s.values()){const q=new _e;q.setAttribute("position",new Wt(B,3)),q.setAttribute("color",new Wt(z,3)),q.setAttribute("uv",new Wt(V,2)),q.computeBoundingSphere();const Q=new Ht(q,H);r.push(Q),n.add(Q)}}return r}function Yh(n,t=0,e="heli",i=0,s=!1){const r=[0,1,5,4][i]??0,o=new Ae;o.name="Painted landscape",n.add(o);const a=Fa[r];n.background=new te(a[2]);const l=n.fog=new Ca(a[2],s?.0042:r===5?97e-5:48e-5),c=new Pd(a[7],16772310,2.05),h=new Dd(a[7],1.9);h.position.set(-30,50,-24),o.add(c,h);const f=U_(o,r,s),d=l.density,u=l.color.clone(),S=Fr(a[3]),T=r===5?N_(o):null,M=B_(o,t,r,s);return s||z_(o,t),!s&&t===0&&k_(o,r),D_(o,t,e,s),{update(m,p){if(!s)for(const x of M){const g=x.geometry.boundingSphere;x.visible=g.center.distanceTo(m.position)<g.radius+2050}const y=f(m)||0;l.density=d+.00165*y,l.color.copy(u).lerp(S,y*.94),T&&T(m.position,p)},dispose(){o.removeFromParent(),n.fog===l&&(n.fog=null);const m=new Set,p=y=>{y&&!m.has(y)&&(y.dispose(),m.add(y))};o.traverse(y=>{if(y.isInstancedMesh&&y.dispose(),p(y.geometry),y.material)for(const x of[y.material].flat())p(x.map),p(x.userData.fields),p(x.userData.contact),p(x)})}}}function z_(n,t){const e=pe(249+t),i=ae(256,128),s=[["#778636","#abc144","#425e36","#618944","#d7d262"],["#b67f34","#c99653","#884b25","#7e8d41","#e6b845"],["#52697b","#7e9691","#596b57","#98b9d8","#e4f3f4"]][t];for(let l=0;l<127;l++){const c=28+199*e(),h=105-65*e(),f=49*(e()-.5);nt(i,s[Oi(e()*5)],c,127,c+f,h,2.4+e()*4),e()<.44&&nt(i,s[2],c+2,127,c+2+f,h,1)}for(let l=0;l<9;l++){const c=41+e()*161,h=18+e()*49;nt(i,s[2],c,h,c-8,127,2),nt(i,t===2?"#f8fdff":l%2?"#ffe456":"#e85232",c-4,h+2,c+5,h-1,7),nt(i,"#fff5ba",c,h-3,c+2,h-5,5)}Be(i,1.45);const r=Me(i),o=new xe({map:r,alphaTest:.31,side:Ke}),a=new Map;for(let l=0;l<13200;l++){const c=(e()<.5?1:-1)*(6.3+Sa(e(),3)*583),h=(e()-.5)*2940;if(Qn(h)<20&&Qn(c)<22||Qn((h+.098*c+2387)%434-217)<4)continue;const f=Le(t,c,h)-.067,d=Oi(h/248)+100*Oi(c/387);a.has(d)||a.set(d,[[],[]]);const[u,S]=a.get(d),T=e()*_i,M=.24+Sa(e(),1.85)*.74,m=M*1.53,p=_s(T)*m,y=gs(T)*m;u.push(c-p,f,h-y,c-p,f+M,h-y,c+p,f,h+y,c+p,f,h+y,c-p,f+M,h-y,c+p,f+M,h+y),S.push(0,0,0,1,1,0,1,0,0,1,1,1)}for(const[l,c]of a.values()){const h=new _e;h.setAttribute("position",new Wt(l,3)),h.setAttribute("uv",new Wt(c,2));const f=new Ht(h,o);h.computeBoundingSphere(),n.add(f)}}const zo=(n,t,e)=>n+(t-n)*e,kl=(n,t,e)=>n+La(t-n)*e,Ol={};function Bl(n){const t=n==="heli";if(!Ol[n]){const i=ae(384),s=pe(74);i.translate(192,192),i.fillStyle="#1b2940",i.strokeStyle="#1b2940",i.shadowColor=i.fillStyle,i.shadowBlur=9,t?(i.beginPath(),i.ellipse(0,-50,36,103,0,0,Math.PI*2),i.fill(),i.fillRect(-75,-51,150,25),i.fillRect(-8,0,16,168),i.fillRect(-34,130,68,13),i.globalAlpha=.28,i.beginPath(),i.arc(0,-12,162,0,Math.PI*2),i.fill()):(i.fillRect(-92,-137,184,293),i.fillRect(-12,-184,24,96)),i.globalCompositeOperation="destination-out",i.globalAlpha=.56,i.shadowBlur=0;for(let r=0;r<1700;r++){const o=s()*416-208,a=s()*416-208;i.lineWidth=.6+s()*2,i.beginPath(),i.moveTo(o,a),i.lineTo(o+16,a-11),i.stroke()}Ol[n]=Me(i)}const e=new Ht(new Je(t?17.5:8.9,t?17.5:9.4),new xe({map:Ol[n],transparent:!0,depthWrite:!1,opacity:.52,polygonOffset:!0,polygonOffsetFactor:-4}));return e.rotation.x=-Math.PI/2,e}function H_(n,t,e,i,s){const r=t.x+.23,o=t.z+.14,a=1.8;n.position.set(r,Le(e,r,o)+.085,o);const l=he(Le(e,r-a,o)-Le(e,r+a,o),2*a,Le(e,r,o-a)-Le(e,r,o+a)).normalize();n.quaternion.setFromUnitVectors(he(0,1,0),l),n.rotateY(-i),n.rotateX(-Math.PI/2),n.material.opacity=.64/(1+s*.026)}function V_(){const n=ae(256);n.fillStyle="#fabe25",n.fillRect(0,0,256,256),n.fillStyle="#fffeed",n.fillRect(13,0,46,256),Qt(n,-.6,2e3,38,1.2);const t=Me(n,!0);t.repeat.x=13;const e=new Ae;for(const i of[!0,!1])e.add(new Ht(new Jr(1,i?.027:.021,7,84),new xe(i?{color:6696736,side:Ve}:{map:t})));return e}const G_=new Ms(.046,.069,1,6).rotateX(-Math.PI/2),W_=new xe({color:16752420}),X_=(()=>{const n=ae(128);n.clearRect(0,0,128,128);const t=pe(42);for(let e=0;e<120;e++)n.fillStyle="rgba(61,49,55,"+(.05+t()*.21)+")",n.fillRect(t()*100,t()*118,16+t()*15,10);for(let e=0;e<128;e+=24)n.fillStyle="#30262c73",n.fillRect(0,e,128,11);return Me(n)})();class q_{constructor(){this.renderer=new Od({canvas:document.getElementById("sky"),antialias:!0,powerPreference:"high-performance"}),this.groundCam=new wn(50,1,.14,12500),this.marker=V_(),this.roster=new Map,this.shells=new Map,this.dir=he(),this.vehicles={},this.shades={heli:Bl("heli"),tank:Bl("tank")},this.angle=0,this.tracks=new Ed(new Je(.77,1.32),new xe({map:X_,transparent:!0,opacity:.77,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4}),184),this.tracks.frustumCulled=!1}get camera(){return re?this.sky.camera:this.groundCam}resize(t){if(this.quality=t,re){this.sky.resize(t);return}const e=innerWidth,i=innerHeight;this.renderer.setPixelRatio(Math.min(devicePixelRatio,[.8,1.35,2][t],Math.sqrt(38e5/e/i))),this.renderer.setSize(e,i,!1);const s=this.camera;s.aspect=e/i,s.clearViewOffset(),s.updateProjectionMatrix()}select(t){var e,i,s,r;if(this.angle=0,re){this.sky??(this.sky=new b_(this.renderer)),this.sky.select(t),this.sky.resize(this.quality??1);return}(!this.hangar||this.groundKind!==Ze)&&(this.groundKind=Ze,this.base&&this.base.dispose(),this.hangar=new ua,this.base=Yh(this.hangar,0,Ze,0,!0)),(e=this.display)==null||e.removeFromParent(),(i=this.shadow)==null||i.removeFromParent(),this.display=(s=this.vehicles)[r=Ze+t]??(s[r]=Wh(Ze,t)),this.shadow=this.shades[Ze],this.hangar.add(this.display,this.shadow)}menu(t,e){if(re){this.sky.angle=this.angle,this.sky.menu(t,e);return}const i=this.camera;this.display.rotation.y=this.angle,Bc(this.display,{time:t,spin:.01,turret:Yt?0:-.11}),this.shadow.position.set(.3,.047,.18),this.shadow.rotation.set(-Math.PI/2,this.angle,0,"YXZ"),Yt?i.position.set(-19,6,-15):i.position.set(-11,3.8,-9),i.up.set(0,1,0),i.lookAt(0,Yt?2.04:1.48,Yt?0:-.76);const s=(Yt?28.6:19.65)*(e?Math.max(.71,1.12*i.aspect):1);i.fov=2*Math.atan(s*.5/(i.position.length()*.977*i.aspect))*180/Math.PI,e?i.setViewOffset(innerWidth,innerHeight,0,innerHeight*(i.aspect<.76?.156:.135),innerWidth,innerHeight):i.clearViewOffset(),i.updateProjectionMatrix(),this.base.update(i,t),this.renderer.render(this.hangar,i)}start(t){if(this.stop(),re){this.sky.start(t);return}const e=this.scene=new ua;this.world=Yh(e,t.map,t.kind,t.weather),e.add(this.marker,this.tracks),this.tracks.count=0,this.n=0,this.trackPos=null,this.mode=-1,this.zoom=0,this.camera.clearViewOffset()}stop(){var t;if((t=this.sky)==null||t.stop(),!!this.scene){this.world.dispose();for(const{shadow:e}of this.roster.values())e.geometry.dispose(),e.material.dispose();this.roster.clear(),this.shells.clear(),this.scene=null}}point(t,e,i){const s=this.camera.position,r=he(e/innerWidth*2-1,1-i/innerHeight*2,.62).unproject(this.camera).sub(s).normalize(),o=new Ra(s,r);let a=1300;for(const c of t.units){if(!c.team)continue;const h=he().copy(c.pos);if(h.y+=1.6,o.distanceToPoint(h)<Math.max(3.2,h.distanceTo(s)*.014))return h}const l=he();for(let c=3;c<1300;c+=Math.max(.65,c*.009))if(o.at(c,l),l.y<Le(t.map,l.x,l.z)){a=c;break}return o.at(a,l)}fly(t,e,i,s,r,o){var y,x,g;if(re){this.sky.fly(t,e,i,s,r,o);return}const a=this.camera,l=t.player;for(const[_,E]of this.roster)!t.units.includes(_)&&_!==l&&(E.mesh.removeFromParent(),E.shadow.removeFromParent(),E.shadow.geometry.dispose(),E.shadow.material.dispose(),this.roster.delete(_));for(const _ of t.units){if(!this.roster.has(_)){const v=Wh(_.type,_.variant,!!_.team),b=Bl(_.type);this.scene.add(v,b),this.roster.set(_,{mesh:v,shadow:b})}const{mesh:E,shadow:w}=this.roster.get(_);E.position.lerpVectors(_.prev,_.pos,i),E.rotation.set(zo(_.prevPitch,_.pitch,i),-kl(_.prevYaw,_.yaw,i),-zo(_.prevRoll,_.roll,i),"YXZ"),E.visible=_!==l||s!==1,Bc(E,{time:t.time,turret:kl(_.prevTurret,_.turret,i),travel:_.track,elevation:zo(_.prevElevation,_.elevation,i),recoil:_.recoil}),H_(w,E.position,t.map,_.yaw,_.agl)}const c=((y=this.roster.get(l))==null?void 0:y.mesh.position)||l.pos;for(const[_,E]of this.shells)t.shots.includes(_)||(E.removeFromParent(),this.shells.delete(_));for(const _ of t.shots){let E=this.shells.get(_);E||(E=new Ht(G_,W_),E.scale.z=_.kind==="missile"?1.6:1.1,this.shells.set(_,E),this.scene.add(E)),E.position.lerpVectors(_.prev,_.pos,i),E.lookAt(he().copy(_.vel).add(E.position))}const h=t.waypoint;if(this.marker.visible=!!h&&!(t.heli&&t.mission===0&&t.stage===0),h){this.marker.position.copy(h);const _=h.y-Le(t.map,h.x,h.z)<2;this.marker.position.y+=_?.24:0,this.marker.rotation.set(_?-Math.PI/2:0,0,t.time*.085,"YXZ"),this.marker.scale.setScalar(t.radius||12)}if(!Yt&&(!this.trackPos||c.distanceTo(this.trackPos)>1.05)){this.trackPos=c.clone();for(const _ of[-1,1]){const E=new Ge;E.position.copy(c),E.rotation.set(l.pitch,-l.yaw,-l.roll,"YXZ"),E.translateX(_*1.58),E.translateZ(2.3),E.position.y=Le(t.map,E.position.x,E.position.z)+.06,E.rotateX(-Math.PI/2),E.updateMatrix(),this.tracks.setMatrixAt(this.n++%184,E.matrix)}this.tracks.count=Math.min(this.n,184),this.tracks.instanceMatrix.needsUpdate=!0}const f=this.mode!==s;this.mode=s;const d=f?1:1-Math.exp(-e*8);this.zoom=zo(this.zoom,r?1:0,f?1:1-Math.exp(-e*12));const u=s===2?((x=t.target)==null?void 0:x.pos)||t.waypoint:null,S=a.aspect<1,T=s===1;let M=kl(l.prevYaw,l.yaw,i);const m=rn(M);if(u&&m.subVectors(u,c).normalize(),!Yt&&!T&&!u){const _=La(l.turret);t.target&&Math.abs(_)<1.7&&m.copy(rn(M+_*.74))}Yt&&!T&&!u&&(m.y=Wn(-l.agl*.005,-.245,-.055),t.target&&(m.y=Wn((t.target.pos.y+2-c.y)/Math.max(48,t.target.pos.distanceTo(c)),-.5,.14)));const p=o?(Yt?.016:.09)*l.recoil+(Yt?.002:Math.abs(l.speed)*6e-4):0;if(this.dir.lerp(m,d).normalize(),a.fov=(T?Yt?67:32:Yt?54:51)*(1-.48*this.zoom)+(S?16:0),a.up.set(0,1,0),T){const _=((g=this.roster.get(l))==null?void 0:g.mesh.quaternion)||new As;a.position.copy(c).add(he(0,Yt?2.46:2.45,Yt?-4.42:0).applyQuaternion(_)),a.up.applyQuaternion(_);const E=t.bore.clone();if(Yt){const w=he(0,.02,-1).applyQuaternion(_).normalize();t.target&&w.lerp(E.sub(a.position).normalize(),.71),a.lookAt(w.add(a.position))}else a.lookAt(E)}else{const _=(Yt?23+Math.min(4,Math.abs(l.speed)*.081):12.7)*(S?1.42:1),E=(Yt?7.35:4.52)*(1-.35*this.zoom);a.position.copy(c).addScaledVector(this.dir,-_),a.position.y+=E,a.position.y=Math.max(a.position.y,Le(t.map,a.position.x,a.position.z)+1.7);const w=c.clone().addScaledVector(this.dir,_*(Yt?1.84:2.25));w.y+=Yt?2.53:1.9,Yt&&a.up.lerp(he(0,1,0).applyAxisAngle(this.dir,l.roll*.34),.7),a.lookAt(w)}a.rotateX(p*.33*Math.sin(58*t.time)),a.rotateY(p*.22*Math.cos(t.time*47)),a.updateProjectionMatrix(),a.updateMatrixWorld(),this.world.update(a,t.time),this.renderer.render(this.scene,a)}}const Kd=[["首次飞行","青湾","晴天","起飞，戳破五个气球，返航着陆并刹停。"],["二对二","青湾","日落","与僚机并肩作战，击落两架敌机。"],["峡谷穿环","红岩峡谷","晴天","沿河低空穿环，再追击侦察机。"],["重型来客","雪峰","霜冻","在轰炸机抵达机场前拦截它们。"],["王牌决斗","红岩峡谷","黎明","只用航炮，一对一击败王牌。"],["风暴前线","青湾","风暴","迎战无尽波次，尽力坚持下去。"],["自由飞行","雪峰","黎明","穿过云层，探索雪峰。按回车结束。"]],Y_=[["#116fcb","#4fbeec","#ffe99d","#516e94","#4c9c4a","#a6c642"],["#603891","#ed5259","#ffcf52","#742e5a","#2e4267","#df635a"],["#006aa7","#81d8f2","#ffefd1","#cc4034","#9c272b","#e47e33"],["#134587","#628fbe","#b2d8f2","#31609a","#283c6e","#e4f7ff"],["#8658c1","#ff8986","#ffe993","#bd3658","#743669","#cb5852"],["#231a53","#493b8d","#8e83d7","#413d72","#303457","#667884"],["#6b67c9","#ffa5a4","#ffea95","#7e76ab","#42548a","#ffe8db"]],ns="#fff9dc",Oe="#172541";function $_(n){const t=ae(360,198),e=pe(151+n*809),[i,s,r,o,a,l]=Y_[n],c=Math.PI*2;function h(x,g,_,E,w,v,b=2){t.fillStyle=w,t.beginPath(),t.ellipse(x,g,_,E,0,0,c),t.fill(),v&&(t.strokeStyle=v,t.lineWidth=b,t.stroke())}const f=(x,g,_=3)=>kt(t,g,x,Oe,_),d=(x,g,..._)=>kt(t,_,null,x,g),u=t.createLinearGradient(0,0,0,158);u.addColorStop(0,i),u.addColorStop(.58,s),u.addColorStop(1,r),t.fillStyle=u,t.fillRect(0,0,360,198);const S=[1,4,6].includes(n),T=[3,5].includes(n);if(S){const x=[0,84,0,0,268,0,133][n],g=[0,79,0,0,69,0,98][n];h(x,g,52,52,"#ffd05677"),h(x,g,37,37,"#ffec74"),h(x,g,30,30,"#fffae2");for(let _=0;_<13;_++)nt(t,"#ffef96",x-97+e()*40,g+7+_*4,x+e()*98,g+5+_*4,2,.65)}for(let x=0;x<(T?12:5);x++){const g=(e()-.17)*385,_=e()*(T?84:75),E=T?"#282659":ns;t.globalAlpha=T?.53:.83;for(let w=0;w<5;w++){const v=(.3+e())*(T?28:16);h(g+w*22,_-v*.54,v+11,v,E)}nt(t,E,g-58,_+9,g+149,_+3,4,.82),nt(t,E,g-22,_+15,g+119,_+9,2,.76)}if(n===5){kt(t,[269,0,221,58,254,51,196,134,233,66,203,73,246,0],ns,"#dff6ff",2),d("#ffffff",2,221,57,201,48,188,59,147,30),d("#ffffff",2,240,69,258,66,270,81);for(let g=0;g<122;g++){const _=e()*387,E=e()*166;nt(t,"#c9deff",_,E,_-11,E+20,2,.5)}}function M(x,g,_,E){const w=[-4,202];for(let v=0;v<=E;v++)w.push(v*365/E,x-g*(.13+e()*.82));w.push(365,206),kt(t,w,_)}if(n===2||n===4){M(150,73,o,14);const x=(g,_,E,w)=>{const v=g+E;kt(t,[g-15,_+w,g,_+8,g+E*.27,_,v,_+6,v+5,_+w],l,a,2),kt(t,[g-16,_+w,g,_+7,g+E*.27,_,g+E*.31,_+31,g+E*.45,_+w],a);for(let b=0;b<8;b++)nt(t,b%2?r:a,g-1,_+8+b*11,v,_+6+b*11,2,.48)};x(-8,52,62,137),x(64,79,32,111),x(285,n===2?33:104,52,155),x(326,83,55,117),kt(t,[0,148,360,135,360,207,0,207],l),kt(t,[202,143,139,160,279,197,177,201,127,163,160,150],n===2?"#76e3e1":"#ffc394"),kt(t,[0,168,77,178,90,203,0,203],a)}else if(n===3||n===6){for(let x=0;x<6;x++){const g=[32,157,262,95,311,211][x],_=[80,48,39,83,69,89][x]+e()*15,E=n===6?"#fff3dc":"#f0fbff";kt(t,[g-94,177,g-46,_+48,g-31,_+42,g,_,g+45,_+43,g+96,182],o),kt(t,[g-94,177,g-42,_+45,g-29,_+40,g,_,g-8,_+39,g+12,_+80,g-26,_+48],E),kt(t,[g,_,g+26,_+33,g+40,_+41,g+72,_+97,g+28,_+61,g+14,_+49],a),d(E,3,g-27,_+41,g-36,_+64,g-61,_+98)}M(192,43,l,12);for(let x=0;x<32;x++){const g=e()*370,_=147+e()*61,E=e()*42+15;kt(t,[g-E*.21,_+E,g,_,g+E*.22,_+E],a)}}else{M(159,55,o,19),M(171,39,a,15),kt(t,[0,157,360,150,360,205,0,205],l);for(let x=0;x<48;x++){const g=e()*360,_=156+e()*47;nt(t,x%3?r:a,g,_,g+e()*66,_-e()*7,1+e()*4,.63)}n===0&&(kt(t,[12,202,140,145,155,145,122,202],"#e5c281"),nt(t,Oe,286,61,286,158,4),kt(t,[286,61,344,72,333,87,286,79],"#f13427",Oe,2),nt(t,ns,303,64,302,81,8),kt(t,[208,147,208,131,247,115,288,131,288,150],"#508cbc",Oe,2),kt(t,[222,150,222,134,251,134,251,150],Oe),nt(t,ns,205,130,247,114,4))}Qt(t,-.53,1307,61,1.18,599+n),Qt(t,.36,420,39,.92,300+n);function m(x,g,_){t.save(),t.translate(x,g),t.scale(_,_),kt(t,[0,0,-37,-20,-19,-3,-52,4,-21,7,-31,24],"#ff8030","#a8381c",2),kt(t,[0,0,-24,-9,-8,0,-29,5,-15,8,-22,13],ns),t.restore()}function p(x,g,_){const E=[];for(let w=0;w<10;w++){const v=-Math.PI*.5+w*Math.PI*.2,b=w%2?_*.45:_;E.push(x+Math.cos(v)*b,g+Math.sin(v)*b)}kt(t,E,ns)}const y=n!==0&&n!==6;if(t.save(),Ze==="heli"){t.translate(182,107),t.rotate([-.078,-.16,.081,.054,-.122,-.21,.056][n]),t.scale(.89,.89);const x=T?"#a5bd78":"#778749";nt(t,Oe,120,-36,143,-5,5),nt(t,Oe,115,-12,152,-31,5),f(x,[4,-5,119,-22,133,-51,147,-52,147,-19,126,-4,7,21]),nt(t,Oe,-16,-44,-16,-14,8),f(Oe,[-149,-48,-13,-49,119,-44,108,-41,-18,-44,-152,-43],1),nt(t,"#efc95d",-145,-46,-128,-46,3),f(x,[-124,10,-108,-7,-71,-17,-56,-33,-24,-34,-15,-25,30,-25,51,-10,13,24,-45,35,-107,29,-128,21]),f("#457994",[-107,-4,-76,-16,-58,4,-93,11]),f("#3b6987",[-69,-17,-54,-30,-33,-30,-24,-9,-49,1]),nt(t,"#e2fdff",-99,-3,-77,-11,5),nt(t,"#d5f0ff",-62,-17,-47,-26,4),f("#505e3f",[-124,16,-64,19,-14,9,47,-9,20,21,-53,35,-104,27]),f("#9a9d62",[-15,-20,36,-25,48,-10,19,5,-16,-2]),h(32,-13,9,7,Oe),d(Oe,6,-74,22,-78,43),h(-78,44,9,8,Oe),h(-78,44,4,4,"#a7b4b5"),nt(t,Oe,101,-1,102,18,4),h(103,19,5,5,Oe),f("#35442c",[-27,9,10,4,33,25,-15,29]),f("#718354",[-68,21,-28,17,-20,33,-55,43]),h(-59,32,13,11,Oe),h(-62,30,6,4,"#959880"),p(-4,-9,11),d(Oe,6,-127,23,-136,35,-155,35),y&&m(-151,35,.7)}else if(Ze==="tank"){t.translate(197,127),t.rotate([-.04,.09,-.109,.04,.14,-.12,-.078][n]),t.scale(.89,.89);const x=n===3?"#bdcee0":"#859956";h(4,57,118,11,"#27334a7a"),f(Oe,[-106,9,102,-3,102,20,81,52,-70,62,-104,38]);for(let g=0;g<6;g++){const _=-73+g*30,E=38-g*1.8;h(_,E,15,16,"#8d9869",Oe,3),h(_,E,7,8,"#333d36")}f(x,[-119,2,-83,-27,82,-41,115,-11,108,12,-79,23]),f("#384a35",[-89,1,113,-12,108,12,-78,23]),f("#c8c280",[-119,2,-89,1,-78,23,-112,20]),f(x,[-61,-21,-48,-65,-10,-77,38,-72,56,-38,37,-22]),f("#516435",[23,-68,38,-72,56,-38,37,-22,21,-24]),nt(t,Oe,21,-69,25,-111,3),f("#7d9153",[-67,-58,-163,-73,-169,-59,-66,-42]),f("#536c40",[-35,-77,-30,-85,7,-85,12,-74]),f("#586b43",[-71,-60,-46,-62,-37,-35,-64,-32]),nt(t,"#d7cf85",-162,-67,-73,-54,4),h(-165,-66,5,9,Oe),nt(t,"#e2db9b",-92,-7,71,-19,4),p(-7,-49,20),y&&m(-164,-66,.69)}else{t.translate(178,93),t.rotate([.27,-.14,.35,-.28,.22,-.21,.26][n]),t.scale(1.09,1.09);for(let _=0;_<3;_++)nt(t,ns,76,3+_*9,257,8+_*7,3+_,.87);const x=["#647280","#7493b2","#b8ccdc"][dn-2]||"#8198ae",g=["#abbac1","#d3e0e7","#e0ebf0"][dn-2]||"#ccd7e0";f(x,[-13,-14,45,-63,70,-61,42,-8]),dn!==4&&f(x,[34,-9,63,-56,87,-56,74,-6]),f(x,[52,-9,99,-62,122,-60,107,0]),f(g,[-132,9,-66,-9,-33,-18,76,-10,112,2,101,16,-48,24,-114,21]),f("#2579a2",[-76,-7,-53,-27,-28,-29,-9,-15]),nt(t,"#fffede",-64,-11,-44,-23,6),f("#254b88",[-132,9,-97,1,-106,22,-126,18]),f(g,[-29,9,15,5,73,65,40,69]),f("#e44b30",[35,56,67,57,73,65,40,69]),dn!==3&&f(x,[-65,13,-31,15,-19,37,-37,37]),f("#304161",[86,0,111,1,105,17,88,18]),h(93,-33,11,10,"#bf2924"),p(93,-33,7),y&&m(-127,15,.6)}return t.restore(),Qt(t,-.5,470,40,.95,n+71),Be(t,1.52),t.canvas}const Bt=n=>document.querySelector(n);let ff,ir,ra;const j_=()=>{ff=re?Js:Bd[Ze],ir=re?Kd:af[Ze].map(n=>[n.name,["青湾","红岩峡谷","雪峰"][n.map],["晴天","日落","风暴","黎明"][n.weather],n.brief]),ra=re?[["歼-10C · 轻型单发","灵活转向，适合近距缠斗",[8,10,5]],["歼-35 · 中型双发","机动与载荷均衡",[9,8,7]],["歼-20 · 重型双发","鸭翼布局，擅长高速截击",[10,7,9]]]:Yt?[["轻装侦察型","响应快，擅长贴地飞行",[10,10,5]],["全天候攻击型","速度与防护均衡",[8,8,8]],["重装突击型","装甲厚，弹药充足",[7,5,10]]]:[["轻装机动型","提速快，适合侧翼突袭",[10,10,5]],["均衡作战型","兼顾机动与防护",[8,8,8]],["重装突破型","重甲抗击，转向较慢",[6,5,10]]]},Nt={jet:0,variants:{tank:0,heli:0},pages:{},mission:0,level:1,records:{},volume:42,shake:!0,quality:1,invert:!1,touch:matchMedia("(pointer:coarse)").matches,hints:!0},Zd="pencil-force-notebook-v1";try{Object.assign(Nt,JSON.parse(localStorage.getItem(Zd)))}catch{}Nt.mission=Nt.pages[bi[dn][0]]||0;Nt.jet=re?bi[dn][4]:Nt.variants[Ze]||0;const $h=$g.indexOf(new URLSearchParams(location.search).get("mission"));$h>=0&&(Nt.mission=$h);function hf(){Nt.pages[bi[dn][0]]=Nt.mission,re||(Nt.variants[Ze]=Nt.jet);try{localStorage.setItem("force-active",dn),localStorage.setItem(Zd,JSON.stringify(Nt))}catch{}}function Jd(n){const t=dn+"-"+Nt.mission+"-"+Nt.level,e=Nt.records[t];Nt.records[t]={score:Math.max((e==null?void 0:e.score)||0,Math.round(n.score)),stars:Math.max((e==null?void 0:e.stars)||0,n.stars)},hf()}const Qd=()=>Nt.records[dn+"-"+Nt.mission+"-"+Nt.level],K_=(n,t,e=!1)=>'<button id="'+n+'" class="'+(e?"primary":"minor")+'">'+t+"</button>",Pi=(...n)=>'<div class="row">'+n.map(t=>K_(...t)).join("")+"</div>",Z_=["简单","普通","困难"];function J_(n,t,e,i){Bt("#fleet").innerHTML=bi.map(([s,r,o],a)=>'<button class="minor" data-unit="'+s+'" title="'+o+" · "+(a+1)+'">'+r+"</button>").join(""),Array.from(Bt("#fleet").children).forEach((s,r)=>s.onclick=()=>i(r)),Bt("#prev").innerHTML=Ni("left","#3273bb"),Bt("#next").innerHTML=Ni("right","#3273bb"),Bt("#controls").insertAdjacentHTML("afterbegin",Ni("keyboard")),Bt("#settings").insertAdjacentHTML("afterbegin",Ni("gear")),tu(),Array.from(Bt("#difficulty").children).forEach((s,r)=>s.onclick=()=>{Nt.level=r,ws()}),Bt("#next").onclick=()=>n(1),Bt("#prev").onclick=()=>n(-1),Bt("#start").onclick=t,Bt("#controls").onclick=()=>e("controls"),Bt("#settings").onclick=()=>e("settings"),Bt("#pause").onclick=()=>e("paused"),ws()}function ws(){var s,r;const{mission:n,jet:t,level:e}=Nt,i=ff[t];for(const[o,a]of Array.from(Bt("#list").children).entries())a.classList.toggle("active",n===o),a.setAttribute("aria-pressed",n===o),a.querySelector(".rating").innerHTML=ed(((s=Nt.records[dn+"-"+o+"-"+e])==null?void 0:s.stars)||0);Array.from(Bt("#difficulty").children).forEach((o,a)=>{o.classList.toggle("active",a===e),o.setAttribute("aria-pressed",a===e)}),Bt("#jetName").textContent=i.name,Bt("#jetName").style.fontSize=Yt||re?"2.65rem":"3.15rem",Bt("#desc").innerHTML=ra[t][0]+"<span>"+ra[t][1]+"</span>",Bt("#stats").innerHTML=ra[t][2].map((o,a)=>`<div class="stat" style="--p:${["#2476c5","#368950","#df5038"][a]};--v:${o*10}%">${Ni(["speed","turn","shield"][a])}${["速度","灵活","强度"][a]}<div class="meter"><i></i></div></div>`).join(""),Bt("#loadout").innerHTML=(re?["航炮","红外弹","雷达弹","诱饵"]:Yt?["机炮","导弹","诱饵","装甲"]:["主炮","机枪","烟幕","装甲"]).map((o,a)=>"<span>"+o+" <b>"+(re?[i.gun,i.ir,i.radar,i.flares]:[i.gun,i.ammo,i.decoys,i.hp])[a]+"</b></span>").join(""),Bt("#place").innerHTML=Ni("pin")+ir[n][1]+" · "+ir[n][2],Bt("#best").textContent="最高分 "+(((r=Qd())==null?void 0:r.score)||0),Bt("#goal").textContent=ir[n][3],hf()}function Q_(n,t,{close:e,home:i,start:s,show:r,resize:o,finish:a}){var T;const l=Bt("#modal"),c=Bt("#modal article");l.hidden=!1,c.classList.toggle("wide",n==="controls");const h='<button class="x" aria-label="关闭" id="back">×</button>',f=M=>"<h2>"+M+"</h2>",d=()=>"<div>"+ir[Nt.mission][0]+"　·　"+ff[Nt.jet].name+"　·　"+Z_[Nt.level]+"</div>",u=re?[["W / S","加减油门"],["↓ / ↑","拉起 / 俯冲"],["A / D","左右压坡"],["Q / E","方向舵"],["G / B","起落架 / 刹车"],["左键 / 空格","航炮"],["右键 / M","发射导弹"],["T / Tab","切换目标"],["R","切换弹种"],["F","诱饵弹"],["按住 H","辅助飞行"],["C","追尾 / 座舱 / 锁定"],["按住 Z","放大"],["Esc","暂停 / 继续"],["Enter","可选结算"]]:[["W / S","前进 / 后退"],["A / D","左转 / 右转"],...Yt?[["Shift / Ctrl","爬升 / 下降"],["Q / E","向左 / 右侧飞"]]:[],["空格",Yt?"刹停悬停":"制动"],["左键 / J",Yt?"机炮":"主炮"],["F",Yt?"制导导弹":"同轴机枪"],["按住右键","手动瞄准"],["T / Tab","切换目标"],["X",Yt?"投放诱饵":"释放烟幕"],["按住 H","辅助作战"],["C",Yt?"追尾 / 座舱 / 锁定":"跟车 / 炮镜 / 锁定"],["按住 Z","放大"],["Esc","暂停 / 继续"],["Enter","结算生存或自由任务"]];if(n==="controls")c.innerHTML=h+f(Yt||re?"飞行手册":"车长手册")+'<div class="controls">'+u.map(([M,m])=>"<div><kbd>"+M+"</kbd>"+m+"</div>").join("")+'</div><div class="hint">'+(re?"按住 W 加速，接近 260 km/h 按 ↓ 拉起，离地后按 G 收轮。按住 H 可辅助飞行，开火由你控制。跟随引导对准跑道，放下起落架，接地后按 B 刹停。":(Yt?"先按 Shift 升空，松开后调节高度。转向目标，锁定后按 F 发射。":"炮塔独立转动，待准星对齐再开炮。尽量正面对敌，利用装填间隔转移。")+"<br>默认自动跟瞄，按住右键可指定落点。按住 H 辅助驾驶和开火，松开接管。手机用左摇杆驾驶，右侧按钮操作。")+"</div>"+Pi(["ok","知道了",!0]);else if(n==="settings"){c.innerHTML=h+f("游戏设置")+'<label class="setting">音效音量 <input data-setting="volume" type="range" min="0" max="100" value="'+Nt.volume+'"></label><label class="setting">渲染精度 <select data-setting="quality">'+["流畅","标准","高清"].map((M,m)=>'<option value="'+m+'" '+(Nt.quality===m?"selected":"")+">"+M+"</option>").join("")+"</select></label>"+[["shake","镜头震动"],["invert",re?"反转俯仰":"反转摇杆前后"],["touch","触屏控制"],["hints","操作提示"]].map(([M,m])=>'<label class="setting">'+m+'<input type="checkbox" data-setting="'+M+'" '+(Nt[M]?"checked":"")+"></label>").join("")+Pi(["ok","完成",!0]);for(const M of c.querySelectorAll("[data-setting]"))M.oninput=()=>{Nt[M.dataset.setting]=M.type==="checkbox"?M.checked:Number(M.value),hf(),o()}}else if(n==="paused")c.innerHTML=h+f("任务暂停")+d()+'<div class="hint">'+t.objective+"</div>"+Pi(["ok","继续任务",!0])+(t.state==="bonus"||t.mission>=5?Pi(["end","结束任务并结算"]):"")+Pi(["guide","操控"],["prefs","设置"])+Pi(["again","重新开始"],["home","返回基地"]);else{const M=t.state==="won";c.innerHTML=f(M?"任务完成":t.mission===5?"任务结束":"任务失败")+d()+ed(t.stars)+"<div>"+t.reason+'</div><div class="hint">本次得分 '+Math.round(t.score)+"　|　最高分 "+Qd().score+"　|　用时 "+Math.round(t.time)+" 秒</div>"+Pi(["home","返回基地"],["again","再来一次",!0])+(M&&Nt.mission<6?Pi(["advance","下一任务　→"]):"")}const S=(M,m)=>{const p=Bt("#"+M);p&&(p.onclick=m)};S("ok",e),S("back",e),S("home",i),S("again",s),S("end",a),S("prefs",()=>r("settings")),S("guide",()=>r("controls")),S("advance",()=>{Nt.mission++,ws(),i()}),l.onclick=M=>{M.target===l&&n!=="done"&&e()},(T=c.querySelector("button.primary"))==null||T.focus({preventScroll:!0})}function tu(){j_(),Array.from(Bt("#fleet").children).forEach((n,t)=>n.setAttribute("aria-pressed",String(t===dn))),Bt(".tab").textContent=re?"选择战机":Yt?"阿帕齐 · 武装直升机":"M4 · 主战坦克",Bt("#start").innerHTML=Ni(re?"plane":Yt?"rotor":"armor","#fffef0")+(Yt||re?"起飞！":"出击！"),Bt("#list").innerHTML=ir.map(([n],t)=>`<button class="mission" style="--s:${[-.75,.5,-.55,.3,-.2,.6,-.5][t]}deg; --x:${t%2?99:1}%; --y:${[.5,33.5,66.6,99.46][t>>1]}%" data-mission="${t}"><span class="thumb"></span><span class="info"><span><span class="num">0${t+1}</span>${n}</span><span class="rating"></span></span></button>`).join("");for(const n of document.querySelectorAll(".mission"))n.onclick=()=>{Nt.mission=Number(n.dataset.mission),ws()};document.querySelectorAll(".thumb").forEach((n,t)=>n.append($_(t)))}const eu=1030,Ho=Xt(),Pe=Xt(),Vo=Xt(),Go=Xt(),ba=(n,t)=>n.pos.distanceTo(t.pos);function vi(n,t,e){const i=Math.ceil(t.distanceTo(e)/87);for(let s=1;s<i;s++)if(Go.lerpVectors(t,e,s/i),Go.y<=Mr(n,Go.x,Go.z))return!1;return!0}function df(n,t,e=Xt(),i=eu){Pe.subVectors(t.pos,n.pos),Ho.subVectors(t.vel,n.vel);const s=i*i-Ho.lengthSq(),r=Pe.dot(Ho),o=s>1?(r+Math.sqrt(r*r+s*Pe.lengthSq()))/s:Pe.length()/i;return e.copy(t.pos).addScaledVector(Ho,o),e.y+=.5*Vn*o*o,e}function uf(n,t,e,i){if(i==="GUN")return"本次飞行仅限航炮";if(!t[i.toLowerCase()])return"导弹用完了";if(!e||e.hp<=0)return"没有目标";const s=i==="IR";Pe.subVectors(e.pos,t.pos);const r=Pe.length();return r>(s?5e3:17e3)?"太远":r<(s?155:300)?"太近":t.forward.dot(Pe)/r<(s?.81:.73)?"把机头对准目标":vi(n.map,t.pos,e.pos)?"":"在山丘后面"}function jh(n,t){const e=n.player,i=n.target;n.lead=i?df(e,i,n.lead||Xt()):null;const s=uf(n,e,i,n.weapon);if(s){n.lock=0,n.lockReason=s;return}let r=1.5;n.weapon==="IR"&&(r=(1.2-.24*(i.forward?i.forward.dot(Pe.normalize()):1))/(i.ab?1.21:1)),n.lock<1&&(n.lock=Math.min(1,n.lock+t/r),n.lock===1&&n.fx("lock",e)),n.lockReason=n.lock===1?"已锁定":"仍在锁定"}function nu(n,t,e,i){const s=t.pos.clone().addScaledVector(t.right,t[i.toLowerCase()]%2?2.6:-2.6).addScaledVector(t.up,-.75);n.missiles.push({pos:s,prev:s.clone(),vel:t.vel.clone().addScaledVector(t.forward,85),team:t.team,id:n.next++,kind:i,target:e,owner:t,age:0,active:i==="IR",travel:0,decoy:!1}),t[i.toLowerCase()]--,t.launchAt=n.time+(t===n.player?.62:6+n.rnd()*4),n.fx("launch",t)}function iu(n,t){if(!t.flares||t.flareAt>n.time)return!1;t.flareAt=n.time+.6;const e=t.pos.clone().addScaledVector(t.forward,-5),i={pos:e,prev:e.clone(),vel:t.vel.clone().multiplyScalar(.48).addScaledVector(t.right,t.flares%2?-44:44).addScaledVector(t.up,-25),team:t.team,id:n.next++,age:0};n.flares.push(i),t.flares--,n.fx("flare",t);for(const s of n.missiles){if(s.target!==t||ba(t,s)>3600)continue;const r=(s.kind==="IR"?1:.67)*(t.ab?.49:1)*(t===n.player?1.28:.58);n.rnd()<.85*r&&(s.target=i,s.decoy=!0)}return!0}function su(n,t,e=t.forward,i=!1){if(t.gun<1||t.triggerAt>n.time+1e-6)return;t.triggerAt=n.time+.025,t.gun--;const s=t.pos.clone().addScaledVector(t.forward,i?-16:5);let r=e;t===n.player&&n.target&&n.lead&&(Pe.subVectors(n.lead,t.pos).normalize(),t.forward.dot(Pe)>Math.cos([.11,.075,.036][n.difficulty])&&(r=Pe));const o=t===n.player?2:t.type==="ace"?5:12,a=t.vel.clone().addScaledVector(r,eu).addScaledVector(t.right,(n.rnd()-.5)*o).addScaledVector(t.up,(n.rnd()-.5)*o);n.bullets.push({id:n.next++,pos:s,prev:s.clone(),vel:a,age:0,team:t.team,owner:t}),n.time-t.gunFx>.068&&(n.fx("gun",t),t.gunFx=n.time)}function zc(n,t){return t.pos.y>Mr(n.map,t.pos.x,t.pos.z)}function ru(n,t,e){Pe.subVectors(n.prev,t.prev),Vo.subVectors(n.pos,t.pos).sub(Pe);const i=se(-Pe.dot(Vo)/(Vo.lengthSq()||1),0,1);return Pe.addScaledVector(Vo,i).lengthSq()<e*e}function tv(n,t,e){t.age+=e,t.prev.copy(t.pos);const i=t.target,s=t.kind==="RADAR";if(i){const o=ba(i,t);s&&o<2500&&(t.active=!0),(i.hp<=0||t.decoy&&i.age>2.3||!t.active&&(t.owner.hp<=0||t.owner.forward.dot(Pe.subVectors(i.pos,t.owner.pos).normalize())<.59||!vi(n.map,t.owner.pos,i.pos)))&&(t.owner===n.player&&!t.active&&n.say("目标离开雷达照射范围",1.3),t.target=null)}const r=Math.min(s?1120:835,t.vel.length()+e*(s?190:255));if(t.vel.normalize(),t.target){Pe.subVectors(i.pos,t.pos);const o=Pe.length();if(o>30&&t.vel.dot(Pe)/o<-.3)t.target=null;else{const a=o/Math.max(220,r-Pe.dot(i.vel)/Math.max(1,o));Pe.addScaledVector(i.vel,Math.min(8,a)*.94).normalize();const l=Math.acos(se(t.vel.dot(Pe),-1,1)),c=(s?31:43)*Vn*e/r;l>1e-5&&t.vel.lerp(Pe,Math.min(1,c/l)).normalize()}}return t.vel.multiplyScalar(r),t.pos.addScaledVector(t.vel,e),t.travel+=r*e,zc(n,t)?t.target&&ru(t,i,i.type==="bomber"?31:20)?(t.decoy||n.damage(i,s?123:92,t.owner,!0),n.fx("explosion",t),!1):t.travel<(s?20300:6900):(n.fx("explosion",t),!1)}function ev(n,t){const e=n.balloons.length?n.balloons:n.planes;n.bullets=n.bullets.filter(i=>{if(i.age+=t,i.prev.copy(i.pos),i.vel.y-=Vn*t,i.pos.addScaledVector(i.vel,t),i.age>2.5||!zc(n,i))return!1;for(const s of e){if(s.team===i.team||s.hp<=0)continue;const r=s.radius||(s.type==="bomber"?20:s===n.player?7:10);if(ru(i,s,r))return n.damage(s,i.owner===n.player?11:4,i.owner,!1),!1}return!0}),n.flares=n.flares.filter(i=>(i.age+=t,i.prev.copy(i.pos),i.vel.multiplyScalar(1-t*1.15),i.vel.y-=t*Vn,i.pos.addScaledVector(i.vel,t),i.age<3&&zc(n,i))),n.missiles=n.missiles.filter(i=>tv(n,i,t)),n.incoming=null;for(const i of n.missiles)i.target===n.player&&(!n.incoming||ba(i,n.player)<ba(n.incoming,n.player))&&(n.incoming=i)}const nv=Math.PI*2;let kr=[],Or=new Map,oa=-2;function iv(){kr=[],Or.clear(),oa=-2}const zl=new Map;function ou(n){if(zl.has(n))return zl.get(n);const t=document.createElement("canvas"),e=t.getContext("2d"),i=pe(n.length*7967);t.width=t.height=192,e.translate(96,96);let s={explosion:["#ac3627","#f2641e","#ffcc28","#fff5ab"],hit:["#be3d1d","#fca921","#ffe756","#fffcec"],pop:["#cd2929","#fe5b30","#ffd541","#fff1ce"],smoke:["#575669","#7f8495","#bbb8b0","#dbd9c9"],mist:["#a3adc3","#e3ebea","#fffcf1","#fffde7"],flare:["#d66222","#ffba21","#fff8a6","#fffef7"]}[n];const r=n==="smoke"||n==="mist";for(let o=0;o<4;o++){e.save(),e.rotate(o*2.04),e.strokeStyle=s[0],e.lineWidth=1.7,e.fillStyle=s[o],e.beginPath();for(let a=0;a<48;a++){const l=nv*a/48,c=(r?(1-.2*Math.sin(l*7)+i()*.14)*.75:a%2?.8+i()*.34:.3+i()*.16)*(81-o*17);e.lineTo(Math.cos(l)*c,Math.sin(l)*c)}e.closePath(),e.fill(),e.stroke(),e.clip();for(let a=0;a<480;a++){e.globalAlpha=.09+i()*.52,e.strokeStyle=a%4?"#fffef0":s[0],e.lineWidth=.55+i()*1.9;let l=i()*200-116,c=i()*195-90;e.beginPath(),e.moveTo(l,c),e.lineTo(l+28,c-17-i()*6),e.stroke()}e.restore()}return zl.set(n,t),t}function sv(n,t,e,i,s,r){const{time:o,player:a}=t,l=(f,d,u,S,T=0)=>{d.z<2||!d.on||(u=Math.min(innerHeight*1.7,u),n.save(),n.translate(d.x,d.y),n.rotate(T),n.globalAlpha=se(S,0,1),n.drawImage(ou(f),-u/2,-u/2,u,u),n.restore())};for(const f of e)f.type==="hurt"&&(oa=o),["explosion","hit","pop","touchdown"].includes(f.type)&&kr.push({...f,time:o});kr=kr.filter(f=>o-f.time<2.4);const c=(f,d,u,S)=>{f.z<1||d.z<1||(n.strokeStyle=S,n.lineWidth=u,n.beginPath(),n.moveTo(f.x,f.y),n.lineTo(d.x,d.y),n.stroke())};function h(f,d,u,S,T){let M=Or.get(f);M||(M=[],Or.set(f,M));const m=M.at(-1);if(m&&o-m.t<.014)return;const p=m&&o-m.t<.32?Math.ceil((o-m.t)/.026):1;for(let y=1;y<=p;y++){const x=m?Xt().lerpVectors(m.pos,d,y/p):d.clone(),g=m?m.t+(o-m.t)*y/p:o;M.push({pos:x,t:g,kind:u,maxAge:S,thickness:T})}}for(const f of t.planes)if(f.hp<f.maxHp*.48&&h(f.id+"sm",f.pos.clone().addScaledVector(f.forward,-6),"smoke",2.2,11),f.g>4||f.ab||f.pos.y>2900)for(let d of[-1,1])h(f.id+"v"+d,f.pos.clone().addScaledVector(f.right,d*(f.type==="bomber"?14:5+f.jet*.47)).addScaledVector(f.forward,-3.7),"vapor",.75,.114);for(const f of t.missiles)h(f.id,f.pos,"mist",1.9,1.44);for(const f of t.flares)h(f.id,f.pos,"flare",1.3,.76);for(let[f,d]of Or){for(;d.length&&o-d[0].t>d[0].maxAge;)d.shift();if(!d.length){Or.delete(f);continue}if(!vi(t.map,a.pos,d.at(-1).pos))continue;let u;for(const S of d){let T=(o-S.t)/S.maxAge,M=i(S.pos),m=se(s*S.thickness/M.z,1,28);if(u&&M.z>1&&u.z>1&&(M.on||u.on)){const p=S.kind==="mist",y=S.kind==="vapor",x=M.x-u.x,g=M.y-u.y,_=Math.hypot(x,g),E=Math.sin(S.t*81)*.17;if(_>.2){const w=Math.min(1,M.z/14),v=Math.max(.85,Math.min(m*(p?.49:.73),y?4:8))*(1+E);n.globalAlpha=(1-T)*(p?.38:y?.6:.67)*w;const b=S.kind==="smoke"?"#454856":S.kind==="flare"?"#ffd130":"#fffef3";c(u,M,v,b);for(let A=-1;A<=1;A+=2){const R=(A*.75+E)*v/_,C=g*R,P=-x*R;c({x:u.x+C,y:u.y+P,z:u.z},{x:M.x+C*.6,y:M.y+P*.6,z:M.z},Math.max(.54,v*.24),A<0?"#b8c6da":b)}n.globalAlpha=1}}(S.kind==="mist"||S.kind==="smoke")&&l(S.kind,M,m*(.62+3.1*T),.66*(1-T),S.t*3),u=M}}for(let f of[...t.missiles,...t.flares]){if(!vi(t.map,a.pos,f.pos))continue;const d=i(Xt().lerpVectors(f.prev,f.pos,r)),u=i(f.pos.clone().addScaledVector(f.vel,-.009));c(d,u,3.6,"#a8492c"),c(d,u,1.8,"#fff4ac"),l("flare",d,se(s*(f.kind?1.4:3.1)/d.z,6,f.kind?24:60),1,f.id)}for(let f of t.bullets){const d=Xt().lerpVectors(f.prev,f.pos,r),u=i(d);if(!u.on||u.z<3||!vi(t.map,a.pos,d))continue;const S=i(d.addScaledVector(f.vel,-Math.min(.022,f.age)));c(u,S,3.65,f.team?"#bd271f":"#c66716"),c(u,S,1.8,f.team?"#ffb167":"#fff3a1")}for(let f of kr){const{pos:d,type:u}=f,S=o-f.time,T=i(d),M=u==="explosion";if(T.z<2||!vi(t.map,a.pos,d))continue;const m=se(s*(M?105:u==="pop"?80:u==="hit"?16:7)/T.z,7,innerHeight);if(M||u==="touchdown")for(let p=0;p<7;p++){const y=i(d.clone().add(Xt(Math.sin(p*4)*S*26,S*(10+p*4),Math.cos(p*6)*S*20)));l(u==="touchdown"?"mist":"smoke",y,m*(.24+S*.54),.83-S*.4,p+S*.4)}S<.7&&u!=="touchdown"&&l(u,T,m*(.58+1.5*S),1-S/(u==="hit"?.19:.7),T.z%1*.04)}o-oa<.35&&(n.fillStyle="rgba(200,35,20,"+(.35-o+oa)*.85+")",n.fillRect(0,0,innerWidth,innerHeight))}const He="#182940",gi="#172732",sr="#fff9df",Qs="#728387",tr="#42515e",ys="#ccdad2",Hi="#ffce45",rr="#ed4932",Ea=2*Math.PI;let is;function yi(n,t,e,i,s,r=He,o=2){n.beginPath(),n.arc(t,e,i,0,Ea),n.fillStyle=s,n.fill(),r&&(n.lineWidth=o,n.strokeStyle=r,n.stroke())}function sn(n,t,e,i,s,r=sr,o="Kalam"){n.font="bold "+s+"px "+o+", sans-serif",n.textAlign="center",n.textBaseline="middle",n.fillStyle=r,n.fillText(i,t,e)}function Hc(n,t,e,i=6){yi(n,t,e,i,Qs,He,1.8),nt(n,He,t-i*.6,e+i*.4,t+i*.6,e-i*.4,1.5),nt(n,ys,t-i*.5,e-.35*i,t,e-i*.62,1)}function au(n,t,e,i){n.save(),n.translate(t,e),n.scale(i/85,i/85),kt(n,[-72,-84,71,-83,84,-69,86,69,73,84,-69,83,-85,68,-84,-68],tr,He,3);for(const r of[-1,1])for(const o of[-1,1])Hc(n,r*68,o*68,5);yi(n,0,0,80,ys,He,3),yi(n,0,0,77,Qs,He,1),yi(n,0,0,71,gi,He,4),n.restore()}function rv(n,t,e,i,s,r,o,a=!1){au(n,t,e,i),n.save(),n.translate(t,e),n.scale(i/85,i/85);for(let l=0;l<=50;l++){const c=(l/50-.5)*Math.PI*1.5,h=Math.sin(c),f=-Math.cos(c),d=l%5===0?55:62;nt(n,a&&(l>43||l<7)?rr:sr,h*67,f*67,h*d,f*d,l%5===0?2.2:1.2),l%10===5&&sn(n,h*45,f*45+1,String(o*l/50-o*.5),12)}sn(n,0,-22,s,13,ys),sn(n,0,55,r,11,ys),n.restore()}function ov(n,t,e,i,s,r){n.save(),n.translate(t,e),n.scale(i/85,i/85),n.save(),n.rotate((Math.max(0,Math.min(1,.5+s/r))-.5)*Math.PI*1.5),kt(n,[-3,13,-1,-62,1,-62,4,13],Hi,He,1),yi(n,0,0,6,rr,sr,1),n.restore(),n.fillStyle=He,n.fillRect(-32,18,64,24),sn(n,0,32,Math.round(s),20),n.restore()}function av(n,t,e,i){n.save(),n.translate(t,e),n.beginPath(),n.arc(0,0,77,0,Ea),n.clip(),n.save(),n.rotate(-i.roll);const s=Math.max(-86,Math.min(86,i.pitch*126));n.fillStyle="#3982bd",n.fillRect(-100,-100,200,200),n.fillStyle="#b26a3d",n.fillRect(-100,s,200,190),nt(n,sr,-100,s,100,s,2);for(let r=-6;r<=6;r++)if(r){const o=r%2===0?25:12,a=s+r*11;nt(n,sr,-o,a,o,a,1.2)}kt(n,[-5,-73,5,-73,0,-62],sr),n.restore();for(const r of[-1,1])nt(n,He,12*r,2,49*r,2,6),nt(n,Hi,12*r,1,49*r,1,4),nt(n,Hi,12*r,1,12*r,8,4);yi(n,0,2,3,Hi),n.restore()}function lv(n){n.save(),n.translate(448,-144),n.scale(.61,.61),n.rotate(-.118),kt(n,[-110,-71,112,-72,113,64,81,87,-106,79],"#15243799"),kt(n,[-114,-78,107,-80,105,56,75,76,-113,72],"#ffe781","#735531",1.8),kt(n,[105,56,75,76,80,52],"#fff5b6","#8e652d",1.5);for(let t=0;t<4;t++)nt(n,"#ba994d",-105,-36+t*30,97,-34+t*30,1,.56);n.save(),n.translate(-4,-76),n.rotate(.15),kt(n,[-57,-14,57,-15,53,-6,57,0,54,5,55,14,-56,12,-52,7,-57,-2,-54,-8],"#f6ebc6bd","#a2926f8c",1),n.restore(),sn(n,-2,-24,"低空悬停",36,He,"Ma"),sn(n,2,20,"稳住！",39,rr,"Ma"),nt(n,rr,-74,48,61,44,3),nt(n,rr,-34,52,47,49,1.5),n.restore()}const xn="#8fefba",lu=n=>String((Math.round(180*n/Math.PI)%360+360)%360).padStart(3,"0");function cv(n,t){const e=t/2,i=Math.min(1,t/1390);n.translate(e,900);for(const o of[-1,1]){n.save(),n.scale(o,1);const a=[e*.67,-910,e*.85,-484,e*.89,-221],l=(c,h,f,d)=>{for(let u=0;u<c.length-2;u+=2)nt(n,f,c[u]+h*i,c[u+1],c[u+2]+h*i,c[u+3],d*i)};l(a,-34,"#ffffee60",5),l(a,-41,"#ffffee60",2),l(a,0,He,41),l(a,0,tr,34),l(a,-11,ys,4),l(a,12,gi,6),l([e*.85,-484,e,-518],0,gi,27),l([e*.85,-484,e,-518],0,Qs,16);for(let c=0;c<6;c++){const h=c/5;Hc(n,e*(.67+h*.18),-910+426*h,6*i)}kt(n,[e*.89,-267,e,-355,e,25,e*.53,25,e*.66,-141],tr,He,4),l([e,-333,e*.88,-227,e*.6,-123],0,ys,5);for(let c=0;c<12;c++){const h=e*(.91+.006*c);nt(n,c%2?He:Hi,h,-228+c*9,h+24*i,-215+c*9,8*i)}n.restore()}n.scale(i,i);const s=e/i,r=[-s,6,-s,-87,-536,-185,-421,-207,-320,-231,-165,-232,-111,-275,116,-275,158,-232,323,-231,414,-210,534,-182,s,-87,s,6];kt(n,r,gi,He,5),n.save(),n.translate(0,10),kt(n,r,Qs,He,2),n.translate(0,12),kt(n,r,tr,He,3),n.restore();for(const o of[-1,1]){for(const a of[154,320,472,559])Hc(n,o*a,-20);for(let a=0;a<8;a++)nt(n,gi,o*(379+a*12),-166+a*2.4,o*(386+a*12),-157+a*2.4,5);n.save(),n.translate(o*258,-114),kt(n,[-104,-93,98,-94,108,-82,109,83,96,93,-98,93,-108,83,-108,-82],tr,He,5);for(const a of[-1,1])for(let l=-3;l<=3;l++){const c=l*23;n.fillStyle=gi,n.fillRect(c-8,a*81-5,17,11),n.fillStyle=l===0&&a===-1?Hi:Qs,n.fillRect(c-7,a*81-5,14,8),n.fillStyle=gi,n.fillRect(a*98-4,l*20-6,9,14),n.fillStyle=Qs,n.fillRect(a*98-4,l*20-6,7,11)}n.fillStyle=He,n.fillRect(-90,-71,180,142),n.fillStyle="#102f2b",n.fillRect(-85,-67,170,134);for(let a=-60;a<66;a+=6)nt(n,"#8beba0",-85,a,85,a,1,.07);n.restore()}rv(n,-439,-106,61,"V/S","m/s",40,!0),au(n,0,-141,105),lv(n);for(let o=-6;o<=6;o++)nt(n,gi,11*o,-249,11*o+5,-243,5);for(let o=0;o<3;o++)n.fillStyle=gi,n.fillRect(388+o*58,-54,49,35),sn(n,412+o*58,-35,["PWR","ENG","ARM"][o],15,ys),yi(n,412+o*58,-11,6,xn)}function fv(n,t){const e=t.player;av(n,0,-141,e),ov(n,-439,-106,61,e.vel.y,40),n.save(),n.translate(-258,-114),sn(n,0,-50,"FLT   ·   "+lu(e.yaw)+"°",17,xn),nt(n,xn,-79,-40,79,-40,1);const i=Math.hypot(e.vel.x,e.vel.z)*3.6;for(const[s,r,o,a]of[[0,"KPH",i,310],[1,"AGL",e.agl,300],[2,"ALT",e.pos.y,400]]){const l=-20+32*s;sn(n,-56,l,r,15,xn);for(let c=0;c<11;c++)nt(n,c<o/a*11?xn:"#38665f",-32+c*5.7,l-6,-32+c*5.7,l+6,4);sn(n,52,l,Math.round(o),19,xn)}n.restore(),n.save(),n.translate(258,-114),sn(n,0,-52,"WPN   ·   30 mm",17,xn),nt(n,xn,-79,-40,79,-40,1);for(const[s,r,o]of[[0,"GUN",e.gun],[1,"MSL",e.ammo],[2,"FLR",e.decoys]]){const a=-22+30*s;sn(n,-56,a,r,15,xn),sn(n,-11,a,o,16,o?xn:Hi)}if(yi(n,46,9,29,"#092526",xn,1),nt(n,xn,46,9,46+26*Math.sin(e.turret),9-26*Math.cos(e.turret),3),nt(n,xn,12,9,80,9,1,.5),nt(n,xn,46,-25,46,43,1,.5),t.target){const s=Math.atan2(t.target.pos.x-e.pos.x,e.pos.z-t.target.pos.z)-e.yaw;yi(n,46+21*Math.sin(s),9-21*Math.cos(s),4,t.lock===1?rr:Hi,null)}n.restore()}function hv(n,t,e,i,s){var g;const r=i.player,o=Math.min(t,e),a=Math.min(1.15,o/690);n.translate(t/2,e/2);const l=n.createRadialGradient(0,0,o*.29,0,0,Math.min(o*.92,Math.hypot(t,e)*.5));l.addColorStop(0,"#17202100"),l.addColorStop(.55,"#26333829"),l.addColorStop(.7,"#111d21a2"),l.addColorStop(1,"#0b161bde"),n.fillStyle=l,n.fillRect(-t/2,-e/2,t,e);const c=o*.699;n.strokeStyle="#101923",n.lineWidth=9*a,n.beginPath(),n.arc(0,0,c,0,Ea),n.stroke(),n.strokeStyle="#8ba0a7",n.lineWidth=1.7*a,n.beginPath(),n.arc(0,0,c-7*a,0,Ea),n.stroke(),n.scale(a,a);const h="#162325",f="#ffd76a",d=((s==null?void 0:s.fov)||48)*Math.PI/180,u=e/(2e3*Math.tan(d/2)*a),S=u>3.8?5:u>1.6?10:20,T=u*S,M=Math.floor(291/T);n.shadowColor="#fffbcc",n.shadowBlur=2;for(const _ of[-1,1]){nt(n,h,_*33,0,_*210,0,1.8),nt(n,h,_*210,0,_*287,0,4);for(let E=Math.ceil(34/T);E<=M;E++){const w=_*E*T,v=E%5?5:10;nt(n,h,w,-v,w,v,1.6),E%5===0&&sn(n,w,23,E*S,14,h)}nt(n,h,_*21,-16,_*8,-16,2),nt(n,h,_*21,-16,_*21,-7,2)}nt(n,h,0,25,0,150,1.4);for(let _=1;_<Math.ceil(148/T);_++){const E=T*_;if(E<26)continue;const w=_%2?8:17;nt(n,h,-w,E,w,E,1.4),_%2||sn(n,w+19,E+1,_*S,14,h)}n.shadowBlur=0;const m=((g=i.target)==null?void 0:g.pos)||i.aim,p=m?Math.round(m.distanceTo(r.pos)):0,y=(_,E,w,v=!1)=>{n.fillStyle="#162625c9",n.fillRect(_-63,E-15,126,30),sn(n,_,E+2,w,17,v?f:"#d7f9ce")};y(-186,93,lu(r.yaw+r.turret)+"°  AZ"),y(186,93,(p||"—")+" m",!0),y(-186,132,"EL  "+(r.elevation*180/Math.PI).toFixed(1)+"°"),y(186,132,r.reload>0?r.reload.toFixed(1)+" s  装填":"AP  ·  就绪",r.reload>0);const x=Math.max(0,Math.min(1,1-r.reload/r.config.reloadMax));for(let _=0;_<14;_++)nt(n,_<14*x?f:tr,127+9*_,154,127+9*_,159,6)}function dv(n,t,e){const i=ae(Math.round(n*e),Math.round(t*e));i.scale(i.canvas.height/900,i.canvas.height/900),cv(i,n/t*900);const s=ae(384);Qt(s,-.67,1900,88,.98,1007),Qt(s,.81,772,75,.93,1234);const r=pe(267);s.fillStyle="#fffeef40";for(let o=0;o<12800;o++)s.fillRect(r()*384,r()*384,r()*1.4,r()*2);return i.resetTransform(),i.globalCompositeOperation="source-atop",i.globalAlpha=.57,i.fillStyle=i.createPattern(s.canvas,"repeat"),i.fillRect(0,0,i.canvas.width,i.canvas.height),{w:n,h:t,dpr:e,canvas:i.canvas,loaded:document.fonts.status}}function uv(n,t,e,i,s){if(i.player.type==="tank"){n.save(),hv(n,t,e,i,s),n.restore();return}const r=Math.min(2,Math.max(1,n.canvas.width/t));(!is||is.w!==t||is.h!==e||is.dpr!==r||is.loaded!==document.fonts.status)&&(is=dv(t,e,r)),n.save(),n.drawImage(is.canvas,0,0,t,e);const o=Math.min(e/900,t/1390);n.translate(t/2,e),n.scale(o,o),n.lineCap="round",fv(n,i),n.restore()}const ss="#fffef2",_n="#162f4d",Li="#114a92",Wo="#197450",rs="#bb2920",pv="#f6ae1b";let Br=[],aa=-1,Vc=-1,Gc=-1;function mv(){Br=[],aa=Vc=Gc=-1}const Xo=2*Math.PI;function gv(n,t,e,i,s,r,o,a){const l=innerWidth,c=innerHeight,h=c*.5/Math.tan(t.fov*Math.PI/360),f=l/2,d=c/2,u=e.player,S=e.target,T=e.heli,M=l<755||c<490,m=o.touch,p=Wn(Math.min(l/1130,c/720),.77,1.54),y=e.time;n.clearRect(0,0,l,c),n.save(),n.lineCap="round",n.lineJoin="round";const x=G=>{const I=G.clone().applyMatrix4(t.matrixWorldInverse),N=-I.z,W=f+I.x*h/Math.max(.02,N),Y=d-I.y*h/Math.max(.02,N);return{x:W,y:Y,z:N,on:N>.22&&W>0&&W<l&&Y>0&&Y<c}};function g(G,I,N,W,Y,J=1){n.beginPath(),n.moveTo(G,I),n.lineTo(N,W),n.strokeStyle=Y,n.lineWidth=J*p,n.stroke()}function _(G,I,N,W,Y=1,J=0,lt=Xo){n.beginPath(),n.arc(G,I,N,J,lt),n.strokeStyle=W,n.lineWidth=Y*p,n.stroke()}function E(G,I,N,W=18,Y=_n,J="center",lt=3){n.font="700 "+W*p+"px Kalam,Ma,sans-serif",n.textAlign=J,n.textBaseline="middle",n.fillStyle=Y,n.lineWidth=lt*p,n.strokeStyle=ss,lt&&n.strokeText(G,I,N),n.fillText(G,I,N)}function w(G,I,N,W){n.beginPath(),n.moveTo(G,I),n.lineTo(G+N,I-1),n.lineTo(G+N+.5,I+W),n.lineTo(G-1,I+W+1),n.closePath(),n.strokeStyle=_n,n.lineWidth=1.4*p,n.fillStyle="#fffef1ec",n.fill(),n.stroke(),g(G+1,I+W+2,G+N-1,I+W+3,"#1b314869",2)}function v(G,I,N,W,Y=1,J=he()){Br.push({type:G,pos:I.clone(),vel:J,birth:y,sz:N,life:W,alpha:Y,spin:I.z*12+y*6})}for(const G of i){const I=G.pos,N=G.type;if(N==="hurt"&&(aa=y),N==="hit"&&G.team===1&&(Vc=y),N==="explosion"||N==="blast"){const W=N==="explosion";v("explosion",I,W?17:7,.64);for(let Y=0;Y<7;Y++){const J=he(Math.sin(Y*9)*5,2+Y*.85,Math.cos(Y*9)*5);v("smoke",I,(W?8:4)+Y*.6,1.5+Y*.106,.72,J),v("flare",I,.28+Y*.1,.54+Y*.055,.9,J.clone().multiplyScalar(2.7))}}else if(N==="fire"){const W=G.kind==="shell";(s!==1||G.unit!==u)&&v("flare",I,W?4.7:1.32,W?.19:.081),v("mist",I,W?4.15:1.25,W?.82:.39,.5,he(.5,1.6,-.2))}else if(N==="hit"||N==="ricochet")v("hit",I,2.8,.28);else if(N==="smoke"||N==="flare")for(let W=-5;W<=5;W++){const Y=he(W*1.3,N==="smoke"?2.2+Math.sin(W):3,-3+Math.cos(W)*2);v(N==="smoke"?"smoke":"flare",I,N==="smoke"?9:2.1,N==="smoke"?3.2:1.84,.94,Y)}}if(y-Gc>.041){Gc=y;for(const G of e.shots)G.kind==="missile"&&v("mist",G.pos,1.39,1.5,.81);for(const G of e.units)if(!(G.pos.distanceTo(u.pos)>300)){if(G.type==="tank"&&Math.abs(G.speed)>3||G.type==="heli"&&G.agl<6&&!G.onGround){const I=G.type==="heli";for(const N of[-1,1]){const W=he(Math.cos(G.yaw)*N,0,Math.sin(G.yaw)*N),Y=G.pos.clone().addScaledVector(W,I?2:1.5).add(he(-Math.sin(G.yaw)*2,.33-(I?G.agl:0),Math.cos(G.yaw)*2));v("mist",Y,I?3.1:1.85,1.03,.35,W.multiplyScalar(I?6:1.25).add(he(0,.63,0)))}}G.hp<G.maxHp*.34&&v("smoke",nn(G),2.2,1.7,.61,he(.5,2.75,-.3))}}Br=Br.filter(G=>y-G.birth<G.life);for(const G of Br){const I=y-G.birth,N=I/G.life,W=G.pos.clone().addScaledVector(G.vel,I);G.type==="flare"&&(W.y-=5*I*I);const{x:Y,y:J,z:lt}=x(W);if(lt<1.1)continue;const Mt=Math.min(c*1.35,h*G.sz*(.61+N*1.31)/lt);Y<-Mt||Y>l+Mt||J<-Mt||J>c+Mt||(n.save(),n.translate(Y,J),n.rotate(G.spin+N*.5),n.globalAlpha=(1-N)*G.alpha,n.drawImage(ou(G.type),-Mt/2,-Mt/2,Mt,Mt),n.restore())}for(const G of e.shots){const I=x(G.pos),N=x(G.pos.clone().addScaledVector(G.vel,-Math.min(G.age,.018)));I.z<1||N.z<1||(g(I.x,I.y,N.x,N.y,G.team?"#cd3f29":"#f08218",3.9),g(I.x,I.y,N.x,N.y,"#fffcc2",1.95))}if(o.clean){n.restore();return}if(s===1&&uv(n,l,c,e,t),y-aa<.48){const G=n.createRadialGradient(f,d,c*.23,f,d,l*.61);G.addColorStop(0,"#be291900"),G.addColorStop(1,"#ce3018c9"),n.globalAlpha=1-(y-aa)/.48,n.fillStyle=G,n.fillRect(0,0,l,c),n.globalAlpha=1}const b=M?26:37;function A(G,I,N,W=14,Y=null){let{x:J,y:lt,z:Mt,on:k}=x(G);if(!k||J<b||J>l-b||lt<b||lt>c-b){if(!N)return;let bt=Math.atan2(lt-d,J-f);Mt<=0&&Math.abs(J-f)<.5&&(bt=Math.PI);const Et=Math.min((f-b)/Math.abs(Math.cos(bt)),(d-b-26*p)/Math.abs(Math.sin(bt)));J=f+Math.cos(bt)*Et,lt=d+Math.sin(bt)*Et,n.save(),n.translate(J,lt),n.rotate(bt),n.beginPath(),n.moveTo(12,0),n.lineTo(-8,-9),n.lineTo(-4,0),n.lineTo(-8,9),n.closePath(),n.lineWidth=3,n.strokeStyle=ss,n.stroke(),n.fillStyle=I,n.fill(),n.restore();return}const Ut=Wn(Y?h*3.45/Mt:W*p,W*p,c*.13);for(const bt of[-1,1])for(const Et of[-1,1]){const yt=J+Ut*bt,ee=lt+Ut*Et;for(const Tt of[4,1.9])g(yt,ee,yt-Ut*bt*.52,ee,Tt===4?ss:I,Tt),g(yt,ee,yt,ee-Ut*Et*.52,Tt===4?ss:I,Tt)}if(N){const bt=Math.round(u.pos.distanceTo(G));E(N+"  "+bt+" m",Wn(J,56,l-56),lt-Ut-14*p,16,I),Y&&(g(J-23*p,lt+Ut+8*p,J+23*p,lt+Ut+8*p,ss,5),g(J-23*p,lt+Ut+8*p,J+(-23+46*Y.hp/Y.maxHp)*p,lt+Ut+8*p,I,3),T&&e.lock>0&&_(J,lt,Ut*1.25,Wo,2.35,-Math.PI*.5,Xo*e.lock-Math.PI*.5))}}for(const G of e.units){if(G===u)continue;const I=G===S,N=nn(G),W=va(e,nn(u),N);!W&&!I||A(N,W?G.team?e.lock===1&&I?Wo:rs:Li:"#6a6274",I?W?G.name:"地形遮挡":"",I?18:8,I?G:null)}e.waypoint&&A(e.waypoint,Li,e.landing?"停靠点":"航点",11);const R=x(e.bore);if(R.on){const{x:G,y:I}=R;for(const N of[4,1.85]){const W=N===4?ss:_n;_(G,I,10*p,W,N);for(const Y of[-1,1])g(G+8*Y*p,I,G+21*Y*p,I,W,N),g(G,I+9*Y*p,G,I+17*Y*p,W,N);_(G,I,1.1*p,W,N)}if(!T&&u.reload>0&&_(G,I,25*p,pv,3,-Math.PI/2,-Math.PI/2+Xo*(1-u.reload/u.config.reloadMax)),y-Vc<.22)for(const N of[-1,1])for(const W of[-1,1])g(G+5*N*p,I+5*W*p,G+12*N*p,I+12*W*p,rs,2)}if(r.aim){const{x:G,y:I}=x(r.aim);_(G,I,7*p,rs,2)}const C=15*p,P=15*p,L=(M?188:242)*p;w(C,P,L,61*p),E("0"+(e.mission+1)+"  "+af[e.kind][e.mission].name+"    "+Math.round(e.score)+" 分",C+11*p,P+17*p,M?15:19,Li,"left",0),E(e.objective,C+11*p,P+44*p,Math.min(17,(L/p-19)/Math.max(1,e.objective.length)),_n,"left",0);const O=(M?145:216)*p,H=l-O-16*p,B=M?61*p:P+37*p;w(H,B,O,62*p),E((T?"机炮 ":"主炮 ")+u.gun+"    "+(T?"导弹 ":"机枪 ")+u.ammo,H+O/2,B+17*p,M?15:18,_n);const z=T?S?e.lockReason:"搜索中":u.reload>0?"装填 "+u.reload.toFixed(1)+"s":"已就绪";if(E((T?"诱饵 ":"烟幕 ")+u.decoys+"    "+z,H+O/2,B+44*p,M?13:16,u.reload>0&&!T?rs:Wo),l>780){const G=u.yaw*180/Math.PI;for(let I=Math.round(G/10)-5;I<=Math.round(G/10)+5;I++){const N=f+(I*10-G)*3.93*p;g(N,11*p,N,20*p,ss,4),g(N,10*p,N,19*p,_n,1.7),I%3===0&&E((I*10%360+360)%360,N,31*p,13)}w(f-31*p,11*p,62*p,28*p),E(String((Math.round(G)%360+360)%360).padStart(3,"0")+"°",f,26*p,17,_n)}const V=m?P+72*p:c-(M?85:113)*p,q=(M?149:191)*p;w(C,V,q,(M?65:91)*p),E(Math.round(u.speed*3.6)+" km/h    "+(T?Math.round(u.agl)+" m":u.speed<-.1?"倒车":u.speed<.25?"驻车":"前进"),C+q/2,V+19*p,M?15:19,Li);const Q=u.hp/u.maxHp;if(E("装甲",C+11*p,V+45*p,16,_n,"left"),g(C+51*p,V+44*p,C+q-13*p,V+44*p,"#d6d8ce",9),g(C+51*p,V+44*p,C+51*p+Math.max(0,Q)*(q-64*p),V+44*p,Q>.33?Wo:rs,8),M||E(T?"升降 "+u.vel.y.toFixed(1)+" m/s  "+(u.onGround?"接地":"飞行中"):"炮塔 "+Math.round(u.turret*180/Math.PI%360)+"°    "+(u.cover>0?"烟幕中":u.name),C+q/2,V+72*p,15,_n),!m||l>780){let W=function(Y,J,lt){const Mt=Y.x-u.pos.x,k=Y.z-u.pos.z,Ut=(G-5)/Math.max(Math.hypot(Mt,k),T?450:310),bt=u.yaw,Et=Ut*(Mt*Math.cos(bt)+k*Math.sin(bt)),yt=Ut*(k*Math.cos(bt)-Mt*Math.sin(bt));_(Et,yt,lt*p,J,3)};var rt=W;const G=(M?43:65)*p,I=l-G-19*p,N=m?c*.56:c-G-19*p;n.fillStyle="#fffef2dd",n.beginPath(),n.arc(I,N,G,0,Xo),n.fill(),_(I,N,G,_n,1.7),_(I,N,G*.53,"#647b9299",.9),n.save(),n.translate(I,N),n.fillStyle="#6397c63b",n.beginPath(),n.moveTo(0,0),n.arc(0,0,G,-2.1,-1.04),n.fill();for(const Y of e.units)Y!==u&&W(Y.pos,Y.team?rs:Li,Y===S?3:1.65);e.waypoint&&W(e.waypoint,Li,4),g(0,-6,-4,5,_n,2),g(0,-6,4,5,_n,2),T||(n.rotate(u.turret),g(0,0,0,-G*.7,Li,1.65)),n.restore()}const j=e.incoming?"导弹来袭 · X 释放诱饵":e.message;if(j&&E(j,f,M?d*.67:88*p,M?16:20,e.incoming?rs:Li),o.hints&&!m){const G=r.assist?"辅助作战中 · 松开 H 接管":y<16||e.mission===0?(T?"Shift 上升   Ctrl 下降   WASD 飞行   空格 悬停   J 机炮   F 导弹":"WASD 驾驶   空格 刹车   J 主炮   F 机枪   X 烟幕")+"   按住 H 辅助":"";G&&!M?E(G,f,c-24*p,16,_n):G&&c>390&&E("按住 H 辅助作战",f,c-23,15,_n)}n.restore()}const qo=Math.PI*2,os=n=>Math.min(1,Math.max(0,n));function _v(n,t){const e=n.sampleRate,i=t==="rotor",s=t==="track",r=i?288:s?600:540,o=i?20:s?36:28,a=Math.round(e*o*60/r),l=n.createBuffer(2,a,e),c=l.getChannelData(0),h=l.getChannelData(1),f=o*(i?4:s?1:6),d=f*e/a;for(let u=0;u<f;u++){const S=Math.round(a*u/f),T=.78+Math.random()*.22;let M=0,m=0;const p=i?.152:s?.091:.071;for(let y=0;y<p*e;y++){const x=y/e,g=Math.random()*2-1;M+=(g-M)*.1,m+=(g-m)*.37;let _;if(i){const w=Math.sin(qo*(78*x+.48*(1-Math.exp(-x*333)))),v=Math.sin(qo*134*x)*Math.exp(-x*86);_=(.317*w*Math.exp(-x*39)+.24*v+.67*M*Math.exp(-x*56)+.13*(g-m)*Math.exp(-x*164))*(u%4===0?1.31:.81)}else s?_=((.38*Math.sin(x*5634)+.38*Math.sin(x*14233)+.21*Math.sin(x*2947))*.56+(g-M))*Math.exp(-x*111)+Math.sin(x*1073)*.33*Math.exp(-x*68):_=(.36*(Math.sin(qo*d*x)+.38*Math.sin(qo*2*d*x))*Math.exp(-x*43)+.38*M*Math.exp(-x*67)+.073*(m-M)*Math.exp(-x*142))*(u%3===2?1.28:.77);_*=T*(1-Math.exp(-x*1670));const E=(S+y)%a;c[E]+=_*(u%2?.95:1),h[(E+(s?61:i?13:9))%a]+=_*(u%2?1:.95)}}return l}function vv(n){const t=n.createGain();t.gain.value=0;const e=n.createDynamicsCompressor();e.threshold.value=-7,e.knee.value=5,e.ratio.value=12,e.attack.value=.002,e.release.value=.13;const i=n.createBiquadFilter();i.type="highpass",i.frequency.value=24,i.Q.value=.35,t.connect(i).connect(e).connect(n.destination);const s=n.createBuffer(1,n.sampleRate*3,n.sampleRate),r=s.getChannelData(0);for(let v=0;v<r.length;v++)r[v]=Math.random()*2-1;let o=0,a="";function l(v,b,A){const R=n.createGain();R.gain.value=0;let C;return b?(C=n.createBiquadFilter(),C.type=A,C.frequency.value=b,C.Q.value=.82,v.connect(C).connect(R)):v.connect(R),R.connect(t),{src:v,f:C,g:R}}function c(v){const b=n.createBufferSource();return b.buffer=v,b}function h(v,b=0,A="lowpass"){const R=c(v);R.loop=!0;const C=l(R,b,A);return R.start(0,Math.random()*v.duration),C}function f(v){const b=n.createOscillator();b.frequency.value=v;const A=l(b);return b.start(),A}const d=h(s,1720,"bandpass"),u=h(s,165),S=f(310),T=f(1230),M={};function m(v){return M[v]??(M[v]=h(_v(n,v)))}function p(v,b,A,R,C=.1){var P;v.g.gain.setTargetAtTime(A,b,C),R!==void 0&&(((P=v.f)==null?void 0:P.frequency)||v.src.frequency||v.src.playbackRate).setTargetAtTime(R,b,C)}function y(v,b,A){if(a!==v){for(const C of Object.values(M))p(C,A,0);p(T,A,0),a=v}const R=Math.abs(b.speed||0);if(v==="heli"){const C=os(R/79),P=os((b.agl||0)*.19);p(m("rotor"),A,.47+.156*P+.091*C,.991+.013*P+.01*C,.17),p(u,A,.654+.629*C,192+161*C),p(d,A,.07+.232*C,1280+830*C),p(S,A,.018,478+55*P+112*C,.19),p(T,A,.0063,1287+130*P+232*C,.21)}else if(v==="tank"){const C=os(R/21),P=.73+C*1.59;p(m("diesel"),A,.354+.137*C,P,.19),p(m("track"),A,.235*os(R/4.5),.39+C*3.14,.06),p(u,A,.813+.827*C,136+C*143),p(d,A,.012+.104*C,1120+410*C),p(S,A,.018*C,190+C*372,.18)}else{const C=os(b.throttle||0);p(u,A,.63+.94*C+(b.ab?.85:0),138+174*C),p(d,A,.017+R*46e-5+(b.ab?.092:0),1720,.13),p(S,A,.009+.008*C,245+692*C+R*.27,.17)}}function x(v,b,A,R,C,P="sine"){if(C<5e-4)return;const L=n.createOscillator();L.type=P;const{g:O}=l(L);L.frequency.setValueAtTime(b,v),L.frequency.exponentialRampToValueAtTime(A,v+R),O.gain.setValueAtTime(1e-5,v),O.gain.exponentialRampToValueAtTime(C,v+.006),O.gain.exponentialRampToValueAtTime(1e-4,v+R),L.start(v),L.stop(v+R)}function g(v,b,A,R,C,P="lowpass"){if(C<.001)return;const L=c(s),{g:O,f:H}=l(L,b,P);H.frequency.setValueAtTime(b,v),H.frequency.exponentialRampToValueAtTime(A,v+R),O.gain.setValueAtTime(1e-4,v),O.gain.exponentialRampToValueAtTime(C,v+.002),O.gain.exponentialRampToValueAtTime(1e-4,v+R),L.start(v,Math.random()),L.stop(v+R)}function _(v,b,A,R,C){const P=.953+Math.random()*.094;if(v==="fire"&&(b==="missile"?v="launch":b==="shell"?(g(A,5800,450,.273,1.92*R),x(A,153,28,.865,1.04*R),g(A+.017,731,78,1.7,2.66*R),g(A+.236,1236,88,1.25,.783*R),g(A+.357,2910,715,.22,.57*R,"bandpass"),x(A+.364,292,93,.185,.202*R,"triangle"),g(A+.577,2206,344,.161,.45*R)):b==="mg"?(g(A,3700,430,.118,.974*R),x(A,168*P,81,.107,.198*R),g(A+.037,2126,472,.123,.297*R,"bandpass")):(g(A,2181*P,111,.213,1.27*R),x(A,167*P,47,.246,.53*R),g(A+.021,3800,614,.096,.387*R,"bandpass"))),v==="gun"&&(g(A,1105,80,.14,.89*R),x(A,129,48,.14,.21*R)),v==="launch"&&g(A,3800,160,.97,1.15*R),v==="lock"&&x(A,1380,1380,.28,.16),(v==="ring"||v==="checkpoint")&&x(A,580,1290,.23,.155),v==="pop"&&(x(A,340,71,.22,.29),g(A,1990,367,.11,.44)),v==="flare"&&g(A,5180,490,.53,.38*R),v==="smoke"&&(x(A,207,62,.325,.411*R),g(A,3360,492,1.48,.54*R)),v==="ricochet"&&(x(A,2038*P,477,.433,.159*R,"triangle"),g(A,4232,792,.159,.537*R,"bandpass")),v==="explosion"||v==="blast"||C&&(v==="hurt"||v==="hit"))g(A,1790,60,1.64,1.55*R),x(A,101,39,.77,.29*R),C||g(A+.029,379,95,1.63,1.677*R);else if(v==="hurt"||v==="hit"){const L=v==="hurt"?1:.44;g(A,2455*P,291,.238,.78*L*R),x(A,221*P,63,.247,.34*L*R,"triangle")}v==="touchdown"&&g(A,740,122,.96,1.14)}function E(v,b=n.currentTime){t.gain.setTargetAtTime(os(v/100),b,.01),o=0,x(b,307,640,.18,.087)}function w(v,b,A=[],R=n.currentTime){if(t.gain.setTargetAtTime(v?os(b/100):0,R,.04),!v||!b)return;const C=v.player,P=v.kind||"jet";y(P,C,R),(v.incoming||C.stall)&&R>=o&&(x(R,v.incoming?1130:520,v.incoming?1130:390,.18,.124,"triangle"),o=R+(v.incoming?.32:.66));for(const L of A){const O=L.distance??(L.pos&&C.pos?C.pos.distanceTo(L.pos):0),H=1/(1+Math.max(0,O)/(P==="jet"?900:340));_(L.type,L.kind,R,H,P==="jet")}}return{tick:w,start:E}}let Yo,Wr;function xv(n,t){window.AudioContext&&(Yo||(Yo=new AudioContext,Wr=vv(Yo)),Yo.resume(),Wr.start(t))}function pf(n,t,e=[]){Wr==null||Wr.tick(n,t,e)}const Kh=Xt(),Zh=Xt(),ka=(n,t)=>n.pos.distanceTo(t.pos);function Mv(n,t){let e=null,i=1/0;for(const s of n.planes){if(s.team===t.team||s.hp<=0)continue;const r=n.mission===1&&t.team&&t.id%2===0,o=ka(t,s)*(s===n.player?r?1.23:.84:1);o<i&&(i=o,e=s)}return e}function yv(n,t,e,i){if(!e)return!1;const s=ka(e,t);return s>3e3||(s<1580&&n.time>t.flareAt&&(n.rnd()<[.18,.4,.64][n.difficulty]&&iu(n,t),t.flareAt=n.time+2.65),t.type==="bomber")?!1:(i.copy(t.pos).addScaledVector(t.right,t.id%2?1400:-1400),i.y=t.pos.y+(t.agl<350?600:-130),!0)}function Sv(n,t){const e=Mv(n,t),i=Xt();let s=204;if(!e){t.guide=Ma(t,i.copy(n.player.pos).addScaledVector(n.player.right,120),n.player.speed,!0,n.map);return}const r=ka(t,e),o=t.type==="bomber",a=t.type==="ace",l=t.type==="scout",c=t.forward.dot(Kh.subVectors(e.pos,t.pos).normalize()),h=c<-.35&&e.forward.dot(Kh)<-.6&&r<2350;if(o)i.set(t.lane||0,1050,9800),s=149;else if(l)i.set(1250*Math.sin(n.time*.15),1600,-19800),s=215,t.pos.z<-18700&&n.fail("侦察机飞出了峡谷");else{if(i.copy(e.pos).addScaledVector(e.vel,Math.min(4,r/780)),h){const u=Math.sin(n.time*.52+t.id)>0?1:-1;i.copy(t.pos).addScaledVector(t.forward,430).addScaledVector(t.right,u*950),i.y=Math.max(t.pos.y+(t.agl<370?250:Math.cos(n.time)*220),340)}s=r>3200?255:r<650?153:a?188:199}const f=n.missiles.find(u=>u.target===t),d=yv(n,t,f,i);if(!l&&Math.max(Math.abs(t.pos.x),Math.abs(t.pos.z))>16500&&i.set(0,1750,0),t.guide=Ma(t,i,s,!0,n.map),d&&(t.guide.throttle=.56),!a&&!o&&!l){const u=t.team?[.62,.8,.99][n.difficulty]:.85;t.guide.bank*=u,t.guide.load=se(t.guide.load,-2,t.limit*u);const S=r>3200&&t.radar?"RADAR":t.ir?"IR":"RADAR";n.time>=t.launchAt&&r<[4200,6800,1e4][n.difficulty]&&r>530&&!d&&!uf(n,t,e,S)?((t.lockTarget!==e||t.lockKind!==S)&&(t.lockTarget=e,t.lockKind=S,t.lockStart=n.time),n.time-t.lockStart>(S==="IR"?1:1.5)&&(nu(n,t,e,S),t.lockTarget=null)):t.lockTarget=null}if(t.burstTarget=null,!l&&r<(a?1700:1350)&&(o?c<-.45:c>(a?.91:.975))&&vi(n.map,t.pos,e.pos)){const u=t.team?[.26,.42,.65][n.difficulty]:.5;(n.time*.84+t.id*.36)%1<u&&(t.burstTarget=e)}}function bv(n,t){return n.time-t.lastThink>.074&&(Sv(n,t),t.lastThink=n.time),t.burstTarget&&t.burstTarget.hp>0&&(df(t,t.burstTarget,Zh).sub(t.pos).normalize(),n.time>=t.triggerAt&&(su(n,t,Zh,t.type==="bomber"),t.triggerAt+=t.team?[.057,.035,.013][n.difficulty]:.035)),t.guide}function Ev(n){const t=n.player,{x:e,y:i,z:s}=t.pos,r=7150-s,o=Math.cos(t.yaw)<-.885&&Math.abs(e)<Math.max(35,r*.18),a=Math.max(22,21.8+Math.max(0,r+166)*.064+Math.max(0,r-490)*.093);if(n.approach={distance:r,lateral:-e,glide:i-a,heading:Ii,aligned:o,targetSpeed:Math.round(se(82+r*.008,82,155)*3.6)},r>2700&&o&&Math.abs(e)<1200&&(n.final=!0),r<-2400&&!t.onGround&&(n.final=!1),!n.final){const h=Xt(0,760,2360);if(h.distanceTo(t.pos)<1120)n.final=!0;else return h}const l=se(t.speed*3.1,220,530),c=r-l;return Xt(0,Math.max(22,21.8+Math.max(0,c+166)*.064+Math.max(0,c-490)*.093),s+l)}function Tv(n){var c,h;const t=n.player,e=!!n.approach;if(t.onGround)return e?{bank:0,load:0,throttle:0,brake:!0,yaw:se(Fc(Ii-t.yaw)*3,-.4,.4)}:{bank:0,load:2,throttle:1,brake:!1,yaw:se(Fc(-t.yaw)*3,-1,1)};!e&&t.agl>25&&(t.gear=!1);const i=n.rings[0],s=n.target;let r=(c=n.waypoint)==null?void 0:c.clone(),o=170,a=!0;if(e){const f=n.approach.distance;o=n.final?n.approach.targetSpeed/3.6:151,n.final&&(t.gear=f<2500,a=!1,(f>0&&Math.abs(t.pos.x)>Math.max(200,f*.45)&&f<1900||f<1800&&t.agl>450)&&(n.final=!1,n.say("进近过高，重新对正跑道")))}else if(i){if(o=161,a=!1,r.distanceTo(t.pos)<118){const f=((h=n.rings[1])==null?void 0:h.pos)||r.clone().addScaledVector(i.normal,2e3);r.lerp(f,.28)}}else if(s){const f=s.type==="balloon";r=f?s.pos.clone():df(t,s);const d=ka(t,s);f||(r.y-=se(t.aoa,-.08,.055)*d*.9),o=f?162:se((s.speed||165)+(d>1500?113:12),162,345),f&&d<380&&r.y-Mr(n.map,r.x,r.z)>100&&(a=!1),t.agl<55&&t.speed<108&&(r.y=Math.max(r.y,t.pos.y+d*.14))}if(!r)return{roll:0,pitch:0};const l=Ma(t,r,o,a,n.map);return e&&n.final&&n.approach.distance<45&&(l.throttle=0,l.brake=!0),l}const wv=["gear","flare","missile","weapon","cycle","finish"],Av=[[0,0,Yd,9700,0],[0,-7850,1320,4500,220],[1,0,242,6200,172],[2,0,1490,4800,260],[1,-350,1940,2300,202],[0,-4970,1750,3200,236],[2,0,2100,6400,208]],Rv=[4390,2800,1320,-100,-1670,-3120,-4800],Cv=[[0,310,5400],[154,505,3170],[-255,650,840],[290,720,-1820],[-76,850,-4130]],Hl=(n,t)=>n.pos.distanceTo(t.pos);class Pv{constructor(t=0,e=0,i=1){Object.assign(this,{mission:t,jet:e,difficulty:i,state:"playing",reason:"",time:0,score:0,stars:0,wave:0,kills:0,objective:"",message:"",until:0,incoming:null,target:null,weapon:[0,4,6].includes(t)?"GUN":"IR",lock:0,lockReason:"",lead:null,waypoint:null,approach:null,gray:0,red:0,overG:0,ceiling:425,planes:[],bullets:[],missiles:[],balloons:[],rings:[],flares:[],events:[],next:1,keys:{},seed:847332+t});const[s,r,o,a,l]=Av[t];if(this.map=s,this.player=Kn(this,e,Xt(r,o,a),0,l,0),t===0)this.balloons=Cv.map(([c,h,f],d)=>({id:this.next++,pos:Xt(c,h,f),prev:Xt(c,h,f),vel:Xt(),radius:29,hp:1,type:"balloon",name:"训练气球 "+(d+1),team:1}));else if(t===1)Kn(this,0,Xt(r-82,o+12,a+45),0,218,0),Kn(this,"ink",Xt(r+360,o+185,a-4310),Ii,181,1),Kn(this,"ink",Xt(r-870,o-160,a-5430),Ii,212,1);else if(t===2)this.rings=Rv.map((c,h)=>({id:this.next++,pos:Xt(ki(c),211+34*Math.sin(h*2),c),radius:152,normal:Xt(ki(c-50)-ki(c+50),0,-100).normalize()}));else if(t===3){for(const c of[-310,0,310]){const h=Kn(this,"bomber",Xt(c,1250,-11430-Math.abs(c)*2),Ii,146,1);h.lane=c}Kn(this,"ink",Xt(-1050,2010,-8640),Ii,210,1),Kn(this,"ink",Xt(1170,1920,-9120),Ii,210,1)}else t===4?(Kn(this,"ace",Xt(230,1880,-895),Ii,213,1),this.player.ir=this.player.radar=0):t===5&&this.spawnWave();this.select(),this.progress(),jh(this,0)}rnd(){return this.seed=Math.imul(this.seed,1664525)+1013904223>>>0,this.seed/4294967296}say(t,e=2){this.message=t,this.until=this.time+e}fx(t,e){this.events.push({type:t,pos:e.pos.clone(),team:e.team})}select(t=!1){const e=this.player,i=this.balloons.length?this.balloons:this.planes.filter(r=>r.team===1&&r.hp>0);!t&&this.mission!==0&&i.sort((r,o)=>{const a=l=>Hl(e,l)*(1.4-e.forward.dot(l.pos.clone().sub(e.pos).normalize()))*(l.type==="bomber"?.5:1);return a(r)-a(o)});const s=t?i.indexOf(this.target)+1:0;this.target=i[s%i.length]||null,this.lock=0,this.lead=null}press(t){if(this.state==="won"||this.state==="lost")return;const e=this.player;if(this.mission===6&&["missile","weapon","flare"].includes(t))return this.say("自由飞行 · 武器保险");if(t==="gear"){if(e.onGround)return this.say("请先离开地面");e.gear=!e.gear,this.say(e.gear?"起落架已放下":"起落架已收起")}if(t==="weapon"){if(this.weapon==="GUN")return this.say("本次飞行仅限航炮");this.weapon=this.weapon==="IR"?"RADAR":"IR",this.lock=0,this.say(this.weapon==="IR"?"红外导弹 · 5 km":"雷达导弹 · 17 km")}if(t==="missile"){const i=uf(this,e,this.target,this.weapon);if(i)return this.say(i,1.4);if(this.lock<1)return this.say("仍在锁定 · "+Math.floor(this.lock*100)+"%",.75);if(e.launchAt>this.time&&e.lastLaunch!=null)return this.say("发射架准备中",.6);nu(this,e,this.target,this.weapon),e.lastLaunch=this.time,this.lock=0,this.say(this.weapon==="IR"?"红外导弹已发射":"雷达弹离架 · 保持照射",1.4)}if(t==="flare"){if(!iu(this,e))return this.say(e.flares?"诱饵弹准备中":"诱饵弹用完了",.7);this.say(e.ab?"投放诱饵 · 关闭加力效果更好":"已投放诱饵弹",1)}t==="cycle"&&(this.select(!0),this.say(this.target?"目标 · "+this.target.name:"没有目标",.8)),t==="finish"&&(this.state==="bonus"||this.mission>=5?this.win("飞行结束"):this.say("请先完成当前任务"))}spawnWave(){const t=this.player;this.wave++,this.wave>1&&(t.hp=Math.min(t.maxHp,t.hp+24),t.gun=Js[t.jet].gun,t.fuel=Math.min(1,t.fuel+.26),t.ir=Js[t.jet].ir,t.radar=Js[t.jet].radar,t.flares=Math.min(Js[t.jet].flares,t.flares+6),this.say("第 "+this.wave+" 波 · 弹药补给"));const i=Math.max(Math.abs(t.pos.x),Math.abs(t.pos.z))>13800?Math.atan2(-t.pos.x,t.pos.z):t.yaw;for(let s=0;s<Math.min(5,1+Math.floor(this.wave/2));s++){const r=i+s*.58*(s%2?1:-1),o=4590+s*340,a=se(t.pos.x+Math.sin(r)*o,-18400,18400),l=se(t.pos.z-Math.cos(r)*o,-18400,18400);Kn(this,s===2?"ace":"ink",Xt(a,Math.max(t.pos.y+120,1490),l),Math.atan2(t.pos.x-a,l-t.pos.z),188,1)}}damage(t,e,i,s){t.hp<=0||(t===this.player?(e=(s?34:e*.7)*[.45,.74,1.09][this.difficulty],this.fx("hurt",t)):i!==this.player&&(e*=.62),t.type==="bomber"&&s&&(e*=1.27),t.hp=Math.max(0,t.hp-e),t.lastHit=this.time,t.hp===0?this.destroy(t,s?"遭导弹击落":"机体损毁"):this.fx("hit",t))}destroy(t,e){if(!t.dead){if(t.dead=!0,t.hp=0,this.fx(t.type==="balloon"?"pop":"explosion",t),t===this.player)this.state==="bonus"?this.win("任务完成 · 未获得返航奖励"):this.fail(e);else if(t.team===1){const i=t.type==="balloon";i||this.kills++,this.score+=i?150:t.type==="bomber"?550:t.type==="ace"?850:420,this.say(i?"戳破气球":"击落 "+t.name,1)}}}rate(){const t=this.player;this.mission===5?this.stars=+(this.kills>=1)+(this.kills>=3)+(this.kills>=6):this.mission===6?this.stars=1+(this.time>=60)+(this.time>=180):this.state!=="lost"&&(this.stars=Math.min(3,1+(t.hp>=.55*t.maxHp)+(this.time<[180,125,155,130,105][this.mission]||this.landed)))}win(t){this.state="won",this.reason=t;const e=this.mission<5?Math.max(0,300-this.time):0;this.score+=Math.round(220*this.player.hp/this.player.maxHp+this.difficulty*110+e),this.rate()}fail(t){if(this.state==="bonus")return this.win("任务完成 · 未获得返航奖励");this.state==="playing"&&(this.state="lost",this.reason=t,this.rate())}progress(){var s,r;if(this.state==="won"||this.state==="lost")return;const t=this.player,e=this.mission;this.planes=this.planes.filter(o=>o.hp>0||o===t),this.balloons=this.balloons.filter(o=>o.hp>0);const i=this.planes.filter(o=>o.team===1);if(e===0&&this.balloons.length)this.objective=t.onGround?t.speed<70?"加油门 · 260 km/h 拉起":"拉起机头离地":"戳破气球  "+(5-this.balloons.length)+" / 5";else if(e===2&&this.rings.length){const o=this.rings[0];if(this.objective="穿环  "+(7-this.rings.length)+" / 7 · 低于 "+this.ceiling+" m",t.pos.y>this.ceiling){if(this.exposed=(this.exposed||0)+1/120,this.objective="雷达发现你了 · 立即下降",this.exposed>4)return this.fail("在雷达线以上暴露过久")}else this.exposed=0;const a=o.normal.dot(t.pos.clone().sub(o.pos));if(a>=0&&Hl(t,o)<o.radius)this.rings.shift(),this.fx("ring",o),this.score+=120,this.rings.length||(Kn(this,"scout",Xt(ki(-7150),670,-7150),0,180,1),this.say("发现侦察机 · 解除限高",2));else if(a>620)return this.fail("错过了航路环")}else if(e===5){i.length||this.spawnWave();const o=!t.gun&&!t.ir&&!t.radar;o?this.resupplyAt?this.time>=this.resupplyAt&&(t.gun=160,t.ir=2,t.radar=1,this.say("紧急补给 · 航炮与导弹已装填")):this.resupplyAt=this.time+8:this.resupplyAt=0,this.objective=!t.gun&&o?"紧急补给 · "+Math.ceil(this.resupplyAt-this.time)+" s":"第 "+this.wave+" 波 · 击落 "+this.kills,this.rate()}else if(e===6)this.objective="自由飞行 · 雪山",this.score=Math.floor(this.time*2),this.rate();else if(e!==0&&this.state==="playing"){const o=i.filter(a=>a.type==="bomber");if(e===3&&o.some(a=>a.pos.z>=7150))return this.fail("轰炸机抵达了机场");this.objective=e===3?"拦截轰炸机  "+(3-o.length)+" / 3":e===4?"与王牌决斗 · 仅限航炮":e===2?"追击侦察机":"击落敌机  "+(2-i.length)+" / 2",(e===3?!o.length:!i.length)&&(this.state="bonus",this.say("目标达成 · 本场着陆 +500",4),this.rate())}(!this.target||this.target.hp<=0)&&this.select(),e===0&&!this.balloons.length||this.state==="bonus"?(this.objective=t.onGround?"刹车至完全停住":e===0?"返航 · 着陆并停住":"任务完成 · 可返航着陆",this.waypoint=Ev(this),t.onGround&&t.speed<.4&&(this.score+=500,this.landed=!0,this.win("安全着陆 · +500"))):this.waypoint=((s=this.rings[0])==null?void 0:s.pos)||((r=this.target)==null?void 0:r.pos)||null}step(t,e={}){if(this.state==="won"||this.state==="lost")return;this.time+=t,this.time>=this.until&&(this.message="");for(const o of wv)e[o]&&!this.keys[o]&&this.press(o),this.keys[o]=!!e[o];if(this.state==="won"||this.state==="lost")return;const i=this.player;e.gun&&this.mission!==6&&(i.gun>0?su(this,i):this.message||this.say("航炮弹药用完了",.7)),e.gun&&this.mission===6&&!this.message&&this.say("自由飞行 · 武器保险",.8);const s=Math.max(Math.abs(i.pos.x),Math.abs(i.pos.z));if(s>16900&&(e.assist||this.mission===6)&&(this.turnBack=!0),(s<15800&&Math.abs(i.gamma)<.016||s<13e3)&&(this.turnBack=!1),this.turnBack&&!this.message&&this.say("接近边界 · 自动调头",1),s>18600&&(this.message||this.say("接近地图边界 · 请调头",1),s>20500))return this.fail("飞出任务区域");const r=this.turnBack?Ma(i,Xt(i.pos.x*.85,s<15800?i.pos.y:Math.max(3900,i.pos.y),i.pos.z*.85),216,!0,this.map):e.assist?Tv(this):e;if(Gh(this,i,t,r),!(this.state==="lost"||this.state==="won")){for(const o of this.planes)o===i||o.hp<=0||Gh(this,o,t,bv(this,o));for(const o of this.balloons)Hl(i,o)<o.radius+8&&this.destroy(o);this.overG=i.g>7?this.overG+t:Math.max(0,this.overG-2*t),this.gray=se((this.overG-5)/2,0,.89),this.red=se(this.red+t*(i.g<-.75?.76:-1.2),0,.76),ev(this,t),this.progress(),jh(this,t)}}}const je="#182940",Ys="#11223b",or="#fff9df",Xr="#7992aa",vs="#495e79",Bn="#c0d6e0",qr="#ffce45",ar="#ed4932",cu=2*Math.PI;let as;function Vi(n,t,e,i,s,r=je,o=2){n.beginPath(),n.arc(t,e,i,0,cu),n.fillStyle=s,n.fill(),r&&(n.lineWidth=o,n.strokeStyle=r,n.stroke())}function Xn(n,t,e,i,s,r=or,o="Kalam"){n.font="bold "+s+"px "+o+", sans-serif",n.textAlign="center",n.textBaseline="middle",n.fillStyle=r,n.fillText(i,t,e)}function la(n,t,e,i=6){Vi(n,t,e,i,Xr,je,1.8),nt(n,je,t-i*.6,e+i*.4,t+i*.6,e-i*.4,1.5),nt(n,Bn,t-i*.5,e-.35*i,t,e-i*.62,1)}function fu(n,t,e,i){n.save(),n.translate(t,e),n.scale(i/85,i/85),kt(n,[-72,-84,71,-83,84,-69,86,69,73,84,-69,83,-85,68,-84,-68],vs,je,3);for(const r of[-1,1])for(const o of[-1,1])la(n,r*68,o*68,5);Vi(n,0,0,80,Bn,je,3),Vi(n,0,0,77,Xr,je,1),Vi(n,0,0,71,Ys,je,4),n.restore()}function Jh(n,t,e,i,s,r,o,a=!1){fu(n,t,e,i),n.save(),n.translate(t,e),n.scale(i/85,i/85);for(let l=0;l<=50;l++){const c=(l/50-.5)*Math.PI*1.5,h=Math.sin(c),f=-Math.cos(c),d=l%5===0?55:62;nt(n,a&&l>43?ar:or,h*67,f*67,h*d,f*d,l%5===0?2.2:1.2),l%10===5&&Xn(n,h*45,f*45+1,""+o*l/50,12)}Xn(n,0,-22,s,13,Bn),Xn(n,0,55,r,11,Bn),n.restore()}function Qh(n,t,e,i,s,r){n.save(),n.translate(t,e),n.scale(i/85,i/85),n.save(),n.rotate((Math.max(0,Math.min(1,s/r))-.5)*Math.PI*1.5),kt(n,[-3,13,-1,-62,1,-62,4,13],qr,je,1),Vi(n,0,0,6,ar,or,1),n.restore(),n.fillStyle=je,n.fillRect(-32,18,64,24),Xn(n,0,32,Math.round(s),20),n.restore()}function Lv(n,t,e,i){n.save(),n.translate(t,e),n.beginPath(),n.arc(0,0,77,0,cu),n.clip(),n.save(),n.rotate(-i.roll);const s=Math.max(-86,Math.min(86,i.pitch*126));n.fillStyle="#3982bd",n.fillRect(-100,-100,200,200),n.fillStyle="#b26a3d",n.fillRect(-100,s,200,190),nt(n,or,-100,s,100,s,2);for(let r=-6;r<=6;r++)if(r){const o=r%2===0?25:12,a=s+r*11;nt(n,or,-o,a,o,a,1.2)}kt(n,[-5,-73,5,-73,0,-62],or),n.restore();for(const r of[-1,1])nt(n,je,12*r,2,49*r,2,6),nt(n,qr,12*r,1,49*r,1,4),nt(n,qr,12*r,1,12*r,8,4);Vi(n,0,2,3,qr),n.restore()}function Dv(n){n.save(),n.translate(427,-116),n.rotate(-.118),kt(n,[-110,-71,112,-72,113,64,81,87,-106,79],"#15243799"),kt(n,[-114,-78,107,-80,105,56,75,76,-113,72],"#ffe781","#735531",1.8),kt(n,[105,56,75,76,80,52],"#fff5b6","#8e652d",1.5);for(let t=0;t<4;t++)nt(n,"#ba994d",-105,-36+t*30,97,-34+t*30,1,.56);n.save(),n.translate(-4,-76),n.rotate(.15),kt(n,[-57,-14,57,-15,53,-6,57,0,54,5,55,14,-56,12,-52,7,-57,-2,-54,-8],"#f6ebc6bd","#a2926f8c",1),n.restore(),Xn(n,-2,-24,"起落架——",36,je,"Ma"),Xn(n,2,20,"别忘了！",39,ar,"Ma"),nt(n,ar,-74,48,61,44,3),nt(n,ar,-34,52,47,49,1.5),n.restore()}function Iv(n,t){n.lineJoin="round",n.lineCap="round";const e=t/2,i=Math.min(1,t/1170);n.translate(e,0);for(const r of[-1,1]){n.save(),n.scale(r,1);const o=[];for(let l=0;l<=24;l++){const c=l/24;o.push([e*(.785+.199*Math.sin(c*Math.PI*.86)),c*851-13])}const a=(l,c,h)=>{for(let f=1;f<o.length;f++){const[d,u]=o[f-1],[S,T]=o[f];nt(n,c,d+l*i,u,S+l*i,T,h*i)}};a(-22,"#fffcec50",4),a(-32,"#fffcec77",1.8),a(0,je,36),a(0,vs,28),a(-9,Bn,4),a(8,Xr,3);for(const l of[1,2,8,9,15,16,21]){const[c,h]=o[l];la(n,c,h,6*i)}kt(n,[e,475,e*.965,495,e*.925,685,e*.64,782,e*.18,902,e,910],vs,je,4),kt(n,[e,564,e*.94,690,e*.56,824,e*.24,910,e,910],je,je,4);for(let l=0;l<7;l++){const c=e*(.821+l*.025);nt(n,l%2?Ys:qr,c,783-l*11,c+e*.048,783-l*11,8*i)}n.restore()}n.translate(0,900),n.scale(i,i);const s=e/i;kt(n,[-s,30,-s,-71,-546,-192,-367,-225,-279,-247,-186,-247,-145,-276,149,-277,184,-251,286,-246,387,-224,552,-193,s,-70,s,30],je,Ys,6),kt(n,[-s,30,-s,-60,-539,-185,-378,-212,-270,-235,-166,-235,-136,-263,138,-263,173,-235,273,-234,378,-211,536,-184,s,-58,s,30],Xr,Ys,4),kt(n,[-s,30,-s,-49,-541,-166,-271,-207,-166,-207,-134,-240,141,-240,168,-208,283,-208,536,-165,s,-50,s,30],vs,je,3),nt(n,Bn,-143,-259,130,-260,3);for(const r of[-1,1]){nt(n,Bn,181*r,-231,275*r,-229,2),nt(n,Bn,292*r,-222,531*r,-183,2);for(const o of[116,282,533])la(n,o*r,o===116?-222:o===282?-196:-146);for(const o of[155,278,362,527])la(n,o*r,-18)}for(let r=-6;r<=6;r++)nt(n,Ys,13*r,-257,13*r-6,-248,4);fu(n,0,-133,96),Jh(n,-194,-114,84,"SPD","km/h",2e3,!0),Jh(n,194,-114,84,"ALT","m",1e4),kt(n,[-526,-144,-320,-179,-306,-164,-308,-39,-524,-37],Ys,je,3),Xn(n,-486,-120,"THR",17,Bn),Xn(n,-486,-86,"FUEL",16,Bn),Xn(n,-484,-53,"GEAR",16,Bn);for(let r=0;r<3;r++)Vi(n,-423+r*28,-56,9,vs,Xr,1);Dv(n)}function Uv(n,t,e){const i=ae(Math.round(n*e),Math.round(t*e));i.scale(i.canvas.height/900,i.canvas.height/900),Iv(i,n/t*900);const s=ae(384);Qt(s,-.67,1900,88,.98,1007),Qt(s,.81,772,75,.93,1234);const r=pe(267);s.fillStyle="#fffeef40";for(let o=0;o<12800;o++)s.fillRect(r()*384,r()*384,r()*1.4,r()*2);return i.resetTransform(),i.globalCompositeOperation="source-atop",i.globalAlpha=.57,i.fillStyle=i.createPattern(s.canvas,"repeat"),i.fillRect(0,0,i.canvas.width,i.canvas.height),{w:n,h:t,dpr:e,canvas:i.canvas,loaded:document.fonts.status}}function Nv(n,t,e,i,s){const r=i.player,o=Math.min(2,Math.max(1,n.canvas.width/t));(!as||as.w!==t||as.h!==e||as.dpr!==o||as.loaded!==document.fonts.status)&&(as=Uv(t,e,o)),n.save(),n.drawImage(as.canvas,0,0,t,e);const a=Math.min(e/900,t/1170);n.translate(t/2,e),n.scale(a,a),n.lineCap="round",Lv(n,0,-133,r),Qh(n,-194,-114,84,r.speed*3.6,2e3),Qh(n,194,-114,84,r.pos.y,1e4);for(const[l,c,h]of[[r.throttle,-123,r.ab?"#ff803e":"#75e9df"],[r.fuel,-89,r.fuel<.18?ar:"#aee882"]]){for(let f=0;f<12;f++){const d=-448+f*7.2;nt(n,f<l*12?h:vs,d,c-7,d,c+7,4)}Xn(n,-337,c+3,Math.round(l*100)+"%",15)}for(let l=0;l<3;l++)Vi(n,-423+l*28,-56,6,r.gear?"#94ef97":vs,null);Xn(n,-337,-53,r.gear?"DN":"UP",16),n.restore()}const ze="#142e4b",vn="#174e96",ui="#bd291d",pi="#fffdf1",Zn="#106f54",Vl="#eaa629",Dr=Math.PI*2,Gl=180/Math.PI,$o=n=>n<1e3?Math.round(n)+" m":(n/1e3).toFixed(1)+" km";function Fv(){iv()}function kv(n,t,e,i,s,r,o,a){var G;const l=innerWidth,c=innerHeight,h=l/2,f=c/2,d=e.player,u=e.target,S=f/Math.tan(t.fov/Gl/2),T=s===1,M=l<730||c<470,m=o.touch,p=se(Math.min(l/1180,c/760),.78,1.38),y=M?12:24*p,x=Math.round(d.speed*3.6),g=Math.round(d.pos.y),_=I=>{const N=I.clone().applyMatrix4(t.matrixWorldInverse),W=-N.z,Y=h+N.x*S/Math.max(.01,W),J=f-N.y*S/Math.max(.01,W);return{x:Y,y:J,z:W,on:W>0&&Y>=0&&Y<l&&J>=0&&J<c}};function E(I,N,W,Y=16,J=ze,lt="center",Mt=0){n.font=Y*p+"px Kalam,Ma,sans-serif",n.textAlign=lt,n.textBaseline="middle",Mt&&(n.strokeStyle=pi,n.lineWidth=Mt*p,n.strokeText(I,N,W)),n.fillStyle=J,n.fillText(I,N,W)}function w(I,N,W,Y,J=ze,lt=1.5){n.lineWidth=lt*p,n.strokeStyle=J,n.beginPath(),n.moveTo(I,N),n.lineTo(W,Y),n.stroke()}function v(I,N,W,Y,J=2,lt=Dr,Mt=""){n.beginPath(),n.arc(I,N,W,-Math.PI/2,lt-Math.PI/2),Mt&&(n.fillStyle=Mt,n.fill()),n.lineWidth=J*p,n.strokeStyle=Y,n.stroke()}function b(I,N,W,Y,J=ze,lt="#fffdefeb"){n.save(),n.fillStyle=lt,n.strokeStyle=J,n.lineWidth=1.5*p,n.beginPath(),n.moveTo(I,N),n.lineTo(I+W,N-1.1),n.lineTo(I+W-.7,N+Y),n.lineTo(I+1,N+Y+.85),n.closePath(),n.shadowColor="#20335460",n.shadowOffsetY=2,n.fill(),n.shadowColor="transparent",n.stroke(),n.restore()}function A(I,N,W=ze,Y=17,J){n.font=Y*p+"px Kalam,Ma,sans-serif";let lt=n.measureText(I).width+32*p;lt>l-22&&(Y*=(l-22)/lt,lt=l-22),b(h-lt/2,N-15*p,lt,31*p,W,J),E(I,h,N+p,Y,W)}function R(I,N,W,Y,J=14){const lt=_(I);J*=p;let{x:Mt,y:k,z:Ut}=lt;if(Ut<=0||Mt<y+42*p||Mt>l-y-42*p||k<86*p||k>c-80*p){if(!W)return;let Et=Math.atan2(k-f,Mt-h);Ut<0&&Math.abs(Mt-h)<.01&&Math.abs(k-f)<.01&&(Et=Math.PI);const yt=Math.cos(Et),ee=Math.sin(Et);Mt=h+yt*(h-52*p),k=f+ee*(f-(M?74:122)*p),n.save(),n.translate(Mt,k),n.rotate(Et),n.beginPath(),n.moveTo(11*p,0),n.lineTo(-9*p,-9*p),n.lineTo(-6*p,0),n.lineTo(-10*p,10*p),n.closePath(),n.fillStyle=N,n.strokeStyle=pi,n.lineWidth=3*p,n.stroke(),n.fill(),n.restore(),E($o(I.distanceTo(d.pos)),Mt,k+23*p,14,N,"center",3);return}if(!W){v(Mt,k,5*p,pi,4),v(Mt,k,5*p,N,2);return}n.save(),n.translate(Mt,k);for(let Et of[4.8,2.15]){const yt=Et>3?pi:N;for(let ee of[1,-1])for(let Tt of[1,-1])w(ee*J*.49,Tt*J,ee*J,Tt*J,yt,Et),w(ee*J,Tt*J,ee*J,Tt*J*.5,yt,Et)}e.lock>0&&I===(u==null?void 0:u.pos)&&(v(0,0,J+6*p,pi,4,Dr*e.lock),v(0,0,J+6*p,e.lock===1?Zn:N,2.55,Dr*e.lock)),n.restore(),E(Y,Mt,k-J-17*p,16,N,"center",3.5),u!=null&&u.hp&&u.maxHp&&u.hp<u.maxHp&&I===u.pos&&(w(Mt-18*p,k+J+13*p,Mt+18*p,k+J+13*p,pi,5),w(Mt-18*p,k+J+13*p,Mt+(u.hp/u.maxHp*36-18)*p,k+J+13*p,N,3))}if(n.clearRect(0,0,l,c),n.save(),n.lineCap="round",n.lineJoin="round",sv(n,e,i,_,S,a),T&&Nv(n,l,c,e),T&&!M){n.save(),n.translate(h,f),n.rotate(d.roll),n.globalAlpha=.86;for(let I=-85;I<=85;I+=5){const N=d.pitch-I/Gl;if(Math.abs(N)>.45)continue;const W=Math.tan(N)*S;if(!(Math.abs(W)>c*.17)){I<0&&n.setLineDash([4,3]);for(let Y of[1,-1]){for(let J=0;J<2;J++)w(Y*39*p,W,Y*(I===0?144:87)*p,W,J?Zn:pi,J?1.6:4);I!==0&&E(I+"°",Y*105*p,W,13,Zn,"center",2.6)}n.setLineDash([])}}n.restore()}const C=_(d.pos.clone().addScaledVector(d.forward,1400));if(C.on){const{x:I,y:N}=C;for(let W of[0,1]){const Y=W?ze:pi;v(I,N,11*p,Y,W?1.7:4);for(let J of[-1,1])w(I+J*8*p,N,I+J*21*p,N,Y,W?1.85:4);w(I,N-8*p,I,N-19*p,Y,W?1.85:4),v(I,N,1.1*p,Y,W?1.85:4)}}for(const I of e.planes)I===d||I===u||!vi(e.map,d.pos,I.pos)||R(I.pos,I.team?ui:vn,!1,"");if(u&&!e.approach){const I=d.pos.distanceTo(u.pos),N=vi(e.map,d.pos,u.pos),W=N?e.lock===1?Zn:ui:"#6b506e";if(R(u.pos,W,!0,(N?u.name:"地形遮挡")+"  "+$o(I),se((u.radius||9)*1.22*S/I/p,14,46)),e.lead&&I<2500&&N){const Y=_(e.lead),J=_(u.pos);Y.on&&J.on&&(n.setLineDash([4,5]),w(Y.x,Y.y,J.x,J.y,"#2a434e",1.4),n.setLineDash([]),v(Y.x,Y.y,6.5*p,pi,4),v(Y.x,Y.y,6.5*p,Zn,2))}}else if(e.waypoint&&!d.onGround){const I=d.pos.distanceTo(e.waypoint);R(e.waypoint,vn,!0,(e.rings.length?"穿环":e.final?"下滑道":"返航")+"  "+$o(I))}if(!M){const I=y+22*p,N=(d.yaw*Gl%360+360)%360;for(let W=Math.floor(N/5)*5-15;W<N+20;W+=5){const Y=h+(W-N)*6.9*p;w(Y,I+4*p,Y,I+(W%10?8:13)*p,ze),Math.abs(Y-h)>36*p&&!(W%10)&&E((W+360)%360,Y,I-7*p,14,ze,"center",3)}b(h-30*p,I-18*p,60*p,30*p),E(String(Math.round(N)%360).padStart(3,"0")+"°",h,I,18)}const P=M?Math.min(l-82,226):271*p;b(y,y,P,(M?58:75)*p),E((M?"":"0"+(e.mission+1)+"  ")+Kd[e.mission][0]+"   ·   "+Math.round(e.score)+" 分",y+12*p,y+(M?16:22)*p,M?17:19,vn,"left"),E(e.objective,y+12*p,y+(M?42:52)*p,M?16:18,ze,"left");const L=e.weapon==="GUN",O=e.mission!==6,H=L?"航炮模式":e.weapon==="IR"?"红外  × "+d.ir:"雷达  × "+d.radar,B=l-y,z=y+(M?70:47)*p;if(O)if(M)E("航炮 "+d.gun+"   "+(L?"":H+"   诱饵 "+d.flares),y+4,z+4,16,ze,"left",3),L||E(e.lockReason,B,z+4,16,e.lock===1?Zn:ui,"right",3);else{const I=B-215*p;b(I,z,215*p,(L?44:77)*p),E("航炮 "+d.gun+"     诱饵 "+d.flares,I+14*p,z+23*p,18,ze,"left"),L||(E(H,I+14*p,z+54*p,17,vn,"left"),E(e.lockReason,B-12*p,z+54*p,e.lockReason.length>5?14:17,e.lock===1?Zn:ui,"right"),e.lock&&w(I+2,z+73*p,I+2+209*p*e.lock,z+73*p,Zn,4))}const V=I=>Math.round(100*I)+"%";if(!M&&!m&&!T){const I=y,N=c-y-148*p;b(I,N,220*p,148*p),E(x+" km/h",I+15*p,N+24*p,22,vn,"left"),E(g+" m",I+205*p,N+24*p,22,vn,"right"),w(I+12*p,N+42*p,I+207*p,N+42*p,"#3c587d8c");for(let[lt,[Mt,k,Ut]]of[["油门",d.throttle,d.ab?ui:vn],["燃油",d.fuel,Vl],["机体",d.hp/d.maxHp,Zn]].entries()){const bt=N+(62+26*lt)*p;E(Mt,I+16*p,bt,16,ze,"left");for(let Et=0;Et<12;Et++)n.fillStyle=k>Et/12?Ut:"#c1c3be",n.fillRect(I+(58+8.6*Et)*p,bt-4.8*p,7*p,9*p);E(V(k),I+203*p,bt,16,Ut===Vl?ze:Ut,"right")}E((d.gear?"起落架 ↓":"起落架 ↑")+"    "+d.g.toFixed(1)+" g    "+(d.ab?"加力":r.brake?"刹车":"离地 "+Math.max(0,Math.round(d.agl-1.8))+" m"),I+3*p,N-17*p,15,d.ab?ui:ze,"left",3.4);const W=B-76*p,Y=c-y-76*p,J=72*p;v(W,Y,J,ze,2,Dr,"#fffef0dd"),v(W,Y,J*.52,"#28446d70",1),w(W-J,Y,W+J,Y,"#28446d70"),w(W,Y-J,W,Y+J,"#28446d70"),w(W,Y,W+J*Math.cos(e.time*2),Y+J*Math.sin(e.time*2),"#0c756066",2),n.save(),n.translate(W,Y),n.rotate(-d.yaw),E("N",0,-J+11*p,13,vn);for(const lt of[...e.planes,...e.balloons,...e.missiles,...e.waypoint&&e.waypoint!==(u==null?void 0:u.pos)?[{pos:e.waypoint}]:[]]){if(lt===d)continue;const Mt=lt.pos.clone().sub(d.pos).setY(0),k=Mt.length();Mt.multiplyScalar(J/Math.max(5800,k*1.09)),v(Mt.x,Mt.z,(lt===u?5.2:3.3)*p,ze,1,Dr,lt.kind?Vl:lt.team?ui:vn)}n.restore(),n.strokeStyle=ze,n.fillStyle="#3670b6",n.beginPath(),n.moveTo(W,Y-8*p),n.lineTo(W+6*p,Y+7*p),n.lineTo(W,Y+4*p),n.lineTo(W-6*p,Y+7*p),n.closePath(),n.fill(),n.stroke()}else{const I=T&&!M?f:M?y+102*p:y+135*p,N=T&&!M?Math.min(h*.49,266*p):h-y;E(x+" km/h",h-N,I,19,vn,"left",3.5),E(g+" m",h+N,I,19,vn,"right",3.5),E("油门 "+V(d.throttle)+(d.gear?"  轮↓":"")+(d.ab?" 加力":""),h-N,I+24*p,15,d.ab?ui:ze,"left",3),E(d.g.toFixed(1)+" g   机体 "+V(d.hp/d.maxHp),h+N,I+24*p,15,ze,"right",3)}e.missiles.some(I=>I.owner===d&&!I.active&&I.target)&&!M&&E("保持雷达照射",B,z+95*p,16,vn,"right",3);const Q=e.incoming?"导弹来袭  "+$o(d.pos.distanceTo(e.incoming.pos))+"   收油门 · 投诱饵":d.stall?"失速！压低机头，加大油门":!e.approach&&!d.gear&&d.agl<105&&d.vel.y<-4?"拉起！":d.fuel<.12?"燃油不足":"",j=M?l>590?34:y+149*p:y+89*p;if(Q&&A(Q,j,ui,18,"#ffecd7f5"),e.message&&A(e.message,j+(Q?40*p:0),vn,18),e.approach&&!d.onGround&&!M){const I=e.approach;A(e.final?"跑道 18　"+(I.lateral>0?"偏右 ":"偏左 ")+Math.abs(Math.round(I.lateral))+" m　"+(I.glide>0?"偏高 ":"偏低 ")+Math.abs(Math.round(I.glide))+" m　目标 "+I.targetSpeed+" km/h":"前往进近点，随后向南对准跑道 18",c*(T?.63:.8),vn,16)}let rt="";if(r.assist?rt="辅助飞行中"+(e.target&&e.mission!==0?"　·　武器由你控制":""):e.approach?rt=d.onGround?"收油门，按住 B 刹车":"G 放起落架　·　按住 H 辅助着陆":e.mission===0?rt=d.onGround?"按住 W 加速，到 260 km/h 按 "+(o.invert?"↑":"↓")+" 拉起　·　按住 H 辅助飞行":d.gear?"按 G 收起落架　·　方向键控制飞行":"对准气球按空格开炮　·　按住 H 辅助追踪":e.mission===3&&e.weapon==="IR"&&((G=e.target)==null?void 0:G.type)==="bomber"&&d.pos.distanceTo(e.target.pos)>5e3?rt="目标超出红外射程，按 R 换雷达弹　·　锁定后按 M 发射":e.rings.length?rt="保持在 425 m 以下　·　按住 H 辅助穿环":e.mission===6?rt="方向键驾驶　·　C 切换视角　·　按住 Z 放大":rt=L?"按住 H 辅助追踪　·　瞄准绿圈后按空格开炮":"T 目标　R 切弹　M 发射　空格 航炮　F 诱饵　H 辅助",m&&(rt=r.assist?"辅助飞行中":d.onGround?"加速后向下拉杆，或按住辅助":""),rt&&o.hints&&(e.time<17||r.assist||e.approach||e.mission===0||e.rings.length)&&(!m||c>580)&&A(rt,c*(m?.68:T?.969:.95),r.assist?Zn:ze,T?14:16),e.gray||e.red){const I=n.createRadialGradient(h,f,0,h,f,Math.hypot(h,f));I.addColorStop(0,e.red?"rgba(200,0,0,"+e.red*.4+")":"rgba(108,113,119,"+e.gray*.34+")"),I.addColorStop(1,e.red?"rgba(150,0,0,"+e.red+")":"rgba(43,44,50,"+e.gray+")"),n.fillStyle=I,n.fillRect(0,0,l,c)}n.restore()}const qn=new Set,jo=1/120,Wc=Bt("#hud"),hu=Wc.getContext("2d"),$n=Bt("#sky");let on,Jt=null,Ss=0,pn="",Ta=0,zr=0,lr=!1,Xc=!1,Si=!1,qc=0,pr=0,bs=0,mf=0,gf=0,xs=null;const Ov={KeyG:"gear",KeyR:"weapon",KeyF:"flare",KeyT:"cycle",Tab:"cycle",KeyM:"missile",Enter:"finish"};function Oa(){Xc=matchMedia("(max-aspect-ratio:11/10),(max-width:740px) and (min-height:510px)").matches;const n=Math.min(devicePixelRatio,1.7);Wc.width=innerWidth*n,Wc.height=innerHeight*n,hu.setTransform(n,0,0,n,0,0),Bt("#touch").hidden=!Nt.touch,on&&(on.resize(Nt.quality),pn&&Jt?on.fly(Jt,0,1,Ss,!1,!1):pn&&on.menu(qc,Xc)),Tu(!Jt)}function io(){qn.clear(),xs=null,pr=bs=0,lr=!1,Bt("#stick span").style.translate="0 0";for(const n of document.querySelectorAll(".held"))n.classList.remove("held")}function Ba(){pn="",Jt=null,Bt("#modal").hidden=!0,Bt("#menu").hidden=!1,Bt("#playUI").hidden=!0,$n.style.cursor="grab",$n.style.filter="",on.stop(),io(),ws(),on.select(Nt.jet),Oa(),pf(null,0)}function du(){const n=re?[[["KeyW","加速"],["KeyS","减速"],["KeyB","刹车"]],[["KeyT","目标"],["KeyR","切弹"],["KeyF","诱饵"],["KeyH","辅助"],["Space","航炮"],["KeyM","导弹"]],[["KeyC","视角"],["KeyG","收轮"],["KeyZ","放大"]]]:[Yt?[["ShiftLeft","爬升"],["ControlLeft","下降"]]:[],[["KeyT","目标"],["KeyX",Yt?"诱饵":"烟幕"],["Space",Yt?"悬停":"刹车"],["KeyH","辅助"],["KeyJ",Yt?"机炮":"主炮"],["KeyF",Yt?"导弹":"机枪"]],[["KeyC","视角"],["KeyZ","放大"]]];["thrust","weapons","other"].forEach((t,e)=>{Bt("#"+t).innerHTML=n[e].map(([i,s])=>'<button data-key="'+i+'">'+s+"</button>").join("")}),zv()}function _f(n){n!==dn&&(Hd(n),Nt.jet=re?bi[n][4]:Nt.variants[Ze]||0,Nt.mission=Nt.pages[bi[n][0]]||0,tu(),du(),Ba())}function uu(n){if(re)return _f(2+(dn-2+n+3)%3);Nt.jet=(Nt.jet+n+3)%3,on.select(Nt.jet),ws()}function pu(){if(pn==="done")return Ba();if(Jt&&pn!=="paused")return Yi("paused");pn="",Bt("#modal").hidden=!0,io(),Ta=performance.now()}function Yi(n){pn=n,io(),pf(null,0),Q_(n,Jt,{close:pu,home:Ba,start:vf,show:Yi,resize:Oa,finish:mu})}function vf(){Si||(Si=!0,io(),pn="",Bt("#modal").hidden=!0,Bt("#loading span").textContent="正在准备任务…",Bt("#loading").hidden=!1,xv("start",Nt.volume),requestAnimationFrame(()=>requestAnimationFrame(()=>{Ss=0,zr=0,Jt=re?new Pv(Nt.mission,Nt.jet,Nt.level):new qg(Ze,Nt.mission,Nt.jet,Nt.level),on.start(Jt),mv(),Fv(),Bt("#menu").hidden=!0,Bt("#playUI").hidden=!1,$n.style.cursor="crosshair",Oa(),on.fly(Jt,0,0,0,!1,!1),Bt("#loading").hidden=!0,Si=!1,Ta=performance.now()})))}function mu(){Jt.press("finish"),Jt.state==="won"&&(Jd(Jt),Yi("done"))}const Ee=(...n)=>n.some(t=>qn.has(t));function wa(n){var e;if(qn.add(n),n==="KeyC"&&(Ss=(Ss+1)%3,(e=Jt.say)==null||e.call(Jt,[Yt||re?"追尾视角":"跟车视角",Yt||re?"座舱视角":"炮镜视角",Jt.target||Jt.waypoint?"锁定视角":"锁定视角 · 等待目标"][Ss],1)),n==="Escape"||n==="KeyP")return Yi("paused");const t=re?Ov[n]:{KeyT:"cycle",Tab:"cycle",KeyX:"decoy",Enter:"finish"}[n];t&&Jt.press(t)}function Bv(){return Ee("Mouse2")?!re&&!xs&&(xs=on.point(Jt,mf,gf)):xs=null,re?{pitch:Wn(bs+Ee("ArrowDown")-Ee("ArrowUp"),-1,1)*(Nt.invert?-1:1),roll:Wn(pr+Ee("ArrowRight","KeyD")-Ee("ArrowLeft","KeyA"),-1,1),yaw:Ee("KeyE")-Ee("KeyQ"),throttle:Ee("KeyW","ShiftLeft")-Ee("KeyS","ControlLeft"),brake:Ee("KeyB"),gun:Ee("Space","Mouse0"),assist:Ee("KeyH")}:{forward:Wn((Nt.invert?bs:-bs)+Ee("KeyW","ArrowUp")-Ee("KeyS","ArrowDown"),-1,1),turn:Wn(pr+Ee("KeyD","ArrowRight")-Ee("KeyA","ArrowLeft"),-1,1),strafe:Ee("KeyE")-Ee("KeyQ"),lift:Ee("ShiftLeft","ShiftRight","KeyR")-Ee("ControlLeft","ControlRight","KeyV"),brake:Ee("Space"),fire:Ee("Mouse0","KeyJ"),alt:Ee("KeyF"),assist:Ee("KeyH"),aim:xs}}addEventListener("keydown",n=>{if(!on||Si||n.metaKey||n.altKey)return;const t=n.code;if(pn){if(n.repeat&&t==="Enter")return n.preventDefault();t==="Escape"&&(n.preventDefault(),pu());return}Jt?(n.preventDefault(),n.repeat||wa(t)):/^Digit[1-5]$/.test(t)?_f(Number(t.at(-1))-1):t==="ArrowUp"||t==="ArrowDown"?(Nt.mission=(Nt.mission+(t==="ArrowUp"?6:1))%7,ws(),n.preventDefault()):t==="ArrowLeft"||t==="ArrowRight"?(uu(t==="ArrowLeft"?-1:1),n.preventDefault()):t==="Enter"&&!n.repeat&&!n.target.closest("button:focus-visible")&&(n.preventDefault(),vf())});addEventListener("keyup",n=>qn.delete(n.code));addEventListener("blur",()=>{io(),Jt&&!pn&&!Si&&Yi("paused")});addEventListener("resize",Oa);document.addEventListener("visibilitychange",()=>{document.hidden&&Jt&&!pn&&!Si&&Yi("paused")});$n.oncontextmenu=n=>n.preventDefault();$n.onpointerdown=n=>{pn||Si||($n.setPointerCapture(n.pointerId),Jt?(xs=null,mf=n.clientX,gf=n.clientY,n.button===2?wa(re?"KeyM":"Mouse2"):wa("Mouse0")):lr={x:n.clientX})};$n.onpointermove=n=>{xs=null,mf=n.clientX,gf=n.clientY,!(!lr||Jt)&&(on.angle+=(n.clientX-lr.x)*.009,lr.x=n.clientX)};$n.onmousedown=n=>{Jt&&!pn&&!Si&&(n.button===0&&qn.add("Mouse0"),!re&&n.button===2&&qn.add("Mouse2"))};addEventListener("mouseup",n=>qn.delete("Mouse"+n.button));$n.onlostpointercapture=()=>{qn.delete("Mouse2"),lr=!1,qn.delete("Mouse0"),qn.delete("KeyM")};function zv(){for(const n of document.querySelectorAll("[data-key]"))n.oncontextmenu=t=>t.preventDefault(),n.onpointerdown=t=>{t.preventDefault(),n.setPointerCapture(t.pointerId),!pn&&Jt&&wa(n.dataset.key),n.classList.add("held")},n.onlostpointercapture=()=>{qn.delete(n.dataset.key),n.classList.remove("held")}}const xi=Bt("#stick");xi.onpointerdown=n=>{xi.setPointerCapture(n.pointerId),xi.onpointermove(n)};xi.onpointermove=n=>{if(!xi.hasPointerCapture(n.pointerId))return;const t=xi.getBoundingClientRect(),e=t.width*.31;pr=Wn((n.clientX-t.left-t.width/2)/e,-1,1),bs=Wn((n.clientY-t.top-t.height/2)/e,-1,1),xi.firstElementChild.style.translate=pr*e+"px "+bs*e+"px"};xi.onlostpointercapture=()=>{pr=bs=0,xi.firstElementChild.style.translate="0 0"};function gu(n){const t=Math.max(0,Math.min((n-Ta)/1e3,.32));if(Ta=n,!pn&&!Si)if(Jt){zr+=t;const e=Bv();for(;zr>=jo;)Jt.step(jo,e),zr-=jo;const i=Jt.events.splice(0),s=zr/jo;(Jt.gray||$n.style.filter)&&($n.style.filter=Jt.gray?"grayscale("+Jt.gray.toFixed(2)+")":""),on.fly(Jt,t,s,Ss,Ee("KeyZ"),Nt.shake),(re?kv:gv)(hu,on.camera,Jt,i,Ss,e,Nt,s),pf(Jt,Nt.volume,i),Bt("#finish").hidden=Jt.state!=="bonus"&&Jt.mission<5,(Jt.state==="won"||Jt.state==="lost")&&(Jd(Jt),Yi("done"))}else qc+=t,on.menu(qc,Xc);requestAnimationFrame(gu)}function Hv(){try{Eu(),J_(uu,vf,Yi,_f),du(),on=new q_,Bt("#finish").onclick=mu,Ba(),Bt("#loading").hidden=!0,requestAnimationFrame(gu)}catch(n){console.error(n),Bt("#loading span").textContent="无法初始化 3D 场景，请在启用 WebGL 2 的浏览器中打开。"}}Hv();
