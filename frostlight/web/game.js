window.PARK_DATA={"online":true,"pose":"./public/pose/live.js","palace":"./public/models/palace.glb","mascot":"./public/models/mascot.glb","park":"./public/audio/park.mp3","ice":"./public/audio/ice.mp3","step":"./public/audio/step.mp3","win":"./public/audio/win.mp3","impact":"./public/audio/impact.mp3"};
(()=>{/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var dd=0,Nu=1,pd=2;var Uu=1,md=2,zi=3,gi=0,pn=1,ln=2,cs=0,Zs=1,yi=2,Fu=3,Ou=4,gd=5,Es=100,xd=101,_d=102,yd=103,vd=104,bd=200,Md=201,Sd=202,wd=203,dc=204,pc=205,Td=206,Ed=207,Ad=208,Rd=209,Cd=210,Id=211,Pd=212,Ld=213,Dd=214,Dc=0,Nc=1,Uc=2,Ks=3,Fc=4,Oc=5,zc=6,Bc=7,zu=0,Nd=1,Ud=2,ls=0,Fd=1,Od=2,zd=3,kc=4,Bd=5,kd=6,Vd=7,Su="attached",Hd="detached",Bu=300,cr=301,lr=302,Vc=303,Hc=304,ca=306,Li=1e3,Ii=1001,qr=1002,hn=1003,Gc=1004;var ur=1005;var fn=1006,no=1007;var vi=1008;var bi=1009,ku=1010,Vu=1011,io=1012,Wc=1013,Ds=1014,ni=1015,Ns=1016,Xc=1017,qc=1018,so=1020,Hu=35902,Gu=35899,Wu=1021,Xu=1022,Xn=1023,Yr=1026,ro=1027,Yc=1028,Zc=1029,qu=1030,Kc=1031;var jc=1033,la=33776,ua=33777,ha=33778,fa=33779,Jc=35840,$c=35841,Qc=35842,el=35843,tl=36196,nl=37492,il=37496,sl=37808,rl=37809,ol=37810,al=37811,cl=37812,ll=37813,ul=37814,hl=37815,fl=37816,dl=37817,pl=37818,ml=37819,gl=37820,xl=37821,_l=36492,yl=36494,vl=36495,bl=36283,Ml=36284,Sl=36285,wl=36286;var js=2300,Js=2301,fc=2302,wu=2400,Tu=2401,Eu=2402,Gd=2500;var Yu=0,da=1,oo=2,Wd=3200,Xd=3201;var Zu=0,qd=1,us="",Ht="srgb",dn="srgb-linear",Uo="linear",St="srgb";var Ys=7680;var Au=519,Yd=512,Zd=513,Kd=514,Ku=515,jd=516,Jd=517,$d=518,Qd=519,mc=35044,ju=35048;var Ju="300 es",pi=2e3,Fo=2001;var ns=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},_n=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Rf=1234567,Do=Math.PI/180,$s=180/Math.PI;function mi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(_n[i&255]+_n[i>>8&255]+_n[i>>16&255]+_n[i>>24&255]+"-"+_n[e&255]+_n[e>>8&255]+"-"+_n[e>>16&15|64]+_n[e>>24&255]+"-"+_n[t&63|128]+_n[t>>8&255]+"-"+_n[t>>16&255]+_n[t>>24&255]+_n[n&255]+_n[n>>8&255]+_n[n>>16&255]+_n[n>>24&255]).toLowerCase()}function lt(i,e,t){return Math.max(e,Math.min(t,i))}function $u(i,e){return(i%e+e)%e}function d0(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function p0(i,e,t){return i!==e?(t-i)/(e-i):0}function No(i,e,t){return(1-t)*i+t*e}function m0(i,e,t,n){return No(i,e,1-Math.exp(-t*n))}function g0(i,e=1){return e-Math.abs($u(i,e*2)-e)}function x0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function _0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function y0(i,e){return i+Math.floor(Math.random()*(e-i+1))}function v0(i,e){return i+Math.random()*(e-i)}function b0(i){return i*(.5-Math.random())}function M0(i){i!==void 0&&(Rf=i);let e=Rf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function S0(i){return i*Do}function w0(i){return i*$s}function T0(i){return(i&i-1)===0&&i!==0}function E0(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function A0(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function R0(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+n)/2),h=o((e+n)/2),f=r((e-n)/2),u=o((e-n)/2),d=r((n-e)/2),g=o((n-e)/2);switch(s){case"XYX":i.set(a*h,c*f,c*u,a*l);break;case"YZY":i.set(c*u,a*h,c*f,a*l);break;case"ZXZ":i.set(c*f,c*u,a*h,a*l);break;case"XZX":i.set(a*h,c*g,c*d,a*l);break;case"YXY":i.set(c*d,a*h,c*g,a*l);break;case"ZYZ":i.set(c*g,c*d,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function di(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Mt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var pa={DEG2RAD:Do,RAD2DEG:$s,generateUUID:mi,clamp:lt,euclideanModulo:$u,mapLinear:d0,inverseLerp:p0,lerp:No,damp:m0,pingpong:g0,smoothstep:x0,smootherstep:_0,randInt:y0,randFloat:v0,randFloatSpread:b0,seededRandom:M0,degToRad:S0,radToDeg:w0,isPowerOfTwo:T0,ceilPowerOfTwo:E0,floorPowerOfTwo:A0,setQuaternionFromProperEuler:R0,normalize:Mt,denormalize:di},nt=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=lt(this.x,e.x,t.x),this.y=lt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=lt(this.x,e,t),this.y=lt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(lt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(lt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Zt=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],f=n[s+3],u=r[o+0],d=r[o+1],g=r[o+2],m=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=f;return}if(a===1){e[t+0]=u,e[t+1]=d,e[t+2]=g,e[t+3]=m;return}if(f!==m||c!==u||l!==d||h!==g){let x=1-a,p=c*u+l*d+h*g+f*m,_=p>=0?1:-1,v=1-p*p;if(v>Number.EPSILON){let M=Math.sqrt(v),T=Math.atan2(M,p*_);x=Math.sin(x*T)/M,a=Math.sin(a*T)/M}let y=a*_;if(c=c*x+u*y,l=l*x+d*y,h=h*x+g*y,f=f*x+m*y,x===1-a){let M=1/Math.sqrt(c*c+l*l+h*h+f*f);c*=M,l*=M,h*=M,f*=M}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],f=r[o],u=r[o+1],d=r[o+2],g=r[o+3];return e[t]=a*g+h*f+c*d-l*u,e[t+1]=c*g+h*u+l*f-a*d,e[t+2]=l*g+h*d+a*u-c*f,e[t+3]=h*g-a*f-c*u-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),f=a(r/2),u=c(n/2),d=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=u*h*f+l*d*g,this._y=l*d*f-u*h*g,this._z=l*h*g+u*d*f,this._w=l*h*f-u*d*g;break;case"YXZ":this._x=u*h*f+l*d*g,this._y=l*d*f-u*h*g,this._z=l*h*g-u*d*f,this._w=l*h*f+u*d*g;break;case"ZXY":this._x=u*h*f-l*d*g,this._y=l*d*f+u*h*g,this._z=l*h*g+u*d*f,this._w=l*h*f-u*d*g;break;case"ZYX":this._x=u*h*f-l*d*g,this._y=l*d*f+u*h*g,this._z=l*h*g-u*d*f,this._w=l*h*f+u*d*g;break;case"YZX":this._x=u*h*f+l*d*g,this._y=l*d*f+u*h*g,this._z=l*h*g-u*d*f,this._w=l*h*f-u*d*g;break;case"XZY":this._x=u*h*f-l*d*g,this._y=l*d*f-u*h*g,this._z=l*h*g+u*d*f,this._w=l*h*f+u*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],f=t[10],u=n+a+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>f){let d=2*Math.sqrt(1+n-a-f);this._w=(h-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>f){let d=2*Math.sqrt(1+a-n-f);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+f-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(lt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let d=1-t;return this._w=d*o+t*this._w,this._x=d*n+t*this._x,this._y=d*s+t*this._y,this._z=d*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),f=Math.sin((1-t)*h)/l,u=Math.sin(t*h)/l;return this._w=o*f+this._w*u,this._x=n*f+this._x*u,this._y=s*f+this._y*u,this._z=r*f+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Y=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Cf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Cf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),h=2*(a*t-r*s),f=2*(r*n-o*t);return this.x=t+c*l+o*f-a*h,this.y=n+c*h+a*l-r*f,this.z=s+c*f+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=lt(this.x,e.x,t.x),this.y=lt(this.y,e.y,t.y),this.z=lt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=lt(this.x,e,t),this.y=lt(this.y,e,t),this.z=lt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(lt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Kl.copy(this).projectOnVector(e),this.sub(Kl)}reflect(e){return this.sub(Kl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(lt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Kl=new Y,Cf=new Zt,at=class i{constructor(e,t,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],f=n[7],u=n[2],d=n[5],g=n[8],m=s[0],x=s[3],p=s[6],_=s[1],v=s[4],y=s[7],M=s[2],T=s[5],A=s[8];return r[0]=o*m+a*_+c*M,r[3]=o*x+a*v+c*T,r[6]=o*p+a*y+c*A,r[1]=l*m+h*_+f*M,r[4]=l*x+h*v+f*T,r[7]=l*p+h*y+f*A,r[2]=u*m+d*_+g*M,r[5]=u*x+d*v+g*T,r[8]=u*p+d*y+g*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],f=h*o-a*l,u=a*c-h*r,d=l*r-o*c,g=t*f+n*u+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/g;return e[0]=f*m,e[1]=(s*l-h*n)*m,e[2]=(a*n-s*o)*m,e[3]=u*m,e[4]=(h*t-s*c)*m,e[5]=(s*r-a*t)*m,e[6]=d*m,e[7]=(n*c-l*t)*m,e[8]=(o*t-n*r)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(jl.makeScale(e,t)),this}rotate(e){return this.premultiply(jl.makeRotation(-e)),this}translate(e,t){return this.premultiply(jl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},jl=new at;function Qu(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Zr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function ep(){let i=Zr("canvas");return i.style.display="block",i}var If={};function Kr(i){i in If||(If[i]=!0,console.warn(i))}function tp(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Pf=new at().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Lf=new at().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function C0(){let i={enabled:!0,workingColorSpace:dn,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===St&&(s.r=ts(s.r),s.g=ts(s.g),s.b=ts(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===St&&(s.r=Xr(s.r),s.g=Xr(s.g),s.b=Xr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===us?Uo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Kr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Kr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[dn]:{primaries:e,whitePoint:n,transfer:Uo,toXYZ:Pf,fromXYZ:Lf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ht},outputColorSpaceConfig:{drawingBufferColorSpace:Ht}},[Ht]:{primaries:e,whitePoint:n,transfer:St,toXYZ:Pf,fromXYZ:Lf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ht}}}),i}var dt=C0();function ts(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Xr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ar,gc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ar===void 0&&(Ar=Zr("canvas")),Ar.width=e.width,Ar.height=e.height;let s=Ar.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ar}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Zr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ts(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ts(t[n]/255)*255):t[n]=ts(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},I0=0,jr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:I0++}),this.uuid=mi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Jl(s[o].image)):r.push(Jl(s[o]))}else r=Jl(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Jl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?gc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var P0=0,$l=new Y,nn=class i extends ns{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Ii,s=Ii,r=fn,o=vi,a=Xn,c=bi,l=i.DEFAULT_ANISOTROPY,h=us){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:P0++}),this.uuid=mi(),this.name="",this.source=new jr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new nt(0,0),this.repeat=new nt(1,1),this.center=new nt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new at,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize($l).x}get height(){return this.source.getSize($l).y}get depth(){return this.source.getSize($l).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Bu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Li:e.x=e.x-Math.floor(e.x);break;case Ii:e.x=e.x<0?0:1;break;case qr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Li:e.y=e.y-Math.floor(e.y);break;case Ii:e.y=e.y<0?0:1;break;case qr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};nn.DEFAULT_IMAGE=null;nn.DEFAULT_MAPPING=Bu;nn.DEFAULT_ANISOTROPY=1;var _t=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],f=c[8],u=c[1],d=c[5],g=c[9],m=c[2],x=c[6],p=c[10];if(Math.abs(h-u)<.01&&Math.abs(f-m)<.01&&Math.abs(g-x)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+m)<.1&&Math.abs(g+x)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(l+1)/2,y=(d+1)/2,M=(p+1)/2,T=(h+u)/4,A=(f+m)/4,R=(g+x)/4;return v>y&&v>M?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=T/n,r=A/n):y>M?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=T/s,r=R/s):M<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(M),n=A/r,s=R/r),this.set(n,s,r,t),this}let _=Math.sqrt((x-g)*(x-g)+(f-m)*(f-m)+(u-h)*(u-h));return Math.abs(_)<.001&&(_=1),this.x=(x-g)/_,this.y=(f-m)/_,this.z=(u-h)/_,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=lt(this.x,e.x,t.x),this.y=lt(this.y,e.y,t.y),this.z=lt(this.z,e.z,t.z),this.w=lt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=lt(this.x,e,t),this.y=lt(this.y,e,t),this.z=lt(this.z,e,t),this.w=lt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(lt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},xc=class extends ns{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:fn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new _t(0,0,e,t),this.scissorTest=!1,this.viewport=new _t(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new nn(s);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:fn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new jr(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ei=class extends xc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Oo=class extends nn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=hn,this.minFilter=hn,this.wrapR=Ii,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var _c=class extends nn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=hn,this.minFilter=hn,this.wrapR=Ii,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Hn=class{constructor(e=new Y(1/0,1/0,1/0),t=new Y(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ui.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ui.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ui.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ui):ui.fromBufferAttribute(r,o),ui.applyMatrix4(e.matrixWorld),this.expandByPoint(ui);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),za.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),za.copy(n.boundingBox)),za.applyMatrix4(e.matrixWorld),this.union(za)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ui),ui.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Mo),Ba.subVectors(this.max,Mo),Rr.subVectors(e.a,Mo),Cr.subVectors(e.b,Mo),Ir.subVectors(e.c,Mo),vs.subVectors(Cr,Rr),bs.subVectors(Ir,Cr),Gs.subVectors(Rr,Ir);let t=[0,-vs.z,vs.y,0,-bs.z,bs.y,0,-Gs.z,Gs.y,vs.z,0,-vs.x,bs.z,0,-bs.x,Gs.z,0,-Gs.x,-vs.y,vs.x,0,-bs.y,bs.x,0,-Gs.y,Gs.x,0];return!Ql(t,Rr,Cr,Ir,Ba)||(t=[1,0,0,0,1,0,0,0,1],!Ql(t,Rr,Cr,Ir,Ba))?!1:(ka.crossVectors(vs,bs),t=[ka.x,ka.y,ka.z],Ql(t,Rr,Cr,Ir,Ba))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ui).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ui).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Zi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Zi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Zi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Zi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Zi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Zi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Zi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Zi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Zi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Zi=[new Y,new Y,new Y,new Y,new Y,new Y,new Y,new Y],ui=new Y,za=new Hn,Rr=new Y,Cr=new Y,Ir=new Y,vs=new Y,bs=new Y,Gs=new Y,Mo=new Y,Ba=new Y,ka=new Y,Ws=new Y;function Ql(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ws.fromArray(i,r);let a=s.x*Math.abs(Ws.x)+s.y*Math.abs(Ws.y)+s.z*Math.abs(Ws.z),c=e.dot(Ws),l=t.dot(Ws),h=n.dot(Ws);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var L0=new Hn,So=new Y,eu=new Y,Bt=class{constructor(e=new Y,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):L0.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;So.subVectors(e,this.center);let t=So.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(So,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(eu.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(So.copy(e.center).add(eu)),this.expandByPoint(So.copy(e.center).sub(eu))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ki=new Y,tu=new Y,Va=new Y,Ms=new Y,nu=new Y,Ha=new Y,iu=new Y,Qs=class{constructor(e=new Y,t=new Y(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ki)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ki.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ki.copy(this.origin).addScaledVector(this.direction,t),Ki.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){tu.copy(e).add(t).multiplyScalar(.5),Va.copy(t).sub(e).normalize(),Ms.copy(this.origin).sub(tu);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Va),a=Ms.dot(this.direction),c=-Ms.dot(Va),l=Ms.lengthSq(),h=Math.abs(1-o*o),f,u,d,g;if(h>0)if(f=o*c-a,u=o*a-c,g=r*h,f>=0)if(u>=-g)if(u<=g){let m=1/h;f*=m,u*=m,d=f*(f+o*u+2*a)+u*(o*f+u+2*c)+l}else u=r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*c)+l;else u=-r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*c)+l;else u<=-g?(f=Math.max(0,-(-o*r+a)),u=f>0?-r:Math.min(Math.max(-r,-c),r),d=-f*f+u*(u+2*c)+l):u<=g?(f=0,u=Math.min(Math.max(-r,-c),r),d=u*(u+2*c)+l):(f=Math.max(0,-(o*r+a)),u=f>0?r:Math.min(Math.max(-r,-c),r),d=-f*f+u*(u+2*c)+l);else u=o>0?-r:r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(tu).addScaledVector(Va,u),d}intersectSphere(e,t){Ki.subVectors(e.center,this.origin);let n=Ki.dot(this.direction),s=Ki.dot(Ki)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,s=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,s=(e.min.x-u.x)*l),h>=0?(r=(e.min.y-u.y)*h,o=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,o=(e.min.y-u.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(e.min.z-u.z)*f,c=(e.max.z-u.z)*f):(a=(e.max.z-u.z)*f,c=(e.min.z-u.z)*f),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Ki)!==null}intersectTriangle(e,t,n,s,r){nu.subVectors(t,e),Ha.subVectors(n,e),iu.crossVectors(nu,Ha);let o=this.direction.dot(iu),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Ms.subVectors(this.origin,e);let c=a*this.direction.dot(Ha.crossVectors(Ms,Ha));if(c<0)return null;let l=a*this.direction.dot(nu.cross(Ms));if(l<0||c+l>o)return null;let h=-a*Ms.dot(iu);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},qe=class i{constructor(e,t,n,s,r,o,a,c,l,h,f,u,d,g,m,x){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,h,f,u,d,g,m,x)}set(e,t,n,s,r,o,a,c,l,h,f,u,d,g,m,x){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=f,p[14]=u,p[3]=d,p[7]=g,p[11]=m,p[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Pr.setFromMatrixColumn(e,0).length(),r=1/Pr.setFromMatrixColumn(e,1).length(),o=1/Pr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){let u=o*h,d=o*f,g=a*h,m=a*f;t[0]=c*h,t[4]=-c*f,t[8]=l,t[1]=d+g*l,t[5]=u-m*l,t[9]=-a*c,t[2]=m-u*l,t[6]=g+d*l,t[10]=o*c}else if(e.order==="YXZ"){let u=c*h,d=c*f,g=l*h,m=l*f;t[0]=u+m*a,t[4]=g*a-d,t[8]=o*l,t[1]=o*f,t[5]=o*h,t[9]=-a,t[2]=d*a-g,t[6]=m+u*a,t[10]=o*c}else if(e.order==="ZXY"){let u=c*h,d=c*f,g=l*h,m=l*f;t[0]=u-m*a,t[4]=-o*f,t[8]=g+d*a,t[1]=d+g*a,t[5]=o*h,t[9]=m-u*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let u=o*h,d=o*f,g=a*h,m=a*f;t[0]=c*h,t[4]=g*l-d,t[8]=u*l+m,t[1]=c*f,t[5]=m*l+u,t[9]=d*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let u=o*c,d=o*l,g=a*c,m=a*l;t[0]=c*h,t[4]=m-u*f,t[8]=g*f+d,t[1]=f,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=d*f+g,t[10]=u-m*f}else if(e.order==="XZY"){let u=o*c,d=o*l,g=a*c,m=a*l;t[0]=c*h,t[4]=-f,t[8]=l*h,t[1]=u*f+m,t[5]=o*h,t[9]=d*f-g,t[2]=g*f-d,t[6]=a*h,t[10]=m*f+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(D0,e,N0)}lookAt(e,t,n){let s=this.elements;return kn.subVectors(e,t),kn.lengthSq()===0&&(kn.z=1),kn.normalize(),Ss.crossVectors(n,kn),Ss.lengthSq()===0&&(Math.abs(n.z)===1?kn.x+=1e-4:kn.z+=1e-4,kn.normalize(),Ss.crossVectors(n,kn)),Ss.normalize(),Ga.crossVectors(kn,Ss),s[0]=Ss.x,s[4]=Ga.x,s[8]=kn.x,s[1]=Ss.y,s[5]=Ga.y,s[9]=kn.y,s[2]=Ss.z,s[6]=Ga.z,s[10]=kn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],f=n[5],u=n[9],d=n[13],g=n[2],m=n[6],x=n[10],p=n[14],_=n[3],v=n[7],y=n[11],M=n[15],T=s[0],A=s[4],R=s[8],b=s[12],S=s[1],C=s[5],L=s[9],F=s[13],H=s[2],U=s[6],P=s[10],O=s[14],z=s[3],W=s[7],Q=s[11],ee=s[15];return r[0]=o*T+a*S+c*H+l*z,r[4]=o*A+a*C+c*U+l*W,r[8]=o*R+a*L+c*P+l*Q,r[12]=o*b+a*F+c*O+l*ee,r[1]=h*T+f*S+u*H+d*z,r[5]=h*A+f*C+u*U+d*W,r[9]=h*R+f*L+u*P+d*Q,r[13]=h*b+f*F+u*O+d*ee,r[2]=g*T+m*S+x*H+p*z,r[6]=g*A+m*C+x*U+p*W,r[10]=g*R+m*L+x*P+p*Q,r[14]=g*b+m*F+x*O+p*ee,r[3]=_*T+v*S+y*H+M*z,r[7]=_*A+v*C+y*U+M*W,r[11]=_*R+v*L+y*P+M*Q,r[15]=_*b+v*F+y*O+M*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],f=e[6],u=e[10],d=e[14],g=e[3],m=e[7],x=e[11],p=e[15];return g*(+r*c*f-s*l*f-r*a*u+n*l*u+s*a*d-n*c*d)+m*(+t*c*d-t*l*u+r*o*u-s*o*d+s*l*h-r*c*h)+x*(+t*l*f-t*a*d-r*o*f+n*o*d+r*a*h-n*l*h)+p*(-s*a*h-t*c*f+t*a*u+s*o*f-n*o*u+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],f=e[9],u=e[10],d=e[11],g=e[12],m=e[13],x=e[14],p=e[15],_=f*x*l-m*u*l+m*c*d-a*x*d-f*c*p+a*u*p,v=g*u*l-h*x*l-g*c*d+o*x*d+h*c*p-o*u*p,y=h*m*l-g*f*l+g*a*d-o*m*d-h*a*p+o*f*p,M=g*f*c-h*m*c-g*a*u+o*m*u+h*a*x-o*f*x,T=t*_+n*v+s*y+r*M;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/T;return e[0]=_*A,e[1]=(m*u*r-f*x*r-m*s*d+n*x*d+f*s*p-n*u*p)*A,e[2]=(a*x*r-m*c*r+m*s*l-n*x*l-a*s*p+n*c*p)*A,e[3]=(f*c*r-a*u*r-f*s*l+n*u*l+a*s*d-n*c*d)*A,e[4]=v*A,e[5]=(h*x*r-g*u*r+g*s*d-t*x*d-h*s*p+t*u*p)*A,e[6]=(g*c*r-o*x*r-g*s*l+t*x*l+o*s*p-t*c*p)*A,e[7]=(o*u*r-h*c*r+h*s*l-t*u*l-o*s*d+t*c*d)*A,e[8]=y*A,e[9]=(g*f*r-h*m*r-g*n*d+t*m*d+h*n*p-t*f*p)*A,e[10]=(o*m*r-g*a*r+g*n*l-t*m*l-o*n*p+t*a*p)*A,e[11]=(h*a*r-o*f*r-h*n*l+t*f*l+o*n*d-t*a*d)*A,e[12]=M*A,e[13]=(h*m*s-g*f*s+g*n*u-t*m*u-h*n*x+t*f*x)*A,e[14]=(g*a*s-o*m*s-g*n*c+t*m*c+o*n*x-t*a*x)*A,e[15]=(o*f*s-h*a*s+h*n*c-t*f*c-o*n*u+t*a*u)*A,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,f=a+a,u=r*l,d=r*h,g=r*f,m=o*h,x=o*f,p=a*f,_=c*l,v=c*h,y=c*f,M=n.x,T=n.y,A=n.z;return s[0]=(1-(m+p))*M,s[1]=(d+y)*M,s[2]=(g-v)*M,s[3]=0,s[4]=(d-y)*T,s[5]=(1-(u+p))*T,s[6]=(x+_)*T,s[7]=0,s[8]=(g+v)*A,s[9]=(x-_)*A,s[10]=(1-(u+m))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Pr.set(s[0],s[1],s[2]).length(),o=Pr.set(s[4],s[5],s[6]).length(),a=Pr.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],hi.copy(this);let l=1/r,h=1/o,f=1/a;return hi.elements[0]*=l,hi.elements[1]*=l,hi.elements[2]*=l,hi.elements[4]*=h,hi.elements[5]*=h,hi.elements[6]*=h,hi.elements[8]*=f,hi.elements[9]*=f,hi.elements[10]*=f,t.setFromRotationMatrix(hi),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=pi,c=!1){let l=this.elements,h=2*r/(t-e),f=2*r/(n-s),u=(t+e)/(t-e),d=(n+s)/(n-s),g,m;if(c)g=r/(o-r),m=o*r/(o-r);else if(a===pi)g=-(o+r)/(o-r),m=-2*o*r/(o-r);else if(a===Fo)g=-o/(o-r),m=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=f,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=pi,c=!1){let l=this.elements,h=2/(t-e),f=2/(n-s),u=-(t+e)/(t-e),d=-(n+s)/(n-s),g,m;if(c)g=1/(o-r),m=o/(o-r);else if(a===pi)g=-2/(o-r),m=-(o+r)/(o-r);else if(a===Fo)g=-1/(o-r),m=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=f,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=g,l[14]=m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Pr=new Y,hi=new qe,D0=new Y(0,0,0),N0=new Y(1,1,1),Ss=new Y,Ga=new Y,kn=new Y,Df=new qe,Nf=new Zt,Gn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],f=s[2],u=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(lt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-lt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(lt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-lt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(lt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-lt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Df.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Df,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Nf.setFromEuler(this),this.setFromQuaternion(Nf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Gn.DEFAULT_ORDER="XYZ";var zo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},U0=0,Uf=new Y,Lr=new Zt,ji=new qe,Wa=new Y,wo=new Y,F0=new Y,O0=new Zt,Ff=new Y(1,0,0),Of=new Y(0,1,0),zf=new Y(0,0,1),Bf={type:"added"},z0={type:"removed"},Dr={type:"childadded",child:null},su={type:"childremoved",child:null},bt=class i extends ns{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:U0++}),this.uuid=mi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new Y,t=new Gn,n=new Zt,s=new Y(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new qe},normalMatrix:{value:new at}}),this.matrix=new qe,this.matrixWorld=new qe,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new zo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Lr.setFromAxisAngle(e,t),this.quaternion.multiply(Lr),this}rotateOnWorldAxis(e,t){return Lr.setFromAxisAngle(e,t),this.quaternion.premultiply(Lr),this}rotateX(e){return this.rotateOnAxis(Ff,e)}rotateY(e){return this.rotateOnAxis(Of,e)}rotateZ(e){return this.rotateOnAxis(zf,e)}translateOnAxis(e,t){return Uf.copy(e).applyQuaternion(this.quaternion),this.position.add(Uf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ff,e)}translateY(e){return this.translateOnAxis(Of,e)}translateZ(e){return this.translateOnAxis(zf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ji.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Wa.copy(e):Wa.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),wo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ji.lookAt(wo,Wa,this.up):ji.lookAt(Wa,wo,this.up),this.quaternion.setFromRotationMatrix(ji),s&&(ji.extractRotation(s.matrixWorld),Lr.setFromRotationMatrix(ji),this.quaternion.premultiply(Lr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Bf),Dr.child=e,this.dispatchEvent(Dr),Dr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(z0),su.child=e,this.dispatchEvent(su),su.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ji.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ji.multiply(e.parent.matrixWorld)),e.applyMatrix4(ji),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Bf),Dr.child=e,this.dispatchEvent(Dr),Dr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wo,e,F0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wo,O0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let f=c[l];r(e.shapes,f)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),f=o(e.shapes),u=o(e.skeletons),d=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};bt.DEFAULT_UP=new Y(0,1,0);bt.DEFAULT_MATRIX_AUTO_UPDATE=!0;bt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var fi=new Y,Ji=new Y,ru=new Y,$i=new Y,Nr=new Y,Ur=new Y,kf=new Y,ou=new Y,au=new Y,cu=new Y,lu=new _t,uu=new _t,hu=new _t,es=class i{constructor(e=new Y,t=new Y,n=new Y){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),fi.subVectors(e,t),s.cross(fi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){fi.subVectors(s,t),Ji.subVectors(n,t),ru.subVectors(e,t);let o=fi.dot(fi),a=fi.dot(Ji),c=fi.dot(ru),l=Ji.dot(Ji),h=Ji.dot(ru),f=o*l-a*a;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(l*c-a*h)*u,g=(o*h-a*c)*u;return r.set(1-d-g,g,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,$i)===null?!1:$i.x>=0&&$i.y>=0&&$i.x+$i.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,$i)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,$i.x),c.addScaledVector(o,$i.y),c.addScaledVector(a,$i.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return lu.setScalar(0),uu.setScalar(0),hu.setScalar(0),lu.fromBufferAttribute(e,t),uu.fromBufferAttribute(e,n),hu.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(lu,r.x),o.addScaledVector(uu,r.y),o.addScaledVector(hu,r.z),o}static isFrontFacing(e,t,n,s){return fi.subVectors(n,t),Ji.subVectors(e,t),fi.cross(Ji).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return fi.subVectors(this.c,this.b),Ji.subVectors(this.a,this.b),fi.cross(Ji).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Nr.subVectors(s,n),Ur.subVectors(r,n),ou.subVectors(e,n);let c=Nr.dot(ou),l=Ur.dot(ou);if(c<=0&&l<=0)return t.copy(n);au.subVectors(e,s);let h=Nr.dot(au),f=Ur.dot(au);if(h>=0&&f<=h)return t.copy(s);let u=c*f-h*l;if(u<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(Nr,o);cu.subVectors(e,r);let d=Nr.dot(cu),g=Ur.dot(cu);if(g>=0&&d<=g)return t.copy(r);let m=d*l-c*g;if(m<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(n).addScaledVector(Ur,a);let x=h*g-d*f;if(x<=0&&f-h>=0&&d-g>=0)return kf.subVectors(r,s),a=(f-h)/(f-h+(d-g)),t.copy(s).addScaledVector(kf,a);let p=1/(x+m+u);return o=m*p,a=u*p,t.copy(n).addScaledVector(Nr,o).addScaledVector(Ur,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},np={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ws={h:0,s:0,l:0},Xa={h:0,s:0,l:0};function fu(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var ke=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ht){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,dt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=dt.workingColorSpace){return this.r=e,this.g=t,this.b=n,dt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=dt.workingColorSpace){if(e=$u(e,1),t=lt(t,0,1),n=lt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=fu(o,r,e+1/3),this.g=fu(o,r,e),this.b=fu(o,r,e-1/3)}return dt.colorSpaceToWorking(this,s),this}setStyle(e,t=Ht){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ht){let n=np[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ts(e.r),this.g=ts(e.g),this.b=ts(e.b),this}copyLinearToSRGB(e){return this.r=Xr(e.r),this.g=Xr(e.g),this.b=Xr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ht){return dt.workingToColorSpace(yn.copy(this),e),Math.round(lt(yn.r*255,0,255))*65536+Math.round(lt(yn.g*255,0,255))*256+Math.round(lt(yn.b*255,0,255))}getHexString(e=Ht){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=dt.workingColorSpace){dt.workingToColorSpace(yn.copy(this),t);let n=yn.r,s=yn.g,r=yn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let f=o-a;switch(l=h<=.5?f/(o+a):f/(2-o-a),o){case n:c=(s-r)/f+(s<r?6:0);break;case s:c=(r-n)/f+2;break;case r:c=(n-s)/f+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=dt.workingColorSpace){return dt.workingToColorSpace(yn.copy(this),t),e.r=yn.r,e.g=yn.g,e.b=yn.b,e}getStyle(e=Ht){dt.workingToColorSpace(yn.copy(this),e);let t=yn.r,n=yn.g,s=yn.b;return e!==Ht?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(ws),this.setHSL(ws.h+e,ws.s+t,ws.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ws),e.getHSL(Xa);let n=No(ws.h,Xa.h,t),s=No(ws.s,Xa.s,t),r=No(ws.l,Xa.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},yn=new ke;ke.NAMES=np;var B0=0,Tn=class extends ns{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:B0++}),this.uuid=mi(),this.name="",this.type="Material",this.blending=Zs,this.side=gi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=dc,this.blendDst=pc,this.blendEquation=Es,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ke(0,0,0),this.blendAlpha=0,this.depthFunc=Ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Au,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ys,this.stencilZFail=Ys,this.stencilZPass=Ys,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Zs&&(n.blending=this.blending),this.side!==gi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==dc&&(n.blendSrc=this.blendSrc),this.blendDst!==pc&&(n.blendDst=this.blendDst),this.blendEquation!==Es&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ks&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Au&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ys&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ys&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ys&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},yt=class extends Tn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Gn,this.combine=zu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var $t=new Y,qa=new nt,k0=0,zt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:k0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=mc,this.updateRanges=[],this.gpuType=ni,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)qa.fromBufferAttribute(this,t),qa.applyMatrix3(e),this.setXY(t,qa.x,qa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyMatrix3(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyMatrix4(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyNormalMatrix(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.transformDirection(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=di(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Mt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=di(t,this.array)),t}setX(e,t){return this.normalized&&(t=Mt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=di(t,this.array)),t}setY(e,t){return this.normalized&&(t=Mt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=di(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Mt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=di(t,this.array)),t}setW(e,t){return this.normalized&&(t=Mt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Mt(t,this.array),n=Mt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Mt(t,this.array),n=Mt(n,this.array),s=Mt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Mt(t,this.array),n=Mt(n,this.array),s=Mt(s,this.array),r=Mt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==mc&&(e.usage=this.usage),e}};var Jr=class extends zt{constructor(e,t,n){super(new Uint8Array(e),t,n)}};var Bo=class extends zt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var ko=class extends zt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var $e=class extends zt{constructor(e,t,n){super(new Float32Array(e),t,n)}},V0=0,Qn=new qe,du=new bt,Fr=new Y,Vn=new Hn,To=new Hn,cn=new Y,ut=class i extends ns{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:V0++}),this.uuid=mi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Qu(e)?ko:Bo)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new at().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Qn.makeRotationFromQuaternion(e),this.applyMatrix4(Qn),this}rotateX(e){return Qn.makeRotationX(e),this.applyMatrix4(Qn),this}rotateY(e){return Qn.makeRotationY(e),this.applyMatrix4(Qn),this}rotateZ(e){return Qn.makeRotationZ(e),this.applyMatrix4(Qn),this}translate(e,t,n){return Qn.makeTranslation(e,t,n),this.applyMatrix4(Qn),this}scale(e,t,n){return Qn.makeScale(e,t,n),this.applyMatrix4(Qn),this}lookAt(e){return du.lookAt(e),du.updateMatrix(),this.applyMatrix4(du.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Fr).negate(),this.translate(Fr.x,Fr.y,Fr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new $e(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Hn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new Y(-1/0,-1/0,-1/0),new Y(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Vn.setFromBufferAttribute(r),this.morphTargetsRelative?(cn.addVectors(this.boundingBox.min,Vn.min),this.boundingBox.expandByPoint(cn),cn.addVectors(this.boundingBox.max,Vn.max),this.boundingBox.expandByPoint(cn)):(this.boundingBox.expandByPoint(Vn.min),this.boundingBox.expandByPoint(Vn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Bt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new Y,1/0);return}if(e){let n=this.boundingSphere.center;if(Vn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];To.setFromBufferAttribute(a),this.morphTargetsRelative?(cn.addVectors(Vn.min,To.min),Vn.expandByPoint(cn),cn.addVectors(Vn.max,To.max),Vn.expandByPoint(cn)):(Vn.expandByPoint(To.min),Vn.expandByPoint(To.max))}Vn.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)cn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(cn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)cn.fromBufferAttribute(a,l),c&&(Fr.fromBufferAttribute(e,l),cn.add(Fr)),s=Math.max(s,n.distanceToSquared(cn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new zt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let R=0;R<n.count;R++)a[R]=new Y,c[R]=new Y;let l=new Y,h=new Y,f=new Y,u=new nt,d=new nt,g=new nt,m=new Y,x=new Y;function p(R,b,S){l.fromBufferAttribute(n,R),h.fromBufferAttribute(n,b),f.fromBufferAttribute(n,S),u.fromBufferAttribute(r,R),d.fromBufferAttribute(r,b),g.fromBufferAttribute(r,S),h.sub(l),f.sub(l),d.sub(u),g.sub(u);let C=1/(d.x*g.y-g.x*d.y);isFinite(C)&&(m.copy(h).multiplyScalar(g.y).addScaledVector(f,-d.y).multiplyScalar(C),x.copy(f).multiplyScalar(d.x).addScaledVector(h,-g.x).multiplyScalar(C),a[R].add(m),a[b].add(m),a[S].add(m),c[R].add(x),c[b].add(x),c[S].add(x))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let R=0,b=_.length;R<b;++R){let S=_[R],C=S.start,L=S.count;for(let F=C,H=C+L;F<H;F+=3)p(e.getX(F+0),e.getX(F+1),e.getX(F+2))}let v=new Y,y=new Y,M=new Y,T=new Y;function A(R){M.fromBufferAttribute(s,R),T.copy(M);let b=a[R];v.copy(b),v.sub(M.multiplyScalar(M.dot(b))).normalize(),y.crossVectors(T,b);let C=y.dot(c[R])<0?-1:1;o.setXYZW(R,v.x,v.y,v.z,C)}for(let R=0,b=_.length;R<b;++R){let S=_[R],C=S.start,L=S.count;for(let F=C,H=C+L;F<H;F+=3)A(e.getX(F+0)),A(e.getX(F+1)),A(e.getX(F+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new zt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let s=new Y,r=new Y,o=new Y,a=new Y,c=new Y,l=new Y,h=new Y,f=new Y;if(e)for(let u=0,d=e.count;u<d;u+=3){let g=e.getX(u+0),m=e.getX(u+1),x=e.getX(u+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,m),o.fromBufferAttribute(t,x),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),l.fromBufferAttribute(n,x),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(m,c.x,c.y,c.z),n.setXYZ(x,l.x,l.y,l.z)}else for(let u=0,d=t.count;u<d;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)cn.fromBufferAttribute(e,t),cn.normalize(),e.setXYZ(t,cn.x,cn.y,cn.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,f=a.normalized,u=new l.constructor(c.length*h),d=0,g=0;for(let m=0,x=c.length;m<x;m++){a.isInterleavedBufferAttribute?d=c[m]*a.data.stride+a.offset:d=c[m]*h;for(let p=0;p<h;p++)u[g++]=l[d++]}return new zt(u,h,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,f=l.length;h<f;h++){let u=l[h],d=e(u,n);c.push(d)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let f=0,u=l.length;f<u;f++){let d=l[f];h.push(d.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],f=r[l];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,h=o.length;l<h;l++){let f=o[l];this.addGroup(f.start,f.count,f.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Vf=new qe,Xs=new Qs,Ya=new Bt,Hf=new Y,Za=new Y,Ka=new Y,ja=new Y,pu=new Y,Ja=new Y,Gf=new Y,$a=new Y,mt=class extends bt{constructor(e=new ut,t=new yt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Ja.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],f=r[c];h!==0&&(pu.fromBufferAttribute(f,e),o?Ja.addScaledVector(pu,h):Ja.addScaledVector(pu.sub(t),h))}t.add(Ja)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ya.copy(n.boundingSphere),Ya.applyMatrix4(r),Xs.copy(e.ray).recast(e.near),!(Ya.containsPoint(Xs.origin)===!1&&(Xs.intersectSphere(Ya,Hf)===null||Xs.origin.distanceToSquared(Hf)>(e.far-e.near)**2))&&(Vf.copy(r).invert(),Xs.copy(e.ray).applyMatrix4(Vf),!(n.boundingBox!==null&&Xs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Xs)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,m=u.length;g<m;g++){let x=u[g],p=o[x.materialIndex],_=Math.max(x.start,d.start),v=Math.min(a.count,Math.min(x.start+x.count,d.start+d.count));for(let y=_,M=v;y<M;y+=3){let T=a.getX(y),A=a.getX(y+1),R=a.getX(y+2);s=Qa(this,p,e,n,l,h,f,T,A,R),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let g=Math.max(0,d.start),m=Math.min(a.count,d.start+d.count);for(let x=g,p=m;x<p;x+=3){let _=a.getX(x),v=a.getX(x+1),y=a.getX(x+2);s=Qa(this,o,e,n,l,h,f,_,v,y),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,m=u.length;g<m;g++){let x=u[g],p=o[x.materialIndex],_=Math.max(x.start,d.start),v=Math.min(c.count,Math.min(x.start+x.count,d.start+d.count));for(let y=_,M=v;y<M;y+=3){let T=y,A=y+1,R=y+2;s=Qa(this,p,e,n,l,h,f,T,A,R),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let g=Math.max(0,d.start),m=Math.min(c.count,d.start+d.count);for(let x=g,p=m;x<p;x+=3){let _=x,v=x+1,y=x+2;s=Qa(this,o,e,n,l,h,f,_,v,y),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}}};function H0(i,e,t,n,s,r,o,a){let c;if(e.side===pn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===gi,a),c===null)return null;$a.copy(a),$a.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo($a);return l<t.near||l>t.far?null:{distance:l,point:$a.clone(),object:i}}function Qa(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,Za),i.getVertexPosition(c,Ka),i.getVertexPosition(l,ja);let h=H0(i,e,t,n,Za,Ka,ja,Gf);if(h){let f=new Y;es.getBarycoord(Gf,Za,Ka,ja,f),s&&(h.uv=es.getInterpolatedAttribute(s,a,c,l,f,new nt)),r&&(h.uv1=es.getInterpolatedAttribute(r,a,c,l,f,new nt)),o&&(h.normal=es.getInterpolatedAttribute(o,a,c,l,f,new Y),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:c,c:l,normal:new Y,materialIndex:0};es.getNormal(Za,Ka,ja,u.normal),h.face=u,h.barycoord=f}return h}var As=class i extends ut{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],f=[],u=0,d=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new $e(l,3)),this.setAttribute("normal",new $e(h,3)),this.setAttribute("uv",new $e(f,2));function g(m,x,p,_,v,y,M,T,A,R,b){let S=y/A,C=M/R,L=y/2,F=M/2,H=T/2,U=A+1,P=R+1,O=0,z=0,W=new Y;for(let Q=0;Q<P;Q++){let ee=Q*C-F;for(let re=0;re<U;re++){let k=re*S-L;W[m]=k*_,W[x]=ee*v,W[p]=H,l.push(W.x,W.y,W.z),W[m]=0,W[x]=0,W[p]=T>0?1:-1,h.push(W.x,W.y,W.z),f.push(re/A),f.push(1-Q/R),O+=1}}for(let Q=0;Q<R;Q++)for(let ee=0;ee<A;ee++){let re=u+ee+U*Q,k=u+ee+U*(Q+1),q=u+(ee+1)+U*(Q+1),j=u+(ee+1)+U*Q;c.push(re,k,j),c.push(k,q,j),z+=6}a.addGroup(d,z,b),d+=z,u+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function hr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function vn(i){let e={};for(let t=0;t<i.length;t++){let n=hr(i[t]);for(let s in n)e[s]=n[s]}return e}function G0(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function eh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:dt.workingColorSpace}var ip={clone:hr,merge:vn},W0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,X0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Qt=class extends Tn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=W0,this.fragmentShader=X0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=hr(e.uniforms),this.uniformsGroups=G0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Vo=class extends bt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new qe,this.projectionMatrix=new qe,this.projectionMatrixInverse=new qe,this.coordinateSystem=pi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ts=new Y,Wf=new nt,Xf=new nt,Gt=class extends Vo{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=$s*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Do*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return $s*2*Math.atan(Math.tan(Do*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ts.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ts.x,Ts.y).multiplyScalar(-e/Ts.z),Ts.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ts.x,Ts.y).multiplyScalar(-e/Ts.z)}getViewSize(e,t){return this.getViewBounds(e,Wf,Xf),t.subVectors(Xf,Wf)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Do*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Or=-90,zr=1,yc=class extends bt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Gt(Or,zr,e,t);s.layers=this.layers,this.add(s);let r=new Gt(Or,zr,e,t);r.layers=this.layers,this.add(r);let o=new Gt(Or,zr,e,t);o.layers=this.layers,this.add(o);let a=new Gt(Or,zr,e,t);a.layers=this.layers,this.add(a);let c=new Gt(Or,zr,e,t);c.layers=this.layers,this.add(c);let l=new Gt(Or,zr,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===pi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Fo)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,f=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(f,u,d),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Ho=class extends nn{constructor(e=[],t=cr,n,s,r,o,a,c,l,h){super(e,t,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},vc=class extends ei{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Ho(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new As(5,5,5),r=new Qt({name:"CubemapFromEquirect",uniforms:hr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:pn,blending:cs});r.uniforms.tEquirect.value=t;let o=new mt(s,r),a=t.minFilter;return t.minFilter===vi&&(t.minFilter=fn),new yc(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},pt=class extends bt{constructor(){super(),this.isGroup=!0,this.type="Group"}},q0={type:"move"},$r=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new pt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new pt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new Y,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new Y),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new pt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new Y,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new Y),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let m of e.hand.values()){let x=t.getJointPose(m,n),p=this._getHandJoint(l,m);x!==null&&(p.matrix.fromArray(x.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=x.radius),p.visible=x!==null}let h=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,g=.005;l.inputState.pinching&&u>d+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=d-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(q0)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new pt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Go=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new ke(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Wo=class extends bt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Gn,this.environmentIntensity=1,this.environmentRotation=new Gn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},er=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=mc,this.updateRanges=[],this.version=0,this.uuid=mi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=mi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=mi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},wn=new Y,Rs=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)wn.fromBufferAttribute(this,t),wn.applyMatrix4(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)wn.fromBufferAttribute(this,t),wn.applyNormalMatrix(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)wn.fromBufferAttribute(this,t),wn.transformDirection(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=di(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Mt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Mt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Mt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Mt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Mt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=di(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=di(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=di(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=di(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Mt(t,this.array),n=Mt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Mt(t,this.array),n=Mt(n,this.array),s=Mt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Mt(t,this.array),n=Mt(n,this.array),s=Mt(s,this.array),r=Mt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new zt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Di=class extends Tn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new ke(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Br,Eo=new Y,kr=new Y,Vr=new Y,Hr=new nt,Ao=new nt,sp=new qe,ec=new Y,Ro=new Y,tc=new Y,qf=new nt,mu=new nt,Yf=new nt,is=class extends bt{constructor(e=new Di){if(super(),this.isSprite=!0,this.type="Sprite",Br===void 0){Br=new ut;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new er(t,5);Br.setIndex([0,1,2,0,2,3]),Br.setAttribute("position",new Rs(n,3,0,!1)),Br.setAttribute("uv",new Rs(n,2,3,!1))}this.geometry=Br,this.material=e,this.center=new nt(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),kr.setFromMatrixScale(this.matrixWorld),sp.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Vr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&kr.multiplyScalar(-Vr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;nc(ec.set(-.5,-.5,0),Vr,o,kr,s,r),nc(Ro.set(.5,-.5,0),Vr,o,kr,s,r),nc(tc.set(.5,.5,0),Vr,o,kr,s,r),qf.set(0,0),mu.set(1,0),Yf.set(1,1);let a=e.ray.intersectTriangle(ec,Ro,tc,!1,Eo);if(a===null&&(nc(Ro.set(-.5,.5,0),Vr,o,kr,s,r),mu.set(0,1),a=e.ray.intersectTriangle(ec,tc,Ro,!1,Eo),a===null))return;let c=e.ray.origin.distanceTo(Eo);c<e.near||c>e.far||t.push({distance:c,point:Eo.clone(),uv:es.getInterpolation(Eo,ec,Ro,tc,qf,mu,Yf,new nt),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function nc(i,e,t,n,s,r){Hr.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Ao.x=r*Hr.x-s*Hr.y,Ao.y=s*Hr.x+r*Hr.y):Ao.copy(Hr),i.copy(e),i.x+=Ao.x,i.y+=Ao.y,i.applyMatrix4(sp)}var ic=new Y,Zf=new Y,Xo=class extends bt{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0}copy(e){super.copy(e,!1);let t=e.levels;for(let n=0,s=t.length;n<s;n++){let r=t[n];this.addLevel(r.object.clone(),r.distance,r.hysteresis)}return this.autoUpdate=e.autoUpdate,this}addLevel(e,t=0,n=0){t=Math.abs(t);let s=this.levels,r;for(r=0;r<s.length&&!(t<s[r].distance);r++);return s.splice(r,0,{distance:t,hysteresis:n,object:e}),this.add(e),this}removeLevel(e){let t=this.levels;for(let n=0;n<t.length;n++)if(t[n].distance===e){let s=t.splice(n,1);return this.remove(s[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getObjectForDistance(e){let t=this.levels;if(t.length>0){let n,s;for(n=1,s=t.length;n<s;n++){let r=t[n].distance;if(t[n].object.visible&&(r-=r*t[n].hysteresis),e<r)break}return t[n-1].object}return null}raycast(e,t){if(this.levels.length>0){ic.setFromMatrixPosition(this.matrixWorld);let s=e.ray.origin.distanceTo(ic);this.getObjectForDistance(s).raycast(e,t)}}update(e){let t=this.levels;if(t.length>1){ic.setFromMatrixPosition(e.matrixWorld),Zf.setFromMatrixPosition(this.matrixWorld);let n=ic.distanceTo(Zf)/e.zoom;t[0].object.visible=!0;let s,r;for(s=1,r=t.length;s<r;s++){let o=t[s].distance;if(t[s].object.visible&&(o-=o*t[s].hysteresis),n>=o)t[s-1].object.visible=!1,t[s].object.visible=!0;else break}for(this._currentLevel=s-1;s<r;s++)t[s].object.visible=!1}}toJSON(e){let t=super.toJSON(e);this.autoUpdate===!1&&(t.object.autoUpdate=!1),t.object.levels=[];let n=this.levels;for(let s=0,r=n.length;s<r;s++){let o=n[s];t.object.levels.push({object:o.object.uuid,distance:o.distance,hysteresis:o.hysteresis})}return t}},Kf=new Y,jf=new _t,Jf=new _t,Y0=new Y,$f=new qe,sc=new Y,gu=new Bt,Qf=new qe,xu=new Qs,tr=class extends mt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Su,this.bindMatrix=new qe,this.bindMatrixInverse=new qe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Hn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,sc),this.boundingBox.expandByPoint(sc)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Bt),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,sc),this.boundingSphere.expandByPoint(sc)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),gu.copy(this.boundingSphere),gu.applyMatrix4(s),e.ray.intersectsSphere(gu)!==!1&&(Qf.copy(s).invert(),xu.copy(e.ray).applyMatrix4(Qf),!(this.boundingBox!==null&&xu.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,xu)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new _t,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Su?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Hd?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;jf.fromBufferAttribute(s.attributes.skinIndex,e),Jf.fromBufferAttribute(s.attributes.skinWeight,e),Kf.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let o=Jf.getComponent(r);if(o!==0){let a=jf.getComponent(r);$f.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(Y0.copy(Kf).applyMatrix4($f),o)}}return t.applyMatrix4(this.bindMatrixInverse)}},Cs=class extends bt{constructor(){super(),this.isBone=!0,this.type="Bone"}},qo=class extends nn{constructor(e=null,t=1,n=1,s,r,o,a,c,l=hn,h=hn,f,u){super(null,o,a,c,l,h,s,r,f,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ed=new qe,Z0=new qe,nr=class i{constructor(e=[],t=[]){this.uuid=mi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new qe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new qe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:Z0;ed.multiplyMatrices(a,t[r]),ed.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new qo(t,e,e,Xn,ni);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new Cs),this.bones.push(o),this.boneInverses.push(new qe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},Is=class extends zt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Gr=new qe,td=new qe,rc=[],nd=new Hn,K0=new qe,Co=new mt,Io=new Bt,Wn=class extends mt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Is(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,K0)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Hn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Gr),nd.copy(e.boundingBox).applyMatrix4(Gr),this.boundingBox.union(nd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Bt),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Gr),Io.copy(e.boundingSphere).applyMatrix4(Gr),this.boundingSphere.union(Io)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Co.geometry=this.geometry,Co.material=this.material,Co.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Io.copy(this.boundingSphere),Io.applyMatrix4(n),e.ray.intersectsSphere(Io)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Gr),td.multiplyMatrices(n,Gr),Co.matrixWorld=td,Co.raycast(e,rc);for(let o=0,a=rc.length;o<a;o++){let c=rc[o];c.instanceId=r,c.object=this,t.push(c)}rc.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Is(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new qo(new Float32Array(s*this.count),s,this.count,Yc,ni));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},_u=new Y,j0=new Y,J0=new at,Ci=class{constructor(e=new Y(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=_u.subVectors(n,t).cross(j0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(_u),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||J0.getNormalMatrix(e),s=this.coplanarPoint(_u).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},qs=new Bt,$0=new nt(.5,.5),oc=new Y,Ps=class{constructor(e=new Ci,t=new Ci,n=new Ci,s=new Ci,r=new Ci,o=new Ci){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=pi,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],f=r[5],u=r[6],d=r[7],g=r[8],m=r[9],x=r[10],p=r[11],_=r[12],v=r[13],y=r[14],M=r[15];if(s[0].setComponents(l-o,d-h,p-g,M-_).normalize(),s[1].setComponents(l+o,d+h,p+g,M+_).normalize(),s[2].setComponents(l+a,d+f,p+m,M+v).normalize(),s[3].setComponents(l-a,d-f,p-m,M-v).normalize(),n)s[4].setComponents(c,u,x,y).normalize(),s[5].setComponents(l-c,d-u,p-x,M-y).normalize();else if(s[4].setComponents(l-c,d-u,p-x,M-y).normalize(),t===pi)s[5].setComponents(l+c,d+u,p+x,M+y).normalize();else if(t===Fo)s[5].setComponents(c,u,x,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),qs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),qs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(qs)}intersectsSprite(e){qs.center.set(0,0,0);let t=$0.distanceTo(e.center);return qs.radius=.7071067811865476+t,qs.applyMatrix4(e.matrixWorld),this.intersectsSphere(qs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(oc.x=s.normal.x>0?e.max.x:e.min.x,oc.y=s.normal.y>0?e.max.y:e.min.y,oc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(oc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Qr=class extends Tn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ke(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},bc=new Y,Mc=new Y,id=new qe,Po=new Qs,ac=new Bt,yu=new Y,sd=new Y,ir=class extends bt{constructor(e=new ut,t=new Qr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)bc.fromBufferAttribute(t,s-1),Mc.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=bc.distanceTo(Mc);e.setAttribute("lineDistance",new $e(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ac.copy(n.boundingSphere),ac.applyMatrix4(s),ac.radius+=r,e.ray.intersectsSphere(ac)===!1)return;id.copy(s).invert(),Po.copy(e.ray).applyMatrix4(id);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let m=d,x=g-1;m<x;m+=l){let p=h.getX(m),_=h.getX(m+1),v=cc(this,e,Po,c,p,_,m);v&&t.push(v)}if(this.isLineLoop){let m=h.getX(g-1),x=h.getX(d),p=cc(this,e,Po,c,m,x,g-1);p&&t.push(p)}}else{let d=Math.max(0,o.start),g=Math.min(u.count,o.start+o.count);for(let m=d,x=g-1;m<x;m+=l){let p=cc(this,e,Po,c,m,m+1,m);p&&t.push(p)}if(this.isLineLoop){let m=cc(this,e,Po,c,g-1,d,g-1);m&&t.push(m)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function cc(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(bc.fromBufferAttribute(a,s),Mc.fromBufferAttribute(a,r),t.distanceSqToSegment(bc,Mc,yu,sd)>n)return;yu.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(yu);if(!(l<e.near||l>e.far))return{distance:l,point:sd.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var rd=new Y,od=new Y,Yo=class extends ir{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)rd.fromBufferAttribute(t,s),od.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+rd.distanceTo(od);e.setAttribute("lineDistance",new $e(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Zo=class extends ir{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},eo=class extends Tn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ke(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ad=new qe,Ru=new Qs,lc=new Bt,uc=new Y,ti=class extends bt{constructor(e=new ut,t=new eo){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),lc.copy(n.boundingSphere),lc.applyMatrix4(s),lc.radius+=r,e.ray.intersectsSphere(lc)===!1)return;ad.copy(s).invert(),Ru.copy(e.ray).applyMatrix4(ad);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,f=n.attributes.position;if(l!==null){let u=Math.max(0,o.start),d=Math.min(l.count,o.start+o.count);for(let g=u,m=d;g<m;g++){let x=l.getX(g);uc.fromBufferAttribute(f,x),cd(uc,x,c,s,e,t,this)}}else{let u=Math.max(0,o.start),d=Math.min(f.count,o.start+o.count);for(let g=u,m=d;g<m;g++)uc.fromBufferAttribute(f,g),cd(uc,g,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function cd(i,e,t,n,s,r,o){let a=Ru.distanceSqToPoint(i);if(a<t){let c=new Y;Ru.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var sr=class extends nn{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ko=class extends nn{constructor(e,t,n=Ds,s,r,o,a=hn,c=hn,l,h=Yr,f=1){if(h!==Yr&&h!==ro)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:f};super(u,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new jr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},jo=class extends nn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Jo=class i extends ut{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],f=[],u=[],d=[],g=0,m=[],x=n/2,p=0;_(),o===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new $e(f,3)),this.setAttribute("normal",new $e(u,3)),this.setAttribute("uv",new $e(d,2));function _(){let y=new Y,M=new Y,T=0,A=(t-e)/n;for(let R=0;R<=r;R++){let b=[],S=R/r,C=S*(t-e)+e;for(let L=0;L<=s;L++){let F=L/s,H=F*c+a,U=Math.sin(H),P=Math.cos(H);M.x=C*U,M.y=-S*n+x,M.z=C*P,f.push(M.x,M.y,M.z),y.set(U,A,P).normalize(),u.push(y.x,y.y,y.z),d.push(F,1-S),b.push(g++)}m.push(b)}for(let R=0;R<s;R++)for(let b=0;b<r;b++){let S=m[b][R],C=m[b+1][R],L=m[b+1][R+1],F=m[b][R+1];(e>0||b!==0)&&(h.push(S,C,F),T+=3),(t>0||b!==r-1)&&(h.push(C,L,F),T+=3)}l.addGroup(p,T,0),p+=T}function v(y){let M=g,T=new nt,A=new Y,R=0,b=y===!0?e:t,S=y===!0?1:-1;for(let L=1;L<=s;L++)f.push(0,x*S,0),u.push(0,S,0),d.push(.5,.5),g++;let C=g;for(let L=0;L<=s;L++){let H=L/s*c+a,U=Math.cos(H),P=Math.sin(H);A.x=b*P,A.y=x*S,A.z=b*U,f.push(A.x,A.y,A.z),u.push(0,S,0),T.x=U*.5+.5,T.y=P*.5*S+.5,d.push(T.x,T.y),g++}for(let L=0;L<s;L++){let F=M+L,H=C+L;y===!0?h.push(H,H+1,F):h.push(H+1,H,F),R+=3}l.addGroup(p,R,y===!0?1:2),p+=R}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Sc=class i extends ut{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new $e(r,3)),this.setAttribute("normal",new $e(r.slice(),3)),this.setAttribute("uv",new $e(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(_){let v=new Y,y=new Y,M=new Y;for(let T=0;T<t.length;T+=3)d(t[T+0],v),d(t[T+1],y),d(t[T+2],M),c(v,y,M,_)}function c(_,v,y,M){let T=M+1,A=[];for(let R=0;R<=T;R++){A[R]=[];let b=_.clone().lerp(y,R/T),S=v.clone().lerp(y,R/T),C=T-R;for(let L=0;L<=C;L++)L===0&&R===T?A[R][L]=b:A[R][L]=b.clone().lerp(S,L/C)}for(let R=0;R<T;R++)for(let b=0;b<2*(T-R)-1;b++){let S=Math.floor(b/2);b%2===0?(u(A[R][S+1]),u(A[R+1][S]),u(A[R][S])):(u(A[R][S+1]),u(A[R+1][S+1]),u(A[R+1][S]))}}function l(_){let v=new Y;for(let y=0;y<r.length;y+=3)v.x=r[y+0],v.y=r[y+1],v.z=r[y+2],v.normalize().multiplyScalar(_),r[y+0]=v.x,r[y+1]=v.y,r[y+2]=v.z}function h(){let _=new Y;for(let v=0;v<r.length;v+=3){_.x=r[v+0],_.y=r[v+1],_.z=r[v+2];let y=x(_)/2/Math.PI+.5,M=p(_)/Math.PI+.5;o.push(y,1-M)}g(),f()}function f(){for(let _=0;_<o.length;_+=6){let v=o[_+0],y=o[_+2],M=o[_+4],T=Math.max(v,y,M),A=Math.min(v,y,M);T>.9&&A<.1&&(v<.2&&(o[_+0]+=1),y<.2&&(o[_+2]+=1),M<.2&&(o[_+4]+=1))}}function u(_){r.push(_.x,_.y,_.z)}function d(_,v){let y=_*3;v.x=e[y+0],v.y=e[y+1],v.z=e[y+2]}function g(){let _=new Y,v=new Y,y=new Y,M=new Y,T=new nt,A=new nt,R=new nt;for(let b=0,S=0;b<r.length;b+=9,S+=6){_.set(r[b+0],r[b+1],r[b+2]),v.set(r[b+3],r[b+4],r[b+5]),y.set(r[b+6],r[b+7],r[b+8]),T.set(o[S+0],o[S+1]),A.set(o[S+2],o[S+3]),R.set(o[S+4],o[S+5]),M.copy(_).add(v).add(y).divideScalar(3);let C=x(M);m(T,S+0,_,C),m(A,S+2,v,C),m(R,S+4,y,C)}}function m(_,v,y,M){M<0&&_.x===1&&(o[v]=_.x-1),y.x===0&&y.z===0&&(o[v]=M/2/Math.PI+.5)}function x(_){return Math.atan2(_.z,-_.x)}function p(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}};var $o=class i extends Sc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var xi=class i extends ut{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,f=e/a,u=t/c,d=[],g=[],m=[],x=[];for(let p=0;p<h;p++){let _=p*u-o;for(let v=0;v<l;v++){let y=v*f-r;g.push(y,-_,0),m.push(0,0,1),x.push(v/a),x.push(1-p/c)}}for(let p=0;p<c;p++)for(let _=0;_<a;_++){let v=_+l*p,y=_+l*(p+1),M=_+1+l*(p+1),T=_+1+l*p;d.push(v,y,T),d.push(y,M,T)}this.setIndex(d),this.setAttribute("position",new $e(g,3)),this.setAttribute("normal",new $e(m,3)),this.setAttribute("uv",new $e(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Qo=class i extends ut{constructor(e=.5,t=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],c=[],l=[],h=[],f=e,u=(t-e)/s,d=new Y,g=new nt;for(let m=0;m<=s;m++){for(let x=0;x<=n;x++){let p=r+x/n*o;d.x=f*Math.cos(p),d.y=f*Math.sin(p),c.push(d.x,d.y,d.z),l.push(0,0,1),g.x=(d.x/t+1)/2,g.y=(d.y/t+1)/2,h.push(g.x,g.y)}f+=u}for(let m=0;m<s;m++){let x=m*(n+1);for(let p=0;p<n;p++){let _=p+x,v=_,y=_+n+1,M=_+n+2,T=_+1;a.push(v,y,T),a.push(y,M,T)}}this.setIndex(a),this.setAttribute("position",new $e(c,3)),this.setAttribute("normal",new $e(l,3)),this.setAttribute("uv",new $e(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var _i=class i extends ut{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],f=new Y,u=new Y,d=[],g=[],m=[],x=[];for(let p=0;p<=n;p++){let _=[],v=p/n,y=0;p===0&&o===0?y=.5/t:p===n&&c===Math.PI&&(y=-.5/t);for(let M=0;M<=t;M++){let T=M/t;f.x=-e*Math.cos(s+T*r)*Math.sin(o+v*a),f.y=e*Math.cos(o+v*a),f.z=e*Math.sin(s+T*r)*Math.sin(o+v*a),g.push(f.x,f.y,f.z),u.copy(f).normalize(),m.push(u.x,u.y,u.z),x.push(T+y,1-v),_.push(l++)}h.push(_)}for(let p=0;p<n;p++)for(let _=0;_<t;_++){let v=h[p][_+1],y=h[p][_],M=h[p+1][_],T=h[p+1][_+1];(p!==0||o>0)&&d.push(v,y,T),(p!==n-1||c<Math.PI)&&d.push(y,M,T)}this.setIndex(d),this.setAttribute("position",new $e(g,3)),this.setAttribute("normal",new $e(m,3)),this.setAttribute("uv",new $e(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var rr=class i extends ut{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],c=[],l=[],h=new Y,f=new Y,u=new Y;for(let d=0;d<=n;d++)for(let g=0;g<=s;g++){let m=g/s*r,x=d/n*Math.PI*2;f.x=(e+t*Math.cos(x))*Math.cos(m),f.y=(e+t*Math.cos(x))*Math.sin(m),f.z=t*Math.sin(x),a.push(f.x,f.y,f.z),h.x=e*Math.cos(m),h.y=e*Math.sin(m),u.subVectors(f,h).normalize(),c.push(u.x,u.y,u.z),l.push(g/s),l.push(d/n)}for(let d=1;d<=n;d++)for(let g=1;g<=s;g++){let m=(s+1)*d+g-1,x=(s+1)*(d-1)+g-1,p=(s+1)*(d-1)+g,_=(s+1)*d+g;o.push(m,x,_),o.push(x,p,_)}this.setIndex(o),this.setAttribute("position",new $e(a,3)),this.setAttribute("normal",new $e(c,3)),this.setAttribute("uv",new $e(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Wt=class extends Tn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ke(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zu,this.normalScale=new nt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Gn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Pn=class extends Wt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new nt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return lt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new ke(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new ke(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new ke(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var wc=class extends Tn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Wd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Tc=class extends Tn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function hc(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Q0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function eg(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function ld(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let c=0;c!==e;++c)s[o++]=i[a+c]}return s}function rp(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var ss=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ec=class extends ss{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:wu,endingEnd:wu}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Tu:r=e,a=2*t-n;break;case Eu:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Tu:o=e,c=2*n-t;break;case Eu:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,g=(n-t)/(s-t),m=g*g,x=m*g,p=-u*x+2*u*m-u*g,_=(1+u)*x+(-1.5-2*u)*m+(-.5+u)*g+1,v=(-1-d)*x+(1.5+d)*m+.5*g,y=d*x-d*m;for(let M=0;M!==a;++M)r[M]=p*o[h+M]+_*o[l+M]+v*o[c+M]+y*o[f+M];return r}},Ac=class extends ss{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(s-t),f=1-h;for(let u=0;u!==a;++u)r[u]=o[l+u]*f+o[c+u]*h;return r}},Rc=class extends ss{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Ln=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=hc(t,this.TimeBufferType),this.values=hc(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:hc(e.times,Array),values:hc(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Rc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ac(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ec(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case js:t=this.InterpolantFactoryMethodDiscrete;break;case Js:t=this.InterpolantFactoryMethodLinear;break;case fc:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return js;case this.InterpolantFactoryMethodLinear:return Js;case this.InterpolantFactoryMethodSmooth:return fc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&Q0(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===fc,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(s)c=!0;else{let f=a*n,u=f-n,d=f+n;for(let g=0;g!==n;++g){let m=t[f+g];if(m!==t[u+g]||m!==t[d+g]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let f=a*n,u=o*n;for(let d=0;d!==n;++d)t[u+d]=t[f+d]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Ln.prototype.ValueTypeName="";Ln.prototype.TimeBufferType=Float32Array;Ln.prototype.ValueBufferType=Float32Array;Ln.prototype.DefaultInterpolation=Js;var rs=class extends Ln{constructor(e,t,n){super(e,t,n)}};rs.prototype.ValueTypeName="bool";rs.prototype.ValueBufferType=Array;rs.prototype.DefaultInterpolation=js;rs.prototype.InterpolantFactoryMethodLinear=void 0;rs.prototype.InterpolantFactoryMethodSmooth=void 0;var ea=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}};ea.prototype.ValueTypeName="color";var Ni=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}};Ni.prototype.ValueTypeName="number";var Cc=class extends ss{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),l=e*a;for(let h=l+a;l!==h;l+=4)Zt.slerpFlat(r,0,o,l-a,o,l,c);return r}},Ui=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Cc(this.times,this.values,this.getValueSize(),e)}};Ui.prototype.ValueTypeName="quaternion";Ui.prototype.InterpolantFactoryMethodSmooth=void 0;var os=class extends Ln{constructor(e,t,n){super(e,t,n)}};os.prototype.ValueTypeName="string";os.prototype.ValueBufferType=Array;os.prototype.DefaultInterpolation=js;os.prototype.InterpolantFactoryMethodLinear=void 0;os.prototype.InterpolantFactoryMethodSmooth=void 0;var Fi=class extends Ln{constructor(e,t,n,s){super(e,t,n,s)}};Fi.prototype.ValueTypeName="vector";var ta=class{constructor(e="",t=-1,n=[],s=Gd){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=mi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(ng(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(Ln.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let c=[],l=[];c.push((a+r-1)%r,a,(a+1)%r),l.push(0,1,0);let h=eg(c);c=ld(c,1,h),l=ld(l,1,h),!s&&c[0]===0&&(c.push(r),l.push(l[0])),o.push(new Ni(".morphTargetInfluences["+t[a].name+"]",c,l).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,c=e.length;a<c;a++){let l=e[a],h=l.name.match(r);if(h&&h.length>1){let f=h[1],u=s[f];u||(s[f]=u=[]),u.push(l)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(f,u,d,g,m){if(d.length!==0){let x=[],p=[];rp(d,x,p,g),x.length!==0&&m.push(new f(u,x,p))}},s=[],r=e.name||"default",o=e.fps||30,a=e.blendMode,c=e.length||-1,l=e.hierarchy||[];for(let f=0;f<l.length;f++){let u=l[f].keys;if(!(!u||u.length===0))if(u[0].morphTargets){let d={},g;for(g=0;g<u.length;g++)if(u[g].morphTargets)for(let m=0;m<u[g].morphTargets.length;m++)d[u[g].morphTargets[m]]=-1;for(let m in d){let x=[],p=[];for(let _=0;_!==u[g].morphTargets.length;++_){let v=u[g];x.push(v.time),p.push(v.morphTarget===m?1:0)}s.push(new Ni(".morphTargetInfluence["+m+"]",x,p))}c=d.length*o}else{let d=".bones["+t[f].name+"]";n(Fi,d+".position",u,"pos",s),n(Ui,d+".quaternion",u,"rot",s),n(Fi,d+".scale",u,"scl",s)}}return s.length===0?null:new this(r,c,s,a)}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function tg(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ni;case"vector":case"vector2":case"vector3":case"vector4":return Fi;case"color":return ea;case"quaternion":return Ui;case"bool":case"boolean":return rs;case"string":return os}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function ng(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=tg(i.type);if(i.times===void 0){let t=[],n=[];rp(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var Pi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},Ic=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,f){return l.push(h,f),this},this.removeHandler=function(h){let f=l.indexOf(h);return f!==-1&&l.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=l.length;f<u;f+=2){let d=l[f],g=l[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},op=new Ic,Oi=class{constructor(e){this.manager=e!==void 0?e:op,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Oi.DEFAULT_MATERIAL_NAME="__DEFAULT";var Qi={},Cu=class extends Error{constructor(e,t){super(e),this.response=t}},to=class extends Oi{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Pi.get(`file:${e}`);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Qi[e]!==void 0){Qi[e].push({onLoad:t,onProgress:n,onError:s});return}Qi[e]=[],Qi[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=Qi[e],f=l.body.getReader(),u=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=u?parseInt(u):0,g=d!==0,m=0,x=new ReadableStream({start(p){_();function _(){f.read().then(({done:v,value:y})=>{if(v)p.close();else{m+=y.byteLength;let M=new ProgressEvent("progress",{lengthComputable:g,loaded:m,total:d});for(let T=0,A=h.length;T<A;T++){let R=h[T];R.onProgress&&R.onProgress(M)}p.enqueue(y),_()}},v=>{p.error(v)})}}});return new Response(x)}else throw new Cu(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return l.json();default:if(a==="")return l.text();{let f=/charset="?([^;"\s]*)"?/i.exec(a),u=f&&f[1]?f[1].toLowerCase():void 0,d=new TextDecoder(u);return l.arrayBuffer().then(g=>d.decode(g))}}}).then(l=>{Pi.add(`file:${e}`,l);let h=Qi[e];delete Qi[e];for(let f=0,u=h.length;f<u;f++){let d=h[f];d.onLoad&&d.onLoad(l)}}).catch(l=>{let h=Qi[e];if(h===void 0)throw this.manager.itemError(e),l;delete Qi[e];for(let f=0,u=h.length;f<u;f++){let d=h[f];d.onError&&d.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Wr=new WeakMap,Pc=class extends Oi{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Pi.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let f=Wr.get(o);f===void 0&&(f=[],Wr.set(o,f)),f.push({onLoad:t,onError:s})}return o}let a=Zr("img");function c(){h(),t&&t(this);let f=Wr.get(this)||[];for(let u=0;u<f.length;u++){let d=f[u];d.onLoad&&d.onLoad(this)}Wr.delete(this),r.manager.itemEnd(e)}function l(f){h(),s&&s(f),Pi.remove(`image:${e}`);let u=Wr.get(this)||[];for(let d=0;d<u.length;d++){let g=u[d];g.onError&&g.onError(f)}Wr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Pi.add(`image:${e}`,a),r.manager.itemStart(e),a.src=e,a}};var na=class extends Oi{constructor(e){super(e)}load(e,t,n,s){let r=new nn,o=new Pc(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},or=class extends bt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ke(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},ia=class extends or{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(bt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ke(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},vu=new qe,ud=new Y,hd=new Y,sa=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new nt(512,512),this.mapType=bi,this.map=null,this.mapPass=null,this.matrix=new qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ps,this._frameExtents=new nt(1,1),this._viewportCount=1,this._viewports=[new _t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;ud.setFromMatrixPosition(e.matrixWorld),t.position.copy(ud),hd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(hd),t.updateMatrixWorld(),vu.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(vu,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(vu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Iu=class extends sa{constructor(){super(new Gt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=$s*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},ra=class extends or{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(bt.DEFAULT_UP),this.updateMatrix(),this.target=new bt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Iu}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},fd=new qe,Lo=new Y,bu=new Y,Pu=class extends sa{constructor(){super(new Gt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new nt(4,2),this._viewportCount=6,this._viewports=[new _t(2,1,1,1),new _t(0,1,1,1),new _t(3,1,1,1),new _t(1,1,1,1),new _t(3,0,1,1),new _t(1,0,1,1)],this._cubeDirections=[new Y(1,0,0),new Y(-1,0,0),new Y(0,0,1),new Y(0,0,-1),new Y(0,1,0),new Y(0,-1,0)],this._cubeUps=[new Y(0,1,0),new Y(0,1,0),new Y(0,1,0),new Y(0,1,0),new Y(0,0,1),new Y(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Lo.setFromMatrixPosition(e.matrixWorld),n.position.copy(Lo),bu.copy(n.position),bu.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(bu),n.updateMatrixWorld(),s.makeTranslation(-Lo.x,-Lo.y,-Lo.z),fd.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(fd,n.coordinateSystem,n.reversedDepth)}},oa=class extends or{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Pu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},ar=class extends Vo{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Lu=class extends sa{constructor(){super(new ar(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ls=class extends or{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(bt.DEFAULT_UP),this.updateMatrix(),this.target=new bt,this.shadow=new Lu}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var as=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Mu=new WeakMap,aa=class extends Oi{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Pi.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(l=>{if(Mu.has(o)===!0)s&&s(Mu.get(o)),r.manager.itemError(e),r.manager.itemEnd(e);else return t&&t(l),r.manager.itemEnd(e),l});return}return setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o}let a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let c=fetch(e,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(l){return Pi.add(`image-bitmap:${e}`,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){s&&s(l),Mu.set(c,l),Pi.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Pi.add(`image-bitmap:${e}`,c),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Lc=class extends Gt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var th="\\[\\]\\.:\\/",ig=new RegExp("["+th+"]","g"),nh="[^"+th+"]",sg="[^"+th.replace("\\.","")+"]",rg=/((?:WC+[\/:])*)/.source.replace("WC",nh),og=/(WCOD+)?/.source.replace("WCOD",sg),ag=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",nh),cg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",nh),lg=new RegExp("^"+rg+og+ag+cg+"$"),ug=["material","materials","bones","map"],Du=class{constructor(e,t,n){let s=n||Ct.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ct=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(ig,"")}static parseTrackName(e){let t=lg.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);ug.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ct.Composite=Du;Ct.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ct.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ct.prototype.GetterByBindingType=[Ct.prototype._getValue_direct,Ct.prototype._getValue_array,Ct.prototype._getValue_arrayElement,Ct.prototype._getValue_toArray];Ct.prototype.SetterByBindingTypeAndVersioning=[[Ct.prototype._setValue_direct,Ct.prototype._setValue_direct_setNeedsUpdate,Ct.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_array,Ct.prototype._setValue_array_setNeedsUpdate,Ct.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_arrayElement,Ct.prototype._setValue_arrayElement_setNeedsUpdate,Ct.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_fromArray,Ct.prototype._setValue_fromArray_setNeedsUpdate,Ct.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var xb=new Float32Array(1);function ih(i,e,t,n){let s=hg(n);switch(t){case Wu:return i*e;case Yc:return i*e/s.components*s.byteLength;case Zc:return i*e/s.components*s.byteLength;case qu:return i*e*2/s.components*s.byteLength;case Kc:return i*e*2/s.components*s.byteLength;case Xu:return i*e*3/s.components*s.byteLength;case Xn:return i*e*4/s.components*s.byteLength;case jc:return i*e*4/s.components*s.byteLength;case la:case ua:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ha:case fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case $c:case el:return Math.max(i,16)*Math.max(e,8)/4;case Jc:case Qc:return Math.max(i,8)*Math.max(e,8)/2;case tl:case nl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case il:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case sl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case rl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ol:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case al:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case cl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case ll:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case ul:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case hl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case fl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case dl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case pl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ml:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case gl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case xl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case _l:case yl:case vl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case bl:case Ml:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Sl:case wl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function hg(i){switch(i){case bi:case ku:return{byteLength:1,components:1};case io:case Vu:case Ns:return{byteLength:2,components:1};case Xc:case qc:return{byteLength:2,components:4};case Ds:case Wc:case ni:return{byteLength:4,components:1};case Hu:case Gu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Ip(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function pg(i){let e=new WeakMap;function t(a,c){let l=a.array,h=a.usage,f=l.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,l,h),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)d=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:f}}function n(a,c,l){let h=c.array,f=c.updateRanges;if(i.bindBuffer(l,a),f.length===0)i.bufferSubData(l,0,h);else{f.sort((d,g)=>d.start-g.start);let u=0;for(let d=1;d<f.length;d++){let g=f[u],m=f[d];m.start<=g.start+g.count+1?g.count=Math.max(g.count,m.start+m.count-g.start):(++u,f[u]=m)}f.length=u+1;for(let d=0,g=f.length;d<g;d++){let m=f[d];i.bufferSubData(l,m.start*h.BYTES_PER_ELEMENT,h,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var mg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,gg=`#ifdef USE_ALPHAHASH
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
#endif`,xg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,_g=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,bg=`#ifdef USE_AOMAP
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
#endif`,Mg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Sg=`#ifdef USE_BATCHING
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
#endif`,wg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Tg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Eg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ag=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Rg=`#ifdef USE_IRIDESCENCE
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
#endif`,Cg=`#ifdef USE_BUMPMAP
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
#endif`,Ig=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Pg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Lg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Dg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ng=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ug=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Fg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Og=`#if defined( USE_COLOR_ALPHA )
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
#endif`,zg=`#define PI 3.141592653589793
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
} // validated`,Bg=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,kg=`vec3 transformedNormal = objectNormal;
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
#endif`,Vg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Hg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Gg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Wg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Xg="gl_FragColor = linearToOutputTexel( gl_FragColor );",qg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Yg=`#ifdef USE_ENVMAP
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
#endif`,Zg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Kg=`#ifdef USE_ENVMAP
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
#endif`,jg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Jg=`#ifdef USE_ENVMAP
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
#endif`,$g=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Qg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,e1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,t1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,n1=`#ifdef USE_GRADIENTMAP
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
}`,i1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,s1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,r1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,o1=`uniform bool receiveShadow;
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
#endif`,a1=`#ifdef USE_ENVMAP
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
#endif`,c1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,l1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,u1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,h1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,f1=`PhysicalMaterial material;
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
#endif`,d1=`struct PhysicalMaterial {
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
}`,p1=`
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
#endif`,m1=`#if defined( RE_IndirectDiffuse )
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
#endif`,g1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,x1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,_1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,y1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,v1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,b1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,M1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,S1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,w1=`#if defined( USE_POINTS_UV )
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
#endif`,T1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,E1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,A1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,R1=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,C1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,I1=`#ifdef USE_MORPHTARGETS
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
#endif`,P1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,L1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,D1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,N1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,U1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,F1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,O1=`#ifdef USE_NORMALMAP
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
#endif`,z1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,B1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,k1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,V1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,H1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,G1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,W1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,X1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,q1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Y1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Z1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,K1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,j1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,J1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,$1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Q1=`float getShadowMask() {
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
}`,ex=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,tx=`#ifdef USE_SKINNING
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
#endif`,nx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ix=`#ifdef USE_SKINNING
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
#endif`,sx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,rx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ox=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ax=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,cx=`#ifdef USE_TRANSMISSION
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
#endif`,lx=`#ifdef USE_TRANSMISSION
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
#endif`,ux=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,hx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,fx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,dx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,px=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,mx=`uniform sampler2D t2D;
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
}`,gx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,xx=`#ifdef ENVMAP_TYPE_CUBE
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
}`,_x=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,yx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vx=`#include <common>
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
}`,bx=`#if DEPTH_PACKING == 3200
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
}`,Mx=`#define DISTANCE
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
}`,Sx=`#define DISTANCE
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
}`,wx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Tx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ex=`uniform float scale;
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
}`,Ax=`uniform vec3 diffuse;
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
}`,Rx=`#include <common>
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
}`,Cx=`uniform vec3 diffuse;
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
}`,Ix=`#define LAMBERT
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
}`,Px=`#define LAMBERT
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
}`,Lx=`#define MATCAP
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
}`,Dx=`#define MATCAP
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
}`,Nx=`#define NORMAL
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
}`,Ux=`#define NORMAL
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
}`,Fx=`#define PHONG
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
}`,Ox=`#define PHONG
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
}`,zx=`#define STANDARD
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
}`,Bx=`#define STANDARD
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
}`,kx=`#define TOON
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
}`,Vx=`#define TOON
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
}`,Hx=`uniform float size;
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
}`,Gx=`uniform vec3 diffuse;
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
}`,Wx=`#include <common>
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
}`,Xx=`uniform vec3 color;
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
}`,qx=`uniform float rotation;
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
}`,Yx=`uniform vec3 diffuse;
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
}`,ct={alphahash_fragment:mg,alphahash_pars_fragment:gg,alphamap_fragment:xg,alphamap_pars_fragment:_g,alphatest_fragment:yg,alphatest_pars_fragment:vg,aomap_fragment:bg,aomap_pars_fragment:Mg,batching_pars_vertex:Sg,batching_vertex:wg,begin_vertex:Tg,beginnormal_vertex:Eg,bsdfs:Ag,iridescence_fragment:Rg,bumpmap_pars_fragment:Cg,clipping_planes_fragment:Ig,clipping_planes_pars_fragment:Pg,clipping_planes_pars_vertex:Lg,clipping_planes_vertex:Dg,color_fragment:Ng,color_pars_fragment:Ug,color_pars_vertex:Fg,color_vertex:Og,common:zg,cube_uv_reflection_fragment:Bg,defaultnormal_vertex:kg,displacementmap_pars_vertex:Vg,displacementmap_vertex:Hg,emissivemap_fragment:Gg,emissivemap_pars_fragment:Wg,colorspace_fragment:Xg,colorspace_pars_fragment:qg,envmap_fragment:Yg,envmap_common_pars_fragment:Zg,envmap_pars_fragment:Kg,envmap_pars_vertex:jg,envmap_physical_pars_fragment:a1,envmap_vertex:Jg,fog_vertex:$g,fog_pars_vertex:Qg,fog_fragment:e1,fog_pars_fragment:t1,gradientmap_pars_fragment:n1,lightmap_pars_fragment:i1,lights_lambert_fragment:s1,lights_lambert_pars_fragment:r1,lights_pars_begin:o1,lights_toon_fragment:c1,lights_toon_pars_fragment:l1,lights_phong_fragment:u1,lights_phong_pars_fragment:h1,lights_physical_fragment:f1,lights_physical_pars_fragment:d1,lights_fragment_begin:p1,lights_fragment_maps:m1,lights_fragment_end:g1,logdepthbuf_fragment:x1,logdepthbuf_pars_fragment:_1,logdepthbuf_pars_vertex:y1,logdepthbuf_vertex:v1,map_fragment:b1,map_pars_fragment:M1,map_particle_fragment:S1,map_particle_pars_fragment:w1,metalnessmap_fragment:T1,metalnessmap_pars_fragment:E1,morphinstance_vertex:A1,morphcolor_vertex:R1,morphnormal_vertex:C1,morphtarget_pars_vertex:I1,morphtarget_vertex:P1,normal_fragment_begin:L1,normal_fragment_maps:D1,normal_pars_fragment:N1,normal_pars_vertex:U1,normal_vertex:F1,normalmap_pars_fragment:O1,clearcoat_normal_fragment_begin:z1,clearcoat_normal_fragment_maps:B1,clearcoat_pars_fragment:k1,iridescence_pars_fragment:V1,opaque_fragment:H1,packing:G1,premultiplied_alpha_fragment:W1,project_vertex:X1,dithering_fragment:q1,dithering_pars_fragment:Y1,roughnessmap_fragment:Z1,roughnessmap_pars_fragment:K1,shadowmap_pars_fragment:j1,shadowmap_pars_vertex:J1,shadowmap_vertex:$1,shadowmask_pars_fragment:Q1,skinbase_vertex:ex,skinning_pars_vertex:tx,skinning_vertex:nx,skinnormal_vertex:ix,specularmap_fragment:sx,specularmap_pars_fragment:rx,tonemapping_fragment:ox,tonemapping_pars_fragment:ax,transmission_fragment:cx,transmission_pars_fragment:lx,uv_pars_fragment:ux,uv_pars_vertex:hx,uv_vertex:fx,worldpos_vertex:dx,background_vert:px,background_frag:mx,backgroundCube_vert:gx,backgroundCube_frag:xx,cube_vert:_x,cube_frag:yx,depth_vert:vx,depth_frag:bx,distanceRGBA_vert:Mx,distanceRGBA_frag:Sx,equirect_vert:wx,equirect_frag:Tx,linedashed_vert:Ex,linedashed_frag:Ax,meshbasic_vert:Rx,meshbasic_frag:Cx,meshlambert_vert:Ix,meshlambert_frag:Px,meshmatcap_vert:Lx,meshmatcap_frag:Dx,meshnormal_vert:Nx,meshnormal_frag:Ux,meshphong_vert:Fx,meshphong_frag:Ox,meshphysical_vert:zx,meshphysical_frag:Bx,meshtoon_vert:kx,meshtoon_frag:Vx,points_vert:Hx,points_frag:Gx,shadow_vert:Wx,shadow_frag:Xx,sprite_vert:qx,sprite_frag:Yx},Ne={common:{diffuse:{value:new ke(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new at},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new at}},envmap:{envMap:{value:null},envMapRotation:{value:new at},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new at}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new at}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new at},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new at},normalScale:{value:new nt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new at},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new at}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new at}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new at}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ke(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ke(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0},uvTransform:{value:new at}},sprite:{diffuse:{value:new ke(16777215)},opacity:{value:1},center:{value:new nt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new at},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0}}},Bi={basic:{uniforms:vn([Ne.common,Ne.specularmap,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.fog]),vertexShader:ct.meshbasic_vert,fragmentShader:ct.meshbasic_frag},lambert:{uniforms:vn([Ne.common,Ne.specularmap,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.fog,Ne.lights,{emissive:{value:new ke(0)}}]),vertexShader:ct.meshlambert_vert,fragmentShader:ct.meshlambert_frag},phong:{uniforms:vn([Ne.common,Ne.specularmap,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.fog,Ne.lights,{emissive:{value:new ke(0)},specular:{value:new ke(1118481)},shininess:{value:30}}]),vertexShader:ct.meshphong_vert,fragmentShader:ct.meshphong_frag},standard:{uniforms:vn([Ne.common,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.roughnessmap,Ne.metalnessmap,Ne.fog,Ne.lights,{emissive:{value:new ke(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ct.meshphysical_vert,fragmentShader:ct.meshphysical_frag},toon:{uniforms:vn([Ne.common,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.gradientmap,Ne.fog,Ne.lights,{emissive:{value:new ke(0)}}]),vertexShader:ct.meshtoon_vert,fragmentShader:ct.meshtoon_frag},matcap:{uniforms:vn([Ne.common,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.fog,{matcap:{value:null}}]),vertexShader:ct.meshmatcap_vert,fragmentShader:ct.meshmatcap_frag},points:{uniforms:vn([Ne.points,Ne.fog]),vertexShader:ct.points_vert,fragmentShader:ct.points_frag},dashed:{uniforms:vn([Ne.common,Ne.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ct.linedashed_vert,fragmentShader:ct.linedashed_frag},depth:{uniforms:vn([Ne.common,Ne.displacementmap]),vertexShader:ct.depth_vert,fragmentShader:ct.depth_frag},normal:{uniforms:vn([Ne.common,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,{opacity:{value:1}}]),vertexShader:ct.meshnormal_vert,fragmentShader:ct.meshnormal_frag},sprite:{uniforms:vn([Ne.sprite,Ne.fog]),vertexShader:ct.sprite_vert,fragmentShader:ct.sprite_frag},background:{uniforms:{uvTransform:{value:new at},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ct.background_vert,fragmentShader:ct.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new at}},vertexShader:ct.backgroundCube_vert,fragmentShader:ct.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ct.cube_vert,fragmentShader:ct.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ct.equirect_vert,fragmentShader:ct.equirect_frag},distanceRGBA:{uniforms:vn([Ne.common,Ne.displacementmap,{referencePosition:{value:new Y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ct.distanceRGBA_vert,fragmentShader:ct.distanceRGBA_frag},shadow:{uniforms:vn([Ne.lights,Ne.fog,{color:{value:new ke(0)},opacity:{value:1}}]),vertexShader:ct.shadow_vert,fragmentShader:ct.shadow_frag}};Bi.physical={uniforms:vn([Bi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new at},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new at},clearcoatNormalScale:{value:new nt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new at},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new at},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new at},sheen:{value:0},sheenColor:{value:new ke(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new at},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new at},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new at},transmissionSamplerSize:{value:new nt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new at},attenuationDistance:{value:0},attenuationColor:{value:new ke(0)},specularColor:{value:new ke(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new at},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new at},anisotropyVector:{value:new nt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new at}}]),vertexShader:ct.meshphysical_vert,fragmentShader:ct.meshphysical_frag};var Tl={r:0,b:0,g:0},fr=new Gn,Zx=new qe;function Kx(i,e,t,n,s,r,o){let a=new ke(0),c=r===!0?0:1,l,h,f=null,u=0,d=null;function g(v){let y=v.isScene===!0?v.background:null;return y&&y.isTexture&&(y=(v.backgroundBlurriness>0?t:e).get(y)),y}function m(v){let y=!1,M=g(v);M===null?p(a,c):M&&M.isColor&&(p(M,1),y=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,o):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(v,y){let M=g(y);M&&(M.isCubeTexture||M.mapping===ca)?(h===void 0&&(h=new mt(new As(1,1,1),new Qt({name:"BackgroundCubeMaterial",uniforms:hr(Bi.backgroundCube.uniforms),vertexShader:Bi.backgroundCube.vertexShader,fragmentShader:Bi.backgroundCube.fragmentShader,side:pn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,A,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),fr.copy(y.backgroundRotation),fr.x*=-1,fr.y*=-1,fr.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(fr.y*=-1,fr.z*=-1),h.material.uniforms.envMap.value=M,h.material.uniforms.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Zx.makeRotationFromEuler(fr)),h.material.toneMapped=dt.getTransfer(M.colorSpace)!==St,(f!==M||u!==M.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,f=M,u=M.version,d=i.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new mt(new xi(2,2),new Qt({name:"BackgroundMaterial",uniforms:hr(Bi.background.uniforms),vertexShader:Bi.background.vertexShader,fragmentShader:Bi.background.fragmentShader,side:gi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=dt.getTransfer(M.colorSpace)!==St,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(f!==M||u!==M.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,f=M,u=M.version,d=i.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function p(v,y){v.getRGB(Tl,eh(i)),n.buffers.color.setClear(Tl.r,Tl.g,Tl.b,y,o)}function _(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(v,y=1){a.set(v),c=y,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(v){c=v,p(a,c)},render:m,addToRenderList:x,dispose:_}}function jx(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,o=!1;function a(S,C,L,F,H){let U=!1,P=f(F,L,C);r!==P&&(r=P,l(r.object)),U=d(S,F,L,H),U&&g(S,F,L,H),H!==null&&e.update(H,i.ELEMENT_ARRAY_BUFFER),(U||o)&&(o=!1,y(S,C,L,F),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function c(){return i.createVertexArray()}function l(S){return i.bindVertexArray(S)}function h(S){return i.deleteVertexArray(S)}function f(S,C,L){let F=L.wireframe===!0,H=n[S.id];H===void 0&&(H={},n[S.id]=H);let U=H[C.id];U===void 0&&(U={},H[C.id]=U);let P=U[F];return P===void 0&&(P=u(c()),U[F]=P),P}function u(S){let C=[],L=[],F=[];for(let H=0;H<t;H++)C[H]=0,L[H]=0,F[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:L,attributeDivisors:F,object:S,attributes:{},index:null}}function d(S,C,L,F){let H=r.attributes,U=C.attributes,P=0,O=L.getAttributes();for(let z in O)if(O[z].location>=0){let Q=H[z],ee=U[z];if(ee===void 0&&(z==="instanceMatrix"&&S.instanceMatrix&&(ee=S.instanceMatrix),z==="instanceColor"&&S.instanceColor&&(ee=S.instanceColor)),Q===void 0||Q.attribute!==ee||ee&&Q.data!==ee.data)return!0;P++}return r.attributesNum!==P||r.index!==F}function g(S,C,L,F){let H={},U=C.attributes,P=0,O=L.getAttributes();for(let z in O)if(O[z].location>=0){let Q=U[z];Q===void 0&&(z==="instanceMatrix"&&S.instanceMatrix&&(Q=S.instanceMatrix),z==="instanceColor"&&S.instanceColor&&(Q=S.instanceColor));let ee={};ee.attribute=Q,Q&&Q.data&&(ee.data=Q.data),H[z]=ee,P++}r.attributes=H,r.attributesNum=P,r.index=F}function m(){let S=r.newAttributes;for(let C=0,L=S.length;C<L;C++)S[C]=0}function x(S){p(S,0)}function p(S,C){let L=r.newAttributes,F=r.enabledAttributes,H=r.attributeDivisors;L[S]=1,F[S]===0&&(i.enableVertexAttribArray(S),F[S]=1),H[S]!==C&&(i.vertexAttribDivisor(S,C),H[S]=C)}function _(){let S=r.newAttributes,C=r.enabledAttributes;for(let L=0,F=C.length;L<F;L++)C[L]!==S[L]&&(i.disableVertexAttribArray(L),C[L]=0)}function v(S,C,L,F,H,U,P){P===!0?i.vertexAttribIPointer(S,C,L,H,U):i.vertexAttribPointer(S,C,L,F,H,U)}function y(S,C,L,F){m();let H=F.attributes,U=L.getAttributes(),P=C.defaultAttributeValues;for(let O in U){let z=U[O];if(z.location>=0){let W=H[O];if(W===void 0&&(O==="instanceMatrix"&&S.instanceMatrix&&(W=S.instanceMatrix),O==="instanceColor"&&S.instanceColor&&(W=S.instanceColor)),W!==void 0){let Q=W.normalized,ee=W.itemSize,re=e.get(W);if(re===void 0)continue;let k=re.buffer,q=re.type,j=re.bytesPerElement,G=q===i.INT||q===i.UNSIGNED_INT||W.gpuType===Wc;if(W.isInterleavedBufferAttribute){let Z=W.data,ae=Z.stride,me=W.offset;if(Z.isInstancedInterleavedBuffer){for(let he=0;he<z.locationSize;he++)p(z.location+he,Z.meshPerAttribute);S.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let he=0;he<z.locationSize;he++)x(z.location+he);i.bindBuffer(i.ARRAY_BUFFER,k);for(let he=0;he<z.locationSize;he++)v(z.location+he,ee/z.locationSize,q,Q,ae*j,(me+ee/z.locationSize*he)*j,G)}else{if(W.isInstancedBufferAttribute){for(let Z=0;Z<z.locationSize;Z++)p(z.location+Z,W.meshPerAttribute);S.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let Z=0;Z<z.locationSize;Z++)x(z.location+Z);i.bindBuffer(i.ARRAY_BUFFER,k);for(let Z=0;Z<z.locationSize;Z++)v(z.location+Z,ee/z.locationSize,q,Q,ee*j,ee/z.locationSize*Z*j,G)}}else if(P!==void 0){let Q=P[O];if(Q!==void 0)switch(Q.length){case 2:i.vertexAttrib2fv(z.location,Q);break;case 3:i.vertexAttrib3fv(z.location,Q);break;case 4:i.vertexAttrib4fv(z.location,Q);break;default:i.vertexAttrib1fv(z.location,Q)}}}}_()}function M(){R();for(let S in n){let C=n[S];for(let L in C){let F=C[L];for(let H in F)h(F[H].object),delete F[H];delete C[L]}delete n[S]}}function T(S){if(n[S.id]===void 0)return;let C=n[S.id];for(let L in C){let F=C[L];for(let H in F)h(F[H].object),delete F[H];delete C[L]}delete n[S.id]}function A(S){for(let C in n){let L=n[C];if(L[S.id]===void 0)continue;let F=L[S.id];for(let H in F)h(F[H].object),delete F[H];delete L[S.id]}}function R(){b(),o=!0,r!==s&&(r=s,l(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:R,resetDefaultState:b,dispose:M,releaseStatesOfGeometry:T,releaseStatesOfProgram:A,initAttributes:m,enableAttribute:x,disableUnusedAttributes:_}}function Jx(i,e,t){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function o(l,h,f){f!==0&&(i.drawArraysInstanced(n,l,h,f),t.update(h,n,f))}function a(l,h,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,f);let d=0;for(let g=0;g<f;g++)d+=h[g];t.update(d,n,1)}function c(l,h,f,u){if(f===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<l.length;g++)o(l[g],h[g],u[g]);else{d.multiDrawArraysInstancedWEBGL(n,l,0,h,0,u,0,f);let g=0;for(let m=0;m<f;m++)g+=h[m]*u[m];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function $x(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(A){return!(A!==Xn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){let R=A===Ns&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==bi&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==ni&&!R)}function c(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let f=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_TEXTURE_SIZE),x=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),M=g>0,T=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:g,maxTextureSize:m,maxCubemapSize:x,maxAttributes:p,maxVertexUniforms:_,maxVaryings:v,maxFragmentUniforms:y,vertexTextures:M,maxSamples:T}}function Qx(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Ci,a=new at,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||s;return s=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){t=h(f,u,0)},this.setState=function(f,u,d){let g=f.clippingPlanes,m=f.clipIntersection,x=f.clipShadows,p=i.get(f);if(!s||g===null||g.length===0||r&&!x)r?h(null):l();else{let _=r?0:n,v=_*4,y=p.clippingState||null;c.value=y,y=h(g,u,v,d);for(let M=0;M!==v;++M)y[M]=t[M];p.clippingState=y,this.numIntersection=m?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(f,u,d,g){let m=f!==null?f.length:0,x=null;if(m!==0){if(x=c.value,g!==!0||x===null){let p=d+m*4,_=u.matrixWorldInverse;a.getNormalMatrix(_),(x===null||x.length<p)&&(x=new Float32Array(p));for(let v=0,y=d;v!==m;++v,y+=4)o.copy(f[v]).applyMatrix4(_,a),o.normal.toArray(x,y),x[y+3]=o.constant}c.value=x,c.needsUpdate=!0}return e.numPlanes=m,e.numIntersection=0,x}}function e_(i){let e=new WeakMap;function t(o,a){return a===Vc?o.mapping=cr:a===Hc&&(o.mapping=lr),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Vc||a===Hc)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new vc(c.height);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var co=4,ap=[.125,.215,.35,.446,.526,.582],mr=20,sh=new ar,cp=new ke,rh=null,oh=0,ah=0,ch=!1,pr=(1+Math.sqrt(5))/2,ao=1/pr,lp=[new Y(-pr,ao,0),new Y(pr,ao,0),new Y(-ao,0,pr),new Y(ao,0,pr),new Y(0,pr,-ao),new Y(0,pr,ao),new Y(-1,1,-1),new Y(1,1,-1),new Y(-1,1,1),new Y(1,1,1)],t_=new Y,Rl=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=t_}=r;rh=this._renderer.getRenderTarget(),oh=this._renderer.getActiveCubeFace(),ah=this._renderer.getActiveMipmapLevel(),ch=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,a),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=fp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=hp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(rh,oh,ah),this._renderer.xr.enabled=ch,e.scissorTest=!1,El(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===cr||e.mapping===lr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),rh=this._renderer.getRenderTarget(),oh=this._renderer.getActiveCubeFace(),ah=this._renderer.getActiveMipmapLevel(),ch=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:fn,minFilter:fn,generateMipmaps:!1,type:Ns,format:Xn,colorSpace:dn,depthBuffer:!1},s=up(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=up(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=n_(r)),this._blurMaterial=i_(r,e,t)}return s}_compileMaterial(e){let t=new mt(this._lodPlanes[0],e);this._renderer.compile(t,sh)}_sceneToCubeUV(e,t,n,s,r){let c=new Gt(90,1,t,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,u=f.autoClear,d=f.toneMapping;f.getClearColor(cp),f.toneMapping=ls,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(s),f.clearDepth(),f.setRenderTarget(null));let m=new yt({name:"PMREM.Background",side:pn,depthWrite:!1,depthTest:!1}),x=new mt(new As,m),p=!1,_=e.background;_?_.isColor&&(m.color.copy(_),e.background=null,p=!0):(m.color.copy(cp),p=!0);for(let v=0;v<6;v++){let y=v%3;y===0?(c.up.set(0,l[v],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[v],r.y,r.z)):y===1?(c.up.set(0,0,l[v]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[v],r.z)):(c.up.set(0,l[v],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[v]));let M=this._cubeSize;El(s,y*M,v>2?M:0,M,M),f.setRenderTarget(s),p&&f.render(x,c),f.render(e,c)}x.geometry.dispose(),x.material.dispose(),f.toneMapping=d,f.autoClear=u,e.background=_}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===cr||e.mapping===lr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=fp()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=hp());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new mt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let c=this._cubeSize;El(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,sh)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=lp[(s-r-1)%lp.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,f=new mt(this._lodPlanes[s],l),u=l.uniforms,d=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*mr-1),m=r/g,x=isFinite(r)?1+Math.floor(h*m):mr;x>mr&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${x} samples when the maximum is set to ${mr}`);let p=[],_=0;for(let A=0;A<mr;++A){let R=A/m,b=Math.exp(-R*R/2);p.push(b),A===0?_+=b:A<x&&(_+=2*b)}for(let A=0;A<p.length;A++)p[A]=p[A]/_;u.envMap.value=e.texture,u.samples.value=x,u.weights.value=p,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);let{_lodMax:v}=this;u.dTheta.value=g,u.mipInt.value=v-n;let y=this._sizeLods[s],M=3*y*(s>v-co?s-v+co:0),T=4*(this._cubeSize-y);El(t,M,T,3*y,2*y),c.setRenderTarget(t),c.render(f,sh)}};function n_(i){let e=[],t=[],n=[],s=i,r=i-co+1+ap.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let c=1/a;o>i-co?c=ap[o-i+co-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),h=-l,f=1+l,u=[h,h,f,h,f,f,h,h,f,f,h,f],d=6,g=6,m=3,x=2,p=1,_=new Float32Array(m*g*d),v=new Float32Array(x*g*d),y=new Float32Array(p*g*d);for(let T=0;T<d;T++){let A=T%3*2/3-1,R=T>2?0:-1,b=[A,R,0,A+2/3,R,0,A+2/3,R+1,0,A,R,0,A+2/3,R+1,0,A,R+1,0];_.set(b,m*g*T),v.set(u,x*g*T);let S=[T,T,T,T,T,T];y.set(S,p*g*T)}let M=new ut;M.setAttribute("position",new zt(_,m)),M.setAttribute("uv",new zt(v,x)),M.setAttribute("faceIndex",new zt(y,p)),e.push(M),s>co&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function up(i,e,t){let n=new ei(i,e,t);return n.texture.mapping=ca,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function El(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function i_(i,e,t){let n=new Float32Array(mr),s=new Y(0,1,0);return new Qt({name:"SphericalGaussianBlur",defines:{n:mr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:_h(),fragmentShader:`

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
		`,blending:cs,depthTest:!1,depthWrite:!1})}function hp(){return new Qt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:_h(),fragmentShader:`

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
		`,blending:cs,depthTest:!1,depthWrite:!1})}function fp(){return new Qt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:_h(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:cs,depthTest:!1,depthWrite:!1})}function _h(){return`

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
	`}function s_(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===Vc||c===Hc,h=c===cr||c===lr;if(l||h){let f=e.get(a),u=f!==void 0?f.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return t===null&&(t=new Rl(i)),f=l?t.fromEquirectangular(a,f):t.fromCubemap(a,f),f.texture.pmremVersion=a.pmremVersion,e.set(a,f),f.texture;if(f!==void 0)return f.texture;{let d=a.image;return l&&d&&d.height>0||h&&d&&s(d)?(t===null&&(t=new Rl(i)),f=l?t.fromEquirectangular(a):t.fromCubemap(a),f.texture.pmremVersion=a.pmremVersion,e.set(a,f),a.addEventListener("dispose",r),f.texture):null}}}return a}function s(a){let c=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function r_(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Kr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function o_(i,e,t,n){let s={},r=new WeakMap;function o(f){let u=f.target;u.index!==null&&e.remove(u.index);for(let g in u.attributes)e.remove(u.attributes[g]);u.removeEventListener("dispose",o),delete s[u.id];let d=r.get(u);d&&(e.remove(d),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function a(f,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,t.memory.geometries++),u}function c(f){let u=f.attributes;for(let d in u)e.update(u[d],i.ARRAY_BUFFER)}function l(f){let u=[],d=f.index,g=f.attributes.position,m=0;if(d!==null){let _=d.array;m=d.version;for(let v=0,y=_.length;v<y;v+=3){let M=_[v+0],T=_[v+1],A=_[v+2];u.push(M,T,T,A,A,M)}}else if(g!==void 0){let _=g.array;m=g.version;for(let v=0,y=_.length/3-1;v<y;v+=3){let M=v+0,T=v+1,A=v+2;u.push(M,T,T,A,A,M)}}else return;let x=new(Qu(u)?ko:Bo)(u,1);x.version=m;let p=r.get(f);p&&e.remove(p),r.set(f,x)}function h(f){let u=r.get(f);if(u){let d=f.index;d!==null&&u.version<d.version&&l(f)}else l(f);return r.get(f)}return{get:a,update:c,getWireframeAttribute:h}}function a_(i,e,t){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function c(u,d){i.drawElements(n,d,r,u*o),t.update(d,n,1)}function l(u,d,g){g!==0&&(i.drawElementsInstanced(n,d,r,u*o,g),t.update(d,n,g))}function h(u,d,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,g);let x=0;for(let p=0;p<g;p++)x+=d[p];t.update(x,n,1)}function f(u,d,g,m){if(g===0)return;let x=e.get("WEBGL_multi_draw");if(x===null)for(let p=0;p<u.length;p++)l(u[p]/o,d[p],m[p]);else{x.multiDrawElementsInstancedWEBGL(n,d,0,r,u,0,m,0,g);let p=0;for(let _=0;_<g;_++)p+=d[_]*m[_];t.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function c_(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function l_(i,e,t){let n=new WeakMap,s=new _t;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(a);if(u===void 0||u.count!==f){let b=function(){A.dispose(),n.delete(a),a.removeEventListener("dispose",b)};u!==void 0&&u.texture.dispose();let d=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,x=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],v=0;d===!0&&(v=1),g===!0&&(v=2),m===!0&&(v=3);let y=a.attributes.position.count*v,M=1;y>e.maxTextureSize&&(M=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let T=new Float32Array(y*M*4*f),A=new Oo(T,y,M,f);A.type=ni,A.needsUpdate=!0;let R=v*4;for(let S=0;S<f;S++){let C=x[S],L=p[S],F=_[S],H=y*M*4*S;for(let U=0;U<C.count;U++){let P=U*R;d===!0&&(s.fromBufferAttribute(C,U),T[H+P+0]=s.x,T[H+P+1]=s.y,T[H+P+2]=s.z,T[H+P+3]=0),g===!0&&(s.fromBufferAttribute(L,U),T[H+P+4]=s.x,T[H+P+5]=s.y,T[H+P+6]=s.z,T[H+P+7]=0),m===!0&&(s.fromBufferAttribute(F,U),T[H+P+8]=s.x,T[H+P+9]=s.y,T[H+P+10]=s.z,T[H+P+11]=F.itemSize===4?s.w:1)}}u={count:f,texture:A,size:new nt(y,M)},n.set(a,u),a.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let d=0;for(let m=0;m<l.length;m++)d+=l[m];let g=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function u_(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,f=e.get(c,h);if(s.get(f)!==l&&(e.update(f),s.set(f,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let u=c.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return f}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}var Pp=new nn,dp=new Ko(1,1),Lp=new Oo,Dp=new _c,Np=new Ho,pp=[],mp=[],gp=new Float32Array(16),xp=new Float32Array(9),_p=new Float32Array(4);function uo(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=pp[s];if(r===void 0&&(r=new Float32Array(s),pp[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function sn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function rn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Il(i,e){let t=mp[e];t===void 0&&(t=new Int32Array(e),mp[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function h_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function f_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(sn(t,e))return;i.uniform2fv(this.addr,e),rn(t,e)}}function d_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(sn(t,e))return;i.uniform3fv(this.addr,e),rn(t,e)}}function p_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(sn(t,e))return;i.uniform4fv(this.addr,e),rn(t,e)}}function m_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(sn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),rn(t,e)}else{if(sn(t,n))return;_p.set(n),i.uniformMatrix2fv(this.addr,!1,_p),rn(t,n)}}function g_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(sn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),rn(t,e)}else{if(sn(t,n))return;xp.set(n),i.uniformMatrix3fv(this.addr,!1,xp),rn(t,n)}}function x_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(sn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),rn(t,e)}else{if(sn(t,n))return;gp.set(n),i.uniformMatrix4fv(this.addr,!1,gp),rn(t,n)}}function __(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function y_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(sn(t,e))return;i.uniform2iv(this.addr,e),rn(t,e)}}function v_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(sn(t,e))return;i.uniform3iv(this.addr,e),rn(t,e)}}function b_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(sn(t,e))return;i.uniform4iv(this.addr,e),rn(t,e)}}function M_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function S_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(sn(t,e))return;i.uniform2uiv(this.addr,e),rn(t,e)}}function w_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(sn(t,e))return;i.uniform3uiv(this.addr,e),rn(t,e)}}function T_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(sn(t,e))return;i.uniform4uiv(this.addr,e),rn(t,e)}}function E_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(dp.compareFunction=Ku,r=dp):r=Pp,t.setTexture2D(e||r,s)}function A_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Dp,s)}function R_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Np,s)}function C_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Lp,s)}function I_(i){switch(i){case 5126:return h_;case 35664:return f_;case 35665:return d_;case 35666:return p_;case 35674:return m_;case 35675:return g_;case 35676:return x_;case 5124:case 35670:return __;case 35667:case 35671:return y_;case 35668:case 35672:return v_;case 35669:case 35673:return b_;case 5125:return M_;case 36294:return S_;case 36295:return w_;case 36296:return T_;case 35678:case 36198:case 36298:case 36306:case 35682:return E_;case 35679:case 36299:case 36307:return A_;case 35680:case 36300:case 36308:case 36293:return R_;case 36289:case 36303:case 36311:case 36292:return C_}}function P_(i,e){i.uniform1fv(this.addr,e)}function L_(i,e){let t=uo(e,this.size,2);i.uniform2fv(this.addr,t)}function D_(i,e){let t=uo(e,this.size,3);i.uniform3fv(this.addr,t)}function N_(i,e){let t=uo(e,this.size,4);i.uniform4fv(this.addr,t)}function U_(i,e){let t=uo(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function F_(i,e){let t=uo(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function O_(i,e){let t=uo(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function z_(i,e){i.uniform1iv(this.addr,e)}function B_(i,e){i.uniform2iv(this.addr,e)}function k_(i,e){i.uniform3iv(this.addr,e)}function V_(i,e){i.uniform4iv(this.addr,e)}function H_(i,e){i.uniform1uiv(this.addr,e)}function G_(i,e){i.uniform2uiv(this.addr,e)}function W_(i,e){i.uniform3uiv(this.addr,e)}function X_(i,e){i.uniform4uiv(this.addr,e)}function q_(i,e,t){let n=this.cache,s=e.length,r=Il(t,s);sn(n,r)||(i.uniform1iv(this.addr,r),rn(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Pp,r[o])}function Y_(i,e,t){let n=this.cache,s=e.length,r=Il(t,s);sn(n,r)||(i.uniform1iv(this.addr,r),rn(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Dp,r[o])}function Z_(i,e,t){let n=this.cache,s=e.length,r=Il(t,s);sn(n,r)||(i.uniform1iv(this.addr,r),rn(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Np,r[o])}function K_(i,e,t){let n=this.cache,s=e.length,r=Il(t,s);sn(n,r)||(i.uniform1iv(this.addr,r),rn(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Lp,r[o])}function j_(i){switch(i){case 5126:return P_;case 35664:return L_;case 35665:return D_;case 35666:return N_;case 35674:return U_;case 35675:return F_;case 35676:return O_;case 5124:case 35670:return z_;case 35667:case 35671:return B_;case 35668:case 35672:return k_;case 35669:case 35673:return V_;case 5125:return H_;case 36294:return G_;case 36295:return W_;case 36296:return X_;case 35678:case 36198:case 36298:case 36306:case 35682:return q_;case 35679:case 36299:case 36307:return Y_;case 35680:case 36300:case 36308:case 36293:return Z_;case 36289:case 36303:case 36311:case 36292:return K_}}var uh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=I_(t.type)}},hh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=j_(t.type)}},fh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},lh=/(\w+)(\])?(\[|\.)?/g;function yp(i,e){i.seq.push(e),i.map[e.id]=e}function J_(i,e,t){let n=i.name,s=n.length;for(lh.lastIndex=0;;){let r=lh.exec(n),o=lh.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){yp(t,l===void 0?new uh(a,i,e):new hh(a,i,e));break}else{let f=t.map[a];f===void 0&&(f=new fh(a),yp(t,f)),t=f}}}var lo=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);J_(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function vp(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var $_=37297,Q_=0;function ey(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var bp=new at;function ty(i){dt._getMatrix(bp,dt.workingColorSpace,i);let e=`mat3( ${bp.elements.map(t=>t.toFixed(4))} )`;switch(dt.getTransfer(i)){case Uo:return[e,"LinearTransferOETF"];case St:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Mp(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+ey(i.getShaderSource(e),a)}else return r}function ny(i,e){let t=ty(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function iy(i,e){let t;switch(e){case Fd:t="Linear";break;case Od:t="Reinhard";break;case zd:t="Cineon";break;case kc:t="ACESFilmic";break;case kd:t="AgX";break;case Vd:t="Neutral";break;case Bd:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Al=new Y;function sy(){dt.getLuminanceCoefficients(Al);let i=Al.x.toFixed(4),e=Al.y.toFixed(4),t=Al.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ry(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ma).join(`
`)}function oy(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function ay(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function ma(i){return i!==""}function Sp(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function wp(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var cy=/^[ \t]*#include +<([\w\d./]+)>/gm;function dh(i){return i.replace(cy,uy)}var ly=new Map;function uy(i,e){let t=ct[e];if(t===void 0){let n=ly.get(e);if(n!==void 0)t=ct[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return dh(t)}var hy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Tp(i){return i.replace(hy,fy)}function fy(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ep(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function dy(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Uu?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===md?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===zi&&(e="SHADOWMAP_TYPE_VSM"),e}function py(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case cr:case lr:e="ENVMAP_TYPE_CUBE";break;case ca:e="ENVMAP_TYPE_CUBE_UV";break}return e}function my(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===lr&&(e="ENVMAP_MODE_REFRACTION"),e}function gy(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case zu:e="ENVMAP_BLENDING_MULTIPLY";break;case Nd:e="ENVMAP_BLENDING_MIX";break;case Ud:e="ENVMAP_BLENDING_ADD";break}return e}function xy(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function _y(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=dy(t),l=py(t),h=my(t),f=gy(t),u=xy(t),d=ry(t),g=oy(r),m=s.createProgram(),x,p,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ma).join(`
`),x.length>0&&(x+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ma).join(`
`),p.length>0&&(p+=`
`)):(x=[Ep(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ma).join(`
`),p=[Ep(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ls?"#define TONE_MAPPING":"",t.toneMapping!==ls?ct.tonemapping_pars_fragment:"",t.toneMapping!==ls?iy("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ct.colorspace_pars_fragment,ny("linearToOutputTexel",t.outputColorSpace),sy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ma).join(`
`)),o=dh(o),o=Sp(o,t),o=wp(o,t),a=dh(a),a=Sp(a,t),a=wp(a,t),o=Tp(o),a=Tp(a),t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,p=["#define varying in",t.glslVersion===Ju?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ju?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let v=_+x+o,y=_+p+a,M=vp(s,s.VERTEX_SHADER,v),T=vp(s,s.FRAGMENT_SHADER,y);s.attachShader(m,M),s.attachShader(m,T),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function A(C){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(m)||"",F=s.getShaderInfoLog(M)||"",H=s.getShaderInfoLog(T)||"",U=L.trim(),P=F.trim(),O=H.trim(),z=!0,W=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,M,T);else{let Q=Mp(s,M,"vertex"),ee=Mp(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+U+`
`+Q+`
`+ee)}else U!==""?console.warn("THREE.WebGLProgram: Program Info Log:",U):(P===""||O==="")&&(W=!1);W&&(C.diagnostics={runnable:z,programLog:U,vertexShader:{log:P,prefix:x},fragmentShader:{log:O,prefix:p}})}s.deleteShader(M),s.deleteShader(T),R=new lo(s,m),b=ay(s,m)}let R;this.getUniforms=function(){return R===void 0&&A(this),R};let b;this.getAttributes=function(){return b===void 0&&A(this),b};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(m,$_)),S},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Q_++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=M,this.fragmentShader=T,this}var yy=0,ph=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new mh(e),t.set(e,n)),n}},mh=class{constructor(e){this.id=yy++,this.code=e,this.usedTimes=0}};function vy(i,e,t,n,s,r,o){let a=new zo,c=new ph,l=new Set,h=[],f=s.logarithmicDepthBuffer,u=s.vertexTextures,d=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(b){return l.add(b),b===0?"uv":`uv${b}`}function x(b,S,C,L,F){let H=L.fog,U=F.geometry,P=b.isMeshStandardMaterial?L.environment:null,O=(b.isMeshStandardMaterial?t:e).get(b.envMap||P),z=O&&O.mapping===ca?O.image.height:null,W=g[b.type];b.precision!==null&&(d=s.getMaxPrecision(b.precision),d!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",d,"instead."));let Q=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ee=Q!==void 0?Q.length:0,re=0;U.morphAttributes.position!==void 0&&(re=1),U.morphAttributes.normal!==void 0&&(re=2),U.morphAttributes.color!==void 0&&(re=3);let k,q,j,G;if(W){let vt=Bi[W];k=vt.vertexShader,q=vt.fragmentShader}else k=b.vertexShader,q=b.fragmentShader,c.update(b),j=c.getVertexShaderID(b),G=c.getFragmentShaderID(b);let Z=i.getRenderTarget(),ae=i.state.buffers.depth.getReversed(),me=F.isInstancedMesh===!0,he=F.isBatchedMesh===!0,Ae=!!b.map,te=!!b.matcap,I=!!O,de=!!b.aoMap,w=!!b.lightMap,B=!!b.bumpMap,X=!!b.normalMap,fe=!!b.displacementMap,pe=!!b.emissiveMap,Pe=!!b.metalnessMap,Ge=!!b.roughnessMap,et=b.anisotropy>0,N=b.clearcoat>0,E=b.dispersion>0,V=b.iridescence>0,se=b.sheen>0,le=b.transmission>0,ie=et&&!!b.anisotropyMap,be=N&&!!b.clearcoatMap,ue=N&&!!b.clearcoatNormalMap,Ee=N&&!!b.clearcoatRoughnessMap,we=V&&!!b.iridescenceMap,xe=V&&!!b.iridescenceThicknessMap,Se=se&&!!b.sheenColorMap,He=se&&!!b.sheenRoughnessMap,De=!!b.specularMap,Ce=!!b.specularColorMap,Ze=!!b.specularIntensityMap,K=le&&!!b.transmissionMap,Me=le&&!!b.thicknessMap,Re=!!b.gradientMap,ze=!!b.alphaMap,ye=b.alphaTest>0,ge=!!b.alphaHash,Xe=!!b.extensions,ot=ls;b.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(ot=i.toneMapping);let Pt={shaderID:W,shaderType:b.type,shaderName:b.name,vertexShader:k,fragmentShader:q,defines:b.defines,customVertexShaderID:j,customFragmentShaderID:G,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:d,batching:he,batchingColor:he&&F._colorsTexture!==null,instancing:me,instancingColor:me&&F.instanceColor!==null,instancingMorph:me&&F.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:Z===null?i.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:dn,alphaToCoverage:!!b.alphaToCoverage,map:Ae,matcap:te,envMap:I,envMapMode:I&&O.mapping,envMapCubeUVHeight:z,aoMap:de,lightMap:w,bumpMap:B,normalMap:X,displacementMap:u&&fe,emissiveMap:pe,normalMapObjectSpace:X&&b.normalMapType===qd,normalMapTangentSpace:X&&b.normalMapType===Zu,metalnessMap:Pe,roughnessMap:Ge,anisotropy:et,anisotropyMap:ie,clearcoat:N,clearcoatMap:be,clearcoatNormalMap:ue,clearcoatRoughnessMap:Ee,dispersion:E,iridescence:V,iridescenceMap:we,iridescenceThicknessMap:xe,sheen:se,sheenColorMap:Se,sheenRoughnessMap:He,specularMap:De,specularColorMap:Ce,specularIntensityMap:Ze,transmission:le,transmissionMap:K,thicknessMap:Me,gradientMap:Re,opaque:b.transparent===!1&&b.blending===Zs&&b.alphaToCoverage===!1,alphaMap:ze,alphaTest:ye,alphaHash:ge,combine:b.combine,mapUv:Ae&&m(b.map.channel),aoMapUv:de&&m(b.aoMap.channel),lightMapUv:w&&m(b.lightMap.channel),bumpMapUv:B&&m(b.bumpMap.channel),normalMapUv:X&&m(b.normalMap.channel),displacementMapUv:fe&&m(b.displacementMap.channel),emissiveMapUv:pe&&m(b.emissiveMap.channel),metalnessMapUv:Pe&&m(b.metalnessMap.channel),roughnessMapUv:Ge&&m(b.roughnessMap.channel),anisotropyMapUv:ie&&m(b.anisotropyMap.channel),clearcoatMapUv:be&&m(b.clearcoatMap.channel),clearcoatNormalMapUv:ue&&m(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ee&&m(b.clearcoatRoughnessMap.channel),iridescenceMapUv:we&&m(b.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&m(b.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&m(b.sheenColorMap.channel),sheenRoughnessMapUv:He&&m(b.sheenRoughnessMap.channel),specularMapUv:De&&m(b.specularMap.channel),specularColorMapUv:Ce&&m(b.specularColorMap.channel),specularIntensityMapUv:Ze&&m(b.specularIntensityMap.channel),transmissionMapUv:K&&m(b.transmissionMap.channel),thicknessMapUv:Me&&m(b.thicknessMap.channel),alphaMapUv:ze&&m(b.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(X||et),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!U.attributes.uv&&(Ae||ze),fog:!!H,useFog:b.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:b.flatShading===!0&&b.wireframe===!1,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:ae,skinning:F.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:re,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:ot,decodeVideoTexture:Ae&&b.map.isVideoTexture===!0&&dt.getTransfer(b.map.colorSpace)===St,decodeVideoTextureEmissive:pe&&b.emissiveMap.isVideoTexture===!0&&dt.getTransfer(b.emissiveMap.colorSpace)===St,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===ln,flipSided:b.side===pn,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Xe&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xe&&b.extensions.multiDraw===!0||he)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Pt.vertexUv1s=l.has(1),Pt.vertexUv2s=l.has(2),Pt.vertexUv3s=l.has(3),l.clear(),Pt}function p(b){let S=[];if(b.shaderID?S.push(b.shaderID):(S.push(b.customVertexShaderID),S.push(b.customFragmentShaderID)),b.defines!==void 0)for(let C in b.defines)S.push(C),S.push(b.defines[C]);return b.isRawShaderMaterial===!1&&(_(S,b),v(S,b),S.push(i.outputColorSpace)),S.push(b.customProgramCacheKey),S.join()}function _(b,S){b.push(S.precision),b.push(S.outputColorSpace),b.push(S.envMapMode),b.push(S.envMapCubeUVHeight),b.push(S.mapUv),b.push(S.alphaMapUv),b.push(S.lightMapUv),b.push(S.aoMapUv),b.push(S.bumpMapUv),b.push(S.normalMapUv),b.push(S.displacementMapUv),b.push(S.emissiveMapUv),b.push(S.metalnessMapUv),b.push(S.roughnessMapUv),b.push(S.anisotropyMapUv),b.push(S.clearcoatMapUv),b.push(S.clearcoatNormalMapUv),b.push(S.clearcoatRoughnessMapUv),b.push(S.iridescenceMapUv),b.push(S.iridescenceThicknessMapUv),b.push(S.sheenColorMapUv),b.push(S.sheenRoughnessMapUv),b.push(S.specularMapUv),b.push(S.specularColorMapUv),b.push(S.specularIntensityMapUv),b.push(S.transmissionMapUv),b.push(S.thicknessMapUv),b.push(S.combine),b.push(S.fogExp2),b.push(S.sizeAttenuation),b.push(S.morphTargetsCount),b.push(S.morphAttributeCount),b.push(S.numDirLights),b.push(S.numPointLights),b.push(S.numSpotLights),b.push(S.numSpotLightMaps),b.push(S.numHemiLights),b.push(S.numRectAreaLights),b.push(S.numDirLightShadows),b.push(S.numPointLightShadows),b.push(S.numSpotLightShadows),b.push(S.numSpotLightShadowsWithMaps),b.push(S.numLightProbes),b.push(S.shadowMapType),b.push(S.toneMapping),b.push(S.numClippingPlanes),b.push(S.numClipIntersection),b.push(S.depthPacking)}function v(b,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),S.gradientMap&&a.enable(22),b.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),b.push(a.mask)}function y(b){let S=g[b.type],C;if(S){let L=Bi[S];C=ip.clone(L.uniforms)}else C=b.uniforms;return C}function M(b,S){let C;for(let L=0,F=h.length;L<F;L++){let H=h[L];if(H.cacheKey===S){C=H,++C.usedTimes;break}}return C===void 0&&(C=new _y(i,S,b,r),h.push(C)),C}function T(b){if(--b.usedTimes===0){let S=h.indexOf(b);h[S]=h[h.length-1],h.pop(),b.destroy()}}function A(b){c.remove(b)}function R(){c.dispose()}return{getParameters:x,getProgramCacheKey:p,getUniforms:y,acquireProgram:M,releaseProgram:T,releaseShaderCache:A,programs:h,dispose:R}}function by(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function My(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Ap(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Rp(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(f,u,d,g,m,x){let p=i[e];return p===void 0?(p={id:f.id,object:f,geometry:u,material:d,groupOrder:g,renderOrder:f.renderOrder,z:m,group:x},i[e]=p):(p.id=f.id,p.object=f,p.geometry=u,p.material=d,p.groupOrder=g,p.renderOrder=f.renderOrder,p.z=m,p.group=x),e++,p}function a(f,u,d,g,m,x){let p=o(f,u,d,g,m,x);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):t.push(p)}function c(f,u,d,g,m,x){let p=o(f,u,d,g,m,x);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):t.unshift(p)}function l(f,u){t.length>1&&t.sort(f||My),n.length>1&&n.sort(u||Ap),s.length>1&&s.sort(u||Ap)}function h(){for(let f=e,u=i.length;f<u;f++){let d=i[f];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function Sy(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new Rp,i.set(n,[o])):s>=r.length?(o=new Rp,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function wy(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new Y,color:new ke};break;case"SpotLight":t={position:new Y,direction:new Y,color:new ke,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new Y,color:new ke,distance:0,decay:0};break;case"HemisphereLight":t={direction:new Y,skyColor:new ke,groundColor:new ke};break;case"RectAreaLight":t={color:new ke,position:new Y,halfWidth:new Y,halfHeight:new Y};break}return i[e.id]=t,t}}}function Ty(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Ey=0;function Ay(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Ry(i){let e=new wy,t=Ty(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new Y);let s=new Y,r=new qe,o=new qe;function a(l){let h=0,f=0,u=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let d=0,g=0,m=0,x=0,p=0,_=0,v=0,y=0,M=0,T=0,A=0;l.sort(Ay);for(let b=0,S=l.length;b<S;b++){let C=l[b],L=C.color,F=C.intensity,H=C.distance,U=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=L.r*F,f+=L.g*F,u+=L.b*F;else if(C.isLightProbe){for(let P=0;P<9;P++)n.probe[P].addScaledVector(C.sh.coefficients[P],F);A++}else if(C.isDirectionalLight){let P=e.get(C);if(P.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let O=C.shadow,z=t.get(C);z.shadowIntensity=O.intensity,z.shadowBias=O.bias,z.shadowNormalBias=O.normalBias,z.shadowRadius=O.radius,z.shadowMapSize=O.mapSize,n.directionalShadow[d]=z,n.directionalShadowMap[d]=U,n.directionalShadowMatrix[d]=C.shadow.matrix,_++}n.directional[d]=P,d++}else if(C.isSpotLight){let P=e.get(C);P.position.setFromMatrixPosition(C.matrixWorld),P.color.copy(L).multiplyScalar(F),P.distance=H,P.coneCos=Math.cos(C.angle),P.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),P.decay=C.decay,n.spot[m]=P;let O=C.shadow;if(C.map&&(n.spotLightMap[M]=C.map,M++,O.updateMatrices(C),C.castShadow&&T++),n.spotLightMatrix[m]=O.matrix,C.castShadow){let z=t.get(C);z.shadowIntensity=O.intensity,z.shadowBias=O.bias,z.shadowNormalBias=O.normalBias,z.shadowRadius=O.radius,z.shadowMapSize=O.mapSize,n.spotShadow[m]=z,n.spotShadowMap[m]=U,y++}m++}else if(C.isRectAreaLight){let P=e.get(C);P.color.copy(L).multiplyScalar(F),P.halfWidth.set(C.width*.5,0,0),P.halfHeight.set(0,C.height*.5,0),n.rectArea[x]=P,x++}else if(C.isPointLight){let P=e.get(C);if(P.color.copy(C.color).multiplyScalar(C.intensity),P.distance=C.distance,P.decay=C.decay,C.castShadow){let O=C.shadow,z=t.get(C);z.shadowIntensity=O.intensity,z.shadowBias=O.bias,z.shadowNormalBias=O.normalBias,z.shadowRadius=O.radius,z.shadowMapSize=O.mapSize,z.shadowCameraNear=O.camera.near,z.shadowCameraFar=O.camera.far,n.pointShadow[g]=z,n.pointShadowMap[g]=U,n.pointShadowMatrix[g]=C.shadow.matrix,v++}n.point[g]=P,g++}else if(C.isHemisphereLight){let P=e.get(C);P.skyColor.copy(C.color).multiplyScalar(F),P.groundColor.copy(C.groundColor).multiplyScalar(F),n.hemi[p]=P,p++}}x>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ne.LTC_FLOAT_1,n.rectAreaLTC2=Ne.LTC_FLOAT_2):(n.rectAreaLTC1=Ne.LTC_HALF_1,n.rectAreaLTC2=Ne.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let R=n.hash;(R.directionalLength!==d||R.pointLength!==g||R.spotLength!==m||R.rectAreaLength!==x||R.hemiLength!==p||R.numDirectionalShadows!==_||R.numPointShadows!==v||R.numSpotShadows!==y||R.numSpotMaps!==M||R.numLightProbes!==A)&&(n.directional.length=d,n.spot.length=m,n.rectArea.length=x,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=y+M-T,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=A,R.directionalLength=d,R.pointLength=g,R.spotLength=m,R.rectAreaLength=x,R.hemiLength=p,R.numDirectionalShadows=_,R.numPointShadows=v,R.numSpotShadows=y,R.numSpotMaps=M,R.numLightProbes=A,n.version=Ey++)}function c(l,h){let f=0,u=0,d=0,g=0,m=0,x=h.matrixWorldInverse;for(let p=0,_=l.length;p<_;p++){let v=l[p];if(v.isDirectionalLight){let y=n.directional[f];y.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(x),f++}else if(v.isSpotLight){let y=n.spot[d];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(x),y.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(x),d++}else if(v.isRectAreaLight){let y=n.rectArea[g];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(x),o.identity(),r.copy(v.matrixWorld),r.premultiply(x),o.extractRotation(r),y.halfWidth.set(v.width*.5,0,0),y.halfHeight.set(0,v.height*.5,0),y.halfWidth.applyMatrix4(o),y.halfHeight.applyMatrix4(o),g++}else if(v.isPointLight){let y=n.point[u];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(x),u++}else if(v.isHemisphereLight){let y=n.hemi[m];y.direction.setFromMatrixPosition(v.matrixWorld),y.direction.transformDirection(x),m++}}}return{setup:a,setupView:c,state:n}}function Cp(i){let e=new Ry(i),t=[],n=[];function s(h){l.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function Cy(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Cp(i),e.set(s,[a])):r>=o.length?(a=new Cp(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Iy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Py=`uniform sampler2D shadow_pass;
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
}`;function Ly(i,e,t){let n=new Ps,s=new nt,r=new nt,o=new _t,a=new wc({depthPacking:Xd}),c=new Tc,l={},h=t.maxTextureSize,f={[gi]:pn,[pn]:gi,[ln]:ln},u=new Qt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new nt},radius:{value:4}},vertexShader:Iy,fragmentShader:Py}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let g=new ut;g.setAttribute("position",new zt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let m=new mt(g,u),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Uu;let p=this.type;this.render=function(T,A,R){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||T.length===0)return;let b=i.getRenderTarget(),S=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),L=i.state;L.setBlending(cs),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let F=p!==zi&&this.type===zi,H=p===zi&&this.type!==zi;for(let U=0,P=T.length;U<P;U++){let O=T[U],z=O.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",O,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);let W=z.getFrameExtents();if(s.multiply(W),r.copy(z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/W.x),s.x=r.x*W.x,z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/W.y),s.y=r.y*W.y,z.mapSize.y=r.y)),z.map===null||F===!0||H===!0){let ee=this.type!==zi?{minFilter:hn,magFilter:hn}:{};z.map!==null&&z.map.dispose(),z.map=new ei(s.x,s.y,ee),z.map.texture.name=O.name+".shadowMap",z.camera.updateProjectionMatrix()}i.setRenderTarget(z.map),i.clear();let Q=z.getViewportCount();for(let ee=0;ee<Q;ee++){let re=z.getViewport(ee);o.set(r.x*re.x,r.y*re.y,r.x*re.z,r.y*re.w),L.viewport(o),z.updateMatrices(O,ee),n=z.getFrustum(),y(A,R,z.camera,O,this.type)}z.isPointLightShadow!==!0&&this.type===zi&&_(z,R),z.needsUpdate=!1}p=this.type,x.needsUpdate=!1,i.setRenderTarget(b,S,C)};function _(T,A){let R=e.update(m);u.defines.VSM_SAMPLES!==T.blurSamples&&(u.defines.VSM_SAMPLES=T.blurSamples,d.defines.VSM_SAMPLES=T.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new ei(s.x,s.y)),u.uniforms.shadow_pass.value=T.map.texture,u.uniforms.resolution.value=T.mapSize,u.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(A,null,R,u,m,null),d.uniforms.shadow_pass.value=T.mapPass.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(A,null,R,d,m,null)}function v(T,A,R,b){let S=null,C=R.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(C!==void 0)S=C;else if(S=R.isPointLight===!0?c:a,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let L=S.uuid,F=A.uuid,H=l[L];H===void 0&&(H={},l[L]=H);let U=H[F];U===void 0&&(U=S.clone(),H[F]=U,A.addEventListener("dispose",M)),S=U}if(S.visible=A.visible,S.wireframe=A.wireframe,b===zi?S.side=A.shadowSide!==null?A.shadowSide:A.side:S.side=A.shadowSide!==null?A.shadowSide:f[A.side],S.alphaMap=A.alphaMap,S.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,S.map=A.map,S.clipShadows=A.clipShadows,S.clippingPlanes=A.clippingPlanes,S.clipIntersection=A.clipIntersection,S.displacementMap=A.displacementMap,S.displacementScale=A.displacementScale,S.displacementBias=A.displacementBias,S.wireframeLinewidth=A.wireframeLinewidth,S.linewidth=A.linewidth,R.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let L=i.properties.get(S);L.light=R}return S}function y(T,A,R,b,S){if(T.visible===!1)return;if(T.layers.test(A.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&S===zi)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,T.matrixWorld);let F=e.update(T),H=T.material;if(Array.isArray(H)){let U=F.groups;for(let P=0,O=U.length;P<O;P++){let z=U[P],W=H[z.materialIndex];if(W&&W.visible){let Q=v(T,W,b,S);T.onBeforeShadow(i,T,A,R,F,Q,z),i.renderBufferDirect(R,null,F,Q,T,z),T.onAfterShadow(i,T,A,R,F,Q,z)}}}else if(H.visible){let U=v(T,H,b,S);T.onBeforeShadow(i,T,A,R,F,U,null),i.renderBufferDirect(R,null,F,U,T,null),T.onAfterShadow(i,T,A,R,F,U,null)}}let L=T.children;for(let F=0,H=L.length;F<H;F++)y(L[F],A,R,b,S)}function M(T){T.target.removeEventListener("dispose",M);for(let R in l){let b=l[R],S=T.target.uuid;S in b&&(b[S].dispose(),delete b[S])}}}var Dy={[Dc]:Nc,[Uc]:zc,[Fc]:Bc,[Ks]:Oc,[Nc]:Dc,[zc]:Uc,[Bc]:Fc,[Oc]:Ks};function Ny(i,e){function t(){let K=!1,Me=new _t,Re=null,ze=new _t(0,0,0,0);return{setMask:function(ye){Re!==ye&&!K&&(i.colorMask(ye,ye,ye,ye),Re=ye)},setLocked:function(ye){K=ye},setClear:function(ye,ge,Xe,ot,Pt){Pt===!0&&(ye*=ot,ge*=ot,Xe*=ot),Me.set(ye,ge,Xe,ot),ze.equals(Me)===!1&&(i.clearColor(ye,ge,Xe,ot),ze.copy(Me))},reset:function(){K=!1,Re=null,ze.set(-1,0,0,0)}}}function n(){let K=!1,Me=!1,Re=null,ze=null,ye=null;return{setReversed:function(ge){if(Me!==ge){let Xe=e.get("EXT_clip_control");ge?Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.ZERO_TO_ONE_EXT):Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.NEGATIVE_ONE_TO_ONE_EXT),Me=ge;let ot=ye;ye=null,this.setClear(ot)}},getReversed:function(){return Me},setTest:function(ge){ge?Z(i.DEPTH_TEST):ae(i.DEPTH_TEST)},setMask:function(ge){Re!==ge&&!K&&(i.depthMask(ge),Re=ge)},setFunc:function(ge){if(Me&&(ge=Dy[ge]),ze!==ge){switch(ge){case Dc:i.depthFunc(i.NEVER);break;case Nc:i.depthFunc(i.ALWAYS);break;case Uc:i.depthFunc(i.LESS);break;case Ks:i.depthFunc(i.LEQUAL);break;case Fc:i.depthFunc(i.EQUAL);break;case Oc:i.depthFunc(i.GEQUAL);break;case zc:i.depthFunc(i.GREATER);break;case Bc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ze=ge}},setLocked:function(ge){K=ge},setClear:function(ge){ye!==ge&&(Me&&(ge=1-ge),i.clearDepth(ge),ye=ge)},reset:function(){K=!1,Re=null,ze=null,ye=null,Me=!1}}}function s(){let K=!1,Me=null,Re=null,ze=null,ye=null,ge=null,Xe=null,ot=null,Pt=null;return{setTest:function(vt){K||(vt?Z(i.STENCIL_TEST):ae(i.STENCIL_TEST))},setMask:function(vt){Me!==vt&&!K&&(i.stencilMask(vt),Me=vt)},setFunc:function(vt,Yi,Ri){(Re!==vt||ze!==Yi||ye!==Ri)&&(i.stencilFunc(vt,Yi,Ri),Re=vt,ze=Yi,ye=Ri)},setOp:function(vt,Yi,Ri){(ge!==vt||Xe!==Yi||ot!==Ri)&&(i.stencilOp(vt,Yi,Ri),ge=vt,Xe=Yi,ot=Ri)},setLocked:function(vt){K=vt},setClear:function(vt){Pt!==vt&&(i.clearStencil(vt),Pt=vt)},reset:function(){K=!1,Me=null,Re=null,ze=null,ye=null,ge=null,Xe=null,ot=null,Pt=null}}}let r=new t,o=new n,a=new s,c=new WeakMap,l=new WeakMap,h={},f={},u=new WeakMap,d=[],g=null,m=!1,x=null,p=null,_=null,v=null,y=null,M=null,T=null,A=new ke(0,0,0),R=0,b=!1,S=null,C=null,L=null,F=null,H=null,U=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),P=!1,O=0,z=i.getParameter(i.VERSION);z.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(z)[1]),P=O>=1):z.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),P=O>=2);let W=null,Q={},ee=i.getParameter(i.SCISSOR_BOX),re=i.getParameter(i.VIEWPORT),k=new _t().fromArray(ee),q=new _t().fromArray(re);function j(K,Me,Re,ze){let ye=new Uint8Array(4),ge=i.createTexture();i.bindTexture(K,ge),i.texParameteri(K,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(K,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Xe=0;Xe<Re;Xe++)K===i.TEXTURE_3D||K===i.TEXTURE_2D_ARRAY?i.texImage3D(Me,0,i.RGBA,1,1,ze,0,i.RGBA,i.UNSIGNED_BYTE,ye):i.texImage2D(Me+Xe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ye);return ge}let G={};G[i.TEXTURE_2D]=j(i.TEXTURE_2D,i.TEXTURE_2D,1),G[i.TEXTURE_CUBE_MAP]=j(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),G[i.TEXTURE_2D_ARRAY]=j(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),G[i.TEXTURE_3D]=j(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Z(i.DEPTH_TEST),o.setFunc(Ks),B(!1),X(Nu),Z(i.CULL_FACE),de(cs);function Z(K){h[K]!==!0&&(i.enable(K),h[K]=!0)}function ae(K){h[K]!==!1&&(i.disable(K),h[K]=!1)}function me(K,Me){return f[K]!==Me?(i.bindFramebuffer(K,Me),f[K]=Me,K===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=Me),K===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=Me),!0):!1}function he(K,Me){let Re=d,ze=!1;if(K){Re=u.get(Me),Re===void 0&&(Re=[],u.set(Me,Re));let ye=K.textures;if(Re.length!==ye.length||Re[0]!==i.COLOR_ATTACHMENT0){for(let ge=0,Xe=ye.length;ge<Xe;ge++)Re[ge]=i.COLOR_ATTACHMENT0+ge;Re.length=ye.length,ze=!0}}else Re[0]!==i.BACK&&(Re[0]=i.BACK,ze=!0);ze&&i.drawBuffers(Re)}function Ae(K){return g!==K?(i.useProgram(K),g=K,!0):!1}let te={[Es]:i.FUNC_ADD,[xd]:i.FUNC_SUBTRACT,[_d]:i.FUNC_REVERSE_SUBTRACT};te[yd]=i.MIN,te[vd]=i.MAX;let I={[bd]:i.ZERO,[Md]:i.ONE,[Sd]:i.SRC_COLOR,[dc]:i.SRC_ALPHA,[Cd]:i.SRC_ALPHA_SATURATE,[Ad]:i.DST_COLOR,[Td]:i.DST_ALPHA,[wd]:i.ONE_MINUS_SRC_COLOR,[pc]:i.ONE_MINUS_SRC_ALPHA,[Rd]:i.ONE_MINUS_DST_COLOR,[Ed]:i.ONE_MINUS_DST_ALPHA,[Id]:i.CONSTANT_COLOR,[Pd]:i.ONE_MINUS_CONSTANT_COLOR,[Ld]:i.CONSTANT_ALPHA,[Dd]:i.ONE_MINUS_CONSTANT_ALPHA};function de(K,Me,Re,ze,ye,ge,Xe,ot,Pt,vt){if(K===cs){m===!0&&(ae(i.BLEND),m=!1);return}if(m===!1&&(Z(i.BLEND),m=!0),K!==gd){if(K!==x||vt!==b){if((p!==Es||y!==Es)&&(i.blendEquation(i.FUNC_ADD),p=Es,y=Es),vt)switch(K){case Zs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case yi:i.blendFunc(i.ONE,i.ONE);break;case Fu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ou:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",K);break}else switch(K){case Zs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case yi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Fu:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ou:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",K);break}_=null,v=null,M=null,T=null,A.set(0,0,0),R=0,x=K,b=vt}return}ye=ye||Me,ge=ge||Re,Xe=Xe||ze,(Me!==p||ye!==y)&&(i.blendEquationSeparate(te[Me],te[ye]),p=Me,y=ye),(Re!==_||ze!==v||ge!==M||Xe!==T)&&(i.blendFuncSeparate(I[Re],I[ze],I[ge],I[Xe]),_=Re,v=ze,M=ge,T=Xe),(ot.equals(A)===!1||Pt!==R)&&(i.blendColor(ot.r,ot.g,ot.b,Pt),A.copy(ot),R=Pt),x=K,b=!1}function w(K,Me){K.side===ln?ae(i.CULL_FACE):Z(i.CULL_FACE);let Re=K.side===pn;Me&&(Re=!Re),B(Re),K.blending===Zs&&K.transparent===!1?de(cs):de(K.blending,K.blendEquation,K.blendSrc,K.blendDst,K.blendEquationAlpha,K.blendSrcAlpha,K.blendDstAlpha,K.blendColor,K.blendAlpha,K.premultipliedAlpha),o.setFunc(K.depthFunc),o.setTest(K.depthTest),o.setMask(K.depthWrite),r.setMask(K.colorWrite);let ze=K.stencilWrite;a.setTest(ze),ze&&(a.setMask(K.stencilWriteMask),a.setFunc(K.stencilFunc,K.stencilRef,K.stencilFuncMask),a.setOp(K.stencilFail,K.stencilZFail,K.stencilZPass)),pe(K.polygonOffset,K.polygonOffsetFactor,K.polygonOffsetUnits),K.alphaToCoverage===!0?Z(i.SAMPLE_ALPHA_TO_COVERAGE):ae(i.SAMPLE_ALPHA_TO_COVERAGE)}function B(K){S!==K&&(K?i.frontFace(i.CW):i.frontFace(i.CCW),S=K)}function X(K){K!==dd?(Z(i.CULL_FACE),K!==C&&(K===Nu?i.cullFace(i.BACK):K===pd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ae(i.CULL_FACE),C=K}function fe(K){K!==L&&(P&&i.lineWidth(K),L=K)}function pe(K,Me,Re){K?(Z(i.POLYGON_OFFSET_FILL),(F!==Me||H!==Re)&&(i.polygonOffset(Me,Re),F=Me,H=Re)):ae(i.POLYGON_OFFSET_FILL)}function Pe(K){K?Z(i.SCISSOR_TEST):ae(i.SCISSOR_TEST)}function Ge(K){K===void 0&&(K=i.TEXTURE0+U-1),W!==K&&(i.activeTexture(K),W=K)}function et(K,Me,Re){Re===void 0&&(W===null?Re=i.TEXTURE0+U-1:Re=W);let ze=Q[Re];ze===void 0&&(ze={type:void 0,texture:void 0},Q[Re]=ze),(ze.type!==K||ze.texture!==Me)&&(W!==Re&&(i.activeTexture(Re),W=Re),i.bindTexture(K,Me||G[K]),ze.type=K,ze.texture=Me)}function N(){let K=Q[W];K!==void 0&&K.type!==void 0&&(i.bindTexture(K.type,null),K.type=void 0,K.texture=void 0)}function E(){try{i.compressedTexImage2D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function V(){try{i.compressedTexImage3D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function se(){try{i.texSubImage2D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function le(){try{i.texSubImage3D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function ie(){try{i.compressedTexSubImage2D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function be(){try{i.compressedTexSubImage3D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function ue(){try{i.texStorage2D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function Ee(){try{i.texStorage3D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function we(){try{i.texImage2D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function xe(){try{i.texImage3D(...arguments)}catch(K){console.error("THREE.WebGLState:",K)}}function Se(K){k.equals(K)===!1&&(i.scissor(K.x,K.y,K.z,K.w),k.copy(K))}function He(K){q.equals(K)===!1&&(i.viewport(K.x,K.y,K.z,K.w),q.copy(K))}function De(K,Me){let Re=l.get(Me);Re===void 0&&(Re=new WeakMap,l.set(Me,Re));let ze=Re.get(K);ze===void 0&&(ze=i.getUniformBlockIndex(Me,K.name),Re.set(K,ze))}function Ce(K,Me){let ze=l.get(Me).get(K);c.get(Me)!==ze&&(i.uniformBlockBinding(Me,ze,K.__bindingPointIndex),c.set(Me,ze))}function Ze(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},W=null,Q={},f={},u=new WeakMap,d=[],g=null,m=!1,x=null,p=null,_=null,v=null,y=null,M=null,T=null,A=new ke(0,0,0),R=0,b=!1,S=null,C=null,L=null,F=null,H=null,k.set(0,0,i.canvas.width,i.canvas.height),q.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Z,disable:ae,bindFramebuffer:me,drawBuffers:he,useProgram:Ae,setBlending:de,setMaterial:w,setFlipSided:B,setCullFace:X,setLineWidth:fe,setPolygonOffset:pe,setScissorTest:Pe,activeTexture:Ge,bindTexture:et,unbindTexture:N,compressedTexImage2D:E,compressedTexImage3D:V,texImage2D:we,texImage3D:xe,updateUBOMapping:De,uniformBlockBinding:Ce,texStorage2D:ue,texStorage3D:Ee,texSubImage2D:se,texSubImage3D:le,compressedTexSubImage2D:ie,compressedTexSubImage3D:be,scissor:Se,viewport:He,reset:Ze}}function Uy(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new nt,h=new WeakMap,f,u=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(N,E){return d?new OffscreenCanvas(N,E):Zr("canvas")}function m(N,E,V){let se=1,le=et(N);if((le.width>V||le.height>V)&&(se=V/Math.max(le.width,le.height)),se<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){let ie=Math.floor(se*le.width),be=Math.floor(se*le.height);f===void 0&&(f=g(ie,be));let ue=E?g(ie,be):f;return ue.width=ie,ue.height=be,ue.getContext("2d").drawImage(N,0,0,ie,be),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+le.width+"x"+le.height+") to ("+ie+"x"+be+")."),ue}else return"data"in N&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+le.width+"x"+le.height+")."),N;return N}function x(N){return N.generateMipmaps}function p(N){i.generateMipmap(N)}function _(N){return N.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?i.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function v(N,E,V,se,le=!1){if(N!==null){if(i[N]!==void 0)return i[N];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let ie=E;if(E===i.RED&&(V===i.FLOAT&&(ie=i.R32F),V===i.HALF_FLOAT&&(ie=i.R16F),V===i.UNSIGNED_BYTE&&(ie=i.R8)),E===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(ie=i.R8UI),V===i.UNSIGNED_SHORT&&(ie=i.R16UI),V===i.UNSIGNED_INT&&(ie=i.R32UI),V===i.BYTE&&(ie=i.R8I),V===i.SHORT&&(ie=i.R16I),V===i.INT&&(ie=i.R32I)),E===i.RG&&(V===i.FLOAT&&(ie=i.RG32F),V===i.HALF_FLOAT&&(ie=i.RG16F),V===i.UNSIGNED_BYTE&&(ie=i.RG8)),E===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(ie=i.RG8UI),V===i.UNSIGNED_SHORT&&(ie=i.RG16UI),V===i.UNSIGNED_INT&&(ie=i.RG32UI),V===i.BYTE&&(ie=i.RG8I),V===i.SHORT&&(ie=i.RG16I),V===i.INT&&(ie=i.RG32I)),E===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(ie=i.RGB8UI),V===i.UNSIGNED_SHORT&&(ie=i.RGB16UI),V===i.UNSIGNED_INT&&(ie=i.RGB32UI),V===i.BYTE&&(ie=i.RGB8I),V===i.SHORT&&(ie=i.RGB16I),V===i.INT&&(ie=i.RGB32I)),E===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(ie=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(ie=i.RGBA16UI),V===i.UNSIGNED_INT&&(ie=i.RGBA32UI),V===i.BYTE&&(ie=i.RGBA8I),V===i.SHORT&&(ie=i.RGBA16I),V===i.INT&&(ie=i.RGBA32I)),E===i.RGB&&(V===i.UNSIGNED_INT_5_9_9_9_REV&&(ie=i.RGB9_E5),V===i.UNSIGNED_INT_10F_11F_11F_REV&&(ie=i.R11F_G11F_B10F)),E===i.RGBA){let be=le?Uo:dt.getTransfer(se);V===i.FLOAT&&(ie=i.RGBA32F),V===i.HALF_FLOAT&&(ie=i.RGBA16F),V===i.UNSIGNED_BYTE&&(ie=be===St?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&(ie=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(ie=i.RGB5_A1)}return(ie===i.R16F||ie===i.R32F||ie===i.RG16F||ie===i.RG32F||ie===i.RGBA16F||ie===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ie}function y(N,E){let V;return N?E===null||E===Ds||E===so?V=i.DEPTH24_STENCIL8:E===ni?V=i.DEPTH32F_STENCIL8:E===io&&(V=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Ds||E===so?V=i.DEPTH_COMPONENT24:E===ni?V=i.DEPTH_COMPONENT32F:E===io&&(V=i.DEPTH_COMPONENT16),V}function M(N,E){return x(N)===!0||N.isFramebufferTexture&&N.minFilter!==hn&&N.minFilter!==fn?Math.log2(Math.max(E.width,E.height))+1:N.mipmaps!==void 0&&N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?E.mipmaps.length:1}function T(N){let E=N.target;E.removeEventListener("dispose",T),R(E),E.isVideoTexture&&h.delete(E)}function A(N){let E=N.target;E.removeEventListener("dispose",A),S(E)}function R(N){let E=n.get(N);if(E.__webglInit===void 0)return;let V=N.source,se=u.get(V);if(se){let le=se[E.__cacheKey];le.usedTimes--,le.usedTimes===0&&b(N),Object.keys(se).length===0&&u.delete(V)}n.remove(N)}function b(N){let E=n.get(N);i.deleteTexture(E.__webglTexture);let V=N.source,se=u.get(V);delete se[E.__cacheKey],o.memory.textures--}function S(N){let E=n.get(N);if(N.depthTexture&&(N.depthTexture.dispose(),n.remove(N.depthTexture)),N.isWebGLCubeRenderTarget)for(let se=0;se<6;se++){if(Array.isArray(E.__webglFramebuffer[se]))for(let le=0;le<E.__webglFramebuffer[se].length;le++)i.deleteFramebuffer(E.__webglFramebuffer[se][le]);else i.deleteFramebuffer(E.__webglFramebuffer[se]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[se])}else{if(Array.isArray(E.__webglFramebuffer))for(let se=0;se<E.__webglFramebuffer.length;se++)i.deleteFramebuffer(E.__webglFramebuffer[se]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let se=0;se<E.__webglColorRenderbuffer.length;se++)E.__webglColorRenderbuffer[se]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[se]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let V=N.textures;for(let se=0,le=V.length;se<le;se++){let ie=n.get(V[se]);ie.__webglTexture&&(i.deleteTexture(ie.__webglTexture),o.memory.textures--),n.remove(V[se])}n.remove(N)}let C=0;function L(){C=0}function F(){let N=C;return N>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+N+" texture units while this GPU supports only "+s.maxTextures),C+=1,N}function H(N){let E=[];return E.push(N.wrapS),E.push(N.wrapT),E.push(N.wrapR||0),E.push(N.magFilter),E.push(N.minFilter),E.push(N.anisotropy),E.push(N.internalFormat),E.push(N.format),E.push(N.type),E.push(N.generateMipmaps),E.push(N.premultiplyAlpha),E.push(N.flipY),E.push(N.unpackAlignment),E.push(N.colorSpace),E.join()}function U(N,E){let V=n.get(N);if(N.isVideoTexture&&Pe(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&V.__version!==N.version){let se=N.image;if(se===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(se.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{G(V,N,E);return}}else N.isExternalTexture&&(V.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+E)}function P(N,E){let V=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&V.__version!==N.version){G(V,N,E);return}t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+E)}function O(N,E){let V=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&V.__version!==N.version){G(V,N,E);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+E)}function z(N,E){let V=n.get(N);if(N.version>0&&V.__version!==N.version){Z(V,N,E);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+E)}let W={[Li]:i.REPEAT,[Ii]:i.CLAMP_TO_EDGE,[qr]:i.MIRRORED_REPEAT},Q={[hn]:i.NEAREST,[Gc]:i.NEAREST_MIPMAP_NEAREST,[ur]:i.NEAREST_MIPMAP_LINEAR,[fn]:i.LINEAR,[no]:i.LINEAR_MIPMAP_NEAREST,[vi]:i.LINEAR_MIPMAP_LINEAR},ee={[Yd]:i.NEVER,[Qd]:i.ALWAYS,[Zd]:i.LESS,[Ku]:i.LEQUAL,[Kd]:i.EQUAL,[$d]:i.GEQUAL,[jd]:i.GREATER,[Jd]:i.NOTEQUAL};function re(N,E){if(E.type===ni&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===fn||E.magFilter===no||E.magFilter===ur||E.magFilter===vi||E.minFilter===fn||E.minFilter===no||E.minFilter===ur||E.minFilter===vi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(N,i.TEXTURE_WRAP_S,W[E.wrapS]),i.texParameteri(N,i.TEXTURE_WRAP_T,W[E.wrapT]),(N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY)&&i.texParameteri(N,i.TEXTURE_WRAP_R,W[E.wrapR]),i.texParameteri(N,i.TEXTURE_MAG_FILTER,Q[E.magFilter]),i.texParameteri(N,i.TEXTURE_MIN_FILTER,Q[E.minFilter]),E.compareFunction&&(i.texParameteri(N,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(N,i.TEXTURE_COMPARE_FUNC,ee[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===hn||E.minFilter!==ur&&E.minFilter!==vi||E.type===ni&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(N,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function k(N,E){let V=!1;N.__webglInit===void 0&&(N.__webglInit=!0,E.addEventListener("dispose",T));let se=E.source,le=u.get(se);le===void 0&&(le={},u.set(se,le));let ie=H(E);if(ie!==N.__cacheKey){le[ie]===void 0&&(le[ie]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,V=!0),le[ie].usedTimes++;let be=le[N.__cacheKey];be!==void 0&&(le[N.__cacheKey].usedTimes--,be.usedTimes===0&&b(E)),N.__cacheKey=ie,N.__webglTexture=le[ie].texture}return V}function q(N,E,V){return Math.floor(Math.floor(N/V)/E)}function j(N,E,V,se){let ie=N.updateRanges;if(ie.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,V,se,E.data);else{ie.sort((xe,Se)=>xe.start-Se.start);let be=0;for(let xe=1;xe<ie.length;xe++){let Se=ie[be],He=ie[xe],De=Se.start+Se.count,Ce=q(He.start,E.width,4),Ze=q(Se.start,E.width,4);He.start<=De+1&&Ce===Ze&&q(He.start+He.count-1,E.width,4)===Ce?Se.count=Math.max(Se.count,He.start+He.count-Se.start):(++be,ie[be]=He)}ie.length=be+1;let ue=i.getParameter(i.UNPACK_ROW_LENGTH),Ee=i.getParameter(i.UNPACK_SKIP_PIXELS),we=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let xe=0,Se=ie.length;xe<Se;xe++){let He=ie[xe],De=Math.floor(He.start/4),Ce=Math.ceil(He.count/4),Ze=De%E.width,K=Math.floor(De/E.width),Me=Ce,Re=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ze),i.pixelStorei(i.UNPACK_SKIP_ROWS,K),t.texSubImage2D(i.TEXTURE_2D,0,Ze,K,Me,Re,V,se,E.data)}N.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ue),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ee),i.pixelStorei(i.UNPACK_SKIP_ROWS,we)}}function G(N,E,V){let se=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(se=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(se=i.TEXTURE_3D);let le=k(N,E),ie=E.source;t.bindTexture(se,N.__webglTexture,i.TEXTURE0+V);let be=n.get(ie);if(ie.version!==be.__version||le===!0){t.activeTexture(i.TEXTURE0+V);let ue=dt.getPrimaries(dt.workingColorSpace),Ee=E.colorSpace===us?null:dt.getPrimaries(E.colorSpace),we=E.colorSpace===us||ue===Ee?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we);let xe=m(E.image,!1,s.maxTextureSize);xe=Ge(E,xe);let Se=r.convert(E.format,E.colorSpace),He=r.convert(E.type),De=v(E.internalFormat,Se,He,E.colorSpace,E.isVideoTexture);re(se,E);let Ce,Ze=E.mipmaps,K=E.isVideoTexture!==!0,Me=be.__version===void 0||le===!0,Re=ie.dataReady,ze=M(E,xe);if(E.isDepthTexture)De=y(E.format===ro,E.type),Me&&(K?t.texStorage2D(i.TEXTURE_2D,1,De,xe.width,xe.height):t.texImage2D(i.TEXTURE_2D,0,De,xe.width,xe.height,0,Se,He,null));else if(E.isDataTexture)if(Ze.length>0){K&&Me&&t.texStorage2D(i.TEXTURE_2D,ze,De,Ze[0].width,Ze[0].height);for(let ye=0,ge=Ze.length;ye<ge;ye++)Ce=Ze[ye],K?Re&&t.texSubImage2D(i.TEXTURE_2D,ye,0,0,Ce.width,Ce.height,Se,He,Ce.data):t.texImage2D(i.TEXTURE_2D,ye,De,Ce.width,Ce.height,0,Se,He,Ce.data);E.generateMipmaps=!1}else K?(Me&&t.texStorage2D(i.TEXTURE_2D,ze,De,xe.width,xe.height),Re&&j(E,xe,Se,He)):t.texImage2D(i.TEXTURE_2D,0,De,xe.width,xe.height,0,Se,He,xe.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){K&&Me&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ze,De,Ze[0].width,Ze[0].height,xe.depth);for(let ye=0,ge=Ze.length;ye<ge;ye++)if(Ce=Ze[ye],E.format!==Xn)if(Se!==null)if(K){if(Re)if(E.layerUpdates.size>0){let Xe=ih(Ce.width,Ce.height,E.format,E.type);for(let ot of E.layerUpdates){let Pt=Ce.data.subarray(ot*Xe/Ce.data.BYTES_PER_ELEMENT,(ot+1)*Xe/Ce.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ye,0,0,ot,Ce.width,Ce.height,1,Se,Pt)}E.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ye,0,0,0,Ce.width,Ce.height,xe.depth,Se,Ce.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ye,De,Ce.width,Ce.height,xe.depth,0,Ce.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else K?Re&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ye,0,0,0,Ce.width,Ce.height,xe.depth,Se,He,Ce.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ye,De,Ce.width,Ce.height,xe.depth,0,Se,He,Ce.data)}else{K&&Me&&t.texStorage2D(i.TEXTURE_2D,ze,De,Ze[0].width,Ze[0].height);for(let ye=0,ge=Ze.length;ye<ge;ye++)Ce=Ze[ye],E.format!==Xn?Se!==null?K?Re&&t.compressedTexSubImage2D(i.TEXTURE_2D,ye,0,0,Ce.width,Ce.height,Se,Ce.data):t.compressedTexImage2D(i.TEXTURE_2D,ye,De,Ce.width,Ce.height,0,Ce.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):K?Re&&t.texSubImage2D(i.TEXTURE_2D,ye,0,0,Ce.width,Ce.height,Se,He,Ce.data):t.texImage2D(i.TEXTURE_2D,ye,De,Ce.width,Ce.height,0,Se,He,Ce.data)}else if(E.isDataArrayTexture)if(K){if(Me&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ze,De,xe.width,xe.height,xe.depth),Re)if(E.layerUpdates.size>0){let ye=ih(xe.width,xe.height,E.format,E.type);for(let ge of E.layerUpdates){let Xe=xe.data.subarray(ge*ye/xe.data.BYTES_PER_ELEMENT,(ge+1)*ye/xe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ge,xe.width,xe.height,1,Se,He,Xe)}E.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,xe.width,xe.height,xe.depth,Se,He,xe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,De,xe.width,xe.height,xe.depth,0,Se,He,xe.data);else if(E.isData3DTexture)K?(Me&&t.texStorage3D(i.TEXTURE_3D,ze,De,xe.width,xe.height,xe.depth),Re&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,xe.width,xe.height,xe.depth,Se,He,xe.data)):t.texImage3D(i.TEXTURE_3D,0,De,xe.width,xe.height,xe.depth,0,Se,He,xe.data);else if(E.isFramebufferTexture){if(Me)if(K)t.texStorage2D(i.TEXTURE_2D,ze,De,xe.width,xe.height);else{let ye=xe.width,ge=xe.height;for(let Xe=0;Xe<ze;Xe++)t.texImage2D(i.TEXTURE_2D,Xe,De,ye,ge,0,Se,He,null),ye>>=1,ge>>=1}}else if(Ze.length>0){if(K&&Me){let ye=et(Ze[0]);t.texStorage2D(i.TEXTURE_2D,ze,De,ye.width,ye.height)}for(let ye=0,ge=Ze.length;ye<ge;ye++)Ce=Ze[ye],K?Re&&t.texSubImage2D(i.TEXTURE_2D,ye,0,0,Se,He,Ce):t.texImage2D(i.TEXTURE_2D,ye,De,Se,He,Ce);E.generateMipmaps=!1}else if(K){if(Me){let ye=et(xe);t.texStorage2D(i.TEXTURE_2D,ze,De,ye.width,ye.height)}Re&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Se,He,xe)}else t.texImage2D(i.TEXTURE_2D,0,De,Se,He,xe);x(E)&&p(se),be.__version=ie.version,E.onUpdate&&E.onUpdate(E)}N.__version=E.version}function Z(N,E,V){if(E.image.length!==6)return;let se=k(N,E),le=E.source;t.bindTexture(i.TEXTURE_CUBE_MAP,N.__webglTexture,i.TEXTURE0+V);let ie=n.get(le);if(le.version!==ie.__version||se===!0){t.activeTexture(i.TEXTURE0+V);let be=dt.getPrimaries(dt.workingColorSpace),ue=E.colorSpace===us?null:dt.getPrimaries(E.colorSpace),Ee=E.colorSpace===us||be===ue?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ee);let we=E.isCompressedTexture||E.image[0].isCompressedTexture,xe=E.image[0]&&E.image[0].isDataTexture,Se=[];for(let ge=0;ge<6;ge++)!we&&!xe?Se[ge]=m(E.image[ge],!0,s.maxCubemapSize):Se[ge]=xe?E.image[ge].image:E.image[ge],Se[ge]=Ge(E,Se[ge]);let He=Se[0],De=r.convert(E.format,E.colorSpace),Ce=r.convert(E.type),Ze=v(E.internalFormat,De,Ce,E.colorSpace),K=E.isVideoTexture!==!0,Me=ie.__version===void 0||se===!0,Re=le.dataReady,ze=M(E,He);re(i.TEXTURE_CUBE_MAP,E);let ye;if(we){K&&Me&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,Ze,He.width,He.height);for(let ge=0;ge<6;ge++){ye=Se[ge].mipmaps;for(let Xe=0;Xe<ye.length;Xe++){let ot=ye[Xe];E.format!==Xn?De!==null?K?Re&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Xe,0,0,ot.width,ot.height,De,ot.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Xe,Ze,ot.width,ot.height,0,ot.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):K?Re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Xe,0,0,ot.width,ot.height,De,Ce,ot.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Xe,Ze,ot.width,ot.height,0,De,Ce,ot.data)}}}else{if(ye=E.mipmaps,K&&Me){ye.length>0&&ze++;let ge=et(Se[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,Ze,ge.width,ge.height)}for(let ge=0;ge<6;ge++)if(xe){K?Re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,Se[ge].width,Se[ge].height,De,Ce,Se[ge].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,Ze,Se[ge].width,Se[ge].height,0,De,Ce,Se[ge].data);for(let Xe=0;Xe<ye.length;Xe++){let Pt=ye[Xe].image[ge].image;K?Re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Xe+1,0,0,Pt.width,Pt.height,De,Ce,Pt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Xe+1,Ze,Pt.width,Pt.height,0,De,Ce,Pt.data)}}else{K?Re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,De,Ce,Se[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,Ze,De,Ce,Se[ge]);for(let Xe=0;Xe<ye.length;Xe++){let ot=ye[Xe];K?Re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Xe+1,0,0,De,Ce,ot.image[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Xe+1,Ze,De,Ce,ot.image[ge])}}}x(E)&&p(i.TEXTURE_CUBE_MAP),ie.__version=le.version,E.onUpdate&&E.onUpdate(E)}N.__version=E.version}function ae(N,E,V,se,le,ie){let be=r.convert(V.format,V.colorSpace),ue=r.convert(V.type),Ee=v(V.internalFormat,be,ue,V.colorSpace),we=n.get(E),xe=n.get(V);if(xe.__renderTarget=E,!we.__hasExternalTextures){let Se=Math.max(1,E.width>>ie),He=Math.max(1,E.height>>ie);le===i.TEXTURE_3D||le===i.TEXTURE_2D_ARRAY?t.texImage3D(le,ie,Ee,Se,He,E.depth,0,be,ue,null):t.texImage2D(le,ie,Ee,Se,He,0,be,ue,null)}t.bindFramebuffer(i.FRAMEBUFFER,N),pe(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,se,le,xe.__webglTexture,0,fe(E)):(le===i.TEXTURE_2D||le>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&le<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,se,le,xe.__webglTexture,ie),t.bindFramebuffer(i.FRAMEBUFFER,null)}function me(N,E,V){if(i.bindRenderbuffer(i.RENDERBUFFER,N),E.depthBuffer){let se=E.depthTexture,le=se&&se.isDepthTexture?se.type:null,ie=y(E.stencilBuffer,le),be=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ue=fe(E);pe(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ue,ie,E.width,E.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,ue,ie,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,ie,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,be,i.RENDERBUFFER,N)}else{let se=E.textures;for(let le=0;le<se.length;le++){let ie=se[le],be=r.convert(ie.format,ie.colorSpace),ue=r.convert(ie.type),Ee=v(ie.internalFormat,be,ue,ie.colorSpace),we=fe(E);V&&pe(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,we,Ee,E.width,E.height):pe(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,we,Ee,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Ee,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function he(N,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,N),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let se=n.get(E.depthTexture);se.__renderTarget=E,(!se.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),U(E.depthTexture,0);let le=se.__webglTexture,ie=fe(E);if(E.depthTexture.format===Yr)pe(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,le,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,le,0);else if(E.depthTexture.format===ro)pe(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,le,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,le,0);else throw new Error("Unknown depthTexture format")}function Ae(N){let E=n.get(N),V=N.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==N.depthTexture){let se=N.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),se){let le=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,se.removeEventListener("dispose",le)};se.addEventListener("dispose",le),E.__depthDisposeCallback=le}E.__boundDepthTexture=se}if(N.depthTexture&&!E.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");let se=N.texture.mipmaps;se&&se.length>0?he(E.__webglFramebuffer[0],N):he(E.__webglFramebuffer,N)}else if(V){E.__webglDepthbuffer=[];for(let se=0;se<6;se++)if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[se]),E.__webglDepthbuffer[se]===void 0)E.__webglDepthbuffer[se]=i.createRenderbuffer(),me(E.__webglDepthbuffer[se],N,!1);else{let le=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=E.__webglDepthbuffer[se];i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,le,i.RENDERBUFFER,ie)}}else{let se=N.texture.mipmaps;if(se&&se.length>0?t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),me(E.__webglDepthbuffer,N,!1);else{let le=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,le,i.RENDERBUFFER,ie)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function te(N,E,V){let se=n.get(N);E!==void 0&&ae(se.__webglFramebuffer,N,N.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&Ae(N)}function I(N){let E=N.texture,V=n.get(N),se=n.get(E);N.addEventListener("dispose",A);let le=N.textures,ie=N.isWebGLCubeRenderTarget===!0,be=le.length>1;if(be||(se.__webglTexture===void 0&&(se.__webglTexture=i.createTexture()),se.__version=E.version,o.memory.textures++),ie){V.__webglFramebuffer=[];for(let ue=0;ue<6;ue++)if(E.mipmaps&&E.mipmaps.length>0){V.__webglFramebuffer[ue]=[];for(let Ee=0;Ee<E.mipmaps.length;Ee++)V.__webglFramebuffer[ue][Ee]=i.createFramebuffer()}else V.__webglFramebuffer[ue]=i.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){V.__webglFramebuffer=[];for(let ue=0;ue<E.mipmaps.length;ue++)V.__webglFramebuffer[ue]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(be)for(let ue=0,Ee=le.length;ue<Ee;ue++){let we=n.get(le[ue]);we.__webglTexture===void 0&&(we.__webglTexture=i.createTexture(),o.memory.textures++)}if(N.samples>0&&pe(N)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ue=0;ue<le.length;ue++){let Ee=le[ue];V.__webglColorRenderbuffer[ue]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[ue]);let we=r.convert(Ee.format,Ee.colorSpace),xe=r.convert(Ee.type),Se=v(Ee.internalFormat,we,xe,Ee.colorSpace,N.isXRRenderTarget===!0),He=fe(N);i.renderbufferStorageMultisample(i.RENDERBUFFER,He,Se,N.width,N.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ue,i.RENDERBUFFER,V.__webglColorRenderbuffer[ue])}i.bindRenderbuffer(i.RENDERBUFFER,null),N.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),me(V.__webglDepthRenderbuffer,N,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ie){t.bindTexture(i.TEXTURE_CUBE_MAP,se.__webglTexture),re(i.TEXTURE_CUBE_MAP,E);for(let ue=0;ue<6;ue++)if(E.mipmaps&&E.mipmaps.length>0)for(let Ee=0;Ee<E.mipmaps.length;Ee++)ae(V.__webglFramebuffer[ue][Ee],N,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ue,Ee);else ae(V.__webglFramebuffer[ue],N,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0);x(E)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(be){for(let ue=0,Ee=le.length;ue<Ee;ue++){let we=le[ue],xe=n.get(we),Se=i.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(Se=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Se,xe.__webglTexture),re(Se,we),ae(V.__webglFramebuffer,N,we,i.COLOR_ATTACHMENT0+ue,Se,0),x(we)&&p(Se)}t.unbindTexture()}else{let ue=i.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(ue=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ue,se.__webglTexture),re(ue,E),E.mipmaps&&E.mipmaps.length>0)for(let Ee=0;Ee<E.mipmaps.length;Ee++)ae(V.__webglFramebuffer[Ee],N,E,i.COLOR_ATTACHMENT0,ue,Ee);else ae(V.__webglFramebuffer,N,E,i.COLOR_ATTACHMENT0,ue,0);x(E)&&p(ue),t.unbindTexture()}N.depthBuffer&&Ae(N)}function de(N){let E=N.textures;for(let V=0,se=E.length;V<se;V++){let le=E[V];if(x(le)){let ie=_(N),be=n.get(le).__webglTexture;t.bindTexture(ie,be),p(ie),t.unbindTexture()}}}let w=[],B=[];function X(N){if(N.samples>0){if(pe(N)===!1){let E=N.textures,V=N.width,se=N.height,le=i.COLOR_BUFFER_BIT,ie=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,be=n.get(N),ue=E.length>1;if(ue)for(let we=0;we<E.length;we++)t.bindFramebuffer(i.FRAMEBUFFER,be.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,be.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,be.__webglMultisampledFramebuffer);let Ee=N.texture.mipmaps;Ee&&Ee.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglFramebuffer);for(let we=0;we<E.length;we++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(le|=i.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(le|=i.STENCIL_BUFFER_BIT)),ue){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,be.__webglColorRenderbuffer[we]);let xe=n.get(E[we]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,xe,0)}i.blitFramebuffer(0,0,V,se,0,0,V,se,le,i.NEAREST),c===!0&&(w.length=0,B.length=0,w.push(i.COLOR_ATTACHMENT0+we),N.depthBuffer&&N.resolveDepthBuffer===!1&&(w.push(ie),B.push(ie),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,B)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,w))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ue)for(let we=0;we<E.length;we++){t.bindFramebuffer(i.FRAMEBUFFER,be.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,be.__webglColorRenderbuffer[we]);let xe=n.get(E[we]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,be.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.TEXTURE_2D,xe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.resolveDepthBuffer===!1&&c){let E=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function fe(N){return Math.min(s.maxSamples,N.samples)}function pe(N){let E=n.get(N);return N.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Pe(N){let E=o.render.frame;h.get(N)!==E&&(h.set(N,E),N.update())}function Ge(N,E){let V=N.colorSpace,se=N.format,le=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||V!==dn&&V!==us&&(dt.getTransfer(V)===St?(se!==Xn||le!==bi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),E}function et(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(l.width=N.naturalWidth||N.width,l.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(l.width=N.displayWidth,l.height=N.displayHeight):(l.width=N.width,l.height=N.height),l}this.allocateTextureUnit=F,this.resetTextureUnits=L,this.setTexture2D=U,this.setTexture2DArray=P,this.setTexture3D=O,this.setTextureCube=z,this.rebindTextures=te,this.setupRenderTarget=I,this.updateRenderTargetMipmap=de,this.updateMultisampleRenderTarget=X,this.setupDepthRenderbuffer=Ae,this.setupFrameBufferTexture=ae,this.useMultisampledRTT=pe}function Fy(i,e){function t(n,s=us){let r,o=dt.getTransfer(s);if(n===bi)return i.UNSIGNED_BYTE;if(n===Xc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===qc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Hu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Gu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===ku)return i.BYTE;if(n===Vu)return i.SHORT;if(n===io)return i.UNSIGNED_SHORT;if(n===Wc)return i.INT;if(n===Ds)return i.UNSIGNED_INT;if(n===ni)return i.FLOAT;if(n===Ns)return i.HALF_FLOAT;if(n===Wu)return i.ALPHA;if(n===Xu)return i.RGB;if(n===Xn)return i.RGBA;if(n===Yr)return i.DEPTH_COMPONENT;if(n===ro)return i.DEPTH_STENCIL;if(n===Yc)return i.RED;if(n===Zc)return i.RED_INTEGER;if(n===qu)return i.RG;if(n===Kc)return i.RG_INTEGER;if(n===jc)return i.RGBA_INTEGER;if(n===la||n===ua||n===ha||n===fa)if(o===St)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===la)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ua)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ha)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===la)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ua)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ha)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===fa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Jc||n===$c||n===Qc||n===el)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Jc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===$c)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Qc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===el)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===tl||n===nl||n===il)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===tl||n===nl)return o===St?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===il)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===sl||n===rl||n===ol||n===al||n===cl||n===ll||n===ul||n===hl||n===fl||n===dl||n===pl||n===ml||n===gl||n===xl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===sl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===rl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ol)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===al)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===cl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ll)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ul)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===hl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===fl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===dl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===pl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ml)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===gl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===xl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===_l||n===yl||n===vl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===_l)return o===St?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===yl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===vl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===bl||n===Ml||n===Sl||n===wl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===bl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ml)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Sl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===wl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===so?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Oy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,zy=`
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

}`,gh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new jo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Qt({vertexShader:Oy,fragmentShader:zy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new mt(new xi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},xh=class extends ns{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,f=null,u=null,d=null,g=null,m=typeof XRWebGLBinding<"u",x=new gh,p={},_=t.getContextAttributes(),v=null,y=null,M=[],T=[],A=new nt,R=null,b=new Gt;b.viewport=new _t;let S=new Gt;S.viewport=new _t;let C=[b,S],L=new Lc,F=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let Z=M[G];return Z===void 0&&(Z=new $r,M[G]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(G){let Z=M[G];return Z===void 0&&(Z=new $r,M[G]=Z),Z.getGripSpace()},this.getHand=function(G){let Z=M[G];return Z===void 0&&(Z=new $r,M[G]=Z),Z.getHandSpace()};function U(G){let Z=T.indexOf(G.inputSource);if(Z===-1)return;let ae=M[Z];ae!==void 0&&(ae.update(G.inputSource,G.frame,l||o),ae.dispatchEvent({type:G.type,data:G.inputSource}))}function P(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",P),s.removeEventListener("inputsourceschange",O);for(let G=0;G<M.length;G++){let Z=T[G];Z!==null&&(T[G]=null,M[G].disconnect(Z))}F=null,H=null,x.reset();for(let G in p)delete p[G];e.setRenderTarget(v),d=null,u=null,f=null,s=null,y=null,j.stop(),n.isPresenting=!1,e.setPixelRatio(R),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){a=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(G){l=G},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&m&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(G){if(s=G,s!==null){if(v=e.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",P),s.addEventListener("inputsourceschange",O),_.xrCompatible!==!0&&await t.makeXRCompatible(),R=e.getPixelRatio(),e.getSize(A),m&&"createProjectionLayer"in XRWebGLBinding.prototype){let ae=null,me=null,he=null;_.depth&&(he=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ae=_.stencil?ro:Yr,me=_.stencil?so:Ds);let Ae={colorFormat:t.RGBA8,depthFormat:he,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(Ae),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),y=new ei(u.textureWidth,u.textureHeight,{format:Xn,type:bi,depthTexture:new Ko(u.textureWidth,u.textureHeight,me,void 0,void 0,void 0,void 0,void 0,void 0,ae),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{let ae={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,ae),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new ei(d.framebufferWidth,d.framebufferHeight,{format:Xn,type:bi,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),j.setContext(s),j.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function O(G){for(let Z=0;Z<G.removed.length;Z++){let ae=G.removed[Z],me=T.indexOf(ae);me>=0&&(T[me]=null,M[me].disconnect(ae))}for(let Z=0;Z<G.added.length;Z++){let ae=G.added[Z],me=T.indexOf(ae);if(me===-1){for(let Ae=0;Ae<M.length;Ae++)if(Ae>=T.length){T.push(ae),me=Ae;break}else if(T[Ae]===null){T[Ae]=ae,me=Ae;break}if(me===-1)break}let he=M[me];he&&he.connect(ae)}}let z=new Y,W=new Y;function Q(G,Z,ae){z.setFromMatrixPosition(Z.matrixWorld),W.setFromMatrixPosition(ae.matrixWorld);let me=z.distanceTo(W),he=Z.projectionMatrix.elements,Ae=ae.projectionMatrix.elements,te=he[14]/(he[10]-1),I=he[14]/(he[10]+1),de=(he[9]+1)/he[5],w=(he[9]-1)/he[5],B=(he[8]-1)/he[0],X=(Ae[8]+1)/Ae[0],fe=te*B,pe=te*X,Pe=me/(-B+X),Ge=Pe*-B;if(Z.matrixWorld.decompose(G.position,G.quaternion,G.scale),G.translateX(Ge),G.translateZ(Pe),G.matrixWorld.compose(G.position,G.quaternion,G.scale),G.matrixWorldInverse.copy(G.matrixWorld).invert(),he[10]===-1)G.projectionMatrix.copy(Z.projectionMatrix),G.projectionMatrixInverse.copy(Z.projectionMatrixInverse);else{let et=te+Pe,N=I+Pe,E=fe-Ge,V=pe+(me-Ge),se=de*I/N*et,le=w*I/N*et;G.projectionMatrix.makePerspective(E,V,se,le,et,N),G.projectionMatrixInverse.copy(G.projectionMatrix).invert()}}function ee(G,Z){Z===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(Z.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(s===null)return;let Z=G.near,ae=G.far;x.texture!==null&&(x.depthNear>0&&(Z=x.depthNear),x.depthFar>0&&(ae=x.depthFar)),L.near=S.near=b.near=Z,L.far=S.far=b.far=ae,(F!==L.near||H!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),F=L.near,H=L.far),L.layers.mask=G.layers.mask|6,b.layers.mask=L.layers.mask&3,S.layers.mask=L.layers.mask&5;let me=G.parent,he=L.cameras;ee(L,me);for(let Ae=0;Ae<he.length;Ae++)ee(he[Ae],me);he.length===2?Q(L,b,S):L.projectionMatrix.copy(b.projectionMatrix),re(G,L,me)};function re(G,Z,ae){ae===null?G.matrix.copy(Z.matrixWorld):(G.matrix.copy(ae.matrixWorld),G.matrix.invert(),G.matrix.multiply(Z.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(Z.projectionMatrix),G.projectionMatrixInverse.copy(Z.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=$s*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(u===null&&d===null))return c},this.setFoveation=function(G){c=G,u!==null&&(u.fixedFoveation=G),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=G)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(L)},this.getCameraTexture=function(G){return p[G]};let k=null;function q(G,Z){if(h=Z.getViewerPose(l||o),g=Z,h!==null){let ae=h.views;d!==null&&(e.setRenderTargetFramebuffer(y,d.framebuffer),e.setRenderTarget(y));let me=!1;ae.length!==L.cameras.length&&(L.cameras.length=0,me=!0);for(let I=0;I<ae.length;I++){let de=ae[I],w=null;if(d!==null)w=d.getViewport(de);else{let X=f.getViewSubImage(u,de);w=X.viewport,I===0&&(e.setRenderTargetTextures(y,X.colorTexture,X.depthStencilTexture),e.setRenderTarget(y))}let B=C[I];B===void 0&&(B=new Gt,B.layers.enable(I),B.viewport=new _t,C[I]=B),B.matrix.fromArray(de.transform.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale),B.projectionMatrix.fromArray(de.projectionMatrix),B.projectionMatrixInverse.copy(B.projectionMatrix).invert(),B.viewport.set(w.x,w.y,w.width,w.height),I===0&&(L.matrix.copy(B.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),me===!0&&L.cameras.push(B)}let he=s.enabledFeatures;if(he&&he.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&m){f=n.getBinding();let I=f.getDepthInformation(ae[0]);I&&I.isValid&&I.texture&&x.init(I,s.renderState)}if(he&&he.includes("camera-access")&&m){e.state.unbindTexture(),f=n.getBinding();for(let I=0;I<ae.length;I++){let de=ae[I].camera;if(de){let w=p[de];w||(w=new jo,p[de]=w);let B=f.getCameraImage(de);w.sourceTexture=B}}}}for(let ae=0;ae<M.length;ae++){let me=T[ae],he=M[ae];me!==null&&he!==void 0&&he.update(me,Z,l||o)}k&&k(G,Z),Z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Z}),g=null}let j=new Ip;j.setAnimationLoop(q),this.setAnimationLoop=function(G){k=G},this.dispose=function(){}}},dr=new Gn,By=new qe;function ky(i,e){function t(x,p){x.matrixAutoUpdate===!0&&x.updateMatrix(),p.value.copy(x.matrix)}function n(x,p){p.color.getRGB(x.fogColor.value,eh(i)),p.isFog?(x.fogNear.value=p.near,x.fogFar.value=p.far):p.isFogExp2&&(x.fogDensity.value=p.density)}function s(x,p,_,v,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(x,p):p.isMeshToonMaterial?(r(x,p),f(x,p)):p.isMeshPhongMaterial?(r(x,p),h(x,p)):p.isMeshStandardMaterial?(r(x,p),u(x,p),p.isMeshPhysicalMaterial&&d(x,p,y)):p.isMeshMatcapMaterial?(r(x,p),g(x,p)):p.isMeshDepthMaterial?r(x,p):p.isMeshDistanceMaterial?(r(x,p),m(x,p)):p.isMeshNormalMaterial?r(x,p):p.isLineBasicMaterial?(o(x,p),p.isLineDashedMaterial&&a(x,p)):p.isPointsMaterial?c(x,p,_,v):p.isSpriteMaterial?l(x,p):p.isShadowMaterial?(x.color.value.copy(p.color),x.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(x,p){x.opacity.value=p.opacity,p.color&&x.diffuse.value.copy(p.color),p.emissive&&x.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(x.map.value=p.map,t(p.map,x.mapTransform)),p.alphaMap&&(x.alphaMap.value=p.alphaMap,t(p.alphaMap,x.alphaMapTransform)),p.bumpMap&&(x.bumpMap.value=p.bumpMap,t(p.bumpMap,x.bumpMapTransform),x.bumpScale.value=p.bumpScale,p.side===pn&&(x.bumpScale.value*=-1)),p.normalMap&&(x.normalMap.value=p.normalMap,t(p.normalMap,x.normalMapTransform),x.normalScale.value.copy(p.normalScale),p.side===pn&&x.normalScale.value.negate()),p.displacementMap&&(x.displacementMap.value=p.displacementMap,t(p.displacementMap,x.displacementMapTransform),x.displacementScale.value=p.displacementScale,x.displacementBias.value=p.displacementBias),p.emissiveMap&&(x.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,x.emissiveMapTransform)),p.specularMap&&(x.specularMap.value=p.specularMap,t(p.specularMap,x.specularMapTransform)),p.alphaTest>0&&(x.alphaTest.value=p.alphaTest);let _=e.get(p),v=_.envMap,y=_.envMapRotation;v&&(x.envMap.value=v,dr.copy(y),dr.x*=-1,dr.y*=-1,dr.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(dr.y*=-1,dr.z*=-1),x.envMapRotation.value.setFromMatrix4(By.makeRotationFromEuler(dr)),x.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,x.reflectivity.value=p.reflectivity,x.ior.value=p.ior,x.refractionRatio.value=p.refractionRatio),p.lightMap&&(x.lightMap.value=p.lightMap,x.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,x.lightMapTransform)),p.aoMap&&(x.aoMap.value=p.aoMap,x.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,x.aoMapTransform))}function o(x,p){x.diffuse.value.copy(p.color),x.opacity.value=p.opacity,p.map&&(x.map.value=p.map,t(p.map,x.mapTransform))}function a(x,p){x.dashSize.value=p.dashSize,x.totalSize.value=p.dashSize+p.gapSize,x.scale.value=p.scale}function c(x,p,_,v){x.diffuse.value.copy(p.color),x.opacity.value=p.opacity,x.size.value=p.size*_,x.scale.value=v*.5,p.map&&(x.map.value=p.map,t(p.map,x.uvTransform)),p.alphaMap&&(x.alphaMap.value=p.alphaMap,t(p.alphaMap,x.alphaMapTransform)),p.alphaTest>0&&(x.alphaTest.value=p.alphaTest)}function l(x,p){x.diffuse.value.copy(p.color),x.opacity.value=p.opacity,x.rotation.value=p.rotation,p.map&&(x.map.value=p.map,t(p.map,x.mapTransform)),p.alphaMap&&(x.alphaMap.value=p.alphaMap,t(p.alphaMap,x.alphaMapTransform)),p.alphaTest>0&&(x.alphaTest.value=p.alphaTest)}function h(x,p){x.specular.value.copy(p.specular),x.shininess.value=Math.max(p.shininess,1e-4)}function f(x,p){p.gradientMap&&(x.gradientMap.value=p.gradientMap)}function u(x,p){x.metalness.value=p.metalness,p.metalnessMap&&(x.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,x.metalnessMapTransform)),x.roughness.value=p.roughness,p.roughnessMap&&(x.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,x.roughnessMapTransform)),p.envMap&&(x.envMapIntensity.value=p.envMapIntensity)}function d(x,p,_){x.ior.value=p.ior,p.sheen>0&&(x.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),x.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(x.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,x.sheenColorMapTransform)),p.sheenRoughnessMap&&(x.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,x.sheenRoughnessMapTransform))),p.clearcoat>0&&(x.clearcoat.value=p.clearcoat,x.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(x.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,x.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(x.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===pn&&x.clearcoatNormalScale.value.negate())),p.dispersion>0&&(x.dispersion.value=p.dispersion),p.iridescence>0&&(x.iridescence.value=p.iridescence,x.iridescenceIOR.value=p.iridescenceIOR,x.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],x.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(x.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,x.iridescenceMapTransform)),p.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),p.transmission>0&&(x.transmission.value=p.transmission,x.transmissionSamplerMap.value=_.texture,x.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(x.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,x.transmissionMapTransform)),x.thickness.value=p.thickness,p.thicknessMap&&(x.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=p.attenuationDistance,x.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(x.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(x.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=p.specularIntensity,x.specularColor.value.copy(p.specularColor),p.specularColorMap&&(x.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,x.specularColorMapTransform)),p.specularIntensityMap&&(x.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,x.specularIntensityMapTransform))}function g(x,p){p.matcap&&(x.matcap.value=p.matcap)}function m(x,p){let _=e.get(p).light;x.referencePosition.value.setFromMatrixPosition(_.matrixWorld),x.nearDistance.value=_.shadow.camera.near,x.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Vy(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(_,v){let y=v.program;n.uniformBlockBinding(_,y)}function l(_,v){let y=s[_.id];y===void 0&&(g(_),y=h(_),s[_.id]=y,_.addEventListener("dispose",x));let M=v.program;n.updateUBOMapping(_,M);let T=e.render.frame;r[_.id]!==T&&(u(_),r[_.id]=T)}function h(_){let v=f();_.__bindingPointIndex=v;let y=i.createBuffer(),M=_.__size,T=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,M,T),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,y),y}function f(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(_){let v=s[_.id],y=_.uniforms,M=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let T=0,A=y.length;T<A;T++){let R=Array.isArray(y[T])?y[T]:[y[T]];for(let b=0,S=R.length;b<S;b++){let C=R[b];if(d(C,T,b,M)===!0){let L=C.__offset,F=Array.isArray(C.value)?C.value:[C.value],H=0;for(let U=0;U<F.length;U++){let P=F[U],O=m(P);typeof P=="number"||typeof P=="boolean"?(C.__data[0]=P,i.bufferSubData(i.UNIFORM_BUFFER,L+H,C.__data)):P.isMatrix3?(C.__data[0]=P.elements[0],C.__data[1]=P.elements[1],C.__data[2]=P.elements[2],C.__data[3]=0,C.__data[4]=P.elements[3],C.__data[5]=P.elements[4],C.__data[6]=P.elements[5],C.__data[7]=0,C.__data[8]=P.elements[6],C.__data[9]=P.elements[7],C.__data[10]=P.elements[8],C.__data[11]=0):(P.toArray(C.__data,H),H+=O.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(_,v,y,M){let T=_.value,A=v+"_"+y;if(M[A]===void 0)return typeof T=="number"||typeof T=="boolean"?M[A]=T:M[A]=T.clone(),!0;{let R=M[A];if(typeof T=="number"||typeof T=="boolean"){if(R!==T)return M[A]=T,!0}else if(R.equals(T)===!1)return R.copy(T),!0}return!1}function g(_){let v=_.uniforms,y=0,M=16;for(let A=0,R=v.length;A<R;A++){let b=Array.isArray(v[A])?v[A]:[v[A]];for(let S=0,C=b.length;S<C;S++){let L=b[S],F=Array.isArray(L.value)?L.value:[L.value];for(let H=0,U=F.length;H<U;H++){let P=F[H],O=m(P),z=y%M,W=z%O.boundary,Q=z+W;y+=W,Q!==0&&M-Q<O.storage&&(y+=M-Q),L.__data=new Float32Array(O.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=y,y+=O.storage}}}let T=y%M;return T>0&&(y+=M-T),_.__size=y,_.__cache={},this}function m(_){let v={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(v.boundary=4,v.storage=4):_.isVector2?(v.boundary=8,v.storage=8):_.isVector3||_.isColor?(v.boundary=16,v.storage=12):_.isVector4?(v.boundary=16,v.storage=16):_.isMatrix3?(v.boundary=48,v.storage=48):_.isMatrix4?(v.boundary=64,v.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),v}function x(_){let v=_.target;v.removeEventListener("dispose",x);let y=o.indexOf(v.__bindingPointIndex);o.splice(y,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function p(){for(let _ in s)i.deleteBuffer(s[_]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}var Cl=class{constructor(e={}){let{canvas:t=ep(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;let g=new Uint32Array(4),m=new Int32Array(4),x=null,p=null,_=[],v=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ls,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let y=this,M=!1;this._outputColorSpace=Ht;let T=0,A=0,R=null,b=-1,S=null,C=new _t,L=new _t,F=null,H=new ke(0),U=0,P=t.width,O=t.height,z=1,W=null,Q=null,ee=new _t(0,0,P,O),re=new _t(0,0,P,O),k=!1,q=new Ps,j=!1,G=!1,Z=new qe,ae=new Y,me=new _t,he={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ae=!1;function te(){return R===null?z:1}let I=n;function de(D,J){return t.getContext(D,J)}try{let D={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",Re,!1),t.addEventListener("webglcontextrestored",ze,!1),t.addEventListener("webglcontextcreationerror",ye,!1),I===null){let J="webgl2";if(I=de(J,D),I===null)throw de(J)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(D){throw console.error("THREE.WebGLRenderer: "+D.message),D}let w,B,X,fe,pe,Pe,Ge,et,N,E,V,se,le,ie,be,ue,Ee,we,xe,Se,He,De,Ce,Ze;function K(){w=new r_(I),w.init(),De=new Fy(I,w),B=new $x(I,w,e,De),X=new Ny(I,w),B.reversedDepthBuffer&&u&&X.buffers.depth.setReversed(!0),fe=new c_(I),pe=new by,Pe=new Uy(I,w,X,pe,B,De,fe),Ge=new e_(y),et=new s_(y),N=new pg(I),Ce=new jx(I,N),E=new o_(I,N,fe,Ce),V=new u_(I,E,N,fe),xe=new l_(I,B,Pe),ue=new Qx(pe),se=new vy(y,Ge,et,w,B,Ce,ue),le=new ky(y,pe),ie=new Sy,be=new Cy(w),we=new Kx(y,Ge,et,X,V,d,c),Ee=new Ly(y,V,B),Ze=new Vy(I,fe,B,X),Se=new Jx(I,w,fe),He=new a_(I,w,fe),fe.programs=se.programs,y.capabilities=B,y.extensions=w,y.properties=pe,y.renderLists=ie,y.shadowMap=Ee,y.state=X,y.info=fe}K();let Me=new xh(y,I);this.xr=Me,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let D=w.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){let D=w.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(D){D!==void 0&&(z=D,this.setSize(P,O,!1))},this.getSize=function(D){return D.set(P,O)},this.setSize=function(D,J,oe=!0){if(Me.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}P=D,O=J,t.width=Math.floor(D*z),t.height=Math.floor(J*z),oe===!0&&(t.style.width=D+"px",t.style.height=J+"px"),this.setViewport(0,0,D,J)},this.getDrawingBufferSize=function(D){return D.set(P*z,O*z).floor()},this.setDrawingBufferSize=function(D,J,oe){P=D,O=J,z=oe,t.width=Math.floor(D*oe),t.height=Math.floor(J*oe),this.setViewport(0,0,D,J)},this.getCurrentViewport=function(D){return D.copy(C)},this.getViewport=function(D){return D.copy(ee)},this.setViewport=function(D,J,oe,ce){D.isVector4?ee.set(D.x,D.y,D.z,D.w):ee.set(D,J,oe,ce),X.viewport(C.copy(ee).multiplyScalar(z).round())},this.getScissor=function(D){return D.copy(re)},this.setScissor=function(D,J,oe,ce){D.isVector4?re.set(D.x,D.y,D.z,D.w):re.set(D,J,oe,ce),X.scissor(L.copy(re).multiplyScalar(z).round())},this.getScissorTest=function(){return k},this.setScissorTest=function(D){X.setScissorTest(k=D)},this.setOpaqueSort=function(D){W=D},this.setTransparentSort=function(D){Q=D},this.getClearColor=function(D){return D.copy(we.getClearColor())},this.setClearColor=function(){we.setClearColor(...arguments)},this.getClearAlpha=function(){return we.getClearAlpha()},this.setClearAlpha=function(){we.setClearAlpha(...arguments)},this.clear=function(D=!0,J=!0,oe=!0){let ce=0;if(D){let $=!1;if(R!==null){let Te=R.texture.format;$=Te===jc||Te===Kc||Te===Zc}if($){let Te=R.texture.type,Fe=Te===bi||Te===Ds||Te===io||Te===so||Te===Xc||Te===qc,We=we.getClearColor(),Be=we.getClearAlpha(),tt=We.r,st=We.g,je=We.b;Fe?(g[0]=tt,g[1]=st,g[2]=je,g[3]=Be,I.clearBufferuiv(I.COLOR,0,g)):(m[0]=tt,m[1]=st,m[2]=je,m[3]=Be,I.clearBufferiv(I.COLOR,0,m))}else ce|=I.COLOR_BUFFER_BIT}J&&(ce|=I.DEPTH_BUFFER_BIT),oe&&(ce|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(ce)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Re,!1),t.removeEventListener("webglcontextrestored",ze,!1),t.removeEventListener("webglcontextcreationerror",ye,!1),we.dispose(),ie.dispose(),be.dispose(),pe.dispose(),Ge.dispose(),et.dispose(),V.dispose(),Ce.dispose(),Ze.dispose(),se.dispose(),Me.dispose(),Me.removeEventListener("sessionstart",Ri),Me.removeEventListener("sessionend",Mf),Vs.stop()};function Re(D){D.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),M=!0}function ze(){console.log("THREE.WebGLRenderer: Context Restored."),M=!1;let D=fe.autoReset,J=Ee.enabled,oe=Ee.autoUpdate,ce=Ee.needsUpdate,$=Ee.type;K(),fe.autoReset=D,Ee.enabled=J,Ee.autoUpdate=oe,Ee.needsUpdate=ce,Ee.type=$}function ye(D){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function ge(D){let J=D.target;J.removeEventListener("dispose",ge),Xe(J)}function Xe(D){ot(D),pe.remove(D)}function ot(D){let J=pe.get(D).programs;J!==void 0&&(J.forEach(function(oe){se.releaseProgram(oe)}),D.isShaderMaterial&&se.releaseShaderCache(D))}this.renderBufferDirect=function(D,J,oe,ce,$,Te){J===null&&(J=he);let Fe=$.isMesh&&$.matrixWorld.determinant()<0,We=a0(D,J,oe,ce,$);X.setMaterial(ce,Fe);let Be=oe.index,tt=1;if(ce.wireframe===!0){if(Be=E.getWireframeAttribute(oe),Be===void 0)return;tt=2}let st=oe.drawRange,je=oe.attributes.position,ft=st.start*tt,Tt=(st.start+st.count)*tt;Te!==null&&(ft=Math.max(ft,Te.start*tt),Tt=Math.min(Tt,(Te.start+Te.count)*tt)),Be!==null?(ft=Math.max(ft,0),Tt=Math.min(Tt,Be.count)):je!=null&&(ft=Math.max(ft,0),Tt=Math.min(Tt,je.count));let qt=Tt-ft;if(qt<0||qt===1/0)return;Ce.setup($,ce,We,oe,Be);let Ut,Rt=Se;if(Be!==null&&(Ut=N.get(Be),Rt=He,Rt.setIndex(Ut)),$.isMesh)ce.wireframe===!0?(X.setLineWidth(ce.wireframeLinewidth*te()),Rt.setMode(I.LINES)):Rt.setMode(I.TRIANGLES);else if($.isLine){let Je=ce.linewidth;Je===void 0&&(Je=1),X.setLineWidth(Je*te()),$.isLineSegments?Rt.setMode(I.LINES):$.isLineLoop?Rt.setMode(I.LINE_LOOP):Rt.setMode(I.LINE_STRIP)}else $.isPoints?Rt.setMode(I.POINTS):$.isSprite&&Rt.setMode(I.TRIANGLES);if($.isBatchedMesh)if($._multiDrawInstances!==null)Kr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Rt.renderMultiDrawInstances($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount,$._multiDrawInstances);else if(w.get("WEBGL_multi_draw"))Rt.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{let Je=$._multiDrawStarts,kt=$._multiDrawCounts,xt=$._multiDrawCount,zn=Be?N.get(Be).bytesPerElement:1,Er=pe.get(ce).currentProgram.getUniforms();for(let Bn=0;Bn<xt;Bn++)Er.setValue(I,"_gl_DrawID",Bn),Rt.render(Je[Bn]/zn,kt[Bn])}else if($.isInstancedMesh)Rt.renderInstances(ft,qt,$.count);else if(oe.isInstancedBufferGeometry){let Je=oe._maxInstanceCount!==void 0?oe._maxInstanceCount:1/0,kt=Math.min(oe.instanceCount,Je);Rt.renderInstances(ft,qt,kt)}else Rt.render(ft,qt)};function Pt(D,J,oe){D.transparent===!0&&D.side===ln&&D.forceSinglePass===!1?(D.side=pn,D.needsUpdate=!0,Oa(D,J,oe),D.side=gi,D.needsUpdate=!0,Oa(D,J,oe),D.side=ln):Oa(D,J,oe)}this.compile=function(D,J,oe=null){oe===null&&(oe=D),p=be.get(oe),p.init(J),v.push(p),oe.traverseVisible(function($){$.isLight&&$.layers.test(J.layers)&&(p.pushLight($),$.castShadow&&p.pushShadow($))}),D!==oe&&D.traverseVisible(function($){$.isLight&&$.layers.test(J.layers)&&(p.pushLight($),$.castShadow&&p.pushShadow($))}),p.setupLights();let ce=new Set;return D.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;let Te=$.material;if(Te)if(Array.isArray(Te))for(let Fe=0;Fe<Te.length;Fe++){let We=Te[Fe];Pt(We,oe,$),ce.add(We)}else Pt(Te,oe,$),ce.add(Te)}),p=v.pop(),ce},this.compileAsync=function(D,J,oe=null){let ce=this.compile(D,J,oe);return new Promise($=>{function Te(){if(ce.forEach(function(Fe){pe.get(Fe).currentProgram.isReady()&&ce.delete(Fe)}),ce.size===0){$(D);return}setTimeout(Te,10)}w.get("KHR_parallel_shader_compile")!==null?Te():setTimeout(Te,10)})};let vt=null;function Yi(D){vt&&vt(D)}function Ri(){Vs.stop()}function Mf(){Vs.start()}let Vs=new Ip;Vs.setAnimationLoop(Yi),typeof self<"u"&&Vs.setContext(self),this.setAnimationLoop=function(D){vt=D,Me.setAnimationLoop(D),D===null?Vs.stop():Vs.start()},Me.addEventListener("sessionstart",Ri),Me.addEventListener("sessionend",Mf),this.render=function(D,J){if(J!==void 0&&J.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(M===!0)return;if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),J.parent===null&&J.matrixWorldAutoUpdate===!0&&J.updateMatrixWorld(),Me.enabled===!0&&Me.isPresenting===!0&&(Me.cameraAutoUpdate===!0&&Me.updateCamera(J),J=Me.getCamera()),D.isScene===!0&&D.onBeforeRender(y,D,J,R),p=be.get(D,v.length),p.init(J),v.push(p),Z.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),q.setFromProjectionMatrix(Z,pi,J.reversedDepth),G=this.localClippingEnabled,j=ue.init(this.clippingPlanes,G),x=ie.get(D,_.length),x.init(),_.push(x),Me.enabled===!0&&Me.isPresenting===!0){let Te=y.xr.getDepthSensingMesh();Te!==null&&Yl(Te,J,-1/0,y.sortObjects)}Yl(D,J,0,y.sortObjects),x.finish(),y.sortObjects===!0&&x.sort(W,Q),Ae=Me.enabled===!1||Me.isPresenting===!1||Me.hasDepthSensing()===!1,Ae&&we.addToRenderList(x,D),this.info.render.frame++,j===!0&&ue.beginShadows();let oe=p.state.shadowsArray;Ee.render(oe,D,J),j===!0&&ue.endShadows(),this.info.autoReset===!0&&this.info.reset();let ce=x.opaque,$=x.transmissive;if(p.setupLights(),J.isArrayCamera){let Te=J.cameras;if($.length>0)for(let Fe=0,We=Te.length;Fe<We;Fe++){let Be=Te[Fe];wf(ce,$,D,Be)}Ae&&we.render(D);for(let Fe=0,We=Te.length;Fe<We;Fe++){let Be=Te[Fe];Sf(x,D,Be,Be.viewport)}}else $.length>0&&wf(ce,$,D,J),Ae&&we.render(D),Sf(x,D,J);R!==null&&A===0&&(Pe.updateMultisampleRenderTarget(R),Pe.updateRenderTargetMipmap(R)),D.isScene===!0&&D.onAfterRender(y,D,J),Ce.resetDefaultState(),b=-1,S=null,v.pop(),v.length>0?(p=v[v.length-1],j===!0&&ue.setGlobalState(y.clippingPlanes,p.state.camera)):p=null,_.pop(),_.length>0?x=_[_.length-1]:x=null};function Yl(D,J,oe,ce){if(D.visible===!1)return;if(D.layers.test(J.layers)){if(D.isGroup)oe=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(J);else if(D.isLight)p.pushLight(D),D.castShadow&&p.pushShadow(D);else if(D.isSprite){if(!D.frustumCulled||q.intersectsSprite(D)){ce&&me.setFromMatrixPosition(D.matrixWorld).applyMatrix4(Z);let Fe=V.update(D),We=D.material;We.visible&&x.push(D,Fe,We,oe,me.z,null)}}else if((D.isMesh||D.isLine||D.isPoints)&&(!D.frustumCulled||q.intersectsObject(D))){let Fe=V.update(D),We=D.material;if(ce&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),me.copy(D.boundingSphere.center)):(Fe.boundingSphere===null&&Fe.computeBoundingSphere(),me.copy(Fe.boundingSphere.center)),me.applyMatrix4(D.matrixWorld).applyMatrix4(Z)),Array.isArray(We)){let Be=Fe.groups;for(let tt=0,st=Be.length;tt<st;tt++){let je=Be[tt],ft=We[je.materialIndex];ft&&ft.visible&&x.push(D,Fe,ft,oe,me.z,je)}}else We.visible&&x.push(D,Fe,We,oe,me.z,null)}}let Te=D.children;for(let Fe=0,We=Te.length;Fe<We;Fe++)Yl(Te[Fe],J,oe,ce)}function Sf(D,J,oe,ce){let $=D.opaque,Te=D.transmissive,Fe=D.transparent;p.setupLightsView(oe),j===!0&&ue.setGlobalState(y.clippingPlanes,oe),ce&&X.viewport(C.copy(ce)),$.length>0&&Fa($,J,oe),Te.length>0&&Fa(Te,J,oe),Fe.length>0&&Fa(Fe,J,oe),X.buffers.depth.setTest(!0),X.buffers.depth.setMask(!0),X.buffers.color.setMask(!0),X.setPolygonOffset(!1)}function wf(D,J,oe,ce){if((oe.isScene===!0?oe.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[ce.id]===void 0&&(p.state.transmissionRenderTarget[ce.id]=new ei(1,1,{generateMipmaps:!0,type:w.has("EXT_color_buffer_half_float")||w.has("EXT_color_buffer_float")?Ns:bi,minFilter:vi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:dt.workingColorSpace}));let Te=p.state.transmissionRenderTarget[ce.id],Fe=ce.viewport||C;Te.setSize(Fe.z*y.transmissionResolutionScale,Fe.w*y.transmissionResolutionScale);let We=y.getRenderTarget(),Be=y.getActiveCubeFace(),tt=y.getActiveMipmapLevel();y.setRenderTarget(Te),y.getClearColor(H),U=y.getClearAlpha(),U<1&&y.setClearColor(16777215,.5),y.clear(),Ae&&we.render(oe);let st=y.toneMapping;y.toneMapping=ls;let je=ce.viewport;if(ce.viewport!==void 0&&(ce.viewport=void 0),p.setupLightsView(ce),j===!0&&ue.setGlobalState(y.clippingPlanes,ce),Fa(D,oe,ce),Pe.updateMultisampleRenderTarget(Te),Pe.updateRenderTargetMipmap(Te),w.has("WEBGL_multisampled_render_to_texture")===!1){let ft=!1;for(let Tt=0,qt=J.length;Tt<qt;Tt++){let Ut=J[Tt],Rt=Ut.object,Je=Ut.geometry,kt=Ut.material,xt=Ut.group;if(kt.side===ln&&Rt.layers.test(ce.layers)){let zn=kt.side;kt.side=pn,kt.needsUpdate=!0,Tf(Rt,oe,ce,Je,kt,xt),kt.side=zn,kt.needsUpdate=!0,ft=!0}}ft===!0&&(Pe.updateMultisampleRenderTarget(Te),Pe.updateRenderTargetMipmap(Te))}y.setRenderTarget(We,Be,tt),y.setClearColor(H,U),je!==void 0&&(ce.viewport=je),y.toneMapping=st}function Fa(D,J,oe){let ce=J.isScene===!0?J.overrideMaterial:null;for(let $=0,Te=D.length;$<Te;$++){let Fe=D[$],We=Fe.object,Be=Fe.geometry,tt=Fe.group,st=Fe.material;st.allowOverride===!0&&ce!==null&&(st=ce),We.layers.test(oe.layers)&&Tf(We,J,oe,Be,st,tt)}}function Tf(D,J,oe,ce,$,Te){D.onBeforeRender(y,J,oe,ce,$,Te),D.modelViewMatrix.multiplyMatrices(oe.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),$.onBeforeRender(y,J,oe,ce,D,Te),$.transparent===!0&&$.side===ln&&$.forceSinglePass===!1?($.side=pn,$.needsUpdate=!0,y.renderBufferDirect(oe,J,ce,$,D,Te),$.side=gi,$.needsUpdate=!0,y.renderBufferDirect(oe,J,ce,$,D,Te),$.side=ln):y.renderBufferDirect(oe,J,ce,$,D,Te),D.onAfterRender(y,J,oe,ce,$,Te)}function Oa(D,J,oe){J.isScene!==!0&&(J=he);let ce=pe.get(D),$=p.state.lights,Te=p.state.shadowsArray,Fe=$.state.version,We=se.getParameters(D,$.state,Te,J,oe),Be=se.getProgramCacheKey(We),tt=ce.programs;ce.environment=D.isMeshStandardMaterial?J.environment:null,ce.fog=J.fog,ce.envMap=(D.isMeshStandardMaterial?et:Ge).get(D.envMap||ce.environment),ce.envMapRotation=ce.environment!==null&&D.envMap===null?J.environmentRotation:D.envMapRotation,tt===void 0&&(D.addEventListener("dispose",ge),tt=new Map,ce.programs=tt);let st=tt.get(Be);if(st!==void 0){if(ce.currentProgram===st&&ce.lightsStateVersion===Fe)return Af(D,We),st}else We.uniforms=se.getUniforms(D),D.onBeforeCompile(We,y),st=se.acquireProgram(We,Be),tt.set(Be,st),ce.uniforms=We.uniforms;let je=ce.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(je.clippingPlanes=ue.uniform),Af(D,We),ce.needsLights=l0(D),ce.lightsStateVersion=Fe,ce.needsLights&&(je.ambientLightColor.value=$.state.ambient,je.lightProbe.value=$.state.probe,je.directionalLights.value=$.state.directional,je.directionalLightShadows.value=$.state.directionalShadow,je.spotLights.value=$.state.spot,je.spotLightShadows.value=$.state.spotShadow,je.rectAreaLights.value=$.state.rectArea,je.ltc_1.value=$.state.rectAreaLTC1,je.ltc_2.value=$.state.rectAreaLTC2,je.pointLights.value=$.state.point,je.pointLightShadows.value=$.state.pointShadow,je.hemisphereLights.value=$.state.hemi,je.directionalShadowMap.value=$.state.directionalShadowMap,je.directionalShadowMatrix.value=$.state.directionalShadowMatrix,je.spotShadowMap.value=$.state.spotShadowMap,je.spotLightMatrix.value=$.state.spotLightMatrix,je.spotLightMap.value=$.state.spotLightMap,je.pointShadowMap.value=$.state.pointShadowMap,je.pointShadowMatrix.value=$.state.pointShadowMatrix),ce.currentProgram=st,ce.uniformsList=null,st}function Ef(D){if(D.uniformsList===null){let J=D.currentProgram.getUniforms();D.uniformsList=lo.seqWithValue(J.seq,D.uniforms)}return D.uniformsList}function Af(D,J){let oe=pe.get(D);oe.outputColorSpace=J.outputColorSpace,oe.batching=J.batching,oe.batchingColor=J.batchingColor,oe.instancing=J.instancing,oe.instancingColor=J.instancingColor,oe.instancingMorph=J.instancingMorph,oe.skinning=J.skinning,oe.morphTargets=J.morphTargets,oe.morphNormals=J.morphNormals,oe.morphColors=J.morphColors,oe.morphTargetsCount=J.morphTargetsCount,oe.numClippingPlanes=J.numClippingPlanes,oe.numIntersection=J.numClipIntersection,oe.vertexAlphas=J.vertexAlphas,oe.vertexTangents=J.vertexTangents,oe.toneMapping=J.toneMapping}function a0(D,J,oe,ce,$){J.isScene!==!0&&(J=he),Pe.resetTextureUnits();let Te=J.fog,Fe=ce.isMeshStandardMaterial?J.environment:null,We=R===null?y.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:dn,Be=(ce.isMeshStandardMaterial?et:Ge).get(ce.envMap||Fe),tt=ce.vertexColors===!0&&!!oe.attributes.color&&oe.attributes.color.itemSize===4,st=!!oe.attributes.tangent&&(!!ce.normalMap||ce.anisotropy>0),je=!!oe.morphAttributes.position,ft=!!oe.morphAttributes.normal,Tt=!!oe.morphAttributes.color,qt=ls;ce.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(qt=y.toneMapping);let Ut=oe.morphAttributes.position||oe.morphAttributes.normal||oe.morphAttributes.color,Rt=Ut!==void 0?Ut.length:0,Je=pe.get(ce),kt=p.state.lights;if(j===!0&&(G===!0||D!==S)){let Sn=D===S&&ce.id===b;ue.setState(ce,D,Sn)}let xt=!1;ce.version===Je.__version?(Je.needsLights&&Je.lightsStateVersion!==kt.state.version||Je.outputColorSpace!==We||$.isBatchedMesh&&Je.batching===!1||!$.isBatchedMesh&&Je.batching===!0||$.isBatchedMesh&&Je.batchingColor===!0&&$.colorTexture===null||$.isBatchedMesh&&Je.batchingColor===!1&&$.colorTexture!==null||$.isInstancedMesh&&Je.instancing===!1||!$.isInstancedMesh&&Je.instancing===!0||$.isSkinnedMesh&&Je.skinning===!1||!$.isSkinnedMesh&&Je.skinning===!0||$.isInstancedMesh&&Je.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&Je.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&Je.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&Je.instancingMorph===!1&&$.morphTexture!==null||Je.envMap!==Be||ce.fog===!0&&Je.fog!==Te||Je.numClippingPlanes!==void 0&&(Je.numClippingPlanes!==ue.numPlanes||Je.numIntersection!==ue.numIntersection)||Je.vertexAlphas!==tt||Je.vertexTangents!==st||Je.morphTargets!==je||Je.morphNormals!==ft||Je.morphColors!==Tt||Je.toneMapping!==qt||Je.morphTargetsCount!==Rt)&&(xt=!0):(xt=!0,Je.__version=ce.version);let zn=Je.currentProgram;xt===!0&&(zn=Oa(ce,J,$));let Er=!1,Bn=!1,bo=!1,Vt=zn.getUniforms(),Jn=Je.uniforms;if(X.useProgram(zn.program)&&(Er=!0,Bn=!0,bo=!0),ce.id!==b&&(b=ce.id,Bn=!0),Er||S!==D){X.buffers.depth.getReversed()&&D.reversedDepth!==!0&&(D._reversedDepth=!0,D.updateProjectionMatrix()),Vt.setValue(I,"projectionMatrix",D.projectionMatrix),Vt.setValue(I,"viewMatrix",D.matrixWorldInverse);let In=Vt.map.cameraPosition;In!==void 0&&In.setValue(I,ae.setFromMatrixPosition(D.matrixWorld)),B.logarithmicDepthBuffer&&Vt.setValue(I,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(ce.isMeshPhongMaterial||ce.isMeshToonMaterial||ce.isMeshLambertMaterial||ce.isMeshBasicMaterial||ce.isMeshStandardMaterial||ce.isShaderMaterial)&&Vt.setValue(I,"isOrthographic",D.isOrthographicCamera===!0),S!==D&&(S=D,Bn=!0,bo=!0)}if($.isSkinnedMesh){Vt.setOptional(I,$,"bindMatrix"),Vt.setOptional(I,$,"bindMatrixInverse");let Sn=$.skeleton;Sn&&(Sn.boneTexture===null&&Sn.computeBoneTexture(),Vt.setValue(I,"boneTexture",Sn.boneTexture,Pe))}$.isBatchedMesh&&(Vt.setOptional(I,$,"batchingTexture"),Vt.setValue(I,"batchingTexture",$._matricesTexture,Pe),Vt.setOptional(I,$,"batchingIdTexture"),Vt.setValue(I,"batchingIdTexture",$._indirectTexture,Pe),Vt.setOptional(I,$,"batchingColorTexture"),$._colorsTexture!==null&&Vt.setValue(I,"batchingColorTexture",$._colorsTexture,Pe));let $n=oe.morphAttributes;if(($n.position!==void 0||$n.normal!==void 0||$n.color!==void 0)&&xe.update($,oe,zn),(Bn||Je.receiveShadow!==$.receiveShadow)&&(Je.receiveShadow=$.receiveShadow,Vt.setValue(I,"receiveShadow",$.receiveShadow)),ce.isMeshGouraudMaterial&&ce.envMap!==null&&(Jn.envMap.value=Be,Jn.flipEnvMap.value=Be.isCubeTexture&&Be.isRenderTargetTexture===!1?-1:1),ce.isMeshStandardMaterial&&ce.envMap===null&&J.environment!==null&&(Jn.envMapIntensity.value=J.environmentIntensity),Bn&&(Vt.setValue(I,"toneMappingExposure",y.toneMappingExposure),Je.needsLights&&c0(Jn,bo),Te&&ce.fog===!0&&le.refreshFogUniforms(Jn,Te),le.refreshMaterialUniforms(Jn,ce,z,O,p.state.transmissionRenderTarget[D.id]),lo.upload(I,Ef(Je),Jn,Pe)),ce.isShaderMaterial&&ce.uniformsNeedUpdate===!0&&(lo.upload(I,Ef(Je),Jn,Pe),ce.uniformsNeedUpdate=!1),ce.isSpriteMaterial&&Vt.setValue(I,"center",$.center),Vt.setValue(I,"modelViewMatrix",$.modelViewMatrix),Vt.setValue(I,"normalMatrix",$.normalMatrix),Vt.setValue(I,"modelMatrix",$.matrixWorld),ce.isShaderMaterial||ce.isRawShaderMaterial){let Sn=ce.uniformsGroups;for(let In=0,Zl=Sn.length;In<Zl;In++){let Hs=Sn[In];Ze.update(Hs,zn),Ze.bind(Hs,zn)}}return zn}function c0(D,J){D.ambientLightColor.needsUpdate=J,D.lightProbe.needsUpdate=J,D.directionalLights.needsUpdate=J,D.directionalLightShadows.needsUpdate=J,D.pointLights.needsUpdate=J,D.pointLightShadows.needsUpdate=J,D.spotLights.needsUpdate=J,D.spotLightShadows.needsUpdate=J,D.rectAreaLights.needsUpdate=J,D.hemisphereLights.needsUpdate=J}function l0(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(D,J,oe){let ce=pe.get(D);ce.__autoAllocateDepthBuffer=D.resolveDepthBuffer===!1,ce.__autoAllocateDepthBuffer===!1&&(ce.__useRenderToTexture=!1),pe.get(D.texture).__webglTexture=J,pe.get(D.depthTexture).__webglTexture=ce.__autoAllocateDepthBuffer?void 0:oe,ce.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(D,J){let oe=pe.get(D);oe.__webglFramebuffer=J,oe.__useDefaultFramebuffer=J===void 0};let u0=I.createFramebuffer();this.setRenderTarget=function(D,J=0,oe=0){R=D,T=J,A=oe;let ce=!0,$=null,Te=!1,Fe=!1;if(D){let Be=pe.get(D);if(Be.__useDefaultFramebuffer!==void 0)X.bindFramebuffer(I.FRAMEBUFFER,null),ce=!1;else if(Be.__webglFramebuffer===void 0)Pe.setupRenderTarget(D);else if(Be.__hasExternalTextures)Pe.rebindTextures(D,pe.get(D.texture).__webglTexture,pe.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){let je=D.depthTexture;if(Be.__boundDepthTexture!==je){if(je!==null&&pe.has(je)&&(D.width!==je.image.width||D.height!==je.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Pe.setupDepthRenderbuffer(D)}}let tt=D.texture;(tt.isData3DTexture||tt.isDataArrayTexture||tt.isCompressedArrayTexture)&&(Fe=!0);let st=pe.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(st[J])?$=st[J][oe]:$=st[J],Te=!0):D.samples>0&&Pe.useMultisampledRTT(D)===!1?$=pe.get(D).__webglMultisampledFramebuffer:Array.isArray(st)?$=st[oe]:$=st,C.copy(D.viewport),L.copy(D.scissor),F=D.scissorTest}else C.copy(ee).multiplyScalar(z).floor(),L.copy(re).multiplyScalar(z).floor(),F=k;if(oe!==0&&($=u0),X.bindFramebuffer(I.FRAMEBUFFER,$)&&ce&&X.drawBuffers(D,$),X.viewport(C),X.scissor(L),X.setScissorTest(F),Te){let Be=pe.get(D.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+J,Be.__webglTexture,oe)}else if(Fe){let Be=J;for(let tt=0;tt<D.textures.length;tt++){let st=pe.get(D.textures[tt]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+tt,st.__webglTexture,oe,Be)}}else if(D!==null&&oe!==0){let Be=pe.get(D.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Be.__webglTexture,oe)}b=-1},this.readRenderTargetPixels=function(D,J,oe,ce,$,Te,Fe,We=0){if(!(D&&D.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Be=pe.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Fe!==void 0&&(Be=Be[Fe]),Be){X.bindFramebuffer(I.FRAMEBUFFER,Be);try{let tt=D.textures[We],st=tt.format,je=tt.type;if(!B.textureFormatReadable(st)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!B.textureTypeReadable(je)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}J>=0&&J<=D.width-ce&&oe>=0&&oe<=D.height-$&&(D.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+We),I.readPixels(J,oe,ce,$,De.convert(st),De.convert(je),Te))}finally{let tt=R!==null?pe.get(R).__webglFramebuffer:null;X.bindFramebuffer(I.FRAMEBUFFER,tt)}}},this.readRenderTargetPixelsAsync=async function(D,J,oe,ce,$,Te,Fe,We=0){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Be=pe.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Fe!==void 0&&(Be=Be[Fe]),Be)if(J>=0&&J<=D.width-ce&&oe>=0&&oe<=D.height-$){X.bindFramebuffer(I.FRAMEBUFFER,Be);let tt=D.textures[We],st=tt.format,je=tt.type;if(!B.textureFormatReadable(st))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!B.textureTypeReadable(je))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ft=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,ft),I.bufferData(I.PIXEL_PACK_BUFFER,Te.byteLength,I.STREAM_READ),D.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+We),I.readPixels(J,oe,ce,$,De.convert(st),De.convert(je),0);let Tt=R!==null?pe.get(R).__webglFramebuffer:null;X.bindFramebuffer(I.FRAMEBUFFER,Tt);let qt=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await tp(I,qt,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,ft),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,Te),I.deleteBuffer(ft),I.deleteSync(qt),Te}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(D,J=null,oe=0){let ce=Math.pow(2,-oe),$=Math.floor(D.image.width*ce),Te=Math.floor(D.image.height*ce),Fe=J!==null?J.x:0,We=J!==null?J.y:0;Pe.setTexture2D(D,0),I.copyTexSubImage2D(I.TEXTURE_2D,oe,0,0,Fe,We,$,Te),X.unbindTexture()};let h0=I.createFramebuffer(),f0=I.createFramebuffer();this.copyTextureToTexture=function(D,J,oe=null,ce=null,$=0,Te=null){Te===null&&($!==0?(Kr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Te=$,$=0):Te=0);let Fe,We,Be,tt,st,je,ft,Tt,qt,Ut=D.isCompressedTexture?D.mipmaps[Te]:D.image;if(oe!==null)Fe=oe.max.x-oe.min.x,We=oe.max.y-oe.min.y,Be=oe.isBox3?oe.max.z-oe.min.z:1,tt=oe.min.x,st=oe.min.y,je=oe.isBox3?oe.min.z:0;else{let $n=Math.pow(2,-$);Fe=Math.floor(Ut.width*$n),We=Math.floor(Ut.height*$n),D.isDataArrayTexture?Be=Ut.depth:D.isData3DTexture?Be=Math.floor(Ut.depth*$n):Be=1,tt=0,st=0,je=0}ce!==null?(ft=ce.x,Tt=ce.y,qt=ce.z):(ft=0,Tt=0,qt=0);let Rt=De.convert(J.format),Je=De.convert(J.type),kt;J.isData3DTexture?(Pe.setTexture3D(J,0),kt=I.TEXTURE_3D):J.isDataArrayTexture||J.isCompressedArrayTexture?(Pe.setTexture2DArray(J,0),kt=I.TEXTURE_2D_ARRAY):(Pe.setTexture2D(J,0),kt=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,J.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,J.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,J.unpackAlignment);let xt=I.getParameter(I.UNPACK_ROW_LENGTH),zn=I.getParameter(I.UNPACK_IMAGE_HEIGHT),Er=I.getParameter(I.UNPACK_SKIP_PIXELS),Bn=I.getParameter(I.UNPACK_SKIP_ROWS),bo=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,Ut.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Ut.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,tt),I.pixelStorei(I.UNPACK_SKIP_ROWS,st),I.pixelStorei(I.UNPACK_SKIP_IMAGES,je);let Vt=D.isDataArrayTexture||D.isData3DTexture,Jn=J.isDataArrayTexture||J.isData3DTexture;if(D.isDepthTexture){let $n=pe.get(D),Sn=pe.get(J),In=pe.get($n.__renderTarget),Zl=pe.get(Sn.__renderTarget);X.bindFramebuffer(I.READ_FRAMEBUFFER,In.__webglFramebuffer),X.bindFramebuffer(I.DRAW_FRAMEBUFFER,Zl.__webglFramebuffer);for(let Hs=0;Hs<Be;Hs++)Vt&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,pe.get(D).__webglTexture,$,je+Hs),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,pe.get(J).__webglTexture,Te,qt+Hs)),I.blitFramebuffer(tt,st,Fe,We,ft,Tt,Fe,We,I.DEPTH_BUFFER_BIT,I.NEAREST);X.bindFramebuffer(I.READ_FRAMEBUFFER,null),X.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if($!==0||D.isRenderTargetTexture||pe.has(D)){let $n=pe.get(D),Sn=pe.get(J);X.bindFramebuffer(I.READ_FRAMEBUFFER,h0),X.bindFramebuffer(I.DRAW_FRAMEBUFFER,f0);for(let In=0;In<Be;In++)Vt?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,$n.__webglTexture,$,je+In):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,$n.__webglTexture,$),Jn?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Sn.__webglTexture,Te,qt+In):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Sn.__webglTexture,Te),$!==0?I.blitFramebuffer(tt,st,Fe,We,ft,Tt,Fe,We,I.COLOR_BUFFER_BIT,I.NEAREST):Jn?I.copyTexSubImage3D(kt,Te,ft,Tt,qt+In,tt,st,Fe,We):I.copyTexSubImage2D(kt,Te,ft,Tt,tt,st,Fe,We);X.bindFramebuffer(I.READ_FRAMEBUFFER,null),X.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else Jn?D.isDataTexture||D.isData3DTexture?I.texSubImage3D(kt,Te,ft,Tt,qt,Fe,We,Be,Rt,Je,Ut.data):J.isCompressedArrayTexture?I.compressedTexSubImage3D(kt,Te,ft,Tt,qt,Fe,We,Be,Rt,Ut.data):I.texSubImage3D(kt,Te,ft,Tt,qt,Fe,We,Be,Rt,Je,Ut):D.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,Te,ft,Tt,Fe,We,Rt,Je,Ut.data):D.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,Te,ft,Tt,Ut.width,Ut.height,Rt,Ut.data):I.texSubImage2D(I.TEXTURE_2D,Te,ft,Tt,Fe,We,Rt,Je,Ut);I.pixelStorei(I.UNPACK_ROW_LENGTH,xt),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,zn),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Er),I.pixelStorei(I.UNPACK_SKIP_ROWS,Bn),I.pixelStorei(I.UNPACK_SKIP_IMAGES,bo),Te===0&&J.generateMipmaps&&I.generateMipmap(kt),X.unbindTexture()},this.initRenderTarget=function(D){pe.get(D).__webglFramebuffer===void 0&&Pe.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?Pe.setTextureCube(D,0):D.isData3DTexture?Pe.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?Pe.setTexture2DArray(D,0):Pe.setTexture2D(D,0),X.unbindTexture()},this.resetState=function(){T=0,A=0,R=null,X.reset(),Ce.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return pi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=dt._getDrawingBufferColorSpace(e),t.unpackColorSpace=dt._getUnpackColorSpace()}};var Ve=Math.PI,Et=Ve*2,{sin:Ie,cos:Oe,abs:Ye,min:Qe,max:Le,hypot:rt,atan2:Kt,exp:wt,sqrt:sS}=Math,ne=(i=0,e=0,t=0)=>new Y(i,e,t),_e=(i,e=0,t=1)=>Le(e,Qe(i,t)),Yt=(i,e,t)=>i+(e-i)*t,qn=(i,e)=>Kt(Ie(i-e),Oe(i-e)),Dn=[16732702,253686,16337826,10349880],Yn=i=>"#"+i.toString(16).padStart(6,"0"),bh=[["KeyW","KeyA","KeyS","KeyD","KeyE","KeyQ","KeyR"],["ArrowUp","ArrowLeft","ArrowDown","ArrowRight","Enter","ShiftRight","Slash"],["KeyI","KeyJ","KeyK","KeyL","KeyO","KeyU","KeyP"],["KeyT","KeyF","KeyG","KeyH","KeyY","KeyV","KeyB"]],Mh=[["WASD","E","Q","R"],["\u2191\u2190\u2193\u2192","\u56DE\u8F66","\u53F3Shift","/"],["IJKL","O","U","P"],["TFGH","Y","V","B"]],Lt=[["\u8D85\u7EA7\u51B0\u6ED1\u68AF",-68,36,"521 m","\u5750\u4E0A\u51B0\u722C\u7281\uFF0C\u987A\u7740\u51B0\u69FD\u4FEF\u51B2\u3002\u524D\u503E\u51CF\u5C0F\u98CE\u963B\uFF0C\u5DE6\u53F3\u538B\u5F2F\uFF0C\u5411\u540E\u5236\u52A8\u3002","\u524D\u503E\u52A0\u901F \xB7 \u5DE6\u53F3\u538B\u5F2F \xB7 \u540E\u9000\u51CF\u901F",6876671],["\u5C71\u6797\u96EA\u5708",91,18,"300 m","\u5750\u8FDB\u5145\u6C14\u96EA\u5708\uFF0C\u5728\u8D77\u4F0F\u7684\u96EA\u9053\u4E0A\u6F02\u79FB\u3002\u5DE6\u53F3\u79FB\u91CD\u5FC3\uFF0C\u7A7F\u8FC7\u91D1\u8272\u62F1\u95E8\u3002","\u5DE6\u53F3\u6F02\u79FB \xB7 \u7A7F\u8FC7\u91D1\u95E8 \xB7 \u540E\u9000\u5236\u52A8",16564554],["\u53CC\u677F\u6ED1\u96EA",125,53,"\u5927\u56DE\u8F6C","\u4FDD\u6301\u91CD\u5FC3\uFF0C\u5DE6\u53F3\u523B\u6ED1\u7A7F\u8FC7\u65D7\u95E8\u3002\u6309\u52A8\u4F5C\u952E\u8D77\u8DF3\uFF0C\u8D8A\u8FC7\u96EA\u5761\u3002","\u5DE6\u53F3\u8F6C\u5F2F \xB7 \u540E\u9000\u5239\u8F66 \xB7 \u52A8\u4F5C\u952E\u8D77\u8DF3",10092464],["\u6781\u5149\u51B0\u573A",19,31,"\u4E24\u5708\u8BA1\u65F6","\u987A\u7740\u5149\u73AF\u6ED1\u5B8C\u4E24\u5708\uFF0C\u901F\u5EA6\u8D8A\u5FEB\u8D8A\u8981\u63D0\u524D\u5165\u5F2F\u3002\u52A8\u4F5C\u952E\u8E6C\u51B0\u3002","\u524D\u8FDB\u6ED1\u884C \xB7 \u5DE6\u53F3\u8F6C\u5411 \xB7 \u52A8\u4F5C\u952E\u8E6C\u51B0",7202815],["\u96EA\u82B1\u6469\u5929\u8F6E",54,-35,"50 \u79D2","\u5750\u8FDB\u89C2\u666F\u8231\uFF0C\u5347\u5230\u51B0\u5BAB\u4E0A\u7A7A\u3002\u5411\u5DE6\u53F3\u8F6C\u5934\uFF0C\u5C06\u6781\u5149\u548C\u70DF\u82B1\u5C3D\u6536\u773C\u5E95\u3002","\u5DE6\u53F3\u8F6C\u5934 \xB7 \u89C2\u8D4F\u591C\u666F",16754658],["\u68EE\u6797\u8F6C\u9A6C",-37,11,"30 \u79D2","\u9A91\u4E0A\u9A6F\u9E7F\uFF0C\u968F\u8F6C\u76D8\u5347\u964D\u3002\u5DE6\u53F3\u53D8\u6362\u89C6\u89D2\uFF0C\u52A8\u4F5C\u952E\u5411\u670B\u53CB\u6325\u624B\u3002","\u5DE6\u53F3\u73AF\u89C6 \xB7 \u52A8\u4F5C\u952E\u6325\u624B",16767874],["\u51B0\u58F6\u6311\u6218",-28,76,"\u4E09\u58F6\u8BA1\u5206","\u5DE6\u53F3\u7784\u51C6\uFF0C\u6309\u4F4F\u52A8\u4F5C\u952E\u84C4\u529B\uFF0C\u677E\u5F00\u53D1\u58F6\u3002\u6ED1\u884C\u4E2D\u6309\u4F4F\u626B\u51B0\uFF0C\u5EF6\u957F\u6ED1\u8DDD\u3002","\u5DE6\u53F3\u7784\u51C6 \xB7 \u6309\u4F4F\u84C4\u529B \xB7 \u677E\u5F00\u53D1\u58F6 \xB7 \u6309\u4F4F\u626B\u51B0",8629759],["\u96EA\u7403\u9776\u573A",5,77,"45 \u79D2","\u7784\u51C6\u6447\u6446\u7684\u96EA\u4EBA\u9776\u3002\u6309\u4F4F\u52A8\u4F5C\u952E\u8C03\u6574\u629B\u7269\u7EBF\uFF0C\u677E\u5F00\u6295\u51FA\u96EA\u7403\u3002","\u5DE6\u53F3\u7784\u51C6 \xB7 \u6309\u4F4F\u84C4\u529B \xB7 \u677E\u5F00\u6295\u63B7",16747383]].map(([i,e,t,n,s,r,o],a)=>({id:a,name:i,x:e,z:t,tag:n,desc:s,hint:r,color:o})),yh=39581;function Ke(){return yh=Math.imul(yh,1664525)+1013904223>>>0,yh/4294967296}var Hy=new As,Gy=new _i(1,12,8),Wy=new $o(1,0),Xy=ne(0,1,0),vh=new Map;function Zn(i){let e=new Map,t=new bt;function n(l,h,f,u,d,g,m,x,p=0,_){let v=e.get(l);v||e.set(l,v=[[],[]]),t.position.set(f,u,d),t.scale.set(g,m,x),_?.isQuaternion?t.quaternion.copy(_):t.rotation.set(..._||[0,0,0],"YXZ"),t.updateMatrix(),v[+!!p].push([t.matrix.clone(),new ke(h).multiplyScalar(p||1)])}let s=(l,h,f,u,d,g,m,x=0,p)=>n(Hy,l,h,f,u,d,g,m,x,p),r=(l,h,f,u,d,g=d,m=d,x=0,p=!1)=>n(p?Wy:Gy,l,h,f,u,d,g,m,x);function o(l,h,f,u,d,g,m=d,x=10,p=0,_){let v=x+":"+Math.round(m/d*100);vh.has(v)||vh.set(v,new Jo(m/d,1,1,x)),n(vh.get(v),l,h,f,u,d,g,d,p,_)}function a(l,h,f,u,d=0,g=6){let m=f.clone().sub(h),x=h.clone().lerp(f,.5);o(l,x.x,x.y,x.z,u,m.length(),u,g,d,new Zt().setFromUnitVectors(Xy,m.normalize()))}function c(){let l=[new Wt({roughness:.68,metalness:.09}),new yt({toneMapped:!1})];for(let[h,f]of e)f.forEach((u,d)=>{if(!u.length)return;let g=new Wn(h,l[d],u.length);u.forEach(([m,x],p)=>{g.setMatrixAt(p,m),g.setColorAt(p,x)}),g.computeBoundingSphere(),g.matrixAutoUpdate=!1,i.add(g)});e.clear()}return{box:s,ball:r,cyl:o,beam:a,flush:c,add:n}}function ii(i,e,t){let n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d"),i,e);let s=new sr(n);return s.colorSpace=Ht,s.anisotropy=4,s}function Up(){return ii(128,128,i=>{let e=i.createRadialGradient(64,64,0,64,64,64);e.addColorStop(0,"#fff"),e.addColorStop(.45,"#ffffff94"),e.addColorStop(1,"#ffffff00"),i.fillStyle=e,i.fillRect(0,0,128,128)})}function Mi(i,e,t=1.5,n=1.1){let s=new mt(new xi(t,n),new yt({map:e,transparent:!0,color:861006,opacity:.52,depthWrite:!1}));return s.rotation.x=-Ve/2,i.add(s),s}var Fp=[{boughs:[6,6,5,5,4,3],cap:.78,width:1,seed:217},{boughs:[6,5,5,4,4,4],cap:.75,width:.96,seed:549},{boughs:[5,5,5,4,4,3,3],cap:.8,width:.97,seed:884}];function qy({boughs:i,cap:e,width:t,seed:n}){let s=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,r=[],o=[],a=[],c=new ke,l=(s()-.5)*.048;function h(m,x,p,_,v=1){let y=r.length/3;return r.push(Math.sin(m)*x+p*p*l,p,Math.cos(m)*x),c.set(_).multiplyScalar(v),o.push(c.r,c.g,c.b),y}function f(m,x){for(let p=0;p<m.length;++p){let _=(p+1)%m.length;typeof x=="number"?a.push(m[p],m[_],x):p%2?a.push(m[p],m[_],x[_],m[p],x[_],x[p]):a.push(m[p],m[_],x[p],m[_],x[_],x[p])}}let u=[],d=[];for(let m=0;m<5;++m){let x=m*Math.PI*.4;u.push(h(x,.029,0,4269882)),d.push(h(x,.012,.64,8406603))}f(u,d);for(let m=0;m<i.length;++m){let x=i[m],p=m/(i.length-1),_=.119+p*(e-.119)+(s()-.5)*.025,v=t*(.21-p*.146)*(.94+s()*.1),y=m*2.39996+s()*.24,M=Math.min(1,_+.308-p*.041),T=h(0,0,_+.061,466736),A=h(0,0,M,p>.95?16055807:6719917),R=[],b=[],S=[],C=[];for(let L=0;L<x*2;++L){let F=!(L%2),H=y+(L+(s()-.5)*.32)*Math.PI/x,U=v*(F?.83+.21*s():.4+.26*s()),P=_+(F?-.053*s():.024+.04*s()),O=(.038+.033*s())*(1-.28*p),z=.78+.24*s();R.push(h(H,U,P,F?1204575:534075,z));let W=(Q,ee,re)=>{b.push(h(Q,ee,re,F?2393466:870485,z)),S.push(h(Q,ee,re,F?10602733:4415364,z))};if(F){let Q=Math.PI/x*(.167+s()*.17);W(H-Q,U*.945,P+O),W(H+Q,U*.923,P+O+.032*(s()-.5))}else W(H,U*.77,P+O+.015);C.push(h(H+.034,U*(F?.874:.62),P+O+.039+s()*.019,F?15990271:9746395,z))}for(let L=0;L<R.length;++L)a.push(T,R[(L+1)%R.length],R[L]);for(let L=0;L<x;L++){let F=2*L,H=F+1,U=(F+2)%(2*x),P=3*L,O=P+1,z=P+2,W=(P+3)%(3*x);a.push(R[F],b[O],b[P],R[F],R[H],b[O],R[H],b[z],b[O],R[H],R[U],b[W],R[H],b[W],b[z]),a.push(S[P],S[O],C[F],S[O],S[z],C[F],S[z],C[H],C[F],S[z],S[W],C[U],S[z],C[U],C[H])}f(C,A)}let g=new ut;return g.setAttribute("position",new $e(r,3)),g.setAttribute("color",new $e(o,3)),g.setIndex(a),g.computeVertexNormals(),g}function Op(i){let e=Fp.map(()=>[]);function t(s,r,o,a=0){let c=Math.sin(s*.427+r*1.733+o*.517)*971.321,l=c-Math.floor(c),h=new qe().makeRotationY(l*18.85);h.scale(new Y(o,o,o)).setPosition(s,a,r),e[Math.floor(l*e.length)].push(h)}function n(){let s=new Wt({vertexColors:!0,roughness:.91});e.forEach((r,o)=>{if(!r.length)return;let a=new Wn(qy(Fp[o]),s,r.length);a.name="Winter spruce "+(o+1),r.forEach((c,l)=>a.setMatrixAt(l,c)),a.computeBoundingSphere(),a.matrixAutoUpdate=!1,i.add(a),r.length=0})}return{add:t,flush:n}}function Sh(i,e){if(e===Yu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===oo||e===da){let t=i.getIndex();if(t===null){let o=[],a=i.getAttribute("position");if(a!==void 0){for(let c=0;c<a.count;c++)o.push(c);i.setIndex(o),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===oo)for(let o=1;o<=n;o++)s.push(t.getX(0)),s.push(t.getX(o)),s.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(s.push(t.getX(o)),s.push(t.getX(o+1)),s.push(t.getX(o+2))):(s.push(t.getX(o+2)),s.push(t.getX(o+1)),s.push(t.getX(o)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}var Pl=class extends Oi{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Ih(t)}),this.register(function(t){return new Ph(t)}),this.register(function(t){return new kh(t)}),this.register(function(t){return new Vh(t)}),this.register(function(t){return new Hh(t)}),this.register(function(t){return new Dh(t)}),this.register(function(t){return new Nh(t)}),this.register(function(t){return new Uh(t)}),this.register(function(t){return new Fh(t)}),this.register(function(t){return new Ch(t)}),this.register(function(t){return new Oh(t)}),this.register(function(t){return new Lh(t)}),this.register(function(t){return new Bh(t)}),this.register(function(t){return new zh(t)}),this.register(function(t){return new Ah(t)}),this.register(function(t){return new Gh(t)}),this.register(function(t){return new Wh(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let l=as.extractUrlBase(e);o=as.resolveURL(l,this.path)}else o=as.extractUrlBase(e);this.manager.itemStart(e);let a=function(l){s?s(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new to(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===Hp){try{o[ht.KHR_BINARY_GLTF]=new Xh(e)}catch(f){s&&s(f);return}r=JSON.parse(o[ht.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new $h(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let f=this.pluginCallbacks[h](l);f.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[f.name]=f,o[f.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let f=r.extensionsUsed[h],u=r.extensionsRequired||[];switch(f){case ht.KHR_MATERIALS_UNLIT:o[f]=new Rh;break;case ht.KHR_DRACO_MESH_COMPRESSION:o[f]=new qh(r,this.dracoLoader);break;case ht.KHR_TEXTURE_TRANSFORM:o[f]=new Yh;break;case ht.KHR_MESH_QUANTIZATION:o[f]=new Zh;break;default:u.indexOf(f)>=0&&a[f]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+f+'".')}}l.setExtensions(o),l.setPlugins(a),l.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function Yy(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}var ht={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Ah=class{constructor(e){this.parser=e,this.name=ht.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,h=new ke(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],dn);let f=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new Ls(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new oa(h),l.distance=f;break;case"spot":l=new ra(h),l.distance=f,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),ki(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(l),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(c){return n._getNodeRef(t.cache,a,c)})}},Rh=class{constructor(){this.name=ht.KHR_MATERIALS_UNLIT}getMaterialType(){return yt}extendParams(e,t,n){let s=[];e.color=new ke(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],dn),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Ht))}return Promise.all(s)}},Ch=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},Ih=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Pn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let a=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new nt(a,a)}return Promise.all(r)}},Ph=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Pn}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},Lh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Pn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},Dh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Pn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new ke(0,0,0),t.sheenRoughness=0,t.sheen=1;let o=s.extensions[this.name];if(o.sheenColorFactor!==void 0){let a=o.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],dn)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,Ht)),o.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},Nh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Pn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},Uh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Pn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;let a=o.attenuationColor||[1,1,1];return t.attenuationColor=new ke().setRGB(a[0],a[1],a[2],dn),Promise.all(r)}},Fh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Pn}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},Oh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Pn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));let a=o.specularColorFactor||[1,1,1];return t.specularColor=new ke().setRGB(a[0],a[1],a[2],dn),o.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,Ht)),Promise.all(r)}},zh=class{constructor(e){this.parser=e,this.name=ht.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Pn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(r)}},Bh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Pn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],o=s.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},kh=class{constructor(e){this.parser=e,this.name=ht.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Vh=class{constructor(e){this.parser=e,this.name=ht.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(e,o.source,c)}},Hh=class{constructor(e){this.parser=e,this.name=ht.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(e,o.source,c)}},Gh=class{constructor(e){this.name=ht.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let c=s.byteOffset||0,l=s.byteLength||0,h=s.count,f=s.byteStride,u=new Uint8Array(a,c,l);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,f,u,s.mode,s.filter).then(function(d){return d.buffer}):o.ready.then(function(){let d=new ArrayBuffer(h*f);return o.decodeGltfBuffer(new Uint8Array(d),h,f,u,s.mode,s.filter),d})})}else return null}},Wh=class{constructor(e){this.name=ht.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==si.TRIANGLES&&l.mode!==si.TRIANGLE_STRIP&&l.mode!==si.TRIANGLE_FAN&&l.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],c={};for(let l in o)a.push(this.parser.getDependency("accessor",o[l]).then(h=>(c[l]=h,c[l])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(l=>{let h=l.pop(),f=h.isGroup?h.children:[h],u=l[0].count,d=[];for(let g of f){let m=new qe,x=new Y,p=new Zt,_=new Y(1,1,1),v=new Wn(g.geometry,g.material,u);for(let y=0;y<u;y++)c.TRANSLATION&&x.fromBufferAttribute(c.TRANSLATION,y),c.ROTATION&&p.fromBufferAttribute(c.ROTATION,y),c.SCALE&&_.fromBufferAttribute(c.SCALE,y),v.setMatrixAt(y,m.compose(x,p,_));for(let y in c)if(y==="_COLOR_0"){let M=c[y];v.instanceColor=new Is(M.array,M.itemSize,M.normalized)}else y!=="TRANSLATION"&&y!=="ROTATION"&&y!=="SCALE"&&g.geometry.setAttribute(y,c[y]);bt.prototype.copy.call(v,g),this.parser.assignFinalMaterial(v),d.push(v)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},Hp="glTF",ga=12,zp={JSON:1313821514,BIN:5130562},Xh=class{constructor(e){this.name=ht.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,ga),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Hp)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-ga,r=new DataView(e,ga),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let c=r.getUint32(o,!0);if(o+=4,c===zp.JSON){let l=new Uint8Array(e,ga+o,a);this.content=n.decode(l)}else if(c===zp.BIN){let l=ga+o;this.body=e.slice(l,l+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},qh=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ht.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},c={},l={};for(let h in o){let f=jh[h]||h.toLowerCase();a[f]=o[h]}for(let h in e.attributes){let f=jh[h]||h.toLowerCase();if(o[h]!==void 0){let u=n.accessors[e.attributes[h]],d=ho[u.componentType];l[f]=d.name,c[f]=u.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(f,u){s.decodeDracoFile(h,function(d){for(let g in d.attributes){let m=d.attributes[g],x=c[g];x!==void 0&&(m.normalized=x)}f(d)},a,l,dn,u)})})}},Yh=class{constructor(){this.name=ht.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},Zh=class{constructor(){this.name=ht.KHR_MESH_QUANTIZATION}},Ll=class extends ss{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=a*2,l=a*3,h=s-t,f=(n-t)/h,u=f*f,d=u*f,g=e*l,m=g-l,x=-2*d+3*u,p=d-u,_=1-x,v=p-u+f;for(let y=0;y!==a;y++){let M=o[m+y+a],T=o[m+y+c]*h,A=o[g+y+a],R=o[g+y]*h;r[y]=_*M+v*T+x*A+p*R}return r}},Zy=new Zt,Kh=class extends Ll{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return Zy.fromArray(r).normalize().toArray(r),r}},si={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},ho={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Bp={9728:hn,9729:fn,9984:Gc,9985:no,9986:ur,9987:vi},kp={33071:Ii,33648:qr,10497:Li},wh={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},jh={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Us={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Ky={CUBICSPLINE:void 0,LINEAR:Js,STEP:js},Th={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function jy(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Wt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:gi})),i.DefaultMaterial}function gr(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function ki(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Jy(i,e,t){let n=!1,s=!1,r=!1;for(let l=0,h=e.length;l<h;l++){let f=e[l];if(f.POSITION!==void 0&&(n=!0),f.NORMAL!==void 0&&(s=!0),f.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],c=[];for(let l=0,h=e.length;l<h;l++){let f=e[l];if(n){let u=f.POSITION!==void 0?t.getDependency("accessor",f.POSITION):i.attributes.position;o.push(u)}if(s){let u=f.NORMAL!==void 0?t.getDependency("accessor",f.NORMAL):i.attributes.normal;a.push(u)}if(r){let u=f.COLOR_0!==void 0?t.getDependency("accessor",f.COLOR_0):i.attributes.color;c.push(u)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c)]).then(function(l){let h=l[0],f=l[1],u=l[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=f),r&&(i.morphAttributes.color=u),i.morphTargetsRelative=!0,i})}function $y(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Qy(i){let e,t=i.extensions&&i.extensions[ht.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Eh(t.attributes):e=i.indices+":"+Eh(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+Eh(i.targets[n]);return e}function Eh(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Jh(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function ev(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var tv=new qe,$h=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Yy,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let c=a.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?this.textureLoader=new na(this.options.manager):this.textureLoader=new aa(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new to(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return gr(r,a,s),ki(a,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(a)})).then(function(){for(let c of a.scenes)c.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,c=o.length;a<c;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let c=this.associations.get(o);c!=null&&this.associations.set(a,c);for(let[l,h]of o.children.entries())r(h,a.children[l])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[ht.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(as.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=wh[s.type],a=ho[s.componentType],c=s.normalized===!0,l=new a(s.count*o);return Promise.resolve(new zt(l,o,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],c=wh[s.type],l=ho[s.componentType],h=l.BYTES_PER_ELEMENT,f=h*c,u=s.byteOffset||0,d=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0,m,x;if(d&&d!==f){let p=Math.floor(u/d),_="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count,v=t.cache.get(_);v||(m=new l(a,p*d,s.count*d/h),v=new er(m,d/h),t.cache.add(_,v)),x=new Rs(v,c,u%d/h,g)}else a===null?m=new l(s.count*c):m=new l(a,u,s.count*c),x=new zt(m,c,g);if(s.sparse!==void 0){let p=wh.SCALAR,_=ho[s.sparse.indices.componentType],v=s.sparse.indices.byteOffset||0,y=s.sparse.values.byteOffset||0,M=new _(o[1],v,s.sparse.count*p),T=new l(o[2],y,s.sparse.count*c);a!==null&&(x=new zt(x.array.slice(),x.itemSize,x.normalized)),x.normalized=!1;for(let A=0,R=M.length;A<R;A++){let b=M[A];if(x.setX(b,T[A*c]),c>=2&&x.setY(b,T[A*c+1]),c>=3&&x.setZ(b,T[A*c+2]),c>=4&&x.setW(b,T[A*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}x.normalized=g}return x})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let c=n.manager.getHandler(o.uri);c!==null&&(a=c)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],c=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let u=(r.samplers||{})[o.sampler]||{};return h.magFilter=Bp[u.magFilter]||fn,h.minFilter=Bp[u.minFilter]||vi,h.wrapS=kp[u.wrapS]||Li,h.wrapT=kp[u.wrapT]||Li,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==hn&&h.minFilter!==fn,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let o=s.images[e],a=self.URL||self.webkitURL,c=o.uri||"",l=!1;if(o.bufferView!==void 0)c=n.getDependency("bufferView",o.bufferView).then(function(f){l=!0;let u=new Blob([f],{type:o.mimeType});return c=a.createObjectURL(u),c});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(c).then(function(f){return new Promise(function(u,d){let g=u;t.isImageBitmapLoader===!0&&(g=function(m){let x=new nn(m);x.needsUpdate=!0,u(x)}),t.load(as.resolveURL(f,r.path),g,void 0,d)})}).then(function(f){return l===!0&&a.revokeObjectURL(c),ki(f,o),f.userData.mimeType=o.mimeType||ev(o.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),f});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[ht.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[ht.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let c=r.associations.get(o);o=r.extensions[ht.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,c)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new eo,Tn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(a,c)),n=c}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new Qr,Tn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(a,c)),n=c}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let c=this.cache.get(a);c||(c=n.clone(),r&&(c.vertexColors=!0),o&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(a,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Wt}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},c=r.extensions||{},l=[];if(c[ht.KHR_MATERIALS_UNLIT]){let f=s[ht.KHR_MATERIALS_UNLIT];o=f.getMaterialType(),l.push(f.extendParams(a,r,t))}else{let f=r.pbrMetallicRoughness||{};if(a.color=new ke(1,1,1),a.opacity=1,Array.isArray(f.baseColorFactor)){let u=f.baseColorFactor;a.color.setRGB(u[0],u[1],u[2],dn),a.opacity=u[3]}f.baseColorTexture!==void 0&&l.push(t.assignTexture(a,"map",f.baseColorTexture,Ht)),a.metalness=f.metallicFactor!==void 0?f.metallicFactor:1,a.roughness=f.roughnessFactor!==void 0?f.roughnessFactor:1,f.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(a,"metalnessMap",f.metallicRoughnessTexture)),l.push(t.assignTexture(a,"roughnessMap",f.metallicRoughnessTexture))),o=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=ln);let h=r.alphaMode||Th.OPAQUE;if(h===Th.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===Th.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==yt&&(l.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new nt(1,1),r.normalTexture.scale!==void 0)){let f=r.normalTexture.scale;a.normalScale.set(f,f)}if(r.occlusionTexture!==void 0&&o!==yt&&(l.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==yt){let f=r.emissiveFactor;a.emissive=new ke().setRGB(f[0],f[1],f[2],dn)}return r.emissiveTexture!==void 0&&o!==yt&&l.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,Ht)),Promise.all(l).then(function(){let f=new o(a);return r.name&&(f.name=r.name),ki(f,r),t.associations.set(f,{materials:e}),r.extensions&&gr(s,f,r),f})}createUniqueName(e){let t=Ct.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[ht.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(c){return Vp(c,a,t)})}let o=[];for(let a=0,c=e.length;a<c;a++){let l=e[a],h=Qy(l),f=s[h];if(f)o.push(f.promise);else{let u;l.extensions&&l.extensions[ht.KHR_DRACO_MESH_COMPRESSION]?u=r(l):u=Vp(new ut,l,t),s[h]={primitive:l,promise:u},o.push(u)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let c=0,l=o.length;c<l;c++){let h=o[c].material===void 0?jy(this.cache):this.getDependency("material",o[c].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],f=[];for(let d=0,g=h.length;d<g;d++){let m=h[d],x=o[d],p,_=l[d];if(x.mode===si.TRIANGLES||x.mode===si.TRIANGLE_STRIP||x.mode===si.TRIANGLE_FAN||x.mode===void 0)p=r.isSkinnedMesh===!0?new tr(m,_):new mt(m,_),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),x.mode===si.TRIANGLE_STRIP?p.geometry=Sh(p.geometry,da):x.mode===si.TRIANGLE_FAN&&(p.geometry=Sh(p.geometry,oo));else if(x.mode===si.LINES)p=new Yo(m,_);else if(x.mode===si.LINE_STRIP)p=new ir(m,_);else if(x.mode===si.LINE_LOOP)p=new Zo(m,_);else if(x.mode===si.POINTS)p=new ti(m,_);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+x.mode);Object.keys(p.geometry.morphAttributes).length>0&&$y(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),ki(p,r),x.extensions&&gr(s,p,x),t.assignFinalMaterial(p),f.push(p)}for(let d=0,g=f.length;d<g;d++)t.associations.set(f[d],{meshes:e,primitives:d});if(f.length===1)return r.extensions&&gr(s,f[0],r),f[0];let u=new pt;r.extensions&&gr(s,u,r),t.associations.set(u,{meshes:e});for(let d=0,g=f.length;d<g;d++)u.add(f[d]);return u})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Gt(pa.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new ar(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),ki(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],c=[];for(let l=0,h=o.length;l<h;l++){let f=o[l];if(f){a.push(f);let u=new qe;r!==null&&u.fromArray(r.array,l*16),c.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new nr(a,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],c=[],l=[],h=[];for(let f=0,u=s.channels.length;f<u;f++){let d=s.channels[f],g=s.samplers[d.sampler],m=d.target,x=m.node,p=s.parameters!==void 0?s.parameters[g.input]:g.input,_=s.parameters!==void 0?s.parameters[g.output]:g.output;m.node!==void 0&&(o.push(this.getDependency("node",x)),a.push(this.getDependency("accessor",p)),c.push(this.getDependency("accessor",_)),l.push(g),h.push(m))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(f){let u=f[0],d=f[1],g=f[2],m=f[3],x=f[4],p=[];for(let v=0,y=u.length;v<y;v++){let M=u[v],T=d[v],A=g[v],R=m[v],b=x[v];if(M===void 0)continue;M.updateMatrix&&M.updateMatrix();let S=n._createAnimationTracks(M,T,A,R,b);if(S)for(let C=0;C<S.length;C++)p.push(S[C])}let _=new ta(r,void 0,p);return ki(_,s),_})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let c=0,l=s.weights.length;c<l;c++)a.morphTargetInfluences[c]=s.weights[c]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let l=0,h=a.length;l<h;l++)o.push(n.getDependency("node",a[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),c]).then(function(l){let h=l[0],f=l[1],u=l[2];u!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(u,tv)});for(let d=0,g=f.length;d<g;d++)h.add(f[d]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&a.push(c),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){a.push(l)}),this.nodeCache[e]=Promise.all(a).then(function(l){let h;if(r.isBone===!0?h=new Cs:l.length>1?h=new pt:l.length===1?h=l[0]:h=new bt,h!==l[0])for(let f=0,u=l.length;f<u;f++)h.add(l[f]);if(r.name&&(h.userData.name=r.name,h.name=o),ki(h,r),r.extensions&&gr(n,h,r),r.matrix!==void 0){let f=new qe;f.fromArray(r.matrix),h.applyMatrix4(f)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let f=s.associations.get(h);s.associations.set(h,{...f})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new pt;n.name&&(r.name=s.createUniqueName(n.name)),ki(r,n),n.extensions&&gr(t,r,n);let o=n.nodes||[],a=[];for(let c=0,l=o.length;c<l;c++)a.push(s.getDependency("node",o[c]));return Promise.all(a).then(function(c){for(let h=0,f=c.length;h<f;h++)r.add(c[h]);let l=h=>{let f=new Map;for(let[u,d]of s.associations)(u instanceof Tn||u instanceof nn)&&f.set(u,d);return h.traverse(u=>{let d=s.associations.get(u);d!=null&&f.set(u,d)}),f};return s.associations=l(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,c=[];Us[r.path]===Us.weights?e.traverse(function(u){u.morphTargetInfluences&&c.push(u.name?u.name:u.uuid)}):c.push(a);let l;switch(Us[r.path]){case Us.weights:l=Ni;break;case Us.rotation:l=Ui;break;case Us.translation:case Us.scale:l=Fi;break;default:n.itemSize===1?l=Ni:l=Fi;break}let h=s.interpolation!==void 0?Ky[s.interpolation]:Js,f=this._getArrayFromAccessor(n);for(let u=0,d=c.length;u<d;u++){let g=new l(c[u]+"."+Us[r.path],t.array,f,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),o.push(g)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Jh(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Ui?Kh:Ll;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function nv(i,e,t){let n=e.attributes,s=new Hn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],c=a.min,l=a.max;if(c!==void 0&&l!==void 0){if(s.set(new Y(c[0],c[1],c[2]),new Y(l[0],l[1],l[2])),a.normalized){let h=Jh(ho[a.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new Y,c=new Y;for(let l=0,h=r.length;l<h;l++){let f=r[l];if(f.POSITION!==void 0){let u=t.json.accessors[f.POSITION],d=u.min,g=u.max;if(d!==void 0&&g!==void 0){if(c.setX(Math.max(Math.abs(d[0]),Math.abs(g[0]))),c.setY(Math.max(Math.abs(d[1]),Math.abs(g[1]))),c.setZ(Math.max(Math.abs(d[2]),Math.abs(g[2]))),u.normalized){let m=Jh(ho[u.componentType]);c.multiplyScalar(m)}a.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new Bt;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function Vp(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(c){i.setAttribute(a,c)})}for(let o in n){let a=jh[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return dt.workingColorSpace!==dn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${dt.workingColorSpace}" not supported.`),ki(i,e),nv(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?Jy(i,e.targets,t):i})}var{sin:on,cos:Nn,PI:bn}=Math,jt=bn*2,Ue=(i=0,e=0,t=0)=>new Y(i,e,t),it=(i,e,t=0)=>Ue(Nn(i)*e,t,-on(i)*e),en=(i,e,t=0)=>Ue(on(i)*e,-Nn(i)*e,t),Dl=Ue(0,1,0),Qh=new Map,Ul=1254470,Ft=2311799,An=3699885,ri=11394542,Si=14808831,Un=12682297,Ot=16763770,Dt=16769953,iv=16744310,oi=1342354,gn=6683391,fo=12296959,mn=16252671,po=16750794,_a=13321051,Wp=()=>({solid:new Wt({vertexColors:!0,roughness:.45,metalness:.15}),light:new yt({vertexColors:!0,toneMapped:!1}),glass:new yt({vertexColors:!0,transparent:!0,opacity:.19,side:ln,depthWrite:!1}),glow:new yt({vertexColors:!0,blending:yi,transparent:!0,depthWrite:!1,toneMapped:!1})});function Fl(i){return Qh.has(i)||Qh.set(i,new ke(i)),Qh.get(i)}var At=class{constructor(){this.pos=[],this.rgb=[],this.idx=[]}face(e,t,n,s,r){let o=this.pos.length/3,a=Fl(e);this.pos.push(t.x,t.y,t.z,n.x,n.y,n.z,s.x,s.y,s.z);for(let c=0;c<3;c++)this.rgb.push(a.r,a.g,a.b);this.idx.push(o,o+1,o+2),r&&(this.pos.push(r.x,r.y,r.z),this.rgb.push(a.r,a.g,a.b),this.idx.push(o,o+2,o+3))}halo(e,t,n,s=.35,r=10){let o=this.pos.length/3,a=Fl(e);this.pos.push(t.x,t.y,t.z),this.rgb.push(a.r*s,a.g*s,a.b*s);for(let c=0;c<r;c++){let l=c*jt/r;this.pos.push(t.x+Nn(l)*n,t.y+on(l)*n,t.z),this.rgb.push(0,0,0),this.idx.push(o,o+c+1,o+(c+1)%r+1)}}box(e,t,n,s,r,o=0){let a=(x,p,_)=>Ue(t.x+.5*(x*n*Nn(o)+_*r*on(o)),t.y+.5*p*s,t.z+.5*(-x*n*on(o)+_*r*Nn(o))),c=a(-1,-1,-1),l=a(1,-1,-1),h=a(1,1,-1),f=a(-1,1,-1),u=a(-1,-1,1),d=a(1,-1,1),g=a(1,1,1),m=a(-1,1,1);this.face(e,c,f,h,l),this.face(e,u,d,g,m),this.face(e,l,h,g,d),this.face(e,c,u,m,f),this.face(e,f,m,g,h),this.face(e,c,l,d,u)}join(e,t,n){for(let s=0;s<t.length;s++){let r=(s+1)%t.length;this.face(e,t[s],t[r],n[r],n[s])}}cap(e,t,n=!1){for(let s=2;s<t.length;s++)this.face(e,t[0],t[n?s:s-1],t[n?s-1:s])}rod(e,t,n,s,r=s,o=6,a=!1){let c=n.clone().sub(t).normalize(),l=Ue().crossVectors(c,Math.abs(c.y)>.95?Ue(0,0,1):Dl).normalize(),h=Ue().crossVectors(c,l),f=[],u=[];for(let d=0;d<o;d++){let g=d*jt/o,m=Ue().addScaledVector(l,Nn(g)).addScaledVector(h,on(g));f.push(t.clone().addScaledVector(m,s)),u.push(n.clone().addScaledVector(m,r))}this.join(e,f,u),a&&(this.cap(e,f,!0),this.cap(e,u))}lathe(e,t,n=20,s=!1,r=0){let o;for(let a=0;a<t.length;a++){let[c,l,h=0,f=0,u=l]=t[a],d=[];for(let g=0;g<n;g++){let m=g*jt/n+r;d.push(Ue(Nn(m)*l+h,c,f-on(m)*u))}o?this.join(Array.isArray(e)?e[a-1]:e,o,d):s&&this.cap(Array.isArray(e)?e[0]:e,d,!0),o=d}s&&this.cap(Array.isArray(e)?e[e.length-1]:e,o)}orb(e,t,n,s=n,r=n,o=6,a=4){let c=[];for(let l=0;l<=a;l++){let h=(l/a-.5)*bn;c.push([t.y+s*on(h),n*Nn(h),t.x,t.z,r*Nn(h)])}this.lathe(e,c,o)}gem(e,t,n,s=n,r=n){let o=Ue(t.x,t.y+s,t.z),a=Ue(t.x,t.y-s,t.z),c=[Ue(t.x+n,t.y,t.z),Ue(t.x,t.y,t.z-r),Ue(t.x-n,t.y,t.z),Ue(t.x,t.y,t.z+r)];for(let l=0;l<4;l++){let h=c[l],f=c[(l+1)%4];this.face(e,h,f,o),this.face(e,f,h,a)}}build(e,t,n,s=0){let r=new ut;r.setAttribute("position",new $e(this.pos,3)),r.setAttribute("color",new $e(this.rgb,3)),r.setIndex(this.idx),r.computeVertexNormals();let o=s?new Wn(r,t,s):new mt(r,t);return s&&o.instanceMatrix.setUsage(ju),o.name=n,e.add(o),o}},ef=24,Nl=28,Vi=24,tf=jt/50;function sv(i,e){let t=new At,n=new At,s=new At,r=(a,c,l,h=.09)=>t.rod(a,c,l,h,h,6),o=(a,c,l,h=.077)=>n.rod(a,c,l,h,h,5);for(let a=0;a<Vi;a++){let c=a*jt/Vi,l=(a+1)*jt/Vi,h=(c+l)/2,f=[gn,mn,fo,po,fo,mn][a%6];for(let u of[-1,1]){let d=(g,m,x=1.72)=>en(g,m,u*x);r(An,d(c,24),d(l,24),.18),r(An,d(c,22.38),d(l,22.38),.12),r(ri,d(c,24),d(h,22.38),.094),r(ri,d(h,22.38),d(l,24),.094),r(ri,d(c,24),d(c,22.38),.13),o(f,d(c,24.04,1.9),d(l,24.04,1.9),.092),o(gn,d(c,22.43,1.84),d(l,22.43,1.84),.055),r(An,d(c,.85,1.52),d(c,22.38),.095),r(ri,d(c,1.2,1.38),d(l,22.38),.038),r(ri,d(l,1.2,1.38),d(c,22.38),.038);for(let g=0;g<5;g++){let m=d(c+(l-c)*(g+.5)/5,23.87,1.96);n.gem((a+g)%2?mn:f,m,.132),u>0&&g%2&&s.halo(f,m,.69,.22)}}r(Ft,en(c,24,-2),en(c,24,2),.22),r(An,en(c,22.38,-1.72),en(l,22.38,1.72),.08),r(An,en(c,22.38,1.72),en(l,22.38,-1.72),.08),n.gem(Dt,en(c,24,2.04),.32,.32,.22),s.halo(Dt,en(c,24,2.24),1.06,.39)}for(let a=0;a<6;a++){let c=a*jt/6,l=en(c,1),h=en(c+bn/2,1),f=(g,m,x=2.12)=>Ue(0,0,x).addScaledVector(l,g).addScaledVector(h,m),u=(g,m,x,p,_,v)=>{r(oi,f(m,x),f(p,_),v+.065),o(g,f(m,x,2.25),f(p,_,2.25),v)};u(gn,1,0,20.86,0,.245),u(mn,2,0,20.86,0,.108);for(let g of[-1,1])u(gn,9.8,0,14.85,g*4.62,.2),u(mn,12.35,0,15,g*2.33,.13),u(mn,12.78,2.72*g,15.5,g*2.85,.12),u(fo,15.8,0,18.63,1.69*g,.19),u(fo,18.63,1.69*g,21.18,0,.19),u(gn,5.7,0,8.83,3.09*g,.16),u(mn,8.83,3.09*g,9.12,5.27*g,.16),u(fo,8,0,5.6,g*3.235,.12),n.gem(mn,f(14.85,g*4.62,2.3),.35),s.halo(gn,f(14.85,g*4.62,2.5),1.54,.41);n.gem(mn,f(20.86,0,2.27),.54),s.halo(gn,f(20.86,0,2.52),2.1,.6);let d=c+bn/6;o(fo,en(d,10.53,2.1),en(d,18.5,2.1),.13);for(let g of[-1,1])o(po,en(d,13.2,2.1),en(d+g*.16,16,2.1),.13),o(po,en(d+g*.16,16,2.1),en(d,18.5,2.1),.13)}t.rod(Ft,Ue(0,0,-2.2),Ue(0,0,2.2),2.24,2.24,32,!0),n.rod(gn,Ue(0,0,2.2),Ue(0,0,2.32),2.17,2.17,32,!0),t.build(i,e.solid,"Double truss and radial stays"),n.build(i,e.light,"Six-armed ice crystal"),s.build(i,e.glow,"Rim light diffusion")}function rv(i,e){let t=new At,n=new At,s=new At;for(let o of[-1,1]){let a=(c,l,h)=>Ue(c,l,h*o);for(let c of[-1,1]){let l=c*10.3;t.box(Ft,a(l,.55,5.7),3.5,1.1,3.5),t.box(Si,a(l,1.15,5.7),3.6,.17,3.6),t.rod(ri,a(l,.94,5.7),a(0,28,3.4),1.13,.69,10,!0),t.rod(An,a(l,.94,5.7),a(0,28,3.4),.96,.54,10),t.rod(Ft,a(l,.93,6.27),a(0,28,3.76),.72,.42,8),n.rod(gn,a(l,1.15,6.98),a(0,28,4.16),.115,.1);for(let h of[.07,.4,.7]){let f=d=>a(l*(1-d),1+27*d,5.7-2.3*d),u=1.23-h*.4;t.rod(An,f(h),f(h+.026),u,u,10,!0),n.rod(mn,f(h+.009),f(h+.015),u+.025,u+.025,10)}}t.rod(Ft,a(-10.2,.84,5.68),a(10.2,.84,5.68),.44,.44,8),n.rod(gn,a(-10.2,.87,6.15),a(10.2,.87,6.15),.09),t.rod(Ft,a(0,28,2.35),a(0,28,4.44),2.56,2.56,32,!0),t.rod(Ot,a(0,28,4.44),a(0,28,4.71),2.48,2.2,32,!0),n.rod(gn,a(0,28,4.7),a(0,28,4.82),2.2,2.2,32,!0),t.rod(oi,a(0,28,4.82),a(0,28,5.05),1.98,1.88,32,!0);for(let c=0;c<6;c++){let l=jt*c/6,h=(f,u)=>en(f,u,5.12*o).add(Ue(0,28));n.rod(mn,h(l,0),h(l,1.62),.086);for(let f of[-1,1])n.rod(mn,h(l,.82),h(l+f*.34,1.34),.067)}}t.box(Ft,Ue(0,.63,1.27),16,1.26,9.7),t.box(Si,Ue(0,1.28,1.27),16.1,.14,9.8);let r=8;for(let o=0;o<r;o++){let a=(o+1)*1.35/r,c=8.81-o*.355;t.box(An,Ue(0,a*.5,c),6.08,a,.36),t.box(ri,Ue(0,a-.024,c),6.15,.058,.37),n.box(Dt,Ue(0,a-.063,c+.184),6.06,.034,.022)}for(let o of[-1,1]){let a=(c,l,h)=>Ue(o*c,l,h);n.box(gn,a(5.55,.96,6.14),4.87,.095,.07),t.rod(Ft,a(3,.96,8.97),a(3,2.37,6.02),.076),n.rod(Dt,a(3,1.02,8.97),a(3,2.43,6.02),.041);for(let c=0;c<=6;c++){let l=8.94-c*.49,h=1+c*.23;t.rod(Ft,a(3,h-1,l),a(3,h,l),.05)}for(let c of[1.92,2.35])t.rod(An,a(3,c,6.04),a(7.82,c,6.04),.056),t.rod(An,a(7.82,c,6.04),a(7.82,c,1.68),.056),t.rod(An,a(7.82,c,1.68),a(4.2,c,1.68),.056);for(let c=0;c<=8;c++){let l=3+.6*c;t.rod(Ft,a(l,1.32,6.04),a(l,2.36,6.04),.042),c%2===0&&n.gem(Dt,a(l,2.41,6.04),.105),t.rod(Ft,a(7.82,1.32,6.04-c*.54),a(7.82,2.36,6.04-c*.54),.042)}for(let c of[4,7.4])t.box(oi,a(c,2.3,3.11),.29,2.1,.29),t.box(Ot,a(c,2.9,3.11),.38,.5,.38),n.box(Dt,a(c,2.9,3.12),.4,.41,.4),s.halo(Dt,a(c,2.9,3.35),.91,.43);t.box(Ft,a(5.65,3.45,3.55),4,.28,2.54),t.box(Si,a(5.65,3.63,3.55),4.12,.16,2.58),t.box(oi,a(5.65,1.92,3.11),3.52,1.12,.95),t.box(Ot,a(5.65,2.49,3.11),3.58,.095,1.03),n.box(Dt,a(5.65,2.25,3.59),3.36,.09,.046)}t.build(i,e.solid,"Boarding station and tapered trestles"),n.build(i,e.light,"Stair and bearing lights"),s.build(i,e.glow,"Station lanterns")}function ov(i,e){let t=new At,n=new At,s=new At,r=(u,d,g)=>[[d,g-.42],[d,.42-g],[d-.44,-g],[.44-d,-g],[-d,.42-g],[-d,g-.42],[.44-d,g],[d-.44,g]].map(([m,x])=>Ue(m,u,x)),o=[[-2.57,.96,.89],[-2.38,1.27,1.16],[-2.32,1.32,1.19],[-1.86,1.52,1.32],[-1.74,1.53,1.32],[-1.69,1.53,1.32],[-.55,1.42,1.24],[-.47,1.48,1.3],[-.34,1.44,1.27],[-.17,.98,.84],[-.08,.43,.46]].map(u=>r(...u)),a=[[t,Ul],[n,mn],[t,oi],[t,Ft],[n,gn],[s,5356287],[t,Ft],[n,mn],[t,ri],[t,Si]];for(let u=0;u<a.length;u++)a[u][0].join(a[u][1],o[u],o[u+1]);t.cap(Ul,o[0],!0),t.cap(ri,o[2]),t.cap(Ft,o[7],!0),t.cap(Si,o[10]);for(let u=0;u<8;u++)t.rod(Ft,o[5][u],o[6][u],.055,.055,5),t.rod(Ot,o[4][u],o[2][u],.043,.038,4);for(let u of[-1,1]){t.box(Ft,Ue(u*1.025,-2.19,0),.59,.32,1.63),t.box(_a,Ue(u*1.025,-1.99,0),.62,.12,1.66),t.box(_a,Ue(u*1.29,-1.8,0),.085,.41,1.62),t.box(Un,Ue(u*.96,-1.926,0),.45,.017,.031);for(let d of[-1,1])t.box(Ot,Ue(u*1.01,-1.79,d*.82),.52,.049,.067),t.box(Ft,Ue(u*.82,-1.93,d*.82),.046,.26,.046);n.gem(Dt,Ue(0,-.61,u*1.23),.145,.11,.075),t.box(Ft,Ue(0,-.195,u*.72),.48,.42,.24)}let c=t.build(i,e.solid,"Panoramic gondolas",Vi),l=n.build(i,e.light,"Cabin strips",Vi),h=s.build(i,e.glass,"Tinted glazing",Vi);for(let u=0;u<Vi;u++){let d=Fl([6356223,16759260,16309913,10333951][u%4]);l.setColorAt(u,d)}let f=[c,l,h];for(let u of f)u.boundingSphere=new Bt(Ue(0,Nl),27);return f}function Xp(){let i=new pt,e=new pt,t=Wp();i.name="Snow crystal observation wheel",e.position.y=Nl,i.add(e),rv(i,t),sv(e,t);let n=ov(i,t),s=new qe;function r(a){let c=a*tf;e.rotation.z=c;for(let l=0;l<Vi;l++){let h=c+l*jt/Vi;s.makeTranslation(ef*on(h),Nl-ef*Nn(h),0);for(let f of n)f.setMatrixAt(l,s)}for(let l of n)l.instanceMatrix.needsUpdate=!0}function o(a,c,l){let h=jt/Vi,f=(l+c)*tf-Math.round(l*tf/h)*h,u=en(f,ef).add(Ue(0,Nl)),d=a%2===0?1:-1,g=u.clone().add(Ue(1.038*d,-1.925,a<2?.405:-.405)),m=d*bn/2,x=Math.min(c,50-c);if(x<3.15){let y=u.clone().add(Ue(1.05*Nn(f),-.32+x*.26,5.48-x*.34)),M=u.clone().add(Ue(0,-1.12,0));return{position:g,yaw:m,camera:y,target:M}}let p=.5-.5*Nn(f),_=u.clone().add(Ue(.06*d,-.988,2.9)),v=_.clone().add(Ue(-on(f)*11+on(c*.47)*1.9,-1.5-p*10,20));return{position:g,yaw:m,camera:_,target:v}}return r(0),{root:i,update:r,ride:o}}var xa=jt/10,qp=6.55,mo=8,ya=2*mo;function av(i,e){let t=new At,n=new At;t.lathe([Ft,An,ri],[[0,8.77],[.26,8.77],[.43,8.58],[.49,8.57]],64,!0),n.lathe(Dt,[[.28,8.76],[.363,8.69]],64);for(let s=0;s<10;s++){let r=-bn*.5+(s-4.5)*.071;t.box(An,it(r,8.82,.1),.81,.2,.645,r),t.box(ri,it(r,8.82,.206),.81,.045,.645,r),n.box(Dt,it(r,9.227,.125),.015,.045,.645,r)}for(let s=0;s<36;s++){let r=(s+.5)*jt/36,o=(s+1.5)*jt/36;if(-on(r)>.876)continue;let a=c=>it(r,8.48,c);if(t.rod(oi,a(.42),a(1.48),.054),t.gem(Un,a(1.48),.12,.16,.12),n.gem(Dt,a(1.61),.095,.15,.095),!(-on(o)>.876))for(let c of[.83,1.34])t.rod(Ot,a(c),it(o,8.48,c),.037,.037,5)}t.build(i,e.solid,"Fixed carousel foundation and handrails"),n.build(i,e.light,"Welcome lights")}function cv(i,e){let t=new At,n=new At,s=16,r=[[8.54,5.76],[7.95,6.22],[6.03,6.83],[4.24,7.61],[2.21,9.06],[1.14,9.62]],o=(c,l,h=0)=>it(c,r[l][0],r[l][1]+h),a=[10236507,1407893,15292525,2447252];for(let c=0;c<s;c++){let l=jt/s,h=c*l,f=h+l,u=.5*(h+f),d=a[c%4];for(let m=1;m<r.length;m++){t.rod(Ot,o(h,m-1,.03),o(h,m,.03),.087,.066),n.rod(Dt,o(h,m-1,.1),o(h,m,.1),.047,.045,5);for(let x=0;x<3;x++){let p=h+x*l/3,_=p+l/3,v=y=>.095*on((y-h)/l*bn);t.face(d,o(p,m-1,v(p)),o(_,m-1,v(_)),o(_,m,v(_)),o(p,m,v(p)))}}t.rod(Un,it(h,8.38,5.5),it(h,1.58,5.38),.089),t.face(c%2?11105105:14325351,it(h,1.48,5.43),it(f,1.48,5.43),it(f,8.46,5.57),it(h,8.46,5.57));let g=m=>4.97-.42*Math.pow(Math.max(0,on(m*bn)),1.47);for(let m=0;m<8;m++){let x=h+m*l/8,p=x+l/8,_=g(m/8),v=g((m+1)/8);t.face(c%2?Ft:oi,it(x,8.53,_),it(p,8.53,v),it(p,8.53,5.78),it(x,8.53,5.78)),n.rod(Dt,it(x,8.54,_),it(p,8.54,v),.048,.048,4),n.gem(m%2?Dt:mn,it(x,8.6,5.64),.082),n.gem(c%2?po:gn,it(x,8.59,_+.104),.078),n.gem(Dt,it(x,7.96,5.48),.077)}for(let m of[-1,1])t.rod(Ot,it(u,8.57,5.49),it(u+m*.064,8.57,5.12),.056),t.rod(Ot,it(u+m*.064,8.57,5.12),it(u,8.57,4.75),.056);n.gem(c%2?po:gn,it(u,8.59,5.12),.266,.302,.266),t.gem(Ot,it(h,8.54,5.18),.18,.45,.18),t.gem(Ot,it(h,8.54,4.72),.105,.27,.105),n.gem(Dt,it(h,8.54,4.53),.09,.14,.09);for(let m=1;m<7;m++){let x=it(h,m+1.1,5.308+m*.024);n.gem(Dt,x,.093,.15,.093)}}t.lathe([Un,Si,An,Ot,oi,oi,Un],[[9.13,1.91],[9.32,2.07],[9.57,1.87],[9.71,1.48],[10.32,1.46],[10.67,1.62],[10.94,1.2],[11.31,.32]],32,!0),n.lathe(Dt,[[9.79,1.486],[10.22,1.49]],32);for(let c=0;c<16;c++){let l=c*jt/16;t.rod(Ot,it(l,1.5,9.69),it(l,1.5,10.31),.075),n.rod(Dt,it(l,1.62,10.65),it(l,.25,11.37),.035)}t.rod(Un,Ue(0,11),Ue(0,12.32),.137,.072),t.orb(Ot,Ue(0,11.41),.38,.4,.38,10);for(let c=0;c<8;c++){let l=c*bn/4;n.rod(Dt,Ue(0,12.27),en(l,c%2?.61:.96).add(Ue(0,12.27)),.132,.007)}n.gem(mn,Ue(0,12.27),.37,.41,.37),t.build(i,e.solid,"Scalloped crown and cupola"),n.build(i,e.light,"Golden ribbons and fascia jewels")}function lv(i,e){let t=new At,n=new At;t.lathe([Ul,Un,Ft],[[.476,8.095],[.535,8.095],[.64,8.082],[.697,8.02]],64),n.lathe(gn,[[.54,8.1],[.588,8.1]],64);for(let s=0;s<64;s++){let r=s*jt/64,o=(s+1)*jt/64;t.face(s%2?12548193:13207406,Ue(0,.69),it(r,8.02,.697),it(o,8.02,.697));for(let a of[3.33,5.25,7.78])t.face(Ot,it(r,a,.701),it(r,a+.084,.701),it(o,a+.084,.701),it(o,a,.701))}t.lathe([Un,oi,Ft,Ot,Ft,oi,Un],[[.69,2.45],[.81,2.45],[1.08,2.29],[1.38,1.83],[1.53,1.75],[4.35,1.75],[4.87,2.15],[5.39,2.47]],32);for(let s=0;s<16;s++){let r=s*jt/16,o=r+bn/16;t.rod(Ot,it(r,1.816,1.42),it(r,1.816,4.55),.087);for(let a of[1.7,4.08])t.gem(Un,it(r,1.817,a),.145,.245,.145);t.box(s%2?An:ri,it(o,1.756,2.9),.042,2.16,.513,o),n.gem(s%2?po:gn,it(o,1.798,2.88),.191,.61,.191),n.gem(Dt,it(r,2.19,4.84),.18,.27,.18)}for(let s=0;s<ya;s++){let r=s*bn/mo,o=s%2?4.29:qp,a=c=>it(r,o,c).add(it(r-bn/2,.565));t.rod(Un,a(.68),a(5.5),.067,.067,8);for(let c of[.79,5.3])t.rod(Ot,a(c-.1),a(c+.1),.155,.14,8,!0);for(let c=0;c<7;c++){let l=3.2+c*.28;n.rod(Dt,a(l),a(l+.052),.072,.072,8)}}t.build(i,e.solid,"Rotating turntable and polished poles"),n.build(i,e.light,"Mirror lanterns")}function uv(i,e){let t=new At,n=new At,s=12120063,r=7588326;function o(c,l,h){let f;for(let u=0;u<c.length;u++){let[d,g,m,x]=c[u],p=[];for(let _=0;_<h;_++)p.push(Ue(m*Nn(_*jt/h),g+x*on(_*jt/h),d));f?t.join(l[u-1],f,p):t.cap(l[0],p,!0),f=p}t.cap(l[l.length-1],f)}o([[-.79,1.14,.121,.17],[-.66,1.123,.31,.34],[-.43,1.09,.359,.385],[.026,1.086,.29,.286],[.346,1.1,.311,.328],[.559,1.12,.349,.361],[.766,1.122,.289,.279],[.865,1.14,.094,.164]],[Si,s,s,s,s,s,r],10),t.lathe([s,s,s,Si],[[.956,.259,0,-.51,.275],[1.279,.305,0,-.561,.313],[1.59,.212,0,-.657,.226],[1.816,.149,0,-.838,.164],[2.07,.137,0,-.884,.121]],9,!0),o([[-1.453,1.916,.103,.088],[-1.344,1.906,.124,.111],[-1.197,1.97,.134,.144],[-1.026,2.055,.179,.214],[-.843,2.081,.166,.185],[-.772,2.07,.094,.119]],[Si,s,s,s,r],8),n.gem(iv,Ue(0,1.967,-1.459),.094,.077,.073),t.gem(Si,Ue(0,1.31,-.817),.168,.326,.11),t.rod(_a,Ue(0,1.441,-.607),Ue(0,1.56,-.657),.285,.258,10),t.rod(Ot,Ue(0,1.464,-.625),Ue(0,1.491,-.634),.284,.278,10),n.gem(Dt,Ue(0,1.37,-.952),.115,.126,.089),t.rod(r,Ue(0,1.193,.762),Ue(0,1.388,1.012),.094,.129),t.rod(Si,Ue(0,1.388,1.012),Ue(0,1.444,1.215),.129,.019),t.orb(oi,Ue(0,1.215,.022),.381,.213,.411,10,4),t.box(Un,Ue(0,1.408,0),.549,.086,.66),t.box(_a,Ue(0,1.487,0),.49,.104,.577),t.box(Ot,Ue(0,1.535,.299),.481,.159,.083);for(let c of[-1,1]){let l=(d,g,m)=>Ue(d*c,g,m);t.orb(Ul,l(.162,2.092,-1.06),.039,.057,.046,5,3),n.gem(mn,l(.194,2.108,-1.064),.014),t.rod(s,l(.119,2.184,-.878),l(.337,2.381,-.731),.093,.022,5,!0),t.gem(_a,l(.223,2.278,-.845),.052,.08,.036);let h=[l(.097,2.221,-.95),l(.189,2.438,-.869),l(.312,2.604,-.666),l(.372,2.76,-.536),l(.407,2.94,-.503)];for(let d=0;d<4;d++){let g=.054-.011*d;if(t.rod(Ot,h[d],h[d+1],g,g-.011,5),d>0){let m=h[d],x=m.clone().add(l(.042,.17,-.111));t.rod(Ot,m,x,.027,.005,5),n.gem(Dt,x,.023)}}let f=c===1?[l(.239,1.12,-.47),l(.251,.623,-.767),l(.249,.507,-1.177),l(.246,.423,-1.229)]:[l(.225,1.09,-.471),l(.234,.644,-.594),l(.234,.281,-.354),l(.234,.155,-.388)],u=c===1?[l(.217,1.052,.57),l(.228,.731,.483),l(.227,.455,.786),l(.227,.127,.866)]:[l(.231,1.126,.525),l(.235,.722,.734),l(.236,.608,1.151),l(.237,.285,1.375)];for(let[d,g,m,x]of[f,u])t.rod(s,d,g,.153,.092,7,!0),t.rod(r,g,m,.098,.063,6,!0),t.rod(s,m,x,.065,.055,6,!0),t.rod(Ot,x,x.clone().add(Ue(0,.067)),.073,.076,6,!0),t.rod(Ft,x,x.clone().add(Ue(0,-.084,-.032)),.069,.094,6,!0);t.rod(Un,l(.135,2.024,-1.208),l(.241,1.555,-.403),.021,.021,5),t.rod(Un,l(.241,1.555,-.403),l(.243,1.656,-.282),.02,.023,5),t.rod(Ot,l(.37,1.23,0),l(.422,.98,.038),.036,.028,4),t.box(Ot,l(.418,.98,.024),.116,.046,.181),n.gem(Dt,l(.373,1.246,0),.021,.098,.083)}let a=[t.build(i,e.solid,"Carved ice reindeer",ya),n.build(i,e.light,"Reindeer bells",ya)];for(let c of a)c.boundingSphere=new Bt(Ue(0,2.57,0),8.3);for(let c=0;c<ya;c++)a[0].setColorAt(c,Fl([16777215,13102591,16769754,15914495][c%4]));return a}function Gp(i,e){let t=i*bn/mo,n=i%2?4.29:qp,s=1.19+.285*on(xa*4*e+t*3);return it(t,n,s)}function Yp(){let i=new pt,e=new pt,t=Wp();i.name="Winter reindeer carousel",i.add(e),av(i,t),cv(e,t),lv(e,t);let n=uv(e,t),s=new qe;function r(a){e.rotation.y=xa*a;for(let c=0;c<ya;c++){s.makeRotationY(c*bn/mo).setPosition(Gp(c,a));for(let l of n)l.setMatrixAt(c,s)}for(let c of n)c.instanceMatrix.needsUpdate=!0}function o(a,c,l){let h=l+c,f=(-bn/2-xa*l)*mo/jt,u=2*(a+4*((Math.round((f-a)/4)%2+2)%2)),d=xa*h+u*bn/mo,g=Gp(u,h).applyAxisAngle(Dl,xa*h),m=g.clone().add(Ue(0,1.54,0)),x=.34+.93*Nn(c*.385),p=Ue(4.03-.41*on(c*.57),2.16+.535*on(c*.71),x*2.58).applyAxisAngle(Dl,d).add(g),_=g.clone().add(Ue(0,1.486,-.187).applyAxisAngle(Dl,d));return{position:m,yaw:d,camera:p,target:_}}return r(0),{root:i,update:r,ride:o}}function Kp(i,e,t){let n=e===0,s=e===1,r=e===2,o=[521,300,372][e],a=[-85,101,141][e],c=[29,13,48][e],l=[38.4,13,24][e],h=l/2,f=[27,24,44][e];function u(P){return f*(1-P)**(n?6:s?2.8:1.55)+.16+(n?0:(s?.55:1)*Ie(Ve*P)*Ie(10*Ve*P))}let d=P=>n?3.7*Ie(P*Et*2):s?6*Ie(Et*3*P):8*Ie(Et*2*P),g=c,m=Array(o+1);for(let P=o;P>=0;P--){let O=a+d(P/o),z=u(P/o);P<o&&(g-=Math.sqrt(1-(O-m[P+1].x)**2-(z-m[P+1].y)**2)),m[P]=ne(O,z,g)}let x=(P,O=0)=>{let z=_e(Math.floor(P),0,o-1),W=m[z].clone().lerp(m[z+1],P-z);return W.x+=O,W},p=P=>x(P-.5).y-x(P+.5).y,_=P=>{let O=x(P+1).sub(x(P-1));return Kt(O.x,O.z)},v=Zn(i),{box:y,ball:M,cyl:T,beam:A}=v,R=[],b=[],S=[],C=new ke;function L(P,O,z,W,Q,ee=Q){let re=R.length/3;for(let k=0;k<=o;k+=1){let q=m[k];R.push(q.x+P,q.y+O,q.z,q.x+z,q.y+W,q.z);for(let j of[Q,ee])C.set(j),b.push(C.r,C.g,C.b);k>0&&S.push(re-2,re,re-1,re,re+1,re-1),re+=2}}if(n){L(-h,0,h,0,9754618,12121855);for(let P=0;P<=24;P++){let O=-h+1.6*P,z=P===0||P===24?.26:.099;if(L(O-z,0,O-z,.49,3244477,7924991),L(O-z,.49,O+z,.49,P%4===0?16759158:12648447),L(O+z,.49,O+z,0,7924991,3694247),P<24)for(let W of[.54,1.06])L(O+W-.016,.008,O+W+.016,.008,5615321)}}else{L(-h,0,h,0,12836351,16776703);for(let P=-4;P<=4;P++)L(P*l/10-.032,.006,P*l/10+.032,.006,11851761)}for(let P of[-1,1]){let O=P*h;L(O,0,O+P*2.5,n?-.3:.85,12053247,13885183),L(O+P*2.5,n?-.3:.85,O+P*(n?4:10),-f-2,8298441,3954550),n&&(L(O,-.9,O,.85,3627751,4972287),L(O,.85,O+P*.45,.85,14942207));for(let z=0;z<=o;z+=n?9:7){let W=x(z,O),Q=x(Qe(z+(n?9:7),o),O),ee=n?[5636095,12290559,4111103][Math.floor(z/45)%3]:s?16751427:14563399;z<o&&(A(ee,W.clone().add(ne(0,.89,0)),Q.clone().add(ne(0,.89,0)),.058,1),A(n?9104127:7420521,W.clone().add(ne(0,.48,0)),Q.clone().add(ne(0,.48,0)),.04)),T(4812972,W.x,W.y+.7,W.z,.099,1.6),M(16768675,W.x,W.y+1.58,W.z,.18,.18,.18,1),!n&&z%14===0&&t(W.x+P*(2.08+Ke()*.39),W.z,4+Ke()*4,W.y+.42),n&&z%18===0&&(y(6462425,W.x,W.y+1.1,W.z,1.2,2.2,1.2),T(9290751,W.x,W.y+3,W.z,.8,1.7,0,6),M(16763488,W.x,W.y+3.85,W.z,.19,.19,.19,1))}}let F=new ut;F.setAttribute("position",new $e(R,3)),F.setAttribute("color",new $e(b,3)),F.setIndex(S),F.computeVertexNormals(),i.add(new mt(F,new Wt({vertexColors:!0,side:ln,roughness:n?.21:.84,metalness:n?.14:0})));let H=[];if(!n)for(let P=0,O=25;O<o-13;O+=s?29:24,P++){let z=(s?2.2:5.8)*Ie(2.33*P+.4),W=s?2.5:3.1,Q=x(O,z),ee=s?16760119:P%2?2525439:16724299;H.push({s:O,mid:z,rad:W});for(let re of[-1,1]){let k=Q.x+re*W;T(ee,k,Q.y+1.35,Q.z,.067,2.7,.067,7,1),r&&y(ee,k+re*.48,Q.y+2.05,Q.z,.97,.84,.053,1),M(16777215,k,Q.y+2.72,Q.z,.108,.108,.108,1)}if(s)for(let re=0;re<12;re++){let k=q=>ne(Q.x+W*Oe(q),Q.y+2.7+Ie(q)*1.44,Q.z);A(ee,k(re*Ve/12),k((re+1)*Ve/12),.072,1)}}let U=x(0);y(5275326,U.x,f/2,U.z-4,l+1,f+.24,8),y(14875391,U.x,f+.18,U.z-4,l+2,.13,8);for(let P=0;P<=6;P++){let O=U.x-h+P*l/6;Math.abs(O-U.x)<5||(T(6534873,O,f+2.6,U.z-3,.28,5),T(7719679,O,f+6.5,U.z-3,1.42,3.2,0,6),M(16759394,O,f+8.15,U.z-3,.22,.22,.22,1))}y(5009822,U.x,f+5,U.z-3,l+3,.5,7),y(16375186,U.x,f+4.77,U.z+.5,l+3,.11,.12,1);for(let P of[-1,1])T(4813987,a+h*P,3,c,.25,6);for(let P=0;P<32;P++)for(let O=0;O<2;O++)y((P+O)%2?1320270:15596287,a-h+l*(P+.5)/32,5.35+.52*O,c,l/32,.52,.24,1);for(let P=0;P<5;P++)y(11595263,a,.12-P*.03,c+.32+P*.6,l,.16,.6);return v.flush(),{length:o,at:x,grade:p,heading:_,gates:H,half:h,ice:n,tube:s,ski:r}}var Zp=[[-1.01,.013,.148],[-.993,.044,.125],[-.948,.065,.079],[-.875,.069,.036],[-.77,.067,.011],[-.61,.061,.009],[-.29,.055,.012],[0,.052,.016],[.29,.055,.013],[.67,.063,.008],[.76,.062,.011],[.807,.054,.019],[.82,.039,.025]];function jp(i){let e=[],t=[],n=i?0:.009,s=i?.009:.033;for(let a=0;a<Zp.length;a++){let[c,l,h]=Zp[a],f=a*4;if(e.push(-l,h+n,c,-l,h+s,c,l,h+s,c,l,h+n,c),a>0)for(let u=0;u<4;u++){let d=f+u,g=f+(u+1)%4;t.push(d-4,d,g,g,g-4,d-4)}}let r=e.length/3-4;t.push(0,1,2,0,2,3,r+2,r+1,r,r+3,r+2,r);let o=new ut;return o.setIndex(t),o.setAttribute("position",new $e(e,3)),o.computeVertexNormals(),o}var hv=jp(!1),fv=jp(!0);function go(i){let e=new pt,t=new pt,n=new pt,s=Zn(e);for(let o of[-.26,.26]){s.box(3425124,o,.05,0,.06,.08,1.48),s.beam(3425124,ne(o,.05,-.72),ne(o,.25,-.96),.049);for(let a of[-.41,.27])s.box(14182455,o,.135,a,.075,.18,.08);s.beam(15199478,ne(o,.22,-.93),ne(o,.43,-.27),.025)}for(let o=-3;o<=3;o++)s.box(o%2?16760945:i,o*.093,.24,-.16,.082,.08,1.23);s.box(i,0,.19,.43,.68,.14,.15),s.flush(),s=Zn(t);let r=new rr(.6,.225,12,32);s.add(r,i,0,.24,0,1,1,1,0,[Ve/2,0,0]),s.cyl(2503267,0,.18,0,.53,.13,.53,28);for(let o=0;o<8;o++){let a=o*Ve/4;s.box(o%2?2108239:16773045,Ie(a)*.62,.435,Oe(a)*.62,.14,.058,.27,0,[0,a,0])}s.flush(),s=Zn(n);for(let o of[-.15,.15]){s.add(hv,i,o,0,0,1,1,1),s.add(fv,2307401,o,0,0,1,1,1),s.box(1584199,o,.068,-.047,.125,.044,.419);for(let a of[-.248,.134])s.box(12638695,o,.087,a,.129,.046,.072),s.box(1848399,o,.121,a,.102,.048,.064),s.box(i,o,.145,a,.063,.012,.045);for(let a of[-.719,-.657,.615])s.box(16776442,o,.044,a,.114,.004,.023,0,[.012,.25,0]);s.box(1455191,o,.045,-.435,.031,.004,.2)}return s.flush(),[e,t,n]}var _o=[{shape:[142,138,129,97],skin:"#f3af7e",hair:2694443,lit:5517370,brow:"#351c22",iris:"#934a20",glint:"#ffbb58",eyes:50,width:26,height:18,slant:-2,browW:9,nose:23,lip:37,grin:.66},{shape:[134,140,122,73],skin:"#ffcfad",hair:8993063,lit:13855285,brow:"#823922",iris:"#096885",glint:"#4eeae5",eyes:54,width:27,height:22,slant:1,browW:6,nose:17,lip:33,grin:.8},{shape:[141,145,134,103],skin:"#b96a49",hair:2627623,lit:4990516,brow:"#331a1c",iris:"#704027",glint:"#ffbc65",eyes:53,width:26,height:19,slant:4,browW:10,nose:25,lip:41,grin:.83},{shape:[129,130,116,78],skin:"#ffd4ae",hair:4333617,lit:8468568,brow:"#572635",iris:"#466b4d",glint:"#c1f284",eyes:49,width:25,height:17,slant:3,browW:6,nose:16,lip:32,grin:.55},{shape:[139,143,131,105],skin:"#e9ac83",hair:8619155,lit:12764369,brow:"#544655",iris:"#326b8e",glint:"#abdfe6",eyes:52,width:24,height:15,slant:-3,browW:10,nose:24,lip:37,grin:.67},{shape:[136,135,118,91],skin:"#9f573e",hair:2169126,lit:4400683,brow:"#251621",iris:"#683f31",glint:"#d88945",eyes:51,width:26,height:21,slant:2,browW:7,nose:22,lip:39,grin:.78}],{sin:Jt,cos:xr,max:wi,min:Ma,exp:dv,abs:rf,PI:ba}=Math,Os=i=>Ma(1,wi(0,i)),hs=i=>(i=Os(i),i*i*(3-2*i)),Fs=(i,e,t,n)=>dv(-((i/t)**2+(e/n)**2)),nf=new Map;function pv(i){let{shape:[e,t,n,s],nose:r,eyes:o}=_o[i],a=[[-143,4,6,-47],[-137,s*.58,66,-42],[-120,s,103,-24],[-89,n,129,-12],[-46,t,145,-4],[0,e,153,1],[52,e*.98,151,2],[90,e*.9,124,4],[135,61,77,9],[153,2,4,12]],c=[],l=[],h=[],f=[[],[],[],[]],u=43,d=39;for(let m=0;m<=d;m++){let x=-143+296*m/d,p=0;for(;p<a.length-2&&x>a[p+1][0];)p++;let[_,v,y,M]=[a[wi(0,p-1)],a[p],a[p+1],a[Ma(a.length-1,p+2)]],T=(x-v[0])/(y[0]-v[0]),A=C=>v[C]+.5*T*(y[C]-_[C]+T*(2*_[C]-5*v[C]+4*y[C]-M[C]+T*(3*(v[C]-y[C])+M[C]-_[C]))),R=A(1),b=A(2),S=A(3);for(let C=0;C<u;C++){let L=ba*(C/(u-1)-.5),F=R*Jt(L),H=rf(F),U=Fs(H-75,x+38,43,28),P=Fs(H-o,x-5,30,21),O=Fs(H-o,x-34,42,16),z=Fs(F,x+67,42,14),W=Fs(F,x+31,r*.89,14)*(.68*r)+Fs(F,x+11,13,33)*10+Fs(H-r*.66,x+34,10,8)*4.6,Q=S-b*xr(L)-W-6*U+3.1*P-4*O-4.1*z-6*Fs(F,x+106,41,21),ee=hs((-x-38)/68);if(c.push(F*.001,x*.001,Q*.001),h.push(.5-F/320,(x+160)/320),f[0].push(0,-.015*ee,.003*ee+.007*z),f[1].push(.003*F/100*U,.005*U,-.004*U),f[2].push(0,.005*O,-.002*O),f[3].push(0,0,-.0021*P),m&&C){let re=m*u+C;l.push(re-u-1,re-1,re-u,re-u,re-1,re)}}}let g=new ut;return g.setIndex(l),g.setAttribute("position",new $e(c,3)),g.setAttribute("uv",new $e(h,2)),g.morphTargetsRelative=!0,g.morphAttributes.position=f.map(m=>new $e(m,3)),g.computeVertexNormals(),g}function Jp({loft:i,oval:e,strip:t},n,s,r,o,a){let{hair:c,lit:l,skin:h}=_o[n],f=1385539,u=16775400,d=n===2||n===5,g=n===1?u:s,m=n===3?2700628:n===1?s:r,x=n===0?15110199:n===1?u:n===3?16759413:f,p=(_,v,y,M,T,A,R,b=c,S=0)=>{i(b,_,v,y,[[-T,A*.08,R*.21,.68,S,M],[-T*.77,A*.59,R*.72,.88,S*.74,M*.59],[-T*.35,A,R,1,S*.2,M*.14],[0,A*.9,R*.91,.8,0,0],[.011,A*.4,R*.41,.55,0,0]],9)};e(c,0,.02,.054,.155,.161,.128,18,10);for(let _ of[-1,1])e(h,_*.139,-.015,.002,.021,.051,.037),p(_*.136,.084,-.046,-_*.012,.167,.031,.053,c,-.024),p(_*.119,.078,-.085,_*.001,.101,.021,.027,l,-.021),e(f,_*.151,.006,.011,.033,.075,.075),e(x,_*.169,.008,.01,.031,.061,.062),e(n===1?a:m,_*.189,.009,.01,.016,.046,.045),e(n===1?u:a,_*.202,.011,.009,.007,.022,.022,8,4);if(n===0||n===4){for(let _=0;_<6;_++){let v=-.112+_*.042,y=-.141+.56*v*v/.14;p(v,.081,y,n===0?.029:-.026,.041+.011*Jt(_*1.77),.029,.02,c,-.009),p(v-.008,.078,y-.015,n===0?.026:-.02,.032+.009*Jt(_*1.77),.007,.006,l,-.006)}for(let _=-3;_<=3;_++)p(_*.033,.05,.149-_*_*.005,.018,.139+.014*Jt(_),.035,.034)}else if(n===1)for(let _ of[-1,1]){p(_*.058,.078,-.131,_*.058,.064,.047,.023),p(_*.046,.069,-.153,_*.052,.045,.019,.009,l,.018),p(_*.106,.056,-.105,_*.019,.151,.018,.017,c,-.013);for(let v=0;v<6;v++){let y=.101+v*.011,M=_*(.119+.009*v);e(v%2?c:l,M+_*.009*(v%2?1:-1),-.063-v*.031,y,.039-v*.0018,.048,.041,9,5),e(v%2?l:c,M-_*.013*(v%2?1:-1),-.074-v*.031,y-.015,.025,.031,.027,9,5)}e(a,_*.165,-.237,.159,.038,.022,.045,10,5),p(_*.166,-.241,.155,_*.017,.064,.032,.033,c,.02)}else if(n===2||n===5){for(let _=-5;_<=5;_++){let v=_*.023;e(_%3?c:l,v,.077+.004*Jt(_*1.1),-.136+v*v*3.62,.027,.027,.032,9,5)}for(let _=-3;_<=3;_++)e(c,_*.036,-.067+.01*Jt(_*1.58),.132-.005*_*_,.046,.04,.048);for(let _ of[-1,1])e(c,.124*_,.03,-.089,.029,.039,.036),e(16761973,_*.16,-.046,-.017,.011,.013,.012)}else{for(let _ of[-1,1]){p(_*.116,.083,.032,_*.043,.229,.051,.093,c,.028),p(_*.121,.09,-.065,_*.039,.234,.034,.051,l,.029),p(_*.105,.086,-.11,_*.036,.184,.024,.035,c,-.006);for(let v=0;v<3;v++)p(_*(.024+v*.04),.031,.152-v*.009,_*.023,.187-.012*v,.039,.053)}for(let _=0;_<5;_++)p(-.078+_*.041,.098,-.146+.012*rf(_-2),-.05,.085-.009*_,.033,.031,c,-.007);for(let _=0;_<2;_++)t(16763739,.116,.028+_*.011,-.139,.033,.005,.005,-.42);for(let _ of[-1,1]){for(let v of[-1,1]){let y=[];for(let M=0;M<=16;M++){let T=ba*(M/16-.5),A=_*.051+v*.041*xr(T);y.push([.01+.035*Jt(T),.0032/wi(.25,xr(T)),.0034,1,-.172+A*A*2.19,A])}i(3808037,0,0,0,y,6)}e(16759669,_*.092,.017,-.155,.005,.005,.006,8,4),i(3808037,0,0,0,[[.011,.004,.009,1,-.057,_*.149],[.017,.005,.008,1,-.121,_*.132],[.02,.005,.005,1,-.154,_*.092]],6)}t(12218685,0,.017,-.172,.023,.006,.005)}if(d){i(s,0,0,0,[[.072,.173,.187],[.123,.17,.184],[.166,.138,.151],[.203,.071,.084],[.216,.018,.023]],22),i(f,0,0,0,[[.074,.177,.19],[.111,.177,.19]],22),i(a,0,0,0,[[.083,.179,.191],[.094,.178,.191]],22),t(u,0,.092,.191,.062,.024,.01);for(let _=-1;_<=1;_++)t(f,_*.035,.147,.168,.014,.036,.008);t(f,0,.122,-.185,.091,.057,.052);for(let _ of[-1,1]){let v=_*.07;e(f,v,.118,-.173,.091,.055,.033,14,8),e(n===2?935539:10107682,v,.119,-.186,.083,.046,.031,14,8),e(n===2?2211548:16353076,v,.127,-.192,.078,.034,.029,14,8),e(n===2?9173498:16764782,v,.141,-.204,.061,.013,.013,12,6),t(13828095,v,.125,-.221,.011,.045,.004,-.58),t(u,v-.018,.12,-.221,.005,.032,.004,-.58)}}else{let _=n===3?3159635:n===1?u:o,v=n===3?.203:.223;i(g,0,0,0,[[.069,.162,.176],[.121,.168,.182],[.16,.144,.164],[.191,.108,.125,1,.009],[v,.051,.074,1,.027,.013],[v+.004,.017,.036,1,.035,.018]],22),i(_,0,0,0,[[.062,.162,.174],[.065,.173,.186],[.083,.176,.19],[.118,.171,.184],[.126,.157,.174]],22),i(n===1?s:a,0,0,0,[[.075,.176,.19],[.086,.177,.192]],22),i(n===1?a:u,0,0,0,[[.134,.162,.179],[.148,.155,.172]],22);for(let y=0;y<32;y++){let M=ba*2*y/32;e(n===1?15656144:m,.171*xr(M),.105,.184*Jt(M),.006,.016,.006,5,3)}if(n===3)for(let y of[-1,1])e(r,.117*y,.178,.031,.051,.061,.061),e(s,.118*y,.183,.022,.046,.054,.057),e(u,.124*y,.186,-.021,.031,.035,.017);else{e(a,.018,.238,.039,.057,.054,.056,13,7);for(let y=0;y<8;y++)e(a,.018+.041*xr(y*.785),.246+.016*Jt(y*2.1),.039+.04*Jt(y*.785),.019,.021,.019,6,4)}if(t(m,.001,.097,.191,.068,.042,.009),t(u,.001,.097,.198,.042,.013,.007),n===0)t(u,0,.103,-.192,.079,.059,.01),t(f,0,.103,-.199,.071,.05,.006),t(u,-.011,.105,-.205,.008,.039,.005,-.63),t(u,.01,.105,-.205,.008,.039,.005,.63),e(a,-.021,.116,-.206,.006,.006,.003,6,4);else{for(let y=0;y<3;y++)t(n===1?a:u,-.012,.103,-.195,.008,.058,.005,y*ba/3);e(n===1?s:a,-.012,.103,-.201,.012,.012,.005,8,4)}}}var va=448,sf=new Map;function $p(){let i=typeof OffscreenCanvas=="function"?new OffscreenCanvas(va,va):document.createElement("canvas");i.width=i.height=va;let e=i.getContext("2d");return e.scale(va/320,va/320),e.translate(160,160),e}function ai(i,e,t,n,s,r,o=0){i.fillStyle=r,i.beginPath(),i.ellipse(e,t,n,s,o,0,ba*2),i.fill()}function Kn(i,e,t,n,s,r){i.save(),i.translate(e,t),i.scale(n,s);let o=i.createRadialGradient(0,0,0,0,0,1);o.addColorStop(0,r),o.addColorStop(1,r.slice(0,7)+"00"),i.fillStyle=o,i.fillRect(-1,-1,2,2),i.restore()}function Fn(i,e,t){i.strokeStyle=e,i.lineWidth=t,i.lineCap="round",i.lineJoin="round",i.stroke()}function mv(i){if(sf.has(i))return sf.get(i);let e=_o[i],t=$p(),n=i===2||i===5;t.fillStyle=e.skin,t.fillRect(-160,-160,320,320);let s=t.createLinearGradient(0,-85,0,133);s.addColorStop(0,"#883b31ad"),s.addColorStop(.24,"#a4452d00"),s.addColorStop(.67,"#e47b4200"),s.addColorStop(1,"#a3352c75"),t.fillStyle=s,t.fillRect(-160,-160,320,320),Kn(t,0,9,144,140,n?"#ffae6536":"#fff4c659");for(let r of[-1,1])if(Kn(t,128*r,6,51,126,"#a741354b"),Kn(t,78*r,32,53,33,n?"#d3443655":"#ff574e75"),Kn(t,e.eyes*r,-8,41,26,"#ae463450"),Kn(t,e.eyes*r,15,27,17,"#ffd3ad46"),Kn(t,e.nose*r*.73,12,12,24,"#9a4d3217"),i===1||i===0||i===4)for(let o=0;o<(i===1?12:6);o++){let a=r*(40+(o*37+(r+1)*5)%59),c=22+9*Jt(o*32+r)+o%3*5;ai(t,a,c,1.3+o%3*.41,1.25+o%2*.46,i===1?"#ae533987":"#a4462c5e")}Kn(t,0,31,e.nose*1.7,18,n?"#ed684878":"#fc6c5883"),Kn(t,0,30,10,7,"#fff3bb8c"),Kn(t,0,42,e.nose*.98,5,"#7f332c48");for(let r of[-1,1])ai(t,e.nose*.55*r,38,4.1,1.85,n?"#5120219d":"#9a3e327a",r*.21);if(ai(t,-3,27,4,1.8,"#fff9d891",-.12),Kn(t,0,66,52,17,"#d0524c32"),i===3&&ai(t,82,25,2.4,2.1,"#62222eb8"),i===4)for(let r of[-1,1])t.save(),t.scale(r,1),t.fillStyle="#665452",t.beginPath(),t.moveTo(-2,52),t.quadraticCurveTo(18,37,42,52),t.quadraticCurveTo(53,61,55,48),t.quadraticCurveTo(50,71,24,58),t.lineTo(0,56),t.fill(),t.restore();return sf.set(i,t.canvas),t.canvas}function gv(i,e,t,n,s){let{blink:r,shock:o,ache:a,grin:c,wind:l,look:h,lift:f,side:u,relief:d}=s,g=1+.2*n*u,m=t.slant+n*.54,x=Os(a*g),p=e===3?1.45:e===1?n>0?1.36:.59:e===2?.86:1,_=[.18,.085,.31,.145,.24,.11][e],v=Os(wi(r,x*p,l*.47+c*_+n*(e===0?.073:.017)*c)),y=t.width+o*1.2,M=(1-v)*t.height*(1+.29*o),T=(e===2?-2:0)+Jt(1.9*e+n)*.97;i.save(),i.translate(n*t.eyes,T),i.scale(n,1);let A=2+x*6,R=1-m+x*.4,b=-M*1.33-6*c+4*x,S=b+(2.5+o*.15)*M,C=()=>{i.beginPath(),i.moveTo(-y,A),i.bezierCurveTo(-y*.48,b,y*.66,b-.56,y,R)};if(i.beginPath(),i.moveTo(-y*.76,A-8),i.bezierCurveTo(-y*.42,b-8,y*.55,b-8,y*.94,R-8),Fn(i,t.brow+"4a",1.9),M>1){C(),i.bezierCurveTo(y*.66,S,-y*.58,S,-y,A);let z=i.createLinearGradient(0,b*.8,0,M*.7);z.addColorStop(0,"#b6a4b4"),z.addColorStop(.42,"#fff9e9"),z.addColorStop(1,"#fff5e3"),i.fillStyle=z,i.fill(),Fn(i,"#792e315a",1.4),i.save(),i.clip();let W=-1.7+n*h,Q=1.2+f,ee=(e===1?18.3:e===3?15.5:16.9)*(1-.12*o),re=i.createLinearGradient(0,Q-ee,0,Q+ee);re.addColorStop(0,"#150e22"),re.addColorStop(.46,t.iris),re.addColorStop(1,t.glint),ai(i,W,Q,ee+.8,ee+1.6,"#201422"),ai(i,W,Q,ee-1.2,ee-.5,re);for(let k=0;k<7;k++){let q=.44+.364*k;i.beginPath(),i.moveTo(W+xr(q)*ee*.6,Q+Jt(q)*ee*.6),i.lineTo(W+xr(q)*ee*.82,Q+Jt(q)*ee*.82),Fn(i,t.glint+"91",1.1)}ai(i,W,Q-1,ee*.54,ee*.65,"#161222"),ai(i,W-n*ee*.34,Q-ee*.42,ee*.283,ee*.301,"#fffdf3"),ai(i,W+n*ee*.44,Q+ee*.253,ee*.133,ee*.127,"#dffffc"),ai(i,W+n*ee*.42,Q-ee*.49,ee*.075,ee*.075,"#cdedff"),i.restore()}let L=e===1||e===3?8:3;C(),i.lineTo(y+L,R-4-c*3),i.quadraticCurveTo(y-.8,R-1,y*.83,R-4),i.bezierCurveTo(y*.48,b-9,-y*.61,b-6,-y,A),i.closePath(),i.fillStyle="#311727",i.fill(),C(),Fn(i,"#271426",2.8+v),L>4&&(i.beginPath(),i.moveTo(y-5,R-5),i.lineTo(y+3,R-12),Fn(i,"#2c1425",2.5)),(a>.3||c>.7)&&(i.beginPath(),i.moveTo(y+4,5),i.lineTo(y+10,7+c*3),Fn(i,t.brow+"70",1.7));let F=e===0?-4*n:e===2?2.7*n:e===1?-2.5:3,H=-30-o*(e===2?6:11)-3*c-2.5*d-1.4*n*u+F*(.8+o),U=H+(e===0?10:e===2?5:e===3?2:6)+l*8-a*(e===3?13:9)*g,P=H-(e===1?10:e===3?2:e===2?1:6)+3.7*a,O=H+(e===0?-2:e===1?9:3)+a*(e===1?6:15);i.beginPath(),i.moveTo(-y+1,U),i.bezierCurveTo(-y*.63,U-4,2,P-2,y+5,O),(e===0||e===2)&&i.lineTo(y*.42,P-t.browW+1),i.quadraticCurveTo(y*.37,P-t.browW-6,-y+2,U-t.browW),i.quadraticCurveTo(-y-4,U-t.browW/2,-y+1,U),i.fillStyle=t.brow,i.fill(),i.beginPath(),i.moveTo(-y+1,U-3),i.quadraticCurveTo(y*.13,P-2,y+5,O),Fn(i,t.brow,2),i.restore()}function xv(i,e,t,n){let{grin:s,open:r,shock:o,ache:a,relief:c,side:l}=n,h=t.lip*(.81+.23*s-[.31,.47,-.09,.47,.29,.16][e]*o-[.13,-.12,.08,.34,.09,.05][e]*a),f=65+(e===2?1:-1),u=s*[.16,-.052,-.12,.094,-.044,.059][e]+a*l*(e===1?-.18:.105)+o*(e===2?.088:-.034),d=-[12,15,17,11,15,13][e]*s+(e===1?5:10)*a+(e===2?8.8:1.2)*o,g=1+20*r+o*2;i.save(),i.translate(0,f),i.rotate(u),Kn(i,0,g*.56+9,h*.78,10,"#8c293530");for(let p of[-1,1])Kn(i,(h+8)*p,d-1,11,10,"#c34c425b"),s>.63&&(i.beginPath(),i.moveTo(p*(h-1),d-3),i.quadraticCurveTo(p*(h+5),d-1,p*(h+5),d+4),Fn(i,"#ad4a4266",1.95));let m=()=>{i.beginPath(),i.moveTo(-h,d),i.bezierCurveTo(-h*.7,-7*o,-h*.31,-3-o*8,0,-.6-o*8),i.bezierCurveTo(h*.31,-3-o*8,h*.7,-7*o,h,d)};if(e===3&&a>.3){let p=8*a;i.beginPath(),i.moveTo(-h,p),i.quadraticCurveTo(-h*.5,-5,0,p*.26),i.quadraticCurveTo(h*.5,-5,h,p),Fn(i,"#862737",4.8),i.beginPath(),i.moveTo(-5,p+3),i.quadraticCurveTo(1,p+7,9,p+2),Fn(i,"#de715d",3),i.restore();return}if(m(),Fn(i,e===2||e===5?"#7e2835":"#bc504b",5.3),m(),i.bezierCurveTo(h*.71,g*1.58,-h*.71,g*1.58,-h,d),i.fillStyle="#471b2b",i.fill(),Fn(i,"#682334",2.6),i.save(),i.clip(),r>.055||s>.58){let p=i.createLinearGradient(0,0,0,16);if(p.addColorStop(0,"#a8394d"),p.addColorStop(1,"#ff8d83"),ai(i,3,g*1.16,h*.65,g*.58,p),o<.46||e===2){let _=Ma(g*.75+s*1.5,8);i.beginPath(),i.moveTo(-h,-16),i.lineTo(-h*.92,d-3),i.bezierCurveTo(-h*.72,_*1.27,h*.72,_*1.27,h*.92,d-3),i.lineTo(h,-16),i.closePath(),i.fillStyle=a>.45?"#ffebd6":"#fffbed",i.fill(),e===2&&r>.34&&(i.beginPath(),i.moveTo(0,_),i.lineTo(-.5,_-3),Fn(i,"#9c6061",1.4))}}i.restore(),r<.2&&(i.beginPath(),i.moveTo(-8,11),i.quadraticCurveTo(1,14,9,10),Fn(i,"#fff5d489",2.2)),c>.25&&ai(i,-11,g*.72,3,1.2,"#ffb6a8a3"),i.restore()}function _v(i,e,t){let n=_o[e];i.drawImage(mv(e),-160,-160,320,320);for(let s of[-1,1])i.globalAlpha=.31*t.grin+.58*t.wind+.41*t.ache,Kn(i,78*s,29,46,23,"#f64243ac"),i.globalAlpha=1,gv(i,e,n,s,t);xv(i,e,n,t)}function yv(i,e,t,n,s,r,o,a){let c=_o[i],l=e*2.389,h=t==="wave"||t==="rideWave",f=t==="ride"||t==="tube"||t==="rideWave",u=0,d=0,g=0,m=0,x=o?.impact;if(x){let U=wi(0,x.age||0),P=wi(.12,x.duration||.58),O=U/P,z=.55+.45*Os(x.strength??.75),W=Ma(.185,.24*P);m=(x.side||1)*(1-hs((O-.6)/.4)),u=(1-hs((U-.56*W)/(.67*W)))*z,d=hs((U-.59*W)/(.73*W))*(1-hs((O-.43)/.25))*Ma(1,z+(x.fall?.21:.08)),g=hs((O-.53)/.24)*(1-hs((O-.81)/.22))}let _=(t==="ski"||t==="skate"||t==="tube"?Os((s-.8)/17):Os(s/15)*.54)*(1-wi(u,d,g)),v=(n+.719*e+2.93)%(3.8+.2*Jt(l)),y=U=>hs(U/.059)*(1-hs((U-.079)/.107)),M=wi(y(v),i%2?y(v-.274)*.9:0)*(1-u),T=h||f||t==="jump",A=.5+.5*Jt(2.72*n+l),R=Os((T?.94:c.grin-.12)+.18*A-.21*_+.43*g)*(1-wi(u,d)),b=[.036,.012,.42,.02,.18,.237][i],S=[.52,.39,.79,.29,.36,.68][i],C=Os((1-wi(u,d))*((T?S+.115*A:b)*(1+.26*Jt(n*3.4+l))+.135*_+g*.31)+u*(i===2?.56:.79)+d*(i===3?.075:.32)),L=Jt(n*1.32+l)*.65+.35*Jt(n*.61-3*l),F=(3.9*Math.tanh(3*L)-r*4+Jt(n*5.3+l)*.42)*(1-u)-m*u*3,H=Jt(n*2.1+l)*1.15-1.9*u+_*1.94;Object.assign(a,{shock:u,ache:d,relief:g,side:m,wind:_,blink:M,grin:R,open:C,look:F,lift:H})}var xo=new Y;function Qp(i,e,t,n){nf.has(n)||nf.set(n,pv(n));let s=new Wt({color:_o[n].skin,roughness:.77,metalness:0,emissive:2102034}),r=new mt(nf.get(n),s);r.name="Portrait "+t,r.castShadow=!0,i.add(r);let o={},a=-1/0,c=0,l=null,h=new Y;r.onBeforeRender=(d,g,m)=>{if(typeof OffscreenCanvas>"u"&&typeof CanvasRenderingContext2D>"u")return;xo.setFromMatrixPosition(m.matrixWorld),h.setFromMatrixPosition(r.matrixWorld),xo.sub(h);let x=xo.length(),p=r.matrixWorld.elements;if(xo.x*p[8]+xo.y*p[9]+xo.z*p[10]>x*.28)return;let v=x<4.2?.028:x<9?.058:.27;if(!(l&&rf(c-a)<v)){if(!l){l=$p();let y=new sr(l.canvas);y.colorSpace=Ht,y.generateMipmaps=!1,y.minFilter=fn,s.map=s.emissiveMap=y,s.color.set(16777215),s.emissive.set(16771804),s.emissiveIntensity=.39,s.needsUpdate=!0}_v(l,n,o),s.map.needsUpdate=!0,a=c}};function f(){r.position.copy(e.position),r.quaternion.copy(e.quaternion),r.translateY(.01)}function u(d,g,m,x,p){c=g,f(),yv(n,t,d,g,m,x,p,o);let _=r.morphTargetInfluences;_[0]=o.open,_[1]=o.grin,_[2]=o.shock,_[3]=wi(o.blink,o.ache)}return u.sync=f,u.dispose=()=>{s.map?.dispose(),s.dispose()},u}var vv=[{contact:.232,stand:.445,hip:.48,seat:.27,roll:1.16,pitch:.18,yaw:-.06,reach:.29,arm:.055,back:.09},{contact:.259,stand:.53,hip:.087,seat:.52,roll:.14,pitch:-.913,yaw:.118,reach:.221,arm:.325,back:-.1,backwards:!0},{contact:.21,stand:.493,hip:.51,seat:.168,roll:1.08,pitch:.672,yaw:.172,reach:.174,arm:-.078,back:.233},{contact:.306,stand:.586,hip:.437,seat:.356,roll:1.265,pitch:.042,yaw:-.234,reach:.35,arm:.202,back:.28}],em=i=>Math.max(0,Math.min(1,i));function Ti(i,e,t){let n=em((i-e)/(t-e));return n*n*(3-2*n)}function tm(i,e,t){if(!i||!(i.duration>0)||!(i.age>=0)||i.age>=i.duration)return null;let n=i.age/i.duration,s=i.side<0?-1:1,r=.57+.43*em(i.strength??1),o=vv[e],a=i.fall,c=o.contact,l=o.stand,h=Ti(n,0,a?.116:.22)*(1-Ti(n,a?.822:.63,1)),f=a?n/c:n*2.41,u=Math.sin(Math.min(1,f)*Math.PI)*r*(1-Ti(f,.645,1)),d=a?0:Math.sin(Math.PI*Ti(n,.35,.98))*r,g=u*(i.kind==="player"?.84:1),m=a?Ti(n,c*.25,c):0,x=a?Math.sin(Math.PI*Ti(n,c,c+.105)):0,p=Ti(n,l-.07,l+.213),_=Ti(n,l+.063,.921),v=m*(1-_),y=m*(1-p),M=a?Ti(n,c*.37,c*.935)*(1-Ti(n,l+.034,l+.23)):0,T=a?p*(1-_):0,A=.39+o.back*.48,R=a?Ti(n,c,l):0,b=o.arm+.225*g-.134*d+.196*T+.089*y*(1-R)+(e===2?.139*v:e===0?-.082*y:0),S=[.217,.157,.207,.222][e]-(t?.076:.096);return{r:o,side:s,weight:h,down:v,roll:y,brace:M,drive:T,flail:g,counter:d,armLift:b,x:s*(o.hip*v+.149*u-.087*d-(o.backwards?.034:.115)*T),y:.716-(.716-S)*v-.106*u*(1-v)-.061*d+.039*x,z:.107+(o.seat-.107)*v+.075*u-.048*T,bank:s*((o.roll-.087*R)*y+.389*u-.222*d-.133*x+.121*T),lean:A+(o.pitch-A+.139*R)*y+(o.backwards?-.296:.38)*T-.14*u+.137*d,twist:s*((o.yaw-.082*R)*y-.207*T+(.31-o.back)*u-.129*d),hipYaw:s*((o.backwards?.178:.827)*v-.097*u),split:t?-.026-.078*v+.147*u:0}}function nm(i,e,t,n,s,r){let{r:o,side:a,flail:c,brace:l,roll:h,drive:f,weight:u,counter:d}=i,g=e===a,m,x,p;o.backwards?(m=.272+.112*c-.064*l+.152*f,x=-.18+.274*c+(g?0:.138),p=-.06+.357*c,x+=((r?.039:.019)-t.y-x)*l,p+=(.135+.025*e*a-p)*l,s.set(e,0,.92)):g?(m=.223+.186*c-.12*d,x=-.261+.274*c-.095*d,p=-.24+.172*c-.097*f,m+=(o.reach-m)*l,x+=((r?.039:.019)-t.y-x)*l,p+=(-.337+o.back*.31-p)*l,s.set(e*(1+.36*l),-.23+.94*l,.77-.42*l)):(m=.291+.13*c+.026*h+.063*d+.137*f,x=-.176+.152*c+i.armLift+.345*h+.111*f,p=-.226+.113*c+(.422+o.back)*h+.375*f,s.set(e,-.32+.97*h+1.22*f,.671)),n.x+=(t.x+e*m-n.x)*u,n.y+=(t.y+x-n.y)*u,n.z+=(t.z+p-n.z)*u}var SS="nose left_eye_inner left_eye left_eye_outer right_eye_inner right_eye right_eye_outer left_ear right_ear mouth_left mouth_right left_shoulder right_shoulder left_elbow right_elbow left_wrist right_wrist left_pinky right_pinky left_index right_index left_thumb right_thumb left_hip right_hip left_knee right_knee left_ankle right_ankle left_heel right_heel left_foot_index right_foot_index".split(" "),ci=Y,Xt=Math.PI,{sin:gt,cos:Nt,sqrt:zs,min:Ta,max:It,abs:an}=Math,xn=pa.clamp,bv=["spine","head","L_thigh","L_shin","L_boot","L_upper_arm","L_forearm","L_mitten","R_thigh","R_shin","R_boot","R_upper_arm","R_forearm","R_mitten","L_pole","R_pole"],om=new Wt({vertexColors:!0,roughness:.77,metalness:.015,emissive:593175});om.name="Winter wool & shell";var _r=new Map;function am(){let i=[],e=[],t=[],n=[],s=[],r=0,o=new ke;function a(u,d,g,m){i.push(u,d,g),t.push(o.r*m,o.g*m,o.b*m),n.push(r,0,0,0),s.push(1,0,0,0)}function c(u,d,g,m,x,p=12){o.set(u);let _=i.length/3;for(let y=0;y<x.length;y++){let[M,T,A,R=1,b=0,S=0]=x[y];for(let C=0;C<p;C++){let L=2*Xt*C/p;if(a(d+S+T*Nt(L),g+M,m+b+A*gt(L),R),y){let F=_+(y-1)*p+C,H=C===p-1?F+1-p:F+1;e.push(F,F+p,H,H,F+p,H+p)}}}let v=_+(x.length-1)*p;for(let y=2;y<p;y++)e.push(_,_+y-1,_+y,v,v+y,v+y-1)}function l(u,d,g,m,x,p,_,v=10,y=6){let M=[];for(let T=0;T<=y;T++){let A=(T/y-.5)*Xt,R=It(.04,Nt(A));M.push([p*gt(A),x*R,_*R,.89+.11*gt(A)])}c(u,d,g,m,M,v)}function h(u,d,g,m,x,p,_,v=0){o.set(u);let y=Nt(v),M=gt(v);for(let[T,A,R,b]of[[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]]){let S=i.length/3;for(let C of[T,A,R,b]){let L=(C&1?x:-x)*.5,F=(C&2?p:-p)*.5;a(d+y*L-M*F,g+y*F+M*L,m+(C&4?_:-_)*.5,1)}e.push(S,S+1,S+2,S,S+2,S+3)}}function f(){let u=new ut;return u.setIndex(e),u.setAttribute("position",new $e(i,3)),u.setAttribute("color",new $e(t,3)),u.setAttribute("skinIndex",new Jr(n,4)),u.setAttribute("skinWeight",new Jr(s,4)),u.computeVertexNormals(),u}return{loft:c,oval:l,strip:h,finish:f,bind(u){r=u}}}function im(i,e,t=!1){let{loft:n,oval:s,strip:r,finish:o,bind:a}=am(),c=new ke(e),l=c.clone().multiplyScalar(.46),h=c.clone().multiplyScalar(.72),f=c.clone().lerp(new ke(16774366),.32),u=1450557,d=2504794,g=16775397,m=14743295,x=[2502732,3226468,4011350,2176591,3229801,3227739][i],p=[16761430,16741220,7859662,15956304,16503125,7660795][i],_=[15904134,16762520,13072210,16764851,15115380,10179642][i],v=[3745588,6764596,3153449,3810608,9917241,2169384][i],y=i!==2&&i!==5;if(t){n(c,0,0,0,[[-.064,.196,.14,.62],[.016,.229,.155],[.21,.218,.151],[.38,.24,.156],[.48,.195,.134]],8),n(p,0,0,0,[[.445,.182,.16],[.54,.158,.145]],8),r(p,.099,.387,-.16,.074,.208,.021,.1),r(u,0,.212,-.155,.019,.48,.01);for(let M=0;M<3;M++)r(g,0,.205,.162,.019,.186,.008,M*Xt/3);s(f,0,.441,.136,.206,.105,.093,8,4),a(1),s(_,0,.004,0,.15,.146,.16,8,5),s(v,0,.015,.054,.151,.143,.126,8,4),n(i%2&&y?g:c,0,0,0,[[.038,.166,.184],[.121,.16,.168],[.203,.072,.076]],8),n(y?p:u,0,0,0,[[.043,.171,.188],[.083,.17,.184]],8),y&&s(p,0,.231,.042,.058,.055,.06,6,4);for(let M=0;M<2;M++){let T=M?1:-1;s(u,.147*T,0,0,.042,.068,.078,6,4),r(u,.054*T,0,-.146,.024,.03,.012),y||s(2734810,T*.068,.113,-.164,.078,.042,.024,8,4);let A=2+6*M;a(A),n(x,0,0,0,[[-.436,.071,.08],[-.374,.096,.1],[-.024,.109,.13],[.04,.089,.094]],7),a(A+1),n(x,0,0,0,[[-.334,.095,.099],[-.112,.094,.102],[.036,.08,.078]],7),a(A+2),n(u,0,0,0,[[-.095,.086,.157,1,-.053],[-.02,.089,.154,1,-.05],[.108,.093,.094]],8),n(c,0,0,0,[[.036,.094,.106],[.087,.097,.103]],8),a(A+3),n(c,0,0,0,[[-.311,.075,.08],[-.09,.094,.096],[.023,.104,.103],[.083,.054,.06]],7),n(m,0,0,0,[[-.13,.097,.098],[-.103,.103,.104]],7),a(A+4),n(c,0,0,0,[[-.244,.076,.079],[-.095,.089,.094],[.04,.072,.074]],7),a(A+5),s(u,0,-.057,0,.065,.105,.067,7,4)}return o()}n(x,0,0,0,[[-.096,.118,.093],[-.064,.19,.136],[.07,.18,.126]]),n(l,0,0,0,[[-.058,.2,.14],[-.044,.216,.151],[.018,.217,.149]]),n(c,0,0,0,[[-.041,.214,.15,.62],[.005,.226,.158],[.06,.221,.152],[.067,.21,.144,.68],[.08,.221,.15],[.147,.213,.149],[.16,.202,.14,.66],[.177,.214,.151],[.244,.222,.154],[.254,.207,.145,.7],[.269,.227,.157],[.341,.232,.156],[.35,.221,.144,.71],[.367,.233,.154],[.424,.229,.146],[.464,.203,.12],[.484,.125,.109]],16),n(i%2?h:l,0,0,0,[[.341,.234,.158],[.371,.243,.164],[.444,.231,.152],[.482,.158,.123]],16),n(m,0,0,0,[[.334,.234,.158],[.348,.237,.161]],16),r(u,0,.21,-.157,.02,.48,.016),r(g,0,.212,-.166,.008,.47,.004),r(p,0,.341,-.173,.025,.05,.009);for(let M of[-1,1])r(l,.129*M,.106,-.122,.024,.121,.019,.47*M),r(u,.126*M,.106,-.131,.008,.109,.011,.47*M);r(g,-.115,.302,-.138,.073,.036,.017),r(p,-.115,.302,-.149,.055,.016,.008),s(l,0,.209,.146,.113,.112,.023,16);for(let M=0;M<6;M++){let T=M*Xt/3;r(g,.045*gt(T),.209+.045*Nt(T),.17,.012,.092,.006,-T);for(let A of[-1,1])r(g,.061*gt(T)+A*.012*Nt(T),.209+.061*Nt(T)-A*.012*gt(T),.17,.009,.04,.005,-T-A*.77)}s(p,0,.209,.173,.022,.022,.006,8,4),s(h,0,.435,.119,.222,.116,.095,14),s(f,0,.458,.136,.206,.081,.091,14),n(p,0,0,0,[[.445,.15,.137],[.467,.181,.166],[.526,.17,.154],[.548,.143,.135]],16),n(g,0,0,0,[[.468,.182,.167],[.483,.18,.166]],16),r(p,.101,.377,-.169,.076,.205,.031,.12),r(g,.11,.308,-.186,.077,.018,.005,.12);for(let M=0;M<4;M++)r(p,.082+M*.019,.266+M*.002,-.172,.012,.04,.015,.12);a(1),Jp({loft:n,oval:s,strip:r},i,c,h,l,p);for(let M=0;M<2;M++){let T=M?1:-1,A=2+6*M;a(A),n(x,0,0,0,[[-.464,.043,.046],[-.421,.081,.087],[-.363,.089,.095],[-.296,.095,.099],[-.152,.106,.117],[-.032,.111,.128],[.048,.098,.093]]),r(d,T*.097,-.207,0,.022,.133,.147),r(h,T*.11,-.17,0,.009,.026,.145),a(++A),n(x,0,0,0,[[-.351,.085,.093],[-.301,.099,.1],[-.241,.089,.094],[-.214,.082,.091,.66],[-.186,.089,.098],[-.114,.093,.106],[-.066,.079,.086,.67],[-.028,.086,.096],[.035,.075,.078]]),n(u,0,0,0,[[-.057,.087,.099],[-.009,.088,.103],[.02,.081,.09]]),a(++A),n(u,0,0,0,[[-.095,.087,.155,1,-.052],[-.064,.089,.159,1,-.052],[-.009,.084,.144,1,-.044],[.026,.08,.105,1,-.018],[.129,.09,.096]],12),n(d,0,0,0,[[-.062,.09,.158,1,-.052],[-.012,.086,.153,1,-.049],[.006,.079,.133,1,-.046]],12),n(h,0,0,0,[[.046,.086,.101],[.097,.096,.102]],12),n(m,0,0,0,[[.073,.093,.102],[.087,.096,.104]],12),r(p,0,-.04,.102,.087,.025,.014);for(let R=0;R<3;R++)r(g,0,.017+R*.024,-.122+.011*R,.077,.011,.011);a(++A),n(c,0,0,0,[[-.316,.053,.051],[-.286,.081,.083],[-.227,.085,.091],[-.2,.075,.079,.63],[-.187,.086,.092],[-.126,.094,.096],[-.102,.084,.087,.68],[-.08,.097,.095],[-.013,.102,.102],[.044,.086,.083],[.082,.048,.044],[.087,.011,.01]]),n(m,0,0,0,[[-.115,.093,.097],[-.095,.095,.099]]),n(h,0,0,0,[[-.151,.097,.1],[-.118,.096,.099]]),a(++A),n(c,0,0,0,[[-.245,.061,.067],[-.224,.073,.075],[-.172,.079,.081],[-.135,.072,.075,.7],[-.119,.083,.084],[-.054,.087,.089],[-.017,.082,.085],[.03,.071,.073]]),n(u,0,0,0,[[-.263,.059,.066],[-.228,.071,.071]]),n(p,0,0,0,[[-.223,.076,.08],[-.196,.079,.081]]),a(++A),s(u,0,-.061,0,.058,.099,.066),s(d,T*.019,-.078,0,.048,.07,.063),s(u,-T*.022,-.044,-.057,.031,.05,.031),r(p,T*.065,-.063,0,.007,.024,.06)}return o()}function Mv(i){let{loft:e,strip:t,finish:n,bind:s}=am(),r=12048111,o=1650512,a=16733495,c=16318463;for(let l=0;l<2;l++)if(i==="skate"){s(4+6*l),t(r,0,-.155,-.053,.016,.032,.339),t(c,0,-.165,-.053,.018,.01,.337),t(r,0,-.145,-.219,.016,.023,.025),t(r,0,-.145,.115,.016,.023,.025);for(let h of[-.155,.046])t(o,0,-.102,h,.089,.021,.103),t(c,0,-.122,h,.042,.05,.069)}else{s(14+l),e(r,0,0,0,[[-1.16,.005,.005],[-1.14,.012,.012],[-.06,.016,.016]],7),e(o,0,0,0,[[-.09,.03,.03],[.074,.025,.025],[.089,.037,.037],[.104,.027,.027]],9),e(a,0,0,0,[[-.45,.016,.016],[-.086,.019,.019]],7),e(o,0,0,0,[[-1.091,.067,.067],[-1.073,.065,.065],[-1.053,.027,.027]],9);for(let h of[-.415,-.355,-.295])e(c,0,0,0,[[h,.018,.018],[h+.023,.018,.018]],7);e(a,0,0,0,[[-1.055,.02,.02],[-.937,.016,.016]],7)}return n()}var lf=new ci(0,-1,0),Sv=new ci(0,1,0),Ea=.394,Aa=.391,fs=.274,ds=.252,af=.448,cm=.159,Gi=new ci,Rn=new ci,Hi=new ci,lm=new ci,um=new ci,wv=new ci,hm=new qe,Ai=new Zt,Tv=new Gn;function sm(i,e,t){let n=um.crossVectors(i,e).normalize(),s=wv.crossVectors(e,n).normalize();return t.setFromRotationMatrix(hm.makeBasis(s,e,n))}function cf(i,e,t){return Ai.setFromEuler(Tv.set(i,e,t,"YXZ"))}function Bs(i,e,t,n,s,r){let o=Gi.subVectors(e,i),a=xn(o.length(),an(s-r)+.001,s+r-.001);o.normalize(),e.copy(i).addScaledVector(o,a),t.addScaledVector(o,-o.dot(t)).normalize();let c=(a*a+s*s-r*r)/(2*a);n.copy(i).addScaledVector(o,c).addScaledVector(t,zs(It(0,s*s-c*c)))}function Sa(i,e,t){i.position.copy(e),i.quaternion.setFromUnitVectors(lf,Gi.subVectors(t,e).normalize())}function fm(i){return .095*Nt(i)+It(.103*gt(i),-.207*gt(i))}function dm(i,e,t,n){let s=i[27+e];cf(t,n,0),i[29+e].set(0,-.061,.082).applyQuaternion(Ai).add(s),i[31+e].set(0,-.061,-.19).applyQuaternion(Ai).add(s)}function Ev(i,e,t){i[0].set(0,-.033,-.169).applyQuaternion(t).add(e);for(let n=0;n<2;n++){let s=n?1:-1;i[1+n*3].set(s*.034,.002,-.151).applyQuaternion(t).add(e),i[2+n*3].set(s*.052,.002,-.145).applyQuaternion(t).add(e),i[3+n*3].set(s*.067,.002,-.137).applyQuaternion(t).add(e),i[7+n].set(s*.145,0,0).applyQuaternion(t).add(e),i[9+n].set(s*.025,-.064,-.148).applyQuaternion(t).add(e)}}function wa(i,e,t){let n=i[15+e],s=e?1:-1;Ai.setFromUnitVectors(lf,t.normalize()),i[17+e].set(s*.015,-.129,.022).applyQuaternion(Ai).add(n),i[19+e].set(-s*.015,-.146,-.022).applyQuaternion(Ai).add(n),i[21+e].set(-s*.021,-.063,-.066).applyQuaternion(Ai).add(n)}function of(i,e){let t=i[0],n=i[1];t.position.lerpVectors(e[23],e[24],.5);let s=Gi.lerpVectors(e[11],e[12],.5);sm(Rn.subVectors(e[12],e[11]),s.sub(t.position).normalize(),t.quaternion),n.position.lerpVectors(e[7],e[8],.5);let r=Gi.subVectors(e[8],e[7]).normalize(),o=Rn.lerpVectors(e[2],e[5],.5).sub(n.position);sm(r,Hi.crossVectors(r,o).normalize(),n.quaternion);for(let a=0;a<2;a++){let c=2+6*a;Sa(i[c],e[23+a],e[25+a]),Sa(i[c+1],e[25+a],e[27+a]);let l=i[c+2];l.position.copy(e[27+a]);let h=Gi.subVectors(e[29+a],e[31+a]).normalize(),f=Rn.crossVectors(Sv,h).normalize(),u=Hi.crossVectors(h,f);l.quaternion.setFromRotationMatrix(hm.makeBasis(f,u,h)),Sa(i[c+3],e[11+a],e[13+a]),Sa(i[c+4],e[13+a],e[15+a]),Sa(i[c+5],e[15+a],Hi.lerpVectors(e[17+a],e[19+a],.5))}}function Av(i,e){if(!i||i.length!==33||!i.every(a=>a&&Number.isFinite(a.x+a.y+a.z)))return!1;for(let a=0;a<33;a++)e[a].set(-i[a].x,-i[a].y,i[a].z);let t=Gi.subVectors(e[12],e[11]).normalize(),n=Rn.lerpVectors(e[11],e[12],.5).sub(Hi.lerpVectors(e[23],e[24],.5)).normalize(),s=Hi.subVectors(e[24],e[23]).normalize();if(t.lengthSq()<.5||s.lengthSq()<.5||n.lengthSq()<.5)return!1;let r=lm.lerpVectors(e[7],e[8],.5);for(let a=0;a<11;a++)e[a].sub(r).normalize().multiplyScalar(a===0?.17:.145).addScaledVector(n,af+cm);let o=1/0;for(let a=0;a<2;a++){let c=a?1:-1,l=e[23+a],h=e[25+a],f=e[27+a],u=e[29+a],d=e[31+a];d.sub(u).normalize(),f.sub(h).normalize(),h.sub(l).normalize(),l.copy(s).multiplyScalar(.104*c),h.multiplyScalar(Ea).add(l),f.multiplyScalar(Aa).add(h);let g=Math.asin(xn(d.y,-.99,.99));dm(e,a,g,Math.atan2(-d.x,-d.z)),o=Ta(o,f.y-fm(g));let m=e[11+a],x=e[13+a],p=e[15+a];for(let _=17;_<=21;_+=2)e[_+a].sub(p).normalize().multiplyScalar(_===21?.08:.14);p.sub(x).normalize(),x.sub(m).normalize(),m.copy(n).multiplyScalar(af).addScaledVector(t,.195*c),x.multiplyScalar(fs).add(m),p.multiplyScalar(ds).add(x);for(let _=17;_<=21;_+=2)e[_+a].add(p)}for(let a of e)a.y-=o;return!0}function Ei(i){return i=xn(i,0,1),i*i*(3-2*i)}function Rv(i){let e=Math.abs(Math.trunc(i)),t=e%4,n=e>=4,s=n?gt(e*7.43812):0;return{slot:t,phase:2*Xt*(n?e*.618033989%1:[.04,.55,.295,.795][t]),rate:[1,.958,1.048,1.019][t]+.053*s,width:[.147,.127,.181,.163][t]+.009*s,side:[-.032,.043,-.051,.024][t]+.015*s,lead:[.077,-.054,-.112,.135][t]+.021*s,shoulders:[-.098,.108,-.185,.195][t]+.052*s,pitch:[.036,-.024,.094,.001][t]+.022*s,arm:[1,.85,1.14,.96][t]+.06*s,elbow:[-.031,.16,.046,.262][t]+.053*s,push:[.024,-.057,.13,-.13][t]+.032*s,hand:[1,-1,-1,1][t],rhythm:[.96,1.12,.87,1.03][t]+.067*s}}function Cv(i,e,t,n,s){let r=i.feet[e],o=i.root,a=o.position.x,c=o.position.z,l=gt(o.rotation.y),h=Nt(o.rotation.y),f=o.scale.x,u=t<i.duty;if(u&&!i.reset&&r.grounded&&(i.translated||i.rotated)){let g=(r.x-a)/f,m=(r.z-c)/f,x=g*h-m*l-n.x,p=g*l+m*h-n.z,_=r.yaw-o.rotation.y-s;an(x)<.2&&an(p)<.29&&an(_)<.84&&(r.dx=x,r.dz=p,r.rot=_)}let d=u?1:1-Ei((t-i.duty)/(1-i.duty));return(i.reset||!r.grounded&&u||!i.translated&&!i.rotated)&&(r.dx=r.dz=r.rot=0),n.x+=r.dx*d,n.z+=r.dz*d,s+=r.rot*d,u&&(r.x=a+f*(h*n.x+l*n.z),r.z=c+f*(h*n.z-l*n.x),r.yaw=o.rotation.y+s),r.grounded=u,s}function Iv(i,e,t,n,s,r,o,a,c){let l=c.moving,h=e==="skate",f=e==="ski",u=e==="jump",d=e==="tube",g=e==="sit",m=e==="curl",x=e==="ride"||e==="rideWave",p=e==="sweep",_=e==="throw"||e==="aim",v=e==="push",y=e==="wave"||e==="rideWave",{run:M,drive:T,sign:A,duty:R,style:b,air:S,brake:C,thrust:L}=c,{slot:F,hand:H,rate:U}=b,P=gt(t*2.29*b.rhythm+o),O=gt(t*1.48*U+o),z=gt(t*.89*b.rhythm+1.32*o),W=-Nt(n-.24*Xt),Q=gt(n+Xt*(.5-R)),ee=Nt(n+Xt*(.5-R)),re=gt(Xt*xn(a/.735,0,1)),k=Ei(s*.41),q=xn(s*.14,0,1),j=an(r),G=.017*gt(t*6.13*U+o)+.011*gt(t*3.27+o),Z=W*k*(1-.42*j),ae=c.activity===1,me=e==="aim"?-1:-Nt(Xt*xn(a*4.8,0,1)),he=.864+.004*P,Ae=.017*O,te=0,I=.03*O,de=.02,w=0,B=0;if(l){let E=T*A;he-=T*(.05+.009*M-(.03-.091*M)*Q**2),Ae=-.031*Q*T+.025*r+.62*b.side*(1-T),B=-ee*E*(.098+.044*M)-.062*r,I=-B*1.12-.17*r+.18*b.shoulders,de=.026+E*(.064+.156*M)+.44*b.pitch+.129*L,w=.042*ee*T+r*(.061+.16*M)+.009*P}else if(h)he=.834-.19*b.pitch+k*(-.094-.031*Nt(n*2-.54*Xt)-.046*q-.041*j-.046*C),Ae=.102*Z+r*(.039+.079*k)+b.side*(1-k),te=.018+.073*k+.027*C,I=-.172*Z-.122*r+.43*b.shoulders,B=.109*Z-.112*r,de=.111+.66*b.pitch+k*(.25+.332*q+.097*L-.08*C),w=.154*Z+(.076+.25*k)*r+.012*O;else if(f){let E=q*(1-.48*j)*(1-C);Ae=.164*r+.42*b.side+.013*O,te=.069+.067*C+.046*S+.02*E,he=.766+.24*b.push+G-.066*q-.072*j-.092*S-.12*c.landing-.053*c.tuck-.19*b.pitch,de=.357+.329*E+.16*c.tuck+.087*j+.091*S+.117*c.landing+1.46*b.pitch-.38*b.push,B=.105*r-.33*b.shoulders,I=.193*r+b.shoulders+.035*O,w=.201*r+.04*O+.176*b.push}else u?(he=.837-.06*re,w=.15*r+b.side*re,de=.1+(.176+b.pitch)*re,I=-.134*re*H+b.shoulders*.42):d||g||x?(he=.106,de=d?(ae?-.212:-.168)+.026*P+.213*c.tuck-.16*C:x?.105:.052,de+=b.pitch+.61*b.push+.022*O,I=(d?-.078*r:0)+b.shoulders+.073*z,B=-.06*b.hand,w=r*(d?.21:.044)+b.side+.042*O):m?(he=.414,te=.05,de=1.04,I=-.06+.24*b.shoulders,w=.14+.51*b.side):_?(he=.789-.28*b.pitch,de=.14+.2*me+.59*b.pitch,I=.51*me+.45*b.shoulders,B=.31*me,te=-.065*me):v?(he=.723,de=.7+b.pitch,I=b.shoulders,te=.061):p?(he=.653,Ae=.083,de=.984,te=.026+.176*r,I=.066+.45*b.shoulders,w=.5*b.side):(Ae=b.side+.022*z,he-=.009+.106*an(b.lead)+.005*O,B=b.shoulders*.48+.025*O,I=b.shoulders+.049*O,de=.045+b.pitch+.014*P,w=-b.side*.76-.024*z);!u&&c.landing>0&&(l||e==="idle"||y)&&(he-=.106*c.landing,de+=.205*c.landing);let X=c.fall;if(X){let E=X.weight;Ae+=(X.x-Ae)*E,he+=(X.y-he)*E,te+=(X.z-te)*E,B+=(X.hipYaw-B)*E,w+=(X.bank-w)*E,de+=(X.lean-de)*E,I+=(X.twist-I)*E}for(let E=0;E<2;E++){let V=E?1:-1,se=(n/(2*Xt)+.5*E)%1,le=i[27+E],ie=i[23+E];ie.set(Ae+.104*V*Nt(B),he,te-.104*V*gt(B));let be=b.width*V,ue=b.lead*V,Ee=0,we=0,xe=-V*(.114+b.side);if(l){let Ce=se<R,Ze=Ce?se/R:(se-R)/(1-R),K=Ce?2*Ze-1:Nt(Xt*Ze);be=V*(.141-.037*T+b.side*.12),ue=c.reach*K+(1-T)*.36*b.lead*V;let Me=r*K*Ta(.49,1.12*R/c.hz);if(xe=-V*.075+Me,ue-=be*Me,!Ce){let Re=gt(Xt*Ze);ue+=.057*A*T*gt(2*Xt*Ze),Ee=(.07+.116*M+b.push*.059)*T*Re*(1+.31*Nt(Xt*Ze)),we=-(.33+.59*M)*T*Re*Nt(Xt*.68*(A<0?1-Ze:Ze)),be+=V*.026*T*Re}}else if(h){let Ce=Ei((se-.143)/.428),Ze=xn((se-.575)/.425,0,1),K=Ce*(1-Ei(Ze)),Me=gt(Xt*Ze)**2,Re=-V*r,ze=1-k;if(be=V*(ze*b.width+k*(.123+(.284+.039*Re)*K-.049*Me+.043*C)),ue=b.lead*V*ze+k*(K*.346-.123+.022*V-.058*r*V),xe=-V*(.123+.52*k*K-.321*C*k)-r*.117,Ee=(.114+.02*q+.108*b.push)*Me*k,we=-Ee*1.57,X){let ye=X.weight;be+=(V*(.158+.066*X.flail)-be)*ye,ue+=(V*X.side*X.split-ue)*ye,xe+=(-V*(.127+.293*X.down)-xe)*ye,Ee*=1-ye,we*=1-ye}}else f?(be=.15*V,ue=0,xe=0):u?(be=b.width*V,ue=.037*V+(.086+(.178*H+b.lead*.6)*V)*re,Ee=(.143-.033*V*H)*re,we=-.096-.47*re):d?(be=(ae?.182:.142)*V,ue=-.714+.013*O+.29*b.lead*V+.045*C,we=1.14+.126*V*b.hand,Ee=(ae?.027:-.074)+.023*V*b.hand):g?(ue=-.404+.033*gt(t*1.7+V+o)+b.lead*.76*V,we=-.09,Ee=-.395):x?(be=.42*V,ue=.061+.33*V*b.lead,Ee=-.56):m?(be=-.143,E?(ue=.792,be=.133,we=-.87):ue=-.327):p?(be=.21*V,ue=-.11*V):(_||v)&&(ue=(.231+.391*b.lead)*V,be=(.185+.41*b.side)*V);let Se=h?.171*Nt(we)+It(.1165*gt(we),-.2225*gt(we))-.076:fm(we);le.set(be,Se+Ee,ue),l&&(xe=Cv(c,E,se,le,xe)),dm(i,E,we,xe);let He=le.x-ie.x,De=le.z-ie.z;he=Ta(he,le.y+zs(It(.001,(Ea+Aa-.002)**2-He*He-De*De)))}for(let E=0;E<2;E++){let V=E?1:-1,se=i[23+E];se.y=he;let le=f?.429*r+.11*V:h?.173*V+.255*r:V*(x?.68:.087),ie=g||d?.36:0;X&&(le+=(.18*V-.189*X.side*X.down-le)*X.weight,X.r.backwards&&(le+=V*.99*X.drive),ie=(X.r.backwards?1.67:1.38-.85*V*X.side)*X.down),Bs(se,i[27+E],Rn.set(le,ie,-1),i[25+E],Ea,Aa)}cf(-de,I,-w);let fe=Gi.set(0,af,0).applyQuaternion(Ai);fe.x+=Ae,fe.y+=he,fe.z+=te,i[11].set(-.196,0,0).applyQuaternion(Ai).add(fe),i[12].set(.196,0,0).applyQuaternion(Ai).add(fe);let pe=Rn.set(0,cm,-.018).applyQuaternion(Ai).add(fe),Ge=(l||f||h||d||_?.039:.214)*gt(t*.83*U+o)+(x||g?.69:.33)*b.shoulders-(h||f?.41:.31)*r,et=X?X.roll*X.weight:0,N=X?.r.backwards?et:0;pe.y+=.048*N,pe.z-=.012*N,Ev(i,pe,cf(-.17*de+.029*P-.022*z-.144*et+.568*N,Ge*(1-et)+I*et,-w*(.46+.324*et)-.033*O));for(let E=0;E<2;E++){let V=E?1:-1,se=i[11+E],le=i[13+E],ie=i[15+E],be=.124,ue=-.089+.045*P,Ee=.246+.05*O,we=.049;if(l){let Se=V*Nt(n+Xt*(.5-R)-.17+b.push)*A*T;be=.164+.054*M+.09*It(0,-V*r)+.036*an(Se),ue=(.477+.291*M)*Se*b.arm-(.102+.402*M)-.068*L,Ee=ue+.333+1.03*M+.09*Se+b.elbow+.081*an(L),we=.034-.152*M-.099*It(0,Se)-.032*r*V}else if(y&&(V===H||F===3&&!x))be=1.12+.08*gt(a*6+o)+b.push,ue=2.16+b.elbow,Ee=Xt-.33-.18*an(O),we=.075+.425*gt(8.4*a*b.rhythm+o+1.3*E);else if(x){ie.set(.249*V,.158,-.226),Bs(se,ie,Rn.set((.61+b.elbow)*V,-.21,1),le,fs,ds),wa(i,E,Gi.set(-.007*V,-.042,-.056));continue}else if(p){let Se=Hi.set(.2,E?.55:.81,(E?-.68:-.52)+.2*r);ie.copy(Se),ie.x+=E?.021:-.057,ie.y+=E?.046:.011,ie.z+=E?.053:.044,Bs(se,ie,Rn.set(.91*V,E?-.31:-.6,.54),le,fs,ds),wa(i,E,Se.sub(ie));continue}else if(u)be=.44+(.565+b.push)*re,ue=.09+(.86+.54*V*H)*re,Ee=.61+(1.31+.39*V*H+b.elbow)*re,we=.19+.28*re;else if(h){let Se=V*Nt(n-.29*Xt+b.push)*k,He=It(0,Se),De=It(0,-V*r);be=.275+.173*k-.225*He+.2*De+.53*C+.41*b.push,ue=-.139+.905*Se*b.arm+.149*r*V+.195*V*b.hand*(1-k),Ee=ue+.593+.157*q+.14*Se+b.elbow,we=-.04-.599*He+.181*De+.33*C}else if(f){let Se=-r*V,He=.23*V*H+.117*gt(t*3.12*U+o)*V;be=.432-.082*Se+.28*C+.173*S+.094*j+.707*b.push,ue=-.29+.264*Se-.081*S+He+.055*O+.86*b.push,Ee=1.11+.64*He+.242*Se+.24*S+.109*c.tuck+b.elbow+.066*O,we=.131-.087*Se+.126*S+.123*C-.103*c.tuck}else d?(be=(ae?.612:.267)+b.push,ue=(ae?-.25:.098)+V*r*.157+.053*O,Ee=(ae?.456:1.02)+b.elbow+.226*c.tuck+.134*V*H,we=(ae?.625:-.176)+.089*r*V):g?(be=.271+.052*V*H+.13*O,ue=-.18+.058*P+.187*V*H,Ee=1.12+b.elbow+.277*V*H,we=-.278+b.push):m?(be=E?.067:1.33+b.push,ue=E?.17:.45+b.shoulders,Ee=E?.87:.92+b.elbow,we=E?-.129:1.08+.23*H):v?(be=.18,ue=.58,Ee=1.44,we=-.162):_?(be=E?.61:.39+b.push,ue=E?.67+1.48*me:.77-.84*me,Ee=E?2.03+.28*me:1.43-.78*me+b.elbow,we=E?-.26:.12):F===2?(be=.176,ue=.258+.049*O,Ee=1.958+.088*P+.127*V,we=-.705):F===1&&V===1||F===3&&V===-1?(be=F===1?.69:.477,ue=-.32+.079*O,Ee=F===1?.64:1.081,we=F===1?-.525:-.374):(be=.162+.047*O,ue+=.077*V*H,Ee+=b.elbow+.105*V*H);le.set(V*gt(be),-Nt(ue)*Nt(be),-gt(ue)*Nt(be)).multiplyScalar(fs).add(se);let xe=Gi.set(V*gt(we),-Nt(Ee)*Nt(we),-gt(Ee)*Nt(we));ie.copy(le).addScaledVector(xe,ds),X?(nm(X,V,se,ie,Hi,h),Rn.subVectors(le,se).normalize().lerp(Hi,X.weight),Bs(se,ie,Rn,le,fs,ds),wa(i,E,Hi.subVectors(ie,le))):wa(i,E,xe)}if(h)for(let E of i)E.y+=.076}function rm(i){return i==="tube"||i==="sit"||i==="ride"||i==="rideWave"}function Wi(i=0,e=15878200){let t=Math.abs(Math.trunc(i))%6,n=t+"-"+new ke(e).getHexString();_r.has(n)||_r.set(n,[im(t,e),im(t,e,!0)]);let s=new pt;s.name="Visitor "+i;let r=bv.map(U=>{let P=new Cs;return P.name=U,s.add(P),P}),o=new nr(r);function a(U){let P=new tr(U,om);return P.name="Winter visitor",P.bind(o,new qe),P.boundingSphere=new Bt(new ci(0,.74,0),1.53),P.castShadow=!0,P.receiveShadow=!0,P}let[c,l]=_r.get(n).map(a),h=Qp(c,r[1],i,t),f=new Xo;f.addLevel(c,0),f.addLevel(l,21,.08),s.add(f);let u;function d(U){if(U!=="ski"&&U!=="skate"){u&&(u.visible=!1);return}if(_r.has(U)||_r.set(U,Mv(U)),u||(u=a(_r.get(U)),s.add(u)),u.visible=!0,u.name=U==="ski"?"Ski poles":"Skate blades",u.geometry=_r.get(U),U==="ski")for(let P=0;P<2;P++){let O=r[14+P];O.position.lerpVectors(g[15+P],g[19+P],.51);let z=xn(p.tuck*.088+p.air*.21+x.push*.48+.042*(P?1:-1)*T,0,.27),W=p.fall,Q=P?1:-1,ee=W?W.weight*(.205*W.flail+(Q!==W.side&&!W.r.backwards?.53*W.roll+.412*W.drive:0)):0,re=xn(O.position.y+.013-z-ee,Ta(0,O.position.y+.021),1.067),k=Q*(.198+x.push*.52+.035*p.air+.195*ee);O.quaternion.setFromUnitVectors(lf,Gi.set(k,-re,zs(1.16**2-re**2-k**2)).normalize())}}let g=Array.from({length:33},()=>new ci),m=g.map(()=>new ci),x=Rv(i),p={root:s,style:x,feet:[{},{}],moving:!1,drive:0,landing:0,air:0,brake:0,tuck:0,thrust:0},_=new ci,v=x.phase,y=-1,M="",T=0,A=0,R=0,b=-100;function S(U,P,O){let z=U?1:-1,W=g[25+U],Q=0;for(let ee=0;ee<2;ee++){let re=g[(ee?27:23)+U];for(let k=0;k<=6;k++){let q=um.lerpVectors(W,re,k/6),j=z*(P.x-q.x);if(j>=O||j<-.17)continue;let G=O*O-(P.z-q.z)**2-(P.y-q.y)**2;G>0&&(Q=It(Q,(zs(G)-j)*Ei((j+.17)/.12)))}}return Q}function C(U,P){let O=g[11+U],z=g[13+U],W=g[15+U],Q=P==="ski"?-.096:0,ee=U?1:-1,re=p.fall,k=re&&(re.side===ee||re.r.backwards)?Ei((re.brace-.32)/.68)*Ei((Q+.75-O.y)/.175):0;if(P==="ski"||P==="skate"){let G=1-(re&&!re.r.backwards?re.roll:0);if(G>0){let Z=lm.subVectors(W,z).setLength(.133).add(W),ae=It(S(U,W,.205),S(U,Z,.203),S(U,Z.lerp(W,.5),.208));W.x+=ee*G*ae,z.x+=ee*G*It(.5*ae,S(U,z,.196))}}if(k){W.y+=(Q+.116-W.y)*k;let G=W.y-O.y,Z=zs(It(.002,(fs+ds-.003)**2-G*G)),ae=W.x-O.x,me=W.z-O.z,he=k*It(0,1-Z/It(.001,Math.hypot(ae,me)));W.x-=ae*he,W.z-=me*he}W.y=It(W.y,Q+.116),Bs(O,W,Rn.subVectors(z,O),z,fs,ds),z.y<Q+.101&&Bs(O,W,Rn.set(U?1:-1,1.1,.45),z,fs,ds);let q=Hi.subVectors(W,z).normalize(),j=xn((Q+.067-W.y)/.088,-1,0);if(q.y<j||k){let G=It(j,q.y+(-.58-q.y)*k),Z=zs((1-G*G)/It(1e-6,1-q.y**2));q.set(q.x*Z,G,q.z*Z)}wa(g,U,q)}function L(){for(let U=0;U<2;U++)C(U,M);of(r,g),h.sync(),d(M)}function F(U="idle",P=0,O=0,z=0,W){let Q=P-y,ee=U==="ski"||U==="skate",re=Q<0||Q>.25||y<0||rm(U)!==rm(M)||!M||U==="sweep"||U!==M&&(ee||M==="ski"||M==="skate");p.fall=ee?tm(W?.impact,x.slot,U==="skate"):null,(U!==M||Q<0)&&(A=P);let k=It(.001,Q),q=re?1:1-Math.exp(-k*10),j=z;if(U==="skate"&&M===U&&!re&&Q>.001){let I=R-s.rotation.y,de=xn(Math.atan2(gt(I),Nt(I))/(1.82*Q),-1,1);an(de)>an(j)&&(j=de)}T+=(xn(j,-1,1)-T)*q;let G=Ei((W?.air||0)*2.25);p.air>.002&&G<=.002&&U==="ski"&&(b=P),p.air=G,p.activity=W?.activity,p.brake+=(xn(W?.brake||0,0,1)-p.brake)*q,p.tuck+=(xn(W?.tuck||0,0,1)-p.tuck)*q,p.thrust+=(xn((W?.acceleration||0)*.1,-1,1)-p.thrust)*q;let Z=U==="walk"||U==="run",ae=an(O)/(Z?s.scale.y:1),me=Z||U==="idle"&&an(T)>.066,he=re?1:1-Math.exp(-k*(U==="wave"||U==="rideWave"||M==="wave"||M==="rideWave"?10:me?37:24));M==="jump"&&U!=="jump"&&(b=P),p.landing=1-Ei((P-b)/.23),p.reset=re||!p.moving||O*p.sign<0,p.translated=an(s.position.x-_.x)+an(s.position.z-_.z)>1e-6,p.rotated=an(s.rotation.y-R)>1e-5,_.copy(s.position),R=s.rotation.y,p.moving=me,p.sign=O<0?-1:1,p.run=O<0?0:Ei((ae-1.64)/1.85);let Ae=It(Z?Ei(ae/1.23):0,an(T)*.49);p.drive+=((me?Ae:0)-p.drive)*(re?1:1-Math.exp(-k*16));let te=0;if(me){te=xn(.615+ae*.257+.065*an(T)+(O<0?.296:0),.74,1.637),Z||(te=1.08),te*=x.rate,p.hz=te;let I=Z?O<0?.46:.603-.295*p.run:.64;p.duty=Ta(I,(.728-.041*an(T))*te/It(.1,ae)),p.reach=(Z?O/s.scale.y:0)*p.duty/(2*te),p.reset&&(v=x.phase)}U==="skate"&&(M!==U&&(v=x.phase),te=xn(.39+ae*.085,.39,1.39)*x.rate),v=(v+2*Xt*te*(re?It(0,P):Q))%(2*Xt),Iv(m,U,P,v,ae,T,i*2.146,P-A,p);for(let I=0;I<33;I++)g[I].lerp(m[I],he);if(!re){if(U==="skate")for(let I=0;I<2;I++){let de=Rn.subVectors(g[29+I],g[31+I]).normalize().y,w=.171*zs(It(0,1-de*de))+It(-.1165*de,.2225*de),B=It(0,w-g[27+I].y);for(let X=27+I;X<33;X+=2)g[X].y+=B}if(me){for(let de=0;de<2;de++)if(p.feet[de].grounded)for(let w=27+de;w<33;w+=2)g[w].copy(m[w]);let I=0;for(let de=0;de<2;de++){let w=g[23+de],B=g[27+de],X=zs(It(.001,(Ea+Aa-.002)**2-(B.x-w.x)**2-(B.z-w.z)**2));I=It(I,w.y-B.y-X)}if(I>0)for(let de=0;de<25;de++)g[de].y-=I}for(let I=0;I<2;I++){let de=g[23+I],w=g[25+I],B=g[11+I],X=g[13+I];Bs(de,g[27+I],Rn.subVectors(w,de),w,Ea,Aa),ee||Bs(B,g[15+I],Rn.subVectors(X,B),X,fs,ds)}}if(ee)for(let I=0;I<2;I++)C(I,U);of(r,g),h(U,P,ae,T,W),d(U),M=U,y=P}function H(U){if(!Av(U,m))return!1;for(let P=0;P<33;P++)g[P].copy(m[P]);return of(r,g),h("idle",performance.now()*.001,0,0),d(""),M="",!0}return F("idle",0),M="",{root:s,update:F,resolve:L,landmarks:g,bones:r,mesh:c,applyWorldPose:H,dispose(){h.dispose(),o.dispose()}}}var{min:ES,max:uf,abs:un,sqrt:pm,hypot:mm,cos:Pv,sin:Lv}=Math;function gm(){let i=[],e=new Map,t=6,n=h=>Math.floor(h/t),s=(h,f)=>h+f*512;function r(h,f,u,d=0,g=0){let m=Pv(g),x=Lv(g),p={x:h,z:f,w:u,h:d,c:m,s:x};i.push(p);let _=(d?un(u*m)+un(d*x):u)+1.25,v=(d?un(u*x)+un(d*m):u)+1.25;for(let y=n(h-_);y<=n(h+_);y++)for(let M=n(f-v);M<=n(f+v);M++){let T=s(y,M);e.has(T)||e.set(T,[]),e.get(T).push(p)}}function o(h,f,u){let d=f.x-h.x,g=f.z-h.z;r((h.x+f.x)/2,(h.z+f.z)/2,mm(d,g)/2+.035,u,-Math.atan2(g,d))}let a=[];function c(h,f){let u=h.x,d=h.z;h.x=_e(h.x,-108,153),h.z=_e(h.z,-65,106);let g=f<=1.25?e.get(s(n(h.x),n(h.z)))||a:i;for(let m of g){let x=h.x-m.x,p=h.z-m.z,_=x*m.c-p*m.s,v=x*m.s+p*m.c,y=m.h?f:f+m.w;if(m.h){if(un(_)>=m.w+f||un(v)>=m.h+f)continue;let A=_-_e(_,-m.w,m.w),R=v-_e(v,-m.h,m.h);if(!A&&!R){m.w-un(_)<m.h-un(v)?(_=(_>=0?m.w+f:-m.w-f)-_,v=0):(v=(v>=0?m.h+f:-m.h-f)-v,_=0),h.x+=_*m.c+v*m.s,h.z+=v*m.c-_*m.s;continue}_=A,v=R}let M=_*_+v*v;if(M>=y*y)continue;if(M<1e-16){h.x+=y;continue}let T=y/pm(M)-1;h.x+=(_*m.c+v*m.s)*T,h.z+=(v*m.c-_*m.s)*T}return un(u-h.x)+un(d-h.z)}function l(h,f=.44){for(let u=0;u<6&&!(c(h,f)<1e-6);u++);}return{rect:r,segment:o,blockers:i,collide:l}}var hf=.495;function xm(i){let e=[],t=[],n=[],s=[],r=ne(),o=i.crowd.map((f,u)=>({npc:f,pos:f.npc.root.position,r:hf*f.npc.root.scale.x,id:u+20}));function a(f,u){f.pos=u,f.x=u.x,f.z=u.z;let d=u.x-f.prevX,g=u.z-f.prevZ;f.new=!Number.isFinite(d+g)||d*d+g*g>.49,f.dx=f.new?0:d,f.dz=f.new?0:g,f.changed=!1,n.push(f)}function c(f,u){let d=f.pos.x-u.pos.x,g=f.pos.z-u.pos.z,m=f.r+u.r,x=d*d+g*g;if(x>=m*m-1e-8)return!1;let p=pm(x),_=p>1e-6?d/p:f.id<u.id?-1:1,v=p>1e-6?g/p:0,y=.5;if(u.anchor)y=1;else if(f.anchor)y=0;else if(f.npc&&u.new&&!u.npc)y=1;else if(u.npc&&f.new&&!f.npc)y=0;else if(!f.npc||!u.npc){let T=uf(0,-_*f.dx-v*f.dz),A=uf(0,_*u.dx+v*u.dz);T+A>1e-6?y=T/(T+A):f.npc||u.npc?y=+!!f.npc:f.new!==u.new&&(y=+f.new)}f.stuck&&!u.anchor&&!u.stuck&&(y=0),u.stuck&&!f.anchor&&!f.stuck&&(y=1);let M=m-p+3e-6;return y>0&&(f.pos.x+=_*M*y,f.pos.z+=v*M*y,f.changed=!0),y<1&&(u.pos.x-=_*M*(1-y),u.pos.z-=v*M*(1-y),u.changed=!0),!0}function l(f){if(!f.changed)return;let u=f.pos.x,d=f.pos.z;i.collide(f.pos,f.npc?f.r:.565),un(f.pos.x-u)+un(f.pos.z-d)>3e-5&&(f.stuck=!0),f.changed=!1}function h(f,u){let{pos:d,player:g,npc:m}=f;if(f.anchor)return;let x=d.x-f.x,p=d.z-f.z;if(m)m.shade.position.set(d.x,.032,d.z);else if(un(x)+un(p)>1e-7){if(g.person.root.position.copy(d),g.shade.position.set(d.x,.036,d.z),g.camera.position.x+=x,g.camera.position.z+=p,!g.first){let _=g.camera.position,v=d.x,y=d.y+1.46,M=d.z;for(let T=1;T<=18;T++){let A=T/18,R=v+(_.x-v)*A,b=M+(_.z-M)*A;if(r.set(R,y,b),i.collide(r,.17),un(r.x-R)+un(r.z-b)>.001){let S=uf(.049,(T-1.12)/18);_.set(v+(_.x-v)*S,y+(_.y-y)*S,M+(_.z-M)*S);break}}}g.near=Lt.find(_=>(d.x-_.x)**2+(d.z-_.z)**2<4.25**2),!f.new&&u>0&&mm(d.x-f.prevX,d.z-f.prevZ)<u*.065&&(g.speed=0)}f.prevX=d.x,f.prevZ=d.z}return function(u,d){n.length=s.length=0;for(let g of d){let m=e[g.i]??={id:g.i,r:hf};if(g.run){m.prevX=m.prevZ=NaN;continue}m.player=g,a(m,g.pos),i.collide(g.pos,.565)}for(let g of d[0]?.peers||[]){if(g.game!==-1)continue;let m=t[g.i]??={id:g.i,r:hf,anchor:!0};a(m,g.pos)}for(let g of o)i.collide(g.pos,g.r),a(g,g.pos);for(let g=0;g<n.length;g++){let m=n[g];m.stuck=!1;for(let x=g+1;x<n.length;x++){let p=n[x];m.anchor&&p.anchor||un(m.x-p.x)>2.1||un(m.z-p.z)>2.1||s.push(m,p)}}for(let g=0;g<12;g++){let m=!1;for(let x=0;x<s.length;x+=2)c(s[x],s[x+1])&&(m=!0);if(!m)break;for(let x of n)l(x)}for(let g of n)h(g,u)}}async function _m(i,e){let{ctx:t,pool:n,road:s}=e,r=Up(),o=Zn(i),{box:a,ball:c,cyl:l,beam:h}=o,{blockers:f,rect:u,segment:d,collide:g}=gm(),m=(k,q,j=0)=>q<55&&(Ye(k+85)<24+j||Ye(k-101)<14+j||Ye(k-141)<21+j),x=Xp(),p=Yp();x.root.position.set(60,0,-48),x.root.rotation.y=-.419,p.root.position.set(-37,0,0),i.add(x.root,p.root),u(-37,0,9),u(60,-48,12.12,7.54,-.419),u(60-7.8*Ie(.419),-48+7.8*Oe(.419),3.18,1.28,-.419),u(0,-48,26,10),u(-85,-23,24,55),u(101,-27,15.4,43),u(141,-8,20,59),u(-38,58,10.3,20.4),u(5,94,14,14);let _=k=>ne(43+23*Oe(Et*k/72),0,31+15*Ie(Et*k/72));for(let k=0;k<72;k++)k>33&&k<38||d(_(k),_(k+1),.151);let v=await Promise.all(["palace","mascot"].map(async k=>{let q=window.PARK_DATA?.[k]||"./models/"+k+".glb",j=(await new Pl().loadAsync(q)).scene;return i.add(j),j}));v[0].position.set(0,0,-48),v[1].position.set(-15,0,4),v[1].rotation.y=.58,u(-15,4,5.05);for(let k=0;k<62;k++){let q=Et*k/62,j=260+Ke()*50,G=25+Ke()*73,Z=Oe(q)*j,ae=Ie(q)*j;m(Z,ae,73)&&(ae-=365),l(5863595,Z,G*.5-3,ae,45+Ke()*23,G,0,7),l(14609919,Z,G*.81-3,ae,21,G*.4,0,7)}for(let k=0;k<42;k++){let q=-180+Ke()*350,j=-93-Ke()*95,G=9+Ke()*34,Z=6+Ke()*16;if(!m(q,j,Z*.5+1)){a(3559812,q,G*.5,j,Z,G,9),a(11191792,q,G,j,Z+.36,.32,9.5);for(let ae=3;ae<G-2;ae+=2.4){for(let me=-Z/2+1;me<Z/2;me+=2)if(Ke()<.5){let he=Ke()<.5?16759160:9752063;a(he,q+me,ae,j+4.53,1.05,1,.12,.85),a(he,q+me,ae,j-4.53,1.05,1,.12,.85)}for(let me=-3;me<=3;me+=2)Ke()<.5&&a(16759160,q+Z*.5,ae,j+me,.16,1,1,.88)}}}s(-54,29,122,29,7),s(0,-37,0,79,10),s(-38,12,0,27,5),s(0,-12,54,-35,6),s(-38,12,0,-12,5),s(-69,37,-50,29,6),s(0,62,-27,77,5),s(91,18,85,29,6),s(119,29,125,53,6);for(let k=0;k<12;k++){let q=Et*k/12;t.strokeStyle="#d8edff",t.lineWidth=.13,t.beginPath(),t.moveTo(0,-12),t.lineTo(Oe(q)*11.7,-12+Ie(q)*11.7),t.stroke(),t.beginPath(),t.arc(0,-12,11+k*.16,0,Et),t.stroke()}n(0,-39,36,"#56baff",.7),n(60,-48,31,"#d946ef99"),n(-37,0,21,"#ffbc9099"),n(-15,4,10,"#37528dd0"),n(0,-12,15,"#5a9de1a2");let y=(k,q,j)=>n(k,q,j,"#203465b2",.66),M=Op(i);function T(k,q,j,G=0,Z=!1){let ae=j*.195;M.add(k,q,j,G),G===0&&y(k,q,j*.43),(Z||k>=-110&&k<=155&&q>=-67&&q<=108&&G<.6)&&u(k,q,ae*.9)}let A=[0,1,2].map(k=>Kp(i,k,T));for(let k=0;k<258;k++){let q=-136+Ke()*308,j=k%3===0?-72-Ke()*32:111+Ke()*22;m(q,j,3)||T(q,j,4+Ke()*10)}for(let k=0;k<70;k++){let q=-477+k*5.64;for(let j of[-121,-48])T(j+12*Ke(),q,4+Ke()*12);if(k%7===0){let j=-35+Ke()*18,G=4+Ke()*19;a(4548506,j,G*.5,q,11,G,15),a(13953791,j,G,q,11.26,.28,15.44);for(let Z=2;Z<G-1;Z+=2.1)for(let ae=-6;ae<7;ae+=2.4)Ke()<.65&&a(16759667,j-5.52,Z,q+ae,.126,1.23,1.6,.95)}}M.flush();for(let k=0;k<120;k++)T(k%2?-114-Ke()*18:171+Ke()*14,-70+185*Ke(),4+Ke()*8);for(let[k,q]of[[-24,16],[-52,15],[-48,-22],[-36,-34],[20,-8],[34,-14],[12,48],[-11,46],[71,8],[73,49],[103,70],[134,87],[-54,70],[26,82],[86,81],[-17,-25],[22,-26],[-12,23],[12,20]])for(let j=0;j<6;j++){let G=Ke()*Et,Z=1+Ke()*5;T(k+Oe(G)*Z,q+Ie(G)*Z,3+Ke()*6,0,!0)}M.flush();let R=[];function b(k,q,j=4.1){l(1517385,k,j/2,q,.111,j,.075,8),l(2107726,k,.27,q,.27,.54,.195,8),l(15835465,k,.57,q,.2,.12,.2,8),l(2827593,k,j-.22,q,.32,.26,.23,6),l(16768401,k,j+.15,q,.233,.615,.337,6,1.7);for(let G=0;G<6;G++)h(2699333,ne(k+.237*Ie(G*Ve/3),j-.16,q+.237*Oe(G*Ve/3)),ne(k+.34*Ie(G*Ve/3),j+.47,q+.34*Oe(G*Ve/3)),.027);l(1517385,k,j+.58,q,.47,.32,.08,6),l(13692415,k,j+.67,q,.405,.28,.035,6),c(16764287,k,j+.9,q,.082,.14,.082,1),R.push([k,j+.22,q,3.7,16758373]),u(k,q,.246),n(k,q,6.6,"#ffb768c7"),y(k,q,.86)}function S(k,q){let j=Z=>k.clone().lerp(q,Z).add(ne(0,-Ie(Z*Ve)*1.04,0)),G=Math.ceil(q.distanceTo(k)/.76);for(let Z=0;Z<G;Z++){let ae=j(Z/G),me=j((Z+1)/G);h(1189450,ae,me,.018);let he=[16768648,16742806,7142143,16768648][Z%4];c(he,ae.x,ae.y-.11,ae.z,.087,.138,.087,1.4),R.push([ae.x,ae.y-.11,ae.z,.82,he])}}for(let k of[-1,1]){let q=k*6.6;for(let j=0;j<6;j++){let G=20+10*j;b(q,G,4.65),j>0&&S(ne(q,5,G),ne(q,5,G-10))}for(let j=0;j<3;j++)b(k*14,-31+12*j,4.9);if(k===1)for(let j=0;j<5;j++)b(-53+11*j,35.5)}for(let k=23;k<85;k+=12)b(k,8.6);for(let k=43;k<93;k+=13)b(81,k);function C(k,q,j=9){u(k,q,j*.5+.3,3.5),n(k,q+3,10,"#ffb472aa"),a(7158083,k,1.95,q,j,3.9,6.5);for(let G=0;G<11;G++)a(8930099,k,.19+G*.346,q,j+.12,.293,6.6);for(let G of[-1,1]){a(4271688,k,4.53,q+G*1.89,j+1.1,.36,4.32,0,[G*.48,0,0]),a(14742271,k,4.8,q+G*1.95,j+1.35,.35,4.56,0,[G*.48,0,0]),a(16755784,k+G*j*.28,2.07,q+3.32,j*.24,1.7,.09,1);for(let Z=-1;Z<=1;Z++)a(5252151,k+G*j*.28+Z*j*.119,2.07,q+3.4,.082,1.82,.09);a(5252151,k+G*j*.28,2.25,q+3.4,j*.243,.085,.09)}a(4991042,k,1.42,q+3.36,1.63,2.82,.11),a(15764534,k,2,q+3.45,1.1,.96,.08,1),a(6896977,k+j*.32,5.44,q-.45,.87,2.7,.92),a(13825279,k+j*.32,6.8,q-.45,1.12,.22,1.18);for(let G=0;G<19;G++)c(G%2?16737091:16768918,k-j/2+G*j/18,3.48,q+3.91,.074,.109,.074,1)}for(let[k,q]of[[-41,-30],[-53,-30],[37,-26],[71,-19],[79,-19],[-16,55],[-27,96],[-42,96],[43,58],[55,58],[99,40],[100,54],[122,81]])C(k,q);for(let k=0;k<75;k++){let q=Ke()*247-100,j=Ke()*157-58;Ye(q)<14||Ye(j-30)<10||q>15&&q<71&&j>9&&j<52||q<-24&&j>34||j<0||q>84||c(13166335,q,0,j,.62+Ke(),.16+Ke()*.28,1.02,0,!0)}let L=new ut,F=[],H=[],U=[];for(let[k,q,j,G,Z]of R)F.push(k,q,j),H.push(G),U.push(...new ke(Z).toArray());for(let[k,q,j]of[["position",F,3],["sz",H,1],["tint",U,3]])L.setAttribute(k,new $e(q,j));let P=new ti(L,new Qt({transparent:!0,blending:yi,depthWrite:!1,vertexShader:"attribute float sz;attribute vec3 tint;varying vec3 c;void main(){c=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(sz*600./gl_Position.w,1.,156.);}",fragmentShader:"varying vec3 c;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c,max(0.,exp(-6.*r)-.05)*.74);}"}));i.add(P);let O=[];for(let k of Lt){let{x:q,z:j,color:G,id:Z}=k;n(q,j,6,Yn(G)+"bf");let ae=ii(768,155,(Ae,te,I)=>{Ae.fillStyle="#091d46",Ae.beginPath(),Ae.roundRect(5,5,te-10,I-10,33),Ae.fill(),Ae.strokeStyle=Yn(G),Ae.lineWidth=7,Ae.stroke(),Ae.fillStyle=Yn(G),Ae.font="900 78px Arial",Ae.fillText("0"+(Z+1),35,105),Ae.fillStyle="white",Ae.font="bold 76px Microsoft YaHei, sans-serif",Ae.textAlign="center",Ae.fillText(k.name,447,103)}),me=new is(new Di({map:ae,transparent:!0,toneMapped:!1,depthWrite:!1}));me.position.set(q,4.15,j),me.scale.set(7,1.41,1),i.add(me),O.push(me);let he=new mt(new Qo(2.2,2.36,60),new yt({color:G,toneMapped:!1,side:ln}));he.position.set(q,.047,j),he.rotation.x=-Ve/2,i.add(he);for(let Ae=0;Ae<12;Ae++){let te=Et*Ae/12;c(G,q+2.28*Oe(te),.1,j+2.28*Ie(te),.094,.106,.094,1)}}function z(k,q,j,G){let Z=ne(k,0,q),ae=ne(j,0,G),me=Math.ceil(Z.distanceTo(ae)/4.7);for(let he=0;he<=me;he++){let Ae=Z.clone().lerp(ae,he/me);if(a(3367573,Ae.x,.62,Ae.z,.39,1.24,.39),a(11400959,Ae.x,1.27,Ae.z,.48,.13,.48,1),he===me)continue;let te=Z.clone().lerp(ae,(he+1)/me);for(let I of[.33,1.04])h(I>.5?10014186:3627381,Ae.clone().add(ne(0,I,0)),te.clone().add(ne(0,I,0)),.093)}}z(-109,107,154,107),z(-109,107,-109,30),z(-60,-66,84,-66),z(154,50,154,107),o.flush();let W=[[[4,27],[-4,23],[-4,-8],[-5,-30],[5,-31],[7,-16],[4,12]],[[-40,30],[-24,26],[-36,14],[-49,23]],[[-5,32],[5,28],[5,10],[27,2],[31,-5],[42,-9],[49,-25],[47,-15],[30,-3],[10,-2],[4,0],[4,23]],[[-4.8,30],[-4.8,66],[-24,79],[-6,73],[-3,73],[-3,32]],[[18.4,29],[18.6,6],[41,3],[63,1],[84,1],[85,20],[70,24],[70,50],[20,49]]],Q=[16604227,6467834,16757801,10513877,1482641,13842277,3100065,16446670],ee=[];for(let k=0;k<23;k++){let q=W[k%W.length],j=Math.floor(Ke()*q.length),G=q[j],Z=q[(j+1)%q.length],ae=Ke(),me=Wi(k+6,Q[k%8]);i.add(me.root),me.root.scale.setScalar(.82+Ke()*.24),me.root.position.set(G[0]+(Z[0]-G[0])*ae,0,G[1]+(Z[1]-G[1])*ae),ee.push({npc:me,shade:Mi(i,r),path:q,part:j,speed:.88+Ke()*.94,phase:Ke()*13,pace:0})}function re(k,q,j){x.update(k),p.update(k),O.forEach((G,Z)=>G.position.y=4.16+Ie(k*2+Z)*.12);for(let G of ee){let Z=G.npc.root.position,ae=G.path,me=ae[(G.part+1)%ae.length],he=me[0]-Z.x,Ae=me[1]-Z.z,te=rt(he,Ae),I=j.find(Pe=>!Pe.run&&Z.distanceTo(Pe.person.root.position)<3.6),de=I||Ie(k*.4+G.phase)>.957,w=Z.x,B=Z.z;if(de)G.pace=0;else if(te<.32)G.part=(G.part+1)%ae.length;else{let Pe=he/te,Ge=Ae/te,et=0,N=G.speed;for(let E of ee){if(E===G)continue;let V=E.npc.root.position,se=V.x-w,le=V.z-B;if(Ye(se)>2.1||Ye(le)>2.1)continue;let ie=se*Pe+le*Ge,be=le*Pe-se*Ge;if(ie<0||ie>2||Ye(be)>.98)continue;let ue=(1-Ye(be)/.98)*Qe(1,2-ie);et+=(be<-.15?1:-1)*ue,N=Qe(N,G.speed*(1-.86*ue))}G.pace+=(N-G.pace)*(1-Math.exp(-q*6)),et=_e(et,-1,1),Z.x+=q*(Pe*G.pace-Ge*et),Z.z+=q*(Ge*G.pace+Pe*et),g(Z,.407*G.npc.root.scale.x)}let X=q?rt(Z.x-w,Z.z-B)/q:0,fe=I?Kt(Z.x-I.person.root.position.x,Z.z-I.person.root.position.z):X>.08?Kt(w-Z.x,B-Z.z):Kt(-he,-Ae),pe=fe-G.npc.root.rotation.y;G.started?G.npc.root.rotation.y+=Kt(Ie(pe),Oe(pe))*(1-Math.exp(-q*7.8)):(G.started=!0,G.npc.root.rotation.y=fe),G.shade.position.set(Z.x,.032,Z.z),G.npc.update(I?"wave":de||X<.12?"idle":"walk",k+G.phase,X,0)}}return{tracks:A,wheel:x,carousel:p,update:re,collide:g,shTex:r,signs:O,crowd:ee,blockers:f}}var vm=[];for(let i=0;i<12;i++)for(let e of[-3.2,3.2]){let t=i*Ve/6;vm.push([43+(18+e)*Oe(t),31+(10+e)*Ie(t)])}function yr(i,e,t,n,s){if(!(n<1.12))return{side:Oe(i)*e-Ie(i)*t<0?-1:1,strength:_e(n*(s==="player"?.18:.15)),kind:s}}function yo(i,e,t,n,s,r=-1){!i.dynamic||i.p.reaction?.fall||!Number.isFinite(n)||n<1.12||i.hit?.closing>=n||(i.hit={nx:e,nz:t,closing:n,kind:s,other:r})}function bm(i,e,t,n){if(i.yielding||e.yielding)return;let s=(e.vx-i.vx)*t+(e.vz-i.vz)*n;yo(i,t,n,s,"player",e.id),yo(e,-t,-n,s,"player",i.id)}function Dv(i,e){for(let t of i){if(!t.remote||t.yielding||t.p.age>.2)continue;let n=t.p.reaction;if(!n||n.kind!=="player"||n.age>.27||n.other<0)continue;let s=i.find(c=>c.id===n.other&&c.dynamic);if(!s||s.p.safety>0||s.p.reaction&&(s.p.reaction.fall||!n.fall))continue;let r=s.x-t.x,o=s.z-t.z,a=rt(r,o);a<.001||a>(e===2?3.25:2.25)||yo(s,r/a,o/a,n.strength/.18,"player")}}function Nv(i,e){let t=Oe(i.yaw),n=Ie(i.yaw),s=e===2?[[-.86,.258],[-.49,.34],[-.16,.535],[0,.556],[.45,.352],[.88,.287]].map(([o,a])=>[n*o,t*o,a]):[[0,0,e===1?.885:.58]],r=i.p.reaction;if(r?.fall&&e!==1){let o=r.side*.77*_e(Qe(r.age/.24,(r.duration-r.age)/.35));s.push([t*o,-n*o,.59])}return s}function Uv(i){for(let e=0;e<14;e++){let t=0;for(let n=0;n<i.length;n++){let s=i[n];for(let r=0;r<n;r++){let o=i[r];if(!(Ye(o.x-s.x)>2.8||Ye(o.z-s.z)>2.8))for(let[a,c,l]of s.parts)for(let[h,f,u]of o.parts){let d=s.x+a-o.x-h,g=s.z+c-o.z-f,m=rt(d,g);if(m>=l+u)continue;m<1e-6&&(m=1e-4,d=s.id<o.id?-1e-4:1e-4,g=0),e||bm(s,o,d/m,g/m);let x=(l+u-m)*.5/m;s.x+=x*d,s.z+=x*g,o.x-=x*d,o.z-=x*g,t=Le(t,l+u-m)}}for(let r=s.parts.length-1;r>=0;r--){let[o,a]=s.parts[r];for(let[f,u]of vm){let d=s.x+o-f,g=s.z+a-u;if(Ye(d)>.64||Ye(g)>.64)continue;let m=rt(d,g);if(m<.64){let x=m>1e-5?d/m:1,p=m>1e-5?g/m:0;e||yo(s,x,p,-x*s.vx-p*s.vz,"post"),s.x+=x*(.64-m),s.z+=p*(.64-m),t=Le(t,.64-m)}}let c=s.x+o-43,l=s.z+a-31,h=rt(c/22.1,l/14);h>1&&(s.x=43-o+c/h,s.z=31-a+l/h,t=Le(t,h-1))}}if(t<2e-4)break}}function ym(i){let{at:e,length:t,gates:n,half:s,tube:r}=i,o=Array.from({length:t+1},(l,h)=>e(h)),a=n.flatMap(l=>[-1,1].map(h=>({z:o[l.s].z,x:o[l.s].x,offset:l.mid+l.rad*h}))),c=s-(r?1.08:.975);return function(h,f){for(let g of h){let m=0,x=t;for(;x-m>1;){let y=m+x>>1;o[y].z<g.z?m=y:x=y}let p=o[m],_=o[x],v=p.x+(_.x-p.x)*_e((g.z-p.z)/(_.z-p.z));if(g.lo=v-c,g.hi=v+c,!r){let y=(_.x-p.x)/(_.z-p.z);for(let[T,A,R]of g.parts){let b=s-R-.13;g.lo=Le(g.lo,v-b-T+y*A),g.hi=Qe(g.hi,v+b-T+y*A)}let M=g.x<g.lo?1:g.x>g.hi?-1:0;M&&yo(g,M,0,-M*(g.vx-g.vz*y),"rail")}g.x=_e(g.x,g.lo,g.hi),g.posts=[];for(let y of a){let M=y.z-g.z;if(M>6.8||M<-1.8)continue;let T=y.x+y.offset,A=v+y.offset,R=(r?1.02:.89)*_e(1.25+M),b=A-R,S=A+R;if(!r)for(let[C,L,F]of g.parts){let H=L-M;if(Ye(H)>F+.08)continue;let U=Math.sqrt((F+.08)**2-H*H);b=Qe(b,T-C-U),S=Le(S,T-C+U);let P=g.x+C-T;if(Ye(P)<U){let O=Le(.001,rt(H,P));yo(g,P/O,H/O,-(g.vx*P+g.vz*H)/O,"post")}}S>b&&(g.posts.push([b,S]),g.nearPost=Ye(M)<1.75)}}h.sort((g,m)=>g.x-m.x||g.id-m.id);for(let g=0;g<h.length;g++){let m=h[g];m.gaps=[];for(let x=0;x<g;x++){let p=h[x],_=0;if(Ye(m.z-p.z)<3.5){for(let[v,y,M]of m.parts)for(let[T,A,R]of p.parts){let b=m.z+y-p.z-A,S=M+R;Ye(b)>=S||(_=Le(_,T-v+Math.sqrt(S*S-b*b)))}if(!r&&_>m.x-p.x){let v=m.x-p.x,y=m.z-p.z,M=rt(v,y);M>1e-5&&bm(m,p,v/M,y/M)}}m.gaps[x]=_}}for(let g=0;g<6;g++){let m=!1;for(let x=0;x<h.length;x++){let p=h[x];for(let _=0;_<x;_++){let v=h[_],y=p.gaps[_]-(p.x-v.x);!p.gaps[_]||y<2e-4||(v.x=Le(v.lo,v.x-y*.5),p.x=Qe(p.hi,p.x+y*.5),m=!0)}}if(!m)break}function u(g){for(let m=h.length-1;m>=0;m--){let x=h[m],p=x.hi;for(let _=m+1;_<h.length;_++)h[_].gaps[m]&&(p=Qe(p,h[_].edge-h[_].gaps[m]));if(g)for(let[_,v]of x.posts)p>_&&p<v&&(p=_);if(p<x.lo-1e-6)return!1;x.edge=p}return!0}function d(g){if(u(g))for(let m=0;m<h.length;m++){let x=h[m],p=x.lo;for(let _=0;_<m;_++)x.gaps[_]&&(p=Le(p,h[_].x+x.gaps[_]));if(x.x=_e(x.x,p,x.edge),g)for(let[_,v]of x.posts)x.x>_&&x.x<v&&(x.x=v>x.edge||_>=p&&x.x-_<v-x.x?_:v)}}if(h.some(g=>g.posts.length)){for(let m of h)m.base=m.x;d(!0);let g=7.6*f;for(let m of h)m.x=m.base+_e(m.x-m.base,-g,g);if(!r&&h.some(m=>m.nearPost)){for(let m of h)m.nearPost||(m.posts=[]);d(!0)}}d(!1)}}function Mm(i){let e=[null,ym(i[1]),ym(i[2]),Uv],t=new WeakMap;return function(s,r=[],o=1/60){let a=[[],[],[],[]],c=wt(-o*8.5);function l(h,f){let u=f?h.game:h.run?.g.id;if(!e[u]||!f&&!h.state){t.delete(h);return}let d=f?h.pos:h.state.position,g=t.get(h),m=!f&&!h.done&&h.run.sim?.contact,x=!m&&g&&g.id===u&&rt(g.x-d.x,g.z-d.z)<5,p=u===3&&f&&h.age>.32,_=h.done||p?1:c,v=d.x+(x?g.dx*_:0),y=d.z+(x?g.dz*_:0),M=0;if(u===3&&!f&&h.done){M=(g?.coast||0)+o;let L=35.7+1.65*h.i-v,F=31-y,H=rt(L,F),U=H<.12?0:Qe(9.3,2.5*H),P=Qe(1,o*U/Le(.001,H));v+=P*L,y+=P*F;let O=h.person.root.rotation.y;h.person.root.rotation.y+=qn(H>.32?Kt(-L,-F):0,O)*(1-wt(-o*6)),h.state.coasting=U,h.person.update?.("skate",(h.done.time||0)+M,U,0)}let T=h.person.root.rotation.y,A=f?h.age>.32?0:h.b?.[5]||0:h.done?h.state.coasting||0:h.state.speed,R=m?h.state.vx:-A*Ie(T),b=m?h.state.vz:-A*Oe(T),S=f?h.age>.32||h.b?.[10]===1:!!h.done,C={p:h,remote:f,dynamic:m,coast:M,id:h.i,x:v,z:y,rawX:d.x,rawZ:d.z,yaw:T,vx:R,vz:b,yielding:S};C.parts=Nv(C,u),a[u].push(C)}for(let h of s)l(h,!1);for(let h of r)l(h,!0);for(let h=1;h<=3;h++){let f=a[h];if(f.length){e[h](f,o),h!==1&&Dv(f,h);for(let u of f){let{p:d,x:g,z:m,rawX:x,rawZ:p}=u;if(t.set(d,{id:h,x,z:p,dx:g-x,dz:m-p,coast:u.coast}),u.dynamic){let M=g-x,T=m-p;if(u.hit){let{nx:A,nz:R,kind:b,closing:S,other:C}=u.hit;d.impact?.({...yr(u.yaw,A,R,S,b),other:C})}u.dynamic(M,T,o,u.hit);for(let A of[d.state.position,d.state.ground,d.state.camera,d.state.target])A&&(A.x+=M,A.z+=T)}let _=d.person.root.position,v=g-_.x,y=m-_.z;if(!(Ye(v)+Ye(y)<1e-6)){_.x=g,_.z=m;for(let M of[d.shade,d.gear[h],u.remote?d.tag:d.camera])M&&(M.position.x+=v,M.position.z+=y)}}}}}}var Ol=["player","rail","post"],Fv=[2.34,2.63,2.18,2.83];function zl(i){i.reaction=null,i.safety=0,i.impact=e=>{if(!e||i.done||i.safety>0||!i.run||i.run.wait>0||![2,3].includes(i.run.g.id))return!1;let t=_e(e.strength);if(!(t>=.105))return!1;let n=t>.47;if(i.reaction&&(i.reaction.fall||!n))return!1;let s=n?Fv[i.i]+(t-.47)*.54+(i.run.g.id===2?.21:0):.64+.33*t+i.i*.048;return i.reaction={age:0,duration:s,other:Number.isInteger(e.other)?e.other:-1,side:e.side<0?-1:1,strength:t,kind:Ol.includes(e.kind)?e.kind:"player",fall:n},!0}}function Bl(i,e){i.safety>0&&(i.safety-=e);let t=i.reaction;t&&(t.age+=e,t.age>=t.duration&&(i.safety=t.fall?.59:.19,i.reaction=null))}function Sm(i){if(!i)return"";let e=i.age/i.duration,t=i.kind==="rail"?"\u78B0\u5230\u62A4\u680F":i.kind==="post"?"\u89E6\u78B0\u65D7\u6746":"\u9009\u624B\u76F8\u649E",n=i.fall?e<.14?"\u5931\u53BB\u5E73\u8861":e<.54?"\u5012\u5730\u6ED1\u884C":e<.87?"\u6491\u5730\u8D77\u8EAB":"\u91CD\u65B0\u7AD9\u7A33":e<.52?"\u5931\u53BB\u5E73\u8861":"\u7A33\u4F4F\u91CD\u5FC3";return t+"  \xB7  "+n}function wm(i,e){let t=i.reaction;e.push(i.person.root.rotation.z),t&&e.push(t.age,t.duration,t.side,t.strength,Ol.indexOf(t.kind),+t.fall,t.other??-1)}function Tm(i,e){return i.length!==22?null:{age:Math.min(i[16],i[15]+Math.min(.085,e)),duration:i[16],side:i[17],strength:i[18],kind:Ol[i[19]],fall:i[20]===1,other:i[21]}}function Em(i){return i[7]!==2&&i[7]!==3||Math.abs(i[14])>1.3?!1:i.length===15||i.length===22&&Number.isInteger(i[21])&&i[21]>=-1&&i[21]<=3&&i[16]>.2&&i[16]<4&&i[15]>=0&&i[15]<=i[16]+.002&&Math.abs(i[17])===1&&i[18]>=0&&i[18]<=1&&Number.isInteger(i[19])&&Ol[i[19]]!==void 0&&(i[20]===0||i[20]===1)}function Ov(i,e,t,n){let{length:s,at:r,gates:o}=i,a=[],c=[],l=[0],h=[t===0?2.9:3.9],f=0;for(let u=0;u<=s;u++){let d=e;if(o.length){for(;f<o.length&&o[f].s<u;)f++;let p=o[f-1]||{s:0,mid:e},_=o[f]||{s,mid:e},v=.5-.5*Oe(Ve*(u-p.s)/(_.s-p.s));d=Yt(p.mid,_.mid,v)+(t===1?.46:.86)*Ie(.111*u)}if(c.push(d),a.push(r(u,d)),!u)continue;let g=h[u-1],m=a[u-1].y-a[u].y,x=Qe(Math.sqrt(Le(8,g*g+2*(9.81*m-.11-n*g*g))),Math.sqrt(22*(s-u)+.25));h.push(x),l.push(l[u-1]+2/(g+x))}return{positions:a,offsets:c,times:l,speeds:h,period:l[s]+3.8}}function Am(i,e){let t=[],n=[];e.sportCrowd=t;function s(m,x,p){let _={id:m,tint:x,phase:p,index:34+t.length,point:ne(),visible:!1,last:-1,dodge:0};return _.i=_.index%4,_.run={g:{id:m},wait:0},_.delay=0,zl(_),t.push(_),_}for(let m=0;m<4;m++)s(3,[16426788,14240902,4242377,16739393][m],Et*m/4+.27);let r=[[0,16746840,4,.91,7,.00111],[0,5891265,-5.6,.53,36,.00118],[0,16767572,7.2,.19,215,.00123],[1,15104476,2.9,.75,10,.00288],[2,16737863,-3.4,.85,12,.00192]];for(let[m,x,p,_,v,y]of r){let M=e.tracks[m],T=Ov(M,p,m,y);Object.assign(s(m,x,T.period*_),T,{track:M,lead:v,cursor:0})}function o(m){let x=m.group=new pt;x.name=["Ice slide visitor","Tube visitor","Alpine visitor","Rink visitor"][m.id];let p=m.npc=Wi(m.index,m.tint);m.id===3&&p.root.scale.setScalar([.91,1.01,.94,1.04][m.index%4]),p.root.position.y=[.281,.31,.096,.01][m.id],x.add(p.root),m.id!==3&&x.add(go(m.tint)[m.id]);let _=Mi(x,e.shTex,m.id===1?2.25:1.44,m.id===3?1.05:2.18);_.position.y=.03,_.material.opacity=.43,i.add(x)}let a=[],c=new qe,l=new Bt(ne(),3.2);function h(m,x){l.center.copy(m.point),l.center.y+=.86;let p=1/0;for(let _=0;_<x.length;_++){let y=x[_].camera.position.distanceToSquared(l.center);y<110**2&&y<p&&a[_].intersectsSphere(l)&&(p=y)}return p}function f(m,x,p,_,v,y,M){let T=h(m,x);for(let R of x){let b=R.person.root.position,S=b.x-m.point.x,C=b.z-m.point.z,L=rt(S,C);if(L<4.6&&(T=Qe(T,16)),m.id<2||!m.visible||R.run?.g?.id!==m.id||R.done||L<.001||L>(m.id===3?1.12:1.31)||Ye(b.y-m.point.y)>1.2)continue;let F=S/L,H=C/L,U=-F*((R.state?.vx||0)+y*Ie(_))-H*((R.state?.vz||0)+y*Oe(_));U>1.12&&!m.reaction&&!R.reaction&&(R.impact?.(yr(R.person.root.rotation.y,F,H,U,"player")),m.impact(yr(_,-F,-H,U,"player")))}if(!Number.isFinite(T))return!1;m.group||o(m),m.group.position.copy(m.point);let A=m.id===2?Math.tan(v)/Le(.42,-Oe(_)):0;return m.group.rotation.set(v,_,Math.atan(-A*Ie(_)*Oe(v)),"YXZ"),(!m.visible||T<24**2||p-m.last>(T>56**2?.1:.05))&&(m.npc.update(m.id===3?"skate":m.id===2?"ski":"tube",p+m.index*.564,y,M,{air:0,brake:y<3?.75:0,tuck:_e((y-4)/16),activity:m.id,impact:m.reaction}),m.last=p),!0}function u(m,x,p,_){let v=(x-m.delay)*.486+m.phase,y=v+.119*Ie(2*v),M=Oe(y),T=Ie(y),A=.56*Ie(.29*x+m.index*1.97),R=12.41+A,b=4.6+A,S=43+R*M,C=31+b*T,L=0;for(let G of _){let Z=G.person.root.position,ae=Z.x-S,me=Z.z-C,he=ae*ae+me*me;he<14&&(L-=1.95*(1-he/14))}m.dodge=Yt(m.dodge,Le(-1.95,L),1-wt(-7*p));let F=m.point.x,H=m.point.z,U=S+m.dodge*M,P=C+m.dodge*T,O=wt(-p*4.1);m.point.set(U+(m.avoidX||0)*O,0,P+(m.avoidZ||0)*O);for(let G=0;G<3;G++)for(let Z of n){let ae=m.point.x-Z.x,me=m.point.z-Z.z,he=ae*ae+me*me;if(he>=1.18**2)continue;if(he<1e-9){m.point.x-=1.18*M,m.point.z-=1.18*T;continue}let Ae=1.18/Math.sqrt(he)-1;m.point.x+=ae*Ae,m.point.z+=me*Ae}m.avoidX=m.point.x-U,m.avoidZ=m.point.z-P;let z=-(R+m.dodge)*T,W=(b+m.dodge)*M,Q=rt(z,W)*.486*(1+.238*Oe(2*v)),ee=m.point.x-F,re=m.point.z-H,k=Kt(-z,-W),q=Kt(-ee,-re)-k,j=m.visible&&p>0&&ee*ee+re*re>1e-5?_e(Kt(Ie(q),Oe(q)),-.95,.95):0;return m.turn=Yt(m.turn||0,j,1-wt(-p*9)),f(m,_,x,k+m.turn,0,Q,.18+.52*M*M)}function d(m,x,p,_){let{positions:v,times:y,speeds:M,track:T,id:A}=m,R=(x-m.delay+m.phase)%m.period;if(R<0||R>y[T.length]+1.45)return!1;let b=Qe(R,y[T.length]),S=m.cursor;for(y[S]>b&&(S=0);S<T.length-1&&y[S+1]<b;)S++;m.cursor=S;let C=(b-y[S])/(y[S+1]-y[S]),L=m.point.lerpVectors(v[S],v[S+1],C),F=Yt(M[S],M[S+1],C),H=0;if(A!==0)for(let Z of _){let ae=Z.person.root.position,me=ae.z-L.z,he=ae.x-L.x;Ye(me)<9&&Ye(he)<3&&(H+=(he<0?1:-1)*(3-Ye(he))*(1-me*me/81))}let U=Yt(m.offsets[S],m.offsets[S+1],C),P=T.half-1.13,O=m.dodge;m.dodge=Yt(O,_e(U+H,-P,P)-U,1-wt(-6*p)),L.x+=m.dodge;let z=v[Le(S-2,0)],W=v[Qe(S+3,T.length)],Q=W.x-z.x,ee=W.z-z.z,re=Math.atan2(W.y-z.y,rt(Q,ee)),k=Kt(Q,ee),q=_e(-k*1.47,-.82,.82),j=Kt(m.dodge-O,Le(.001,p*F)),G=Ve+k+(A===1?.28*Ie((S+C)*.095):A===2?j:0);return f(m,_,x,G,re,F,q)}let g=[!1,!1,!1];return function(x,p,_){n.length=0;for(let v of _)v.run||n.push(v.pos);for(let v of _[0]?.peers||[])v.game===-1&&n.push(v.pos);for(let v=0;v<_.length;v++){let y=_[v].camera;y.updateMatrixWorld(),(a[v]??=new Ps).setFromProjectionMatrix(c.multiplyMatrices(y.projectionMatrix,y.matrixWorldInverse))}for(let v=0;v<3;v++){let y=_.some(M=>M.run?.g.id===v&&!M.done);if(y&&!g[v])for(let M of t)M.id===v&&(!M.visible||!Number.isFinite(h(M,_)))&&(M.phase=M.times[M.lead]-x%M.period+M.period,M.dodge=0);g[v]=y}for(let v of t)Bl(v,p),v.reaction?.fall&&(v.delay+=p*_e(v.reaction.age*3.4)*_e((v.reaction.duration-v.reaction.age)*1.83)),v.visible=_.length>0&&(v.id===3?u(v,x,p,_):d(v,x,p,_)),v.group&&(v.group.visible=v.visible)}}var vo=[[-6,10,"\u96EA\u4EBA\u8EAB\u65C1"],[0,-32,"\u51B0\u5BAB\u524D\u5EAD"],[39,-5,"\u6469\u5929\u8F6E\u5C0F\u5F84"],[75,30,"\u51B0\u573A\u4E1C\u5CB8"],[-48,23,"\u8F6C\u9A6C\u5357\u8FB9"],[6,57,"\u706F\u4E32\u957F\u5ECA"]],jn=new Set,ff=["\u96EA\u4EBA\u65C1\u8FB9\u85CF\u7740\u4E00\u7247\u91D1\u96EA\u82B1\uFF0C\u4F60\u770B\u5230\u4E86\u5417\uFF1F","\u51B0\u6ED1\u68AF\u4E0A\u6309\u4F4F\u524D\u8FDB\uFF0C\u8EAB\u4F53\u524D\u503E\u80FD\u6ED1\u5F97\u66F4\u5FEB\u3002","\u84C4\u5230\u4E03\u6210\u529B\u518D\u53D1\u51B0\u58F6\uFF0C\u5FEB\u505C\u65F6\u626B\u51B0\u8BD5\u8BD5\u3002","\u627E\u9F50\u5730\u56FE\u4E0A\u7684\u516D\u7247\u91D1\u96EA\u82B1\uFF0C\u4E00\u8D77\u70B9\u4EAE\u591C\u7A7A\u5427\uFF01","\u51B0\u573A\u4E0A\u6309\u4F4F\u524D\u8FDB\u53EF\u4EE5\u8DDF\u7740\u8D5B\u9053\u8D70\uFF0C\u8BB0\u5F97\u8E6C\u51B0\u3002","\u5728\u6469\u5929\u8F6E\u4E0A\u5F80\u5DE6\u770B\uFF0C\u80FD\u770B\u89C1\u6574\u7247\u96EA\u5761\u3002","\u96EA\u5708\u4F1A\u4FA7\u6F02\uFF0C\u7784\u51C6\u4E0B\u4E00\u4E2A\u62F1\u95E8\u5C31\u8981\u5F00\u59CB\u8F6C\u5F2F\u3002","\u73A9\u9776\u573A\u8981\u7559\u70B9\u63D0\u524D\u91CF\uFF0C\u96EA\u7403\u98DE\u8FC7\u53BB\u4E5F\u8981\u65F6\u95F4\u3002"];function Rm(i,e,t,n){let s=ii(128,128,l=>{let h=l.createRadialGradient(64,64,0,64,64,64);h.addColorStop(0,"#ffdc65ba"),h.addColorStop(1,"#ffb53600"),l.fillStyle=h,l.fillRect(0,0,128,128)}),r=new Di({map:s,transparent:!0,depthWrite:!1,blending:yi}),o=vo.map(([l,h])=>{let f=new pt,{beam:u,ball:d,flush:g}=Zn(f);for(let x=0;x<6;x++){let p=x*Ve/3,_=(v,y=0)=>ne(v*Ie(p)+y*Oe(p),v*Oe(p)-y*Ie(p),0);u(16768092,ne(),_(.53),.035,1.38);for(let v of[-1,1])u(16768917,_(.25),_(.39,v*.132),.026,1.3);d(16770452,..._(.53),.055,.055,.055,1)}g();let m=new is(r);return m.scale.set(2.8,2.8,1),f.add(m),f.position.set(l,1.43,h),i.add(f),f}),a=0,c=!1;return function(h,f,u){f.length||(jn.clear(),a=0,c=!1),o.forEach((d,g)=>{if(d.visible=!!f.length&&!jn.has(g),!d.visible)return;d.position.y=1.34+Ie(h*1.8+g)*.145,d.rotation.y=h*.84+g;let m=f.find(x=>!x.run&&rt(x.pos.x-d.position.x,x.pos.z-d.position.z)<1.86);m&&(jn.add(g),d.visible=!1,t(),u?.online&&u.flake(g),jn.size<vo.length&&n("P"+(m.i+1)+" \u627E\u5230\u4E86\u91D1\u96EA\u82B1\u3000"+jn.size+" / 6\u3000\xB7\u3000"+vo[g][2]))}),!c&&jn.size===vo.length&&(c=!0,a=h+25,n("\u516D\u7247\u91D1\u96EA\u82B1\u96C6\u9F50\uFF01\u62AC\u5934\u770B\uFF0C\u70DF\u82B1\u79C0\u5F00\u59CB\u4E86\uFF01")),e.celebrate(h<a)}}function Cm(i,e){let t=Array.from({length:8},()=>{let v=Mi(i,e,.38,.56);return v.visible=!1,v}),n=Array.from({length:4},()=>[[.97,.74],[.42,.31],[.42,.31],[.27,2.2],[.27,2.2]].map(([v,y])=>Mi(i,e,v,y))),s=new Zt().setFromAxisAngle(ne(1,0,0),-Ve/2),r=ne(),o=ne(),a=192,c=new bt,l=ii(64,128,v=>{v.fillStyle="#fff",v.beginPath(),v.roundRect(5,2,54,81,24),v.roundRect(10,86,44,40,12),v.fill();for(let y=19;y<118;y+=15)v.clearRect(4,y,58,4)}),h=new Wn(new xi(.136,.308),new yt({color:4416407,map:l,transparent:!0,depthWrite:!1,opacity:.36}),a);h.frustumCulled=!1,h.count=0,i.add(h);let f=0,u=0,d=new Float32Array(450*3),g=new Float32Array(450*3),m=new Float32Array(450),x=new ut;x.setAttribute("position",new zt(d,3)),x.setAttribute("life",new zt(m,1));let p=new ti(x,new Qt({transparent:!0,depthWrite:!1,vertexShader:"attribute float life;varying float a;void main(){a=life*1.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(36./gl_Position.w,1.,8.);}",fragmentShader:"varying float a;void main(){if(a<=0.)discard;gl_FragColor=vec4(.9,.97,1.,a*(1.-smoothstep(.1,.5,distance(gl_PointCoord,vec2(.5)))));}"}));p.frustumCulled=!1,i.add(p);let _=()=>Math.random()-.5;return function(y,M,T){for(let A=0;A<450;A++)if(m[A]>0){m[A]-=M,g[A*3+1]-=M*5.2;for(let R=0;R<3;R++)d[A*3+R]+=g[A*3+R]*M}for(let A of t)A.visible=!1;for(let A of n)for(let R of A)R.visible=!1;for(let A of T){if(A.done)continue;let R=A.run,b=A.state;if(R&&(R.g.id===2||R.g.id===3)&&b){let S=R.g.id===2,C=S?A.gear[2].position:A.person.root.position,L=A.person.root.quaternion,F=A.person.landmarks,H=n[A.i];S&&A.shade.quaternion.copy(L).multiply(s);for(let P=0;P<5;P++){if(P>=3&&!S)continue;let O=H[P];P>2?r.set(P===3?-.15:.15,0,-.03):P?r.lerpVectors(F[14+P],F[18+P],.64):r.lerpVectors(F[23],F[24],.5);let z=r.y+(b.air||0),W=P>2?.5*_e(1-z*7):P===0?.48*_e(1-z*1.43):.54*_e(1-z*3.9);W<.008||(O.visible=!0,O.material.opacity=W,r.y=S?.014:.019,O.position.copy(r).applyQuaternion(L).add(C),O.quaternion.copy(L).multiply(s))}let U=A.reaction;if(U?.fall){let P=U.age/U.duration,O=[.232,.282,.21,.306][A.i],z=Math.max(0,1-U.age*6.2),W=_e(1-Math.abs(P-O)*12),Q=Math.round((z*132+W*224)*M*U.strength);for(let ee=0;ee<Q;ee++){let re=u++%450,k=re*3;r.copy(F[23]),r.x+=_()*.7,r.z+=_()*.52,r.y=.065,o.copy(r).applyQuaternion(L).add(C),d[k]=o.x,d[k+1]=o.y,d[k+2]=o.z,o.set(U.side*(W*.75-z)+_()*4,.18+Math.random()*(z?2.3:1.62),_()*3+.4).applyQuaternion(L),g[k]=o.x,g[k+1]=o.y,g[k+2]=o.z,m[re]=.13+Math.random()*.31}}}if(!R||R.g.id===3){let S=A.person.root,C=S.rotation.y,L=A.person.landmarks;A.soles??=[!1,!1];for(let F=0;F<2;F++){let H=L[29+F],U=L[31+F],P=(H.x+U.x)*.5,O=(H.z+U.z)*.5,z=C+Math.atan2(H.x-U.x,H.z-U.z),W=Math.min(H.y,U.y)+S.position.y-(R?.11:.034),Q=t[A.i*2+F];Q.position.set(S.position.x+Oe(C)*P+Ie(C)*O,.027,S.position.z-Ie(C)*P+Oe(C)*O),Q.rotation.set(-Ve/2,z,0,"YXZ"),Q.visible=W<.16,Q.material.opacity=(R?.33:.48)*_e(1-W/.16),W>.036&&(A.soles[F]=!1),!R&&W<.013&&!A.soles[F]&&Ye(A.groundSpeed)>.3&&A.pos.y<.02&&(A.soles[F]=!0,c.position.copy(Q.position),c.position.y=.024,c.rotation.copy(Q.rotation),c.updateMatrix(),h.setMatrixAt(f++%a,c.matrix),h.count=Math.min(f,a),h.instanceMatrix.needsUpdate=!0)}}if(R&&R.g.id<=3&&b?.speed>3&&!b.air&&R.wait===0){let S=b.ground||b.position;for(let C=0;C<b.speed*M*10;C++){let L=u++%450,F=L*3,H=_()>0?1:-1,U=_()*.25+H*(R.g.id===1?.56:.23),P=b.yaw,O=Ie(P),z=Oe(P),W=.24+Math.random()*.36,Q=U;if(R.g.id===3){let ee=A.person.landmarks,re=ee[29+ +(ee[30].y<ee[29].y)];Q=re.x+_()*.12,W=re.z+.09+Math.random()*.12}d[F]=S.x+z*Q+O*W,d[F+1]=S.y+.06,d[F+2]=S.z-O*Q+z*W,g[F]=_()*1.9+O,g[F+1]=.42+Math.random()*1.71,g[F+2]=_()*1.9+z,m[L]=.16+Math.random()*.38}}}x.attributes.position.needsUpdate=!0,x.attributes.life.needsUpdate=!0}}var Ra=-38,ks=4.88,br=42,ms=72.65,Cn=.06,Xi=.165,zv=.72,pf=i=>4.3+3.35*i,gf=i=>Ra+(i-1.5)*ks,Bv=i=>Math.round(i*100),ps=1455711,vr=992849,Im=12791113,Pm=2122164,gs=14677503,Lm=16766105;function kv(i){let e=new At,t=new At,n=new At,s=new pt;s.name="Four-sheet curling rink",i.add(s);let r=(o,a)=>{e.box(vr,ne(o,.53,a),.19,1.06,.19),e.box(Pm,ne(o,.76,a),.21,.26,.21),e.box(gs,ne(o,1.05,a),.235,.05,.235),t.box(Lm,ne(o,.9,a),.212,.112,.212)};for(let o of[-1,1]){let a=Ra+o*9.87;for(let c=0;c<(o===1?9:10);c++){let l=38.1+c*3.95;e.box(ps,ne(a,.28,l+1.975),.15,.56,3.94),e.box(gs,ne(a,.556,l+1.975),.16,.032,3.94),e.box(vr,ne(a,.727,l+1.975),.068,.065,3.94),t.box(9565695,ne(a,.433,l+1.975),.166,.052,3.74),r(a,l),c===(o===1?8:9)&&r(a,l+3.95)}}e.box(vr,ne(Ra,.385,38.13),19.73,.77,.21),e.box(gs,ne(Ra,.794,38.13),19.76,.061,.228),t.box(7532031,ne(Ra,.713,38.13),19.74,.061,.219);for(let o=0;o<4;o++){let a=gf(o),c=Dn[o];e.box(o%2?13099764:14085622,ne(a,.016,58),ks,.088,40);for(let f of[br,74]){let u=(g,m)=>ne(a+Oe(g*Et/80)*m,Cn+.006,f-Ie(g*Et/80)*m),d=[0,.152,.61,1.22,1.83];for(let g=0;g<4;g++)for(let m=0;m<80;m++){let x=d[g],p=d[g+1];n.face([gs,Im,gs,Pm][g],u(m,x),u(m,p),u(m+1,p),u(m+1,x))}n.box(ps,ne(a,Cn+.009,f),ks-.043,.0015,.024),n.box(ps,ne(a,Cn+.009,f+(f===br?-1:1)*1.83),ks-.043,.0015,.027);for(let g of[-1,1])n.box(ps,ne(a+g*1.22,Cn+.011,f),.033,.002,.34),n.box(10863578,ne(a+g*2.052,Cn+.008,f),.049,.003,1.719)}n.box(7179434,ne(a,Cn+.009,58),.02,.002,37.86);for(let f of[48.4,67.6])n.box(Im,ne(a,Cn+.012,f),ks-.043,.002,.101);for(let f of[-1,1])e.box(vr,ne(a+f*.213,.114,75.39),.187,.101,.301),e.box(ps,ne(a+f*.213,.17,75.51),.184,.094,.076);o<3&&(e.box(ps,ne(a+.5*ks,.078,57),.055,.073,37.31),t.box(10155007,ne(a+.5*ks,.115,57),.036,.004,37.31));let l=38.19;e.box(vr,ne(a,1.19,l),2.67,.89,.151),e.box(ps,ne(a,1.19,l+.084),2.49,.787,.053),e.box(gs,ne(a,1.67,l),2.72,.074,.18);for(let f of[-1,1]){e.box(ps,ne(a+f*1.17,.81,l),.092,1.73,.155),t.box(c,ne(a+f*.721,1.2,l+.12),.604,.045,.028),t.gem(c,ne(a+f*1.167,1.81,l),.061,.139,.061);for(let u=0;u<4;u++){let d=g=>ne(a+f*(1.814+g*Ie(u*Ve/4)),.473+g*Oe(u*Ve/4),38.25);t.rod(gs,d(-.176),d(.176),.014,.014,4)}}let h=[[0,.268,1],[.145,.134,0],[.145,-.134,0],[0,-.268,1],[-.145,-.134,0],[-.145,.134,0],[0,0,1]];for(let f of[[1,2],[0,1,6,4,3],[0,1,6,2,3],[5,6,1,2]][o]){let[u,d,g]=h[f];t.box(c,ne(a+u-(o===0?.145:0),1.209+d,l+.124),g?.34:.057,g?.057:.269,.024)}for(let f=0;f<6;f++){let u=f*Ve/3,d=(g,m=0)=>ne(a+Oe(u)*g-Ie(u)*m,.065,58+Ie(u)*g+Oe(u)*m);n.rod(10405081,d(0),d(1.04),.02,.02,4);for(let g of[-1,1])n.rod(10405081,d(.51),d(.8,.277*g),.022,.022,4)}}e.build(s,new Wt({vertexColors:!0,roughness:.31,metalness:.095}),"Ice and perimeter boards");for(let[o,a]of[[t,"Lane displays"],[n,"House bands and hog lines"]])o.build(s,new yt({vertexColors:!0,toneMapped:!1}),a)}function Dm(i){let e=new At;return e.lathe([vr,4939888,9281712,5467002,9808573],[[.008,.123],[.022,.148],[.051,Xi],[.096,Xi],[.133,.146],[.144,.11]],24,!0),e.lathe(i,[[.144,.116],[.155,.12],[.164,.086],[.17,.071]],20,!0),e.rod(i,ne(0,.161,.069),ne(0,.215,.059),.026,.025,8),e.rod(i,ne(0,.216,.064),ne(0,.216,-.125),.024,.019,8,!0),e.rod(14540253,ne(0,.164),ne(0,.176),.021,.021,8,!0),e.lathe(6454424,[[.006,.175],[.007,.175]],24,!0),e}function Vv(i,e,t){let n=new At;n.gem(e,ne(),.048,.008,.133);let s=n.build(i,t,"Projected trajectory",42);s.boundingSphere=new Bt(ne(0,0,58),22);let r=new At;for(let a=0;a<28;a++){let c=(l,h)=>ne(h*Oe(l*Et/28),0,-h*Ie(l*Et/28));r.face(e,c(a,.278),c(a,.357),c(a+1,.357),c(a+1,.278))}for(let a of[-1,1])r.box(e,ne(a*.455,0,0),.193,.008,.056);let o=r.build(i,t,"Predicted resting point");return{line:s,end:o}}function Nm(i,e,t){let{vx:n,vz:s}=i,r=rt(n,s);if(r<.025){i.vx=i.vz=0;return}let o=Math.max(0,1-zv*(t?.74:1)*e/r),a=i.spin*.021*(1-.098*r)*(t?.37:1);i.vx=(n-a*e*s/r)*o,i.vz=(s+a*e*n/r)*o,i.x+=(n+i.vx)*.5*e,i.z+=(s+i.vz)*.5*e}function Hv(i,e){let t=e.x-i.x,n=e.z-i.z,s=rt(t,n);if(s>=2*Xi||s<1e-8)return!1;let r=t/s,o=n/s,a=(2*Xi-s)*.5;i.x-=r*a,i.z-=o*a,e.x+=r*a,e.z+=o*a;let c=(i.vx-e.vx)*r+(i.vz-e.vz)*o;if(c<=0)return!1;let l=.95*c;return i.vx-=r*l,i.vz-=o*l,e.vx+=r*l,e.vz+=o*l,i.spin*=.34,e.spin*=.27,!0}var mf=i=>Math.abs(i.x)>ks*.5-Xi-.028||i.z<38.27+Xi||i.z>77.91,Gv=i=>!i.out&&rt(i.x,i.z-br)<=1.83+Xi;function df(i){if(!Gv(i))return 0;let e=rt(i.x,i.z-br);return e<=.152+Xi?100:e<=.61+Xi?75:e<=1.22+Xi?50:25}function Wv(i,e,t,n){let s=new qe,r=pf(e),o={x:0,z:ms,vx:Ie(t)*r,vz:-Oe(t)*r,spin:n},a=.31,c=0;for(let l=0;l<340&&(Nm(o,.04,!1),!(mf(o)||!o.vx&&!o.vz));l++)ms-o.z>=a&&c<42&&(i.line.setMatrixAt(c++,s.makeRotationY(-t).setPosition(o.x,Cn+.043,o.z)),a+=.83);i.line.count=c,i.line.instanceMatrix.needsUpdate=!0,i.end.position.set(o.x,Cn+.045,o.z),i.end.visible=!mf(o)}function Um(i,e,t,n){let s=new At,r=new At,o=Wi(12+n,2521773),a=new pt;o.root.name="Sweep partner",a.add(o.root),i.add(a),s.box(vr,ne(0,.058),.365,.074,.109),s.box(5819614,ne(0,.019),.345,.03,.092),s.rod(ps,ne(0,.025),ne(0,1.124,.668),.019,.016,7),s.rod(Lm,ne(0,.914,.54),ne(0,1.124,.668),.027,.025,7,!0),s.gem(gs,ne(0,.104),.054),r.gem(gs,ne(),.013,.021,.011);let c=s.build(a,e,"Sweeping brush"),l=r.build(i,t,"Shaved ice",24);a.visible=l.visible=!1,l.boundingSphere=new Bt(ne(0,0,58),22);let h=new qe,f=1,u=0;function d(m,x,p,_,v,y){x===0&&(f=v>0?-1:1,u=0),u+=(Number(m)-u)*(1-Math.exp(-y*11)),a.visible=!0,l.visible=m;let M=u*Ie(x*22);if(a.rotation.y=f*Ve/2,a.position.set(p+f*(1.42-u*.42),Cn,_-.535+.2*f),o.update("sweep",x,0,M),c.position.set(.2,0,-1+.2*M),!!m){for(let T=0;T<24;T++){let A=(T*.33+x*3.1)%1,R=T%2?-1:1;h.makeTranslation(p+Ie(x*22-T*.7)*.238+R*A*.167,Cn+.022+.22*Ie(A*Ve),_-.52+.26*A),l.setMatrixAt(T,h)}l.instanceMatrix.needsUpdate=!0}}function g(){a.remove(o.root),o.dispose()}return{update:d,destroy:g}}function Fm(i){return kv(i),function(t,n){let s=gf(t),r=new pt;r.name="Curling session "+(t+1),r.position.x=s,i.add(r);let o=new Wt({vertexColors:!0,roughness:.325,metalness:.171}),a=new yt({vertexColors:!0,toneMapped:!1}),c=Vv(r,1205460,a),l=Um(r,o,a,t),h=Dm(n).build(r,o,"Curling stone"),f=[],u,d,g=0,m=1,x=0,p=0,_=0,v=!1,y="";function M(){d="aim",p=x=_=0,v=!1;let R=f.length?h.clone():h;f.length&&r.add(R),R.position.set(0,Cn,ms),u={mesh:R,x:0,z:ms,vx:0,vz:0,spin:m,out:!1},f.push(u)}M();function T(R,b={}){let S=!1;if(R>0)if(p+=R,d==="aim"||d==="charge")g=_e(g+(b.x||0)*R*.108,-.137,.137),Math.abs(b.y||0)>.45&&(m=b.y>0?1:-1),d==="aim"&&(b.press||b.held)&&(d="charge",x=0),d==="charge"&&(b.held&&!b.release&&(x+=R),_=1-Math.abs(x*.76%2-1),(b.release||!b.held)&&(d="draw",p=0,u.vx=pf(_)*Ie(g),u.vz=-pf(_)*Oe(g),u.spin=m));else if(d==="draw"){S=!!b.held&&!u.out&&rt(u.vx,u.vz)>.07;let ee=Math.max(1,Math.ceil(R*100)),re=R/ee;for(let k=0;k<ee;k++){for(let q of f)q.out||(Nm(q,re,q===u&&S),mf(q)?(q.out=!0,q.mesh.visible=!1,q.vx=q.vz=0):q.mesh.rotation.y-=q.spin*re*rt(q.vx,q.vz)*.34);for(let q=0;q<f.length;q++)for(let j=q+1;j<f.length;j++)f[q].out||f[j].out||Hv(f[q],f[j])&&(v=!0)}for(let k of f)k.mesh.position.set(k.x,Cn,k.z);f.every(k=>k.out||rt(k.vx,k.vz)<.025)&&(d="settled",p=0)}else d==="settled"&&p>1.98&&(f.length===3?d="done":M());let C=d==="aim"||d==="charge",L=d==="draw",F=f.reduce((ee,re)=>ee+df(re),0),H=rt(u.x,u.z-br);if(c.line.visible=C,C){let ee=d==="aim"?.7:_,re=[ee,g,m,f.length].join(",");re!==y&&(Wv(c,ee,g,m),y=re),u.mesh.rotation.y=-g}else c.end.visible=!1;l.update(S,C?0:p,u.x,u.z,g,R);let U="\u7B2C "+f.length+" / 3 \u58F6  \xB7  "+F+" \u5206  \xB7  "+(C?(m===1?"\u53F3\u65CB ":"\u5DE6\u65CB ")+Bv(_)+"%":u.out?"\u51FA\u754C":H.toFixed(1)+" m"),P=d==="aim"?"\u5DE6\u53F3\u7784\u51C6 \xB7 \u524D\u540E\u6362\u65CB\u5411 \xB7 \u6309\u4F4F\u52A8\u4F5C\u952E\u84C4\u529B":d==="charge"?"\u53C2\u8003\u529B\u5EA6 70% \xB7 \u677E\u5F00\u53D1\u58F6":L?S?"\u626B\u51B0\u4E2D \xB7 \u677E\u5F00\u6062\u590D\u963B\u529B":v?"\u78B0\u649E\uFF01":u.out?"\u51B0\u58F6\u51FA\u754C":"\u6309\u4F4F\u52A8\u4F5C\u952E\u626B\u51B0\uFF0C\u5EF6\u957F\u6ED1\u8DDD":u.out?"\u672C\u58F6\u51FA\u754C":df(u)===100?"\u6B63\u4E2D\u5706\u5FC3\uFF0C100 \u5206\uFF01":"\u672C\u58F6 "+df(u)+" \u5206",O,z;if(C)O=ne(s+.386,2.19,ms+3.08),z=ne(s+Math.tan(g)*7,.137,ms-6.41);else{let ee=L?_e((p-.05)*2.3):1,re=_e((50-u.z)/7),k=Math.max(u.z,br-.35),q=s+u.x*(1-.82*re);O=ne(Yt(s+.386,q+.66*(1-re),ee),Yt(2.19,1.31+3.62*re,ee),k+Yt(3.08,2.24,ee)),z=ne(Yt(s+Math.tan(g)*7,q,ee),.137,k-Yt(6.41,1.45-.995*re,ee))}let W=C?0:L?_e(p*1.92):1;return{position:ne(s-.236,Cn,ms+.592-.46*W),mode:C||L&&p<1.12?"curl":"idle",yaw:-g,stones:f,swept:S,brushTime:C?0:p,angle:g,camera:O,target:z,stat:U,hint:P,power:C?_:void 0,score:F,progress:(f.length-1+(C?0:L?_e((ms-u.z)/(ms-br)):1))/3,done:d==="done"}}function A(){i.remove(r),l.destroy();let R=new Set;r.traverse(b=>{b.geometry&&R.add(b.geometry),b.isInstancedMesh&&b.dispose()}),R.forEach(b=>b.dispose()),o.dispose(),a.dispose()}return{update:T,destroy:A}}}function Om(i,e){let t=new pt;t.position.x=gf(e),i.add(t);let n=new Wt({vertexColors:!0,roughness:.325,metalness:.171}),s=new yt({vertexColors:!0,toneMapped:!1}),r=Dm(Dn[e]).build(t,n,"Remote curling stone"),o=[r,r.clone(),r.clone()];t.add(o[1],o[2]);let a=Um(t,n,s,e);return{root:t,update(c,l,h,f,u,d){for(let x=0;x<3;x++){let p=d[x*3],_=d[x*3+1],v=o[x];v.visible=x<u&&_>0,v.position.set(p,Cn,Math.abs(_)),v.rotation.y=d[x*3+2]}let{x:g,z:m}=o[u-1].position;a.update(l,h,g,m,f,c)}}}function zm(i){if(!i)return 1;let e=_e(i.age/i.duration);return i.fall?_e((e-.72)/.28):1-(1-e)*.62*i.strength}function Xv(i){let{box:e,ball:t,cyl:n,beam:s,flush:r}=Zn(i),o=l=>ne(43+23*Oe(l),0,31+15*Ie(l)),a=(l,h=0)=>ne(43+(18+h)*Oe(Ve+l*Ve/6),0,31+(10+h)*Ie(Ve+l*Ve/6));for(let l=0;l<72;l++){let h=Et*l/72,f=Et*(l+1)/72,u=o(h);if(!(l>33&&l<38)){n(2704239,u.x,.5,u.z,.066,1.07);for(let d of[.18,.47,.91])s(d===.91?9829119:4220314,u.clone().add(ne(0,d,0)),o(f).add(ne(0,d,0)),d===.18?.139:.053,d===.91?1:0);l%3===0&&t(16766091,u.x,1.1,u.z,.129,.129,.129,1)}}for(let l=0;l<12;l++){let h=a(l),f=a(l+.03).sub(a(l-.03)).normalize();for(let u of[-1,1]){let d=a(l,u*3.2);n(16346440,d.x,.23,d.z,.2,.46,.06),n(16777215,d.x,.25,d.z,.14,.078,.11);let g=h.clone().add(ne(0,.045,0)),m=g.clone().addScaledVector(f,1.3);g.add(ne(f.z*.64*u,0,-f.x*.64*u)),s(15924223,g,m,.049,1)}}r();let c=new rr(2.62,.079,6,48);return l=>{let h=0,f=0,u=0,d=0,g=1,m=0,x=0,p=0,_=a(0,(l-1.5)*1.22),v=new mt(c,new yt({color:16765252,toneMapped:!1}));v.layers.set(1+l),i.add(v);function y(M,T,A,R){if(R){let H=R.closing*.51;u+=H*R.nx,d+=H*R.nz,h=Qe(h,rt(u,d))}let b=rt(M,T);if(b<1e-5)return;_.x+=M,_.z+=T;let S=M/b,C=T/b,L=Le(0,-u*S-d*C),F=Qe(.72*L,.84*b/Le(.001,A));u+=F*S,d+=F*C,h*=wt(-A*1.47*L/Le(h,.1))}return{destroy(){i.remove(v),v.material.dispose()},contact:y,update(M,T,A,R){m+=M,x-=M;let b,S=zm(R),C=R?.fall&&S<1;T.press&&x<=0&&!C&&(h+=2.55,x=.64),h=_e(h+(T.y>0?4.1:T.y<0?-8:0)*S*M-(.28+.11*h)*M,0,12.6);let L=a(g),F=_.x,H=_.z,U=0;if(!T.x&&T.y>0){let q=qn(Kt(F-L.x,H-L.z),f);U=_e((Ye(q)-.61)/.93);let j=(1.45+2.1*U)*M*S;f+=_e(q,-j,j),h-=Le(0,h-4.2)*(1-wt(-M*3.8*U))}if(f-=T.x*M*(h<2?2.4:1.85)*S,C){let q=wt(-M*3.1*(1-S));u*=q,d*=q,h*=q,f-=R.side*M*(1-S)*R.strength*.58,rt(u,d)<.32&&(u=d=0)}let P=1-wt(-M*(T.y<0?8:4.2+3.8*U)*S);u=Yt(u,-Ie(f)*h,P),d=Yt(d,-Oe(f)*h,P),_.x+=u*M,_.z+=d*M;let O=(_.x-43)/22.1,z=(_.z-31)/14,W=rt(O,z);if(W>1){_.x=43+22.1*O/W,_.z=31+14*z/W;let q=O/22.1,j=z/14,G=Le(0,(u*q+d*j)/(q*q+j*j));R?.fall||(b=yr(f,-q,-j,G*rt(q,j),"rail")),u-=1.12*G*q,d-=1.12*G*j,h=Qe(rt(u,d)+.36,h*wt(-M*4))}let Q=_.x-F,ee=_.z-H,re=_e(((L.x-F)*Q+(L.z-H)*ee)/Le(1e-9,Q*Q+ee*ee));rt(F+re*Q-L.x,H+re*ee-L.z)<3.65&&(g++,L=a(g),p=.4),p-=M,v.position.copy(L),v.rotation.y=Kt(a(g+1).x-a(g-1).x,a(g+1).z-a(g-1).z),v.material.color.set(p>0?8716176:16765252);let k=qn(Kt(_.x-L.x,_.z-L.z),f);return{position:_.clone(),yaw:f,speed:h,vx:u,vz:d,impact:b,mode:"skate",camera:_.clone().add(ne(5.4*Ie(f),3.26,5.4*Oe(f))),target:_.clone().add(ne(-3*Ie(f),.84,-3*Oe(f))),stat:"\u7B2C "+Qe(2,1+Math.floor((g-1)/12))+" \u5708   \xB7   "+(g-1)+"/24   \xB7   "+m.toFixed(1)+" s",hint:Ye(k)>1.1?k>0?"\u5411\u5DE6\u8F6C\uFF0C\u5BFB\u627E\u91D1\u73AF":"\u5411\u53F3\u8F6C\uFF0C\u5BFB\u627E\u91D1\u73AF":"\u6309\u4F4F\u524D\u8FDB\u6CBF\u7EBF\u6ED1\u884C \xB7 \u5DE6\u53F3\u8F6C\u5411 \xB7 \u52A8\u4F5C\u952E\u8E6C\u51B0",progress:(g-1)/24,score:m,done:g>24}}}}}var Bm=new WeakMap;function km(i,e,t,n){let s=Bm.get(i)?.[e];if(s)for(let r=0;r<3;r++)s[r].userData.until=t+_e(n[r],0,1.6)}function qv(i){let{box:e,ball:t,cyl:n,beam:s,flush:r}=Zn(i),o=[];Bm.set(i,o),e(1914980,5,2.15,104,28,4.3,.78);for(let h=0;h<28;h++)e(h%2?16271180:16774626,h-8.5,4.24,104,1,.6,1.04);for(let h=0;h<4;h++){let f=5+(1.5-h)*6.5;e(6720196,f,.38,83.1,6.34,.74,.34),e(16767894,f,.79,83.1,6.34,.12,.47,1);for(let d of[-1,1])s(7125759,ne(f+d*3.21,.059,83.3),ne(f+d*3.21,.059,103.7),.047,1);let u=[];for(let d=0;d<3;d++){let g=new pt,m=Zn(g);m.cyl(2704494,0,-.8-d*.25,0,.089,1.42+d*.58),m.ball(15333631,0,0,0,.75,.75,.63),m.ball(16055807,0,.82,0,.5);for(let x of[-1,1])m.ball(1516093,x*.16,.91,-.48,.055);m.cyl(16742203,0,.782,-.56,.082,.31,0,8,0,[-Ve/2,0,0]),m.cyl(16462929,0,.49,0,.454,.16),m.cyl(1716052,0,1.22,0,.58,.1),m.cyl(1716052,0,1.45,0,.38,.4);for(let x=0;x<3;x++)m.cyl([15083079,16777215,15083079][x],0,0,-.61-.022*x,.46-.145*x,.05,.46-.145*x,28,1,[Ve/2,0,0]);m.flush(),i.add(g),u.push(g)}o.push(u)}r();function a(h){o.forEach((f,u)=>f.forEach((d,g)=>{d.position.set(5+(1.5-u)*6.5+Ie(h*(.94+g*.25)+g*2.1+u*.46)*2.33,.9+g*.55,91+g*5.2);let m=Le(0,(d.userData.until||0)-h);d.rotation.x=m>0?_e(m*4)*1.45:0,d.scale.y=1-.76*_e(m*4)}))}let c=new _i(.149,9,7);function l(h,f){let u=ne(5+(1.5-h)*6.5,0,81.9),d=new pt,g=o[h],m=new mt(c,new yt({color:15990783})),x=[];i.add(d),d.add(m),m.visible=!1;let p=new yt({color:16765265,toneMapped:!1});for(let C=0;C<36;C++){let L=new mt(c,p);L.scale.setScalar(.44),L.layers.set(h+1),d.add(L),x.push(L)}let _=0,v=0,y=0,M=null,T=0,A=0,R=0,b=0;function S(C,L,F){let H=6.1+F*9.1,U=H*C*.861;return ne(u.x-Ie(L)*U,1.48+C*(H*.508-4.905*C),u.z+Oe(L)*U)}return{destroy(){i.remove(d),p.dispose(),m.material.dispose()},update(C,L,F){if(_=_e(_+L.x*C*.97,-.36,.36),v+=C,A-=C,R-=C,L.held&&!M&&(b+=C),y=1-Ye(1-b*1.06%2),L.release&&!M&&b>0&&(M={a:_,p:y,t:0},b=0,A=.55),M){M.t+=C,m.position.copy(S(M.t,M.a,M.p));for(let H=0;H<3;H++){let U=g[H];if((U.userData.until||0)>F)continue;let P=U.position.clone().add(ne(0,.79,0));if(m.position.distanceTo(U.position)<.92||m.position.distanceTo(P)<.63){U.userData.until=F+1.6,M=null,T+=10+5*H,R=.6;break}}(m.position.y<0||m.position.z>104)&&(M=null)}return m.visible=!!M,x.forEach((H,U)=>{H.position.copy(S((U+1)*.057,_,L.held?y:.32)),H.visible=!M&&H.position.y>.1&&H.position.z<104}),{position:u,yaw:Ve-_,mode:A>0?"throw":L.held?"aim":"idle",projectile:M?m.position:null,hitTimes:g.map(H=>Le(0,(H.userData.until||0)-F)),camera:u.clone().add(ne(-1.08,2.58,-3.1)),target:u.clone().add(ne(-.6,1.94,10)),power:L.held&&!M?y:null,progress:v/45,stat:T+" \u5206   \xB7   "+Math.ceil(Le(0,45-v))+" s"+(R>0?"   \u547D\u4E2D\uFF01":""),score:T,done:v>=45}}}}return{start:l,animate:a}}function Yv(i,e){let{length:t,at:n,heading:s,grade:r,ice:o,tube:a,ski:c,gates:l,half:h}=i,f=0,u=0,d=o?1.9:3,g=o?(e-1.5)*1.6:(e-1.5)*(a?1.91:1.77),m=0,x=0,p=0,_=0,v=0,y="",M=0,T=0,A=g,R=0;function b(S,C,L,F){if(o||(F&&c&&(m+=F.nx*Qe(3.2,F.closing*.47),d=Le(0,d+F.nz*Qe(4,F.closing*.4))),Ye(S)<1e-5))return;g+=S;let H=Le(0,-Math.sign(S)*m);m+=Math.sign(S)*Qe(1.12*H,Ye(S)/Le(L,.001)),m+=Math.sign(S)*Qe(.32,Ye(S)*1.9)}return{contact:b,update(S,C,L,F){u+=S,M-=S;let H=r(f),U,P=c?zm(F):1,O=c&&F?.fall&&P<1,z=Le(0,-C.y),W=Le(0,C.y);if(d+=S*P*(9.81*H-.085-(.00121-62e-5*W+(a?.001:0))*d*d-z*5),O&&!x&&(d=d*wt(-S*2.8*(1-P))-S*2.25*(1-P)),d=_e(d,3*P,c?28:24),o){g=Yt(g,A-C.x*.23,1-wt(-S*5.8));let I=s(f+2)-s(f-2);d*=wt(-S*(Le(0,Ye(I*15+C.x)-.6)*.09))}else{c&&C.press&&x<=0&&!O&&(p=4.5),p-=S*9.81,x=Le(0,x+p*S),x===0&&(p=0);let I=d**2*(s(f+1)-s(f-1))*.5;x||(m+=S*(-C.x*(a?10.5:26)*P-m*(a?1.67:3.23)-I*(a?.31:.05)*P)),g+=m*S;let de=h-(a?1.08:.975);if(Ye(g)>de){let w=Ye(m);c&&!F?.fall&&(U=yr(Ve+s(f),-Math.sign(g),0,w,"rail")),g=Math.sign(g)*de,m*=-.42,d*=1-Qe(c?.24:.13,w*.038)}if(a&&(T+=S*m*.92),_<l.length&&f>=l[_].s){let w=l[_++],B=Ye(g-w.mid)<w.rad;v+=+B,M=.76,y=B?"\u7A7F\u95E8\u6210\u529F":"\u6F0F\u95E8 +2 s"}}f=Qe(t,f+d*S);let Q=n(f,g),ee=Q.clone(),re=s(f),k=Ve+re+(a?T:0),q=-Math.asin(H),j=0,G=Math.sqrt(1-H*H)*d,Z=Ie(re)*G+m,ae=Oe(re)*G;if(c){let I=O?_e(F.age/.32)*(1-P):0,w=_e(qn(Kt(Z,Le(3,ae)),re),-.8,.8)*(1-.76*I)-(F?.side||0)*I*.57;R+=_e((w-R)*(1-wt(-S*15)),-S*3.3,S*3.3),k+=R;let B=n(f+.54),X=n(f-.54),fe=(B.y-X.y)/(B.z-X.z);q=Math.atan(-fe*Oe(k)),j=Math.atan(-fe*Ie(k)*Oe(q))}let me=o?.281:a?.31:.096;ee.y+=me+x;let he=n(f-4.65,g);he.y+=(o?1.94:a?2.46:2.84)+x*.36;let Ae=n(f+7.4,g*.83);Ae.y+=.72+x*.21;let te=u+2*(_-v);return{position:ee,ground:Q,mode:c?"ski":"tube",speed:d,camera:he,target:Ae,yaw:k,tilt:q,roll:j,air:x,vx:Z,vz:ae,impact:U,stat:Math.round(d*3.6)+" km/h  \xB7  "+Math.floor(f)+" / "+t+" m  \xB7  "+(o?u.toFixed(1)+" s":v+"/"+l.length+" \u95E8"),hint:M>0?y:void 0,progress:f/t,done:f>=t,score:te}}}}function Vm(i,e){let t=Xv(i),n=Fm(i),s=qv(i);function r(o,a,c){let l=Dn[a];if(o<3)return Yv(e.tracks[o],a);if(o===3)return t(a);if(o===6)return n(a,l);if(o===7)return s.start(a,l);let h=o===4?e.wheel:e.carousel,f=o===4?50:30,u=0;return{update(d,g,m){let x=_e(m-c,0,f),p=h.ride(a,Math.min(m-c,f),c);for(let v of["camera","target","position"])h.root.localToWorld(p[v]);u=_e(u-g.x*d*1.48,-1.18,1.18);let _=p.target.clone().sub(p.camera).applyAxisAngle(ne(0,1,0),u);return p.target.copy(p.camera).add(_),{...p,mode:o===4?"sit":g.held?"rideWave":"ride",yaw:p.yaw+h.root.rotation.y,boardingTime:c,elapsed:x,stat:"\u79BB\u5730 "+p.position.y.toFixed(1)+" m   \xB7   "+Math.ceil(f-x)+" s",progress:x/f,score:1,done:x>=f}}}}return{start:r,animate:s.animate,contacts:Mm(e.tracks)}}function Hm(i,e){i.fog=new Go(7115212,.0046),i.add(new ia(13164799,9016041,1.68));let t=new Ls(16773083,2.05);t.position.set(-50,85,36),i.add(t);let n=new Ls(6721279,1.5);n.position.set(30,23,-41),i.add(n);let s={value:0},r=new mt(new _i(720,40,24),new Qt({side:pn,depthWrite:!1,uniforms:{t:s},vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,fragmentShader:`varying vec3 dir; uniform float t;
 float hash(vec2 p){return fract(sin(dot(mod(p,256.),vec2(127.1,311.7)))*43758.545);}
 void main(){
 vec3 d=normalize(dir);float y=max(0.,d.y);
 vec3 c=mix(vec3(.118,.225,.46),vec3(.006,.026,.128),smoothstep(-.02,.32,y));
 c=mix(c,vec3(.002,.005,.046),smoothstep(.28,.74,y));
 vec2 uv=d.xz/(abs(d.y)+.57);
 for(int i=1;i<4;i++){
 float f=float(i);vec2 a=uv*(75.+f*49.);float h=hash(floor(a));
 float s=1.-smoothstep(.01,.17,length(fract(a)-.5));
 c+=vec3(.71,.87,1.)*s*step(.975,h)*(.42+.32*sin(t*1.5+h*780.))*smoothstep(.05,.27,y);
 }
 float a=atan(d.x,-d.z);
 for(int i=0;i<2;i++){
 float b=float(i);float v=a+b*1.21+t*.021;
 float q=.28+.13*sin(3.*v)+.034*sin(9.*v)+.019*cos(16.*v)+.09*b;
 float dy=y-q;
 float streak=.62+.16*sin(v*80.)+.08*sin(v*179.)+.07*cos(v*267.);
 float glow=smoothstep(-.025,.03,dy)*exp(-max(0.,dy)*10.)+exp(-abs(dy)*10.)*.32;
 c+=mix(vec3(.006,.51,.38),vec3(.21,.059,.52),smoothstep(-.23,.7,sin(4.*v)))*glow*streak*(.48+.39*cos(5.*v));
 }
 float m=distance(d,normalize(vec3(-.52,.46,-1.)));
 c+=vec3(1.,.9,.65)*(.32*exp(-m*14.)+2.*(1.-smoothstep(.034,.035,m)));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));r.renderOrder=-100,r.frustumCulled=!1,i.add(r);let o=ii(512,512,(R,b,S)=>{let C=R.createImageData(b,S);for(let L=0;L<b*S;L++){let F=169+86*Ke();C.data.set([F,F,F,255],L*4)}R.putImageData(C,0,0);for(let L=0;L<360;L++)R.strokeStyle="rgba(244,248,255,.24)",R.beginPath(),R.arc(b*Ke(),S*Ke(),80+Ke()*370,Ke()*Et,Ke()*Et*.6),R.stroke()});o.wrapS=o.wrapT=Li;let a,c=ii(2048,2048,(R,b,S)=>{R.fillStyle="#7895c3",R.fillRect(0,0,b,S),a=R,R.translate(900,920),R.scale(7,7)});function l(R,b,S,C,L=1){a.save(),a.translate(R,b),a.scale(1,L);let F=a.createRadialGradient(0,0,0,0,0,S);F.addColorStop(0,C),F.addColorStop(1,C.slice(0,7)+"00"),a.fillStyle=F,a.fillRect(-S,-S,2*S,2*S),a.restore()}function h(R,b,S,C,L){a.beginPath(),a.moveTo(R,b),a.lineTo(S,C),a.lineCap="round",a.strokeStyle="#a2bfdf",a.lineWidth=L,a.stroke(),a.strokeStyle="#89a9cd",a.lineWidth=L-.46,a.stroke(),a.strokeStyle="#aac8e8",a.lineWidth=L-.57,a.stroke()}let f=new ei(720,432,{type:Ns}),u=new Gt,d=new Qt({uniforms:{mirror:{value:f.texture},lightmap:{value:c},noiseMap:{value:o},enabled:{value:1},ref:{value:new qe}},vertexShader:`uniform mat4 ref;varying vec4 pr;varying vec3 v;
 void main(){vec4 w=modelMatrix*vec4(position,1.);v=w.xyz;pr=ref*w;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec4 pr;varying vec3 v;uniform sampler2D mirror,noiseMap,lightmap;uniform float enabled;
 void main(){
 vec2 uv=v.xz*.087;
 float grit=texture2D(noiseMap,uv).r;
 float grain=texture2D(noiseMap,uv*.17).r;
 float large=texture2D(noiseMap,uv*.031).r;
 float dist=distance(cameraPosition,v);
 vec3 base=texture2D(lightmap,(vec2(900.,1128.)+v.xz*vec2(7.,-7.))/2048.).rgb;
 base*=.48+.3*grit+.22*grain+.19*large;
 float rink=1.-smoothstep(.95,1.,length((v.xz-vec2(43.,31.))/vec2(23.,15.)));
 float plaza=1.-smoothstep(12.,13.,length(v.xz-vec2(0.,-12.)));
 base=mix(base,vec3(.09,.33,.51)*(grit*.42+.68),rink*.76+plaza*.58);
 float fres=pow(1.-clamp(cameraPosition.y/dist,0.,1.),2.);
 vec2 q=pr.xy/pr.w*.5+.5;
 vec2 offset=vec2(grit-.65,grain-.62)*vec2(.018,.079)*(1.-rink*.65);
 vec3 refl=texture2D(mirror,clamp(q+offset,.001,.999)).rgb;
 base=mix(base,min(refl,vec3(2.8)),(.09+.24*fres+.26*rink+.09*plaza)*enabled);
 base+=pow(grit,18.)*.37;
 float fog=1.-exp(-.000021*dist*dist);
 gl_FragColor=vec4(mix(base,vec3(.15,.28,.55),fog),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}),g=new mt(new xi(1500,1500),d);g.rotation.x=-Ve/2,g.position.z=-160,i.add(g);let m=new ut,x=[];for(let R=0;R<2250;R++)x.push(Ke()*42,Ke()*24,Ke()*42);m.setAttribute("position",new $e(x,3));let p=new ti(m,new Qt({uniforms:{t:s},depthWrite:!1,transparent:!0,vertexShader:`uniform float t;varying float a;
 void main(){
 vec3 p=position; p.y-=t*(1.08+.66*fract(p.x));p.x+=t*.5+.38*sin(t+position.z);p.z+=.32*cos(position.y+t);
 p=mod(p-cameraPosition,vec3(42.,24.,42.))-vec3(21.,12.,21.);
 vec4 pos=viewMatrix*vec4(p+cameraPosition,1.);
 gl_Position=projectionMatrix*pos;gl_PointSize=clamp(34./max(.5,-pos.z),1.,5.);
 a=smoothstep(.2,2.5,-pos.z)*(1.-smoothstep(8.,21.,length(p)))*.73;
 }`,fragmentShader:"varying float a;void main(){gl_FragColor=vec4(.89,.96,1.,a*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));}"}));p.frustumCulled=!1,p.renderOrder=20,i.add(p);let _=new ut,v=[],y=[];for(let R=0;R<6;R++)for(let b=0;b<156;b++){let S=Ke()*Et,C=Ke()*2-1,L=9+11*Ke(),F=L*Math.sqrt(1-C*C);v.push(F*Oe(S),C*L,F*Ie(S)),y.push(R,Ke(),Ke())}_.setAttribute("position",new $e(v,3)),_.setAttribute("seed",new $e(y,3));let M={value:0},T=new ti(_,new Qt({uniforms:{t:s,show:M},transparent:!0,blending:yi,depthWrite:!1,vertexShader:`attribute vec3 seed;uniform float t;uniform float show;varying vec4 c;
 void main(){float j=seed.x;float age=mod(t+j*3.23,mix(11.,2.72,show));
 vec3 center=vec3(-67.+j*25.,38.+19.*abs(sin(j*3.65)),-77.-25.*sin(3.1*j));
 center=mix(center,cameraPosition+vec3(50.*sin(j*2.393),23.+11.*cos(j*4.),50.*cos(j*2.393)),show);
 vec3 p=center+position*(1.-exp(-age*1.75))-vec3(0.,age*age*2.,0.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 gl_PointSize=clamp((440.+show*90.)/gl_Position.w,1.,7.)*(1.-smoothstep(.8,2.35,age));
 c=vec4(mix(vec3(1.,.53,.22),vec3(.33,.92,1.),mod(j,2.)),(1.-smoothstep(.35,2.4,age))*(.72+.28*sin(t*15.+seed.y*31.)));
 }`,fragmentShader:"varying vec4 c;void main(){gl_FragColor=c*(1.-smoothstep(.07,.5,length(gl_PointCoord-.5)));}"}));T.frustumCulled=!1,i.add(T);function A(R,b){if(d.uniforms.enabled.value=b?1:0,!b)return;u.copy(R),u.position.y*=-1;let S=R.getWorldDirection(ne());S.y*=-1,u.up.set(0,-1,0),u.lookAt(u.position.clone().add(S)),u.updateMatrixWorld(),d.uniforms.ref.value.multiplyMatrices(u.projectionMatrix,u.matrixWorldInverse),g.visible=!1,p.visible=!1,e.setRenderTarget(f),e.clear(),e.render(i,u),e.setRenderTarget(null),g.visible=!0,p.visible=!0}return{reflect:A,pool:l,road:h,ctx:a,celebrate(R){M.value=+R},update(R){s.value=R}}}var ve=i=>document.getElementById(i);function kl(i,e,t=!1){return t&&i>=4?e+" \u5206":i===4||i===5?"\u4E58\u5750\u5B8C\u6210":i===6||i===7?e+" \u5206":e.toFixed(2)+" \u79D2"}var Gm;function li(i){ve("toast").hidden=!1,ve("toast").textContent=i,clearTimeout(Gm),Gm=setTimeout(()=>ve("toast").hidden=!0,3600)}var xs=i=>(i+117)*2.85,_s=i=>(i+73)*2.18;function Wm(i,e,t,n=null){let s=i.getContext("2d"),r=i.width,o=i.height,a=!!n,c=(f,u,d,g)=>{s.beginPath(),s.arc(xs(f),_s(u),d,0,Et),s.fillStyle=g,s.fill()};s.resetTransform(),s.fillStyle="#0a2343",s.fillRect(0,0,r,o),s.save(),a?(s.translate(r/2,o/2),s.rotate(n.yaw),s.scale(1.13,1.47),s.translate(-xs(n.pos.x),-_s(n.pos.z))):s.scale(r/800,o/400);function l(f,u,d,g,m){s.fillStyle=m,s.beginPath(),s.roundRect(xs(f-d/2),_s(u-g/2),d*2.85,g*2.18,7),s.fill()}function h(f,u,d){s.strokeStyle=u,s.lineWidth=d,s.lineJoin="round",s.lineCap="round",s.beginPath();for(let[g,m]of f)s.lineTo(xs(g),_s(m));s.stroke()}l(20,19,270,172,"#173d5a");for(let f of[[[0,-35],[0,76],[5,77]],[[-68,36],[-38,29],[89,29],[125,53]],[[-37,11],[0,29],[52,-35]],[[-28,76],[0,60]],[[91,18],[86,29]]])h(f,"#3d677c",10);l(0,-48,52,20,"#356489"),l(-85,-20,40,100,"#265577"),l(102,-25,17,77,"#265577"),l(141,-12,23,120,"#265577"),l(-38,58,20,40,"#265577"),l(43,31,46,30,"#265577"),l(5,94,28,24,"#265577"),c(60,-48,28,"#2a5f86"),c(-37,0,22,"#285676"),c(-15,4,10,"#aacce0"),s.textAlign="center",s.textBaseline="middle",s.fillStyle="#d0eeff",s.font="bold 16px Microsoft YaHei",s.fillText("\u51B0\u5BAB",xs(0),_s(-48));for(let f of Lt)f.id===t&&c(f.x,f.z,22,"#fff"),c(f.x,f.z,a?15:17,Yn(f.color)),s.fillStyle="#091b36",s.font="bold 18px Arial",s.fillText(f.id+1,xs(f.x),_s(f.z)+1);for(let[f,[u,d]]of vo.entries())jn.has(f)||(c(u,d,10,"#74422c"),s.font="bold 22px Arial",s.fillStyle="#ffdf68",s.fillText("\u2726",xs(u),_s(d)+1));for(let f of e){let u=f.person.root.position;s.save(),s.translate(xs(u.x),_s(u.z)),s.rotate(-f.yaw),s.beginPath(),s.moveTo(0,-14),s.lineTo(9,9),s.lineTo(0,5),s.lineTo(-9,9),s.closePath(),s.strokeStyle="#fff",s.lineWidth=2,s.stroke(),s.fillStyle=Yn(f.color),s.fill(),s.restore()}s.restore(),a&&(s.font="bold 21px Arial",s.textAlign="center",s.fillStyle="#fff",s.fillText("N",r/2+Ie(n.yaw)*r*.43,o/2-Oe(n.yaw)*o*.43+6))}function Xm(i,e){let t=document.createElement("div");t.className="pane",t.style.setProperty("--accent",Yn(i.color)),t.innerHTML='<div class="hud"></div><canvas class="radar" width="320" height="320" title="\u4E50\u56ED\u5730\u56FE"></canvas><div class="instruction"></div><div class="interaction"></div><div class="bar"></div><div class="count"></div><div class="power"><i></i></div><div class="result" hidden></div>',ve("panes").append(t);let[n,s,r,o,a,c,l,h]=t.children;s.onclick=()=>e(i.net?0:i.i);function f(d,g){d._text!==g&&(d._text=g,d.innerHTML=g,d.hidden=!g)}function u(d,g,m){let[x,p,_,v]=i.pad?["\u5DE6\u6447\u6746","A","B","Y"]:Mh[i.net?0:i.i],y=i.state,M=i.run?.g,T='<span class="player">P'+(i.i+1)+"</span>",A=i.near;f(n,T+(M?M.name:'<span>\u6E38\u56ED\u5370\u7AE0</span><b class="accent">'+i.stamps.size+' / 8</b><b class="gold">\u2726 '+jn.size+"/6</b>")+(m&&i.i===0?" \xB7 \u4F53\u611F":"")),s.hidden=!!M,M||Wm(s,i.net?[...i.peers,i]:g,-1,i);let R=i.focus?"\u30000 \u5206\u5C4F":"";if(f(r,(M?i.done?"":(y.hint||M.hint).replaceAll("\u52A8\u4F5C\u952E",p)+(M.id<=2?"\u3000"+v+" \u89C6\u89D2":"")+"\u3000"+_+" \u9000\u51FA":x+" \u79FB\u52A8\u3000"+p+" \u4E92\u52A8\u3000"+v+" \u89C6\u89D2\u3000C \u8FD1\u666F\u3000M \u5730\u56FE")+R),f(o,M?"":A?"<div><kbd>"+p+"</kbd>\u3000"+A.name+"</div><small>"+A.tag+"\u3000\xB7\u3000\u5F00\u59CB\u4F53\u9A8C</small>":i.talk>d?i.dialogue:i.friend?"<div><kbd>"+p+"</kbd> \u548C\u6E38\u5BA2\u6253\u62DB\u547C</div>":""),f(a,M&&!i.done?(i.reaction?'<b style="color:#ffe3ac">'+Sm(i.reaction)+"</b>":y.stat)+'<i style="width:'+100*_e(y.progress||0)+'%"></i>':""),f(c,M&&i.run.wait>0?String(Math.ceil(i.run.wait)):""),l.hidden=y?.power==null||!!i.done||!M,l.hidden||(l.firstChild.style.width=100*y.power+"%"),i.done){let b=i.records[M.id],S=!!i.run.key,C=g.filter(L=>L!==i&&L.done&&L.run.g===M).map(L=>"P"+(L.i+1)+" "+kl(M.id,L.done.score)).join("\u3000");f(h,"<strong>"+M.name+" \xB7 \u5DF2\u76D6\u7AE0</strong><b>"+kl(M.id,i.done.score,S)+"</b><small>"+(S?"\u672C\u573A\u6210\u7EE9\u89C1\u53F3\u4E0A\u65B9\u6392\u540D":C||(M.id===4||M.id===5?"\u6E38\u56ED\u5370\u7AE0 "+i.stamps.size+" / 8":"\u4E2A\u4EBA\u6700\u4F73 "+kl(M.id,b)))+"</small><div>"+(S?"":"<kbd>"+p+"</kbd> \u518D\u6765\u4E00\u6B21\u3000")+"<kbd>"+_+"</kbd> \u56DE\u4E50\u56ED</div>")}else f(h,"")}return{el:t,draw:u}}function qm(i){let e=ve("dialog"),t=ve("veil"),n=1,s=0,r=0,o="",a=()=>{t.hidden=!0,i.paused=!1,e.innerHTML="",o="",i.clear()};function c(d,g){i.clear(),o=d,i.paused=!0,t.hidden=!1,e.innerHTML="<header><h2>"+d+'</h2><button class="close" id="close">\xD7</button></header>'+g,ve("close").onclick=a}let l="<table><tr><th>\u73A9\u5BB6</th><th>\u524D / \u5DE6 / \u540E / \u53F3</th><th>\u8FDB\u5165 / \u52A8\u4F5C</th><th>\u79BB\u5F00</th><th>\u89C6\u89D2</th></tr>"+Mh.map((d,g)=>'<tr><td style="color:'+Yn(Dn[g])+'">P'+(g+1)+"</td>"+d.map(m=>"<td>"+m+"</td>").join("")+"</tr>").join("")+"</table>";function h(){c("\u6E38\u73A9\u6307\u5357",l+'<p>\u524D\u8FDB\u6216\u540E\u9000\uFF0C\u6309\u5DE6\u53F3\u952E\u8F6C\u8EAB\u3002\u6309\u4F4F\u524D\u8FDB\u4F1A\u81EA\u52A8\u8DD1\u8D77\u6765\u3002\u540C\u65F6\u6309\u5DE6 Shift \u6216\u624B\u67C4 LB \u4FDD\u6301\u6162\u8D70\u3002\u62D6\u52A8\u753B\u9762\u53EF\u4EE5\u73AF\u89C6\uFF0C\u5728\u56ED\u533A\u3001\u51B0\u6ED1\u68AF\u3001\u96EA\u5708\u548C\u6ED1\u96EA\u4E2D\uFF0C\u6309\u89C6\u89D2\u952E\u5207\u6362\u7B2C\u4E00\u3001\u7B2C\u4E09\u4EBA\u79F0\u3002\u8D70\u8FD1\u53D1\u5149\u5706\u73AF\u540E\u6309\u52A8\u4F5C\u952E\u5F00\u59CB\uFF0C\u4E5F\u53EF\u4EE5\u5728\u5730\u56FE\u4E0A\u76F4\u8FBE\u5165\u53E3\u3002\u8D70\u8FD1\u6E38\u5BA2\u6309\u52A8\u4F5C\u952E\u6253\u62DB\u547C\u3002</p><p><b>Z</b> \u5207\u6362\u4EBA\u7269\u7279\u5199\uFF0C<b>C</b> \u5728\u6E38\u56ED\u3001\u6ED1\u51B0\u3001\u6ED1\u96EA\u3001\u6ED1\u68AF\u548C\u96EA\u5708\u4E2D\u8F6E\u6362\u8DDF\u968F\u8FD1\u666F\u3001\u4FA7\u9762\u3001\u6B63\u9762\u548C\u5E38\u89C4\u89C6\u89D2\u3002\u8FD1\u666F\u53EF\u62D6\u52A8\u73AF\u7ED5\uFF0C\u6EDA\u8F6E\u8C03\u8DDD\u79BB\u3002\u5206\u5C4F\u65F6\u6309\u6570\u5B57 1\uFF5E4 \u5355\u72EC\u8DDF\u62CD\u4E00\u4F4D\u73A9\u5BB6\uFF0C\u6309 0 \u6062\u590D\u5206\u5C4F\u3002\u5176\u4ED6\u73A9\u5BB6\u4ECD\u53EF\u64CD\u4F5C\u3002</p><p>\u6CBF\u8DEF\u6536\u96C6\u5730\u56FE\u4E0A\u7684\u516D\u7247\u91D1\u96EA\u82B1\uFF08\u2726\uFF09\uFF0C\u53EF\u4EE5\u548C\u670B\u53CB\u4E00\u8D77\u70B9\u4EAE\u70DF\u82B1\u79C0\u3002\u6BCF\u73A9\u5B8C\u4E00\u4E2A\u9879\u76EE\u6536\u96C6\u4E00\u679A\u5370\u7AE0\u3002\u6ED1\u96EA\u548C\u96EA\u5708\u6BCF\u6F0F\u4E00\u95E8\u52A0 2 \u79D2\u3002\u5168\u5458\u53EF\u4EE5\u540C\u65F6\u8FDB\u5165\u540C\u4E00\u9879\u76EE\u6BD4\u6210\u7EE9\uFF0C\u4E5F\u80FD\u5404\u73A9\u5404\u7684\u3002</p><p><b>M</b> \u5730\u56FE\u3000 <b>Esc</b> \u6682\u505C\u3000 <b>\u7A7A\u683C</b> \u73A9\u5BB6\u4E00\u8DF3\u8DC3\u3000 <b>\u624B\u67C4</b> \u5DE6\u6447\u6746\u79FB\u52A8\uFF0CA \u52A8\u4F5C\uFF0CB \u9000\u51FA\uFF0CY \u89C6\u89D2\u3002\u624B\u67C4\u6309\u63A5\u5165\u987A\u5E8F\u5BF9\u5E94\u73A9\u5BB6\u3002\u591A\u4EBA\u5EFA\u8BAE\u642D\u914D\u624B\u67C4\uFF0C\u907F\u514D\u952E\u76D8\u540C\u65F6\u6309\u952E\u51B2\u7A81\u3002</p><div class="row menu"><button id="ok" class="primary">\u77E5\u9053\u4E86</button></div>'),ve("ok").onclick=a}function f(){if(i.paused){a();return}if(i.players.length){if(i.lan?.online){c("\u8054\u673A\u8BBE\u7F6E",'<p>\u8054\u673A\u65F6\u83DC\u5355\u4E0D\u4F1A\u6682\u505C\u6BD4\u8D5B\u3002\u4F7F\u7528 WASD \u79FB\u52A8\uFF0CE \u4E92\u52A8\uFF0CQ \u9000\u51FA\u9879\u76EE\uFF0C\u5DE6 Shift \u6162\u8D70\uFF0CR \u5207\u6362\u89C6\u89D2\uFF0CC \u5207\u6362\u8FD1\u666F\uFF0CZ \u4EBA\u7269\u7279\u5199\uFF0CM \u6253\u5F00\u5730\u56FE\uFF0CL \u67E5\u770B\u623F\u95F4\u3002</p><div class="row left"><button class="tab" id="quality">'+(i.hq?"\u753B\u8D28 \xB7 \u7CBE\u81F4":"\u753B\u8D28 \xB7 \u6D41\u7545")+'</button><button class="tab" id="netInspect">\u6211\u7684\u623F\u95F4</button><button class="tab" id="reset">\u56DE\u5230\u5E7F\u573A</button></div><div class="row menu"><button id="homeBtn" class="ghost">\u79BB\u5F00\u623F\u95F4</button><button class="primary" id="resume">\u7EE7\u7EED\u6E38\u56ED</button></div>'),ve("resume").onclick=a,ve("netInspect").onclick=i.lan.open,ve("quality").onclick=()=>{i.hq=!i.hq,i.resize(),ve("quality").textContent=i.hq?"\u753B\u8D28 \xB7 \u7CBE\u81F4":"\u753B\u8D28 \xB7 \u6D41\u7545"},ve("reset").onclick=()=>{i.warp(i.players[0]),a()},ve("homeBtn").onclick=()=>{a(),i.home()};return}c("\u6682\u505C\u6E38\u56ED",'<div class="row left"><button class="tab" id="quality">'+(i.hq?"\u753B\u8D28 \xB7 \u7CBE\u81F4":"\u753B\u8D28 \xB7 \u6D41\u7545")+'</button><button class="tab" id="motion">'+(i.live?"\u5173\u95ED\u4F53\u611F":"\u5F00\u542F\u4F53\u611F")+'</button><button class="tab" id="manual">\u64CD\u4F5C\u8BF4\u660E</button><button class="tab" id="reset">\u56DE\u5230\u5E7F\u573A</button></div><p>\u5DE6 Shift \u6162\u8D70\u3000C \u5207\u6362\u8FD1\u666F\u3000Z \u4EBA\u7269\u7279\u5199\u3000\u62D6\u52A8\u65CB\u8F6C \xB7 \u6EDA\u8F6E\u7F29\u653E\u30001\uFF5E4 \u5355\u4EBA\u8DDF\u62CD \xB7 0 \u6062\u590D\u5206\u5C4F</p><p id="motionInfo">'+(location.protocol==="file:"?"\u4F53\u611F\u6A21\u5F0F\u9700\u4F7F\u7528\u76EE\u5F55\u4E2D\u7684\u300C\u4F53\u611F\u542F\u52A8.cmd\u300D\u6253\u5F00\uFF0C\u518D\u5728\u8FD9\u91CC\u5F00\u542F\u3002":"\u53EF\u9009\u4F53\u611F\u4F1A\u8BF7\u6C42\u6444\u50CF\u5934\u6743\u9650\u3002\u73A9\u5BB6\u4E00\u5728\u5E7F\u573A\u9759\u6B62\u65F6\u53EF\u6A21\u4EFF\u4F60\u7684\u52A8\u4F5C\u3002\u8BC6\u522B\u5728\u672C\u673A\u5B8C\u6210\uFF0C\u8FD4\u56DE\u6807\u9898\u9875\u4F1A\u5173\u95ED\u6444\u50CF\u5934\u3002")+"</p>"+l+'<div class="row menu"><button id="homeBtn" class="ghost">\u8FD4\u56DE\u6807\u9898</button><button class="primary" id="resume">\u7EE7\u7EED\u6E38\u56ED</button></div>'),ve("resume").onclick=a,ve("manual").onclick=h,ve("quality").onclick=()=>{i.hq=!i.hq,i.resize(),ve("quality").textContent=i.hq?"\u753B\u8D28 \xB7 \u7CBE\u81F4":"\u753B\u8D28 \xB7 \u6D41\u7545"},ve("motion").disabled=location.protocol==="file:",ve("motion").onclick=async()=>{let d=ve("motion");d.disabled=!0,d.textContent="\u6B63\u5728\u8FDE\u63A5\u2026";try{await i.pose(),d.textContent=i.live?"\u5173\u95ED\u4F53\u611F":"\u5F00\u542F\u4F53\u611F",i.live&&li("\u4F53\u611F\u5DF2\u5F00\u542F\uFF0C\u7AD9\u5B9A\u540E\u9762\u5411\u6444\u50CF\u5934\u6325\u6325\u624B")}catch{d.textContent="\u5F00\u542F\u4F53\u611F",li("\u4F53\u611F\u672A\u5F00\u542F\uFF0C\u8BF7\u68C0\u67E5\u6444\u50CF\u5934\u6743\u9650\u548C\u8BBE\u5907")}d.disabled=!1},ve("reset").onclick=()=>{i.players.forEach(d=>i.warp(d)),a()},ve("homeBtn").onclick=()=>{a(),i.home()}}}function u(d=0){if(!i.players.length)return;if(ve("toast").hidden=!0,o==="\u4E50\u56ED\u5730\u56FE"){a();return}let g=i.lan?.online;s=g?0:d,r=i.players[s].near?.id??r,c("\u4E50\u56ED\u5730\u56FE",'<div id="people" class="row left"><span class="gold">\u2726 \u91D1\u96EA\u82B1 '+jn.size+"/6</span>"+i.players.map(x=>'<button class="tab" data-p="'+(g?0:x.i)+'">P'+(x.i+1)+" \u7684\u5730\u56FE</button>").join("")+'</div><canvas id="atlas" width="1200" height="600"></canvas><div id="dest">'+Lt.map(x=>'<button data-d="'+x.id+'">'+(x.id+1)+"\u3000"+x.name+"</button>").join("")+'</div><div class="rideDesc"></div><div class="row menu"><button class="ghost" id="warp">\u5230\u5165\u53E3</button><button class="primary" id="join">\u5F00\u59CB\u4F53\u9A8C</button>'+(g?'<button class="primary" id="inviteMap">\u9080\u8BF7\u6BD4\u8D5B</button>':i.players.length>1?'<button class="primary" id="race">\u5168\u5458\u4E00\u8D77\u73A9</button>':"")+"</div>");function m(){let x=i.players[s],p=Lt[r];Wm(ve("atlas"),g?[...i.lan.peers,x]:i.players,r);for(let _ of document.querySelectorAll("[data-p]"))_.classList.toggle("on",Number(_.dataset.p)===s);for(let _ of document.querySelectorAll("[data-d]")){let v=Number(_.dataset.d);_.classList.toggle("on",v===r),_.textContent=(x.stamps.has(v)?"\u2713 ":v+1+" ")+Lt[v].name}document.querySelector(".rideDesc").innerHTML="<b>"+p.name+"</b><small>"+p.tag+(x.records[p.id]!=null?"\u3000\u4E2A\u4EBA\u6700\u4F73 "+kl(p.id,x.records[p.id]):"")+"</small><p>"+p.desc+"</p>",ve("join").textContent=g?"\u72EC\u81EA\u4F53\u9A8C":"P"+(s+1)+" \u5F00\u59CB\u4F53\u9A8C",g&&(ve("inviteMap").textContent=i.lan.racing?"\u8FD4\u56DE\u6BD4\u8D5B":"\u9080\u8BF7\u6BD4\u8D5B",ve("warp").disabled=ve("join").disabled=i.lan.racing)}for(let x of document.querySelectorAll("[data-p]"))x.onclick=()=>{s=+x.dataset.p,m()};for(let x of document.querySelectorAll("[data-d]"))x.onclick=()=>{r=+x.dataset.d,m()};ve("atlas").onclick=x=>{let p=x.target.getBoundingClientRect(),_=(x.clientX-p.left)/p.width*800,v=(x.clientY-p.top)/p.height*400,y=Lt.find(M=>rt(xs(M.x)-_,_s(M.z)-v)<29);y&&(r=y.id,m())},ve("warp").onclick=()=>{i.warp(i.players[s],Lt[r]),a()},ve("join").onclick=()=>{i.enter(i.players[s],Lt[r]),a()},g&&(ve("inviteMap").onclick=()=>{a(),i.lan.racing||i.lan.invite(r)}),ve("race")&&(ve("race").onclick=()=>{i.players.forEach(x=>i.enter(x,Lt[r])),a()}),m()}return ve("modes").onclick=d=>{if(d.target.dataset.n){n=+d.target.dataset.n;for(let g of ve("modes").children)g.classList.toggle("on",g===d.target)}},ve("go").onclick=()=>i.play(n),ve("guide").onclick=()=>u(),ve("pause").onclick=f,ve("help").onclick=h,ve("full").onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{li("\u53EF\u6309 F11 \u5207\u6362\u5168\u5C4F")}},ve("sound").onclick=()=>{i.mute=!i.mute,ve("sound").classList.toggle("off",i.mute),i.sound()},t.onclick=d=>{d.target===t&&a()},{pause:f,map:u,close:a,open:c}}var xf=["idle","walk","run","jump","wave","ski","tube","skate","sit","ride","rideWave","curl","aim","throw"],Vl=i=>i===4||i===5,Zv=i=>Number.isFinite(i)?Math.round(i*1e3)/1e3:0,Kv=i=>typeof i=="string"?Array.from(i.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,"").trim()).slice(0,12).join(""):"",Mr=(i,e,t)=>Number.isInteger(i)&&i>=e&&i<=t;function jv(i){let e=i.state,t=i.run&&e?i.run.g.id:-1,n=i.person.root,s=Vl(t),r=!!i.done,o=r&&s?"idle":t===-1?i.mode:e.mode,a=[...n.position,qn(n.rotation.y,0),Math.max(0,xf.indexOf(o)),r?i.state?.coasting||0:t<0?i.groundSpeed??i.speed:e.speed||0,i.turn||0,t,n.rotation.x,i.shade.position.y-.035,+r];if(t<4&&a.push(i.motion?.tuck||0,i.motion?.brake||0,i.motion?.acceleration||0),(t===2||t===3)&&wm(i,a),s&&a.push(e.boardingTime%(t===4?50:10),e.elapsed),t===6){a.push(+e.swept,e.brushTime,e.angle,e.stones.length);for(let c=0;c<3;c++){let l=e.stones[c];l?a.push(l.x,l.out?-l.z:l.z,qn(l.mesh.rotation.y,0)):a.push(0,0,0)}}return t===7&&a.push(+!!e.projectile,...e.projectile||[0,0,0],...e.hitTimes),a.map(Zv)}function Jv(i){if(!Array.isArray(i)||i.length<11||i.length>24||!i.every(t=>Number.isFinite(t)&&Math.abs(t)<=700))return!1;let e=i[7];if(!Mr(e,-1,7)||!Mr(i[4],0,xf.length-1)||!Mr(i[10],0,1)||Math.abs(i[3])>3.15||Math.abs(i[6])>1.01||i[5]<(e<0?-8:0)||i[5]>36||Math.abs(i[8])>1.6||Math.abs(i[9])>80||Math.abs(i[0])>180||i[1]<-1||i[1]>65||i[2]<-535||i[2]>115)return!1;if(Vl(e))return i.length===13&&i[12]>=0&&i[12]<=51;if(e===6){if(i.length!==24||!Mr(i[11],0,1)||!Mr(i[14],1,3)||Math.abs(i[13])>.15)return!1;for(let t=0;t<i[14];t++){let n=i[15+3*t],s=Math.abs(i[16+3*t]);if(Math.abs(n)>3||s>79||s<37)return!1}return!0}return e===7?i.length===18&&Mr(i[11],0,1)&&(i[11]===0||Math.abs(i[12])<=19&&i[13]>=0&&i[13]<10&&i[14]>=81&&i[14]<105):i.length===11||(i.length===14||Em(i))&&i[11]>=0&&i[11]<=1&&i[12]>=0&&i[12]<=1&&Math.abs(i[13])<=20}function $v(i,e){let t=Yn(Dn[i]),n=e||"\u6E38\u5BA2",s=Math.min(590,Math.max(218,Math.ceil(133+Array.from(n).reduce((a,c)=>a+(c.codePointAt(0)>255?43:26),0)))),r=ii(s,100,(a,c)=>{a.fillStyle="rgba(5,21,48,.89)",a.strokeStyle=t,a.lineWidth=3,a.beginPath(),a.roundRect(3,3,c-6,79,32),a.fill(),a.stroke(),a.fillStyle=t,a.beginPath(),a.moveTo(c*.5-13,82),a.lineTo(c*.5,99),a.lineTo(c*.5+13,82),a.fill(),a.textAlign="center",a.textBaseline="middle",a.font="bold 41px Arial",a.fillText("P"+(i+1),53,45),a.fillStyle="#fff",a.font='bold 40px "Microsoft YaHei", sans-serif',a.fillText(n,(c+76)/2,44,c-126)}),o=new is(new Di({map:r,depthTest:!0,depthWrite:!1,toneMapped:!1,fog:!1}));return o.layers.set(5),o.name="Room tag P"+(i+1),o.center.set(.5,0),o.renderOrder=4,o.userData.ratio=s/100,o}function Ym(i){i.tag&&(i.tag.removeFromParent(),i.tag.material.map.dispose(),i.tag.material.dispose(),i.tag=null)}function Zm(i,e){let t=[],n=[],s=new _i(.149,9,7),r=new yt({color:15990783});function o(m){let x=Dn[m],p=Wi(m,x),_=new pt,v=go(x),y=Mi(_,e.shTex),M=new mt(s,r);return _.name="LAN P"+(m+1),_.add(p.root,...v,M),{i:m,root:_,person:p,pos:p.root.position,gear:v,color:x,shade:y,projectile:M,yaw:0}}function a(m){m.root.removeFromParent(),Ym(m),m.a=m.b=null,t.splice(t.indexOf(m),1)}function c(){for(;t.length;)a(t[0])}function l(m,x){let p=new Map;for(let _ of m||[])Mr(_?.id,0,3)&&_.id!==x&&p.set(_.id,Kv(_.name));for(let _ of t.slice())p.has(_.i)||a(_);for(let[_,v]of p){let y=n[_]??=o(_);if(!t.includes(y)){y.pos.set((_-1.5)*1.03,0,16.7),y.yaw=0,y.person.root.rotation.set(0,0,0),y.person.root.visible=!0,y.projectile.visible=y.shade.visible=!1;for(let M of y.gear)M.visible=!1;y.curl&&(y.curl.root.visible=!1),y.mode="idle",y.game=-1,y.age=0,y.reaction=null,i.add(y.root),t.push(y)}(!y.tag||y.name!==v)&&(Ym(y),y.name=v,y.tag=$v(_,v),y.tag.visible=!1,y.root.add(y.tag))}}function h(m,x){let p=t.find(y=>y.i===m);if(!p||!Jv(x))return!1;let _=p.b,v=!_||x[7]!==_[7]||x[10]!==_[10]||p.age>.32||Math.hypot(x[0]-_[0],x[1]-_[1],x[2]-_[2])>6;return p.interval=_e(p.age,.035,.135),p.b=x.slice(),p.a=v?p.b:_,p.age=0,p.fresh=!0,!0}function f(m,x,p){let{a:_,b:v,gear:y,person:M,pos:T,projectile:A,shade:R}=m;if(!v){M.update("idle",p);return}let b=v[7],S=v[10]===1,C=_e(m.age/m.interval,0,1+Math.min(.64,.042/m.interval)),L=O=>Yt(_[O],v[O],C),F=xf[v[4]];if(T.set(L(0),L(1),L(2)),m.mode=F,m.game=b,m.yaw=_[3]+qn(v[3],_[3])*C,Vl(b)&&!S){let O=b===4,z=O?e.wheel:e.carousel,W=O?50:10,Q=v[12],ee=v[11],re=ee+W*Math.round((p-Q-ee)/W),k=z.ride(m.i,p-re,re);T.copy(z.root.localToWorld(k.position)),m.yaw=k.yaw+z.root.rotation.y}let H=b===2||b===3,U=H&&v.length>=15?_.length>=15?L(14):v[14]:0;M.root.rotation.set(L(8),m.yaw,U,"YXZ"),m.reaction=H?Tm(v,m.age):null;let P={activity:b,air:b===2?Math.max(0,T.y-L(9)-.096):b<0?Math.max(0,T.y):0};P.impact=m.reaction,b<4&&v.length>=14&&(P.tuck=v[11],P.brake=v[12],P.acceleration=v[13]),M.update(F,p,v[5],v[6],P),R.visible=!Vl(b),R.position.set(T.x,L(9)+.035,T.z),R.rotation.set(-Ve/2+L(8),m.yaw,0,"YXZ");for(let O=0;O<3;O++){let z=y[O];z.visible=O===b,z.visible&&(z.position.set(T.x,T.y-[.281,.31,.096][O],T.z),z.rotation.copy(M.root.rotation),b===2&&z.position.set(0,-.096,0).applyQuaternion(z.quaternion).add(T))}if(A.visible=b===7&&!!v[11],b===7&&(m.fresh&&km(i,m.i,p,v.slice(15,18)),A.visible&&(_[11]?A.position.set(L(12),L(13),L(14)):A.position.fromArray(v,12))),b===6){m.curl??=Om(m.root,m.i);let O=v.slice(15,24);for(let z=0;z<v[14];z++){let W=15+z*3;z<_[14]&&v[W+1]*_[W+1]>0&&(O[z*3]=L(W),O[z*3+1]=L(W+1),O[z*3+2]=_[W+2]+qn(v[W+2],_[W+2])*C)}m.curl.update(x,v[11]===1,v[12]>0?v[12]+Math.min(.12,m.age):0,v[13],v[14],O)}m.curl&&(m.curl.root.visible=b===6),m.fresh=!1,m.age+=x}let u=ne();function d(m,x,p){for(let _ of t)f(_,m,x);p&&g(p)}function g(m){if(!t.length)return;m.layers.enable(5),m.updateMatrixWorld();let x=[];for(let p of t){let{tag:_,person:v,mode:y,pos:M}=p,T=y==="tube"||y==="sit"||y.startsWith("ride")?1.2:y==="curl"?1.33:y==="ski"?1.65:2.01,A=p.reaction?.fall;_.position.set(M.x,M.y+(A?Math.max(.82,v.bones[1].position.y+.5):T),M.z);let R=-u.copy(_.position).applyMatrix4(m.matrixWorldInverse).z;if(v.root.visible=R>.61||m.position.distanceTo(M)>2.35,_.visible=R>1.6&&R<88,!_.visible)continue;let b=R*.049*Math.tan(m.fov*Ve/360)/.59;_.scale.set(b*_.userData.ratio,b,1),_.material.opacity=_e((88-R)/16)*_e((R-1.6)/.9),u.applyMatrix4(m.projectionMatrix),x.push({tag:_,h:b,depth:R,x:u.x,y:u.y,r:_.userData.ratio*.042/m.aspect})}x.sort((p,_)=>p.depth-_.depth);for(let p=1;p<x.length;p++){let _=x[p];for(let v=0;v<p&&x.slice(0,p).some(y=>Math.abs(_.y-y.y)<.092&&Math.abs(y.x-_.x)<_.r+y.r);v++)_.tag.position.y+=1.19*_.h,_.y+=.098}}return{sample:jv,sync:l,push:h,update:d,clear:c,peers:t,placeLabels:g}}var Ca=i=>String(i).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Km=i=>'<span class="lan-person" style="--p:'+Yn(Dn[i.id])+'"><b>P'+(i.id+1)+"</b> "+Ca(i.name)+"</span>",Qv=(i,e)=>i==null?"\u9000\u51FA":e<4?i.toFixed(2)+" \u79D2":i+" \u5206",Hl=i=>i&&i.phase!=="done",jm=i=>i.results.slice().sort((e,t)=>e.score==null?1:t.score==null?-1:i.game<4?e.score-t.score:t.score-e.score),Gl=i=>i.ready.filter(e=>!i.results.some(t=>t.id===e));function Jm(i,e,t,n){let s=Zm(t,n),r=null,o=!1,a=0,c="",l=null,h=[],f=0,u=0,d=0,g=null,m=null,x=0,p=0,_=1e5,v="",y=0,M="",T=0,A=ve("roomChip"),R=ve("raceNotice"),b={get online(){return o},get id(){return a},get peers(){return s.peers},get room(){return l},get code(){return c},get race(){return l?.race},get racing(){return!!i.players[0]?.run?.key&&!i.players[0].done},now:()=>(performance.now()+f-u)/1e3,fromStamp:te=>(te-u)/1e3,open:Z,form:U,invite:W,leave:O,update:he,labels(){o&&s.placeLabels(i.players[0].camera)},after:Ae,finish:Q,drop:ee,flake:te=>S({type:"flake",index:te})};function S(te){return r?.readyState!==1?!1:(r.send(JSON.stringify(te)),!0)}let C=te=>te+"?room="+c;function L(te){ve("lanError")?ve("lanError").textContent=te:li(te)}let F=()=>{try{return localStorage.getItem("frostlight-name")||""}catch{return""}};function H(){e.open("\u5C40\u57DF\u7F51\u8054\u673A",'<div class="lan-intro"><h3>\u5728\u5176\u4E2D\u4E00\u53F0\u7535\u8111\u4E0A\u5F00\u670D</h3>'+(window.PARK_DATA?.online?'<p><a class="tab" href="./Frostlight.zip" download>\u4E0B\u8F7D Windows \u8054\u673A\u5305 \u2193</a></p><p>\u623F\u4E3B\u9700\u5B89\u88C5 Node.js 20 \u6216\u66F4\u9AD8\u7248\u672C\uFF0C\u89E3\u538B\u540E\u542F\u52A8\u3002\u5176\u4ED6\u73A9\u5BB6\u53EA\u9700\u6D4F\u89C8\u5668\u3002</p>':"")+'<p>\u53CC\u51FB\u6E38\u73A9\u76EE\u5F55\u91CC\u7684\u300C\u5C40\u57DF\u7F51\u542F\u52A8.cmd\u300D\uFF0C\u5728\u65B0\u5F00\u7684\u6D4F\u89C8\u5668\u9875\u9762\u521B\u5EFA\u623F\u95F4\u3002\u4FDD\u7559\u670D\u52A1\u7A97\u53E3\uFF0C\u53E6\u5916\u4E09\u53F0\u7535\u8111\u53EA\u9700\u6253\u5F00\u623F\u4E3B\u5206\u4EAB\u7684\u7F51\u5740\u3002</p><a class="tab" href="http://127.0.0.1:38727/?lan=1">\u5DF2\u5F00\u670D\uFF0C\u8FDB\u5165\u672C\u673A\u5927\u5385</a></div><div class="lan-intro"><h3>\u52A0\u5165\u670B\u53CB\u7684\u4E50\u56ED</h3><p>\u4E5F\u53EF\u4EE5\u5728\u4E0B\u65B9\u8F93\u5165\u623F\u4E3B\u7684\u5C40\u57DF\u7F51 IPv4 \u5730\u5740\uFF0C\u6216\u7C98\u8D34\u5B8C\u6574\u9080\u8BF7\u94FE\u63A5\u3002</p><form class="row left" id="hostForm"><input class="lan-input" required id="hostIP" placeholder="192.168.1.23" autocomplete="off"><button class="primary">\u6253\u5F00\u5927\u5385</button></form><div id="lanError"></div></div>'),ve("hostForm").onsubmit=te=>{te.preventDefault();try{let I=ve("hostIP").value.trim(),de=new URL(I.startsWith("http://")?I:"http://"+I);if(de.protocol!=="http:"||!/^(127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(de.hostname))throw 0;let w=new URL("http://"+de.hostname+":"+(de.port||"38727")+"/"),B=de.searchParams.get("room");/^\d{6}$/.test(B)?w.searchParams.set("room",B):w.searchParams.set("lan",1),location.href=w.href}catch{L("\u8BF7\u8F93\u5165\u5C40\u57DF\u7F51 IPv4 \u5730\u5740\uFF0C\u6216\u623F\u4E3B\u590D\u5236\u7684\u9080\u8BF7\u94FE\u63A5\u3002")}}}async function U(te=""){if(o)return Z();if(window.PARK_DATA?.online||location.protocol!=="http:")return H();e.open("\u5C40\u57DF\u7F51\u8054\u673A",'<p id="checking">\u6B63\u5728\u8FDE\u63A5\u4E50\u56ED\u670D\u52A1\u2026</p>');let I=ve("checking");try{let X=await(await fetch("/lan-info",{cache:"no-store",signal:AbortSignal.timeout(3500)})).json();if(!Array.isArray(X.urls))throw 0;h=X.urls.filter(fe=>/^http:\/\/[.\d]+:\d+\/$/.test(fe))}catch{I.isConnected&&H();return}if(!I.isConnected)return;let de=new URLSearchParams(location.search).get("room"),w=/^\d{6}$/.test(de)?de:c;e.open("\u5C40\u57DF\u7F51\u8054\u673A",'<div class="lan-entry"><div class="lan-name"><label for="nick">\u4F60\u7684\u6635\u79F0</label><input id="nick" class="lan-input" maxlength="12" autocomplete="off" placeholder="\u7ED9\u81EA\u5DF1\u53D6\u4E2A\u540D\u5B57" value="'+Ca(F())+'"></div><div class="lan-cols"><div class="lan-intro"><div class="lan-label">01\u3000/\u3000HOST</div><h3>\u521B\u5EFA\u623F\u95F4</h3><p>\u5F00\u4E00\u95F4\u56DB\u4EBA\u623F\uFF0C\u628A\u9080\u8BF7\u94FE\u63A5\u6216\u623F\u95F4\u53F7\u544A\u8BC9\u540C\u4E00\u5C40\u57DF\u7F51\u7684\u670B\u53CB\u3002</p><button class="primary" id="lanCreate">\u521B\u5EFA\u623F\u95F4\u3000\u2192</button></div><form class="lan-intro" id="lanJoinForm"><div class="lan-label">02\u3000/\u3000JOIN</div><h3>\u52A0\u5165\u623F\u95F4</h3><input class="lan-input" id="roomCode" required maxlength="6" placeholder="\u516D\u4F4D\u623F\u95F4\u53F7" inputmode="numeric" value="'+Ca(w||"")+'"><button class="ghost" id="lanJoin">\u52A0\u5165\u623F\u95F4\u3000\u2192</button></form></div><p>\u6BCF\u53F0\u7535\u8111\u64CD\u4F5C\u4E00\u4F4D\u73A9\u5BB6\u3002\u6BCF\u4EBA\u4F7F\u7528 WASD \u79FB\u52A8\uFF0C\u6309 E \u4E92\u52A8\uFF0C\u6309 L \u6253\u5F00\u623F\u95F4\u3002</p><div id="lanError"></div></div>'),ve("lanError").textContent=te,ve("lanCreate").onclick=()=>P("create"),ve("lanJoinForm").onsubmit=B=>{B.preventDefault(),P("join")},ve("nick").onkeydown=B=>{B.key==="Enter"&&(B.preventDefault(),ve(w?"lanJoin":"lanCreate").click())},ve("nick").focus()}function P(te){let I=ve("nick").value.trim()||"\u96EA\u5BA2"+(100+Math.floor(Math.random()*900)),de=ve("roomCode").value.trim();if(te==="join"&&!/^\d{6}$/.test(de)){L("\u8BF7\u8F93\u5165\u516D\u4F4D\u6570\u5B57\u623F\u95F4\u53F7");return}try{localStorage.setItem("frostlight-name",I)}catch{}O(!1);let w=r=new WebSocket("ws://"+location.host+"/socket");ve("lanCreate").disabled=ve("lanJoin").disabled=!0,L("\u6B63\u5728\u8FDB\u5165\u623F\u95F4\u2026"),g=setTimeout(()=>{r===w&&!o&&w.close()},6500),w.onopen=()=>{r===w&&S({type:te,name:I,code:de})},w.onmessage=B=>{if(r!==w)return;let X;try{X=JSON.parse(B.data)}catch{return}if(X.type==="welcome"){if(clearTimeout(g),!ve("nick")){O(!1);return}a=X.id,c=X.code,o=!0,u=X.epoch??Math.floor(X.now/864e5)*864e5,f=X.now-performance.now(),_=1e5,d=0,v="",M="",p=0,x=0,T=0,e.close(),i.play(1),S({type:"ping",at:performance.now()});return}if(X.type==="error"){o||(O(!1),ve("lanCreate")&&(ve("lanCreate").disabled=ve("lanJoin").disabled=!1)),L(X.message);return}if(o&&(X.type==="room"&&z(X),X.type==="state"&&X.id!==a&&s.push(X.id,X.state),X.type==="pong")){let fe=performance.now();d=fe-X.at,d<_+4&&(f=X.now-(X.at+fe)*.5,_=Math.min(_,d)),d>_+10&&(_+=.5)}},w.onclose=()=>{if(r!==w)return;let B=o;O(!1),B?(e.close(),i.home(),U("\u8FDE\u63A5\u5DF2\u4E2D\u65AD\u3002\u8BF7\u68C0\u67E5\u623F\u4E3B\u670D\u52A1\uFF0C\u91CD\u65B0\u52A0\u5165\u623F\u95F4\u3002")):ve("lanCreate")&&(ve("lanCreate").disabled=ve("lanJoin").disabled=!1,L("\u8FDE\u63A5\u5931\u8D25\uFF0C\u8BF7\u786E\u8BA4\u623F\u4E3B\u670D\u52A1\u4ECD\u5728\u8FD0\u884C\u3002"))}}function O(te=!0){clearTimeout(g),clearTimeout(m);let I=r;r=null,I?.close(),o=!1,l=null,s.clear(),A.hidden=!0,R.hidden=!0,R.innerHTML="",te&&(c="")}function z(te){let I=l,de=I?.race,w=te.race;l=te,s.sync(te.members,a),I||jn.clear();for(let B of te.flakes)jn.add(B);if(I){let B=te.members.find(fe=>!I.members.some(pe=>pe.id===fe.id)),X=I.members.find(fe=>!te.members.some(pe=>pe.id===fe.id));B&&li(B.name+" \u52A0\u5165\u4E86\u4E50\u56ED"),X&&li(X.name+" \u79BB\u5F00\u4E86\u4E50\u56ED")}A.hidden=!1,A.innerHTML="<i></i> \u623F\u95F4 <strong>"+c+"</strong>\u3000"+te.members.length+"/4 <kbd>L</kbd>",w?.phase==="running"&&Gl(w).includes(a)&&w.key!==v?(v=w.key,e.close(),ve("toast").hidden=!0,i.enter(i.players[0],Lt[w.game],w)):!w&&Hl(de)?(i.players[0]?.run?.key===de.key&&!i.players[0].done&&i.warp(i.players[0],Lt[de.game]),li("\u8FD9\u573A\u6BD4\u8D5B\u5DF2\u53D6\u6D88")):I||Z(),ve("lanRoster")&&ae(),w?.phase==="done"&&de?.phase!=="done"&&(T=performance.now()+14e3),G()}function W(te){if(y=te,Hl(l?.race)){Z();return}S({type:"invite",game:te}),ve("lanRoster")||Z()}function Q(te,I){S({type:"finish",key:te,score:Math.round(I*100)/100})}function ee(te){o&&l?.race?.key===te&&Gl(l.race).includes(a)&&S({type:"withdraw",key:te})}function re(te){let I=l?.race;if(te==="open")return Z();if(te==="invite")return W(+ve("pickEvent").value);if(te==="skip"){M=I?.key,G();return}if(I){if(te==="withdraw"&&I.phase==="running"&&i.players[0].run?.key===I.key){i.warp(i.players[0],Lt[I.game]),e.close();return}te==="ready"&&(M=""),S({type:te,key:I.key})}}let k=(te,I,de=!1)=>'<button type="button" data-net="'+te+'" class="'+(de?"primary":"tab")+'">'+I+"</button>";function q(te,I=!1){let de=te.leader===a,w=te.ready.includes(a),B="";return te.phase==="invite"?(de&&te.ready.length>1&&(B+=k("start","\u5F00\u59CB\u6BD4\u8D5B",!0)),w||(B+=k("ready","\u62A5\u540D\u53C2\u8D5B",!0)),w&&!de&&(B+=k("withdraw","\u53D6\u6D88\u62A5\u540D")),!w&&!I&&(B+=k("skip","\u7A0D\u540E"))):Gl(te).includes(a)&&I&&(B+=k("withdraw","\u9000\u51FA\u6BD4\u8D5B")),I&&(de||l.host===a)&&(B+=k("cancel",te.phase==="invite"?"\u64A4\u9500\u9080\u8BF7":"\u53D6\u6D88\u6BD4\u8D5B")),B}function j(te){return'<div class="lan-ranks">'+jm(te).map((I,de)=>'<div class="row"><span>'+(I.score==null?"\u2014":1+jm(te).findIndex(w=>w.score===I.score))+"\u3000"+Km(I)+"</span><b>"+Qv(I.score,te.game)+"</b></div>").join("")+"</div>"}function G(){clearTimeout(m);let te=l?.race;if(R.hidden=!0,!te)return;let I="";if(te.phase==="invite"){if(M===te.key&&!te.ready.includes(a))return;let de=l.members.find(w=>w.id===te.leader);I="<strong>"+Lt[te.game].name+"\u3000\xB7\u3000"+te.ready.length+" \u4EBA\u62A5\u540D</strong><small>"+(te.leader===a?"\u4F60\u53D1\u8D77\u7684\u6BD4\u8D5B":Ca(de?.name||"\u961F\u53CB")+" \u9080\u8BF7\u4F60\u6BD4\u8D5B")+'</small><div class="row left">'+q(te)+k("open","\u623F\u95F4")+"</div>"}else if(te.phase==="running")I="<strong>"+Lt[te.game].name+"\u3000\xB7\u3000"+te.results.length+"/"+te.ready.length+" \u5B8C\u8D5B</strong>"+j(te);else{if(performance.now()>T)return;I="<strong>\u672C\u573A\u6392\u540D\u3000\xB7\u3000"+Lt[te.game].name+"</strong>"+j(te),m=setTimeout(()=>{R.hidden=!0},Math.max(0,T-performance.now()))}R.innerHTML=I,R.hidden=!1}function Z(){if(!l||ve("lanRoster"))return;let I=(h.length?h:[location.origin+"/"]).map(de=>'<div class="lan-link"><input readonly class="lan-input" aria-label="\u9080\u8BF7\u94FE\u63A5" value="'+Ca(C(de))+'"><button class="tab" data-copy>\u590D\u5236\u9080\u8BF7</button></div>').join("");e.open("\u6211\u7684\u623F\u95F4",'<div id="lanRoster"></div><div class="lan-cols room-cols"><div id="lanDetails"></div><div class="lan-intro"><div class="lan-label">\u540C\u4E00\u5C40\u57DF\u7F51\u3000/\u3000\u6700\u591A\u56DB\u53F0\u7535\u8111</div><h3>\u9080\u8BF7\u670B\u53CB</h3>'+I+"<p>"+(h.length?"\u670B\u53CB\u6253\u5F00\u94FE\u63A5\uFF0C\u586B\u6635\u79F0\u540E\u70B9\u51FB\u300C\u52A0\u5165\u623F\u95F4\u300D\u3002\u4E5F\u53EF\u6253\u5F00\u540C\u4E00\u7F51\u5740\uFF0C\u624B\u52A8\u8F93\u5165\u623F\u95F4\u53F7\u3002":"\u672A\u68C0\u6D4B\u5230\u5C40\u57DF\u7F51\u5730\u5740\u3002\u8FDE\u63A5\u8DEF\u7531\u5668\u540E\u91CD\u542F\u623F\u4E3B\u670D\u52A1\u3002")+'</p></div></div><div id="lanError"></div><div class="row menu"><button class="tab" id="leaveRoom">\u79BB\u5F00\u623F\u95F4</button><button class="primary" id="backPark">\u7EE7\u7EED\u6E38\u56ED\u3000\u2192</button></div>'),ve("backPark").onclick=e.close,ve("leaveRoom").onclick=()=>{e.close(),i.home()};for(let de of document.querySelectorAll("[data-copy]"))de.onclick=async()=>{let w=de.previousElementSibling;w.select();try{await navigator.clipboard.writeText(w.value),de.textContent="\u5DF2\u590D\u5236"}catch{de.textContent=document.execCommand("copy")?"\u5DF2\u590D\u5236":"\u6309 Ctrl+C"}};ae()}function ae(){let te=l.race,I='<div class="row"><div class="lan-code"><small>\u623F\u95F4\u53F7</small> '+c+"</div><small>"+l.members.length+" / 4 \u5728\u7EBF\u3000\xB7\u3000"+Math.round(d)+" ms</small></div>";ve("lanRoster").innerHTML=I+'<div class="seats">'+[0,1,2,3].map(w=>{let B=l.members.find(X=>X.id===w);return B?"<section>"+Km(B)+"<small>"+(a===w?"\u6211\u3000":"")+(w===l.host?"\u623F\u4E3B\u3000":"")+(Hl(te)&&te.ready.includes(w)?te.phase==="invite"?"\u5DF2\u62A5\u540D":Gl(te).includes(w)?"\u53C2\u8D5B\u4E2D":"\u5DF2\u7ED3\u675F":"\u6E38\u56ED")+"</small></section>":'<section class="empty-seat">\u7B49\u5F85\u52A0\u5165</section>'}).join("")+"</div>";let de='<div class="lan-intro"><div class="lan-label">\u591A\u4EBA\u6BD4\u8D5B\u3000/\u3000'+(te?.phase==="running"?"\u6BD4\u8D5B\u8FDB\u884C\u4E2D":te?.phase==="invite"?"\u7B49\u5F85\u51FA\u53D1":"\u9080\u8BF7\u540C\u4F34")+"</div>";if(Hl(te)?de+="<h3>"+Lt[te.game].name+"\u3000"+te.ready.length+" \u4EBA</h3><p>"+(te.phase==="invite"?"\u81F3\u5C11\u4E24\u4EBA\u62A5\u540D\uFF0C\u7531\u53D1\u8D77\u4EBA\u5F00\u59CB\u3002\u53C2\u8D5B\u8005\u4F1A\u81EA\u52A8\u62B5\u8FBE\u8D77\u70B9\u3002":"\u6BD4\u8D5B\u8BA1\u65F6\u6301\u7EED\u8FDB\u884C\u3002")+"</p><p>"+me(te.game)+"</p>"+j(te)+'<div class="row left">'+q(te,!0)+"</div>":(de+='<select class="lan-select" id="pickEvent" aria-label="\u9009\u62E9\u6BD4\u8D5B">'+Lt.map(w=>'<option value="'+w.id+'" '+(w.id===y?"selected":"")+">"+w.name+([4,5].includes(w.id)?" \xB7 \u661F\u5149\u6293\u62CD":"")+"</option>").join("")+'</select><p id="lanGameTip"></p>'+k("invite","\u9080\u8BF7\u6BD4\u8D5B",!0),te&&(de+="<h3>\u4E0A\u573A\u6210\u7EE9 \xB7 "+Lt[te.game].name+"</h3>"+j(te))),ve("lanDetails").innerHTML=de+"</div>",ve("pickEvent")){let w=()=>{y=+ve("pickEvent").value,ve("lanGameTip").textContent=me(y)};ve("pickEvent").onchange=w,w()}}function me(te){return te===4||te===5?"\u661F\u5149\u6293\u62CD \xB7 \u91D1\u661F\u8FDB\u5165\u53D6\u666F\u6846\u65F6\u6309\u52A8\u4F5C\u952E\u3002\u8D8A\u63A5\u8FD1\u4E2D\u5FC3\u5F97\u5206\u8D8A\u9AD8\u3002":Lt[te].desc}function he(te,I){if(!o)return;let de=i.players[0];s.update(te,I),de.peers=s.peers}function Ae(){if(!o)return;let te=performance.now();te-x>=48&&r.bufferedAmount<12e3&&(x=te,S({type:"state",state:s.sample(i.players[0])})),te-p>=2e3&&(p=te,S({type:"ping",at:te}))}return ve("lan").onclick=()=>U(),A.onclick=()=>{ve("lanRoster")?e.close():Z()},document.addEventListener("click",te=>{let I=te.target.closest("[data-net]");I&&o&&re(I.dataset.net)}),window.addEventListener("pagehide",()=>{o&&O()}),location.protocol==="http:"&&/[?&](?:room=\d{6}|lan=1)/.test(location.search)&&U(),b}var eb=[0,.14,1.84,Ve,Ve-.17],_f=i=>!i.done&&(!i.run||i.run.g.id<=3);function Sr(i,e){_f(i)&&(e&&(i.first=!1,i.run&&(i.run.pov=!1)),i.lens=e,i.orbit=0,i.elevation=0,i.zoom=1,i.tracking=null)}function Qm(i,e){if(_f(i)){if(!i.lens){if(e>0)return;Sr(i,1)}i.zoom=_e(i.zoom*Math.exp(e*.001),.76,1.62)}}var tn=ne(),ys=ne(),Ia=ne();function $m(i,e,t,n){let s=Math.ceil(n/.13);for(let r=1;r<=s;r++){ys.copy(e).addScaledVector(t,n*r/s);let o=ys.x,a=ys.z;if(i.collide(ys,.145),Ye(ys.x-o)+Ye(ys.z-a)>.001)return Le(0,(r-1)*n/s)}return n}function e0(i,e,t,n){let s=i.run?.g.id??-1,r=i.camera;if(!i.lens||!_f(i)||i.first||i.run?.pov)return;let o=i.person.root,a=s===3,c=s===2,l=s===0||s===1,h=s===1?Math.atan2(i.state.camera.x-i.state.target.x,i.state.camera.z-i.state.target.z):o.rotation.y,f=(i.i<2?-1:1)*(s===1||c?-1:1),u=i.lens===4,d=a?[0,.19,1.43,2.71,Ve-.16][i.lens]:eb[i.lens]*f,g=h+d+i.orbit,m=l?.34:c?.67:a?.84:.955,x=i.reaction,p=x?.fall?x.age/x.duration:0,_=_e(p/.21)*_e((1-p)/.26),v=i.person.bones[1].position;tn.copy(o.position),tn.y+=m,(u||_>0)&&(ys.copy(v).applyQuaternion(o.quaternion).add(o.position),u&&(ys.y-=.037),tn.lerp(ys,u?1:.55*_));let y=1-wt(-e*(u?9:a?5:c?6.6:9.8)),M=_e(i.elevation+(u?.012:l?.21:a?.135:.09)+(c||l?-o.rotation.x*Oe(g-h):0)+_*(u?.52:.255),-.2,.88),T=(u?1.25+_*.61:l?3.05:(c?3.42:3.64)+_*.31)*i.zoom*Le(1,.9/r.aspect),A=i.tracking;(!A||A.id!==s)&&(A=i.tracking={id:s,yaw:g,distance:T,pitch:M,lift:0,framing:0,eye:tn.clone()}),u&&(A.eye.distanceToSquared(tn)>2.25&&A.eye.copy(tn),A.eye.lerp(tn,1-wt(-e*28)),tn.copy(A.eye)),A.yaw+=qn(g,A.yaw)*y,A.pitch+=(M-A.pitch)*y;let R=Ie(A.yaw),b=Oe(A.yaw),S=0,C=0,L=1;for(let U of i.net?i.peers:n){if(U===i)continue;let P=U.person.root.position,O=P.x-tn.x,z=P.z-tn.z,W=O*R+z*b,Q=Ye(O*b-z*R);if(i.lens===3&&s===-1&&!U.run&&(U.game??-1)<0){let k=_e((3.3-Q)*1.1)*_e((1.7-Ye(W))*.93);C+=(O*b-z*R)*k,L+=k}if(W<.37||W>T+.4||Q>.9||Ye(P.y-o.position.y)>1.6)continue;let ee=P.y+(U.mode==="ski"?1.58:U.mode==="tube"?1.14:1.96),re=Math.atan2(ee-tn.y,W)-A.pitch;S=Le(S,_e(re,0,.55)*_e((.9-Q)*2.1)*_e((T+.4-W)*1.8))}if(A.framing+=(_e(C/L,-.56,.56)-A.framing)*(1-wt(-e*5)),tn.x+=b*A.framing,tn.z-=R*A.framing,a){let U=(tn.x-43)/22.45,P=(tn.z-31)/14.45,O=(R/22.45)**2+(b/14.45)**2,z=U*R/22.45+P*b/14.45,W=(Math.sqrt(Le(0,z*z+O*(1-U*U-P*P)))-z)/O;S=Le(S,_e(1.33/Le(.8,W)-A.pitch,0,1.03)*_e((T+1.4-W)*.5))}if(c||l){let U=t.tracks[s],P=(i.state.progress||0)*U.length,O=U.half-Math.abs(tn.x-U.at(P).x),z=Math.abs(R-b*Math.tan(U.heading(P))),W=O/Le(.001,z);S=Le(S,_e((1.36-m+.27)/Le(.71,W)+.08-A.pitch,0,.94)*_e((T+1.24-W)*.73))}A.lift+=(S-A.lift)*(1-wt(-e*(S>A.lift?11:4.3)));let F=Qe(1.18,A.pitch+A.lift);Ia.set(R*Oe(F),Ie(F),b*Oe(F));let H=T;if(s===-1){H=$m(t,tn,Ia,T);let U=Qe(T,1.65);if(H<U)for(let P=F+.16;P<1.54&&(Ia.set(R*Oe(P),Ie(P),b*Oe(P)),H=$m(t,tn,Ia,T),!(H>=U));P+=.16);}A.distance=Qe(H,A.distance+(H-A.distance)*(1-wt(-e*10))),r.position.copy(tn).addScaledVector(Ia,A.distance),r.position.y=Le(r.position.y,s===-1||a?.29:o.position.y-.52),r.lookAt(tn),r.fov=_e(42.5*T/Le(.55,A.distance),42.5,88),r.updateProjectionMatrix()}function t0(i,e){if(!i.lens||i.run||i.first)return;let t=i.camera.position,n=i.person.root.position,s=n.x-t.x,r=n.z-t.z,o=Math.hypot(s,r);if(o<.4)return;let a=[];for(let{npc:c,shade:l}of e.crowd){if(!c.root.visible)continue;let h=c.root.position,f=h.x-t.x,u=h.z-t.z,d=(f*s+u*r)/o;d<-.51||d>o-.49||Ye(f*r-u*s)>o*(.76-.38*d/o)||t.y+(.95+n.y-t.y)*d/o>h.y+2.23*c.root.scale.y||(a.push(c.root),l.visible&&a.push(l),c.root.visible=l.visible=!1)}return a}var Pa=ne(),La=ne(),Wl=ne(),Mn=ne(),On=ne(),n0=ne(0,-1,0);function qi(i,e,t,n){return{a:i,b:e,r:t,part:n}}function Tr(i,e){Pa.subVectors(i.b,i.a),La.subVectors(e.b,e.a),Wl.subVectors(i.a,e.a);let t=Pa.lengthSq(),n=Pa.dot(La),s=La.lengthSq(),r=Pa.dot(Wl),o=La.dot(Wl),a=t*s-n*n,c=a>1e-11?_e((n*o-s*r)/a):0,l=s<1e-11?0:_e((n*c+o)/s);return c=t<1e-11?0:_e((n*l-r)/t),Mn.copy(Wl).addScaledVector(Pa,c).addScaledVector(La,-l),Mn.length()-i.r-e.r}function Na(i,e){let t=i.r+e.r+.015;for(let n of["x","z","y"])if(Le(i.a[n],i.b[n])+t<Qe(e.a[n],e.b[n])||Qe(i.a[n],i.b[n])-t>Le(e.a[n],e.b[n]))return!1;return!0}function tb(i){let e=Array.from({length:41},()=>ne()),t=[];function n(o,a,c,l){t.push(qi(e[o],e[a],c,l))}n(33,34,.229,"coat"),n(7,8,.139,"head");for(let o=0;o<2;o++)n(23+o,25+o,.111,"leg"),n(25+o,27+o,.098,"shin"),n(29+o,31+o,.099,"boot"),n(11+o,13+o,.101,"sleeve"),n(13+o,15+o,.088,"cuff"),n(15+o,19+o,.081,"hand");let s=t.length;for(let o=0;o<2;o++)n(35+o,37+o,.076,"board");let r=[0,1].map(()=>qi(ne(),ne(),.029,"pole"));return{person:i,pts:e,shell:t,normal:s,sticks:r,extra:[],neighbors:[],static:[],position:ne(),inv:new Zt,q:new Zt,last:[ne(),ne()]}}function i0(i){let{person:e,pts:t,q:n,position:s,scale:r}=i;for(let o=0;o<33;o++)t[o].copy(e.landmarks[o]).multiplyScalar(r).applyQuaternion(n).add(s);if(t[33].lerpVectors(t[23],t[24],.5),t[34].lerpVectors(t[11],t[12],.5),i.id===2)for(let o=0;o<2;o++){let a=o?.15:-.15,c=i.gear.position;t[35+o].set(a,.08,-.978).applyQuaternion(n).add(c),t[37+o].set(a,.046,.79).applyQuaternion(n).add(c)}}function nb(i){return i.id===2?i.shell:i.shell.slice(0,i.normal)}function vf(i,e,t,n){let{p:s,id:r}=i,o=i.person.root;if(i.guest)i.guest.group?(i.guest.group.position.x+=e,i.guest.group.position.z+=t,i.guest.point.copy(i.guest.group.position),r===3&&(i.guest.avoidX=(i.guest.avoidX||0)+e,i.guest.avoidZ=(i.guest.avoidZ||0)+t),r===2&&(i.guest.dodge+=e)):(o.position.x+=e,o.position.z+=t,i.guest.shade.position.x+=e,i.guest.shade.position.z+=t);else{if(r===-1){let a=On.copy(o.position);a.x+=e,a.z+=t,i.land.collide(a,.565),e=a.x-o.position.x,t=a.z-o.position.z}if(!i.remote){if(r===-1)s.pos.x+=e,s.pos.z+=t;else if(!s.done){s.run.sim.contact?.(e,t,n);for(let a of[s.state.position,s.state.ground,s.state.camera,s.state.target])a&&(a.x+=e,a.z+=t)}s.camera.position.x+=e,s.camera.position.z+=t}for(let a of[o,s.shade,i.gear])a&&(a.position.x+=e,a.position.z+=t)}i.position.x+=e,i.position.z+=t;for(let a of i.pts)a.x+=e,a.z+=t}function ib(i,e,t){let n=i.id===2||e.id===2,s=0,r=0,o=0;for(let l of i.hull)for(let h of e.hull){if(!Na(l,h))continue;let f=Tr(l,h)-.004;if(f>=-7e-4||-f<=s)continue;let u=i.position.x-e.position.x,d=i.position.z-e.position.z,g=rt(Mn.x,Mn.z);if(n)r=u===0?i.key<e.key?-1:1:Math.sign(u),o=0;else if(g<.003||Mn.x*u+Mn.z*d<0){let m=rt(u,d);r=m>1e-5?u/m:1,o=m>1e-5?d/m:0}else r=Mn.x/g,o=Mn.z/g;s=-f}if(s<7e-4)return!1;let a=i.guest&&!e.guest?.88:e.guest&&!i.guest?.12:.5,c=Qe(.16,s+.003);return vf(i,r*c*a,o*c*a,t),vf(e,-r*c*(1-a),-o*c*(1-a),t),!0}function sb(i,e){let t=0,n,s;for(let r of i.hull)for(let o of i.static){if(!Na(r,o))continue;let a=Tr(r,o)-.004;if(a<-.001&&-a>t){t=-a;let c=Le(.001,rt(Mn.x,Mn.z));i.id===2?(n=i.position.x>o.a.x?1:-1,s=0):(n=Mn.x/c,s=Mn.z/c)}}return t?(vf(i,n*(t+.002),s*(t+.002),e),!0):!1}function rb(i){let{person:e}=i;if(!e.resolve)return;let t=!1;for(let n=0;n<2;n++){let l=function(f){if(!Na(s,f))return;let u=-Tr(s,f);u<=r||(Mn.normalize(),r=u,o=Mn.x*u,a=Mn.y*u,c=Mn.z*u)},s=i.shell[7+n*6],r=6e-4,o=0,a=0,c=0;for(let f of i.hull)(f.part==="shin"||f.part==="leg"||f.part==="board")&&l(f);for(let f of i.neighbors)for(let u of f.hull)l(u);for(let f of i.static)l(f);if(i.id===-1)for(let f of[s.a,s.b]){On.copy(f),i.land.collide(On,.095),On.sub(f);let u=On.length();u>r&&(r=u,o=On.x,a=0,c=On.z)}if(r<=6e-4)continue;let h=On.set(o,a,c).applyQuaternion(i.inv).clampLength(0,.12);e.landmarks[15+n].addScaledVector(h,1/i.scale),t=!0}t&&(e.resolve(),i0(i))}var Da=ne(),ob=ne(),Xl=ne(),yf=ne(),ql=qi(ne(),ne(),.03,"pole"),wr=qi(ne(),ne(),.066,"basket"),ab=[0,.16,-.16,.34,-.34,.58,-.58,.91,-.91,1.27,-1.27,1.72,-1.72,2.18,-2.18,2.68,-2.68,Ve],cb=[0,.14,.35,.65,.95,1.35];function lb(i,e){for(let t=0;t<2;t++){let n=i.person.bones[14+t],s=i.sticks[t],r=s.a.copy(n.position).multiplyScalar(i.scale).applyQuaternion(i.q).add(i.position),o=ob.copy(n0).applyQuaternion(n.quaternion),a=1.16*i.scale,c=Math.atan2(o.x,o.z),l=t?1:-1,h=1/0,f=i.last[t],u=i.extra;u.length=0;for(let d of i.hull)d!==i.shell[7+t*6]&&d!==i.shell[6+t*6]&&u.push(d);for(let d of i.neighbors)u.push(...d.hull),d.key<i.key&&d.id===2&&u.push(...d.sticks);t&&u.push(i.sticks[0]),u.push(...i.static),ql.a.copy(r);for(let d of cb){let g=Qe(.63,o.y+d),m=Math.sqrt(Le(1e-4,1-g*g));for(let x of ab){let p=c+l*x;Xl.set(m*Ie(p),g,m*Oe(p));let _=Xl.distanceToSquared(o)+.55*Xl.distanceToSquared(f);if(_>h)continue;yf.copy(Xl).applyQuaternion(i.q),Da.copy(r).addScaledVector(yf,a),ql.b.copy(Da),wr.a.copy(r).addScaledVector(yf,a*.93),wr.b.copy(wr.a);let v=Le(0,e(Da.z)+.014-Da.y,e(wr.a.z)+.068-wr.a.y);for(let y of u)if(Na(ql,y)&&(v=Le(v,-Tr(ql,y))),Na(wr,y)&&(v=Le(v,-Tr(wr,y))),_+v*800>h)break;if(_+=v*800,_<h&&(h=_,s.b.copy(Da)),h<1e-4)break}if(h<1e-4)break}f.subVectors(s.b,r).normalize().applyQuaternion(i.inv),n.quaternion.setFromUnitVectors(n0,f)}}function ub(i){let e=Array.from({length:i.length+1},(s,r)=>i.at(r)),t=[];for(let s of i.gates)for(let r of[-1,1]){let o=i.at(s.s,s.mid+s.rad*r);t.push(qi(o,o.clone().add(ne(0,2.75,0)),.085,"flag"))}for(let s=0;s<i.length;s+=7)for(let r of[-1,1]){let o=i.at(s,i.half*r),a=i.at(Qe(i.length,s+7),i.half*r);t.push(qi(o,o.clone().add(ne(0,1.63,0)),.115,"rail"));for(let c of[.48,.89])t.push(qi(o.clone().add(ne(0,c,0)),a.clone().add(ne(0,c,0)),.063,"rail"))}function n(s){let r=0,o=i.length;for(;o-r>1;){let l=r+o>>1;e[l].z<s?r=l:o=l}let a=e[r],c=e[o];return a.y+(c.y-a.y)*_e((s-a.z)/(c.z-a.z))}return{posts:t,floor:n}}function hb(){let i=[],e=(t,n)=>ne(43+23*Oe(t),n,31+15*Ie(t));for(let t=0;t<72;t++){if(t>33&&t<38)continue;let n=t*Ve/36,s=(t+1)*Ve/36;i.push(qi(e(n,0),e(n,1.15),.085,"rail"));for(let r of[.18,.47,.91])i.push(qi(e(n,r),e(s,r),.058,"rail"))}for(let t=0;t<12;t++)for(let n of[-3.2,3.2]){let s=Ve+t*Ve/6,r=ne(43+(18+n)*Oe(s),0,31+(10+n)*Ie(s));i.push(qi(r,r.clone().add(ne(0,.38,0)),.171,"cone"))}return i}function fb(i,e,t){let n=i.person.root,s=i.gear[2],r=0;for(let o of[-.218,.218])for(let[a,c]of[[-.946,.079],[-.875,.036],[-.77,.011],[-.6,.009],[-.29,.012],[0,.016],[.29,.013],[.67,.008],[.76,.011],[.82,.025]])On.set(o,c,a).applyQuaternion(s.quaternion).add(s.position),r=Le(r,e(On.z)-On.y+.002);r>0&&(s.position.y+=r),t||n.position.set(0,.096,0).applyQuaternion(n.quaternion).add(s.position)}function s0(i){let{floor:e,posts:t}=ub(i.tracks[2]),n=hb(),s=[],r=[],o=new WeakMap;function a(l,h,f,u,d,g){let m=o.get(l);m||(m=tb(l),o.set(l,m));let x=l.root;if(m.id=f,m.key=h,m.guest=g,m.p=u,m.remote=d,m.land=i,m.gear=f===2?g?.gear||u.gear[2]:null,f===2&&!g&&fb(u,e,d),m.position.copy(x.position),m.q.copy(x.quaternion),m.scale=x.scale.x,g?.group&&(m.position.applyQuaternion(g.group.quaternion).add(g.group.position),m.q.premultiply(g.group.quaternion),f===2&&(m.gear=g.group)),m.inv.copy(m.q).invert(),m.static.length=m.neighbors.length=0,f===2||f===3)for(let p of f===2?t:n)Le(p.a.z,p.b.z)<m.position.z-2.35||Qe(p.a.z,p.b.z)>m.position.z+2.35||Le(p.a.x,p.b.x)<m.position.x-2.35||Qe(p.a.x,p.b.x)>m.position.x+2.35||m.static.push(p);m.hull=nb(m),s.push(m),i0(m)}function c(l,h,f){s.length=r.length=0;for(let d of l){let g=d.run?.g.id??-1;(g===-1||g===2||g===3)&&a(d.person,d.i,g,d,!1)}if(!l.length)return;for(let d of h)(d.game===-1||d.game===2||d.game===3)&&a(d.person,d.i,d.game,d,!0);if(s.length){for(let d=0;d<i.crowd.length;d++){let g=i.crowd[d];s.some(m=>m.key<4&&m.position.distanceToSquared(g.npc.root.position)<4.7**2)&&a(g.npc,8+d,-1,null,!1,g)}for(let d of i.sportCrowd||[])d.visible&&(d.id===2||d.id===3)&&s.some(g=>g.key<4&&g.position.distanceToSquared(d.point)<5**2)&&a(d.npc,50+d.index,d.id,null,!1,d);s.sort((d,g)=>d.key-g.key);for(let d=0;d<s.length;d++)for(let g=0;g<d;g++){let m=s[d],x=s[g];m.position.distanceToSquared(x.position)>3.5**2||(m.neighbors.push(x),x.neighbors.push(m),r.push(m,x))}for(let d of s)rb(d);for(let d=0;d<8;d++){let g=!1;for(let m=0;m<r.length;m+=2)ib(r[m],r[m+1],f)&&(g=!0);for(let m of s)m.static.length&&sb(m,f)&&(g=!0);if(!g)break}for(let d of s)d.id===2&&lb(d,e)}}return c.audit=()=>{let l={body:5,pole:5,board:5,fixture:5,basket:5};for(let h of s){let f=h.id===2?[...h.hull,...h.sticks]:h.hull;for(let u of f){for(let d of h.static)l.fixture=Qe(l.fixture,Tr(u,d));for(let d of h.neighbors)if(h.key<d.key){let g=d.id===2?[...d.hull,...d.sticks]:d.hull;for(let m of g){let x=u.part==="pole"||m.part==="pole"?"pole":u.part==="board"||m.part==="board"?"board":"body";l[x]=Qe(l[x],Tr(u,m))}}}if(h.id===2)for(let u of h.sticks)On.lerpVectors(u.a,u.b,.93),l.basket=Qe(l.basket,On.y-e(On.z)-.067)}return l},c.bodies=s,c.floor=e,c}var Ua=[.5,.63,.38,.55,.44,.65,.4,.57,.36,.52],db=[1,-1,-1,1,-1,1,1,-1,1,-1],bf=["#ffbcaf","#a3daff","#80f9ec","#ffe198"],r0=[0,40,70,100],pb=i=>Math.min(1,Math.max(0,i));function mb(i){let e=document.createElement("div");e.className="ride-contest",e.style.cssText='position:absolute;bottom:max(14%,5.2em);left:50%;transform:translateX(-50%);width:min(354px,88%);pointer-events:none;color:#eafaff;background:linear-gradient(130deg,#091c40ec,#071932dc);border:1px solid #a1dcff6b;box-shadow:0 5px 24px #00163e40;border-radius:16px;padding:10px 14px 5px;font:600 13px "Microsoft YaHei",sans-serif;',e.innerHTML='<div style="display:flex;gap:10px;align-items:center;height:18px"><span style="white-space:nowrap">\u661F\u5149\u6293\u62CD</span><div style="display:flex;flex:1;gap:3px"></div><strong style="text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;min-width:65px"></strong></div><canvas width="648" height="94" style="display:block;width:100%;height:auto"></canvas>';let[t,n]=e.children,s=n.getContext("2d"),r=t.lastElementChild,o=Ua.map(()=>{let h=document.createElement("i");return h.style.cssText="flex:1;border-radius:4px;height:5px;background:#55749675",t.children[1].append(h),h});i.append(e),s.scale(2,2);let a=new Path2D("M 0 -13 L 3.3 -3.3 L 12 0 L 3.3 3.3 L 0 13 L -3.3 3.3 L -12 0 L -3.3 -3.3 Z"),c=s.createLinearGradient(8,0,316,0);c.addColorStop(0,"#7edcf300"),c.addColorStop(.15,"#7edcf3a0"),c.addColorStop(.85,"#7edcf3a0"),c.addColorStop(1,"#7edcf300");function l(h,f,u,d,g,m){let x=d[h],p=x==null?"#94edff":bf[x],_=x==null?h+1+" / "+Ua.length:x===0?g:x===3?"\u5B8C\u7F8E +100":"\u547D\u4E2D +"+r0[x];r.textContent!==_&&(r.textContent=_,r.style.color=p,o.forEach((y,M)=>y.style.background=d[M]!=null?bf[d[M]]:M===h?"#fff":"#55749675")),s.clearRect(0,0,324,47),s.fillStyle=c,s.fillRect(8,23,308,2),s.fillStyle="#b4d8ff82";for(let y=22;y<315;y+=14)s.fillRect(y,21.5,1,5);s.save(),s.translate(f,24),s.fillStyle="#97ecff22",s.fillRect(-27,-15,54,30),s.fillStyle="#9de6ff50",s.fillRect(-17,-15,34,30),s.fillStyle="#ffe490ab",s.fillRect(-8,-15,16,30),s.strokeStyle=p,s.lineWidth=2,s.lineCap="round";for(let y of[-1,1])for(let M of[-1,1])s.beginPath(),s.moveTo(y*27,M*8),s.lineTo(y*27,M*15),s.lineTo(y*20,M*15),s.stroke();s.restore(),s.save(),s.translate(u,24);let v=x==null?"#ffdb62":bf[x];if(x==null){let y=s.createLinearGradient(-m*39,0,0,0);y.addColorStop(0,"#ffd96700"),y.addColorStop(1,"#ffd967ed"),s.fillStyle=y,s.beginPath(),s.moveTo(0,-4),s.lineTo(-m*39,0),s.lineTo(0,4),s.fill()}s.shadowBlur=14,s.shadowColor=v,s.fillStyle=v,s.fill(a),s.scale(.45,.45),s.fillStyle="white",s.fill(a),s.restore()}return{tray:e,draw:l}}function o0(i,e){let t=i===4?50:30,n=t/Ua.length,s=mb(e),r=[],o=0,a=-1,c=0,l="",h=-1;function f(u,d,g){let m=u>=t||g.done;if(s.tray.hidden=m||u<0,!s.tray.hidden){let x=Math.min(Ua.length-1,Math.floor(u/n)),p=db[x],_=Ua[x]*280+22,v=pb((u/n-x-.05)/.9),y=22+280*(p===1?v:1-v);if(x>a){for(let T=0;T<x;T++)r[T]??=0;a=x}if(d.press&&r[x]==null){let T=Math.abs(y-_),A=T<=8?3:T<=17?2:T<=27?1:0;l=(y-_)*p<0?"\u592A\u65E9\u4E86":"\u592A\u665A\u4E86",r[x]=A,o+=r0[A],c=y}let M=Math.floor(u*90);(h!==M||d.press)&&(s.draw(x,_,r[x]==null?y:c,r,l,p),h=M)}g.score=o,g.stat=o+" \u5206\u3000\xB7\u3000"+Math.ceil(Math.max(0,t-u))+" s",g.hint="\u91D1\u661F\u5165\u6846\u6309\u52A8\u4F5C\u952E \xB7 \u6BCF\u9897\u4E00\u6B21 \xB7 \u5DE6\u53F3\u73AF\u89C6"}return{update:f,destroy(){s.tray.remove()}}}async function gb(){let i=new Wo,e=ve("world"),t=new Cl({canvas:e,antialias:!0,powerPreference:"high-performance"});t.toneMapping=kc,t.toneMappingExposure=1.04,t.autoClear=!1;let n=Hm(i,t),s=await _m(i,n),r=Vm(i,s),o=xm(s),a=s0(s),c=Am(i,s),l=Cm(i,s.shTex),h=Rm(i,n,H,li),f=new Gt(52,1,.09,1e3),u=[],d=new Set,g=new Set,m=new Set,x=-1,p=0,_=performance.now(),v=null,y=0,M={};for(let w of["step","ice","park","win"]){let B=new Audio(window.PARK_DATA?.[w]||"./audio/"+w+".mp3");B.loop=w!=="win",B.preload="auto",B.volume=0,M[w]=B}let T=Array.from({length:4},()=>{let w=new Audio(window.PARK_DATA?.impact||"./audio/impact.mp3");return w.preload="auto",w.preservesPitch=!1,w}),A=-2;function R(w){let B=w.reaction;if(!B||B.heard||b.mute||(B.heard=!0,p-A<.155))return;A=p;let X=T[w.i];X.volume=_e(.24+B.strength*.83),X.playbackRate=[1,1.09,.94,1.03][w.i]*(w.run?.g.id===3?1.11:1)*(B.fall?1:1.25),X.currentTime=.06,X.play().catch(()=>{})}let b={players:u,hq:!0,paused:!1,live:null,mute:!1,play:re,home:k,clear:U,enter:Z,warp:j,resize:W,sound:L,async pose(){if(this.live){this.live.stop(),this.live=null;return}let w=++y,{startPose:B}=await import(new URL(window.PARK_DATA?.pose||"./pose/live.js",location.href).href),X=await B();if(w!==y||!u.length){X.stop();return}this.live=X}},S=qm(b),C=b.lan=Jm(b,S,i,s);function L(){for(let w of["park","step","ice"]){let B=M[w];b.mute||!u.length?B.pause():B.paused&&B.play().catch(()=>{})}if(b.mute&&M.win.pause(),b.mute||!u.length)for(let w of T)w.pause()}function F(){if(b.mute)return;let w=Le(0,...u.map(X=>!X.run&&X.pos.y<.05?Ye(X.groundSpeed):0)),B=Le(0,...u.map(X=>X.run&&!X.done&&X.state?.speed||0));M.park.volume=b.paused?.2:.83,M.step.volume=b.paused?0:Qe(.58,.26*w),M.step.playbackRate=_e(.74+.17*w,.8,1.65),M.ice.volume=b.paused?0:_e(B*.041,0,.72),M.ice.playbackRate=_e(.78+B*.027,.7,1.53)}function H(){b.mute||(M.win.volume=.34,M.win.currentTime=0,M.win.play().catch(()=>{}))}function U(){d.clear(),g.clear(),m.clear(),v=null}let P=bh.flat().concat(["ShiftLeft","Space","Numpad8","Numpad4","Numpad5","Numpad6","Numpad0","Numpad1","Numpad7"]);window.addEventListener("keydown",w=>{if(!(w.altKey||w.ctrlKey||w.metaKey)){if(w.code==="Escape"&&!w.repeat){S.pause();return}if(w.code==="KeyL"&&C.online&&!w.repeat){ve("roomChip").click();return}if(w.code==="KeyM"&&!w.repeat&&u.length){S.map();return}if(!b.paused){if(!u.length){w.code==="Enter"&&!w.repeat&&!w.target.closest("button")&&ve("go").click();return}if(/^Digit[0-4]$/.test(w.code)&&!w.repeat&&u.length>1){let B=Number(w.code.at(-1))-1;B<u.length&&(x=x===B?-1:B,v=null,W());return}if(w.code==="KeyZ"&&!w.repeat){for(let B of u)(x<0||B.i===x)&&Sr(B,B.lens===4?0:4);return}if(w.code==="KeyC"&&!w.repeat){for(let B of u)(x<0||B.i===x)&&Sr(B,((B.lens||0)+1)%4);return}P.includes(w.code)&&(w.preventDefault(),!w.repeat&&!d.has(w.code)&&g.add(w.code),(!w.repeat||d.has(w.code))&&d.add(w.code))}}}),window.addEventListener("keyup",w=>{d.delete(w.code),m.add(w.code)}),window.addEventListener("blur",()=>{U(),u.length&&!b.paused&&!C.online&&S.pause()});function O(w){return u.find(B=>{if(B.pane.el.hidden)return!1;let X=B.pane.el.getBoundingClientRect();return w.clientX>=X.left&&w.clientX<X.right&&w.clientY>=X.top&&w.clientY<X.bottom})}e.onwheel=w=>{if(b.paused||w.ctrlKey)return;let B=O(w);B&&(Qm(B,w.deltaY),w.preventDefault())},e.onpointerdown=w=>{let B=O(w);!B||B.run&&!B.lens||b.paused||(v=B,e.setPointerCapture(w.pointerId))},e.onpointermove=w=>{v&&(v.lens?(v.orbit-=w.movementX*.006,v.elevation=_e(v.elevation+w.movementY*.004,-.23,.67)):v.run||(v.pan=_e(v.pan-w.movementX*.005,-Ve,Ve),v.pitch=_e(v.pitch+w.movementY*.004,-.36,.93)))},e.onpointerup=e.onpointercancel=()=>v=null;function z(w){let B=w.net?0:w.i,X=navigator.getGamepads?.()[B],fe=bh[B],pe=["Numpad8","Numpad4","Numpad5","Numpad6","Numpad0","Numpad1","Numpad7"],Pe=(E,V=d)=>V.has(fe[E])||B===3&&V.has(pe[E]),Ge=E=>!!X?.buttons[E]?.pressed,et=E=>{let V=X?.axes[E]||0;return Ye(V)>.18?V:0};w.pad=!!X;let N={slow:d.has("ShiftLeft")||Ge(4),x:_e(+Pe(3)-Pe(1)+et(0),-1,1),y:_e(+Pe(0)-Pe(2)-et(1),-1,1),held:Pe(4)||Ge(0),press:Pe(4,g)||Ge(0)&&!w.a,release:Pe(4,m)||!Ge(0)&&w.a,quit:Pe(5,g)||Ge(1)&&!w.b,view:Pe(6,g)||Ge(3)&&!w.c,jump:B===0&&g.has("Space")||Ge(2)&&!w.d};return w.a=Ge(0),w.b=Ge(1),w.c=Ge(3),w.d=Ge(2),N}function W(){let w=innerWidth,B=innerHeight,X=x<0?u.length:1;document.body.classList.toggle("split",X>1);let fe=Qe(devicePixelRatio,b.hq?1.55:1,Math.sqrt((b.hq?X>1?18e5:23e5:93e4)/(w*B)));t.setPixelRatio(fe),t.setSize(w,B,!1),f.aspect=w/B,f.updateProjectionMatrix();for(let pe of u){pe.pane.el.hidden=x>=0&&pe.i!==x,pe.focus=x===pe.i;let Pe=X===4||X===3&&pe.i>0||X===2&&w/B>=1.65,Ge=X>2||X===2&&!Pe,et=Pe?(X===3?pe.i-1:pe.i%2)*Math.floor(w/2):0,N=Ge&&(X===3?pe.i>0:pe.i>=X/2)?Math.floor(B/2):0,E=Pe?et?w-et:Math.floor(w/2):w,V=Ge?N?B-N:Math.floor(B/2):B;pe.rect={x:et,y:B-N-V,w:E,h:V},Object.assign(pe.pane.el.style,{left:et+"px",top:N+"px",width:E+"px",height:V+"px"}),pe.camera.aspect=E/V,pe.camera.updateProjectionMatrix()}}window.addEventListener("resize",W);let Q=[];function ee(w){let B=Dn[w],X=Wi(w,B),fe=new Gt(61,1,.045,1e3),pe=Mi(i,s.shTex),Pe=go(B);fe.layers.enable(w+1),i.add(X.root,...Pe),Pe.forEach(N=>N.visible=!1);let Ge={};try{Ge=JSON.parse(localStorage.getItem("aurora:player"+w))||{}}catch{}let et={i:w,color:B,person:X,camera:fe,pos:ne(),gear:Pe,shade:pe,records:Ge,stamps:new Set(Object.keys(Ge).map(Number))};return zl(et),et}function re(w){x=-1,U(),ve("home").hidden=!0,ve("guide").hidden=!1,ve("pause").hidden=!1,document.body.classList.toggle("split",w>1),C.online&&(p=C.now());for(let B=0;B<w;B++){let X=C.online?C.id:B,fe=Q[X]??=ee(X);u.push(fe),fe.net=C.online,fe.peers=C.online?C.peers:[],fe.person.root.visible=!0,fe.first=!1,fe.lens=0,fe.tracking=null,fe.won=fe.stamps.size===8,fe.pane=Xm(fe,S.map),j(fe)}u.forEach(B=>j(B)),W(),L(),w>1&&li("\u6309 M \u6253\u5F00\u5730\u56FE\uFF0C\u9009\u62E9\u300C\u5168\u5458\u4E00\u8D77\u73A9\u300D")}function k(){x=-1,C.leave(),y++,b.live?.stop(),b.live=null;for(let w of u)q(w),w.person.root.visible=!1,w.shade.visible=!1;u.length=0,ve("panes").innerHTML="",ve("home").hidden=!1,ve("guide").hidden=ve("pause").hidden=!0,document.body.classList.remove("split"),U(),L(),W()}function q(w){w.run&&(w.run.key&&!w.done&&C.drop(w.run.key),w.run.contest?.destroy(),w.run.sim.destroy?.()),w.reaction=null,w.safety=0,w.gear.forEach(B=>B.visible=!1),w.run=w.done=w.state=null,w.talk=0,w.dialogue="",w.friend=!1,w.speed=0,w.person.root.rotation.set(0,0,0)}function j(w,B){q(w),w.pos.set(B?B.x:0,0,B?B.z:16.7);let X=(w.i-(w.net?1.5:(u.length-1)*.5))*1.03;B?.id===6?(w.pos.x+=1.25,w.pos.z+=X):w.pos.x+=X,w.mode="idle",w.turn=0,w.spin=0,w.pan=0,w.tracking=null,w.acceleration=0,w.motion={},w.groundSpeed=0,w.soles=null,w.near=B||null,w.pitch=.016,w.jump=0,w.yaw=B?.id===7?Ve:0,s.collide(w.pos),w.person.root.position.copy(w.pos)}function G(w,B){return w.id<=2&&B.first}function Z(w,B,X=null){j(w,B);let fe=B.id===4||B.id===5,pe=X?C.fromStamp(X.start):p+(fe?0:2.7),Pe=Le(0,pe-p);w.run={g:B,wait:Pe,start:pe,key:X?.key,advanced:0,pov:G(B,w),sim:r.start(B.id,w.i,pe),contest:X&&fe?o0(B.id,w.pane.el):null}}function ae(w,B){let X=w.run.g.id;(X===4||X===5)&&(w.person.root.position.copy(w.pos),w.person.root.rotation.set(0,0,0),w.person.update("idle",p,0,0),w.camera.position.copy(w.pos).add(ne(0,2.4,4)),w.camera.lookAt(w.pos.clone().add(ne(0,1,0)))),w.reaction=null,w.done={score:B.score,time:p},w.run.key&&C.finish(w.run.key,B.score),(w.records[X]==null||(X>5?B.score>w.records[X]:X<4?B.score<w.records[X]:w.run.contest&&B.score>w.records[X]))&&(w.records[X]=B.score),w.stamps.add(X);try{localStorage.setItem("aurora:player"+w.i,JSON.stringify(w.records))}catch{}H(),w.stamps.size===8&&!w.won&&li("P"+(w.i+1)+" \u96C6\u9F50\u4E86 8 \u679A\u5370\u7AE0\uFF0C\u6210\u4E3A\u6781\u5149\u6E7E\u63A2\u9669\u5BB6\uFF01"),w.won=w.stamps.size===8}function me(w,B,X){B.view&&(Sr(w,0),w.first=!w.first);let fe=w.speed,pe=w.pos.y>.015,Pe=_e(w.pan*(1-wt(-X*13)),-X*4.3,X*4.3);w.pan-=Pe,w.spin=Yt(w.spin,B.x,1-wt(-X*(pe?5:13)));let Ge=fe>2.8?2.01:2.39;w.yaw+=Pe-w.spin*X*Ge;let et=_e(w.spin-Pe/Le(.001,X*Ge),-1,1),N=B.y*(B.y>0?B.slow?1.52:5.3:B.slow?1.18:2.4),E=pe?1.2:fe*N<0?11:B.y?5.2:8.9,V=(N-fe)*(1-wt(-X*E));w.speed=fe+_e(V,-16*X,13*X),w.acceleration=Yt(w.acceleration,(w.speed-fe)/Le(.001,X),1-wt(-X*12)),B.jump&&w.pos.y<.01&&(w.jump=4.6),w.jump-=12*X;let se=-Ie(w.yaw),le=-Oe(w.yaw),ie=w.frameX=w.pos.x,be=w.frameZ=w.pos.z;w.pos.x+=se*w.speed*X,w.pos.z+=le*w.speed*X,w.pos.y=Le(0,w.pos.y+w.jump*X),w.pos.y===0&&(w.jump=0),s.collide(w.pos,.565);let ue=rt(w.pos.x-ie,w.pos.z-be)/Le(X,1e-4);X>0&&ue<.045&&(w.speed=0),w.groundSpeed=Math.sign(w.speed)*Qe(ue,Ye(w.speed)),w.near=Lt.find(De=>rt(De.x-w.pos.x,De.z-w.pos.z)<4.25);let Ee=s.crowd.find(De=>De.npc.root.position.distanceTo(w.pos)<3.6);if(w.friend=!!Ee,B.press){if(w.near)return Z(w,w.near),Ae(w,{},0);w.talk=p+(Ee?3.5:1.2),w.dialogue=Ee?ff[s.crowd.indexOf(Ee)%ff.length]:""}w.person.root.position.copy(w.pos),w.person.root.rotation.set(0,w.yaw,0),w.turn=et,w.motion={activity:-1,air:w.pos.y,brake:Le(0,-B.y),tuck:Le(0,B.y),acceleration:w.acceleration},w.shade.rotation.set(-Ve/2,0,0),w.shade.visible=!0,w.shade.position.set(w.pos.x,.036,w.pos.z),w.shade.material.opacity=Le(.18,.52-w.pos.y*.26);let we=w.pos.clone().add(ne(0,w.first?1.59:1.46,0)),xe=w.first?0:4.45,Se=ne(se*Oe(w.pitch),-Ie(w.pitch),le*Oe(w.pitch)),He=we.clone().addScaledVector(Se,-xe);if(He.y=Le(.65,He.y+(w.first?0:.45)),!w.first){let De=ne();for(let Ce=1;Ce<=18;Ce++){De.lerpVectors(we,He,Ce/18);let Ze=De.x,K=De.z;if(s.collide(De,.17),Ye(De.x-Ze)+Ye(De.z-K)>.001){He.lerpVectors(we,He,Le(.049,(Ce-1.12)/18));break}}}w.camera.position.copy(He),w.camera.lookAt(we.clone().addScaledVector(Se,w.first?4:2.2)),w.camera.fov=w.first?74:62,w.camera.updateProjectionMatrix()}function he(w,B){let X=rt(w.pos.x-w.frameX,w.pos.z-w.frameZ);w.groundSpeed=Math.sign(w.speed)*Qe(Ye(w.groundSpeed),X/Le(.001,B)),w.speed||(w.motion.acceleration=w.acceleration=0);let fe=w.mode=w.pos.y>.05?"jump":Ye(w.groundSpeed)>2.7?"run":Ye(w.groundSpeed)>.17?"walk":w.talk>p?"wave":"idle";if(b.live&&w.i===0&&fe==="idle"&&b.live.update(w.person)){w.person.root.rotation.y+=Ve;return}w.person.update(fe,p,w.groundSpeed,w.turn,w.motion)}function Ae(w,B,X){let fe=w.run,pe=fe.g.id;if(B.quit)return j(w,fe.g),me(w,{x:0,y:0},0);if(w.done&&!fe.key&&B.press&&p-w.done.time>.4)return Z(w,fe.g),Ae(w,{},0);if(w.done)return;fe.wait=Le(0,fe.start-p);let Pe=fe.wait<=0&&X>0,Ge=Pe?B:{x:0,y:0},et=(E,V,se)=>{Bl(w,E);let le=fe.sim.update(E,V,se,w.reaction);return le.impact&&w.impact(le.impact),le},N;if(fe.key&&Pe&&(pe<4||pe>=6)){let E=Math.min(480,Math.floor((p-fe.start)*120+1e-5)-fe.advanced);if(E<=0&&w.state)B.press&&(fe.pendingPress=!0),B.release&&(fe.pendingRelease=!0),N=w.state;else{for(let V=0;V<E;V++){let se={...Ge,press:V===0&&(Ge.press||fe.pendingPress),release:V===0&&(Ge.release||fe.pendingRelease)};if(fe.advanced++,N=et(1/120,se,fe.start+fe.advanced/120),N.done)break}E>0&&(fe.pendingPress=fe.pendingRelease=!1)}}if(N||(N=et(fe.key?0:Pe?X:0,Ge,p)),fe.contest&&fe.contest.update(p-fe.start,Ge,N),w.state=N,w.mode=N.mode,w.turn=Ge.x||0,w.person.root.position.copy(N.position),w.person.root.rotation.set(N.tilt||0,N.yaw,N.roll||0,"YXZ"),w.motion={activity:pe,air:N.air||0,brake:Le(0,-Ge.y),tuck:Le(0,Ge.y)},(pe!==2&&pe!==3||N.done)&&w.person.update(N.mode,p,N.speed||0,w.turn,w.motion),w.shade.visible=pe<=3||pe>=6,w.shade.position.copy(N.ground||N.position),w.shade.position.y+=.035,w.shade.material.opacity=.54,pe<3){let E=w.gear[pe];E.visible=!0,E.position.copy(N.ground),E.position.y+=N.air,E.rotation.copy(w.person.root.rotation),w.shade.rotation.set(-Ve/2+(N.tilt||0),N.yaw,0,"YXZ")}else w.shade.rotation.set(-Ve/2,0,0);B.view&&pe<=2&&(Sr(w,0),fe.pov=!fe.pov),fe.pov&&(N.camera.copy(N.position).add(ne(0,pe===2?1.29:.765,.08)),N.target.y+=pe===2?.64:.16),w.camera.position.copy(N.camera),w.camera.lookAt(N.target),w.camera.fov=pe<3?(fe.pov?74:63)+N.speed*.56:58,w.camera.updateProjectionMatrix(),N.done&&ae(w,N)}function te(w){p+=w,n.update(p),s.update(p,w,u),r.animate(p);for(let B of u){let X=b.paused?{x:0,y:0,held:!1}:z(B);B.run?Ae(B,X,w):me(B,X,w)}C.update(w,p),o(w,u),r.contacts(u,C.peers,w);for(let B of u)B.run?!B.done&&[2,3].includes(B.run.g.id)&&(B.motion.impact=B.reaction,B.person.update(B.state.mode,p,B.state.speed||0,B.turn,B.motion),B.reaction?.fall&&B.run.pov&&Sr(B,1)):he(B,w);c(p,w,u),a(u,C.peers,w);for(let B of u)e0(B,w,s,u),R(B);C.labels(),l(p,w,u),h(p,u,C),g.clear(),m.clear()}function I(){if(t.setScissorTest(!1),t.setViewport(0,0,innerWidth,innerHeight),t.clear(),u.length){for(let w of u){if(w.pane.el.hidden)continue;let{x:B,y:X,w:fe,h:pe}=w.rect;(w.run?.pov||!w.run&&(w.first||!w.lens&&w.camera.position.distanceTo(w.pos.clone().add(ne(0,1.5,0)))<.96))&&(w.person.root.visible=!1);for(let Ge of s.signs)Ge.visible=!w.run&&Ge.position.distanceTo(w.camera.position)>5.45;let Pe=t0(w,s);if(n.reflect(w.camera,(u.length===1||x>=0)&&b.hq&&(!w.run||[3,4,5].includes(w.run.g.id))),t.setViewport(B,X,fe,pe),t.setScissor(B,X,fe,pe),t.setScissorTest(!0),t.render(i,w.camera),w.person.root.visible=!0,Pe)for(let Ge of Pe)Ge.visible=!0;w.pane.draw(p,u,b.live)}t.setScissorTest(!1)}else{f.position.set(-21+Ie(p*.076)*2.5,8.8+Ie(p*.106)*.65,32+Oe(p*.076)*1.1),f.lookAt(-5,10.6,-30),f.fov=innerWidth<innerHeight?71:55,f.updateProjectionMatrix();for(let w of s.signs)w.visible=!1;n.reflect(f,b.hq),t.render(i,f)}}function de(w){let B=_e((w-_)/1e3,1e-4,.126);if(_=w,!b.paused||C.online){if(C.online){let fe=C.now();B=_e(fe-p,0,.15),fe>p+B&&(p=fe-B)}b.live&&!b.live.active&&(b.live=null);let X=Math.max(1,Math.ceil(B/.032));for(let fe=0;fe<X;fe++)te(B/X);C.after(),I()}F(),requestAnimationFrame(de)}W(),te(0),I(),ve("loading").hidden=!0,location.search.includes("qa=1")&&(window.__park={app:b,land:s,scene:i,renderer:t,clearance:a,simulate:te,render:I,menus:S,step(w){for(let B=0;B<Math.round(w*60);B++)te(1/60);I()}}),_=performance.now(),requestAnimationFrame(de)}gb().catch(i=>{console.error(i),ve("loading").lastElementChild.textContent="\u65E0\u6CD5\u8F7D\u5165\u4E50\u56ED \xB7 "+i.message});})();
