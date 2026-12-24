globalThis.MARKET_WEB=true;globalThis.MARKET_MODELS={"/models/carts.glb":"./source/public/models/carts.glb","/models/goods.glb":"./source/public/models/goods.glb","/models/holiday.glb":"./source/public/models/holiday.glb","/models/people.glb":"./source/public/models/people.glb"};globalThis.MARKET_AUDIO={"careful":"./source/public/audio/careful.mp3","christmas":"./source/public/audio/christmas.mp3","daily":"./source/public/audio/daily.mp3","ding":"./source/public/audio/ding.mp3","fall":"./source/public/audio/fall.mp3","market":"./source/public/audio/market.mp3","pick":"./source/public/audio/pick.mp3","roll":"./source/public/audio/roll.mp3","sale":"./source/public/audio/sale.mp3","scan":"./source/public/audio/scan.mp3","spring":"./source/public/audio/spring.mp3","thanks":"./source/public/audio/thanks.mp3","welcome":"./source/public/audio/welcome.mp3"};
var Cy=Object.create;var Gm=Object.defineProperty;var Ry=Object.getOwnPropertyDescriptor;var Py=Object.getOwnPropertyNames;var Iy=Object.getPrototypeOf,Ly=Object.prototype.hasOwnProperty;var At=(i,e)=>()=>(e||i((e={exports:{}}).exports,e),e.exports);var Dy=(i,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of Py(e))!Ly.call(i,r)&&r!==t&&Gm(i,r,{get:()=>e[r],enumerable:!(n=Ry(e,r))||n.enumerable});return i};var Uy=(i,e,t)=>(t=i!=null?Cy(Iy(i)):{},Dy(e||!i||!i.__esModule?Gm(t,"default",{value:i,enumerable:!0}):t,i));var ir=At(Lr=>{var Pf,Ny=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];Lr.getSymbolSize=function(e){if(!e)throw new Error('"version" cannot be null or undefined');if(e<1||e>40)throw new Error('"version" should be in range from 1 to 40');return e*4+17};Lr.getSymbolTotalCodewords=function(e){return Ny[e]};Lr.getBCHDigit=function(i){let e=0;for(;i!==0;)e++,i>>>=1;return e};Lr.setToSJISFunction=function(e){if(typeof e!="function")throw new Error('"toSJISFunc" is not a valid function.');Pf=e};Lr.isKanjiModeEnabled=function(){return typeof Pf<"u"};Lr.toSJIS=function(e){return Pf(e)}});var Dl=At(kn=>{kn.L={bit:1};kn.M={bit:0};kn.Q={bit:3};kn.H={bit:2};function Fy(i){if(typeof i!="string")throw new Error("Param is not a string");switch(i.toLowerCase()){case"l":case"low":return kn.L;case"m":case"medium":return kn.M;case"q":case"quartile":return kn.Q;case"h":case"high":return kn.H;default:throw new Error("Unknown EC Level: "+i)}}kn.isValid=function(e){return e&&typeof e.bit<"u"&&e.bit>=0&&e.bit<4};kn.from=function(e,t){if(kn.isValid(e))return e;try{return Fy(e)}catch{return t}}});var Xm=At((FA,qm)=>{function Wm(){this.buffer=[],this.length=0}Wm.prototype={get:function(i){let e=Math.floor(i/8);return(this.buffer[e]>>>7-i%8&1)===1},put:function(i,e){for(let t=0;t<e;t++)this.putBit((i>>>e-t-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(i){let e=Math.floor(this.length/8);this.buffer.length<=e&&this.buffer.push(0),i&&(this.buffer[e]|=128>>>this.length%8),this.length++}};qm.exports=Wm});var Ym=At((BA,$m)=>{function ko(i){if(!i||i<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=i,this.data=new Uint8Array(i*i),this.reservedBit=new Uint8Array(i*i)}ko.prototype.set=function(i,e,t,n){let r=i*this.size+e;this.data[r]=t,n&&(this.reservedBit[r]=!0)};ko.prototype.get=function(i,e){return this.data[i*this.size+e]};ko.prototype.xor=function(i,e,t){this.data[i*this.size+e]^=t};ko.prototype.isReserved=function(i,e){return this.reservedBit[i*this.size+e]};$m.exports=ko});var Km=At(Ul=>{var By=ir().getSymbolSize;Ul.getRowColCoords=function(e){if(e===1)return[];let t=Math.floor(e/7)+2,n=By(e),r=n===145?26:Math.ceil((n-13)/(2*t-2))*2,s=[n-7];for(let o=1;o<t-1;o++)s[o]=s[o-1]-r;return s.push(6),s.reverse()};Ul.getPositions=function(e){let t=[],n=Ul.getRowColCoords(e),r=n.length;for(let s=0;s<r;s++)for(let o=0;o<r;o++)s===0&&o===0||s===0&&o===r-1||s===r-1&&o===0||t.push([n[s],n[o]]);return t}});var Jm=At(jm=>{var Oy=ir().getSymbolSize,Zm=7;jm.getPositions=function(e){let t=Oy(e);return[[0,0],[t-Zm,0],[0,t-Zm]]}});var Qm=At(xt=>{xt.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var Dr={N1:3,N2:3,N3:40,N4:10};xt.isValid=function(e){return e!=null&&e!==""&&!isNaN(e)&&e>=0&&e<=7};xt.from=function(e){return xt.isValid(e)?parseInt(e,10):void 0};xt.getPenaltyN1=function(e){let t=e.size,n=0,r=0,s=0,o=null,a=null;for(let l=0;l<t;l++){r=s=0,o=a=null;for(let c=0;c<t;c++){let f=e.get(l,c);f===o?r++:(r>=5&&(n+=Dr.N1+(r-5)),o=f,r=1),f=e.get(c,l),f===a?s++:(s>=5&&(n+=Dr.N1+(s-5)),a=f,s=1)}r>=5&&(n+=Dr.N1+(r-5)),s>=5&&(n+=Dr.N1+(s-5))}return n};xt.getPenaltyN2=function(e){let t=e.size,n=0;for(let r=0;r<t-1;r++)for(let s=0;s<t-1;s++){let o=e.get(r,s)+e.get(r,s+1)+e.get(r+1,s)+e.get(r+1,s+1);(o===4||o===0)&&n++}return n*Dr.N2};xt.getPenaltyN3=function(e){let t=e.size,n=0,r=0,s=0;for(let o=0;o<t;o++){r=s=0;for(let a=0;a<t;a++)r=r<<1&2047|e.get(o,a),a>=10&&(r===1488||r===93)&&n++,s=s<<1&2047|e.get(a,o),a>=10&&(s===1488||s===93)&&n++}return n*Dr.N3};xt.getPenaltyN4=function(e){let t=0,n=e.data.length;for(let s=0;s<n;s++)t+=e.data[s];return Math.abs(Math.ceil(t*100/n/5)-10)*Dr.N4};function ky(i,e,t){switch(i){case xt.Patterns.PATTERN000:return(e+t)%2===0;case xt.Patterns.PATTERN001:return e%2===0;case xt.Patterns.PATTERN010:return t%3===0;case xt.Patterns.PATTERN011:return(e+t)%3===0;case xt.Patterns.PATTERN100:return(Math.floor(e/2)+Math.floor(t/3))%2===0;case xt.Patterns.PATTERN101:return e*t%2+e*t%3===0;case xt.Patterns.PATTERN110:return(e*t%2+e*t%3)%2===0;case xt.Patterns.PATTERN111:return(e*t%3+(e+t)%2)%2===0;default:throw new Error("bad maskPattern:"+i)}}xt.applyMask=function(e,t){let n=t.size;for(let r=0;r<n;r++)for(let s=0;s<n;s++)t.isReserved(s,r)||t.xor(s,r,ky(e,s,r))};xt.getBestMask=function(e,t){let n=Object.keys(xt.Patterns).length,r=0,s=1/0;for(let o=0;o<n;o++){t(o),xt.applyMask(o,e);let a=xt.getPenaltyN1(e)+xt.getPenaltyN2(e)+xt.getPenaltyN3(e)+xt.getPenaltyN4(e);xt.applyMask(o,e),a<s&&(s=a,r=o)}return r}});var Lf=At(If=>{var rr=Dl(),Nl=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],Fl=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];If.getBlocksCount=function(e,t){switch(t){case rr.L:return Nl[(e-1)*4+0];case rr.M:return Nl[(e-1)*4+1];case rr.Q:return Nl[(e-1)*4+2];case rr.H:return Nl[(e-1)*4+3];default:return}};If.getTotalCodewordsCount=function(e,t){switch(t){case rr.L:return Fl[(e-1)*4+0];case rr.M:return Fl[(e-1)*4+1];case rr.Q:return Fl[(e-1)*4+2];case rr.H:return Fl[(e-1)*4+3];default:return}}});var eg=At(Ol=>{var zo=new Uint8Array(512),Bl=new Uint8Array(256);(function(){let e=1;for(let t=0;t<255;t++)zo[t]=e,Bl[e]=t,e<<=1,e&256&&(e^=285);for(let t=255;t<512;t++)zo[t]=zo[t-255]})();Ol.log=function(e){if(e<1)throw new Error("log("+e+")");return Bl[e]};Ol.exp=function(e){return zo[e]};Ol.mul=function(e,t){return e===0||t===0?0:zo[Bl[e]+Bl[t]]}});var tg=At(Ho=>{var Df=eg();Ho.mul=function(e,t){let n=new Uint8Array(e.length+t.length-1);for(let r=0;r<e.length;r++)for(let s=0;s<t.length;s++)n[r+s]^=Df.mul(e[r],t[s]);return n};Ho.mod=function(e,t){let n=new Uint8Array(e);for(;n.length-t.length>=0;){let r=n[0];for(let o=0;o<t.length;o++)n[o]^=Df.mul(t[o],r);let s=0;for(;s<n.length&&n[s]===0;)s++;n=n.slice(s)}return n};Ho.generateECPolynomial=function(e){let t=new Uint8Array([1]);for(let n=0;n<e;n++)t=Ho.mul(t,new Uint8Array([1,Df.exp(n)]));return t}});var rg=At((WA,ig)=>{var ng=tg();function Uf(i){this.genPoly=void 0,this.degree=i,this.degree&&this.initialize(this.degree)}Uf.prototype.initialize=function(e){this.degree=e,this.genPoly=ng.generateECPolynomial(this.degree)};Uf.prototype.encode=function(e){if(!this.genPoly)throw new Error("Encoder not initialized");let t=new Uint8Array(e.length+this.degree);t.set(e);let n=ng.mod(t,this.genPoly),r=this.degree-n.length;if(r>0){let s=new Uint8Array(this.degree);return s.set(n,r),s}return n};ig.exports=Uf});var Nf=At(sg=>{sg.isValid=function(e){return!isNaN(e)&&e>=1&&e<=40}});var Ff=At(Ui=>{var og="[0-9]+",zy="[A-Z $%*+\\-./:]+",Vo="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";Vo=Vo.replace(/u/g,"\\u");var Hy="(?:(?![A-Z0-9 $%*+\\-./:]|"+Vo+`)(?:.|[\r
]))+`;Ui.KANJI=new RegExp(Vo,"g");Ui.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g");Ui.BYTE=new RegExp(Hy,"g");Ui.NUMERIC=new RegExp(og,"g");Ui.ALPHANUMERIC=new RegExp(zy,"g");var Vy=new RegExp("^"+Vo+"$"),Gy=new RegExp("^"+og+"$"),Wy=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");Ui.testKanji=function(e){return Vy.test(e)};Ui.testNumeric=function(e){return Gy.test(e)};Ui.testAlphanumeric=function(e){return Wy.test(e)}});var sr=At(Ot=>{var qy=Nf(),Bf=Ff();Ot.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]};Ot.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]};Ot.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]};Ot.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]};Ot.MIXED={bit:-1};Ot.getCharCountIndicator=function(e,t){if(!e.ccBits)throw new Error("Invalid mode: "+e);if(!qy.isValid(t))throw new Error("Invalid version: "+t);return t>=1&&t<10?e.ccBits[0]:t<27?e.ccBits[1]:e.ccBits[2]};Ot.getBestModeForData=function(e){return Bf.testNumeric(e)?Ot.NUMERIC:Bf.testAlphanumeric(e)?Ot.ALPHANUMERIC:Bf.testKanji(e)?Ot.KANJI:Ot.BYTE};Ot.toString=function(e){if(e&&e.id)return e.id;throw new Error("Invalid mode")};Ot.isValid=function(e){return e&&e.bit&&e.ccBits};function Xy(i){if(typeof i!="string")throw new Error("Param is not a string");switch(i.toLowerCase()){case"numeric":return Ot.NUMERIC;case"alphanumeric":return Ot.ALPHANUMERIC;case"kanji":return Ot.KANJI;case"byte":return Ot.BYTE;default:throw new Error("Unknown mode: "+i)}}Ot.from=function(e,t){if(Ot.isValid(e))return e;try{return Xy(e)}catch{return t}}});var fg=At(Ur=>{var kl=ir(),$y=Lf(),ag=Dl(),or=sr(),Of=Nf(),cg=7973,lg=kl.getBCHDigit(cg);function Yy(i,e,t){for(let n=1;n<=40;n++)if(e<=Ur.getCapacity(n,t,i))return n}function ug(i,e){return or.getCharCountIndicator(i,e)+4}function Ky(i,e){let t=0;return i.forEach(function(n){let r=ug(n.mode,e);t+=r+n.getBitsLength()}),t}function Zy(i,e){for(let t=1;t<=40;t++)if(Ky(i,t)<=Ur.getCapacity(t,e,or.MIXED))return t}Ur.from=function(e,t){return Of.isValid(e)?parseInt(e,10):t};Ur.getCapacity=function(e,t,n){if(!Of.isValid(e))throw new Error("Invalid QR Code version");typeof n>"u"&&(n=or.BYTE);let r=kl.getSymbolTotalCodewords(e),s=$y.getTotalCodewordsCount(e,t),o=(r-s)*8;if(n===or.MIXED)return o;let a=o-ug(n,e);switch(n){case or.NUMERIC:return Math.floor(a/10*3);case or.ALPHANUMERIC:return Math.floor(a/11*2);case or.KANJI:return Math.floor(a/13);case or.BYTE:default:return Math.floor(a/8)}};Ur.getBestVersionForData=function(e,t){let n,r=ag.from(t,ag.M);if(Array.isArray(e)){if(e.length>1)return Zy(e,r);if(e.length===0)return 1;n=e[0]}else n=e;return Yy(n.mode,n.getLength(),r)};Ur.getEncodedBits=function(e){if(!Of.isValid(e)||e<7)throw new Error("Invalid QR Code version");let t=e<<12;for(;kl.getBCHDigit(t)-lg>=0;)t^=cg<<kl.getBCHDigit(t)-lg;return e<<12|t}});var mg=At(pg=>{var kf=ir(),hg=1335,jy=21522,dg=kf.getBCHDigit(hg);pg.getEncodedBits=function(e,t){let n=e.bit<<3|t,r=n<<10;for(;kf.getBCHDigit(r)-dg>=0;)r^=hg<<kf.getBCHDigit(r)-dg;return(n<<10|r)^jy}});var xg=At((ZA,gg)=>{var Jy=sr();function vs(i){this.mode=Jy.NUMERIC,this.data=i.toString()}vs.getBitsLength=function(e){return 10*Math.floor(e/3)+(e%3?e%3*3+1:0)};vs.prototype.getLength=function(){return this.data.length};vs.prototype.getBitsLength=function(){return vs.getBitsLength(this.data.length)};vs.prototype.write=function(e){let t,n,r;for(t=0;t+3<=this.data.length;t+=3)n=this.data.substr(t,3),r=parseInt(n,10),e.put(r,10);let s=this.data.length-t;s>0&&(n=this.data.substr(t),r=parseInt(n,10),e.put(r,s*3+1))};gg.exports=vs});var yg=At((jA,_g)=>{var Qy=sr(),zf=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function Ms(i){this.mode=Qy.ALPHANUMERIC,this.data=i}Ms.getBitsLength=function(e){return 11*Math.floor(e/2)+6*(e%2)};Ms.prototype.getLength=function(){return this.data.length};Ms.prototype.getBitsLength=function(){return Ms.getBitsLength(this.data.length)};Ms.prototype.write=function(e){let t;for(t=0;t+2<=this.data.length;t+=2){let n=zf.indexOf(this.data[t])*45;n+=zf.indexOf(this.data[t+1]),e.put(n,11)}this.data.length%2&&e.put(zf.indexOf(this.data[t]),6)};_g.exports=Ms});var Mg=At((JA,vg)=>{var ev=sr();function Ss(i){this.mode=ev.BYTE,typeof i=="string"?this.data=new TextEncoder().encode(i):this.data=new Uint8Array(i)}Ss.getBitsLength=function(e){return e*8};Ss.prototype.getLength=function(){return this.data.length};Ss.prototype.getBitsLength=function(){return Ss.getBitsLength(this.data.length)};Ss.prototype.write=function(i){for(let e=0,t=this.data.length;e<t;e++)i.put(this.data[e],8)};vg.exports=Ss});var bg=At((QA,Sg)=>{var tv=sr(),nv=ir();function bs(i){this.mode=tv.KANJI,this.data=i}bs.getBitsLength=function(e){return e*13};bs.prototype.getLength=function(){return this.data.length};bs.prototype.getBitsLength=function(){return bs.getBitsLength(this.data.length)};bs.prototype.write=function(i){let e;for(e=0;e<this.data.length;e++){let t=nv.toSJIS(this.data[e]);if(t>=33088&&t<=40956)t-=33088;else if(t>=57408&&t<=60351)t-=49472;else throw new Error("Invalid SJIS character: "+this.data[e]+`
Make sure your charset is UTF-8`);t=(t>>>8&255)*192+(t&255),i.put(t,13)}};Sg.exports=bs});var wg=At((eE,Hf)=>{"use strict";var Go={single_source_shortest_paths:function(i,e,t){var n={},r={};r[e]=0;var s=Go.PriorityQueue.make();s.push(e,0);for(var o,a,l,c,f,u,d,h,m;!s.empty();){o=s.pop(),a=o.value,c=o.cost,f=i[a]||{};for(l in f)f.hasOwnProperty(l)&&(u=f[l],d=c+u,h=r[l],m=typeof r[l]>"u",(m||h>d)&&(r[l]=d,s.push(l,d),n[l]=a))}if(typeof t<"u"&&typeof r[t]>"u"){var x=["Could not find a path from ",e," to ",t,"."].join("");throw new Error(x)}return n},extract_shortest_path_from_predecessor_list:function(i,e){for(var t=[],n=e,r;n;)t.push(n),r=i[n],n=i[n];return t.reverse(),t},find_path:function(i,e,t){var n=Go.single_source_shortest_paths(i,e,t);return Go.extract_shortest_path_from_predecessor_list(n,t)},PriorityQueue:{make:function(i){var e=Go.PriorityQueue,t={},n;i=i||{};for(n in e)e.hasOwnProperty(n)&&(t[n]=e[n]);return t.queue=[],t.sorter=i.sorter||e.default_sorter,t},default_sorter:function(i,e){return i.cost-e.cost},push:function(i,e){var t={value:i,cost:e};this.queue.push(t),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};typeof Hf<"u"&&(Hf.exports=Go)});var Lg=At(ws=>{var st=sr(),Eg=xg(),Cg=yg(),Rg=Mg(),Pg=bg(),Wo=Ff(),zl=ir(),iv=wg();function Tg(i){return unescape(encodeURIComponent(i)).length}function qo(i,e,t){let n=[],r;for(;(r=i.exec(t))!==null;)n.push({data:r[0],index:r.index,mode:e,length:r[0].length});return n}function Ig(i){let e=qo(Wo.NUMERIC,st.NUMERIC,i),t=qo(Wo.ALPHANUMERIC,st.ALPHANUMERIC,i),n,r;return zl.isKanjiModeEnabled()?(n=qo(Wo.BYTE,st.BYTE,i),r=qo(Wo.KANJI,st.KANJI,i)):(n=qo(Wo.BYTE_KANJI,st.BYTE,i),r=[]),e.concat(t,n,r).sort(function(o,a){return o.index-a.index}).map(function(o){return{data:o.data,mode:o.mode,length:o.length}})}function Vf(i,e){switch(e){case st.NUMERIC:return Eg.getBitsLength(i);case st.ALPHANUMERIC:return Cg.getBitsLength(i);case st.KANJI:return Pg.getBitsLength(i);case st.BYTE:return Rg.getBitsLength(i)}}function rv(i){return i.reduce(function(e,t){let n=e.length-1>=0?e[e.length-1]:null;return n&&n.mode===t.mode?(e[e.length-1].data+=t.data,e):(e.push(t),e)},[])}function sv(i){let e=[];for(let t=0;t<i.length;t++){let n=i[t];switch(n.mode){case st.NUMERIC:e.push([n,{data:n.data,mode:st.ALPHANUMERIC,length:n.length},{data:n.data,mode:st.BYTE,length:n.length}]);break;case st.ALPHANUMERIC:e.push([n,{data:n.data,mode:st.BYTE,length:n.length}]);break;case st.KANJI:e.push([n,{data:n.data,mode:st.BYTE,length:Tg(n.data)}]);break;case st.BYTE:e.push([{data:n.data,mode:st.BYTE,length:Tg(n.data)}])}}return e}function ov(i,e){let t={},n={start:{}},r=["start"];for(let s=0;s<i.length;s++){let o=i[s],a=[];for(let l=0;l<o.length;l++){let c=o[l],f=""+s+l;a.push(f),t[f]={node:c,lastCount:0},n[f]={};for(let u=0;u<r.length;u++){let d=r[u];t[d]&&t[d].node.mode===c.mode?(n[d][f]=Vf(t[d].lastCount+c.length,c.mode)-Vf(t[d].lastCount,c.mode),t[d].lastCount+=c.length):(t[d]&&(t[d].lastCount=c.length),n[d][f]=Vf(c.length,c.mode)+4+st.getCharCountIndicator(c.mode,e))}}r=a}for(let s=0;s<r.length;s++)n[r[s]].end=0;return{map:n,table:t}}function Ag(i,e){let t,n=st.getBestModeForData(i);if(t=st.from(e,n),t!==st.BYTE&&t.bit<n.bit)throw new Error('"'+i+'" cannot be encoded with mode '+st.toString(t)+`.
 Suggested mode is: `+st.toString(n));switch(t===st.KANJI&&!zl.isKanjiModeEnabled()&&(t=st.BYTE),t){case st.NUMERIC:return new Eg(i);case st.ALPHANUMERIC:return new Cg(i);case st.KANJI:return new Pg(i);case st.BYTE:return new Rg(i)}}ws.fromArray=function(e){return e.reduce(function(t,n){return typeof n=="string"?t.push(Ag(n,null)):n.data&&t.push(Ag(n.data,n.mode)),t},[])};ws.fromString=function(e,t){let n=Ig(e,zl.isKanjiModeEnabled()),r=sv(n),s=ov(r,t),o=iv.find_path(s.map,"start","end"),a=[];for(let l=1;l<o.length-1;l++)a.push(s.table[o[l]].node);return ws.fromArray(rv(a))};ws.rawSplit=function(e){return ws.fromArray(Ig(e,zl.isKanjiModeEnabled()))}});var Ug=At(Dg=>{var Vl=ir(),Gf=Dl(),av=Xm(),lv=Ym(),cv=Km(),uv=Jm(),Xf=Qm(),$f=Lf(),fv=rg(),Hl=fg(),dv=mg(),hv=sr(),Wf=Lg();function pv(i,e){let t=i.size,n=uv.getPositions(e);for(let r=0;r<n.length;r++){let s=n[r][0],o=n[r][1];for(let a=-1;a<=7;a++)if(!(s+a<=-1||t<=s+a))for(let l=-1;l<=7;l++)o+l<=-1||t<=o+l||(a>=0&&a<=6&&(l===0||l===6)||l>=0&&l<=6&&(a===0||a===6)||a>=2&&a<=4&&l>=2&&l<=4?i.set(s+a,o+l,!0,!0):i.set(s+a,o+l,!1,!0))}}function mv(i){let e=i.size;for(let t=8;t<e-8;t++){let n=t%2===0;i.set(t,6,n,!0),i.set(6,t,n,!0)}}function gv(i,e){let t=cv.getPositions(e);for(let n=0;n<t.length;n++){let r=t[n][0],s=t[n][1];for(let o=-2;o<=2;o++)for(let a=-2;a<=2;a++)o===-2||o===2||a===-2||a===2||o===0&&a===0?i.set(r+o,s+a,!0,!0):i.set(r+o,s+a,!1,!0)}}function xv(i,e){let t=i.size,n=Hl.getEncodedBits(e),r,s,o;for(let a=0;a<18;a++)r=Math.floor(a/3),s=a%3+t-8-3,o=(n>>a&1)===1,i.set(r,s,o,!0),i.set(s,r,o,!0)}function qf(i,e,t){let n=i.size,r=dv.getEncodedBits(e,t),s,o;for(s=0;s<15;s++)o=(r>>s&1)===1,s<6?i.set(s,8,o,!0):s<8?i.set(s+1,8,o,!0):i.set(n-15+s,8,o,!0),s<8?i.set(8,n-s-1,o,!0):s<9?i.set(8,15-s-1+1,o,!0):i.set(8,15-s-1,o,!0);i.set(n-8,8,1,!0)}function _v(i,e){let t=i.size,n=-1,r=t-1,s=7,o=0;for(let a=t-1;a>0;a-=2)for(a===6&&a--;;){for(let l=0;l<2;l++)if(!i.isReserved(r,a-l)){let c=!1;o<e.length&&(c=(e[o]>>>s&1)===1),i.set(r,a-l,c),s--,s===-1&&(o++,s=7)}if(r+=n,r<0||t<=r){r-=n,n=-n;break}}}function yv(i,e,t){let n=new av;t.forEach(function(l){n.put(l.mode.bit,4),n.put(l.getLength(),hv.getCharCountIndicator(l.mode,i)),l.write(n)});let r=Vl.getSymbolTotalCodewords(i),s=$f.getTotalCodewordsCount(i,e),o=(r-s)*8;for(n.getLengthInBits()+4<=o&&n.put(0,4);n.getLengthInBits()%8!==0;)n.putBit(0);let a=(o-n.getLengthInBits())/8;for(let l=0;l<a;l++)n.put(l%2?17:236,8);return vv(n,i,e)}function vv(i,e,t){let n=Vl.getSymbolTotalCodewords(e),r=$f.getTotalCodewordsCount(e,t),s=n-r,o=$f.getBlocksCount(e,t),a=n%o,l=o-a,c=Math.floor(n/o),f=Math.floor(s/o),u=f+1,d=c-f,h=new fv(d),m=0,x=new Array(o),g=new Array(o),p=0,M=new Uint8Array(i.buffer);for(let E=0;E<o;E++){let P=E<l?f:u;x[E]=M.slice(m,m+P),g[E]=h.encode(x[E]),m+=P,p=Math.max(p,P)}let y=new Uint8Array(n),_=0,A,T;for(A=0;A<p;A++)for(T=0;T<o;T++)A<x[T].length&&(y[_++]=x[T][A]);for(A=0;A<d;A++)for(T=0;T<o;T++)y[_++]=g[T][A];return y}function Mv(i,e,t,n){let r;if(Array.isArray(i))r=Wf.fromArray(i);else if(typeof i=="string"){let c=e;if(!c){let f=Wf.rawSplit(i);c=Hl.getBestVersionForData(f,t)}r=Wf.fromString(i,c||40)}else throw new Error("Invalid data");let s=Hl.getBestVersionForData(r,t);if(!s)throw new Error("The amount of data is too big to be stored in a QR Code");if(!e)e=s;else if(e<s)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+s+`.
`);let o=yv(e,t,r),a=Vl.getSymbolSize(e),l=new lv(a);return pv(l,e),mv(l),gv(l,e),qf(l,t,0),e>=7&&xv(l,e),_v(l,o),isNaN(n)&&(n=Xf.getBestMask(l,qf.bind(null,l,t))),Xf.applyMask(n,l),qf(l,t,n),{modules:l,version:e,errorCorrectionLevel:t,maskPattern:n,segments:r}}Dg.create=function(e,t){if(typeof e>"u"||e==="")throw new Error("No input text");let n=Gf.M,r,s;return typeof t<"u"&&(n=Gf.from(t.errorCorrectionLevel,Gf.M),r=Hl.from(t.version),s=Xf.from(t.maskPattern),t.toSJISFunc&&Vl.setToSJISFunction(t.toSJISFunc)),Mv(e,r,n,s)}});var ly=Uy(Ug(),1);var Ng="marketDash-muted",Yf=new Map,at,Xo,Ts,di,fi,Kf,Qn,As=!1,Jn=!1,Gl="christmas";try{Jn=localStorage.getItem(Ng)==="1"}catch{}function Zf(i){if(!Yf.has(i)){let e=globalThis.MARKET_AUDIO?.[i]||"/audio/"+i+".mp3",t=fetch(e).then(n=>{if(!n.ok)throw Error("Unavailable audio");return n.arrayBuffer()}).then(n=>at.decodeAudioData(n)).catch(()=>null);Yf.set(i,t)}return Yf.get(i)}function Ni(i,e,t=.06){i.gain.setTargetAtTime(e,at.currentTime,t)}function Fg(i,e,{loop:t=!1,pan:n=0,rate:r=1,dest:s=Ts}={}){let o=at.createBufferSource(),a=at.createGain();if(o.buffer=i,o.loop=t,o.playbackRate.value=r,a.gain.value=e,o.connect(a),n&&at.createStereoPanner){let l=at.createStereoPanner();l.pan.value=n,a.connect(l).connect(s)}else a.connect(s);return{sound:o,level:a}}function Bg(i,e=.03){i&&(Ni(i.level,0,e),i.sound.stop(at.currentTime+5*e))}function Es(i){if(Gl=["spring","daily","christmas"].includes(i)?i:"christmas",!at||Kf===Gl)return;let e=Kf=Gl;Zf(e).then(t=>{Kf!==e||fi?.name===e||(Bg(fi,.14),fi=null,t&&(fi={...Fg(t,0,{loop:!0,dest:di}),name:e},fi.sound.start(),Ni(fi.level,Qn?.28:.45,.2)))}).catch(()=>{})}function Wl(i=Gl){try{if(!at){let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(!e)return;at=new e,Xo=at.createGain(),Xo.gain.value=Jn?0:1,Ts=at.createDynamicsCompressor(),Ts.threshold.value=-6,Ts.knee.value=5,Ts.ratio.value=6,di=at.createGain(),di.connect(Ts).connect(Xo).connect(at.destination);for(let t of["ding","scan","pick","fall","welcome","sale","thanks","careful"])Zf(t);Qn&&Og(Qn)}!As&&at.state!=="running"&&at.resume().catch(()=>{}),Es(i)}catch{}}function Cs(){return Jn}function ql(){Jn=!Jn;try{localStorage.setItem(Ng,Jn?"1":"0")}catch{}return!Jn&&!at&&Wl(),Xo&&Ni(Xo,Jn?0:1,.014),Jn}function Rs(i){As=!!i,at&&(As?at.suspend():at.resume()).catch(()=>{})}function jn(i,e,t,n={}){if(!at||Jn&&!n.loop)return;let r=at.currentTime+(n.delay||0);Zf(e).then(s=>{if(!s||Qn!==i||Jn&&!n.loop)return;let o=Math.max(at.currentTime,r);if(n.voice){if(o=Math.max(o,i.nextVoice),e==="sale"&&(i.paid||o+s.duration>i.saleEnd)||e==="careful"&&o>r+1.25)return;i.nextVoice=o+s.duration+.22,di.gain.setTargetAtTime(.42,Math.max(at.currentTime,o-.08),.035),di.gain.setTargetAtTime(1,o+s.duration,.18)}let a=Fg(s,t,n);i.active.add(a),a.sound.onended=()=>i.active.delete(a),a.sound.start(o,n.offset||0),n.ready?.(a)}).catch(()=>{})}function Og(i){fi&&Ni(fi.level,.28,.18),jn(i,"market",0,{loop:!0,dest:di,ready:e=>{i.ambience=e,Ni(e.level,.2,.19)}}),jn(i,"welcome",.64,{voice:!0,delay:.23})}function jf(){Qn&&Xl(),As&&Rs(!1),Qn={active:new Set,riders:[],nextVoice:0,nextWarning:0,nextThanks:0},at&&Og(Qn)}function Xl(){if(As&&Rs(!1),!!Qn){for(let i of Qn.active)Bg(i);Qn=null,di&&(di.gain.cancelScheduledValues(at.currentTime),Ni(di,1)),fi&&Ni(fi.level,.45,.19)}}function kg(i,e){return i===1||i===3&&e===2||i===2&&globalThis.innerWidth/globalThis.innerHeight<1.32?0:e%2?.44:-.44}function Sv(i,e,t,n){let r=kg(t,e.n),s=i.riders[e.n];if(s||(s=i.riders[e.n]={floor:0,speed:0},jn(i,"roll",0,{dest:di,loop:!0,pan:r,offset:.72*e.n,ready:l=>{s.track=l}})),e.floor!==s.floor&&(s.floor=e.floor,jn(i,"ding",.25,{pan:r})),!s.track)return;let o=e.finish||e.choice!=null?0:Math.min(1,e.speed/4.6);if(s.speed+=(o-s.speed)*(1-Math.exp(-18*n)),s.speed<.001&&(s.speed=0),s.last===s.speed)return;s.last=s.speed;let a=e.cart==="max"?.65:e.cart==="swift"?.87:.77;s.track.sound.playbackRate.setTargetAtTime(a+.5*s.speed,at.currentTime,.045),Ni(s.track.level,.134*Math.sqrt(s.speed/t),.035)}function zg(i,e){let t=Qn;if(!t||!at||As)return;let n=i.players.length;for(let r of i.players)Sv(t,r,n,e);if(!t.saleChecked&&i.time>2.4&&!i.done){t.saleChecked=!0;let r=i.levels.flat().reduce((s,o)=>o.s?.sale>0?Math.max(s,o.s.seconds):s,0);t.saleEnd=at.currentTime+r-i.time,r>i.time&&jn(t,"sale",.6,{voice:!0})}for(let{type:r,p:s,item:o}of i.events){let a=kg(n,s.n);if(r==="take"){let l=["chips","bread","biscuit","donut"].includes(o?.id),c=s.cart==="max"?1.03:s.cart==="swift"?1.26:1.16;jn(t,"pick",l?.26:.32,{rate:c,pan:a})}else r==="fall"?(jn(t,"fall",.35,{delay:.555,pan:a,rate:o?.id==="melon"?.83:1}),i.time>=t.nextWarning&&(t.nextWarning=i.time+6,jn(t,"careful",.62,{delay:.19,pan:a,voice:!0}))):r==="pay"&&(t.paid=!0,jn(t,"scan",.22,{delay:.72,pan:a}),s.bag.length>1&&jn(t,"scan",.19,{delay:.72+.68*(1-1/s.bag.length),pan:a}),i.time>=t.nextThanks&&(t.nextThanks=i.time+2.4,jn(t,"thanks",.63,{delay:1.33,pan:a,voice:!0})),i.done&&t.ambience&&Ni(t.ambience.level,.105,.4))}}var zn={shopper:"\u91C7\u8D2D\u5458",stock:"\u7406\u8D27\u5458",cashier:"\u6536\u94F6\u5458"},Qe=i=>i.job==="stock"||i.job==="cashier",ar=i=>i.job==="stock",Lt=i=>i.job==="cashier";function Ps(i){return i.every(Qe)?"\u81F3\u5C11\u9700\u8981\u4E00\u4F4D\u91C7\u8D2D\u5458":i.filter(Lt).length>1?"\u6536\u94F6\u5458\u53EA\u9700\u4E00\u4F4D\uFF0C\u53EF\u5207\u6362\u4E24\u53F0\u6536\u94F6\u673A":i.filter(ar).length>1?"\u672C\u5C40\u5DF2\u6709\u4E00\u4F4D\u7406\u8D27\u5458":""}function Is(i,e,t){e.msg=t,e.until=i.time+2.3}function Hg(i,e){for(let t of i.players)t.finish||Is(i,t,e)}var Fi=i=>i.levels[0].filter(e=>e.type==="cash"),Jf=i=>i.x<0?"1 \u53F7\u53F0":"2 \u53F7\u53F0",$l=(i,e)=>Math.max(0,Math.ceil(e.nextAction-i.time)),Vg=(i,e)=>$l(i,e)>0?(Is(i,e,"\u8FD8\u9700\u7B49 "+$l(i,e)+" \u79D2"),!1):!0;function Gg(i){for(let e of i.players)e.nextAction=0,e.actions=0,Qe(e)&&(e.nav=!1,e.id="clerk",e.cart=null,Lt(e)&&(e.counterIndex=0,e.x=-3.25,e.z=11.18,e.angle=Math.PI))}function Yl(i,e,t){if(t==="prev"||t==="next"||t==="desk"){e.counterIndex=1-e.counterIndex,e.x=Fi(i)[e.counterIndex].x;return}if(!["use","undo"].includes(t)||!Vg(i,e))return;let n=Fi(i)[e.counterIndex];n.trick={type:t==="use"?"double":"price",who:e.n},e.nextAction=i.time+6,e.actions++,e.reach=.001,Is(i,e,Jf(n)+"\u5DF2\u8BBE\u4E3A"+(t==="use"?"\u91CD\u590D\u626B\u7801":"\u52A0\u4EF7 \xA53"))}function Wg(i,e,t){if(!t.trick||e.reviewed===t)return!1;let{type:n}=t.trick,r=(e.n+Math.floor(i.time))%e.bag.length,s=n==="double"?e.bag[r].paid:3;return e.audit={till:t,k:r,extra:s,type:n,cursor:0,delay:0},t.trick=null,!0}function Kl(i,e,t,n){let r=e.audit,s=e.bag.length;if((t==="next"||t==="prev")&&(r.cursor=(r.cursor+(t==="next"?1:-1)+s)%s),!["use","verify"].includes(t)||r.delay>i.time)return;let o=t==="use"?r.cursor:Number(n);o===r.k?(e.reviewed=r.till,e.audit=null,e.cd=.13,Is(i,e,"\u9519\u8D26\u5DF2\u64A4\u9500\uFF0C\u8BF7\u518D\u6B21\u786E\u8BA4\u7ED3\u8D26")):(r.cursor=o,r.delay=i.time+1.25)}function qg(i,e,t){if(Vg(i,e)){if(!t.s){Is(i,e,"\u8BF7\u8D70\u5230\u8D27\u67B6\u524D");return}e.adjust={o:t,menu:0,value:Math.round(t.s.price*100)/100,other:0}}}var $o=(i,e)=>i.levels[e.floor].filter(t=>t.s&&t!==e.adjust.o);function Zl(i,e,t,n){let r=e.adjust,s=$o(i,e);if(t==="close"||t==="undo"){e.adjust=null;return}let o=t==="next"?1:-1;if((t==="next"||t==="prev")&&(r.menu===0?r.value=Math.min(9999,Math.max(.1,Math.round((r.value+o)*100)/100)):s.length&&(r.other=(r.other+o+s.length)%s.length)),t==="nav"&&(r.menu=1-r.menu),t==="select"&&(r.other=Number(n)),t!=="use")return;let{o:a}=r;if(r.menu===0)a.s.override={price:r.value,until:i.time+12},Hg(i,e.floor+1+"F \xB7 "+a.s.idName+" \u4E34\u65F6\u6539\u4EF7 \xA5"+r.value);else{let l=s[r.other];if(!l){Is(i,e,"\u6CA1\u6709\u53EF\u4E92\u6362\u7684\u8D27\u67B6");return}let c=a.s.rot;a.s.rot=l.s.rot,l.s.rot=c,[a.s,l.s]=[l.s,a.s],Hg(i,e.floor+1+"F \xB7 "+a.s.idName+" \u548C "+l.s.idName+" \u6362\u4F4D\u4E86")}e.reach=.001,e.side=1,e.adjust=null,e.actions++,e.nextAction=i.time+5;for(let l of i.players)l.step=0,(l.auto===a||l.auto?.s&&r.menu===1)&&(l.auto=null)}/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var q={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Qf=["svg",q,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"m21 8-4-4-4 4"}],["path",{d:"M17 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ed=["svg",q,[["path",{d:"m12 19-7-7 7-7"}],["path",{d:"M19 12H5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var td=["svg",q,[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var nd=["svg",q,[["path",{d:"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"}],["circle",{cx:"12",cy:"8",r:"6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var id=["svg",q,[["path",{d:"M18 6 7 17l-5-5"}],["path",{d:"m22 10-7.5 7.5L13 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var rd=["svg",q,[["path",{d:"M20 6 9 17l-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var sd=["svg",q,[["path",{d:"m6 9 6 6 6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var od=["svg",q,[["path",{d:"m15 18-6-6 6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ad=["svg",q,[["path",{d:"m9 18 6-6-6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ld=["svg",q,[["path",{d:"m18 15-6-6-6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var jl=["svg",q,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var cd=["svg",q,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M12 11h4"}],["path",{d:"M12 16h4"}],["path",{d:"M8 11h.01"}],["path",{d:"M8 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ud=["svg",q,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16.5 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var fd=["svg",q,[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var dd=["svg",q,[["path",{d:"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"}],["path",{d:"M5 21h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var hd=["svg",q,[["path",{d:"m21 21-6-6m6 6v-4.8m0 4.8h-4.8"}],["path",{d:"M3 16.2V21m0 0h4.8M3 21l6-6"}],["path",{d:"M21 7.8V3m0 0h-4.8M21 3l-6 6"}],["path",{d:"M3 7.8V3m0 0h4.8M3 3l6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var pd=["svg",q,[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var md=["svg",q,[["path",{d:"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"}],["line",{x1:"4",x2:"4",y1:"22",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var gd=["svg",q,[["path",{d:"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"}],["circle",{cx:"12",cy:"8",r:"2"}],["path",{d:"M12 10v12"}],["path",{d:"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z"}],["path",{d:"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var xd=["svg",q,[["path",{d:"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"}],["path",{d:"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"}],["path",{d:"M16 17h4"}],["path",{d:"M4 13h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var _d=["svg",q,[["line",{x1:"6",x2:"10",y1:"11",y2:"11"}],["line",{x1:"8",x2:"8",y1:"9",y2:"13"}],["line",{x1:"15",x2:"15.01",y1:"12",y2:"12"}],["line",{x1:"18",x2:"18.01",y1:"10",y2:"10"}],["path",{d:"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var yd=["svg",q,[["path",{d:"m12 14 4-4"}],["path",{d:"M3.34 19a10 10 0 1 1 17.32 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var vd=["svg",q,[["rect",{x:"3",y:"8",width:"18",height:"4",rx:"1"}],["path",{d:"M12 8v13"}],["path",{d:"M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"}],["path",{d:"M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Md=["svg",q,[["path",{d:"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"}],["path",{d:"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"}],["path",{d:"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"}],["path",{d:"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Jl=["svg",q,[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Sd=["svg",q,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 16v-4"}],["path",{d:"M12 8h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var bd=["svg",q,[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var wd=["svg",q,[["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"}],["polyline",{points:"16 17 21 12 16 7"}],["line",{x1:"21",x2:"9",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Td=["svg",q,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["circle",{cx:"12",cy:"10",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ad=["svg",q,[["path",{d:"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],["path",{d:"M15 5.764v15"}],["path",{d:"M9 3.236v15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ed=["svg",q,[["path",{d:"M5 12h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Cd=["svg",q,[["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["line",{x1:"8",x2:"16",y1:"21",y2:"21"}],["line",{x1:"12",x2:"12",y1:"17",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Rd=["svg",q,[["path",{d:"M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Pd=["svg",q,[["path",{d:"M12 2v20"}],["path",{d:"m15 19-3 3-3-3"}],["path",{d:"m19 9 3 3-3 3"}],["path",{d:"M2 12h20"}],["path",{d:"m5 9-3 3 3 3"}],["path",{d:"m9 5 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Id=["svg",q,[["polygon",{points:"3 11 22 2 13 21 11 13 3 11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ld=["svg",q,[["path",{d:"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"}],["path",{d:"M2 6h4"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["path",{d:"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Dd=["svg",q,[["path",{d:"M12 22v-9"}],["path",{d:"M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z"}],["path",{d:"M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13"}],["path",{d:"M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ud=["svg",q,[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Nd=["svg",q,[["polygon",{points:"6 3 20 12 6 21 6 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Fd=["svg",q,[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Bd=["svg",q,[["rect",{width:"5",height:"5",x:"3",y:"3",rx:"1"}],["rect",{width:"5",height:"5",x:"16",y:"3",rx:"1"}],["rect",{width:"5",height:"5",x:"3",y:"16",rx:"1"}],["path",{d:"M21 16h-3a2 2 0 0 0-2 2v3"}],["path",{d:"M21 21v.01"}],["path",{d:"M12 7v3a2 2 0 0 1-2 2H7"}],["path",{d:"M3 12h.01"}],["path",{d:"M12 3h.01"}],["path",{d:"M12 16v.01"}],["path",{d:"M16 12h1"}],["path",{d:"M21 12v.01"}],["path",{d:"M12 21v-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Od=["svg",q,[["path",{d:"M4.9 19.1C1 15.2 1 8.8 4.9 4.9"}],["path",{d:"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"}],["path",{d:"M19.1 4.9C23 8.8 23 15.1 19.1 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var kd=["svg",q,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"}],["path",{d:"M12 17.5v-11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var zd=["svg",q,[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Hd=["svg",q,[["path",{d:"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Vd=["svg",q,[["circle",{cx:"6",cy:"19",r:"3"}],["path",{d:"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"}],["circle",{cx:"18",cy:"5",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Gd=["svg",q,[["path",{d:"M20 7h-9"}],["path",{d:"M14 17H5"}],["circle",{cx:"17",cy:"17",r:"3"}],["circle",{cx:"7",cy:"7",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Wd=["svg",q,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var qd=["svg",q,[["path",{d:"m15 11-1 9"}],["path",{d:"m19 11-4-7"}],["path",{d:"M2 11h20"}],["path",{d:"m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"}],["path",{d:"M4.5 15.5h15"}],["path",{d:"m5 11 4-7"}],["path",{d:"m9 11 1 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Xd=["svg",q,[["circle",{cx:"8",cy:"21",r:"1"}],["circle",{cx:"19",cy:"21",r:"1"}],["path",{d:"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var $d=["svg",q,[["path",{d:"m15 15 6 6m-6-6v4.8m0-4.8h4.8"}],["path",{d:"M9 19.8V15m0 0H4.2M9 15l-6 6"}],["path",{d:"M15 4.2V9m0 0h4.8M15 9l6-6"}],["path",{d:"M9 4.2V9m0 0H4.2M9 9 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Yd=["svg",q,[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2",ry:"2"}],["path",{d:"M12 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Kd=["svg",q,[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Zd=["svg",q,[["path",{d:"m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"}],["path",{d:"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"}],["path",{d:"M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"}],["path",{d:"M2 7h20"}],["path",{d:"M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var jd=["svg",q,[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Jd=["svg",q,[["path",{d:"m15 5 6.3 6.3a2.4 2.4 0 0 1 0 3.4L17 19"}],["path",{d:"M9.586 5.586A2 2 0 0 0 8.172 5H3a1 1 0 0 0-1 1v5.172a2 2 0 0 0 .586 1.414L8.29 18.29a2.426 2.426 0 0 0 3.42 0l3.58-3.58a2.426 2.426 0 0 0 0-3.42z"}],["circle",{cx:"6.5",cy:"9.5",r:".5",fill:"currentColor"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Qd=["svg",q,[["path",{d:"M2 9a3 3 0 1 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 1 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M9 9h.01"}],["path",{d:"m15 9-6 6"}],["path",{d:"M15 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var eh=["svg",q,[["line",{x1:"10",x2:"14",y1:"2",y2:"2"}],["line",{x1:"12",x2:"15",y1:"14",y2:"11"}],["circle",{cx:"12",cy:"14",r:"8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var th=["svg",q,[["path",{d:"M3 6h18"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var nh=["svg",q,[["path",{d:"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"}],["path",{d:"M7 16v6"}],["path",{d:"M13 19v3"}],["path",{d:"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ih=["svg",q,[["path",{d:"M9 14 4 9l5-5"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ql=["svg",q,[["circle",{cx:"12",cy:"8",r:"5"}],["path",{d:"M20 21a8 8 0 0 0-16 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ec=["svg",q,[["path",{d:"M18 21a8 8 0 0 0-16 0"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var rh=["svg",q,[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var sh=["svg",q,[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var oh=["svg",q,[["path",{d:"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}],["path",{d:"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ah=["svg",q,[["path",{d:"M12 20h.01"}],["path",{d:"M2 8.82a15 15 0 0 1 20 0"}],["path",{d:"M5 12.859a10 10 0 0 1 14 0"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var lh=["svg",q,[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var bv={ShoppingCart:Xd,ShoppingBasket:qd,Store:Zd,ClipboardList:cd,Check:rd,ArrowRight:td,ChevronRight:ad,ChevronLeft:od,ChevronDown:sd,ChevronUp:ld,ArrowLeft:ed,Expand:hd,Shrink:$d,CircleHelp:jl,Trees:nh,Sun:jd,Flower2:gd,Pause:Ud,Play:Nd,UsersRound:ec,Gamepad2:_d,Trash2:th,RotateCw:Hd,Plus:Fd,Minus:Ed,CheckCheck:id,MousePointer2:Rd,Clock3:ud,Undo2:ih,LayoutGrid:bd,Navigation:Id,MapPin:Td,TicketPercent:Qd,Wallet:oh,PackageOpen:Dd,Tags:Jd,ArrowDownUp:Qf,Star:Kd,Award:nd,House:Jl,RefreshCw:zd,X:lh,Flag:md,Move:Pd,Timer:eh,NotebookPen:Ld,Hand:Md,Route:Vd,Receipt:kd,Settings2:Gd,Info:Sd,Gauge:yd,ShieldCheck:Wd,Gift:vd,Footprints:xd,Volume2:rh,VolumeX:sh,Wifi:ah,QrCode:Bd,UserRound:Ql,Monitor:Cd,Smartphone:Yd,Eye:pd,Copy:fd,LogOut:wd,Crown:dd,Radio:Od,Map:Ad};function ee(i,e=22){let t=bv[i];return t?'<svg class="ic" aria-hidden="true" width="'+e+'" height="'+e+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round">'+t[2].map(([n,r])=>"<"+n+" "+Object.entries(r).map(([s,o])=>s+'="'+o+'"').join(" ")+"/>").join("")+"</svg>":""}function Xg(){let i=(t,n,r,s,o,a)=>`<text x="${n}" y="${r}" transform="rotate(${a} ${n} ${r})" font-size="${s}" fill="${o}" stroke="${o}">${t}</text>`,e=(t,n,r,s)=>`<path d="M 0 -1 Q .16 -.17 .9 0 Q .15 .15 0 1 Q -.13 .18 -.9 0 Q -.15 -.16 0 -1" transform="translate(${t},${n}) scale(${r})" fill="${s}" stroke="#134e42" stroke-width=".12"/>`;return`<svg aria-label="\u8D85\u5E02\u5927\u4F5C\u6218" viewBox="0 0 544 389" class="logo">
 <defs>
 <linearGradient id="honey" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff994"/><stop offset=".44" stop-color="#ffde46"/><stop offset=".99" stop-color="#ffab20"/></linearGradient>
 <g id="word" stroke-linejoin="round" font-weight="1000" font-family="PingFang SC,Microsoft Yahei,Arial,sans-serif">
 ${i("\u8D85",92,163,152,"inherit",-6)}${i("\u5E02",247,151,157,"inherit",3)}
 ${i("\u5927",33,308,155,"inherit",-7)}${i("\u4F5C",188,292,151,"inherit",2)}${i("\u6218",342,286,160,"inherit",5)}
 </g>
 </defs>
 <g transform="rotate(-4 272 180)">
 <use href="#word" stroke-width="37" stroke="#fff9df" fill="#fff9df" transform="translate(0 9)"/>
 <use href="#word" stroke-width="27" stroke="#0e453e" fill="#0e453e" transform="translate(0 10)"/>
 <use href="#word" stroke-width="26" stroke="#146158" fill="#146158"/>
 <use href="#word" stroke-width="7" stroke="#eba340" fill="#eba340" transform="translate(0 5)"/>
 <g stroke-width="6" stroke-linejoin="round" font-weight="1000" font-family="PingFang SC,Microsoft Yahei,Arial,sans-serif">
 ${i("\u8D85",92,163,152,"#fffce5",-6)}${i("\u5E02",247,151,157,"#fffce5",3)}
 ${i("\u5927",33,308,155,"url(#honey)",-7)}${i("\u4F5C",188,292,151,"url(#honey)",2)}${i("\u6218",342,286,160,"url(#honey)",5)}
 </g>
 <g transform="translate(405,51) rotate(10) scale(4.15)" stroke-linecap="round" stroke-linejoin="round">
 <path d="M-2 0 H2 L6 15 H18 L22 4 H4" stroke="#fff6d8" stroke-width="6.7" fill="#ffc92f"/>
 <path d="M-2 0 H2 L6 15 H18 L22 4 H4" stroke="#115647" stroke-width="3.6" fill="#fd633a"/>
 <path d="M8 7l1 4m4-4v4m4-4-1 4" stroke="#ffe869" stroke-width="1.55"/>
 <g fill="#0e483c" stroke="#ffefd6" stroke-width="1"><circle cx="8" cy="20" r="2.95"/><circle cx="17" cy="20" r="2.95"/></g>
 </g>
 ${e(61,100,34,"#ffd043")}${e(97,43,16,"white")}${e(505,161,18,"#fff39e")}
 <g transform="rotate(2,270,315)"><rect x="116" y="309" width="328" height="59" rx="27" fill="#0f4d42"/><rect x="116" y="304" width="328" height="54" rx="26" fill="#e84d2c" stroke="#fff9df" stroke-width="6"/>
 <text x="282" y="343" font-family="Arial Black,Arial" font-style="italic" font-size="33" fill="white" font-weight="900" text-anchor="middle" letter-spacing="2.8">MARKET DASH</text></g>
 </g></svg>`}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var Ox=0,tp=1,kx=2;var np=1,iu=2,Si=3,In=0,sn=1,fn=2,ji=0,zr=1,Ka=2,ip=3,rp=4,zx=5,pr=100,Hx=101,Vx=102,Gx=103,Wx=104,qx=200,Xx=201,$x=202,Yx=203,Lc=204,Dc=205,Kx=206,Zx=207,jx=208,Jx=209,Qx=210,e0=211,t0=212,n0=213,i0=214,ru=0,su=1,ou=2,Hr=3,au=4,lu=5,cu=6,uu=7,fu=0,r0=1,s0=2,Ji=0,o0=1,a0=2,l0=3,c0=4,u0=5,f0=6,d0=7,zh="attached",h0="detached",sp=300,jr=301,Jr=302,du=303,hu=304,Za=306,mi=1e3,hi=1001,Js=1002,nn=1003,pu=1004;var Qr=1005;var gn=1006,mo=1007;var oi=1008;var ai=1009,op=1010,ap=1011,go=1012,mu=1013,bi=1014,qn=1015,xo=1016,gu=1017,xu=1018,_o=1020,lp=35902,cp=35899,up=1021,fp=1022,Un=1023,Qs=1026,yo=1027,_u=1028,yu=1029,dp=1030,vu=1031;var Mu=1033,ja=33776,Ja=33777,Qa=33778,el=33779,Su=35840,bu=35841,wu=35842,Tu=35843,Au=36196,Eu=37492,Cu=37496,Ru=37808,Pu=37809,Iu=37810,Lu=37811,Du=37812,Uu=37813,Nu=37814,Fu=37815,Bu=37816,Ou=37817,ku=37818,zu=37819,Hu=37820,Vu=37821,Gu=36492,Wu=36494,qu=36495,Xu=36283,$u=36284,Yu=36285,Ku=36286;var Vr=2300,Gr=2301,Ic=2302,Hh=2400,Vh=2401,Gh=2402,p0=2500;var hp=0,tl=1,vo=2,m0=3200,g0=3201;var Zu=0,x0=1,Qi="",Dt="srgb",rn="srgb-linear",ua="linear",ct="srgb";var kr=7680;var Wh=519,_0=512,y0=513,v0=514,pp=515,M0=516,S0=517,b0=518,w0=519,Uc=35044;var mp="300 es",ri=2e3,fa=2001;var qi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let r=n.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,e);e.target=null}}},an=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],$g=1234567,oa=Math.PI/180,Wr=180/Math.PI;function Gn(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(an[i&255]+an[i>>8&255]+an[i>>16&255]+an[i>>24&255]+"-"+an[e&255]+an[e>>8&255]+"-"+an[e>>16&15|64]+an[e>>24&255]+"-"+an[t&63|128]+an[t>>8&255]+"-"+an[t>>16&255]+an[t>>24&255]+an[n&255]+an[n>>8&255]+an[n>>16&255]+an[n>>24&255]).toLowerCase()}function $e(i,e,t){return Math.max(e,Math.min(t,i))}function gp(i,e){return(i%e+e)%e}function wv(i,e,t,n,r){return n+(i-e)*(r-n)/(t-e)}function Tv(i,e,t){return i!==e?(t-i)/(e-i):0}function aa(i,e,t){return(1-t)*i+t*e}function Av(i,e,t,n){return aa(i,e,1-Math.exp(-t*n))}function Ev(i,e=1){return e-Math.abs(gp(i,e*2)-e)}function Cv(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Rv(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Pv(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Iv(i,e){return i+Math.random()*(e-i)}function Lv(i){return i*(.5-Math.random())}function Dv(i){i!==void 0&&($g=i);let e=$g+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Uv(i){return i*oa}function Nv(i){return i*Wr}function Fv(i){return(i&i-1)===0&&i!==0}function Bv(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Ov(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function kv(i,e,t,n,r){let s=Math.cos,o=Math.sin,a=s(t/2),l=o(t/2),c=s((e+n)/2),f=o((e+n)/2),u=s((e-n)/2),d=o((e-n)/2),h=s((n-e)/2),m=o((n-e)/2);switch(r){case"XYX":i.set(a*f,l*u,l*d,a*c);break;case"YZY":i.set(l*d,a*f,l*u,a*c);break;case"ZXZ":i.set(l*u,l*d,a*f,a*c);break;case"XZX":i.set(a*f,l*m,l*h,a*c);break;case"YXY":i.set(l*h,a*f,l*m,a*c);break;case"ZYZ":i.set(l*m,l*h,a*f,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function ii(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function lt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var vr={DEG2RAD:oa,RAD2DEG:Wr,generateUUID:Gn,clamp:$e,euclideanModulo:gp,mapLinear:wv,inverseLerp:Tv,lerp:aa,damp:Av,pingpong:Ev,smoothstep:Cv,smootherstep:Rv,randInt:Pv,randFloat:Iv,randFloatSpread:Lv,seededRandom:Dv,degToRad:Uv,radToDeg:Nv,isPowerOfTwo:Fv,ceilPowerOfTwo:Bv,floorPowerOfTwo:Ov,setQuaternionFromProperEuler:kv,normalize:lt,denormalize:ii},le=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*n-o*r+e.x,this.y=s*r+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},vn=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,s,o,a){let l=n[r+0],c=n[r+1],f=n[r+2],u=n[r+3],d=s[o+0],h=s[o+1],m=s[o+2],x=s[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=f,e[t+3]=u;return}if(a===1){e[t+0]=d,e[t+1]=h,e[t+2]=m,e[t+3]=x;return}if(u!==x||l!==d||c!==h||f!==m){let g=1-a,p=l*d+c*h+f*m+u*x,M=p>=0?1:-1,y=1-p*p;if(y>Number.EPSILON){let A=Math.sqrt(y),T=Math.atan2(A,p*M);g=Math.sin(g*T)/A,a=Math.sin(a*T)/A}let _=a*M;if(l=l*g+d*_,c=c*g+h*_,f=f*g+m*_,u=u*g+x*_,g===1-a){let A=1/Math.sqrt(l*l+c*c+f*f+u*u);l*=A,c*=A,f*=A,u*=A}}e[t]=l,e[t+1]=c,e[t+2]=f,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,s,o){let a=n[r],l=n[r+1],c=n[r+2],f=n[r+3],u=s[o],d=s[o+1],h=s[o+2],m=s[o+3];return e[t]=a*m+f*u+l*h-c*d,e[t+1]=l*m+f*d+c*u-a*h,e[t+2]=c*m+f*h+a*d-l*u,e[t+3]=f*m-a*u-l*d-c*h,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,s=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),f=a(r/2),u=a(s/2),d=l(n/2),h=l(r/2),m=l(s/2);switch(o){case"XYZ":this._x=d*f*u+c*h*m,this._y=c*h*u-d*f*m,this._z=c*f*m+d*h*u,this._w=c*f*u-d*h*m;break;case"YXZ":this._x=d*f*u+c*h*m,this._y=c*h*u-d*f*m,this._z=c*f*m-d*h*u,this._w=c*f*u+d*h*m;break;case"ZXY":this._x=d*f*u-c*h*m,this._y=c*h*u+d*f*m,this._z=c*f*m+d*h*u,this._w=c*f*u-d*h*m;break;case"ZYX":this._x=d*f*u-c*h*m,this._y=c*h*u+d*f*m,this._z=c*f*m-d*h*u,this._w=c*f*u+d*h*m;break;case"YZX":this._x=d*f*u+c*h*m,this._y=c*h*u+d*f*m,this._z=c*f*m-d*h*u,this._w=c*f*u-d*h*m;break;case"XZY":this._x=d*f*u-c*h*m,this._y=c*h*u-d*f*m,this._z=c*f*m+d*h*u,this._w=c*f*u+d*h*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],s=t[8],o=t[1],a=t[5],l=t[9],c=t[2],f=t[6],u=t[10],d=n+a+u;if(d>0){let h=.5/Math.sqrt(d+1);this._w=.25/h,this._x=(f-l)*h,this._y=(s-c)*h,this._z=(o-r)*h}else if(n>a&&n>u){let h=2*Math.sqrt(1+n-a-u);this._w=(f-l)/h,this._x=.25*h,this._y=(r+o)/h,this._z=(s+c)/h}else if(a>u){let h=2*Math.sqrt(1+a-n-u);this._w=(s-c)/h,this._x=(r+o)/h,this._y=.25*h,this._z=(l+f)/h}else{let h=2*Math.sqrt(1+u-n-a);this._w=(o-r)/h,this._x=(s+c)/h,this._y=(l+f)/h,this._z=.25*h}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($e(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,s=e._z,o=e._w,a=t._x,l=t._y,c=t._z,f=t._w;return this._x=n*f+o*a+r*c-s*l,this._y=r*f+o*l+s*a-n*c,this._z=s*f+o*c+n*l-r*a,this._w=o*f-n*a-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,s=this._z,o=this._w,a=o*e._w+n*e._x+r*e._y+s*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=r,this._z=s,this;let l=1-a*a;if(l<=Number.EPSILON){let h=1-t;return this._w=h*o+t*this._w,this._x=h*n+t*this._x,this._y=h*r+t*this._y,this._z=h*s+t*this._z,this.normalize(),this}let c=Math.sqrt(l),f=Math.atan2(c,a),u=Math.sin((1-t)*f)/c,d=Math.sin(t*f)/c;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=s*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},R=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Yg.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Yg.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*r,this.y=s[1]*t+s[4]*n+s[7]*r,this.z=s[2]*t+s[5]*n+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,s=e.elements,o=1/(s[3]*t+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*r+s[12])*o,this.y=(s[1]*t+s[5]*n+s[9]*r+s[13])*o,this.z=(s[2]*t+s[6]*n+s[10]*r+s[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,s=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*r-a*n),f=2*(a*t-s*r),u=2*(s*n-o*t);return this.x=t+l*c+o*u-a*f,this.y=n+l*f+a*c-s*u,this.z=r+l*u+s*f-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*r,this.y=s[1]*t+s[5]*n+s[9]*r,this.z=s[2]*t+s[6]*n+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,s=e.z,o=t.x,a=t.y,l=t.z;return this.x=r*l-s*a,this.y=s*o-n*l,this.z=n*a-r*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ch.copy(this).projectOnVector(e),this.sub(ch)}reflect(e){return this.sub(ch.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ch=new R,Yg=new vn,He=class i{constructor(e,t,n,r,s,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,o,a,l,c)}set(e,t,n,r,s,o,a,l,c){let f=this.elements;return f[0]=e,f[1]=r,f[2]=a,f[3]=t,f[4]=s,f[5]=l,f[6]=n,f[7]=o,f[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,s=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],f=n[4],u=n[7],d=n[2],h=n[5],m=n[8],x=r[0],g=r[3],p=r[6],M=r[1],y=r[4],_=r[7],A=r[2],T=r[5],E=r[8];return s[0]=o*x+a*M+l*A,s[3]=o*g+a*y+l*T,s[6]=o*p+a*_+l*E,s[1]=c*x+f*M+u*A,s[4]=c*g+f*y+u*T,s[7]=c*p+f*_+u*E,s[2]=d*x+h*M+m*A,s[5]=d*g+h*y+m*T,s[8]=d*p+h*_+m*E,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],f=e[8];return t*o*f-t*a*c-n*s*f+n*a*l+r*s*c-r*o*l}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],f=e[8],u=f*o-a*c,d=a*l-f*s,h=c*s-o*l,m=t*u+n*d+r*h;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return e[0]=u*x,e[1]=(r*c-f*n)*x,e[2]=(a*n-r*o)*x,e[3]=d*x,e[4]=(f*t-r*l)*x,e[5]=(r*s-a*t)*x,e[6]=h*x,e[7]=(n*l-c*t)*x,e[8]=(o*t-n*s)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,s,o,a){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-r*c,r*l,-r*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(uh.makeScale(e,t)),this}rotate(e){return this.premultiply(uh.makeRotation(-e)),this}translate(e,t){return this.premultiply(uh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<9;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},uh=new He;function xp(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function eo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function T0(){let i=eo("canvas");return i.style.display="block",i}var Kg={};function to(i){i in Kg||(Kg[i]=!0,console.warn(i))}function A0(i,e,t){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}var Zg=new He().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),jg=new He().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function zv(){let i={enabled:!0,workingColorSpace:rn,spaces:{},convert:function(r,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===ct&&(r.r=Wi(r.r),r.g=Wi(r.g),r.b=Wi(r.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ct&&(r.r=Zs(r.r),r.g=Zs(r.g),r.b=Zs(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===Qi?ua:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,o){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,s){return to("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(r,s)},toWorkingColorSpace:function(r,s){return to("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(r,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[rn]:{primaries:e,whitePoint:n,transfer:ua,toXYZ:Zg,fromXYZ:jg,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Dt},outputColorSpaceConfig:{drawingBufferColorSpace:Dt}},[Dt]:{primaries:e,whitePoint:n,transfer:ct,toXYZ:Zg,fromXYZ:jg,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Dt}}}),i}var Ze=zv();function Wi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Zs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ls,Nc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ls===void 0&&(Ls=eo("canvas")),Ls.width=e.width,Ls.height=e.height;let r=Ls.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),n=Ls}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=eo("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=Wi(s[o]/255)*255;return n.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Wi(t[n]/255)*255):t[n]=Wi(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Hv=0,no=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Hv++}),this.uuid=Gn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(fh(r[o].image)):s.push(fh(r[o]))}else s=fh(r);n.url=s}return t||(e.images[this.uuid]=n),n}};function fh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Nc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Vv=0,dh=new R,Vt=class i extends qi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=hi,r=hi,s=gn,o=oi,a=Un,l=ai,c=i.DEFAULT_ANISOTROPY,f=Qi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Vv++}),this.uuid=Gn(),this.name="",this.source=new no(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new le(0,0),this.repeat=new le(1,1),this.center=new le(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new He,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(dh).x}get height(){return this.source.getSize(dh).y}get depth(){return this.source.getSize(dh).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==sp)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case mi:e.x=e.x-Math.floor(e.x);break;case hi:e.x=e.x<0?0:1;break;case Js:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case mi:e.y=e.y-Math.floor(e.y);break;case hi:e.y=e.y<0?0:1;break;case Js:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Vt.DEFAULT_IMAGE=null;Vt.DEFAULT_MAPPING=sp;Vt.DEFAULT_ANISOTROPY=1;var et=class i{constructor(e=0,t=0,n=0,r=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*r+o[12]*s,this.y=o[1]*t+o[5]*n+o[9]*r+o[13]*s,this.z=o[2]*t+o[6]*n+o[10]*r+o[14]*s,this.w=o[3]*t+o[7]*n+o[11]*r+o[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,s,l=e.elements,c=l[0],f=l[4],u=l[8],d=l[1],h=l[5],m=l[9],x=l[2],g=l[6],p=l[10];if(Math.abs(f-d)<.01&&Math.abs(u-x)<.01&&Math.abs(m-g)<.01){if(Math.abs(f+d)<.1&&Math.abs(u+x)<.1&&Math.abs(m+g)<.1&&Math.abs(c+h+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,_=(h+1)/2,A=(p+1)/2,T=(f+d)/4,E=(u+x)/4,P=(m+g)/4;return y>_&&y>A?y<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(y),r=T/n,s=E/n):_>A?_<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(_),n=T/r,s=P/r):A<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(A),n=E/s,r=P/s),this.set(n,r,s,t),this}let M=Math.sqrt((g-m)*(g-m)+(u-x)*(u-x)+(d-f)*(d-f));return Math.abs(M)<.001&&(M=1),this.x=(g-m)/M,this.y=(u-x)/M,this.z=(d-f)/M,this.w=Math.acos((c+h+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this.w=$e(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this.w=$e(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Fc=class extends qi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:gn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new et(0,0,e,t),this.scissorTest=!1,this.viewport=new et(0,0,e,t);let r={width:e,height:t,depth:n.depth},s=new Vt(r);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:gn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isArrayTexture=this.textures[r].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let r=Object.assign({},e.textures[t].image);this.textures[t].source=new no(r)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Wn=class extends Fc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},da=class extends Vt{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=nn,this.minFilter=nn,this.wrapR=hi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Bc=class extends Vt{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=nn,this.minFilter=nn,this.wrapR=hi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var cn=class{constructor(e=new R(1/0,1/0,1/0),t=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ei.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ei.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ei.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ei):ei.fromBufferAttribute(s,o),ei.applyMatrix4(e.matrixWorld),this.expandByPoint(ei);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),tc.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),tc.copy(n.boundingBox)),tc.applyMatrix4(e.matrixWorld),this.union(tc)}let r=e.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ei),ei.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Yo),nc.subVectors(this.max,Yo),Ds.subVectors(e.a,Yo),Us.subVectors(e.b,Yo),Ns.subVectors(e.c,Yo),lr.subVectors(Us,Ds),cr.subVectors(Ns,Us),Nr.subVectors(Ds,Ns);let t=[0,-lr.z,lr.y,0,-cr.z,cr.y,0,-Nr.z,Nr.y,lr.z,0,-lr.x,cr.z,0,-cr.x,Nr.z,0,-Nr.x,-lr.y,lr.x,0,-cr.y,cr.x,0,-Nr.y,Nr.x,0];return!hh(t,Ds,Us,Ns,nc)||(t=[1,0,0,0,1,0,0,0,1],!hh(t,Ds,Us,Ns,nc))?!1:(ic.crossVectors(lr,cr),t=[ic.x,ic.y,ic.z],hh(t,Ds,Us,Ns,nc))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ei).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ei).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Bi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Bi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Bi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Bi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Bi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Bi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Bi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Bi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Bi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Bi=[new R,new R,new R,new R,new R,new R,new R,new R],ei=new R,tc=new cn,Ds=new R,Us=new R,Ns=new R,lr=new R,cr=new R,Nr=new R,Yo=new R,nc=new R,ic=new R,Fr=new R;function hh(i,e,t,n,r){for(let s=0,o=i.length-3;s<=o;s+=3){Fr.fromArray(i,s);let a=r.x*Math.abs(Fr.x)+r.y*Math.abs(Fr.y)+r.z*Math.abs(Fr.z),l=e.dot(Fr),c=t.dot(Fr),f=n.dot(Fr);if(Math.max(-Math.max(l,c,f),Math.min(l,c,f))>a)return!1}return!0}var Gv=new cn,Ko=new R,ph=new R,Mn=class{constructor(e=new R,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Gv.setFromPoints(e).getCenter(n);let r=0;for(let s=0,o=e.length;s<o;s++)r=Math.max(r,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ko.subVectors(e,this.center);let t=Ko.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),r=(n-this.radius)*.5;this.center.addScaledVector(Ko,r/n),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ph.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ko.copy(e.center).add(ph)),this.expandByPoint(Ko.copy(e.center).sub(ph))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Oi=new R,mh=new R,rc=new R,ur=new R,gh=new R,sc=new R,xh=new R,mr=class{constructor(e=new R,t=new R(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Oi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Oi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Oi.copy(this.origin).addScaledVector(this.direction,t),Oi.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){mh.copy(e).add(t).multiplyScalar(.5),rc.copy(t).sub(e).normalize(),ur.copy(this.origin).sub(mh);let s=e.distanceTo(t)*.5,o=-this.direction.dot(rc),a=ur.dot(this.direction),l=-ur.dot(rc),c=ur.lengthSq(),f=Math.abs(1-o*o),u,d,h,m;if(f>0)if(u=o*l-a,d=o*a-l,m=s*f,u>=0)if(d>=-m)if(d<=m){let x=1/f;u*=x,d*=x,h=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=s,u=Math.max(0,-(o*d+a)),h=-u*u+d*(d+2*l)+c;else d=-s,u=Math.max(0,-(o*d+a)),h=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-o*s+a)),d=u>0?-s:Math.min(Math.max(-s,-l),s),h=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-s,-l),s),h=d*(d+2*l)+c):(u=Math.max(0,-(o*s+a)),d=u>0?s:Math.min(Math.max(-s,-l),s),h=-u*u+d*(d+2*l)+c);else d=o>0?-s:s,u=Math.max(0,-(o*d+a)),h=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(mh).addScaledVector(rc,d),h}intersectSphere(e,t){Oi.subVectors(e.center,this.origin);let n=Oi.dot(this.direction),r=Oi.dot(Oi)-n*n,s=e.radius*e.radius;if(r>s)return null;let o=Math.sqrt(s-r),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,s,o,a,l,c=1/this.direction.x,f=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),f>=0?(s=(e.min.y-d.y)*f,o=(e.max.y-d.y)*f):(s=(e.max.y-d.y)*f,o=(e.min.y-d.y)*f),n>o||s>r||((s>n||isNaN(n))&&(n=s),(o<r||isNaN(r))&&(r=o),u>=0?(a=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||a>r)||((a>n||n!==n)&&(n=a),(l<r||r!==r)&&(r=l),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Oi)!==null}intersectTriangle(e,t,n,r,s){gh.subVectors(t,e),sc.subVectors(n,e),xh.crossVectors(gh,sc);let o=this.direction.dot(xh),a;if(o>0){if(r)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ur.subVectors(this.origin,e);let l=a*this.direction.dot(sc.crossVectors(ur,sc));if(l<0)return null;let c=a*this.direction.dot(gh.cross(ur));if(c<0||l+c>o)return null;let f=-a*ur.dot(xh);return f<0?null:this.at(f/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ie=class i{constructor(e,t,n,r,s,o,a,l,c,f,u,d,h,m,x,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,o,a,l,c,f,u,d,h,m,x,g)}set(e,t,n,r,s,o,a,l,c,f,u,d,h,m,x,g){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=r,p[1]=s,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=f,p[10]=u,p[14]=d,p[3]=h,p[7]=m,p[11]=x,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/Fs.setFromMatrixColumn(e,0).length(),s=1/Fs.setFromMatrixColumn(e,1).length(),o=1/Fs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,s=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(r),c=Math.sin(r),f=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){let d=o*f,h=o*u,m=a*f,x=a*u;t[0]=l*f,t[4]=-l*u,t[8]=c,t[1]=h+m*c,t[5]=d-x*c,t[9]=-a*l,t[2]=x-d*c,t[6]=m+h*c,t[10]=o*l}else if(e.order==="YXZ"){let d=l*f,h=l*u,m=c*f,x=c*u;t[0]=d+x*a,t[4]=m*a-h,t[8]=o*c,t[1]=o*u,t[5]=o*f,t[9]=-a,t[2]=h*a-m,t[6]=x+d*a,t[10]=o*l}else if(e.order==="ZXY"){let d=l*f,h=l*u,m=c*f,x=c*u;t[0]=d-x*a,t[4]=-o*u,t[8]=m+h*a,t[1]=h+m*a,t[5]=o*f,t[9]=x-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let d=o*f,h=o*u,m=a*f,x=a*u;t[0]=l*f,t[4]=m*c-h,t[8]=d*c+x,t[1]=l*u,t[5]=x*c+d,t[9]=h*c-m,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let d=o*l,h=o*c,m=a*l,x=a*c;t[0]=l*f,t[4]=x-d*u,t[8]=m*u+h,t[1]=u,t[5]=o*f,t[9]=-a*f,t[2]=-c*f,t[6]=h*u+m,t[10]=d-x*u}else if(e.order==="XZY"){let d=o*l,h=o*c,m=a*l,x=a*c;t[0]=l*f,t[4]=-u,t[8]=c*f,t[1]=d*u+x,t[5]=o*f,t[9]=h*u-m,t[2]=m*u-h,t[6]=a*f,t[10]=x*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Wv,e,qv)}lookAt(e,t,n){let r=this.elements;return Rn.subVectors(e,t),Rn.lengthSq()===0&&(Rn.z=1),Rn.normalize(),fr.crossVectors(n,Rn),fr.lengthSq()===0&&(Math.abs(n.z)===1?Rn.x+=1e-4:Rn.z+=1e-4,Rn.normalize(),fr.crossVectors(n,Rn)),fr.normalize(),oc.crossVectors(Rn,fr),r[0]=fr.x,r[4]=oc.x,r[8]=Rn.x,r[1]=fr.y,r[5]=oc.y,r[9]=Rn.y,r[2]=fr.z,r[6]=oc.z,r[10]=Rn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,s=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],f=n[1],u=n[5],d=n[9],h=n[13],m=n[2],x=n[6],g=n[10],p=n[14],M=n[3],y=n[7],_=n[11],A=n[15],T=r[0],E=r[4],P=r[8],b=r[12],S=r[1],D=r[5],B=r[9],V=r[13],X=r[2],N=r[6],I=r[10],H=r[14],k=r[3],K=r[7],Z=r[11],ce=r[15];return s[0]=o*T+a*S+l*X+c*k,s[4]=o*E+a*D+l*N+c*K,s[8]=o*P+a*B+l*I+c*Z,s[12]=o*b+a*V+l*H+c*ce,s[1]=f*T+u*S+d*X+h*k,s[5]=f*E+u*D+d*N+h*K,s[9]=f*P+u*B+d*I+h*Z,s[13]=f*b+u*V+d*H+h*ce,s[2]=m*T+x*S+g*X+p*k,s[6]=m*E+x*D+g*N+p*K,s[10]=m*P+x*B+g*I+p*Z,s[14]=m*b+x*V+g*H+p*ce,s[3]=M*T+y*S+_*X+A*k,s[7]=M*E+y*D+_*N+A*K,s[11]=M*P+y*B+_*I+A*Z,s[15]=M*b+y*V+_*H+A*ce,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],s=e[12],o=e[1],a=e[5],l=e[9],c=e[13],f=e[2],u=e[6],d=e[10],h=e[14],m=e[3],x=e[7],g=e[11],p=e[15];return m*(+s*l*u-r*c*u-s*a*d+n*c*d+r*a*h-n*l*h)+x*(+t*l*h-t*c*d+s*o*d-r*o*h+r*c*f-s*l*f)+g*(+t*c*u-t*a*h-s*o*u+n*o*h+s*a*f-n*c*f)+p*(-r*a*f-t*l*u+t*a*d+r*o*u-n*o*d+n*l*f)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],f=e[8],u=e[9],d=e[10],h=e[11],m=e[12],x=e[13],g=e[14],p=e[15],M=u*g*c-x*d*c+x*l*h-a*g*h-u*l*p+a*d*p,y=m*d*c-f*g*c-m*l*h+o*g*h+f*l*p-o*d*p,_=f*x*c-m*u*c+m*a*h-o*x*h-f*a*p+o*u*p,A=m*u*l-f*x*l-m*a*d+o*x*d+f*a*g-o*u*g,T=t*M+n*y+r*_+s*A;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/T;return e[0]=M*E,e[1]=(x*d*s-u*g*s-x*r*h+n*g*h+u*r*p-n*d*p)*E,e[2]=(a*g*s-x*l*s+x*r*c-n*g*c-a*r*p+n*l*p)*E,e[3]=(u*l*s-a*d*s-u*r*c+n*d*c+a*r*h-n*l*h)*E,e[4]=y*E,e[5]=(f*g*s-m*d*s+m*r*h-t*g*h-f*r*p+t*d*p)*E,e[6]=(m*l*s-o*g*s-m*r*c+t*g*c+o*r*p-t*l*p)*E,e[7]=(o*d*s-f*l*s+f*r*c-t*d*c-o*r*h+t*l*h)*E,e[8]=_*E,e[9]=(m*u*s-f*x*s-m*n*h+t*x*h+f*n*p-t*u*p)*E,e[10]=(o*x*s-m*a*s+m*n*c-t*x*c-o*n*p+t*a*p)*E,e[11]=(f*a*s-o*u*s-f*n*c+t*u*c+o*n*h-t*a*h)*E,e[12]=A*E,e[13]=(f*x*r-m*u*r+m*n*d-t*x*d-f*n*g+t*u*g)*E,e[14]=(m*a*r-o*x*r-m*n*l+t*x*l+o*n*g-t*a*g)*E,e[15]=(o*u*r-f*a*r+f*n*l-t*u*l-o*n*d+t*a*d)*E,this}scale(e){let t=this.elements,n=e.x,r=e.y,s=e.z;return t[0]*=n,t[4]*=r,t[8]*=s,t[1]*=n,t[5]*=r,t[9]*=s,t[2]*=n,t[6]*=r,t[10]*=s,t[3]*=n,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),s=1-n,o=e.x,a=e.y,l=e.z,c=s*o,f=s*a;return this.set(c*o+n,c*a-r*l,c*l+r*a,0,c*a+r*l,f*a+n,f*l-r*o,0,c*l-r*a,f*l+r*o,s*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,s,o){return this.set(1,n,s,0,e,1,o,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,s=t._x,o=t._y,a=t._z,l=t._w,c=s+s,f=o+o,u=a+a,d=s*c,h=s*f,m=s*u,x=o*f,g=o*u,p=a*u,M=l*c,y=l*f,_=l*u,A=n.x,T=n.y,E=n.z;return r[0]=(1-(x+p))*A,r[1]=(h+_)*A,r[2]=(m-y)*A,r[3]=0,r[4]=(h-_)*T,r[5]=(1-(d+p))*T,r[6]=(g+M)*T,r[7]=0,r[8]=(m+y)*E,r[9]=(g-M)*E,r[10]=(1-(d+x))*E,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,s=Fs.set(r[0],r[1],r[2]).length(),o=Fs.set(r[4],r[5],r[6]).length(),a=Fs.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],ti.copy(this);let c=1/s,f=1/o,u=1/a;return ti.elements[0]*=c,ti.elements[1]*=c,ti.elements[2]*=c,ti.elements[4]*=f,ti.elements[5]*=f,ti.elements[6]*=f,ti.elements[8]*=u,ti.elements[9]*=u,ti.elements[10]*=u,t.setFromRotationMatrix(ti),n.x=s,n.y=o,n.z=a,this}makePerspective(e,t,n,r,s,o,a=ri,l=!1){let c=this.elements,f=2*s/(t-e),u=2*s/(n-r),d=(t+e)/(t-e),h=(n+r)/(n-r),m,x;if(l)m=s/(o-s),x=o*s/(o-s);else if(a===ri)m=-(o+s)/(o-s),x=-2*o*s/(o-s);else if(a===fa)m=-o/(o-s),x=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=f,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=h,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,s,o,a=ri,l=!1){let c=this.elements,f=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),h=-(n+r)/(n-r),m,x;if(l)m=1/(o-s),x=o/(o-s);else if(a===ri)m=-2/(o-s),x=-(o+s)/(o-s);else if(a===fa)m=-1/(o-s),x=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=f,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=h,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<16;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Fs=new R,ti=new Ie,Wv=new R(0,0,0),qv=new R(1,1,1),fr=new R,oc=new R,Rn=new R,Jg=new Ie,Qg=new vn,Sn=class i{constructor(e=0,t=0,n=0,r=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,s=r[0],o=r[4],a=r[8],l=r[1],c=r[5],f=r[9],u=r[2],d=r[6],h=r[10];switch(t){case"XYZ":this._y=Math.asin($e(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-f,h),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-$e(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(a,h),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin($e(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,h),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-$e(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,h),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin($e(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,h));break;case"XZY":this._z=Math.asin(-$e(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-f,h),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Jg.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Jg,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Qg.setFromEuler(this),this.setFromQuaternion(Qg,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Sn.DEFAULT_ORDER="XYZ";var io=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Xv=0,ex=new R,Bs=new vn,ki=new Ie,ac=new R,Zo=new R,$v=new R,Yv=new vn,tx=new R(1,0,0),nx=new R(0,1,0),ix=new R(0,0,1),rx={type:"added"},Kv={type:"removed"},Os={type:"childadded",child:null},_h={type:"childremoved",child:null},ut=class i extends qi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Xv++}),this.uuid=Gn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new R,t=new Sn,n=new vn,r=new R(1,1,1);function s(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new Ie},normalMatrix:{value:new He}}),this.matrix=new Ie,this.matrixWorld=new Ie,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new io,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Bs.setFromAxisAngle(e,t),this.quaternion.multiply(Bs),this}rotateOnWorldAxis(e,t){return Bs.setFromAxisAngle(e,t),this.quaternion.premultiply(Bs),this}rotateX(e){return this.rotateOnAxis(tx,e)}rotateY(e){return this.rotateOnAxis(nx,e)}rotateZ(e){return this.rotateOnAxis(ix,e)}translateOnAxis(e,t){return ex.copy(e).applyQuaternion(this.quaternion),this.position.add(ex.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(tx,e)}translateY(e){return this.translateOnAxis(nx,e)}translateZ(e){return this.translateOnAxis(ix,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ki.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ac.copy(e):ac.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Zo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ki.lookAt(Zo,ac,this.up):ki.lookAt(ac,Zo,this.up),this.quaternion.setFromRotationMatrix(ki),r&&(ki.extractRotation(r.matrixWorld),Bs.setFromRotationMatrix(ki),this.quaternion.premultiply(Bs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(rx),Os.child=e,this.dispatchEvent(Os),Os.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Kv),_h.child=e,this.dispatchEvent(_h),_h.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ki.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ki.multiply(e.parent.matrixWorld)),e.applyMatrix4(ki),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(rx),Os.child=e,this.dispatchEvent(Os),Os.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Zo,e,$v),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Zo,Yv,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(a=>({...a})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,f=l.length;c<f;c++){let u=l[c];s(e.shapes,u)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(e.materials,this.material[l]));r.material=a}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];r.animations.push(s(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),f=o(e.images),u=o(e.shapes),d=o(e.skeletons),h=o(e.animations),m=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),f.length>0&&(n.images=f),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),h.length>0&&(n.animations=h),m.length>0&&(n.nodes=m)}return n.object=r,n;function o(a){let l=[];for(let c in a){let f=a[c];delete f.metadata,l.push(f)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let r=e.children[n];this.add(r.clone())}return this}};ut.DEFAULT_UP=new R(0,1,0);ut.DEFAULT_MATRIX_AUTO_UPDATE=!0;ut.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ni=new R,zi=new R,yh=new R,Hi=new R,ks=new R,zs=new R,sx=new R,vh=new R,Mh=new R,Sh=new R,bh=new et,wh=new et,Th=new et,Gi=class i{constructor(e=new R,t=new R,n=new R){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),ni.subVectors(e,t),r.cross(ni);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,n,r,s){ni.subVectors(r,t),zi.subVectors(n,t),yh.subVectors(e,t);let o=ni.dot(ni),a=ni.dot(zi),l=ni.dot(yh),c=zi.dot(zi),f=zi.dot(yh),u=o*c-a*a;if(u===0)return s.set(0,0,0),null;let d=1/u,h=(c*l-a*f)*d,m=(o*f-a*l)*d;return s.set(1-h-m,m,h)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Hi)===null?!1:Hi.x>=0&&Hi.y>=0&&Hi.x+Hi.y<=1}static getInterpolation(e,t,n,r,s,o,a,l){return this.getBarycoord(e,t,n,r,Hi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Hi.x),l.addScaledVector(o,Hi.y),l.addScaledVector(a,Hi.z),l)}static getInterpolatedAttribute(e,t,n,r,s,o){return bh.setScalar(0),wh.setScalar(0),Th.setScalar(0),bh.fromBufferAttribute(e,t),wh.fromBufferAttribute(e,n),Th.fromBufferAttribute(e,r),o.setScalar(0),o.addScaledVector(bh,s.x),o.addScaledVector(wh,s.y),o.addScaledVector(Th,s.z),o}static isFrontFacing(e,t,n,r){return ni.subVectors(n,t),zi.subVectors(e,t),ni.cross(zi).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ni.subVectors(this.c,this.b),zi.subVectors(this.a,this.b),ni.cross(zi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,r,s){return i.getInterpolation(e,this.a,this.b,this.c,t,n,r,s)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,s=this.c,o,a;ks.subVectors(r,n),zs.subVectors(s,n),vh.subVectors(e,n);let l=ks.dot(vh),c=zs.dot(vh);if(l<=0&&c<=0)return t.copy(n);Mh.subVectors(e,r);let f=ks.dot(Mh),u=zs.dot(Mh);if(f>=0&&u<=f)return t.copy(r);let d=l*u-f*c;if(d<=0&&l>=0&&f<=0)return o=l/(l-f),t.copy(n).addScaledVector(ks,o);Sh.subVectors(e,s);let h=ks.dot(Sh),m=zs.dot(Sh);if(m>=0&&h<=m)return t.copy(s);let x=h*c-l*m;if(x<=0&&c>=0&&m<=0)return a=c/(c-m),t.copy(n).addScaledVector(zs,a);let g=f*m-h*u;if(g<=0&&u-f>=0&&h-m>=0)return sx.subVectors(s,r),a=(u-f)/(u-f+(h-m)),t.copy(r).addScaledVector(sx,a);let p=1/(g+x+d);return o=x*p,a=d*p,t.copy(n).addScaledVector(ks,o).addScaledVector(zs,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},E0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},dr={h:0,s:0,l:0},lc={h:0,s:0,l:0};function Ah(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var be=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Dt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ze.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Ze.workingColorSpace){if(e=gp(e,1),t=$e(t,0,1),n=$e(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,o=2*n-s;this.r=Ah(o,s,e+1/3),this.g=Ah(o,s,e),this.b=Ah(o,s,e-1/3)}return Ze.colorSpaceToWorking(this,r),this}setStyle(e,t=Dt){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Dt){let n=E0[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Wi(e.r),this.g=Wi(e.g),this.b=Wi(e.b),this}copyLinearToSRGB(e){return this.r=Zs(e.r),this.g=Zs(e.g),this.b=Zs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Dt){return Ze.workingToColorSpace(ln.copy(this),e),Math.round($e(ln.r*255,0,255))*65536+Math.round($e(ln.g*255,0,255))*256+Math.round($e(ln.b*255,0,255))}getHexString(e=Dt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.workingToColorSpace(ln.copy(this),t);let n=ln.r,r=ln.g,s=ln.b,o=Math.max(n,r,s),a=Math.min(n,r,s),l,c,f=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=f<=.5?u/(o+a):u/(2-o-a),o){case n:l=(r-s)/u+(r<s?6:0);break;case r:l=(s-n)/u+2;break;case s:l=(n-r)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=f,e}getRGB(e,t=Ze.workingColorSpace){return Ze.workingToColorSpace(ln.copy(this),t),e.r=ln.r,e.g=ln.g,e.b=ln.b,e}getStyle(e=Dt){Ze.workingToColorSpace(ln.copy(this),e);let t=ln.r,n=ln.g,r=ln.b;return e!==Dt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(e,t,n){return this.getHSL(dr),this.setHSL(dr.h+e,dr.s+t,dr.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(dr),e.getHSL(lc);let n=aa(dr.h,lc.h,t),r=aa(dr.s,lc.s,t),s=aa(dr.l,lc.l,t);return this.setHSL(n,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*r,this.g=s[1]*t+s[4]*n+s[7]*r,this.b=s[2]*t+s[5]*n+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ln=new be;be.NAMES=E0;var Zv=0,un=class extends qi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Zv++}),this.uuid=Gn(),this.name="",this.type="Material",this.blending=zr,this.side=In,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Lc,this.blendDst=Dc,this.blendEquation=pr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new be(0,0,0),this.blendAlpha=0,this.depthFunc=Hr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Wh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=kr,this.stencilZFail=kr,this.stencilZPass=kr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==zr&&(n.blending=this.blending),this.side!==In&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Lc&&(n.blendSrc=this.blendSrc),this.blendDst!==Dc&&(n.blendDst=this.blendDst),this.blendEquation!==pr&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Hr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Wh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==kr&&(n.stencilFail=this.stencilFail),this.stencilZFail!==kr&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==kr&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){let o=[];for(let a in s){let l=s[a];delete l.metadata,o.push(l)}return o}if(t){let s=r(e.textures),o=r(e.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let r=t.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Nt=class extends un{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new be(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.combine=fu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var kt=new R,cc=new le,jv=0,Rt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:jv++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Uc,this.updateRanges=[],this.gpuType=qn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)cc.fromBufferAttribute(this,t),cc.applyMatrix3(e),this.setXY(t,cc.x,cc.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyMatrix3(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyMatrix4(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyNormalMatrix(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.transformDirection(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ii(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=lt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ii(t,this.array)),t}setX(e,t){return this.normalized&&(t=lt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ii(t,this.array)),t}setY(e,t){return this.normalized&&(t=lt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ii(t,this.array)),t}setZ(e,t){return this.normalized&&(t=lt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ii(t,this.array)),t}setW(e,t){return this.normalized&&(t=lt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array),r=lt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e*=this.itemSize,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array),r=lt(r,this.array),s=lt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Uc&&(e.usage=this.usage),e}};var ha=class extends Rt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var pa=class extends Rt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var nt=class extends Rt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Jv=0,Hn=new Ie,Eh=new ut,Hs=new R,Pn=new cn,jo=new cn,Jt=new R,Ft=class i extends qi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Jv++}),this.uuid=Gn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(xp(e)?pa:ha)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new He().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Hn.makeRotationFromQuaternion(e),this.applyMatrix4(Hn),this}rotateX(e){return Hn.makeRotationX(e),this.applyMatrix4(Hn),this}rotateY(e){return Hn.makeRotationY(e),this.applyMatrix4(Hn),this}rotateZ(e){return Hn.makeRotationZ(e),this.applyMatrix4(Hn),this}translate(e,t,n){return Hn.makeTranslation(e,t,n),this.applyMatrix4(Hn),this}scale(e,t,n){return Hn.makeScale(e,t,n),this.applyMatrix4(Hn),this}lookAt(e){return Eh.lookAt(e),Eh.updateMatrix(),this.applyMatrix4(Eh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Hs).negate(),this.translate(Hs.x,Hs.y,Hs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let r=0,s=e.length;r<s;r++){let o=e[r];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new nt(n,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new cn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,r=t.length;n<r;n++){let s=t[n];Pn.setFromBufferAttribute(s),this.morphTargetsRelative?(Jt.addVectors(this.boundingBox.min,Pn.min),this.boundingBox.expandByPoint(Jt),Jt.addVectors(this.boundingBox.max,Pn.max),this.boundingBox.expandByPoint(Jt)):(this.boundingBox.expandByPoint(Pn.min),this.boundingBox.expandByPoint(Pn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Mn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new R,1/0);return}if(e){let n=this.boundingSphere.center;if(Pn.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){let a=t[s];jo.setFromBufferAttribute(a),this.morphTargetsRelative?(Jt.addVectors(Pn.min,jo.min),Pn.expandByPoint(Jt),Jt.addVectors(Pn.max,jo.max),Pn.expandByPoint(Jt)):(Pn.expandByPoint(jo.min),Pn.expandByPoint(jo.max))}Pn.getCenter(n);let r=0;for(let s=0,o=e.count;s<o;s++)Jt.fromBufferAttribute(e,s),r=Math.max(r,n.distanceToSquared(Jt));if(t)for(let s=0,o=t.length;s<o;s++){let a=t[s],l=this.morphTargetsRelative;for(let c=0,f=a.count;c<f;c++)Jt.fromBufferAttribute(a,c),l&&(Hs.fromBufferAttribute(e,c),Jt.add(Hs)),r=Math.max(r,n.distanceToSquared(Jt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,r=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Rt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let P=0;P<n.count;P++)a[P]=new R,l[P]=new R;let c=new R,f=new R,u=new R,d=new le,h=new le,m=new le,x=new R,g=new R;function p(P,b,S){c.fromBufferAttribute(n,P),f.fromBufferAttribute(n,b),u.fromBufferAttribute(n,S),d.fromBufferAttribute(s,P),h.fromBufferAttribute(s,b),m.fromBufferAttribute(s,S),f.sub(c),u.sub(c),h.sub(d),m.sub(d);let D=1/(h.x*m.y-m.x*h.y);isFinite(D)&&(x.copy(f).multiplyScalar(m.y).addScaledVector(u,-h.y).multiplyScalar(D),g.copy(u).multiplyScalar(h.x).addScaledVector(f,-m.x).multiplyScalar(D),a[P].add(x),a[b].add(x),a[S].add(x),l[P].add(g),l[b].add(g),l[S].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let P=0,b=M.length;P<b;++P){let S=M[P],D=S.start,B=S.count;for(let V=D,X=D+B;V<X;V+=3)p(e.getX(V+0),e.getX(V+1),e.getX(V+2))}let y=new R,_=new R,A=new R,T=new R;function E(P){A.fromBufferAttribute(r,P),T.copy(A);let b=a[P];y.copy(b),y.sub(A.multiplyScalar(A.dot(b))).normalize(),_.crossVectors(T,b);let D=_.dot(l[P])<0?-1:1;o.setXYZW(P,y.x,y.y,y.z,D)}for(let P=0,b=M.length;P<b;++P){let S=M[P],D=S.start,B=S.count;for(let V=D,X=D+B;V<X;V+=3)E(e.getX(V+0)),E(e.getX(V+1)),E(e.getX(V+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Rt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,h=n.count;d<h;d++)n.setXYZ(d,0,0,0);let r=new R,s=new R,o=new R,a=new R,l=new R,c=new R,f=new R,u=new R;if(e)for(let d=0,h=e.count;d<h;d+=3){let m=e.getX(d+0),x=e.getX(d+1),g=e.getX(d+2);r.fromBufferAttribute(t,m),s.fromBufferAttribute(t,x),o.fromBufferAttribute(t,g),f.subVectors(o,s),u.subVectors(r,s),f.cross(u),a.fromBufferAttribute(n,m),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),a.add(f),l.add(f),c.add(f),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,h=t.count;d<h;d+=3)r.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),f.subVectors(o,s),u.subVectors(r,s),f.cross(u),n.setXYZ(d+0,f.x,f.y,f.z),n.setXYZ(d+1,f.x,f.y,f.z),n.setXYZ(d+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Jt.fromBufferAttribute(e,t),Jt.normalize(),e.setXYZ(t,Jt.x,Jt.y,Jt.z)}toNonIndexed(){function e(a,l){let c=a.array,f=a.itemSize,u=a.normalized,d=new c.constructor(l.length*f),h=0,m=0;for(let x=0,g=l.length;x<g;x++){a.isInterleavedBufferAttribute?h=l[x]*a.data.stride+a.offset:h=l[x]*f;for(let p=0;p<f;p++)d[m++]=c[h++]}return new Rt(d,f,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,r=this.attributes;for(let a in r){let l=r[a],c=e(l,n);t.setAttribute(a,c)}let s=this.morphAttributes;for(let a in s){let l=[],c=s[a];for(let f=0,u=c.length;f<u;f++){let d=c[f],h=e(d,n);l.push(h)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let r={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],f=[];for(let u=0,d=c.length;u<d;u++){let h=c[u];f.push(h.toJSON(e.data))}f.length>0&&(r[l]=f,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let c in r){let f=r[c];this.setAttribute(c,f.clone(t))}let s=e.morphAttributes;for(let c in s){let f=[],u=s[c];for(let d=0,h=u.length;d<h;d++)f.push(u[d].clone(t));this.morphAttributes[c]=f}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,f=o.length;c<f;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},ox=new Ie,Br=new mr,uc=new Mn,ax=new R,fc=new R,dc=new R,hc=new R,Ch=new R,pc=new R,lx=new R,mc=new R,it=class extends ut{constructor(e=new Ft,t=new Nt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let a=this.morphTargetInfluences;if(s&&a){pc.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let f=a[l],u=s[l];f!==0&&(Ch.fromBufferAttribute(u,e),o?pc.addScaledVector(Ch,f):pc.addScaledVector(Ch.sub(t),f))}t.add(pc)}return t}raycast(e,t){let n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),uc.copy(n.boundingSphere),uc.applyMatrix4(s),Br.copy(e.ray).recast(e.near),!(uc.containsPoint(Br.origin)===!1&&(Br.intersectSphere(uc,ax)===null||Br.origin.distanceToSquared(ax)>(e.far-e.near)**2))&&(ox.copy(s).invert(),Br.copy(e.ray).applyMatrix4(ox),!(n.boundingBox!==null&&Br.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Br)))}_computeIntersections(e,t,n){let r,s=this.geometry,o=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,f=s.attributes.uv1,u=s.attributes.normal,d=s.groups,h=s.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,x=d.length;m<x;m++){let g=d[m],p=o[g.materialIndex],M=Math.max(g.start,h.start),y=Math.min(a.count,Math.min(g.start+g.count,h.start+h.count));for(let _=M,A=y;_<A;_+=3){let T=a.getX(_),E=a.getX(_+1),P=a.getX(_+2);r=gc(this,p,e,n,c,f,u,T,E,P),r&&(r.faceIndex=Math.floor(_/3),r.face.materialIndex=g.materialIndex,t.push(r))}}else{let m=Math.max(0,h.start),x=Math.min(a.count,h.start+h.count);for(let g=m,p=x;g<p;g+=3){let M=a.getX(g),y=a.getX(g+1),_=a.getX(g+2);r=gc(this,o,e,n,c,f,u,M,y,_),r&&(r.faceIndex=Math.floor(g/3),t.push(r))}}else if(l!==void 0)if(Array.isArray(o))for(let m=0,x=d.length;m<x;m++){let g=d[m],p=o[g.materialIndex],M=Math.max(g.start,h.start),y=Math.min(l.count,Math.min(g.start+g.count,h.start+h.count));for(let _=M,A=y;_<A;_+=3){let T=_,E=_+1,P=_+2;r=gc(this,p,e,n,c,f,u,T,E,P),r&&(r.faceIndex=Math.floor(_/3),r.face.materialIndex=g.materialIndex,t.push(r))}}else{let m=Math.max(0,h.start),x=Math.min(l.count,h.start+h.count);for(let g=m,p=x;g<p;g+=3){let M=g,y=g+1,_=g+2;r=gc(this,o,e,n,c,f,u,M,y,_),r&&(r.faceIndex=Math.floor(g/3),t.push(r))}}}};function Qv(i,e,t,n,r,s,o,a){let l;if(e.side===sn?l=n.intersectTriangle(o,s,r,!0,a):l=n.intersectTriangle(r,s,o,e.side===In,a),l===null)return null;mc.copy(a),mc.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(mc);return c<t.near||c>t.far?null:{distance:c,point:mc.clone(),object:i}}function gc(i,e,t,n,r,s,o,a,l,c){i.getVertexPosition(a,fc),i.getVertexPosition(l,dc),i.getVertexPosition(c,hc);let f=Qv(i,e,t,n,fc,dc,hc,lx);if(f){let u=new R;Gi.getBarycoord(lx,fc,dc,hc,u),r&&(f.uv=Gi.getInterpolatedAttribute(r,a,l,c,u,new le)),s&&(f.uv1=Gi.getInterpolatedAttribute(s,a,l,c,u,new le)),o&&(f.normal=Gi.getInterpolatedAttribute(o,a,l,c,u,new R),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new R,materialIndex:0};Gi.getNormal(fc,dc,hc,d.normal),f.face=d,f.barycoord=u}return f}var Gt=class i extends Ft{constructor(e=1,t=1,n=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:s,depthSegments:o};let a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);let l=[],c=[],f=[],u=[],d=0,h=0;m("z","y","x",-1,-1,n,t,e,o,s,0),m("z","y","x",1,-1,n,t,-e,o,s,1),m("x","z","y",1,1,e,n,t,r,o,2),m("x","z","y",1,-1,e,n,-t,r,o,3),m("x","y","z",1,-1,e,t,n,r,s,4),m("x","y","z",-1,-1,e,t,-n,r,s,5),this.setIndex(l),this.setAttribute("position",new nt(c,3)),this.setAttribute("normal",new nt(f,3)),this.setAttribute("uv",new nt(u,2));function m(x,g,p,M,y,_,A,T,E,P,b){let S=_/E,D=A/P,B=_/2,V=A/2,X=T/2,N=E+1,I=P+1,H=0,k=0,K=new R;for(let Z=0;Z<I;Z++){let ce=Z*D-V;for(let Ee=0;Ee<N;Ee++){let Ce=Ee*S-B;K[x]=Ce*M,K[g]=ce*y,K[p]=X,c.push(K.x,K.y,K.z),K[x]=0,K[g]=0,K[p]=T>0?1:-1,f.push(K.x,K.y,K.z),u.push(Ee/E),u.push(1-Z/P),H+=1}}for(let Z=0;Z<P;Z++)for(let ce=0;ce<E;ce++){let Ee=d+ce+N*Z,Ce=d+ce+N*(Z+1),Xe=d+(ce+1)+N*(Z+1),je=d+(ce+1)+N*Z;l.push(Ee,Ce,je),l.push(Ce,Xe,je),k+=6}a.addGroup(h,k,b),h+=k,d+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function es(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let r=i[t][n];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=r.clone():Array.isArray(r)?e[t][n]=r.slice():e[t][n]=r}}return e}function dn(i){let e={};for(let t=0;t<i.length;t++){let n=es(i[t]);for(let r in n)e[r]=n[r]}return e}function e1(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function _p(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}var C0={clone:es,merge:dn},t1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,n1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ln=class extends un{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=t1,this.fragmentShader=n1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=es(e.uniforms),this.uniformsGroups=e1(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let o=this.uniforms[r].value;o&&o.isTexture?t.uniforms[r]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[r]={type:"m4",value:o.toArray()}:t.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},ma=class extends ut{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ie,this.projectionMatrix=new Ie,this.projectionMatrixInverse=new Ie,this.coordinateSystem=ri,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},hr=new R,cx=new le,ux=new le,Ut=class extends ma{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Wr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(oa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Wr*2*Math.atan(Math.tan(oa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){hr.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(hr.x,hr.y).multiplyScalar(-e/hr.z),hr.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(hr.x,hr.y).multiplyScalar(-e/hr.z)}getViewSize(e,t){return this.getViewBounds(e,cx,ux),t.subVectors(ux,cx)}setViewOffset(e,t,n,r,s,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(oa*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,s=-.5*r,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;s+=o.offsetX*r/l,t-=o.offsetY*n/c,r*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Vs=-90,Gs=1,Oc=class extends ut{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Ut(Vs,Gs,e,t);r.layers=this.layers,this.add(r);let s=new Ut(Vs,Gs,e,t);s.layers=this.layers,this.add(s);let o=new Ut(Vs,Gs,e,t);o.layers=this.layers,this.add(o);let a=new Ut(Vs,Gs,e,t);a.layers=this.layers,this.add(a);let l=new Ut(Vs,Gs,e,t);l.layers=this.layers,this.add(l);let c=new Ut(Vs,Gs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,s,o,a,l]=t;for(let c of t)this.remove(c);if(e===ri)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===fa)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,l,c,f]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),h=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,s),e.setRenderTarget(n,1,r),e.render(t,o),e.setRenderTarget(n,2,r),e.render(t,a),e.setRenderTarget(n,3,r),e.render(t,l),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,r),e.render(t,f),e.setRenderTarget(u,d,h),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},ga=class extends Vt{constructor(e=[],t=jr,n,r,s,o,a,l,c,f){super(e,t,n,r,s,o,a,l,c,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},kc=class extends Wn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ga(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new Gt(5,5,5),s=new Ln({name:"CubemapFromEquirect",uniforms:es(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:sn,blending:ji});s.uniforms.tEquirect.value=t;let o=new it(r,s),a=t.minFilter;return t.minFilter===oi&&(t.minFilter=gn),new Oc(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let s=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,r);e.setRenderTarget(s)}},Ct=class extends ut{constructor(){super(),this.isGroup=!0,this.type="Group"}},i1={type:"move"},ro=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ct,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ct,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new R,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new R),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ct,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new R,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new R),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,s=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let x of e.hand.values()){let g=t.getJointPose(x,n),p=this._getHandJoint(c,x);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let f=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=f.position.distanceTo(u.position),h=.02,m=.005;c.inputState.pinching&&d>h+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=h-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(i1)))}return a!==null&&(a.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ct;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},xa=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new be(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var gi=class extends ut{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Sn,this.environmentIntensity=1,this.environmentRotation=new Sn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},qr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Uc,this.updateRanges=[],this.version=0,this.uuid=Gn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,s=this.stride;r<s;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Gn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Gn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},mn=new R,gr=class i{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.applyMatrix4(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.applyNormalMatrix(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.transformDirection(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=ii(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=lt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=lt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=lt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=lt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=lt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=ii(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=ii(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=ii(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=ii(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array),r=lt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array),r=lt(r,this.array),s=lt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return new Rt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},so=class extends un{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new be(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ws,Jo=new R,qs=new R,Xs=new R,$s=new le,Qo=new le,R0=new Ie,xc=new R,ea=new R,_c=new R,fx=new le,Rh=new le,dx=new le,_a=class extends ut{constructor(e=new so){if(super(),this.isSprite=!0,this.type="Sprite",Ws===void 0){Ws=new Ft;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new qr(t,5);Ws.setIndex([0,1,2,0,2,3]),Ws.setAttribute("position",new gr(n,3,0,!1)),Ws.setAttribute("uv",new gr(n,2,3,!1))}this.geometry=Ws,this.material=e,this.center=new le(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),qs.setFromMatrixScale(this.matrixWorld),R0.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Xs.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&qs.multiplyScalar(-Xs.z);let n=this.material.rotation,r,s;n!==0&&(s=Math.cos(n),r=Math.sin(n));let o=this.center;yc(xc.set(-.5,-.5,0),Xs,o,qs,r,s),yc(ea.set(.5,-.5,0),Xs,o,qs,r,s),yc(_c.set(.5,.5,0),Xs,o,qs,r,s),fx.set(0,0),Rh.set(1,0),dx.set(1,1);let a=e.ray.intersectTriangle(xc,ea,_c,!1,Jo);if(a===null&&(yc(ea.set(-.5,.5,0),Xs,o,qs,r,s),Rh.set(0,1),a=e.ray.intersectTriangle(xc,_c,ea,!1,Jo),a===null))return;let l=e.ray.origin.distanceTo(Jo);l<e.near||l>e.far||t.push({distance:l,point:Jo.clone(),uv:Gi.getInterpolation(Jo,xc,ea,_c,fx,Rh,dx,new le),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function yc(i,e,t,n,r,s){$s.subVectors(i,t).addScalar(.5).multiply(n),r!==void 0?(Qo.x=s*$s.x-r*$s.y,Qo.y=r*$s.x+s*$s.y):Qo.copy($s),i.copy(e),i.x+=Qo.x,i.y+=Qo.y,i.applyMatrix4(R0)}var hx=new R,px=new et,mx=new et,r1=new R,gx=new Ie,vc=new R,Ph=new Mn,xx=new Ie,Ih=new mr,ya=class extends it{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=zh,this.bindMatrix=new Ie,this.bindMatrixInverse=new Ie,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new cn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,vc),this.boundingBox.expandByPoint(vc)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Mn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,vc),this.boundingSphere.expandByPoint(vc)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ph.copy(this.boundingSphere),Ph.applyMatrix4(r),e.ray.intersectsSphere(Ph)!==!1&&(xx.copy(r).invert(),Ih.copy(e.ray).applyMatrix4(xx),!(this.boundingBox!==null&&Ih.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Ih)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new et,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===zh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===h0?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;px.fromBufferAttribute(r.attributes.skinIndex,e),mx.fromBufferAttribute(r.attributes.skinWeight,e),hx.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let s=0;s<4;s++){let o=mx.getComponent(s);if(o!==0){let a=px.getComponent(s);gx.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(r1.copy(hx).applyMatrix4(gx),o)}}return t.applyMatrix4(this.bindMatrixInverse)}},oo=class extends ut{constructor(){super(),this.isBone=!0,this.type="Bone"}},va=class extends Vt{constructor(e=null,t=1,n=1,r,s,o,a,l,c=nn,f=nn,u,d){super(null,o,a,l,c,f,r,s,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},_x=new Ie,s1=new Ie,Ma=class i{constructor(e=[],t=[]){this.uuid=Gn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,r=this.bones.length;n<r;n++)this.boneInverses.push(new Ie)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Ie;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let s=0,o=e.length;s<o;s++){let a=e[s]?e[s].matrixWorld:s1;_x.multiplyMatrices(a,t[s]),_x.toArray(n,s*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new va(t,e,e,Un,qn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let r=this.bones[t];if(r.name===e)return r}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let s=e.bones[n],o=t[s];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),o=new oo),this.bones.push(o),this.boneInverses.push(new Ie().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,s=t.length;r<s;r++){let o=t[r];e.bones.push(o.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},xr=class extends Rt{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ys=new Ie,yx=new Ie,Mc=[],vx=new cn,o1=new Ie,ta=new it,na=new Mn,si=class extends it{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new xr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<n;r++)this.setMatrixAt(r,o1)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new cn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ys),vx.copy(e.boundingBox).applyMatrix4(Ys),this.boundingBox.union(vx)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Mn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ys),na.copy(e.boundingSphere).applyMatrix4(Ys),this.boundingSphere.union(na)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,s=n.length+1,o=e*s+1;for(let a=0;a<n.length;a++)n[a]=r[o+a]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(ta.geometry=this.geometry,ta.material=this.material,ta.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),na.copy(this.boundingSphere),na.applyMatrix4(n),e.ray.intersectsSphere(na)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,Ys),yx.multiplyMatrices(n,Ys),ta.matrixWorld=yx,ta.raycast(e,Mc);for(let o=0,a=Mc.length;o<a;o++){let l=Mc[o];l.instanceId=s,l.object=this,t.push(l)}Mc.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new xr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new va(new Float32Array(r*this.count),r,this.count,_u,qn));let s=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=r*e;s[l]=a,s.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Lh=new R,a1=new R,l1=new He,Vn=class{constructor(e=new R(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Lh.subVectors(n,t).cross(a1.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Lh),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||l1.getNormalMatrix(e),r=this.coplanarPoint(Lh).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Or=new Mn,c1=new le(.5,.5),Sc=new R,ao=class{constructor(e=new Vn,t=new Vn,n=new Vn,r=new Vn,s=new Vn,o=new Vn){this.planes=[e,t,n,r,s,o]}set(e,t,n,r,s,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ri,n=!1){let r=this.planes,s=e.elements,o=s[0],a=s[1],l=s[2],c=s[3],f=s[4],u=s[5],d=s[6],h=s[7],m=s[8],x=s[9],g=s[10],p=s[11],M=s[12],y=s[13],_=s[14],A=s[15];if(r[0].setComponents(c-o,h-f,p-m,A-M).normalize(),r[1].setComponents(c+o,h+f,p+m,A+M).normalize(),r[2].setComponents(c+a,h+u,p+x,A+y).normalize(),r[3].setComponents(c-a,h-u,p-x,A-y).normalize(),n)r[4].setComponents(l,d,g,_).normalize(),r[5].setComponents(c-l,h-d,p-g,A-_).normalize();else if(r[4].setComponents(c-l,h-d,p-g,A-_).normalize(),t===ri)r[5].setComponents(c+l,h+d,p+g,A+_).normalize();else if(t===fa)r[5].setComponents(l,d,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Or.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Or.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Or)}intersectsSprite(e){Or.center.set(0,0,0);let t=c1.distanceTo(e.center);return Or.radius=.7071067811865476+t,Or.applyMatrix4(e.matrixWorld),this.intersectsSphere(Or)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Sc.x=r.normal.x>0?e.max.x:e.min.x,Sc.y=r.normal.y>0?e.max.y:e.min.y,Sc.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Sc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var lo=class extends un{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new be(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},zc=new R,Hc=new R,Mx=new Ie,ia=new mr,bc=new Mn,Dh=new R,Sx=new R,Xr=class extends ut{constructor(e=new Ft,t=new lo){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let r=1,s=t.count;r<s;r++)zc.fromBufferAttribute(t,r-1),Hc.fromBufferAttribute(t,r),n[r]=n[r-1],n[r]+=zc.distanceTo(Hc);e.setAttribute("lineDistance",new nt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,s=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),bc.copy(n.boundingSphere),bc.applyMatrix4(r),bc.radius+=s,e.ray.intersectsSphere(bc)===!1)return;Mx.copy(r).invert(),ia.copy(e.ray).applyMatrix4(Mx);let a=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,f=n.index,d=n.attributes.position;if(f!==null){let h=Math.max(0,o.start),m=Math.min(f.count,o.start+o.count);for(let x=h,g=m-1;x<g;x+=c){let p=f.getX(x),M=f.getX(x+1),y=wc(this,e,ia,l,p,M,x);y&&t.push(y)}if(this.isLineLoop){let x=f.getX(m-1),g=f.getX(h),p=wc(this,e,ia,l,x,g,m-1);p&&t.push(p)}}else{let h=Math.max(0,o.start),m=Math.min(d.count,o.start+o.count);for(let x=h,g=m-1;x<g;x+=c){let p=wc(this,e,ia,l,x,x+1,x);p&&t.push(p)}if(this.isLineLoop){let x=wc(this,e,ia,l,m-1,h,m-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function wc(i,e,t,n,r,s,o){let a=i.geometry.attributes.position;if(zc.fromBufferAttribute(a,r),Hc.fromBufferAttribute(a,s),t.distanceSqToSegment(zc,Hc,Dh,Sx)>n)return;Dh.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Dh);if(!(c<e.near||c>e.far))return{distance:c,point:Sx.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var bx=new R,wx=new R,Sa=class extends Xr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let r=0,s=t.count;r<s;r+=2)bx.fromBufferAttribute(t,r),wx.fromBufferAttribute(t,r+1),n[r]=r===0?0:n[r-1],n[r+1]=n[r]+bx.distanceTo(wx);e.setAttribute("lineDistance",new nt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ba=class extends Xr{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},co=class extends un{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new be(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Tx=new Ie,qh=new mr,Tc=new Mn,Ac=new R,wa=class extends ut{constructor(e=new Ft,t=new co){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,s=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Tc.copy(n.boundingSphere),Tc.applyMatrix4(r),Tc.radius+=s,e.ray.intersectsSphere(Tc)===!1)return;Tx.copy(r).invert(),qh.copy(e.ray).applyMatrix4(Tx);let a=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,o.start),h=Math.min(c.count,o.start+o.count);for(let m=d,x=h;m<x;m++){let g=c.getX(m);Ac.fromBufferAttribute(u,g),Ax(Ac,g,l,r,e,t,this)}}else{let d=Math.max(0,o.start),h=Math.min(u.count,o.start+o.count);for(let m=d,x=h;m<x;m++)Ac.fromBufferAttribute(u,m),Ax(Ac,m,l,r,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function Ax(i,e,t,n,r,s,o){let a=qh.distanceSqToPoint(i);if(a<t){let l=new R;qh.closestPointToPoint(i,l),l.applyMatrix4(n);let c=r.ray.origin.distanceTo(l);if(c<r.near||c>r.far)return;s.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Ta=class extends Vt{constructor(e,t,n,r,s,o,a,l,c){super(e,t,n,r,s,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},$r=class extends Vt{constructor(e,t,n=bi,r,s,o,a=nn,l=nn,c,f=Qs,u=1){if(f!==Qs&&f!==yo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,r,s,o,a,l,f,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new no(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Aa=class extends Vt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Ea=class i extends Ft{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let s=[],o=[],a=[],l=[],c=new R,f=new le;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let h=n+u/t*r;c.x=e*Math.cos(h),c.y=e*Math.sin(h),o.push(c.x,c.y,c.z),a.push(0,0,1),f.x=(o[d]/e+1)/2,f.y=(o[d+1]/e+1)/2,l.push(f.x,f.y)}for(let u=1;u<=t;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new nt(o,3)),this.setAttribute("normal",new nt(a,3)),this.setAttribute("uv",new nt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Ca=class i extends Ft{constructor(e=1,t=1,n=1,r=32,s=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:l};let c=this;r=Math.floor(r),s=Math.floor(s);let f=[],u=[],d=[],h=[],m=0,x=[],g=n/2,p=0;M(),o===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(f),this.setAttribute("position",new nt(u,3)),this.setAttribute("normal",new nt(d,3)),this.setAttribute("uv",new nt(h,2));function M(){let _=new R,A=new R,T=0,E=(t-e)/n;for(let P=0;P<=s;P++){let b=[],S=P/s,D=S*(t-e)+e;for(let B=0;B<=r;B++){let V=B/r,X=V*l+a,N=Math.sin(X),I=Math.cos(X);A.x=D*N,A.y=-S*n+g,A.z=D*I,u.push(A.x,A.y,A.z),_.set(N,E,I).normalize(),d.push(_.x,_.y,_.z),h.push(V,1-S),b.push(m++)}x.push(b)}for(let P=0;P<r;P++)for(let b=0;b<s;b++){let S=x[b][P],D=x[b+1][P],B=x[b+1][P+1],V=x[b][P+1];(e>0||b!==0)&&(f.push(S,D,V),T+=3),(t>0||b!==s-1)&&(f.push(D,B,V),T+=3)}c.addGroup(p,T,0),p+=T}function y(_){let A=m,T=new le,E=new R,P=0,b=_===!0?e:t,S=_===!0?1:-1;for(let B=1;B<=r;B++)u.push(0,g*S,0),d.push(0,S,0),h.push(.5,.5),m++;let D=m;for(let B=0;B<=r;B++){let X=B/r*l+a,N=Math.cos(X),I=Math.sin(X);E.x=b*I,E.y=g*S,E.z=b*N,u.push(E.x,E.y,E.z),d.push(0,S,0),T.x=N*.5+.5,T.y=I*.5*S+.5,h.push(T.x,T.y),m++}for(let B=0;B<r;B++){let V=A+B,X=D+B;_===!0?f.push(X,X+1,V):f.push(X+1,X,V),P+=3}c.addGroup(p,P,_===!0?1:2),p+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Dn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),s=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),s+=n.distanceTo(r),t.push(s),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,s=n.length,o;t?o=t:o=e*n[s-1];let a=0,l=s-1,c;for(;a<=l;)if(r=Math.floor(a+(l-a)/2),c=n[r]-o,c<0)a=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,n[r]===o)return r/(s-1);let f=n[r],d=n[r+1]-f,h=(o-f)/d;return(r+h)/(s-1)}getTangent(e,t){let r=e-1e-4,s=e+1e-4;r<0&&(r=0),s>1&&(s=1);let o=this.getPoint(r),a=this.getPoint(s),l=t||(o.isVector2?new le:new R);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new R,r=[],s=[],o=[],a=new R,l=new Ie;for(let h=0;h<=e;h++){let m=h/e;r[h]=this.getTangentAt(m,new R)}s[0]=new R,o[0]=new R;let c=Number.MAX_VALUE,f=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);f<=c&&(c=f,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(r[0],n).normalize(),s[0].crossVectors(r[0],a),o[0].crossVectors(r[0],s[0]);for(let h=1;h<=e;h++){if(s[h]=s[h-1].clone(),o[h]=o[h-1].clone(),a.crossVectors(r[h-1],r[h]),a.length()>Number.EPSILON){a.normalize();let m=Math.acos($e(r[h-1].dot(r[h]),-1,1));s[h].applyMatrix4(l.makeRotationAxis(a,m))}o[h].crossVectors(r[h],s[h])}if(t===!0){let h=Math.acos($e(s[0].dot(s[e]),-1,1));h/=e,r[0].dot(a.crossVectors(s[0],s[e]))>0&&(h=-h);for(let m=1;m<=e;m++)s[m].applyMatrix4(l.makeRotationAxis(r[m],h*m)),o[m].crossVectors(r[m],s[m])}return{tangents:r,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},uo=class extends Dn{constructor(e=0,t=0,n=1,r=1,s=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new le){let n=t,r=Math.PI*2,s=this.aEndAngle-this.aStartAngle,o=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(o?s=0:s=r),this.aClockwise===!0&&!o&&(s===r?s=-r:s=s-r);let a=this.aStartAngle+e*s,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let f=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,h=c-this.aY;l=d*f-h*u+this.aX,c=d*u+h*f+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Vc=class extends uo{constructor(e,t,n,r,s,o){super(e,t,n,n,r,s,o),this.isArcCurve=!0,this.type="ArcCurve"}};function yp(){let i=0,e=0,t=0,n=0;function r(s,o,a,l){i=s,e=a,t=-3*s+3*o-2*a-l,n=2*s-2*o+a+l}return{initCatmullRom:function(s,o,a,l,c){r(o,a,c*(a-s),c*(l-o))},initNonuniformCatmullRom:function(s,o,a,l,c,f,u){let d=(o-s)/c-(a-s)/(c+f)+(a-o)/f,h=(a-o)/f-(l-o)/(f+u)+(l-a)/u;d*=f,h*=f,r(o,a,d,h)},calc:function(s){let o=s*s,a=o*s;return i+e*s+t*o+n*a}}}var Ec=new R,Uh=new yp,Nh=new yp,Fh=new yp,Gc=class extends Dn{constructor(e=[],t=!1,n="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new R){let n=t,r=this.points,s=r.length,o=(s-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:l===0&&a===s-1&&(a=s-2,l=1);let c,f;this.closed||a>0?c=r[(a-1)%s]:(Ec.subVectors(r[0],r[1]).add(r[0]),c=Ec);let u=r[a%s],d=r[(a+1)%s];if(this.closed||a+2<s?f=r[(a+2)%s]:(Ec.subVectors(r[s-1],r[s-2]).add(r[s-1]),f=Ec),this.curveType==="centripetal"||this.curveType==="chordal"){let h=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),h),x=Math.pow(u.distanceToSquared(d),h),g=Math.pow(d.distanceToSquared(f),h);x<1e-4&&(x=1),m<1e-4&&(m=x),g<1e-4&&(g=x),Uh.initNonuniformCatmullRom(c.x,u.x,d.x,f.x,m,x,g),Nh.initNonuniformCatmullRom(c.y,u.y,d.y,f.y,m,x,g),Fh.initNonuniformCatmullRom(c.z,u.z,d.z,f.z,m,x,g)}else this.curveType==="catmullrom"&&(Uh.initCatmullRom(c.x,u.x,d.x,f.x,this.tension),Nh.initCatmullRom(c.y,u.y,d.y,f.y,this.tension),Fh.initCatmullRom(c.z,u.z,d.z,f.z,this.tension));return n.set(Uh.calc(l),Nh.calc(l),Fh.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(r.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let r=this.points[t];e.points.push(r.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(new R().fromArray(r))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Ex(i,e,t,n,r){let s=(n-e)*.5,o=(r-t)*.5,a=i*i,l=i*a;return(2*t-2*n+s+o)*l+(-3*t+3*n-2*s-o)*a+s*i+t}function u1(i,e){let t=1-i;return t*t*e}function f1(i,e){return 2*(1-i)*i*e}function d1(i,e){return i*i*e}function la(i,e,t,n){return u1(i,e)+f1(i,t)+d1(i,n)}function h1(i,e){let t=1-i;return t*t*t*e}function p1(i,e){let t=1-i;return 3*t*t*i*e}function m1(i,e){return 3*(1-i)*i*i*e}function g1(i,e){return i*i*i*e}function ca(i,e,t,n,r){return h1(i,e)+p1(i,t)+m1(i,n)+g1(i,r)}var Ra=class extends Dn{constructor(e=new le,t=new le,n=new le,r=new le){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new le){let n=t,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(ca(e,r.x,s.x,o.x,a.x),ca(e,r.y,s.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Wc=class extends Dn{constructor(e=new R,t=new R,n=new R,r=new R){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new R){let n=t,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(ca(e,r.x,s.x,o.x,a.x),ca(e,r.y,s.y,o.y,a.y),ca(e,r.z,s.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Pa=class extends Dn{constructor(e=new le,t=new le){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new le){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new le){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},qc=class extends Dn{constructor(e=new R,t=new R){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new R){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new R){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ia=class extends Dn{constructor(e=new le,t=new le,n=new le){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new le){let n=t,r=this.v0,s=this.v1,o=this.v2;return n.set(la(e,r.x,s.x,o.x),la(e,r.y,s.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Xc=class extends Dn{constructor(e=new R,t=new R,n=new R){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new R){let n=t,r=this.v0,s=this.v1,o=this.v2;return n.set(la(e,r.x,s.x,o.x),la(e,r.y,s.y,o.y),la(e,r.z,s.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},La=class extends Dn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new le){let n=t,r=this.points,s=(r.length-1)*e,o=Math.floor(s),a=s-o,l=r[o===0?o:o-1],c=r[o],f=r[o>r.length-2?r.length-1:o+1],u=r[o>r.length-3?r.length-1:o+2];return n.set(Ex(a,l.x,c.x,f.x,u.x),Ex(a,l.y,c.y,f.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(r.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let r=this.points[t];e.points.push(r.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(new le().fromArray(r))}return this}},Cx=Object.freeze({__proto__:null,ArcCurve:Vc,CatmullRomCurve3:Gc,CubicBezierCurve:Ra,CubicBezierCurve3:Wc,EllipseCurve:uo,LineCurve:Pa,LineCurve3:qc,QuadraticBezierCurve:Ia,QuadraticBezierCurve3:Xc,SplineCurve:La}),$c=class extends Dn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Cx[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),s=0;for(;s<r.length;){if(r[s]>=n){let o=r[s]-n,a=this.curves[s],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,s=this.curves;r<s.length;r++){let o=s[r],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let f=l[c];n&&n.equals(f)||(t.push(f),n=f)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let r=e.curves[t];this.curves.push(r.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let r=this.curves[t];e.curves.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let r=e.curves[t];this.curves.push(new Cx[r.type]().fromJSON(r))}return this}},Da=class extends $c{constructor(e){super(),this.type="Path",this.currentPoint=new le,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Pa(this.currentPoint.clone(),new le(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let s=new Ia(this.currentPoint.clone(),new le(e,t),new le(n,r));return this.curves.push(s),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,s,o){let a=new Ra(this.currentPoint.clone(),new le(e,t),new le(n,r),new le(s,o));return this.curves.push(a),this.currentPoint.set(s,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new La(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,s,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,n,r,s,o),this}absarc(e,t,n,r,s,o){return this.absellipse(e,t,n,n,r,s,o),this}ellipse(e,t,n,r,s,o,a,l){let c=this.currentPoint.x,f=this.currentPoint.y;return this.absellipse(e+c,t+f,n,r,s,o,a,l),this}absellipse(e,t,n,r,s,o,a,l){let c=new uo(e,t,n,r,s,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let f=c.getPoint(1);return this.currentPoint.copy(f),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},fo=class extends Da{constructor(e){super(e),this.uuid=Gn(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let r=e.holes[t];this.holes.push(r.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let r=this.holes[t];e.holes.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let r=e.holes[t];this.holes.push(new Da().fromJSON(r))}return this}};function x1(i,e,t=2){let n=e&&e.length,r=n?e[0]*t:i.length,s=P0(i,0,r,t,!0),o=[];if(!s||s.next===s.prev)return o;let a,l,c;if(n&&(s=S1(i,e,s,t)),i.length>80*t){a=1/0,l=1/0;let f=-1/0,u=-1/0;for(let d=t;d<r;d+=t){let h=i[d],m=i[d+1];h<a&&(a=h),m<l&&(l=m),h>f&&(f=h),m>u&&(u=m)}c=Math.max(f-a,u-l),c=c!==0?32767/c:0}return Ua(s,o,t,a,l,c,0),o}function P0(i,e,t,n,r){let s;if(r===D1(i,e,t,n)>0)for(let o=e;o<t;o+=n)s=Rx(o/n|0,i[o],i[o+1],s);else for(let o=t-n;o>=e;o-=n)s=Rx(o/n|0,i[o],i[o+1],s);return s&&ho(s,s.next)&&(Fa(s),s=s.next),s}function Yr(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(ho(t,t.next)||Et(t.prev,t,t.next)===0)){if(Fa(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Ua(i,e,t,n,r,s,o){if(!i)return;!o&&s&&E1(i,n,r,s);let a=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(s?y1(i,n,r,s):_1(i)){e.push(l.i,i.i,c.i),Fa(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=v1(Yr(i),e),Ua(i,e,t,n,r,s,2)):o===2&&M1(i,e,t,n,r,s):Ua(Yr(i),e,t,n,r,s,1);break}}}function _1(i){let e=i.prev,t=i,n=i.next;if(Et(e,t,n)>=0)return!1;let r=e.x,s=t.x,o=n.x,a=e.y,l=t.y,c=n.y,f=Math.min(r,s,o),u=Math.min(a,l,c),d=Math.max(r,s,o),h=Math.max(a,l,c),m=n.next;for(;m!==e;){if(m.x>=f&&m.x<=d&&m.y>=u&&m.y<=h&&sa(r,a,s,l,o,c,m.x,m.y)&&Et(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function y1(i,e,t,n){let r=i.prev,s=i,o=i.next;if(Et(r,s,o)>=0)return!1;let a=r.x,l=s.x,c=o.x,f=r.y,u=s.y,d=o.y,h=Math.min(a,l,c),m=Math.min(f,u,d),x=Math.max(a,l,c),g=Math.max(f,u,d),p=Xh(h,m,e,t,n),M=Xh(x,g,e,t,n),y=i.prevZ,_=i.nextZ;for(;y&&y.z>=p&&_&&_.z<=M;){if(y.x>=h&&y.x<=x&&y.y>=m&&y.y<=g&&y!==r&&y!==o&&sa(a,f,l,u,c,d,y.x,y.y)&&Et(y.prev,y,y.next)>=0||(y=y.prevZ,_.x>=h&&_.x<=x&&_.y>=m&&_.y<=g&&_!==r&&_!==o&&sa(a,f,l,u,c,d,_.x,_.y)&&Et(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;y&&y.z>=p;){if(y.x>=h&&y.x<=x&&y.y>=m&&y.y<=g&&y!==r&&y!==o&&sa(a,f,l,u,c,d,y.x,y.y)&&Et(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;_&&_.z<=M;){if(_.x>=h&&_.x<=x&&_.y>=m&&_.y<=g&&_!==r&&_!==o&&sa(a,f,l,u,c,d,_.x,_.y)&&Et(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function v1(i,e){let t=i;do{let n=t.prev,r=t.next.next;!ho(n,r)&&L0(n,t,t.next,r)&&Na(n,r)&&Na(r,n)&&(e.push(n.i,t.i,r.i),Fa(t),Fa(t.next),t=i=r),t=t.next}while(t!==i);return Yr(t)}function M1(i,e,t,n,r,s){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&P1(o,a)){let l=D0(o,a);o=Yr(o,o.next),l=Yr(l,l.next),Ua(o,e,t,n,r,s,0),Ua(l,e,t,n,r,s,0);return}a=a.next}o=o.next}while(o!==i)}function S1(i,e,t,n){let r=[];for(let s=0,o=e.length;s<o;s++){let a=e[s]*n,l=s<o-1?e[s+1]*n:i.length,c=P0(i,a,l,n,!1);c===c.next&&(c.steiner=!0),r.push(R1(c))}r.sort(b1);for(let s=0;s<r.length;s++)t=w1(r[s],t);return t}function b1(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),r=(e.next.y-e.y)/(e.next.x-e.x);t=n-r}return t}function w1(i,e){let t=T1(i,e);if(!t)return e;let n=D0(t,i);return Yr(n,n.next),Yr(t,t.next)}function T1(i,e){let t=e,n=i.x,r=i.y,s=-1/0,o;if(ho(i,t))return t;do{if(ho(i,t.next))return t.next;if(r<=t.y&&r>=t.next.y&&t.next.y!==t.y){let u=t.x+(r-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>s&&(s=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,l=o.x,c=o.y,f=1/0;t=o;do{if(n>=t.x&&t.x>=l&&n!==t.x&&I0(r<c?n:s,r,l,c,r<c?s:n,r,t.x,t.y)){let u=Math.abs(r-t.y)/(n-t.x);Na(t,i)&&(u<f||u===f&&(t.x>o.x||t.x===o.x&&A1(o,t)))&&(o=t,f=u)}t=t.next}while(t!==a);return o}function A1(i,e){return Et(i.prev,i,e.prev)<0&&Et(e.next,i,i.next)<0}function E1(i,e,t,n){let r=i;do r.z===0&&(r.z=Xh(r.x,r.y,e,t,n)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==i);r.prevZ.nextZ=null,r.prevZ=null,C1(r)}function C1(i){let e,t=1;do{let n=i,r;i=null;let s=null;for(e=0;n;){e++;let o=n,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(r=n,n=n.nextZ,a--):(r=o,o=o.nextZ,l--),s?s.nextZ=r:i=r,r.prevZ=s,s=r;n=o}s.nextZ=null,t*=2}while(e>1);return i}function Xh(i,e,t,n,r){return i=(i-t)*r|0,e=(e-n)*r|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function R1(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function I0(i,e,t,n,r,s,o,a){return(r-o)*(e-a)>=(i-o)*(s-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(s-a)>=(r-o)*(n-a)}function sa(i,e,t,n,r,s,o,a){return!(i===o&&e===a)&&I0(i,e,t,n,r,s,o,a)}function P1(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!I1(i,e)&&(Na(i,e)&&Na(e,i)&&L1(i,e)&&(Et(i.prev,i,e.prev)||Et(i,e.prev,e))||ho(i,e)&&Et(i.prev,i,i.next)>0&&Et(e.prev,e,e.next)>0)}function Et(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function ho(i,e){return i.x===e.x&&i.y===e.y}function L0(i,e,t,n){let r=Rc(Et(i,e,t)),s=Rc(Et(i,e,n)),o=Rc(Et(t,n,i)),a=Rc(Et(t,n,e));return!!(r!==s&&o!==a||r===0&&Cc(i,t,e)||s===0&&Cc(i,n,e)||o===0&&Cc(t,i,n)||a===0&&Cc(t,e,n))}function Cc(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Rc(i){return i>0?1:i<0?-1:0}function I1(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&L0(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Na(i,e){return Et(i.prev,i,i.next)<0?Et(i,e,i.next)>=0&&Et(i,i.prev,e)>=0:Et(i,e,i.prev)<0||Et(i,i.next,e)<0}function L1(i,e){let t=i,n=!1,r=(i.x+e.x)/2,s=(i.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&r<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function D0(i,e){let t=$h(i.i,i.x,i.y),n=$h(e.i,e.x,e.y),r=i.next,s=e.prev;return i.next=e,e.prev=i,t.next=r,r.prev=t,n.next=t,t.prev=n,s.next=n,n.prev=s,n}function Rx(i,e,t,n){let r=$h(i,e,t);return n?(r.next=n.next,r.prev=n,n.next.prev=r,n.next=r):(r.prev=r,r.next=r),r}function Fa(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function $h(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function D1(i,e,t,n){let r=0;for(let s=e,o=t-n;s<t;s+=n)r+=(i[o]-i[s])*(i[s+1]+i[o+1]),o=s;return r}var Yh=class{static triangulate(e,t,n=2){return x1(e,t,n)}},js=class i{static area(e){let t=e.length,n=0;for(let r=t-1,s=0;s<t;r=s++)n+=e[r].x*e[s].y-e[s].x*e[r].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],r=[],s=[];Px(e),Ix(n,e);let o=e.length;t.forEach(Px);for(let l=0;l<t.length;l++)r.push(o),o+=t[l].length,Ix(n,t[l]);let a=Yh.triangulate(n,r);for(let l=0;l<a.length;l+=3)s.push(a.slice(l,l+3));return s}};function Px(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function Ix(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var _r=class i extends Ft{constructor(e=1,t=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let s=e/2,o=t/2,a=Math.floor(n),l=Math.floor(r),c=a+1,f=l+1,u=e/a,d=t/l,h=[],m=[],x=[],g=[];for(let p=0;p<f;p++){let M=p*d-o;for(let y=0;y<c;y++){let _=y*u-s;m.push(_,-M,0),x.push(0,0,1),g.push(y/a),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let M=0;M<a;M++){let y=M+c*p,_=M+c*(p+1),A=M+1+c*(p+1),T=M+1+c*p;h.push(y,_,T),h.push(_,A,T)}this.setIndex(h),this.setAttribute("position",new nt(m,3)),this.setAttribute("normal",new nt(x,3)),this.setAttribute("uv",new nt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Ba=class i extends Ft{constructor(e=.5,t=1,n=32,r=1,s=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:s,thetaLength:o},n=Math.max(3,n),r=Math.max(1,r);let a=[],l=[],c=[],f=[],u=e,d=(t-e)/r,h=new R,m=new le;for(let x=0;x<=r;x++){for(let g=0;g<=n;g++){let p=s+g/n*o;h.x=u*Math.cos(p),h.y=u*Math.sin(p),l.push(h.x,h.y,h.z),c.push(0,0,1),m.x=(h.x/t+1)/2,m.y=(h.y/t+1)/2,f.push(m.x,m.y)}u+=d}for(let x=0;x<r;x++){let g=x*(n+1);for(let p=0;p<n;p++){let M=p+g,y=M,_=M+n+1,A=M+n+2,T=M+1;a.push(y,_,T),a.push(_,A,T)}}this.setIndex(a),this.setAttribute("position",new nt(l,3)),this.setAttribute("normal",new nt(c,3)),this.setAttribute("uv",new nt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Oa=class i extends Ft{constructor(e=new fo([new le(0,.5),new le(-.5,-.5),new le(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],r=[],s=[],o=[],a=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let f=0;f<e.length;f++)c(e[f]),this.addGroup(a,l,f),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new nt(r,3)),this.setAttribute("normal",new nt(s,3)),this.setAttribute("uv",new nt(o,2));function c(f){let u=r.length/3,d=f.extractPoints(t),h=d.shape,m=d.holes;js.isClockWise(h)===!1&&(h=h.reverse());for(let g=0,p=m.length;g<p;g++){let M=m[g];js.isClockWise(M)===!0&&(m[g]=M.reverse())}let x=js.triangulateShape(h,m);for(let g=0,p=m.length;g<p;g++){let M=m[g];h=h.concat(M)}for(let g=0,p=h.length;g<p;g++){let M=h[g];r.push(M.x,M.y,0),s.push(0,0,1),o.push(M.x,M.y)}for(let g=0,p=x.length;g<p;g++){let M=x[g],y=M[0]+u,_=M[1]+u,A=M[2]+u;n.push(y,_,A),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return U1(t,e)}static fromJSON(e,t){let n=[];for(let r=0,s=e.shapes.length;r<s;r++){let o=t[e.shapes[r]];n.push(o)}return new i(n,e.curveSegments)}};function U1(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){let r=i[t];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e}var Xi=class i extends Ft{constructor(e=1,t=32,n=16,r=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:s,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,f=[],u=new R,d=new R,h=[],m=[],x=[],g=[];for(let p=0;p<=n;p++){let M=[],y=p/n,_=0;p===0&&o===0?_=.5/t:p===n&&l===Math.PI&&(_=-.5/t);for(let A=0;A<=t;A++){let T=A/t;u.x=-e*Math.cos(r+T*s)*Math.sin(o+y*a),u.y=e*Math.cos(o+y*a),u.z=e*Math.sin(r+T*s)*Math.sin(o+y*a),m.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),g.push(T+_,1-y),M.push(c++)}f.push(M)}for(let p=0;p<n;p++)for(let M=0;M<t;M++){let y=f[p][M+1],_=f[p][M],A=f[p+1][M],T=f[p+1][M+1];(p!==0||o>0)&&h.push(y,_,T),(p!==n-1||l<Math.PI)&&h.push(_,A,T)}this.setIndex(h),this.setAttribute("position",new nt(m,3)),this.setAttribute("normal",new nt(x,3)),this.setAttribute("uv",new nt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var ka=class i extends Ft{constructor(e=1,t=.4,n=12,r=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:s},n=Math.floor(n),r=Math.floor(r);let o=[],a=[],l=[],c=[],f=new R,u=new R,d=new R;for(let h=0;h<=n;h++)for(let m=0;m<=r;m++){let x=m/r*s,g=h/n*Math.PI*2;u.x=(e+t*Math.cos(g))*Math.cos(x),u.y=(e+t*Math.cos(g))*Math.sin(x),u.z=t*Math.sin(g),a.push(u.x,u.y,u.z),f.x=e*Math.cos(x),f.y=e*Math.sin(x),d.subVectors(u,f).normalize(),l.push(d.x,d.y,d.z),c.push(m/r),c.push(h/n)}for(let h=1;h<=n;h++)for(let m=1;m<=r;m++){let x=(r+1)*h+m-1,g=(r+1)*(h-1)+m-1,p=(r+1)*(h-1)+m,M=(r+1)*h+m;o.push(x,g,M),o.push(g,p,M)}this.setIndex(o),this.setAttribute("position",new nt(a,3)),this.setAttribute("normal",new nt(l,3)),this.setAttribute("uv",new nt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var xn=class extends un{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new be(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new be(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zu,this.normalScale=new le(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},bn=class extends xn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new le(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return $e(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new be(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new be(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new be(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var za=class extends un{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new be(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new be(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zu,this.normalScale=new le(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.combine=fu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Yc=class extends un{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=m0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Kc=class extends un{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Pc(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function N1(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function F1(i){function e(r,s){return i[r]-i[s]}let t=i.length,n=new Array(t);for(let r=0;r!==t;++r)n[r]=r;return n.sort(e),n}function Lx(i,e,t){let n=i.length,r=new i.constructor(n);for(let s=0,o=0;o!==n;++s){let a=t[s]*e;for(let l=0;l!==e;++l)r[o++]=i[a+l]}return r}function U0(i,e,t,n){let r=1,s=i[0];for(;s!==void 0&&s[n]===void 0;)s=i[r++];if(s===void 0)return;let o=s[n];if(o!==void 0)if(Array.isArray(o))do o=s[n],o!==void 0&&(e.push(s.time),t.push(...o)),s=i[r++];while(s!==void 0);else if(o.toArray!==void 0)do o=s[n],o!==void 0&&(e.push(s.time),o.toArray(t,t.length)),s=i[r++];while(s!==void 0);else do o=s[n],o!==void 0&&(e.push(s.time),t.push(o)),s=i[r++];while(s!==void 0)}var $i=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],s=t[n-1];n:{e:{let o;t:{i:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=r,r=t[++n],e<r)break e}o=t.length;break t}if(!(e>=s)){let a=t[1];e<a&&(n=2,s=a);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(r=s,s=t[--n-1],e>=s)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(r=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,r)}return this.interpolate_(n,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,s=e*r;for(let o=0;o!==r;++o)t[o]=n[s+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Zc=class extends $i{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Hh,endingEnd:Hh}}intervalChanged_(e,t,n){let r=this.parameterPositions,s=e-2,o=e+1,a=r[s],l=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case Vh:s=e,a=2*t-n;break;case Gh:s=r.length-2,a=t+r[s]-r[s+1];break;default:s=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Vh:o=e,l=2*n-t;break;case Gh:o=1,l=n+r[1]-r[0];break;default:o=e-1,l=t}let c=(n-t)*.5,f=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=s*f,this._offsetNext=o*f}interpolate_(e,t,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,f=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,h=this._weightNext,m=(n-t)/(r-t),x=m*m,g=x*m,p=-d*g+2*d*x-d*m,M=(1+d)*g+(-1.5-2*d)*x+(-.5+d)*m+1,y=(-1-h)*g+(1.5+h)*x+.5*m,_=h*g-h*x;for(let A=0;A!==a;++A)s[A]=p*o[f+A]+M*o[c+A]+y*o[l+A]+_*o[u+A];return s}},jc=class extends $i{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,f=(n-t)/(r-t),u=1-f;for(let d=0;d!==a;++d)s[d]=o[c+d]*u+o[l+d]*f;return s}},Jc=class extends $i{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},wn=class{constructor(e,t,n,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Pc(t,this.TimeBufferType),this.values=Pc(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Pc(e.times,Array),values:Pc(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(n.interpolation=r)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Jc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new jc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Zc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Vr:t=this.InterpolantFactoryMethodDiscrete;break;case Gr:t=this.InterpolantFactoryMethodLinear;break;case Ic:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vr;case this.InterpolantFactoryMethodLinear:return Gr;case this.InterpolantFactoryMethodSmooth:return Ic}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,s=0,o=r-1;for(;s!==r&&n[s]<e;)++s;for(;o!==-1&&n[o]>t;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,r=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==s;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(r!==void 0&&N1(r))for(let a=0,l=r.length;a!==l;++a){let c=r[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Ic,s=e.length-1,o=1;for(let a=1;a<s;++a){let l=!1,c=e[a],f=e[a+1];if(c!==f&&(a!==1||c!==e[0]))if(r)l=!0;else{let u=a*n,d=u-n,h=u+n;for(let m=0;m!==n;++m){let x=t[u+m];if(x!==t[d+m]||x!==t[h+m]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,d=o*n;for(let h=0;h!==n;++h)t[d+h]=t[u+h]}++o}}if(s>0){e[o]=e[s];for(let a=s*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};wn.prototype.ValueTypeName="";wn.prototype.TimeBufferType=Float32Array;wn.prototype.ValueBufferType=Float32Array;wn.prototype.DefaultInterpolation=Gr;var Yi=class extends wn{constructor(e,t,n){super(e,t,n)}};Yi.prototype.ValueTypeName="bool";Yi.prototype.ValueBufferType=Array;Yi.prototype.DefaultInterpolation=Vr;Yi.prototype.InterpolantFactoryMethodLinear=void 0;Yi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ha=class extends wn{constructor(e,t,n,r){super(e,t,n,r)}};Ha.prototype.ValueTypeName="color";var xi=class extends wn{constructor(e,t,n,r){super(e,t,n,r)}};xi.prototype.ValueTypeName="number";var Qc=class extends $i{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(r-t),c=e*a;for(let f=c+a;c!==f;c+=4)vn.slerpFlat(s,0,o,c-a,o,c,l);return s}},_i=class extends wn{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Qc(this.times,this.values,this.getValueSize(),e)}};_i.prototype.ValueTypeName="quaternion";_i.prototype.InterpolantFactoryMethodSmooth=void 0;var Ki=class extends wn{constructor(e,t,n){super(e,t,n)}};Ki.prototype.ValueTypeName="string";Ki.prototype.ValueBufferType=Array;Ki.prototype.DefaultInterpolation=Vr;Ki.prototype.InterpolantFactoryMethodLinear=void 0;Ki.prototype.InterpolantFactoryMethodSmooth=void 0;var yi=class extends wn{constructor(e,t,n,r){super(e,t,n,r)}};yi.prototype.ValueTypeName="vector";var Va=class{constructor(e="",t=-1,n=[],r=p0){this.name=e,this.tracks=n,this.duration=t,this.blendMode=r,this.uuid=Gn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,r=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(O1(n[o]).scale(r));let s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s.userData=JSON.parse(e.userData||"{}"),s}static toJSON(e){let t=[],n=e.tracks,r={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let s=0,o=n.length;s!==o;++s)t.push(wn.toJSON(n[s]));return r}static CreateFromMorphTargetSequence(e,t,n,r){let s=t.length,o=[];for(let a=0;a<s;a++){let l=[],c=[];l.push((a+s-1)%s,a,(a+1)%s),c.push(0,1,0);let f=F1(l);l=Lx(l,1,f),c=Lx(c,1,f),!r&&l[0]===0&&(l.push(s),c.push(c[0])),o.push(new xi(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let r=e;n=r.geometry&&r.geometry.animations||r.animations}for(let r=0;r<n.length;r++)if(n[r].name===t)return n[r];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let r={},s=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],f=c.name.match(s);if(f&&f.length>1){let u=f[1],d=r[u];d||(r[u]=d=[]),d.push(c)}}let o=[];for(let a in r)o.push(this.CreateFromMorphTargetSequence(a,r[a],t,n));return o}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,d,h,m,x){if(h.length!==0){let g=[],p=[];U0(h,g,p,m),g.length!==0&&x.push(new u(d,g,p))}},r=[],s=e.name||"default",o=e.fps||30,a=e.blendMode,l=e.length||-1,c=e.hierarchy||[];for(let u=0;u<c.length;u++){let d=c[u].keys;if(!(!d||d.length===0))if(d[0].morphTargets){let h={},m;for(m=0;m<d.length;m++)if(d[m].morphTargets)for(let x=0;x<d[m].morphTargets.length;x++)h[d[m].morphTargets[x]]=-1;for(let x in h){let g=[],p=[];for(let M=0;M!==d[m].morphTargets.length;++M){let y=d[m];g.push(y.time),p.push(y.morphTarget===x?1:0)}r.push(new xi(".morphTargetInfluence["+x+"]",g,p))}l=h.length*o}else{let h=".bones["+t[u].name+"]";n(yi,h+".position",d,"pos",r),n(_i,h+".quaternion",d,"rot",r),n(yi,h+".scale",d,"scl",r)}}return r.length===0?null:new this(s,l,r,a)}resetDuration(){let e=this.tracks,t=0;for(let n=0,r=e.length;n!==r;++n){let s=this.tracks[n];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function B1(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return xi;case"vector":case"vector2":case"vector3":case"vector4":return yi;case"color":return Ha;case"quaternion":return _i;case"bool":case"boolean":return Yi;case"string":return Ki}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function O1(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=B1(i.type);if(i.times===void 0){let t=[],n=[];U0(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var pi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},eu=class{constructor(e,t,n){let r=this,s=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(f){a++,s===!1&&r.onStart!==void 0&&r.onStart(f,o,a),s=!0},this.itemEnd=function(f){o++,r.onProgress!==void 0&&r.onProgress(f,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(f){r.onError!==void 0&&r.onError(f)},this.resolveURL=function(f){return l?l(f):f},this.setURLModifier=function(f){return l=f,this},this.addHandler=function(f,u){return c.push(f,u),this},this.removeHandler=function(f){let u=c.indexOf(f);return u!==-1&&c.splice(u,2),this},this.getHandler=function(f){for(let u=0,d=c.length;u<d;u+=2){let h=c[u],m=c[u+1];if(h.global&&(h.lastIndex=0),h.test(f))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},ju=new eu,vi=class{constructor(e){this.manager=e!==void 0?e:ju,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,s){n.load(e,r,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};vi.DEFAULT_MATERIAL_NAME="__DEFAULT";var Vi={},Kh=class extends Error{constructor(e,t){super(e),this.response=t}},po=class extends vi{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,r){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=pi.get(`file:${e}`);if(s!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0),s;if(Vi[e]!==void 0){Vi[e].push({onLoad:t,onProgress:n,onError:r});return}Vi[e]=[],Vi[e].push({onLoad:t,onProgress:n,onError:r});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let f=Vi[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),h=d?parseInt(d):0,m=h!==0,x=0,g=new ReadableStream({start(p){M();function M(){u.read().then(({done:y,value:_})=>{if(y)p.close();else{x+=_.byteLength;let A=new ProgressEvent("progress",{lengthComputable:m,loaded:x,total:h});for(let T=0,E=f.length;T<E;T++){let P=f[T];P.onProgress&&P.onProgress(A)}p.enqueue(_),M()}},y=>{p.error(y)})}}});return new Response(g)}else throw new Kh(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(f=>new DOMParser().parseFromString(f,a));case"json":return c.json();default:if(a==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),d=u&&u[1]?u[1].toLowerCase():void 0,h=new TextDecoder(d);return c.arrayBuffer().then(m=>h.decode(m))}}}).then(c=>{pi.add(`file:${e}`,c);let f=Vi[e];delete Vi[e];for(let u=0,d=f.length;u<d;u++){let h=f[u];h.onLoad&&h.onLoad(c)}}).catch(c=>{let f=Vi[e];if(f===void 0)throw this.manager.itemError(e),c;delete Vi[e];for(let u=0,d=f.length;u<d;u++){let h=f[u];h.onError&&h.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Ks=new WeakMap,tu=class extends vi{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,o=pi.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)s.manager.itemStart(e),setTimeout(function(){t&&t(o),s.manager.itemEnd(e)},0);else{let u=Ks.get(o);u===void 0&&(u=[],Ks.set(o,u)),u.push({onLoad:t,onError:r})}return o}let a=eo("img");function l(){f(),t&&t(this);let u=Ks.get(this)||[];for(let d=0;d<u.length;d++){let h=u[d];h.onLoad&&h.onLoad(this)}Ks.delete(this),s.manager.itemEnd(e)}function c(u){f(),r&&r(u),pi.remove(`image:${e}`);let d=Ks.get(this)||[];for(let h=0;h<d.length;h++){let m=d[h];m.onError&&m.onError(u)}Ks.delete(this),s.manager.itemError(e),s.manager.itemEnd(e)}function f(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),pi.add(`image:${e}`,a),s.manager.itemStart(e),a.src=e,a}};var Ga=class extends vi{constructor(e){super(e)}load(e,t,n,r){let s=new Vt,o=new tu(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){s.image=a,s.needsUpdate=!0,t!==void 0&&t(s)},n,r),s}},Kr=class extends ut{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new be(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Wa=class extends Kr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ut.DEFAULT_UP),this.updateMatrix(),this.groundColor=new be(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Bh=new Ie,Dx=new R,Ux=new R,qa=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new le(512,512),this.mapType=ai,this.map=null,this.mapPass=null,this.matrix=new Ie,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ao,this._frameExtents=new le(1,1),this._viewportCount=1,this._viewports=[new et(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Dx.setFromMatrixPosition(e.matrixWorld),t.position.copy(Dx),Ux.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ux),t.updateMatrixWorld(),Bh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Bh,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Bh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Zh=class extends qa{constructor(){super(new Ut(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Wr*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,s=e.distance||t.far;(n!==t.fov||r!==t.aspect||s!==t.far)&&(t.fov=n,t.aspect=r,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Xa=class extends Kr{constructor(e,t,n=0,r=Math.PI/3,s=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(ut.DEFAULT_UP),this.updateMatrix(),this.target=new ut,this.distance=n,this.angle=r,this.penumbra=s,this.decay=o,this.map=null,this.shadow=new Zh}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Nx=new Ie,ra=new R,Oh=new R,jh=class extends qa{constructor(){super(new Ut(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new le(4,2),this._viewportCount=6,this._viewports=[new et(2,1,1,1),new et(0,1,1,1),new et(3,1,1,1),new et(1,1,1,1),new et(3,0,1,1),new et(1,0,1,1)],this._cubeDirections=[new R(1,0,0),new R(-1,0,0),new R(0,0,1),new R(0,0,-1),new R(0,1,0),new R(0,-1,0)],this._cubeUps=[new R(0,1,0),new R(0,1,0),new R(0,1,0),new R(0,1,0),new R(0,0,1),new R(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,r=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),ra.setFromMatrixPosition(e.matrixWorld),n.position.copy(ra),Oh.copy(n.position),Oh.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Oh),n.updateMatrixWorld(),r.makeTranslation(-ra.x,-ra.y,-ra.z),Nx.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Nx,n.coordinateSystem,n.reversedDepth)}},Zr=class extends Kr{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=r,this.shadow=new jh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Mi=class extends ma{constructor(e=-1,t=1,n=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=n-e,o=n+e,a=r+t,l=r-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,o=s+c*this.view.width,a-=f*this.view.offsetY,l=a-f*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Jh=class extends qa{constructor(){super(new Mi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},yr=class extends Kr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ut.DEFAULT_UP),this.updateMatrix(),this.target=new ut,this.shadow=new Jh}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Zi=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var kh=new WeakMap,$a=class extends vi{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,r){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,o=pi.get(`image-bitmap:${e}`);if(o!==void 0){if(s.manager.itemStart(e),o.then){o.then(c=>{if(kh.has(o)===!0)r&&r(kh.get(o)),s.manager.itemError(e),s.manager.itemEnd(e);else return t&&t(c),s.manager.itemEnd(e),c});return}return setTimeout(function(){t&&t(o),s.manager.itemEnd(e)},0),o}let a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(c){return pi.add(`image-bitmap:${e}`,c),t&&t(c),s.manager.itemEnd(e),c}).catch(function(c){r&&r(c),kh.set(l,c),pi.remove(`image-bitmap:${e}`),s.manager.itemError(e),s.manager.itemEnd(e)});pi.add(`image-bitmap:${e}`,l),s.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var nu=class extends Ut{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var vp="\\[\\]\\.:\\/",k1=new RegExp("["+vp+"]","g"),Mp="[^"+vp+"]",z1="[^"+vp.replace("\\.","")+"]",H1=/((?:WC+[\/:])*)/.source.replace("WC",Mp),V1=/(WCOD+)?/.source.replace("WCOD",z1),G1=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Mp),W1=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Mp),q1=new RegExp("^"+H1+V1+G1+W1+"$"),X1=["material","materials","bones","map"],Qh=class{constructor(e,t,n){let r=n||ht.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=n.length;r!==s;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ht=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(k1,"")}static parseTrackName(e){let t=q1.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=n.nodeName.substring(r+1);X1.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,r=t.propertyName,s=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let f=0;f<e.length;f++)if(e[f].name===c){c=f;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[r];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+r+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ht.Composite=Qh;ht.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ht.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ht.prototype.GetterByBindingType=[ht.prototype._getValue_direct,ht.prototype._getValue_array,ht.prototype._getValue_arrayElement,ht.prototype._getValue_toArray];ht.prototype.SetterByBindingTypeAndVersioning=[[ht.prototype._setValue_direct,ht.prototype._setValue_direct_setNeedsUpdate,ht.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_array,ht.prototype._setValue_array_setNeedsUpdate,ht.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_arrayElement,ht.prototype._setValue_arrayElement_setNeedsUpdate,ht.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_fromArray,ht.prototype._setValue_fromArray_setNeedsUpdate,ht.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var jR=new Float32Array(1);var Fx=new Ie,Ya=class{constructor(e,t,n=0,r=1/0){this.ray=new mr(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new io,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Fx.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Fx),this}intersectObject(e,t=!0,n=[]){return ep(e,this,n,t),n.sort(Bx),n}intersectObjects(e,t=!0,n=[]){for(let r=0,s=e.length;r<s;r++)ep(e[r],this,n,t);return n.sort(Bx),n}};function Bx(i,e){return i.distance-e.distance}function ep(i,e,t,n){let r=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(r=!1),r===!0&&n===!0){let s=i.children;for(let o=0,a=s.length;o<a;o++)ep(s[o],e,t,!0)}}function Sp(i,e,t,n){let r=$1(n);switch(t){case up:return i*e;case _u:return i*e/r.components*r.byteLength;case yu:return i*e/r.components*r.byteLength;case dp:return i*e*2/r.components*r.byteLength;case vu:return i*e*2/r.components*r.byteLength;case fp:return i*e*3/r.components*r.byteLength;case Un:return i*e*4/r.components*r.byteLength;case Mu:return i*e*4/r.components*r.byteLength;case ja:case Ja:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Qa:case el:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case bu:case Tu:return Math.max(i,16)*Math.max(e,8)/4;case Su:case wu:return Math.max(i,8)*Math.max(e,8)/2;case Au:case Eu:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Cu:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ru:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Pu:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Iu:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Lu:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Du:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Uu:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Nu:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Fu:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Bu:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ou:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ku:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case zu:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Hu:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Vu:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Gu:case Wu:case qu:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Xu:case $u:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Yu:case Ku:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function $1(i){switch(i){case ai:case op:return{byteLength:1,components:1};case go:case ap:case xo:return{byteLength:2,components:1};case gu:case xu:return{byteLength:2,components:4};case bi:case mu:case qn:return{byteLength:4,components:1};case lp:case cp:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function r_(){let i=null,e=!1,t=null,n=null;function r(s,o){t(s,o),n=i.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(r),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){i=s}}}function K1(i){let e=new WeakMap;function t(a,l){let c=a.array,f=a.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,f),a.onUploadCallback();let h;if(c instanceof Float32Array)h=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)h=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?h=i.HALF_FLOAT:h=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)h=i.SHORT;else if(c instanceof Uint32Array)h=i.UNSIGNED_INT;else if(c instanceof Int32Array)h=i.INT;else if(c instanceof Int8Array)h=i.BYTE;else if(c instanceof Uint8Array)h=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)h=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:h,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let f=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,f);else{u.sort((h,m)=>h.start-m.start);let d=0;for(let h=1;h<u.length;h++){let m=u[d],x=u[h];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++d,u[d]=x)}u.length=d+1;for(let h=0,m=u.length;h<m;h++){let x=u[h];i.bufferSubData(c,x.start*f.BYTES_PER_ELEMENT,f,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let f=e.get(a);(!f||f.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:r,remove:s,update:o}}var Z1=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,j1=`#ifdef USE_ALPHAHASH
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
#endif`,J1=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Q1=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,eM=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,tM=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,nM=`#ifdef USE_AOMAP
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
#endif`,iM=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,rM=`#ifdef USE_BATCHING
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
#endif`,sM=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,oM=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,aM=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,lM=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,cM=`#ifdef USE_IRIDESCENCE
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
#endif`,uM=`#ifdef USE_BUMPMAP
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
#endif`,fM=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,dM=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hM=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,pM=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,mM=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,gM=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,xM=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,_M=`#if defined( USE_COLOR_ALPHA )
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
#endif`,yM=`#define PI 3.141592653589793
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
} // validated`,vM=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,MM=`vec3 transformedNormal = objectNormal;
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
#endif`,SM=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,bM=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,wM=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,TM=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,AM="gl_FragColor = linearToOutputTexel( gl_FragColor );",EM=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,CM=`#ifdef USE_ENVMAP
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
#endif`,RM=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif

#endif`,PM=`#ifdef USE_ENVMAP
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
#endif`,IM=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,LM=`#ifdef USE_ENVMAP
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
#endif`,DM=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,UM=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,NM=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,FM=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,BM=`#ifdef USE_GRADIENTMAP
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
}`,OM=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,kM=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,zM=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,HM=`uniform bool receiveShadow;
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
#endif`,VM=`#ifdef USE_ENVMAP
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
#endif`,GM=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,WM=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,qM=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,XM=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,$M=`PhysicalMaterial material;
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
#endif`,YM=`struct PhysicalMaterial {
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
}`,KM=`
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
#endif`,ZM=`#if defined( RE_IndirectDiffuse )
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
#endif`,jM=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,JM=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,QM=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,eS=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,tS=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,nS=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,iS=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,rS=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,sS=`#if defined( USE_POINTS_UV )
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
#endif`,oS=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,aS=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,lS=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,cS=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,uS=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fS=`#ifdef USE_MORPHTARGETS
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
#endif`,dS=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hS=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,pS=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,mS=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gS=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,xS=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,_S=`#ifdef USE_NORMALMAP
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
#endif`,yS=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,vS=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,MS=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,SS=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,bS=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,wS=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,TS=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,AS=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ES=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,CS=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,RS=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,PS=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,IS=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,LS=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,DS=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,US=`float getShadowMask() {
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
}`,NS=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,FS=`#ifdef USE_SKINNING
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
#endif`,BS=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,OS=`#ifdef USE_SKINNING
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
#endif`,kS=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,zS=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,HS=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,VS=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,GS=`#ifdef USE_TRANSMISSION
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
#endif`,WS=`#ifdef USE_TRANSMISSION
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
#endif`,qS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,XS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$S=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,YS=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,KS=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ZS=`uniform sampler2D t2D;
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
}`,jS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,JS=`#ifdef ENVMAP_TYPE_CUBE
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
}`,QS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,eb=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tb=`#include <common>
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
}`,nb=`#if DEPTH_PACKING == 3200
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
}`,ib=`#define DISTANCE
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
}`,rb=`#define DISTANCE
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
}`,sb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ob=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ab=`uniform float scale;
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
}`,lb=`uniform vec3 diffuse;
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
}`,cb=`#include <common>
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
}`,ub=`uniform vec3 diffuse;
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
}`,fb=`#define LAMBERT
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
}`,db=`#define LAMBERT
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
}`,hb=`#define MATCAP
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
}`,pb=`#define MATCAP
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
}`,mb=`#define NORMAL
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
}`,gb=`#define NORMAL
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
}`,xb=`#define PHONG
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
}`,_b=`#define PHONG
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
}`,yb=`#define STANDARD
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
}`,vb=`#define STANDARD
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
}`,Mb=`#define TOON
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
}`,Sb=`#define TOON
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
}`,bb=`uniform float size;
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
}`,wb=`uniform vec3 diffuse;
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
}`,Tb=`#include <common>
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
}`,Ab=`uniform vec3 color;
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
}`,Eb=`uniform float rotation;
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
}`,Cb=`uniform vec3 diffuse;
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
}`,qe={alphahash_fragment:Z1,alphahash_pars_fragment:j1,alphamap_fragment:J1,alphamap_pars_fragment:Q1,alphatest_fragment:eM,alphatest_pars_fragment:tM,aomap_fragment:nM,aomap_pars_fragment:iM,batching_pars_vertex:rM,batching_vertex:sM,begin_vertex:oM,beginnormal_vertex:aM,bsdfs:lM,iridescence_fragment:cM,bumpmap_pars_fragment:uM,clipping_planes_fragment:fM,clipping_planes_pars_fragment:dM,clipping_planes_pars_vertex:hM,clipping_planes_vertex:pM,color_fragment:mM,color_pars_fragment:gM,color_pars_vertex:xM,color_vertex:_M,common:yM,cube_uv_reflection_fragment:vM,defaultnormal_vertex:MM,displacementmap_pars_vertex:SM,displacementmap_vertex:bM,emissivemap_fragment:wM,emissivemap_pars_fragment:TM,colorspace_fragment:AM,colorspace_pars_fragment:EM,envmap_fragment:CM,envmap_common_pars_fragment:RM,envmap_pars_fragment:PM,envmap_pars_vertex:IM,envmap_physical_pars_fragment:VM,envmap_vertex:LM,fog_vertex:DM,fog_pars_vertex:UM,fog_fragment:NM,fog_pars_fragment:FM,gradientmap_pars_fragment:BM,lightmap_pars_fragment:OM,lights_lambert_fragment:kM,lights_lambert_pars_fragment:zM,lights_pars_begin:HM,lights_toon_fragment:GM,lights_toon_pars_fragment:WM,lights_phong_fragment:qM,lights_phong_pars_fragment:XM,lights_physical_fragment:$M,lights_physical_pars_fragment:YM,lights_fragment_begin:KM,lights_fragment_maps:ZM,lights_fragment_end:jM,logdepthbuf_fragment:JM,logdepthbuf_pars_fragment:QM,logdepthbuf_pars_vertex:eS,logdepthbuf_vertex:tS,map_fragment:nS,map_pars_fragment:iS,map_particle_fragment:rS,map_particle_pars_fragment:sS,metalnessmap_fragment:oS,metalnessmap_pars_fragment:aS,morphinstance_vertex:lS,morphcolor_vertex:cS,morphnormal_vertex:uS,morphtarget_pars_vertex:fS,morphtarget_vertex:dS,normal_fragment_begin:hS,normal_fragment_maps:pS,normal_pars_fragment:mS,normal_pars_vertex:gS,normal_vertex:xS,normalmap_pars_fragment:_S,clearcoat_normal_fragment_begin:yS,clearcoat_normal_fragment_maps:vS,clearcoat_pars_fragment:MS,iridescence_pars_fragment:SS,opaque_fragment:bS,packing:wS,premultiplied_alpha_fragment:TS,project_vertex:AS,dithering_fragment:ES,dithering_pars_fragment:CS,roughnessmap_fragment:RS,roughnessmap_pars_fragment:PS,shadowmap_pars_fragment:IS,shadowmap_pars_vertex:LS,shadowmap_vertex:DS,shadowmask_pars_fragment:US,skinbase_vertex:NS,skinning_pars_vertex:FS,skinning_vertex:BS,skinnormal_vertex:OS,specularmap_fragment:kS,specularmap_pars_fragment:zS,tonemapping_fragment:HS,tonemapping_pars_fragment:VS,transmission_fragment:GS,transmission_pars_fragment:WS,uv_pars_fragment:qS,uv_pars_vertex:XS,uv_vertex:$S,worldpos_vertex:YS,background_vert:KS,background_frag:ZS,backgroundCube_vert:jS,backgroundCube_frag:JS,cube_vert:QS,cube_frag:eb,depth_vert:tb,depth_frag:nb,distanceRGBA_vert:ib,distanceRGBA_frag:rb,equirect_vert:sb,equirect_frag:ob,linedashed_vert:ab,linedashed_frag:lb,meshbasic_vert:cb,meshbasic_frag:ub,meshlambert_vert:fb,meshlambert_frag:db,meshmatcap_vert:hb,meshmatcap_frag:pb,meshnormal_vert:mb,meshnormal_frag:gb,meshphong_vert:xb,meshphong_frag:_b,meshphysical_vert:yb,meshphysical_frag:vb,meshtoon_vert:Mb,meshtoon_frag:Sb,points_vert:bb,points_frag:wb,shadow_vert:Tb,shadow_frag:Ab,sprite_vert:Eb,sprite_frag:Cb},ue={common:{diffuse:{value:new be(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new He}},envmap:{envMap:{value:null},envMapRotation:{value:new He},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new He}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new He}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new He},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new He},normalScale:{value:new le(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new He},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new He}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new He}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new He}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new be(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new be(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0},uvTransform:{value:new He}},sprite:{diffuse:{value:new be(16777215)},opacity:{value:1},center:{value:new le(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}}},wi={basic:{uniforms:dn([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.fog]),vertexShader:qe.meshbasic_vert,fragmentShader:qe.meshbasic_frag},lambert:{uniforms:dn([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,ue.lights,{emissive:{value:new be(0)}}]),vertexShader:qe.meshlambert_vert,fragmentShader:qe.meshlambert_frag},phong:{uniforms:dn([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,ue.lights,{emissive:{value:new be(0)},specular:{value:new be(1118481)},shininess:{value:30}}]),vertexShader:qe.meshphong_vert,fragmentShader:qe.meshphong_frag},standard:{uniforms:dn([ue.common,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.roughnessmap,ue.metalnessmap,ue.fog,ue.lights,{emissive:{value:new be(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:qe.meshphysical_vert,fragmentShader:qe.meshphysical_frag},toon:{uniforms:dn([ue.common,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.gradientmap,ue.fog,ue.lights,{emissive:{value:new be(0)}}]),vertexShader:qe.meshtoon_vert,fragmentShader:qe.meshtoon_frag},matcap:{uniforms:dn([ue.common,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,{matcap:{value:null}}]),vertexShader:qe.meshmatcap_vert,fragmentShader:qe.meshmatcap_frag},points:{uniforms:dn([ue.points,ue.fog]),vertexShader:qe.points_vert,fragmentShader:qe.points_frag},dashed:{uniforms:dn([ue.common,ue.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:qe.linedashed_vert,fragmentShader:qe.linedashed_frag},depth:{uniforms:dn([ue.common,ue.displacementmap]),vertexShader:qe.depth_vert,fragmentShader:qe.depth_frag},normal:{uniforms:dn([ue.common,ue.bumpmap,ue.normalmap,ue.displacementmap,{opacity:{value:1}}]),vertexShader:qe.meshnormal_vert,fragmentShader:qe.meshnormal_frag},sprite:{uniforms:dn([ue.sprite,ue.fog]),vertexShader:qe.sprite_vert,fragmentShader:qe.sprite_frag},background:{uniforms:{uvTransform:{value:new He},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:qe.background_vert,fragmentShader:qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new He}},vertexShader:qe.backgroundCube_vert,fragmentShader:qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:qe.cube_vert,fragmentShader:qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:qe.equirect_vert,fragmentShader:qe.equirect_frag},distanceRGBA:{uniforms:dn([ue.common,ue.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:qe.distanceRGBA_vert,fragmentShader:qe.distanceRGBA_frag},shadow:{uniforms:dn([ue.lights,ue.fog,{color:{value:new be(0)},opacity:{value:1}}]),vertexShader:qe.shadow_vert,fragmentShader:qe.shadow_frag}};wi.physical={uniforms:dn([wi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new He},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new He},clearcoatNormalScale:{value:new le(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new He},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new He},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new He},sheen:{value:0},sheenColor:{value:new be(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new He},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new He},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new He},transmissionSamplerSize:{value:new le},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new He},attenuationDistance:{value:0},attenuationColor:{value:new be(0)},specularColor:{value:new be(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new He},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new He},anisotropyVector:{value:new le},anisotropyMap:{value:null},anisotropyMapTransform:{value:new He}}]),vertexShader:qe.meshphysical_vert,fragmentShader:qe.meshphysical_frag};var Ju={r:0,b:0,g:0},ts=new Sn,Rb=new Ie;function Pb(i,e,t,n,r,s,o){let a=new be(0),l=s===!0?0:1,c,f,u=null,d=0,h=null;function m(y){let _=y.isScene===!0?y.background:null;return _&&_.isTexture&&(_=(y.backgroundBlurriness>0?t:e).get(_)),_}function x(y){let _=!1,A=m(y);A===null?p(a,l):A&&A.isColor&&(p(A,1),_=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,o):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(y,_){let A=m(_);A&&(A.isCubeTexture||A.mapping===Za)?(f===void 0&&(f=new it(new Gt(1,1,1),new Ln({name:"BackgroundCubeMaterial",uniforms:es(wi.backgroundCube.uniforms),vertexShader:wi.backgroundCube.vertexShader,fragmentShader:wi.backgroundCube.fragmentShader,side:sn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),f.geometry.deleteAttribute("normal"),f.geometry.deleteAttribute("uv"),f.onBeforeRender=function(T,E,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(f.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(f)),ts.copy(_.backgroundRotation),ts.x*=-1,ts.y*=-1,ts.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(ts.y*=-1,ts.z*=-1),f.material.uniforms.envMap.value=A,f.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,f.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,f.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,f.material.uniforms.backgroundRotation.value.setFromMatrix4(Rb.makeRotationFromEuler(ts)),f.material.toneMapped=Ze.getTransfer(A.colorSpace)!==ct,(u!==A||d!==A.version||h!==i.toneMapping)&&(f.material.needsUpdate=!0,u=A,d=A.version,h=i.toneMapping),f.layers.enableAll(),y.unshift(f,f.geometry,f.material,0,0,null)):A&&A.isTexture&&(c===void 0&&(c=new it(new _r(2,2),new Ln({name:"BackgroundMaterial",uniforms:es(wi.background.uniforms),vertexShader:wi.background.vertexShader,fragmentShader:wi.background.fragmentShader,side:In,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=A,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=Ze.getTransfer(A.colorSpace)!==ct,A.matrixAutoUpdate===!0&&A.updateMatrix(),c.material.uniforms.uvTransform.value.copy(A.matrix),(u!==A||d!==A.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=A,d=A.version,h=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function p(y,_){y.getRGB(Ju,_p(i)),n.buffers.color.setClear(Ju.r,Ju.g,Ju.b,_,o)}function M(){f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,_=1){a.set(y),l=_,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,p(a,l)},render:x,addToRenderList:g,dispose:M}}function Ib(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=d(null),s=r,o=!1;function a(S,D,B,V,X){let N=!1,I=u(V,B,D);s!==I&&(s=I,c(s.object)),N=h(S,V,B,X),N&&m(S,V,B,X),X!==null&&e.update(X,i.ELEMENT_ARRAY_BUFFER),(N||o)&&(o=!1,_(S,D,B,V),X!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(X).buffer))}function l(){return i.createVertexArray()}function c(S){return i.bindVertexArray(S)}function f(S){return i.deleteVertexArray(S)}function u(S,D,B){let V=B.wireframe===!0,X=n[S.id];X===void 0&&(X={},n[S.id]=X);let N=X[D.id];N===void 0&&(N={},X[D.id]=N);let I=N[V];return I===void 0&&(I=d(l()),N[V]=I),I}function d(S){let D=[],B=[],V=[];for(let X=0;X<t;X++)D[X]=0,B[X]=0,V[X]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:B,attributeDivisors:V,object:S,attributes:{},index:null}}function h(S,D,B,V){let X=s.attributes,N=D.attributes,I=0,H=B.getAttributes();for(let k in H)if(H[k].location>=0){let Z=X[k],ce=N[k];if(ce===void 0&&(k==="instanceMatrix"&&S.instanceMatrix&&(ce=S.instanceMatrix),k==="instanceColor"&&S.instanceColor&&(ce=S.instanceColor)),Z===void 0||Z.attribute!==ce||ce&&Z.data!==ce.data)return!0;I++}return s.attributesNum!==I||s.index!==V}function m(S,D,B,V){let X={},N=D.attributes,I=0,H=B.getAttributes();for(let k in H)if(H[k].location>=0){let Z=N[k];Z===void 0&&(k==="instanceMatrix"&&S.instanceMatrix&&(Z=S.instanceMatrix),k==="instanceColor"&&S.instanceColor&&(Z=S.instanceColor));let ce={};ce.attribute=Z,Z&&Z.data&&(ce.data=Z.data),X[k]=ce,I++}s.attributes=X,s.attributesNum=I,s.index=V}function x(){let S=s.newAttributes;for(let D=0,B=S.length;D<B;D++)S[D]=0}function g(S){p(S,0)}function p(S,D){let B=s.newAttributes,V=s.enabledAttributes,X=s.attributeDivisors;B[S]=1,V[S]===0&&(i.enableVertexAttribArray(S),V[S]=1),X[S]!==D&&(i.vertexAttribDivisor(S,D),X[S]=D)}function M(){let S=s.newAttributes,D=s.enabledAttributes;for(let B=0,V=D.length;B<V;B++)D[B]!==S[B]&&(i.disableVertexAttribArray(B),D[B]=0)}function y(S,D,B,V,X,N,I){I===!0?i.vertexAttribIPointer(S,D,B,X,N):i.vertexAttribPointer(S,D,B,V,X,N)}function _(S,D,B,V){x();let X=V.attributes,N=B.getAttributes(),I=D.defaultAttributeValues;for(let H in N){let k=N[H];if(k.location>=0){let K=X[H];if(K===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(K=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(K=S.instanceColor)),K!==void 0){let Z=K.normalized,ce=K.itemSize,Ee=e.get(K);if(Ee===void 0)continue;let Ce=Ee.buffer,Xe=Ee.type,je=Ee.bytesPerElement,$=Xe===i.INT||Xe===i.UNSIGNED_INT||K.gpuType===mu;if(K.isInterleavedBufferAttribute){let Q=K.data,pe=Q.stride,Le=K.offset;if(Q.isInstancedInterleavedBuffer){for(let Me=0;Me<k.locationSize;Me++)p(k.location+Me,Q.meshPerAttribute);S.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let Me=0;Me<k.locationSize;Me++)g(k.location+Me);i.bindBuffer(i.ARRAY_BUFFER,Ce);for(let Me=0;Me<k.locationSize;Me++)y(k.location+Me,ce/k.locationSize,Xe,Z,pe*je,(Le+ce/k.locationSize*Me)*je,$)}else{if(K.isInstancedBufferAttribute){for(let Q=0;Q<k.locationSize;Q++)p(k.location+Q,K.meshPerAttribute);S.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let Q=0;Q<k.locationSize;Q++)g(k.location+Q);i.bindBuffer(i.ARRAY_BUFFER,Ce);for(let Q=0;Q<k.locationSize;Q++)y(k.location+Q,ce/k.locationSize,Xe,Z,ce*je,ce/k.locationSize*Q*je,$)}}else if(I!==void 0){let Z=I[H];if(Z!==void 0)switch(Z.length){case 2:i.vertexAttrib2fv(k.location,Z);break;case 3:i.vertexAttrib3fv(k.location,Z);break;case 4:i.vertexAttrib4fv(k.location,Z);break;default:i.vertexAttrib1fv(k.location,Z)}}}}M()}function A(){P();for(let S in n){let D=n[S];for(let B in D){let V=D[B];for(let X in V)f(V[X].object),delete V[X];delete D[B]}delete n[S]}}function T(S){if(n[S.id]===void 0)return;let D=n[S.id];for(let B in D){let V=D[B];for(let X in V)f(V[X].object),delete V[X];delete D[B]}delete n[S.id]}function E(S){for(let D in n){let B=n[D];if(B[S.id]===void 0)continue;let V=B[S.id];for(let X in V)f(V[X].object),delete V[X];delete B[S.id]}}function P(){b(),o=!0,s!==r&&(s=r,c(s.object))}function b(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:P,resetDefaultState:b,dispose:A,releaseStatesOfGeometry:T,releaseStatesOfProgram:E,initAttributes:x,enableAttribute:g,disableUnusedAttributes:M}}function Lb(i,e,t){let n;function r(c){n=c}function s(c,f){i.drawArrays(n,c,f),t.update(f,n,1)}function o(c,f,u){u!==0&&(i.drawArraysInstanced(n,c,f,u),t.update(f,n,u))}function a(c,f,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,f,0,u);let h=0;for(let m=0;m<u;m++)h+=f[m];t.update(h,n,1)}function l(c,f,u,d){if(u===0)return;let h=e.get("WEBGL_multi_draw");if(h===null)for(let m=0;m<c.length;m++)o(c[m],f[m],d[m]);else{h.multiDrawArraysInstancedWEBGL(n,c,0,f,0,d,0,u);let m=0;for(let x=0;x<u;x++)m+=f[x]*d[x];t.update(m,n,1)}}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Db(i,e,t,n){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){let E=e.get("EXT_texture_filter_anisotropic");r=i.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(E){return!(E!==Un&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){let P=E===xo&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==ai&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==qn&&!P)}function l(E){if(E==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",f=l(c);f!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",f,"instead."),c=f);let u=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=m>0,T=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:h,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:M,maxVaryings:y,maxFragmentUniforms:_,vertexTextures:A,maxSamples:T}}function Ub(i){let e=this,t=null,n=0,r=!1,s=!1,o=new Vn,a=new He,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let h=u.length!==0||d||n!==0||r;return r=d,n=u.length,h},this.beginShadows=function(){s=!0,f(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){t=f(u,d,0)},this.setState=function(u,d,h){let m=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,p=i.get(u);if(!r||m===null||m.length===0||s&&!g)s?f(null):c();else{let M=s?0:n,y=M*4,_=p.clippingState||null;l.value=_,_=f(m,d,y,h);for(let A=0;A!==y;++A)_[A]=t[A];p.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function f(u,d,h,m){let x=u!==null?u.length:0,g=null;if(x!==0){if(g=l.value,m!==!0||g===null){let p=h+x*4,M=d.matrixWorldInverse;a.getNormalMatrix(M),(g===null||g.length<p)&&(g=new Float32Array(p));for(let y=0,_=h;y!==x;++y,_+=4)o.copy(u[y]).applyMatrix4(M,a),o.normal.toArray(g,_),g[_+3]=o.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,g}}function Nb(i){let e=new WeakMap;function t(o,a){return a===du?o.mapping=jr:a===hu&&(o.mapping=Jr),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===du||a===hu)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new kc(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",r),t(c.texture,o.mapping)}else return null}}return o}function r(o){let a=o.target;a.removeEventListener("dispose",r);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}var So=4,N0=[.125,.215,.35,.446,.526,.582],rs=20,bp=new Mi,F0=new be,wp=null,Tp=0,Ap=0,Ep=!1,is=(1+Math.sqrt(5))/2,Mo=1/is,B0=[new R(-is,Mo,0),new R(is,Mo,0),new R(-Mo,0,is),new R(Mo,0,is),new R(0,is,-Mo),new R(0,is,Mo),new R(-1,1,-1),new R(1,1,-1),new R(-1,1,1),new R(1,1,1)],Fb=new R,wo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100,s={}){let{size:o=256,position:a=Fb}=s;wp=this._renderer.getRenderTarget(),Tp=this._renderer.getActiveCubeFace(),Ap=this._renderer.getActiveMipmapLevel(),Ep=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,r,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=z0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=k0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(wp,Tp,Ap),this._renderer.xr.enabled=Ep,e.scissorTest=!1,Qu(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===jr||e.mapping===Jr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),wp=this._renderer.getRenderTarget(),Tp=this._renderer.getActiveCubeFace(),Ap=this._renderer.getActiveMipmapLevel(),Ep=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:gn,minFilter:gn,generateMipmaps:!1,type:xo,format:Un,colorSpace:rn,depthBuffer:!1},r=O0(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=O0(e,t,n);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Bb(s)),this._blurMaterial=Ob(s,e,t)}return r}_compileMaterial(e){let t=new it(this._lodPlanes[0],e);this._renderer.compile(t,bp)}_sceneToCubeUV(e,t,n,r,s){let l=new Ut(90,1,t,n),c=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,h=u.toneMapping;u.getClearColor(F0),u.toneMapping=Ji,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(r),u.clearDepth(),u.setRenderTarget(null));let x=new Nt({name:"PMREM.Background",side:sn,depthWrite:!1,depthTest:!1}),g=new it(new Gt,x),p=!1,M=e.background;M?M.isColor&&(x.color.copy(M),e.background=null,p=!0):(x.color.copy(F0),p=!0);for(let y=0;y<6;y++){let _=y%3;_===0?(l.up.set(0,c[y],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x+f[y],s.y,s.z)):_===1?(l.up.set(0,0,c[y]),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y+f[y],s.z)):(l.up.set(0,c[y],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y,s.z+f[y]));let A=this._cubeSize;Qu(r,_*A,y>2?A:0,A,A),u.setRenderTarget(r),p&&u.render(g,l),u.render(e,l)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=h,u.autoClear=d,e.background=M}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===jr||e.mapping===Jr;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=z0()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=k0());let s=r?this._cubemapMaterial:this._equirectMaterial,o=new it(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=e;let l=this._cubeSize;Qu(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,bp)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let s=1;s<r;s++){let o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=B0[(r-s-1)%B0.length];this._blur(e,s-1,s,o,a)}t.autoClear=n}_blur(e,t,n,r,s){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,r,"latitudinal",s),this._halfBlur(o,e,n,n,r,"longitudinal",s)}_halfBlur(e,t,n,r,s,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let f=3,u=new it(this._lodPlanes[r],c),d=c.uniforms,h=this._sizeLods[n]-1,m=isFinite(s)?Math.PI/(2*h):2*Math.PI/(2*rs-1),x=s/m,g=isFinite(s)?1+Math.floor(f*x):rs;g>rs&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${rs}`);let p=[],M=0;for(let E=0;E<rs;++E){let P=E/x,b=Math.exp(-P*P/2);p.push(b),E===0?M+=b:E<g&&(M+=2*b)}for(let E=0;E<p.length;E++)p[E]=p[E]/M;d.envMap.value=e.texture,d.samples.value=g,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:y}=this;d.dTheta.value=m,d.mipInt.value=y-n;let _=this._sizeLods[r],A=3*_*(r>y-So?r-y+So:0),T=4*(this._cubeSize-_);Qu(t,A,T,3*_,2*_),l.setRenderTarget(t),l.render(u,bp)}};function Bb(i){let e=[],t=[],n=[],r=i,s=i-So+1+N0.length;for(let o=0;o<s;o++){let a=Math.pow(2,r);t.push(a);let l=1/a;o>i-So?l=N0[o-i+So-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),f=-c,u=1+c,d=[f,f,u,f,u,u,f,f,u,u,f,u],h=6,m=6,x=3,g=2,p=1,M=new Float32Array(x*m*h),y=new Float32Array(g*m*h),_=new Float32Array(p*m*h);for(let T=0;T<h;T++){let E=T%3*2/3-1,P=T>2?0:-1,b=[E,P,0,E+2/3,P,0,E+2/3,P+1,0,E,P,0,E+2/3,P+1,0,E,P+1,0];M.set(b,x*m*T),y.set(d,g*m*T);let S=[T,T,T,T,T,T];_.set(S,p*m*T)}let A=new Ft;A.setAttribute("position",new Rt(M,x)),A.setAttribute("uv",new Rt(y,g)),A.setAttribute("faceIndex",new Rt(_,p)),e.push(A),r>So&&r--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function O0(i,e,t){let n=new Wn(i,e,t);return n.texture.mapping=Za,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Qu(i,e,t,n,r){i.viewport.set(e,t,n,r),i.scissor.set(e,t,n,r)}function Ob(i,e,t){let n=new Float32Array(rs),r=new R(0,1,0);return new Ln({name:"SphericalGaussianBlur",defines:{n:rs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Bp(),fragmentShader:`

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
		`,blending:ji,depthTest:!1,depthWrite:!1})}function k0(){return new Ln({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Bp(),fragmentShader:`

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
		`,blending:ji,depthTest:!1,depthWrite:!1})}function z0(){return new Ln({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Bp(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ji,depthTest:!1,depthWrite:!1})}function Bp(){return`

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
	`}function kb(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===du||l===hu,f=l===jr||l===Jr;if(c||f){let u=e.get(a),d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return t===null&&(t=new wo(i)),u=c?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let h=a.image;return c&&h&&h.height>0||f&&h&&r(h)?(t===null&&(t=new wo(i)),u=c?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",s),u.texture):null}}}return a}function r(a){let l=0,c=6;for(let f=0;f<c;f++)a[f]!==void 0&&l++;return l===c}function s(a){let l=a.target;l.removeEventListener("dispose",s);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function zb(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let r;switch(n){case"WEBGL_depth_texture":r=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=i.getExtension(n)}return e[n]=r,r}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let r=t(n);return r===null&&to("THREE.WebGLRenderer: "+n+" extension not supported."),r}}}function Hb(i,e,t,n){let r={},s=new WeakMap;function o(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let m in d.attributes)e.remove(d.attributes[m]);d.removeEventListener("dispose",o),delete r[d.id];let h=s.get(d);h&&(e.remove(h),s.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(u,d){return r[d.id]===!0||(d.addEventListener("dispose",o),r[d.id]=!0,t.memory.geometries++),d}function l(u){let d=u.attributes;for(let h in d)e.update(d[h],i.ARRAY_BUFFER)}function c(u){let d=[],h=u.index,m=u.attributes.position,x=0;if(h!==null){let M=h.array;x=h.version;for(let y=0,_=M.length;y<_;y+=3){let A=M[y+0],T=M[y+1],E=M[y+2];d.push(A,T,T,E,E,A)}}else if(m!==void 0){let M=m.array;x=m.version;for(let y=0,_=M.length/3-1;y<_;y+=3){let A=y+0,T=y+1,E=y+2;d.push(A,T,T,E,E,A)}}else return;let g=new(xp(d)?pa:ha)(d,1);g.version=x;let p=s.get(u);p&&e.remove(p),s.set(u,g)}function f(u){let d=s.get(u);if(d){let h=u.index;h!==null&&d.version<h.version&&c(u)}else c(u);return s.get(u)}return{get:a,update:l,getWireframeAttribute:f}}function Vb(i,e,t){let n;function r(d){n=d}let s,o;function a(d){s=d.type,o=d.bytesPerElement}function l(d,h){i.drawElements(n,h,s,d*o),t.update(h,n,1)}function c(d,h,m){m!==0&&(i.drawElementsInstanced(n,h,s,d*o,m),t.update(h,n,m))}function f(d,h,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,s,d,0,m);let g=0;for(let p=0;p<m;p++)g+=h[p];t.update(g,n,1)}function u(d,h,m,x){if(m===0)return;let g=e.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<d.length;p++)c(d[p]/o,h[p],x[p]);else{g.multiDrawElementsInstancedWEBGL(n,h,0,s,d,0,x,0,m);let p=0;for(let M=0;M<m;M++)p+=h[M]*x[M];t.update(p,n,1)}}this.setMode=r,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=f,this.renderMultiDrawInstances=u}function Gb(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(s/3);break;case i.LINES:t.lines+=a*(s/2);break;case i.LINE_STRIP:t.lines+=a*(s-1);break;case i.LINE_LOOP:t.lines+=a*s;break;case i.POINTS:t.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:n}}function Wb(i,e,t){let n=new WeakMap,r=new et;function s(o,a,l){let c=o.morphTargetInfluences,f=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=f!==void 0?f.length:0,d=n.get(a);if(d===void 0||d.count!==u){let b=function(){E.dispose(),n.delete(a),a.removeEventListener("dispose",b)};d!==void 0&&d.texture.dispose();let h=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],M=a.morphAttributes.color||[],y=0;h===!0&&(y=1),m===!0&&(y=2),x===!0&&(y=3);let _=a.attributes.position.count*y,A=1;_>e.maxTextureSize&&(A=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);let T=new Float32Array(_*A*4*u),E=new da(T,_,A,u);E.type=qn,E.needsUpdate=!0;let P=y*4;for(let S=0;S<u;S++){let D=g[S],B=p[S],V=M[S],X=_*A*4*S;for(let N=0;N<D.count;N++){let I=N*P;h===!0&&(r.fromBufferAttribute(D,N),T[X+I+0]=r.x,T[X+I+1]=r.y,T[X+I+2]=r.z,T[X+I+3]=0),m===!0&&(r.fromBufferAttribute(B,N),T[X+I+4]=r.x,T[X+I+5]=r.y,T[X+I+6]=r.z,T[X+I+7]=0),x===!0&&(r.fromBufferAttribute(V,N),T[X+I+8]=r.x,T[X+I+9]=r.y,T[X+I+10]=r.z,T[X+I+11]=V.itemSize===4?r.w:1)}}d={count:u,texture:E,size:new le(_,A)},n.set(a,d),a.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let h=0;for(let x=0;x<c.length;x++)h+=c[x];let m=a.morphTargetsRelative?1:1-h;l.getUniforms().setValue(i,"morphTargetBaseInfluence",m),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:s}}function qb(i,e,t,n){let r=new WeakMap;function s(l){let c=n.render.frame,f=l.geometry,u=e.get(l,f);if(r.get(u)!==c&&(e.update(u),r.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),r.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==c&&(d.update(),r.set(d,c))}return u}function o(){r=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:s,dispose:o}}var s_=new Vt,H0=new $r(1,1),o_=new da,a_=new Bc,l_=new ga,V0=[],G0=[],W0=new Float32Array(16),q0=new Float32Array(9),X0=new Float32Array(4);function To(i,e,t){let n=i[0];if(n<=0||n>0)return i;let r=e*t,s=V0[r];if(s===void 0&&(s=new Float32Array(r),V0[r]=s),e!==0){n.toArray(s,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(s,a)}return s}function Wt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function qt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function nf(i,e){let t=G0[e];t===void 0&&(t=new Int32Array(e),G0[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Xb(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function $b(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;i.uniform2fv(this.addr,e),qt(t,e)}}function Yb(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Wt(t,e))return;i.uniform3fv(this.addr,e),qt(t,e)}}function Kb(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;i.uniform4fv(this.addr,e),qt(t,e)}}function Zb(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Wt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),qt(t,e)}else{if(Wt(t,n))return;X0.set(n),i.uniformMatrix2fv(this.addr,!1,X0),qt(t,n)}}function jb(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Wt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),qt(t,e)}else{if(Wt(t,n))return;q0.set(n),i.uniformMatrix3fv(this.addr,!1,q0),qt(t,n)}}function Jb(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Wt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),qt(t,e)}else{if(Wt(t,n))return;W0.set(n),i.uniformMatrix4fv(this.addr,!1,W0),qt(t,n)}}function Qb(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function ew(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;i.uniform2iv(this.addr,e),qt(t,e)}}function tw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Wt(t,e))return;i.uniform3iv(this.addr,e),qt(t,e)}}function nw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;i.uniform4iv(this.addr,e),qt(t,e)}}function iw(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function rw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;i.uniform2uiv(this.addr,e),qt(t,e)}}function sw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Wt(t,e))return;i.uniform3uiv(this.addr,e),qt(t,e)}}function ow(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;i.uniform4uiv(this.addr,e),qt(t,e)}}function aw(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?(H0.compareFunction=pp,s=H0):s=s_,t.setTexture2D(e||s,r)}function lw(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture3D(e||a_,r)}function cw(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTextureCube(e||l_,r)}function uw(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture2DArray(e||o_,r)}function fw(i){switch(i){case 5126:return Xb;case 35664:return $b;case 35665:return Yb;case 35666:return Kb;case 35674:return Zb;case 35675:return jb;case 35676:return Jb;case 5124:case 35670:return Qb;case 35667:case 35671:return ew;case 35668:case 35672:return tw;case 35669:case 35673:return nw;case 5125:return iw;case 36294:return rw;case 36295:return sw;case 36296:return ow;case 35678:case 36198:case 36298:case 36306:case 35682:return aw;case 35679:case 36299:case 36307:return lw;case 35680:case 36300:case 36308:case 36293:return cw;case 36289:case 36303:case 36311:case 36292:return uw}}function dw(i,e){i.uniform1fv(this.addr,e)}function hw(i,e){let t=To(e,this.size,2);i.uniform2fv(this.addr,t)}function pw(i,e){let t=To(e,this.size,3);i.uniform3fv(this.addr,t)}function mw(i,e){let t=To(e,this.size,4);i.uniform4fv(this.addr,t)}function gw(i,e){let t=To(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function xw(i,e){let t=To(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function _w(i,e){let t=To(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function yw(i,e){i.uniform1iv(this.addr,e)}function vw(i,e){i.uniform2iv(this.addr,e)}function Mw(i,e){i.uniform3iv(this.addr,e)}function Sw(i,e){i.uniform4iv(this.addr,e)}function bw(i,e){i.uniform1uiv(this.addr,e)}function ww(i,e){i.uniform2uiv(this.addr,e)}function Tw(i,e){i.uniform3uiv(this.addr,e)}function Aw(i,e){i.uniform4uiv(this.addr,e)}function Ew(i,e,t){let n=this.cache,r=e.length,s=nf(t,r);Wt(n,s)||(i.uniform1iv(this.addr,s),qt(n,s));for(let o=0;o!==r;++o)t.setTexture2D(e[o]||s_,s[o])}function Cw(i,e,t){let n=this.cache,r=e.length,s=nf(t,r);Wt(n,s)||(i.uniform1iv(this.addr,s),qt(n,s));for(let o=0;o!==r;++o)t.setTexture3D(e[o]||a_,s[o])}function Rw(i,e,t){let n=this.cache,r=e.length,s=nf(t,r);Wt(n,s)||(i.uniform1iv(this.addr,s),qt(n,s));for(let o=0;o!==r;++o)t.setTextureCube(e[o]||l_,s[o])}function Pw(i,e,t){let n=this.cache,r=e.length,s=nf(t,r);Wt(n,s)||(i.uniform1iv(this.addr,s),qt(n,s));for(let o=0;o!==r;++o)t.setTexture2DArray(e[o]||o_,s[o])}function Iw(i){switch(i){case 5126:return dw;case 35664:return hw;case 35665:return pw;case 35666:return mw;case 35674:return gw;case 35675:return xw;case 35676:return _w;case 5124:case 35670:return yw;case 35667:case 35671:return vw;case 35668:case 35672:return Mw;case 35669:case 35673:return Sw;case 5125:return bw;case 36294:return ww;case 36295:return Tw;case 36296:return Aw;case 35678:case 36198:case 36298:case 36306:case 35682:return Ew;case 35679:case 36299:case 36307:return Cw;case 35680:case 36300:case 36308:case 36293:return Rw;case 36289:case 36303:case 36311:case 36292:return Pw}}var Rp=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=fw(t.type)}},Pp=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Iw(t.type)}},Ip=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let s=0,o=r.length;s!==o;++s){let a=r[s];a.setValue(e,t[a.id],n)}}},Cp=/(\w+)(\])?(\[|\.)?/g;function $0(i,e){i.seq.push(e),i.map[e.id]=e}function Lw(i,e,t){let n=i.name,r=n.length;for(Cp.lastIndex=0;;){let s=Cp.exec(n),o=Cp.lastIndex,a=s[1],l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===r){$0(t,c===void 0?new Rp(a,i,e):new Pp(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new Ip(a),$0(t,u)),t=u}}}var bo=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let s=e.getActiveUniform(t,r),o=e.getUniformLocation(t,s.name);Lw(s,o,this)}}setValue(e,t,n,r){let s=this.map[t];s!==void 0&&s.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let s=0,o=t.length;s!==o;++s){let a=t[s],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,s=e.length;r!==s;++r){let o=e[r];o.id in t&&n.push(o)}return n}};function Y0(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Dw=37297,Uw=0;function Nw(i,e){let t=i.split(`
`),n=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let o=r;o<s;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var K0=new He;function Fw(i){Ze._getMatrix(K0,Ze.workingColorSpace,i);let e=`mat3( ${K0.elements.map(t=>t.toFixed(4))} )`;switch(Ze.getTransfer(i)){case ua:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Z0(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=(i.getShaderInfoLog(e)||"").trim();if(n&&s==="")return"";let o=/ERROR: 0:(\d+)/.exec(s);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+s+`

`+Nw(i.getShaderSource(e),a)}else return s}function Bw(i,e){let t=Fw(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Ow(i,e){let t;switch(e){case o0:t="Linear";break;case a0:t="Reinhard";break;case l0:t="Cineon";break;case c0:t="ACESFilmic";break;case f0:t="AgX";break;case d0:t="Neutral";break;case u0:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var ef=new R;function kw(){Ze.getLuminanceCoefficients(ef);let i=ef.x.toFixed(4),e=ef.y.toFixed(4),t=ef.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function zw(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(nl).join(`
`)}function Hw(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Vw(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){let s=i.getActiveAttrib(e,r),o=s.name,a=1;s.type===i.FLOAT_MAT2&&(a=2),s.type===i.FLOAT_MAT3&&(a=3),s.type===i.FLOAT_MAT4&&(a=4),t[o]={type:s.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function nl(i){return i!==""}function j0(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function J0(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Gw=/^[ \t]*#include +<([\w\d./]+)>/gm;function Lp(i){return i.replace(Gw,qw)}var Ww=new Map;function qw(i,e){let t=qe[e];if(t===void 0){let n=Ww.get(e);if(n!==void 0)t=qe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Lp(t)}var Xw=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Q0(i){return i.replace(Xw,$w)}function $w(i,e,t,n){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function e_(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Yw(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===np?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===iu?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Si&&(e="SHADOWMAP_TYPE_VSM"),e}function Kw(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case jr:case Jr:e="ENVMAP_TYPE_CUBE";break;case Za:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Zw(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Jr:e="ENVMAP_MODE_REFRACTION";break}return e}function jw(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case fu:e="ENVMAP_BLENDING_MULTIPLY";break;case r0:e="ENVMAP_BLENDING_MIX";break;case s0:e="ENVMAP_BLENDING_ADD";break}return e}function Jw(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Qw(i,e,t,n){let r=i.getContext(),s=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Yw(t),c=Kw(t),f=Zw(t),u=jw(t),d=Jw(t),h=zw(t),m=Hw(s),x=r.createProgram(),g,p,M=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(nl).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(nl).join(`
`),p.length>0&&(p+=`
`)):(g=[e_(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+f:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(nl).join(`
`),p=[e_(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+f:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ji?"#define TONE_MAPPING":"",t.toneMapping!==Ji?qe.tonemapping_pars_fragment:"",t.toneMapping!==Ji?Ow("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",qe.colorspace_pars_fragment,Bw("linearToOutputTexel",t.outputColorSpace),kw(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(nl).join(`
`)),o=Lp(o),o=j0(o,t),o=J0(o,t),a=Lp(a),a=j0(a,t),a=J0(a,t),o=Q0(o),a=Q0(a),t.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,g=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",t.glslVersion===mp?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===mp?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=M+g+o,_=M+p+a,A=Y0(r,r.VERTEX_SHADER,y),T=Y0(r,r.FRAGMENT_SHADER,_);r.attachShader(x,A),r.attachShader(x,T),t.index0AttributeName!==void 0?r.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(x,0,"position"),r.linkProgram(x);function E(D){if(i.debug.checkShaderErrors){let B=r.getProgramInfoLog(x)||"",V=r.getShaderInfoLog(A)||"",X=r.getShaderInfoLog(T)||"",N=B.trim(),I=V.trim(),H=X.trim(),k=!0,K=!0;if(r.getProgramParameter(x,r.LINK_STATUS)===!1)if(k=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,x,A,T);else{let Z=Z0(r,A,"vertex"),ce=Z0(r,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(x,r.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+N+`
`+Z+`
`+ce)}else N!==""?console.warn("THREE.WebGLProgram: Program Info Log:",N):(I===""||H==="")&&(K=!1);K&&(D.diagnostics={runnable:k,programLog:N,vertexShader:{log:I,prefix:g},fragmentShader:{log:H,prefix:p}})}r.deleteShader(A),r.deleteShader(T),P=new bo(r,x),b=Vw(r,x)}let P;this.getUniforms=function(){return P===void 0&&E(this),P};let b;this.getAttributes=function(){return b===void 0&&E(this),b};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=r.getProgramParameter(x,Dw)),S},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Uw++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=A,this.fragmentShader=T,this}var eT=0,Dp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(r)===!1&&(o.add(r),r.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Up(e),t.set(e,n)),n}},Up=class{constructor(e){this.id=eT++,this.code=e,this.usedTimes=0}};function tT(i,e,t,n,r,s,o){let a=new io,l=new Dp,c=new Set,f=[],u=r.logarithmicDepthBuffer,d=r.vertexTextures,h=r.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(b){return c.add(b),b===0?"uv":`uv${b}`}function g(b,S,D,B,V){let X=B.fog,N=V.geometry,I=b.isMeshStandardMaterial?B.environment:null,H=(b.isMeshStandardMaterial?t:e).get(b.envMap||I),k=H&&H.mapping===Za?H.image.height:null,K=m[b.type];b.precision!==null&&(h=r.getMaxPrecision(b.precision),h!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",h,"instead."));let Z=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,ce=Z!==void 0?Z.length:0,Ee=0;N.morphAttributes.position!==void 0&&(Ee=1),N.morphAttributes.normal!==void 0&&(Ee=2),N.morphAttributes.color!==void 0&&(Ee=3);let Ce,Xe,je,$;if(K){let rt=wi[K];Ce=rt.vertexShader,Xe=rt.fragmentShader}else Ce=b.vertexShader,Xe=b.fragmentShader,l.update(b),je=l.getVertexShaderID(b),$=l.getFragmentShaderID(b);let Q=i.getRenderTarget(),pe=i.state.buffers.depth.getReversed(),Le=V.isInstancedMesh===!0,Me=V.isBatchedMesh===!0,We=!!b.map,It=!!b.matcap,L=!!H,mt=!!b.aoMap,Be=!!b.lightMap,De=!!b.bumpMap,_e=!!b.normalMap,ot=!!b.displacementMap,ge=!!b.emissiveMap,Ue=!!b.metalnessMap,yt=!!b.roughnessMap,bt=b.anisotropy>0,C=b.clearcoat>0,v=b.dispersion>0,z=b.iridescence>0,j=b.sheen>0,te=b.transmission>0,Y=bt&&!!b.anisotropyMap,Ae=C&&!!b.clearcoatMap,oe=C&&!!b.clearcoatNormalMap,Se=C&&!!b.clearcoatRoughnessMap,we=z&&!!b.iridescenceMap,re=z&&!!b.iridescenceThicknessMap,he=j&&!!b.sheenColorMap,Fe=j&&!!b.sheenRoughnessMap,Te=!!b.specularMap,fe=!!b.specularColorMap,Ve=!!b.specularIntensityMap,U=te&&!!b.transmissionMap,se=te&&!!b.thicknessMap,ae=!!b.gradientMap,xe=!!b.alphaMap,ne=b.alphaTest>0,J=!!b.alphaHash,ve=!!b.extensions,ze=Ji;b.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(ze=i.toneMapping);let gt={shaderID:K,shaderType:b.type,shaderName:b.name,vertexShader:Ce,fragmentShader:Xe,defines:b.defines,customVertexShaderID:je,customFragmentShaderID:$,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:h,batching:Me,batchingColor:Me&&V._colorsTexture!==null,instancing:Le,instancingColor:Le&&V.instanceColor!==null,instancingMorph:Le&&V.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:Q===null?i.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:rn,alphaToCoverage:!!b.alphaToCoverage,map:We,matcap:It,envMap:L,envMapMode:L&&H.mapping,envMapCubeUVHeight:k,aoMap:mt,lightMap:Be,bumpMap:De,normalMap:_e,displacementMap:d&&ot,emissiveMap:ge,normalMapObjectSpace:_e&&b.normalMapType===x0,normalMapTangentSpace:_e&&b.normalMapType===Zu,metalnessMap:Ue,roughnessMap:yt,anisotropy:bt,anisotropyMap:Y,clearcoat:C,clearcoatMap:Ae,clearcoatNormalMap:oe,clearcoatRoughnessMap:Se,dispersion:v,iridescence:z,iridescenceMap:we,iridescenceThicknessMap:re,sheen:j,sheenColorMap:he,sheenRoughnessMap:Fe,specularMap:Te,specularColorMap:fe,specularIntensityMap:Ve,transmission:te,transmissionMap:U,thicknessMap:se,gradientMap:ae,opaque:b.transparent===!1&&b.blending===zr&&b.alphaToCoverage===!1,alphaMap:xe,alphaTest:ne,alphaHash:J,combine:b.combine,mapUv:We&&x(b.map.channel),aoMapUv:mt&&x(b.aoMap.channel),lightMapUv:Be&&x(b.lightMap.channel),bumpMapUv:De&&x(b.bumpMap.channel),normalMapUv:_e&&x(b.normalMap.channel),displacementMapUv:ot&&x(b.displacementMap.channel),emissiveMapUv:ge&&x(b.emissiveMap.channel),metalnessMapUv:Ue&&x(b.metalnessMap.channel),roughnessMapUv:yt&&x(b.roughnessMap.channel),anisotropyMapUv:Y&&x(b.anisotropyMap.channel),clearcoatMapUv:Ae&&x(b.clearcoatMap.channel),clearcoatNormalMapUv:oe&&x(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Se&&x(b.clearcoatRoughnessMap.channel),iridescenceMapUv:we&&x(b.iridescenceMap.channel),iridescenceThicknessMapUv:re&&x(b.iridescenceThicknessMap.channel),sheenColorMapUv:he&&x(b.sheenColorMap.channel),sheenRoughnessMapUv:Fe&&x(b.sheenRoughnessMap.channel),specularMapUv:Te&&x(b.specularMap.channel),specularColorMapUv:fe&&x(b.specularColorMap.channel),specularIntensityMapUv:Ve&&x(b.specularIntensityMap.channel),transmissionMapUv:U&&x(b.transmissionMap.channel),thicknessMapUv:se&&x(b.thicknessMap.channel),alphaMapUv:xe&&x(b.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(_e||bt),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:V.isPoints===!0&&!!N.attributes.uv&&(We||xe),fog:!!X,useFog:b.fog===!0,fogExp2:!!X&&X.isFogExp2,flatShading:b.flatShading===!0&&b.wireframe===!1,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:pe,skinning:V.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:ce,morphTextureStride:Ee,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:ze,decodeVideoTexture:We&&b.map.isVideoTexture===!0&&Ze.getTransfer(b.map.colorSpace)===ct,decodeVideoTextureEmissive:ge&&b.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(b.emissiveMap.colorSpace)===ct,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===fn,flipSided:b.side===sn,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:ve&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ve&&b.extensions.multiDraw===!0||Me)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return gt.vertexUv1s=c.has(1),gt.vertexUv2s=c.has(2),gt.vertexUv3s=c.has(3),c.clear(),gt}function p(b){let S=[];if(b.shaderID?S.push(b.shaderID):(S.push(b.customVertexShaderID),S.push(b.customFragmentShaderID)),b.defines!==void 0)for(let D in b.defines)S.push(D),S.push(b.defines[D]);return b.isRawShaderMaterial===!1&&(M(S,b),y(S,b),S.push(i.outputColorSpace)),S.push(b.customProgramCacheKey),S.join()}function M(b,S){b.push(S.precision),b.push(S.outputColorSpace),b.push(S.envMapMode),b.push(S.envMapCubeUVHeight),b.push(S.mapUv),b.push(S.alphaMapUv),b.push(S.lightMapUv),b.push(S.aoMapUv),b.push(S.bumpMapUv),b.push(S.normalMapUv),b.push(S.displacementMapUv),b.push(S.emissiveMapUv),b.push(S.metalnessMapUv),b.push(S.roughnessMapUv),b.push(S.anisotropyMapUv),b.push(S.clearcoatMapUv),b.push(S.clearcoatNormalMapUv),b.push(S.clearcoatRoughnessMapUv),b.push(S.iridescenceMapUv),b.push(S.iridescenceThicknessMapUv),b.push(S.sheenColorMapUv),b.push(S.sheenRoughnessMapUv),b.push(S.specularMapUv),b.push(S.specularColorMapUv),b.push(S.specularIntensityMapUv),b.push(S.transmissionMapUv),b.push(S.thicknessMapUv),b.push(S.combine),b.push(S.fogExp2),b.push(S.sizeAttenuation),b.push(S.morphTargetsCount),b.push(S.morphAttributeCount),b.push(S.numDirLights),b.push(S.numPointLights),b.push(S.numSpotLights),b.push(S.numSpotLightMaps),b.push(S.numHemiLights),b.push(S.numRectAreaLights),b.push(S.numDirLightShadows),b.push(S.numPointLightShadows),b.push(S.numSpotLightShadows),b.push(S.numSpotLightShadowsWithMaps),b.push(S.numLightProbes),b.push(S.shadowMapType),b.push(S.toneMapping),b.push(S.numClippingPlanes),b.push(S.numClipIntersection),b.push(S.depthPacking)}function y(b,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),S.gradientMap&&a.enable(22),b.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),b.push(a.mask)}function _(b){let S=m[b.type],D;if(S){let B=wi[S];D=C0.clone(B.uniforms)}else D=b.uniforms;return D}function A(b,S){let D;for(let B=0,V=f.length;B<V;B++){let X=f[B];if(X.cacheKey===S){D=X,++D.usedTimes;break}}return D===void 0&&(D=new Qw(i,S,b,s),f.push(D)),D}function T(b){if(--b.usedTimes===0){let S=f.indexOf(b);f[S]=f[f.length-1],f.pop(),b.destroy()}}function E(b){l.remove(b)}function P(){l.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:_,acquireProgram:A,releaseProgram:T,releaseShaderCache:E,programs:f,dispose:P}}function nT(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function r(o,a,l){i.get(o)[a]=l}function s(){i=new WeakMap}return{has:e,get:t,remove:n,update:r,dispose:s}}function iT(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function t_(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function n_(){let i=[],e=0,t=[],n=[],r=[];function s(){e=0,t.length=0,n.length=0,r.length=0}function o(u,d,h,m,x,g){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:h,groupOrder:m,renderOrder:u.renderOrder,z:x,group:g},i[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=h,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=x,p.group=g),e++,p}function a(u,d,h,m,x,g){let p=o(u,d,h,m,x,g);h.transmission>0?n.push(p):h.transparent===!0?r.push(p):t.push(p)}function l(u,d,h,m,x,g){let p=o(u,d,h,m,x,g);h.transmission>0?n.unshift(p):h.transparent===!0?r.unshift(p):t.unshift(p)}function c(u,d){t.length>1&&t.sort(u||iT),n.length>1&&n.sort(d||t_),r.length>1&&r.sort(d||t_)}function f(){for(let u=e,d=i.length;u<d;u++){let h=i[u];if(h.id===null)break;h.id=null,h.object=null,h.geometry=null,h.material=null,h.group=null}}return{opaque:t,transmissive:n,transparent:r,init:s,push:a,unshift:l,finish:f,sort:c}}function rT(){let i=new WeakMap;function e(n,r){let s=i.get(n),o;return s===void 0?(o=new n_,i.set(n,[o])):r>=s.length?(o=new n_,s.push(o)):o=s[r],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function sT(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new R,color:new be};break;case"SpotLight":t={position:new R,direction:new R,color:new be,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new R,color:new be,distance:0,decay:0};break;case"HemisphereLight":t={direction:new R,skyColor:new be,groundColor:new be};break;case"RectAreaLight":t={color:new be,position:new R,halfWidth:new R,halfHeight:new R};break}return i[e.id]=t,t}}}function oT(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var aT=0;function lT(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function cT(i){let e=new sT,t=oT(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new R);let r=new R,s=new Ie,o=new Ie;function a(c){let f=0,u=0,d=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let h=0,m=0,x=0,g=0,p=0,M=0,y=0,_=0,A=0,T=0,E=0;c.sort(lT);for(let b=0,S=c.length;b<S;b++){let D=c[b],B=D.color,V=D.intensity,X=D.distance,N=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)f+=B.r*V,u+=B.g*V,d+=B.b*V;else if(D.isLightProbe){for(let I=0;I<9;I++)n.probe[I].addScaledVector(D.sh.coefficients[I],V);E++}else if(D.isDirectionalLight){let I=e.get(D);if(I.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let H=D.shadow,k=t.get(D);k.shadowIntensity=H.intensity,k.shadowBias=H.bias,k.shadowNormalBias=H.normalBias,k.shadowRadius=H.radius,k.shadowMapSize=H.mapSize,n.directionalShadow[h]=k,n.directionalShadowMap[h]=N,n.directionalShadowMatrix[h]=D.shadow.matrix,M++}n.directional[h]=I,h++}else if(D.isSpotLight){let I=e.get(D);I.position.setFromMatrixPosition(D.matrixWorld),I.color.copy(B).multiplyScalar(V),I.distance=X,I.coneCos=Math.cos(D.angle),I.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),I.decay=D.decay,n.spot[x]=I;let H=D.shadow;if(D.map&&(n.spotLightMap[A]=D.map,A++,H.updateMatrices(D),D.castShadow&&T++),n.spotLightMatrix[x]=H.matrix,D.castShadow){let k=t.get(D);k.shadowIntensity=H.intensity,k.shadowBias=H.bias,k.shadowNormalBias=H.normalBias,k.shadowRadius=H.radius,k.shadowMapSize=H.mapSize,n.spotShadow[x]=k,n.spotShadowMap[x]=N,_++}x++}else if(D.isRectAreaLight){let I=e.get(D);I.color.copy(B).multiplyScalar(V),I.halfWidth.set(D.width*.5,0,0),I.halfHeight.set(0,D.height*.5,0),n.rectArea[g]=I,g++}else if(D.isPointLight){let I=e.get(D);if(I.color.copy(D.color).multiplyScalar(D.intensity),I.distance=D.distance,I.decay=D.decay,D.castShadow){let H=D.shadow,k=t.get(D);k.shadowIntensity=H.intensity,k.shadowBias=H.bias,k.shadowNormalBias=H.normalBias,k.shadowRadius=H.radius,k.shadowMapSize=H.mapSize,k.shadowCameraNear=H.camera.near,k.shadowCameraFar=H.camera.far,n.pointShadow[m]=k,n.pointShadowMap[m]=N,n.pointShadowMatrix[m]=D.shadow.matrix,y++}n.point[m]=I,m++}else if(D.isHemisphereLight){let I=e.get(D);I.skyColor.copy(D.color).multiplyScalar(V),I.groundColor.copy(D.groundColor).multiplyScalar(V),n.hemi[p]=I,p++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ue.LTC_FLOAT_1,n.rectAreaLTC2=ue.LTC_FLOAT_2):(n.rectAreaLTC1=ue.LTC_HALF_1,n.rectAreaLTC2=ue.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=u,n.ambient[2]=d;let P=n.hash;(P.directionalLength!==h||P.pointLength!==m||P.spotLength!==x||P.rectAreaLength!==g||P.hemiLength!==p||P.numDirectionalShadows!==M||P.numPointShadows!==y||P.numSpotShadows!==_||P.numSpotMaps!==A||P.numLightProbes!==E)&&(n.directional.length=h,n.spot.length=x,n.rectArea.length=g,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=_+A-T,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=E,P.directionalLength=h,P.pointLength=m,P.spotLength=x,P.rectAreaLength=g,P.hemiLength=p,P.numDirectionalShadows=M,P.numPointShadows=y,P.numSpotShadows=_,P.numSpotMaps=A,P.numLightProbes=E,n.version=aT++)}function l(c,f){let u=0,d=0,h=0,m=0,x=0,g=f.matrixWorldInverse;for(let p=0,M=c.length;p<M;p++){let y=c[p];if(y.isDirectionalLight){let _=n.directional[u];_.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(r),_.direction.transformDirection(g),u++}else if(y.isSpotLight){let _=n.spot[h];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),_.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(r),_.direction.transformDirection(g),h++}else if(y.isRectAreaLight){let _=n.rectArea[m];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),o.identity(),s.copy(y.matrixWorld),s.premultiply(g),o.extractRotation(s),_.halfWidth.set(y.width*.5,0,0),_.halfHeight.set(0,y.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),m++}else if(y.isPointLight){let _=n.point[d];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),d++}else if(y.isHemisphereLight){let _=n.hemi[x];_.direction.setFromMatrixPosition(y.matrixWorld),_.direction.transformDirection(g),x++}}}return{setup:a,setupView:l,state:n}}function i_(i){let e=new cT(i),t=[],n=[];function r(f){c.camera=f,t.length=0,n.length=0}function s(f){t.push(f)}function o(f){n.push(f)}function a(){e.setup(t)}function l(f){e.setupView(t,f)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:r,state:c,setupLights:a,setupLightsView:l,pushLight:s,pushShadow:o}}function uT(i){let e=new WeakMap;function t(r,s=0){let o=e.get(r),a;return o===void 0?(a=new i_(i),e.set(r,[a])):s>=o.length?(a=new i_(i),o.push(a)):a=o[s],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var fT=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,dT=`uniform sampler2D shadow_pass;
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
}`;function hT(i,e,t){let n=new ao,r=new le,s=new le,o=new et,a=new Yc({depthPacking:g0}),l=new Kc,c={},f=t.maxTextureSize,u={[In]:sn,[sn]:In,[fn]:fn},d=new Ln({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new le},radius:{value:4}},vertexShader:fT,fragmentShader:dT}),h=d.clone();h.defines.HORIZONTAL_PASS=1;let m=new Ft;m.setAttribute("position",new Rt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new it(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=np;let p=this.type;this.render=function(T,E,P){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;let b=i.getRenderTarget(),S=i.getActiveCubeFace(),D=i.getActiveMipmapLevel(),B=i.state;B.setBlending(ji),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let V=p!==Si&&this.type===Si,X=p===Si&&this.type!==Si;for(let N=0,I=T.length;N<I;N++){let H=T[N],k=H.shadow;if(k===void 0){console.warn("THREE.WebGLShadowMap:",H,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;r.copy(k.mapSize);let K=k.getFrameExtents();if(r.multiply(K),s.copy(k.mapSize),(r.x>f||r.y>f)&&(r.x>f&&(s.x=Math.floor(f/K.x),r.x=s.x*K.x,k.mapSize.x=s.x),r.y>f&&(s.y=Math.floor(f/K.y),r.y=s.y*K.y,k.mapSize.y=s.y)),k.map===null||V===!0||X===!0){let ce=this.type!==Si?{minFilter:nn,magFilter:nn}:{};k.map!==null&&k.map.dispose(),k.map=new Wn(r.x,r.y,ce),k.map.texture.name=H.name+".shadowMap",k.camera.updateProjectionMatrix()}i.setRenderTarget(k.map),i.clear();let Z=k.getViewportCount();for(let ce=0;ce<Z;ce++){let Ee=k.getViewport(ce);o.set(s.x*Ee.x,s.y*Ee.y,s.x*Ee.z,s.y*Ee.w),B.viewport(o),k.updateMatrices(H,ce),n=k.getFrustum(),_(E,P,k.camera,H,this.type)}k.isPointLightShadow!==!0&&this.type===Si&&M(k,P),k.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(b,S,D)};function M(T,E){let P=e.update(x);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,h.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,h.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new Wn(r.x,r.y)),d.uniforms.shadow_pass.value=T.map.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(E,null,P,d,x,null),h.uniforms.shadow_pass.value=T.mapPass.texture,h.uniforms.resolution.value=T.mapSize,h.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(E,null,P,h,x,null)}function y(T,E,P,b){let S=null,D=P.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(D!==void 0)S=D;else if(S=P.isPointLight===!0?l:a,i.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){let B=S.uuid,V=E.uuid,X=c[B];X===void 0&&(X={},c[B]=X);let N=X[V];N===void 0&&(N=S.clone(),X[V]=N,E.addEventListener("dispose",A)),S=N}if(S.visible=E.visible,S.wireframe=E.wireframe,b===Si?S.side=E.shadowSide!==null?E.shadowSide:E.side:S.side=E.shadowSide!==null?E.shadowSide:u[E.side],S.alphaMap=E.alphaMap,S.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,S.map=E.map,S.clipShadows=E.clipShadows,S.clippingPlanes=E.clippingPlanes,S.clipIntersection=E.clipIntersection,S.displacementMap=E.displacementMap,S.displacementScale=E.displacementScale,S.displacementBias=E.displacementBias,S.wireframeLinewidth=E.wireframeLinewidth,S.linewidth=E.linewidth,P.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let B=i.properties.get(S);B.light=P}return S}function _(T,E,P,b,S){if(T.visible===!1)return;if(T.layers.test(E.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&S===Si)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,T.matrixWorld);let V=e.update(T),X=T.material;if(Array.isArray(X)){let N=V.groups;for(let I=0,H=N.length;I<H;I++){let k=N[I],K=X[k.materialIndex];if(K&&K.visible){let Z=y(T,K,b,S);T.onBeforeShadow(i,T,E,P,V,Z,k),i.renderBufferDirect(P,null,V,Z,T,k),T.onAfterShadow(i,T,E,P,V,Z,k)}}}else if(X.visible){let N=y(T,X,b,S);T.onBeforeShadow(i,T,E,P,V,N,null),i.renderBufferDirect(P,null,V,N,T,null),T.onAfterShadow(i,T,E,P,V,N,null)}}let B=T.children;for(let V=0,X=B.length;V<X;V++)_(B[V],E,P,b,S)}function A(T){T.target.removeEventListener("dispose",A);for(let P in c){let b=c[P],S=T.target.uuid;S in b&&(b[S].dispose(),delete b[S])}}}var pT={[ru]:su,[ou]:cu,[au]:uu,[Hr]:lu,[su]:ru,[cu]:ou,[uu]:au,[lu]:Hr};function mT(i,e){function t(){let U=!1,se=new et,ae=null,xe=new et(0,0,0,0);return{setMask:function(ne){ae!==ne&&!U&&(i.colorMask(ne,ne,ne,ne),ae=ne)},setLocked:function(ne){U=ne},setClear:function(ne,J,ve,ze,gt){gt===!0&&(ne*=ze,J*=ze,ve*=ze),se.set(ne,J,ve,ze),xe.equals(se)===!1&&(i.clearColor(ne,J,ve,ze),xe.copy(se))},reset:function(){U=!1,ae=null,xe.set(-1,0,0,0)}}}function n(){let U=!1,se=!1,ae=null,xe=null,ne=null;return{setReversed:function(J){if(se!==J){let ve=e.get("EXT_clip_control");J?ve.clipControlEXT(ve.LOWER_LEFT_EXT,ve.ZERO_TO_ONE_EXT):ve.clipControlEXT(ve.LOWER_LEFT_EXT,ve.NEGATIVE_ONE_TO_ONE_EXT),se=J;let ze=ne;ne=null,this.setClear(ze)}},getReversed:function(){return se},setTest:function(J){J?Q(i.DEPTH_TEST):pe(i.DEPTH_TEST)},setMask:function(J){ae!==J&&!U&&(i.depthMask(J),ae=J)},setFunc:function(J){if(se&&(J=pT[J]),xe!==J){switch(J){case ru:i.depthFunc(i.NEVER);break;case su:i.depthFunc(i.ALWAYS);break;case ou:i.depthFunc(i.LESS);break;case Hr:i.depthFunc(i.LEQUAL);break;case au:i.depthFunc(i.EQUAL);break;case lu:i.depthFunc(i.GEQUAL);break;case cu:i.depthFunc(i.GREATER);break;case uu:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}xe=J}},setLocked:function(J){U=J},setClear:function(J){ne!==J&&(se&&(J=1-J),i.clearDepth(J),ne=J)},reset:function(){U=!1,ae=null,xe=null,ne=null,se=!1}}}function r(){let U=!1,se=null,ae=null,xe=null,ne=null,J=null,ve=null,ze=null,gt=null;return{setTest:function(rt){U||(rt?Q(i.STENCIL_TEST):pe(i.STENCIL_TEST))},setMask:function(rt){se!==rt&&!U&&(i.stencilMask(rt),se=rt)},setFunc:function(rt,Di,ui){(ae!==rt||xe!==Di||ne!==ui)&&(i.stencilFunc(rt,Di,ui),ae=rt,xe=Di,ne=ui)},setOp:function(rt,Di,ui){(J!==rt||ve!==Di||ze!==ui)&&(i.stencilOp(rt,Di,ui),J=rt,ve=Di,ze=ui)},setLocked:function(rt){U=rt},setClear:function(rt){gt!==rt&&(i.clearStencil(rt),gt=rt)},reset:function(){U=!1,se=null,ae=null,xe=null,ne=null,J=null,ve=null,ze=null,gt=null}}}let s=new t,o=new n,a=new r,l=new WeakMap,c=new WeakMap,f={},u={},d=new WeakMap,h=[],m=null,x=!1,g=null,p=null,M=null,y=null,_=null,A=null,T=null,E=new be(0,0,0),P=0,b=!1,S=null,D=null,B=null,V=null,X=null,N=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),I=!1,H=0,k=i.getParameter(i.VERSION);k.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(k)[1]),I=H>=1):k.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),I=H>=2);let K=null,Z={},ce=i.getParameter(i.SCISSOR_BOX),Ee=i.getParameter(i.VIEWPORT),Ce=new et().fromArray(ce),Xe=new et().fromArray(Ee);function je(U,se,ae,xe){let ne=new Uint8Array(4),J=i.createTexture();i.bindTexture(U,J),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ve=0;ve<ae;ve++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(se,0,i.RGBA,1,1,xe,0,i.RGBA,i.UNSIGNED_BYTE,ne):i.texImage2D(se+ve,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ne);return J}let $={};$[i.TEXTURE_2D]=je(i.TEXTURE_2D,i.TEXTURE_2D,1),$[i.TEXTURE_CUBE_MAP]=je(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),$[i.TEXTURE_2D_ARRAY]=je(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),$[i.TEXTURE_3D]=je(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Q(i.DEPTH_TEST),o.setFunc(Hr),De(!1),_e(tp),Q(i.CULL_FACE),mt(ji);function Q(U){f[U]!==!0&&(i.enable(U),f[U]=!0)}function pe(U){f[U]!==!1&&(i.disable(U),f[U]=!1)}function Le(U,se){return u[U]!==se?(i.bindFramebuffer(U,se),u[U]=se,U===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=se),U===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=se),!0):!1}function Me(U,se){let ae=h,xe=!1;if(U){ae=d.get(se),ae===void 0&&(ae=[],d.set(se,ae));let ne=U.textures;if(ae.length!==ne.length||ae[0]!==i.COLOR_ATTACHMENT0){for(let J=0,ve=ne.length;J<ve;J++)ae[J]=i.COLOR_ATTACHMENT0+J;ae.length=ne.length,xe=!0}}else ae[0]!==i.BACK&&(ae[0]=i.BACK,xe=!0);xe&&i.drawBuffers(ae)}function We(U){return m!==U?(i.useProgram(U),m=U,!0):!1}let It={[pr]:i.FUNC_ADD,[Hx]:i.FUNC_SUBTRACT,[Vx]:i.FUNC_REVERSE_SUBTRACT};It[Gx]=i.MIN,It[Wx]=i.MAX;let L={[qx]:i.ZERO,[Xx]:i.ONE,[$x]:i.SRC_COLOR,[Lc]:i.SRC_ALPHA,[Qx]:i.SRC_ALPHA_SATURATE,[jx]:i.DST_COLOR,[Kx]:i.DST_ALPHA,[Yx]:i.ONE_MINUS_SRC_COLOR,[Dc]:i.ONE_MINUS_SRC_ALPHA,[Jx]:i.ONE_MINUS_DST_COLOR,[Zx]:i.ONE_MINUS_DST_ALPHA,[e0]:i.CONSTANT_COLOR,[t0]:i.ONE_MINUS_CONSTANT_COLOR,[n0]:i.CONSTANT_ALPHA,[i0]:i.ONE_MINUS_CONSTANT_ALPHA};function mt(U,se,ae,xe,ne,J,ve,ze,gt,rt){if(U===ji){x===!0&&(pe(i.BLEND),x=!1);return}if(x===!1&&(Q(i.BLEND),x=!0),U!==zx){if(U!==g||rt!==b){if((p!==pr||_!==pr)&&(i.blendEquation(i.FUNC_ADD),p=pr,_=pr),rt)switch(U){case zr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ka:i.blendFunc(i.ONE,i.ONE);break;case ip:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case rp:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case zr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ka:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case ip:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case rp:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}M=null,y=null,A=null,T=null,E.set(0,0,0),P=0,g=U,b=rt}return}ne=ne||se,J=J||ae,ve=ve||xe,(se!==p||ne!==_)&&(i.blendEquationSeparate(It[se],It[ne]),p=se,_=ne),(ae!==M||xe!==y||J!==A||ve!==T)&&(i.blendFuncSeparate(L[ae],L[xe],L[J],L[ve]),M=ae,y=xe,A=J,T=ve),(ze.equals(E)===!1||gt!==P)&&(i.blendColor(ze.r,ze.g,ze.b,gt),E.copy(ze),P=gt),g=U,b=!1}function Be(U,se){U.side===fn?pe(i.CULL_FACE):Q(i.CULL_FACE);let ae=U.side===sn;se&&(ae=!ae),De(ae),U.blending===zr&&U.transparent===!1?mt(ji):mt(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),s.setMask(U.colorWrite);let xe=U.stencilWrite;a.setTest(xe),xe&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),ge(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Q(i.SAMPLE_ALPHA_TO_COVERAGE):pe(i.SAMPLE_ALPHA_TO_COVERAGE)}function De(U){S!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),S=U)}function _e(U){U!==Ox?(Q(i.CULL_FACE),U!==D&&(U===tp?i.cullFace(i.BACK):U===kx?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):pe(i.CULL_FACE),D=U}function ot(U){U!==B&&(I&&i.lineWidth(U),B=U)}function ge(U,se,ae){U?(Q(i.POLYGON_OFFSET_FILL),(V!==se||X!==ae)&&(i.polygonOffset(se,ae),V=se,X=ae)):pe(i.POLYGON_OFFSET_FILL)}function Ue(U){U?Q(i.SCISSOR_TEST):pe(i.SCISSOR_TEST)}function yt(U){U===void 0&&(U=i.TEXTURE0+N-1),K!==U&&(i.activeTexture(U),K=U)}function bt(U,se,ae){ae===void 0&&(K===null?ae=i.TEXTURE0+N-1:ae=K);let xe=Z[ae];xe===void 0&&(xe={type:void 0,texture:void 0},Z[ae]=xe),(xe.type!==U||xe.texture!==se)&&(K!==ae&&(i.activeTexture(ae),K=ae),i.bindTexture(U,se||$[U]),xe.type=U,xe.texture=se)}function C(){let U=Z[K];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function v(){try{i.compressedTexImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function z(){try{i.compressedTexImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function j(){try{i.texSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function te(){try{i.texSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Y(){try{i.compressedTexSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ae(){try{i.compressedTexSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function oe(){try{i.texStorage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Se(){try{i.texStorage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function we(){try{i.texImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function re(){try{i.texImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function he(U){Ce.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),Ce.copy(U))}function Fe(U){Xe.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),Xe.copy(U))}function Te(U,se){let ae=c.get(se);ae===void 0&&(ae=new WeakMap,c.set(se,ae));let xe=ae.get(U);xe===void 0&&(xe=i.getUniformBlockIndex(se,U.name),ae.set(U,xe))}function fe(U,se){let xe=c.get(se).get(U);l.get(se)!==xe&&(i.uniformBlockBinding(se,xe,U.__bindingPointIndex),l.set(se,xe))}function Ve(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},K=null,Z={},u={},d=new WeakMap,h=[],m=null,x=!1,g=null,p=null,M=null,y=null,_=null,A=null,T=null,E=new be(0,0,0),P=0,b=!1,S=null,D=null,B=null,V=null,X=null,Ce.set(0,0,i.canvas.width,i.canvas.height),Xe.set(0,0,i.canvas.width,i.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:Q,disable:pe,bindFramebuffer:Le,drawBuffers:Me,useProgram:We,setBlending:mt,setMaterial:Be,setFlipSided:De,setCullFace:_e,setLineWidth:ot,setPolygonOffset:ge,setScissorTest:Ue,activeTexture:yt,bindTexture:bt,unbindTexture:C,compressedTexImage2D:v,compressedTexImage3D:z,texImage2D:we,texImage3D:re,updateUBOMapping:Te,uniformBlockBinding:fe,texStorage2D:oe,texStorage3D:Se,texSubImage2D:j,texSubImage3D:te,compressedTexSubImage2D:Y,compressedTexSubImage3D:Ae,scissor:he,viewport:Fe,reset:Ve}}function gT(i,e,t,n,r,s,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new le,f=new WeakMap,u,d=new WeakMap,h=!1;try{h=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(C,v){return h?new OffscreenCanvas(C,v):eo("canvas")}function x(C,v,z){let j=1,te=bt(C);if((te.width>z||te.height>z)&&(j=z/Math.max(te.width,te.height)),j<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let Y=Math.floor(j*te.width),Ae=Math.floor(j*te.height);u===void 0&&(u=m(Y,Ae));let oe=v?m(Y,Ae):u;return oe.width=Y,oe.height=Ae,oe.getContext("2d").drawImage(C,0,0,Y,Ae),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+Y+"x"+Ae+")."),oe}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),C;return C}function g(C){return C.generateMipmaps}function p(C){i.generateMipmap(C)}function M(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(C,v,z,j,te=!1){if(C!==null){if(i[C]!==void 0)return i[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let Y=v;if(v===i.RED&&(z===i.FLOAT&&(Y=i.R32F),z===i.HALF_FLOAT&&(Y=i.R16F),z===i.UNSIGNED_BYTE&&(Y=i.R8)),v===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.R8UI),z===i.UNSIGNED_SHORT&&(Y=i.R16UI),z===i.UNSIGNED_INT&&(Y=i.R32UI),z===i.BYTE&&(Y=i.R8I),z===i.SHORT&&(Y=i.R16I),z===i.INT&&(Y=i.R32I)),v===i.RG&&(z===i.FLOAT&&(Y=i.RG32F),z===i.HALF_FLOAT&&(Y=i.RG16F),z===i.UNSIGNED_BYTE&&(Y=i.RG8)),v===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RG8UI),z===i.UNSIGNED_SHORT&&(Y=i.RG16UI),z===i.UNSIGNED_INT&&(Y=i.RG32UI),z===i.BYTE&&(Y=i.RG8I),z===i.SHORT&&(Y=i.RG16I),z===i.INT&&(Y=i.RG32I)),v===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RGB8UI),z===i.UNSIGNED_SHORT&&(Y=i.RGB16UI),z===i.UNSIGNED_INT&&(Y=i.RGB32UI),z===i.BYTE&&(Y=i.RGB8I),z===i.SHORT&&(Y=i.RGB16I),z===i.INT&&(Y=i.RGB32I)),v===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(Y=i.RGBA16UI),z===i.UNSIGNED_INT&&(Y=i.RGBA32UI),z===i.BYTE&&(Y=i.RGBA8I),z===i.SHORT&&(Y=i.RGBA16I),z===i.INT&&(Y=i.RGBA32I)),v===i.RGB&&(z===i.UNSIGNED_INT_5_9_9_9_REV&&(Y=i.RGB9_E5),z===i.UNSIGNED_INT_10F_11F_11F_REV&&(Y=i.R11F_G11F_B10F)),v===i.RGBA){let Ae=te?ua:Ze.getTransfer(j);z===i.FLOAT&&(Y=i.RGBA32F),z===i.HALF_FLOAT&&(Y=i.RGBA16F),z===i.UNSIGNED_BYTE&&(Y=Ae===ct?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT_4_4_4_4&&(Y=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(Y=i.RGB5_A1)}return(Y===i.R16F||Y===i.R32F||Y===i.RG16F||Y===i.RG32F||Y===i.RGBA16F||Y===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function _(C,v){let z;return C?v===null||v===bi||v===_o?z=i.DEPTH24_STENCIL8:v===qn?z=i.DEPTH32F_STENCIL8:v===go&&(z=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===bi||v===_o?z=i.DEPTH_COMPONENT24:v===qn?z=i.DEPTH_COMPONENT32F:v===go&&(z=i.DEPTH_COMPONENT16),z}function A(C,v){return g(C)===!0||C.isFramebufferTexture&&C.minFilter!==nn&&C.minFilter!==gn?Math.log2(Math.max(v.width,v.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?v.mipmaps.length:1}function T(C){let v=C.target;v.removeEventListener("dispose",T),P(v),v.isVideoTexture&&f.delete(v)}function E(C){let v=C.target;v.removeEventListener("dispose",E),S(v)}function P(C){let v=n.get(C);if(v.__webglInit===void 0)return;let z=C.source,j=d.get(z);if(j){let te=j[v.__cacheKey];te.usedTimes--,te.usedTimes===0&&b(C),Object.keys(j).length===0&&d.delete(z)}n.remove(C)}function b(C){let v=n.get(C);i.deleteTexture(v.__webglTexture);let z=C.source,j=d.get(z);delete j[v.__cacheKey],o.memory.textures--}function S(C){let v=n.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),n.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(v.__webglFramebuffer[j]))for(let te=0;te<v.__webglFramebuffer[j].length;te++)i.deleteFramebuffer(v.__webglFramebuffer[j][te]);else i.deleteFramebuffer(v.__webglFramebuffer[j]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[j])}else{if(Array.isArray(v.__webglFramebuffer))for(let j=0;j<v.__webglFramebuffer.length;j++)i.deleteFramebuffer(v.__webglFramebuffer[j]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let j=0;j<v.__webglColorRenderbuffer.length;j++)v.__webglColorRenderbuffer[j]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[j]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let z=C.textures;for(let j=0,te=z.length;j<te;j++){let Y=n.get(z[j]);Y.__webglTexture&&(i.deleteTexture(Y.__webglTexture),o.memory.textures--),n.remove(z[j])}n.remove(C)}let D=0;function B(){D=0}function V(){let C=D;return C>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+r.maxTextures),D+=1,C}function X(C){let v=[];return v.push(C.wrapS),v.push(C.wrapT),v.push(C.wrapR||0),v.push(C.magFilter),v.push(C.minFilter),v.push(C.anisotropy),v.push(C.internalFormat),v.push(C.format),v.push(C.type),v.push(C.generateMipmaps),v.push(C.premultiplyAlpha),v.push(C.flipY),v.push(C.unpackAlignment),v.push(C.colorSpace),v.join()}function N(C,v){let z=n.get(C);if(C.isVideoTexture&&Ue(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&z.__version!==C.version){let j=C.image;if(j===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(j.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{$(z,C,v);return}}else C.isExternalTexture&&(z.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+v)}function I(C,v){let z=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&z.__version!==C.version){$(z,C,v);return}t.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+v)}function H(C,v){let z=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&z.__version!==C.version){$(z,C,v);return}t.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+v)}function k(C,v){let z=n.get(C);if(C.version>0&&z.__version!==C.version){Q(z,C,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+v)}let K={[mi]:i.REPEAT,[hi]:i.CLAMP_TO_EDGE,[Js]:i.MIRRORED_REPEAT},Z={[nn]:i.NEAREST,[pu]:i.NEAREST_MIPMAP_NEAREST,[Qr]:i.NEAREST_MIPMAP_LINEAR,[gn]:i.LINEAR,[mo]:i.LINEAR_MIPMAP_NEAREST,[oi]:i.LINEAR_MIPMAP_LINEAR},ce={[_0]:i.NEVER,[w0]:i.ALWAYS,[y0]:i.LESS,[pp]:i.LEQUAL,[v0]:i.EQUAL,[b0]:i.GEQUAL,[M0]:i.GREATER,[S0]:i.NOTEQUAL};function Ee(C,v){if(v.type===qn&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===gn||v.magFilter===mo||v.magFilter===Qr||v.magFilter===oi||v.minFilter===gn||v.minFilter===mo||v.minFilter===Qr||v.minFilter===oi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(C,i.TEXTURE_WRAP_S,K[v.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,K[v.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,K[v.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,Z[v.magFilter]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,Z[v.minFilter]),v.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,ce[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===nn||v.minFilter!==Qr&&v.minFilter!==oi||v.type===qn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");i.texParameterf(C,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,r.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function Ce(C,v){let z=!1;C.__webglInit===void 0&&(C.__webglInit=!0,v.addEventListener("dispose",T));let j=v.source,te=d.get(j);te===void 0&&(te={},d.set(j,te));let Y=X(v);if(Y!==C.__cacheKey){te[Y]===void 0&&(te[Y]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,z=!0),te[Y].usedTimes++;let Ae=te[C.__cacheKey];Ae!==void 0&&(te[C.__cacheKey].usedTimes--,Ae.usedTimes===0&&b(v)),C.__cacheKey=Y,C.__webglTexture=te[Y].texture}return z}function Xe(C,v,z){return Math.floor(Math.floor(C/z)/v)}function je(C,v,z,j){let Y=C.updateRanges;if(Y.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,z,j,v.data);else{Y.sort((re,he)=>re.start-he.start);let Ae=0;for(let re=1;re<Y.length;re++){let he=Y[Ae],Fe=Y[re],Te=he.start+he.count,fe=Xe(Fe.start,v.width,4),Ve=Xe(he.start,v.width,4);Fe.start<=Te+1&&fe===Ve&&Xe(Fe.start+Fe.count-1,v.width,4)===fe?he.count=Math.max(he.count,Fe.start+Fe.count-he.start):(++Ae,Y[Ae]=Fe)}Y.length=Ae+1;let oe=i.getParameter(i.UNPACK_ROW_LENGTH),Se=i.getParameter(i.UNPACK_SKIP_PIXELS),we=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let re=0,he=Y.length;re<he;re++){let Fe=Y[re],Te=Math.floor(Fe.start/4),fe=Math.ceil(Fe.count/4),Ve=Te%v.width,U=Math.floor(Te/v.width),se=fe,ae=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ve),i.pixelStorei(i.UNPACK_SKIP_ROWS,U),t.texSubImage2D(i.TEXTURE_2D,0,Ve,U,se,ae,z,j,v.data)}C.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,oe),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Se),i.pixelStorei(i.UNPACK_SKIP_ROWS,we)}}function $(C,v,z){let j=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(j=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(j=i.TEXTURE_3D);let te=Ce(C,v),Y=v.source;t.bindTexture(j,C.__webglTexture,i.TEXTURE0+z);let Ae=n.get(Y);if(Y.version!==Ae.__version||te===!0){t.activeTexture(i.TEXTURE0+z);let oe=Ze.getPrimaries(Ze.workingColorSpace),Se=v.colorSpace===Qi?null:Ze.getPrimaries(v.colorSpace),we=v.colorSpace===Qi||oe===Se?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we);let re=x(v.image,!1,r.maxTextureSize);re=yt(v,re);let he=s.convert(v.format,v.colorSpace),Fe=s.convert(v.type),Te=y(v.internalFormat,he,Fe,v.colorSpace,v.isVideoTexture);Ee(j,v);let fe,Ve=v.mipmaps,U=v.isVideoTexture!==!0,se=Ae.__version===void 0||te===!0,ae=Y.dataReady,xe=A(v,re);if(v.isDepthTexture)Te=_(v.format===yo,v.type),se&&(U?t.texStorage2D(i.TEXTURE_2D,1,Te,re.width,re.height):t.texImage2D(i.TEXTURE_2D,0,Te,re.width,re.height,0,he,Fe,null));else if(v.isDataTexture)if(Ve.length>0){U&&se&&t.texStorage2D(i.TEXTURE_2D,xe,Te,Ve[0].width,Ve[0].height);for(let ne=0,J=Ve.length;ne<J;ne++)fe=Ve[ne],U?ae&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,fe.width,fe.height,he,Fe,fe.data):t.texImage2D(i.TEXTURE_2D,ne,Te,fe.width,fe.height,0,he,Fe,fe.data);v.generateMipmaps=!1}else U?(se&&t.texStorage2D(i.TEXTURE_2D,xe,Te,re.width,re.height),ae&&je(v,re,he,Fe)):t.texImage2D(i.TEXTURE_2D,0,Te,re.width,re.height,0,he,Fe,re.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){U&&se&&t.texStorage3D(i.TEXTURE_2D_ARRAY,xe,Te,Ve[0].width,Ve[0].height,re.depth);for(let ne=0,J=Ve.length;ne<J;ne++)if(fe=Ve[ne],v.format!==Un)if(he!==null)if(U){if(ae)if(v.layerUpdates.size>0){let ve=Sp(fe.width,fe.height,v.format,v.type);for(let ze of v.layerUpdates){let gt=fe.data.subarray(ze*ve/fe.data.BYTES_PER_ELEMENT,(ze+1)*ve/fe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,ze,fe.width,fe.height,1,he,gt)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,fe.width,fe.height,re.depth,he,fe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ne,Te,fe.width,fe.height,re.depth,0,fe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else U?ae&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,fe.width,fe.height,re.depth,he,Fe,fe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ne,Te,fe.width,fe.height,re.depth,0,he,Fe,fe.data)}else{U&&se&&t.texStorage2D(i.TEXTURE_2D,xe,Te,Ve[0].width,Ve[0].height);for(let ne=0,J=Ve.length;ne<J;ne++)fe=Ve[ne],v.format!==Un?he!==null?U?ae&&t.compressedTexSubImage2D(i.TEXTURE_2D,ne,0,0,fe.width,fe.height,he,fe.data):t.compressedTexImage2D(i.TEXTURE_2D,ne,Te,fe.width,fe.height,0,fe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):U?ae&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,fe.width,fe.height,he,Fe,fe.data):t.texImage2D(i.TEXTURE_2D,ne,Te,fe.width,fe.height,0,he,Fe,fe.data)}else if(v.isDataArrayTexture)if(U){if(se&&t.texStorage3D(i.TEXTURE_2D_ARRAY,xe,Te,re.width,re.height,re.depth),ae)if(v.layerUpdates.size>0){let ne=Sp(re.width,re.height,v.format,v.type);for(let J of v.layerUpdates){let ve=re.data.subarray(J*ne/re.data.BYTES_PER_ELEMENT,(J+1)*ne/re.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,J,re.width,re.height,1,he,Fe,ve)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,re.width,re.height,re.depth,he,Fe,re.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Te,re.width,re.height,re.depth,0,he,Fe,re.data);else if(v.isData3DTexture)U?(se&&t.texStorage3D(i.TEXTURE_3D,xe,Te,re.width,re.height,re.depth),ae&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,re.width,re.height,re.depth,he,Fe,re.data)):t.texImage3D(i.TEXTURE_3D,0,Te,re.width,re.height,re.depth,0,he,Fe,re.data);else if(v.isFramebufferTexture){if(se)if(U)t.texStorage2D(i.TEXTURE_2D,xe,Te,re.width,re.height);else{let ne=re.width,J=re.height;for(let ve=0;ve<xe;ve++)t.texImage2D(i.TEXTURE_2D,ve,Te,ne,J,0,he,Fe,null),ne>>=1,J>>=1}}else if(Ve.length>0){if(U&&se){let ne=bt(Ve[0]);t.texStorage2D(i.TEXTURE_2D,xe,Te,ne.width,ne.height)}for(let ne=0,J=Ve.length;ne<J;ne++)fe=Ve[ne],U?ae&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,he,Fe,fe):t.texImage2D(i.TEXTURE_2D,ne,Te,he,Fe,fe);v.generateMipmaps=!1}else if(U){if(se){let ne=bt(re);t.texStorage2D(i.TEXTURE_2D,xe,Te,ne.width,ne.height)}ae&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,he,Fe,re)}else t.texImage2D(i.TEXTURE_2D,0,Te,he,Fe,re);g(v)&&p(j),Ae.__version=Y.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function Q(C,v,z){if(v.image.length!==6)return;let j=Ce(C,v),te=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+z);let Y=n.get(te);if(te.version!==Y.__version||j===!0){t.activeTexture(i.TEXTURE0+z);let Ae=Ze.getPrimaries(Ze.workingColorSpace),oe=v.colorSpace===Qi?null:Ze.getPrimaries(v.colorSpace),Se=v.colorSpace===Qi||Ae===oe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Se);let we=v.isCompressedTexture||v.image[0].isCompressedTexture,re=v.image[0]&&v.image[0].isDataTexture,he=[];for(let J=0;J<6;J++)!we&&!re?he[J]=x(v.image[J],!0,r.maxCubemapSize):he[J]=re?v.image[J].image:v.image[J],he[J]=yt(v,he[J]);let Fe=he[0],Te=s.convert(v.format,v.colorSpace),fe=s.convert(v.type),Ve=y(v.internalFormat,Te,fe,v.colorSpace),U=v.isVideoTexture!==!0,se=Y.__version===void 0||j===!0,ae=te.dataReady,xe=A(v,Fe);Ee(i.TEXTURE_CUBE_MAP,v);let ne;if(we){U&&se&&t.texStorage2D(i.TEXTURE_CUBE_MAP,xe,Ve,Fe.width,Fe.height);for(let J=0;J<6;J++){ne=he[J].mipmaps;for(let ve=0;ve<ne.length;ve++){let ze=ne[ve];v.format!==Un?Te!==null?U?ae&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,0,0,ze.width,ze.height,Te,ze.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,Ve,ze.width,ze.height,0,ze.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):U?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,0,0,ze.width,ze.height,Te,fe,ze.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve,Ve,ze.width,ze.height,0,Te,fe,ze.data)}}}else{if(ne=v.mipmaps,U&&se){ne.length>0&&xe++;let J=bt(he[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,xe,Ve,J.width,J.height)}for(let J=0;J<6;J++)if(re){U?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,he[J].width,he[J].height,Te,fe,he[J].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Ve,he[J].width,he[J].height,0,Te,fe,he[J].data);for(let ve=0;ve<ne.length;ve++){let gt=ne[ve].image[J].image;U?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,0,0,gt.width,gt.height,Te,fe,gt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,Ve,gt.width,gt.height,0,Te,fe,gt.data)}}else{U?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Te,fe,he[J]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Ve,Te,fe,he[J]);for(let ve=0;ve<ne.length;ve++){let ze=ne[ve];U?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,0,0,Te,fe,ze.image[J]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ve+1,Ve,Te,fe,ze.image[J])}}}g(v)&&p(i.TEXTURE_CUBE_MAP),Y.__version=te.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function pe(C,v,z,j,te,Y){let Ae=s.convert(z.format,z.colorSpace),oe=s.convert(z.type),Se=y(z.internalFormat,Ae,oe,z.colorSpace),we=n.get(v),re=n.get(z);if(re.__renderTarget=v,!we.__hasExternalTextures){let he=Math.max(1,v.width>>Y),Fe=Math.max(1,v.height>>Y);te===i.TEXTURE_3D||te===i.TEXTURE_2D_ARRAY?t.texImage3D(te,Y,Se,he,Fe,v.depth,0,Ae,oe,null):t.texImage2D(te,Y,Se,he,Fe,0,Ae,oe,null)}t.bindFramebuffer(i.FRAMEBUFFER,C),ge(v)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,j,te,re.__webglTexture,0,ot(v)):(te===i.TEXTURE_2D||te>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,j,te,re.__webglTexture,Y),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Le(C,v,z){if(i.bindRenderbuffer(i.RENDERBUFFER,C),v.depthBuffer){let j=v.depthTexture,te=j&&j.isDepthTexture?j.type:null,Y=_(v.stencilBuffer,te),Ae=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,oe=ot(v);ge(v)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,oe,Y,v.width,v.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,oe,Y,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,Y,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ae,i.RENDERBUFFER,C)}else{let j=v.textures;for(let te=0;te<j.length;te++){let Y=j[te],Ae=s.convert(Y.format,Y.colorSpace),oe=s.convert(Y.type),Se=y(Y.internalFormat,Ae,oe,Y.colorSpace),we=ot(v);z&&ge(v)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,we,Se,v.width,v.height):ge(v)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,we,Se,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,Se,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Me(C,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,C),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let j=n.get(v.depthTexture);j.__renderTarget=v,(!j.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),N(v.depthTexture,0);let te=j.__webglTexture,Y=ot(v);if(v.depthTexture.format===Qs)ge(v)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,te,0);else if(v.depthTexture.format===yo)ge(v)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,te,0);else throw new Error("Unknown depthTexture format")}function We(C){let v=n.get(C),z=C.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==C.depthTexture){let j=C.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),j){let te=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,j.removeEventListener("dispose",te)};j.addEventListener("dispose",te),v.__depthDisposeCallback=te}v.__boundDepthTexture=j}if(C.depthTexture&&!v.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");let j=C.texture.mipmaps;j&&j.length>0?Me(v.__webglFramebuffer[0],C):Me(v.__webglFramebuffer,C)}else if(z){v.__webglDepthbuffer=[];for(let j=0;j<6;j++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[j]),v.__webglDepthbuffer[j]===void 0)v.__webglDepthbuffer[j]=i.createRenderbuffer(),Le(v.__webglDepthbuffer[j],C,!1);else{let te=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Y=v.__webglDepthbuffer[j];i.bindRenderbuffer(i.RENDERBUFFER,Y),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,Y)}}else{let j=C.texture.mipmaps;if(j&&j.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),Le(v.__webglDepthbuffer,C,!1);else{let te=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Y=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Y),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,Y)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function It(C,v,z){let j=n.get(C);v!==void 0&&pe(j.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&We(C)}function L(C){let v=C.texture,z=n.get(C),j=n.get(v);C.addEventListener("dispose",E);let te=C.textures,Y=C.isWebGLCubeRenderTarget===!0,Ae=te.length>1;if(Ae||(j.__webglTexture===void 0&&(j.__webglTexture=i.createTexture()),j.__version=v.version,o.memory.textures++),Y){z.__webglFramebuffer=[];for(let oe=0;oe<6;oe++)if(v.mipmaps&&v.mipmaps.length>0){z.__webglFramebuffer[oe]=[];for(let Se=0;Se<v.mipmaps.length;Se++)z.__webglFramebuffer[oe][Se]=i.createFramebuffer()}else z.__webglFramebuffer[oe]=i.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){z.__webglFramebuffer=[];for(let oe=0;oe<v.mipmaps.length;oe++)z.__webglFramebuffer[oe]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(Ae)for(let oe=0,Se=te.length;oe<Se;oe++){let we=n.get(te[oe]);we.__webglTexture===void 0&&(we.__webglTexture=i.createTexture(),o.memory.textures++)}if(C.samples>0&&ge(C)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let oe=0;oe<te.length;oe++){let Se=te[oe];z.__webglColorRenderbuffer[oe]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[oe]);let we=s.convert(Se.format,Se.colorSpace),re=s.convert(Se.type),he=y(Se.internalFormat,we,re,Se.colorSpace,C.isXRRenderTarget===!0),Fe=ot(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,Fe,he,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+oe,i.RENDERBUFFER,z.__webglColorRenderbuffer[oe])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),Le(z.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Y){t.bindTexture(i.TEXTURE_CUBE_MAP,j.__webglTexture),Ee(i.TEXTURE_CUBE_MAP,v);for(let oe=0;oe<6;oe++)if(v.mipmaps&&v.mipmaps.length>0)for(let Se=0;Se<v.mipmaps.length;Se++)pe(z.__webglFramebuffer[oe][Se],C,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,Se);else pe(z.__webglFramebuffer[oe],C,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0);g(v)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ae){for(let oe=0,Se=te.length;oe<Se;oe++){let we=te[oe],re=n.get(we),he=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(he=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(he,re.__webglTexture),Ee(he,we),pe(z.__webglFramebuffer,C,we,i.COLOR_ATTACHMENT0+oe,he,0),g(we)&&p(he)}t.unbindTexture()}else{let oe=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(oe=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(oe,j.__webglTexture),Ee(oe,v),v.mipmaps&&v.mipmaps.length>0)for(let Se=0;Se<v.mipmaps.length;Se++)pe(z.__webglFramebuffer[Se],C,v,i.COLOR_ATTACHMENT0,oe,Se);else pe(z.__webglFramebuffer,C,v,i.COLOR_ATTACHMENT0,oe,0);g(v)&&p(oe),t.unbindTexture()}C.depthBuffer&&We(C)}function mt(C){let v=C.textures;for(let z=0,j=v.length;z<j;z++){let te=v[z];if(g(te)){let Y=M(C),Ae=n.get(te).__webglTexture;t.bindTexture(Y,Ae),p(Y),t.unbindTexture()}}}let Be=[],De=[];function _e(C){if(C.samples>0){if(ge(C)===!1){let v=C.textures,z=C.width,j=C.height,te=i.COLOR_BUFFER_BIT,Y=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ae=n.get(C),oe=v.length>1;if(oe)for(let we=0;we<v.length;we++)t.bindFramebuffer(i.FRAMEBUFFER,Ae.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ae.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ae.__webglMultisampledFramebuffer);let Se=C.texture.mipmaps;Se&&Se.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ae.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ae.__webglFramebuffer);for(let we=0;we<v.length;we++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(te|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(te|=i.STENCIL_BUFFER_BIT)),oe){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ae.__webglColorRenderbuffer[we]);let re=n.get(v[we]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,re,0)}i.blitFramebuffer(0,0,z,j,0,0,z,j,te,i.NEAREST),l===!0&&(Be.length=0,De.length=0,Be.push(i.COLOR_ATTACHMENT0+we),C.depthBuffer&&C.resolveDepthBuffer===!1&&(Be.push(Y),De.push(Y),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,De)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Be))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),oe)for(let we=0;we<v.length;we++){t.bindFramebuffer(i.FRAMEBUFFER,Ae.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,Ae.__webglColorRenderbuffer[we]);let re=n.get(v[we]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ae.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.TEXTURE_2D,re,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ae.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){let v=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function ot(C){return Math.min(r.maxSamples,C.samples)}function ge(C){let v=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function Ue(C){let v=o.render.frame;f.get(C)!==v&&(f.set(C,v),C.update())}function yt(C,v){let z=C.colorSpace,j=C.format,te=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||z!==rn&&z!==Qi&&(Ze.getTransfer(z)===ct?(j!==Un||te!==ai)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),v}function bt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=V,this.resetTextureUnits=B,this.setTexture2D=N,this.setTexture2DArray=I,this.setTexture3D=H,this.setTextureCube=k,this.rebindTextures=It,this.setupRenderTarget=L,this.updateRenderTargetMipmap=mt,this.updateMultisampleRenderTarget=_e,this.setupDepthRenderbuffer=We,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=ge}function xT(i,e){function t(n,r=Qi){let s,o=Ze.getTransfer(r);if(n===ai)return i.UNSIGNED_BYTE;if(n===gu)return i.UNSIGNED_SHORT_4_4_4_4;if(n===xu)return i.UNSIGNED_SHORT_5_5_5_1;if(n===lp)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===cp)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===op)return i.BYTE;if(n===ap)return i.SHORT;if(n===go)return i.UNSIGNED_SHORT;if(n===mu)return i.INT;if(n===bi)return i.UNSIGNED_INT;if(n===qn)return i.FLOAT;if(n===xo)return i.HALF_FLOAT;if(n===up)return i.ALPHA;if(n===fp)return i.RGB;if(n===Un)return i.RGBA;if(n===Qs)return i.DEPTH_COMPONENT;if(n===yo)return i.DEPTH_STENCIL;if(n===_u)return i.RED;if(n===yu)return i.RED_INTEGER;if(n===dp)return i.RG;if(n===vu)return i.RG_INTEGER;if(n===Mu)return i.RGBA_INTEGER;if(n===ja||n===Ja||n===Qa||n===el)if(o===ct)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===ja)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ja)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Qa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===el)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===ja)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ja)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Qa)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===el)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Su||n===bu||n===wu||n===Tu)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===Su)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===bu)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===wu)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Tu)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Au||n===Eu||n===Cu)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===Au||n===Eu)return o===ct?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===Cu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ru||n===Pu||n===Iu||n===Lu||n===Du||n===Uu||n===Nu||n===Fu||n===Bu||n===Ou||n===ku||n===zu||n===Hu||n===Vu)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===Ru)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Pu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Iu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Lu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Du)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Uu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Nu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Fu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Bu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ou)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ku)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===zu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Hu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Vu)return o===ct?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Gu||n===Wu||n===qu)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===Gu)return o===ct?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Wu)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===qu)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Xu||n===$u||n===Yu||n===Ku)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===Xu)return s.COMPRESSED_RED_RGTC1_EXT;if(n===$u)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Yu)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ku)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===_o?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var _T=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,yT=`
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

}`,Np=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Aa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ln({vertexShader:_T,fragmentShader:yT,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new it(new _r(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Fp=class extends qi{constructor(e,t){super();let n=this,r=null,s=1,o=null,a="local-floor",l=1,c=null,f=null,u=null,d=null,h=null,m=null,x=typeof XRWebGLBinding<"u",g=new Np,p={},M=t.getContextAttributes(),y=null,_=null,A=[],T=[],E=new le,P=null,b=new Ut;b.viewport=new et;let S=new Ut;S.viewport=new et;let D=[b,S],B=new nu,V=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let Q=A[$];return Q===void 0&&(Q=new ro,A[$]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function($){let Q=A[$];return Q===void 0&&(Q=new ro,A[$]=Q),Q.getGripSpace()},this.getHand=function($){let Q=A[$];return Q===void 0&&(Q=new ro,A[$]=Q),Q.getHandSpace()};function N($){let Q=T.indexOf($.inputSource);if(Q===-1)return;let pe=A[Q];pe!==void 0&&(pe.update($.inputSource,$.frame,c||o),pe.dispatchEvent({type:$.type,data:$.inputSource}))}function I(){r.removeEventListener("select",N),r.removeEventListener("selectstart",N),r.removeEventListener("selectend",N),r.removeEventListener("squeeze",N),r.removeEventListener("squeezestart",N),r.removeEventListener("squeezeend",N),r.removeEventListener("end",I),r.removeEventListener("inputsourceschange",H);for(let $=0;$<A.length;$++){let Q=T[$];Q!==null&&(T[$]=null,A[$].disconnect(Q))}V=null,X=null,g.reset();for(let $ in p)delete p[$];e.setRenderTarget(y),h=null,d=null,u=null,r=null,_=null,je.stop(),n.isPresenting=!1,e.setPixelRatio(P),e.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){s=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return d!==null?d:h},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function($){if(r=$,r!==null){if(y=e.getRenderTarget(),r.addEventListener("select",N),r.addEventListener("selectstart",N),r.addEventListener("selectend",N),r.addEventListener("squeeze",N),r.addEventListener("squeezestart",N),r.addEventListener("squeezeend",N),r.addEventListener("end",I),r.addEventListener("inputsourceschange",H),M.xrCompatible!==!0&&await t.makeXRCompatible(),P=e.getPixelRatio(),e.getSize(E),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let pe=null,Le=null,Me=null;M.depth&&(Me=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,pe=M.stencil?yo:Qs,Le=M.stencil?_o:bi);let We={colorFormat:t.RGBA8,depthFormat:Me,scaleFactor:s};u=this.getBinding(),d=u.createProjectionLayer(We),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),_=new Wn(d.textureWidth,d.textureHeight,{format:Un,type:ai,depthTexture:new $r(d.textureWidth,d.textureHeight,Le,void 0,void 0,void 0,void 0,void 0,void 0,pe),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let pe={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:s};h=new XRWebGLLayer(r,t,pe),r.updateRenderState({baseLayer:h}),e.setPixelRatio(1),e.setSize(h.framebufferWidth,h.framebufferHeight,!1),_=new Wn(h.framebufferWidth,h.framebufferHeight,{format:Un,type:ai,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await r.requestReferenceSpace(a),je.setContext(r),je.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function H($){for(let Q=0;Q<$.removed.length;Q++){let pe=$.removed[Q],Le=T.indexOf(pe);Le>=0&&(T[Le]=null,A[Le].disconnect(pe))}for(let Q=0;Q<$.added.length;Q++){let pe=$.added[Q],Le=T.indexOf(pe);if(Le===-1){for(let We=0;We<A.length;We++)if(We>=T.length){T.push(pe),Le=We;break}else if(T[We]===null){T[We]=pe,Le=We;break}if(Le===-1)break}let Me=A[Le];Me&&Me.connect(pe)}}let k=new R,K=new R;function Z($,Q,pe){k.setFromMatrixPosition(Q.matrixWorld),K.setFromMatrixPosition(pe.matrixWorld);let Le=k.distanceTo(K),Me=Q.projectionMatrix.elements,We=pe.projectionMatrix.elements,It=Me[14]/(Me[10]-1),L=Me[14]/(Me[10]+1),mt=(Me[9]+1)/Me[5],Be=(Me[9]-1)/Me[5],De=(Me[8]-1)/Me[0],_e=(We[8]+1)/We[0],ot=It*De,ge=It*_e,Ue=Le/(-De+_e),yt=Ue*-De;if(Q.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(yt),$.translateZ(Ue),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),Me[10]===-1)$.projectionMatrix.copy(Q.projectionMatrix),$.projectionMatrixInverse.copy(Q.projectionMatrixInverse);else{let bt=It+Ue,C=L+Ue,v=ot-yt,z=ge+(Le-yt),j=mt*L/C*bt,te=Be*L/C*bt;$.projectionMatrix.makePerspective(v,z,j,te,bt,C),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function ce($,Q){Q===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(Q.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(r===null)return;let Q=$.near,pe=$.far;g.texture!==null&&(g.depthNear>0&&(Q=g.depthNear),g.depthFar>0&&(pe=g.depthFar)),B.near=S.near=b.near=Q,B.far=S.far=b.far=pe,(V!==B.near||X!==B.far)&&(r.updateRenderState({depthNear:B.near,depthFar:B.far}),V=B.near,X=B.far),B.layers.mask=$.layers.mask|6,b.layers.mask=B.layers.mask&3,S.layers.mask=B.layers.mask&5;let Le=$.parent,Me=B.cameras;ce(B,Le);for(let We=0;We<Me.length;We++)ce(Me[We],Le);Me.length===2?Z(B,b,S):B.projectionMatrix.copy(b.projectionMatrix),Ee($,B,Le)};function Ee($,Q,pe){pe===null?$.matrix.copy(Q.matrixWorld):($.matrix.copy(pe.matrixWorld),$.matrix.invert(),$.matrix.multiply(Q.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(Q.projectionMatrix),$.projectionMatrixInverse.copy(Q.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Wr*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(d===null&&h===null))return l},this.setFoveation=function($){l=$,d!==null&&(d.fixedFoveation=$),h!==null&&h.fixedFoveation!==void 0&&(h.fixedFoveation=$)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(B)},this.getCameraTexture=function($){return p[$]};let Ce=null;function Xe($,Q){if(f=Q.getViewerPose(c||o),m=Q,f!==null){let pe=f.views;h!==null&&(e.setRenderTargetFramebuffer(_,h.framebuffer),e.setRenderTarget(_));let Le=!1;pe.length!==B.cameras.length&&(B.cameras.length=0,Le=!0);for(let L=0;L<pe.length;L++){let mt=pe[L],Be=null;if(h!==null)Be=h.getViewport(mt);else{let _e=u.getViewSubImage(d,mt);Be=_e.viewport,L===0&&(e.setRenderTargetTextures(_,_e.colorTexture,_e.depthStencilTexture),e.setRenderTarget(_))}let De=D[L];De===void 0&&(De=new Ut,De.layers.enable(L),De.viewport=new et,D[L]=De),De.matrix.fromArray(mt.transform.matrix),De.matrix.decompose(De.position,De.quaternion,De.scale),De.projectionMatrix.fromArray(mt.projectionMatrix),De.projectionMatrixInverse.copy(De.projectionMatrix).invert(),De.viewport.set(Be.x,Be.y,Be.width,Be.height),L===0&&(B.matrix.copy(De.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),Le===!0&&B.cameras.push(De)}let Me=r.enabledFeatures;if(Me&&Me.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let L=u.getDepthInformation(pe[0]);L&&L.isValid&&L.texture&&g.init(L,r.renderState)}if(Me&&Me.includes("camera-access")&&x){e.state.unbindTexture(),u=n.getBinding();for(let L=0;L<pe.length;L++){let mt=pe[L].camera;if(mt){let Be=p[mt];Be||(Be=new Aa,p[mt]=Be);let De=u.getCameraImage(mt);Be.sourceTexture=De}}}}for(let pe=0;pe<A.length;pe++){let Le=T[pe],Me=A[pe];Le!==null&&Me!==void 0&&Me.update(Le,Q,c||o)}Ce&&Ce($,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),m=null}let je=new r_;je.setAnimationLoop(Xe),this.setAnimationLoop=function($){Ce=$},this.dispose=function(){}}},ns=new Sn,vT=new Ie;function MT(i,e){function t(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,_p(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function r(g,p,M,y,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(g,p):p.isMeshToonMaterial?(s(g,p),u(g,p)):p.isMeshPhongMaterial?(s(g,p),f(g,p)):p.isMeshStandardMaterial?(s(g,p),d(g,p),p.isMeshPhysicalMaterial&&h(g,p,_)):p.isMeshMatcapMaterial?(s(g,p),m(g,p)):p.isMeshDepthMaterial?s(g,p):p.isMeshDistanceMaterial?(s(g,p),x(g,p)):p.isMeshNormalMaterial?s(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?l(g,p,M,y):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,t(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===sn&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,t(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===sn&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,t(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,t(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let M=e.get(p),y=M.envMap,_=M.envMapRotation;y&&(g.envMap.value=y,ns.copy(_),ns.x*=-1,ns.y*=-1,ns.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(ns.y*=-1,ns.z*=-1),g.envMapRotation.value.setFromMatrix4(vT.makeRotationFromEuler(ns)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,M,y){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*M,g.scale.value=y*.5,p.map&&(g.map.value=p.map,t(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function f(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function h(g,p,M){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===sn&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function x(g,p){let M=e.get(p).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function ST(i,e,t,n){let r={},s={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,y){let _=y.program;n.uniformBlockBinding(M,_)}function c(M,y){let _=r[M.id];_===void 0&&(m(M),_=f(M),r[M.id]=_,M.addEventListener("dispose",g));let A=y.program;n.updateUBOMapping(M,A);let T=e.render.frame;s[M.id]!==T&&(d(M),s[M.id]=T)}function f(M){let y=u();M.__bindingPointIndex=y;let _=i.createBuffer(),A=M.__size,T=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,A,T),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,_),_}function u(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(M){let y=r[M.id],_=M.uniforms,A=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let T=0,E=_.length;T<E;T++){let P=Array.isArray(_[T])?_[T]:[_[T]];for(let b=0,S=P.length;b<S;b++){let D=P[b];if(h(D,T,b,A)===!0){let B=D.__offset,V=Array.isArray(D.value)?D.value:[D.value],X=0;for(let N=0;N<V.length;N++){let I=V[N],H=x(I);typeof I=="number"||typeof I=="boolean"?(D.__data[0]=I,i.bufferSubData(i.UNIFORM_BUFFER,B+X,D.__data)):I.isMatrix3?(D.__data[0]=I.elements[0],D.__data[1]=I.elements[1],D.__data[2]=I.elements[2],D.__data[3]=0,D.__data[4]=I.elements[3],D.__data[5]=I.elements[4],D.__data[6]=I.elements[5],D.__data[7]=0,D.__data[8]=I.elements[6],D.__data[9]=I.elements[7],D.__data[10]=I.elements[8],D.__data[11]=0):(I.toArray(D.__data,X),X+=H.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,B,D.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(M,y,_,A){let T=M.value,E=y+"_"+_;if(A[E]===void 0)return typeof T=="number"||typeof T=="boolean"?A[E]=T:A[E]=T.clone(),!0;{let P=A[E];if(typeof T=="number"||typeof T=="boolean"){if(P!==T)return A[E]=T,!0}else if(P.equals(T)===!1)return P.copy(T),!0}return!1}function m(M){let y=M.uniforms,_=0,A=16;for(let E=0,P=y.length;E<P;E++){let b=Array.isArray(y[E])?y[E]:[y[E]];for(let S=0,D=b.length;S<D;S++){let B=b[S],V=Array.isArray(B.value)?B.value:[B.value];for(let X=0,N=V.length;X<N;X++){let I=V[X],H=x(I),k=_%A,K=k%H.boundary,Z=k+K;_+=K,Z!==0&&A-Z<H.storage&&(_+=A-Z),B.__data=new Float32Array(H.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=_,_+=H.storage}}}let T=_%A;return T>0&&(_+=A-T),M.__size=_,M.__cache={},this}function x(M){let y={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(y.boundary=4,y.storage=4):M.isVector2?(y.boundary=8,y.storage=8):M.isVector3||M.isColor?(y.boundary=16,y.storage=12):M.isVector4?(y.boundary=16,y.storage=16):M.isMatrix3?(y.boundary=48,y.storage=48):M.isMatrix4?(y.boundary=64,y.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),y}function g(M){let y=M.target;y.removeEventListener("dispose",g);let _=o.indexOf(y.__bindingPointIndex);o.splice(_,1),i.deleteBuffer(r[y.id]),delete r[y.id],delete s[y.id]}function p(){for(let M in r)i.deleteBuffer(r[M]);o=[],r={},s={}}return{bind:l,update:c,dispose:p}}var tf=class{constructor(e={}){let{canvas:t=T0(),context:n=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let h;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");h=n.getContextAttributes().alpha}else h=o;let m=new Uint32Array(4),x=new Int32Array(4),g=null,p=null,M=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ji,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,A=!1;this._outputColorSpace=Dt;let T=0,E=0,P=null,b=-1,S=null,D=new et,B=new et,V=null,X=new be(0),N=0,I=t.width,H=t.height,k=1,K=null,Z=null,ce=new et(0,0,I,H),Ee=new et(0,0,I,H),Ce=!1,Xe=new ao,je=!1,$=!1,Q=new Ie,pe=new R,Le=new et,Me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},We=!1;function It(){return P===null?k:1}let L=n;function mt(w,F){return t.getContext(w,F)}try{let w={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:f,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",ae,!1),t.addEventListener("webglcontextrestored",xe,!1),t.addEventListener("webglcontextcreationerror",ne,!1),L===null){let F="webgl2";if(L=mt(F,w),L===null)throw mt(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let Be,De,_e,ot,ge,Ue,yt,bt,C,v,z,j,te,Y,Ae,oe,Se,we,re,he,Fe,Te,fe,Ve;function U(){Be=new zb(L),Be.init(),Te=new xT(L,Be),De=new Db(L,Be,e,Te),_e=new mT(L,Be),De.reversedDepthBuffer&&d&&_e.buffers.depth.setReversed(!0),ot=new Gb(L),ge=new nT,Ue=new gT(L,Be,_e,ge,De,Te,ot),yt=new Nb(_),bt=new kb(_),C=new K1(L),fe=new Ib(L,C),v=new Hb(L,C,ot,fe),z=new qb(L,v,C,ot),re=new Wb(L,De,Ue),oe=new Ub(ge),j=new tT(_,yt,bt,Be,De,fe,oe),te=new MT(_,ge),Y=new rT,Ae=new uT(Be),we=new Pb(_,yt,bt,_e,z,h,l),Se=new hT(_,z,De),Ve=new ST(L,ot,De,_e),he=new Lb(L,Be,ot),Fe=new Vb(L,Be,ot),ot.programs=j.programs,_.capabilities=De,_.extensions=Be,_.properties=ge,_.renderLists=Y,_.shadowMap=Se,_.state=_e,_.info=ot}U();let se=new Fp(_,L);this.xr=se,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let w=Be.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=Be.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return k},this.setPixelRatio=function(w){w!==void 0&&(k=w,this.setSize(I,H,!1))},this.getSize=function(w){return w.set(I,H)},this.setSize=function(w,F,G=!0){if(se.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}I=w,H=F,t.width=Math.floor(w*k),t.height=Math.floor(F*k),G===!0&&(t.style.width=w+"px",t.style.height=F+"px"),this.setViewport(0,0,w,F)},this.getDrawingBufferSize=function(w){return w.set(I*k,H*k).floor()},this.setDrawingBufferSize=function(w,F,G){I=w,H=F,k=G,t.width=Math.floor(w*G),t.height=Math.floor(F*G),this.setViewport(0,0,w,F)},this.getCurrentViewport=function(w){return w.copy(D)},this.getViewport=function(w){return w.copy(ce)},this.setViewport=function(w,F,G,W){w.isVector4?ce.set(w.x,w.y,w.z,w.w):ce.set(w,F,G,W),_e.viewport(D.copy(ce).multiplyScalar(k).round())},this.getScissor=function(w){return w.copy(Ee)},this.setScissor=function(w,F,G,W){w.isVector4?Ee.set(w.x,w.y,w.z,w.w):Ee.set(w,F,G,W),_e.scissor(B.copy(Ee).multiplyScalar(k).round())},this.getScissorTest=function(){return Ce},this.setScissorTest=function(w){_e.setScissorTest(Ce=w)},this.setOpaqueSort=function(w){K=w},this.setTransparentSort=function(w){Z=w},this.getClearColor=function(w){return w.copy(we.getClearColor())},this.setClearColor=function(){we.setClearColor(...arguments)},this.getClearAlpha=function(){return we.getClearAlpha()},this.setClearAlpha=function(){we.setClearAlpha(...arguments)},this.clear=function(w=!0,F=!0,G=!0){let W=0;if(w){let O=!1;if(P!==null){let ie=P.texture.format;O=ie===Mu||ie===vu||ie===yu}if(O){let ie=P.texture.type,de=ie===ai||ie===bi||ie===go||ie===_o||ie===gu||ie===xu,ye=we.getClearColor(),me=we.getClearAlpha(),Ne=ye.r,Oe=ye.g,Re=ye.b;de?(m[0]=Ne,m[1]=Oe,m[2]=Re,m[3]=me,L.clearBufferuiv(L.COLOR,0,m)):(x[0]=Ne,x[1]=Oe,x[2]=Re,x[3]=me,L.clearBufferiv(L.COLOR,0,x))}else W|=L.COLOR_BUFFER_BIT}F&&(W|=L.DEPTH_BUFFER_BIT),G&&(W|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ae,!1),t.removeEventListener("webglcontextrestored",xe,!1),t.removeEventListener("webglcontextcreationerror",ne,!1),we.dispose(),Y.dispose(),Ae.dispose(),ge.dispose(),yt.dispose(),bt.dispose(),z.dispose(),fe.dispose(),Ve.dispose(),j.dispose(),se.dispose(),se.removeEventListener("sessionstart",ui),se.removeEventListener("sessionend",Bm),Pr.stop()};function ae(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function xe(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;let w=ot.autoReset,F=Se.enabled,G=Se.autoUpdate,W=Se.needsUpdate,O=Se.type;U(),ot.autoReset=w,Se.enabled=F,Se.autoUpdate=G,Se.needsUpdate=W,Se.type=O}function ne(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function J(w){let F=w.target;F.removeEventListener("dispose",J),ve(F)}function ve(w){ze(w),ge.remove(w)}function ze(w){let F=ge.get(w).programs;F!==void 0&&(F.forEach(function(G){j.releaseProgram(G)}),w.isShaderMaterial&&j.releaseShaderCache(w))}this.renderBufferDirect=function(w,F,G,W,O,ie){F===null&&(F=Me);let de=O.isMesh&&O.matrixWorld.determinant()<0,ye=Sy(w,F,G,W,O);_e.setMaterial(W,de);let me=G.index,Ne=1;if(W.wireframe===!0){if(me=v.getWireframeAttribute(G),me===void 0)return;Ne=2}let Oe=G.drawRange,Re=G.attributes.position,Ke=Oe.start*Ne,ft=(Oe.start+Oe.count)*Ne;ie!==null&&(Ke=Math.max(Ke,ie.start*Ne),ft=Math.min(ft,(ie.start+ie.count)*Ne)),me!==null?(Ke=Math.max(Ke,0),ft=Math.min(ft,me.count)):Re!=null&&(Ke=Math.max(Ke,0),ft=Math.min(ft,Re.count));let Pt=ft-Ke;if(Pt<0||Pt===1/0)return;fe.setup(O,W,ye,G,me);let vt,dt=he;if(me!==null&&(vt=C.get(me),dt=Fe,dt.setIndex(vt)),O.isMesh)W.wireframe===!0?(_e.setLineWidth(W.wireframeLinewidth*It()),dt.setMode(L.LINES)):dt.setMode(L.TRIANGLES);else if(O.isLine){let Pe=W.linewidth;Pe===void 0&&(Pe=1),_e.setLineWidth(Pe*It()),O.isLineSegments?dt.setMode(L.LINES):O.isLineLoop?dt.setMode(L.LINE_LOOP):dt.setMode(L.LINE_STRIP)}else O.isPoints?dt.setMode(L.POINTS):O.isSprite&&dt.setMode(L.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)to("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),dt.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(Be.get("WEBGL_multi_draw"))dt.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let Pe=O._multiDrawStarts,wt=O._multiDrawCounts,Je=O._multiDrawCount,En=me?C.get(me).bytesPerElement:1,ys=ge.get(W).currentProgram.getUniforms();for(let Cn=0;Cn<Je;Cn++)ys.setValue(L,"_gl_DrawID",Cn),dt.render(Pe[Cn]/En,wt[Cn])}else if(O.isInstancedMesh)dt.renderInstances(Ke,Pt,O.count);else if(G.isInstancedBufferGeometry){let Pe=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,wt=Math.min(G.instanceCount,Pe);dt.renderInstances(Ke,Pt,wt)}else dt.render(Ke,Pt)};function gt(w,F,G){w.transparent===!0&&w.side===fn&&w.forceSinglePass===!1?(w.side=sn,w.needsUpdate=!0,Ll(w,F,G),w.side=In,w.needsUpdate=!0,Ll(w,F,G),w.side=fn):Ll(w,F,G)}this.compile=function(w,F,G=null){G===null&&(G=w),p=Ae.get(G),p.init(F),y.push(p),G.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),w!==G&&w.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();let W=new Set;return w.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let ie=O.material;if(ie)if(Array.isArray(ie))for(let de=0;de<ie.length;de++){let ye=ie[de];gt(ye,G,O),W.add(ye)}else gt(ie,G,O),W.add(ie)}),p=y.pop(),W},this.compileAsync=function(w,F,G=null){let W=this.compile(w,F,G);return new Promise(O=>{function ie(){if(W.forEach(function(de){ge.get(de).currentProgram.isReady()&&W.delete(de)}),W.size===0){O(w);return}setTimeout(ie,10)}Be.get("KHR_parallel_shader_compile")!==null?ie():setTimeout(ie,10)})};let rt=null;function Di(w){rt&&rt(w)}function ui(){Pr.stop()}function Bm(){Pr.start()}let Pr=new r_;Pr.setAnimationLoop(Di),typeof self<"u"&&Pr.setContext(self),this.setAnimationLoop=function(w){rt=w,se.setAnimationLoop(w),w===null?Pr.stop():Pr.start()},se.addEventListener("sessionstart",ui),se.addEventListener("sessionend",Bm),this.render=function(w,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),se.enabled===!0&&se.isPresenting===!0&&(se.cameraAutoUpdate===!0&&se.updateCamera(F),F=se.getCamera()),w.isScene===!0&&w.onBeforeRender(_,w,F,P),p=Ae.get(w,y.length),p.init(F),y.push(p),Q.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),Xe.setFromProjectionMatrix(Q,ri,F.reversedDepth),$=this.localClippingEnabled,je=oe.init(this.clippingPlanes,$),g=Y.get(w,M.length),g.init(),M.push(g),se.enabled===!0&&se.isPresenting===!0){let ie=_.xr.getDepthSensingMesh();ie!==null&&Cf(ie,F,-1/0,_.sortObjects)}Cf(w,F,0,_.sortObjects),g.finish(),_.sortObjects===!0&&g.sort(K,Z),We=se.enabled===!1||se.isPresenting===!1||se.hasDepthSensing()===!1,We&&we.addToRenderList(g,w),this.info.render.frame++,je===!0&&oe.beginShadows();let G=p.state.shadowsArray;Se.render(G,w,F),je===!0&&oe.endShadows(),this.info.autoReset===!0&&this.info.reset();let W=g.opaque,O=g.transmissive;if(p.setupLights(),F.isArrayCamera){let ie=F.cameras;if(O.length>0)for(let de=0,ye=ie.length;de<ye;de++){let me=ie[de];km(W,O,w,me)}We&&we.render(w);for(let de=0,ye=ie.length;de<ye;de++){let me=ie[de];Om(g,w,me,me.viewport)}}else O.length>0&&km(W,O,w,F),We&&we.render(w),Om(g,w,F);P!==null&&E===0&&(Ue.updateMultisampleRenderTarget(P),Ue.updateRenderTargetMipmap(P)),w.isScene===!0&&w.onAfterRender(_,w,F),fe.resetDefaultState(),b=-1,S=null,y.pop(),y.length>0?(p=y[y.length-1],je===!0&&oe.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,M.pop(),M.length>0?g=M[M.length-1]:g=null};function Cf(w,F,G,W){if(w.visible===!1)return;if(w.layers.test(F.layers)){if(w.isGroup)G=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(F);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||Xe.intersectsSprite(w)){W&&Le.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Q);let de=z.update(w),ye=w.material;ye.visible&&g.push(w,de,ye,G,Le.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||Xe.intersectsObject(w))){let de=z.update(w),ye=w.material;if(W&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Le.copy(w.boundingSphere.center)):(de.boundingSphere===null&&de.computeBoundingSphere(),Le.copy(de.boundingSphere.center)),Le.applyMatrix4(w.matrixWorld).applyMatrix4(Q)),Array.isArray(ye)){let me=de.groups;for(let Ne=0,Oe=me.length;Ne<Oe;Ne++){let Re=me[Ne],Ke=ye[Re.materialIndex];Ke&&Ke.visible&&g.push(w,de,Ke,G,Le.z,Re)}}else ye.visible&&g.push(w,de,ye,G,Le.z,null)}}let ie=w.children;for(let de=0,ye=ie.length;de<ye;de++)Cf(ie[de],F,G,W)}function Om(w,F,G,W){let O=w.opaque,ie=w.transmissive,de=w.transparent;p.setupLightsView(G),je===!0&&oe.setGlobalState(_.clippingPlanes,G),W&&_e.viewport(D.copy(W)),O.length>0&&Il(O,F,G),ie.length>0&&Il(ie,F,G),de.length>0&&Il(de,F,G),_e.buffers.depth.setTest(!0),_e.buffers.depth.setMask(!0),_e.buffers.color.setMask(!0),_e.setPolygonOffset(!1)}function km(w,F,G,W){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[W.id]===void 0&&(p.state.transmissionRenderTarget[W.id]=new Wn(1,1,{generateMipmaps:!0,type:Be.has("EXT_color_buffer_half_float")||Be.has("EXT_color_buffer_float")?xo:ai,minFilter:oi,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ze.workingColorSpace}));let ie=p.state.transmissionRenderTarget[W.id],de=W.viewport||D;ie.setSize(de.z*_.transmissionResolutionScale,de.w*_.transmissionResolutionScale);let ye=_.getRenderTarget(),me=_.getActiveCubeFace(),Ne=_.getActiveMipmapLevel();_.setRenderTarget(ie),_.getClearColor(X),N=_.getClearAlpha(),N<1&&_.setClearColor(16777215,.5),_.clear(),We&&we.render(G);let Oe=_.toneMapping;_.toneMapping=Ji;let Re=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),p.setupLightsView(W),je===!0&&oe.setGlobalState(_.clippingPlanes,W),Il(w,G,W),Ue.updateMultisampleRenderTarget(ie),Ue.updateRenderTargetMipmap(ie),Be.has("WEBGL_multisampled_render_to_texture")===!1){let Ke=!1;for(let ft=0,Pt=F.length;ft<Pt;ft++){let vt=F[ft],dt=vt.object,Pe=vt.geometry,wt=vt.material,Je=vt.group;if(wt.side===fn&&dt.layers.test(W.layers)){let En=wt.side;wt.side=sn,wt.needsUpdate=!0,zm(dt,G,W,Pe,wt,Je),wt.side=En,wt.needsUpdate=!0,Ke=!0}}Ke===!0&&(Ue.updateMultisampleRenderTarget(ie),Ue.updateRenderTargetMipmap(ie))}_.setRenderTarget(ye,me,Ne),_.setClearColor(X,N),Re!==void 0&&(W.viewport=Re),_.toneMapping=Oe}function Il(w,F,G){let W=F.isScene===!0?F.overrideMaterial:null;for(let O=0,ie=w.length;O<ie;O++){let de=w[O],ye=de.object,me=de.geometry,Ne=de.group,Oe=de.material;Oe.allowOverride===!0&&W!==null&&(Oe=W),ye.layers.test(G.layers)&&zm(ye,F,G,me,Oe,Ne)}}function zm(w,F,G,W,O,ie){w.onBeforeRender(_,F,G,W,O,ie),w.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),O.onBeforeRender(_,F,G,W,w,ie),O.transparent===!0&&O.side===fn&&O.forceSinglePass===!1?(O.side=sn,O.needsUpdate=!0,_.renderBufferDirect(G,F,W,O,w,ie),O.side=In,O.needsUpdate=!0,_.renderBufferDirect(G,F,W,O,w,ie),O.side=fn):_.renderBufferDirect(G,F,W,O,w,ie),w.onAfterRender(_,F,G,W,O,ie)}function Ll(w,F,G){F.isScene!==!0&&(F=Me);let W=ge.get(w),O=p.state.lights,ie=p.state.shadowsArray,de=O.state.version,ye=j.getParameters(w,O.state,ie,F,G),me=j.getProgramCacheKey(ye),Ne=W.programs;W.environment=w.isMeshStandardMaterial?F.environment:null,W.fog=F.fog,W.envMap=(w.isMeshStandardMaterial?bt:yt).get(w.envMap||W.environment),W.envMapRotation=W.environment!==null&&w.envMap===null?F.environmentRotation:w.envMapRotation,Ne===void 0&&(w.addEventListener("dispose",J),Ne=new Map,W.programs=Ne);let Oe=Ne.get(me);if(Oe!==void 0){if(W.currentProgram===Oe&&W.lightsStateVersion===de)return Vm(w,ye),Oe}else ye.uniforms=j.getUniforms(w),w.onBeforeCompile(ye,_),Oe=j.acquireProgram(ye,me),Ne.set(me,Oe),W.uniforms=ye.uniforms;let Re=W.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Re.clippingPlanes=oe.uniform),Vm(w,ye),W.needsLights=wy(w),W.lightsStateVersion=de,W.needsLights&&(Re.ambientLightColor.value=O.state.ambient,Re.lightProbe.value=O.state.probe,Re.directionalLights.value=O.state.directional,Re.directionalLightShadows.value=O.state.directionalShadow,Re.spotLights.value=O.state.spot,Re.spotLightShadows.value=O.state.spotShadow,Re.rectAreaLights.value=O.state.rectArea,Re.ltc_1.value=O.state.rectAreaLTC1,Re.ltc_2.value=O.state.rectAreaLTC2,Re.pointLights.value=O.state.point,Re.pointLightShadows.value=O.state.pointShadow,Re.hemisphereLights.value=O.state.hemi,Re.directionalShadowMap.value=O.state.directionalShadowMap,Re.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Re.spotShadowMap.value=O.state.spotShadowMap,Re.spotLightMatrix.value=O.state.spotLightMatrix,Re.spotLightMap.value=O.state.spotLightMap,Re.pointShadowMap.value=O.state.pointShadowMap,Re.pointShadowMatrix.value=O.state.pointShadowMatrix),W.currentProgram=Oe,W.uniformsList=null,Oe}function Hm(w){if(w.uniformsList===null){let F=w.currentProgram.getUniforms();w.uniformsList=bo.seqWithValue(F.seq,w.uniforms)}return w.uniformsList}function Vm(w,F){let G=ge.get(w);G.outputColorSpace=F.outputColorSpace,G.batching=F.batching,G.batchingColor=F.batchingColor,G.instancing=F.instancing,G.instancingColor=F.instancingColor,G.instancingMorph=F.instancingMorph,G.skinning=F.skinning,G.morphTargets=F.morphTargets,G.morphNormals=F.morphNormals,G.morphColors=F.morphColors,G.morphTargetsCount=F.morphTargetsCount,G.numClippingPlanes=F.numClippingPlanes,G.numIntersection=F.numClipIntersection,G.vertexAlphas=F.vertexAlphas,G.vertexTangents=F.vertexTangents,G.toneMapping=F.toneMapping}function Sy(w,F,G,W,O){F.isScene!==!0&&(F=Me),Ue.resetTextureUnits();let ie=F.fog,de=W.isMeshStandardMaterial?F.environment:null,ye=P===null?_.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:rn,me=(W.isMeshStandardMaterial?bt:yt).get(W.envMap||de),Ne=W.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Oe=!!G.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Re=!!G.morphAttributes.position,Ke=!!G.morphAttributes.normal,ft=!!G.morphAttributes.color,Pt=Ji;W.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(Pt=_.toneMapping);let vt=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,dt=vt!==void 0?vt.length:0,Pe=ge.get(W),wt=p.state.lights;if(je===!0&&($===!0||w!==S)){let pn=w===S&&W.id===b;oe.setState(W,w,pn)}let Je=!1;W.version===Pe.__version?(Pe.needsLights&&Pe.lightsStateVersion!==wt.state.version||Pe.outputColorSpace!==ye||O.isBatchedMesh&&Pe.batching===!1||!O.isBatchedMesh&&Pe.batching===!0||O.isBatchedMesh&&Pe.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Pe.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Pe.instancing===!1||!O.isInstancedMesh&&Pe.instancing===!0||O.isSkinnedMesh&&Pe.skinning===!1||!O.isSkinnedMesh&&Pe.skinning===!0||O.isInstancedMesh&&Pe.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Pe.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Pe.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Pe.instancingMorph===!1&&O.morphTexture!==null||Pe.envMap!==me||W.fog===!0&&Pe.fog!==ie||Pe.numClippingPlanes!==void 0&&(Pe.numClippingPlanes!==oe.numPlanes||Pe.numIntersection!==oe.numIntersection)||Pe.vertexAlphas!==Ne||Pe.vertexTangents!==Oe||Pe.morphTargets!==Re||Pe.morphNormals!==Ke||Pe.morphColors!==ft||Pe.toneMapping!==Pt||Pe.morphTargetsCount!==dt)&&(Je=!0):(Je=!0,Pe.__version=W.version);let En=Pe.currentProgram;Je===!0&&(En=Ll(W,F,O));let ys=!1,Cn=!1,Oo=!1,Tt=En.getUniforms(),Bn=Pe.uniforms;if(_e.useProgram(En.program)&&(ys=!0,Cn=!0,Oo=!0),W.id!==b&&(b=W.id,Cn=!0),ys||S!==w){_e.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),Tt.setValue(L,"projectionMatrix",w.projectionMatrix),Tt.setValue(L,"viewMatrix",w.matrixWorldInverse);let yn=Tt.map.cameraPosition;yn!==void 0&&yn.setValue(L,pe.setFromMatrixPosition(w.matrixWorld)),De.logarithmicDepthBuffer&&Tt.setValue(L,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&Tt.setValue(L,"isOrthographic",w.isOrthographicCamera===!0),S!==w&&(S=w,Cn=!0,Oo=!0)}if(O.isSkinnedMesh){Tt.setOptional(L,O,"bindMatrix"),Tt.setOptional(L,O,"bindMatrixInverse");let pn=O.skeleton;pn&&(pn.boneTexture===null&&pn.computeBoneTexture(),Tt.setValue(L,"boneTexture",pn.boneTexture,Ue))}O.isBatchedMesh&&(Tt.setOptional(L,O,"batchingTexture"),Tt.setValue(L,"batchingTexture",O._matricesTexture,Ue),Tt.setOptional(L,O,"batchingIdTexture"),Tt.setValue(L,"batchingIdTexture",O._indirectTexture,Ue),Tt.setOptional(L,O,"batchingColorTexture"),O._colorsTexture!==null&&Tt.setValue(L,"batchingColorTexture",O._colorsTexture,Ue));let On=G.morphAttributes;if((On.position!==void 0||On.normal!==void 0||On.color!==void 0)&&re.update(O,G,En),(Cn||Pe.receiveShadow!==O.receiveShadow)&&(Pe.receiveShadow=O.receiveShadow,Tt.setValue(L,"receiveShadow",O.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(Bn.envMap.value=me,Bn.flipEnvMap.value=me.isCubeTexture&&me.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&F.environment!==null&&(Bn.envMapIntensity.value=F.environmentIntensity),Cn&&(Tt.setValue(L,"toneMappingExposure",_.toneMappingExposure),Pe.needsLights&&by(Bn,Oo),ie&&W.fog===!0&&te.refreshFogUniforms(Bn,ie),te.refreshMaterialUniforms(Bn,W,k,H,p.state.transmissionRenderTarget[w.id]),bo.upload(L,Hm(Pe),Bn,Ue)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(bo.upload(L,Hm(Pe),Bn,Ue),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&Tt.setValue(L,"center",O.center),Tt.setValue(L,"modelViewMatrix",O.modelViewMatrix),Tt.setValue(L,"normalMatrix",O.normalMatrix),Tt.setValue(L,"modelMatrix",O.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){let pn=W.uniformsGroups;for(let yn=0,Rf=pn.length;yn<Rf;yn++){let Ir=pn[yn];Ve.update(Ir,En),Ve.bind(Ir,En)}}return En}function by(w,F){w.ambientLightColor.needsUpdate=F,w.lightProbe.needsUpdate=F,w.directionalLights.needsUpdate=F,w.directionalLightShadows.needsUpdate=F,w.pointLights.needsUpdate=F,w.pointLightShadows.needsUpdate=F,w.spotLights.needsUpdate=F,w.spotLightShadows.needsUpdate=F,w.rectAreaLights.needsUpdate=F,w.hemisphereLights.needsUpdate=F}function wy(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(w,F,G){let W=ge.get(w);W.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),ge.get(w.texture).__webglTexture=F,ge.get(w.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:G,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,F){let G=ge.get(w);G.__webglFramebuffer=F,G.__useDefaultFramebuffer=F===void 0};let Ty=L.createFramebuffer();this.setRenderTarget=function(w,F=0,G=0){P=w,T=F,E=G;let W=!0,O=null,ie=!1,de=!1;if(w){let me=ge.get(w);if(me.__useDefaultFramebuffer!==void 0)_e.bindFramebuffer(L.FRAMEBUFFER,null),W=!1;else if(me.__webglFramebuffer===void 0)Ue.setupRenderTarget(w);else if(me.__hasExternalTextures)Ue.rebindTextures(w,ge.get(w.texture).__webglTexture,ge.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Re=w.depthTexture;if(me.__boundDepthTexture!==Re){if(Re!==null&&ge.has(Re)&&(w.width!==Re.image.width||w.height!==Re.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ue.setupDepthRenderbuffer(w)}}let Ne=w.texture;(Ne.isData3DTexture||Ne.isDataArrayTexture||Ne.isCompressedArrayTexture)&&(de=!0);let Oe=ge.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Oe[F])?O=Oe[F][G]:O=Oe[F],ie=!0):w.samples>0&&Ue.useMultisampledRTT(w)===!1?O=ge.get(w).__webglMultisampledFramebuffer:Array.isArray(Oe)?O=Oe[G]:O=Oe,D.copy(w.viewport),B.copy(w.scissor),V=w.scissorTest}else D.copy(ce).multiplyScalar(k).floor(),B.copy(Ee).multiplyScalar(k).floor(),V=Ce;if(G!==0&&(O=Ty),_e.bindFramebuffer(L.FRAMEBUFFER,O)&&W&&_e.drawBuffers(w,O),_e.viewport(D),_e.scissor(B),_e.setScissorTest(V),ie){let me=ge.get(w.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+F,me.__webglTexture,G)}else if(de){let me=F;for(let Ne=0;Ne<w.textures.length;Ne++){let Oe=ge.get(w.textures[Ne]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+Ne,Oe.__webglTexture,G,me)}}else if(w!==null&&G!==0){let me=ge.get(w.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,me.__webglTexture,G)}b=-1},this.readRenderTargetPixels=function(w,F,G,W,O,ie,de,ye=0){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let me=ge.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&de!==void 0&&(me=me[de]),me){_e.bindFramebuffer(L.FRAMEBUFFER,me);try{let Ne=w.textures[ye],Oe=Ne.format,Re=Ne.type;if(!De.textureFormatReadable(Oe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!De.textureTypeReadable(Re)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=w.width-W&&G>=0&&G<=w.height-O&&(w.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+ye),L.readPixels(F,G,W,O,Te.convert(Oe),Te.convert(Re),ie))}finally{let Ne=P!==null?ge.get(P).__webglFramebuffer:null;_e.bindFramebuffer(L.FRAMEBUFFER,Ne)}}},this.readRenderTargetPixelsAsync=async function(w,F,G,W,O,ie,de,ye=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let me=ge.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&de!==void 0&&(me=me[de]),me)if(F>=0&&F<=w.width-W&&G>=0&&G<=w.height-O){_e.bindFramebuffer(L.FRAMEBUFFER,me);let Ne=w.textures[ye],Oe=Ne.format,Re=Ne.type;if(!De.textureFormatReadable(Oe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!De.textureTypeReadable(Re))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ke=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Ke),L.bufferData(L.PIXEL_PACK_BUFFER,ie.byteLength,L.STREAM_READ),w.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+ye),L.readPixels(F,G,W,O,Te.convert(Oe),Te.convert(Re),0);let ft=P!==null?ge.get(P).__webglFramebuffer:null;_e.bindFramebuffer(L.FRAMEBUFFER,ft);let Pt=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await A0(L,Pt,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Ke),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,ie),L.deleteBuffer(Ke),L.deleteSync(Pt),ie}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,F=null,G=0){let W=Math.pow(2,-G),O=Math.floor(w.image.width*W),ie=Math.floor(w.image.height*W),de=F!==null?F.x:0,ye=F!==null?F.y:0;Ue.setTexture2D(w,0),L.copyTexSubImage2D(L.TEXTURE_2D,G,0,0,de,ye,O,ie),_e.unbindTexture()};let Ay=L.createFramebuffer(),Ey=L.createFramebuffer();this.copyTextureToTexture=function(w,F,G=null,W=null,O=0,ie=null){ie===null&&(O!==0?(to("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ie=O,O=0):ie=0);let de,ye,me,Ne,Oe,Re,Ke,ft,Pt,vt=w.isCompressedTexture?w.mipmaps[ie]:w.image;if(G!==null)de=G.max.x-G.min.x,ye=G.max.y-G.min.y,me=G.isBox3?G.max.z-G.min.z:1,Ne=G.min.x,Oe=G.min.y,Re=G.isBox3?G.min.z:0;else{let On=Math.pow(2,-O);de=Math.floor(vt.width*On),ye=Math.floor(vt.height*On),w.isDataArrayTexture?me=vt.depth:w.isData3DTexture?me=Math.floor(vt.depth*On):me=1,Ne=0,Oe=0,Re=0}W!==null?(Ke=W.x,ft=W.y,Pt=W.z):(Ke=0,ft=0,Pt=0);let dt=Te.convert(F.format),Pe=Te.convert(F.type),wt;F.isData3DTexture?(Ue.setTexture3D(F,0),wt=L.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Ue.setTexture2DArray(F,0),wt=L.TEXTURE_2D_ARRAY):(Ue.setTexture2D(F,0),wt=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,F.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,F.unpackAlignment);let Je=L.getParameter(L.UNPACK_ROW_LENGTH),En=L.getParameter(L.UNPACK_IMAGE_HEIGHT),ys=L.getParameter(L.UNPACK_SKIP_PIXELS),Cn=L.getParameter(L.UNPACK_SKIP_ROWS),Oo=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,vt.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,vt.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ne),L.pixelStorei(L.UNPACK_SKIP_ROWS,Oe),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Re);let Tt=w.isDataArrayTexture||w.isData3DTexture,Bn=F.isDataArrayTexture||F.isData3DTexture;if(w.isDepthTexture){let On=ge.get(w),pn=ge.get(F),yn=ge.get(On.__renderTarget),Rf=ge.get(pn.__renderTarget);_e.bindFramebuffer(L.READ_FRAMEBUFFER,yn.__webglFramebuffer),_e.bindFramebuffer(L.DRAW_FRAMEBUFFER,Rf.__webglFramebuffer);for(let Ir=0;Ir<me;Ir++)Tt&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,ge.get(w).__webglTexture,O,Re+Ir),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,ge.get(F).__webglTexture,ie,Pt+Ir)),L.blitFramebuffer(Ne,Oe,de,ye,Ke,ft,de,ye,L.DEPTH_BUFFER_BIT,L.NEAREST);_e.bindFramebuffer(L.READ_FRAMEBUFFER,null),_e.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(O!==0||w.isRenderTargetTexture||ge.has(w)){let On=ge.get(w),pn=ge.get(F);_e.bindFramebuffer(L.READ_FRAMEBUFFER,Ay),_e.bindFramebuffer(L.DRAW_FRAMEBUFFER,Ey);for(let yn=0;yn<me;yn++)Tt?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,On.__webglTexture,O,Re+yn):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,On.__webglTexture,O),Bn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,pn.__webglTexture,ie,Pt+yn):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,pn.__webglTexture,ie),O!==0?L.blitFramebuffer(Ne,Oe,de,ye,Ke,ft,de,ye,L.COLOR_BUFFER_BIT,L.NEAREST):Bn?L.copyTexSubImage3D(wt,ie,Ke,ft,Pt+yn,Ne,Oe,de,ye):L.copyTexSubImage2D(wt,ie,Ke,ft,Ne,Oe,de,ye);_e.bindFramebuffer(L.READ_FRAMEBUFFER,null),_e.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else Bn?w.isDataTexture||w.isData3DTexture?L.texSubImage3D(wt,ie,Ke,ft,Pt,de,ye,me,dt,Pe,vt.data):F.isCompressedArrayTexture?L.compressedTexSubImage3D(wt,ie,Ke,ft,Pt,de,ye,me,dt,vt.data):L.texSubImage3D(wt,ie,Ke,ft,Pt,de,ye,me,dt,Pe,vt):w.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,ie,Ke,ft,de,ye,dt,Pe,vt.data):w.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,ie,Ke,ft,vt.width,vt.height,dt,vt.data):L.texSubImage2D(L.TEXTURE_2D,ie,Ke,ft,de,ye,dt,Pe,vt);L.pixelStorei(L.UNPACK_ROW_LENGTH,Je),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,En),L.pixelStorei(L.UNPACK_SKIP_PIXELS,ys),L.pixelStorei(L.UNPACK_SKIP_ROWS,Cn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Oo),ie===0&&F.generateMipmaps&&L.generateMipmap(wt),_e.unbindTexture()},this.initRenderTarget=function(w){ge.get(w).__webglFramebuffer===void 0&&Ue.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Ue.setTextureCube(w,0):w.isData3DTexture?Ue.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Ue.setTexture2DArray(w,0):Ue.setTexture2D(w,0),_e.unbindTexture()},this.resetState=function(){T=0,E=0,P=null,_e.reset(),fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ri}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}};function rf(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),r=new Set(Object.keys(i[0].morphAttributes)),s={},o={},a=i[0].morphTargetsRelative,l=new Ft,c=0;for(let f=0;f<i.length;++f){let u=i[f],d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let h in u.attributes){if(!n.has(h))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have compatible attributes; make sure "'+h+'" attribute exists among all geometries, or in none of them.'),null;s[h]===void 0&&(s[h]=[]),s[h].push(u.attributes[h]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let h in u.morphAttributes){if(!r.has(h))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+".  .morphAttributes must be consistent throughout all geometries."),null;o[h]===void 0&&(o[h]=[]),o[h].push(u.morphAttributes[h])}if(e){let h;if(t)h=u.index.count;else if(u.attributes.position!==void 0)h=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,h,f),c+=h}}if(t){let f=0,u=[];for(let d=0;d<i.length;++d){let h=i[d].index;for(let m=0;m<h.count;++m)u.push(h.getX(m)+f);f+=i[d].attributes.position.count}l.setIndex(u)}for(let f in s){let u=c_(s[f]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" attribute."),null;l.setAttribute(f,u)}for(let f in o){let u=o[f][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[f]=[];for(let d=0;d<u;++d){let h=[];for(let x=0;x<o[f].length;++x)h.push(o[f][x][d]);let m=c_(h);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" morphAttribute."),null;l.morphAttributes[f].push(m)}}return l}function c_(i){let e,t,n,r=-1,s=0;for(let c=0;c<i.length;++c){let f=i[c];if(e===void 0&&(e=f.array.constructor),e!==f.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=f.itemSize),t!==f.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=f.normalized),n!==f.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=f.gpuType),r!==f.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=f.count*t}let o=new e(s),a=new Rt(o,t,n),l=0;for(let c=0;c<i.length;++c){let f=i[c];if(f.isInterleavedBufferAttribute){let u=l/t;for(let d=0,h=f.count;d<h;d++)for(let m=0;m<t;m++){let x=f.getComponent(d,m);a.setComponent(d+u,m,x)}}else o.set(f.array,l);l+=f.count*t}return r!==void 0&&(a.gpuType=r),a}function kp(i,e){if(e===hp)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===vo||e===tl){let t=i.getIndex();if(t===null){let o=[],a=i.getAttribute("position");if(a!==void 0){for(let l=0;l<a.count;l++)o.push(l);i.setIndex(o),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,r=[];if(e===vo)for(let o=1;o<=n;o++)r.push(t.getX(0)),r.push(t.getX(o)),r.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(r.push(t.getX(o)),r.push(t.getX(o+1)),r.push(t.getX(o+2))):(r.push(t.getX(o+2)),r.push(t.getX(o+1)),r.push(t.getX(o)));r.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let s=i.clone();return s.setIndex(r),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}var Ai=class extends vi{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Xp(t)}),this.register(function(t){return new $p(t)}),this.register(function(t){return new nm(t)}),this.register(function(t){return new im(t)}),this.register(function(t){return new rm(t)}),this.register(function(t){return new Kp(t)}),this.register(function(t){return new Zp(t)}),this.register(function(t){return new jp(t)}),this.register(function(t){return new Jp(t)}),this.register(function(t){return new qp(t)}),this.register(function(t){return new Qp(t)}),this.register(function(t){return new Yp(t)}),this.register(function(t){return new tm(t)}),this.register(function(t){return new em(t)}),this.register(function(t){return new Gp(t)}),this.register(function(t){return new sm(t)}),this.register(function(t){return new om(t)})}load(e,t,n,r){let s=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=Zi.extractUrlBase(e);o=Zi.resolveURL(c,this.path)}else o=Zi.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){r?r(c):console.error(c),s.manager.itemError(e),s.manager.itemEnd(e)},l=new po(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{s.parse(c,o,function(f){t(f),s.manager.itemEnd(e)},a)}catch(f){a(f)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,r){let s,o={},a={},l=new TextDecoder;if(typeof e=="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===p_){try{o[Ye.KHR_BINARY_GLTF]=new am(e)}catch(u){r&&r(u);return}s=JSON.parse(o[Ye.KHR_BINARY_GLTF].content)}else s=JSON.parse(l.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){r&&r(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new pm(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let f=0;f<this.pluginCallbacks.length;f++){let u=this.pluginCallbacks[f](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(s.extensionsUsed)for(let f=0;f<s.extensionsUsed.length;++f){let u=s.extensionsUsed[f],d=s.extensionsRequired||[];switch(u){case Ye.KHR_MATERIALS_UNLIT:o[u]=new Wp;break;case Ye.KHR_DRACO_MESH_COMPRESSION:o[u]=new lm(s,this.dracoLoader);break;case Ye.KHR_TEXTURE_TRANSFORM:o[u]=new cm;break;case Ye.KHR_MESH_QUANTIZATION:o[u]=new um;break;default:d.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,r)}parseAsync(e,t){let n=this;return new Promise(function(r,s){n.parse(e,t,r,s)})}};function bT(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}var Ye={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Gp=class{constructor(e){this.parser=e,this.name=Ye.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,r=t.length;n<r;n++){let s=t[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,r=t.cache.get(n);if(r)return r;let s=t.json,l=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e],c,f=new be(16777215);l.color!==void 0&&f.setRGB(l.color[0],l.color[1],l.color[2],rn);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new yr(f),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Zr(f),c.distance=u;break;case"spot":c=new Xa(f),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Ti(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),r=Promise.resolve(c),t.cache.add(n,r),r}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,s=n.json.nodes[e],a=(s.extensions&&s.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},Wp=class{constructor(){this.name=Ye.KHR_MATERIALS_UNLIT}getMaterialType(){return Nt}extendParams(e,t,n){let r=[];e.color=new be(1,1,1),e.opacity=1;let s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let o=s.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],rn),e.opacity=o[3]}s.baseColorTexture!==void 0&&r.push(n.assignTexture(e,"map",s.baseColorTexture,Dt))}return Promise.all(r)}},qp=class{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let r=this.parser.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=r.extensions[this.name].emissiveStrength;return s!==void 0&&(t.emissiveIntensity=s),Promise.resolve()}},Xp=class{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:bn}extendMaterialParams(e,t){let n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=[],o=r.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(s.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let a=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new le(a,a)}return Promise.all(s)}},$p=class{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:bn}extendMaterialParams(e,t){let r=this.parser.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=r.extensions[this.name];return t.dispersion=s.dispersion!==void 0?s.dispersion:0,Promise.resolve()}},Yp=class{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:bn}extendMaterialParams(e,t){let n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=[],o=r.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(s)}},Kp=class{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:bn}extendMaterialParams(e,t){let n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=[];t.sheenColor=new be(0,0,0),t.sheenRoughness=0,t.sheen=1;let o=r.extensions[this.name];if(o.sheenColorFactor!==void 0){let a=o.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],rn)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&s.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,Dt)),o.sheenRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(s)}},Zp=class{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:bn}extendMaterialParams(e,t){let n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=[],o=r.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&s.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(s)}},jp=class{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:bn}extendMaterialParams(e,t){let n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=[],o=r.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&s.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;let a=o.attenuationColor||[1,1,1];return t.attenuationColor=new be().setRGB(a[0],a[1],a[2],rn),Promise.all(s)}},Jp=class{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:bn}extendMaterialParams(e,t){let r=this.parser.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=r.extensions[this.name];return t.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}},Qp=class{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:bn}extendMaterialParams(e,t){let n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=[],o=r.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&s.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));let a=o.specularColorFactor||[1,1,1];return t.specularColor=new be().setRGB(a[0],a[1],a[2],rn),o.specularColorTexture!==void 0&&s.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,Dt)),Promise.all(s)}},em=class{constructor(e){this.parser=e,this.name=Ye.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:bn}extendMaterialParams(e,t){let n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=[],o=r.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&s.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(s)}},tm=class{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:bn}extendMaterialParams(e,t){let n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let s=[],o=r.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&s.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(s)}},nm=class{constructor(e){this.parser=e,this.name=Ye.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,r=n.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let s=r.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,s.source,o)}},im=class{constructor(e){this.parser=e,this.name=Ye.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,r=n.json,s=r.textures[e];if(!s.extensions||!s.extensions[t])return null;let o=s.extensions[t],a=r.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},rm=class{constructor(e){this.parser=e,this.name=Ye.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,r=n.json,s=r.textures[e];if(!s.extensions||!s.extensions[t])return null;let o=s.extensions[t],a=r.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},sm=class{constructor(e){this.name=Ye.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let r=n.extensions[this.name],s=this.parser.getDependency("buffer",r.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(a){let l=r.byteOffset||0,c=r.byteLength||0,f=r.count,u=r.byteStride,d=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(f,u,d,r.mode,r.filter).then(function(h){return h.buffer}):o.ready.then(function(){let h=new ArrayBuffer(f*u);return o.decodeGltfBuffer(new Uint8Array(h),f,u,d,r.mode,r.filter),h})})}else return null}},om=class{constructor(e){this.name=Ye.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let r=t.meshes[n.mesh];for(let c of r.primitives)if(c.mode!==Xn.TRIANGLES&&c.mode!==Xn.TRIANGLE_STRIP&&c.mode!==Xn.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(f=>(l[c]=f,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let f=c.pop(),u=f.isGroup?f.children:[f],d=c[0].count,h=[];for(let m of u){let x=new Ie,g=new R,p=new vn,M=new R(1,1,1),y=new si(m.geometry,m.material,d);for(let _=0;_<d;_++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,_),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,_),l.SCALE&&M.fromBufferAttribute(l.SCALE,_),y.setMatrixAt(_,x.compose(g,p,M));for(let _ in l)if(_==="_COLOR_0"){let A=l[_];y.instanceColor=new xr(A.array,A.itemSize,A.normalized)}else _!=="TRANSLATION"&&_!=="ROTATION"&&_!=="SCALE"&&m.geometry.setAttribute(_,l[_]);ut.prototype.copy.call(y,m),this.parser.assignFinalMaterial(y),h.push(y)}return f.isGroup?(f.clear(),f.add(...h),f):h[0]}))}},p_="glTF",il=12,u_={JSON:1313821514,BIN:5130562},am=class{constructor(e){this.name=Ye.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,il),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==p_)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let r=this.header.length-il,s=new DataView(e,il),o=0;for(;o<r;){let a=s.getUint32(o,!0);o+=4;let l=s.getUint32(o,!0);if(o+=4,l===u_.JSON){let c=new Uint8Array(e,il+o,a);this.content=n.decode(c)}else if(l===u_.BIN){let c=il+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},lm=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Ye.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,r=this.dracoLoader,s=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let f in o){let u=dm[f]||f.toLowerCase();a[u]=o[f]}for(let f in e.attributes){let u=dm[f]||f.toLowerCase();if(o[f]!==void 0){let d=n.accessors[e.attributes[f]],h=Ao[d.componentType];c[u]=h.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",s).then(function(f){return new Promise(function(u,d){r.decodeDracoFile(f,function(h){for(let m in h.attributes){let x=h.attributes[m],g=l[m];g!==void 0&&(x.normalized=g)}u(h)},a,c,rn,d)})})}},cm=class{constructor(){this.name=Ye.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},um=class{constructor(){this.name=Ye.KHR_MESH_QUANTIZATION}},sf=class extends $i{constructor(e,t,n,r){super(e,t,n,r)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,s=e*r*3+r;for(let o=0;o!==r;o++)t[o]=n[s+o];return t}interpolate_(e,t,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,f=r-t,u=(n-t)/f,d=u*u,h=d*u,m=e*c,x=m-c,g=-2*h+3*d,p=h-d,M=1-g,y=p-d+u;for(let _=0;_!==a;_++){let A=o[x+_+a],T=o[x+_+l]*f,E=o[m+_+a],P=o[m+_]*f;s[_]=M*A+y*T+g*E+p*P}return s}},wT=new vn,fm=class extends sf{interpolate_(e,t,n,r){let s=super.interpolate_(e,t,n,r);return wT.fromArray(s).normalize().toArray(s),s}},Xn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Ao={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},f_={9728:nn,9729:gn,9984:pu,9985:mo,9986:Qr,9987:oi},d_={33071:hi,33648:Js,10497:mi},zp={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},dm={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Mr={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},TT={CUBICSPLINE:void 0,LINEAR:Gr,STEP:Vr},Hp={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function AT(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new xn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:In})),i.DefaultMaterial}function ss(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Ti(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function ET(i,e,t){let n=!1,r=!1,s=!1;for(let c=0,f=e.length;c<f;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(r=!0),u.COLOR_0!==void 0&&(s=!0),n&&r&&s)break}if(!n&&!r&&!s)return Promise.resolve(i);let o=[],a=[],l=[];for(let c=0,f=e.length;c<f;c++){let u=e[c];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;o.push(d)}if(r){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;a.push(d)}if(s){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let f=c[0],u=c[1],d=c[2];return n&&(i.morphAttributes.position=f),r&&(i.morphAttributes.normal=u),s&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function CT(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,r=t.length;n<r;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function RT(i){let e,t=i.extensions&&i.extensions[Ye.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Vp(t.attributes):e=i.indices+":"+Vp(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,r=i.targets.length;n<r;n++)e+=":"+Vp(i.targets[n]);return e}function Vp(i){let e="",t=Object.keys(i).sort();for(let n=0,r=t.length;n<r;n++)e+=t[n]+":"+i[t[n]]+";";return e}function hm(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function PT(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var IT=new Ie,pm=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new bT,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,r=-1,s=!1,o=-1;if(typeof navigator<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);r=n&&l?parseInt(l[1],10):-1,s=a.indexOf("Firefox")>-1,o=s?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&r<17||s&&o<98?this.textureLoader=new Ga(this.options.manager):this.textureLoader=new $a(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new po(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,r=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][r.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:r.asset,parser:n,userData:{}};return ss(s,a,r),Ti(a,r),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let r=0,s=t.length;r<s;r++){let o=t[r].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let r=0,s=e.length;r<s;r++){let o=e[r];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let r=n.clone(),s=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,f]of o.children.entries())s(f,a.children[c])};return s(n,r),r.name+="_instance_"+e.uses[t]++,r}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let r=e(t[n]);if(r)return r}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let r=0;r<t.length;r++){let s=e(t[r]);s&&n.push(s)}return n}getDependency(e,t){let n=e+":"+t,r=this.cache.get(n);if(!r){switch(e){case"scene":r=this.loadScene(t);break;case"node":r=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":r=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":r=this.loadAccessor(t);break;case"bufferView":r=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":r=this.loadBuffer(t);break;case"material":r=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":r=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":r=this.loadSkin(t);break;case"animation":r=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":r=this.loadCamera(t);break;default:if(r=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!r)throw new Error("Unknown type: "+e);break}this.cache.add(n,r)}return r}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,r=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(r.map(function(s,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Ye.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(s,o){n.load(Zi.resolveURL(t.uri,r.path),s,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let r=t.byteLength||0,s=t.byteOffset||0;return n.slice(s,s+r)})}loadAccessor(e){let t=this,n=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let o=zp[r.type],a=Ao[r.componentType],l=r.normalized===!0,c=new a(r.count*o);return Promise.resolve(new Rt(c,o,l))}let s=[];return r.bufferView!==void 0?s.push(this.getDependency("bufferView",r.bufferView)):s.push(null),r.sparse!==void 0&&(s.push(this.getDependency("bufferView",r.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",r.sparse.values.bufferView))),Promise.all(s).then(function(o){let a=o[0],l=zp[r.type],c=Ao[r.componentType],f=c.BYTES_PER_ELEMENT,u=f*l,d=r.byteOffset||0,h=r.bufferView!==void 0?n.bufferViews[r.bufferView].byteStride:void 0,m=r.normalized===!0,x,g;if(h&&h!==u){let p=Math.floor(d/h),M="InterleavedBuffer:"+r.bufferView+":"+r.componentType+":"+p+":"+r.count,y=t.cache.get(M);y||(x=new c(a,p*h,r.count*h/f),y=new qr(x,h/f),t.cache.add(M,y)),g=new gr(y,l,d%h/f,m)}else a===null?x=new c(r.count*l):x=new c(a,d,r.count*l),g=new Rt(x,l,m);if(r.sparse!==void 0){let p=zp.SCALAR,M=Ao[r.sparse.indices.componentType],y=r.sparse.indices.byteOffset||0,_=r.sparse.values.byteOffset||0,A=new M(o[1],y,r.sparse.count*p),T=new c(o[2],_,r.sparse.count*l);a!==null&&(g=new Rt(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let E=0,P=A.length;E<P;E++){let b=A[E];if(g.setX(b,T[E*l]),l>=2&&g.setY(b,T[E*l+1]),l>=3&&g.setZ(b,T[E*l+2]),l>=4&&g.setW(b,T[E*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=m}return g})}loadTexture(e){let t=this.json,n=this.options,s=t.textures[e].source,o=t.images[s],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,s,a)}loadTextureImage(e,t,n){let r=this,s=this.json,o=s.textures[e],a=s.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(f){f.flipY=!1,f.name=o.name||a.name||"",f.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(f.name=a.uri);let d=(s.samplers||{})[o.sampler]||{};return f.magFilter=f_[d.magFilter]||gn,f.minFilter=f_[d.minFilter]||oi,f.wrapS=d_[d.wrapS]||mi,f.wrapT=d_[d.wrapT]||mi,f.generateMipmaps=!f.isCompressedTexture&&f.minFilter!==nn&&f.minFilter!==gn,r.associations.set(f,{textures:e}),f}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,r=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let o=r.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1;if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(u){c=!0;let d=new Blob([u],{type:o.mimeType});return l=a.createObjectURL(d),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let f=Promise.resolve(l).then(function(u){return new Promise(function(d,h){let m=d;t.isImageBitmapLoader===!0&&(m=function(x){let g=new Vt(x);g.needsUpdate=!0,d(g)}),t.load(Zi.resolveURL(u,s.path),m,void 0,h)})}).then(function(u){return c===!0&&a.revokeObjectURL(l),Ti(u,o),u.userData.mimeType=o.mimeType||PT(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=f,f}assignTexture(e,t,n,r){let s=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),s.extensions[Ye.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[Ye.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=s.associations.get(o);o=s.extensions[Ye.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),s.associations.set(o,l)}}return r!==void 0&&(o.colorSpace=r),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,r=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new co,un.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new lo,un.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(r||s||o){let a="ClonedMaterial:"+n.uuid+":";r&&(a+="derivative-tangents:"),s&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),s&&(l.vertexColors=!0),o&&(l.flatShading=!0),r&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return xn}loadMaterial(e){let t=this,n=this.json,r=this.extensions,s=n.materials[e],o,a={},l=s.extensions||{},c=[];if(l[Ye.KHR_MATERIALS_UNLIT]){let u=r[Ye.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),c.push(u.extendParams(a,s,t))}else{let u=s.pbrMetallicRoughness||{};if(a.color=new be(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],rn),a.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",u.baseColorTexture,Dt)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}s.doubleSided===!0&&(a.side=fn);let f=s.alphaMode||Hp.OPAQUE;if(f===Hp.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,f===Hp.MASK&&(a.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&o!==Nt&&(c.push(t.assignTexture(a,"normalMap",s.normalTexture)),a.normalScale=new le(1,1),s.normalTexture.scale!==void 0)){let u=s.normalTexture.scale;a.normalScale.set(u,u)}if(s.occlusionTexture!==void 0&&o!==Nt&&(c.push(t.assignTexture(a,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&o!==Nt){let u=s.emissiveFactor;a.emissive=new be().setRGB(u[0],u[1],u[2],rn)}return s.emissiveTexture!==void 0&&o!==Nt&&c.push(t.assignTexture(a,"emissiveMap",s.emissiveTexture,Dt)),Promise.all(c).then(function(){let u=new o(a);return s.name&&(u.name=s.name),Ti(u,s),t.associations.set(u,{materials:e}),s.extensions&&ss(r,u,s),u})}createUniqueName(e){let t=ht.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,r=this.primitiveCache;function s(a){return n[Ye.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return h_(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],f=RT(c),u=r[f];if(u)o.push(u.promise);else{let d;c.extensions&&c.extensions[Ye.KHR_DRACO_MESH_COMPRESSION]?d=s(c):d=h_(new Ft,c,t),r[f]={primitive:c,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,r=this.extensions,s=n.meshes[e],o=s.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let f=o[l].material===void 0?AT(this.cache):this.getDependency("material",o[l].material);a.push(f)}return a.push(t.loadGeometries(o)),Promise.all(a).then(function(l){let c=l.slice(0,l.length-1),f=l[l.length-1],u=[];for(let h=0,m=f.length;h<m;h++){let x=f[h],g=o[h],p,M=c[h];if(g.mode===Xn.TRIANGLES||g.mode===Xn.TRIANGLE_STRIP||g.mode===Xn.TRIANGLE_FAN||g.mode===void 0)p=s.isSkinnedMesh===!0?new ya(x,M):new it(x,M),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),g.mode===Xn.TRIANGLE_STRIP?p.geometry=kp(p.geometry,tl):g.mode===Xn.TRIANGLE_FAN&&(p.geometry=kp(p.geometry,vo));else if(g.mode===Xn.LINES)p=new Sa(x,M);else if(g.mode===Xn.LINE_STRIP)p=new Xr(x,M);else if(g.mode===Xn.LINE_LOOP)p=new ba(x,M);else if(g.mode===Xn.POINTS)p=new wa(x,M);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(p.geometry.morphAttributes).length>0&&CT(p,s),p.name=t.createUniqueName(s.name||"mesh_"+e),Ti(p,s),g.extensions&&ss(r,p,g),t.assignFinalMaterial(p),u.push(p)}for(let h=0,m=u.length;h<m;h++)t.associations.set(u[h],{meshes:e,primitives:h});if(u.length===1)return s.extensions&&ss(r,u[0],s),u[0];let d=new Ct;s.extensions&&ss(r,d,s),t.associations.set(d,{meshes:e});for(let h=0,m=u.length;h<m;h++)d.add(u[h]);return d})}loadCamera(e){let t,n=this.json.cameras[e],r=n[n.type];if(!r){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Ut(vr.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):n.type==="orthographic"&&(t=new Mi(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Ti(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let r=0,s=t.joints.length;r<s;r++)n.push(this._loadNodeShallow(t.joints[r]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(r){let s=r.pop(),o=r,a=[],l=[];for(let c=0,f=o.length;c<f;c++){let u=o[c];if(u){a.push(u);let d=new Ie;s!==null&&d.fromArray(s.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Ma(a,l)})}loadAnimation(e){let t=this.json,n=this,r=t.animations[e],s=r.name?r.name:"animation_"+e,o=[],a=[],l=[],c=[],f=[];for(let u=0,d=r.channels.length;u<d;u++){let h=r.channels[u],m=r.samplers[h.sampler],x=h.target,g=x.node,p=r.parameters!==void 0?r.parameters[m.input]:m.input,M=r.parameters!==void 0?r.parameters[m.output]:m.output;x.node!==void 0&&(o.push(this.getDependency("node",g)),a.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",M)),c.push(m),f.push(x))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(f)]).then(function(u){let d=u[0],h=u[1],m=u[2],x=u[3],g=u[4],p=[];for(let y=0,_=d.length;y<_;y++){let A=d[y],T=h[y],E=m[y],P=x[y],b=g[y];if(A===void 0)continue;A.updateMatrix&&A.updateMatrix();let S=n._createAnimationTracks(A,T,E,P,b);if(S)for(let D=0;D<S.length;D++)p.push(S[D])}let M=new Va(s,void 0,p);return Ti(M,r),M})}createNodeMesh(e){let t=this.json,n=this,r=t.nodes[e];return r.mesh===void 0?null:n.getDependency("mesh",r.mesh).then(function(s){let o=n._getNodeRef(n.meshCache,r.mesh,s);return r.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=r.weights.length;l<c;l++)a.morphTargetInfluences[l]=r.weights[l]}),o})}loadNode(e){let t=this.json,n=this,r=t.nodes[e],s=n._loadNodeShallow(e),o=[],a=r.children||[];for(let c=0,f=a.length;c<f;c++)o.push(n.getDependency("node",a[c]));let l=r.skin===void 0?Promise.resolve(null):n.getDependency("skin",r.skin);return Promise.all([s,Promise.all(o),l]).then(function(c){let f=c[0],u=c[1],d=c[2];d!==null&&f.traverse(function(h){h.isSkinnedMesh&&h.bind(d,IT)});for(let h=0,m=u.length;h<m;h++)f.add(u[h]);return f})}_loadNodeShallow(e){let t=this.json,n=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let s=t.nodes[e],o=s.name?r.createUniqueName(s.name):"",a=[],l=r._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),s.camera!==void 0&&a.push(r.getDependency("camera",s.camera).then(function(c){return r._getNodeRef(r.cameraCache,s.camera,c)})),r._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let f;if(s.isBone===!0?f=new oo:c.length>1?f=new Ct:c.length===1?f=c[0]:f=new ut,f!==c[0])for(let u=0,d=c.length;u<d;u++)f.add(c[u]);if(s.name&&(f.userData.name=s.name,f.name=o),Ti(f,s),s.extensions&&ss(n,f,s),s.matrix!==void 0){let u=new Ie;u.fromArray(s.matrix),f.applyMatrix4(u)}else s.translation!==void 0&&f.position.fromArray(s.translation),s.rotation!==void 0&&f.quaternion.fromArray(s.rotation),s.scale!==void 0&&f.scale.fromArray(s.scale);if(!r.associations.has(f))r.associations.set(f,{});else if(s.mesh!==void 0&&r.meshCache.refs[s.mesh]>1){let u=r.associations.get(f);r.associations.set(f,{...u})}return r.associations.get(f).nodes=e,f}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],r=this,s=new Ct;n.name&&(s.name=r.createUniqueName(n.name)),Ti(s,n),n.extensions&&ss(t,s,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(r.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let f=0,u=l.length;f<u;f++)s.add(l[f]);let c=f=>{let u=new Map;for(let[d,h]of r.associations)(d instanceof un||d instanceof Vt)&&u.set(d,h);return f.traverse(d=>{let h=r.associations.get(d);h!=null&&u.set(d,h)}),u};return r.associations=c(s),s})}_createAnimationTracks(e,t,n,r,s){let o=[],a=e.name?e.name:e.uuid,l=[];Mr[s.path]===Mr.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(a);let c;switch(Mr[s.path]){case Mr.weights:c=xi;break;case Mr.rotation:c=_i;break;case Mr.translation:case Mr.scale:c=yi;break;default:switch(n.itemSize){case 1:c=xi;break;case 2:case 3:default:c=yi;break}break}let f=r.interpolation!==void 0?TT[r.interpolation]:Gr,u=this._getArrayFromAccessor(n);for(let d=0,h=l.length;d<h;d++){let m=new c(l[d]+"."+Mr[s.path],t.array,u,f);r.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(m),o.push(m)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=hm(t.constructor),r=new Float32Array(t.length);for(let s=0,o=t.length;s<o;s++)r[s]=t[s]*n;t=r}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let r=this instanceof _i?fm:sf;return new r(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function LT(i,e,t){let n=e.attributes,r=new cn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(r.set(new R(l[0],l[1],l[2]),new R(c[0],c[1],c[2])),a.normalized){let f=hm(Ao[a.componentType]);r.min.multiplyScalar(f),r.max.multiplyScalar(f)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let s=e.targets;if(s!==void 0){let a=new R,l=new R;for(let c=0,f=s.length;c<f;c++){let u=s[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],h=d.min,m=d.max;if(h!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(h[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(h[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(h[2]),Math.abs(m[2]))),d.normalized){let x=hm(Ao[d.componentType]);l.multiplyScalar(x)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}r.expandByVector(a)}i.boundingBox=r;let o=new Mn;r.getCenter(o.center),o.radius=r.min.distanceTo(r.max)/2,i.boundingSphere=o}function h_(i,e,t){let n=e.attributes,r=[];function s(o,a){return t.getDependency("accessor",o).then(function(l){i.setAttribute(a,l)})}for(let o in n){let a=dm[o]||o.toLowerCase();a in i.attributes||r.push(s(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});r.push(o)}return Ze.workingColorSpace!==rn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ze.workingColorSpace}" not supported.`),Ti(i,e),LT(i,e,t),Promise.all(r).then(function(){return e.targets!==void 0?ET(i,e.targets,t):i})}var m_=new Map,g_=new WeakMap,DT;async function x_(){return DT??=new Ai().loadAsync("/models/carts.glb").then(({scene:i})=>{i.traverse(e=>{e.isMesh&&(e.castShadow=e.receiveShadow=!0,e.material.side=In)});for(let e of i.children)m_.set(e.name,e)})}function mm(i){let e=m_.get(i);if(!e)throw Error("Unable to find loaded model: "+i);let t=new Ct;t.name=i;for(let n of e.children)t.add(n.clone(!0));return t}var __=()=>mm("checkout"),y_=()=>mm("lift");function sl(i){let e=mm(i),t=e.children.filter(n=>n.name.startsWith(i+"Roller"));for(let n of t)n.rotation.order="YXZ";return g_.set(e,t),e}function ol(i,e,t=0){let n=Math.max(-1,Math.min(1,t));for(let r of g_.get(i)||[]){let{x:s,y:o,z:a}=r.position,l=e*(1-n*s*.65);r.rotation.x=(r.rotation.x+l/o)%(Math.PI*2),a>1&&(r.rotation.y=.12*n)}}function rl(i,e,...t){return t.flatMap(n=>[[-i,e,n],[i,e,n]])}var UT={swift:[...rl(.103,.737,.84,1.088),...rl(.103,.947,.964)],classic:[...rl(.129,.659,.964,1.199,.729),[-.118,.889,1.1],[.118,.889,.964],[-.118,.889,.834]],max:[...rl(.134,.599,.907,1.117,.697,1.327),...rl(.13,.811,1.012,.785,1.239)]},v_=i=>UT[i].map(e=>[...e]);function M_(i,e){let t=.488*Math.max(0,Math.min(1,e));i.getObjectByName("DoorLeft").position.x=-t,i.getObjectByName("DoorRight").position.x=t}var xm,S_;async function E_(){return S_??=new Ai().loadAsync("/models/people.glb").then(i=>{xm=i.scene,xm.traverse(e=>{e.isMesh&&(e.castShadow=!0,e.receiveShadow=!0)})}),S_}var b_=2*Math.PI,{sin:Ei,cos:al,abs:w_,min:of,max:_m}=Math,{lerp:ll,smoothstep:li}=vr,NT=new R(0,-1,0),Eo=new R,af=new R,gm=new R,os=new R;function T_(i,e,t,n,r,s,o,a){Eo.subVectors(t,i.position);let l=_m(.001,Eo.length());Eo.multiplyScalar(1/l),af.set(s,o,a),af.addScaledVector(Eo,-af.dot(Eo)).normalize();let c=(n*n-r*r+l*l)/(2*l);gm.copy(i.position).addScaledVector(Eo,c).addScaledVector(af,Math.sqrt(_m(0,n*n-c*c))),e.position.copy(gm),A_(i,gm,n),A_(e,t,r)}function A_(i,e,t){os.subVectors(e,i.position),i.scale.y=os.length()/t,i.quaternion.setFromUnitVectors(NT,os.normalize())}var FT=0;function cl(i){let e=xm.getObjectByName(i).clone(!0);e.position.set(0,0,0);let t=M=>e.getObjectByName(i+"_"+M),n=t("body"),r=t("head"),s=t("eyes"),o=t("tail"),a=["L","R"].map((M,y)=>({s:y===0?1:-1,arm:t("arm"+M),fore:t("fore"+M),hand:t("hand"+M),thigh:t("thigh"+M),shin:t("shin"+M),foot:t("foot"+M)})),l=i==="gran",c=l?.9:i==="man"?1.12:i==="clerk"?.94:i==="student"?1.03:1,f=l?1.05:i==="man"?1.105:i==="student"?.95:1;n.scale.set(f,c,1),r.scale.set(1/f,1/c,1);let u=FT++*.678391%1,d=.5+u*3,h=u,m=0,x=0,g=new R;function p(M,y=0,_=!1,A=0,T=0,E=-1,P=!1){let b=of(.1,M);d+=b,m=ll(m,of(5.5,w_(y)),1-Math.exp(-18*b)),x=ll(x,vr.clamp(T,-1,1),1-Math.exp(-10*b));let S=li(m,1.4,3.55),D=li(m,0,.77),B=(l?1.07:.91)+.198*m+.12*S;h=(h+b*B*li(m,0,.45))%1;let V=b_*h,X=Ei(V),N=al(V),I=ll(.56,.246,S),H=of(.33,m*I/(2*B)),k=li(A,0,.4)*(1-li(A,.44,.81)),K=li(A,.43,.82)*(1-li(A,.82,1)),Z=P?k:0,ce=Ei(d*2.65),Ee=.735+.003*ce-D*(.006+.032*S+.053*N*N);n.position.set(.023*X*D+.128*Z*E,Ee-.304*Z,.046*K+.018*k-.208*Z),n.rotation.set((l?.11:.023)+(_?.042:0)+.105*S+.19*K+.055*k+.56*Z,-.116*N*D*(_?.42:1)+.28*k*E+.12*x,-.107*x-(.041*k+.09*Z)*E-.014*X*D,"YXZ"),r.rotation.set(-n.rotation.x*.75+.023*ce+.17*K+.42*Z,(.44*k-.17*Z)*E+.27*x+.072*Ei(d*1.23)+.065*N*D,.02*Ei(d*1.47)+.04*x,"YXZ"),s.scale.y=1-.954*Math.exp(-Math.pow(((d+.18)%(3.92+u)-.18)*20,2)),o&&o.rotation.set(.08*ce+.15*al(2*V)*D+.079*K,0,.2*X*D+.14*x);for(let{s:Ce,arm:Xe,fore:je,hand:$,thigh:Q,shin:pe,foot:Le}of a){let Me=(h+(Ce<0?.5:0)+.75+I/2)%1,We=Me/I,It=_m(0,(Me-I)/(1-I)),L=Ei(Math.PI*It),mt=We<1?1-2*We:-al(Math.PI*It),Be=D*(We<1?.35*li(We,.67,1)-.17*(1-li(We,0,.22)):ll(.35,-.17,li(It,.13,.89))+.63*S*Ei(b_*It)*L),De=(.056+.153*S)*L*D;Le.position.set(.097*Ce+n.position.x*.24,.084*al(Be)+(Be>0?.167:.071)*w_(Ei(Be))+De,H*mt+(1-D)*.035*Ce),Le.rotation.set(Be,.077*Ce+.13*x,0,"YXZ"),Q.position.copy(n.position),Q.position.x+=.088*Ce,Q.position.z+=.027*Ce*N*D,T_(Q,pe,Le.position,.334,.328,(.13+.15*Z)*Ce,0,1);let _e=Math.atan2(pe.position.z-Q.position.z,Q.position.y-pe.position.y)+n.rotation.x;n.morphTargetInfluences&&(n.morphTargetInfluences[n.morphTargetDictionary[Ce>0?"KneeL":"KneeR"]]=li(_e,.32,1.28)),Xe.position.set(.2*Ce*f,.402*c,0).applyQuaternion(n.quaternion).add(n.position);let ot=Ce===E,ge=_?1:0,Ue=ot?k:0,yt=ot?K:0,bt=of(1,Ue+yt),C=Ei(Math.PI*A),v=.18-.47*D*Ce*N+.39*S;if($.position.set(Xe.position.x+.066*Ce,Xe.position.y-.565*al(v)+.091*S,Xe.position.z+.53*Ei(v)),_&&$.position.set(.215*Ce,1.01,.48),ot&&($.position.multiplyScalar(1-bt),$.position.x+=Ce*((P?.468:.697)*Ue+.14*yt+(P?.09*Ei(Math.PI*Ue):0)),$.position.y+=(P?.128:1.22)*Ue+1.15*yt+.07*C,$.position.z+=(P?.212:.325)*Ue+.62*yt),$.rotation.set(-ll(v+.26+.4*S,1.47,ge)-Ue*(P?-1.16:.16)+yt*.49,Ce*Ue*1.05,(1-ge)*Ce*.12,"YXZ"),g.set(0,.06,.007).applyQuaternion($.quaternion).add($.position),ot&&Ue+yt>0){let z=os.subVectors(g,Xe.position).length()-.524;z>0&&(os.setLength(z),$.position.sub(os),g.sub(os))}T_(Xe,je,g,.268,.26,.39*Ce,-.96,-.87+ge*.5)}}return p(0),{root:e,update:p}}var C_=17,dl=[2.5,5.25,8],ul=1.68,lf=.95,{smoothstep:fl,lerp:BT,clamp:OT}=vr;function P_(i,e){let t=i-(e<0?5:13.5);return t-C_*Math.floor((t+4)/C_)}function cf(i,e){if(i.queues===!0&&e&&(e.type==null||e.type==="cash")&&!e.floor){let t=P_(i.time,e.x);if(t>=0&&t<8)return{count:t<dl[0]?3:t<dl[1]?2:1,seconds:Math.ceil(8-t)}}return{count:0,seconds:0}}var I_=[[3.88],[4.96,3.24],[6.93,5.19,3.88]];function R_(i,e){let t=I_[e];if(i<0){let l=-i;return t[0]+1.95*(l<.4?l*l/.8:l-.2)}let n=t[0];for(let l=0;l<e;l++){let c=dl[l]-.63;n=BT(n,t[l+1],fl(i,c,c+1.31))}let r=dl[e]-i,o=(t[e]-ul)/1.85+.16-r,a=o<=0?0:o<.32?o*o/.64:o-.16;return n-1.85*a}function kT(){let i=[];function e(n,r,s,o,a,l=0){n.rotateZ(l).translate(r,s,o);let c=new be(a),f=n.attributes.position.count,u=new Rt(new Float32Array(f*3),3);for(let d=0;d<f;d++)u.setXYZ(d,c.r,c.g,c.b);n.setAttribute("color",u),i.push(n)}e(new Gt(.284,.326,.209),0,0,0,14128207),e(new Gt(.296,.036,.219),0,.153,0,15974269),e(new Gt(.27,.018,.187),0,.167,0,8737075);for(let n of[-1,1])e(new ka(.079,.01,5,10,Math.PI),0,.166,.09*n,10642994),e(new Gt(.145,.095,.009),0,.005,.106*n,362357),e(new Gt(.033,.061,.01),0,.005,.109*n,16774350),e(new Gt(.069,.027,.01),0,.005,.109*n,16774350);e(new Xi(.066,9,6).scale(1,2.86,1),-.062,.232,0,15176759,.18),e(new Xi(.082,9,6),.059,.198,.03,15745058),e(new Xi(.048,8,5).scale(.5,1,.74),.091,.274,.019,5872953,-.65);let t=new it(rf(i),new xn({vertexColors:!0}));return t.geometry.userData.owned=!0,t}function zT(i,e,t,n){let r=(e<0?["mom","student","gran"]:["man","gran","student"])[t],s=cl(r),o=t===1?null:sl(t===0?"swift":"classic"),a=new Ct,l=n.clone();if(a.name="Checkout_"+(e<0?"left_":"right_")+t,a.add(s.root,l),o){a.add(o),l.position.set(-.03,t===0?.866:.765,.97);let u=l.clone();u.position.set(.067,t===0?.79:.717,.75),u.rotation.y=.18,a.add(u)}let c=new it(new Ea(1,24),new Nt({color:6439210,transparent:!0,opacity:.19,depthWrite:!1}));c.geometry.userData.owned=!0,c.rotation.x=-Math.PI/2,c.position.set(0,.028,o?.58:.015),c.scale.set(.43,o?1.03:.33,1),a.add(c);let f=new Map;return a.traverse(u=>{if(u.isMesh){if(u.castShadow=!1,!f.has(u.material)){let d=u.material.clone();d.userData.owned=!0,f.set(u.material,d)}u.material=f.get(u.material)}}),i.add(a),(u,d)=>{let h=R_(u,t),m=OT((ul-h)/lf,0,Math.PI/2),x=Math.max(0,ul-h-lf*Math.PI/2),g=9.108+lf*(1-Math.cos(m))+x,p=(1-fl(h,9.67,10.94))*(1-fl(g,10.7,11.77));if(a.visible=p>0,!a.visible)return;for(let[E,P]of f){P.opacity=E.opacity*p;let b=E.transparent||p<1;P.transparent!==b&&(P.transparent=b,P.needsUpdate=!0)}let M=R_(u-.012,t)-h,y=Math.max(0,M/.012),_=dl[t]-u,A=fl(_,1.33,1.59)*(1-fl(_,1.95,2.23)),T=e*(m-Math.PI/2);if(a.position.set(e*(h>=ul?h:ul-lf*Math.sin(m)),0,g),a.rotation.y=T+(o?0:e*.51*A),s.update(d,y,!!o,A*.427,0,e),o)ol(o,y*d,m>0&&m<Math.PI/2?e:0);else{let E=s.root.getObjectByName(r+"_hand"+(e<0?"L":"R"));l.position.copy(E.position),l.position.x-=e*.073,l.position.y-=.27,l.rotation.x=.084*y*Math.sin(6.1*u)}}}function L_(i,e){if(e.queues!==!0)return{update(){}};let t=kT(),n=[-1,1].map(s=>({side:s,shoppers:I_.map((o,a)=>zT(i,s,a,t))}));function r(s){for(let{side:o,shoppers:a}of n){let l=e.queues===!0?P_(e.time,o):13;for(let c of a)c(l,s)}}return r(0),{update:r}}var ke=Object.fromEntries([["apple","\u7EA2\u82F9\u679C",5.8,0],["orange","\u871C\u6A58",6.5,0],["melon","\u897F\u74DC",16.8,0],["carrot","\u80E1\u841D\u535C",3.5,0],["milk","\u9C9C\u725B\u5976",8.9,1],["yogurt","\u9178\u5976",6,1],["juice","\u6A59\u6C41",7.9,1],["cola","\u53EF\u4E50",4.5,1],["bread","\u6CD5\u68CD",9.9,2],["cake","\u5C0F\u86CB\u7CD5",13.5,2],["donut","\u751C\u751C\u5708",7.5,2],["biscuit","\u66F2\u5947",11.8,2],["rice","\u9999\u7C73",25,3],["chips","\u85AF\u7247",9.5,3],["tea","\u8317\u8336",29.9,3],["oil","\u98DF\u7528\u6CB9",36.9,3]].map(([i,e,t,n])=>[i,{id:i,name:e,price:t,cat:n}])),U_=["\u65B0\u9C9C\u679C\u852C","\u4E73\u54C1\u996E\u6599","\u70D8\u7119\u751C\u70B9","\u7CAE\u6CB9\u96F6\u98DF"],Ro=["#6eab43","#388cb0","#e99538","#e56146"],Xt={swift:{name:"\u8F7B\u5DE7\u5FEB\u8F66",speed:5.5,cap:6,grip:.52,note:"\u8F6C\u5411\u7075\u6D3B\uFF0C\u6025\u5F2F\u6613\u6389\u8D27"},classic:{name:"\u7ECF\u5178\u63A8\u8F66",speed:4.5,cap:9,grip:.76,note:"\u901F\u5EA6\u4E0E\u5BB9\u91CF\u517C\u987E"},max:{name:"\u52A0\u6DF1\u8D27\u8F66",speed:3.7,cap:14,grip:1.12,note:"\u5927\u5BB9\u91CF\uFF0C\u6DF1\u8F66\u6597\u66F4\u7A33"}},Ri={mom:"\u5988\u5988",gran:"\u5976\u5976",student:"\u5973\u5927\u5B66\u751F",man:"\u7238\u7238"},br={list:"\u6E05\u5355\u91C7\u8D2D",limit:"\u7CBE\u6253\u7EC6\u7B97",open:"\u81EA\u7531\u914D\u8D27"},wr={christmas:"\u5723\u8BDE\u5B63",spring:"\u6625\u8282\u5E74\u8D27",daily:"\u65E5\u5E38\u8425\u4E1A"},pt=i=>Number(i).toFixed(2).replace(/\.00$/,"").replace(/(\.\d)0$/,"$1"),Sr=i=>Math.round(i*100)/100,$t=(i,e,t)=>Math.max(e,Math.min(i,t)),Qt=(i,e)=>Math.hypot(i.x-e.x,i.z-e.z),ls=(i,e)=>Math.atan2(Math.sin(i-e),Math.cos(i-e)),HT=i=>({x:(i%4-1.5)*5.5,z:(Math.floor(i/4)-1)*5.5}),Ci=(i,e=ke[i].price,t=0,n=60,r=!1)=>({id:i,price:e,sale:t,seconds:n,rot:r}),uf=()=>({theme:"christmas",floors:[{name:"\u751F\u9C9C\u96C6\u5E02",slots:["melon","orange","carrot","juice","apple","milk","bread","yogurt","orange","donut","apple","cola"].map((i,e)=>e===10?Ci(i,6.8,3.9,60):e===5?Ci(i,8.9,6.5,90):e===8?Ci(i,5.9):Ci(i))},{name:"\u751F\u6D3B\u767E\u8D27",slots:["oil","tea","rice","juice","chips","cake","biscuit","bread","rice","milk","tea","chips"].map((i,e)=>e===5?Ci(i,13.5,8.9,120):e===8?Ci(i,21.8):e===9?Ci(i,7.8):Ci(i))}],mission:{mode:"list",budget:45,kinds:4,list:[["apple",1,6],["milk",1,8],["bread",1,10],["cake",1,14]].map(([i,e,t])=>({id:i,qty:e,max:t}))}}),pl=i=>[Math.floor(i/60),Math.floor(i%60)].map(e=>String(e).padStart(2,"0")).join(":"),as=(i,e)=>i.bag.filter(t=>t.id===e).length,cs=i=>Sr(i.bag.reduce((e,t)=>e+t.paid,0)),Po=(i,e)=>i?.sale>0?Math.max(0,Math.ceil(i.seconds-e)):0,ff=(i,e)=>i.override?.until>e,Nn=(i,e)=>ff(i,e)?i.override.price:Po(i,e)?i.sale:i.price,VT=i=>new Set(i.bag.map(e=>e.id)).size;function ml(i,e){let t=cs(e),n=VT(e),r=i.mode==="open"?[]:i.list.filter(c=>as(e,c.id)<c.qty),s=i.mode!=="open"&&e.bag.some(c=>!i.list.some(f=>f.id===c.id&&as(e,c.id)<=f.qty)),o=i.mode!=="list"&&t>i.budget,a=i.mode==="limit"&&e.bag.find(c=>i.list.some(f=>f.id===c.id&&f.max<c.paid)),l=o?"\u8D85\u51FA\u9884\u7B97 \xA5"+pt(t-i.budget):a?ke[a.id].name+" \u5355\u4EF7\u8D85\u9650":s?"\u8BF7\u9000\u56DE\u6E05\u5355\u5916\u6216\u591A\u4F59\u5546\u54C1":i.mode==="open"?n!==i.kinds?"\u9700\u8981\u6070\u597D "+i.kinds+" \u79CD\u5546\u54C1":"":r.length?"\u8FD8\u6709 "+r.length+" \u79CD\u5546\u54C1\u6CA1\u4E70\u9F50":"";return{total:t,types:n,missing:r,error:l,over:o,costly:a,extra:s}}var Pi=i=>i.mode==="open"?i.kinds:i.list.reduce((e,t)=>e+t.qty,0);function Tr(i){let e=i.mission,t=new Map;for(let n of i.floors.flatMap(r=>r.slots).filter(Boolean)){if(n.sale>=n.price)return ke[n.id].name+" \u7279\u5356\u4EF7\u5E94\u4F4E\u4E8E\u539F\u4EF7";t.set(n.id,Math.min(t.get(n.id)??1/0,Nn(n,0)))}if(e.mode!=="open"&&!e.list.length)return"\u8BF7\u5728\u4EFB\u52A1\u4E2D\u6DFB\u52A0\u5546\u54C1";if(Pi(e)>14)return"\u4EFB\u52A1\u8D85\u8FC7\u6700\u5927\u63A8\u8F66\u5BB9\u91CF\uFF0814 \u4EF6\uFF09";if(e.mode==="open"){if(t.size<e.kinds)return"\u5E97\u5185\u5546\u54C1\u79CD\u7C7B\u4E0D\u8DB3";if(Sr([...t.values()].sort((n,r)=>n-r).slice(0,e.kinds).reduce((n,r)=>n+r,0))>e.budget)return"\u603B\u9884\u7B97\u4E0D\u8DB3\uFF0C\u8BF7\u8C03\u6574\u4EFB\u52A1"}else{let n=0;for(let r of e.list){let s=t.get(r.id);if(!s)return"\u8BF7\u5148\u4E0A\u67B6"+ke[r.id].name+"\uFF0C\u6216\u8C03\u6574\u6E05\u5355";if(e.mode==="limit"&&s>r.max)return ke[r.id].name+" \u7684\u5355\u4EF7\u4E0A\u9650\u8FC7\u4F4E";n+=s*r.qty}if(e.mode==="limit"&&Sr(n)>e.budget)return"\u9884\u7B97\u4E0D\u8DB3\uFF0C\u81F3\u5C11\u9700\u8981 \xA5"+pt(Sr(n))}return""}function GT(i,e){let t=[];if(i.floors[e].slots.forEach((n,r)=>{n&&t.push({...HT(r),i:r,type:"shelf",s:n,floor:e,w:n.rot?.71:1.7,h:n.rot?1.7:.71})}),i.floors.length>1&&t.push({type:"lift",floor:e,x:0,z:-10.57,w:1.74,h:.65}),!e)for(let n of[-3.25,3.25])t.push({type:"cash",floor:e,x:n,z:10.38,w:1.38,h:.74});return t}var Mm=(i,e)=>Math.hypot(Math.max(0,Math.abs(e.x-i.x)-e.w),Math.max(0,Math.abs(e.z-i.z)-e.h)),Yn=(i,e)=>e.type==="drop"?Qt(i,e):Mm(i,e);function Co(i,e,t,n=.73){return Math.abs(e)<11.3-n&&Math.abs(t)<11.38-n&&!i.some(r=>Mm({x:e,z:t},r)<n)}function df(i,e,t,n,r=.72){if(Co(i,e.x+t,e.z+n,r)){e.x+=t,e.z+=n;return}Co(i,e.x+t,e.z,r)&&(e.x+=t),Co(i,e.x,e.z+n,r)&&(e.z+=n)}function vm(i,e,t,n=.745){let r=Math.ceil(Qt(e,t)/.19);for(let s=1;s<=r;s++)if(!Co(i,e.x+(t.x-e.x)*s/r,e.z+(t.z-e.z)*s/r,n))return!1;return!0}var ym=new WeakMap;function WT(i){if(ym.has(i))return ym.get(i);let e=new Map;for(let t=-21;t<=21;t++)for(let n=-21;n<=21;n++)Co(i,t/2,n/2,.785)&&e.set((t+21)*50+n+21,{x:t/2,z:n/2,adj:[]});for(let[t,n]of e)for(let r of[1,-1,50,-50,49,51,-49,-51]){let s=e.get(t+r);s&&vm(i,n,s)&&n.adj.push(s)}return ym.set(i,e),e}function hl(i,e,t,n=.8){let r=t.w?1.14:t.type==="drop"?1:.39,s=x=>t.w?Mm(x,t):Qt(x,t);if(s(e)<r)return[];let o=WT(i),a,l=1/0;for(let x of o.values()){let g=Qt(x,e);g<l&&vm(i,e,x,.718)&&(a=x,l=g)}if(!a)return[];let c=[a],f=new Map([[a,null]]),u=a;for(let x=0;x<c.length;x++){let g=c[x];if(s(g)<s(u)&&(u=g),s(g)<=r){u=g;break}for(let p of g.adj)f.has(p)||(f.set(p,g),c.push(p))}let d=[];for(let x=u;x;x=f.get(x))d.unshift({x:x.x,z:x.z});let h=[],m=e;for(;d.length;){let x=d.length-1;for(;x>0&&!vm(i,m,d[x],.723);)x--;m=d[x],h.push(m),d.splice(0,x+1)}return h}function N_(i,e){let t=i.queues??e.length>1;i=structuredClone(i);for(let o of i.floors)for(let a of o.slots)a&&(a.idName=ke[a.id].name);let n=i.floors.map((o,a)=>GT(i,a)),r=e.map((o,a)=>({...o,n:a,x:[-.95,.95,-5.95,5.95][a],z:8.35,angle:Math.PI,speed:0,vx:0,vz:0,turn:0,floor:0,bag:[],finish:0,spills:0,cd:0,msg:"",until:0,reach:0,step:0,auto:null,path:[],navpath:[],pin:"",choice:null})),s={plan:i,m:i.mission,levels:n,players:r,time:0,events:[],drops:[],serial:0,done:!1,queues:t};return Gg(s),s}function $n(i,e,t,n=2){e.msg=t,e.until=i.time+n}function hf(i,e){return[...i.drops.filter(n=>n.owner===e.n&&e.floor===n.floor),...i.levels[e.floor]].filter(n=>Yn(e,n)<(n.type==="drop"?1.55:n.type==="shelf"?1.57:n.type==="cash"?1.48:2.03)).sort((n,r)=>D_(e,n)-D_(e,r))[0]||null}function D_(i,e){return e.type==="drop"?-1:Yn(i,e)-.34*Math.cos(i.angle-Math.atan2(e.x-i.x,e.z-i.z))}function gl(i,e){let t=i.m,n=ml(t,e),r=i.levels.flat(),s=i.levels[0].filter(c=>c.type==="cash").sort((c,f)=>Qt(e,c)-Qt(e,f))[0],o;e.pin&&(o=r.filter(c=>c.s?.id===e.pin).sort((c,f)=>Nn(c.s,i.time)-Nn(f.s,i.time)||Qt(e,c)-Qt(e,f))[0]),!o&&(!n.error||n.extra||n.over||n.costly||t.mode==="open"&&n.types>t.kinds)&&(o=s);let a=c=>t.mode==="open"?!as(e,c.id):n.missing.some(f=>f.id===c.id&&(t.mode!=="limit"||c.paid<=f.max));if(o||(o=i.drops.find(c=>c.owner===e.n&&a(c.item))),!o){let c=r.filter(d=>d.s&&a({id:d.s.id,paid:Nn(d.s,i.time)})),f=d=>(d.floor===e.floor?0:36)+Yn(e,d),u=c;if(t.mode!=="list"){let d=new Map;for(let m of c){let x=Nn(m.s,i.time);(!d.has(m.s.id)||x<d.get(m.s.id))&&d.set(m.s.id,x)}let h=[...d.keys()].sort((m,x)=>d.get(m)-d.get(x));t.mode==="open"&&h.splice(Math.max(0,t.kinds-n.types)),u=c.filter(m=>h.includes(m.s.id)&&d.get(m.s.id)===Nn(m.s,i.time))}o=u.sort((d,h)=>f(d)-f(h))[0]}let l=o?.floor!==e.floor&&o?i.levels[e.floor].find(c=>c.type==="lift"):o;return{target:o,local:l}}function F_(i,e,t=e.bag.length-1){if(e.audit||e.finish||t<0||t>=e.bag.length)return;let[n]=e.bag.splice(t,1);$n(i,e,"\u5DF2\u9000\u56DE "+ke[n.id].name+"  \u2212\xA5"+pt(n.paid)),e.navpath=[],e.step=0}function pf(i){i.auto=null,i.path=[],i.vx=i.vz=i.speed=0}function mf(i,e,t=hf(i,e)){if(e.finish)return;if(e.audit)return Kl(i,e,"use");if(e.adjust)return Zl(i,e,"use");if(Lt(e))return Yl(i,e,"use");if(e.cd>0)return;if(e.choice!=null){Sm(i,e,e.choice);return}if(!t){$n(i,e,"\u9760\u8FD1\u8D27\u67B6\u3001\u6536\u94F6\u53F0\u6216\u7535\u68AF\u518D\u64CD\u4F5C");return}if(pf(e),e.cd=.46,ar(e)&&t.type!=="lift")return qg(i,e,t);if(t.type==="cash"){if(e.floor!==0||!i.levels[0].includes(t)||Yn(e,t)>1.63)return $n(i,e,"\u8BF7\u5148\u5C06\u63A8\u8F66\u9001\u5230\u4E00\u697C\u6536\u94F6\u53F0");let r=ml(i.m,e);if(r.error)return $n(i,e,r.error);let s=cf(i,t);if(s.count&&!e.reviewed)return $n(i,e,"\u524D\u65B9 "+s.count+" \u4F4D\u987E\u5BA2\uFF0C\u7B49 "+s.seconds+" \u79D2\u6216\u6362\u53F0");if(Wg(i,e,t))return;e.finish=i.time||.01,e.counter=t,e.reach=0,e.turn=0,i.events.push({type:"pay",p:e,o:t}),i.done=i.players.every(o=>Qe(o)||o.finish);return}if(t.type==="lift"){let r=gl(i,e).target?.floor;e.choice=r!=null&&r!==e.floor?r:(e.floor+1)%i.levels.length;return}if(e.bag.length>=Xt[e.cart].cap)return $n(i,e,"\u8F66\u5DF2\u6EE1\uFF0C\u5148\u9000\u56DE\u4E00\u4EF6\u5546\u54C1");let n;if(t.type==="drop"){if(t.owner!==e.n||!i.drops.includes(t))return;n=t.item,i.drops.splice(i.drops.indexOf(t),1)}else n={id:t.s.id,paid:Nn(t.s,i.time),uid:++i.serial};e.bag.push(n),e.ground=t.type==="drop",e.reach=.001,e.side=Math.sign((t.x-e.x)*Math.cos(e.angle)-(t.z-e.z)*Math.sin(e.angle))||1,e.pin===n.id&&(e.pin=""),i.events.push({type:"take",p:e,o:t,item:n}),$n(i,e,(t.type==="drop"?"\u6361\u56DE ":"\u5DF2\u88C5\u5165 ")+ke[n.id].name+"  \xA5"+pt(n.paid),1.32),e.step=0}function Sm(i,e,t){t!==e.floor&&i.levels[t]&&e.choice!=null&&(pf(e),e.floor=t,e.x=(e.n-1.5)*.68,e.z=-8.49,e.angle=0,e.cd=.58,e.step=0,e.navpath=[],$n(i,e,t+1+"F \xB7 "+i.plan.floors[t].name)),e.choice=null}function us(i,e,t){if(!(e.finish||e.choice!=null||e.audit||e.adjust||Lt(e)||!t)){if(t.type&&Yn(e,t)<1.47){mf(i,e,t);return}pf(e),e.auto=t,e.path=hl(i.levels[e.floor],e,t)}}function B_(i,e,t){if(!i.done){i.time+=t;for(let n of i.players){if(n.finish)continue;let r=e[n.n]||{},s=i.levels[n.floor],o=Xt[n.cart]||Xt.classic;if(n.cd-=t,n.reach>0&&(n.reach+=t*1.45)>=1&&(n.reach=0),n.choice!=null||n.audit||n.adjust||Lt(n))continue;n.reviewed&&Yn(n,n.reviewed)>1.66&&(n.reviewed=null);let a=r.x||0,l=r.z||0;if((a||l)&&(n.auto=null),n.auto){for(;n.path.length&&Qt(n,n.path[0])<.14;)n.path.shift();let p=n.path[0];if(p)a=p.x-n.x,l=p.z-n.z;else{let M=n.auto;pf(n),M.type==="cash"&&Yn(n,M)<1.62?$n(i,n,ml(i.m,n).error||"\u5DF2\u5230\u6536\u94F6\u53F0\uFF0C\u8BF7\u786E\u8BA4\u7ED3\u8D26"):M.type&&Yn(n,M)<1.8&&mf(i,n,M)}}let c=Math.hypot(a,l),f=o.speed*(r.dash?1:.67)*(1-.13*n.bag.length/o.cap),u=c?ls(Math.atan2(a,l),n.angle):0,d=$t(u,-t*5.8,t*5.8);if(c&&n.bag.length&&n.cd<0&&n.speed>o.speed*.69&&Math.abs(u)>1.04){let p=n.bag.at(-1),M=["melon","apple","orange","cola"].includes(p.id)?1.26:["bread","chips","donut"].includes(p.id)?.82:1;if(Math.min(1.5,Math.abs(u)/1.57)*(n.speed/o.speed)**2*(.68+.63*n.bag.length/o.cap)*M>o.grip){let _=n.bag.pop(),A=Math.sign(u),T=n.x-Math.cos(n.angle)*A*1.1,E=n.z+Math.sin(n.angle)*A*1.1;Co(s,T,E,.23)||(T=n.x,E=n.z);let P={type:"drop",item:_,x:T,z:E,owner:n.n,floor:n.floor,born:i.time};i.drops.push(P),i.events.push({type:"fall",p:n,item:_,o:P}),n.spills++,n.cd=.7,n.step=0,$n(i,n,"\u6025\u5F2F\u6389\u8D27\uFF01\u9760\u8FD1\u6361\u56DE"+ke[_.id].name)}}n.angle+=d,n.turn=d/(t*5.8||1);let h=1-Math.exp(-t*(c?13:20)),m=c?f*Math.max(.16,Math.cos(u)):0;n.vx+=((c?a/c*m:0)-n.vx)*h,n.vz+=((c?l/c*m:0)-n.vz)*h;let x=n.x,g=n.z;if(df(s,n,n.vx*t,n.vz*t),n.speed=Math.hypot(n.x-x,n.z-g)/(t||1),n.auto&&n.speed<.1&&c?(n.stuck=(n.stuck||0)+t,n.stuck>.25&&(n.path=hl(s,n,n.auto),n.stuck=0)):n.stuck=0,!Qe(n)&&(n.step-=t)<=0){n.step=.32;let{target:p,local:M}=gl(i,n);n.goal=p,n.local=M,n.navpath=M&&n.nav?hl(s,n,M):[]}}}}var qT=[[-5.5,-2.65],[5.5,2.6],[0,-8.25],[-8.5,8.38],[8.5,-8.4]];function xl(i,e){return i.wander??=[],i.wander[e]??=qT.map(([t,n],r)=>({x:t,z:n,i:r,pace:.71+r%3*.18,angle:.48+r,wait:r*.31,path:[],speed:0,reach:0}))}function bm(i,e,t){if(i.remoteWander)return;if(t==null){let a=new Set(i.players.filter(l=>!l.absent).map(l=>l.floor));for(let l of a)bm(i,e,l);return}let n=xl(i,t);if(!e)return;let r=i.levels[t],s=i.players.filter(a=>!a.absent&&a.floor===t),o=[...s,...n];for(let a of n){let l=0;if((a.wait-=e)<=0&&!a.path.length){let f=r.filter(d=>d.s&&Qt(a,d)>3),u=f[Math.floor(Math.random()*f.length)];u&&(a.path=hl(r,a,u)),a.path.length||(a.wait=1)}let c=a.path[0];if(c){let f=Math.atan2(c.x-a.x,c.z-a.z);if(a.angle+=$t(ls(f,a.angle),-e*3.5,e*3.5),l=a.pace,s.some(u=>Qt(a,u)<1.31))a.path=[],a.wait=.22;else{let u=a.x,d=a.z;df(r,a,Math.sin(f)*l*e,Math.cos(f)*l*e,.44),Qt(a,{x:u,z:d})<1e-4&&(a.path=[]),Qt(a,c)<.09&&(a.path.shift(),a.path.length||(a.wait=1.84))}}for(let f of o){if(f===a)continue;let u=Qt(a,f),d=f.bag?1.25:.82;if(u<d&&u>.001){let h=$t(d-u,0,e*2.5)/u;df(r,a,(a.x-f.x)*h,(a.z-f.z)*h,.45),l=.8}}a.wait>=1.4&&(a.grab=!0),a.wait<=0&&(a.grab=!1),a.speed=l,a.reach=a.grab&&a.wait>0&&a.wait<1.4?1-a.wait/1.4:0}}var gf=class extends gi{constructor(){super();let e=new Gt;e.deleteAttribute("uv");let t=new xn({side:sn}),n=new xn,r=new Zr(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let s=new it(e,t);s.position.set(-.757,13.219,.717),s.scale.set(31.713,28.305,28.591),this.add(s);let o=new si(e,n,6),a=new ut;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let l=new it(e,Io(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new it(e,Io(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let f=new it(e,Io(17));f.position.set(14.904,12.198,-1.832),f.scale.set(.15,4.265,6.331),this.add(f);let u=new it(e,Io(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new it(e,Io(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let h=new it(e,Io(100));h.position.set(0,20,0),h.scale.set(1,.1,1),this.add(h)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Io(i){return new za({color:0,emissive:16777215,emissiveIntensity:i})}var _l=new R;function Kn(i,e,t,n,r,s){let o=2*Math.PI*r/4,a=Math.max(s-2*r,0),l=Math.PI/4;_l.copy(e),_l[n]=0,_l.normalize();let c=.5*o/(o+a),f=1-_l.angleTo(i)/l;return Math.sign(_l[t])===1?f*c:a/(o+a)+c+c*(1-f)}var xf=class i extends Gt{constructor(e=1,t=1,n=1,r=2,s=.1){let o=r*2+1;if(s=Math.min(e/2,t/2,n/2,s),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:r,radius:s},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let l=new R,c=new R,f=new R(e,t,n).divideScalar(2).subScalar(s),u=this.attributes.position.array,d=this.attributes.normal.array,h=this.attributes.uv.array,m=u.length/6,x=new R,g=.5/o;for(let p=0,M=0;p<u.length;p+=3,M+=2)switch(l.fromArray(u,p),c.copy(l),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),u[p+0]=f.x*Math.sign(l.x)+c.x*s,u[p+1]=f.y*Math.sign(l.y)+c.y*s,u[p+2]=f.z*Math.sign(l.z)+c.z*s,d[p+0]=c.x,d[p+1]=c.y,d[p+2]=c.z,Math.floor(p/m)){case 0:x.set(1,0,0),h[M+0]=Kn(x,c,"z","y",s,n),h[M+1]=1-Kn(x,c,"y","z",s,t);break;case 1:x.set(-1,0,0),h[M+0]=1-Kn(x,c,"z","y",s,n),h[M+1]=1-Kn(x,c,"y","z",s,t);break;case 2:x.set(0,1,0),h[M+0]=1-Kn(x,c,"x","z",s,e),h[M+1]=Kn(x,c,"z","x",s,n);break;case 3:x.set(0,-1,0),h[M+0]=1-Kn(x,c,"x","z",s,e),h[M+1]=1-Kn(x,c,"z","x",s,n);break;case 4:x.set(0,0,1),h[M+0]=1-Kn(x,c,"x","y",s,e),h[M+1]=1-Kn(x,c,"y","x",s,t);break;case 5:x.set(0,0,-1),h[M+0]=Kn(x,c,"x","y",s,e),h[M+1]=1-Kn(x,c,"y","x",s,t);break}}static fromJSON(e){return new i(e.width,e.height,e.depth,e.segments,e.radius)}};var wm=new Map,O_=new WeakMap,XT;function $T([i,e,t,n,r,s,o]){let a=new vn().setFromEuler(new Sn(r,o,-s,"YZX"));return new Ie().compose(new R(i,t,-e),a,new R(n,n,n))}function k_(){return XT??=new Ai().loadAsync("/models/goods.glb").then(({scene:i})=>{for(let{id:e,cat:t}of Object.values(ke)){let n=i.getObjectByName("Rack_"+["fresh","cool","bake","pantry"][t]),r=i.getObjectByName("Item_"+e),s=JSON.parse(r.userData.slots).map($T);for(let o of[n,r])o.position.set(0,0,0),o.castShadow=o.receiveShadow=!0,o.material.map.anisotropy=4;delete r.userData.slots,wm.set(e,{item:r,rack:n,positions:s})}})}function yl(i){let{rack:e,item:t,positions:n}=wm.get(i),r=new Ct;r.name="Shelf_"+i;let s=new si(t.geometry,t.material,n.length);return s.name="Stock_"+i,n.forEach((o,a)=>{s.setMatrixAt(a,o);let l=(o.elements[13]<.76?.83:1)*(Math.abs(o.elements[14])<.24?.78:1);s.setColorAt(a,new be().setScalar(l*(.93+.07*Math.sin(a*103))))}),s.castShadow=s.receiveShadow=!0,r.add(e.clone(),s),O_.set(r,{positions:n,rows:s,empty:new Set}),r}function Lo(i){let e=new Ct;return e.name="Product_"+i,e.add(wm.get(i).item.clone()),e}var YT=new Ie().makeScale(0,0,0);function z_(i,e){let{positions:t,rows:n,empty:r}=O_.get(i),s=i.worldToLocal(new R(e.x,1.1,e.z)),o=-1,a=1/0,l=new R;return t.forEach((c,f)=>{if(r.has(f))return;let u=l.setFromMatrixPosition(c).distanceToSquared(s);u<a&&(o=f,a=u)}),o<0?i.localToWorld(new R(0,1,0)):(r.add(o),n.setMatrixAt(o,YT),n.instanceMatrix.needsUpdate=!0,setTimeout(()=>{n.setMatrixAt(o,t[o]),n.instanceMatrix.needsUpdate=!0,r.delete(o)},6e3),i.localToWorld(l.setFromMatrixPosition(t[o])))}var _n=["#00a389","#fc6444","#497df2","#ce48a0"],en=(...i)=>new R(...i),KT=new Ai,G_,W_,tt,St=Math.PI,Ar="#fff6da",Ml="#006a58",ds="#ea4433",hs="#ffc13e",ZT='Arial, "PingFang SC", "Microsoft Yahei", sans-serif',Tm=new Map;function Tn(i,e){return Tm.has(i)||Tm.set(i,e()),Tm.get(i)}function Er(i,e,t){let n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d"),i,e);let r=new Ta(n);return r.colorSpace=Dt,r.anisotropy=4,r}function Yt(i,e,t=0,n=0,r=0,s=0){return e.position.set(t,n,r),e.rotation.y=s,i.add(e),e}var ci=(i,...e)=>Yt(i,new Ct,...e);function jT(i){return typeof i=="string"?Tn("m"+i,()=>new xn({color:i,roughness:.69})):i}function Uo(i,e,t,n,r,s,o=0){return Yt(i,new it(e,jT(t)),n,r,s,o)}function Bt(i,e,t,n,r,s,o,a,l=0,c=0){let f=Tn(["box",s,o,a,l].join(),()=>l?new xf(s,o,a,1,l):new Gt(s,o,a));return Uo(i,f,e,t,n,r,c)}function Sl(i,e,t,n,r,s){let o=Uo(i,Tn("ball",()=>new Xi(1,10,7)),e,t,n,r);return o.scale.setScalar(s),o}function bl(i,e,t,n,r,s,o,a,l=16){return Uo(i,Tn(["c",s,o,a,l].join(),()=>new Ca(s,o,a,l)),e,t,n,r)}function vf(i,e,t,n,r,s,o,a=0){return Uo(i,Tn(["p",s,o].join(),()=>new _r(s,o)),e,t,n,r,a)}function Mf(i,e,t,n,r,s,o){let a=new Nt({map:e,transparent:!0,depthWrite:!1});return a.userData.owned=!0,vf(i,a,t,n,r,s,o)}function wl(i,e,t,n,r,s=1,o=0){let a=Yt(i,G_.getObjectByName(e).clone(),t,n,r,o);return a.scale.setScalar(s),a}function fs(i,e,t,n,r,s,o=900,a="center"){i.fillStyle=s,i.textAlign=a,i.textBaseline="middle",i.font=o+" "+r+"px "+ZT,i.fillText(e,t,n)}function Fn(i,e,t,n,r,s,o){i.fillStyle=o,i.beginPath(),i.roundRect(e,t,n,r,s),i.fill()}function ps(i,e,t,n,r,s=.28,o=!1){let a=Tn("shadow"+o,()=>Er(128,128,f=>{if(o)f.filter="blur(7px)",Fn(f,14,19,100,89,14,"white");else{let u=f.createRadialGradient(64,64,0,64,64,64);u.addColorStop(0,"white"),u.addColorStop(.55,"#ffffff9d"),u.addColorStop(1,"#ffffff00"),f.fillStyle=u,f.fillRect(0,0,128,128)}})),l=Tn("s"+s+o,()=>new Nt({map:a,color:"#613820",transparent:!0,depthWrite:!1,opacity:s})),c=vf(i,l,e,.012,t,n,r);return c.rotation.x=-St/2,c.renderOrder=1,c}function Em(i){i.updateWorldMatrix(!0,!0);let e=new Ie().copy(i.matrixWorld).invert(),t=new Map;i.traverse(n=>{!n.isMesh||!n.material?.isMeshStandardMaterial||n.material.map||n.material.vertexColors||(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n))});for(let[n,r]of t){if(r.length<3)continue;let s=r.map(a=>{let l=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone();return l.applyMatrix4(new Ie().multiplyMatrices(e,a.matrixWorld)),a.removeFromParent(),l}),o=rf(s);o.userData.owned=!0,Uo(i,o,n,0,0,0)}}function _f(i,e=!0){return i.traverse(t=>{t.isMesh&&!t.material?.transparent&&(t.castShadow=e,t.receiveShadow=!0)}),i}function Cm(i,e,t=!1){i.environment=W_,i.environmentIntensity=t?.58:.38;let n=new Wa(16775407,16110524,t?1.5:1.11);i.add(n);let r=new yr(16773083,e?1.7:1.68);if(r.position.set(-6,10,5),i.add(r),!t){r.castShadow=!0;let o=e?6:17;Object.assign(r.shadow.camera,{left:-o,right:o,top:o,bottom:-o,near:.1,far:40});let a=matchMedia("(pointer:coarse)").matches?1024:e?2048:1536;r.shadow.mapSize.set(a,a),r.shadow.bias=-28e-5,r.shadow.normalBias=.024,r.shadow.radius=4,e||(r.position.multiplyScalar(1.78),r.shadow.autoUpdate=!1,r.shadow.needsUpdate=!0)}let s=new yr(16773590,e?1.06:.95);s.position.set(3,5,-6),i.add(s),t||(i.background=new be("#ffe8bd"),i.fog=new xa("#ffedc8",e?.043:.018))}function q_(i,e){let t=Tn("floor",()=>{let r=Er(1024,1024,(s,o,a)=>{s.fillStyle="#cbbbb0",s.fillRect(0,0,o,a);for(let l=0;l<8;l++)for(let c=0;c<8;c++){let f=l*128+1,u=c*128+1;Fn(s,f,u,127,127,3,"#fffbe7"),Fn(s,f+1,u+1,126,126,2,(l+c)%2?"#dcc4ac":"#f5e6c9")}for(let l=0;l<1e4;l++)s.fillStyle=l%2?"#8558000b":"#ffffff2a",s.fillRect(Math.random()*o,Math.random()*a,2,2)});return r.wrapS=r.wrapT=mi,r.repeat.set(4,4),new xn({map:r,roughness:.44,metalness:.028})}),n=vf(i,e?t:Tn("gamefloor",()=>{let r=t.clone();return r.color.set("#f3f0ee"),r}),0,0,0,24,24);n.rotation.x=-St/2,n.receiveShadow=!0,e||Bt(i,"#479681",0,-.28,0,24.1,.54,24.1,.18)}function yf(i,e,t,n,r,s,o,a,l,c=0){let f=ci(i,n,r,s,c);Bt(f,l,0,0,0,o,a,.108,.06);let u=Er(768,192,(d,h,m)=>{fs(d,e,384,t?78:98,t?100:114,Ar),t&&fs(d,t,384,154,34,"#fff2b3")});Mf(f,u,0,0,.058,o*.99,a*.99)}function Rm(i,e,t,n,r,s){let o=s==="spring",a=s==="daily",l=new Nt({color:"#ffeabb"});for(let c=0;c<=40;c++){let f=e+r*(c/40-.5),u=t-.35*Math.sin(c*St/20)**2;Sl(i,o?"#ac3026":Ml,f,u,n,.111),c%2===0&&Sl(i,(a?[hs,"#26b297",ds]:[hs,ds,l])[c%3],f,u-.075,n+.058,.061)}for(let c of[-1,0,1])o?wl(i,"Lantern",e+c*r*.48,t-.31,n+.18,.63):a||wl(i,"Wreath",e+c*r*.46,t-.24,n+.15,.59)}function vl(i,e,t,n,r,s=!1){let o=ci(i,n,0,r,t),a=e==="spring"?"#b72820":Ml;Bt(o,Ar,0,3.1,0,23.9,6.2,.22),Bt(o,"#ca8151",0,.48,.12,23.9,.94,.2),Bt(o,"#844c33",0,.19,.2,23.9,.24,.18),Bt(o,a,0,4.83,.13,23.9,1.32,.22),Bt(o,hs,0,4.18,.25,23.9,.09,.14);for(let l=-11;l<=11;l+=2)!s&&Math.abs(l)<2||(Bt(o,"#ae7040",l,.56,.24,.04,.69,.025),Bt(o,"#a0c7c4",l,2.46,.12,1.96,2.86,.08),Bt(o,"#d0f4ee",l,2.52,.18,1.84,2.67,.08),Bt(o,Ar,l,2.15,.23,1.89,.075,.05),Bt(o,Ar,l,2.47,.23,.082,2.76,.05));for(let l of[-8,-4,0,4,8]){if(!s&&l===0)continue;for(let f=0;f<10;f++){let u=f%2?Ar:l%8===0?"#e65039":a;Bt(o,u,l-1.8+f*.4,3.89,.58,.401,.16,1.02,.03).rotation.x=.37,Bt(o,u,l-1.8+f*.4,3.63,1.024,.4,.33,.105,.05)}let c=(l+8)/4%4;yf(o,U_[c],["FRESH MARKET","MILK & JUICE","BAKERY","GROCERY"][c],l,4.83,.31,3.27,1.07,a)}if(s)for(let l of[-8,0,8])Rm(o,l,3.49,1.1,7.8,e);Em(o)}function X_(i,e){let t=ff(i,e),n=Po(i,e)||t;return Er(512,160,(r,s,o)=>{let a=n?ds:Ro[ke[i.id].cat];Fn(r,2,3,508,154,30,Ar),Fn(r,10,11,492,138,24,a),Fn(r,239,18,254,124,19,"#fff8df"),fs(r,ke[i.id].name,124,n?55:84,ke[i.id].name.length>3||n?46:56,"white"),n&&fs(r,t?"\u4E34\u65F6\u6539\u4EF7":"\u9650\u65F6\u7279\u5356",124,111,41,"#ffef8e"),fs(r,"\xA5"+pt(Nn(i,e)),366,86,76,n?ds:"#3d3428")})}function $_(i,e,t,n,r=0){let s=ci(i,0,n,0,r);Bt(s,"#989884",0,-.329,-.06,.024,.462,.024);let o=X_(e,t),a=Mf(s,o,0,0,.022,1.51,.473);return a.material.side=fn,a}function Y_(i,e,t,n,r=1,s=0){if(e==="daily"){let a=ci(i,t,0,n);bl(a,"#d98052",0,.29,0,.38,.27,.58);for(let l=0;l<12;l++){let c=l*2.39,f=Sl(a,["#639a45","#2b8856","#9db843"][l%3],.23*Math.cos(c),1+.28*Math.cos(l),.23*Math.sin(c),.27);f.scale.y=.62,f.rotation.z=Math.cos(c)*.6}return a}let o=wl(i,e==="christmas"?"Evergreen":"Kumquat",t,0,n,r,s);return ps(i,t,n,r*2.65,r*2.4,.34),o}async function K_(i){globalThis.MARKET_MODELS&&ju.setURLModifier(n=>globalThis.MARKET_MODELS[n]||n),tt=new tf({canvas:i,antialias:!0,alpha:!0,powerPreference:"high-performance",preserveDrawingBuffer:!1}),tt.shadowMap.enabled=!0,tt.shadowMap.type=iu,tt.autoClear=!1;let e=new wo(tt),t=new gf;W_=e.fromScene(t,.04).texture,e.dispose(),t.dispose(),await Promise.all([k_(),x_(),E_(),KT.loadAsync("/models/holiday.glb").then(n=>G_=n.scene)])}var Pm={};function Z_(){tt.setPixelRatio(1),tt.setSize(200,200,!1),tt.setClearColor(0,0);let i=new gi;Cm(i,!0,!0);let e=new Mi(-1,1,1,-1,.01,40);for(let[t,n]of Object.entries({face:{...Ri,clerk:"\u5E97\u5458"},cart:Xt,food:ke}))for(let r of Object.keys(n)){let s=t==="face"?cl(r):null;s?.update(.02,0,!1,0,0);let o=s?.root||(t==="cart"?sl(r):Lo(r));i.add(o);let a=new cn().setFromObject(o),l=a.getSize(en()),c=a.getCenter(en()),f=t==="face"?.86:t==="cart"?1.55:Math.max(l.x,l.y,l.z)*1.33;s&&(c.y=a.max.y-f*.45),e.position.copy(c).add(t==="face"?en(.62,.32,3.6):t==="cart"?en(2.9,1.8,2.54):en(1.6,1.32,3.9)),e.lookAt(c),e.zoom=2/f,e.updateProjectionMatrix(),tt.clear(),tt.render(i,e);let u=tt.domElement.toDataURL("image/png").split(",")[1];Pm[r]=URL.createObjectURL(new Blob([Uint8Array.from(atob(u),d=>d.charCodeAt(0))],{type:"image/png"})),i.remove(o)}}function Im(){let i=Math.min(devicePixelRatio,matchMedia("(pointer:coarse)").matches?1.35:1.75,Math.sqrt(31e5/(innerWidth*innerHeight)));tt.setPixelRatio(i),tt.setSize(innerWidth,innerHeight,!1)}function Do(i,e){let t=cl(i),n=new Ct;return Yt(n,t.root),ps(n,0,.05,.95,.76,.44),e&&(t.cart=Yt(n,sl(e)),ps(n,0,.96,1.09,1.22,.36)),_f(n),t.update(.016,0,!!e,0,0),{...t,root:n}}function JT(i,e,t,n,r,s=0,o=0,a=0){let l=Lo(i);return l.position.set(e,t,n),l.scale.setScalar(r),l.rotation.set(s,a,o),l}function QT(i){let e=[["melon",-.016,.793,.98,1.05],["juice",.134,.875,.77,1.13],["orange",.13,.87,1.205,1.05],["milk",-.121,1.064,.776,1.23,0,.14],["milk",.117,1.044,.845,1.16,.07,-.24],["bread",.062,1.165,.735,1.41,.33,.19],["bread",-.108,1.158,.951,1.59,.34,.43],["chips",.089,1.076,1.098,1.12,.21,-.19,.3],["apple",-.131,1.012,1.191,1.22],["orange",.045,.995,1.231,1.22],["carrot",.192,1.089,1.19,1.35,.21,-.83,.4]];for(let t of e)i.add(_f(JT(...t)))}function eA(){let i=new Wn(2,2,{samples:4,depthTexture:new $r(2,2,bi)}),e=new gi,t=new Mi(-1,1,1,-1,.1,10);t.position.z=1;let n={source:{value:i.texture},distanceMap:{value:i.depthTexture},stepUV:{value:new le}},r=new Ln({uniforms:n,vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`varying vec2 v;
   uniform sampler2D source, distanceMap;
   uniform vec2 stepUV;
   void main(){
    float value=texture2D(distanceMap,v).r;
    float depth=1.8/(60.-value*59.97);
    float r=smoothstep(5.0,9.5,depth);
    vec3 outC=texture2D(source,v).rgb;
    if(r>.016){
      float total=1.;
      vec2 delta=vec2(.86,.51);
      for(int i=1;i<=20;i++){
       float k=float(i)*.05;
       vec2 q=v+delta*stepUV*r*sqrt(k);
       float factor=1.-.55*k;
       outC+=texture2D(source,q).rgb*factor;
       total+=factor;
       delta=mat2(-.737369,.67549,-.67549,-.737369)*delta;
      }
      outC/=total;
    }
    outC=mix(vec3(dot(outC,vec3(.2126,.7152,.0722))),outC,1.08);
    outC*=1.025-.165*dot(v-.5,v-.5);
    gl_FragColor=vec4(outC,1.);
    #include <colorspace_fragment>
   }`}),s=new it(new _r(2,2),r);return e.add(s),{render(o,a){let l=tt.domElement.width,c=tt.domElement.height;i.setSize(l,c),n.stepUV.value.set(.0052*c/l,.0052),tt.setRenderTarget(i),tt.clear(),tt.render(o,a),tt.setRenderTarget(null),tt.clear(),tt.render(e,t)},dispose(){i.dispose(),r.dispose(),s.geometry.dispose()}}}function Sf(i){let e=new gi,t=new Ut(29,1,.03,60);Cm(e,!0),q_(e,!0);let n=eA();e.userData.lens=n,vl(e,i,0,0,-7.22,!0),vl(e,i,-St/2,7.51,0,!0);let r=i==="christmas",s=i==="spring",o=s?"#c13928":Ml,a=ci(e);Bt(a,"#fff7de",0,5.98,0,20,.17,18);for(let g=-3;g<=3;g++){Bt(a,"#d4a96e",g*2.2,5.8,0,.16,.28,15);for(let p of[-4,-1,2])bl(a,Ml,g*2.2,4.62,p,.016,.016,2.45,6),bl(a,g%2?ds:hs,g*2.2,3.43,p,.165,.42,.38),Sl(a,new Nt({color:16775130}),g*2.2,3.239,p,.145)}for(let g=-3;g<=3;g++){let p=g*2.18;Yt(e,yl(["milk","yogurt","cola","juice","milk","tea","oil"][g+3]),p,0,-5.82).scale.set(.65,1.36,1),ps(e,p,-5.82,2.92,2.27,.39,!0)}let l=ci(e,1.26,2.57,-5.12);yf(l,s?"\u597D  \u5E74  \u8D27":r?"\u5723  \u8BDE  \u5E02  \u96C6":"\u9C9C  \u6D3B  \u5E02  \u96C6",s?"HAPPY NEW YEAR":r?"MERRY CHRISTMAS":"FRESH MARKET",0,0,0,2.64,.854,ds);for(let g of[-1,1])Bt(l,"#88613c",g*1.19,1.54,0,.019,2.14,.019);Rm(a,.7,3.38,-3.82,7.66,i);let c=(g,p,M,y,_,A=1)=>{let T=ci(e,p,0,M,y),E=Yt(T,yl(g));return E.scale.y=A,ps(T,0,0,4.54,2.29,.38,!0),_&&$_(T,{id:g,price:_},0,ke[g].cat===0?1.51*A:1.99*A),_f(T),T};c("bread",-2.58,-2.96,.42,9.9),c("milk",4.53,-2.64,-.45,8.9),c("orange",3.49,-.63,-1.32,5.9,.91),c("apple",-2.29,.62,1.29,5.8,.91);let f=Y_(e,i,-.545,-2.217,.75);if(_f(f),s)for(let g of[-1,1])wl(e,"Lantern",-.3+g*.52,2.56,-2.22,.535);let u=Do("clerk");Yt(e,u.root,3.705,0,-3.688,-.35);let d=Do("gran","swift");Yt(e,d.root,-2.49,0,-.96,1.55);let h=Do("mom","classic");Yt(e,h.root,1.246,0,.03,-.956),QT(h.root),Em(a);let m=Er(64,64,g=>{let p=g.createRadialGradient(32,32,0,32,32,32);p.addColorStop(0,"#fff8d3"),p.addColorStop(.18,"#fff3ab"),p.addColorStop(.33,"#ffd66366"),p.addColorStop(1,"#ffcf4e00"),g.fillStyle=p,g.fillRect(0,0,64,64)}),x=[];if(r)for(let g=0;g<47;g++){let p=g*2.4,M=.58+g*.046,y=1.09-M*.315,_=new _a(new so({map:m,transparent:!0,opacity:.8,blending:Ka,depthWrite:!1}));Yt(e,_,f.position.x+y*Math.cos(p),M,f.position.z+y*Math.sin(p)),x.push(_)}return e.updateMatrixWorld(!0),{scene:e,draw(g,p){h.update(g,0,!0,0,0),u.update(g,0,!1,0,0),d.update(g,0,!0,0,0),x.forEach((_,A)=>_.scale.setScalar(.164+.091*Math.sin(A*33+p*2))),t.aspect=innerWidth/innerHeight;let M=t.aspect<.92;t.fov=M?Math.max(50,24/t.aspect):30.5;let y=M?.733:(1.71-t.aspect)*.51;t.position.set(y+.053*Math.sin(p*.22),M?1.63:1.46,4.97+.041*Math.cos(p*.22)),t.lookAt(y,M?.795:.92,0),t.updateProjectionMatrix(),tt.setScissorTest(!1),n.render(e,t)}}}function Am(i,e,t,n=.052){let r=Uo(i,Tn(["ring",t,n].join(),()=>new Ba(t-n,t,64)),Tn("beacon"+e,()=>new Nt({color:e,side:fn})),0,.029,0);return r.rotation.x=-St/2,r}function H_(i,e,t,n,r=1.76){let s=Er(512,146,a=>{Fn(a,0,0,512,146,39,Ar),Fn(a,7,7,498,132,33,n),fs(a,e,256,78,72,"#fffbea")}),o=Mf(i,s,0,t,0,r,r*.286);return o.rotation.x=-.72,o}function j_(i,e,t){if(e==="daily")return;let n=e==="spring",r=ke[t].cat===0,s=Tn("trim"+e,()=>{let o=Er(768,96,(a,l,c)=>{a.lineCap="round",a.lineJoin="round";let f=(u,d,h,m)=>{a.fillStyle=m,a.beginPath(),a.arc(u,d,h,0,St*2),a.fill()};for(let u=0;u<=l;u+=192){if(u<l){a.strokeStyle=n?"#d93d21":"#086139",a.lineWidth=13,a.beginPath(),a.moveTo(u,11),a.quadraticCurveTo(u+96,115,u+192,11),a.stroke();for(let d=0;d<18;d++){let h=d/18,m=u+h*192,x=11+h*(1-h)*208;n||f(m,x,10+d%3,["#087747","#0d8955","#126c42"][d%3]),d%3===0&&f(m,x,6.6,d%2?"#f64e25":"#ffe87f")}}if(n)Fn(a,u-6,58,12,29,4,"#ffd04f"),Fn(a,u-20,15,40,45,15,"#ff3820"),Fn(a,u-8,15,16,45,8,"#e02414"),Fn(a,u-11,10,22,7,3,hs),Fn(a,u-11,55,22,7,3,hs);else{for(let d of[-1,1])a.fillStyle="#f03a1c",a.beginPath(),a.moveTo(u,19),a.lineTo(u+d*17,57),a.lineTo(u+d*19,43),a.lineTo(u+d*33,46),a.closePath(),a.fill(),f(u+17*d,19,15,"#fc482c");f(u,21,10,"#ffb21f")}}});return new Nt({map:o,transparent:!0,alphaTest:.28})});for(let o of[-1,1])vf(i,s,0,r?.7:1.64,o*(r?.704:.69),3.21,.36,o===1?0:St)}function V_(i,e){if(e==="daily")return;let t=ci(i.root.getObjectByName("clerk_head")),n=new cn().setFromObject(t.parent),r=t.parent.worldToLocal(en(0,n.max.y,0));t.position.y=r.y-.064;let s=e==="spring"?"#be291c":"#d93926",o=e==="spring"?"#ffbd44":"#fff6df";bl(t,o,0,.03,0,.242,.244,.082,18);let a=bl(t,s,.019,.172,0,.066,.24,.237,18);a.rotation.z=-.15,Sl(t,o,.074,.308,0,.073)}function tA(i,e){let t=i.plan.theme,n=t==="spring",r=new gi;Cm(r,!1),q_(r,!1),vl(r,t,0,0,-11.84),vl(r,t,-St/2,11.84,0),vl(r,t,St/2,-11.84,0);let s=ci(r),o=n?"#b52a20":"#058577";for(let u of[-1,1]){let d=u*6.65;if(yf(s,e+1+"F \xB7 "+i.plan.floors[e].name,"MARKET  DASH",d,2.61,-11.47,3.75,1.12,o),t!=="daily"){Rm(s,d,3.88,-11,7.2,t);for(let h of[-8.4,-2.65,2.65,8.4])wl(s,n?"Lantern":"Wreath",u*11.31,2.18,h,.93,-u*St/2)}for(let h of[-10.65,10.75])Y_(s,t,u*10.62,h,.78);for(let h=0;h<3;h++){let m=(h-1)*5.5;yf(s,String.fromCharCode(65+h)+"  \u533A",null,u*11.46,2.39,m,2.14,.83,ds,-u*St/2)}Bt(s,o,u*8.44,.25,11.85,6.72,.52,.28,.055),Bt(s,hs,u*8.44,.56,11.85,6.72,.11,.31,.035)}Bt(s,o,0,.004,10.76,3.2,.01,1.37,.008);let a=Mf(s,Er(600,160,u=>{fs(u,t==="christmas"?"\u2605   \u5723 \u8BDE \u5E02 \u96C6   \u2605":n?"\u25C6   \u5E74 \u8D27 \u5927 \u8857   \u25C6":"M A R K E T   D A S H",300,82,47,Ar)}),0,.016,10.88,3.01,.78);a.rotation.x=-St/2,Em(s);let l=new Map,c=[],f=[];for(let u of i.levels[e]){let d=ci(r,u.x,0,u.z),h=Yt(d,u.s?yl(u.s.id):u.type==="cash"?__():y_(),0,0,0,u.s?.rot?St/2:0);h.traverse(x=>{x.isMesh&&(x.userData.pick=u)}),c.push(h),ps(d,0,0,u.w*2.65,u.h*3.35,.31,!0);let m;if(u.s){let x=ke[u.s.id].cat===0?1.52:1.97;j_(h,t,u.s.id),m=$_(d,u.s,0,x),m.rotation.x=-.8}else if(u.type==="cash"){m=H_(d,"\u6536 \u94F6 \u53F0",2.15,Ml);let x=Do("clerk");V_(x,t),Yt(r,x.root,u.x,0,11.18,St),f.push({actor:x,still:!0,desk:u})}else m=H_(d,"\u2195  \u7535 \u68AF",3.15,o);m.userData.pick=u,c.push(m),l.set(u,{root:d,model:h,label:m,sale:!!u.s?.sale,door:0,id:u.s?.id,tag:u.s?.id+"-"+J_(u,0)})}for(let u of xl(i,e)){let{x:d,z:h,i:m,angle:x}=u,g=["clerk","gran","student","man","mom"][m],p=Do(g,m===3?"swift":null);g==="clerk"&&V_(p,t),Yt(r,p.root,d,0,h,x),f.push({actor:p,pose:u})}return r.updateMatrixWorld(!0),{scene:r,displays:l,npcs:f,pickables:c,index:e,line:e===0&&i.queues?L_(r,i):null}}var J_=(i,e)=>i.s?Nn(i.s,e)+"-"+ff(i.s,e)+"-"+(Po(i.s,e)>0):"";function nA(i,e,t){i.line?.update(t),bm(e,t,i.index);let n=e.players.filter(r=>!r.absent&&r.floor===i.index);for(let r of i.npcs){let s=r.actor;if(r.still){s.root.visible=!n.some(d=>Lt(d)&&d.x===r.desk.x);let u=n.find(d=>d.counter?.x===s.root.position.x&&e.time-d.finish<1.7);s.update(t,0,!1,u?e.time*2.3%1:0,0);continue}let{x:o,z:a,angle:l,speed:c,reach:f}=r.pose;s.update(t,c,!!s.cart,f,0),s.root.position.set(o,0,a),s.root.rotation.y=l,s.cart&&ol(s.cart,t*c,0)}for(let[r,s]of i.displays){if(r.type==="lift"){let o=n.some(a=>Qt(a,r)<3.03);s.door=$t(s.door+t*(o?2:-1.7),0,1),M_(s.model,s.door)}if(r.s){let o=r.s.id+"-"+J_(r,e.time);if(s.tag===o)continue;if(s.id!==r.s.id){let a=s.model;a.removeFromParent(),a.traverse(c=>{c.isInstancedMesh&&c.dispose()});let l=Yt(s.root,yl(r.s.id),0,0,0,r.s.rot?St/2:0);l.traverse(c=>{c.isMesh&&(c.userData.pick=r)}),j_(l,e.plan.theme,r.s.id),i.pickables[i.pickables.indexOf(a)]=l,s.model=l,s.id=r.s.id,s.label.position.y=ke[r.s.id].cat===0?1.52:1.97}s.label.material.map.dispose(),s.label.material.map=X_(r.s,e.time),s.tag=o}}}function iA(i){let e=new Ct,t=new fo;t.moveTo(0,-.18),t.lineTo(.23,.056),t.lineTo(.154,.14),t.lineTo(0,.003),t.lineTo(-.154,.14),t.lineTo(-.23,.056),t.closePath();let n=Tn("chevrons",()=>new Oa(t));n.rotateX(St/2);let r=Tn("go"+i,()=>new Nt({color:i,side:fn})),s=new si(n,r,160);s.frustumCulled=!1,e.add(s);let o=new ut;return{root:e,update(a,l){let c=a.auto?a.path:a.nav?a.navpath:[],f=0,u=.73+l*1.1%.615,d=a;for(let h of c){let m=Qt(h,d),x=Math.atan2(h.x-d.x,h.z-d.z);for(;u<m&&f<160;)o.position.set(d.x+Math.sin(x)*u,.039,d.z+Math.cos(x)*u),o.rotation.y=x+St,o.updateMatrix(),s.setMatrixAt(f++,o.matrix),u+=.615;u-=m,d=h}s.count=f,s.instanceMatrix.needsUpdate=!0}}}function rA(i){let e=new Ct,t=Do(i.id,i.cart);Yt(e,t.root,0,0,Qe(i)?0:-.55),Am(e,"#fff5c9",.88,.11),Am(e,_n[i.n],.855,.07).position.y=.036;let n=iA(_n[i.n]),r=new Ut(43,1,.12,42);return{root:e,actor:t,cam:r,guide:n,slots:Qe(i)?[]:v_(i.cart),x:i.x,z:i.z,bag:new Map,rect:null,viewFloor:-1}}function sA(i,e,t,n){let r=$t((i.paid-n*.68/t.bag.length)/.98,0,1);if(!r)return;let s=e.mesh;e.origin||(e.origin=s.getWorldPosition(en()),i.root.parent.attach(s));let{x:o,z:a}=t.counter;if(r<.45){let l=r/.45;s.position.lerpVectors(e.origin,en(o-.77,1.114,a-.13),l),s.position.y+=.63*Math.sin(l*St)}else if(r<.78)s.position.set(o-.77+.95*(r-.45)/.33,1.114,a-.13);else{let l=(r-.78)/.22;s.position.set(o+.18+.7*l,1.114+.53*Math.sin(l*St),a-.13),s.scale.setScalar(.8*(1-l)),s.visible=l<1}}function oA(i,e,t,n,r){let[s,o,a]=i.slots[n],l=i.bag.get(e.uid),c=l.mesh,f=["apple","orange","melon","cola"].includes(e.id),u=["bread","chips","biscuit","donut"].includes(e.id),d=en(s,o,a),h=e.id==="melon"?.72:e.id==="bread"?.68:t.cart==="swift"?.8:.88;if(l.start){let m=$t((r.time-l.startTime)/.72,0,1),g=i.actor.root.getObjectByName(t.id+(l.side===1?"_handL":"_handR")).getWorldPosition(en());if(m<.39)c.position.lerpVectors(l.start,g,m/.39);else{let p=$t((m-.39)/.61,0,1);c.position.lerpVectors(g,i.actor.root.localToWorld(d),p),c.position.y+=Math.sin(p*St)*(u?.4:f?.245:.19),c.rotation.z=Math.sin(p*St)*(f?2.74:u?.67:.24)}c.scale.setScalar(h),m>=1&&(l.start=null,i.actor.root.add(c))}else{let m=$t((r.time-l.startTime-.72)*2.36,0,1),x=Math.sin(m*St*(t.cart==="swift"?3:2))*(1-m)*(t.cart==="max"?.46:t.cart==="swift"?1.42:1),g=(t.cart==="max"?.018:.042)*t.turn;c.position.set(s-g,o+Math.abs(x)*(u?.099:.04),a),c.rotation.z=(f?.21:.09)*x-t.turn*.084,c.scale.setScalar(h)}}function Lm(i,e){let t=i>1,n=innerWidth/innerHeight<1.32,r=i>2||t&&n?2:1,s=i>2||t&&!n?2:1,o=innerWidth/s,a=innerHeight/r;return{x:e%s*o,y:Math.floor(e/s)*a,w:i===3&&e===2?innerWidth:o,h:a}}function Q_(i,e=null){let t=e==null?i.players:[i.players[e]],n=new Map,r=i.players.map(rA),s=new Map,o=new Ya;function a(u){return n.has(u)||n.set(u,tA(i,u)),n.get(u)}function l(u,d){let h=ci(a(u.floor).scene,u.x,0,u.z),m=Yt(h,Lo(u.item.id));Am(h,_n[u.owner],.39,.055),ps(h,0,0,.52,.52,.36),m.traverse(x=>x.userData.pick=u),s.set(u,{root:h,mesh:m,start:d?d.sub(h.position):en(0,.149,0)})}function c(u){let d=i.time;for(let h of i.players){let m=r[h.n],x=a(h.floor);if(m.viewFloor!==h.floor&&(m.viewFloor=h.floor,m.x=h.x,m.z=h.z,x.scene.add(m.root,m.guide.root)),m.root.position.set(h.x,0,h.z),h.finish){m.paid=(m.paid||0)+u;let g=Math.atan2(h.counter.x-h.x,h.counter.z-h.z);m.root.rotation.y+=$t(ls(g,m.root.rotation.y),-u*5,u*5)}else m.root.rotation.y=h.angle;m.actor.update(u,h.speed,!Qe(h),h.reach,h.turn,h.side,h.ground),m.actor.cart&&ol(m.actor.cart,u*h.speed,h.turn),m.guide.update(h,d)}for(let{p:h,o:m,item:x,type:g}of i.events.splice(0)){let p=r[h.n],M=a(m.floor);if(g==="take"){let y=m.type==="drop"?en(m.x,.13,m.z):z_(M.displays.get(m).model,h),_=Yt(M.scene,Lo(x.id));p.bag.set(x.uid,{mesh:_,start:y,startTime:d,side:h.side})}if(g==="fall"){let y=p.bag.get(x.uid)?.mesh.getWorldPosition(en())||en(h.x,1,h.z);l(m,y)}}for(let h of i.players){let m=r[h.n];for(let[x,g]of m.bag)h.bag.some(p=>p.uid===x)||(g.mesh.removeFromParent(),m.bag.delete(x));h.bag.forEach((x,g)=>{m.bag.has(x.uid)||m.bag.set(x.uid,{mesh:Yt(m.actor.root,Lo(x.id)),start:null,startTime:-1});let p=m.bag.get(x.uid);h.finish?sA(m,p,h,g):oA(m,x,h,g,i)})}for(let h of i.drops)s.has(h)||l(h);for(let[h,{root:m,mesh:x,start:g}]of s){if(!i.drops.includes(h)){m.removeFromParent(),s.delete(h);continue}let p=$t((d-h.born)*1.6,0,1);x.position.lerpVectors(g,en(0,.149,0),p),x.position.y+=Math.sin(p*St)*.55+.04*Math.sin(d*3),x.rotation.set(p*St*2,p*2.1,.18)}for(let h of new Set(i.players.map(m=>m.floor)))nA(a(h),i,u)}function f(u){c(u),tt.setScissorTest(!1),tt.setViewport(0,0,innerWidth,innerHeight),tt.setClearColor("#23483e",1),tt.clear(),tt.setScissorTest(!0);for(let d of t){let h=r[d.n],{cam:m}=h,x=a(d.floor),{x:g,y:p,w:M,h:y}=h.rect=Lm(t.length,e==null?d.n:0),_=1-Math.exp(-u*7);h.x+=(d.x-h.x)*_,h.z+=(d.z-h.z)*_,m.aspect=M/y;let A=$t(1.25/m.aspect,1,1.43),T=$t(h.x,-9.3,9.3),E=$t(h.z,-9.36,8.36);m.position.set(T,8.6*A,E+6.65*A),m.lookAt(T,.14,E-.94),m.updateProjectionMatrix();for(let P of r)P.guide.root.visible=P===h&&!d.finish;for(let[P,b]of x.displays){let S=P.type==="cash"&&d.finish||P.z>d.z&&P.z-d.z<2.21&&Math.abs(P.x-d.x)<P.w+.32;b.label.visible=!S}tt.setViewport(g,innerHeight-p-y,M,y),tt.setScissor(g,innerHeight-p-y,M,y),tt.render(x.scene,m)}tt.setScissorTest(!1),tt.setViewport(0,0,innerWidth,innerHeight)}return{draw:f,follow(u){e==null||!i.players[u]||(e=u,t[0]=i.players[u],r[u].x=t[0].x,r[u].z=t[0].z)},marker(u){let d=r[u].actor.root.localToWorld(en(0,2.26,0)).project(r[e].cam);return Math.abs(d.x)>.98||Math.abs(d.y)>.98||d.z>1?null:[(d.x+1)*innerWidth/2,(1-d.y)*innerHeight/2]},dispose(){for(let u of n.values())No(u.scene)},pick(u,d){for(let h of t){let m=r[h.n],x=m.rect;if(!x||u<x.x||u>x.x+x.w||d<x.y||d>x.y+x.h)continue;let g=a(h.floor);o.setFromCamera(new le((u-x.x)/x.w*2-1,1-(d-x.y)/x.h*2),m.cam);let p=i.drops.filter(_=>_.floor===h.floor&&_.owner===h.n).map(_=>s.get(_)?.mesh).filter(Boolean),y=o.intersectObjects([...p,...g.pickables],!0).find(_=>_.object.visible&&_.object.userData.pick)?.object.userData.pick;if(!y){let _=o.ray.intersectPlane(new Vn(en(0,1,0),0),en());_&&(y={x:$t(_.x,-10.2,10.2),z:$t(_.z,-10.2,10.2)})}return{p:h,target:y}}}}}function No(i){i.userData.lens?.dispose(),i.traverse(e=>{e.geometry?.userData.owned&&e.geometry.dispose(),e.material?.userData.owned&&(e.material.map?.dispose(),e.material.dispose()),e.isInstancedMesh&&e.dispose(),e.isSprite&&(e.material.map?.dispose(),e.material.dispose()),e.shadow&&e.shadow.dispose()}),i.clear()}var Kt=i=>String(i).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),Mt=(i,e="")=>`<img draggable="false" alt="${e}" src="${Pm[i]}">`,Ge=(i,e,t="",n="")=>`<button type="button" data-act="${i}" class="${t}"${n?' aria-label="'+n+'" title="'+n+'"':""}>${e}</button>`,Ii=(i,e,t)=>Ge(i,ee(e,23),"round",t),er=[["WASD","E","\u5DE6 Shift","Q","R"],["\u65B9\u5411\u952E","\u56DE\u8F66","\u53F3 Shift","/","\u9000\u683C"],["IJKL","U","O","P","Y"],["TFGH","V","B","N","M"]],ey={christmas:"Trees",spring:"Flower2",daily:"Sun"},aA={list:"ClipboardList",limit:"Wallet",open:"ShoppingBasket"},ty=()=>[{id:"mom",cart:"classic",nav:!0},{id:"gran",cart:"max",nav:!0},{id:"student",cart:"swift",nav:!0},{id:"man",cart:"classic",nav:!0}];function ny(i,e){return`<section class="home">
 <div class="bar">
 <div class="theme">${Ge("season",ee(ey[i.theme],24)+wr[i.theme]+ee("ChevronDown",18),"round wide")}${e?`<div class="pop">${Object.entries(wr).map(([t,n])=>Ge("theme:"+t,ee(ey[t])+n,t===i.theme?"active":"")).join("")}</div>`:""}</div>
 ${Ii("sound",Cs()?"VolumeX":"Volume2",Cs()?"\u5F00\u542F\u58F0\u97F3":"\u5173\u95ED\u58F0\u97F3")}${Ii("help","CircleHelp","\u73A9\u6CD5\u8BF4\u660E")}${Ii("full",document.fullscreenElement?"Shrink":"Expand","\u5207\u6362\u5168\u5C4F")}
 </div>
 <div class="entry">
 ${Xg()}
 <div class="menu">
 ${Ge("setup",ee("ShoppingCart",31)+"\u5F00\u59CB\u91C7\u8D2D"+ee("ChevronRight",29),"mainBtn huge")}
 ${Ge("lan",ee("Wifi",26)+"\u5C40\u57DF\u7F51\u8054\u673A"+ee("ChevronRight",21),"lightBtn onlineBtn")}
 ${Ge("layout",ee("Store",26)+"\u8D85\u5E02\u89C4\u5212"+ee("ChevronRight",21),"lightBtn")}
 ${Ge("mission",ee("ClipboardList",26)+"\u91C7\u8D2D\u4EFB\u52A1"+ee("ChevronRight",21),"lightBtn")}
 </div>
 </div>
 <span class="multitag">${ee("UsersRound",21)} 1\u20134 \u4EBA\u540C\u673A\u6E38\u73A9</span>
 </section>`}var ms=(i,e,t,n="",r="home",s="")=>`<section class="veil"><div class="dialog ${s}">
 <header>${Ii(r,"ArrowLeft","\u8FD4\u56DE")}<h1>${ee(e,28)} ${i}</h1><span></span></header>
 <div class="body">${t}</div>${n?"<footer>"+n+"</footer>":""}</div></section>`,bf=(i,e,t,n)=>`<div class="toggle" aria-label="${i}">${Object.entries(e).map(([r,s])=>Ge(n+":"+r,s,String(t)===r?"active":"")).join("")}</div>`,wf=(i,e)=>Ge(i,e+ee("ArrowRight"),"mainBtn"),Fo=(i,e,t,n,r=1)=>`<input type="number" data-change="${i}" min="${t}" max="${n}" step="${r}" value="${e}" aria-label="${i}">`;function iy(i,e,t,n){let r=e.slice(0,t),s=i.mission,o=e[n],a=Ps(r)||Tr(i),l=r.findIndex(f=>!Qe(f)&&Xt[f.cart].cap<Pi(s)),c=a||(l>=0?"P"+(l+1)+" \u9700\u8981\u53EF\u88C5 "+Pi(s)+" \u4EF6\u7684\u8F66":"");return ms("\u91C7\u8D2D\u51C6\u5907","ShoppingBasket",`
 <div class="flex bet"><b class="label">\u540C\u673A\u4EBA\u6570</b>${bf("\u540C\u673A\u4EBA\u6570",{1:"\u5355\u4EBA",2:"\u53CC\u4EBA",3:"\u4E09\u4EBA",4:"\u56DB\u4EBA"},t,"count")}</div>
 <div class="tabs">${e.slice(0,t).map((f,u)=>Ge("player:"+u,`<b class="playerTag" style="background:${_n[u]}">P${u+1}</b><span>${Qe(f)?zn[f.job]:Ri[f.id]}</span><small>${er[u][0]}</small>`,n===u?"active":"")).join("")}</div>
 <div class="flex bet jobs">${t>1?bf("\u73A9\u5BB6\u8EAB\u4EFD",zn,o.job||"shopper","job"):"<b>\u8D2D\u7269\u6311\u6218</b>"}<label><input type="checkbox" data-queue ${i.queues??t>1?"checked":""}>\u987E\u5BA2\u6392\u961F</label></div>
 ${Qe(o)?`<div class="roleCard">${Mt("clerk")}<div><b>${zn[o.job]}</b><p>${o.job==="stock"?"\u63A8\u8F66\u73A9\u5BB6\u90FD\u8981\u63D0\u9632\u4F60\u3002\u8D70\u5230\u8D27\u67B6\u65C1\uFF0C\u7528\u4EA4\u4E92\u952E\u6253\u5F00\u64CD\u4F5C\u9762\u677F\uFF0C\u7ED9\u5546\u54C1\u4E34\u65F6\u6539\u4EF7\u6216\u4EA4\u6362\u4E24\u5EA7\u8D27\u67B6\u7684\u5546\u54C1\u3002":"\u5728\u4E24\u5EA7\u6536\u94F6\u53F0\u4E4B\u95F4\u5207\u6362\u3002\u8BBE\u4E0B\u91CD\u590D\u626B\u7801\u6216\u989D\u5916\u52A0\u4EF7\uFF0C\u4E0B\u4E00\u4F4D\u524D\u6765\u4ED8\u6B3E\u7684\u73A9\u5BB6\u5FC5\u987B\u5148\u627E\u51FA\u5C0F\u7968\u91CC\u7684\u9519\u8BEF\u3002"}</p><small>\u5176\u4ED6\u73A9\u5BB6\u5B8C\u6210\u91C7\u8D2D\u540E\uFF0C\u672C\u5C40\u7ED3\u675F\u3002</small></div></div>`:`
 <div class="flex bet"><b class="label">\u9009\u62E9\u89D2\u8272</b>${bf("\u884C\u8FDB\u65B9\u5F0F",{guide:ee("Navigation",16)+"\u5BFC\u822A\u6A21\u5F0F",free:"\u81EA\u7531\u6A21\u5F0F"},o.nav?"guide":"free","nav")}</div>
 <div class="faces">${Object.entries(Ri).map(([f,u])=>Ge("person:"+f,Mt(f)+"<b>"+u+"</b>"+(f===o.id?ee("Check"):""),f===o.id?"selected":"")).join("")}</div>
 <div class="flex bet"><b class="label">\u9009\u62E9\u63A8\u8F66</b><small>${Xt[o.cart].note}</small></div>
 <div class="carts">${Object.entries(Xt).map(([f,u])=>Ge("cart:"+f,`${Mt(f)}<span><b>${u.name}</b><small>${u.cap} \u4EF6 \xB7 ${u.speed} m/s</small></span>`,o.cart===f?"selected":"")).join("")}</div>
 `}
 <div class="outline">${ee(aA[s.mode])}<b>${br[s.mode]}</b><span>${s.mode==="open"?s.kinds+" \u79CD\u81EA\u9009":s.list.map(f=>ke[f.id].name+(f.qty>1?"\xD7"+f.qty:"")).join("\u3001")}${s.mode!=="list"?" \xB7 \xA5"+pt(s.budget)+" \u5185":""}</span>${Ge("mission","\u4FEE\u6539","link")}</div>
 ${c?'<div class="warning">'+c+"</div>":""}
 `,Ge("help",ee("Gamepad2")+" \u64CD\u4F5C\u8BF4\u660E","link")+wf("play","\u51FA\u53D1\u91C7\u8D2D"),"home","prep")}var lA=(i,e,t="")=>t+(i===e?" selected":"");function ry(i,e,t){let n=i.floors[e],r=n.slots[t],s=e+1+"F",o=`<div class="floorTabs">${i.floors.map((a,l)=>Ge("floor:"+l,l+1+"F \xB7 "+Kt(a.name),e===l?"active":"")).join("")}${i.floors.length<5?Ge("addFloor",ee("Plus",18)+"\u52A0\u697C\u5C42","add"):""}</div>`;return ms("\u8D85\u5E02\u89C4\u5212","Store",`
 ${o}
 <div class="editor">
 <div>
 <div class="flex bet line"><label>\u697C\u5C42\u540D <input type="text" data-change="floorName" value="${Kt(n.name)}" maxlength="10" aria-label="\u697C\u5C42\u540D"></label>${i.floors.length>1?Ge("delFloor",ee("Trash2",16)+"\u5220\u9664\u672C\u5C42","link danger"):""}</div>
 <div class="mapGrid">
 <div class="endcap">${i.floors.length>1?ee("ArrowDownUp",16)+" \u7535\u68AF":"\u5317\u4FA7"}</div>
 ${n.slots.map((a,l)=>`<button class="cell${t===l?" selected":""}" data-act="slot:${l}" data-slot="${l}" draggable="${!!a}" style="--cat:${a?Ro[ke[a.id].cat]:"#cbbaa6"}">${a?Mt(a.id)+"<span>"+ke[a.id].name+"<small>\xA5"+pt(a.price)+"</small></span>"+(a.sale?"<strong>\u7279</strong>":"")+'<i class="'+(a.rot?"vertical":"")+'"></i>':ee("Plus",21)}</button>`).join("")}
 <div class="endcap">${e?"\u5357\u4FA7":ee("Receipt",16)+" \u6536\u94F6\u53F0\u3000\xB7\u3000\u5165\u53E3\u3000\xB7\u3000\u6536\u94F6\u53F0"}</div>
 </div>
 <small class="helper">${ee("Move",16)} \u62D6\u52A8\u8D27\u67B6\u4EA4\u6362\u4F4D\u7F6E\uFF0C\u70B9\u9009\u7A7A\u4F4D\u4E5F\u80FD\u6DFB\u52A0\u5546\u54C1</small>
 </div>
 <aside class="properties">
 <div class="flex bet"><b class="label">${s} / ${"ABC"[Math.floor(t/4)]}${t%4+1} \u53F7\u4F4D</b>${r?Ge("clearSlot",ee("Trash2",16)+"\u79FB\u9664","link danger"):""}</div>
 <div class="products">${Object.entries(ke).map(([a,l])=>Ge("stock:"+a,Mt(a)+"<span>"+l.name+"</span>",lA(r?.id,a))).join("")}</div>
 ${r?`<div class="flex bet line"><label>\u552E\u4EF7 \xA5 ${Fo("price",r.price,.1,9999,.1)}</label>${Ge("rotate",ee("RotateCw",17)+(r.rot?"\u7EB5\u5411":"\u6A2A\u5411"),"sub")}</div>
 <div class="saleBox"><label class="flex"><input type="checkbox" data-change="offer" ${r.sale>0?"checked":""}>\u9650\u65F6\u7279\u5356</label>
 ${r.sale>0?`<div class="flex bet"><label>\u7279\u4EF7 \xA5 ${Fo("sale",r.sale,.01,9999,.01)}</label><label>${Fo("seconds",r.seconds,5,1800)} \u79D2</label></div>`:"<small>\u5F00\u542F\u540E\u53EF\u8BBE\u7F6E\u7279\u4EF7\u548C\u6301\u7EED\u79D2\u6570</small>"}</div>`:'<div class="saleBox">\u9009\u62E9\u4E0A\u65B9\u5546\u54C1\uFF0C\u5728\u8FD9\u91CC\u653E\u7F6E\u8D27\u67B6</div>'}
 </aside>
 </div>
 `,Ge("resetLayout",ee("RefreshCw",16)+"\u6062\u590D\u9ED8\u8BA4\u5E03\u5C40","link")+wf("saveLayout","\u4FDD\u5B58\u89C4\u5212"),"cancel","planner")}function sy(i){let e=i.mission,t=[...new Set(i.floors.flatMap(s=>s.slots).filter(Boolean).map(s=>s.id))],n=Tr(i),r=e.mode==="open"?"\u5546\u54C1\u81EA\u9009\uFF0C\u79CD\u7C7B\u6570\u987B\u521A\u597D\u7B26\u5408\u8981\u6C42\u3002\u91CD\u590D\u8D2D\u4E70\u540C\u4E00\u5546\u54C1\u53EA\u7B97\u4E00\u79CD\u3002":e.mode==="limit"?"\u6309\u6E05\u5355\u4E70\u9F50\uFF0C\u5355\u4EF6\u4EF7\u683C\u548C\u603B\u989D\u5747\u4E0D\u80FD\u8D85\u8FC7\u4E0A\u9650\u3002":"\u6309\u6E05\u5355\u7684\u54C1\u79CD\u548C\u6570\u91CF\u4E70\u9F50\uFF0C\u4E0D\u80FD\u591A\u4E70\u6216\u6F0F\u4E70\u3002";return ms("\u91C7\u8D2D\u4EFB\u52A1","ClipboardList",`
 ${bf("\u4EFB\u52A1\u7C7B\u578B",br,e.mode,"mode")}
 <div class="tip">${ee("Info",18)} ${r}</div>
 ${e.mode!=="list"?`<div class="budget"><label>${ee("Wallet")} \u603B\u989D\u4E0A\u9650 \xA5 ${Fo("budget",e.budget,.1,99999,.1)}</label>${e.mode==="open"?"<label>\u5546\u54C1\u79CD\u7C7B "+Fo("kinds",e.kinds,1,14)+" \u79CD</label>":""}</div>`:""}
 ${e.mode==="open"?`<b class="label">\u5728\u552E\u5546\u54C1 \xB7 ${t.length} \u79CD</b><div class="catalog">${t.map(s=>`<span>${Mt(s)}${ke[s].name}</span>`).join("")}</div>`:`
 <div class="orderList">
 ${e.list.map((s,o)=>`<div class="orderItem">${Mt(s.id)}<b>${ke[s.id].name}</b>
 <div class="qty">${Ge("less:"+o,ee("Minus",16))}${s.qty}${Ge("more:"+o,ee("Plus",16))}</div>
 ${e.mode==="limit"?"<label>\u5355\u4EF7 \u2264 \xA5 "+Fo("max:"+o,s.max,.1,9999,.1)+"</label>":""}
 ${Ge("del:"+o,ee("Trash2",18),"link danger","\u5220\u9664"+ke[s.id].name)}</div>`).join("")}
 </div><div class="flex bet line">
 <b>\u5171 ${Pi(e)} \u4EF6</b>
 <select data-change="append" aria-label="\u6DFB\u52A0\u5728\u552E\u5546\u54C1"><option value="">\uFF0B \u6DFB\u52A0\u5728\u552E\u5546\u54C1</option>${t.filter(s=>!e.list.some(o=>o.id===s)).map(s=>'<option value="'+s+'">'+ke[s].name+"</option>").join("")}</select>
 </div>`}
 <div class="${n?"warning":"tip"}">${ee(n?"Info":"Flag",18)}${n||"\u6240\u6709\u73A9\u5BB6\u4F7F\u7528\u540C\u4E00\u4EFB\u52A1\uFF0C\u9001\u8FBE\u4E00\u697C\u6536\u94F6\u53F0\u7ED3\u8D26\u624D\u7B97\u5B8C\u6210\u3002"}</div>
 `,Ge("resetTask","\u6062\u590D\u9ED8\u8BA4\u4EFB\u52A1","link")+wf("saveTask","\u4E0B\u8FBE\u4EFB\u52A1"),"cancel","mission")}function Dm(i){return ms("\u73A9\u6CD5\u8BF4\u660E","Gamepad2",`
 <div class="lesson"><b>${ee("Store")} \u5F00\u5E97</b><p>\u5728\u300C\u8D85\u5E02\u89C4\u5212\u300D\u7ED9\u6BCF\u5C42\u5E03\u7F6E\u8D27\u67B6\u3001\u5B9A\u4EF7\uFF0C\u6309\u9700\u8981\u5F00\u7279\u5356\uFF0C\u518D\u5230\u300C\u91C7\u8D2D\u4EFB\u52A1\u300D\u5236\u5B9A\u6E05\u5355\u548C\u9884\u7B97\u3002\u5F00\u5C40\u540E\u6BCF\u5EA7\u8D27\u67B6\u72EC\u7ACB\u5012\u8BA1\u65F6\uFF0C\u653E\u8FDB\u8F66\u65F6\u9501\u5B9A\u5355\u4EF7\u3002</p></div>
 <div class="lesson"><b>${ee("ShoppingCart")} \u91C7\u8D2D</b><p>\u8DDF\u7740\u5730\u9762\u7BAD\u5934\u8D2D\u7269\uFF0C\u6216\u5173\u95ED\u5BFC\u822A\u81EA\u5DF1\u627E\u3002\u70B9\u51FB\u5546\u54C1\u8D27\u67B6\u53EF\u81EA\u52A8\u8D70\u8FD1\u53D6\u8D27\u3002\u9700\u8981\u6362\u5C42\u65F6\u53BB\u5317\u4FA7\u4E58\u7535\u68AF\uFF0C\u7528\u65B9\u5411\u9009\u62E9\u697C\u5C42\uFF0C\u518D\u6309\u4EA4\u4E92\u952E\u786E\u8BA4\u3002\u6025\u8F6C\u5F2F\u5148\u677E\u5F00\u52A0\u901F\uFF0C\u6389\u843D\u7684\u5546\u54C1\u53EF\u8D70\u8FD1\u6361\u56DE\u3002</p></div>
 <div class="lesson"><b>${ee("Flag")} \u7ED3\u8D26</b><p>\u4E70\u9F50\u540E\u628A\u8F66\u9001\u5230\u4E00\u697C\u5357\u4FA7\u6536\u94F6\u53F0\uFF0C\u6309\u4EA4\u4E92\u952E\u7ED3\u8D26\u3002\u591A\u4EBA\u6BD4\u8C01\u5148\u7ED3\u8D26\uFF0C\u65F6\u95F4\u76F8\u540C\u770B\u82B1\u8D39\u3002\u70B9\u8F66\u5185\u5546\u54C1\u53EF\u5355\u4EF6\u9000\u56DE\u3002</p></div>
 <div class="lesson"><b>${ee("UsersRound")} \u591A\u4EBA\u6363\u4E71</b><p>\u7406\u8D27\u5458\u8D70\u8FD1\u8D27\u67B6\u6309\u4EA4\u4E92\u952E\uFF0C\u5207\u6362\u952E\u9009\u62E9\u6539\u4EF7\u6216\u6362\u4F4D\uFF0C\u65B9\u5411\u952E\u8C03\u6574\u540E\u786E\u8BA4\u3002\u6536\u94F6\u5458\u7528\u65B9\u5411\u952E\u6362\u53F0\uFF0C\u4EA4\u4E92\u952E\u8BBE\u91CD\u590D\u626B\u7801\uFF0C\u9000\u8D27\u952E\u8BBE\u52A0\u4EF7\u3002\u4E70\u5BB6\u6838\u5BF9\u5C0F\u7968\u65F6\u7528\u65B9\u5411\u952E\u9009\u9519\u884C\uFF0C\u4EA4\u4E92\u952E\u7EA0\u6B63\u3002\u6392\u961F\u4E2D\u53EF\u4EE5\u6362\u5230\u53E6\u4E00\u53F0\u3002</p></div>
 <table><thead><tr><th>\u73A9\u5BB6</th><th>\u79FB\u52A8</th><th>\u4EA4\u4E92</th><th>\u52A0\u901F</th><th>\u5BFC\u822A</th><th>\u9000\u8D27</th></tr></thead><tbody>${er.map((e,t)=>'<tr><td><b style="color:'+_n[t]+'">P'+(t+1)+"</b></td>"+e.map(n=>"<td>"+n+"</td>").join("")+"</tr>").join("")}</tbody></table>
 <p class="pad">${ee("Gamepad2")} \u624B\u67C4\u6309\u8FDE\u63A5\u987A\u5E8F\u5206\u914D\u3002\u5DE6\u6447\u6746\u79FB\u52A8\uFF0CA \u4EA4\u4E92\uFF0CB \u9000\u8D27\uFF0CX \u5207\u5BFC\u822A\uFF0CRT \u52A0\u901F\uFF0CStart \u6682\u505C\u3002</p>`,wf(i,"\u77E5\u9053\u4E86"),i,"help")}var Tl=location.protocol==="http:"&&!globalThis.MARKET_WEB,Al=Tl&&["localhost","127.0.0.1"].includes(location.hostname),oy=/^#join=(\d{6})$/.exec(location.hash)?.[1],ay=i=>{try{return sessionStorage.getItem(i)}catch{}},Um=(i,e)=>{try{e?sessionStorage.setItem(i,e):sessionStorage.removeItem(i)}catch{}},cy=(i,e)=>'<b class="roomNo" style="--slot:'+_n[i]+'">'+(e||"P"+(i+1))+"</b>",Zt=(i,e,t="",n)=>Ge("net:"+i,e,t,n),cA={shopper:"ShoppingCart",stock:"Tags",cashier:"Receipt"};function uA(i){let{size:e,data:t}=ly.default.create(i,{errorCorrectionLevel:"M"}).modules,n="";return t.forEach((r,s)=>{r&&(n+="M"+s%e+" "+Math.floor(s/e)+"h1v1h-1z")}),'<svg class="matrix" viewBox="-4 -4 '+(e+8)+" "+(e+8)+'" shape-rendering="crispEdges" role="img" aria-label="\u626B\u7801\u52A0\u5165\u623F\u95F4"><path d="'+n+'" fill="#093830"/></svg>'}function fA(i,e,t){if(globalThis.MARKET_WEB)return`<div class="roomWrap"><section class="door">
 <div class="flex bet">${Ii("net:home","ArrowLeft","\u8FD4\u56DE\u6E38\u620F")}<b>${ee("Wifi",19)} \u8D85\u5E02\u5927\u4F5C\u6218</b><i></i></div>
 <div class="doorArt">${Mt("gran")}${Mt("mom")}${Mt("student")}</div>
 <h1>\u7535\u8111\u5F00\u623F\uFF0C\u624B\u673A\u626B\u7801</h1>
 <p>\u7F51\u9875\u652F\u6301\u540C\u673A\u6E38\u73A9\u3002\u5C40\u57DF\u7F51\u8054\u673A\u8BF7\u5728\u7535\u8111\u4E0A\u89E3\u538B\u4E0B\u8F7D\u5305\uFF0C\u5B89\u88C5 Node.js 18 \u6216\u66F4\u65B0\u7248\u672C\uFF0C\u8FD0\u884C\u5BF9\u5E94\u7CFB\u7EDF\u7684\u300C\u542F\u52A8\u8054\u673A\u300D\u3002</p>
 <p>\u624B\u673A\u8FDE\u4E0A\u540C\u4E00 Wi-Fi\uFF0C\u626B\u7535\u8111\u4E0A\u7684\u623F\u95F4\u7801\uFF0C\u9009\u597D\u8EAB\u4EFD\u540E\u70B9\u300C\u6211\u51C6\u5907\u597D\u4E86\u300D\u3002</p>
 <a class="mainBtn" href="./MarketDash-LAN.zip" download>\u4E0B\u8F7D\u8054\u673A\u7248 \xB7 Mac / Windows</a>
 <a class="sub" href="./guide.html">\u770B 45 \u79D2\u8054\u673A\u5B9E\u5F55</a>
 </section></div>`;let n=!Tl,r=n?"\u8BF7\u53CC\u51FB\u300C\u5C40\u57DF\u7F51\u8054\u673A\u300D\u6587\u4EF6\u5939\u91CC\u7684\u542F\u52A8\u811A\u672C\uFF0C\u5728\u7535\u8111\u4E0A\u5F00\u623F\u3002":i?"\u8FDE\u63A5\u623F\u4E3B\u6240\u5728\u7684 Wi-Fi\uFF0C\u8F93\u5165\u6635\u79F0\u5373\u53EF\u52A0\u5165\u3002":"\u6240\u6709\u8BBE\u5907\u9700\u8FDE\u63A5\u540C\u4E00\u4E2A\u5C40\u57DF\u7F51\u3002";return`<div class="roomWrap"><section class="door">
 <div class="flex bet">${Ii("net:home","ArrowLeft","\u9996\u9875")}<b>${ee("Wifi",19)} \u8D85\u5E02\u5927\u4F5C\u6218</b><i></i></div>
 <div class="doorArt">${Mt("gran")}${Mt("mom")}${Mt("student")}</div>
 <h1>${n?"\u5C40\u57DF\u7F51\u8054\u673A":i?"\u52A0\u5165\u623F\u95F4 "+i:"\u5C40\u57DF\u7F51\u5927\u5385"}</h1>
 <p>${t?"\u6B63\u5728\u8FDE\u63A5\u623F\u95F4\u2026":Kt(e||r)}</p>
 ${t?"":n?'<a class="mainBtn" href="http://127.0.0.1:5417/#host" target="_blank" rel="noopener">\u6253\u5F00\u5DF2\u542F\u52A8\u7684\u8054\u673A\u670D\u52A1</a>':`
 ${Al&&!i?Zt("create",ee("Crown")+"\u521B\u5EFA\u623F\u95F4","mainBtn"):""}
 ${i?"":'<input id="joinCode" type="text" autocomplete="off" inputmode="numeric" placeholder="6 \u4F4D\u623F\u95F4\u53F7" aria-label="\u623F\u95F4\u53F7" maxlength="6">'}
 <input id="joinName" type="text" autocomplete="off" placeholder="\u6211\u7684\u6635\u79F0\uFF08\u9009\u586B\uFF09" maxlength="10" aria-label="\u6635\u79F0">
 ${Zt("join",ee("LogOut",19)+"\u52A0\u5165\u623F\u95F4",Al&&!i?"sub":"mainBtn")}
 ${i?Zt("manual","\u8F93\u5165\u5176\u4ED6\u623F\u95F4\u53F7","link"):""}`}
 </section></div>`}function dA(i,e){let t=i.profile;return i.index<0?`<div class="coach">${Mt("clerk")}<b>\u5E97\u957F\u89C2\u6218</b><p>\u5F00\u5C40\u540E\u70B9\u51FB\u753B\u9762\u4E0B\u65B9\u7684\u540D\u5B57\uFF0C\u5207\u6362\u8DDF\u968F\u89C6\u89D2\u3002\u56DB\u4E2A\u5E2D\u4F4D\u5747\u53EF\u7559\u7ED9\u5176\u4ED6\u73A9\u5BB6\u3002</p></div>`:`<div class="roleSelect">${Object.entries(zn).map(([r,s])=>{let o=r!=="shopper"&&e.some(l=>l.index>=0&&l.id!==i.id&&l.profile.job===r),a=ee(cA[r],17)+s;return o?"<button disabled>"+a+"<small>\u5DF2\u9009</small></button>":Zt("job:"+r,a,t.job===r?"active":"")}).join("")}</div>
 ${Qe(t)?`<div class="staffDesc">${Mt("clerk")}<div><strong>${zn[t.job]}</strong>
 <p>${t.job==="cashier"?"\u5728\u4E24\u5EA7\u6536\u94F6\u53F0\u95F4\u5207\u6362\uFF0C\u91CD\u590D\u626B\u7801\u6216\u591A\u6536 3 \u5143\u3002\u91C7\u8D2D\u5458\u9700\u8981\u6838\u5BF9\u5C0F\u7968\uFF0C\u7EA0\u6B63\u540E\u624D\u80FD\u7ED3\u8D26\u3002":"\u8D70\u8FD1\u8D27\u67B6\uFF0C\u70B9\u300C\u8C03\u6574\u300D\u4E34\u65F6\u6539\u4EF7 12 \u79D2\uFF0C\u4E5F\u53EF\u4EE5\u4EA4\u6362\u4E24\u4E2A\u8D27\u67B6\u7684\u5546\u54C1\u3002"}</p><small>\u6240\u6709\u91C7\u8D2D\u5458\u7ED3\u8D26\u540E\uFF0C\u672C\u5C40\u7ED3\u675F\u3002</small></div></div>`:`
 <div class="faces">${Object.entries(Ri).map(([r,s])=>Zt("id:"+r,Mt(r)+"<b>"+s+"</b>"+(r===t.id?ee("Check",19):""),r===t.id?"selected":"")).join("")}</div>
 <div class="flex bet"><b>\u9009\u63A8\u8F66</b><small>${Xt[t.cart].note}</small></div>
 <div class="carts">${Object.entries(Xt).map(([r,s])=>Zt("cart:"+r,Mt(r)+"<span><b>"+s.name+"</b><small>"+s.cap+" \u4EF6 \xB7 "+s.speed+" m/s</small></span>",r===t.cart?"selected":"")).join("")}</div>
 <div class="flex bet"><b>\u884C\u8FDB\u65B9\u5F0F</b><div class="toggle">${Zt("nav:guide",ee("Navigation",15)+"\u5BFC\u822A",t.nav?"active":"")}${Zt("nav:free",ee("Footprints",15)+"\u81EA\u7531",t.nav?"":"active")}</div></div>`}
 `}function hA(i){let e=i.mission;return`<div class="workOrder"><div class="flex bet"><b>${ee("ClipboardList",17)}${br[e.mode]}</b><span>${e.mode==="list"?Pi(e)+" \u4EF6":"\u9884\u7B97 \xA5"+pt(e.budget)}</span></div>
 <div class="groceryRow">${e.mode==="open"?"\u81EA\u9009 "+e.kinds+" \u79CD\u4E0D\u540C\u5546\u54C1":e.list.map(t=>"<span>"+Mt(t.id)+ke[t.id].name+" \xD7"+t.qty+(e.mode==="limit"?" \u2264\xA5"+pt(t.max):"")+"</span>").join("")}</div></div>`}function pA(i,e){let t=i.filter(n=>n.index>=0);return`<div class="seatTitle"><b>${ee("UsersRound",18)} \u73A9\u5BB6\u5E2D\u4F4D</b><strong>${t.length} / 4</strong></div><div class="seats">${[0,1,2,3].map(n=>{let r=t[n];if(!r)return'<div class="emptySeat"><span>\uFF0B</span> \u865A\u4F4D\u4EE5\u5F85</div>';let s=r.id===e.id;return`<div class="seat ${s?"mine":""}">${cy(n)}${Mt(Qe(r.profile)?"clerk":r.profile.id)}
 <div><b>${Kt(r.name)}${s?" \xB7 \u6211":""}</b><small>${zn[r.profile.job]} \xB7 ${r.online?r.host?"\u623F\u4E3B":r.ready?"\u5DF2\u51C6\u5907":"\u9009\u89D2\u4E2D":"\u5DF2\u6389\u7EBF"}</small></div>
 ${e.host&&!r.host?Zt("remove:"+r.id,ee("X",15),"removeSeat","\u79FB\u9664\u73A9\u5BB6"):r.ready&&r.online?ee("Check",17):""}</div>`}).join("")}</div>`}function mA(i,e,t,n){let{members:r,plan:s,code:o}=i,a=r.find(M=>M.id===e.id),l=a.host,c=r.filter(M=>M.index>=0),f=c.map(M=>M.profile),u=r.filter(M=>!M.online||!M.host&&!M.ready).length,d=c.find(M=>!Qe(M.profile)&&Xt[M.profile.cart].cap<Pi(s.mission)),h=Tr(s)||Ps(f)||(d?d.name+" \u9700\u8981\u66F4\u5927\u7684\u63A8\u8F66":""),m=h||(l?u?"\u7B49\u5F85 "+u+" \u4F4D\u73A9\u5BB6\u51C6\u5907":c.length===1&&r.length===1?"\u9080\u8BF7\u597D\u53CB\u626B\u7801\u52A0\u5165":"\u5168\u5458\u51C6\u5907\u5C31\u7EEA":a.ready?"\u5DF2\u51C6\u5907 \xB7 \u7B49\u5F85\u623F\u4E3B\u5F00\u5C40":"\u786E\u8BA4\u4EFB\u52A1\u548C\u8EAB\u4EFD\u540E\u51C6\u5907"),x=`<div class="roomHead"><div class="flex">${Ii("net:leave","LogOut",l?"\u89E3\u6563\u623F\u95F4":"\u79BB\u5F00\u623F\u95F4")}<div><strong>\u8D85\u5E02\u5927\u4F5C\u6218</strong><span>${ee("Wifi",15)} \u5C40\u57DF\u7F51 \xB7 ${l?"\u623F\u4E3B":"\u73A9\u5BB6"}</span></div></div>
 <div class="roomCode"><small>\u623F\u95F4\u53F7</small><b>${o}</b></div></div>`,g=`<div class="shopInfo">${ee("Store",16)} ${wr[s.theme]} \xB7 ${s.floors.length} \u5C42 \xB7 ${s.queues?"\u987E\u5BA2\u6392\u961F":"\u5FEB\u901F\u901A\u9053"}</div>`,p=l?`<aside class="invite"><b>${ee("QrCode",21)} \u624B\u673A\u626B\u7801\u52A0\u5165</b>
 ${n?uA(n):"<p>\u672A\u627E\u5230\u5C40\u57DF\u7F51\u5730\u5740\u3002\u8FDE\u63A5 Wi-Fi \u540E\u5237\u65B0\u672C\u9875\u3002</p>"}
 <small>\u4E0E\u623F\u4E3B\u8FDE\u63A5\u540C\u4E00 Wi-Fi</small>
 ${n?Zt("copy",ee("Copy",14)+Kt(new URL(n).host),"copyLink","\u590D\u5236\u9080\u8BF7\u94FE\u63A5"):""}
 ${e.addresses.length>1?Zt("address","\u5207\u6362\u7F51\u5361 \xB7 "+Kt(t.name),"link"):""}
 <div class="manager">${Ge("layout",ee("Store",18)+"\u8D85\u5E02\u89C4\u5212"+ee("ChevronRight",15))}${Ge("mission",ee("ClipboardList",18)+"\u4E0B\u8FBE\u4EFB\u52A1"+ee("ChevronRight",15))}
 ${Zt("theme",ee("Gift",18)+wr[s.theme]+ee("RotateCw",15))}${Zt("queue",ee("UsersRound",18)+"\u987E\u5BA2\u6392\u961F<span>"+(s.queues?"\u5F00":"\u5173")+"</span>")}</div>
 </aside>`:"";return`<div class="roomWrap"><section class="roomCard ${l?"hosting":"visiting"}">${x}
 <div class="roomBody">${p}<div class="roomCore">
 <div class="flex bet mySeat"><b>${a.index>=0?cy(a.index):ee("Eye",20)}${Kt(a.name)}</b>
 ${l?Zt("watch",ee(a.index>=0?"Eye":"Gamepad2",17)+(a.index>=0?"\u4EC5\u89C2\u6218":"\u52A0\u5165\u6E38\u620F"),"sub"):g}</div>
 ${dA(a,r)}
 ${hA(s)}
 ${pA(r,a)}
 </div></div>
 <div class="roomFoot"><span class="${h?"roomWarn":""}">${Kt(m)}</span>${l?Zt("start","\u5F00\u59CB\u8425\u4E1A"+ee("ArrowRight",20),"mainBtn"):Zt("ready",ee(a.ready?"Undo2":"Check",19)+(a.ready?"\u53D6\u6D88\u51C6\u5907":"\u6211\u51C6\u5907\u597D\u4E86"),a.ready?"sub":"mainBtn")}</div>
 </section></div>`}function uy(i,e){let t,n,r,s,o=!1,a=!1,l,c=0,f=0,u=oy,d="",h=0,m=[],x,g=0,p=document.createElement("div");p.className="netStatus",document.body.append(p);let M=I=>{Tl&&history.replaceState(null,"",location.pathname+I)};function y(I){return"market-room-"+I}function _(){return n?.addresses?.[h]}function A(){return _()?"http://"+_().ip+":"+location.port+"/#join="+n.code:""}function T(){let I=i.querySelector(".roomBody")?.scrollTop||0;i.innerHTML=r?mA(r,n,_(),A()):fA(u,d,a),I&&(i.querySelector(".roomBody").scrollTop=I)}function E(){p.innerHTML=o?a&&n?ee("Wifi",18)+" \u8FDE\u63A5\u4E2D\u65AD\uFF0C\u6B63\u5728\u91CD\u8FDE\u2026"+Zt("exit","\u9000\u51FA","link"):s&&!s.data.done&&m.length?ee("Wifi",18)+" \u5DF2\u6682\u505C \xB7 \u7B49\u5F85 "+Kt(m.join("\u3001"))+" \u91CD\u8FDE"+(n.host?Zt("back","\u8FD4\u56DE\u623F\u95F4","link"):""):"":""}function P(I="",H=!1){clearTimeout(l),n&&Um(y(n.code),null);let k=t;t=null,k?.close(),o=!H,r=s=n=null,a=!1,m=[],h=0,u=null,d=I,M(H?"":"#lan"),E(),e.exit(H),H&&I&&e.notice(I)}function b(I,H={}){return!t||t.readyState!==1||a&&n&&I!=="resume"?!1:(t.send(JSON.stringify({t:I,...H,seq:++c})),!0)}function S(I){clearTimeout(l),t?.close();let H=t=new WebSocket("ws://"+location.host+"/room");c=0,a=!0,E(),n||T();let k=setTimeout(()=>{a&&t===H&&H.close()},6500);H.onopen=()=>{H===t&&b(I.t,I)},H.onclose=()=>{if(clearTimeout(k),!(t!==H||!o)){if(a=!0,E(),!n){if(I.t==="resume"&&I.token){d="\u8FDE\u63A5\u4E2D\u65AD\uFF0C\u6B63\u5728\u91CD\u8BD5\u2026",p.innerHTML=ee("Wifi",18)+d+Zt("exit","\u9000\u51FA","link"),l=setTimeout(()=>S(I),1100);return}a=!1,d="\u8FDE\u63A5\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u623F\u4E3B\u7535\u8111\u548C Wi-Fi",T();return}l=setTimeout(()=>S({t:"resume",code:n.code,token:n.token}),900)}},H.onmessage=K=>{if(t!==H)return;let Z=JSON.parse(K.data);switch(Z.t){case"seat":clearTimeout(k),n=Z,a=!1,d="",Um(y(Z.code),Z.token),M("#join="+Z.code),E();break;case"error":return n&&!a?e.notice(Z.message):(I.t==="resume"&&Um(y(I.code),null),P(Z.message));case"closed":return P(Z.message);case"lobby":{let ce=r;r=Z,s=null,m=[],E(),ce&&ce.rev!==r.rev&&!n.host&&ce.members.some(Ee=>Ee.id===n.id&&Ee.ready)&&e.notice("\u623F\u4E3B\u5DF2\u66F4\u65B0\u623F\u95F4\uFF0C\u8BF7\u6838\u5BF9\u540E\u91CD\u65B0\u51C6\u5907"),e.lobby(Z.plan,n.host);break}case"play":s=Z,f=0,m=[],x=null,E(),B();break;case"snap":s&&(s.data=Z.data,e.receive(Z.data));break;case"status":m=Z.missing,E(),m.length&&e.blur();break}}}function D(I){if(!s||m.length||a)return;let H=performance.now();x&&I.x===x.x&&I.z===x.z&&I.dash===x.dash&&(!I.x&&!I.z||H-g<175)||x&&H-g<30&&(I.x||I.z)&&(x.x||x.z)&&I.dash===x.dash||b("move",{round:s.round,input:I})&&(x=I,g=H)}function B(){let{setup:I,plan:H,index:k,host:K,round:Z,data:ce}=s;e.start(H,I,{index:k<0?f:k,watch:k<0,code:n.code,host:K,data:ce,input:D,command:(Ee,Ce)=>b("act",{round:Z,action:Ee,arg:Ce}),point:Ee=>b("walk",{round:Z,target:Ee})})}function V(I){!n?.host||s||b("plan",{plan:I})||e.notice("\u8FDE\u63A5\u4E2D\u65AD\uFF0C\u91CD\u8FDE\u540E\u8BF7\u518D\u6B21\u4FDD\u5B58")}function X(){if(o=!0,!Tl){T();return}if(u&&ay(y(u)))return S({t:"resume",code:u,token:ay(y(u))});if(location.hash==="#host"&&Al)return N("create");M(u?"#join="+u:"#lan"),T()}function N(I,H){if(I==="home")return P("",!0);if(I==="exit")return P();if(a)return;if(I==="create"&&Al&&!n)return S({t:"create",plan:{...e.plan(),queues:e.plan().queues??!0}});if(I==="manual")return u=null,M("#lan"),d="",T();if(I==="join"&&!n){let K=u||i.querySelector("#joinCode")?.value.trim();return/^\d{6}$/.test(K)?S({t:"join",code:K,name:i.querySelector("#joinName").value}):e.notice("\u8BF7\u8F93\u5165 6 \u4F4D\u623F\u95F4\u53F7")}if(!n)return;if(I==="leave")return n.host&&r.members.length>1&&!confirm("\u89E3\u6563\u623F\u95F4\u5E76\u8BA9\u6240\u6709\u73A9\u5BB6\u9000\u51FA\uFF1F")?void 0:(b("leave"),P("",n.host));if(I==="wait")return e.notice("\u8BF7\u7B49\u5F85\u623F\u4E3B\u8FD4\u56DE\u5927\u5385");if(I==="back"&&n.host&&s){(s.data.done||confirm("\u7ED3\u675F\u672C\u5C40\uFF0C\u6240\u6709\u73A9\u5BB6\u4E00\u8D77\u8FD4\u56DE\u623F\u95F4\uFF1F"))&&b("back");return}if(I==="next"&&s?.index<0&&s.setup.length>1)return f=(f+1)%s.setup.length,e.follow(f);if(!r||s)return;let k=r.members.find(K=>K.id===n.id);if(["job","id","cart","nav"].includes(I))return b("profile",{key:I,value:I==="nav"?H==="guide":H});if(I==="ready")return b("ready",{ready:!k.ready,rev:r.rev});if(n.host){if(I==="start"||I==="watch")return b(I);if(I==="remove"&&confirm("\u79FB\u9664\u8BE5\u73A9\u5BB6\u7684\u5E2D\u4F4D\uFF1F"))return b("remove",{id:Number(H)});if(I==="theme"){let K=Object.keys(wr);return V({...r.plan,theme:K[(K.indexOf(r.plan.theme)+1)%K.length]})}if(I==="queue")return V({...r.plan,queues:!r.plan.queues});if(I==="address")return h=(h+1)%n.addresses.length,T();if(I==="copy"){let K=A(),Z=()=>prompt("\u590D\u5236\u9080\u8BF7\u94FE\u63A5",K);if(!navigator.clipboard)return Z();navigator.clipboard.writeText(K).then(()=>e.notice("\u5DF2\u590D\u5236\u9080\u8BF7\u94FE\u63A5"),Z)}}}return{open:X,event:N,publish:V,render:T,get theme(){return s?.plan.theme||r?.plan.theme},get linked(){return!!n},get direct(){return Tl&&(!!oy||["#lan","#host"].includes(location.hash)||!Al)}}}var gA=(i,e,t)=>Number.isSafeInteger(i)&&i>=e&&i<=t;var xA=(i,e)=>!!e&&i?.players?.[e.n]===e&&!i.done&&!e.finish&&!e.absent;function Bo(i,e){return typeof i=="string"&&/^(0|[1-9][0-9]?)$/.test(i)&&(i=Number(i)),gA(i,0,e-1)?i:-1}function fy(i,e,t,n){if(!xA(i,e)||typeof t!="string"||n!=null&&!["verify","select","desk","floor","pin","undo"].includes(t))return!1;let r=i.levels[e.floor];if(e.audit){if(Qe(e)||!["next","prev","use","verify"].includes(t))return!1;let s=Bo(n,e.bag.length);if(t==="verify"&&s<0)return!1;Kl(i,e,t,s)}else if(e.adjust){if(!ar(e)||!["close","undo","next","prev","nav","select","use"].includes(t)||t==="undo"&&n!=null)return!1;let s=Bo(n,$o(i,e).length);if(t==="select"&&(!e.adjust.menu||s<0))return!1;Zl(i,e,t,s)}else if(Lt(e)){if(!["prev","next","desk","use","undo"].includes(t)||t==="undo"&&n!=null||t==="desk"&&Bo(n,Fi(i).length)!==1-e.counterIndex)return!1;Yl(i,e,t)}else if(e.choice!=null)if(["close","nav","undo"].includes(t)&&n==null)e.choice=null;else if(t==="floor"||t==="use"){let s=r.find(a=>a.type==="lift"),o=Bo(t==="floor"?n:e.choice,i.levels.length);if(o<0||o===e.floor||!s||Yn(e,s)>2.03)return!1;Sm(i,e,o)}else if(t==="next"||t==="prev"){let s=i.levels.length,o=t==="next"?1:-1;if(s<2)return!1;do e.choice=(e.choice+s+o)%s;while(e.choice===e.floor)}else return!1;else if(t==="use")mf(i,e);else if(t==="stop")e.auto=null,e.pin="",e.step=0;else{if(ar(e))return!1;switch(t){case"desk":{let s=Fi(i)[Bo(n,Fi(i).length)];if(e.floor!==0||!s)return!1;us(i,e,s);break}case"nav":e.nav=!e.nav,e.auto=null,e.pin="",e.step=0,$n(i,e,e.nav?"\u5BFC\u822A\u5DF2\u5F00\u542F":"\u81EA\u7531\u63A2\u7D22",1.1);break;case"undo":{let s=n==null?e.bag.length-1:Bo(n,e.bag.length);if(s<0)return!1;F_(i,e,s);break}case"move":{let{local:s}=gl(i,e);if(!s)return!1;us(i,e,s);break}case"pin":{let s=i.m.list.find(o=>o.id===n);if(i.m.mode==="open"||!s||as(e,n)>=s.qty)return!1;e.nav=!0,e.pin=n,e.step=0,e.auto=null,us(i,e,gl(i,e).local);break}case"cash":{let s=e.floor===0?Fi(i).sort((o,a)=>Yn(e,o)-Yn(e,a))[0]:r.find(o=>o.type==="lift");if(!s)return!1;us(i,e,s);break}default:return!1}}return!0}var _A=["floor","nav","finish","spills","msg","until","cd","pin","choice","actions","nextAction","counterIndex","side","ground","absent","vx","vz","step","stuck"],dy=["x","z","angle","speed","reach"],yA=[...dy,"turn"];var vA=new WeakMap;function hy(i){let e=i.levels.flat(),t=e.map(d=>d.s?.rot),n=new Map,r=new Map,s=null,o=0,a=0,l=[];i.remoteWander=!0;function c(d,h,m,x){if(x)for(let g of m)d[g]=h[g];else l.push({p:d,to:h,keys:m})}function f(d){let h=new Map,m=new Map;function x(y,_){let A=_+"-"+y.uid,T=h.get(A)||n.get(A)||y;return h.set(A,T),T}let g=d.drops.map(y=>{let _=y.owner+"-"+y.item.uid+"-"+y.born,A=x(y.item,y.owner),T=r.get(_)||{...y,item:A};return m.set(_,T),T}),p=y=>typeof y!="number"?y:y<0?g[~y]:e[y];i.drops.splice(0,i.drops.length,...g.slice(0,d.live)),i.done=d.done,i.serial=d.serial,i.queues=d.queues,d.shelves.forEach((y,_)=>{let A=e[_];if(A.type==="cash"&&(A.trick=y),!A.s)return;let[T,E]=y;A.s=i.plan.floors[A.floor].slots[T],A.s.rot=t[_],E?A.s.override=E:delete A.s.override});let M=s?d.time-s.time:0;o=M>0&&M<.2&&!d.done?Math.min(.05,M):0,o||(i.time=d.time),l.length=0,d.wander.forEach((y,_)=>{if(!y)return;let A=xl(i,_);y.forEach(([T,E,P,b,S],D)=>{c(A[D],{x:T,z:E,angle:P,speed:b,reach:S},dy,!o||!s.wander[_])})}),s=d,d.players.forEach((y,_)=>{let A=i.players[_],T=!o||A.floor!==y.floor||A.counterIndex!==y.counterIndex||A.finish!==y.finish||Math.hypot(y.x-A.x,y.z-A.z)>1;c(A,y,yA,T);for(let E of _A)A[E]=y[E];A.choice=y.choice??null,A.path=y.path,A.navpath=y.navpath,A.bag=y.bag.map(E=>x(E,_));for(let E of["auto","goal","local","counter","reviewed"])A[E]=p(y[E]);A.adjust=y.adjust?{...y.adjust,o:p(y.adjust.o)}:null,A.audit=y.audit?{...y.audit,till:p(y.audit.till)}:null});for(let{seq:y,type:_,p:A,o:T,item:E}of d.events){if(y<=a)continue;a=y;let P={type:_,p:i.players[A],o:p(T)};E&&(P.item=x(E,A)),vA.set(P,y),i.events.push(P)}n=h,r=m}function u(d){if(!o||d<=0)return;let h=d+1e-8>=o?1:d/o;i.time=h===1?s.time:i.time+(s.time-i.time)*h;for(let{p:m,to:x,keys:g}of l)for(let p of g){if(h===1){m[p]=x[p];continue}p==="angle"?m.angle+=ls(x.angle,m.angle)*h:p==="reach"&&m.reach>.5&&!x.reach?m.reach+=(1-m.reach)*h:m[p]+=(x[p]-m[p])*h}o=h===1?0:o-d}return{receive:f,frame:u}}function py(i,e,t){let n=i.querySelector(".view"),r=matchMedia("(any-pointer: coarse), (max-width: 820px)"),s=new AbortController,o=(T,E,P)=>T.addEventListener(E,P,{signal:s.signal}),a=document.createElement("div");a.className="touch-pad",a.innerHTML=Lt(e)?"":`
  <button type="button" class="touch-stick" aria-label="\u62D6\u52A8\u6447\u6746\u79FB\u52A8">
    ${["Up","Right","Down","Left"].map(T=>ee("Chevron"+T,18)).join("")}
    <span>${ee("Move",24)}</span>
  </button>
  <button type="button" class="touch-dash" aria-label="\u6309\u4F4F\u52A0\u901F" aria-pressed="false">${ee("Gauge",26)}\u52A0\u901F</button>
  ${Qe(e)?"":'<button type="button" class="touch-undo" aria-label="\u9000\u56DE\u6700\u540E\u4E00\u4EF6\u5546\u54C1">'+ee("Undo2",17)+"\u9000\u8D27</button>"}`,n.append(a);let l=a.querySelector(".touch-stick"),c=l?.querySelector("span"),f=a.querySelector(".touch-dash"),u=a.querySelector(".touch-undo"),d=0,h=0,m=!1,x,g=[],p=()=>!r.matches||e.finish||e.choice!=null||e.audit||e.adjust||i.querySelector("#overlay")?.firstElementChild;function M(T,E,P,b){let S=null,D=()=>{if(S==null)return;let B=S;S=null,T.hasPointerCapture(B)&&T.releasePointerCapture(B),T.classList.remove("held"),b()};g.push(D),o(T,"pointerdown",B=>{B.button!==0||S!=null||p()||(B.preventDefault(),S=B.pointerId,T.setPointerCapture(S),T.classList.add("held"),E(B))}),P&&o(T,"pointermove",B=>{S===B.pointerId&&P(B)});for(let B of["pointerup","pointercancel","lostpointercapture"])o(T,B,V=>{S===V.pointerId&&D()})}let y=T=>{let E=T.clientX-x.x,P=T.clientY-x.y,b=Math.hypot(E,P),S=x.radius,D=Math.max(S,b);d=b<S*.22?0:E/D,h=b<S*.22?0:P/D,c.style.transform="translate("+d*S+"px,"+h*S+"px)"};if(l){M(l,E=>{let P=l.getBoundingClientRect();x={x:P.left+P.width/2,y:P.top+P.height/2,radius:P.width*.31},y(E)},y,()=>{d=h=0,c.style.transform=""});let T=E=>{m=E,f.setAttribute("aria-pressed",String(E))};M(f,()=>T(!0),null,()=>T(!1))}u&&o(u,"click",()=>{p()||t("undo")}),o(a,"contextmenu",T=>T.preventDefault());function _(){for(let T of g)T()}function A(){_(),i.classList.toggle("touch-active",r.matches)}return o(r,"change",A),o(window,"resize",_),o(window,"blur",_),o(window,"pagehide",_),o(document,"visibilitychange",_),A(),{input(){return(d||h||m)&&p()&&_(),{x:d,z:h,dash:m}},clear:_,dispose(){_(),s.abort(),i.classList.remove("touch-active"),a.remove()}}}var Tf=[["KeyW","KeyS","KeyA","KeyD","KeyE","ShiftLeft","KeyQ","KeyR"],["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Enter","ShiftRight","Slash","Backspace"],["KeyI","KeyK","KeyJ","KeyL","KeyU","KeyO","KeyP","KeyY"],["KeyT","KeyG","KeyF","KeyH","KeyV","KeyB","KeyN","KeyM"]],El=new Set;function MA(i,e,t){let n=i.getContext("2d"),r=i.width,s=r/24;n.clearRect(0,0,r,r),n.save(),n.translate(r/2,r/2),n.scale(s,s);for(let o of e.levels[t.floor])n.fillStyle=o.s?Ro[ke[o.s.id].cat]:o.type==="lift"?"#a473d4":"#006f60",n.beginPath(),n.roundRect(o.x-o.w,o.z-o.h,o.w*2,o.h*2,.32),n.fill(),o===t.local&&t.nav&&(n.strokeStyle="#333b2c",n.lineWidth=.26,n.stroke());if(t.nav&&t.navpath.length){n.beginPath(),n.moveTo(t.x,t.z);for(let o of t.navpath)n.lineTo(o.x,o.z);n.strokeStyle=_n[t.n],n.lineWidth=.36,n.stroke()}for(let o of e.players.filter(a=>a.floor===t.floor))n.fillStyle=_n[o.n],n.beginPath(),n.arc(o.x,o.z,t===o?1:.72,0,Math.PI*2),n.fill(),n.strokeStyle="white",n.lineWidth=.31,n.stroke();n.restore()}var jt=(i,e,t,n="",r="")=>Ge("g:"+i.n+":"+e,t,n,r);function SA(i,e){return'<div class="desklist">'+Fi(i).map((t,n)=>{let r=cf(i,t),s=r.count?r.count+" \u4EBA \xB7 "+r.seconds+"s":"\u7A7A\u95F2",o=Lt(e)&&t.trick?" \xB7 "+(t.trick.type==="double"?"\u53CC\u626B":"\u52A0\u4EF7"):"";return jt(e,"desk:"+n,ee("Receipt",14)+Jf(t)+" "+s+o,Lt(e)&&n===e.counterIndex?"active":"")}).join("")+"</div>"}function bA(i,e){let t=$l(i,e),n=t?"\u51B7\u5374 "+t+" \u79D2":"\u53EF\u4EE5\u64CD\u4F5C";return`<div class="ticket"><div class="ticketTitle">${ee(Lt(e)?"Receipt":"Store",18)} ${zn[e.job]} \xB7 ${n}</div>
 <div class="jobtext">${Lt(e)?"\u5207\u6362\u673A\u53F0\uFF0C\u5728\u987E\u5BA2\u7ED3\u8D26\u524D\u52A8\u624B\u811A\u3002":"\u9760\u8FD1\u8D27\u67B6\u66F4\u6539\u552E\u4EF7\uFF0C\u6216\u4EA4\u6362\u8D27\u67B6\u5546\u54C1\u3002"}<br>\u5DF2\u64CD\u4F5C ${e.actions} \u6B21</div></div>`}function wA(i,e){let t=er[e.lan?0:e.n],n=e.until>i.time?'<div class="feedback">'+Kt(e.msg)+"</div>":"";if(Lt(e))return`<div class="callout job-calls">${n}<div class="flex">${jt(e,"use","<kbd>"+t[1]+"</kbd> \u91CD\u590D\u626B\u7801","take")}${jt(e,"undo","<kbd>"+t[4]+"</kbd> \u52A0\u4EF7 \xA53","take")}</div>${jt(e,"desk:"+(1-e.counterIndex),ee("ArrowDownUp",16)+" \u6362\u53F0 \xB7 \u5F53\u524D "+(e.counterIndex+1)+" \u53F7\u53F0","way")}</div>`;let r=e.adjust;if(r){let a=$o(i,e),l=ke[r.o.s.id].name,c=r.menu?a[r.other]?"ABC"[Math.floor(a[r.other].i/4)]+(a[r.other].i%4+1)+" "+ke[a[r.other].s.id].name:"\u65E0\u8D27\u67B6":"\xA5 "+pt(r.value);return`<div class="elevator repricer interact"><b>${ee("Tags",20)}${l}</b>${jt(e,"nav","<kbd>"+t[3]+"</kbd> "+(r.menu?"\u4EA4\u6362\u8D27\u67B6":"\u4E34\u65F6\u6539\u4EF7 \xB7 12 \u79D2")+" \u21C4","sub")}
  <div class="flex bet">${jt(e,"prev",ee("ChevronLeft",17))}<b>${c}</b>${jt(e,"next",ee("ChevronRight",17))}</div>
  <div class="flex bet">${jt(e,"close","\u53D6\u6D88")}${jt(e,"use","<kbd>"+t[1]+"</kbd> \u786E\u8BA4","active")}</div>${n}</div>`}let s=hf(i,e),o=s?.s?"\u8C03\u6574 "+ke[s.s.id].name:s?.type==="lift"?"\u4E58\u7535\u68AF":"\u9760\u8FD1\u8D27\u67B6\u64CD\u4F5C";return`<div class="callout">${n}${jt(e,"use","<kbd>"+t[1]+"</kbd> "+o,"take")}</div>`}function TA(i,e){let t=e.audit;return`<div class="elevator audit interact"><b>${ee("Receipt",21)} \u6536\u94F6\u5C0F\u7968\u6709\u8BEF</b><div>\u8D2D\u7269\u8F66 \xA5${pt(cs(e))} \xB7 \u6536\u94F6 \xA5${pt(cs(e)+t.extra)}</div>
 <div class="billRows">${e.bag.map((n,r)=>jt(e,"verify:"+r,Mt(n.id)+ke[n.id].name+" <strong>\xA5"+pt(n.paid)+"</strong> \u2192 \xA5"+pt(Math.round((n.paid+(t.k===r?t.extra:0))*100)/100),t.cursor===r?"active":"")).join("")}</div>
 <small>${t.delay>i.time?"\u8FD9\u884C\u6CA1\u95EE\u9898\uFF0C\u8BF7\u518D\u6838\u5BF9":"\u70B9\u9009\u9519\u884C\u7EA0\u6B63 <kbd>"+er[e.lan?0:e.n][1]+"</kbd>"}</small></div>`}function AA(i,e,t){let n=i.m,r=!t.error,s=n.mode==="open"?`<div class="kinds">\u4E0D\u540C\u5546\u54C1 <b>${t.types} / ${n.kinds} \u79CD</b></div>`:n.list.map(({id:o,qty:a,max:l})=>{let c=as(e,o),f=c===a;return jt(e,"pin:"+o,`${Mt(o)}${ke[o].name}${n.mode==="limit"?"<small>\u2264\xA5"+pt(l)+"</small>":""}<b>${f?ee("Check",17):c+"/"+a}</b>`,"need "+(f?"got":c>a?"wrong":""))}).join("");return`<div class="ticket"><div class="ticketTitle">${ee("ClipboardList",19)} ${br[n.mode]}</div>
 <div class="slip">${s}</div>${jt(e,"cash",ee("Flag",15)+(e.finish?"\u5DF2\u5B8C\u6210\u7ED3\u8D26":r?"\u9001\u5230 1F \u6536\u94F6\u53F0":"1F \u6536\u94F6\u53F0\u7ED3\u8D26"),"lastStep "+(r?"ready":""))}</div>`}function EA(i,e,t){let n=i.m,r=Xt[e.cart],s=e.bag.map((o,a)=>jt(e,"undo:"+a,Mt(o.id)+"<span>"+pt(o.paid)+"</span>","tiny",ke[o.id].name+" \xA5"+pt(o.paid)+" \xB7 \u70B9\u51FB\u9000\u8D27")).join("");return`<div class="basket"><div class="flex bet"><span>${ee("ShoppingCart",19)} ${e.bag.length}/${r.cap}</span><b class="${t.over?"wrong":""}">\xA5${pt(t.total)}</b></div>
 ${n.mode!=="list"?"<small>\u9884\u7B97 \xA5"+pt(n.budget)+"</small>":""}
 ${s?'<div class="contents">'+s+"</div>":""}
 ${t.over||t.extra||t.costly?'<small class="wrong">'+t.error+"</small>":""}</div>`}function my(i){return i?i.type==="drop"?"\u6361\u56DE"+ke[i.item.id].name:i.type==="cash"?"\u6536\u94F6\u53F0\u7ED3\u8D26":i.type==="lift"?"\u4E58\u7535\u68AF":ke[i.s.id].name:""}function CA(i,e,t){if(e.finish)return'<div class="delivered">'+ee("CheckCheck",26)+" \u5DF2\u7ED3\u8D26 \xB7 "+pl(e.finish)+"</div>";let n=hf(i,e),r=e.goal,s="";if(e.nav){let d=r?(r.floor!==e.floor?"\u53BB "+(r.floor+1)+"F \xB7 ":"\u524D\u5F80 ")+my(r):"\u7279\u5356\u5DF2\u7ED3\u675F\uFF0C\u68C0\u67E5\u9884\u7B97\u6216\u91CD\u5F00";s=jt(e,e.auto?"stop":"move",ee(e.auto?"X":"Navigation",16)+(e.auto?"\u505C\u6B62\u79FB\u52A8":d),"way")}if(e.audit)return TA(i,e);if(Qe(e)&&e.choice==null)return wA(i,e);if(e.choice!=null)return`<div class="elevator interact"><b>${ee("ArrowDownUp",20)}\u9009\u62E9\u697C\u5C42</b>${i.plan.floors.map((d,h)=>h===e.floor?"":jt(e,"floor:"+h,h+1+"F \xB7 "+Kt(d.name),e.choice===h?"active":"")).join("")}${jt(e,"close","\u53D6\u6D88","")}<small>\u65B9\u5411\u952E\u9009\u62E9 \xB7 ${er[e.lan?0:e.n][1]} \u786E\u8BA4</small></div>`;let o=n?.s?.override?.until>i.time,a=n?.s&&!o&&Po(n.s,i.time),l=n?.s&&i.m.mode==="limit"&&i.m.list.some(d=>d.id===n.s.id&&d.max<Nn(n.s,i.time)),c=(n?.type==="cash"&&!t.error?"\u786E\u8BA4\u7ED3\u8D26":my(n))+(n?.s?"  \xA5"+pt(Nn(n.s,i.time)):""),f=n?jt(e,"use","<kbd>"+er[e.lan?0:e.n][1]+"</kbd> "+c+(l?" \xB7 \u8D85\u9650":""),"take "+(n.type==="cash"&&!t.error?"pay":"")):"";n?.type==="cash"&&!t.error&&(s="");let u=e.until>i.time?e.msg:n?.type==="cash"&&!t.error?"\u5DF2\u5230\u6536\u94F6\u53F0":t.error?"":"\u5DF2\u4E70\u9F50\uFF0C\u8BF7\u9001\u81F3\u4E00\u697C\u6536\u94F6\u53F0";return`<div class="callout">${u?'<div class="feedback">'+Kt(u)+"</div>":""}${a?'<div class="badge">'+ee("Timer",16)+"\u9650\u65F6\u7279\u5356 \xB7 "+pl(a)+" \u540E\u6062\u590D \xA5"+pt(n.s.price)+"</div>":""}${o?'<div class="badge">\u4E34\u65F6\u6539\u4EF7 \xB7 '+Math.ceil(n.s.override.until-i.time)+" \u79D2\u540E\u6062\u590D</div>":""}${f}${s}</div>`}function RA(i,e){return`<div class="topChip"><b style="background:${_n[e.n]}">P${e.n+1}</b><span>${e.floor+1}F \xB7 ${Kt(i.plan.floors[e.floor].name)}</span><i></i>${ee("Clock3",17)} ${pl(i.time)}</div>`}function PA(i,e,t){let n=ml(i.m,e),r=(s,o)=>{let a=t.querySelector("."+s);a._text!==o&&(a._text=o,a.innerHTML=o)};r("hTop",RA(i,e)),r("hOrder",Qe(e)?bA(i,e):AA(i,e,n)),r("hBag",(Qe(e)?"":EA(i,e,n))+(e.floor===0&&(Lt(e)||i.queues&&!ar(e)&&e.z>3.95)?SA(i,e):"")),r("hPrompt",CA(i,e,n)),r("hNav",Qe(e)?"":jt(e,"nav",ee(e.nav?"Navigation":"Footprints",17)+(e.nav?"\u5BFC\u822A":"\u81EA\u7531")+" <kbd>"+er[e.lan?0:e.n][3]+"</kbd>",e.nav?"on":"")),MA(t.querySelector("canvas"),i,e)}function IA(i,e){let t=i.players.filter(n=>!Qe(n)).sort((n,r)=>n.finish-r.finish||cs(n)-cs(r));return ms("\u7ED3\u8D26\u6210\u529F","Award",`
 <div class="finishTitle">\u5168\u90E8\u91C7\u8D2D\u4EFB\u52A1\u5DF2\u9001\u8FBE\u6536\u94F6\u53F0</div>
 ${t.map((n,r)=>`<div class="result">
 <b>#${r+1}</b>${Mt(n.id)}<div>P${n.n+1} \xB7 ${Kt(n.name||Ri[n.id])}<small>${Xt[n.cart].name} \xB7 \u6389\u843D ${n.spills} \u6B21</small></div>
 <div>${pl(n.finish)}<small>\u7ED3\u8D26\u7528\u65F6</small></div>
 <div>\xA5${pt(cs(n))}<small>${n.bag.length} \u4EF6\u5546\u54C1</small></div></div>
 <div class="purchases">${n.bag.map(s=>ke[s.id].name+" \xA5"+pt(s.paid)).join("\u3000")}</div>`).join("")}
 ${i.players.filter(Qe).map(n=>'<div class="tip">P'+(n.n+1)+" \xB7 "+(n.name?Kt(n.name)+" \xB7 ":"")+zn[n.job]+"\u3000\u64CD\u4F5C "+n.actions+" \u6B21</div>").join("")}`,e?e.host?Ge("net:back",ee("UsersRound")+"\u8FD4\u56DE\u623F\u95F4","mainBtn"):"\u7B49\u5F85\u623F\u4E3B\u8FD4\u56DE\u623F\u95F4":Ge("end",ee("House",18)+"\u8FD4\u56DE\u9996\u9875","link")+Ge("replay",ee("RefreshCw",18)+"\u518D\u73A9\u4E00\u6B21","mainBtn"),e?e.host?"net:back":"net:wait":"end","scores")}function LA(i,e){return Lt(i)?e[0]+" \u6362\u53F0\u3000"+e[1]+" \u91CD\u590D\u626B\u7801\u3000"+e[4]+" \u52A0\u4EF7":e[0]+" \u79FB\u52A8 / \u8C03\u6574\u3000"+e[1]+" \u4EA4\u4E92\u3000"+e[3]+" \u5207\u6362\u3000"+e[4]+" \u53D6\u6D88"}function Nm(i,e,t,n,r,s=null){let o=N_(e,t.slice(0,n)),a=s?.index,l=s?[o.players[a]]:o.players,c=s?hy(o):null;if(s){c.receive(s.data);for(let N of o.players)N.lan=!0}let f=Q_(o,a),u=[];i.innerHTML='<div id="hud" class="'+(s?"single lan"+(s.watch?" spectating":""):n>1?"split":"single")+'"></div>';let d=i.querySelector("#hud");for(let N of l){let I=document.createElement("div"),H=er[N.lan?0:N.n];I.className="view",I.innerHTML=`<div class="hTop"></div><div class="hOrder"></div><div class="hBag"></div><div class="hPrompt"></div><div class="hNav"></div><div class="mini"><canvas width="208" height="208"></canvas></div>
  <div class="keyhelp"><kbd>${H[0]}</kbd> \u79FB\u52A8\u3000<kbd>${H[2]}</kbd> \u52A0\u901F\u3000<kbd>${H[1]}</kbd> \u4EA4\u4E92\u3000<kbd>${H[4]}</kbd> \u9000\u8D27</div>`,Qe(N)&&(I.querySelector(".keyhelp").innerHTML=LA(N,H)),I.style.setProperty("--ink",_n[N.n]),u.push(I),d.append(I)}d.insertAdjacentHTML("beforeend",Ii("pause","Pause",s?"\u8054\u673A\u83DC\u5355 \xB7 Esc":"\u6682\u505C \xB7 Esc")+'<div id="overlay"></div>');let h=[];if(s)for(let N of o.players){if(N.n===a&&!s.watch)continue;let I=document.createElement("span");I.className="teamName",I.style.setProperty("--slot",_n[N.n]),I.innerHTML="<b>P"+(N.n+1)+"</b>"+ee(Qe(N)?Lt(N)?"Receipt":"Tags":"ShoppingCart",13)+"<span>"+Kt(N.name)+"</span>",u[0].prepend(I),h.push({node:I,p:N})}function m(){let N=[];for(let{node:I,p:H}of h){let k=H!==l[0]&&H.floor===l[0].floor&&f.marker(H.n);if(I.hidden=!k,!k)continue;let[K,Z]=k;K=Math.max(65,Math.min(innerWidth-65,K));for(let ce=0;ce<3&&N.some(([Ee,Ce])=>Math.abs(K-Ee)<88&&Math.abs(Z-Ce)<25);ce++)Z-=25;N.push([K,Z]),I.style.transform="translate("+Math.round(K)+"px,"+Math.round(Z)+"px) translate(-50%,-100%)"}}let x=d.querySelector("#overlay"),g=0,p="play",M=-1,y=0,_="",A=[];function T(N,I,H){if(!s)return fy(o,N,I,H);!s.watch&&p==="play"&&I!=="dash"&&s.command(I,H)}let E=s&&!s.watch?py(d,l[0],(N,I)=>T(l[0],N,I)):null;function P(N){if(!s?.watch)return;let I=l[0]=o.players[N];f.follow(N),M=-1,u[0].style.setProperty("--ink",_n[N]),d.querySelector(".watchPlayer")?.remove(),d.insertAdjacentHTML("beforeend",Ge("net:next",ee("UsersRound",17)+" \u89C2\u6218 P"+(N+1)+" \xB7 "+Kt(I.name)+(n>1?"\u3000\u6362\u89C6\u89D2 "+ee("ChevronRight",17):""),"watchPlayer"))}s?.watch&&P(a);let b=()=>{El.clear(),E?.clear(),s&&!s.watch&&s.input({x:0,z:0,dash:!1})},S=(N,I,H)=>{if(N==="sound")return ql(),p="play",S("pause");if(N==="pause"){if(o.done)return;p==="play"?(p="pause",b(),s||Rs(!0),x.innerHTML=ms(s?"\u8054\u673A\u83DC\u5355":"\u91C7\u8D2D\u6682\u505C","Pause",`
      <div class="pausebody"><p>${s?"\u623F\u95F4 "+s.code+" \xB7 \u6253\u5F00\u83DC\u5355\u671F\u95F4\uFF0C\u5168\u623F\u7EE7\u7EED\u8BA1\u65F6\u3002":"\u4E70\u9F50\u540E\uFF0C\u628A\u8F66\u9001\u5230\u4E00\u697C\u5357\u4FA7\u6536\u94F6\u53F0\uFF0C\u6309\u4EA4\u4E92\u952E\u7ED3\u8D26\u3002"}</p>
      ${Ge("resume",ee("Play")+"\u7EE7\u7EED\u91C7\u8D2D","mainBtn")}
      ${Ge("instructions",ee("CircleHelp")+"\u64CD\u4F5C\u8BF4\u660E","sub")}
      ${Ge("sound",ee(Cs()?"VolumeX":"Volume2")+(Cs()?"\u5F00\u542F\u58F0\u97F3":"\u5173\u95ED\u58F0\u97F3"),"sub")}
      ${s?s.host?Ge("net:back",ee("UsersRound")+"\u7ED3\u675F\u672C\u5C40\u5E76\u8FD4\u56DE\u623F\u95F4","sub"):"<small>\u7531\u623F\u4E3B\u7EDF\u4E00\u8FD4\u56DE\u5927\u5385</small>":Ge("replay",ee("RefreshCw")+"\u91CD\u65B0\u5F00\u59CB","sub")+Ge("end",ee("House")+"\u8FD4\u56DE\u9996\u9875","link")}</div>`,"","resume","pausePanel")):p==="help"?(p="play",S("pause")):S("resume")}else if(N==="resume")p="play",Rs(!1),x.innerHTML="";else if(!s&&(N==="replay"||N==="end"))b(),r(N==="replay");else if(N==="instructions")p="help",x.innerHTML=H;else if(N==="g"&&p==="play"){let[k,K]=H.split(":");T(s?l[0]:o.players[+I],k,K),M=-1}};function D(N,I){if(N.metaKey||N.ctrlKey||N.altKey)return;if(N.code==="Escape"&&I&&!N.repeat){S("pause");return}if(p!=="play"||o.done)return;let H=N.code;for(let k of l){let Z=Tf[s?0:k.n].indexOf(H);l.length===1&&Z<0&&(Z=Tf[1].indexOf(H)),!(Z<0)&&(N.preventDefault(),I?(El.add(H),N.repeat||T(k,["prev","next","prev","next","use","dash","nav","undo"][Z])):El.delete(H))}}function B(N,I){if(p!=="play"||o.done)return;let H=f.pick(N,I);if(!H?.target||s?.watch)return;if(!s)return us(o,H.p,H.target);let{p:k,target:K}=H,Z=k.floor;s.point(K.type==="drop"?{floor:Z,uid:K.item.uid}:K.type?{floor:Z,index:o.levels[Z].indexOf(K)}:{floor:Z,x:K.x,z:K.z})}function V(){let N=[];try{N=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{}return l.map(I=>{let H=s?0:I.n,k=Xe=>El.has(Tf[H][Xe])||l.length===1&&El.has(Tf[1][Xe]),K=Number(k(3))-Number(k(2)),Z=Number(k(1))-Number(k(0)),ce=k(5),Ee=N[H];if(Ee){let Xe=Ee.buttons.map($=>$.pressed),je=A[H]||[];if(Xe[9]&&!je[9]&&S("pause"),p==="play"){Math.abs(Ee.axes[0])>.23&&(K=Ee.axes[0]),Math.abs(Ee.axes[1])>.23&&(Z=Ee.axes[1]),ce||=Xe[7];for(let[$,Q]of[[0,"use"],[1,"undo"],[2,"nav"],[12,"prev"],[13,"next"]])Xe[$]&&!je[$]&&T(I,Q)}A[H]=Xe}let Ce=E?.input();return Ce&&((Ce.x||Ce.z)&&(K=Ce.x,Z=Ce.z),ce||=Ce.dash),{x:K,z:Z,dash:!!ce}})}function X(N){let I=V(),H=innerWidth+"x"+innerHeight,k=H!==_;if(k&&(_=H,u.forEach((K,Z)=>{let ce=Lm(l.length,Z);Object.assign(K.style,{left:ce.x+"px",top:ce.y+"px",width:ce.w+"px",height:ce.h+"px"})})),s)!s.watch&&p==="play"&&!o.done&&s.input(I[0]),c.frame(N);else{if(p!=="play"&&!k)return;if(p==="play"&&!o.done)for(y+=N;y>=1/90;)B_(o,I,1/90),y-=1/90}zg(o,N),f.draw(N),s&&m(),(o.time-M>.066||k||o.done)&&(M=o.time,u.forEach((K,Z)=>PA(o,l[Z],K))),o.done&&(g+=N),o.done&&g>1.75&&p!=="end"&&(b(),p="end",Rs(!1),x.innerHTML=IA(o,s))}return{frame:X,key:D,click:B,action:S,follow:P,receive(N){c?.receive(N)},blur(){b(),!s&&p==="play"&&!o.done&&S("pause")},dispose(){b(),E?.dispose(),f.dispose()}}}var Ht=null,tn=uf(),Cr=ty(),tr=1,gs=0,on,An="home",Rr=!1,_t,Cl,gy,Li=0,Zn=0,hn=document.getElementById("ui"),_y=document.querySelector("canvas"),yy="marketDash-v1";try{let i=JSON.parse(localStorage.getItem(yy));i&&({plan:tn,players:Cr,n:tr}=i)}catch{}function Af(){try{localStorage.setItem(yy,JSON.stringify({plan:tn,players:Cr,n:tr}))}catch{_s("\u65E0\u6CD5\u4FDD\u5B58\u5230\u6D4F\u89C8\u5668\uFF0C\u672C\u6B21\u4FEE\u6539\u6682\u65F6\u6709\u6548")}}var Ef;function _s(i){Ef?.remove();let e=Ef=document.createElement("div");e.className="toast",e.textContent=i,document.body.append(e),setTimeout(()=>e.remove(),2700)}function zt(i=An){let e=i===An&&hn.querySelector(".body")?.scrollTop||0;An=i,i==="home"&&(on||(on=Sf(tn.theme),Pl=0),hn.innerHTML=ny(tn,Rr)),i==="lan"&&nr.render(),i==="setup"&&(hn.innerHTML=iy(tn,Cr,tr,gs)),i==="layout"&&(hn.innerHTML=ry(_t,Li,Zn)),i==="mission"&&(hn.innerHTML=sy(_t)),i==="help"&&(hn.innerHTML=Dm("backHelp")),e&&(hn.querySelector(".body").scrollTop=e)}function Fm(){Ht&&(Ht.dispose(),Ht=null,Xl())}var nr=uy(hn,{plan:()=>tn,notice:_s,follow:i=>Ht?.follow(i),receive:i=>Ht?.receive(i),blur:()=>Ht?.blur(),lobby(i,e){Fm(),e&&(tn=i,Af()),Es(i.theme),_t||zt("lan")},start(i,e,t){Fm(),Ef?.remove(),_t=null,An="play",on&&(No(on.scene),on=null),Es(i.theme),jf(),Ht=Nm(hn,i,e,e.length,null,t)},exit(i){Fm(),Ef?.remove(),_t=null,Es(tn.theme),zt(i?"home":"lan")}});function vy(){let i=Ps(Cr.slice(0,tr))||Tr(tn);if(i)return _s(i);let e=Cr.slice(0,tr).findIndex(t=>!Qe(t)&&Xt[t.cart].cap<Pi(tn.mission));if(e>=0)return gs=e,zt("setup"),_s("\u8BF7\u66F4\u6362\u66F4\u5927\u5BB9\u91CF\u7684\u63A8\u8F66");An="play",on&&(No(on.scene),on=null),jf(),Ht=Nm(hn,tn,Cr,tr,t=>{Ht.dispose(),Ht=null,Xl(),t?vy():(on=Sf(tn.theme),zt("home"),Pl=0)})}window.addEventListener("keydown",i=>{if(Ht)return Ht.key(i,!0);if(An==="lan"&&i.code==="Enter"&&hn.querySelector("#joinName"))return nr.event("join");i.code==="Escape"&&(Rr?(Rr=!1,zt()):An==="help"?Rl("backHelp"):_t?Rl("cancel"):An==="setup"&&Rl("home"))});window.addEventListener("keyup",i=>Ht?.key(i,!1));window.addEventListener("blur",()=>Ht?.blur());document.addEventListener("visibilitychange",()=>{document.hidden&&nr.linked&&Ht?.blur()});_y.addEventListener("pointerdown",i=>{i.button===0&&Ht?.click(i.clientX,i.clientY)});function Rl(i){if(i.startsWith("net:"))return nr.event(...i.split(":").slice(1));if(Ht){let[l,c,...f]=i.split(":");return Ht.action(l,c,l==="instructions"?Dm("pause"):f.join(":"))}let[e,t]=i.split(":"),n=Number(t),r=_t?.mission,s=_t?.floors[Li],o=s?.slots[Zn],a=Cr[gs];switch(e!=="season"&&(Rr=!1),e){case"home":return zt("home");case"lan":return on&&(No(on.scene),on=null),An="lan",nr.open();case"setup":return gs=0,zt("setup");case"full":document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();return;case"season":Rr=!Rr;break;case"sound":ql();break;case"theme":tn.theme=t,Es(t),No(on.scene),on=Sf(t);break;case"help":return gy=An,zt("help");case"backHelp":return zt(gy);case"layout":case"mission":return _t=structuredClone(tn),Li=Zn=0,Cl=An,zt(e);case"cancel":return _t=null,zt(Cl);case"job":a.job=t;break;case"count":tr=n,tr===1&&(Cr[0].job="shopper"),gs=Math.min(tr-1,gs);break;case"player":gs=n;break;case"person":a.id=t;break;case"cart":a.cart=t;break;case"nav":a.nav=t==="guide";break;case"floor":Li=n,Zn=0;break;case"slot":Zn=n;break;case"stock":o?.id!==t&&(s.slots[Zn]=Ci(t,void 0,0,60,o?.rot));break;case"rotate":o.rot=!o.rot;break;case"clearSlot":s.slots[Zn]=null;break;case"addFloor":Li=_t.floors.length,Zn=0,_t.floors.push({name:"\u65B0\u697C\u5C42",slots:Array(12).fill(null)});break;case"delFloor":confirm("\u5220\u9664\u672C\u5C42\u53CA\u6240\u6709\u8D27\u67B6\uFF1F")&&(_t.floors.splice(Li,1),Li=Zn=0);break;case"resetLayout":confirm("\u7528\u9ED8\u8BA4\u4E24\u5C42\u8D85\u5E02\u66FF\u6362\u5F53\u524D\u5E03\u5C40\uFF1F\u4FDD\u5B58\u540E\u751F\u6548\u3002")&&(_t.floors=uf().floors,Li=Zn=0);break;case"mode":r.mode=t;break;case"less":r.list[n].qty=Math.max(r.list[n].qty-1,1);break;case"more":r.list[n].qty=Math.min(r.list[n].qty+1,14);break;case"del":r.list.splice(n,1);break;case"resetTask":_t.mission=uf().mission;break;case"saveLayout":case"saveTask":{let l=Tr(_t);return l&&(e==="saveTask"||l.includes("\u7279\u5356\u4EF7"))?_s(l):Cl==="lan"?(nr.publish(_t),_t=null,_s(l?"\u5DF2\u63D0\u4EA4\u5E03\u5C40\uFF0C"+l:e==="saveTask"?"\u91C7\u8D2D\u4EFB\u52A1\u5DF2\u4E0B\u8FBE":"\u8D85\u5E02\u89C4\u5212\u5DF2\u63D0\u4EA4"),zt(Cl)):(tn=_t,_t=null,Af(),_s(l?"\u5DF2\u4FDD\u5B58\u5E03\u5C40\uFF0C"+l:e==="saveTask"?"\u91C7\u8D2D\u4EFB\u52A1\u5DF2\u4E0B\u8FBE":"\u8D85\u5E02\u89C4\u5212\u5DF2\u4FDD\u5B58"),zt(Cl))}case"play":return vy()}_t||Af(),zt()}var xs;hn.addEventListener("dragstart",i=>{xs=i.target.closest("[data-slot]")?.dataset.slot,xs!=null&&i.dataTransfer.setData("text/plain",xs)});hn.addEventListener("dragover",i=>{i.target.closest("[data-slot]")&&i.preventDefault()});hn.addEventListener("drop",i=>{i.preventDefault();let e=i.target.closest("[data-slot]")?.dataset.slot;if(xs==null||e==null||An!=="layout")return;let t=_t.floors[Li].slots;[t[e],t[xs]]=[t[xs],t[e]],Zn=Number(e),xs=null,zt()});hn.addEventListener("change",i=>{let e=i.target;if(e.matches("[data-queue]")){tn.queues=e.checked,Af();return}if(!e.dataset.change||!_t)return;let[t,n]=e.dataset.change.split(":"),r=_t.mission,s=_t.floors[Li],o=s.slots[Zn],a=e.value,l=Sr($t(Number(a),Number(e.min),Number(e.max)));switch(t){case"floorName":s.name=a.trim()||"\u65B0\u697C\u5C42";break;case"price":case"sale":o[t]=l;break;case"seconds":o.seconds=Math.round(l);break;case"offer":o.sale=e.checked?Sr(o.price*.7):0;break;case"budget":r.budget=l;break;case"kinds":r.kinds=Math.round(l);break;case"max":r.list[n].max=l;break;case"append":ke[a]&&r.list.push({id:a,qty:1,max:ke[a].price});break}e.matches("[type=number], [type=text]")?(e.type==="number"&&(e.value=l),setTimeout(()=>{_t&&e.isConnected&&zt()},160)):zt()});document.addEventListener("pointerdown",()=>Wl(nr.theme||tn.theme),{capture:!0});document.addEventListener("keydown",()=>Wl(nr.theme||tn.theme),{capture:!0});hn.addEventListener("click",i=>{let e=i.target.closest("[data-act]");e?Rl(e.dataset.act):Rr&&(Rr=!1,zt())});document.addEventListener("fullscreenchange",()=>{An==="home"&&zt()});window.addEventListener("resize",()=>{Im(),Pl=0});var xy=0;function My(i){let e=Math.max(.001,Math.min(.066,(i-xy)/1e3));xy=i,Ht?Ht.frame(e):on&&(An==="home"||!Pl)&&on.draw(e,i/1e3),Pl=i,requestAnimationFrame(My)}var Pl=0;try{await K_(_y),Z_(),Im(),nr.direct?Rl("lan"):(zt("home"),on.draw(0,0)),document.querySelector("#load").remove(),requestAnimationFrame(My)}catch(i){console.error(i),document.querySelector("#load span").textContent="\u8F7D\u5165\u5931\u8D25\uFF0C\u8BF7\u7528\u652F\u6301 WebGL 2 \u7684\u6D4F\u89C8\u5668\u6253\u5F00\u3002"+i.message}
