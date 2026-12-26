const jc=n=>()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,da=(n,t)=>{const e=document.createElement("canvas");return e.width=n,e.height=t,e.getContext("2d")},lh={P:[49,"M0 70L1 2Q49 -6 46 23Q45 43 17 44L17 69Z M17 16L17 31Q31 31 30 22Q30 14 17 16Z"],E:[45,"M1 0L42 1L41 15L18 15L18 28L37 27L37 40L18 41L17 54L42 53L41 69L0 70Z"],N:[54,"M1 70L0 1L17 0L34 38L33 0L49 0L50 69L34 70L16 32L17 70Z"],C:[48,"M45 6L39 20Q18 7 18 37Q18 61 40 49L45 63Q36 72 20 69C-9 63 -6 6 18 1Q33 -3 45 6Z"],I:[22,"M2 0L19 1L18 69L1 70Z"],L:[45,"M0 0L17 0L17 54L41 53L41 70L1 69Z"],S:[48,"M44 5L39 19C25 12 11 16 22 25C37 32 51 37 43 57Q33 78 0 65L5 49C20 59 39 52 21 43C8 37 -6 30 3 11Q14 -7 44 5Z"],K:[51,"M0 70L1 0L17 0L17 28L31 0L49 1L30 34L50 70L31 70L17 41L17 70Z"],Y:[53,"M1 1L18 0L27 26L35 0L52 1L34 43L33 69L16 70L17 43Z"]};function Cl(n,t,e,i,r,s,a,o=1){n.save(),n.fillStyle=r,n.fill(t,"evenodd"),n.clip(t,"evenodd");for(let l=0;l<e*i*.33*o;l++){let c=a()*(e+30)-18,u=a()*(i+24)-12,f=a()*16+4;n.lineWidth=.2+a()*1.25,n.strokeStyle=l%4?"#fffde7":s,n.globalAlpha=.04+a()**3*.49,n.beginPath(),n.moveTo(c,u),n.lineTo(c+f,u-f*(.55+a()*.48)),n.stroke()}n.restore(),n.lineWidth=1.9,n.strokeStyle=s,n.stroke(t),n.save(),n.translate(.7,-.65),n.globalAlpha=.68,n.lineWidth=.85,n.stroke(t),n.restore()}function ch(){const n=document.documentElement.style,t=jc(60),e=document.querySelector("#logo");e.width=1040,e.height=540;let i=e.getContext("2d");i.scale(3,3),i.lineJoin="round",i.lineCap="round",i.translate(33,30),i.transform(1,-.092,-.19,1,0,0);for(let o=0;o<2;o++){i.save(),o&&(i.translate(9,75),i.scale(1.12,1));for(let l of o?"SKY":"PENCIL"){const[c,u]=lh[l],f=new Path2D(u);let h=o?"#851f26":"#113866";i.save(),i.rotate((t()-.4)*.065),i.translate(0,t()*4),i.strokeStyle="#fffdf3",i.lineWidth=7,i.stroke(f),i.fillStyle=h;for(let p=0;p<=6;p++)i.translate(-.52,.7),i.fill(f,"evenodd");i.translate(3.64,-4.9),Cl(i,f,c,74,o?"#e53023":"#125fc0",h,t),i.restore(),i.translate(c+4,0)}i.restore()}i.strokeStyle="#3169a3",i.lineWidth=2.1,i.setLineDash([5,5]),i.beginPath(),i.moveTo(146,163),i.bezierCurveTo(245,150,225,89,203,117),i.bezierCurveTo(190,142,236,150,278,111),i.stroke(),i.setLineDash([]),i.strokeStyle="#ba2c21";for(let o=0;o<4;o++)i.lineWidth=.8+t()*1.6,i.beginPath(),i.moveTo(6+10*t(),153+t()*4),i.quadraticCurveTo(67,150,154+17*t(),153+4*t()),i.stroke();const r=da(320,320),s=r.createImageData(320,320);for(let o=0;o<s.data.length;o+=4){const l=Math.round(118+(t()+t()-1)*117);s.data[o]=s.data[o+1]=s.data[o+2]=l,s.data[o+3]=255}r.putImageData(s,0,0),n.setProperty("--grain","url("+r.canvas.toDataURL()+")"),i=da(660,210),i.scale(2,2),i.lineCap="round",i.lineJoin="round",i.translate(10,10);const a=new Path2D("M3 5Q161 0 309 4L306 91Q127 87 1 91Z");i.save(),i.translate(-1.3,4),i.fillStyle="#7d261e",i.fill(a),i.restore(),Cl(i,a,320,95,"#eb3224","#90201f",t,.62);for(let o=0;o<115;o++){const l=t()*316,c=o%2?t()*4+89:t()*5;i.lineWidth=t()*2+.14,i.strokeStyle=o%3?"#be2b21":"#ea3227",i.beginPath(),i.moveTo(l-3,c+3),i.lineTo(l+t()*11,c-t()*5),i.stroke()}n.setProperty("--button","url("+i.canvas.toDataURL()+")"),i=da(376,54),i.scale(2,2);for(let o=0;o<2400;o++){let l=t()*212-12,c=t()*32;i.beginPath(),i.moveTo(l,c),i.lineTo(l+t()*14,c-12),i.strokeStyle=o%4?"#fff":"#051836",i.globalAlpha=t()*.52,i.lineWidth=t()*1.2,i.stroke()}n.setProperty("--hatch","url("+i.canvas.toDataURL()+")")}function fh(n){const t=document.getElementById("edges"),e=t.width=innerWidth,i=t.height=innerHeight,r=t.getContext("2d"),s=jc(14),a=Math.min(e,i),o=a*(n?.023:.012),l="#fffdf4";for(let c=0;c<4;c++){r.save(),r.translate(c===1||c===2?e:0,c>=2?i:0),r.rotate(c*Math.PI/2);const u=c%2?i:e;r.strokeStyle=l,r.lineCap="round";for(let f=-100;f<u+100;f+=.9){const h=o*(.79+.23*Math.sin(.054*f)+.13*Math.cos(.095*f)+s()**3*1.5);r.globalAlpha=.4+s()*.58,r.lineWidth=.8+s()*3.5,r.beginPath(),r.moveTo(f,-6),r.lineTo(f+h*.75,h),r.stroke()}r.restore()}if(n){const c=document.getElementById("brand").getBoundingClientRect(),u=c.right+20;r.fillStyle=l;let f=r.createRadialGradient(0,0,u*.5,0,0,u*1.5);f.addColorStop(0,l),f.addColorStop(.4,"#fffdf4dc"),f.addColorStop(1,"#fffdf400"),r.fillStyle=f,r.fillRect(0,0,e,i);for(let h=0;h<1400;h++){let p=s()*u*1.3,g=s()*c.height*1.85;(p/u)**2+(g/c.height/1.6)**2>1.4||(r.lineWidth=s()*5,r.strokeStyle="rgba(255,253,244,"+(.07+s()*.28)+")",r.beginPath(),r.moveTo(p,g),r.lineTo(p-90,g+62),r.stroke())}}}const hh={left:"M30 5L10 20L30 35 27 24 39 23 39 16 27 16Z",right:"M10 5L30 20L10 35 13 24 1 23 1 16 13 16Z",keyboard:"M2 10L37 9 38 31 2 32Z M7 15h2m4 0h2m4 0h2m4 0h2m4 0h1M7 20h2m4 0h2m4 0h2m4 0h2m4 0h1M12 26h16",gear:"M17 3h6l1 5 4 2 5-2 3 6-4 4v5l4 4-4 6-5-2-4 2-1 5h-6l-1-5-4-2-5 2-3-6 4-4v-5l-4-4 3-6 5 2 5-2Z M26 20a6 6 0 1 0-12 0 6 6 0 0 0 12 0",speed:"M4 29a17 17 0 1 1 32 0H4 M18 24l10-10-6 12zm-9-5 2 1m4-8 1 3m5-4v3m9 6 2-1",turn:"M6 27c0-26 27-25 28-10C36 32 14 32 8 17 M17 20 7 15 8 25 M4 33q20 3 30-4",shield:"M20 3Q26 9 35 9Q36 29 20 37Q3 28 5 9Q13 8 20 3Z M20 10v20Q29 24 29 14Z",plane:"M3 20 14 17 20 4 25 4 23 16 35 13Q49 16 35 20L23 23 25 36 20 36 14 24 4 25 0 30 0 15Z",pin:"M20 37Q2 18 10 9A13 13 0 0 1 31 10Q37 20 20 37 M25 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0",star:"M20 3L25 14 38 15 28 24 31 37 20 30 8 37 11 23 2 15 15 14Z"};function Qn(n,t="none"){return'<svg aria-hidden="true" viewBox="0 0 40 40" fill="'+t+'" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="'+hh[n]+'"/></svg>'}function Zc(n){return'<span class="stars" aria-label="'+n+' 星">'+[0,1,2].map(t=>Qn("star",t<n?"#ffca1f":"none")).join("")+"</span>"}const{sin:nr,cos:uh,pow:Pl,abs:Bi,floor:Ll,imul:pa,max:io,min:Jc}=Math,dh=n=>Jc(1,io(0,n));function te(n,t,e){const i=dh((e-n)/(t-n));return i*i*(3-2*i)}function is(n,t){let e=pa(n,73856093)^pa(t,19349663)^68216137;return e=pa(e^e>>>15,73244475),((e^e>>>16)>>>0)/4294967296}function Ne(n,t){const e=Ll(n),i=Ll(t);return n-=e,t-=i,n*=n*(3-2*n),t*=t*(3-2*t),(is(e,i)*(1-n)+is(e+1,i)*n)*(1-t)+(is(e,i+1)*(1-n)+is(e+1,i+1)*n)*t}function ei(n){return(800*nr(n/2400)*uh(n/3600)+180*nr(n/1300))*(1-te(3e3,5900,n))}function ph(n,t){return Jc(n+2280+800*nr(t/2400)+335*nr(t/800),t+2350+600*nr(n/1500)+240*nr(n/570))+220*(Ne(n/340,t/340)-.5)}function qs(n,t,e){const i=Bi(t),r=Bi(e-8500),s=io(i-560,r-1730);if(s<=0)return 20;const a=Ne(t/1400,e/1400)-.5,o=Ne(t/350,e/350),l=Bi(t-ei(e));let c;if(n===1){const u=l+a*410+o*85,f=te(520,1310,u),h=Ne(t/2800,e/2800);c=8+te(130,500,l)*(18+44*o+63*a)+f*(690+460*h+360*a+169*o)+te(1550,4600,u)*te(.28,.58,Ne(t/1820,e/1620))*(235+850*h+184*o)}else if(n===2){const u=Bi(t-1.25*ei(e)),f=Bi(Ne(t/2300+a*.31,e/2e3)*2-1),h=Pl(1-f,2.6),p=1-Bi(Ne(t/920,e/830)*2-1),g=Ne(t/4270,e/4840);c=76+te(380,2990,u)*(450+h*(820+1570*g)+p*p*520+o*290+a*630)+te(50,620,u)*(80+140*o+75*a)+182*Ne(t/2780,e/1400)}else{const u=ph(t,e);c=u<0?io(-120,u*.09):u*.035*(1-te(120,420,u))+te(60,1280,u)*(17+Pl(Ne(t/2300,e/2150),2.8)*(490+830*te(3100,7400,i))+49*o+50*a+42*Ne(t/640,e/700))}return 20+(c-20)*te(0,n===0?720:1380,s)}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const nl="180",mh=0,Dl=1,gh=2,Qc=1,_h=2,kn=3,li=0,De=1,tn=2,ri=0,ar=1,Il=2,Ul=3,Nl=4,vh=5,Ei=100,xh=101,Mh=102,Sh=103,yh=104,Eh=200,bh=201,Th=202,Ah=203,ro=204,so=205,wh=206,Rh=207,Ch=208,Ph=209,Lh=210,Dh=211,Ih=212,Uh=213,Nh=214,ao=0,oo=1,lo=2,ur=3,co=4,fo=5,ho=6,uo=7,il=0,Fh=1,Oh=2,si=0,Bh=1,zh=2,kh=3,Hh=4,Vh=5,Gh=6,Wh=7,tf=300,dr=301,pr=302,po=303,mo=304,sa=306,Ys=1e3,Ti=1001,go=1002,en=1003,Xh=1004,rs=1005,En=1006,ma=1007,Ai=1008,An=1009,ef=1010,nf=1011,Gr=1012,rl=1013,Di=1014,bn=1015,jr=1016,sl=1017,al=1018,Wr=1020,rf=35902,sf=35899,af=1021,of=1022,gn=1023,Xr=1026,qr=1027,ol=1028,ll=1029,lf=1030,cl=1031,fl=1033,Fs=33776,Os=33777,Bs=33778,zs=33779,_o=35840,vo=35841,xo=35842,Mo=35843,So=36196,yo=37492,Eo=37496,bo=37808,To=37809,Ao=37810,wo=37811,Ro=37812,Co=37813,Po=37814,Lo=37815,Do=37816,Io=37817,Uo=37818,No=37819,Fo=37820,Oo=37821,Bo=36492,zo=36494,ko=36495,Ho=36283,Vo=36284,Go=36285,Wo=36286,qh=3200,Yh=3201,cf=0,$h=1,ti="",qe="srgb",mr="srgb-linear",$s="linear",oe="srgb",zi=7680,Fl=519,Kh=512,jh=513,Zh=514,ff=515,Jh=516,Qh=517,tu=518,eu=519,Ol=35044,nu=35048,Bl="300 es",Tn=2e3,Ks=2001;class vr{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const r=i[t];if(r!==void 0){const s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,t);t.target=null}}}const Ie=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ks=Math.PI/180,Xo=180/Math.PI;function Zr(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ie[n&255]+Ie[n>>8&255]+Ie[n>>16&255]+Ie[n>>24&255]+"-"+Ie[t&255]+Ie[t>>8&255]+"-"+Ie[t>>16&15|64]+Ie[t>>24&255]+"-"+Ie[e&63|128]+Ie[e>>8&255]+"-"+Ie[e>>16&255]+Ie[e>>24&255]+Ie[i&255]+Ie[i>>8&255]+Ie[i>>16&255]+Ie[i>>24&255]).toLowerCase()}function Zt(n,t,e){return Math.max(t,Math.min(e,n))}function iu(n,t){return(n%t+t)%t}function ga(n,t,e){return(1-e)*n+e*t}function br(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Ge(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}class ne{constructor(t=0,e=0){ne.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6],this.y=r[1]*e+r[4]*i+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Zt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Zt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),r=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*i-a*r+t.x,this.y=s*r+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Jr{constructor(t=0,e=0,i=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=r}static slerpFlat(t,e,i,r,s,a,o){let l=i[r+0],c=i[r+1],u=i[r+2],f=i[r+3];const h=s[a+0],p=s[a+1],g=s[a+2],v=s[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f;return}if(o===1){t[e+0]=h,t[e+1]=p,t[e+2]=g,t[e+3]=v;return}if(f!==v||l!==h||c!==p||u!==g){let m=1-o;const d=l*h+c*p+u*g+f*v,_=d>=0?1:-1,A=1-d*d;if(A>Number.EPSILON){const M=Math.sqrt(A),S=Math.atan2(M,d*_);m=Math.sin(m*S)/M,o=Math.sin(o*S)/M}const E=o*_;if(l=l*m+h*E,c=c*m+p*E,u=u*m+g*E,f=f*m+v*E,m===1-o){const M=1/Math.sqrt(l*l+c*c+u*u+f*f);l*=M,c*=M,u*=M,f*=M}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,r,s,a){const o=i[r],l=i[r+1],c=i[r+2],u=i[r+3],f=s[a],h=s[a+1],p=s[a+2],g=s[a+3];return t[e]=o*g+u*f+l*p-c*h,t[e+1]=l*g+u*h+c*f-o*p,t[e+2]=c*g+u*p+o*h-l*f,t[e+3]=u*g-o*f-l*h-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,r){return this._x=t,this._y=e,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,r=t._y,s=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(r/2),f=o(s/2),h=l(i/2),p=l(r/2),g=l(s/2);switch(a){case"XYZ":this._x=h*u*f+c*p*g,this._y=c*p*f-h*u*g,this._z=c*u*g+h*p*f,this._w=c*u*f-h*p*g;break;case"YXZ":this._x=h*u*f+c*p*g,this._y=c*p*f-h*u*g,this._z=c*u*g-h*p*f,this._w=c*u*f+h*p*g;break;case"ZXY":this._x=h*u*f-c*p*g,this._y=c*p*f+h*u*g,this._z=c*u*g+h*p*f,this._w=c*u*f-h*p*g;break;case"ZYX":this._x=h*u*f-c*p*g,this._y=c*p*f+h*u*g,this._z=c*u*g-h*p*f,this._w=c*u*f+h*p*g;break;case"YZX":this._x=h*u*f+c*p*g,this._y=c*p*f+h*u*g,this._z=c*u*g-h*p*f,this._w=c*u*f-h*p*g;break;case"XZY":this._x=h*u*f-c*p*g,this._y=c*p*f-h*u*g,this._z=c*u*g+h*p*f,this._w=c*u*f+h*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,r=Math.sin(i);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],r=e[4],s=e[8],a=e[1],o=e[5],l=e[9],c=e[2],u=e[6],f=e[10],h=i+o+f;if(h>0){const p=.5/Math.sqrt(h+1);this._w=.25/p,this._x=(u-l)*p,this._y=(s-c)*p,this._z=(a-r)*p}else if(i>o&&i>f){const p=2*Math.sqrt(1+i-o-f);this._w=(u-l)/p,this._x=.25*p,this._y=(r+a)/p,this._z=(s+c)/p}else if(o>f){const p=2*Math.sqrt(1+o-i-f);this._w=(s-c)/p,this._x=(r+a)/p,this._y=.25*p,this._z=(l+u)/p}else{const p=2*Math.sqrt(1+f-i-o);this._w=(a-r)/p,this._x=(s+c)/p,this._y=(l+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Zt(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const r=Math.min(1,e/i);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,r=t._y,s=t._z,a=t._w,o=e._x,l=e._y,c=e._z,u=e._w;return this._x=i*u+a*o+r*c-s*l,this._y=r*u+a*l+s*o-i*c,this._z=s*u+a*c+i*l-r*o,this._w=a*u-i*o-r*l-s*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,r=this._y,s=this._z,a=this._w;let o=a*t._w+i*t._x+r*t._y+s*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=r,this._z=s,this;const l=1-o*o;if(l<=Number.EPSILON){const p=1-e;return this._w=p*a+e*this._w,this._x=p*i+e*this._x,this._y=p*r+e*this._y,this._z=p*s+e*this._z,this.normalize(),this}const c=Math.sqrt(l),u=Math.atan2(c,o),f=Math.sin((1-e)*u)/c,h=Math.sin(e*u)/c;return this._w=a*f+this._w*h,this._x=i*f+this._x*h,this._y=r*f+this._y*h,this._z=s*f+this._z*h,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class V{constructor(t=0,e=0,i=0){V.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(zl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(zl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*r,this.y=s[1]*e+s[4]*i+s[7]*r,this.z=s[2]*e+s[5]*i+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,s=t.elements,a=1/(s[3]*e+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*e+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*e+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(t){const e=this.x,i=this.y,r=this.z,s=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*r-o*i),u=2*(o*e-s*r),f=2*(s*i-a*e);return this.x=e+l*c+a*f-o*u,this.y=i+l*u+o*c-s*f,this.z=r+l*f+s*u-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*r,this.y=s[1]*e+s[5]*i+s[9]*r,this.z=s[2]*e+s[6]*i+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this.z=Zt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this.z=Zt(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Zt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,r=t.y,s=t.z,a=e.x,o=e.y,l=e.z;return this.x=r*l-s*o,this.y=s*a-i*l,this.z=i*o-r*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return _a.copy(this).projectOnVector(t),this.sub(_a)}reflect(t){return this.sub(_a.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Zt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,r=this.z-t.z;return e*e+i*i+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const r=Math.sin(e)*t;return this.x=r*Math.sin(i),this.y=Math.cos(e)*t,this.z=r*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const _a=new V,zl=new Jr;class Gt{constructor(t,e,i,r,s,a,o,l,c){Gt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,a,o,l,c)}set(t,e,i,r,s,a,o,l,c){const u=this.elements;return u[0]=t,u[1]=r,u[2]=o,u[3]=e,u[4]=s,u[5]=l,u[6]=i,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],u=i[4],f=i[7],h=i[2],p=i[5],g=i[8],v=r[0],m=r[3],d=r[6],_=r[1],A=r[4],E=r[7],M=r[2],S=r[5],T=r[8];return s[0]=a*v+o*_+l*M,s[3]=a*m+o*A+l*S,s[6]=a*d+o*E+l*T,s[1]=c*v+u*_+f*M,s[4]=c*m+u*A+f*S,s[7]=c*d+u*E+f*T,s[2]=h*v+p*_+g*M,s[5]=h*m+p*A+g*S,s[8]=h*d+p*E+g*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8];return e*a*u-e*o*c-i*s*u+i*o*l+r*s*c-r*a*l}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=u*a-o*c,h=o*l-u*s,p=c*s-a*l,g=e*f+i*h+r*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=f*v,t[1]=(r*c-u*i)*v,t[2]=(o*i-r*a)*v,t[3]=h*v,t[4]=(u*e-r*l)*v,t[5]=(r*s-o*e)*v,t[6]=p*v,t[7]=(i*l-c*e)*v,t[8]=(a*e-i*s)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,r,s,a,o){const l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-r*c,r*l,-r*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(va.makeScale(t,e)),this}rotate(t){return this.premultiply(va.makeRotation(-t)),this}translate(t,e){return this.premultiply(va.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<9;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const va=new Gt;function hf(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function js(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function ru(){const n=js("canvas");return n.style.display="block",n}const kl={};function Yr(n){n in kl||(kl[n]=!0,console.warn(n))}function su(n,t,e){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}const Hl=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Vl=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function au(){const n={enabled:!0,workingColorSpace:mr,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===oe&&(r.r=Gn(r.r),r.g=Gn(r.g),r.b=Gn(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===oe&&(r.r=or(r.r),r.g=or(r.g),r.b=or(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===ti?$s:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,s){return Yr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(r,s)},toWorkingColorSpace:function(r,s){return Yr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(r,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[mr]:{primaries:t,whitePoint:i,transfer:$s,toXYZ:Hl,fromXYZ:Vl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:qe},outputColorSpaceConfig:{drawingBufferColorSpace:qe}},[qe]:{primaries:t,whitePoint:i,transfer:oe,toXYZ:Hl,fromXYZ:Vl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:qe}}}),n}const ee=au();function Gn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function or(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let ki;class ou{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{ki===void 0&&(ki=js("canvas")),ki.width=t.width,ki.height=t.height;const r=ki.getContext("2d");t instanceof ImageData?r.putImageData(t,0,0):r.drawImage(t,0,0,t.width,t.height),i=ki}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=js("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const r=i.getImageData(0,0,t.width,t.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=Gn(s[a]/255)*255;return i.putImageData(r,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Gn(e[i]/255)*255):e[i]=Gn(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let lu=0;class hl{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:lu++}),this.uuid=Zr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(xa(r[a].image)):s.push(xa(r[a]))}else s=xa(r);i.url=s}return e||(t.images[this.uuid]=i),i}}function xa(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?ou.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let cu=0;const Ma=new V;class Fe extends vr{constructor(t=Fe.DEFAULT_IMAGE,e=Fe.DEFAULT_MAPPING,i=Ti,r=Ti,s=En,a=Ai,o=gn,l=An,c=Fe.DEFAULT_ANISOTROPY,u=ti){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=Zr(),this.name="",this.source=new hl(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ne(0,0),this.repeat=new ne(1,1),this.center=new ne(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ma).x}get height(){return this.source.getSize(Ma).y}get depth(){return this.source.getSize(Ma).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==tf)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ys:t.x=t.x-Math.floor(t.x);break;case Ti:t.x=t.x<0?0:1;break;case go:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ys:t.y=t.y-Math.floor(t.y);break;case Ti:t.y=t.y<0?0:1;break;case go:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Fe.DEFAULT_IMAGE=null;Fe.DEFAULT_MAPPING=tf;Fe.DEFAULT_ANISOTROPY=1;class ve{constructor(t=0,e=0,i=0,r=1){ve.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,r){return this.x=t,this.y=e,this.z=i,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*e+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*e+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*e+a[7]*i+a[11]*r+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,r,s;const l=t.elements,c=l[0],u=l[4],f=l[8],h=l[1],p=l[5],g=l[9],v=l[2],m=l[6],d=l[10];if(Math.abs(u-h)<.01&&Math.abs(f-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+v)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const A=(c+1)/2,E=(p+1)/2,M=(d+1)/2,S=(u+h)/4,T=(f+v)/4,C=(g+m)/4;return A>E&&A>M?A<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(A),r=S/i,s=T/i):E>M?E<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(E),i=S/r,s=C/r):M<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(M),i=T/s,r=C/s),this.set(i,r,s,e),this}let _=Math.sqrt((m-g)*(m-g)+(f-v)*(f-v)+(h-u)*(h-u));return Math.abs(_)<.001&&(_=1),this.x=(m-g)/_,this.y=(f-v)/_,this.z=(h-u)/_,this.w=Math.acos((c+p+d-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this.z=Zt(this.z,t.z,e.z),this.w=Zt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this.z=Zt(this.z,t,e),this.w=Zt(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Zt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class fu extends vr{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:En,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ve(0,0,t,e),this.scissorTest=!1,this.viewport=new ve(0,0,t,e);const r={width:t,height:e,depth:i.depth},s=new Fe(r);this.textures=[];const a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(t={}){const e={minFilter:En,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=i,this.textures[r].isArrayTexture=this.textures[r].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const r=Object.assign({},t.textures[e].image);this.textures[e].source=new hl(r)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ii extends fu{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class uf extends Fe{constructor(t=null,e=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=en,this.minFilter=en,this.wrapR=Ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class hu extends Fe{constructor(t=null,e=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=en,this.minFilter=en,this.wrapR=Ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Fi{constructor(t=new V(1/0,1/0,1/0),e=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(hn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(hn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=hn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,hn):hn.fromBufferAttribute(s,a),hn.applyMatrix4(t.matrixWorld),this.expandByPoint(hn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ss.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ss.copy(i.boundingBox)),ss.applyMatrix4(t.matrixWorld),this.union(ss)}const r=t.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,hn),hn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Tr),as.subVectors(this.max,Tr),Hi.subVectors(t.a,Tr),Vi.subVectors(t.b,Tr),Gi.subVectors(t.c,Tr),Wn.subVectors(Vi,Hi),Xn.subVectors(Gi,Vi),di.subVectors(Hi,Gi);let e=[0,-Wn.z,Wn.y,0,-Xn.z,Xn.y,0,-di.z,di.y,Wn.z,0,-Wn.x,Xn.z,0,-Xn.x,di.z,0,-di.x,-Wn.y,Wn.x,0,-Xn.y,Xn.x,0,-di.y,di.x,0];return!Sa(e,Hi,Vi,Gi,as)||(e=[1,0,0,0,1,0,0,0,1],!Sa(e,Hi,Vi,Gi,as))?!1:(os.crossVectors(Wn,Xn),e=[os.x,os.y,os.z],Sa(e,Hi,Vi,Gi,as))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,hn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(hn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Dn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Dn=[new V,new V,new V,new V,new V,new V,new V,new V],hn=new V,ss=new Fi,Hi=new V,Vi=new V,Gi=new V,Wn=new V,Xn=new V,di=new V,Tr=new V,as=new V,os=new V,pi=new V;function Sa(n,t,e,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){pi.fromArray(n,s);const o=r.x*Math.abs(pi.x)+r.y*Math.abs(pi.y)+r.z*Math.abs(pi.z),l=t.dot(pi),c=e.dot(pi),u=i.dot(pi);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const uu=new Fi,Ar=new V,ya=new V;class xr{constructor(t=new V,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):uu.setFromPoints(t).getCenter(i);let r=0;for(let s=0,a=t.length;s<a;s++)r=Math.max(r,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ar.subVectors(t,this.center);const e=Ar.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),r=(i-this.radius)*.5;this.center.addScaledVector(Ar,r/i),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ya.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ar.copy(t.center).add(ya)),this.expandByPoint(Ar.copy(t.center).sub(ya))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}const In=new V,Ea=new V,ls=new V,qn=new V,ba=new V,cs=new V,Ta=new V;class df{constructor(t=new V,e=new V(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,In)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=In.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(In.copy(this.origin).addScaledVector(this.direction,e),In.distanceToSquared(t))}distanceSqToSegment(t,e,i,r){Ea.copy(t).add(e).multiplyScalar(.5),ls.copy(e).sub(t).normalize(),qn.copy(this.origin).sub(Ea);const s=t.distanceTo(e)*.5,a=-this.direction.dot(ls),o=qn.dot(this.direction),l=-qn.dot(ls),c=qn.lengthSq(),u=Math.abs(1-a*a);let f,h,p,g;if(u>0)if(f=a*l-o,h=a*o-l,g=s*u,f>=0)if(h>=-g)if(h<=g){const v=1/u;f*=v,h*=v,p=f*(f+a*h+2*o)+h*(a*f+h+2*l)+c}else h=s,f=Math.max(0,-(a*h+o)),p=-f*f+h*(h+2*l)+c;else h=-s,f=Math.max(0,-(a*h+o)),p=-f*f+h*(h+2*l)+c;else h<=-g?(f=Math.max(0,-(-a*s+o)),h=f>0?-s:Math.min(Math.max(-s,-l),s),p=-f*f+h*(h+2*l)+c):h<=g?(f=0,h=Math.min(Math.max(-s,-l),s),p=h*(h+2*l)+c):(f=Math.max(0,-(a*s+o)),h=f>0?s:Math.min(Math.max(-s,-l),s),p=-f*f+h*(h+2*l)+c);else h=a>0?-s:s,f=Math.max(0,-(a*h+o)),p=-f*f+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),r&&r.copy(Ea).addScaledVector(ls,h),p}intersectSphere(t,e){In.subVectors(t.center,this.origin);const i=In.dot(this.direction),r=In.dot(In)-i*i,s=t.radius*t.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,r,s,a,o,l;const c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(i=(t.min.x-h.x)*c,r=(t.max.x-h.x)*c):(i=(t.max.x-h.x)*c,r=(t.min.x-h.x)*c),u>=0?(s=(t.min.y-h.y)*u,a=(t.max.y-h.y)*u):(s=(t.max.y-h.y)*u,a=(t.min.y-h.y)*u),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),f>=0?(o=(t.min.z-h.z)*f,l=(t.max.z-h.z)*f):(o=(t.max.z-h.z)*f,l=(t.min.z-h.z)*f),i>l||o>r)||((o>i||i!==i)&&(i=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,e)}intersectsBox(t){return this.intersectBox(t,In)!==null}intersectTriangle(t,e,i,r,s){ba.subVectors(e,t),cs.subVectors(i,t),Ta.crossVectors(ba,cs);let a=this.direction.dot(Ta),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;qn.subVectors(this.origin,t);const l=o*this.direction.dot(cs.crossVectors(qn,cs));if(l<0)return null;const c=o*this.direction.dot(ba.cross(qn));if(c<0||l+c>a)return null;const u=-o*qn.dot(Ta);return u<0?null:this.at(u/a,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class he{constructor(t,e,i,r,s,a,o,l,c,u,f,h,p,g,v,m){he.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,a,o,l,c,u,f,h,p,g,v,m)}set(t,e,i,r,s,a,o,l,c,u,f,h,p,g,v,m){const d=this.elements;return d[0]=t,d[4]=e,d[8]=i,d[12]=r,d[1]=s,d[5]=a,d[9]=o,d[13]=l,d[2]=c,d[6]=u,d[10]=f,d[14]=h,d[3]=p,d[7]=g,d[11]=v,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new he().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,r=1/Wi.setFromMatrixColumn(t,0).length(),s=1/Wi.setFromMatrixColumn(t,1).length(),a=1/Wi.setFromMatrixColumn(t,2).length();return e[0]=i[0]*r,e[1]=i[1]*r,e[2]=i[2]*r,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,r=t.y,s=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(r),c=Math.sin(r),u=Math.cos(s),f=Math.sin(s);if(t.order==="XYZ"){const h=a*u,p=a*f,g=o*u,v=o*f;e[0]=l*u,e[4]=-l*f,e[8]=c,e[1]=p+g*c,e[5]=h-v*c,e[9]=-o*l,e[2]=v-h*c,e[6]=g+p*c,e[10]=a*l}else if(t.order==="YXZ"){const h=l*u,p=l*f,g=c*u,v=c*f;e[0]=h+v*o,e[4]=g*o-p,e[8]=a*c,e[1]=a*f,e[5]=a*u,e[9]=-o,e[2]=p*o-g,e[6]=v+h*o,e[10]=a*l}else if(t.order==="ZXY"){const h=l*u,p=l*f,g=c*u,v=c*f;e[0]=h-v*o,e[4]=-a*f,e[8]=g+p*o,e[1]=p+g*o,e[5]=a*u,e[9]=v-h*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const h=a*u,p=a*f,g=o*u,v=o*f;e[0]=l*u,e[4]=g*c-p,e[8]=h*c+v,e[1]=l*f,e[5]=v*c+h,e[9]=p*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const h=a*l,p=a*c,g=o*l,v=o*c;e[0]=l*u,e[4]=v-h*f,e[8]=g*f+p,e[1]=f,e[5]=a*u,e[9]=-o*u,e[2]=-c*u,e[6]=p*f+g,e[10]=h-v*f}else if(t.order==="XZY"){const h=a*l,p=a*c,g=o*l,v=o*c;e[0]=l*u,e[4]=-f,e[8]=c*u,e[1]=h*f+v,e[5]=a*u,e[9]=p*f-g,e[2]=g*f-p,e[6]=o*u,e[10]=v*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(du,t,pu)}lookAt(t,e,i){const r=this.elements;return Je.subVectors(t,e),Je.lengthSq()===0&&(Je.z=1),Je.normalize(),Yn.crossVectors(i,Je),Yn.lengthSq()===0&&(Math.abs(i.z)===1?Je.x+=1e-4:Je.z+=1e-4,Je.normalize(),Yn.crossVectors(i,Je)),Yn.normalize(),fs.crossVectors(Je,Yn),r[0]=Yn.x,r[4]=fs.x,r[8]=Je.x,r[1]=Yn.y,r[5]=fs.y,r[9]=Je.y,r[2]=Yn.z,r[6]=fs.z,r[10]=Je.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],u=i[1],f=i[5],h=i[9],p=i[13],g=i[2],v=i[6],m=i[10],d=i[14],_=i[3],A=i[7],E=i[11],M=i[15],S=r[0],T=r[4],C=r[8],x=r[12],y=r[1],L=r[5],R=r[9],D=r[13],P=r[2],N=r[6],k=r[10],X=r[14],H=r[3],j=r[7],Q=r[11],rt=r[15];return s[0]=a*S+o*y+l*P+c*H,s[4]=a*T+o*L+l*N+c*j,s[8]=a*C+o*R+l*k+c*Q,s[12]=a*x+o*D+l*X+c*rt,s[1]=u*S+f*y+h*P+p*H,s[5]=u*T+f*L+h*N+p*j,s[9]=u*C+f*R+h*k+p*Q,s[13]=u*x+f*D+h*X+p*rt,s[2]=g*S+v*y+m*P+d*H,s[6]=g*T+v*L+m*N+d*j,s[10]=g*C+v*R+m*k+d*Q,s[14]=g*x+v*D+m*X+d*rt,s[3]=_*S+A*y+E*P+M*H,s[7]=_*T+A*L+E*N+M*j,s[11]=_*C+A*R+E*k+M*Q,s[15]=_*x+A*D+E*X+M*rt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],r=t[8],s=t[12],a=t[1],o=t[5],l=t[9],c=t[13],u=t[2],f=t[6],h=t[10],p=t[14],g=t[3],v=t[7],m=t[11],d=t[15];return g*(+s*l*f-r*c*f-s*o*h+i*c*h+r*o*p-i*l*p)+v*(+e*l*p-e*c*h+s*a*h-r*a*p+r*c*u-s*l*u)+m*(+e*c*f-e*o*p-s*a*f+i*a*p+s*o*u-i*c*u)+d*(-r*o*u-e*l*f+e*o*h+r*a*f-i*a*h+i*l*u)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=t[9],h=t[10],p=t[11],g=t[12],v=t[13],m=t[14],d=t[15],_=f*m*c-v*h*c+v*l*p-o*m*p-f*l*d+o*h*d,A=g*h*c-u*m*c-g*l*p+a*m*p+u*l*d-a*h*d,E=u*v*c-g*f*c+g*o*p-a*v*p-u*o*d+a*f*d,M=g*f*l-u*v*l-g*o*h+a*v*h+u*o*m-a*f*m,S=e*_+i*A+r*E+s*M;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/S;return t[0]=_*T,t[1]=(v*h*s-f*m*s-v*r*p+i*m*p+f*r*d-i*h*d)*T,t[2]=(o*m*s-v*l*s+v*r*c-i*m*c-o*r*d+i*l*d)*T,t[3]=(f*l*s-o*h*s-f*r*c+i*h*c+o*r*p-i*l*p)*T,t[4]=A*T,t[5]=(u*m*s-g*h*s+g*r*p-e*m*p-u*r*d+e*h*d)*T,t[6]=(g*l*s-a*m*s-g*r*c+e*m*c+a*r*d-e*l*d)*T,t[7]=(a*h*s-u*l*s+u*r*c-e*h*c-a*r*p+e*l*p)*T,t[8]=E*T,t[9]=(g*f*s-u*v*s-g*i*p+e*v*p+u*i*d-e*f*d)*T,t[10]=(a*v*s-g*o*s+g*i*c-e*v*c-a*i*d+e*o*d)*T,t[11]=(u*o*s-a*f*s-u*i*c+e*f*c+a*i*p-e*o*p)*T,t[12]=M*T,t[13]=(u*v*r-g*f*r+g*i*h-e*v*h-u*i*m+e*f*m)*T,t[14]=(g*o*r-a*v*r-g*i*l+e*v*l+a*i*m-e*o*m)*T,t[15]=(a*f*r-u*o*r+u*i*l-e*f*l-a*i*h+e*o*h)*T,this}scale(t){const e=this.elements,i=t.x,r=t.y,s=t.z;return e[0]*=i,e[4]*=r,e[8]*=s,e[1]*=i,e[5]*=r,e[9]*=s,e[2]*=i,e[6]*=r,e[10]*=s,e[3]*=i,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,r))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),r=Math.sin(e),s=1-i,a=t.x,o=t.y,l=t.z,c=s*a,u=s*o;return this.set(c*a+i,c*o-r*l,c*l+r*o,0,c*o+r*l,u*o+i,u*l-r*a,0,c*l-r*o,u*l+r*a,s*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,r,s,a){return this.set(1,i,s,0,t,1,a,0,e,r,1,0,0,0,0,1),this}compose(t,e,i){const r=this.elements,s=e._x,a=e._y,o=e._z,l=e._w,c=s+s,u=a+a,f=o+o,h=s*c,p=s*u,g=s*f,v=a*u,m=a*f,d=o*f,_=l*c,A=l*u,E=l*f,M=i.x,S=i.y,T=i.z;return r[0]=(1-(v+d))*M,r[1]=(p+E)*M,r[2]=(g-A)*M,r[3]=0,r[4]=(p-E)*S,r[5]=(1-(h+d))*S,r[6]=(m+_)*S,r[7]=0,r[8]=(g+A)*T,r[9]=(m-_)*T,r[10]=(1-(h+v))*T,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,i){const r=this.elements;let s=Wi.set(r[0],r[1],r[2]).length();const a=Wi.set(r[4],r[5],r[6]).length(),o=Wi.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),t.x=r[12],t.y=r[13],t.z=r[14],un.copy(this);const c=1/s,u=1/a,f=1/o;return un.elements[0]*=c,un.elements[1]*=c,un.elements[2]*=c,un.elements[4]*=u,un.elements[5]*=u,un.elements[6]*=u,un.elements[8]*=f,un.elements[9]*=f,un.elements[10]*=f,e.setFromRotationMatrix(un),i.x=s,i.y=a,i.z=o,this}makePerspective(t,e,i,r,s,a,o=Tn,l=!1){const c=this.elements,u=2*s/(e-t),f=2*s/(i-r),h=(e+t)/(e-t),p=(i+r)/(i-r);let g,v;if(l)g=s/(a-s),v=a*s/(a-s);else if(o===Tn)g=-(a+s)/(a-s),v=-2*a*s/(a-s);else if(o===Ks)g=-a/(a-s),v=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=f,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,r,s,a,o=Tn,l=!1){const c=this.elements,u=2/(e-t),f=2/(i-r),h=-(e+t)/(e-t),p=-(i+r)/(i-r);let g,v;if(l)g=1/(a-s),v=a/(a-s);else if(o===Tn)g=-2/(a-s),v=-(a+s)/(a-s);else if(o===Ks)g=-1/(a-s),v=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=f,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<16;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Wi=new V,un=new he,du=new V(0,0,0),pu=new V(1,1,1),Yn=new V,fs=new V,Je=new V,Gl=new he,Wl=new Jr;class wn{constructor(t=0,e=0,i=0,r=wn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,r=this._order){return this._x=t,this._y=e,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const r=t.elements,s=r[0],a=r[4],o=r[8],l=r[1],c=r[5],u=r[9],f=r[2],h=r[6],p=r[10];switch(e){case"XYZ":this._y=Math.asin(Zt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Zt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,s),this._z=0);break;case"ZXY":this._x=Math.asin(Zt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Zt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Zt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Zt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-u,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Gl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Gl,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Wl.setFromEuler(this),this.setFromQuaternion(Wl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}wn.DEFAULT_ORDER="XYZ";class pf{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let mu=0;const Xl=new V,Xi=new Jr,Un=new he,hs=new V,wr=new V,gu=new V,_u=new Jr,ql=new V(1,0,0),Yl=new V(0,1,0),$l=new V(0,0,1),Kl={type:"added"},vu={type:"removed"},qi={type:"childadded",child:null},Aa={type:"childremoved",child:null};class Pe extends vr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=Zr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Pe.DEFAULT_UP.clone();const t=new V,e=new wn,i=new Jr,r=new V(1,1,1);function s(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new he},normalMatrix:{value:new Gt}}),this.matrix=new he,this.matrixWorld=new he,this.matrixAutoUpdate=Pe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new pf,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Xi.setFromAxisAngle(t,e),this.quaternion.multiply(Xi),this}rotateOnWorldAxis(t,e){return Xi.setFromAxisAngle(t,e),this.quaternion.premultiply(Xi),this}rotateX(t){return this.rotateOnAxis(ql,t)}rotateY(t){return this.rotateOnAxis(Yl,t)}rotateZ(t){return this.rotateOnAxis($l,t)}translateOnAxis(t,e){return Xl.copy(t).applyQuaternion(this.quaternion),this.position.add(Xl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ql,t)}translateY(t){return this.translateOnAxis(Yl,t)}translateZ(t){return this.translateOnAxis($l,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Un.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?hs.copy(t):hs.set(t,e,i);const r=this.parent;this.updateWorldMatrix(!0,!1),wr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Un.lookAt(wr,hs,this.up):Un.lookAt(hs,wr,this.up),this.quaternion.setFromRotationMatrix(Un),r&&(Un.extractRotation(r.matrixWorld),Xi.setFromRotationMatrix(Un),this.quaternion.premultiply(Xi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Kl),qi.child=t,this.dispatchEvent(qi),qi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(vu),Aa.child=t,this.dispatchEvent(Aa),Aa.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Un.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Un.multiply(t.parent.matrixWorld)),t.applyMatrix4(Un),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Kl),qi.child=t,this.dispatchEvent(qi),qi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,r=this.children.length;i<r;i++){const a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wr,t,gu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wr,_u,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(o=>({...o})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(t),r.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const f=l[c];s(t.shapes,f)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(t.materials,this.material[l]));r.material=o}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];r.animations.push(s(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),u=a(t.images),f=a(t.shapes),h=a(t.skeletons),p=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),f.length>0&&(i.shapes=f),h.length>0&&(i.skeletons=h),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=r,i;function a(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const r=t.children[i];this.add(r.clone())}return this}}Pe.DEFAULT_UP=new V(0,1,0);Pe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const dn=new V,Nn=new V,wa=new V,Fn=new V,Yi=new V,$i=new V,jl=new V,Ra=new V,Ca=new V,Pa=new V,La=new ve,Da=new ve,Ia=new ve;class cn{constructor(t=new V,e=new V,i=new V){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,r){r.subVectors(i,e),dn.subVectors(t,e),r.cross(dn);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,i,r,s){dn.subVectors(r,e),Nn.subVectors(i,e),wa.subVectors(t,e);const a=dn.dot(dn),o=dn.dot(Nn),l=dn.dot(wa),c=Nn.dot(Nn),u=Nn.dot(wa),f=a*c-o*o;if(f===0)return s.set(0,0,0),null;const h=1/f,p=(c*l-o*u)*h,g=(a*u-o*l)*h;return s.set(1-p-g,g,p)}static containsPoint(t,e,i,r){return this.getBarycoord(t,e,i,r,Fn)===null?!1:Fn.x>=0&&Fn.y>=0&&Fn.x+Fn.y<=1}static getInterpolation(t,e,i,r,s,a,o,l){return this.getBarycoord(t,e,i,r,Fn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Fn.x),l.addScaledVector(a,Fn.y),l.addScaledVector(o,Fn.z),l)}static getInterpolatedAttribute(t,e,i,r,s,a){return La.setScalar(0),Da.setScalar(0),Ia.setScalar(0),La.fromBufferAttribute(t,e),Da.fromBufferAttribute(t,i),Ia.fromBufferAttribute(t,r),a.setScalar(0),a.addScaledVector(La,s.x),a.addScaledVector(Da,s.y),a.addScaledVector(Ia,s.z),a}static isFrontFacing(t,e,i,r){return dn.subVectors(i,e),Nn.subVectors(t,e),dn.cross(Nn).dot(r)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,r){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,i,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return dn.subVectors(this.c,this.b),Nn.subVectors(this.a,this.b),dn.cross(Nn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return cn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return cn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,r,s){return cn.getInterpolation(t,this.a,this.b,this.c,e,i,r,s)}containsPoint(t){return cn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return cn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,r=this.b,s=this.c;let a,o;Yi.subVectors(r,i),$i.subVectors(s,i),Ra.subVectors(t,i);const l=Yi.dot(Ra),c=$i.dot(Ra);if(l<=0&&c<=0)return e.copy(i);Ca.subVectors(t,r);const u=Yi.dot(Ca),f=$i.dot(Ca);if(u>=0&&f<=u)return e.copy(r);const h=l*f-u*c;if(h<=0&&l>=0&&u<=0)return a=l/(l-u),e.copy(i).addScaledVector(Yi,a);Pa.subVectors(t,s);const p=Yi.dot(Pa),g=$i.dot(Pa);if(g>=0&&p<=g)return e.copy(s);const v=p*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(i).addScaledVector($i,o);const m=u*g-p*f;if(m<=0&&f-u>=0&&p-g>=0)return jl.subVectors(s,r),o=(f-u)/(f-u+(p-g)),e.copy(r).addScaledVector(jl,o);const d=1/(m+v+h);return a=v*d,o=h*d,e.copy(i).addScaledVector(Yi,a).addScaledVector($i,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const mf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$n={h:0,s:0,l:0},us={h:0,s:0,l:0};function Ua(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class jt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=qe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ee.colorSpaceToWorking(this,e),this}setRGB(t,e,i,r=ee.workingColorSpace){return this.r=t,this.g=e,this.b=i,ee.colorSpaceToWorking(this,r),this}setHSL(t,e,i,r=ee.workingColorSpace){if(t=iu(t,1),e=Zt(e,0,1),i=Zt(i,0,1),e===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+e):i+e-i*e,a=2*i-s;this.r=Ua(a,s,t+1/3),this.g=Ua(a,s,t),this.b=Ua(a,s,t-1/3)}return ee.colorSpaceToWorking(this,r),this}setStyle(t,e=qe){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=qe){const i=mf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Gn(t.r),this.g=Gn(t.g),this.b=Gn(t.b),this}copyLinearToSRGB(t){return this.r=or(t.r),this.g=or(t.g),this.b=or(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=qe){return ee.workingToColorSpace(Ue.copy(this),t),Math.round(Zt(Ue.r*255,0,255))*65536+Math.round(Zt(Ue.g*255,0,255))*256+Math.round(Zt(Ue.b*255,0,255))}getHexString(t=qe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ee.workingColorSpace){ee.workingToColorSpace(Ue.copy(this),e);const i=Ue.r,r=Ue.g,s=Ue.b,a=Math.max(i,r,s),o=Math.min(i,r,s);let l,c;const u=(o+a)/2;if(o===a)l=0,c=0;else{const f=a-o;switch(c=u<=.5?f/(a+o):f/(2-a-o),a){case i:l=(r-s)/f+(r<s?6:0);break;case r:l=(s-i)/f+2;break;case s:l=(i-r)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=ee.workingColorSpace){return ee.workingToColorSpace(Ue.copy(this),e),t.r=Ue.r,t.g=Ue.g,t.b=Ue.b,t}getStyle(t=qe){ee.workingToColorSpace(Ue.copy(this),t);const e=Ue.r,i=Ue.g,r=Ue.b;return t!==qe?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(t,e,i){return this.getHSL($n),this.setHSL($n.h+t,$n.s+e,$n.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL($n),t.getHSL(us);const i=ga($n.h,us.h,e),r=ga($n.s,us.s,e),s=ga($n.l,us.l,e);return this.setHSL(i,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*r,this.g=s[1]*e+s[4]*i+s[7]*r,this.b=s[2]*e+s[5]*i+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ue=new jt;jt.NAMES=mf;let xu=0;class Mr extends vr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xu++}),this.uuid=Zr(),this.name="",this.type="Material",this.blending=ar,this.side=li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ro,this.blendDst=so,this.blendEquation=Ei,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new jt(0,0,0),this.blendAlpha=0,this.depthFunc=ur,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Fl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=zi,this.stencilZFail=zi,this.stencilZPass=zi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==ar&&(i.blending=this.blending),this.side!==li&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==ro&&(i.blendSrc=this.blendSrc),this.blendDst!==so&&(i.blendDst=this.blendDst),this.blendEquation!==Ei&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==ur&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Fl&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==zi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==zi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==zi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){const a=[];for(const o in s){const l=s[o];delete l.metadata,a.push(l)}return a}if(e){const s=r(t.textures),a=r(t.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const r=e.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Ye extends Mr{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new jt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=il,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Se=new V,ds=new ne;let Mu=0;class nn{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Mu++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Ol,this.updateRanges=[],this.gpuType=bn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[i+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)ds.fromBufferAttribute(this,e),ds.applyMatrix3(t),this.setXY(e,ds.x,ds.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Se.fromBufferAttribute(this,e),Se.applyMatrix3(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Se.fromBufferAttribute(this,e),Se.applyMatrix4(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Se.fromBufferAttribute(this,e),Se.applyNormalMatrix(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Se.fromBufferAttribute(this,e),Se.transformDirection(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=br(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=Ge(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=br(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ge(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=br(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ge(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=br(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ge(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=br(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ge(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=Ge(e,this.array),i=Ge(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,r){return t*=this.itemSize,this.normalized&&(e=Ge(e,this.array),i=Ge(i,this.array),r=Ge(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this}setXYZW(t,e,i,r,s){return t*=this.itemSize,this.normalized&&(e=Ge(e,this.array),i=Ge(i,this.array),r=Ge(r,this.array),s=Ge(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ol&&(t.usage=this.usage),t}}class gf extends nn{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class _f extends nn{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class se extends nn{constructor(t,e,i){super(new Float32Array(t),e,i)}}let Su=0;const an=new he,Na=new Pe,Ki=new V,Qe=new Fi,Rr=new Fi,Re=new V;class be extends vr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Su++}),this.uuid=Zr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(hf(t)?_f:gf)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Gt().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return an.makeRotationFromQuaternion(t),this.applyMatrix4(an),this}rotateX(t){return an.makeRotationX(t),this.applyMatrix4(an),this}rotateY(t){return an.makeRotationY(t),this.applyMatrix4(an),this}rotateZ(t){return an.makeRotationZ(t),this.applyMatrix4(an),this}translate(t,e,i){return an.makeTranslation(t,e,i),this.applyMatrix4(an),this}scale(t,e,i){return an.makeScale(t,e,i),this.applyMatrix4(an),this}lookAt(t){return Na.lookAt(t),Na.updateMatrix(),this.applyMatrix4(Na.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ki).negate(),this.translate(Ki.x,Ki.y,Ki.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let r=0,s=t.length;r<s;r++){const a=t[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new se(i,3))}else{const i=Math.min(t.length,e.count);for(let r=0;r<i;r++){const s=t[r];e.setXYZ(r,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,r=e.length;i<r;i++){const s=e[i];Qe.setFromBufferAttribute(s),this.morphTargetsRelative?(Re.addVectors(this.boundingBox.min,Qe.min),this.boundingBox.expandByPoint(Re),Re.addVectors(this.boundingBox.max,Qe.max),this.boundingBox.expandByPoint(Re)):(this.boundingBox.expandByPoint(Qe.min),this.boundingBox.expandByPoint(Qe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new xr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(t){const i=this.boundingSphere.center;if(Qe.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){const o=e[s];Rr.setFromBufferAttribute(o),this.morphTargetsRelative?(Re.addVectors(Qe.min,Rr.min),Qe.expandByPoint(Re),Re.addVectors(Qe.max,Rr.max),Qe.expandByPoint(Re)):(Qe.expandByPoint(Rr.min),Qe.expandByPoint(Rr.max))}Qe.getCenter(i);let r=0;for(let s=0,a=t.count;s<a;s++)Re.fromBufferAttribute(t,s),r=Math.max(r,i.distanceToSquared(Re));if(e)for(let s=0,a=e.length;s<a;s++){const o=e[s],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Re.fromBufferAttribute(o,c),l&&(Ki.fromBufferAttribute(t,c),Re.add(Ki)),r=Math.max(r,i.distanceToSquared(Re))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,r=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new nn(new Float32Array(4*i.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let C=0;C<i.count;C++)o[C]=new V,l[C]=new V;const c=new V,u=new V,f=new V,h=new ne,p=new ne,g=new ne,v=new V,m=new V;function d(C,x,y){c.fromBufferAttribute(i,C),u.fromBufferAttribute(i,x),f.fromBufferAttribute(i,y),h.fromBufferAttribute(s,C),p.fromBufferAttribute(s,x),g.fromBufferAttribute(s,y),u.sub(c),f.sub(c),p.sub(h),g.sub(h);const L=1/(p.x*g.y-g.x*p.y);isFinite(L)&&(v.copy(u).multiplyScalar(g.y).addScaledVector(f,-p.y).multiplyScalar(L),m.copy(f).multiplyScalar(p.x).addScaledVector(u,-g.x).multiplyScalar(L),o[C].add(v),o[x].add(v),o[y].add(v),l[C].add(m),l[x].add(m),l[y].add(m))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let C=0,x=_.length;C<x;++C){const y=_[C],L=y.start,R=y.count;for(let D=L,P=L+R;D<P;D+=3)d(t.getX(D+0),t.getX(D+1),t.getX(D+2))}const A=new V,E=new V,M=new V,S=new V;function T(C){M.fromBufferAttribute(r,C),S.copy(M);const x=o[C];A.copy(x),A.sub(M.multiplyScalar(M.dot(x))).normalize(),E.crossVectors(S,x);const L=E.dot(l[C])<0?-1:1;a.setXYZW(C,A.x,A.y,A.z,L)}for(let C=0,x=_.length;C<x;++C){const y=_[C],L=y.start,R=y.count;for(let D=L,P=L+R;D<P;D+=3)T(t.getX(D+0)),T(t.getX(D+1)),T(t.getX(D+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new nn(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let h=0,p=i.count;h<p;h++)i.setXYZ(h,0,0,0);const r=new V,s=new V,a=new V,o=new V,l=new V,c=new V,u=new V,f=new V;if(t)for(let h=0,p=t.count;h<p;h+=3){const g=t.getX(h+0),v=t.getX(h+1),m=t.getX(h+2);r.fromBufferAttribute(e,g),s.fromBufferAttribute(e,v),a.fromBufferAttribute(e,m),u.subVectors(a,s),f.subVectors(r,s),u.cross(f),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,m),o.add(u),l.add(u),c.add(u),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let h=0,p=e.count;h<p;h+=3)r.fromBufferAttribute(e,h+0),s.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),u.subVectors(a,s),f.subVectors(r,s),u.cross(f),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Re.fromBufferAttribute(t,e),Re.normalize(),t.setXYZ(e,Re.x,Re.y,Re.z)}toNonIndexed(){function t(o,l){const c=o.array,u=o.itemSize,f=o.normalized,h=new c.constructor(l.length*u);let p=0,g=0;for(let v=0,m=l.length;v<m;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*u;for(let d=0;d<u;d++)h[g++]=c[p++]}return new nn(h,u,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new be,i=this.index.array,r=this.attributes;for(const o in r){const l=r[o],c=t(l,i);e.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let u=0,f=c.length;u<f;u++){const h=c[u],p=t(h,i);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const r={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let f=0,h=c.length;f<h;f++){const p=c[f];u.push(p.toJSON(t.data))}u.length>0&&(r[l]=u,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const r=t.attributes;for(const c in r){const u=r[c];this.setAttribute(c,u.clone(e))}const s=t.morphAttributes;for(const c in s){const u=[],f=s[c];for(let h=0,p=f.length;h<p;h++)u.push(f[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,u=a.length;c<u;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Zl=new he,mi=new df,ps=new xr,Jl=new V,ms=new V,gs=new V,_s=new V,Fa=new V,vs=new V,Ql=new V,xs=new V;class le extends Pe{constructor(t=new be,e=new Ye){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){const i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(r,t);const o=this.morphTargetInfluences;if(s&&o){vs.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const u=o[l],f=s[l];u!==0&&(Fa.fromBufferAttribute(f,t),a?vs.addScaledVector(Fa,u):vs.addScaledVector(Fa.sub(e),u))}e.add(vs)}return e}raycast(t,e){const i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),ps.copy(i.boundingSphere),ps.applyMatrix4(s),mi.copy(t.ray).recast(t.near),!(ps.containsPoint(mi.origin)===!1&&(mi.intersectSphere(ps,Jl)===null||mi.origin.distanceToSquared(Jl)>(t.far-t.near)**2))&&(Zl.copy(s).invert(),mi.copy(t.ray).applyMatrix4(Zl),!(i.boundingBox!==null&&mi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,mi)))}_computeIntersections(t,e,i){let r;const s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,u=s.attributes.uv1,f=s.attributes.normal,h=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=h.length;g<v;g++){const m=h[g],d=a[m.materialIndex],_=Math.max(m.start,p.start),A=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let E=_,M=A;E<M;E+=3){const S=o.getX(E),T=o.getX(E+1),C=o.getX(E+2);r=Ms(this,d,t,i,c,u,f,S,T,C),r&&(r.faceIndex=Math.floor(E/3),r.face.materialIndex=m.materialIndex,e.push(r))}}else{const g=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let m=g,d=v;m<d;m+=3){const _=o.getX(m),A=o.getX(m+1),E=o.getX(m+2);r=Ms(this,a,t,i,c,u,f,_,A,E),r&&(r.faceIndex=Math.floor(m/3),e.push(r))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=h.length;g<v;g++){const m=h[g],d=a[m.materialIndex],_=Math.max(m.start,p.start),A=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let E=_,M=A;E<M;E+=3){const S=E,T=E+1,C=E+2;r=Ms(this,d,t,i,c,u,f,S,T,C),r&&(r.faceIndex=Math.floor(E/3),r.face.materialIndex=m.materialIndex,e.push(r))}}else{const g=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let m=g,d=v;m<d;m+=3){const _=m,A=m+1,E=m+2;r=Ms(this,a,t,i,c,u,f,_,A,E),r&&(r.faceIndex=Math.floor(m/3),e.push(r))}}}}function yu(n,t,e,i,r,s,a,o){let l;if(t.side===De?l=i.intersectTriangle(a,s,r,!0,o):l=i.intersectTriangle(r,s,a,t.side===li,o),l===null)return null;xs.copy(o),xs.applyMatrix4(n.matrixWorld);const c=e.ray.origin.distanceTo(xs);return c<e.near||c>e.far?null:{distance:c,point:xs.clone(),object:n}}function Ms(n,t,e,i,r,s,a,o,l,c){n.getVertexPosition(o,ms),n.getVertexPosition(l,gs),n.getVertexPosition(c,_s);const u=yu(n,t,e,i,ms,gs,_s,Ql);if(u){const f=new V;cn.getBarycoord(Ql,ms,gs,_s,f),r&&(u.uv=cn.getInterpolatedAttribute(r,o,l,c,f,new ne)),s&&(u.uv1=cn.getInterpolatedAttribute(s,o,l,c,f,new ne)),a&&(u.normal=cn.getInterpolatedAttribute(a,o,l,c,f,new V),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const h={a:o,b:l,c,normal:new V,materialIndex:0};cn.getNormal(ms,gs,_s,h.normal),u.face=h,u.barycoord=f}return u}class Ui extends be{constructor(t=1,e=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const l=[],c=[],u=[],f=[];let h=0,p=0;g("z","y","x",-1,-1,i,e,t,a,s,0),g("z","y","x",1,-1,i,e,-t,a,s,1),g("x","z","y",1,1,t,i,e,r,a,2),g("x","z","y",1,-1,t,i,-e,r,a,3),g("x","y","z",1,-1,t,e,i,r,s,4),g("x","y","z",-1,-1,t,e,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new se(c,3)),this.setAttribute("normal",new se(u,3)),this.setAttribute("uv",new se(f,2));function g(v,m,d,_,A,E,M,S,T,C,x){const y=E/T,L=M/C,R=E/2,D=M/2,P=S/2,N=T+1,k=C+1;let X=0,H=0;const j=new V;for(let Q=0;Q<k;Q++){const rt=Q*L-D;for(let mt=0;mt<N;mt++){const Rt=mt*y-R;j[v]=Rt*_,j[m]=rt*A,j[d]=P,c.push(j.x,j.y,j.z),j[v]=0,j[m]=0,j[d]=S>0?1:-1,u.push(j.x,j.y,j.z),f.push(mt/T),f.push(1-Q/C),X+=1}}for(let Q=0;Q<C;Q++)for(let rt=0;rt<T;rt++){const mt=h+rt+N*Q,Rt=h+rt+N*(Q+1),Lt=h+(rt+1)+N*(Q+1),Bt=h+(rt+1)+N*Q;l.push(mt,Rt,Bt),l.push(Rt,Lt,Bt),H+=6}o.addGroup(p,H,x),p+=H,h+=X}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ui(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function gr(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const r=n[e][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=r.clone():Array.isArray(r)?t[e][i]=r.slice():t[e][i]=r}}return t}function ze(n){const t={};for(let e=0;e<n.length;e++){const i=gr(n[e]);for(const r in i)t[r]=i[r]}return t}function Eu(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function vf(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ee.workingColorSpace}const bu={clone:gr,merge:ze};var Tu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Au=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ci extends Mr{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Tu,this.fragmentShader=Au,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=gr(t.uniforms),this.uniformsGroups=Eu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?e.uniforms[r]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[r]={type:"m4",value:a.toArray()}:e.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class xf extends Pe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new he,this.projectionMatrix=new he,this.projectionMatrixInverse=new he,this.coordinateSystem=Tn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Kn=new V,tc=new ne,ec=new ne;class ln extends xf{constructor(t=50,e=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Xo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ks*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Xo*2*Math.atan(Math.tan(ks*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Kn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Kn.x,Kn.y).multiplyScalar(-t/Kn.z),Kn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Kn.x,Kn.y).multiplyScalar(-t/Kn.z)}getViewSize(t,e){return this.getViewBounds(t,tc,ec),e.subVectors(ec,tc)}setViewOffset(t,e,i,r,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ks*.5*this.fov)/this.zoom,i=2*e,r=this.aspect*i,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*r/l,e-=a.offsetY*i/c,r*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ji=-90,Zi=1;class wu extends Pe{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new ln(ji,Zi,t,e);r.layers=this.layers,this.add(r);const s=new ln(ji,Zi,t,e);s.layers=this.layers,this.add(s);const a=new ln(ji,Zi,t,e);a.layers=this.layers,this.add(a);const o=new ln(ji,Zi,t,e);o.layers=this.layers,this.add(o);const l=new ln(ji,Zi,t,e);l.layers=this.layers,this.add(l);const c=new ln(ji,Zi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,r,s,a,o,l]=e;for(const c of e)this.remove(c);if(t===Tn)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ks)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,l,c,u]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,r),t.render(e,s),t.setRenderTarget(i,1,r),t.render(e,a),t.setRenderTarget(i,2,r),t.render(e,o),t.setRenderTarget(i,3,r),t.render(e,l),t.setRenderTarget(i,4,r),t.render(e,c),i.texture.generateMipmaps=v,t.setRenderTarget(i,5,r),t.render(e,u),t.setRenderTarget(f,h,p),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Mf extends Fe{constructor(t=[],e=dr,i,r,s,a,o,l,c,u){super(t,e,i,r,s,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Ru extends Ii{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},r=[i,i,i,i,i,i];this.texture=new Mf(r),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new Ui(5,5,5),s=new ci({name:"CubemapFromEquirect",uniforms:gr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:De,blending:ri});s.uniforms.tEquirect.value=e;const a=new le(r,s),o=e.minFilter;return e.minFilter===Ai&&(e.minFilter=En),new wu(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,r=!0){const s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,r);t.setRenderTarget(s)}}class fn extends Pe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Cu={type:"move"};class Oa{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new fn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new fn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new fn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let r=null,s=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const v of t.hand.values()){const m=e.getJointPose(v,i),d=this._getHandJoint(c,v);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}const u=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],h=u.position.distanceTo(f.position),p=.02,g=.005;c.inputState.pinching&&h>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(r=e.getPose(t.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Cu)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new fn;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}class ul{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new jt(t),this.density=e}clone(){return new ul(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class nc extends Pe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new wn,this.environmentIntensity=1,this.environmentRotation=new wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Pu extends Fe{constructor(t=null,e=1,i=1,r,s,a,o,l,c=en,u=en,f,h){super(null,a,o,l,c,u,r,s,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ic extends nn{constructor(t,e,i,r=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ji=new he,rc=new he,Ss=[],sc=new Fi,Lu=new he,Cr=new le,Pr=new xr;class Du extends le{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ic(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<i;r++)this.setMatrixAt(r,Lu)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Fi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ji),sc.copy(t.boundingBox).applyMatrix4(Ji),this.boundingBox.union(sc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new xr),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ji),Pr.copy(t.boundingSphere).applyMatrix4(Ji),this.boundingSphere.union(Pr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,r=this.morphTexture.source.data.data,s=i.length+1,a=t*s+1;for(let o=0;o<i.length;o++)i[o]=r[a+o]}raycast(t,e){const i=this.matrixWorld,r=this.count;if(Cr.geometry=this.geometry,Cr.material=this.material,Cr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Pr.copy(this.boundingSphere),Pr.applyMatrix4(i),t.ray.intersectsSphere(Pr)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,Ji),rc.multiplyMatrices(i,Ji),Cr.matrixWorld=rc,Cr.raycast(t,Ss);for(let a=0,o=Ss.length;a<o;a++){const l=Ss[a];l.instanceId=s,l.object=this,e.push(l)}Ss.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new ic(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const i=e.morphTargetInfluences,r=i.length+1;this.morphTexture===null&&(this.morphTexture=new Pu(new Float32Array(r*this.count),r,this.count,ol,bn));const s=this.morphTexture.source.data.data;let a=0;for(let c=0;c<i.length;c++)a+=i[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=r*t;s[l]=o,s.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Ba=new V,Iu=new V,Uu=new Gt;class Mi{constructor(t=new V(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,r){return this.normal.set(t,e,i),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const r=Ba.subVectors(i,e).cross(Iu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(Ba),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:e.copy(t.start).addScaledVector(i,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Uu.getNormalMatrix(t),r=this.coplanarPoint(Ba).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const gi=new xr,Nu=new ne(.5,.5),ys=new V;class dl{constructor(t=new Mi,e=new Mi,i=new Mi,r=new Mi,s=new Mi,a=new Mi){this.planes=[t,e,i,r,s,a]}set(t,e,i,r,s,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Tn,i=!1){const r=this.planes,s=t.elements,a=s[0],o=s[1],l=s[2],c=s[3],u=s[4],f=s[5],h=s[6],p=s[7],g=s[8],v=s[9],m=s[10],d=s[11],_=s[12],A=s[13],E=s[14],M=s[15];if(r[0].setComponents(c-a,p-u,d-g,M-_).normalize(),r[1].setComponents(c+a,p+u,d+g,M+_).normalize(),r[2].setComponents(c+o,p+f,d+v,M+A).normalize(),r[3].setComponents(c-o,p-f,d-v,M-A).normalize(),i)r[4].setComponents(l,h,m,E).normalize(),r[5].setComponents(c-l,p-h,d-m,M-E).normalize();else if(r[4].setComponents(c-l,p-h,d-m,M-E).normalize(),e===Tn)r[5].setComponents(c+l,p+h,d+m,M+E).normalize();else if(e===Ks)r[5].setComponents(l,h,m,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),gi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),gi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(gi)}intersectsSprite(t){gi.center.set(0,0,0);const e=Nu.distanceTo(t.center);return gi.radius=.7071067811865476+e,gi.applyMatrix4(t.matrixWorld),this.intersectsSphere(gi)}intersectsSphere(t){const e=this.planes,i=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const r=e[i];if(ys.x=r.normal.x>0?t.max.x:t.min.x,ys.y=r.normal.y>0?t.max.y:t.min.y,ys.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(ys)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class _r extends Mr{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new jt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Zs=new V,Js=new V,ac=new he,Lr=new df,Es=new xr,za=new V,oc=new V;class Sf extends Pe{constructor(t=new be,e=new _r){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let r=1,s=e.count;r<s;r++)Zs.fromBufferAttribute(e,r-1),Js.fromBufferAttribute(e,r),i[r]=i[r-1],i[r]+=Zs.distanceTo(Js);t.setAttribute("lineDistance",new se(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,r=this.matrixWorld,s=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Es.copy(i.boundingSphere),Es.applyMatrix4(r),Es.radius+=s,t.ray.intersectsSphere(Es)===!1)return;ac.copy(r).invert(),Lr.copy(t.ray).applyMatrix4(ac);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,u=i.index,h=i.attributes.position;if(u!==null){const p=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let v=p,m=g-1;v<m;v+=c){const d=u.getX(v),_=u.getX(v+1),A=bs(this,t,Lr,l,d,_,v);A&&e.push(A)}if(this.isLineLoop){const v=u.getX(g-1),m=u.getX(p),d=bs(this,t,Lr,l,v,m,g-1);d&&e.push(d)}}else{const p=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let v=p,m=g-1;v<m;v+=c){const d=bs(this,t,Lr,l,v,v+1,v);d&&e.push(d)}if(this.isLineLoop){const v=bs(this,t,Lr,l,g-1,p,g-1);v&&e.push(v)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function bs(n,t,e,i,r,s,a){const o=n.geometry.attributes.position;if(Zs.fromBufferAttribute(o,r),Js.fromBufferAttribute(o,s),e.distanceSqToSegment(Zs,Js,za,oc)>i)return;za.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(za);if(!(c<t.near||c>t.far))return{distance:c,point:oc.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}const lc=new V,cc=new V;class Qs extends Sf{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let r=0,s=e.count;r<s;r+=2)lc.fromBufferAttribute(e,r),cc.fromBufferAttribute(e,r+1),i[r]=r===0?0:i[r-1],i[r+1]=i[r]+lc.distanceTo(cc);t.setAttribute("lineDistance",new se(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class yf extends Fe{constructor(t,e,i,r,s,a,o,l,c){super(t,e,i,r,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ef extends Fe{constructor(t,e,i=Di,r,s,a,o=en,l=en,c,u=Xr,f=1){if(u!==Xr&&u!==qr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const h={width:t,height:e,depth:f};super(h,r,s,a,o,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new hl(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class bf extends Fe{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class pl extends be{constructor(t=1,e=1,i=1,r=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:r,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};const c=this;r=Math.floor(r),s=Math.floor(s);const u=[],f=[],h=[],p=[];let g=0;const v=[],m=i/2;let d=0;_(),a===!1&&(t>0&&A(!0),e>0&&A(!1)),this.setIndex(u),this.setAttribute("position",new se(f,3)),this.setAttribute("normal",new se(h,3)),this.setAttribute("uv",new se(p,2));function _(){const E=new V,M=new V;let S=0;const T=(e-t)/i;for(let C=0;C<=s;C++){const x=[],y=C/s,L=y*(e-t)+t;for(let R=0;R<=r;R++){const D=R/r,P=D*l+o,N=Math.sin(P),k=Math.cos(P);M.x=L*N,M.y=-y*i+m,M.z=L*k,f.push(M.x,M.y,M.z),E.set(N,T,k).normalize(),h.push(E.x,E.y,E.z),p.push(D,1-y),x.push(g++)}v.push(x)}for(let C=0;C<r;C++)for(let x=0;x<s;x++){const y=v[x][C],L=v[x+1][C],R=v[x+1][C+1],D=v[x][C+1];(t>0||x!==0)&&(u.push(y,L,D),S+=3),(e>0||x!==s-1)&&(u.push(L,R,D),S+=3)}c.addGroup(d,S,0),d+=S}function A(E){const M=g,S=new ne,T=new V;let C=0;const x=E===!0?t:e,y=E===!0?1:-1;for(let R=1;R<=r;R++)f.push(0,m*y,0),h.push(0,y,0),p.push(.5,.5),g++;const L=g;for(let R=0;R<=r;R++){const P=R/r*l+o,N=Math.cos(P),k=Math.sin(P);T.x=x*k,T.y=m*y,T.z=x*N,f.push(T.x,T.y,T.z),h.push(0,y,0),S.x=N*.5+.5,S.y=k*.5*y+.5,p.push(S.x,S.y),g++}for(let R=0;R<r;R++){const D=M+R,P=L+R;E===!0?u.push(P,P+1,D):u.push(P+1,P,D),C+=3}c.addGroup(d,C,E===!0?1:2),d+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new pl(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}const Ts=new V,As=new V,ka=new V,ws=new cn;class Fu extends be{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const r=Math.pow(10,4),s=Math.cos(ks*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],u=["a","b","c"],f=new Array(3),h={},p=[];for(let g=0;g<l;g+=3){a?(c[0]=a.getX(g),c[1]=a.getX(g+1),c[2]=a.getX(g+2)):(c[0]=g,c[1]=g+1,c[2]=g+2);const{a:v,b:m,c:d}=ws;if(v.fromBufferAttribute(o,c[0]),m.fromBufferAttribute(o,c[1]),d.fromBufferAttribute(o,c[2]),ws.getNormal(ka),f[0]=`${Math.round(v.x*r)},${Math.round(v.y*r)},${Math.round(v.z*r)}`,f[1]=`${Math.round(m.x*r)},${Math.round(m.y*r)},${Math.round(m.z*r)}`,f[2]=`${Math.round(d.x*r)},${Math.round(d.y*r)},${Math.round(d.z*r)}`,!(f[0]===f[1]||f[1]===f[2]||f[2]===f[0]))for(let _=0;_<3;_++){const A=(_+1)%3,E=f[_],M=f[A],S=ws[u[_]],T=ws[u[A]],C=`${E}_${M}`,x=`${M}_${E}`;x in h&&h[x]?(ka.dot(h[x].normal)<=s&&(p.push(S.x,S.y,S.z),p.push(T.x,T.y,T.z)),h[x]=null):C in h||(h[C]={index0:c[_],index1:c[A],normal:ka.clone()})}}for(const g in h)if(h[g]){const{index0:v,index1:m}=h[g];Ts.fromBufferAttribute(o,v),As.fromBufferAttribute(o,m),p.push(Ts.x,Ts.y,Ts.z),p.push(As.x,As.y,As.z)}this.setAttribute("position",new se(p,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class Rn extends be{constructor(t=1,e=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:r};const s=t/2,a=e/2,o=Math.floor(i),l=Math.floor(r),c=o+1,u=l+1,f=t/o,h=e/l,p=[],g=[],v=[],m=[];for(let d=0;d<u;d++){const _=d*h-a;for(let A=0;A<c;A++){const E=A*f-s;g.push(E,-_,0),v.push(0,0,1),m.push(A/o),m.push(1-d/l)}}for(let d=0;d<l;d++)for(let _=0;_<o;_++){const A=_+c*d,E=_+c*(d+1),M=_+1+c*(d+1),S=_+1+c*d;p.push(A,E,S),p.push(E,M,S)}this.setIndex(p),this.setAttribute("position",new se(g,3)),this.setAttribute("normal",new se(v,3)),this.setAttribute("uv",new se(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Rn(t.width,t.height,t.widthSegments,t.heightSegments)}}class aa extends be{constructor(t=1,e=32,i=16,r=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:r,phiLength:s,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const l=Math.min(a+o,Math.PI);let c=0;const u=[],f=new V,h=new V,p=[],g=[],v=[],m=[];for(let d=0;d<=i;d++){const _=[],A=d/i;let E=0;d===0&&a===0?E=.5/e:d===i&&l===Math.PI&&(E=-.5/e);for(let M=0;M<=e;M++){const S=M/e;f.x=-t*Math.cos(r+S*s)*Math.sin(a+A*o),f.y=t*Math.cos(a+A*o),f.z=t*Math.sin(r+S*s)*Math.sin(a+A*o),g.push(f.x,f.y,f.z),h.copy(f).normalize(),v.push(h.x,h.y,h.z),m.push(S+E,1-A),_.push(c++)}u.push(_)}for(let d=0;d<i;d++)for(let _=0;_<e;_++){const A=u[d][_+1],E=u[d][_],M=u[d+1][_],S=u[d+1][_+1];(d!==0||a>0)&&p.push(A,E,S),(d!==i-1||l<Math.PI)&&p.push(E,M,S)}this.setIndex(p),this.setAttribute("position",new se(g,3)),this.setAttribute("normal",new se(v,3)),this.setAttribute("uv",new se(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new aa(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class ta extends be{constructor(t=1,e=.4,i=12,r=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:r,arc:s},i=Math.floor(i),r=Math.floor(r);const a=[],o=[],l=[],c=[],u=new V,f=new V,h=new V;for(let p=0;p<=i;p++)for(let g=0;g<=r;g++){const v=g/r*s,m=p/i*Math.PI*2;f.x=(t+e*Math.cos(m))*Math.cos(v),f.y=(t+e*Math.cos(m))*Math.sin(v),f.z=e*Math.sin(m),o.push(f.x,f.y,f.z),u.x=t*Math.cos(v),u.y=t*Math.sin(v),h.subVectors(f,u).normalize(),l.push(h.x,h.y,h.z),c.push(g/r),c.push(p/i)}for(let p=1;p<=i;p++)for(let g=1;g<=r;g++){const v=(r+1)*p+g-1,m=(r+1)*(p-1)+g-1,d=(r+1)*(p-1)+g,_=(r+1)*p+g;a.push(v,m,_),a.push(m,d,_)}this.setIndex(a),this.setAttribute("position",new se(o,3)),this.setAttribute("normal",new se(l,3)),this.setAttribute("uv",new se(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ta(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Ou extends Mr{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new jt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new jt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=cf,this.normalScale=new ne(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=il,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Bu extends Mr{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=qh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class zu extends Mr{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Tf extends Pe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new jt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class ku extends Tf{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Pe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new jt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Ha=new he,fc=new V,hc=new V;class Hu{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ne(512,512),this.mapType=An,this.map=null,this.mapPass=null,this.matrix=new he,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new dl,this._frameExtents=new ne(1,1),this._viewportCount=1,this._viewports=[new ve(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;fc.setFromMatrixPosition(t.matrixWorld),e.position.copy(fc),hc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(hc),e.updateMatrixWorld(),Ha.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ha,e.coordinateSystem,e.reversedDepth),e.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Ha)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Af extends xf{constructor(t=-1,e=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=i-t,a=i+t,o=r+e,l=r-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Vu extends Hu{constructor(){super(new Af(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Gu extends Tf{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Pe.DEFAULT_UP),this.updateMatrix(),this.target=new Pe,this.shadow=new Vu}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Wu extends ln{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}function uc(n,t,e,i){const r=Xu(i);switch(e){case af:return n*t;case ol:return n*t/r.components*r.byteLength;case ll:return n*t/r.components*r.byteLength;case lf:return n*t*2/r.components*r.byteLength;case cl:return n*t*2/r.components*r.byteLength;case of:return n*t*3/r.components*r.byteLength;case gn:return n*t*4/r.components*r.byteLength;case fl:return n*t*4/r.components*r.byteLength;case Fs:case Os:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Bs:case zs:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case vo:case Mo:return Math.max(n,16)*Math.max(t,8)/4;case _o:case xo:return Math.max(n,8)*Math.max(t,8)/2;case So:case yo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Eo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case bo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case To:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Ao:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case wo:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Ro:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Co:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Po:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Lo:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Do:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Io:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Uo:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case No:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case Fo:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Oo:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Bo:case zo:case ko:return Math.ceil(n/4)*Math.ceil(t/4)*16;case Ho:case Vo:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Go:case Wo:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Xu(n){switch(n){case An:case ef:return{byteLength:1,components:1};case Gr:case nf:case jr:return{byteLength:2,components:1};case sl:case al:return{byteLength:2,components:4};case Di:case rl:case bn:return{byteLength:4,components:1};case rf:case sf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:nl}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=nl);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function wf(){let n=null,t=!1,e=null,i=null;function r(s,a){e(s,a),i=n.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(r),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){n=s}}}function qu(n){const t=new WeakMap;function e(o,l){const c=o.array,u=o.usage,f=c.byteLength,h=n.createBuffer();n.bindBuffer(l,h),n.bufferData(l,c,u),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function i(o,l,c){const u=l.array,f=l.updateRanges;if(n.bindBuffer(c,o),f.length===0)n.bufferSubData(c,0,u);else{f.sort((p,g)=>p.start-g.start);let h=0;for(let p=1;p<f.length;p++){const g=f[h],v=f[p];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++h,f[h]=v)}f.length=h+1;for(let p=0,g=f.length;p<g;p++){const v=f[p];n.bufferSubData(c,v.start*u.BYTES_PER_ELEMENT,u,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(n.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:r,remove:s,update:a}}var Yu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,$u=`#ifdef USE_ALPHAHASH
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
#endif`,Ku=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ju=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Zu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ju=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Qu=`#ifdef USE_AOMAP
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
#endif`,td=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ed=`#ifdef USE_BATCHING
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
#endif`,nd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,id=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,rd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,sd=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ad=`#ifdef USE_IRIDESCENCE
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
#endif`,od=`#ifdef USE_BUMPMAP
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
#endif`,ld=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,cd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,fd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,hd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ud=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,dd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,pd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,md=`#if defined( USE_COLOR_ALPHA )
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
#endif`,gd=`#define PI 3.141592653589793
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
} // validated`,_d=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,vd=`vec3 transformedNormal = objectNormal;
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
#endif`,xd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Md=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Sd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,yd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ed="gl_FragColor = linearToOutputTexel( gl_FragColor );",bd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Td=`#ifdef USE_ENVMAP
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
#endif`,Ad=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,wd=`#ifdef USE_ENVMAP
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
#endif`,Rd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Cd=`#ifdef USE_ENVMAP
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
#endif`,Pd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ld=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Dd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Id=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ud=`#ifdef USE_GRADIENTMAP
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
}`,Nd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Fd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Od=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Bd=`uniform bool receiveShadow;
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
#endif`,zd=`#ifdef USE_ENVMAP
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
#endif`,kd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Hd=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Vd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Gd=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Wd=`PhysicalMaterial material;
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
#endif`,Xd=`struct PhysicalMaterial {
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
}`,qd=`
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
#endif`,Yd=`#if defined( RE_IndirectDiffuse )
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
#endif`,$d=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Kd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,jd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Zd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Qd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ep=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,np=`#if defined( USE_POINTS_UV )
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
#endif`,ip=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,rp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,sp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ap=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,op=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lp=`#ifdef USE_MORPHTARGETS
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
#endif`,cp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,hp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,up=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,dp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,mp=`#ifdef USE_NORMALMAP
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
#endif`,gp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_p=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,vp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Mp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Sp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,yp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ep=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,bp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Tp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ap=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Rp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Cp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Pp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Lp=`float getShadowMask() {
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
}`,Dp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ip=`#ifdef USE_SKINNING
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
#endif`,Up=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Np=`#ifdef USE_SKINNING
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
#endif`,Fp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Op=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Bp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,zp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,kp=`#ifdef USE_TRANSMISSION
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
#endif`,Hp=`#ifdef USE_TRANSMISSION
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
#endif`,Vp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Gp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Wp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Xp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const qp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Yp=`uniform sampler2D t2D;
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
}`,$p=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Kp=`#ifdef ENVMAP_TYPE_CUBE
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
}`,jp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Zp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jp=`#include <common>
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
}`,Qp=`#if DEPTH_PACKING == 3200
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
}`,t0=`#define DISTANCE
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
}`,e0=`#define DISTANCE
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
}`,n0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,i0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,r0=`uniform float scale;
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
}`,s0=`uniform vec3 diffuse;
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
}`,a0=`#include <common>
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
}`,o0=`uniform vec3 diffuse;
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
}`,l0=`#define LAMBERT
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
}`,c0=`#define LAMBERT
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
}`,f0=`#define MATCAP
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
}`,h0=`#define MATCAP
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
}`,u0=`#define NORMAL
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
}`,d0=`#define NORMAL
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
}`,p0=`#define PHONG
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
}`,m0=`#define PHONG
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
}`,g0=`#define STANDARD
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
}`,_0=`#define STANDARD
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
}`,v0=`#define TOON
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
}`,x0=`#define TOON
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
}`,M0=`uniform float size;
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
}`,S0=`uniform vec3 diffuse;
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
}`,y0=`#include <common>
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
}`,E0=`uniform vec3 color;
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
}`,b0=`uniform float rotation;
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
}`,T0=`uniform vec3 diffuse;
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
}`,Xt={alphahash_fragment:Yu,alphahash_pars_fragment:$u,alphamap_fragment:Ku,alphamap_pars_fragment:ju,alphatest_fragment:Zu,alphatest_pars_fragment:Ju,aomap_fragment:Qu,aomap_pars_fragment:td,batching_pars_vertex:ed,batching_vertex:nd,begin_vertex:id,beginnormal_vertex:rd,bsdfs:sd,iridescence_fragment:ad,bumpmap_pars_fragment:od,clipping_planes_fragment:ld,clipping_planes_pars_fragment:cd,clipping_planes_pars_vertex:fd,clipping_planes_vertex:hd,color_fragment:ud,color_pars_fragment:dd,color_pars_vertex:pd,color_vertex:md,common:gd,cube_uv_reflection_fragment:_d,defaultnormal_vertex:vd,displacementmap_pars_vertex:xd,displacementmap_vertex:Md,emissivemap_fragment:Sd,emissivemap_pars_fragment:yd,colorspace_fragment:Ed,colorspace_pars_fragment:bd,envmap_fragment:Td,envmap_common_pars_fragment:Ad,envmap_pars_fragment:wd,envmap_pars_vertex:Rd,envmap_physical_pars_fragment:zd,envmap_vertex:Cd,fog_vertex:Pd,fog_pars_vertex:Ld,fog_fragment:Dd,fog_pars_fragment:Id,gradientmap_pars_fragment:Ud,lightmap_pars_fragment:Nd,lights_lambert_fragment:Fd,lights_lambert_pars_fragment:Od,lights_pars_begin:Bd,lights_toon_fragment:kd,lights_toon_pars_fragment:Hd,lights_phong_fragment:Vd,lights_phong_pars_fragment:Gd,lights_physical_fragment:Wd,lights_physical_pars_fragment:Xd,lights_fragment_begin:qd,lights_fragment_maps:Yd,lights_fragment_end:$d,logdepthbuf_fragment:Kd,logdepthbuf_pars_fragment:jd,logdepthbuf_pars_vertex:Zd,logdepthbuf_vertex:Jd,map_fragment:Qd,map_pars_fragment:tp,map_particle_fragment:ep,map_particle_pars_fragment:np,metalnessmap_fragment:ip,metalnessmap_pars_fragment:rp,morphinstance_vertex:sp,morphcolor_vertex:ap,morphnormal_vertex:op,morphtarget_pars_vertex:lp,morphtarget_vertex:cp,normal_fragment_begin:fp,normal_fragment_maps:hp,normal_pars_fragment:up,normal_pars_vertex:dp,normal_vertex:pp,normalmap_pars_fragment:mp,clearcoat_normal_fragment_begin:gp,clearcoat_normal_fragment_maps:_p,clearcoat_pars_fragment:vp,iridescence_pars_fragment:xp,opaque_fragment:Mp,packing:Sp,premultiplied_alpha_fragment:yp,project_vertex:Ep,dithering_fragment:bp,dithering_pars_fragment:Tp,roughnessmap_fragment:Ap,roughnessmap_pars_fragment:wp,shadowmap_pars_fragment:Rp,shadowmap_pars_vertex:Cp,shadowmap_vertex:Pp,shadowmask_pars_fragment:Lp,skinbase_vertex:Dp,skinning_pars_vertex:Ip,skinning_vertex:Up,skinnormal_vertex:Np,specularmap_fragment:Fp,specularmap_pars_fragment:Op,tonemapping_fragment:Bp,tonemapping_pars_fragment:zp,transmission_fragment:kp,transmission_pars_fragment:Hp,uv_pars_fragment:Vp,uv_pars_vertex:Gp,uv_vertex:Wp,worldpos_vertex:Xp,background_vert:qp,background_frag:Yp,backgroundCube_vert:$p,backgroundCube_frag:Kp,cube_vert:jp,cube_frag:Zp,depth_vert:Jp,depth_frag:Qp,distanceRGBA_vert:t0,distanceRGBA_frag:e0,equirect_vert:n0,equirect_frag:i0,linedashed_vert:r0,linedashed_frag:s0,meshbasic_vert:a0,meshbasic_frag:o0,meshlambert_vert:l0,meshlambert_frag:c0,meshmatcap_vert:f0,meshmatcap_frag:h0,meshnormal_vert:u0,meshnormal_frag:d0,meshphong_vert:p0,meshphong_frag:m0,meshphysical_vert:g0,meshphysical_frag:_0,meshtoon_vert:v0,meshtoon_frag:x0,points_vert:M0,points_frag:S0,shadow_vert:y0,shadow_frag:E0,sprite_vert:b0,sprite_frag:T0},ft={common:{diffuse:{value:new jt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new ne(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new jt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new jt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new jt(16777215)},opacity:{value:1},center:{value:new ne(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},yn={basic:{uniforms:ze([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.fog]),vertexShader:Xt.meshbasic_vert,fragmentShader:Xt.meshbasic_frag},lambert:{uniforms:ze([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new jt(0)}}]),vertexShader:Xt.meshlambert_vert,fragmentShader:Xt.meshlambert_frag},phong:{uniforms:ze([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new jt(0)},specular:{value:new jt(1118481)},shininess:{value:30}}]),vertexShader:Xt.meshphong_vert,fragmentShader:Xt.meshphong_frag},standard:{uniforms:ze([ft.common,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.roughnessmap,ft.metalnessmap,ft.fog,ft.lights,{emissive:{value:new jt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag},toon:{uniforms:ze([ft.common,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.gradientmap,ft.fog,ft.lights,{emissive:{value:new jt(0)}}]),vertexShader:Xt.meshtoon_vert,fragmentShader:Xt.meshtoon_frag},matcap:{uniforms:ze([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,{matcap:{value:null}}]),vertexShader:Xt.meshmatcap_vert,fragmentShader:Xt.meshmatcap_frag},points:{uniforms:ze([ft.points,ft.fog]),vertexShader:Xt.points_vert,fragmentShader:Xt.points_frag},dashed:{uniforms:ze([ft.common,ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xt.linedashed_vert,fragmentShader:Xt.linedashed_frag},depth:{uniforms:ze([ft.common,ft.displacementmap]),vertexShader:Xt.depth_vert,fragmentShader:Xt.depth_frag},normal:{uniforms:ze([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,{opacity:{value:1}}]),vertexShader:Xt.meshnormal_vert,fragmentShader:Xt.meshnormal_frag},sprite:{uniforms:ze([ft.sprite,ft.fog]),vertexShader:Xt.sprite_vert,fragmentShader:Xt.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xt.background_vert,fragmentShader:Xt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Xt.backgroundCube_vert,fragmentShader:Xt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xt.cube_vert,fragmentShader:Xt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xt.equirect_vert,fragmentShader:Xt.equirect_frag},distanceRGBA:{uniforms:ze([ft.common,ft.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xt.distanceRGBA_vert,fragmentShader:Xt.distanceRGBA_frag},shadow:{uniforms:ze([ft.lights,ft.fog,{color:{value:new jt(0)},opacity:{value:1}}]),vertexShader:Xt.shadow_vert,fragmentShader:Xt.shadow_frag}};yn.physical={uniforms:ze([yn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new ne(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new jt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new ne},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new jt(0)},specularColor:{value:new jt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new ne},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag};const Rs={r:0,b:0,g:0},_i=new wn,A0=new he;function w0(n,t,e,i,r,s,a){const o=new jt(0);let l=s===!0?0:1,c,u,f=null,h=0,p=null;function g(A){let E=A.isScene===!0?A.background:null;return E&&E.isTexture&&(E=(A.backgroundBlurriness>0?e:t).get(E)),E}function v(A){let E=!1;const M=g(A);M===null?d(o,l):M&&M.isColor&&(d(M,1),E=!0);const S=n.xr.getEnvironmentBlendMode();S==="additive"?i.buffers.color.setClear(0,0,0,1,a):S==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||E)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(A,E){const M=g(E);M&&(M.isCubeTexture||M.mapping===sa)?(u===void 0&&(u=new le(new Ui(1,1,1),new ci({name:"BackgroundCubeMaterial",uniforms:gr(yn.backgroundCube.uniforms),vertexShader:yn.backgroundCube.vertexShader,fragmentShader:yn.backgroundCube.fragmentShader,side:De,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(S,T,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(u)),_i.copy(E.backgroundRotation),_i.x*=-1,_i.y*=-1,_i.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(_i.y*=-1,_i.z*=-1),u.material.uniforms.envMap.value=M,u.material.uniforms.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(A0.makeRotationFromEuler(_i)),u.material.toneMapped=ee.getTransfer(M.colorSpace)!==oe,(f!==M||h!==M.version||p!==n.toneMapping)&&(u.material.needsUpdate=!0,f=M,h=M.version,p=n.toneMapping),u.layers.enableAll(),A.unshift(u,u.geometry,u.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new le(new Rn(2,2),new ci({name:"BackgroundMaterial",uniforms:gr(yn.background.uniforms),vertexShader:yn.background.vertexShader,fragmentShader:yn.background.fragmentShader,side:li,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.toneMapped=ee.getTransfer(M.colorSpace)!==oe,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(f!==M||h!==M.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,f=M,h=M.version,p=n.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null))}function d(A,E){A.getRGB(Rs,vf(n)),i.buffers.color.setClear(Rs.r,Rs.g,Rs.b,E,a)}function _(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(A,E=1){o.set(A),l=E,d(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(A){l=A,d(o,l)},render:v,addToRenderList:m,dispose:_}}function R0(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=h(null);let s=r,a=!1;function o(y,L,R,D,P){let N=!1;const k=f(D,R,L);s!==k&&(s=k,c(s.object)),N=p(y,D,R,P),N&&g(y,D,R,P),P!==null&&t.update(P,n.ELEMENT_ARRAY_BUFFER),(N||a)&&(a=!1,E(y,L,R,D),P!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(P).buffer))}function l(){return n.createVertexArray()}function c(y){return n.bindVertexArray(y)}function u(y){return n.deleteVertexArray(y)}function f(y,L,R){const D=R.wireframe===!0;let P=i[y.id];P===void 0&&(P={},i[y.id]=P);let N=P[L.id];N===void 0&&(N={},P[L.id]=N);let k=N[D];return k===void 0&&(k=h(l()),N[D]=k),k}function h(y){const L=[],R=[],D=[];for(let P=0;P<e;P++)L[P]=0,R[P]=0,D[P]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:R,attributeDivisors:D,object:y,attributes:{},index:null}}function p(y,L,R,D){const P=s.attributes,N=L.attributes;let k=0;const X=R.getAttributes();for(const H in X)if(X[H].location>=0){const Q=P[H];let rt=N[H];if(rt===void 0&&(H==="instanceMatrix"&&y.instanceMatrix&&(rt=y.instanceMatrix),H==="instanceColor"&&y.instanceColor&&(rt=y.instanceColor)),Q===void 0||Q.attribute!==rt||rt&&Q.data!==rt.data)return!0;k++}return s.attributesNum!==k||s.index!==D}function g(y,L,R,D){const P={},N=L.attributes;let k=0;const X=R.getAttributes();for(const H in X)if(X[H].location>=0){let Q=N[H];Q===void 0&&(H==="instanceMatrix"&&y.instanceMatrix&&(Q=y.instanceMatrix),H==="instanceColor"&&y.instanceColor&&(Q=y.instanceColor));const rt={};rt.attribute=Q,Q&&Q.data&&(rt.data=Q.data),P[H]=rt,k++}s.attributes=P,s.attributesNum=k,s.index=D}function v(){const y=s.newAttributes;for(let L=0,R=y.length;L<R;L++)y[L]=0}function m(y){d(y,0)}function d(y,L){const R=s.newAttributes,D=s.enabledAttributes,P=s.attributeDivisors;R[y]=1,D[y]===0&&(n.enableVertexAttribArray(y),D[y]=1),P[y]!==L&&(n.vertexAttribDivisor(y,L),P[y]=L)}function _(){const y=s.newAttributes,L=s.enabledAttributes;for(let R=0,D=L.length;R<D;R++)L[R]!==y[R]&&(n.disableVertexAttribArray(R),L[R]=0)}function A(y,L,R,D,P,N,k){k===!0?n.vertexAttribIPointer(y,L,R,P,N):n.vertexAttribPointer(y,L,R,D,P,N)}function E(y,L,R,D){v();const P=D.attributes,N=R.getAttributes(),k=L.defaultAttributeValues;for(const X in N){const H=N[X];if(H.location>=0){let j=P[X];if(j===void 0&&(X==="instanceMatrix"&&y.instanceMatrix&&(j=y.instanceMatrix),X==="instanceColor"&&y.instanceColor&&(j=y.instanceColor)),j!==void 0){const Q=j.normalized,rt=j.itemSize,mt=t.get(j);if(mt===void 0)continue;const Rt=mt.buffer,Lt=mt.type,Bt=mt.bytesPerElement,F=Lt===n.INT||Lt===n.UNSIGNED_INT||j.gpuType===rl;if(j.isInterleavedBufferAttribute){const G=j.data,K=G.stride,et=j.offset;if(G.isInstancedInterleavedBuffer){for(let J=0;J<H.locationSize;J++)d(H.location+J,G.meshPerAttribute);y.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let J=0;J<H.locationSize;J++)m(H.location+J);n.bindBuffer(n.ARRAY_BUFFER,Rt);for(let J=0;J<H.locationSize;J++)A(H.location+J,rt/H.locationSize,Lt,Q,K*Bt,(et+rt/H.locationSize*J)*Bt,F)}else{if(j.isInstancedBufferAttribute){for(let G=0;G<H.locationSize;G++)d(H.location+G,j.meshPerAttribute);y.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let G=0;G<H.locationSize;G++)m(H.location+G);n.bindBuffer(n.ARRAY_BUFFER,Rt);for(let G=0;G<H.locationSize;G++)A(H.location+G,rt/H.locationSize,Lt,Q,rt*Bt,rt/H.locationSize*G*Bt,F)}}else if(k!==void 0){const Q=k[X];if(Q!==void 0)switch(Q.length){case 2:n.vertexAttrib2fv(H.location,Q);break;case 3:n.vertexAttrib3fv(H.location,Q);break;case 4:n.vertexAttrib4fv(H.location,Q);break;default:n.vertexAttrib1fv(H.location,Q)}}}}_()}function M(){C();for(const y in i){const L=i[y];for(const R in L){const D=L[R];for(const P in D)u(D[P].object),delete D[P];delete L[R]}delete i[y]}}function S(y){if(i[y.id]===void 0)return;const L=i[y.id];for(const R in L){const D=L[R];for(const P in D)u(D[P].object),delete D[P];delete L[R]}delete i[y.id]}function T(y){for(const L in i){const R=i[L];if(R[y.id]===void 0)continue;const D=R[y.id];for(const P in D)u(D[P].object),delete D[P];delete R[y.id]}}function C(){x(),a=!0,s!==r&&(s=r,c(s.object))}function x(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:C,resetDefaultState:x,dispose:M,releaseStatesOfGeometry:S,releaseStatesOfProgram:T,initAttributes:v,enableAttribute:m,disableUnusedAttributes:_}}function C0(n,t,e){let i;function r(c){i=c}function s(c,u){n.drawArrays(i,c,u),e.update(u,i,1)}function a(c,u,f){f!==0&&(n.drawArraysInstanced(i,c,u,f),e.update(u,i,f))}function o(c,u,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,u,0,f);let p=0;for(let g=0;g<f;g++)p+=u[g];e.update(p,i,1)}function l(c,u,f,h){if(f===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)a(c[g],u[g],h[g]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,u,0,h,0,f);let g=0;for(let v=0;v<f;v++)g+=u[v]*h[v];e.update(g,i,1)}}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function P0(n,t,e,i){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");r=n.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(T){return!(T!==gn&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(T){const C=T===jr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==An&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==bn&&!C)}function l(T){if(T==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const f=e.logarithmicDepthBuffer===!0,h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),d=n.getParameter(n.MAX_VERTEX_ATTRIBS),_=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),A=n.getParameter(n.MAX_VARYING_VECTORS),E=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),M=g>0,S=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:h,maxTextures:p,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:d,maxVertexUniforms:_,maxVaryings:A,maxFragmentUniforms:E,vertexTextures:M,maxSamples:S}}function L0(n){const t=this;let e=null,i=0,r=!1,s=!1;const a=new Mi,o=new Gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){const p=f.length!==0||h||i!==0||r;return r=h,i=f.length,p},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(f,h){e=u(f,h,0)},this.setState=function(f,h,p){const g=f.clippingPlanes,v=f.clipIntersection,m=f.clipShadows,d=n.get(f);if(!r||g===null||g.length===0||s&&!m)s?u(null):c();else{const _=s?0:i,A=_*4;let E=d.clippingState||null;l.value=E,E=u(g,h,A,p);for(let M=0;M!==A;++M)E[M]=e[M];d.clippingState=E,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(f,h,p,g){const v=f!==null?f.length:0;let m=null;if(v!==0){if(m=l.value,g!==!0||m===null){const d=p+v*4,_=h.matrixWorldInverse;o.getNormalMatrix(_),(m===null||m.length<d)&&(m=new Float32Array(d));for(let A=0,E=p;A!==v;++A,E+=4)a.copy(f[A]).applyMatrix4(_,o),a.normal.toArray(m,E),m[E+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function D0(n){let t=new WeakMap;function e(a,o){return o===po?a.mapping=dr:o===mo&&(a.mapping=pr),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===po||o===mo)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Ru(l.height);return c.fromEquirectangularTexture(n,a),t.set(a,c),a.addEventListener("dispose",r),e(c.texture,a.mapping)}else return null}}return a}function r(a){const o=a.target;o.removeEventListener("dispose",r);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function s(){t=new WeakMap}return{get:i,dispose:s}}const ir=4,dc=[.125,.215,.35,.446,.526,.582],bi=20,Va=new Af,pc=new jt;let Ga=null,Wa=0,Xa=0,qa=!1;const Si=(1+Math.sqrt(5))/2,Qi=1/Si,mc=[new V(-Si,Qi,0),new V(Si,Qi,0),new V(-Qi,0,Si),new V(Qi,0,Si),new V(0,Si,-Qi),new V(0,Si,Qi),new V(-1,1,-1),new V(1,1,-1),new V(-1,1,1),new V(1,1,1)],I0=new V;class gc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,r=100,s={}){const{size:a=256,position:o=I0}=s;Ga=this._renderer.getRenderTarget(),Wa=this._renderer.getActiveCubeFace(),Xa=this._renderer.getActiveMipmapLevel(),qa=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,r,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=vc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Ga,Wa,Xa),this._renderer.xr.enabled=qa,t.scissorTest=!1,Cs(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===dr||t.mapping===pr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Ga=this._renderer.getRenderTarget(),Wa=this._renderer.getActiveCubeFace(),Xa=this._renderer.getActiveMipmapLevel(),qa=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:En,minFilter:En,generateMipmaps:!1,type:jr,format:gn,colorSpace:mr,depthBuffer:!1},r=_c(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=_c(t,e,i);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=U0(s)),this._blurMaterial=N0(s,t,e)}return r}_compileMaterial(t){const e=new le(this._lodPlanes[0],t);this._renderer.compile(e,Va)}_sceneToCubeUV(t,e,i,r,s){const l=new ln(90,1,e,i),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],f=this._renderer,h=f.autoClear,p=f.toneMapping;f.getClearColor(pc),f.toneMapping=si,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(r),f.clearDepth(),f.setRenderTarget(null));const v=new Ye({name:"PMREM.Background",side:De,depthWrite:!1,depthTest:!1}),m=new le(new Ui,v);let d=!1;const _=t.background;_?_.isColor&&(v.color.copy(_),t.background=null,d=!0):(v.color.copy(pc),d=!0);for(let A=0;A<6;A++){const E=A%3;E===0?(l.up.set(0,c[A],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x+u[A],s.y,s.z)):E===1?(l.up.set(0,0,c[A]),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y+u[A],s.z)):(l.up.set(0,c[A],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y,s.z+u[A]));const M=this._cubeSize;Cs(r,E*M,A>2?M:0,M,M),f.setRenderTarget(r),d&&f.render(m,l),f.render(t,l)}m.geometry.dispose(),m.material.dispose(),f.toneMapping=p,f.autoClear=h,t.background=_}_textureToCubeUV(t,e){const i=this._renderer,r=t.mapping===dr||t.mapping===pr;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=xc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=vc());const s=r?this._cubemapMaterial:this._equirectMaterial,a=new le(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=t;const l=this._cubeSize;Cs(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(a,Va)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const r=this._lodPlanes.length;for(let s=1;s<r;s++){const a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=mc[(r-s-1)%mc.length];this._blur(t,s-1,s,a,o)}e.autoClear=i}_blur(t,e,i,r,s){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,r,"latitudinal",s),this._halfBlur(a,t,i,i,r,"longitudinal",s)}_halfBlur(t,e,i,r,s,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,f=new le(this._lodPlanes[r],c),h=c.uniforms,p=this._sizeLods[i]-1,g=isFinite(s)?Math.PI/(2*p):2*Math.PI/(2*bi-1),v=s/g,m=isFinite(s)?1+Math.floor(u*v):bi;m>bi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${bi}`);const d=[];let _=0;for(let T=0;T<bi;++T){const C=T/v,x=Math.exp(-C*C/2);d.push(x),T===0?_+=x:T<m&&(_+=2*x)}for(let T=0;T<d.length;T++)d[T]=d[T]/_;h.envMap.value=t.texture,h.samples.value=m,h.weights.value=d,h.latitudinal.value=a==="latitudinal",o&&(h.poleAxis.value=o);const{_lodMax:A}=this;h.dTheta.value=g,h.mipInt.value=A-i;const E=this._sizeLods[r],M=3*E*(r>A-ir?r-A+ir:0),S=4*(this._cubeSize-E);Cs(e,M,S,3*E,2*E),l.setRenderTarget(e),l.render(f,Va)}}function U0(n){const t=[],e=[],i=[];let r=n;const s=n-ir+1+dc.length;for(let a=0;a<s;a++){const o=Math.pow(2,r);e.push(o);let l=1/o;a>n-ir?l=dc[a-n+ir-1]:a===0&&(l=0),i.push(l);const c=1/(o-2),u=-c,f=1+c,h=[u,u,f,u,f,f,u,u,f,f,u,f],p=6,g=6,v=3,m=2,d=1,_=new Float32Array(v*g*p),A=new Float32Array(m*g*p),E=new Float32Array(d*g*p);for(let S=0;S<p;S++){const T=S%3*2/3-1,C=S>2?0:-1,x=[T,C,0,T+2/3,C,0,T+2/3,C+1,0,T,C,0,T+2/3,C+1,0,T,C+1,0];_.set(x,v*g*S),A.set(h,m*g*S);const y=[S,S,S,S,S,S];E.set(y,d*g*S)}const M=new be;M.setAttribute("position",new nn(_,v)),M.setAttribute("uv",new nn(A,m)),M.setAttribute("faceIndex",new nn(E,d)),t.push(M),r>ir&&r--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function _c(n,t,e){const i=new Ii(n,t,e);return i.texture.mapping=sa,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Cs(n,t,e,i,r){n.viewport.set(t,e,i,r),n.scissor.set(t,e,i,r)}function N0(n,t,e){const i=new Float32Array(bi),r=new V(0,1,0);return new ci({name:"SphericalGaussianBlur",defines:{n:bi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:ml(),fragmentShader:`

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
		`,blending:ri,depthTest:!1,depthWrite:!1})}function vc(){return new ci({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ml(),fragmentShader:`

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
		`,blending:ri,depthTest:!1,depthWrite:!1})}function xc(){return new ci({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ml(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ri,depthTest:!1,depthWrite:!1})}function ml(){return`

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
	`}function F0(n){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){const l=o.mapping,c=l===po||l===mo,u=l===dr||l===pr;if(c||u){let f=t.get(o);const h=f!==void 0?f.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==h)return e===null&&(e=new gc(n)),f=c?e.fromEquirectangular(o,f):e.fromCubemap(o,f),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),f.texture;if(f!==void 0)return f.texture;{const p=o.image;return c&&p&&p.height>0||u&&p&&r(p)?(e===null&&(e=new gc(n)),f=c?e.fromEquirectangular(o):e.fromCubemap(o),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),o.addEventListener("dispose",s),f.texture):null}}}return o}function r(o){let l=0;const c=6;for(let u=0;u<c;u++)o[u]!==void 0&&l++;return l===c}function s(o){const l=o.target;l.removeEventListener("dispose",s);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:a}}function O0(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return t[i]=r,r}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const r=e(i);return r===null&&Yr("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function B0(n,t,e,i){const r={},s=new WeakMap;function a(f){const h=f.target;h.index!==null&&t.remove(h.index);for(const g in h.attributes)t.remove(h.attributes[g]);h.removeEventListener("dispose",a),delete r[h.id];const p=s.get(h);p&&(t.remove(p),s.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,e.memory.geometries--}function o(f,h){return r[h.id]===!0||(h.addEventListener("dispose",a),r[h.id]=!0,e.memory.geometries++),h}function l(f){const h=f.attributes;for(const p in h)t.update(h[p],n.ARRAY_BUFFER)}function c(f){const h=[],p=f.index,g=f.attributes.position;let v=0;if(p!==null){const _=p.array;v=p.version;for(let A=0,E=_.length;A<E;A+=3){const M=_[A+0],S=_[A+1],T=_[A+2];h.push(M,S,S,T,T,M)}}else if(g!==void 0){const _=g.array;v=g.version;for(let A=0,E=_.length/3-1;A<E;A+=3){const M=A+0,S=A+1,T=A+2;h.push(M,S,S,T,T,M)}}else return;const m=new(hf(h)?_f:gf)(h,1);m.version=v;const d=s.get(f);d&&t.remove(d),s.set(f,m)}function u(f){const h=s.get(f);if(h){const p=f.index;p!==null&&h.version<p.version&&c(f)}else c(f);return s.get(f)}return{get:o,update:l,getWireframeAttribute:u}}function z0(n,t,e){let i;function r(h){i=h}let s,a;function o(h){s=h.type,a=h.bytesPerElement}function l(h,p){n.drawElements(i,p,s,h*a),e.update(p,i,1)}function c(h,p,g){g!==0&&(n.drawElementsInstanced(i,p,s,h*a,g),e.update(p,i,g))}function u(h,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,s,h,0,g);let m=0;for(let d=0;d<g;d++)m+=p[d];e.update(m,i,1)}function f(h,p,g,v){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<h.length;d++)c(h[d]/a,p[d],v[d]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,s,h,0,v,0,g);let d=0;for(let _=0;_<g;_++)d+=p[_]*v[_];e.update(d,i,1)}}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=f}function k0(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(s/3);break;case n.LINES:e.lines+=o*(s/2);break;case n.LINE_STRIP:e.lines+=o*(s-1);break;case n.LINE_LOOP:e.lines+=o*s;break;case n.POINTS:e.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:i}}function H0(n,t,e){const i=new WeakMap,r=new ve;function s(a,o,l){const c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=u!==void 0?u.length:0;let h=i.get(o);if(h===void 0||h.count!==f){let y=function(){C.dispose(),i.delete(o),o.removeEventListener("dispose",y)};var p=y;h!==void 0&&h.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,d=o.morphAttributes.position||[],_=o.morphAttributes.normal||[],A=o.morphAttributes.color||[];let E=0;g===!0&&(E=1),v===!0&&(E=2),m===!0&&(E=3);let M=o.attributes.position.count*E,S=1;M>t.maxTextureSize&&(S=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);const T=new Float32Array(M*S*4*f),C=new uf(T,M,S,f);C.type=bn,C.needsUpdate=!0;const x=E*4;for(let L=0;L<f;L++){const R=d[L],D=_[L],P=A[L],N=M*S*4*L;for(let k=0;k<R.count;k++){const X=k*x;g===!0&&(r.fromBufferAttribute(R,k),T[N+X+0]=r.x,T[N+X+1]=r.y,T[N+X+2]=r.z,T[N+X+3]=0),v===!0&&(r.fromBufferAttribute(D,k),T[N+X+4]=r.x,T[N+X+5]=r.y,T[N+X+6]=r.z,T[N+X+7]=0),m===!0&&(r.fromBufferAttribute(P,k),T[N+X+8]=r.x,T[N+X+9]=r.y,T[N+X+10]=r.z,T[N+X+11]=P.itemSize===4?r.w:1)}}h={count:f,texture:C,size:new ne(M,S)},i.set(o,h),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(n,"morphTargetBaseInfluence",v),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:s}}function V0(n,t,e,i){let r=new WeakMap;function s(l){const c=i.render.frame,u=l.geometry,f=t.get(l,u);if(r.get(f)!==c&&(t.update(f),r.set(f,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),r.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,c))),l.isSkinnedMesh){const h=l.skeleton;r.get(h)!==c&&(h.update(),r.set(h,c))}return f}function a(){r=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:s,dispose:a}}const Rf=new Fe,Mc=new Ef(1,1),Cf=new uf,Pf=new hu,Lf=new Mf,Sc=[],yc=[],Ec=new Float32Array(16),bc=new Float32Array(9),Tc=new Float32Array(4);function Sr(n,t,e){const i=n[0];if(i<=0||i>0)return n;const r=t*e;let s=Sc[r];if(s===void 0&&(s=new Float32Array(r),Sc[r]=s),t!==0){i.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(s,o)}return s}function Te(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ae(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function oa(n,t){let e=yc[t];e===void 0&&(e=new Int32Array(t),yc[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function G0(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function W0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;n.uniform2fv(this.addr,t),Ae(e,t)}}function X0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Te(e,t))return;n.uniform3fv(this.addr,t),Ae(e,t)}}function q0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;n.uniform4fv(this.addr,t),Ae(e,t)}}function Y0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Te(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,i))return;Tc.set(i),n.uniformMatrix2fv(this.addr,!1,Tc),Ae(e,i)}}function $0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Te(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,i))return;bc.set(i),n.uniformMatrix3fv(this.addr,!1,bc),Ae(e,i)}}function K0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Te(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,i))return;Ec.set(i),n.uniformMatrix4fv(this.addr,!1,Ec),Ae(e,i)}}function j0(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Z0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;n.uniform2iv(this.addr,t),Ae(e,t)}}function J0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;n.uniform3iv(this.addr,t),Ae(e,t)}}function Q0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;n.uniform4iv(this.addr,t),Ae(e,t)}}function tm(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function em(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;n.uniform2uiv(this.addr,t),Ae(e,t)}}function nm(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;n.uniform3uiv(this.addr,t),Ae(e,t)}}function im(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;n.uniform4uiv(this.addr,t),Ae(e,t)}}function rm(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(Mc.compareFunction=ff,s=Mc):s=Rf,e.setTexture2D(t||s,r)}function sm(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture3D(t||Pf,r)}function am(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTextureCube(t||Lf,r)}function om(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture2DArray(t||Cf,r)}function lm(n){switch(n){case 5126:return G0;case 35664:return W0;case 35665:return X0;case 35666:return q0;case 35674:return Y0;case 35675:return $0;case 35676:return K0;case 5124:case 35670:return j0;case 35667:case 35671:return Z0;case 35668:case 35672:return J0;case 35669:case 35673:return Q0;case 5125:return tm;case 36294:return em;case 36295:return nm;case 36296:return im;case 35678:case 36198:case 36298:case 36306:case 35682:return rm;case 35679:case 36299:case 36307:return sm;case 35680:case 36300:case 36308:case 36293:return am;case 36289:case 36303:case 36311:case 36292:return om}}function cm(n,t){n.uniform1fv(this.addr,t)}function fm(n,t){const e=Sr(t,this.size,2);n.uniform2fv(this.addr,e)}function hm(n,t){const e=Sr(t,this.size,3);n.uniform3fv(this.addr,e)}function um(n,t){const e=Sr(t,this.size,4);n.uniform4fv(this.addr,e)}function dm(n,t){const e=Sr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function pm(n,t){const e=Sr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function mm(n,t){const e=Sr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function gm(n,t){n.uniform1iv(this.addr,t)}function _m(n,t){n.uniform2iv(this.addr,t)}function vm(n,t){n.uniform3iv(this.addr,t)}function xm(n,t){n.uniform4iv(this.addr,t)}function Mm(n,t){n.uniform1uiv(this.addr,t)}function Sm(n,t){n.uniform2uiv(this.addr,t)}function ym(n,t){n.uniform3uiv(this.addr,t)}function Em(n,t){n.uniform4uiv(this.addr,t)}function bm(n,t,e){const i=this.cache,r=t.length,s=oa(e,r);Te(i,s)||(n.uniform1iv(this.addr,s),Ae(i,s));for(let a=0;a!==r;++a)e.setTexture2D(t[a]||Rf,s[a])}function Tm(n,t,e){const i=this.cache,r=t.length,s=oa(e,r);Te(i,s)||(n.uniform1iv(this.addr,s),Ae(i,s));for(let a=0;a!==r;++a)e.setTexture3D(t[a]||Pf,s[a])}function Am(n,t,e){const i=this.cache,r=t.length,s=oa(e,r);Te(i,s)||(n.uniform1iv(this.addr,s),Ae(i,s));for(let a=0;a!==r;++a)e.setTextureCube(t[a]||Lf,s[a])}function wm(n,t,e){const i=this.cache,r=t.length,s=oa(e,r);Te(i,s)||(n.uniform1iv(this.addr,s),Ae(i,s));for(let a=0;a!==r;++a)e.setTexture2DArray(t[a]||Cf,s[a])}function Rm(n){switch(n){case 5126:return cm;case 35664:return fm;case 35665:return hm;case 35666:return um;case 35674:return dm;case 35675:return pm;case 35676:return mm;case 5124:case 35670:return gm;case 35667:case 35671:return _m;case 35668:case 35672:return vm;case 35669:case 35673:return xm;case 5125:return Mm;case 36294:return Sm;case 36295:return ym;case 36296:return Em;case 35678:case 36198:case 36298:case 36306:case 35682:return bm;case 35679:case 36299:case 36307:return Tm;case 35680:case 36300:case 36308:case 36293:return Am;case 36289:case 36303:case 36311:case 36292:return wm}}class Cm{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=lm(e.type)}}class Pm{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Rm(e.type)}}class Lm{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(t,e[o.id],i)}}}const Ya=/(\w+)(\])?(\[|\.)?/g;function Ac(n,t){n.seq.push(t),n.map[t.id]=t}function Dm(n,t,e){const i=n.name,r=i.length;for(Ya.lastIndex=0;;){const s=Ya.exec(i),a=Ya.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===r){Ac(e,c===void 0?new Cm(o,n,t):new Pm(o,n,t));break}else{let f=e.map[o];f===void 0&&(f=new Lm(o),Ac(e,f)),e=f}}}class Hs{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const s=t.getActiveUniform(e,r),a=t.getUniformLocation(e,s.name);Dm(s,a,this)}}setValue(t,e,i,r){const s=this.map[e];s!==void 0&&s.setValue(t,i,r)}setOptional(t,e,i){const r=e[i];r!==void 0&&this.setValue(t,i,r)}static upload(t,e,i,r){for(let s=0,a=e.length;s!==a;++s){const o=e[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,r)}}static seqWithValue(t,e){const i=[];for(let r=0,s=t.length;r!==s;++r){const a=t[r];a.id in e&&i.push(a)}return i}}function wc(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const Im=37297;let Um=0;function Nm(n,t){const e=n.split(`
`),i=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let a=r;a<s;a++){const o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}const Rc=new Gt;function Fm(n){ee._getMatrix(Rc,ee.workingColorSpace,n);const t=`mat3( ${Rc.elements.map(e=>e.toFixed(4))} )`;switch(ee.getTransfer(n)){case $s:return[t,"LinearTransferOETF"];case oe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Cc(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),s=(n.getShaderInfoLog(t)||"").trim();if(i&&s==="")return"";const a=/ERROR: 0:(\d+)/.exec(s);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+s+`

`+Nm(n.getShaderSource(t),o)}else return s}function Om(n,t){const e=Fm(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Bm(n,t){let e;switch(t){case Bh:e="Linear";break;case zh:e="Reinhard";break;case kh:e="Cineon";break;case Hh:e="ACESFilmic";break;case Gh:e="AgX";break;case Wh:e="Neutral";break;case Vh:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Ps=new V;function zm(){ee.getLuminanceCoefficients(Ps);const n=Ps.x.toFixed(4),t=Ps.y.toFixed(4),e=Ps.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function km(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ur).join(`
`)}function Hm(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Vm(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=n.getActiveAttrib(t,r),a=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),e[a]={type:s.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function Ur(n){return n!==""}function Pc(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Lc(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Gm=/^[ \t]*#include +<([\w\d./]+)>/gm;function qo(n){return n.replace(Gm,Xm)}const Wm=new Map;function Xm(n,t){let e=Xt[t];if(e===void 0){const i=Wm.get(t);if(i!==void 0)e=Xt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return qo(e)}const qm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Dc(n){return n.replace(qm,Ym)}function Ym(n,t,e,i){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Ic(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}function $m(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Qc?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===_h?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===kn&&(t="SHADOWMAP_TYPE_VSM"),t}function Km(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case dr:case pr:t="ENVMAP_TYPE_CUBE";break;case sa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function jm(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case pr:t="ENVMAP_MODE_REFRACTION";break}return t}function Zm(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case il:t="ENVMAP_BLENDING_MULTIPLY";break;case Fh:t="ENVMAP_BLENDING_MIX";break;case Oh:t="ENVMAP_BLENDING_ADD";break}return t}function Jm(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Qm(n,t,e,i){const r=n.getContext(),s=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=$m(e),c=Km(e),u=jm(e),f=Zm(e),h=Jm(e),p=km(e),g=Hm(s),v=r.createProgram();let m,d,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ur).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ur).join(`
`),d.length>0&&(d+=`
`)):(m=[Ic(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ur).join(`
`),d=[Ic(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==si?"#define TONE_MAPPING":"",e.toneMapping!==si?Xt.tonemapping_pars_fragment:"",e.toneMapping!==si?Bm("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Xt.colorspace_pars_fragment,Om("linearToOutputTexel",e.outputColorSpace),zm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ur).join(`
`)),a=qo(a),a=Pc(a,e),a=Lc(a,e),o=qo(o),o=Pc(o,e),o=Lc(o,e),a=Dc(a),o=Dc(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",e.glslVersion===Bl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Bl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const A=_+m+a,E=_+d+o,M=wc(r,r.VERTEX_SHADER,A),S=wc(r,r.FRAGMENT_SHADER,E);r.attachShader(v,M),r.attachShader(v,S),e.index0AttributeName!==void 0?r.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(v,0,"position"),r.linkProgram(v);function T(L){if(n.debug.checkShaderErrors){const R=r.getProgramInfoLog(v)||"",D=r.getShaderInfoLog(M)||"",P=r.getShaderInfoLog(S)||"",N=R.trim(),k=D.trim(),X=P.trim();let H=!0,j=!0;if(r.getProgramParameter(v,r.LINK_STATUS)===!1)if(H=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,v,M,S);else{const Q=Cc(r,M,"vertex"),rt=Cc(r,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(v,r.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+N+`
`+Q+`
`+rt)}else N!==""?console.warn("THREE.WebGLProgram: Program Info Log:",N):(k===""||X==="")&&(j=!1);j&&(L.diagnostics={runnable:H,programLog:N,vertexShader:{log:k,prefix:m},fragmentShader:{log:X,prefix:d}})}r.deleteShader(M),r.deleteShader(S),C=new Hs(r,v),x=Vm(r,v)}let C;this.getUniforms=function(){return C===void 0&&T(this),C};let x;this.getAttributes=function(){return x===void 0&&T(this),x};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=r.getProgramParameter(v,Im)),y},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Um++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=M,this.fragmentShader=S,this}let tg=0;class eg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,r=this._getShaderStage(e),s=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new ng(t),e.set(t,i)),i}}class ng{constructor(t){this.id=tg++,this.code=t,this.usedTimes=0}}function ig(n,t,e,i,r,s,a){const o=new pf,l=new eg,c=new Set,u=[],f=r.logarithmicDepthBuffer,h=r.vertexTextures;let p=r.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(x){return c.add(x),x===0?"uv":`uv${x}`}function m(x,y,L,R,D){const P=R.fog,N=D.geometry,k=x.isMeshStandardMaterial?R.environment:null,X=(x.isMeshStandardMaterial?e:t).get(x.envMap||k),H=X&&X.mapping===sa?X.image.height:null,j=g[x.type];x.precision!==null&&(p=r.getMaxPrecision(x.precision),p!==x.precision&&console.warn("THREE.WebGLProgram.getParameters:",x.precision,"not supported, using",p,"instead."));const Q=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,rt=Q!==void 0?Q.length:0;let mt=0;N.morphAttributes.position!==void 0&&(mt=1),N.morphAttributes.normal!==void 0&&(mt=2),N.morphAttributes.color!==void 0&&(mt=3);let Rt,Lt,Bt,F;if(j){const re=yn[j];Rt=re.vertexShader,Lt=re.fragmentShader}else Rt=x.vertexShader,Lt=x.fragmentShader,l.update(x),Bt=l.getVertexShaderID(x),F=l.getFragmentShaderID(x);const G=n.getRenderTarget(),K=n.state.buffers.depth.getReversed(),et=D.isInstancedMesh===!0,J=D.isBatchedMesh===!0,Mt=!!x.map,Ft=!!x.matcap,U=!!X,Jt=!!x.aoMap,It=!!x.lightMap,St=!!x.bumpMap,_t=!!x.normalMap,ie=!!x.displacementMap,vt=!!x.emissiveMap,Wt=!!x.metalnessMap,we=!!x.roughnessMap,xe=x.anisotropy>0,I=x.clearcoat>0,b=x.dispersion>0,W=x.iridescence>0,Z=x.sheen>0,nt=x.transmission>0,$=xe&&!!x.anisotropyMap,wt=I&&!!x.clearcoatMap,lt=I&&!!x.clearcoatNormalMap,bt=I&&!!x.clearcoatRoughnessMap,Tt=W&&!!x.iridescenceMap,at=W&&!!x.iridescenceThicknessMap,pt=Z&&!!x.sheenColorMap,Nt=Z&&!!x.sheenRoughnessMap,At=!!x.specularMap,ht=!!x.specularColorMap,Vt=!!x.specularIntensityMap,O=nt&&!!x.transmissionMap,ot=nt&&!!x.thicknessMap,ct=!!x.gradientMap,xt=!!x.alphaMap,it=x.alphaTest>0,tt=!!x.alphaHash,Et=!!x.extensions;let Ht=si;x.toneMapped&&(G===null||G.isXRRenderTarget===!0)&&(Ht=n.toneMapping);const fe={shaderID:j,shaderType:x.type,shaderName:x.name,vertexShader:Rt,fragmentShader:Lt,defines:x.defines,customVertexShaderID:Bt,customFragmentShaderID:F,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:p,batching:J,batchingColor:J&&D._colorsTexture!==null,instancing:et,instancingColor:et&&D.instanceColor!==null,instancingMorph:et&&D.morphTexture!==null,supportsVertexTextures:h,outputColorSpace:G===null?n.outputColorSpace:G.isXRRenderTarget===!0?G.texture.colorSpace:mr,alphaToCoverage:!!x.alphaToCoverage,map:Mt,matcap:Ft,envMap:U,envMapMode:U&&X.mapping,envMapCubeUVHeight:H,aoMap:Jt,lightMap:It,bumpMap:St,normalMap:_t,displacementMap:h&&ie,emissiveMap:vt,normalMapObjectSpace:_t&&x.normalMapType===$h,normalMapTangentSpace:_t&&x.normalMapType===cf,metalnessMap:Wt,roughnessMap:we,anisotropy:xe,anisotropyMap:$,clearcoat:I,clearcoatMap:wt,clearcoatNormalMap:lt,clearcoatRoughnessMap:bt,dispersion:b,iridescence:W,iridescenceMap:Tt,iridescenceThicknessMap:at,sheen:Z,sheenColorMap:pt,sheenRoughnessMap:Nt,specularMap:At,specularColorMap:ht,specularIntensityMap:Vt,transmission:nt,transmissionMap:O,thicknessMap:ot,gradientMap:ct,opaque:x.transparent===!1&&x.blending===ar&&x.alphaToCoverage===!1,alphaMap:xt,alphaTest:it,alphaHash:tt,combine:x.combine,mapUv:Mt&&v(x.map.channel),aoMapUv:Jt&&v(x.aoMap.channel),lightMapUv:It&&v(x.lightMap.channel),bumpMapUv:St&&v(x.bumpMap.channel),normalMapUv:_t&&v(x.normalMap.channel),displacementMapUv:ie&&v(x.displacementMap.channel),emissiveMapUv:vt&&v(x.emissiveMap.channel),metalnessMapUv:Wt&&v(x.metalnessMap.channel),roughnessMapUv:we&&v(x.roughnessMap.channel),anisotropyMapUv:$&&v(x.anisotropyMap.channel),clearcoatMapUv:wt&&v(x.clearcoatMap.channel),clearcoatNormalMapUv:lt&&v(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:bt&&v(x.clearcoatRoughnessMap.channel),iridescenceMapUv:Tt&&v(x.iridescenceMap.channel),iridescenceThicknessMapUv:at&&v(x.iridescenceThicknessMap.channel),sheenColorMapUv:pt&&v(x.sheenColorMap.channel),sheenRoughnessMapUv:Nt&&v(x.sheenRoughnessMap.channel),specularMapUv:At&&v(x.specularMap.channel),specularColorMapUv:ht&&v(x.specularColorMap.channel),specularIntensityMapUv:Vt&&v(x.specularIntensityMap.channel),transmissionMapUv:O&&v(x.transmissionMap.channel),thicknessMapUv:ot&&v(x.thicknessMap.channel),alphaMapUv:xt&&v(x.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(_t||xe),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!N.attributes.uv&&(Mt||xt),fog:!!P,useFog:x.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:x.flatShading===!0&&x.wireframe===!1,sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:K,skinning:D.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:mt,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:x.dithering,shadowMapEnabled:n.shadowMap.enabled&&L.length>0,shadowMapType:n.shadowMap.type,toneMapping:Ht,decodeVideoTexture:Mt&&x.map.isVideoTexture===!0&&ee.getTransfer(x.map.colorSpace)===oe,decodeVideoTextureEmissive:vt&&x.emissiveMap.isVideoTexture===!0&&ee.getTransfer(x.emissiveMap.colorSpace)===oe,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===tn,flipSided:x.side===De,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Et&&x.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Et&&x.extensions.multiDraw===!0||J)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return fe.vertexUv1s=c.has(1),fe.vertexUv2s=c.has(2),fe.vertexUv3s=c.has(3),c.clear(),fe}function d(x){const y=[];if(x.shaderID?y.push(x.shaderID):(y.push(x.customVertexShaderID),y.push(x.customFragmentShaderID)),x.defines!==void 0)for(const L in x.defines)y.push(L),y.push(x.defines[L]);return x.isRawShaderMaterial===!1&&(_(y,x),A(y,x),y.push(n.outputColorSpace)),y.push(x.customProgramCacheKey),y.join()}function _(x,y){x.push(y.precision),x.push(y.outputColorSpace),x.push(y.envMapMode),x.push(y.envMapCubeUVHeight),x.push(y.mapUv),x.push(y.alphaMapUv),x.push(y.lightMapUv),x.push(y.aoMapUv),x.push(y.bumpMapUv),x.push(y.normalMapUv),x.push(y.displacementMapUv),x.push(y.emissiveMapUv),x.push(y.metalnessMapUv),x.push(y.roughnessMapUv),x.push(y.anisotropyMapUv),x.push(y.clearcoatMapUv),x.push(y.clearcoatNormalMapUv),x.push(y.clearcoatRoughnessMapUv),x.push(y.iridescenceMapUv),x.push(y.iridescenceThicknessMapUv),x.push(y.sheenColorMapUv),x.push(y.sheenRoughnessMapUv),x.push(y.specularMapUv),x.push(y.specularColorMapUv),x.push(y.specularIntensityMapUv),x.push(y.transmissionMapUv),x.push(y.thicknessMapUv),x.push(y.combine),x.push(y.fogExp2),x.push(y.sizeAttenuation),x.push(y.morphTargetsCount),x.push(y.morphAttributeCount),x.push(y.numDirLights),x.push(y.numPointLights),x.push(y.numSpotLights),x.push(y.numSpotLightMaps),x.push(y.numHemiLights),x.push(y.numRectAreaLights),x.push(y.numDirLightShadows),x.push(y.numPointLightShadows),x.push(y.numSpotLightShadows),x.push(y.numSpotLightShadowsWithMaps),x.push(y.numLightProbes),x.push(y.shadowMapType),x.push(y.toneMapping),x.push(y.numClippingPlanes),x.push(y.numClipIntersection),x.push(y.depthPacking)}function A(x,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),y.gradientMap&&o.enable(22),x.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reversedDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),x.push(o.mask)}function E(x){const y=g[x.type];let L;if(y){const R=yn[y];L=bu.clone(R.uniforms)}else L=x.uniforms;return L}function M(x,y){let L;for(let R=0,D=u.length;R<D;R++){const P=u[R];if(P.cacheKey===y){L=P,++L.usedTimes;break}}return L===void 0&&(L=new Qm(n,y,x,s),u.push(L)),L}function S(x){if(--x.usedTimes===0){const y=u.indexOf(x);u[y]=u[u.length-1],u.pop(),x.destroy()}}function T(x){l.remove(x)}function C(){l.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:E,acquireProgram:M,releaseProgram:S,releaseShaderCache:T,programs:u,dispose:C}}function rg(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,l){n.get(a)[o]=l}function s(){n=new WeakMap}return{has:t,get:e,remove:i,update:r,dispose:s}}function sg(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Uc(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Nc(){const n=[];let t=0;const e=[],i=[],r=[];function s(){t=0,e.length=0,i.length=0,r.length=0}function a(f,h,p,g,v,m){let d=n[t];return d===void 0?(d={id:f.id,object:f,geometry:h,material:p,groupOrder:g,renderOrder:f.renderOrder,z:v,group:m},n[t]=d):(d.id=f.id,d.object=f,d.geometry=h,d.material=p,d.groupOrder=g,d.renderOrder=f.renderOrder,d.z=v,d.group=m),t++,d}function o(f,h,p,g,v,m){const d=a(f,h,p,g,v,m);p.transmission>0?i.push(d):p.transparent===!0?r.push(d):e.push(d)}function l(f,h,p,g,v,m){const d=a(f,h,p,g,v,m);p.transmission>0?i.unshift(d):p.transparent===!0?r.unshift(d):e.unshift(d)}function c(f,h){e.length>1&&e.sort(f||sg),i.length>1&&i.sort(h||Uc),r.length>1&&r.sort(h||Uc)}function u(){for(let f=t,h=n.length;f<h;f++){const p=n[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:r,init:s,push:o,unshift:l,finish:u,sort:c}}function ag(){let n=new WeakMap;function t(i,r){const s=n.get(i);let a;return s===void 0?(a=new Nc,n.set(i,[a])):r>=s.length?(a=new Nc,s.push(a)):a=s[r],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function og(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new V,color:new jt};break;case"SpotLight":e={position:new V,direction:new V,color:new jt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new V,color:new jt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new V,skyColor:new jt,groundColor:new jt};break;case"RectAreaLight":e={color:new jt,position:new V,halfWidth:new V,halfHeight:new V};break}return n[t.id]=e,e}}}function lg(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ne};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ne};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ne,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let cg=0;function fg(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function hg(n){const t=new og,e=lg(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new V);const r=new V,s=new he,a=new he;function o(c){let u=0,f=0,h=0;for(let x=0;x<9;x++)i.probe[x].set(0,0,0);let p=0,g=0,v=0,m=0,d=0,_=0,A=0,E=0,M=0,S=0,T=0;c.sort(fg);for(let x=0,y=c.length;x<y;x++){const L=c[x],R=L.color,D=L.intensity,P=L.distance,N=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)u+=R.r*D,f+=R.g*D,h+=R.b*D;else if(L.isLightProbe){for(let k=0;k<9;k++)i.probe[k].addScaledVector(L.sh.coefficients[k],D);T++}else if(L.isDirectionalLight){const k=t.get(L);if(k.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const X=L.shadow,H=e.get(L);H.shadowIntensity=X.intensity,H.shadowBias=X.bias,H.shadowNormalBias=X.normalBias,H.shadowRadius=X.radius,H.shadowMapSize=X.mapSize,i.directionalShadow[p]=H,i.directionalShadowMap[p]=N,i.directionalShadowMatrix[p]=L.shadow.matrix,_++}i.directional[p]=k,p++}else if(L.isSpotLight){const k=t.get(L);k.position.setFromMatrixPosition(L.matrixWorld),k.color.copy(R).multiplyScalar(D),k.distance=P,k.coneCos=Math.cos(L.angle),k.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),k.decay=L.decay,i.spot[v]=k;const X=L.shadow;if(L.map&&(i.spotLightMap[M]=L.map,M++,X.updateMatrices(L),L.castShadow&&S++),i.spotLightMatrix[v]=X.matrix,L.castShadow){const H=e.get(L);H.shadowIntensity=X.intensity,H.shadowBias=X.bias,H.shadowNormalBias=X.normalBias,H.shadowRadius=X.radius,H.shadowMapSize=X.mapSize,i.spotShadow[v]=H,i.spotShadowMap[v]=N,E++}v++}else if(L.isRectAreaLight){const k=t.get(L);k.color.copy(R).multiplyScalar(D),k.halfWidth.set(L.width*.5,0,0),k.halfHeight.set(0,L.height*.5,0),i.rectArea[m]=k,m++}else if(L.isPointLight){const k=t.get(L);if(k.color.copy(L.color).multiplyScalar(L.intensity),k.distance=L.distance,k.decay=L.decay,L.castShadow){const X=L.shadow,H=e.get(L);H.shadowIntensity=X.intensity,H.shadowBias=X.bias,H.shadowNormalBias=X.normalBias,H.shadowRadius=X.radius,H.shadowMapSize=X.mapSize,H.shadowCameraNear=X.camera.near,H.shadowCameraFar=X.camera.far,i.pointShadow[g]=H,i.pointShadowMap[g]=N,i.pointShadowMatrix[g]=L.shadow.matrix,A++}i.point[g]=k,g++}else if(L.isHemisphereLight){const k=t.get(L);k.skyColor.copy(L.color).multiplyScalar(D),k.groundColor.copy(L.groundColor).multiplyScalar(D),i.hemi[d]=k,d++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ft.LTC_FLOAT_1,i.rectAreaLTC2=ft.LTC_FLOAT_2):(i.rectAreaLTC1=ft.LTC_HALF_1,i.rectAreaLTC2=ft.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=f,i.ambient[2]=h;const C=i.hash;(C.directionalLength!==p||C.pointLength!==g||C.spotLength!==v||C.rectAreaLength!==m||C.hemiLength!==d||C.numDirectionalShadows!==_||C.numPointShadows!==A||C.numSpotShadows!==E||C.numSpotMaps!==M||C.numLightProbes!==T)&&(i.directional.length=p,i.spot.length=v,i.rectArea.length=m,i.point.length=g,i.hemi.length=d,i.directionalShadow.length=_,i.directionalShadowMap.length=_,i.pointShadow.length=A,i.pointShadowMap.length=A,i.spotShadow.length=E,i.spotShadowMap.length=E,i.directionalShadowMatrix.length=_,i.pointShadowMatrix.length=A,i.spotLightMatrix.length=E+M-S,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=S,i.numLightProbes=T,C.directionalLength=p,C.pointLength=g,C.spotLength=v,C.rectAreaLength=m,C.hemiLength=d,C.numDirectionalShadows=_,C.numPointShadows=A,C.numSpotShadows=E,C.numSpotMaps=M,C.numLightProbes=T,i.version=cg++)}function l(c,u){let f=0,h=0,p=0,g=0,v=0;const m=u.matrixWorldInverse;for(let d=0,_=c.length;d<_;d++){const A=c[d];if(A.isDirectionalLight){const E=i.directional[f];E.direction.setFromMatrixPosition(A.matrixWorld),r.setFromMatrixPosition(A.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(m),f++}else if(A.isSpotLight){const E=i.spot[p];E.position.setFromMatrixPosition(A.matrixWorld),E.position.applyMatrix4(m),E.direction.setFromMatrixPosition(A.matrixWorld),r.setFromMatrixPosition(A.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(m),p++}else if(A.isRectAreaLight){const E=i.rectArea[g];E.position.setFromMatrixPosition(A.matrixWorld),E.position.applyMatrix4(m),a.identity(),s.copy(A.matrixWorld),s.premultiply(m),a.extractRotation(s),E.halfWidth.set(A.width*.5,0,0),E.halfHeight.set(0,A.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),g++}else if(A.isPointLight){const E=i.point[h];E.position.setFromMatrixPosition(A.matrixWorld),E.position.applyMatrix4(m),h++}else if(A.isHemisphereLight){const E=i.hemi[v];E.direction.setFromMatrixPosition(A.matrixWorld),E.direction.transformDirection(m),v++}}}return{setup:o,setupView:l,state:i}}function Fc(n){const t=new hg(n),e=[],i=[];function r(u){c.camera=u,e.length=0,i.length=0}function s(u){e.push(u)}function a(u){i.push(u)}function o(){t.setup(e)}function l(u){t.setupView(e,u)}const c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:r,state:c,setupLights:o,setupLightsView:l,pushLight:s,pushShadow:a}}function ug(n){let t=new WeakMap;function e(r,s=0){const a=t.get(r);let o;return a===void 0?(o=new Fc(n),t.set(r,[o])):s>=a.length?(o=new Fc(n),a.push(o)):o=a[s],o}function i(){t=new WeakMap}return{get:e,dispose:i}}const dg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,pg=`uniform sampler2D shadow_pass;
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
}`;function mg(n,t,e){let i=new dl;const r=new ne,s=new ne,a=new ve,o=new Bu({depthPacking:Yh}),l=new zu,c={},u=e.maxTextureSize,f={[li]:De,[De]:li,[tn]:tn},h=new ci({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ne},radius:{value:4}},vertexShader:dg,fragmentShader:pg}),p=h.clone();p.defines.HORIZONTAL_PASS=1;const g=new be;g.setAttribute("position",new nn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new le(g,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qc;let d=this.type;this.render=function(S,T,C){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||S.length===0)return;const x=n.getRenderTarget(),y=n.getActiveCubeFace(),L=n.getActiveMipmapLevel(),R=n.state;R.setBlending(ri),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);const D=d!==kn&&this.type===kn,P=d===kn&&this.type!==kn;for(let N=0,k=S.length;N<k;N++){const X=S[N],H=X.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",X,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;r.copy(H.mapSize);const j=H.getFrameExtents();if(r.multiply(j),s.copy(H.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/j.x),r.x=s.x*j.x,H.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/j.y),r.y=s.y*j.y,H.mapSize.y=s.y)),H.map===null||D===!0||P===!0){const rt=this.type!==kn?{minFilter:en,magFilter:en}:{};H.map!==null&&H.map.dispose(),H.map=new Ii(r.x,r.y,rt),H.map.texture.name=X.name+".shadowMap",H.camera.updateProjectionMatrix()}n.setRenderTarget(H.map),n.clear();const Q=H.getViewportCount();for(let rt=0;rt<Q;rt++){const mt=H.getViewport(rt);a.set(s.x*mt.x,s.y*mt.y,s.x*mt.z,s.y*mt.w),R.viewport(a),H.updateMatrices(X,rt),i=H.getFrustum(),E(T,C,H.camera,X,this.type)}H.isPointLightShadow!==!0&&this.type===kn&&_(H,C),H.needsUpdate=!1}d=this.type,m.needsUpdate=!1,n.setRenderTarget(x,y,L)};function _(S,T){const C=t.update(v);h.defines.VSM_SAMPLES!==S.blurSamples&&(h.defines.VSM_SAMPLES=S.blurSamples,p.defines.VSM_SAMPLES=S.blurSamples,h.needsUpdate=!0,p.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new Ii(r.x,r.y)),h.uniforms.shadow_pass.value=S.map.texture,h.uniforms.resolution.value=S.mapSize,h.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(T,null,C,h,v,null),p.uniforms.shadow_pass.value=S.mapPass.texture,p.uniforms.resolution.value=S.mapSize,p.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(T,null,C,p,v,null)}function A(S,T,C,x){let y=null;const L=C.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(L!==void 0)y=L;else if(y=C.isPointLight===!0?l:o,n.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){const R=y.uuid,D=T.uuid;let P=c[R];P===void 0&&(P={},c[R]=P);let N=P[D];N===void 0&&(N=y.clone(),P[D]=N,T.addEventListener("dispose",M)),y=N}if(y.visible=T.visible,y.wireframe=T.wireframe,x===kn?y.side=T.shadowSide!==null?T.shadowSide:T.side:y.side=T.shadowSide!==null?T.shadowSide:f[T.side],y.alphaMap=T.alphaMap,y.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,y.map=T.map,y.clipShadows=T.clipShadows,y.clippingPlanes=T.clippingPlanes,y.clipIntersection=T.clipIntersection,y.displacementMap=T.displacementMap,y.displacementScale=T.displacementScale,y.displacementBias=T.displacementBias,y.wireframeLinewidth=T.wireframeLinewidth,y.linewidth=T.linewidth,C.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const R=n.properties.get(y);R.light=C}return y}function E(S,T,C,x,y){if(S.visible===!1)return;if(S.layers.test(T.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&y===kn)&&(!S.frustumCulled||i.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,S.matrixWorld);const D=t.update(S),P=S.material;if(Array.isArray(P)){const N=D.groups;for(let k=0,X=N.length;k<X;k++){const H=N[k],j=P[H.materialIndex];if(j&&j.visible){const Q=A(S,j,x,y);S.onBeforeShadow(n,S,T,C,D,Q,H),n.renderBufferDirect(C,null,D,Q,S,H),S.onAfterShadow(n,S,T,C,D,Q,H)}}}else if(P.visible){const N=A(S,P,x,y);S.onBeforeShadow(n,S,T,C,D,N,null),n.renderBufferDirect(C,null,D,N,S,null),S.onAfterShadow(n,S,T,C,D,N,null)}}const R=S.children;for(let D=0,P=R.length;D<P;D++)E(R[D],T,C,x,y)}function M(S){S.target.removeEventListener("dispose",M);for(const C in c){const x=c[C],y=S.target.uuid;y in x&&(x[y].dispose(),delete x[y])}}}const gg={[ao]:oo,[lo]:ho,[co]:uo,[ur]:fo,[oo]:ao,[ho]:lo,[uo]:co,[fo]:ur};function _g(n,t){function e(){let O=!1;const ot=new ve;let ct=null;const xt=new ve(0,0,0,0);return{setMask:function(it){ct!==it&&!O&&(n.colorMask(it,it,it,it),ct=it)},setLocked:function(it){O=it},setClear:function(it,tt,Et,Ht,fe){fe===!0&&(it*=Ht,tt*=Ht,Et*=Ht),ot.set(it,tt,Et,Ht),xt.equals(ot)===!1&&(n.clearColor(it,tt,Et,Ht),xt.copy(ot))},reset:function(){O=!1,ct=null,xt.set(-1,0,0,0)}}}function i(){let O=!1,ot=!1,ct=null,xt=null,it=null;return{setReversed:function(tt){if(ot!==tt){const Et=t.get("EXT_clip_control");tt?Et.clipControlEXT(Et.LOWER_LEFT_EXT,Et.ZERO_TO_ONE_EXT):Et.clipControlEXT(Et.LOWER_LEFT_EXT,Et.NEGATIVE_ONE_TO_ONE_EXT),ot=tt;const Ht=it;it=null,this.setClear(Ht)}},getReversed:function(){return ot},setTest:function(tt){tt?G(n.DEPTH_TEST):K(n.DEPTH_TEST)},setMask:function(tt){ct!==tt&&!O&&(n.depthMask(tt),ct=tt)},setFunc:function(tt){if(ot&&(tt=gg[tt]),xt!==tt){switch(tt){case ao:n.depthFunc(n.NEVER);break;case oo:n.depthFunc(n.ALWAYS);break;case lo:n.depthFunc(n.LESS);break;case ur:n.depthFunc(n.LEQUAL);break;case co:n.depthFunc(n.EQUAL);break;case fo:n.depthFunc(n.GEQUAL);break;case ho:n.depthFunc(n.GREATER);break;case uo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}xt=tt}},setLocked:function(tt){O=tt},setClear:function(tt){it!==tt&&(ot&&(tt=1-tt),n.clearDepth(tt),it=tt)},reset:function(){O=!1,ct=null,xt=null,it=null,ot=!1}}}function r(){let O=!1,ot=null,ct=null,xt=null,it=null,tt=null,Et=null,Ht=null,fe=null;return{setTest:function(re){O||(re?G(n.STENCIL_TEST):K(n.STENCIL_TEST))},setMask:function(re){ot!==re&&!O&&(n.stencilMask(re),ot=re)},setFunc:function(re,Ln,vn){(ct!==re||xt!==Ln||it!==vn)&&(n.stencilFunc(re,Ln,vn),ct=re,xt=Ln,it=vn)},setOp:function(re,Ln,vn){(tt!==re||Et!==Ln||Ht!==vn)&&(n.stencilOp(re,Ln,vn),tt=re,Et=Ln,Ht=vn)},setLocked:function(re){O=re},setClear:function(re){fe!==re&&(n.clearStencil(re),fe=re)},reset:function(){O=!1,ot=null,ct=null,xt=null,it=null,tt=null,Et=null,Ht=null,fe=null}}}const s=new e,a=new i,o=new r,l=new WeakMap,c=new WeakMap;let u={},f={},h=new WeakMap,p=[],g=null,v=!1,m=null,d=null,_=null,A=null,E=null,M=null,S=null,T=new jt(0,0,0),C=0,x=!1,y=null,L=null,R=null,D=null,P=null;const N=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,X=0;const H=n.getParameter(n.VERSION);H.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(H)[1]),k=X>=1):H.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),k=X>=2);let j=null,Q={};const rt=n.getParameter(n.SCISSOR_BOX),mt=n.getParameter(n.VIEWPORT),Rt=new ve().fromArray(rt),Lt=new ve().fromArray(mt);function Bt(O,ot,ct,xt){const it=new Uint8Array(4),tt=n.createTexture();n.bindTexture(O,tt),n.texParameteri(O,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(O,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Et=0;Et<ct;Et++)O===n.TEXTURE_3D||O===n.TEXTURE_2D_ARRAY?n.texImage3D(ot,0,n.RGBA,1,1,xt,0,n.RGBA,n.UNSIGNED_BYTE,it):n.texImage2D(ot+Et,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,it);return tt}const F={};F[n.TEXTURE_2D]=Bt(n.TEXTURE_2D,n.TEXTURE_2D,1),F[n.TEXTURE_CUBE_MAP]=Bt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),F[n.TEXTURE_2D_ARRAY]=Bt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),F[n.TEXTURE_3D]=Bt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),G(n.DEPTH_TEST),a.setFunc(ur),St(!1),_t(Dl),G(n.CULL_FACE),Jt(ri);function G(O){u[O]!==!0&&(n.enable(O),u[O]=!0)}function K(O){u[O]!==!1&&(n.disable(O),u[O]=!1)}function et(O,ot){return f[O]!==ot?(n.bindFramebuffer(O,ot),f[O]=ot,O===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=ot),O===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=ot),!0):!1}function J(O,ot){let ct=p,xt=!1;if(O){ct=h.get(ot),ct===void 0&&(ct=[],h.set(ot,ct));const it=O.textures;if(ct.length!==it.length||ct[0]!==n.COLOR_ATTACHMENT0){for(let tt=0,Et=it.length;tt<Et;tt++)ct[tt]=n.COLOR_ATTACHMENT0+tt;ct.length=it.length,xt=!0}}else ct[0]!==n.BACK&&(ct[0]=n.BACK,xt=!0);xt&&n.drawBuffers(ct)}function Mt(O){return g!==O?(n.useProgram(O),g=O,!0):!1}const Ft={[Ei]:n.FUNC_ADD,[xh]:n.FUNC_SUBTRACT,[Mh]:n.FUNC_REVERSE_SUBTRACT};Ft[Sh]=n.MIN,Ft[yh]=n.MAX;const U={[Eh]:n.ZERO,[bh]:n.ONE,[Th]:n.SRC_COLOR,[ro]:n.SRC_ALPHA,[Lh]:n.SRC_ALPHA_SATURATE,[Ch]:n.DST_COLOR,[wh]:n.DST_ALPHA,[Ah]:n.ONE_MINUS_SRC_COLOR,[so]:n.ONE_MINUS_SRC_ALPHA,[Ph]:n.ONE_MINUS_DST_COLOR,[Rh]:n.ONE_MINUS_DST_ALPHA,[Dh]:n.CONSTANT_COLOR,[Ih]:n.ONE_MINUS_CONSTANT_COLOR,[Uh]:n.CONSTANT_ALPHA,[Nh]:n.ONE_MINUS_CONSTANT_ALPHA};function Jt(O,ot,ct,xt,it,tt,Et,Ht,fe,re){if(O===ri){v===!0&&(K(n.BLEND),v=!1);return}if(v===!1&&(G(n.BLEND),v=!0),O!==vh){if(O!==m||re!==x){if((d!==Ei||E!==Ei)&&(n.blendEquation(n.FUNC_ADD),d=Ei,E=Ei),re)switch(O){case ar:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Il:n.blendFunc(n.ONE,n.ONE);break;case Ul:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Nl:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case ar:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Il:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Ul:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Nl:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}_=null,A=null,M=null,S=null,T.set(0,0,0),C=0,m=O,x=re}return}it=it||ot,tt=tt||ct,Et=Et||xt,(ot!==d||it!==E)&&(n.blendEquationSeparate(Ft[ot],Ft[it]),d=ot,E=it),(ct!==_||xt!==A||tt!==M||Et!==S)&&(n.blendFuncSeparate(U[ct],U[xt],U[tt],U[Et]),_=ct,A=xt,M=tt,S=Et),(Ht.equals(T)===!1||fe!==C)&&(n.blendColor(Ht.r,Ht.g,Ht.b,fe),T.copy(Ht),C=fe),m=O,x=!1}function It(O,ot){O.side===tn?K(n.CULL_FACE):G(n.CULL_FACE);let ct=O.side===De;ot&&(ct=!ct),St(ct),O.blending===ar&&O.transparent===!1?Jt(ri):Jt(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),a.setFunc(O.depthFunc),a.setTest(O.depthTest),a.setMask(O.depthWrite),s.setMask(O.colorWrite);const xt=O.stencilWrite;o.setTest(xt),xt&&(o.setMask(O.stencilWriteMask),o.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),o.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),vt(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?G(n.SAMPLE_ALPHA_TO_COVERAGE):K(n.SAMPLE_ALPHA_TO_COVERAGE)}function St(O){y!==O&&(O?n.frontFace(n.CW):n.frontFace(n.CCW),y=O)}function _t(O){O!==mh?(G(n.CULL_FACE),O!==L&&(O===Dl?n.cullFace(n.BACK):O===gh?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):K(n.CULL_FACE),L=O}function ie(O){O!==R&&(k&&n.lineWidth(O),R=O)}function vt(O,ot,ct){O?(G(n.POLYGON_OFFSET_FILL),(D!==ot||P!==ct)&&(n.polygonOffset(ot,ct),D=ot,P=ct)):K(n.POLYGON_OFFSET_FILL)}function Wt(O){O?G(n.SCISSOR_TEST):K(n.SCISSOR_TEST)}function we(O){O===void 0&&(O=n.TEXTURE0+N-1),j!==O&&(n.activeTexture(O),j=O)}function xe(O,ot,ct){ct===void 0&&(j===null?ct=n.TEXTURE0+N-1:ct=j);let xt=Q[ct];xt===void 0&&(xt={type:void 0,texture:void 0},Q[ct]=xt),(xt.type!==O||xt.texture!==ot)&&(j!==ct&&(n.activeTexture(ct),j=ct),n.bindTexture(O,ot||F[O]),xt.type=O,xt.texture=ot)}function I(){const O=Q[j];O!==void 0&&O.type!==void 0&&(n.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function b(){try{n.compressedTexImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function W(){try{n.compressedTexImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Z(){try{n.texSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function nt(){try{n.texSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function $(){try{n.compressedTexSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function wt(){try{n.compressedTexSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function lt(){try{n.texStorage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function bt(){try{n.texStorage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Tt(){try{n.texImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function at(){try{n.texImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function pt(O){Rt.equals(O)===!1&&(n.scissor(O.x,O.y,O.z,O.w),Rt.copy(O))}function Nt(O){Lt.equals(O)===!1&&(n.viewport(O.x,O.y,O.z,O.w),Lt.copy(O))}function At(O,ot){let ct=c.get(ot);ct===void 0&&(ct=new WeakMap,c.set(ot,ct));let xt=ct.get(O);xt===void 0&&(xt=n.getUniformBlockIndex(ot,O.name),ct.set(O,xt))}function ht(O,ot){const xt=c.get(ot).get(O);l.get(ot)!==xt&&(n.uniformBlockBinding(ot,xt,O.__bindingPointIndex),l.set(ot,xt))}function Vt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},j=null,Q={},f={},h=new WeakMap,p=[],g=null,v=!1,m=null,d=null,_=null,A=null,E=null,M=null,S=null,T=new jt(0,0,0),C=0,x=!1,y=null,L=null,R=null,D=null,P=null,Rt.set(0,0,n.canvas.width,n.canvas.height),Lt.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:G,disable:K,bindFramebuffer:et,drawBuffers:J,useProgram:Mt,setBlending:Jt,setMaterial:It,setFlipSided:St,setCullFace:_t,setLineWidth:ie,setPolygonOffset:vt,setScissorTest:Wt,activeTexture:we,bindTexture:xe,unbindTexture:I,compressedTexImage2D:b,compressedTexImage3D:W,texImage2D:Tt,texImage3D:at,updateUBOMapping:At,uniformBlockBinding:ht,texStorage2D:lt,texStorage3D:bt,texSubImage2D:Z,texSubImage3D:nt,compressedTexSubImage2D:$,compressedTexSubImage3D:wt,scissor:pt,viewport:Nt,reset:Vt}}function vg(n,t,e,i,r,s,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ne,u=new WeakMap;let f;const h=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,b){return p?new OffscreenCanvas(I,b):js("canvas")}function v(I,b,W){let Z=1;const nt=xe(I);if((nt.width>W||nt.height>W)&&(Z=W/Math.max(nt.width,nt.height)),Z<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){const $=Math.floor(Z*nt.width),wt=Math.floor(Z*nt.height);f===void 0&&(f=g($,wt));const lt=b?g($,wt):f;return lt.width=$,lt.height=wt,lt.getContext("2d").drawImage(I,0,0,$,wt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+$+"x"+wt+")."),lt}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),I;return I}function m(I){return I.generateMipmaps}function d(I){n.generateMipmap(I)}function _(I){return I.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?n.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function A(I,b,W,Z,nt=!1){if(I!==null){if(n[I]!==void 0)return n[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let $=b;if(b===n.RED&&(W===n.FLOAT&&($=n.R32F),W===n.HALF_FLOAT&&($=n.R16F),W===n.UNSIGNED_BYTE&&($=n.R8)),b===n.RED_INTEGER&&(W===n.UNSIGNED_BYTE&&($=n.R8UI),W===n.UNSIGNED_SHORT&&($=n.R16UI),W===n.UNSIGNED_INT&&($=n.R32UI),W===n.BYTE&&($=n.R8I),W===n.SHORT&&($=n.R16I),W===n.INT&&($=n.R32I)),b===n.RG&&(W===n.FLOAT&&($=n.RG32F),W===n.HALF_FLOAT&&($=n.RG16F),W===n.UNSIGNED_BYTE&&($=n.RG8)),b===n.RG_INTEGER&&(W===n.UNSIGNED_BYTE&&($=n.RG8UI),W===n.UNSIGNED_SHORT&&($=n.RG16UI),W===n.UNSIGNED_INT&&($=n.RG32UI),W===n.BYTE&&($=n.RG8I),W===n.SHORT&&($=n.RG16I),W===n.INT&&($=n.RG32I)),b===n.RGB_INTEGER&&(W===n.UNSIGNED_BYTE&&($=n.RGB8UI),W===n.UNSIGNED_SHORT&&($=n.RGB16UI),W===n.UNSIGNED_INT&&($=n.RGB32UI),W===n.BYTE&&($=n.RGB8I),W===n.SHORT&&($=n.RGB16I),W===n.INT&&($=n.RGB32I)),b===n.RGBA_INTEGER&&(W===n.UNSIGNED_BYTE&&($=n.RGBA8UI),W===n.UNSIGNED_SHORT&&($=n.RGBA16UI),W===n.UNSIGNED_INT&&($=n.RGBA32UI),W===n.BYTE&&($=n.RGBA8I),W===n.SHORT&&($=n.RGBA16I),W===n.INT&&($=n.RGBA32I)),b===n.RGB&&(W===n.UNSIGNED_INT_5_9_9_9_REV&&($=n.RGB9_E5),W===n.UNSIGNED_INT_10F_11F_11F_REV&&($=n.R11F_G11F_B10F)),b===n.RGBA){const wt=nt?$s:ee.getTransfer(Z);W===n.FLOAT&&($=n.RGBA32F),W===n.HALF_FLOAT&&($=n.RGBA16F),W===n.UNSIGNED_BYTE&&($=wt===oe?n.SRGB8_ALPHA8:n.RGBA8),W===n.UNSIGNED_SHORT_4_4_4_4&&($=n.RGBA4),W===n.UNSIGNED_SHORT_5_5_5_1&&($=n.RGB5_A1)}return($===n.R16F||$===n.R32F||$===n.RG16F||$===n.RG32F||$===n.RGBA16F||$===n.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function E(I,b){let W;return I?b===null||b===Di||b===Wr?W=n.DEPTH24_STENCIL8:b===bn?W=n.DEPTH32F_STENCIL8:b===Gr&&(W=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Di||b===Wr?W=n.DEPTH_COMPONENT24:b===bn?W=n.DEPTH_COMPONENT32F:b===Gr&&(W=n.DEPTH_COMPONENT16),W}function M(I,b){return m(I)===!0||I.isFramebufferTexture&&I.minFilter!==en&&I.minFilter!==En?Math.log2(Math.max(b.width,b.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?b.mipmaps.length:1}function S(I){const b=I.target;b.removeEventListener("dispose",S),C(b),b.isVideoTexture&&u.delete(b)}function T(I){const b=I.target;b.removeEventListener("dispose",T),y(b)}function C(I){const b=i.get(I);if(b.__webglInit===void 0)return;const W=I.source,Z=h.get(W);if(Z){const nt=Z[b.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&x(I),Object.keys(Z).length===0&&h.delete(W)}i.remove(I)}function x(I){const b=i.get(I);n.deleteTexture(b.__webglTexture);const W=I.source,Z=h.get(W);delete Z[b.__cacheKey],a.memory.textures--}function y(I){const b=i.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),i.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(b.__webglFramebuffer[Z]))for(let nt=0;nt<b.__webglFramebuffer[Z].length;nt++)n.deleteFramebuffer(b.__webglFramebuffer[Z][nt]);else n.deleteFramebuffer(b.__webglFramebuffer[Z]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[Z])}else{if(Array.isArray(b.__webglFramebuffer))for(let Z=0;Z<b.__webglFramebuffer.length;Z++)n.deleteFramebuffer(b.__webglFramebuffer[Z]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let Z=0;Z<b.__webglColorRenderbuffer.length;Z++)b.__webglColorRenderbuffer[Z]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[Z]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const W=I.textures;for(let Z=0,nt=W.length;Z<nt;Z++){const $=i.get(W[Z]);$.__webglTexture&&(n.deleteTexture($.__webglTexture),a.memory.textures--),i.remove(W[Z])}i.remove(I)}let L=0;function R(){L=0}function D(){const I=L;return I>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+r.maxTextures),L+=1,I}function P(I){const b=[];return b.push(I.wrapS),b.push(I.wrapT),b.push(I.wrapR||0),b.push(I.magFilter),b.push(I.minFilter),b.push(I.anisotropy),b.push(I.internalFormat),b.push(I.format),b.push(I.type),b.push(I.generateMipmaps),b.push(I.premultiplyAlpha),b.push(I.flipY),b.push(I.unpackAlignment),b.push(I.colorSpace),b.join()}function N(I,b){const W=i.get(I);if(I.isVideoTexture&&Wt(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&W.__version!==I.version){const Z=I.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{F(W,I,b);return}}else I.isExternalTexture&&(W.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,W.__webglTexture,n.TEXTURE0+b)}function k(I,b){const W=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&W.__version!==I.version){F(W,I,b);return}e.bindTexture(n.TEXTURE_2D_ARRAY,W.__webglTexture,n.TEXTURE0+b)}function X(I,b){const W=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&W.__version!==I.version){F(W,I,b);return}e.bindTexture(n.TEXTURE_3D,W.__webglTexture,n.TEXTURE0+b)}function H(I,b){const W=i.get(I);if(I.version>0&&W.__version!==I.version){G(W,I,b);return}e.bindTexture(n.TEXTURE_CUBE_MAP,W.__webglTexture,n.TEXTURE0+b)}const j={[Ys]:n.REPEAT,[Ti]:n.CLAMP_TO_EDGE,[go]:n.MIRRORED_REPEAT},Q={[en]:n.NEAREST,[Xh]:n.NEAREST_MIPMAP_NEAREST,[rs]:n.NEAREST_MIPMAP_LINEAR,[En]:n.LINEAR,[ma]:n.LINEAR_MIPMAP_NEAREST,[Ai]:n.LINEAR_MIPMAP_LINEAR},rt={[Kh]:n.NEVER,[eu]:n.ALWAYS,[jh]:n.LESS,[ff]:n.LEQUAL,[Zh]:n.EQUAL,[tu]:n.GEQUAL,[Jh]:n.GREATER,[Qh]:n.NOTEQUAL};function mt(I,b){if(b.type===bn&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===En||b.magFilter===ma||b.magFilter===rs||b.magFilter===Ai||b.minFilter===En||b.minFilter===ma||b.minFilter===rs||b.minFilter===Ai)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(I,n.TEXTURE_WRAP_S,j[b.wrapS]),n.texParameteri(I,n.TEXTURE_WRAP_T,j[b.wrapT]),(I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY)&&n.texParameteri(I,n.TEXTURE_WRAP_R,j[b.wrapR]),n.texParameteri(I,n.TEXTURE_MAG_FILTER,Q[b.magFilter]),n.texParameteri(I,n.TEXTURE_MIN_FILTER,Q[b.minFilter]),b.compareFunction&&(n.texParameteri(I,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(I,n.TEXTURE_COMPARE_FUNC,rt[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===en||b.minFilter!==rs&&b.minFilter!==Ai||b.type===bn&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){const W=t.get("EXT_texture_filter_anisotropic");n.texParameterf(I,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function Rt(I,b){let W=!1;I.__webglInit===void 0&&(I.__webglInit=!0,b.addEventListener("dispose",S));const Z=b.source;let nt=h.get(Z);nt===void 0&&(nt={},h.set(Z,nt));const $=P(b);if($!==I.__cacheKey){nt[$]===void 0&&(nt[$]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,W=!0),nt[$].usedTimes++;const wt=nt[I.__cacheKey];wt!==void 0&&(nt[I.__cacheKey].usedTimes--,wt.usedTimes===0&&x(b)),I.__cacheKey=$,I.__webglTexture=nt[$].texture}return W}function Lt(I,b,W){return Math.floor(Math.floor(I/W)/b)}function Bt(I,b,W,Z){const $=I.updateRanges;if($.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,b.width,b.height,W,Z,b.data);else{$.sort((at,pt)=>at.start-pt.start);let wt=0;for(let at=1;at<$.length;at++){const pt=$[wt],Nt=$[at],At=pt.start+pt.count,ht=Lt(Nt.start,b.width,4),Vt=Lt(pt.start,b.width,4);Nt.start<=At+1&&ht===Vt&&Lt(Nt.start+Nt.count-1,b.width,4)===ht?pt.count=Math.max(pt.count,Nt.start+Nt.count-pt.start):(++wt,$[wt]=Nt)}$.length=wt+1;const lt=n.getParameter(n.UNPACK_ROW_LENGTH),bt=n.getParameter(n.UNPACK_SKIP_PIXELS),Tt=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,b.width);for(let at=0,pt=$.length;at<pt;at++){const Nt=$[at],At=Math.floor(Nt.start/4),ht=Math.ceil(Nt.count/4),Vt=At%b.width,O=Math.floor(At/b.width),ot=ht,ct=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Vt),n.pixelStorei(n.UNPACK_SKIP_ROWS,O),e.texSubImage2D(n.TEXTURE_2D,0,Vt,O,ot,ct,W,Z,b.data)}I.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,lt),n.pixelStorei(n.UNPACK_SKIP_PIXELS,bt),n.pixelStorei(n.UNPACK_SKIP_ROWS,Tt)}}function F(I,b,W){let Z=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(Z=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(Z=n.TEXTURE_3D);const nt=Rt(I,b),$=b.source;e.bindTexture(Z,I.__webglTexture,n.TEXTURE0+W);const wt=i.get($);if($.version!==wt.__version||nt===!0){e.activeTexture(n.TEXTURE0+W);const lt=ee.getPrimaries(ee.workingColorSpace),bt=b.colorSpace===ti?null:ee.getPrimaries(b.colorSpace),Tt=b.colorSpace===ti||lt===bt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Tt);let at=v(b.image,!1,r.maxTextureSize);at=we(b,at);const pt=s.convert(b.format,b.colorSpace),Nt=s.convert(b.type);let At=A(b.internalFormat,pt,Nt,b.colorSpace,b.isVideoTexture);mt(Z,b);let ht;const Vt=b.mipmaps,O=b.isVideoTexture!==!0,ot=wt.__version===void 0||nt===!0,ct=$.dataReady,xt=M(b,at);if(b.isDepthTexture)At=E(b.format===qr,b.type),ot&&(O?e.texStorage2D(n.TEXTURE_2D,1,At,at.width,at.height):e.texImage2D(n.TEXTURE_2D,0,At,at.width,at.height,0,pt,Nt,null));else if(b.isDataTexture)if(Vt.length>0){O&&ot&&e.texStorage2D(n.TEXTURE_2D,xt,At,Vt[0].width,Vt[0].height);for(let it=0,tt=Vt.length;it<tt;it++)ht=Vt[it],O?ct&&e.texSubImage2D(n.TEXTURE_2D,it,0,0,ht.width,ht.height,pt,Nt,ht.data):e.texImage2D(n.TEXTURE_2D,it,At,ht.width,ht.height,0,pt,Nt,ht.data);b.generateMipmaps=!1}else O?(ot&&e.texStorage2D(n.TEXTURE_2D,xt,At,at.width,at.height),ct&&Bt(b,at,pt,Nt)):e.texImage2D(n.TEXTURE_2D,0,At,at.width,at.height,0,pt,Nt,at.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){O&&ot&&e.texStorage3D(n.TEXTURE_2D_ARRAY,xt,At,Vt[0].width,Vt[0].height,at.depth);for(let it=0,tt=Vt.length;it<tt;it++)if(ht=Vt[it],b.format!==gn)if(pt!==null)if(O){if(ct)if(b.layerUpdates.size>0){const Et=uc(ht.width,ht.height,b.format,b.type);for(const Ht of b.layerUpdates){const fe=ht.data.subarray(Ht*Et/ht.data.BYTES_PER_ELEMENT,(Ht+1)*Et/ht.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,it,0,0,Ht,ht.width,ht.height,1,pt,fe)}b.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,it,0,0,0,ht.width,ht.height,at.depth,pt,ht.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,it,At,ht.width,ht.height,at.depth,0,ht.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else O?ct&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,it,0,0,0,ht.width,ht.height,at.depth,pt,Nt,ht.data):e.texImage3D(n.TEXTURE_2D_ARRAY,it,At,ht.width,ht.height,at.depth,0,pt,Nt,ht.data)}else{O&&ot&&e.texStorage2D(n.TEXTURE_2D,xt,At,Vt[0].width,Vt[0].height);for(let it=0,tt=Vt.length;it<tt;it++)ht=Vt[it],b.format!==gn?pt!==null?O?ct&&e.compressedTexSubImage2D(n.TEXTURE_2D,it,0,0,ht.width,ht.height,pt,ht.data):e.compressedTexImage2D(n.TEXTURE_2D,it,At,ht.width,ht.height,0,ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):O?ct&&e.texSubImage2D(n.TEXTURE_2D,it,0,0,ht.width,ht.height,pt,Nt,ht.data):e.texImage2D(n.TEXTURE_2D,it,At,ht.width,ht.height,0,pt,Nt,ht.data)}else if(b.isDataArrayTexture)if(O){if(ot&&e.texStorage3D(n.TEXTURE_2D_ARRAY,xt,At,at.width,at.height,at.depth),ct)if(b.layerUpdates.size>0){const it=uc(at.width,at.height,b.format,b.type);for(const tt of b.layerUpdates){const Et=at.data.subarray(tt*it/at.data.BYTES_PER_ELEMENT,(tt+1)*it/at.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,tt,at.width,at.height,1,pt,Nt,Et)}b.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,at.width,at.height,at.depth,pt,Nt,at.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,At,at.width,at.height,at.depth,0,pt,Nt,at.data);else if(b.isData3DTexture)O?(ot&&e.texStorage3D(n.TEXTURE_3D,xt,At,at.width,at.height,at.depth),ct&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,at.width,at.height,at.depth,pt,Nt,at.data)):e.texImage3D(n.TEXTURE_3D,0,At,at.width,at.height,at.depth,0,pt,Nt,at.data);else if(b.isFramebufferTexture){if(ot)if(O)e.texStorage2D(n.TEXTURE_2D,xt,At,at.width,at.height);else{let it=at.width,tt=at.height;for(let Et=0;Et<xt;Et++)e.texImage2D(n.TEXTURE_2D,Et,At,it,tt,0,pt,Nt,null),it>>=1,tt>>=1}}else if(Vt.length>0){if(O&&ot){const it=xe(Vt[0]);e.texStorage2D(n.TEXTURE_2D,xt,At,it.width,it.height)}for(let it=0,tt=Vt.length;it<tt;it++)ht=Vt[it],O?ct&&e.texSubImage2D(n.TEXTURE_2D,it,0,0,pt,Nt,ht):e.texImage2D(n.TEXTURE_2D,it,At,pt,Nt,ht);b.generateMipmaps=!1}else if(O){if(ot){const it=xe(at);e.texStorage2D(n.TEXTURE_2D,xt,At,it.width,it.height)}ct&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,pt,Nt,at)}else e.texImage2D(n.TEXTURE_2D,0,At,pt,Nt,at);m(b)&&d(Z),wt.__version=$.version,b.onUpdate&&b.onUpdate(b)}I.__version=b.version}function G(I,b,W){if(b.image.length!==6)return;const Z=Rt(I,b),nt=b.source;e.bindTexture(n.TEXTURE_CUBE_MAP,I.__webglTexture,n.TEXTURE0+W);const $=i.get(nt);if(nt.version!==$.__version||Z===!0){e.activeTexture(n.TEXTURE0+W);const wt=ee.getPrimaries(ee.workingColorSpace),lt=b.colorSpace===ti?null:ee.getPrimaries(b.colorSpace),bt=b.colorSpace===ti||wt===lt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);const Tt=b.isCompressedTexture||b.image[0].isCompressedTexture,at=b.image[0]&&b.image[0].isDataTexture,pt=[];for(let tt=0;tt<6;tt++)!Tt&&!at?pt[tt]=v(b.image[tt],!0,r.maxCubemapSize):pt[tt]=at?b.image[tt].image:b.image[tt],pt[tt]=we(b,pt[tt]);const Nt=pt[0],At=s.convert(b.format,b.colorSpace),ht=s.convert(b.type),Vt=A(b.internalFormat,At,ht,b.colorSpace),O=b.isVideoTexture!==!0,ot=$.__version===void 0||Z===!0,ct=nt.dataReady;let xt=M(b,Nt);mt(n.TEXTURE_CUBE_MAP,b);let it;if(Tt){O&&ot&&e.texStorage2D(n.TEXTURE_CUBE_MAP,xt,Vt,Nt.width,Nt.height);for(let tt=0;tt<6;tt++){it=pt[tt].mipmaps;for(let Et=0;Et<it.length;Et++){const Ht=it[Et];b.format!==gn?At!==null?O?ct&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Et,0,0,Ht.width,Ht.height,At,Ht.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Et,Vt,Ht.width,Ht.height,0,Ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):O?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Et,0,0,Ht.width,Ht.height,At,ht,Ht.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Et,Vt,Ht.width,Ht.height,0,At,ht,Ht.data)}}}else{if(it=b.mipmaps,O&&ot){it.length>0&&xt++;const tt=xe(pt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,xt,Vt,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(at){O?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,pt[tt].width,pt[tt].height,At,ht,pt[tt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Vt,pt[tt].width,pt[tt].height,0,At,ht,pt[tt].data);for(let Et=0;Et<it.length;Et++){const fe=it[Et].image[tt].image;O?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Et+1,0,0,fe.width,fe.height,At,ht,fe.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Et+1,Vt,fe.width,fe.height,0,At,ht,fe.data)}}else{O?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,At,ht,pt[tt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Vt,At,ht,pt[tt]);for(let Et=0;Et<it.length;Et++){const Ht=it[Et];O?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Et+1,0,0,At,ht,Ht.image[tt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Et+1,Vt,At,ht,Ht.image[tt])}}}m(b)&&d(n.TEXTURE_CUBE_MAP),$.__version=nt.version,b.onUpdate&&b.onUpdate(b)}I.__version=b.version}function K(I,b,W,Z,nt,$){const wt=s.convert(W.format,W.colorSpace),lt=s.convert(W.type),bt=A(W.internalFormat,wt,lt,W.colorSpace),Tt=i.get(b),at=i.get(W);if(at.__renderTarget=b,!Tt.__hasExternalTextures){const pt=Math.max(1,b.width>>$),Nt=Math.max(1,b.height>>$);nt===n.TEXTURE_3D||nt===n.TEXTURE_2D_ARRAY?e.texImage3D(nt,$,bt,pt,Nt,b.depth,0,wt,lt,null):e.texImage2D(nt,$,bt,pt,Nt,0,wt,lt,null)}e.bindFramebuffer(n.FRAMEBUFFER,I),vt(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Z,nt,at.__webglTexture,0,ie(b)):(nt===n.TEXTURE_2D||nt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Z,nt,at.__webglTexture,$),e.bindFramebuffer(n.FRAMEBUFFER,null)}function et(I,b,W){if(n.bindRenderbuffer(n.RENDERBUFFER,I),b.depthBuffer){const Z=b.depthTexture,nt=Z&&Z.isDepthTexture?Z.type:null,$=E(b.stencilBuffer,nt),wt=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,lt=ie(b);vt(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,lt,$,b.width,b.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,lt,$,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,$,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,wt,n.RENDERBUFFER,I)}else{const Z=b.textures;for(let nt=0;nt<Z.length;nt++){const $=Z[nt],wt=s.convert($.format,$.colorSpace),lt=s.convert($.type),bt=A($.internalFormat,wt,lt,$.colorSpace),Tt=ie(b);W&&vt(b)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Tt,bt,b.width,b.height):vt(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Tt,bt,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,bt,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function J(I,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,I),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Z=i.get(b.depthTexture);Z.__renderTarget=b,(!Z.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),N(b.depthTexture,0);const nt=Z.__webglTexture,$=ie(b);if(b.depthTexture.format===Xr)vt(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,nt,0,$):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,nt,0);else if(b.depthTexture.format===qr)vt(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,nt,0,$):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,nt,0);else throw new Error("Unknown depthTexture format")}function Mt(I){const b=i.get(I),W=I.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==I.depthTexture){const Z=I.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),Z){const nt=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,Z.removeEventListener("dispose",nt)};Z.addEventListener("dispose",nt),b.__depthDisposeCallback=nt}b.__boundDepthTexture=Z}if(I.depthTexture&&!b.__autoAllocateDepthBuffer){if(W)throw new Error("target.depthTexture not supported in Cube render targets");const Z=I.texture.mipmaps;Z&&Z.length>0?J(b.__webglFramebuffer[0],I):J(b.__webglFramebuffer,I)}else if(W){b.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(e.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[Z]),b.__webglDepthbuffer[Z]===void 0)b.__webglDepthbuffer[Z]=n.createRenderbuffer(),et(b.__webglDepthbuffer[Z],I,!1);else{const nt=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,$=b.__webglDepthbuffer[Z];n.bindRenderbuffer(n.RENDERBUFFER,$),n.framebufferRenderbuffer(n.FRAMEBUFFER,nt,n.RENDERBUFFER,$)}}else{const Z=I.texture.mipmaps;if(Z&&Z.length>0?e.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),et(b.__webglDepthbuffer,I,!1);else{const nt=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,$=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,$),n.framebufferRenderbuffer(n.FRAMEBUFFER,nt,n.RENDERBUFFER,$)}}e.bindFramebuffer(n.FRAMEBUFFER,null)}function Ft(I,b,W){const Z=i.get(I);b!==void 0&&K(Z.__webglFramebuffer,I,I.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),W!==void 0&&Mt(I)}function U(I){const b=I.texture,W=i.get(I),Z=i.get(b);I.addEventListener("dispose",T);const nt=I.textures,$=I.isWebGLCubeRenderTarget===!0,wt=nt.length>1;if(wt||(Z.__webglTexture===void 0&&(Z.__webglTexture=n.createTexture()),Z.__version=b.version,a.memory.textures++),$){W.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(b.mipmaps&&b.mipmaps.length>0){W.__webglFramebuffer[lt]=[];for(let bt=0;bt<b.mipmaps.length;bt++)W.__webglFramebuffer[lt][bt]=n.createFramebuffer()}else W.__webglFramebuffer[lt]=n.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){W.__webglFramebuffer=[];for(let lt=0;lt<b.mipmaps.length;lt++)W.__webglFramebuffer[lt]=n.createFramebuffer()}else W.__webglFramebuffer=n.createFramebuffer();if(wt)for(let lt=0,bt=nt.length;lt<bt;lt++){const Tt=i.get(nt[lt]);Tt.__webglTexture===void 0&&(Tt.__webglTexture=n.createTexture(),a.memory.textures++)}if(I.samples>0&&vt(I)===!1){W.__webglMultisampledFramebuffer=n.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let lt=0;lt<nt.length;lt++){const bt=nt[lt];W.__webglColorRenderbuffer[lt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,W.__webglColorRenderbuffer[lt]);const Tt=s.convert(bt.format,bt.colorSpace),at=s.convert(bt.type),pt=A(bt.internalFormat,Tt,at,bt.colorSpace,I.isXRRenderTarget===!0),Nt=ie(I);n.renderbufferStorageMultisample(n.RENDERBUFFER,Nt,pt,I.width,I.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.RENDERBUFFER,W.__webglColorRenderbuffer[lt])}n.bindRenderbuffer(n.RENDERBUFFER,null),I.depthBuffer&&(W.__webglDepthRenderbuffer=n.createRenderbuffer(),et(W.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if($){e.bindTexture(n.TEXTURE_CUBE_MAP,Z.__webglTexture),mt(n.TEXTURE_CUBE_MAP,b);for(let lt=0;lt<6;lt++)if(b.mipmaps&&b.mipmaps.length>0)for(let bt=0;bt<b.mipmaps.length;bt++)K(W.__webglFramebuffer[lt][bt],I,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,bt);else K(W.__webglFramebuffer[lt],I,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);m(b)&&d(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(wt){for(let lt=0,bt=nt.length;lt<bt;lt++){const Tt=nt[lt],at=i.get(Tt);let pt=n.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(pt=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(pt,at.__webglTexture),mt(pt,Tt),K(W.__webglFramebuffer,I,Tt,n.COLOR_ATTACHMENT0+lt,pt,0),m(Tt)&&d(pt)}e.unbindTexture()}else{let lt=n.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(lt=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(lt,Z.__webglTexture),mt(lt,b),b.mipmaps&&b.mipmaps.length>0)for(let bt=0;bt<b.mipmaps.length;bt++)K(W.__webglFramebuffer[bt],I,b,n.COLOR_ATTACHMENT0,lt,bt);else K(W.__webglFramebuffer,I,b,n.COLOR_ATTACHMENT0,lt,0);m(b)&&d(lt),e.unbindTexture()}I.depthBuffer&&Mt(I)}function Jt(I){const b=I.textures;for(let W=0,Z=b.length;W<Z;W++){const nt=b[W];if(m(nt)){const $=_(I),wt=i.get(nt).__webglTexture;e.bindTexture($,wt),d($),e.unbindTexture()}}}const It=[],St=[];function _t(I){if(I.samples>0){if(vt(I)===!1){const b=I.textures,W=I.width,Z=I.height;let nt=n.COLOR_BUFFER_BIT;const $=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,wt=i.get(I),lt=b.length>1;if(lt)for(let Tt=0;Tt<b.length;Tt++)e.bindFramebuffer(n.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Tt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,wt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Tt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,wt.__webglMultisampledFramebuffer);const bt=I.texture.mipmaps;bt&&bt.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,wt.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,wt.__webglFramebuffer);for(let Tt=0;Tt<b.length;Tt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(nt|=n.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(nt|=n.STENCIL_BUFFER_BIT)),lt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,wt.__webglColorRenderbuffer[Tt]);const at=i.get(b[Tt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,at,0)}n.blitFramebuffer(0,0,W,Z,0,0,W,Z,nt,n.NEAREST),l===!0&&(It.length=0,St.length=0,It.push(n.COLOR_ATTACHMENT0+Tt),I.depthBuffer&&I.resolveDepthBuffer===!1&&(It.push($),St.push($),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,St)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,It))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),lt)for(let Tt=0;Tt<b.length;Tt++){e.bindFramebuffer(n.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Tt,n.RENDERBUFFER,wt.__webglColorRenderbuffer[Tt]);const at=i.get(b[Tt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,wt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Tt,n.TEXTURE_2D,at,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,wt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&l){const b=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function ie(I){return Math.min(r.maxSamples,I.samples)}function vt(I){const b=i.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Wt(I){const b=a.render.frame;u.get(I)!==b&&(u.set(I,b),I.update())}function we(I,b){const W=I.colorSpace,Z=I.format,nt=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||W!==mr&&W!==ti&&(ee.getTransfer(W)===oe?(Z!==gn||nt!==An)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",W)),b}function xe(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=D,this.resetTextureUnits=R,this.setTexture2D=N,this.setTexture2DArray=k,this.setTexture3D=X,this.setTextureCube=H,this.rebindTextures=Ft,this.setupRenderTarget=U,this.updateRenderTargetMipmap=Jt,this.updateMultisampleRenderTarget=_t,this.setupDepthRenderbuffer=Mt,this.setupFrameBufferTexture=K,this.useMultisampledRTT=vt}function xg(n,t){function e(i,r=ti){let s;const a=ee.getTransfer(r);if(i===An)return n.UNSIGNED_BYTE;if(i===sl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===al)return n.UNSIGNED_SHORT_5_5_5_1;if(i===rf)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===sf)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===ef)return n.BYTE;if(i===nf)return n.SHORT;if(i===Gr)return n.UNSIGNED_SHORT;if(i===rl)return n.INT;if(i===Di)return n.UNSIGNED_INT;if(i===bn)return n.FLOAT;if(i===jr)return n.HALF_FLOAT;if(i===af)return n.ALPHA;if(i===of)return n.RGB;if(i===gn)return n.RGBA;if(i===Xr)return n.DEPTH_COMPONENT;if(i===qr)return n.DEPTH_STENCIL;if(i===ol)return n.RED;if(i===ll)return n.RED_INTEGER;if(i===lf)return n.RG;if(i===cl)return n.RG_INTEGER;if(i===fl)return n.RGBA_INTEGER;if(i===Fs||i===Os||i===Bs||i===zs)if(a===oe)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===Fs)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Os)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Bs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===zs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===Fs)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Os)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Bs)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===zs)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===_o||i===vo||i===xo||i===Mo)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===_o)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===vo)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===xo)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Mo)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===So||i===yo||i===Eo)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===So||i===yo)return a===oe?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===Eo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===bo||i===To||i===Ao||i===wo||i===Ro||i===Co||i===Po||i===Lo||i===Do||i===Io||i===Uo||i===No||i===Fo||i===Oo)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===bo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===To)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ao)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===wo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ro)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Co)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Po)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Lo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Do)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Io)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Uo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===No)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Fo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Oo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Bo||i===zo||i===ko)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===Bo)return a===oe?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===zo)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===ko)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ho||i===Vo||i===Go||i===Wo)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===Ho)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Vo)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Go)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Wo)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Wr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}const Mg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Sg=`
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

}`;class yg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const i=new bf(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new ci({vertexShader:Mg,fragmentShader:Sg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new le(new Rn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Eg extends vr{constructor(t,e){super();const i=this;let r=null,s=1,a=null,o="local-floor",l=1,c=null,u=null,f=null,h=null,p=null,g=null;const v=typeof XRWebGLBinding<"u",m=new yg,d={},_=e.getContextAttributes();let A=null,E=null;const M=[],S=[],T=new ne;let C=null;const x=new ln;x.viewport=new ve;const y=new ln;y.viewport=new ve;const L=[x,y],R=new Wu;let D=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(F){let G=M[F];return G===void 0&&(G=new Oa,M[F]=G),G.getTargetRaySpace()},this.getControllerGrip=function(F){let G=M[F];return G===void 0&&(G=new Oa,M[F]=G),G.getGripSpace()},this.getHand=function(F){let G=M[F];return G===void 0&&(G=new Oa,M[F]=G),G.getHandSpace()};function N(F){const G=S.indexOf(F.inputSource);if(G===-1)return;const K=M[G];K!==void 0&&(K.update(F.inputSource,F.frame,c||a),K.dispatchEvent({type:F.type,data:F.inputSource}))}function k(){r.removeEventListener("select",N),r.removeEventListener("selectstart",N),r.removeEventListener("selectend",N),r.removeEventListener("squeeze",N),r.removeEventListener("squeezestart",N),r.removeEventListener("squeezeend",N),r.removeEventListener("end",k),r.removeEventListener("inputsourceschange",X);for(let F=0;F<M.length;F++){const G=S[F];G!==null&&(S[F]=null,M[F].disconnect(G))}D=null,P=null,m.reset();for(const F in d)delete d[F];t.setRenderTarget(A),p=null,h=null,f=null,r=null,E=null,Bt.stop(),i.isPresenting=!1,t.setPixelRatio(C),t.setSize(T.width,T.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(F){s=F,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(F){o=F,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(F){c=F},this.getBaseLayer=function(){return h!==null?h:p},this.getBinding=function(){return f===null&&v&&(f=new XRWebGLBinding(r,e)),f},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(F){if(r=F,r!==null){if(A=t.getRenderTarget(),r.addEventListener("select",N),r.addEventListener("selectstart",N),r.addEventListener("selectend",N),r.addEventListener("squeeze",N),r.addEventListener("squeezestart",N),r.addEventListener("squeezeend",N),r.addEventListener("end",k),r.addEventListener("inputsourceschange",X),_.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(T),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let K=null,et=null,J=null;_.depth&&(J=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,K=_.stencil?qr:Xr,et=_.stencil?Wr:Di);const Mt={colorFormat:e.RGBA8,depthFormat:J,scaleFactor:s};f=this.getBinding(),h=f.createProjectionLayer(Mt),r.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),E=new Ii(h.textureWidth,h.textureHeight,{format:gn,type:An,depthTexture:new Ef(h.textureWidth,h.textureHeight,et,void 0,void 0,void 0,void 0,void 0,void 0,K),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{const K={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(r,e,K),r.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),E=new Ii(p.framebufferWidth,p.framebufferHeight,{format:gn,type:An,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await r.requestReferenceSpace(o),Bt.setContext(r),Bt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function X(F){for(let G=0;G<F.removed.length;G++){const K=F.removed[G],et=S.indexOf(K);et>=0&&(S[et]=null,M[et].disconnect(K))}for(let G=0;G<F.added.length;G++){const K=F.added[G];let et=S.indexOf(K);if(et===-1){for(let Mt=0;Mt<M.length;Mt++)if(Mt>=S.length){S.push(K),et=Mt;break}else if(S[Mt]===null){S[Mt]=K,et=Mt;break}if(et===-1)break}const J=M[et];J&&J.connect(K)}}const H=new V,j=new V;function Q(F,G,K){H.setFromMatrixPosition(G.matrixWorld),j.setFromMatrixPosition(K.matrixWorld);const et=H.distanceTo(j),J=G.projectionMatrix.elements,Mt=K.projectionMatrix.elements,Ft=J[14]/(J[10]-1),U=J[14]/(J[10]+1),Jt=(J[9]+1)/J[5],It=(J[9]-1)/J[5],St=(J[8]-1)/J[0],_t=(Mt[8]+1)/Mt[0],ie=Ft*St,vt=Ft*_t,Wt=et/(-St+_t),we=Wt*-St;if(G.matrixWorld.decompose(F.position,F.quaternion,F.scale),F.translateX(we),F.translateZ(Wt),F.matrixWorld.compose(F.position,F.quaternion,F.scale),F.matrixWorldInverse.copy(F.matrixWorld).invert(),J[10]===-1)F.projectionMatrix.copy(G.projectionMatrix),F.projectionMatrixInverse.copy(G.projectionMatrixInverse);else{const xe=Ft+Wt,I=U+Wt,b=ie-we,W=vt+(et-we),Z=Jt*U/I*xe,nt=It*U/I*xe;F.projectionMatrix.makePerspective(b,W,Z,nt,xe,I),F.projectionMatrixInverse.copy(F.projectionMatrix).invert()}}function rt(F,G){G===null?F.matrixWorld.copy(F.matrix):F.matrixWorld.multiplyMatrices(G.matrixWorld,F.matrix),F.matrixWorldInverse.copy(F.matrixWorld).invert()}this.updateCamera=function(F){if(r===null)return;let G=F.near,K=F.far;m.texture!==null&&(m.depthNear>0&&(G=m.depthNear),m.depthFar>0&&(K=m.depthFar)),R.near=y.near=x.near=G,R.far=y.far=x.far=K,(D!==R.near||P!==R.far)&&(r.updateRenderState({depthNear:R.near,depthFar:R.far}),D=R.near,P=R.far),R.layers.mask=F.layers.mask|6,x.layers.mask=R.layers.mask&3,y.layers.mask=R.layers.mask&5;const et=F.parent,J=R.cameras;rt(R,et);for(let Mt=0;Mt<J.length;Mt++)rt(J[Mt],et);J.length===2?Q(R,x,y):R.projectionMatrix.copy(x.projectionMatrix),mt(F,R,et)};function mt(F,G,K){K===null?F.matrix.copy(G.matrixWorld):(F.matrix.copy(K.matrixWorld),F.matrix.invert(),F.matrix.multiply(G.matrixWorld)),F.matrix.decompose(F.position,F.quaternion,F.scale),F.updateMatrixWorld(!0),F.projectionMatrix.copy(G.projectionMatrix),F.projectionMatrixInverse.copy(G.projectionMatrixInverse),F.isPerspectiveCamera&&(F.fov=Xo*2*Math.atan(1/F.projectionMatrix.elements[5]),F.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(h===null&&p===null))return l},this.setFoveation=function(F){l=F,h!==null&&(h.fixedFoveation=F),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=F)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(R)},this.getCameraTexture=function(F){return d[F]};let Rt=null;function Lt(F,G){if(u=G.getViewerPose(c||a),g=G,u!==null){const K=u.views;p!==null&&(t.setRenderTargetFramebuffer(E,p.framebuffer),t.setRenderTarget(E));let et=!1;K.length!==R.cameras.length&&(R.cameras.length=0,et=!0);for(let U=0;U<K.length;U++){const Jt=K[U];let It=null;if(p!==null)It=p.getViewport(Jt);else{const _t=f.getViewSubImage(h,Jt);It=_t.viewport,U===0&&(t.setRenderTargetTextures(E,_t.colorTexture,_t.depthStencilTexture),t.setRenderTarget(E))}let St=L[U];St===void 0&&(St=new ln,St.layers.enable(U),St.viewport=new ve,L[U]=St),St.matrix.fromArray(Jt.transform.matrix),St.matrix.decompose(St.position,St.quaternion,St.scale),St.projectionMatrix.fromArray(Jt.projectionMatrix),St.projectionMatrixInverse.copy(St.projectionMatrix).invert(),St.viewport.set(It.x,It.y,It.width,It.height),U===0&&(R.matrix.copy(St.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),et===!0&&R.cameras.push(St)}const J=r.enabledFeatures;if(J&&J.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&v){f=i.getBinding();const U=f.getDepthInformation(K[0]);U&&U.isValid&&U.texture&&m.init(U,r.renderState)}if(J&&J.includes("camera-access")&&v){t.state.unbindTexture(),f=i.getBinding();for(let U=0;U<K.length;U++){const Jt=K[U].camera;if(Jt){let It=d[Jt];It||(It=new bf,d[Jt]=It);const St=f.getCameraImage(Jt);It.sourceTexture=St}}}}for(let K=0;K<M.length;K++){const et=S[K],J=M[K];et!==null&&J!==void 0&&J.update(et,G,c||a)}Rt&&Rt(F,G),G.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:G}),g=null}const Bt=new wf;Bt.setAnimationLoop(Lt),this.setAnimationLoop=function(F){Rt=F},this.dispose=function(){}}}const vi=new wn,bg=new he;function Tg(n,t){function e(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function i(m,d){d.color.getRGB(m.fogColor.value,vf(n)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function r(m,d,_,A,E){d.isMeshBasicMaterial||d.isMeshLambertMaterial?s(m,d):d.isMeshToonMaterial?(s(m,d),f(m,d)):d.isMeshPhongMaterial?(s(m,d),u(m,d)):d.isMeshStandardMaterial?(s(m,d),h(m,d),d.isMeshPhysicalMaterial&&p(m,d,E)):d.isMeshMatcapMaterial?(s(m,d),g(m,d)):d.isMeshDepthMaterial?s(m,d):d.isMeshDistanceMaterial?(s(m,d),v(m,d)):d.isMeshNormalMaterial?s(m,d):d.isLineBasicMaterial?(a(m,d),d.isLineDashedMaterial&&o(m,d)):d.isPointsMaterial?l(m,d,_,A):d.isSpriteMaterial?c(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function s(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,e(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,e(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===De&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,e(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===De&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,e(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,e(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);const _=t.get(d),A=_.envMap,E=_.envMapRotation;A&&(m.envMap.value=A,vi.copy(E),vi.x*=-1,vi.y*=-1,vi.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(vi.y*=-1,vi.z*=-1),m.envMapRotation.value.setFromMatrix4(bg.makeRotationFromEuler(vi)),m.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap&&(m.lightMap.value=d.lightMap,m.lightMapIntensity.value=d.lightMapIntensity,e(d.lightMap,m.lightMapTransform)),d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,m.aoMapTransform))}function a(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,e(d.map,m.mapTransform))}function o(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function l(m,d,_,A){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*_,m.scale.value=A*.5,d.map&&(m.map.value=d.map,e(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function c(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,e(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function u(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function f(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function h(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,m.roughnessMapTransform)),d.envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function p(m,d,_){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===De&&m.clearcoatNormalScale.value.negate())),d.dispersion>0&&(m.dispersion.value=d.dispersion),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,d){d.matcap&&(m.matcap.value=d.matcap)}function v(m,d){const _=t.get(d).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function Ag(n,t,e,i){let r={},s={},a=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(_,A){const E=A.program;i.uniformBlockBinding(_,E)}function c(_,A){let E=r[_.id];E===void 0&&(g(_),E=u(_),r[_.id]=E,_.addEventListener("dispose",m));const M=A.program;i.updateUBOMapping(_,M);const S=t.render.frame;s[_.id]!==S&&(h(_),s[_.id]=S)}function u(_){const A=f();_.__bindingPointIndex=A;const E=n.createBuffer(),M=_.__size,S=_.usage;return n.bindBuffer(n.UNIFORM_BUFFER,E),n.bufferData(n.UNIFORM_BUFFER,M,S),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,A,E),E}function f(){for(let _=0;_<o;_++)if(a.indexOf(_)===-1)return a.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(_){const A=r[_.id],E=_.uniforms,M=_.__cache;n.bindBuffer(n.UNIFORM_BUFFER,A);for(let S=0,T=E.length;S<T;S++){const C=Array.isArray(E[S])?E[S]:[E[S]];for(let x=0,y=C.length;x<y;x++){const L=C[x];if(p(L,S,x,M)===!0){const R=L.__offset,D=Array.isArray(L.value)?L.value:[L.value];let P=0;for(let N=0;N<D.length;N++){const k=D[N],X=v(k);typeof k=="number"||typeof k=="boolean"?(L.__data[0]=k,n.bufferSubData(n.UNIFORM_BUFFER,R+P,L.__data)):k.isMatrix3?(L.__data[0]=k.elements[0],L.__data[1]=k.elements[1],L.__data[2]=k.elements[2],L.__data[3]=0,L.__data[4]=k.elements[3],L.__data[5]=k.elements[4],L.__data[6]=k.elements[5],L.__data[7]=0,L.__data[8]=k.elements[6],L.__data[9]=k.elements[7],L.__data[10]=k.elements[8],L.__data[11]=0):(k.toArray(L.__data,P),P+=X.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,R,L.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(_,A,E,M){const S=_.value,T=A+"_"+E;if(M[T]===void 0)return typeof S=="number"||typeof S=="boolean"?M[T]=S:M[T]=S.clone(),!0;{const C=M[T];if(typeof S=="number"||typeof S=="boolean"){if(C!==S)return M[T]=S,!0}else if(C.equals(S)===!1)return C.copy(S),!0}return!1}function g(_){const A=_.uniforms;let E=0;const M=16;for(let T=0,C=A.length;T<C;T++){const x=Array.isArray(A[T])?A[T]:[A[T]];for(let y=0,L=x.length;y<L;y++){const R=x[y],D=Array.isArray(R.value)?R.value:[R.value];for(let P=0,N=D.length;P<N;P++){const k=D[P],X=v(k),H=E%M,j=H%X.boundary,Q=H+j;E+=j,Q!==0&&M-Q<X.storage&&(E+=M-Q),R.__data=new Float32Array(X.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=E,E+=X.storage}}}const S=E%M;return S>0&&(E+=M-S),_.__size=E,_.__cache={},this}function v(_){const A={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(A.boundary=4,A.storage=4):_.isVector2?(A.boundary=8,A.storage=8):_.isVector3||_.isColor?(A.boundary=16,A.storage=12):_.isVector4?(A.boundary=16,A.storage=16):_.isMatrix3?(A.boundary=48,A.storage=48):_.isMatrix4?(A.boundary=64,A.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),A}function m(_){const A=_.target;A.removeEventListener("dispose",m);const E=a.indexOf(A.__bindingPointIndex);a.splice(E,1),n.deleteBuffer(r[A.id]),delete r[A.id],delete s[A.id]}function d(){for(const _ in r)n.deleteBuffer(r[_]);a=[],r={},s={}}return{bind:l,update:c,dispose:d}}class wg{constructor(t={}){const{canvas:e=ru(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:h=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,d=null;const _=[],A=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=si,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const E=this;let M=!1;this._outputColorSpace=qe;let S=0,T=0,C=null,x=-1,y=null;const L=new ve,R=new ve;let D=null;const P=new jt(0);let N=0,k=e.width,X=e.height,H=1,j=null,Q=null;const rt=new ve(0,0,k,X),mt=new ve(0,0,k,X);let Rt=!1;const Lt=new dl;let Bt=!1,F=!1;const G=new he,K=new V,et=new ve,J={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Mt=!1;function Ft(){return C===null?H:1}let U=i;function Jt(w,B){return e.getContext(w,B)}try{const w={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${nl}`),e.addEventListener("webglcontextlost",ct,!1),e.addEventListener("webglcontextrestored",xt,!1),e.addEventListener("webglcontextcreationerror",it,!1),U===null){const B="webgl2";if(U=Jt(B,w),U===null)throw Jt(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let It,St,_t,ie,vt,Wt,we,xe,I,b,W,Z,nt,$,wt,lt,bt,Tt,at,pt,Nt,At,ht,Vt;function O(){It=new O0(U),It.init(),At=new xg(U,It),St=new P0(U,It,t,At),_t=new _g(U,It),St.reversedDepthBuffer&&h&&_t.buffers.depth.setReversed(!0),ie=new k0(U),vt=new rg,Wt=new vg(U,It,_t,vt,St,At,ie),we=new D0(E),xe=new F0(E),I=new qu(U),ht=new R0(U,I),b=new B0(U,I,ie,ht),W=new V0(U,b,I,ie),at=new H0(U,St,Wt),lt=new L0(vt),Z=new ig(E,we,xe,It,St,ht,lt),nt=new Tg(E,vt),$=new ag,wt=new ug(It),Tt=new w0(E,we,xe,_t,W,p,l),bt=new mg(E,W,St),Vt=new Ag(U,ie,St,_t),pt=new C0(U,It,ie),Nt=new z0(U,It,ie),ie.programs=Z.programs,E.capabilities=St,E.extensions=It,E.properties=vt,E.renderLists=$,E.shadowMap=bt,E.state=_t,E.info=ie}O();const ot=new Eg(E,U);this.xr=ot,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const w=It.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=It.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(w){w!==void 0&&(H=w,this.setSize(k,X,!1))},this.getSize=function(w){return w.set(k,X)},this.setSize=function(w,B,q=!0){if(ot.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=w,X=B,e.width=Math.floor(w*H),e.height=Math.floor(B*H),q===!0&&(e.style.width=w+"px",e.style.height=B+"px"),this.setViewport(0,0,w,B)},this.getDrawingBufferSize=function(w){return w.set(k*H,X*H).floor()},this.setDrawingBufferSize=function(w,B,q){k=w,X=B,H=q,e.width=Math.floor(w*q),e.height=Math.floor(B*q),this.setViewport(0,0,w,B)},this.getCurrentViewport=function(w){return w.copy(L)},this.getViewport=function(w){return w.copy(rt)},this.setViewport=function(w,B,q,Y){w.isVector4?rt.set(w.x,w.y,w.z,w.w):rt.set(w,B,q,Y),_t.viewport(L.copy(rt).multiplyScalar(H).round())},this.getScissor=function(w){return w.copy(mt)},this.setScissor=function(w,B,q,Y){w.isVector4?mt.set(w.x,w.y,w.z,w.w):mt.set(w,B,q,Y),_t.scissor(R.copy(mt).multiplyScalar(H).round())},this.getScissorTest=function(){return Rt},this.setScissorTest=function(w){_t.setScissorTest(Rt=w)},this.setOpaqueSort=function(w){j=w},this.setTransparentSort=function(w){Q=w},this.getClearColor=function(w){return w.copy(Tt.getClearColor())},this.setClearColor=function(){Tt.setClearColor(...arguments)},this.getClearAlpha=function(){return Tt.getClearAlpha()},this.setClearAlpha=function(){Tt.setClearAlpha(...arguments)},this.clear=function(w=!0,B=!0,q=!0){let Y=0;if(w){let z=!1;if(C!==null){const st=C.texture.format;z=st===fl||st===cl||st===ll}if(z){const st=C.texture.type,ut=st===An||st===Di||st===Gr||st===Wr||st===sl||st===al,yt=Tt.getClearColor(),gt=Tt.getClearAlpha(),Ut=yt.r,Ot=yt.g,Ct=yt.b;ut?(g[0]=Ut,g[1]=Ot,g[2]=Ct,g[3]=gt,U.clearBufferuiv(U.COLOR,0,g)):(v[0]=Ut,v[1]=Ot,v[2]=Ct,v[3]=gt,U.clearBufferiv(U.COLOR,0,v))}else Y|=U.COLOR_BUFFER_BIT}B&&(Y|=U.DEPTH_BUFFER_BIT),q&&(Y|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ct,!1),e.removeEventListener("webglcontextrestored",xt,!1),e.removeEventListener("webglcontextcreationerror",it,!1),Tt.dispose(),$.dispose(),wt.dispose(),vt.dispose(),we.dispose(),xe.dispose(),W.dispose(),ht.dispose(),Vt.dispose(),Z.dispose(),ot.dispose(),ot.removeEventListener("sessionstart",vn),ot.removeEventListener("sessionend",El),hi.stop()};function ct(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),M=!0}function xt(){console.log("THREE.WebGLRenderer: Context Restored."),M=!1;const w=ie.autoReset,B=bt.enabled,q=bt.autoUpdate,Y=bt.needsUpdate,z=bt.type;O(),ie.autoReset=w,bt.enabled=B,bt.autoUpdate=q,bt.needsUpdate=Y,bt.type=z}function it(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function tt(w){const B=w.target;B.removeEventListener("dispose",tt),Et(B)}function Et(w){Ht(w),vt.remove(w)}function Ht(w){const B=vt.get(w).programs;B!==void 0&&(B.forEach(function(q){Z.releaseProgram(q)}),w.isShaderMaterial&&Z.releaseShaderCache(w))}this.renderBufferDirect=function(w,B,q,Y,z,st){B===null&&(B=J);const ut=z.isMesh&&z.matrixWorld.determinant()<0,yt=nh(w,B,q,Y,z);_t.setMaterial(Y,ut);let gt=q.index,Ut=1;if(Y.wireframe===!0){if(gt=b.getWireframeAttribute(q),gt===void 0)return;Ut=2}const Ot=q.drawRange,Ct=q.attributes.position;let $t=Ot.start*Ut,ae=(Ot.start+Ot.count)*Ut;st!==null&&($t=Math.max($t,st.start*Ut),ae=Math.min(ae,(st.start+st.count)*Ut)),gt!==null?($t=Math.max($t,0),ae=Math.min(ae,gt.count)):Ct!=null&&($t=Math.max($t,0),ae=Math.min(ae,Ct.count));const _e=ae-$t;if(_e<0||_e===1/0)return;ht.setup(z,Y,yt,q,gt);let ue,ce=pt;if(gt!==null&&(ue=I.get(gt),ce=Nt,ce.setIndex(ue)),z.isMesh)Y.wireframe===!0?(_t.setLineWidth(Y.wireframeLinewidth*Ft()),ce.setMode(U.LINES)):ce.setMode(U.TRIANGLES);else if(z.isLine){let Dt=Y.linewidth;Dt===void 0&&(Dt=1),_t.setLineWidth(Dt*Ft()),z.isLineSegments?ce.setMode(U.LINES):z.isLineLoop?ce.setMode(U.LINE_LOOP):ce.setMode(U.LINE_STRIP)}else z.isPoints?ce.setMode(U.POINTS):z.isSprite&&ce.setMode(U.TRIANGLES);if(z.isBatchedMesh)if(z._multiDrawInstances!==null)Yr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ce.renderMultiDrawInstances(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount,z._multiDrawInstances);else if(It.get("WEBGL_multi_draw"))ce.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else{const Dt=z._multiDrawStarts,pe=z._multiDrawCounts,Qt=z._multiDrawCount,je=gt?I.get(gt).bytesPerElement:1,Oi=vt.get(Y).currentProgram.getUniforms();for(let Ze=0;Ze<Qt;Ze++)Oi.setValue(U,"_gl_DrawID",Ze),ce.render(Dt[Ze]/je,pe[Ze])}else if(z.isInstancedMesh)ce.renderInstances($t,_e,z.count);else if(q.isInstancedBufferGeometry){const Dt=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,pe=Math.min(q.instanceCount,Dt);ce.renderInstances($t,_e,pe)}else ce.render($t,_e)};function fe(w,B,q){w.transparent===!0&&w.side===tn&&w.forceSinglePass===!1?(w.side=De,w.needsUpdate=!0,ns(w,B,q),w.side=li,w.needsUpdate=!0,ns(w,B,q),w.side=tn):ns(w,B,q)}this.compile=function(w,B,q=null){q===null&&(q=w),d=wt.get(q),d.init(B),A.push(d),q.traverseVisible(function(z){z.isLight&&z.layers.test(B.layers)&&(d.pushLight(z),z.castShadow&&d.pushShadow(z))}),w!==q&&w.traverseVisible(function(z){z.isLight&&z.layers.test(B.layers)&&(d.pushLight(z),z.castShadow&&d.pushShadow(z))}),d.setupLights();const Y=new Set;return w.traverse(function(z){if(!(z.isMesh||z.isPoints||z.isLine||z.isSprite))return;const st=z.material;if(st)if(Array.isArray(st))for(let ut=0;ut<st.length;ut++){const yt=st[ut];fe(yt,q,z),Y.add(yt)}else fe(st,q,z),Y.add(st)}),d=A.pop(),Y},this.compileAsync=function(w,B,q=null){const Y=this.compile(w,B,q);return new Promise(z=>{function st(){if(Y.forEach(function(ut){vt.get(ut).currentProgram.isReady()&&Y.delete(ut)}),Y.size===0){z(w);return}setTimeout(st,10)}It.get("KHR_parallel_shader_compile")!==null?st():setTimeout(st,10)})};let re=null;function Ln(w){re&&re(w)}function vn(){hi.stop()}function El(){hi.start()}const hi=new wf;hi.setAnimationLoop(Ln),typeof self<"u"&&hi.setContext(self),this.setAnimationLoop=function(w){re=w,ot.setAnimationLoop(w),w===null?hi.stop():hi.start()},ot.addEventListener("sessionstart",vn),ot.addEventListener("sessionend",El),this.render=function(w,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(M===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),ot.enabled===!0&&ot.isPresenting===!0&&(ot.cameraAutoUpdate===!0&&ot.updateCamera(B),B=ot.getCamera()),w.isScene===!0&&w.onBeforeRender(E,w,B,C),d=wt.get(w,A.length),d.init(B),A.push(d),G.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),Lt.setFromProjectionMatrix(G,Tn,B.reversedDepth),F=this.localClippingEnabled,Bt=lt.init(this.clippingPlanes,F),m=$.get(w,_.length),m.init(),_.push(m),ot.enabled===!0&&ot.isPresenting===!0){const st=E.xr.getDepthSensingMesh();st!==null&&ha(st,B,-1/0,E.sortObjects)}ha(w,B,0,E.sortObjects),m.finish(),E.sortObjects===!0&&m.sort(j,Q),Mt=ot.enabled===!1||ot.isPresenting===!1||ot.hasDepthSensing()===!1,Mt&&Tt.addToRenderList(m,w),this.info.render.frame++,Bt===!0&&lt.beginShadows();const q=d.state.shadowsArray;bt.render(q,w,B),Bt===!0&&lt.endShadows(),this.info.autoReset===!0&&this.info.reset();const Y=m.opaque,z=m.transmissive;if(d.setupLights(),B.isArrayCamera){const st=B.cameras;if(z.length>0)for(let ut=0,yt=st.length;ut<yt;ut++){const gt=st[ut];Tl(Y,z,w,gt)}Mt&&Tt.render(w);for(let ut=0,yt=st.length;ut<yt;ut++){const gt=st[ut];bl(m,w,gt,gt.viewport)}}else z.length>0&&Tl(Y,z,w,B),Mt&&Tt.render(w),bl(m,w,B);C!==null&&T===0&&(Wt.updateMultisampleRenderTarget(C),Wt.updateRenderTargetMipmap(C)),w.isScene===!0&&w.onAfterRender(E,w,B),ht.resetDefaultState(),x=-1,y=null,A.pop(),A.length>0?(d=A[A.length-1],Bt===!0&&lt.setGlobalState(E.clippingPlanes,d.state.camera)):d=null,_.pop(),_.length>0?m=_[_.length-1]:m=null};function ha(w,B,q,Y){if(w.visible===!1)return;if(w.layers.test(B.layers)){if(w.isGroup)q=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(B);else if(w.isLight)d.pushLight(w),w.castShadow&&d.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||Lt.intersectsSprite(w)){Y&&et.setFromMatrixPosition(w.matrixWorld).applyMatrix4(G);const ut=W.update(w),yt=w.material;yt.visible&&m.push(w,ut,yt,q,et.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||Lt.intersectsObject(w))){const ut=W.update(w),yt=w.material;if(Y&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),et.copy(w.boundingSphere.center)):(ut.boundingSphere===null&&ut.computeBoundingSphere(),et.copy(ut.boundingSphere.center)),et.applyMatrix4(w.matrixWorld).applyMatrix4(G)),Array.isArray(yt)){const gt=ut.groups;for(let Ut=0,Ot=gt.length;Ut<Ot;Ut++){const Ct=gt[Ut],$t=yt[Ct.materialIndex];$t&&$t.visible&&m.push(w,ut,$t,q,et.z,Ct)}}else yt.visible&&m.push(w,ut,yt,q,et.z,null)}}const st=w.children;for(let ut=0,yt=st.length;ut<yt;ut++)ha(st[ut],B,q,Y)}function bl(w,B,q,Y){const z=w.opaque,st=w.transmissive,ut=w.transparent;d.setupLightsView(q),Bt===!0&&lt.setGlobalState(E.clippingPlanes,q),Y&&_t.viewport(L.copy(Y)),z.length>0&&es(z,B,q),st.length>0&&es(st,B,q),ut.length>0&&es(ut,B,q),_t.buffers.depth.setTest(!0),_t.buffers.depth.setMask(!0),_t.buffers.color.setMask(!0),_t.setPolygonOffset(!1)}function Tl(w,B,q,Y){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[Y.id]===void 0&&(d.state.transmissionRenderTarget[Y.id]=new Ii(1,1,{generateMipmaps:!0,type:It.has("EXT_color_buffer_half_float")||It.has("EXT_color_buffer_float")?jr:An,minFilter:Ai,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ee.workingColorSpace}));const st=d.state.transmissionRenderTarget[Y.id],ut=Y.viewport||L;st.setSize(ut.z*E.transmissionResolutionScale,ut.w*E.transmissionResolutionScale);const yt=E.getRenderTarget(),gt=E.getActiveCubeFace(),Ut=E.getActiveMipmapLevel();E.setRenderTarget(st),E.getClearColor(P),N=E.getClearAlpha(),N<1&&E.setClearColor(16777215,.5),E.clear(),Mt&&Tt.render(q);const Ot=E.toneMapping;E.toneMapping=si;const Ct=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),d.setupLightsView(Y),Bt===!0&&lt.setGlobalState(E.clippingPlanes,Y),es(w,q,Y),Wt.updateMultisampleRenderTarget(st),Wt.updateRenderTargetMipmap(st),It.has("WEBGL_multisampled_render_to_texture")===!1){let $t=!1;for(let ae=0,_e=B.length;ae<_e;ae++){const ue=B[ae],ce=ue.object,Dt=ue.geometry,pe=ue.material,Qt=ue.group;if(pe.side===tn&&ce.layers.test(Y.layers)){const je=pe.side;pe.side=De,pe.needsUpdate=!0,Al(ce,q,Y,Dt,pe,Qt),pe.side=je,pe.needsUpdate=!0,$t=!0}}$t===!0&&(Wt.updateMultisampleRenderTarget(st),Wt.updateRenderTargetMipmap(st))}E.setRenderTarget(yt,gt,Ut),E.setClearColor(P,N),Ct!==void 0&&(Y.viewport=Ct),E.toneMapping=Ot}function es(w,B,q){const Y=B.isScene===!0?B.overrideMaterial:null;for(let z=0,st=w.length;z<st;z++){const ut=w[z],yt=ut.object,gt=ut.geometry,Ut=ut.group;let Ot=ut.material;Ot.allowOverride===!0&&Y!==null&&(Ot=Y),yt.layers.test(q.layers)&&Al(yt,B,q,gt,Ot,Ut)}}function Al(w,B,q,Y,z,st){w.onBeforeRender(E,B,q,Y,z,st),w.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),z.onBeforeRender(E,B,q,Y,w,st),z.transparent===!0&&z.side===tn&&z.forceSinglePass===!1?(z.side=De,z.needsUpdate=!0,E.renderBufferDirect(q,B,Y,z,w,st),z.side=li,z.needsUpdate=!0,E.renderBufferDirect(q,B,Y,z,w,st),z.side=tn):E.renderBufferDirect(q,B,Y,z,w,st),w.onAfterRender(E,B,q,Y,z,st)}function ns(w,B,q){B.isScene!==!0&&(B=J);const Y=vt.get(w),z=d.state.lights,st=d.state.shadowsArray,ut=z.state.version,yt=Z.getParameters(w,z.state,st,B,q),gt=Z.getProgramCacheKey(yt);let Ut=Y.programs;Y.environment=w.isMeshStandardMaterial?B.environment:null,Y.fog=B.fog,Y.envMap=(w.isMeshStandardMaterial?xe:we).get(w.envMap||Y.environment),Y.envMapRotation=Y.environment!==null&&w.envMap===null?B.environmentRotation:w.envMapRotation,Ut===void 0&&(w.addEventListener("dispose",tt),Ut=new Map,Y.programs=Ut);let Ot=Ut.get(gt);if(Ot!==void 0){if(Y.currentProgram===Ot&&Y.lightsStateVersion===ut)return Rl(w,yt),Ot}else yt.uniforms=Z.getUniforms(w),w.onBeforeCompile(yt,E),Ot=Z.acquireProgram(yt,gt),Ut.set(gt,Ot),Y.uniforms=yt.uniforms;const Ct=Y.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ct.clippingPlanes=lt.uniform),Rl(w,yt),Y.needsLights=rh(w),Y.lightsStateVersion=ut,Y.needsLights&&(Ct.ambientLightColor.value=z.state.ambient,Ct.lightProbe.value=z.state.probe,Ct.directionalLights.value=z.state.directional,Ct.directionalLightShadows.value=z.state.directionalShadow,Ct.spotLights.value=z.state.spot,Ct.spotLightShadows.value=z.state.spotShadow,Ct.rectAreaLights.value=z.state.rectArea,Ct.ltc_1.value=z.state.rectAreaLTC1,Ct.ltc_2.value=z.state.rectAreaLTC2,Ct.pointLights.value=z.state.point,Ct.pointLightShadows.value=z.state.pointShadow,Ct.hemisphereLights.value=z.state.hemi,Ct.directionalShadowMap.value=z.state.directionalShadowMap,Ct.directionalShadowMatrix.value=z.state.directionalShadowMatrix,Ct.spotShadowMap.value=z.state.spotShadowMap,Ct.spotLightMatrix.value=z.state.spotLightMatrix,Ct.spotLightMap.value=z.state.spotLightMap,Ct.pointShadowMap.value=z.state.pointShadowMap,Ct.pointShadowMatrix.value=z.state.pointShadowMatrix),Y.currentProgram=Ot,Y.uniformsList=null,Ot}function wl(w){if(w.uniformsList===null){const B=w.currentProgram.getUniforms();w.uniformsList=Hs.seqWithValue(B.seq,w.uniforms)}return w.uniformsList}function Rl(w,B){const q=vt.get(w);q.outputColorSpace=B.outputColorSpace,q.batching=B.batching,q.batchingColor=B.batchingColor,q.instancing=B.instancing,q.instancingColor=B.instancingColor,q.instancingMorph=B.instancingMorph,q.skinning=B.skinning,q.morphTargets=B.morphTargets,q.morphNormals=B.morphNormals,q.morphColors=B.morphColors,q.morphTargetsCount=B.morphTargetsCount,q.numClippingPlanes=B.numClippingPlanes,q.numIntersection=B.numClipIntersection,q.vertexAlphas=B.vertexAlphas,q.vertexTangents=B.vertexTangents,q.toneMapping=B.toneMapping}function nh(w,B,q,Y,z){B.isScene!==!0&&(B=J),Wt.resetTextureUnits();const st=B.fog,ut=Y.isMeshStandardMaterial?B.environment:null,yt=C===null?E.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:mr,gt=(Y.isMeshStandardMaterial?xe:we).get(Y.envMap||ut),Ut=Y.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,Ot=!!q.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Ct=!!q.morphAttributes.position,$t=!!q.morphAttributes.normal,ae=!!q.morphAttributes.color;let _e=si;Y.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(_e=E.toneMapping);const ue=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,ce=ue!==void 0?ue.length:0,Dt=vt.get(Y),pe=d.state.lights;if(Bt===!0&&(F===!0||w!==y)){const Be=w===y&&Y.id===x;lt.setState(Y,w,Be)}let Qt=!1;Y.version===Dt.__version?(Dt.needsLights&&Dt.lightsStateVersion!==pe.state.version||Dt.outputColorSpace!==yt||z.isBatchedMesh&&Dt.batching===!1||!z.isBatchedMesh&&Dt.batching===!0||z.isBatchedMesh&&Dt.batchingColor===!0&&z.colorTexture===null||z.isBatchedMesh&&Dt.batchingColor===!1&&z.colorTexture!==null||z.isInstancedMesh&&Dt.instancing===!1||!z.isInstancedMesh&&Dt.instancing===!0||z.isSkinnedMesh&&Dt.skinning===!1||!z.isSkinnedMesh&&Dt.skinning===!0||z.isInstancedMesh&&Dt.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Dt.instancingColor===!1&&z.instanceColor!==null||z.isInstancedMesh&&Dt.instancingMorph===!0&&z.morphTexture===null||z.isInstancedMesh&&Dt.instancingMorph===!1&&z.morphTexture!==null||Dt.envMap!==gt||Y.fog===!0&&Dt.fog!==st||Dt.numClippingPlanes!==void 0&&(Dt.numClippingPlanes!==lt.numPlanes||Dt.numIntersection!==lt.numIntersection)||Dt.vertexAlphas!==Ut||Dt.vertexTangents!==Ot||Dt.morphTargets!==Ct||Dt.morphNormals!==$t||Dt.morphColors!==ae||Dt.toneMapping!==_e||Dt.morphTargetsCount!==ce)&&(Qt=!0):(Qt=!0,Dt.__version=Y.version);let je=Dt.currentProgram;Qt===!0&&(je=ns(Y,B,z));let Oi=!1,Ze=!1,Er=!1;const me=je.getUniforms(),rn=Dt.uniforms;if(_t.useProgram(je.program)&&(Oi=!0,Ze=!0,Er=!0),Y.id!==x&&(x=Y.id,Ze=!0),Oi||y!==w){_t.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),me.setValue(U,"projectionMatrix",w.projectionMatrix),me.setValue(U,"viewMatrix",w.matrixWorldInverse);const Ve=me.map.cameraPosition;Ve!==void 0&&Ve.setValue(U,K.setFromMatrixPosition(w.matrixWorld)),St.logarithmicDepthBuffer&&me.setValue(U,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&me.setValue(U,"isOrthographic",w.isOrthographicCamera===!0),y!==w&&(y=w,Ze=!0,Er=!0)}if(z.isSkinnedMesh){me.setOptional(U,z,"bindMatrix"),me.setOptional(U,z,"bindMatrixInverse");const Be=z.skeleton;Be&&(Be.boneTexture===null&&Be.computeBoneTexture(),me.setValue(U,"boneTexture",Be.boneTexture,Wt))}z.isBatchedMesh&&(me.setOptional(U,z,"batchingTexture"),me.setValue(U,"batchingTexture",z._matricesTexture,Wt),me.setOptional(U,z,"batchingIdTexture"),me.setValue(U,"batchingIdTexture",z._indirectTexture,Wt),me.setOptional(U,z,"batchingColorTexture"),z._colorsTexture!==null&&me.setValue(U,"batchingColorTexture",z._colorsTexture,Wt));const sn=q.morphAttributes;if((sn.position!==void 0||sn.normal!==void 0||sn.color!==void 0)&&at.update(z,q,je),(Ze||Dt.receiveShadow!==z.receiveShadow)&&(Dt.receiveShadow=z.receiveShadow,me.setValue(U,"receiveShadow",z.receiveShadow)),Y.isMeshGouraudMaterial&&Y.envMap!==null&&(rn.envMap.value=gt,rn.flipEnvMap.value=gt.isCubeTexture&&gt.isRenderTargetTexture===!1?-1:1),Y.isMeshStandardMaterial&&Y.envMap===null&&B.environment!==null&&(rn.envMapIntensity.value=B.environmentIntensity),Ze&&(me.setValue(U,"toneMappingExposure",E.toneMappingExposure),Dt.needsLights&&ih(rn,Er),st&&Y.fog===!0&&nt.refreshFogUniforms(rn,st),nt.refreshMaterialUniforms(rn,Y,H,X,d.state.transmissionRenderTarget[w.id]),Hs.upload(U,wl(Dt),rn,Wt)),Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(Hs.upload(U,wl(Dt),rn,Wt),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&me.setValue(U,"center",z.center),me.setValue(U,"modelViewMatrix",z.modelViewMatrix),me.setValue(U,"normalMatrix",z.normalMatrix),me.setValue(U,"modelMatrix",z.matrixWorld),Y.isShaderMaterial||Y.isRawShaderMaterial){const Be=Y.uniformsGroups;for(let Ve=0,ua=Be.length;Ve<ua;Ve++){const ui=Be[Ve];Vt.update(ui,je),Vt.bind(ui,je)}}return je}function ih(w,B){w.ambientLightColor.needsUpdate=B,w.lightProbe.needsUpdate=B,w.directionalLights.needsUpdate=B,w.directionalLightShadows.needsUpdate=B,w.pointLights.needsUpdate=B,w.pointLightShadows.needsUpdate=B,w.spotLights.needsUpdate=B,w.spotLightShadows.needsUpdate=B,w.rectAreaLights.needsUpdate=B,w.hemisphereLights.needsUpdate=B}function rh(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(w,B,q){const Y=vt.get(w);Y.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),vt.get(w.texture).__webglTexture=B,vt.get(w.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:q,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,B){const q=vt.get(w);q.__webglFramebuffer=B,q.__useDefaultFramebuffer=B===void 0};const sh=U.createFramebuffer();this.setRenderTarget=function(w,B=0,q=0){C=w,S=B,T=q;let Y=!0,z=null,st=!1,ut=!1;if(w){const gt=vt.get(w);if(gt.__useDefaultFramebuffer!==void 0)_t.bindFramebuffer(U.FRAMEBUFFER,null),Y=!1;else if(gt.__webglFramebuffer===void 0)Wt.setupRenderTarget(w);else if(gt.__hasExternalTextures)Wt.rebindTextures(w,vt.get(w.texture).__webglTexture,vt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const Ct=w.depthTexture;if(gt.__boundDepthTexture!==Ct){if(Ct!==null&&vt.has(Ct)&&(w.width!==Ct.image.width||w.height!==Ct.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Wt.setupDepthRenderbuffer(w)}}const Ut=w.texture;(Ut.isData3DTexture||Ut.isDataArrayTexture||Ut.isCompressedArrayTexture)&&(ut=!0);const Ot=vt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ot[B])?z=Ot[B][q]:z=Ot[B],st=!0):w.samples>0&&Wt.useMultisampledRTT(w)===!1?z=vt.get(w).__webglMultisampledFramebuffer:Array.isArray(Ot)?z=Ot[q]:z=Ot,L.copy(w.viewport),R.copy(w.scissor),D=w.scissorTest}else L.copy(rt).multiplyScalar(H).floor(),R.copy(mt).multiplyScalar(H).floor(),D=Rt;if(q!==0&&(z=sh),_t.bindFramebuffer(U.FRAMEBUFFER,z)&&Y&&_t.drawBuffers(w,z),_t.viewport(L),_t.scissor(R),_t.setScissorTest(D),st){const gt=vt.get(w.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+B,gt.__webglTexture,q)}else if(ut){const gt=B;for(let Ut=0;Ut<w.textures.length;Ut++){const Ot=vt.get(w.textures[Ut]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+Ut,Ot.__webglTexture,q,gt)}}else if(w!==null&&q!==0){const gt=vt.get(w.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,gt.__webglTexture,q)}x=-1},this.readRenderTargetPixels=function(w,B,q,Y,z,st,ut,yt=0){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let gt=vt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ut!==void 0&&(gt=gt[ut]),gt){_t.bindFramebuffer(U.FRAMEBUFFER,gt);try{const Ut=w.textures[yt],Ot=Ut.format,Ct=Ut.type;if(!St.textureFormatReadable(Ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!St.textureTypeReadable(Ct)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=w.width-Y&&q>=0&&q<=w.height-z&&(w.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+yt),U.readPixels(B,q,Y,z,At.convert(Ot),At.convert(Ct),st))}finally{const Ut=C!==null?vt.get(C).__webglFramebuffer:null;_t.bindFramebuffer(U.FRAMEBUFFER,Ut)}}},this.readRenderTargetPixelsAsync=async function(w,B,q,Y,z,st,ut,yt=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let gt=vt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ut!==void 0&&(gt=gt[ut]),gt)if(B>=0&&B<=w.width-Y&&q>=0&&q<=w.height-z){_t.bindFramebuffer(U.FRAMEBUFFER,gt);const Ut=w.textures[yt],Ot=Ut.format,Ct=Ut.type;if(!St.textureFormatReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!St.textureTypeReadable(Ct))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const $t=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,$t),U.bufferData(U.PIXEL_PACK_BUFFER,st.byteLength,U.STREAM_READ),w.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+yt),U.readPixels(B,q,Y,z,At.convert(Ot),At.convert(Ct),0);const ae=C!==null?vt.get(C).__webglFramebuffer:null;_t.bindFramebuffer(U.FRAMEBUFFER,ae);const _e=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await su(U,_e,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,$t),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,st),U.deleteBuffer($t),U.deleteSync(_e),st}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,B=null,q=0){const Y=Math.pow(2,-q),z=Math.floor(w.image.width*Y),st=Math.floor(w.image.height*Y),ut=B!==null?B.x:0,yt=B!==null?B.y:0;Wt.setTexture2D(w,0),U.copyTexSubImage2D(U.TEXTURE_2D,q,0,0,ut,yt,z,st),_t.unbindTexture()};const ah=U.createFramebuffer(),oh=U.createFramebuffer();this.copyTextureToTexture=function(w,B,q=null,Y=null,z=0,st=null){st===null&&(z!==0?(Yr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),st=z,z=0):st=0);let ut,yt,gt,Ut,Ot,Ct,$t,ae,_e;const ue=w.isCompressedTexture?w.mipmaps[st]:w.image;if(q!==null)ut=q.max.x-q.min.x,yt=q.max.y-q.min.y,gt=q.isBox3?q.max.z-q.min.z:1,Ut=q.min.x,Ot=q.min.y,Ct=q.isBox3?q.min.z:0;else{const sn=Math.pow(2,-z);ut=Math.floor(ue.width*sn),yt=Math.floor(ue.height*sn),w.isDataArrayTexture?gt=ue.depth:w.isData3DTexture?gt=Math.floor(ue.depth*sn):gt=1,Ut=0,Ot=0,Ct=0}Y!==null?($t=Y.x,ae=Y.y,_e=Y.z):($t=0,ae=0,_e=0);const ce=At.convert(B.format),Dt=At.convert(B.type);let pe;B.isData3DTexture?(Wt.setTexture3D(B,0),pe=U.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Wt.setTexture2DArray(B,0),pe=U.TEXTURE_2D_ARRAY):(Wt.setTexture2D(B,0),pe=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,B.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,B.unpackAlignment);const Qt=U.getParameter(U.UNPACK_ROW_LENGTH),je=U.getParameter(U.UNPACK_IMAGE_HEIGHT),Oi=U.getParameter(U.UNPACK_SKIP_PIXELS),Ze=U.getParameter(U.UNPACK_SKIP_ROWS),Er=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,ue.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,ue.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Ut),U.pixelStorei(U.UNPACK_SKIP_ROWS,Ot),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Ct);const me=w.isDataArrayTexture||w.isData3DTexture,rn=B.isDataArrayTexture||B.isData3DTexture;if(w.isDepthTexture){const sn=vt.get(w),Be=vt.get(B),Ve=vt.get(sn.__renderTarget),ua=vt.get(Be.__renderTarget);_t.bindFramebuffer(U.READ_FRAMEBUFFER,Ve.__webglFramebuffer),_t.bindFramebuffer(U.DRAW_FRAMEBUFFER,ua.__webglFramebuffer);for(let ui=0;ui<gt;ui++)me&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,vt.get(w).__webglTexture,z,Ct+ui),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,vt.get(B).__webglTexture,st,_e+ui)),U.blitFramebuffer(Ut,Ot,ut,yt,$t,ae,ut,yt,U.DEPTH_BUFFER_BIT,U.NEAREST);_t.bindFramebuffer(U.READ_FRAMEBUFFER,null),_t.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(z!==0||w.isRenderTargetTexture||vt.has(w)){const sn=vt.get(w),Be=vt.get(B);_t.bindFramebuffer(U.READ_FRAMEBUFFER,ah),_t.bindFramebuffer(U.DRAW_FRAMEBUFFER,oh);for(let Ve=0;Ve<gt;Ve++)me?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,sn.__webglTexture,z,Ct+Ve):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,sn.__webglTexture,z),rn?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Be.__webglTexture,st,_e+Ve):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Be.__webglTexture,st),z!==0?U.blitFramebuffer(Ut,Ot,ut,yt,$t,ae,ut,yt,U.COLOR_BUFFER_BIT,U.NEAREST):rn?U.copyTexSubImage3D(pe,st,$t,ae,_e+Ve,Ut,Ot,ut,yt):U.copyTexSubImage2D(pe,st,$t,ae,Ut,Ot,ut,yt);_t.bindFramebuffer(U.READ_FRAMEBUFFER,null),_t.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else rn?w.isDataTexture||w.isData3DTexture?U.texSubImage3D(pe,st,$t,ae,_e,ut,yt,gt,ce,Dt,ue.data):B.isCompressedArrayTexture?U.compressedTexSubImage3D(pe,st,$t,ae,_e,ut,yt,gt,ce,ue.data):U.texSubImage3D(pe,st,$t,ae,_e,ut,yt,gt,ce,Dt,ue):w.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,st,$t,ae,ut,yt,ce,Dt,ue.data):w.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,st,$t,ae,ue.width,ue.height,ce,ue.data):U.texSubImage2D(U.TEXTURE_2D,st,$t,ae,ut,yt,ce,Dt,ue);U.pixelStorei(U.UNPACK_ROW_LENGTH,Qt),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,je),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Oi),U.pixelStorei(U.UNPACK_SKIP_ROWS,Ze),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Er),st===0&&B.generateMipmaps&&U.generateMipmap(pe),_t.unbindTexture()},this.initRenderTarget=function(w){vt.get(w).__webglFramebuffer===void 0&&Wt.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Wt.setTextureCube(w,0):w.isData3DTexture?Wt.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Wt.setTexture2DArray(w,0):Wt.setTexture2D(w,0),_t.unbindTexture()},this.resetState=function(){S=0,T=0,C=null,_t.reset(),ht.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Tn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ee._getDrawingBufferColorSpace(t),e.unpackColorSpace=ee._getUnpackColorSpace()}}const mn=9.80665,Zn=Math.PI,Df=21.8,Yt=(n,t,e)=>Math.max(t,Math.min(e,n)),Yo=n=>Math.atan2(Math.sin(n),Math.cos(n)),yr=(n,t,e)=>Math.max(0,qs(n,t,e)),zt=(n,t,e)=>new V(n,t,e);function Rg(n,t){return Math.abs(n)<40&&Math.abs(t-8500)<=1350}const wi=[{name:"Quill",type:"quill",mass:7900,area:35,thrust:65500,induced:.089,cd:.021,rollRate:3.8,response:1.16,limit:9,maxHp:76,gun:420,ir:4,radar:2,flares:24},{name:"Compass",type:"compass",mass:11700,area:48,thrust:101e3,induced:.106,cd:.02,rollRate:3.05,response:1,limit:9,maxHp:105,gun:500,ir:4,radar:4,flares:30},{name:"Ruler",type:"ruler",mass:17400,area:66,thrust:171e3,induced:.138,cd:.018,rollRate:2.05,response:.76,limit:7.5,maxHp:148,gun:600,ir:4,radar:6,flares:40}],Cg={ink:{name:"Ink Blot",jet:1,maxHp:62,ir:2,radar:1,flares:12},bomber:{name:"Paperweight",jet:2,mass:57e3,area:238,thrust:288e3,cd:.028,limit:3.2,response:.53,rollRate:1.1,maxHp:116,gun:900,ir:0,radar:0,flares:16},scout:{name:"侦察机",jet:0,maxHp:40,gun:0,ir:0,radar:0,flares:6},ace:{name:"王牌",jet:0,maxHp:92,gun:900,ir:0,radar:0,flares:0}},Pg=(n,t,e)=>n+Yt(t-n,-e,e),Oc=(n,t,e)=>n.set(Math.cos(e)*Math.sin(t),Math.sin(e),-Math.cos(e)*Math.cos(t));function If(n){const{yaw:t,pitch:e,roll:i}=n;Oc(n.forward,t,e),n.right.set(Math.cos(t),0,Math.sin(t)).applyAxisAngle(n.forward,i),n.up.crossVectors(n.right,n.forward),Oc(n.vel,t,n.gamma).multiplyScalar(n.speed)}function xn(n,t,e,i,r,s){const a=Cg[t],o=a?a.jet:t,l={...wi[o],...a},c={...l,jet:o,type:a?t:l.type,team:s,id:n.next++,pos:e,prev:e.clone(),vel:zt(),forward:zt(),right:zt(),up:zt(),speed:r,yaw:i,prevYaw:i,pitch:0,prevPitch:0,gamma:0,roll:0,prevRoll:0,aoa:0,throttle:r?.48:0,ab:!1,g:1,stall:!1,gear:!r,onGround:!r,agl:e.y-yr(n.map,e.x,e.z),fuel:1,hp:l.maxHp,triggerAt:0,launchAt:n.time+3+n.next%4,flareAt:0,lastHit:-5,gunFx:-1,guide:{},lastThink:-2};return If(c),n.planes.push(c),c}function ea(n,t,e,i=!0,r=0){const s=t.x-n.pos.x,a=t.z-n.pos.z,o=Math.hypot(s,a),l=Yo(Math.atan2(s,-a)-n.yaw);let c=Yt(Math.atan2(t.y-n.pos.y,Math.max(110,o)),-.68,.72),u=0;if(i)for(let d=1;d<=5;d++){const _=d*1.1,A=yr(r,n.pos.x+n.vel.x*_,n.pos.z+n.vel.z*_),E=Math.atan2(A+110-n.pos.y,n.speed*(_+.45));E>c&&(c=Math.min(1,E),u=Math.max(u,E-n.gamma))}const f=Yt((n.speed-55)/62,.4,1)*n.response,h=Yt(l*1.55*n.speed*Math.cos(n.gamma)/mn,-n.limit,n.limit)*f,p=Math.cos(n.gamma)+Yt((c-n.gamma)*n.speed*(1.6+u)/mn,-3.7,7);let g=Yt(Math.atan2(h,Math.max(.5,p)),-1.44,1.44);u>.14&&(g*=.45);const v=n.speed-e,m=.09+.3*(e/280)**2+(n.gear?.13:0)+.85*Math.sin(c);return{load:p/Math.cos(g),bank:g,throttle:Yt(m-v*.055,0,1),brake:v>7||c<-.1&&v>1,yaw:Yt(l*4,-1,1)}}function Bc(n,t,e,i){t.prev.copy(t.pos),t.prevPitch=t.pitch,t.prevYaw=t.yaw,t.prevRoll=t.roll;const r=t.speed,s=t.pos.y,a=i.bank!=null;t.throttle=t.fuel>0?Yt(a?i.throttle:t.throttle+(i.throttle||0)*e*.6,0,1):0,t.ab=t.throttle>.88;const o=Math.exp(-Math.max(0,s)/9300),l=.5*1.225*o*r*r*t.area,c=t.mass*mn,u=t.thrust*(Math.min(1,t.throttle/.88)+Math.max(0,t.throttle-.88)*4.6)*o**.69;t.fuel=Math.max(0,t.fuel-e*(t.throttle*82e-5+(t.ab?.0021:0)));const f=i.yaw||0,h=i.pitch||0,p=a?i.bank:1.46*Yt(i.roll||0,-1,1),g=t.onGround?0:p;t.roll=Pg(t.roll,g,e*t.rollRate*Math.min(1,Math.abs(g-t.roll)*2.6));const v=Math.cos(t.gamma),m=Math.sin(t.gamma),d=v/Math.max(.1,Math.cos(t.roll)),_=Yt(a?i.load:d+h*(h>=0?t.limit:4.5)*t.response,-3.5,t.limit),A=.14+(t.gear?.17:0),E=Yt((_*c-l*A)/Math.max(1,4.55*l+u),-.225,t.gear?.256:.365),M=t.onGround&&r>=69&&(h>.05||a&&i.load>1.01),S=t.onGround&&!M?0:E;t.aoa+=(S-t.aoa)*(1-Math.exp(-e*12*t.response));const T=Math.max(0,t.aoa-.286),C=A+4.55*t.aoa-10*T,x=l*C,y=.019*Yt((r-285)/95,0,1),L=l*(t.cd+t.induced*C*C+y+(t.gear?.028:0)+(i.brake?.105:0)+T*.7);t.stall=!t.onGround&&(T>.014||l*1.45<c*.9);const R=(u*Math.cos(t.aoa)-L)/t.mass-mn*m,D=(x+u*Math.sin(t.aoa))/t.mass;if(t.g=D/mn,t.onGround?(t.g=1,t.speed=Math.max(0,r+e*(R-(i.brake?6.8:.32))),t.yaw+=(f+(i.roll||0))*Math.min(r*.048,.61)*e,M&&D>mn*1.03&&(t.onGround=!1,t.gamma=.018,t.pos.y+=.02)):(t.speed=Math.max(25,r+R*e),t.gamma=Yt(t.gamma+e*(D*Math.cos(t.roll)-mn*v)/Math.max(40,r),-1.26,1.18),t.yaw+=e*(D*Math.sin(t.roll)/Math.max(40,r*v)+(a?0:f*.17))),t.pitch=Yt(t.gamma+t.aoa*Math.cos(t.roll),-1.4,1.4),If(t),t.pos.addScaledVector(t.vel,e),t.agl=t.pos.y-yr(n.map,t.pos.x,t.pos.z),t.agl<=1.8001||t.onGround){const P=Rg(t.pos.x,t.pos.z),N=t.vel.y<-8.8||Math.abs(t.roll)>.3||r>113||Math.abs(Math.sin(t.yaw))>.27;if(!P||!t.gear||!t.onGround&&N){n.destroy(t,P?t.gear?"着陆过重或偏离跑道":"起落架未放下":"撞击地面");return}t.onGround||(n.fx("touchdown",t),t.onGround=!0),t.gamma=0,t.pos.y=Df,t.agl=1.8}}const Uf=1030,Ls=zt(),ge=zt(),Ds=zt(),Is=zt(),na=(n,t)=>n.pos.distanceTo(t.pos);function Hn(n,t,e){const i=Math.ceil(t.distanceTo(e)/87);for(let r=1;r<i;r++)if(Is.lerpVectors(t,e,r/i),Is.y<=yr(n,Is.x,Is.z))return!1;return!0}function gl(n,t,e=zt(),i=Uf){ge.subVectors(t.pos,n.pos),Ls.subVectors(t.vel,n.vel);const r=i*i-Ls.lengthSq(),s=ge.dot(Ls),a=r>1?(s+Math.sqrt(s*s+r*ge.lengthSq()))/r:ge.length()/i;return e.copy(t.pos).addScaledVector(Ls,a),e.y+=.5*mn*a*a,e}function _l(n,t,e,i){if(i==="GUN")return"本次飞行仅限航炮";if(!t[i.toLowerCase()])return"导弹用完了";if(!e||e.hp<=0)return"没有目标";const r=i==="IR";ge.subVectors(e.pos,t.pos);const s=ge.length();return s>(r?5e3:17e3)?"太远":s<(r?155:300)?"太近":t.forward.dot(ge)/s<(r?.81:.73)?"把机头对准目标":Hn(n.map,t.pos,e.pos)?"":"在山丘后面"}function zc(n,t){const e=n.player,i=n.target;n.lead=i?gl(e,i,n.lead||zt()):null;const r=_l(n,e,i,n.weapon);if(r){n.lock=0,n.lockReason=r;return}let s=1.5;n.weapon==="IR"&&(s=(1.2-.24*(i.forward?i.forward.dot(ge.normalize()):1))/(i.ab?1.21:1)),n.lock<1&&(n.lock=Math.min(1,n.lock+t/s),n.lock===1&&n.fx("lock",e)),n.lockReason=n.lock===1?"已锁定":"仍在锁定"}function Nf(n,t,e,i){const r=t.pos.clone().addScaledVector(t.right,t[i.toLowerCase()]%2?2.6:-2.6).addScaledVector(t.up,-.75);n.missiles.push({pos:r,prev:r.clone(),vel:t.vel.clone().addScaledVector(t.forward,85),team:t.team,id:n.next++,kind:i,target:e,owner:t,age:0,active:i==="IR",travel:0,decoy:!1}),t[i.toLowerCase()]--,t.launchAt=n.time+(t===n.player?.62:6+n.rnd()*4),n.fx("launch",t)}function Ff(n,t){if(!t.flares||t.flareAt>n.time)return!1;t.flareAt=n.time+.6;const e=t.pos.clone().addScaledVector(t.forward,-5),i={pos:e,prev:e.clone(),vel:t.vel.clone().multiplyScalar(.48).addScaledVector(t.right,t.flares%2?-44:44).addScaledVector(t.up,-25),team:t.team,id:n.next++,age:0};n.flares.push(i),t.flares--,n.fx("flare",t);for(const r of n.missiles){if(r.target!==t||na(t,r)>3600)continue;const s=(r.kind==="IR"?1:.67)*(t.ab?.49:1)*(t===n.player?1.28:.58);n.rnd()<.85*s&&(r.target=i,r.decoy=!0)}return!0}function Of(n,t,e=t.forward,i=!1){if(t.gun<1||t.triggerAt>n.time+1e-6)return;t.triggerAt=n.time+.025,t.gun--;const r=t.pos.clone().addScaledVector(t.forward,i?-16:5);let s=e;t===n.player&&n.target&&n.lead&&(ge.subVectors(n.lead,t.pos).normalize(),t.forward.dot(ge)>Math.cos([.11,.075,.036][n.difficulty])&&(s=ge));const a=t===n.player?2:t.type==="ace"?5:12,o=t.vel.clone().addScaledVector(s,Uf).addScaledVector(t.right,(n.rnd()-.5)*a).addScaledVector(t.up,(n.rnd()-.5)*a);n.bullets.push({id:n.next++,pos:r,prev:r.clone(),vel:o,age:0,team:t.team,owner:t}),n.time-t.gunFx>.068&&(n.fx("gun",t),t.gunFx=n.time)}function $o(n,t){return t.pos.y>yr(n.map,t.pos.x,t.pos.z)}function Bf(n,t,e){ge.subVectors(n.prev,t.prev),Ds.subVectors(n.pos,t.pos).sub(ge);const i=Yt(-ge.dot(Ds)/(Ds.lengthSq()||1),0,1);return ge.addScaledVector(Ds,i).lengthSq()<e*e}function Lg(n,t,e){t.age+=e,t.prev.copy(t.pos);const i=t.target,r=t.kind==="RADAR";if(i){const a=na(i,t);r&&a<2500&&(t.active=!0),(i.hp<=0||t.decoy&&i.age>2.3||!t.active&&(t.owner.hp<=0||t.owner.forward.dot(ge.subVectors(i.pos,t.owner.pos).normalize())<.59||!Hn(n.map,t.owner.pos,i.pos)))&&(t.owner===n.player&&!t.active&&n.say("目标离开雷达照射范围",1.3),t.target=null)}const s=Math.min(r?1120:835,t.vel.length()+e*(r?190:255));if(t.vel.normalize(),t.target){ge.subVectors(i.pos,t.pos);const a=ge.length();if(a>30&&t.vel.dot(ge)/a<-.3)t.target=null;else{const o=a/Math.max(220,s-ge.dot(i.vel)/Math.max(1,a));ge.addScaledVector(i.vel,Math.min(8,o)*.94).normalize();const l=Math.acos(Yt(t.vel.dot(ge),-1,1)),c=(r?31:43)*mn*e/s;l>1e-5&&t.vel.lerp(ge,Math.min(1,c/l)).normalize()}}return t.vel.multiplyScalar(s),t.pos.addScaledVector(t.vel,e),t.travel+=s*e,$o(n,t)?t.target&&Bf(t,i,i.type==="bomber"?31:20)?(t.decoy||n.damage(i,r?123:92,t.owner,!0),n.fx("explosion",t),!1):t.travel<(r?20300:6900):(n.fx("explosion",t),!1)}function Dg(n,t){const e=n.balloons.length?n.balloons:n.planes;n.bullets=n.bullets.filter(i=>{if(i.age+=t,i.prev.copy(i.pos),i.vel.y-=mn*t,i.pos.addScaledVector(i.vel,t),i.age>2.5||!$o(n,i))return!1;for(const r of e){if(r.team===i.team||r.hp<=0)continue;const s=r.radius||(r.type==="bomber"?20:r===n.player?7:10);if(Bf(i,r,s))return n.damage(r,i.owner===n.player?11:4,i.owner,!1),!1}return!0}),n.flares=n.flares.filter(i=>(i.age+=t,i.prev.copy(i.pos),i.vel.multiplyScalar(1-t*1.15),i.vel.y-=t*mn,i.pos.addScaledVector(i.vel,t),i.age<3&&$o(n,i))),n.missiles=n.missiles.filter(i=>Lg(n,i,t)),n.incoming=null;for(const i of n.missiles)i.target===n.player&&(!n.incoming||na(i,n.player)<na(n.incoming,n.player))&&(n.incoming=i)}const kc=zt(),Hc=zt(),la=(n,t)=>n.pos.distanceTo(t.pos);function Ig(n,t){let e=null,i=1/0;for(const r of n.planes){if(r.team===t.team||r.hp<=0)continue;const s=n.mission===1&&t.team&&t.id%2===0,a=la(t,r)*(r===n.player?s?1.23:.84:1);a<i&&(i=a,e=r)}return e}function Ug(n,t,e,i){if(!e)return!1;const r=la(e,t);return r>3e3||(r<1580&&n.time>t.flareAt&&(n.rnd()<[.18,.4,.64][n.difficulty]&&Ff(n,t),t.flareAt=n.time+2.65),t.type==="bomber")?!1:(i.copy(t.pos).addScaledVector(t.right,t.id%2?1400:-1400),i.y=t.pos.y+(t.agl<350?600:-130),!0)}function Ng(n,t){const e=Ig(n,t),i=zt();let r=204;if(!e){t.guide=ea(t,i.copy(n.player.pos).addScaledVector(n.player.right,120),n.player.speed,!0,n.map);return}const s=la(t,e),a=t.type==="bomber",o=t.type==="ace",l=t.type==="scout",c=t.forward.dot(kc.subVectors(e.pos,t.pos).normalize()),u=c<-.35&&e.forward.dot(kc)<-.6&&s<2350;if(a)i.set(t.lane||0,1050,9800),r=149;else if(l)i.set(1250*Math.sin(n.time*.15),1600,-19800),r=215,t.pos.z<-18700&&n.fail("侦察机飞出了峡谷");else{if(i.copy(e.pos).addScaledVector(e.vel,Math.min(4,s/780)),u){const p=Math.sin(n.time*.52+t.id)>0?1:-1;i.copy(t.pos).addScaledVector(t.forward,430).addScaledVector(t.right,p*950),i.y=Math.max(t.pos.y+(t.agl<370?250:Math.cos(n.time)*220),340)}r=s>3200?255:s<650?153:o?188:199}const f=n.missiles.find(p=>p.target===t),h=Ug(n,t,f,i);if(!l&&Math.max(Math.abs(t.pos.x),Math.abs(t.pos.z))>16500&&i.set(0,1750,0),t.guide=ea(t,i,r,!0,n.map),h&&(t.guide.throttle=.56),!o&&!a&&!l){const p=t.team?[.62,.8,.99][n.difficulty]:.85;t.guide.bank*=p,t.guide.load=Yt(t.guide.load,-2,t.limit*p);const g=s>3200&&t.radar?"RADAR":t.ir?"IR":"RADAR";n.time>=t.launchAt&&s<[4200,6800,1e4][n.difficulty]&&s>530&&!h&&!_l(n,t,e,g)?((t.lockTarget!==e||t.lockKind!==g)&&(t.lockTarget=e,t.lockKind=g,t.lockStart=n.time),n.time-t.lockStart>(g==="IR"?1:1.5)&&(Nf(n,t,e,g),t.lockTarget=null)):t.lockTarget=null}if(t.burstTarget=null,!l&&s<(o?1700:1350)&&(a?c<-.45:c>(o?.91:.975))&&Hn(n.map,t.pos,e.pos)){const p=t.team?[.26,.42,.65][n.difficulty]:.5;(n.time*.84+t.id*.36)%1<p&&(t.burstTarget=e)}}function Fg(n,t){return n.time-t.lastThink>.074&&(Ng(n,t),t.lastThink=n.time),t.burstTarget&&t.burstTarget.hp>0&&(gl(t,t.burstTarget,Hc).sub(t.pos).normalize(),n.time>=t.triggerAt&&(Of(n,t,Hc,t.type==="bomber"),t.triggerAt+=t.team?[.057,.035,.013][n.difficulty]:.035)),t.guide}function Og(n){const t=n.player,{x:e,y:i,z:r}=t.pos,s=7150-r,a=Math.cos(t.yaw)<-.885&&Math.abs(e)<Math.max(35,s*.18),o=Math.max(22,21.8+Math.max(0,s+166)*.064+Math.max(0,s-490)*.093);if(n.approach={distance:s,lateral:-e,glide:i-o,heading:Zn,aligned:a,targetSpeed:Math.round(Yt(82+s*.008,82,155)*3.6)},s>2700&&a&&Math.abs(e)<1200&&(n.final=!0),s<-2400&&!t.onGround&&(n.final=!1),!n.final){const u=zt(0,760,2360);if(u.distanceTo(t.pos)<1120)n.final=!0;else return u}const l=Yt(t.speed*3.1,220,530),c=s-l;return zt(0,Math.max(22,21.8+Math.max(0,c+166)*.064+Math.max(0,c-490)*.093),r+l)}function Bg(n){var c,u;const t=n.player,e=!!n.approach;if(t.onGround)return e?{bank:0,load:0,throttle:0,brake:!0,yaw:Yt(Yo(Zn-t.yaw)*3,-.4,.4)}:{bank:0,load:2,throttle:1,brake:!1,yaw:Yt(Yo(-t.yaw)*3,-1,1)};!e&&t.agl>25&&(t.gear=!1);const i=n.rings[0],r=n.target;let s=(c=n.waypoint)==null?void 0:c.clone(),a=170,o=!0;if(e){const f=n.approach.distance;a=n.final?n.approach.targetSpeed/3.6:151,n.final&&(t.gear=f<2500,o=!1,(f>0&&Math.abs(t.pos.x)>Math.max(200,f*.45)&&f<1900||f<1800&&t.agl>450)&&(n.final=!1,n.say("进近过高，重新对正跑道")))}else if(i){if(a=161,o=!1,s.distanceTo(t.pos)<118){const f=((u=n.rings[1])==null?void 0:u.pos)||s.clone().addScaledVector(i.normal,2e3);s.lerp(f,.28)}}else if(r){const f=r.type==="balloon";s=f?r.pos.clone():gl(t,r);const h=la(t,r);f||(s.y-=Yt(t.aoa,-.08,.055)*h*.9),a=f?162:Yt((r.speed||165)+(h>1500?113:12),162,345),f&&h<380&&s.y-yr(n.map,s.x,s.z)>100&&(o=!1),t.agl<55&&t.speed<108&&(s.y=Math.max(s.y,t.pos.y+h*.14))}if(!s)return{roll:0,pitch:0};const l=ea(t,s,a,o,n.map);return e&&n.final&&n.approach.distance<45&&(l.throttle=0,l.brake=!0),l}const zg=["gear","flare","missile","weapon","cycle","finish"],kg=[[0,0,Df,9700,0],[0,-7850,1320,4500,220],[1,0,242,6200,172],[2,0,1490,4800,260],[1,-350,1940,2300,202],[0,-4970,1750,3200,236],[2,0,2100,6400,208]],Hg=[4390,2800,1320,-100,-1670,-3120,-4800],Vg=[[0,310,5400],[154,505,3170],[-255,650,840],[290,720,-1820],[-76,850,-4130]],$a=(n,t)=>n.pos.distanceTo(t.pos);class Gg{constructor(t=0,e=0,i=1){Object.assign(this,{mission:t,jet:e,difficulty:i,state:"playing",reason:"",time:0,score:0,stars:0,wave:0,kills:0,objective:"",message:"",until:0,incoming:null,target:null,weapon:[0,4,6].includes(t)?"GUN":"IR",lock:0,lockReason:"",lead:null,waypoint:null,approach:null,gray:0,red:0,overG:0,ceiling:425,planes:[],bullets:[],missiles:[],balloons:[],rings:[],flares:[],events:[],next:1,keys:{},seed:847332+t});const[r,s,a,o,l]=kg[t];if(this.map=r,this.player=xn(this,e,zt(s,a,o),0,l,0),t===0)this.balloons=Vg.map(([c,u,f],h)=>({id:this.next++,pos:zt(c,u,f),prev:zt(c,u,f),vel:zt(),radius:29,hp:1,type:"balloon",name:"训练气球 "+(h+1),team:1}));else if(t===1)xn(this,0,zt(s-82,a+12,o+45),0,218,0),xn(this,"ink",zt(s+360,a+185,o-4310),Zn,181,1),xn(this,"ink",zt(s-870,a-160,o-5430),Zn,212,1);else if(t===2)this.rings=Hg.map((c,u)=>({id:this.next++,pos:zt(ei(c),211+34*Math.sin(u*2),c),radius:152,normal:zt(ei(c-50)-ei(c+50),0,-100).normalize()}));else if(t===3){for(const c of[-310,0,310]){const u=xn(this,"bomber",zt(c,1250,-11430-Math.abs(c)*2),Zn,146,1);u.lane=c}xn(this,"ink",zt(-1050,2010,-8640),Zn,210,1),xn(this,"ink",zt(1170,1920,-9120),Zn,210,1)}else t===4?(xn(this,"ace",zt(230,1880,-895),Zn,213,1),this.player.ir=this.player.radar=0):t===5&&this.spawnWave();this.select(),this.progress(),zc(this,0)}rnd(){return this.seed=Math.imul(this.seed,1664525)+1013904223>>>0,this.seed/4294967296}say(t,e=2){this.message=t,this.until=this.time+e}fx(t,e){this.events.push({type:t,pos:e.pos.clone(),team:e.team})}select(t=!1){const e=this.player,i=this.balloons.length?this.balloons:this.planes.filter(s=>s.team===1&&s.hp>0);!t&&this.mission!==0&&i.sort((s,a)=>{const o=l=>$a(e,l)*(1.4-e.forward.dot(l.pos.clone().sub(e.pos).normalize()))*(l.type==="bomber"?.5:1);return o(s)-o(a)});const r=t?i.indexOf(this.target)+1:0;this.target=i[r%i.length]||null,this.lock=0,this.lead=null}press(t){if(this.state==="won"||this.state==="lost")return;const e=this.player;if(this.mission===6&&["missile","weapon","flare"].includes(t))return this.say("自由飞行 · 武器保险");if(t==="gear"){if(e.onGround)return this.say("请先离开地面");e.gear=!e.gear,this.say(e.gear?"起落架已放下":"起落架已收起")}if(t==="weapon"){if(this.weapon==="GUN")return this.say("本次飞行仅限航炮");this.weapon=this.weapon==="IR"?"RADAR":"IR",this.lock=0,this.say(this.weapon==="IR"?"红外导弹 · 5 km":"雷达导弹 · 17 km")}if(t==="missile"){const i=_l(this,e,this.target,this.weapon);if(i)return this.say(i,1.4);if(this.lock<1)return this.say("仍在锁定 · "+Math.floor(this.lock*100)+"%",.75);if(e.launchAt>this.time&&e.lastLaunch!=null)return this.say("发射架准备中",.6);Nf(this,e,this.target,this.weapon),e.lastLaunch=this.time,this.lock=0,this.say(this.weapon==="IR"?"红外导弹已发射":"雷达弹离架 · 保持照射",1.4)}if(t==="flare"){if(!Ff(this,e))return this.say(e.flares?"诱饵弹准备中":"诱饵弹用完了",.7);this.say(e.ab?"投放诱饵 · 关闭加力效果更好":"已投放诱饵弹",1)}t==="cycle"&&(this.select(!0),this.say(this.target?"目标 · "+this.target.name:"没有目标",.8)),t==="finish"&&(this.state==="bonus"||this.mission>=5?this.win("飞行结束"):this.say("请先完成当前任务"))}spawnWave(){const t=this.player;this.wave++,this.wave>1&&(t.hp=Math.min(t.maxHp,t.hp+24),t.gun=wi[t.jet].gun,t.fuel=Math.min(1,t.fuel+.26),t.ir=wi[t.jet].ir,t.radar=wi[t.jet].radar,t.flares=Math.min(wi[t.jet].flares,t.flares+6),this.say("第 "+this.wave+" 波 · 弹药补给"));const i=Math.max(Math.abs(t.pos.x),Math.abs(t.pos.z))>13800?Math.atan2(-t.pos.x,t.pos.z):t.yaw;for(let r=0;r<Math.min(5,1+Math.floor(this.wave/2));r++){const s=i+r*.58*(r%2?1:-1),a=4590+r*340,o=Yt(t.pos.x+Math.sin(s)*a,-18400,18400),l=Yt(t.pos.z-Math.cos(s)*a,-18400,18400);xn(this,r===2?"ace":"ink",zt(o,Math.max(t.pos.y+120,1490),l),Math.atan2(t.pos.x-o,l-t.pos.z),188,1)}}damage(t,e,i,r){t.hp<=0||(t===this.player?(e=(r?34:e*.7)*[.45,.74,1.09][this.difficulty],this.fx("hurt",t)):i!==this.player&&(e*=.62),t.type==="bomber"&&r&&(e*=1.27),t.hp=Math.max(0,t.hp-e),t.lastHit=this.time,t.hp===0?this.destroy(t,r?"遭导弹击落":"机体损毁"):this.fx("hit",t))}destroy(t,e){if(!t.dead){if(t.dead=!0,t.hp=0,this.fx(t.type==="balloon"?"pop":"explosion",t),t===this.player)this.state==="bonus"?this.win("任务完成 · 未获得返航奖励"):this.fail(e);else if(t.team===1){const i=t.type==="balloon";i||this.kills++,this.score+=i?150:t.type==="bomber"?550:t.type==="ace"?850:420,this.say(i?"戳破气球":"击落 "+t.name,1)}}}rate(){const t=this.player;this.mission===5?this.stars=+(this.kills>=1)+(this.kills>=3)+(this.kills>=6):this.mission===6?this.stars=1+(this.time>=60)+(this.time>=180):this.state!=="lost"&&(this.stars=Math.min(3,1+(t.hp>=.55*t.maxHp)+(this.time<[180,125,155,130,105][this.mission]||this.landed)))}win(t){this.state="won",this.reason=t;const e=this.mission<5?Math.max(0,300-this.time):0;this.score+=Math.round(220*this.player.hp/this.player.maxHp+this.difficulty*110+e),this.rate()}fail(t){if(this.state==="bonus")return this.win("任务完成 · 未获得返航奖励");this.state==="playing"&&(this.state="lost",this.reason=t,this.rate())}progress(){var r,s;if(this.state==="won"||this.state==="lost")return;const t=this.player,e=this.mission;this.planes=this.planes.filter(a=>a.hp>0||a===t),this.balloons=this.balloons.filter(a=>a.hp>0);const i=this.planes.filter(a=>a.team===1);if(e===0&&this.balloons.length)this.objective=t.onGround?t.speed<70?"加油门 · 260 km/h 拉起":"拉起机头离地":"戳破气球  "+(5-this.balloons.length)+" / 5";else if(e===2&&this.rings.length){const a=this.rings[0];if(this.objective="穿环  "+(7-this.rings.length)+" / 7 · 低于 "+this.ceiling+" m",t.pos.y>this.ceiling){if(this.exposed=(this.exposed||0)+1/120,this.objective="雷达发现你了 · 立即下降",this.exposed>4)return this.fail("在雷达线以上暴露过久")}else this.exposed=0;const o=a.normal.dot(t.pos.clone().sub(a.pos));if(o>=0&&$a(t,a)<a.radius)this.rings.shift(),this.fx("ring",a),this.score+=120,this.rings.length||(xn(this,"scout",zt(ei(-7150),670,-7150),0,180,1),this.say("发现侦察机 · 解除限高",2));else if(o>620)return this.fail("错过了航路环")}else if(e===5){i.length||this.spawnWave();const a=!t.gun&&!t.ir&&!t.radar;a?this.resupplyAt?this.time>=this.resupplyAt&&(t.gun=160,t.ir=2,t.radar=1,this.say("紧急补给 · 航炮与导弹已装填")):this.resupplyAt=this.time+8:this.resupplyAt=0,this.objective=!t.gun&&a?"紧急补给 · "+Math.ceil(this.resupplyAt-this.time)+" s":"第 "+this.wave+" 波 · 击落 "+this.kills,this.rate()}else if(e===6)this.objective="自由飞行 · 雪山",this.score=Math.floor(this.time*2),this.rate();else if(e!==0&&this.state==="playing"){const a=i.filter(o=>o.type==="bomber");if(e===3&&a.some(o=>o.pos.z>=7150))return this.fail("轰炸机抵达了机场");this.objective=e===3?"拦截轰炸机  "+(3-a.length)+" / 3":e===4?"与王牌决斗 · 仅限航炮":e===2?"追击侦察机":"击落敌机  "+(2-i.length)+" / 2",(e===3?!a.length:!i.length)&&(this.state="bonus",this.say("目标达成 · 本场着陆 +500",4),this.rate())}(!this.target||this.target.hp<=0)&&this.select(),e===0&&!this.balloons.length||this.state==="bonus"?(this.objective=t.onGround?"刹车至完全停住":e===0?"返航 · 着陆并停住":"任务完成 · 可返航着陆",this.waypoint=Og(this),t.onGround&&t.speed<.4&&(this.score+=500,this.landed=!0,this.win("安全着陆 · +500"))):this.waypoint=((r=this.rings[0])==null?void 0:r.pos)||((s=this.target)==null?void 0:s.pos)||null}step(t,e={}){if(this.state==="won"||this.state==="lost")return;this.time+=t,this.time>=this.until&&(this.message="");for(const a of zg)e[a]&&!this.keys[a]&&this.press(a),this.keys[a]=!!e[a];if(this.state==="won"||this.state==="lost")return;const i=this.player;e.gun&&this.mission!==6&&(i.gun>0?Of(this,i):this.message||this.say("航炮弹药用完了",.7)),e.gun&&this.mission===6&&!this.message&&this.say("自由飞行 · 武器保险",.8);const r=Math.max(Math.abs(i.pos.x),Math.abs(i.pos.z));if(r>16900&&(e.assist||this.mission===6)&&(this.turnBack=!0),(r<15800&&Math.abs(i.gamma)<.016||r<13e3)&&(this.turnBack=!1),this.turnBack&&!this.message&&this.say("接近边界 · 自动调头",1),r>18600&&(this.message||this.say("接近地图边界 · 请调头",1),r>20500))return this.fail("飞出任务区域");const s=this.turnBack?ea(i,zt(i.pos.x*.85,r<15800?i.pos.y:Math.max(3900,i.pos.y),i.pos.z*.85),216,!0,this.map):e.assist?Bg(this):e;if(Bc(this,i,t,s),!(this.state==="lost"||this.state==="won")){for(const a of this.planes)a===i||a.hp<=0||Bc(this,a,t,Fg(this,a));for(const a of this.balloons)$a(i,a)<a.radius+8&&this.destroy(a);this.overG=i.g>7?this.overG+t:Math.max(0,this.overG-2*t),this.gray=Yt((this.overG-5)/2,0,.89),this.red=Yt(this.red+t*(i.g<-.75?.76:-1.2),0,.76),Dg(this,t),this.progress(),zc(this,t)}}}const vl={fus:[6,6,1380,340],glass:[6,360,630,230],duct:[656,360,700,230],wing:[6,610,810,1e3],fin:[840,610,650,500],fore:[840,1130,490,460],nozzle:[1410,6,610,320],aft:[1510,350,520,685],missile:[1350,1130,680,200]},zf=["ink","navy","trim","paper","base","metal","tire","orange","red","bright","main","nose","dark","cyan","lamp","shadow"];zf.forEach((n,t)=>vl[n]=[6+t%8*255,1638+Math.floor(t/8)*201,240,188]);const Wg=[["#ffbf12","#124893","#fff6ce","Q","01"],["#1c68c0","#d8392b","#fffdf2","C","02"],["#40836a","#ee6826","#e3e8e8","R","03"],["#c33327","#565461","#aeb4bc","I","13"],["#a32d26","#514955","#9d9b95","P","40"],["#773443","#8d3431","#b9c5c9","S","08"],["#e94334","#ffc133","#43404f","A","00"]];let Ka;function Xg(){if(Ka)return Ka;const n=document.createElement("canvas");n.width=n.height=512;const t=n.getContext("2d");let e=12345;const i=()=>((e=e*16807%2147483647)-1)/2147483646;for(let a=0;a<3;a++)for(let o=0;o<7300;o++){const l=i()*672-80,c=i()*672-80,u=i()*75+8,f=[-.35,-.6,.85][a]+i()*.26;t.lineWidth=.45+i()*1.6,t.globalAlpha=(.015+i()*.11)*(a===2?.68:1),t.strokeStyle=i()<.6?"#fffaf4":"#1b2744",t.beginPath(),t.moveTo(l,c),t.lineTo(l+u,c+u*f),t.stroke()}const r=t.getImageData(0,0,512,512),s=r.data;for(let a=0;a<s.length;a+=4){const o=i()**6*.38,l=i()>.32?255:27,c=s[a+3]/255*(1-o);for(let u=0;u<3;u++)s[a+u]=(s[a+u]*c+l*o)/(c+o);s[a+3]=(c+o)*255}return t.putImageData(r,0,0),Ka=n}function qg(n){const t=document.createElement("canvas"),e=n<3?1:.5;t.height=t.width=e*2048;const i=t.getContext("2d");i.scale(e,e);let r=2138;const s=()=>((r=r*16807%2147483647)-1)/2147483646,[a,o,l,c,u]=Wg[n],f="#172943",h="#153e7a",p="#ffbe16",g="#fffdf1",v="#d7382b",m="#627797",d=[f,h,p,g,l,"#778899","#222838","#ff7e28",v,"#ffe876",a,o,"#101929","#75d9fb","#fffcee","#3f5770"];i.fillStyle=l,i.fillRect(0,0,2048,2048),i.lineCap=i.lineJoin="round";const _=(R,D,P,N,k)=>{i.fillStyle=R,i.fillRect(D,P,N,k)};function A(R,D=!1){i.beginPath(),R.forEach(([P,N],k)=>k?i.lineTo(P,N):i.moveTo(P,N)),D&&i.closePath()}function E(R,...D){A(D,!0),i.fillStyle=R,i.fill()}function M(R,D,...P){i.strokeStyle=R,i.lineWidth=D;for(let N=1;N<P.length;N++){let[k,X]=P[N-1],[H,j]=P[N];const Q=Math.max(1,Math.ceil(Math.hypot(H-k,j-X)/19));i.beginPath(),i.moveTo(k,X);for(let rt=1;rt<Q;rt++)i.lineTo(k+(H-k)*rt/Q+s()*1.15-.57,X+(j-X)*rt/Q+s()*1.15-.57);i.lineTo(H,j),i.stroke()}}const S=(R,D,P,N)=>{i.beginPath(),i.arc(D,P,N,0,2*Math.PI),i.fillStyle=R,i.fill()},T=(R,D,P,N,k)=>{i.fillStyle=R,i.font="italic 900 "+D+'px "Arial Black",Arial,sans-serif',i.fillText(P,N,k)};function C(R,D,P,N=1){i.save(),i.translate(R,D),i.scale(P/100,P/100*N),S(g,0,0,101),S(n<3?h:v,0,0,93),E(g,[-75,28],[55,-56],[23,59],[-5,22],[27,-28],[-26,19]),E(n<3?p:f,[-14,26],[17,-10],[-16,49]),i.restore()}function x(R,D,P,N,k=1){i.save(),i.beginPath(),i.rect(R,D,P,N),i.clip();for(let X=0;X<2;X++)for(let H=0;H<P+N;H+=3+s()*6){let j=R+H,Q=j-N;i.globalAlpha=(s()*.16+.04)*k,M(f,s()*2.2+.5,[j,D+(X?N:0)],[Q,D+(X?0:N)])}i.restore()}function y(R,D,P){const[N,k,X,H]=vl[R];i.save(),i.translate(N,k),i.beginPath(),i.rect(-4,-4,X+8,H+8),i.clip(),_(D,-5,-5,X+10,H+10),P&&P(X,H),i.restore()}zf.forEach((R,D)=>y(R,d[D],(P,N)=>{(D===0||D===5||D===6||D===12||D===15)&&x(0,0,P,N)})),y("fus",l,(R,D)=>{_(a,164,0,R,45),E(a,[400,63],[966,143],[1360,143],[1380,73],[1280,5],[400,5]),E(h,[404,68],[924,139],[1360,141],[1380,151],[896,150]),_(a,184,0,59,D),_(f,182,0,5,D),_(f,242,0,2,D),_(o,-5,-5,192,D+10),_(g,174,-5,7,D+10);for(const P of[164,252,303,420,550,760,888,1085,1190,1300]){M(f,1.8,[P,-2],[P,72],[P+9,94],[P+9,202],[P,240],[P,D]);for(let N=3;N<D;N+=15)S(f,P+(N>86&&N<237?14:5),N,1.3)}for(const P of[99,216,293])M(f,1.45,[10,P],[285,P],[329,P+6],[1102,P+6],[1125,P],[1380,P]);x(-4,186,R+8,155,.71),x(-4,231,R+8,116,.84),M(g,5,[42,104],[105,92],[153,92]),M(g,2,[15,99],[92,80]),T(n===6?g:f,53,u,275,197),C(485,165,42),E(f,[370,139],[409,139],[389,185]),E(v,[374,142],[405,142],[389,178]),E(g,[382,147],[397,147],[389,166]),_(p,328,125,30,9),E(p,[358,119],[371,129],[358,138]);for(let P=0;P<7;P++)M(f,4,[564+8*P,163],[557+8*P,192]);for(let P=0;P<11;P++)M(f,3,[1145+7*P,65],[1140+7*P,85]);_(v,253,177,14,5),_(v,253,185,14,5),_(f,435,202,36,3),_(f,448,208,23,2)}),y("glass","#24497b",(R,D)=>{E("#398dc4",[-5,124],[-5,-5],[R+5,-5],[R,94],[411,80],[173,131]),E("#70c6e8",[0,96],[45,0],[R,0],[558,61],[260,46]),E("#a8e5f6",[40,75],[160,0],[490,0],[212,35]),E("#142541",[0,200],[2,152],[200,140],[232,170],[355,159],[372,85],[472,71],[489,138],[630,155],[636,232],[0,235]),S("#172943",329,121,49),S("#788e9d",326,118,40),E("#0e2547",[275,111],[328,112],[326,138],[283,139]),M(g,3,[297,101],[323,88],[343,95]),E("#9de4ef",[177,144],[270,43],[326,49],[201,143]),E(g,[219,161],[369,26],[387,25],[249,147]),M(g,5,[37,112],[68,82],[154,54]),M(g,3,[47,116],[80,90],[150,67]);for(const P of[8,150,531,626]){const N=P>300?36:-27;M(f,19,[P,0],[P+N,100],[P+N*1.18,210]),M(m,7,[P-5,0],[P-5+N,100],[P-5+N*1.18,210]),M(g,1.8,[P-6,0],[P-6+N,100],[P-6+N*1.18,210])}_(f,0,200,R,30),_(m,0,206,R,8),x(0,152,R,78)}),y("duct",l,(R,D)=>{E(a,[0,26],[382,57],[710,73],[710,112],[454,103],[230,88],[0,123]),M(f,3,[0,124],[230,89],[454,104],[710,113]),_(a,0,0,36,D),_(f,34,0,3,D),x(0,123,R,D,1.2);for(const P of[80,202,339,510,651])M(f,1.6,[P,0],[P,107],[P+10,119],[P+10,D]);for(let P=0;P<12;P++)M(f,4,[450+P*9,55],[448+P*9,79]);for(let P=0;P<6;P++)M(f,5,[127+P*12,88],[112+P*12,122]);T(f,19,"P-SKY",249,80),E(v,[43,84],[65,96],[43,111])}),y("wing",a,(R,D)=>{E(l,[-5,200],[R+5,674],[R+5,D+10],[0,D+10]),M(f,3,[0,204],[R,674]),_(h,680,-6,43,D+15),_(g,724,-6,12,D+15),_(a,736,-6,90,D+15),_(h,785,0,35,D+5),E(a,[-5,748],[R+4,651],[R+4,785],[0,911]);for(let P of[260,527,670]){M(f,2,[P,0],[P,512],[P-24,535],[P-24,D]);for(let N=0;N<D;N+=18)S(f,P+(N>525?-19:6),N,1.35)}for(const P of[205,498,748,832])M(f,2,[0,P],[R,P-97]);M(f,4,[138,744],[638,683],[681,697],[790,677]),x(0,728,240,144,.6),C(464,n===0||n===5?607:549,86,.73);for(let P=0;P<3;P++)M(v,4,[213+P*14,457],[213+P*14,563]);for(let P=0;P<8;P++)M(f,4,[145+P*10,338+P*4],[145+P*10,378+P*4]);for(let P=0;P<4;P++)M(f,3,[303+P*16,652],[303+P*16,675])}),y("fin",a,(R,D)=>{E(h,[0,0],[299,0],[67,D],[0,D]),E(h,[0,500],[R,329],[R,409],[0,548]),M(g,12,[0,466],[R,292]),M(f,2,[0,449],[R,275]),_(h,0,0,R,52),_(g,0,52,R,10),M(f,3,[544,0],[567,383],[607,439],[608,D]);for(let P=0;P<26;P++)S(f,537+P,73+P*12,2);x(0,416,R,90,.9),C(406,178,104),T(n===1||n===6?g:f,82,c+"-"+u,220,357)});for(const R of["fore","aft"])y(R,l,(D,P)=>{E(a,[0,-5],[D+4,-5],[D+4,P*.82],[0,P*.28]),_(h,D-84,-5,35,P+10),_(a,D-35,-5,45,P+10),M(f,3,[0,P*.28],[D,P*.82]),M(f,3,[0,P*.68],[D,P*.74]),M(f,2,[D*.49,0],[D*.49,P])});y("nozzle","#4d6074",(R,D)=>{for(let P=0;P<11;P++){const N=P*D/11;_("#26334b",0,N,R,5),_("#99aec3",0,N+6,R,4),E("#8392a0",[115,N+4],[374,N+10],[347,N+24],[115,N+24])}x(400,0,203,D);for(let P of[25,103,391,562])_(f,P,0,10,D)}),y("missile",g,(R,D)=>{_(f,0,0,88,D),_(a,126,0,28,D),_(h,462,0,23,D),_(v,578,0,15,D);for(let P=0;P<4;P++)_(m,184,72+P*16,97,5);x(0,131,R,69)}),i.fillStyle=i.createPattern(Xg(),"repeat"),i.fillRect(0,0,2048,2048);const L=new yf(t);return L.colorSpace=qe,L.anisotropy=4,L}const ja=new Map,Yg=new _r({color:1517638}),dt=(n,t,e)=>new V(n,t,e),ni=(n,t,e,i)=>dt(n.x+t,n.y+e,n.z+i);function Qr(n){const t=[],e=[],i=[],r=[];function s(p,g,v,m,d){t.push(p.x,p.y,p.z);const[_,A,E,M]=vl[g];e.push((_+v*E)/2048,1-(A+m*M)/2048),i.push(d*.97,d,d+(1-d)*.19)}function a(p,g,v,m,d=.85,_=[0,0],A=[1,0],E=[1,1]){s(p,m,..._,d),s(g,m,...A,d),s(v,m,...E,d)}function o(p,g,v,m,d,_=.85,A=[0,0],E=[1,0],M=[1,1],S=[0,1]){a(p,g,v,d,_,A,E,M),a(v,m,p,d,_,M,S,A)}function l(...p){for(let g=1;g<p.length;g++)r.push(...p[g-1].toArray(),...p[g].toArray())}function c(p){const g=new be;g.setAttribute("position",new se(t,3)),g.setAttribute("uv",new se(e,2)),g.setAttribute("color",new se(i,3));const v=new le(g,n);if(v.name=p,r.length){const m=new be;m.setAttribute("position",new se(r,3)),v.add(new Qs(m,Yg))}return v}function u(p,g,v=0,m=10,d=!1,_=p,A=p,E=[],M=1){const S=T=>Math.sign(T)*Math.pow(Math.abs(T),M);for(const T of[-1,1]){let C;const[x]=g[0],[y]=g.at(-1);g.forEach(([L,R,D,P=0,N=0],k)=>{const X=[],H=(L-x)/(y-x);for(let j=0;j<=m;j++){const Q=j/m,rt=Math.PI*(d?.5:1)*Q,mt=dt(v+T*R*S(Math.sin(rt)),P+D*S(Math.cos(rt)),L+N*Math.cos(rt));if(X.push(mt),j){if(C){const Rt=(j-1)/m,Lt=.2+.796*((Math.cos((rt+Rt*Math.PI*(d?.5:1))/2)+1)*.5)**.95;o(C.ring[j-1],X[j-1],mt,C.ring[j],p,Lt,[C.u,Rt],[H,Rt],[H,Q],[C.u,Q])}!k&&_&&a(dt(v,P,L),X[j-1],mt,_,.82),k===g.length-1&&A&&a(dt(v,P,L),X[j-1],mt,A,.57),E.includes(k)&&l(X[j-1],mt)}C&&(j===0||j===m)&&l(C.ring[j],mt)}C={u:H,ring:X}})}}function f(p,g,v="x",m="z",d=.08,_=!1,A="ink"){const E=p.map(P=>Math.abs(P[v])),M=p.map(P=>P[m]),S=Math.min(...E),T=Math.max(...E)-S,C=Math.min(...M),x=Math.max(...M)-C,y=p.map((P,N)=>{let k=(E[N]-S)/T,X=(M[N]-C)/x;return[_?1-k:k,m==="y"?1-X:X]}),L=v==="x"?dt(0,1,0):dt(1,0,0),R=p.map(P=>P.clone().addScaledVector(L,d*.5)),D=p.map(P=>P.clone().addScaledVector(L,-d*.5));for(let P=1;P<p.length-1;P++)for(const N of[R,D]){const k=v==="x"?N===R?.98:.46:.92;a(N[0],N[P],N[P+1],g,k,y[0],y[P],y[P+1])}for(let P=0;P<p.length;P++){const N=(P+1)%p.length;o(R[P],D[P],D[N],R[N],A,.68),l(R[P],R[N])}}function h(p,g,v,m="metal",d=!1,_=8,A=v){const E=g.clone().sub(p).normalize(),M=dt(0,1,0);Math.abs(E.y)>.91&&M.set(1,0,0),M.cross(E).normalize();const S=M.clone().cross(E).normalize();let T,C;for(let x=0;x<=_;x++){const y=x/_*Math.PI*2,L=M.clone().multiplyScalar(Math.cos(y)).addScaledVector(S,Math.sin(y)),R=p.clone().addScaledVector(L,v),D=g.clone().addScaledVector(L,A);x&&(o(T,C,D,R,m,.65+.34*L.y),a(p,T,R,m,.75),a(g,C,D,m,.75),d&&(l(T,R),l(C,D))),T=R,C=D}}return{face:a,quad:o,stroke:l,loft:u,panel:f,rod:h,finish:c}}function $g(n){const{loft:t,stroke:e,rod:i,panel:r,finish:s}=Qr(n);t("fus",[[-7.19,.13,.14,-.17],[-6.96,.46,.55,-.06],[-6.22,.701,.79,.01],[-5.34,.813,.927,.041],[-3.24,.86,.995,.04],[-2.6,.88,1.02,.05],[0,.89,1.026,.05],[2.54,.865,.968,.07],[4.53,.593,.74,.22],[5.88,.399,.428,.406],[6.74,.282,.307,.57]],0,10,!1,"ink","shadow",[2,5,7,9]),t("glass",[[-6.46,.25,.114,.693],[-5.9,.623,.52,.668],[-5.24,.646,.553,.717],[-4.82,.61,.49,.741]],0,6,!0,"ink","ink",[0,1,2,3]),t("base",[[-4.84,.617,.49,.739],[-4.42,.604,.431,.829],[-3.3,.536,.32,.82],[-1.7,.26,.117,.97]],0,7,!0,"shadow",null,[0]),r([[2.31,.64],[3.45,1.62],[4.81,3.83],[5.99,3.85],[6.18,.571]].map(([a,o])=>dt(0,o,a)),"fin","z","y",.134),i(dt(0,3.83,4.66),dt(0,3.85,6.05),.092,"navy");for(const a of[-1,1]){r([[.52,-2.38],[2.36,-1.44],[6.12,1.51],[6.12,2.61],[3.21,2.05],[.52,1.48]].map(([o,l])=>dt(o*a,.428-.041*o,l)),"wing","x","z",.171),r([[.31,4.24],[2.76,5.88],[2.71,6.5],[.31,5.86]].map(([o,l])=>dt(o*a,.547+.083*o,l)),"aft","x","z",.086);for(const[o,l]of[[1.69,-1.64],[3.28,-.83]]){const c=dt(o*a,.428-.041*o,l+.73);r([ni(c,0,0,-.69),ni(c,0,0,.83),ni(c,0,-.746,.35),ni(c,0,-.746,-.77)],"shadow","z","y",.117),t("duct",[[l-.93,.377,.464,-.491],[l-.66,.383,.51,-.491],[l+.5,.399,.54,-.491],[l+1.69,.3,.389,-.495]],o*a,8,!1,"ink",null,[0,1,3]),t("nozzle",[[l+1.49,.33,.434,-.495],[l+1.911,.281,.337,-.491]],o*a,8,!1,null,"dark",[0,1])}i(dt(.153*a,.533,6.59),dt(.159*a,.607,7.476),.071,"ink",!0,6),i(dt(.153*a,.597,7.32),dt(.159*a,.607,7.487),.084,"metal",!0,6),e(dt(.856*a,.35,-3.69),dt(.892*a,.332,1.93))}return{result:s("body"),engines:[]}}function Kg(n,t){const{loft:e,stroke:i,rod:r,panel:s,finish:a}=Qr(n),o=t===0||t===5;if(t===4)return $g(n);const l=t===2,c=o?.83:l?1.35:1.18,u=[[-7.25,.042,.042,-.045],[-6.8,.23,.216,-.01],[-6.1,.405,.38,.015],[-5.27,.534,.494,.016],[-4.45,.587,.57,.039],[-3.45,.673,.657,.071],[-2.2,.736,.738,.101],[-1.16,c*.91,.82,.112],[.38,c,.785,.087],[2.2,c,.75,.046],[3.79,c*.944,.701,.026],[5.32,c*.755,.617,.036],[6.12,c*.671,.56,.022],[6.37,c*.622,.524,0]];e("fus",u,0,12,!1,"ink","shadow",[3,8,12]),r(dt(0,-.045,-7.24),dt(0,-.045,-7.52),.033,"ink",!1,6,.008);const f=[[-4.5,.03,.014,.59],[-4.14,.31,.36,.59],[-3.62,.47,.662,.617],[-3.1,.537,.793,.646],[-2.44,.573,.826,.691],[-1.9,.557,.758,.73],[-1.28,.48,.595,.79],[-.83,.41,.41,.83],[-.54,.34,.23,.87]];e("glass",f,0,8,!0,"ink","ink",[0,2,6,8]),e("main",[[-1.25,.39,.6,.76],[-.56,.471,.42,.79],[.57,.46,.369,.73],[2.4,.348,.31,.685],[4.93,.246,.09,.59]],0,7,!0,null,null,[1,3]);for(const g of[-1,1]){const v=f.map(([T,C,x,y])=>dt(C*g,y,T));i(...v);for(let T=1;T<v.length;T++)r(v[T-1],v[T],.029,"ink",!1,4);r(dt(.61*g,.18,-3.65),dt(g*.81,.19,-3.82),.023,"ink");const m=(o?.807:l?1.185:1.063)*g,d=o?.412:l?.57:.49,_=o?-1.95:-2.4;e("duct",[[_,d,.525,-.066,.188],[_+.16,d*1.05,.566,-.08,.177],[-.32,d*1.189,.617,-.06],[1.83,d*1.08,.588,-.033],[3.96,d*.63,.54,-.022],[5.65,.058,.33,0]],m,6,!1,null,"metal",[0,1,3],.52),e("shadow",[[_-.01,d*.98,.508,-.067,.188],[_+.12,d*.824,.413,-.08,.154]],m,6,!1,null,"dark",[0,1],.52),o||e("base",[[1,.51,.56,-.015],[3.59,.64,.669,.01],[5.51,.639,.63,0],[6.46,.55,.55,0]],g*.696,9,!1,null,"metal",[2,3]);const A=o?[[.42,-1.49],[1.88,-.13],[5.08,3.42],[5.12,4.48],[.52,5.14]]:l?[[.53,-1.08],[5.12,2.76],[5.12,4.13],[.56,3.57]]:[[.56,-1.3],[5.12,2.21],[5.12,3.58],[.56,3.34]];s(A.map(([T,C])=>dt(g*T,.152-(T-.5)*.028,C)),"wing","x","z",.106);const[E,M]=A.at(-3),[,S]=A.at(-2);if(r(dt(g*E,.03,M-.29),dt(g*E,.005,S+.16),.071,"navy",!0,6),r(dt(g*E,.03,M-.38),dt(g*E,.03,M-.25),.065,g<0?"red":"cyan"),o?s([[.49,-2.25],[2.32,-1.48],[2.25,-.91],[.54,-.82]].map(([T,C])=>dt(g*T,.35+.026*T,C)),"fore","x","z",.061):s([[.55,3.62],[2.87,5.61],[2.86,6.36],[.55,6.12]].map(([T,C])=>dt(g*T,-.02-.039*T,C)),"aft","x","z",.072),!o||g===1){const C=[[2.21,.37],[3.53,1.45],[l?4.06:4.77,o?3.44:2.86],[l?5.47:5.93,o?3.42:2.82],[6.29,.37]].map(([x,y])=>dt(o?0:g*(.74+y*.237),y,x));s(C,"fin","z","y",.104),r(C[2],C[3],.056,"navy"),r(C[3],ni(C[3],0,0,.12),.044,"red")}}const h=o?[0]:[-.692,.692];for(const g of h)e("nozzle",[[5.84,.636,.642],[6.17,.681,.69],[6.67,.638,.642],[7.06,.541,.541]],g,11,!1,null,"dark",[0,1,2,3]),r(dt(g,0,7.05),dt(g,0,7.078),.421,"shadow",!0,14),r(dt(g,0,7.079),dt(g,0,7.09),.342,"dark",!0,14);return{result:a("body"),engines:h}}function jg(n){const{rod:t,panel:e,finish:i}=Qr(n);function r(s,a,o,l){const c=dt(s-.122,l,a),u=dt(s+.122,l,a);t(c,u,o,"tire",!0,16);for(const f of[-1,1]){const h=dt(s+f*.112,l,a);t(h,ni(h,f*.02,0,0),o*.63,"metal",!0,12),t(h,ni(h,f*.031,0,0),o*.42,"paper",!1,10),t(h,ni(h,f*.04,0,0),o*.175,"ink",!1,8)}}for(const s of[-1,1]){r(1.39*s,1.55,.328,-1.472);const a=dt(1.24*s,-1.472,1.55),o=dt(s*.95,-.16,1.29);t(a,o,.067,"metal",!0),t(o,dt(s*1.17,-1.047,1.46),.092,"paper",!0),t(a,dt(s*1.398,-1.48,1.55),.072),t(dt(.36*s,-.53,1.29),dt(1.23*s,-1.21,1.53),.041,"shadow"),t(dt(s*1.058,-.85,1.44),dt(s*.65,-.39,.85),.057),e([dt(1.27*s,-.24,.94),dt(1.39*s,-.97,1.22),dt(1.39*s,-.98,1.85),dt(1.27*s,-.24,2.07)],"base","z","y",.04)}r(0,-3.81,.259,-1.541),t(dt(0,-.36,-3.926),dt(0,-1.18,-3.826),.092,"paper",!0),t(dt(0,-1.11,-3.84),dt(0,-1.54,-3.81),.068,"metal",!0),t(dt(0,-1.22,-3.84),dt(0,-.33,-3.12),.049,"shadow");for(const s of[-1,1])t(dt(0,-1.14,-3.854),dt(.146*s,-1.54,-3.81),.038,"shadow",!0,6);return t(dt(0,-.922,-3.9),dt(0,-.922,-3.991),.113,"lamp",!0),e([dt(-.156,-.384,-4.213),dt(-.156,-.821,-4.208),dt(-.156,-.752,-3.47),dt(-.156,-.382,-3.18)],"main","z","y",.036),i("gear")}function Vc(n,t){const{loft:e,panel:i,rod:r,finish:s}=Qr(n),a=t?1.66:1.375;e("missile",[[-a,.018,.018],[-a+.34,.087,.087],[-.87,.104,.104],[a-.03,.104,.104],[a,.092,.092]],0,4,!1,"ink","ink",[1,4]);for(const o of[-1,1])for(const[l,c,u]of[[a-.095,.58,.28],[-.51,.428,.196]]){const f=[[.073,l-c],[u,l-.227],[u,l],[.074,l-.041]];i(f.map(([h,p])=>dt(o*h,0,p)),"base","x","z",.026),(o<0||l>0)&&i(f.map(([h,p])=>dt(0,o*h,p)),t?"navy":"paper","z","y",.026)}return r(dt(0,.05,-.165),dt(0,.401,-.162),.079,"shadow"),r(dt(0,.07,.301),dt(0,.403,.3),.077,"metal"),s(t?"radar":"ir")}function Zg(n,t){const{loft:e,face:i,finish:r}=Qr(n);e("orange",[[0,.417,.417],[.19,.404,.397],[.84,.265,.267],[1.816,.031,.033]],0,7),e("bright",[[0,.32,.317],[.42,.372,.37],[1.28,.128,.147],[2.166,.011,.012]],0,6);const s=(o,l,c)=>dt(Math.cos(o)*l,Math.sin(o)*l,c);for(let o=0;o<26;o++){const l=o/26*Math.PI*2,c=1.32+.84*(.5+.5*Math.sin(o*17.487));i(s(l-.152,.398,.227),s(l+.152,.395,.231),s(l+.133,.247,c),"orange",1),i(s(l-.08,.413,.33),s(l+.08,.41,.344),s(l,.341,c*.82),o%3?"bright":"lamp",1),i(s(l,.477,.201),s(l+.06,.483,.227),s(l-.04,.433,c*.65),"red",1),i(s(l,.227,.9),s(l+.4,.223,.873),s(l+.03,.091,c*1.177),"lamp",1)}const a=r("burner");return a.position.set(t,0,7.09),a}function Jg(n){const t=new Ye({map:qg(n),vertexColors:!0,side:tn,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}),{result:e,engines:i}=Kg(t,n),r=new fn;r.add(e,jg(t));for(const s of i)r.add(Zg(t,s));if(n!==4&&n!==5&&n!==6){const s=[[4.928,3.667],[3.904,2.879],[2.217,1.13],[3.025,1.98],[.557,.14]],a=[3,4,5,3][n],o=Vc(t,!1),l=Vc(t,!0);for(let c=0;c<a;c++)for(const u of[-1,1]){const f=(c>=2?l:o).clone(),[h,p]=s[c];f.position.set(h*u,c===4?-1.037:-.278-h*.027,p-(n===0?0:n===2?.347:.76)),f.userData.ordinal=c%2*2+(c===4?4:0)+(u===1?1:0),r.add(f)}}return r.scale.set([1,1.087,1.25,1.09,2.72,.91,1.014][n],n===4?1.944:1,[1,1.12,1.302,1.08,2.72,.966,1.066][n]),r}function Gc(n=0){ja.has(n)||ja.set(n,Jg(n));const t=ja.get(n).clone();return kf(t,!0,!1,4,6,0),t}function kf(n,t,e,i,r,s=0,a=0){for(const o of n.children)switch(o.name){case"body":o.children[0].visible=a<380;break;case"gear":o.visible=!!t&&a<380;break;case"burner":o.visible=!!e&&a<1800,o.children[0].visible=a<240,o.visible&&(o.scale.z=.926+.057*Math.sin(51*s)+.04*Math.cos(73*s));break;case"ir":o.visible=a<380&&o.userData.ordinal<i;break;case"radar":o.visible=a<380&&o.userData.ordinal<r;break}}const He=(n=117)=>()=>(n=Math.imul(1664525,n)+1013904223>>>0)/4294967296;function Oe(n,t=n){const e=document.createElement("canvas");return e.width=n,e.height=t,e.getContext("2d",{willReadFrequently:!0})}function Ke(n,t=!1){const e=new yf(n.canvas);return e.colorSpace=qe,t&&(e.wrapS=e.wrapT=Ys),e.anisotropy=4,e}function Pt(n,t,e,i,r,s,a=1,o=1){n.globalAlpha=o,n.strokeStyle=t,n.lineWidth=a,n.lineCap="round",n.beginPath(),n.moveTo(e,i),n.lineTo(r,s),n.stroke(),n.globalAlpha=1}function Hf(n,t){const e=n.createLinearGradient(0,0,0,n.canvas.height);t.forEach((i,r)=>e.addColorStop(r/(t.length-1),i)),n.fillStyle=e,n.fillRect(0,0,n.canvas.width,n.canvas.height)}function Le(n,t,e,i,r=1){n.beginPath();for(let s=0;s<t.length;s+=2)n.lineTo(t[s],t[s+1]);e&&(n.closePath(),n.fillStyle=e,n.fill()),i&&(n.strokeStyle=i,n.lineWidth=r,n.stroke())}function Cn(n,t=1,e=60){const i=He(e),{width:r,height:s}=n.canvas,a=n.getImageData(0,0,r,s),o=a.data;for(let l=0;l<o.length;l+=4){if(!o[l+3])continue;const c=(i()+i()-1)*32*t,u=i(),f=u>.75?(u-.75)**2*9*t:0;for(let h=l;h<l+3;h++)o[h]=o[h]+c+f*(253-o[h])}n.putImageData(a,0,0)}function Me(n,t=-.45,e=1100,i=110,r=1,s=71,a=["#fffef6","#fefbec","#294970"],o=1){const l=He(s),c=n.canvas.width,u=n.canvas.height;n.lineCap="round";for(let f=0;f<e;f++){const h=l()*c,p=l()*u,g=t+.14*(l()-.5)+.09*Math.sin(6*h/c+3*p/u),v=i*(.15+l()),m=Math.cos(g)*v,d=Math.sin(g)*v,_=a[Math.floor(l()*a.length)];n.globalAlpha=(.038+.19*l())*r,n.lineWidth=(.65+l()*1.85)*o,n.strokeStyle=_,n.beginPath(),n.moveTo(h-m*.5,p-d*.5),n.quadraticCurveTo(h+(l()-.5)*4,p+(l()-.5)*4,h+m*.5,p+d*.5),l()<.33&&n.lineTo(h-m*.38,p-d*.38+3),n.stroke()}n.globalAlpha=1}function Vf(n="#e3e0cf",t=-.56,e=32){const i=Oe(512);return i.fillStyle=n,i.fillRect(0,0,512,512),Me(i,t,2400,122,1.16,e),Me(i,t+1.17,560,65,.9,e+45),Cn(i,1.1,e),Ke(i,!0)}function Qg(n,t){const e=He(n),i=Oe(768,384),[r,s,a]=t,o=[];function l(p,g,v,m){o.push([p,g,v,m])}l(365,261,296,56);for(let p=0;p<11;p++){const g=100+p*56+e()*33,v=1-Math.abs(g-365)/340;l(g,245-e()*v*92,36+e()*58,37+e()*76*v)}l(290+e()*160,157,81+e()*54,64+e()*65);let c=[],u=[];for(let p=8;p<760;p+=2){let g=999,v=0;for(const[d,_,A,E]of o){const M=1-((p-d)/A)**2;if(M<0)continue;const S=Math.sqrt(M)*E;g=Math.min(g,_-S),v=Math.max(v,_+S*.72)}if(g>v)continue;const m=Math.sin(p*.17)*1.05+Math.sin(p*.084)*1.85+(e()-.5)*3;c.push(p,g+m),u.unshift(p,v+m)}const f=c.concat(u);Le(i,f,r),i.save(),i.clip(),i.globalAlpha=.52,Le(i,[0,242,88,223,132,244,217,230,274,256,350,248,405,259,475,206,527,226,582,191,626,220,728,190,770,375,0,375],s),i.globalAlpha=1,i.save(),i.clip(),Me(i,-.56,1450,103,1.65,n*3,[a,s,r]),Me(i,.39,800,100,1,n*2),i.restore(),Me(i,-.32,730,174,.78,n);for(let p=0;p<4;p++){const g=e()*5+1;i.save(),i.translate(1,-g),i.globalAlpha=.22,Le(i,u,null,a,e()*2+1),i.restore()}i.restore();for(let p=0;p<c.length-8;p+=2)e()<.7&&Pt(i,a,c[p],c[p+1],c[p+4],c[p+5],.7+1.5*e(),.14+e()*.5),e()<.08&&Pt(i,r,c[p],c[p+1],c[p]+35,c[p+1]-12,1+e()*2,.55);for(let p=0;p<69;p++){const g=e()*550+40,v=273+e()*60;Pt(i,e()<.9?r:a,g,v,g+e()*167,v-5+e()*6,1+e()*3,.65)}return Cn(i,.68,n+6),Ke(i)}const Za=new Map;function Dr(n,t){return Za.has(n)||Za.set(n,t()),Za.get(n).clone()}const de="#2d4864",Xe="#fff7d7",Sn="#1e3855";function Wc(n){const t=Oe(1536,640),e=He(141),i=(r,s,a,o,l)=>{t.fillStyle=l,t.fillRect(r,s,a,o)};Hf(t,n?["#4a97ca","#1771b5","#5394bf"]:["#8fb7c6","#345d9c","#245691"]);for(let r=0;r<1536;r+=12)Pt(t,"#173c6e",r,0,r+3*e(),640,3,.25+e()*.4),Pt(t,Xe,r+3,0,r+2,640,3,e()*.52);if(n){i(116,99,1306,550,Sn),i(124,124,1276,516,"#23486b");for(let r=190;r<1390;r+=142)Pt(t,Sn,r,158,r-220,390,15),Pt(t,"#56738e",r,158,r-220,390,2),Pt(t,Sn,r,158,r,640,12);for(let r=114;r<1434;r+=24)Pt(t,r%48?"#102955":"#273452",r,154,r+2,640,16,.25);for(const[r,s]of[[92,588],[985,1449]]){i(r,115,s-r,526,"#226db2");for(let a=r;a<s;a+=11)Pt(t,Sn,a,115,a+2,640,3,.28+e()*.42),Pt(t,"#cfdcea",a+4+e()*2,115,a+5,640,2,.23+e()*.39);for(const a of[r,s-7]){i(a-3,109,10,531,de),i(a-1,109,5,531,"#b8d2d5");for(let o=380;o<640;o+=22)Pt(t,Xe,a,o,a+1,o+14,6)}i(r+8,142,s-r-14,85,de);for(let a=r+14;a<s-28;a+=37)for(let o=149;o<226;o+=39)i(a,o,32,33,e()<.75?"#90c4d9":"#dee7d8"),Pt(t,Xe,a+1,o+19,a+19,o+1,3,.55),Pt(t,de,a+4,o+32,a+31,o+6,2,.33);i(r,230,s-r,7,Xe),i(r,239,s-r,4,Sn),i(r,585,s-r,27,de),i(r,584,s-r,3,Xe)}t.font="bold 214px Arial",t.fillStyle=Xe,t.fillText("07",225,500),i(253,533,189,6,Xe),i(179,435,42,8,Xe),i(474,435,42,8,Xe),i(1286,462,93,178,Sn),i(1295,468,76,166,"#5591b1"),i(1303,478,60,56,de),i(1310,482,48,48,"#bae3df"),i(112,84,1311,29,Sn),i(96,74,1340,13,Xe);for(let r=76;r<=1460;r+=114)Pt(t,de,r,31,r+54,71,4),Pt(t,de,r+54,71,r+114,31,4),Pt(t,Xe,r,28,r+54,68,2)}else for(let r=50;r<1510;r+=165){i(r,129,148,117,Sn);for(let s=r+7;s<r+142;s+=35)for(let a=137;a<241;a+=34)i(s,a,29,29,e()<.75?"#bddfe1":"#95bacd");i(r+150,0,6,640,de),i(r+157,0,5,640,"#b5c6cf")}return i(0,0,1536,25,de),i(0,6,1536,9,Xe),i(0,618,1536,22,de),Me(t,-.56,5600,174,1.07,281),Me(t,.62,3100,78,.64,631),Cn(t,1.2),Ke(t)}function t_(){const n=Oe(1536),t=He(662);n.fillStyle="#e6e4d4",n.fillRect(0,0,1536,1536);for(let e=0;e<4;e++)for(let i=0;i<4;i++){let r=e*384,s=i*384;n.fillStyle=["#d3d4ce","#dcded4","#f0e7d9","#dedfda","#e4decc"][Math.floor(5*t())],n.fillRect(r,s,384,384),Pt(n,"#fffdf1",r+4,s,r+3,s+384,3,.8),Pt(n,"#fffdf1",r,s+3,r+384,s+2,4,.8),Pt(n,"#384b5c",r,s,r+1,s+384,3,.74),Pt(n,"#384b5c",r,s,r+384,s+1,3,.69);for(let a=0;a<12;a++){let o=r+t()*338,l=s+t()*360;Pt(n,"#244464",o,l,o+t()*93,l-10-t()*21,t()*3,.16)}t()>.52&&Le(n,[r+2,s+32,r+34,s+39,r+52,s+79,r+97,s+98,r+124,s+136],null,"#435369",1)}return Me(n,-.38,12e3,132,.91,91),Me(n,.61,4100,112,.68,81),Cn(n,1.48),Ke(n,!0)}function e_(){const n=Oe(512,2048),t=He(66);n.fillStyle="#8d969c",n.fillRect(0,0,512,2048);for(let i=0;i<2048;i+=64)Pt(n,"#334862",0,i,512,i,1,.4);for(let i=0;i<512;i+=64)Pt(n,"#334862",i,0,i+3,2048,1,.3);for(let i=0;i<2048;i+=256)Pt(n,"#fff9e3",256,i,256,i+128,9);for(let i of[12,500])Pt(n,"#fff9e3",i,0,i,2048,8);for(let i=0;i<280;i++){let r=256+(t()-.5)*140,s=t()*2048;Pt(n,"#273548",r,s,r+5*t(),s+360*t(),1+t()*3,.09)}Me(n,-.5,4800,130,.91,96),Me(n,.61,2400,117,.67,85),Cn(n,1.31);const e=Ke(n,!0);return e.repeat.set(1,9),e}function n_(n,t){const e=new fn;n.add(e),e.position.set(0,20,t?0:8500),t&&(e.rotation.y=-2.159);const[i,r,s,a]=["#6f9fc3","#ffbc19","#fdf5dc","#e0533e"].map(M=>Dr(M,()=>Vf(M))),o=Dr("front",()=>Wc(!0)),l=Dr("side",()=>Wc(!1)),c=new Map;function u(M){return M.isMaterial?M:(c.has(M)||c.set(M,new Ye(M.isTexture?{map:M}:{color:M})),c.get(M))}function f(M,S,T,C,x,y,L,R,D=!0){const P=new Ui(x,y,L),N=new le(P,Array.isArray(R)?R.map(u):u(R));if(M.add(N),N.position.set(S,T,C),D){const k=new Qs(new Fu(P),new _r({color:"#263856",transparent:!0,opacity:.92}));N.add(k)}return N}function h(M,S,T,C,x,y,L=.04){const R=new le(new Rn(C,x),u(y));return M.add(R),R.position.set(S,L,T),R.rotation.x=-Math.PI/2,R}function p(M,S,T,C=1){const x=new fn;x.position.set(M,0,S),x.rotation.y=T,x.scale.setScalar(C),e.add(x),f(x,0,4,-10,20,8,20,[l,l,i,de,o,l]),f(x,0,7.93,-10,20.9,.32,20.9,s),f(x,0,7.72,-10,20.5,.17,20.5,Sn);for(let L of[1,-1]){const R=f(x,L*5.1,8.87,-10,10.69,.29,21,i);R.rotation.z=L*-.176,f(R,0,0,10.54,10.77,.31,.08,s),f(R,0,-.14,10.6,10.77,.06,.08,de,!1),f(x,L*9.85,3.92,.07,.17,7.73,.31,s)}const y=new be;y.setAttribute("position",new se([-10,8,.1,10,8,.1,0,9.88,.1],3)),y.setAttribute("uv",new se([0,0,1,0,.5,1],2)),x.add(new le(y,u(i)));for(let L=-5;L<=5;L++)f(x,L*.45,8.49,.17,.28,.74-.031*Math.abs(L),.1,Sn);if(h(x,0,1,20,2,"#8f9eac",.065),t){const L=f(x,4.7,10.52,-9,.083,4.8,.083,de);f(L,0,2.44,0,.17,.23,.16,a),f(L,0,1.3,0,1.48,.05,.06,de),f(L,0,1.8,0,1.23,.05,.06,de)}}function g(M,S,T){const C=new fn;e.add(C),C.position.set(M,0,S),C.scale.setScalar(T),f(C,0,5,0,3,10,3,s),f(C,0,7.9,0,3.06,.87,3.06,a),f(C,0,9.95,0,5,.54,5,i),f(C,0,11.26,0,4.4,2.21,4.4,"#5485a4"),f(C,0,12.47,0,5.1,.33,5.1,s),f(C,0,12.81,0,3.92,.36,3.84,a);for(let x=-2;x<=2;x++)f(C,x*1.07,11.27,2.21,.085,2.25,.083,de),f(C,-2.21,11.27,x*1.07,.083,2.25,.085,de);for(let x=0;x<4;x++)f(C,.6,1.44+x*1.61,1.53,1,.68,.05,de);f(C,.7,14.44,0,.11,3.2,.11,de),f(C,.7,16.11,0,.19,.29,.19,a),f(C,-1,13.94,0,.1,2.4,.1,de)}function v(M,S,T){const C=new fn;e.add(C),C.position.set(M,0,S),C.scale.setScalar(T),f(C,0,2.59,0,.077,5.18,.077,de),f(C,0,.19,0,.5,.39,.51,s),f(C,0,5.19,0,.148,.14,.148,a);for(let x=0;x<5;x++){const y=.388-x*.042,L=new le(new pl(y-.042,y,.51,13,1,!0),u(x%2?s:a));L.rotation.z=Math.PI*.55,L.position.set(-.43-x*.5,4.73-x*.083,0),C.add(L)}f(C,-.183,4.75,0,.088,.81,.09,a)}const m=Dr("concrete",t_);if(t){m.repeat.set(6,6),h(e,0,0,144,144,m,.005),h(e,0,-8,124,.21,r),h(e,0,-8.43,124,.17,r);const M=h(e,-1,4,70,.21,r);M.rotation.z=.14,h(e,-8.5,-1.46,.18,13.1,r);for(let S=-4;S<=4;S++)h(e,S*1.18,4.47-.166*S,.68,.082,s).rotation.z=.14;p(8.13,-18,-.51,1.01),g(-9.75,-67,.84),v(-5.35,-9,1.25);for(let S=0;S<5;S++){let T=-47+8*S,C=S===4?1.3:1.74+S*.1;f(e,T,C,-49,7.8,C*2,7,S%3===2?i:s),f(e,T,2*C,-49,8.1,.31,7.4,S%3===2?a:i),f(e,T,2*C-.78,-45.42,6.5,.86,.11,"#4e7390");for(let x=-3;x<4;x++)f(e,T+x,2*C-.78,-45.29,.061,.87,.11,Xe,!1);f(e,T+2.4,.86,-45.32,.9,1.71,.13,i)}for(let S=0;S<18;S++)f(e,-12+S,.85,-35,.061,1.7,.06,de),f(e,-12+S,1.32,-35,1,.058,.05,de,!1),f(e,-12+S,.72,-35,1,.058,.05,de,!1);for(let S=0;S<6;S++)for(let T=0;T<2;T++)f(e,-6.73+S*.63,1.62+T*.63,-33,.623,.62,.07,(S+T)%2?s:a,!1);for(let S=0;S<6;S++){let T=.4+S*1.48;f(e,T,.35,-11,.21,.7,.22,a),f(e,T,.42,-11,.22,.18,.23,s,!1),f(e,T,.08,-11,.36,.15,.36,de)}}else{h(e,0,0,80,2700,Dr("runway",e_),.12),m.repeat.set(12,49),h(e,210,0,273,1240,m,.08);for(let S=-1;S<=1;S++)h(e,67,S*559,60,34,"#bab9b2",.09),h(e,119,S*559,166,.92,r,.16);for(let S of[-1,1]){for(let L=-31;L<32;L+=5.2)h(e,L,S*1290,3,81,s,.2);const T=Oe(256);T.font="900 207px Arial",T.fillStyle=Xe,T.textAlign="center",T.fillText(S===1?"36":"18",128,204);const C=Ke(T),x=u(C);x.transparent=!0,x.alphaTest=.25;const y=h(e,0,S*1202,33,50,x,.18);S<0&&(y.rotation.z=Math.PI);for(let L=0;L<5;L++)h(e,S*18,900-L*440,5,35,s,.19);for(let L=0;L<3;L++)p(287,S*(117+L*141),-Math.PI/2,4.7);v(-69,S*1090,2.9)}g(150,0,3.6);const M=new Du(new Ui(1.37,.58,1.31),u(r),92);e.add(M);for(let S=0;S<92;S++)M.setMatrixAt(S,new he().makeTranslation(S%2?-41:41,.3,-1350+Math.floor(S/2)*60))}e.updateMatrixWorld();const d=new Map,_=new _r({color:"#283951",transparent:!0,opacity:.9}),A=new V;e.traverse(M=>{if(!M.geometry||M.isInstancedMesh)return;const{index:S,attributes:{position:T,uv:C},groups:x}=M.geometry,y=(L,R,D)=>{d.has(L)||d.set(L,{positions:[],uvs:[]});const{positions:P,uvs:N}=d.get(L);for(let k=R;k<R+D;k++){const X=S?S.getX(k):k;A.fromBufferAttribute(T,X).applyMatrix4(M.matrixWorld),P.push(A.x,A.y,A.z),C&&N.push(C.getX(X),C.getY(X))}};if(Array.isArray(M.material))for(const L of x)y(M.material[L.materialIndex],L.start,L.count);else y(M.isLineSegments?_:M.material,0,(S||T).count)});const E=e.children.find(M=>M.isInstancedMesh);E&&n.attach(E),n.remove(e);for(const[M,{positions:S,uvs:T}]of d){const C=new be;C.setAttribute("position",new se(S,3)),T.length&&C.setAttribute("uv",new se(T,2)),n.add(M===_?new Qs(C,M):new le(C,M))}}const ca=[["#397bc3","#69b6ec","#d5e6e7","#fff9e9","#9cb8dd","#416896","#62b7c5","#e2e9de"],["#545990","#c488b1","#ffdb9b","#fff0c0","#bf8297","#744874","#637aa4","#ffd994"],["#4677b7","#7bb9d2","#ffe2b4","#fff0d6","#c8a093","#714f60","#47a9aa","#fff1ca"],["#467fb7","#9bc8de","#eef4f2","#fffefa","#9fb5d2","#607495","#82afb6","#f9fbff"],["#6d69aa","#c094bc","#ffe0b7","#fff2d1","#bd98b1","#825d88","#83afba","#ffecd7"],["#243853","#586c86","#a1b1bd","#bdc1c5","#506081","#273a50","#427584","#d1d4db"]],{sin:Jn,cos:rr,abs:On,max:sr,PI:Ri,pow:i_,floor:Nr}=Math;function r_(n,t,e){const[i,r,s,a,o,l]=ca[t],c=Oe(1024,1280);Hf(c,[i,i,r,r,s,s]);const u=He(13);Me(c,-.4,9e3,202,.92,43,["#ffffff","#fffef0",r,i],1.15),Me(c,.27,4700,146,.78,17,["#ffffff",i,i],.9);for(let M=0;M<610;M++){const S=u()*1030,T=920+u()*148;Pt(c,a,S,T,S+u()*116,T-5*u(),u()*4+.5,u()*.44)}if(Cn(c,1.04),!e){const M=c.createLinearGradient(0,888,0,1130);M.addColorStop(0,s+"00"),M.addColorStop(1,s),c.fillStyle=M,c.fillRect(0,888,1024,400)}const f=Ke(c,!0),h=new aa(24,72,48),p=h.getAttribute("uv");for(let M=0;M<p.count;M++){const S=p.getY(M);p.setXY(M,p.getX(M)*9,S>.68?.86-(S-.68)*.57:sr(.01,(S-.46)*3.91))}const g=new Ye({map:f,side:De,fog:!1,depthWrite:!1,depthTest:!1}),v=new le(h,g);v.renderOrder=-999,v.frustumCulled=!1,n.add(v);let m;if(t===1||t===4){const M=Oe(512);for(let S=0;S<70;S++)M.globalAlpha=.041,M.fillStyle="#ffd663",M.beginPath(),M.arc(256,256,225-S*2.46,0,Ri*2),M.fill();M.globalAlpha=1,M.fillStyle="#fffbce",M.beginPath();for(let S=0;S<350;S++){const T=S*.018,C=84+u()*2;M.lineTo(256+C*rr(T),256+C*Jn(T))}M.fill();for(let S=0;S<60;S++){const T=100+u()*121,C=178+u()*198;Pt(M,"#fff3ae",T,C,T+143*u(),C-3,u()*3+.5,.64)}Cn(M,.85),m=new le(new Rn(5100,5100),new Ye({map:Ke(M),fog:!1,transparent:!0,depthWrite:!1})),m.renderOrder=-997,n.add(m)}const d=Array.from({length:5},(M,S)=>Qg(100+312*S,[a,o,l])),_=[],A=new Rn(1,1);function E(M,S,T,C,x,y,L=1){const R=new Ye({map:d[y%d.length],side:tn,transparent:!0,opacity:L,fog:!e,depthWrite:!1,forceSinglePass:!0}),D=new le(A,R);D.position.set(M,S,T),D.scale.set(C,x,1),e?D.rotation.y=-2.159:D.rotation.y=Math.atan2(-M,-T),D.userData.base=L,n.add(D),_.push(D)}if(e){const M=[[-.87,.34,.67,.27],[-.37,.153,.44,.19],[.28,.293,.48,.21],[.74,.285,.61,.33],[-.67,.135,.58,.19],[.046,.076,.31,.096],[.53,.155,.57,.18],[1,.31,.57,.19],[-.63,.56,.5,.16],[.04,.56,.48,.17],[.6,.57,.59,.22]];for(let S=0;S<M.length;S++){const[T,C,x,y]=M[S],L=457+S*13;E(L*(.832-.555*T),21+L*C,L*(.555+.832*T),x*L,y*L,S)}}else for(let M=0;M<(t===5?116:74);M++){const S=u()*2*Ri,T=2600+22800*u(),C=(t===5?870:1490)+i_(u(),1.2)*3900,x=1550+u()*5150,y=x*(.21+u()*.22),L=Jn(S)*T,R=rr(S)*T;E(L,C,R,x,y,M,.9),M%3===0&&E(L+.25*x,C-.12*y,R-.32*y,x*.71,y*.71,M+2,.85)}return M=>{if(v.position.copy(M.position),e)return;m&&(m.position.set(-4180,1790,-17400).add(M.position),m.rotation.y=.23);let S=0;for(const T of _){const C=M.position,x=T.position,y=C.distanceTo(x),L=Math.hypot(C.x-x.x,C.z-x.z),R=(C.y-x.y)/T.scale.y,D=L/T.scale.x;S=sr(S,1-te(.12,.42,Math.hypot(D,R))),T.rotation.y=Math.atan2(C.x-x.x,C.z-x.z);const P=te(73,T.scale.x*.32,y),N=1-te(16e3,24400,y);T.material.opacity=T.userData.base*P*N,T.visible=T.material.opacity>.015}return S}}function s_(n){const t=He(716),e=[],i=new be,r=650,s=156,a=new nn(new Float32Array(r*6),3);a.setUsage(nu),i.setAttribute("position",a);const o=new _r({color:"#c1d2df",transparent:!0,opacity:.52,depthWrite:!1}),l=new Qs(i,o);l.frustumCulled=!1,n.add(l);for(let u=0;u<r;u++)e.push([t()*s,t()*s,t()*s,.48+t()*1.53]);const c=(u,f)=>u-Math.round((u-f)/s)*s;return(u,f)=>{for(let h=0;h<r;h++){const[p,g,v,m]=e[h],d=c(p-12*f,u.x),_=c(g-(27+m)*f,u.y),A=c(v,u.z);a.setXYZ(2*h,d,_,A),a.setXYZ(2*h+1,d+m*.37,_+m,A)}a.needsUpdate=!0,o.opacity=(1-te(1850,3300,u.y))*.53,l.visible=o.opacity>.01}}function Gf(n,t=!1){const e=Oe(768),i=He(150);e.fillStyle=n,e.fillRect(0,0,768,768),Me(e,.12,3200,114,1.08,42),Me(e,-.44,1700,93,.92,72);for(let r=0;r<1320;r++){const s=i()*768,a=i()*768,o=3+i()*63,l=.4+i()*2.7;Pt(e,i()<.72?"#fffdf6":"#25558a",s,a,s+o,a+(i()-.5)*4,l,.1+i()*.52),!t&&i()<.31&&Pt(e,"#ffffed",s+o*.18,a+4,s+o*.7,a+3,l*.57,.69)}return Cn(e,1.19),Ke(e,!0)}function a_(n,t){const e=Gf(ca[t][6]),i=new Rn(105e3,105e3);e.repeat.set(116,133);const r=new le(i,new Ye({map:e}));r.material.customProgramCacheKey=()=>"wave"+t,r.material.onBeforeCompile=s=>{s.vertexShader=`varying vec3 delta;
`+s.vertexShader,s.vertexShader=s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
delta=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;`),s.fragmentShader=`varying vec3 delta;
`+s.fragmentShader,s.fragmentShader=s.fragmentShader.replace("#include <map_fragment>",`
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
      `)},r.rotation.x=-Ri/2,r.position.y=0,n.add(r)}const Fr=n=>new jt(n);function o_(){const n=Oe(1024),t=He(130);n.fillStyle="#b8cb8b",n.fillRect(0,0,1024,1024);for(let e=0;e<12;e++){let i=-t()*138;const r=e*86;for(;i<1024;){const s=84+t()*160;n.fillStyle=["#decb7c","#a8c174","#b4c278","#91b06b","#c4cd87","#bbc67d","#e5d686","#99b264"][Nr(t()*8)],n.fillRect(i,r,s,86);for(let a=0;a<28;a++)Pt(n,"#657443",i+a*s/28,r,i+a*s/28,r+86,1.5,.28);Pt(n,"#f7eac0",i,r,i+s,r,2.8,.9),Pt(n,"#736744",i,r,i,r+86,1.4,.78),Pt(n,"#597047",i+3,r,i+3,r+86,2,.78),i+=s}}return Me(n,-.6,6e3,130,.91),Cn(n,.88),Ke(n,!0)}function l_(n,t,e,i){const r=new Map,s=[],a=He(195),o=ca[e],l=(t===2?["#36535a","#506774","#38636c","#315767"]:["#3c674c","#5a843c","#56794f","#69904e","#84a141"]).map(Fr),c=Fr(o[7]);function u(R,D,P,N){const k=Nr(R/(i?150:8e3))+100*Nr(P/(i?150:8e3));r.has(k)||r.set(k,{treePos:[],treeCols:[],treeUvs:[]});const{treePos:X,treeCols:H,treeUvs:j}=r.get(k),Q=l[Nr(a()*l.length)].clone().multiply(c),rt=Q.clone().multiplyScalar(t===2?3.4:1.49),mt=Q.clone().multiplyScalar(.51),Rt=N*(t===2?.34:.56);for(let Lt=0;Lt<2;Lt++){const Bt=rr(Lt*Ri/2+.47)*Rt,F=Jn(Lt*Ri/2+.47)*Rt;X.push(R-Bt,D,P-F,R-Bt,D+N,P-F,R+Bt,D,P+F,R+Bt,D,P+F,R-Bt,D+N,P-F,R+Bt,D+N,P+F),H.push(...mt,...rt,...Q,...Q,...rt,...rt),j.push(0,0,0,1,1,0,1,0,0,1,1,1)}}const f=Vf("#efe9d7",-.59),h=t===0?o_():Gf(o[6],t===2),p=new Ye({map:f,vertexColors:!0,side:tn});p.customProgramCacheKey=()=>"paint"+t+i,p.userData.fields=h,p.onBeforeCompile=R=>{R.uniforms.fields={value:h},R.vertexShader=`varying vec3 wpos;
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
    `)};const g=[["#e4d29b","#adc877","#729950","#627b54","#547781","#e9c885"],["#e2ae7a","#c77047","#ae543e","#8d483c","#744241","#f8c276"],["#dbe9ee","#fefdf0","#b1ccdf","#7596b9","#466279","#fefefa"]][t].map(Fr),[v,m,d,_,A,E]=g,M=i?1:8,S=i?3:85,T=i?210:62,C=Fr("#ffffff"),x=(R,D)=>{const P=Math.sqrt(R*R+D*D);return 19.97+te(66,119,P)*(1.9+3*Ne(R/22,D/22))+te(116,193,P)*(2+6*Ne(R/62,D/72)+1.8*Ne(R/20,D/20))},y=i?x:(R,D)=>qs(t,R,D),L=R=>i?R:R+Math.sign(R)*sr(0,On(R)-20500)**2*.082;for(let R=0;R<M;R++)for(let D=0;D<M;D++){const P=(D-M*.5)*T*S,N=(R-M*.5)*T*S,k=new Rn(1,1,T,T),X=k.attributes.position,H=new Float32Array(X.count*3);let j=-1e4;for(let Q=0;Q<X.count;Q++){const rt=L(P+Q%(T+1)*S),mt=L(N+Nr(Q/(T+1))*S),Rt=y(rt,mt);if(j=sr(j,Rt),X.setXYZ(Q,rt,Rt,mt),t!==0){const Lt=ei(mt)*(t===2?1.25:1),Bt=(63+44*Ne(30,mt/900))*te(1950,2490,On(mt-8500));k.attributes.uv.setXY(Q,rt-Lt,Bt-6)}}if(!(j<0)){for(let Q=0;Q<X.count;Q++){const rt=X.getX(Q),mt=X.getY(Q),Rt=X.getZ(Q),Lt=T+1,Bt=((Q%Lt===T?y(rt+S,Rt):X.getY(Q+1))-(Q%Lt===0?y(rt-S,Rt):X.getY(Q-1)))/(S*2),F=((Q>=T*Lt?y(rt,Rt+S):X.getY(Q+Lt))-(Q<Lt?y(rt,Rt-S):X.getY(Q-Lt)))/(S*2),G=On(Bt)+On(F),K=Math.min(1,Bt*.48+F*.72),et=i?69:1,J=Ne(rt*et/870,Rt*et/870);let Mt=!1;if(t===0?(C.copy(v).lerp(m,te(1,15,mt)).lerp(d,te(120,360,mt)).lerp(A,te(390,980,mt)),mt>13&&(C.lerp(_,te(.47,.69,J)*.84),Mt=J>.61),mt<1.25&&C.lerp(E,.16),i&&C.lerp(A,te(70,190,Math.sqrt(rt*rt+Rt*Rt))*.83),C.multiplyScalar(sr(.53,1+K*.89))):t===1?(C.copy(v).lerp(m,te(43,310,mt)).lerp(d,te(.43,.98,G)),C.lerp(A,.49*te(0,.61,-K)),C.lerp(E,.72*te(.3,1,K)),C.multiplyScalar(.87+.11*Jn(mt*.047+J*.5)+.085*Jn(mt*.023)+.11*J)):(C.copy(m).lerp(d,te(.09,.81,G)).lerp(_,te(.3,1.4,-K)),C.lerp(A,te(.91,2.02,G)).lerp(E,te(.16,.85,K)),C.lerp(v,te(1310,2230,mt)*.31),mt<729&&J>.61&&(C.lerp(A,.35),Mt=!0)),Mt&&(!i||rt*rt+Rt*Rt>5500)&&(i||On(rt)>700||On(Rt-8500)>2010)&&sr(On(rt),On(Rt))<21e3&&(t!==2||On(rt-1.25*ei(Rt))>132)&&a()<.68){const Ft=i?2:3;for(let U=0;U<Ft;U++){const Jt=rt+(a()-.5)*S,It=Rt+(a()-.5)*S;u(Jt,y(Jt,It)-(i?.45:5),It,i?.85+a()*3.1:17+a()*24)}}t!==0&&C.multiplyScalar(1.035),C.multiply(c).multiplyScalar(1.066),C.toArray(H,Q*3)}k.setAttribute("color",new nn(H,3)),n.add(new le(k,p))}}if(i)for(let R=0;R<410;R++){const D=a()*Ri*2,P=68+a()*49,N=rr(D)*P,k=Jn(D)*P;u(N,x(N,k)-.4,k,1.75+a()*3.1)}if(r.size){const R=Oe(128),D=(N,k,X)=>{const H=new Path2D;for(let j=0;j<36;j++){const Q=X*(.84+a()*.28),rt=j*Ri/18;H.lineTo(N+rr(rt)*Q,k+Jn(rt)*Q)}H.closePath(),R.fillStyle=a()<.5?"#efe9be":"#f7f5e5",R.fill(H),R.lineWidth=1.7,R.strokeStyle="#716f5b",R.stroke(H)};if(R.fillStyle="#866958",R.fillRect(59,43,10,85),t===2)for(let N=5;N>0;N--){const X=N*15-11,H=N*6+9;R.beginPath(),R.moveTo(64,X-5),R.lineTo(64+H,X+39),R.lineTo(64,X+32),R.lineTo(64-H,X+39),R.closePath(),R.fillStyle="#dddcca",R.fill(),R.strokeStyle="#73685b",R.stroke()}else{for(let N=0;N<15;N++){const k=N*2.3,X=24+a()*14;D(64+rr(k)*X,58+Jn(k)*X,18+a()*10)}D(59,48,25)}R.globalCompositeOperation="source-atop",Me(R,-.48,290,38,1.68),Cn(R,1.4);const P=new Ye({map:Ke(R),alphaTest:.34,vertexColors:!0,side:tn});for(const{treePos:N,treeCols:k,treeUvs:X}of r.values()){const H=new be;H.setAttribute("position",new se(N,3)),H.setAttribute("color",new se(k,3)),H.setAttribute("uv",new se(X,2)),H.computeBoundingSphere();const j=new le(H,P);s.push(j),n.add(j)}}return s}function Xc(n,t=0,e=0,i=!1){const r=new fn;r.name="Painted landscape",n.add(r);const s=ca[e];n.background=new jt(s[2]);const a=n.fog=new ul(s[2],i?.0042:e===5?111e-6:69e-6),o=new ku(s[7],16772310,2.05),l=new Gu(s[7],1.9);l.position.set(-30,50,-24),r.add(o,l);const c=r_(r,e,i),u=a.density,f=a.color.clone(),h=Fr(s[3]),p=e===5?s_(r):null,g=l_(r,t,e,i);return!i&&t===0&&a_(r,e),n_(r,i),{update(v,m){if(!i)for(const _ of g){const A=_.geometry.boundingSphere;_.visible=A.center.distanceTo(v.position)<A.radius+17500}const d=c(v)||0;a.density=u+.00165*d,a.color.copy(f).lerp(h,d*.94),p&&p(v.position,m)},dispose(){r.removeFromParent(),n.fog===a&&(n.fog=null);const v=new Set,m=d=>{d&&!v.has(d)&&(d.dispose(),v.add(d))};r.traverse(d=>{if(d.isInstancedMesh&&d.dispose(),m(d.geometry),d.material)for(const _ of[d.material].flat())m(_.map),m(_.userData.fields),m(_)})}}}let Ja;function c_(){if(!Ja){const t=Oe(512),e=He(96);t.translate(256,256),t.fillStyle="#243550",t.beginPath();const i=[[0,-226],[20,-155],[31,-80],[42,-59],[156,79],[159,111],[42,78],[30,120],[82,188],[77,211],[29,191],[21,210],[0,211]];for(const[r,s]of i)t.lineTo(r,s);for(const[r,s]of i.reverse())t.lineTo(-r,s);t.closePath(),t.shadowBlur=13,t.shadowColor="#243550",t.fill(),t.shadowBlur=0,t.globalCompositeOperation="destination-out";for(let r=0;r<1350;r++){t.globalAlpha=e()*.66,t.lineWidth=.4+e()*2;let s=e()*400-235,a=e()*490-245;t.beginPath(),t.moveTo(s,a),t.lineTo(s+75,a-34-e()*8),t.stroke()}Ja=Ke(t)}const n=new le(new Rn(17,17),new Ye({map:Ja,transparent:!0,opacity:.54,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));return n.rotation.x=-Math.PI/2,n}const f_={quill:0,compass:1,ruler:2,ink:3,bomber:4,scout:5,ace:6},Vs=(n,t,e)=>n+(t-n)*e;function h_(n,t,e,i,r){n.position.lerpVectors(t.prev,t.pos,e),n.rotation.set(Vs(t.prevPitch,t.pitch,e),-Vs(t.prevYaw,t.yaw,e),-Vs(t.prevRoll,t.roll,e),"YXZ"),kf(n,t.gear,t.ab,t.ir,t.radar,i,r)}function u_(n){const t=new fn,e=new Map;if(n.balloons.length){const i=Oe(320),r=He(45);i.fillStyle="#ed3323",i.fillRect(0,0,320,320),i.fillStyle="#ffefc0",i.fillRect(0,183,320,40),Me(i,-.89,1900,44,1.7);for(let o=0;o<690;o++){i.strokeStyle=r()>.6?"#92262c59":"#ffd29d77",i.beginPath();let l=r()*320,c=r()*320;i.moveTo(l,c),i.lineTo(l+r()*14,c-19),i.stroke()}const s=new Ou({map:Ke(i)}),a=new Ye({color:6758189,side:De});for(let o of n.balloons){const l=new fn,c=new le(new aa(o.radius,32,20),s),u=new le(c.geometry,a);u.scale.setScalar(1.04);const f=new Sf(new be().setFromPoints(Array.from({length:24},(h,p)=>zt(3*Math.sin(p*.6),-26-p*2.4,0))),new _r({color:3552598}));l.add(c,u,f),l.position.copy(o.pos),l.scale.y=1.15,t.add(l),e.set(o,l)}}for(const i of n.rings){const r=Oe(256);r.fillStyle="#ffc720",r.fillRect(0,0,256,256),r.fillStyle="#fff8e6",r.fillRect(64,0,21,256),r.fillRect(97,0,8,256),Me(r,.8,1320,55,2);const s=Ke(r,!0);s.repeat.x=10;const a=new le(new ta(i.radius,7,10,96),new Ye({map:s}));a.add(new le(new ta(i.radius,8.8,10,96),new Ye({color:4271925,side:De}))),a.position.copy(i.pos),a.quaternion.setFromUnitVectors(zt(0,0,1),i.normal),t.add(a),e.set(i,a)}return{group:t,update(){for(let[i,r]of e)r.visible=n.balloons.includes(i)||n.rings.includes(i),i.type||r.material.color.set(i===n.rings[0]?16777215:11847903)},dispose(){t.traverse(i=>{var r,s,a,o;(r=i.geometry)==null||r.dispose(),(a=(s=i.material)==null?void 0:s.map)==null||a.dispose(),(o=i.material)==null||o.dispose()})}}}class d_{constructor(){this.renderer=new wg({canvas:document.getElementById("sky"),antialias:!0,powerPreference:"high-performance"}),this.camera=new ln(42,1,.38,5e4),this.hangar=new nc,this.airfield=Xc(this.hangar,0,0,!0),this.ground=c_(),this.hangar.add(this.ground),this.roster=new Map,this.stores=new Map,this.camDir=zt(),this.camUp=zt(),this.cameraGoal=zt(),this.zoom=0}resize(t){const e=Math.min([.8,1.35,2][t],devicePixelRatio);this.renderer.setPixelRatio(Math.min(e,Math.sqrt(41e5/(innerWidth*innerHeight)))),this.renderer.setSize(innerWidth,innerHeight,!1),this.dirty=!0,this.camera.aspect=innerWidth/innerHeight,this.camera.clearViewOffset()}select(t){var e;this.dirty=!0,(e=this.display)==null||e.removeFromParent(),this.display=Gc(t),this.display.position.y=21.8,this.hangar.add(this.display),this.ground.visible=!0,this.ground.scale.copy(this.display.scale),this.ground.position.set(.45,20.044,.55),this.angle=0,this.size=[1,1.116,1.31][t]}menu(t,e){var s;const i=this.camera;this.display.rotation.y=this.angle,this.ground.rotation.set(-Math.PI/2,this.angle,0,"YXZ");const r=e?Math.max(17.7,i.aspect*33.5):29.4;this.lastAngle===this.angle&&!this.dirty||(this.lastAngle=this.angle,this.dirty=!1,i.fov=360/Math.PI*Math.atan(r/50.48/i.aspect),i.position.set(-21*this.size,22.9+4.7*this.size,-14*this.size),i.up.set(0,1,0),i.lookAt(0,22.85,0),e?i.setViewOffset(innerWidth,innerHeight,0,innerHeight*(i.aspect<.75?.201:.215),innerWidth,innerHeight):(s=i.view)!=null&&s.enabled&&i.clearViewOffset(),i.updateProjectionMatrix(),this.airfield.update(i,t),this.renderer.render(this.hangar,i))}start(t){this.stop();const e=this.scene=new nc;this.world=Xc(e,t.map,[0,1,2,3,4,5,4][t.mission]),this.props=u_(t),e.add(this.props.group,this.ground),this.camera.clearViewOffset(),this.camDir.copy(t.player.forward),this.camUp.set(0,1,0),this.zoom=0,this.lastView=-1}stop(){this.scene&&(this.world.dispose(),this.props.dispose(),this.hangar.add(this.ground),this.ground.material.opacity=.54,this.roster.clear(),this.stores.clear(),this.scene=null)}fly(t,e,i,r,s,a){var d,_;const o=t.player,l=this.camera;for(let[A,E]of this.roster)t.planes.includes(A)||(E.removeFromParent(),this.roster.delete(A));for(let A of t.planes){if(!this.roster.has(A)){const M=Gc(f_[A.type]);this.scene.add(M),this.roster.set(A,M)}const E=this.roster.get(A);E.visible=A!==o||r!==1,h_(E,A,i,t.time,o.pos.distanceTo(A.pos))}for(const[A,E]of this.stores)t.missiles.includes(A)||(E.removeFromParent(),this.stores.delete(A));for(const A of t.missiles){if(!this.stores.has(A)){const S=(d=(this.roster.get(A.owner)||this.roster.get(o)).getObjectByName(A.kind.toLowerCase()))==null?void 0:d.clone();if(!S)continue;this.scene.add(S),this.stores.set(A,S)}const E=this.stores.get(A);E.position.lerpVectors(A.prev,A.pos,i),E.quaternion.setFromUnitVectors(zt(0,0,-1),A.vel.clone().normalize()),E.visible=A.pos.distanceToSquared(o.pos)<1050**2}const c=this.roster.get(o),u=c.position;this.ground.position.set(u.x+.55,Math.max(0,qs(t.map,u.x,u.z))+.225,u.z+.45),this.ground.rotation.set(-Math.PI/2,c.rotation.y,0,"YXZ"),this.ground.material.opacity=.56*Math.max(0,1-o.agl/180),this.ground.visible=this.ground.material.opacity>.005;let f=zt(0,0,-1).applyQuaternion(c.quaternion),h=zt(0,1,0).applyQuaternion(c.quaternion);const p=this.lastView!==r;this.lastView=r,this.zoom=Vs(this.zoom,s?1:0,1-Math.exp(-e*14));const g=(o.stall?.036:o.ab?.009:0)*(a?1:0),v=l.aspect,m=v<1;if(l.fov=(r===1?72:56+(m?14:0)+Yt((o.speed-120)/30,0,9))*(1-.52*this.zoom),r===1)l.position.copy(u).addScaledVector(f,3.1).addScaledVector(h,1.09),l.quaternion.copy(c.quaternion),l.rotateX(g*.12*Math.sin(t.time*39));else{const A=r===2?((_=t.target)==null?void 0:_.pos)||t.waypoint:null;let E=A?A.clone().sub(u).normalize():f;const M=p||A?1:1-Math.exp(-e*7);this.camDir.lerp(E,M).normalize(),this.camUp.lerp(A?zt(0,1,0):zt(0,1,0).lerp(h,.46),p?1:1-Math.exp(-e*5)).normalize();const S=(22+Math.min(11,o.speed*.026))*(1+o.jet*.11)*(m?Math.min(1.84,1/v):1),T=S*(A?.28:.22)*(1-.4*this.zoom);l.position.copy(u).addScaledVector(this.camDir,-S).addScaledVector(this.camUp,T),l.position.y=Math.max(l.position.y,qs(t.map,l.position.x,l.position.z)+2.45,2.45),l.up.copy(this.camUp),this.cameraGoal.copy(u).addScaledVector(A?E:f,S*(A?2.6:1.95)).addScaledVector(this.camUp,S*(A?.14:.045)),this.cameraGoal.x+=g*Math.sin(t.time*53)*7,this.cameraGoal.y+=g*Math.cos(t.time*38)*8,l.lookAt(this.cameraGoal)}l.updateProjectionMatrix(),l.updateMatrixWorld(),this.props.update(),this.world.update(l,t.time),this.renderer.render(this.scene,l)}}const kt=n=>document.querySelector(n),lr=[["首次飞行","海岸","晴天","起飞，戳破五个气球，返航着陆并停稳。"],["二对二","海岸","日落","与僚机并肩作战，击落两架 Ink Blot。"],["峡谷","红色峡谷","沙漠","在雷达线下穿过七个环，再击落侦察机。"],["重型来客","雪山","霜冻","在三架轰炸机抵达机场前拦截它们。"],["与王牌决斗","红色峡谷","黎明","只用航炮，在一对一决斗中击败王牌。"],["最后一架","海岸","风暴","迎战无尽的敌机，在风暴中坚持下去。"],["自由飞行","雪山","黎明","收起武器，穿过云层，自由探索雪峰。"]],Qa=[["轻型单发战斗机","转弯灵巧，机体较脆弱",[7,10,4]],["全能型战斗机","性能均衡，适合多种任务",[8,8,7]],["重型双发截击机","极速高，装甲厚，转向慢",[10,5,10]]],qt={jet:0,mission:0,level:1,records:{},volume:42,shake:!0,quality:1,invert:!1,touch:matchMedia("(pointer:coarse)").matches,hints:!0},Wf="pencilsky-notebook-v1";try{Object.assign(qt,JSON.parse(localStorage.getItem(Wf)))}catch{}const p_=new URLSearchParams(location.search).get("mission"),qc=["training","duo","canyon","intercept","ace","survival","free"].indexOf(p_);qc>=0&&(qt.mission=qc);function xl(){try{localStorage.setItem(Wf,JSON.stringify(qt))}catch{}}function Xf(n){const t=qt.mission+"-"+qt.level,e=qt.records[t];qt.records[t]={score:Math.max((e==null?void 0:e.score)||0,Math.round(n.score)),stars:Math.max((e==null?void 0:e.stars)||0,n.stars)},xl()}const qf=()=>qt.records[qt.mission+"-"+qt.level],m_=(n,t,e=!1)=>'<button id="'+n+'" class="'+(e?"primary":"minor")+'">'+t+"</button>",jn=(...n)=>'<div class="row">'+n.map(t=>m_(...t)).join("")+"</div>",g_=["简单","普通","困难"];function __(n,t,e){kt("#prev").innerHTML=Qn("left","#3273bb"),kt("#next").innerHTML=Qn("right","#3273bb"),kt("#start").insertAdjacentHTML("afterbegin",Qn("plane","#fffef0")),kt("#controls").insertAdjacentHTML("afterbegin",Qn("keyboard")),kt("#settings").insertAdjacentHTML("afterbegin",Qn("gear")),kt("#list").innerHTML=lr.map(([i],r)=>`<button class="mission" style="--s:${[-.75,.5,-.55,.3,-.2,.6,-.5][r]}deg; --x:${r%2?99:1}%; --y:${[.5,33.5,66.6,99.46][r>>1]}%" data-mission="${r}"><span class="thumb"></span><span class="info"><span><span class="num">0${r+1}</span>${i}</span><span class="rating"></span></span></button>`).join("");for(const i of document.querySelectorAll(".mission"))i.onclick=()=>{qt.mission=Number(i.dataset.mission),Pi()};Array.from(kt("#difficulty").children).forEach((i,r)=>i.onclick=()=>{qt.level=r,Pi()}),kt("#next").onclick=()=>n(1),kt("#prev").onclick=()=>n(-1),kt("#start").onclick=t,kt("#controls").onclick=()=>e("controls"),kt("#settings").onclick=()=>e("settings"),kt("#pause").onclick=()=>e("paused"),Pi()}function Pi(){var r,s;const{mission:n,jet:t,level:e}=qt,i=wi[t];for(const[a,o]of Array.from(kt("#list").children).entries())o.classList.toggle("active",n===a),o.setAttribute("aria-pressed",n===a),o.querySelector(".rating").innerHTML=Zc(((r=qt.records[a+"-"+e])==null?void 0:r.stars)||0);Array.from(kt("#difficulty").children).forEach((a,o)=>{a.classList.toggle("active",o===e),a.setAttribute("aria-pressed",o===e)}),kt("#jetName").textContent=i.name,kt("#jetName").style.fontSize=t===1?"2.65rem":"",kt("#desc").innerHTML=Qa[t][0]+"<span>"+Qa[t][1]+"</span>",kt("#stats").innerHTML=Qa[t][2].map((a,o)=>`<div class="stat" style="--p:${["#2476c5","#368950","#df5038"][o]};--v:${a*10}%">${Qn(["speed","turn","shield"][o])}${["速度","灵活","强度"][o]}<div class="meter"><i></i></div></div>`).join(""),kt("#loadout").innerHTML=["航炮","诱饵弹","红外弹","雷达弹"].map((a,o)=>"<span>"+a+" <b>"+[i.gun,i.flares,i.ir,i.radar][o]+"</b></span>").join(""),kt("#place").innerHTML=Qn("pin")+lr[n][1]+" · "+lr[n][2],kt("#best").textContent="最高分 "+(((s=qf())==null?void 0:s.score)||0),kt("#goal").textContent=lr[n][3],xl()}function v_(n,t,{close:e,home:i,start:r,show:s,resize:a,finish:o}){var v;const l=kt("#modal"),c=kt("#modal article");l.hidden=!1,c.classList.toggle("wide",n==="controls");const u='<button class="x" aria-label="关闭" id="back">×</button>',f=m=>"<h2>"+m+"</h2>",h=()=>"<div>"+lr[qt.mission][0]+"　·　"+wi[qt.jet].name+"　·　"+g_[qt.level]+"</div>",p=[["W / S","增加 / 减少油门"],["↓ / ↑",qt.invert?"俯冲 / 拉起":"拉起 / 俯冲"],["A / D","左右压坡转弯"],["Q / E","方向舵 / 滑行"],["G","收放起落架"],["B","减速 / 轮刹"],["空格","航炮"],["M","发射导弹"],["T","切换目标"],["R","红外 / 雷达弹"],["F","投放诱饵"],["按住 H","辅助飞行"],["C","追尾 / 座舱 / 锁定"],["按住 Z","放大"],["Esc","暂停 / 继续"],["Enter","结束可选飞行"]];if(n==="controls")c.innerHTML=u+f("飞行手册")+'<div class="controls">'+p.map(([m,d])=>"<div><kbd>"+m+"</kbd>"+d+"</div>").join("")+'</div><div class="hint">按住 H 可辅助起飞、追击、穿环或返航，武器由你操作。<br>按住鼠标左键开炮，右键发射导弹。红外弹适合尾追，雷达弹离架后需保持机头朝向目标，直至接近。遭到追击时收油门，再投诱饵。<br>着陆时放下起落架，对正跑道并平缓下滑，接地后收油门，按住 B 停稳。</div>'+jn(["ok","知道了",!0]);else if(n==="settings"){c.innerHTML=u+f("飞行设置")+'<label class="setting">音效音量 <input data-setting="volume" type="range" min="0" max="100" value="'+qt.volume+'"></label><label class="setting">渲染精度 <select data-setting="quality">'+["流畅","标准","高清"].map((m,d)=>'<option value="'+d+'" '+(qt.quality===d?"selected":"")+">"+m+"</option>").join("")+"</select></label>"+[["shake","镜头震动"],["invert","反转俯仰"],["touch","触屏控制"],["hints","操作提示"]].map(([m,d])=>'<label class="setting">'+d+'<input type="checkbox" data-setting="'+m+'" '+(qt[m]?"checked":"")+"></label>").join("")+jn(["ok","完成",!0]);for(const m of c.querySelectorAll("[data-setting]"))m.oninput=()=>{qt[m.dataset.setting]=m.type==="checkbox"?m.checked:Number(m.value),xl(),a()}}else if(n==="paused")c.innerHTML=u+f("飞行暂停")+h()+'<div class="hint">'+t.objective+"</div>"+jn(["ok","继续飞行",!0])+(t.state==="bonus"||t.mission>=5?jn(["end","结束飞行并结算"]):"")+jn(["guide","操控"],["prefs","设置"])+jn(["again","重新开始"],["home","返回机库"]);else{const m=t.state==="won";c.innerHTML=f(m?"飞行完成":t.mission===5?"飞行结束":"任务失败")+h()+Zc(t.stars)+"<div>"+t.reason+'</div><div class="hint">本次得分 '+Math.round(t.score)+"　|　最高分 "+qf().score+"　|　飞行 "+Math.round(t.time)+" 秒</div>"+jn(["home","返回机库"],["again","再飞一次",!0])+(m&&qt.mission<6?jn(["advance","下一任务　→"]):"")}const g=(m,d)=>{const _=kt("#"+m);_&&(_.onclick=d)};g("ok",e),g("back",e),g("home",i),g("again",r),g("end",o),g("prefs",()=>s("settings")),g("guide",()=>s("controls")),g("advance",()=>{qt.mission++,Pi(),i()}),l.onclick=m=>{m.target===l&&n!=="done"&&e()},(v=c.querySelector("button.primary"))==null||v.focus({preventScroll:!0})}const Ce="#182940",er="#11223b",cr="#fff9df",Hr="#7992aa",Ci="#495e79",pn="#c0d6e0",Vr="#ffce45",fr="#ed4932",Yf=2*Math.PI;let xi;function ai(n,t,e,i,r,s=Ce,a=2){n.beginPath(),n.arc(t,e,i,0,Yf),n.fillStyle=r,n.fill(),s&&(n.lineWidth=a,n.strokeStyle=s,n.stroke())}function _n(n,t,e,i,r,s=cr,a="Kalam"){n.font="bold "+r+"px "+a+", sans-serif",n.textAlign="center",n.textBaseline="middle",n.fillStyle=s,n.fillText(i,t,e)}function Gs(n,t,e,i=6){ai(n,t,e,i,Hr,Ce,1.8),Pt(n,Ce,t-i*.6,e+i*.4,t+i*.6,e-i*.4,1.5),Pt(n,pn,t-i*.5,e-.35*i,t,e-i*.62,1)}function $f(n,t,e,i){n.save(),n.translate(t,e),n.scale(i/85,i/85),Le(n,[-72,-84,71,-83,84,-69,86,69,73,84,-69,83,-85,68,-84,-68],Ci,Ce,3);for(const s of[-1,1])for(const a of[-1,1])Gs(n,s*68,a*68,5);ai(n,0,0,80,pn,Ce,3),ai(n,0,0,77,Hr,Ce,1),ai(n,0,0,71,er,Ce,4),n.restore()}function Yc(n,t,e,i,r,s,a,o=!1){$f(n,t,e,i),n.save(),n.translate(t,e),n.scale(i/85,i/85);for(let l=0;l<=50;l++){const c=(l/50-.5)*Math.PI*1.5,u=Math.sin(c),f=-Math.cos(c),h=l%5===0?55:62;Pt(n,o&&l>43?fr:cr,u*67,f*67,u*h,f*h,l%5===0?2.2:1.2),l%10===5&&_n(n,u*45,f*45+1,""+a*l/50,12)}_n(n,0,-22,r,13,pn),_n(n,0,55,s,11,pn),n.restore()}function $c(n,t,e,i,r,s){n.save(),n.translate(t,e),n.scale(i/85,i/85),n.save(),n.rotate((Math.max(0,Math.min(1,r/s))-.5)*Math.PI*1.5),Le(n,[-3,13,-1,-62,1,-62,4,13],Vr,Ce,1),ai(n,0,0,6,fr,cr,1),n.restore(),n.fillStyle=Ce,n.fillRect(-32,18,64,24),_n(n,0,32,Math.round(r),20),n.restore()}function x_(n,t,e,i){n.save(),n.translate(t,e),n.beginPath(),n.arc(0,0,77,0,Yf),n.clip(),n.save(),n.rotate(-i.roll);const r=Math.max(-86,Math.min(86,i.pitch*126));n.fillStyle="#3982bd",n.fillRect(-100,-100,200,200),n.fillStyle="#b26a3d",n.fillRect(-100,r,200,190),Pt(n,cr,-100,r,100,r,2);for(let s=-6;s<=6;s++)if(s){const a=s%2===0?25:12,o=r+s*11;Pt(n,cr,-a,o,a,o,1.2)}Le(n,[-5,-73,5,-73,0,-62],cr),n.restore();for(const s of[-1,1])Pt(n,Ce,12*s,2,49*s,2,6),Pt(n,Vr,12*s,1,49*s,1,4),Pt(n,Vr,12*s,1,12*s,8,4);ai(n,0,2,3,Vr),n.restore()}function M_(n){n.save(),n.translate(427,-116),n.rotate(-.118),Le(n,[-110,-71,112,-72,113,64,81,87,-106,79],"#15243799"),Le(n,[-114,-78,107,-80,105,56,75,76,-113,72],"#ffe781","#735531",1.8),Le(n,[105,56,75,76,80,52],"#fff5b6","#8e652d",1.5);for(let t=0;t<4;t++)Pt(n,"#ba994d",-105,-36+t*30,97,-34+t*30,1,.56);n.save(),n.translate(-4,-76),n.rotate(.15),Le(n,[-57,-14,57,-15,53,-6,57,0,54,5,55,14,-56,12,-52,7,-57,-2,-54,-8],"#f6ebc6bd","#a2926f8c",1),n.restore(),_n(n,-2,-24,"起落架——",36,Ce,"Ma"),_n(n,2,20,"别忘了！",39,fr,"Ma"),Pt(n,fr,-74,48,61,44,3),Pt(n,fr,-34,52,47,49,1.5),n.restore()}function S_(n,t){n.lineJoin="round",n.lineCap="round";const e=t/2,i=Math.min(1,t/1170);n.translate(e,0);for(const s of[-1,1]){n.save(),n.scale(s,1);const a=[];for(let l=0;l<=24;l++){const c=l/24;a.push([e*(.785+.199*Math.sin(c*Math.PI*.86)),c*851-13])}const o=(l,c,u)=>{for(let f=1;f<a.length;f++){const[h,p]=a[f-1],[g,v]=a[f];Pt(n,c,h+l*i,p,g+l*i,v,u*i)}};o(-22,"#fffcec50",4),o(-32,"#fffcec77",1.8),o(0,Ce,36),o(0,Ci,28),o(-9,pn,4),o(8,Hr,3);for(const l of[1,2,8,9,15,16,21]){const[c,u]=a[l];Gs(n,c,u,6*i)}Le(n,[e,475,e*.965,495,e*.925,685,e*.64,782,e*.18,902,e,910],Ci,Ce,4),Le(n,[e,564,e*.94,690,e*.56,824,e*.24,910,e,910],Ce,Ce,4);for(let l=0;l<7;l++){const c=e*(.821+l*.025);Pt(n,l%2?er:Vr,c,783-l*11,c+e*.048,783-l*11,8*i)}n.restore()}n.translate(0,900),n.scale(i,i);const r=e/i;Le(n,[-r,30,-r,-71,-546,-192,-367,-225,-279,-247,-186,-247,-145,-276,149,-277,184,-251,286,-246,387,-224,552,-193,r,-70,r,30],Ce,er,6),Le(n,[-r,30,-r,-60,-539,-185,-378,-212,-270,-235,-166,-235,-136,-263,138,-263,173,-235,273,-234,378,-211,536,-184,r,-58,r,30],Hr,er,4),Le(n,[-r,30,-r,-49,-541,-166,-271,-207,-166,-207,-134,-240,141,-240,168,-208,283,-208,536,-165,r,-50,r,30],Ci,Ce,3),Pt(n,pn,-143,-259,130,-260,3);for(const s of[-1,1]){Pt(n,pn,181*s,-231,275*s,-229,2),Pt(n,pn,292*s,-222,531*s,-183,2);for(const a of[116,282,533])Gs(n,a*s,a===116?-222:a===282?-196:-146);for(const a of[155,278,362,527])Gs(n,a*s,-18)}for(let s=-6;s<=6;s++)Pt(n,er,13*s,-257,13*s-6,-248,4);$f(n,0,-133,96),Yc(n,-194,-114,84,"SPD","km/h",2e3,!0),Yc(n,194,-114,84,"ALT","m",1e4),Le(n,[-526,-144,-320,-179,-306,-164,-308,-39,-524,-37],er,Ce,3),_n(n,-486,-120,"THR",17,pn),_n(n,-486,-86,"FUEL",16,pn),_n(n,-484,-53,"GEAR",16,pn);for(let s=0;s<3;s++)ai(n,-423+s*28,-56,9,Ci,Hr,1);M_(n)}function y_(n,t,e){const i=Oe(Math.round(n*e),Math.round(t*e));i.scale(i.canvas.height/900,i.canvas.height/900),S_(i,n/t*900);const r=Oe(384);Me(r,-.67,1900,88,.98,1007),Me(r,.81,772,75,.93,1234);const s=He(267);r.fillStyle="#fffeef40";for(let a=0;a<12800;a++)r.fillRect(s()*384,s()*384,s()*1.4,s()*2);return i.resetTransform(),i.globalCompositeOperation="source-atop",i.globalAlpha=.57,i.fillStyle=i.createPattern(r.canvas,"repeat"),i.fillRect(0,0,i.canvas.width,i.canvas.height),{w:n,h:t,dpr:e,canvas:i.canvas,loaded:document.fonts.status}}function E_(n,t,e,i,r){const s=i.player,a=Math.min(2,Math.max(1,n.canvas.width/t));(!xi||xi.w!==t||xi.h!==e||xi.dpr!==a||xi.loaded!==document.fonts.status)&&(xi=y_(t,e,a)),n.save(),n.drawImage(xi.canvas,0,0,t,e);const o=Math.min(e/900,t/1170);n.translate(t/2,e),n.scale(o,o),n.lineCap="round",x_(n,0,-133,s),$c(n,-194,-114,84,s.speed*3.6,2e3),$c(n,194,-114,84,s.pos.y,1e4);for(const[l,c,u]of[[s.throttle,-123,s.ab?"#ff803e":"#75e9df"],[s.fuel,-89,s.fuel<.18?fr:"#aee882"]]){for(let f=0;f<12;f++){const h=-448+f*7.2;Pt(n,f<l*12?u:Ci,h,c-7,h,c+7,4)}_n(n,-337,c+3,Math.round(l*100)+"%",15)}for(let l=0;l<3;l++)ai(n,-423+l*28,-56,6,s.gear?"#94ef97":Ci,null);_n(n,-337,-53,s.gear?"DN":"UP",16),n.restore()}const b_=Math.PI*2;let Or=[],Br=new Map,Ws=-2;function T_(){Or=[],Br.clear(),Ws=-2}const to=new Map;function A_(n){if(to.has(n))return to.get(n);const t=document.createElement("canvas"),e=t.getContext("2d"),i=He(n.length*7967);t.width=t.height=192,e.translate(96,96);let r={explosion:["#ac3627","#f2641e","#ffcc28","#fff5ab"],hit:["#be3d1d","#fca921","#ffe756","#fffcec"],pop:["#cd2929","#fe5b30","#ffd541","#fff1ce"],smoke:["#575669","#7f8495","#bbb8b0","#dbd9c9"],mist:["#a3adc3","#e3ebea","#fffcf1","#fffde7"],flare:["#d66222","#ffba21","#fff8a6","#fffef7"]}[n];const s=n==="smoke"||n==="mist";for(let a=0;a<4;a++){e.save(),e.rotate(a*2.04),e.strokeStyle=r[0],e.lineWidth=1.7,e.fillStyle=r[a],e.beginPath();for(let o=0;o<48;o++){const l=b_*o/48,c=(s?(1-.2*Math.sin(l*7)+i()*.14)*.75:o%2?.8+i()*.34:.3+i()*.16)*(81-a*17);e.lineTo(Math.cos(l)*c,Math.sin(l)*c)}e.closePath(),e.fill(),e.stroke(),e.clip();for(let o=0;o<480;o++){e.globalAlpha=.09+i()*.52,e.strokeStyle=o%4?"#fffef0":r[0],e.lineWidth=.55+i()*1.9;let l=i()*200-116,c=i()*195-90;e.beginPath(),e.moveTo(l,c),e.lineTo(l+28,c-17-i()*6),e.stroke()}e.restore()}return to.set(n,t),t}function w_(n,t,e,i,r,s){const{time:a,player:o}=t,l=(f,h,p,g,v=0)=>{h.z<2||!h.on||(p=Math.min(innerHeight*1.7,p),n.save(),n.translate(h.x,h.y),n.rotate(v),n.globalAlpha=Yt(g,0,1),n.drawImage(A_(f),-p/2,-p/2,p,p),n.restore())};for(const f of e)f.type==="hurt"&&(Ws=a),["explosion","hit","pop","touchdown"].includes(f.type)&&Or.push({...f,time:a});Or=Or.filter(f=>a-f.time<2.4);const c=(f,h,p,g)=>{f.z<1||h.z<1||(n.strokeStyle=g,n.lineWidth=p,n.beginPath(),n.moveTo(f.x,f.y),n.lineTo(h.x,h.y),n.stroke())};function u(f,h,p,g,v){let m=Br.get(f);m||(m=[],Br.set(f,m));const d=m.at(-1);if(d&&a-d.t<.014)return;const _=d&&a-d.t<.32?Math.ceil((a-d.t)/.026):1;for(let A=1;A<=_;A++){const E=d?zt().lerpVectors(d.pos,h,A/_):h.clone(),M=d?d.t+(a-d.t)*A/_:a;m.push({pos:E,t:M,kind:p,maxAge:g,thickness:v})}}for(const f of t.planes)if(f.hp<f.maxHp*.48&&u(f.id+"sm",f.pos.clone().addScaledVector(f.forward,-6),"smoke",2.2,11),f.g>4||f.ab||f.pos.y>2900)for(let h of[-1,1])u(f.id+"v"+h,f.pos.clone().addScaledVector(f.right,h*(f.type==="bomber"?14:5+f.jet*.47)).addScaledVector(f.forward,-3.7),"vapor",.75,.114);for(const f of t.missiles)u(f.id,f.pos,"mist",1.9,1.44);for(const f of t.flares)u(f.id,f.pos,"flare",1.3,.76);for(let[f,h]of Br){for(;h.length&&a-h[0].t>h[0].maxAge;)h.shift();if(!h.length){Br.delete(f);continue}if(!Hn(t.map,o.pos,h.at(-1).pos))continue;let p;for(const g of h){let v=(a-g.t)/g.maxAge,m=i(g.pos),d=Yt(r*g.thickness/m.z,1,28);if(p&&m.z>1&&p.z>1&&(m.on||p.on)){const _=g.kind==="mist",A=g.kind==="vapor",E=m.x-p.x,M=m.y-p.y,S=Math.hypot(E,M),T=Math.sin(g.t*81)*.17;if(S>.2){const C=Math.min(1,m.z/14),x=Math.max(.85,Math.min(d*(_?.49:.73),A?4:8))*(1+T);n.globalAlpha=(1-v)*(_?.38:A?.6:.67)*C;const y=g.kind==="smoke"?"#454856":g.kind==="flare"?"#ffd130":"#fffef3";c(p,m,x,y);for(let L=-1;L<=1;L+=2){const R=(L*.75+T)*x/S,D=M*R,P=-E*R;c({x:p.x+D,y:p.y+P,z:p.z},{x:m.x+D*.6,y:m.y+P*.6,z:m.z},Math.max(.54,x*.24),L<0?"#b8c6da":y)}n.globalAlpha=1}}(g.kind==="mist"||g.kind==="smoke")&&l(g.kind,m,d*(.62+3.1*v),.66*(1-v),g.t*3),p=m}}for(let f of[...t.missiles,...t.flares]){if(!Hn(t.map,o.pos,f.pos))continue;const h=i(zt().lerpVectors(f.prev,f.pos,s)),p=i(f.pos.clone().addScaledVector(f.vel,-.009));c(h,p,3.6,"#a8492c"),c(h,p,1.8,"#fff4ac"),l("flare",h,Yt(r*(f.kind?1.4:3.1)/h.z,6,f.kind?24:60),1,f.id)}for(let f of t.bullets){const h=zt().lerpVectors(f.prev,f.pos,s),p=i(h);if(!p.on||p.z<3||!Hn(t.map,o.pos,h))continue;const g=i(h.addScaledVector(f.vel,-Math.min(.022,f.age)));c(p,g,3.65,f.team?"#bd271f":"#c66716"),c(p,g,1.8,f.team?"#ffb167":"#fff3a1")}for(let f of Or){const{pos:h,type:p}=f,g=a-f.time,v=i(h),m=p==="explosion";if(v.z<2||!Hn(t.map,o.pos,h))continue;const d=Yt(r*(m?105:p==="pop"?80:p==="hit"?16:7)/v.z,7,innerHeight);if(m||p==="touchdown")for(let _=0;_<7;_++){const A=i(h.clone().add(zt(Math.sin(_*4)*g*26,g*(10+_*4),Math.cos(_*6)*g*20)));l(p==="touchdown"?"mist":"smoke",A,d*(.24+g*.54),.83-g*.4,_+g*.4)}g<.7&&p!=="touchdown"&&l(p,v,d*(.58+1.5*g),1-g/(p==="hit"?.19:.7),v.z%1*.04)}a-Ws<.35&&(n.fillStyle="rgba(200,35,20,"+(.35-a+Ws)*.85+")",n.fillRect(0,0,innerWidth,innerHeight))}const Ee="#142e4b",We="#174e96",Bn="#bd291d",zn="#fffdf1",Mn="#106f54",eo="#eaa629",Ir=Math.PI*2,no=180/Math.PI,Us=n=>n<1e3?Math.round(n)+" m":(n/1e3).toFixed(1)+" km";function R_(){T_()}function C_(n,t,e,i,r,s,a,o){var Bt;const l=innerWidth,c=innerHeight,u=l/2,f=c/2,h=e.player,p=e.target,g=f/Math.tan(t.fov/no/2),v=r===1,m=l<730||c<470,d=a.touch,_=Yt(Math.min(l/1180,c/760),.78,1.38),A=m?12:24*_,E=Math.round(h.speed*3.6),M=Math.round(h.pos.y),S=F=>{const G=F.clone().applyMatrix4(t.matrixWorldInverse),K=-G.z,et=u+G.x*g/Math.max(.01,K),J=f-G.y*g/Math.max(.01,K);return{x:et,y:J,z:K,on:K>0&&et>=0&&et<l&&J>=0&&J<c}};function T(F,G,K,et=16,J=Ee,Mt="center",Ft=0){n.font=et*_+"px Kalam,Ma,sans-serif",n.textAlign=Mt,n.textBaseline="middle",Ft&&(n.strokeStyle=zn,n.lineWidth=Ft*_,n.strokeText(F,G,K)),n.fillStyle=J,n.fillText(F,G,K)}function C(F,G,K,et,J=Ee,Mt=1.5){n.lineWidth=Mt*_,n.strokeStyle=J,n.beginPath(),n.moveTo(F,G),n.lineTo(K,et),n.stroke()}function x(F,G,K,et,J=2,Mt=Ir,Ft=""){n.beginPath(),n.arc(F,G,K,-Math.PI/2,Mt-Math.PI/2),Ft&&(n.fillStyle=Ft,n.fill()),n.lineWidth=J*_,n.strokeStyle=et,n.stroke()}function y(F,G,K,et,J=Ee,Mt="#fffdefeb"){n.save(),n.fillStyle=Mt,n.strokeStyle=J,n.lineWidth=1.5*_,n.beginPath(),n.moveTo(F,G),n.lineTo(F+K,G-1.1),n.lineTo(F+K-.7,G+et),n.lineTo(F+1,G+et+.85),n.closePath(),n.shadowColor="#20335460",n.shadowOffsetY=2,n.fill(),n.shadowColor="transparent",n.stroke(),n.restore()}function L(F,G,K=Ee,et=17,J){n.font=et*_+"px Kalam,Ma,sans-serif";let Mt=n.measureText(F).width+32*_;Mt>l-22&&(et*=(l-22)/Mt,Mt=l-22),y(u-Mt/2,G-15*_,Mt,31*_,K,J),T(F,u,G+_,et,K)}function R(F,G,K,et,J=14){const Mt=S(F);J*=_;let{x:Ft,y:U,z:Jt}=Mt;if(Jt<=0||Ft<A+42*_||Ft>l-A-42*_||U<86*_||U>c-80*_){if(!K)return;let St=Math.atan2(U-f,Ft-u);Jt<0&&Math.abs(Ft-u)<.01&&Math.abs(U-f)<.01&&(St=Math.PI);const _t=Math.cos(St),ie=Math.sin(St);Ft=u+_t*(u-52*_),U=f+ie*(f-(m?74:122)*_),n.save(),n.translate(Ft,U),n.rotate(St),n.beginPath(),n.moveTo(11*_,0),n.lineTo(-9*_,-9*_),n.lineTo(-6*_,0),n.lineTo(-10*_,10*_),n.closePath(),n.fillStyle=G,n.strokeStyle=zn,n.lineWidth=3*_,n.stroke(),n.fill(),n.restore(),T(Us(F.distanceTo(h.pos)),Ft,U+23*_,14,G,"center",3);return}if(!K){x(Ft,U,5*_,zn,4),x(Ft,U,5*_,G,2);return}n.save(),n.translate(Ft,U);for(let St of[4.8,2.15]){const _t=St>3?zn:G;for(let ie of[1,-1])for(let vt of[1,-1])C(ie*J*.49,vt*J,ie*J,vt*J,_t,St),C(ie*J,vt*J,ie*J,vt*J*.5,_t,St)}e.lock>0&&F===(p==null?void 0:p.pos)&&(x(0,0,J+6*_,zn,4,Ir*e.lock),x(0,0,J+6*_,e.lock===1?Mn:G,2.55,Ir*e.lock)),n.restore(),T(et,Ft,U-J-17*_,16,G,"center",3.5),p!=null&&p.hp&&p.maxHp&&p.hp<p.maxHp&&F===p.pos&&(C(Ft-18*_,U+J+13*_,Ft+18*_,U+J+13*_,zn,5),C(Ft-18*_,U+J+13*_,Ft+(p.hp/p.maxHp*36-18)*_,U+J+13*_,G,3))}if(n.clearRect(0,0,l,c),n.save(),n.lineCap="round",n.lineJoin="round",w_(n,e,i,S,g,o),v&&E_(n,l,c,e),v&&!m){n.save(),n.translate(u,f),n.rotate(h.roll),n.globalAlpha=.86;for(let F=-85;F<=85;F+=5){const G=h.pitch-F/no;if(Math.abs(G)>.45)continue;const K=Math.tan(G)*g;if(!(Math.abs(K)>c*.17)){F<0&&n.setLineDash([4,3]);for(let et of[1,-1]){for(let J=0;J<2;J++)C(et*39*_,K,et*(F===0?144:87)*_,K,J?Mn:zn,J?1.6:4);F!==0&&T(F+"°",et*105*_,K,13,Mn,"center",2.6)}n.setLineDash([])}}n.restore()}const D=S(h.pos.clone().addScaledVector(h.forward,1400));if(D.on){const{x:F,y:G}=D;for(let K of[0,1]){const et=K?Ee:zn;x(F,G,11*_,et,K?1.7:4);for(let J of[-1,1])C(F+J*8*_,G,F+J*21*_,G,et,K?1.85:4);C(F,G-8*_,F,G-19*_,et,K?1.85:4),x(F,G,1.1*_,et,K?1.85:4)}}for(const F of e.planes)F===h||F===p||!Hn(e.map,h.pos,F.pos)||R(F.pos,F.team?Bn:We,!1,"");if(p&&!e.approach){const F=h.pos.distanceTo(p.pos),G=Hn(e.map,h.pos,p.pos),K=G?e.lock===1?Mn:Bn:"#6b506e";if(R(p.pos,K,!0,(G?p.name:"地形遮挡")+"  "+Us(F),Yt((p.radius||9)*1.22*g/F/_,14,46)),e.lead&&F<2500&&G){const et=S(e.lead),J=S(p.pos);et.on&&J.on&&(n.setLineDash([4,5]),C(et.x,et.y,J.x,J.y,"#2a434e",1.4),n.setLineDash([]),x(et.x,et.y,6.5*_,zn,4),x(et.x,et.y,6.5*_,Mn,2))}}else if(e.waypoint&&!h.onGround){const F=h.pos.distanceTo(e.waypoint);R(e.waypoint,We,!0,(e.rings.length?"穿环":e.final?"下滑道":"返航")+"  "+Us(F))}if(!m){const F=A+22*_,G=(h.yaw*no%360+360)%360;for(let K=Math.floor(G/5)*5-15;K<G+20;K+=5){const et=u+(K-G)*6.9*_;C(et,F+4*_,et,F+(K%10?8:13)*_,Ee),Math.abs(et-u)>36*_&&!(K%10)&&T((K+360)%360,et,F-7*_,14,Ee,"center",3)}y(u-30*_,F-18*_,60*_,30*_),T(String(Math.round(G)%360).padStart(3,"0")+"°",u,F,18)}const P=m?Math.min(l-82,226):271*_;y(A,A,P,(m?58:75)*_),T((m?"":"0"+(e.mission+1)+"  ")+lr[e.mission][0]+"   ·   "+Math.round(e.score)+" 分",A+12*_,A+(m?16:22)*_,m?17:19,We,"left"),T(e.objective,A+12*_,A+(m?42:52)*_,m?16:18,Ee,"left");const N=e.weapon==="GUN",k=e.mission!==6,X=N?"航炮模式":e.weapon==="IR"?"红外  × "+h.ir:"雷达  × "+h.radar,H=l-A,j=A+(m?70:47)*_;if(k)if(m)T("航炮 "+h.gun+"   "+(N?"":X+"   诱饵 "+h.flares),A+4,j+4,16,Ee,"left",3),N||T(e.lockReason,H,j+4,16,e.lock===1?Mn:Bn,"right",3);else{const F=H-215*_;y(F,j,215*_,(N?44:77)*_),T("航炮 "+h.gun+"     诱饵 "+h.flares,F+14*_,j+23*_,18,Ee,"left"),N||(T(X,F+14*_,j+54*_,17,We,"left"),T(e.lockReason,H-12*_,j+54*_,e.lockReason.length>5?14:17,e.lock===1?Mn:Bn,"right"),e.lock&&C(F+2,j+73*_,F+2+209*_*e.lock,j+73*_,Mn,4))}const Q=F=>Math.round(100*F)+"%";if(!m&&!d&&!v){const F=A,G=c-A-148*_;y(F,G,220*_,148*_),T(E+" km/h",F+15*_,G+24*_,22,We,"left"),T(M+" m",F+205*_,G+24*_,22,We,"right"),C(F+12*_,G+42*_,F+207*_,G+42*_,"#3c587d8c");for(let[Mt,[Ft,U,Jt]]of[["油门",h.throttle,h.ab?Bn:We],["燃油",h.fuel,eo],["机体",h.hp/h.maxHp,Mn]].entries()){const It=G+(62+26*Mt)*_;T(Ft,F+16*_,It,16,Ee,"left");for(let St=0;St<12;St++)n.fillStyle=U>St/12?Jt:"#c1c3be",n.fillRect(F+(58+8.6*St)*_,It-4.8*_,7*_,9*_);T(Q(U),F+203*_,It,16,Jt===eo?Ee:Jt,"right")}T((h.gear?"起落架 ↓":"起落架 ↑")+"    "+h.g.toFixed(1)+" g    "+(h.ab?"加力":s.brake?"刹车":"离地 "+Math.max(0,Math.round(h.agl-1.8))+" m"),F+3*_,G-17*_,15,h.ab?Bn:Ee,"left",3.4);const K=H-76*_,et=c-A-76*_,J=72*_;x(K,et,J,Ee,2,Ir,"#fffef0dd"),x(K,et,J*.52,"#28446d70",1),C(K-J,et,K+J,et,"#28446d70"),C(K,et-J,K,et+J,"#28446d70"),C(K,et,K+J*Math.cos(e.time*2),et+J*Math.sin(e.time*2),"#0c756066",2),n.save(),n.translate(K,et),n.rotate(-h.yaw),T("N",0,-J+11*_,13,We);for(const Mt of[...e.planes,...e.balloons,...e.missiles,...e.waypoint&&e.waypoint!==(p==null?void 0:p.pos)?[{pos:e.waypoint}]:[]]){if(Mt===h)continue;const Ft=Mt.pos.clone().sub(h.pos).setY(0),U=Ft.length();Ft.multiplyScalar(J/Math.max(5800,U*1.09)),x(Ft.x,Ft.z,(Mt===p?5.2:3.3)*_,Ee,1,Ir,Mt.kind?eo:Mt.team?Bn:We)}n.restore(),n.strokeStyle=Ee,n.fillStyle="#3670b6",n.beginPath(),n.moveTo(K,et-8*_),n.lineTo(K+6*_,et+7*_),n.lineTo(K,et+4*_),n.lineTo(K-6*_,et+7*_),n.closePath(),n.fill(),n.stroke()}else{const F=v&&!m?f:m?A+102*_:A+135*_,G=v&&!m?Math.min(u*.49,266*_):u-A;T(E+" km/h",u-G,F,19,We,"left",3.5),T(M+" m",u+G,F,19,We,"right",3.5),T("油门 "+Q(h.throttle)+(h.gear?"  轮↓":"")+(h.ab?" 加力":""),u-G,F+24*_,15,h.ab?Bn:Ee,"left",3),T(h.g.toFixed(1)+" g   机体 "+Q(h.hp/h.maxHp),u+G,F+24*_,15,Ee,"right",3)}e.missiles.some(F=>F.owner===h&&!F.active&&F.target)&&!m&&T("保持雷达照射",H,j+95*_,16,We,"right",3);const mt=e.incoming?"导弹来袭  "+Us(h.pos.distanceTo(e.incoming.pos))+"   收油门 · 投诱饵":h.stall?"失速！压低机头，加大油门":!e.approach&&!h.gear&&h.agl<105&&h.vel.y<-4?"拉起！":h.fuel<.12?"燃油不足":"",Rt=m?l>590?34:A+149*_:A+89*_;if(mt&&L(mt,Rt,Bn,18,"#ffecd7f5"),e.message&&L(e.message,Rt+(mt?40*_:0),We,18),e.approach&&!h.onGround&&!m){const F=e.approach;L(e.final?"跑道 18　"+(F.lateral>0?"偏右 ":"偏左 ")+Math.abs(Math.round(F.lateral))+" m　"+(F.glide>0?"偏高 ":"偏低 ")+Math.abs(Math.round(F.glide))+" m　目标 "+F.targetSpeed+" km/h":"前往进近点，随后向南对准跑道 18",c*(v?.63:.8),We,16)}let Lt="";if(s.assist?Lt="辅助飞行中"+(e.target&&e.mission!==0?"　·　武器由你控制":""):e.approach?Lt=h.onGround?"收油门，按住 B 刹车":"G 放起落架　·　按住 H 辅助着陆":e.mission===0?Lt=h.onGround?"按住 W 加速，到 260 km/h 按 "+(a.invert?"↑":"↓")+" 拉起　·　按住 H 辅助飞行":h.gear?"按 G 收起落架　·　方向键控制飞行":"对准气球按空格开炮　·　按住 H 辅助追踪":e.mission===3&&e.weapon==="IR"&&((Bt=e.target)==null?void 0:Bt.type)==="bomber"&&h.pos.distanceTo(e.target.pos)>5e3?Lt="目标超出红外射程，按 R 换雷达弹　·　锁定后按 M 发射":e.rings.length?Lt="保持在 425 m 以下　·　按住 H 辅助穿环":e.mission===6?Lt="方向键驾驶　·　C 切换视角　·　按住 Z 放大":Lt=N?"按住 H 辅助追踪　·　瞄准绿圈后按空格开炮":"T 目标　R 切弹　M 发射　空格 航炮　F 诱饵　H 辅助",d&&(Lt=s.assist?"辅助飞行中":h.onGround?"加速后向下拉杆，或按住辅助":""),Lt&&a.hints&&(e.time<17||s.assist||e.approach||e.mission===0||e.rings.length)&&(!d||c>580)&&L(Lt,c*(d?.68:v?.969:.95),s.assist?Mn:Ee,v?14:16),e.gray||e.red){const F=n.createRadialGradient(u,f,0,u,f,Math.hypot(u,f));F.addColorStop(0,e.red?"rgba(200,0,0,"+e.red*.4+")":"rgba(108,113,119,"+e.gray*.34+")"),F.addColorStop(1,e.red?"rgba(150,0,0,"+e.red+")":"rgba(43,44,50,"+e.gray+")"),n.fillStyle=F,n.fillRect(0,0,l,c)}n.restore()}let ye,ii,Ko,jo,Kf,zr,Xs,Zo=0;function Jo(n,t,e,i){const r=ye.createBiquadFilter(),s=ye.createGain();return r.type=e,r.frequency.value=t,r.Q.value=.82,s.gain.value=i,n.connect(r).connect(s).connect(ii),{f:r,g:s}}function jf(){const n=ye.createBufferSource();return n.buffer=Ko,n}function P_(){if(ye||!window.AudioContext)return;ye=new AudioContext,ii=ye.createGain(),ii.gain.value=0,ii.connect(ye.destination),Ko=ye.createBuffer(1,ye.sampleRate*3,ye.sampleRate);const n=Ko.getChannelData(0);for(let t=0;t<n.length;t++)n[t]=Math.random()*2-1;for(let t=0;t<2;t++){const e=jf();e.loop=!0,t?Kf=Jo(e,1720,"bandpass",.03):jo=Jo(e,180,"lowpass",.1),e.start(0,t*.8)}zr=ye.createOscillator(),zr.frequency.value=310,Xs=ye.createGain(),Xs.gain.value=0,zr.connect(Xs).connect(ii),zr.start()}function yi(n,t,e,i,r="sine"){const s=ye.createOscillator(),a=ye.createGain(),o=ye.currentTime;s.type=r,s.frequency.value=n,s.frequency.exponentialRampToValueAtTime(t,o+e),a.gain.value=1e-5,a.gain.exponentialRampToValueAtTime(i,o+.007),a.gain.exponentialRampToValueAtTime(1e-4,o+e),s.connect(a).connect(ii),s.start(),s.stop(o+e)}function tr(n,t,e,i){const r=jf(),{g:s,f:a}=Jo(r,n,"lowpass",i),o=ye.currentTime;a.frequency.exponentialRampToValueAtTime(t,o+e),s.gain.exponentialRampToValueAtTime(1e-4,o+e),r.start(0,Math.random()),r.stop(o+e)}function L_(n,t){P_(),ye&&(ye.resume(),ii.gain.value=t/100,Zo=0,yi(307,640,.18,.087))}function Ml(n,t,e=[]){if(!ye)return;const i=ye.currentTime;if(ii.gain.setTargetAtTime(t/100,i,.04),!n||!t)return;const r=n.player;jo.f.frequency.setTargetAtTime(138+174*r.throttle,i,.14),jo.g.gain.setTargetAtTime(.63+.94*r.throttle+(r.ab?.85:0),i,.1),Kf.g.gain.setTargetAtTime(.017+r.speed*46e-5+(r.ab?.092:0),i,.13),zr.frequency.setTargetAtTime(245+692*r.throttle+r.speed*.27,i,.17),Xs.gain.setTargetAtTime(.009+.008*r.throttle,i,.14),(n.incoming||r.stall)&&i>Zo&&(yi(n.incoming?1130:520,n.incoming?1130:390,.18,.124,"triangle"),Zo=i+(n.incoming?.32:.66));for(const s of e){const a=1/(1+r.pos.distanceTo(s.pos)/900);s.type==="gun"&&(tr(1105,80,.14,.89*a),yi(129,48,.14,.21*a)),s.type==="launch"&&tr(3800,160,.97,1.15*a),s.type==="lock"&&yi(1380,1380,.28,.16),s.type==="ring"&&yi(580,1290,.23,.155),s.type==="pop"&&(yi(340,71,.22,.29),tr(1990,367,.11,.44)),s.type==="flare"&&tr(5180,490,.53,.38*a),(s.type==="explosion"||s.type==="hurt"||s.type==="hit")&&(tr(1790,60,1.64,1.55*a),yi(101,39,.77,.29*a)),s.type==="touchdown"&&tr(740,122,.96,1.14)}}const Ni=new Set,Ns=1/120,Qo=kt("#hud"),Zf=Qo.getContext("2d"),Pn=kt("#sky");let ke,Kt=null,Li=0,$e="",ia=0,kr=0,hr=!1,tl=!1,oi=!1,el=0,$r=0,Kr=0;const Kc={KeyG:"gear",KeyR:"weapon",KeyF:"flare",KeyT:"cycle",Tab:"cycle",KeyM:"missile",Enter:"finish"};function fa(){tl=matchMedia("(max-aspect-ratio:11/10),(max-width:740px) and (min-height:510px)").matches;const n=Math.min(devicePixelRatio,1.7);Qo.width=innerWidth*n,Qo.height=innerHeight*n,Zf.setTransform(n,0,0,n,0,0),kt("#touch").hidden=!qt.touch,ke&&(ke.resize(qt.quality),$e&&Kt?ke.fly(Kt,0,1,Li,!1,!1):$e&&ke.menu(el,tl)),fh(!Kt)}function ts(){Ni.clear(),$r=Kr=0,hr=!1,kt("#stick span").style.translate="0 0";for(const n of document.querySelectorAll(".held"))n.classList.remove("held")}function Sl(){$e="",Kt=null,kt("#modal").hidden=!0,kt("#menu").hidden=!1,kt("#playUI").hidden=!0,Pn.style.cursor="grab",Pn.style.filter="",ke.stop(),ts(),Pi(),ke.select(qt.jet),fa(),Ml(null,0)}function Jf(n){qt.jet=(qt.jet+n+3)%3,ke.select(qt.jet),Pi()}function Qf(){if($e==="done")return Sl();if(Kt&&$e!=="paused")return fi("paused");$e="",kt("#modal").hidden=!0,ts(),ia=performance.now()}function fi(n){$e=n,ts(),Ml(null,0),v_(n,Kt,{close:Qf,home:Sl,start:yl,show:fi,resize:fa,finish:th})}function yl(){oi||(oi=!0,ts(),$e="",kt("#modal").hidden=!0,kt("#loading span").textContent="正在准备飞行…",kt("#loading").hidden=!1,L_("start",qt.volume),requestAnimationFrame(()=>requestAnimationFrame(()=>{Li=0,kr=0,Kt=new Gg(qt.mission,qt.jet,qt.level),ke.start(Kt),R_(),kt("#menu").hidden=!0,kt("#playUI").hidden=!1,Pn.style.cursor="crosshair",fa(),ke.fly(Kt,0,0,0,!1,!1),kt("#loading").hidden=!0,oi=!1,ia=performance.now()})))}function th(){Kt.press("finish"),Kt.state==="won"&&(Xf(Kt),fi("done"))}const on=(...n)=>n.some(t=>Ni.has(t));function ra(n){if(Ni.add(n),n==="KeyC"&&(Li=(Li+1)%3,Kt.say(["追尾视角","座舱视角",Kt.target||Kt.waypoint?"锁定视角":"锁定视角 · 等待目标"][Li],1)),n==="Escape"||n==="KeyP")return fi("paused");Kc[n]&&Kt.press(Kc[n])}function D_(){return{pitch:Yt(Kr+on("ArrowDown")-on("ArrowUp"),-1,1)*(qt.invert?-1:1),roll:Yt($r+on("ArrowRight","KeyD")-on("ArrowLeft","KeyA"),-1,1),yaw:on("KeyE")-on("KeyQ"),throttle:on("KeyW","ShiftLeft")-on("KeyS","ControlLeft"),brake:on("KeyB"),gun:on("Space","Mouse0"),assist:on("KeyH")}}addEventListener("keydown",n=>{if(!ke||oi||n.metaKey||n.altKey)return;const t=n.code;if($e){if(n.repeat&&t==="Enter")return n.preventDefault();t==="Escape"&&(n.preventDefault(),Qf());return}Kt?(n.preventDefault(),n.repeat||ra(t)):t==="ArrowUp"||t==="ArrowDown"?(qt.mission=(qt.mission+(t==="ArrowUp"?6:1))%7,Pi(),n.preventDefault()):t==="ArrowLeft"||t==="ArrowRight"?(Jf(t==="ArrowLeft"?-1:1),n.preventDefault()):t==="Enter"&&!n.repeat&&!n.target.closest("button:focus-visible")&&(n.preventDefault(),yl())});addEventListener("keyup",n=>Ni.delete(n.code));addEventListener("blur",()=>{ts(),Kt&&!$e&&!oi&&fi("paused")});addEventListener("resize",fa);document.addEventListener("visibilitychange",()=>{document.hidden&&Kt&&!$e&&!oi&&fi("paused")});Pn.oncontextmenu=n=>n.preventDefault();Pn.onpointerdown=n=>{$e||oi||(Pn.setPointerCapture(n.pointerId),Kt?n.button===2?ra("KeyM"):ra("Mouse0"):hr={x:n.clientX})};Pn.onpointermove=n=>{!hr||Kt||(ke.angle+=(n.clientX-hr.x)*.009,hr.x=n.clientX)};Pn.onlostpointercapture=()=>{hr=!1,Ni.delete("Mouse0"),Ni.delete("KeyM")};for(const n of document.querySelectorAll("[data-key]"))n.oncontextmenu=t=>t.preventDefault(),n.onpointerdown=t=>{t.preventDefault(),n.setPointerCapture(t.pointerId),!$e&&Kt&&ra(n.dataset.key),n.classList.add("held")},n.onlostpointercapture=()=>{Ni.delete(n.dataset.key),n.classList.remove("held")};const Vn=kt("#stick");Vn.onpointerdown=n=>{Vn.setPointerCapture(n.pointerId),Vn.onpointermove(n)};Vn.onpointermove=n=>{if(!Vn.hasPointerCapture(n.pointerId))return;const t=Vn.getBoundingClientRect(),e=t.width*.31;$r=Yt((n.clientX-t.left-t.width/2)/e,-1,1),Kr=Yt((n.clientY-t.top-t.height/2)/e,-1,1),Vn.firstElementChild.style.translate=$r*e+"px "+Kr*e+"px"};Vn.onlostpointercapture=()=>{$r=Kr=0,Vn.firstElementChild.style.translate="0 0"};function eh(n){const t=Math.max(0,Math.min((n-ia)/1e3,.32));if(ia=n,!$e&&!oi)if(Kt){kr+=t;const e=D_();for(;kr>=Ns;)Kt.step(Ns,e),kr-=Ns;const i=Kt.events.splice(0),r=kr/Ns;(Kt.gray||Pn.style.filter)&&(Pn.style.filter=Kt.gray?"grayscale("+Kt.gray.toFixed(2)+")":""),ke.fly(Kt,t,r,Li,on("KeyZ"),qt.shake),C_(Zf,ke.camera,Kt,i,Li,e,qt,r),Ml(Kt,qt.volume,i),kt("#finish").hidden=Kt.state!=="bonus"&&Kt.mission<5,(Kt.state==="won"||Kt.state==="lost")&&(Xf(Kt),fi("done"))}else el+=t,ke.menu(el,tl);requestAnimationFrame(eh)}function I_(){try{ch(),__(Jf,yl,fi),ke=new d_,kt("#finish").onclick=th,Sl(),kt("#loading").hidden=!0,requestAnimationFrame(eh)}catch(n){console.error(n),kt("#loading span").textContent="无法初始化 3D 场景，请在启用 WebGL 2 的浏览器中打开。"}}I_();
