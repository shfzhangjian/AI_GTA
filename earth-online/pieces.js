import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {FACTIONS,TYPES} from './simulation.js';

const PI=Math.PI;
const hull=new T.BoxGeometry(1,1,1,12,1,1);
const hp=hull.attributes.position;
for(let i=0;i<hp.count;i++){
  const x=hp.getX(i),upper=hp.getY(i)>0;
  const taper=x>.20?Math.max(.056,1-((x-.20)/.31)**1.42):x<-.36?1+(x+.36)*1.5:1;
  hp.setZ(i,hp.getZ(i)*taper*(upper?1:.65));
  if(!upper)hp.setX(i,x*.924);
}
hull.computeVertexNormals();
const shapes={hull,
  block:new T.BoxGeometry(),round:new RoundedBoxGeometry(1,1,1,1,.12),
  disk:new T.CylinderGeometry(.5,.5,1,12),glass:new T.SphereGeometry(.5,14,9),
  taper:new T.CylinderGeometry(.35,.5,1,10),rim:new T.TorusGeometry(.48,.047,6,20),
  shield:new T.CylinderGeometry(.41,.5,1,8)
};
const coal='#202827',boots='#342f26',steel='#68726e',nickel='#b2b4a3',fabric='#656647',web='#908665';
const dark='#2e3735',visor='#2f5459',orange='#ff9d39',ceramic='#bdbda6';
const group=()=>new T.Group();
// Bake rigid parts into one draw call. Articulated parts have their own local pivot.
export function assembly(build){
  const bits=[];
  const transform=new T.Object3D();
  function piece(kind,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    let geom=shapes[kind].clone();
    if(geom.index)geom=geom.toNonIndexed();
    transform.position.set(x,y,z);transform.rotation.set(rx,ry,rz);
    transform.scale.set(w,h,d);transform.updateMatrix();
    geom.applyMatrix4(transform.matrix);
    const count=geom.attributes.position.count;
    const rgb=new T.Color(color),colors=new Float32Array(count*3);
    for(let i=0;i<count;i++)rgb.toArray(colors,i*3);
    geom.setAttribute('color',new T.BufferAttribute(colors,3));
    bits.push(geom);
  }
  build(piece);
  const mesh=new T.Mesh(mergeGeometries(bits),new T.MeshStandardMaterial({vertexColors:true,roughness:.74,metalness:.11}));
  mesh.castShadow=true;mesh.receiveShadow=true;
  return mesh;
}
function soldier(team){
  const root=group();
  const body=assembly(p=>{
    p('taper',fabric,0,.415,0,.18,.215,.225);
    p('round','#494f3f',.024,.45,0,.175,.155,.221);
    p('round',fabric,-.092,.452,0,.103,.18,.164);
    p('round',web,-.14,.462,0,.032,.128,.138);
    p('round',boots,0,.346,0,.178,.04,.206);
    p('disk','#453d34',.008,.562,0,.111,.105,.118);
    p('glass','#393d31',.015,.61,0,.148,.162,.146);
    p('round',visor,.08,.616,0,.046,.049,.133);
    p('round','#91bdb5',.105,.627,0,.005,.009,.109);
    p('glass',fabric,.003,.665,0,.184,.113,.188);
    p('round',web,.038,.65,0,.143,.023,.177);
    p('block',team,-.078,.671,0,.014,.019,.102);
    for(const k of [-1,1]){
      p('round',dark,0,.606,k*.079,.071,.09,.035);
      p('round',web,.085,.445,k*.056,.047,.12,.039);
      p('round',fabric,.017,.48,k*.123,.092,.139,.088,0,0,.55);
      p('round',team,.024,.463,k*.123,.096,.026,.093,0,0,.55);
      p('round',fabric,.115,.431,k*.112,.188,.074,.068,0,k*.31,.16);
      p('round',dark,.184,.461,k*.082,.079,.061,.058);
      p('round',web,.09,.372,k*.057,.047,.063,.071);
    }
    p('round',dark,.205,.478,0,.32,.082,.108);
    p('round',steel,.283,.495,0,.207,.065,.11);
    p('block',team,.294,.50,.057,.121,.019,.008);
    p('block',team,.294,.50,-.057,.121,.019,.008);
    p('disk',coal,.412,.486,0,.052,.117,.052,0,0,PI/2);
  });
  root.add(body);
  for(const sign of [-1,1]){
    const leg=assembly(p=>{
      p('round',fabric,0,-.082,0,.106,.178,.097);
      p('round',web,-.014,-.092,sign*.038,.087,.089,.05);
      p('round','#535a45',-.011,-.223,0,.082,.164,.084);
      p('round',dark,.031,-.171,0,.064,.084,.085);
      p('round',boots,.01,-.301,0,.132,.072,.09);
    });
    leg.position.set(0,.342,sign*.058);leg.name='leg'+sign;root.add(leg);
  }
  return root;
}
function armor(team){
  const root=group();
  const base=assembly(p=>{
    p('round',fabric,0,.206,0,1.32,.249,.75);
    p('round','#797959',0,.314,0,1.35,.135,.77);
    p('round',fabric,.51,.344,0,.35,.17,.675,0,0,-.23);
    for(const k of [-1,1]){
      p('round',coal,0,.158,.397*k,1.46,.309,.192);
      p('round',fabric,-.02,.329,.411*k,1.49,.092,.21);
      for(let i=-3;i<=3;i++){
        p('disk',steel,.183*i,.155,.5*k,.181,.03,.181,PI/2);
        p('disk',dark,.183*i,.155,.517*k,.116,.017,.116,PI/2);
        p('disk',nickel,.183*i,.155,.532*k,.038,.02,.038,PI/2);
        p('block',web,.19*i,.336,.522*k,.176,.073,.023);
      }
      p('round',team,-.39,.391,.409*k,.29,.03,.163);
      p('round','#ffe4ac',.70,.354,.413*k,.067,.055,.108);
    }
    for(let i=0;i<6;i++)p('block',dark,-.62+i*.04,.387,0,.019,.021,.53);
  });
  const turret=assembly(p=>{
    p('shield',dark,0,.411,0,.59,.076,.589);
    p('shield','#898768',0,.525,0,.885,.218,.703,0,.38);
    p('round',team,-.229,.547,0,.153,.074,.682);
    p('disk',steel,-.084,.657,-.061,.242,.059,.242);
    p('round',dark,.085,.673,.131,.146,.125,.145);
    p('round',visor,.154,.684,.131,.021,.052,.122);
    p('disk',coal,.574,.534,0,.10,.731,.10,0,0,PI/2);
    p('disk','#606751',.40,.532,0,.175,.335,.171,0,0,PI/2);
    p('disk',team,.91,.534,0,.105,.056,.105,0,0,PI/2);
    p('disk',dark,-.26,.864,.165,.016,.553,.016);
  });
  root.add(base,turret);return root;
}
function aircraft(team){
  const root=group();
  root.add(assembly(p=>{
    p('glass',steel,0,0,0,1.84,.331,.436);
    p('glass',visor,.25,.112,0,.658,.26,.328);
    p('round',nickel,-.08,.033,0,.62,.055,.33);
    for(const k of [-1,1]){
      p('round',steel,-.112,.001,k*.558,.486,.085,1.10,0,k*.487);
      p('round',team,-.318,.018,k*.948,.339,.084,.145,0,k*.487);
      p('round',dark,-.62,.139,k*.163,.34,.282,.061,k*.32,0,.38);
      p('round',team,-.662,.235,k*.196,.262,.048,.071,k*.32,0,.38);
      p('disk',dark,-.267,0,k*.585,.24,.51,.24,0,0,PI/2);
      p('disk',steel,-.53,0,k*.585,.211,.06,.21,0,0,PI/2);
      p('disk',team,-.566,0,k*.585,.159,.02,.159,0,0,PI/2);
    }
  }));
  return root;
}
function structure(type,team){
  const root=group();
  root.add(assembly(p=>{
    const scale=type==='outpost'?1.04:type==='hq'?1.05:type==='factory'?.96:.74;
    const w=scale*2,d=scale*1.75;
    p('round','#6d695c',0,.075,0,w+.21,.15,d+.26);
    p('block','#41473e',0,.20,0,w,.187,d);
    p('block',type==='hq'?'#aca489':'#8b8874',0,.515,0,w-.058,.53,d-.07);
    p('block',dark,0,.812,0,w+.03,.082,d+.04);
    p('block',team,0,.78,0,w+.026,.032,d+.045);
    for(const k of [-1,1]){
      p('block',steel,k*(scale-.059),.52,0,.12,.62,d);
      for(const m of [-1,1])p('round',coal,k*(scale-.055),.5,m*(d/2-.052),.135,.78,.142);
      for(let i=0;i<6;i++)p('block',visor,k*(scale+.01),.577,(i-2.5)*.20,.03,.191,.17);
      p('block',coal,0,.43,k*d/2,.39,.53,.035);
      p('block',team,0,.705,k*d/2,.394,.026,.06);
    }
    if(type==='outpost'){
      p('round','#718998',-.24,1.088,0,1.15,.5,1.36);
      p('block',visor,-.24,1.144,0,1.17,.18,1.39);
      p('block',team,-.24,1.31,0,1.23,.051,1.4);
      p('disk',nickel,-.45,1.74,.21,.058,1.1,.058);
      p('block',team,-.14,2.19,.21,.626,.33,.044);
      for(let i=0;i<5;i++)p('round',steel,.645,1.019,i*.271-.54,.391,.299,.253);
      for(const k of [-1,1])p('block',team,.923,.52,k*.616,.231,.61,.053);
    }else if(type==='hq'){
      p('round','#817f68',-.15,1.026,0,1.38,.358,1.31);
      p('block','#27474c',-.15,1.105,0,1.41,.121,1.34);
      p('block','#c2b498',-.15,1.23,0,1.52,.092,1.43);
      p('block',team,-.16,1.28,0,.24,.014,.64);
      p('block',team,-.16,1.28,0,.64,.014,.24);
      p('disk',steel,-.68,1.825,-.421,.057,1.27,.057);
      p('block',team,-.359,2.199,-.421,.603,.32,.023);
      for(let i=0;i<3;i++)p('round',dark,.779,.98,.61-i*.52,.301,.225,.403);
    }else if(type==='factory'){
      for(const sign of [-1,1]){
        p('block',dark,.02,.463,sign*d*.5,1.33,.648,.082);
        for(let i=0;i<6;i++)p('block',steel,.02,.21+i*.09,sign*(d*.5+.05),1.23,.069,.051);
      }
      for(let i=0;i<11;i++)p('block',steel,0,.889,i*.154-.77,1.89,.071,.076);
      p('block',team,.55,.944,0,.26,.029,1.56);
      for(let i=0;i<2;i++){
        p('disk',steel,-.54,1.091,-.47+i*.573,.344,.55,.344);
        p('disk',orange,-.54,1.28,-.47+i*.573,.35,.114,.35);
        p('disk',coal,-.54,1.38,-.47+i*.573,.29,.03,.29);
      }
    }else if(type==='reactor'){
      for(const dir of [-1,1]){
        p('taper',ceramic,.324*dir,1.151,0,.709,.68,.719);
        p('disk',dark,.324*dir,1.496,0,.547,.076,.547);
        p('disk',team,.324*dir,1.536,0,.425,.017,.425);
        p('disk',steel,.324*dir,1.049,0,.695,.102,.695);
      }
    }else{
      p('disk',nickel,0,1.34,0,.08,1.09,.08);
      for(let i=0;i<4;i++)p('block',i%2?orange:steel,0,1.1+i*.235,0,.58,.049,.061);
    }
  }));
  return root;
}
function vessel(type,team){
  const root=group();
  const deck=type==='carrier',small=type==='cutter';
  const L=deck?4.65:small?1.65:3.04,W=deck?1.49:small?.55:.82,H=deck?.46:small?.21:.34;
  const pale='#c5d3d9',navy='#384f64',blue='#728998',light='#a1b5bf';
  root.add(assembly(p=>{
    p('hull',navy,0,H*.15,0,L,H*.91,W);
    p('hull',team,0,H*.6,0,L*.995,.045,W);
    p('hull',blue,0,H*.79,0,L,H*.37,W);
    p('hull',pale,0,H*.98,0,L,.045,W);
    p('hull',navy,0,H+.021,0,L*.98,.038,W*.94);
    const x=deck?-.36:small?-.12:.04,z=deck?.56:0,b=deck?.46:small?.39:.58;
    if(deck){
      p('round',light,-.035,H+.044,0,4.52,.137,1.66);
      p('block','#40576a',-.049,H+.121,0,4.41,.025,1.55);
      for(const k of [-1,1]){
        p('block',pale,-.049,H+.141,k*.73,4.35,.01,.028);
        p('block','#fac570',-.065,H+.143,-.15+k*.297,4.29,.012,.022);
        for(let i=0;i<11;i++)p('block',team,-2.03+i*.39,H+.082,k*.84,.132,.058,.038);
      }
      for(let i=0;i<14;i++)p('block',pale,-2.04+i*.31,H+.148,-.15,.178,.014,.023);
      for(let i=0;i<4;i++)p('block',pale,1.94,H+.147,-.36+i*.14,.29,.012,.061);
      for(let i=0;i<3;i++){
        const xx=-1.84+i*.46;
        p('glass',light,xx,H+.199,-.57,.53,.106,.11);
        p('round',pale,xx-.042,H+.188,-.57,.142,.045,.32,0,.21);
        p('round',team,xx-.20,H+.24,-.57,.11,.106,.027);
      }
      p('block',team,1.34,H+.15,.45,.29,.016,.272);
      p('block',team,1.68,H+.15,.45,.14,.016,.272);
    }else{
      p('round',light,-L*.105,H+.107,0,L*.462,.174,W*.81);
      p('round',blue,-L*.135,H+.20,0,L*.369,.07,W*.76);
      for(let i=0;i<5;i++)p('block',pale,-L*.424+i*.058,H+.043,.02,.034,.019,W*.65);
      p('disk',blue,L*.268,H+.089,0,W*.53,.116,W*.53);
      p('glass',team,L*.268,H+.16,0,W*.34,.12,W*.34);
      for(const k of [-1,1])p('round',team,-L*.17,H+.163,W*.378*k,L*.25,.058,.042);
    }
    const Y=H+(deck?.14:.209);
    p('round',light,x,Y+.155,z,b*1.58,.317,b*.91);
    p('round',navy,x,Y+.347,z,b*1.62,.111,b*.95);
    p('block','#5bd3e4',x+b*.812,Y+.354,z,.016,.061,b*.82);
    p('round',pale,x,Y+.427,z,b*1.71,.053,b*1.04);
    p('taper',blue,x-.084,Y+.54,z,b*.69,.206,b*.69);
    p('disk',pale,x-.084,Y+.719,z,.041,.33,.041);
    p('block',team,x+.02,Y+.785,z,.216,.105,.026);
    if(!small){
      p('glass',pale,x+.20,Y+.573,z,.223,.226,.226);
      p('block',navy,x-.08,Y+.64,z,.048,.066,.64);
    }
  }));
  return root;
}
function wheelhouse(team){
  return assembly(p=>{
    for(const k of [-1,1]){
      p('block','#183445',k*.61,.018,-.85,.047,1.09,.087,0,0,k*.18);
      p('block','#90abba',k*.61,.018,-.803,.016,1.09,.022,0,0,k*.18);
      p('block',coal,k*.86,.009,-.85,.045,1.18,.08,0,0,k*.18);
      p('round','#1f3947',k*.30,-.339,-.697,.37,.163,.18,.21);
      p('round','#0d202d',k*.30,-.323,-.60,.32,.116,.012,.21);
      for(let i=0;i<11;i++)p('block',i%4?team:orange,k*(.174+i*.024),-.307,-.59,.014,.009+.009*(i%5),.01);
    }
    p('round','#284556',0,-.439,-.74,2.2,.179,.42);
    p('block','#95b6be',0,-.327,-.922,2.34,.045,.10);
    p('block',coal,0,.538,-.86,2.3,.152,.11);
  });
}
export function makeUnit(type,side,sea=false){
  const color=FACTIONS[side];
  if(type==='ranger')return soldier(color);
  if(type==='crawler')return armor(color);
  if(type==='wing')return aircraft(color);
  if(TYPES[type].ship)return vessel(type,color);
  const out=structure(type,color);
  if(sea)out.add(assembly(p=>{
    const r=TYPES[type].r*2+1.08;
    p('round','#415970',0,.022,0,r,.25,r*.9);
    p('round','#8ba3ad',0,.155,0,r*.98,.05,r*.87);
    for(const k of [-1,1])for(const j of [-1,1]){
      p('disk','#233842',k*r*.42,.04,j*r*.371,.31,.37,.31);
      p('disk',color,k*r*.42,.22,j*r*.371,.26,.06,.26);
    }
  }));
  return out;
}
export function instruments(type,side){
  const team=FACTIONS[side];
  if(TYPES[type].ship)return wheelhouse(team);
  if(type!=='ranger')return assembly(p=>{
    const flight=type==='wing';
    p('round',coal,0,-.479,-.68,1.62,.28,.25);
    p('round',steel,0,-.36,-.68,1.47,.043,.25);
    for(const k of [-1,1]){
      p('round',dark,k*.37,-.357,-.60,.38,.157,.15,.17);
      p('block',visor,k*.37,-.342,-.517,.32,.097,.008,.17);
      for(let i=0;i<8;i++)p('block',team,k*(.26+i*.028),-.333,-.509,.016,.008+.032*(i%4),.006,.17);
      p('block',dark,k*.68,-.04,-.82,.09,1.17,.107,0,0,k*(flight?.39:-.07));
      p('block',steel,k*.66,-.04,-.80,.031,1.17,.058,0,0,k*(flight?.39:-.07));
    }
    if(!flight)p('block',coal,0,.501,-.75,2,.193,.182);
  });
  const root=group();
  const device=assembly(p=>{
    p('round',coal,0,0,0,.143,.133,.512);
    p('round','#52594d',0,.012,-.092,.159,.15,.31);
    p('round',steel,0,.055,.052,.165,.104,.215);
    p('round',dark,0,.024,.183,.134,.122,.124);
    p('round','#141f22',0,.035,.249,.119,.089,.019);
    p('round',visor,0,.04,.26,.081,.047,.008);
    for(let i=0;i<5;i++)p('block',team,-.029+.014*i,.039,.266,.009,.02,.004);
    for(let i=0;i<9;i++)p('block',coal,0,.10,-.203+i*.029,.154,.018,.014);
    p('round',dark,0,.117,0,.117,.054,.122);
    for(const sign of [-1,1]){
      p('round',dark,sign*.052,.169,0,.021,.103,.054);
      p('round',nickel,sign*.060,.167,0,.01,.068,.036);
      p('round',team,sign*.081,.044,-.126,.006,.009,.148);
      for(let i=0;i<5;i++)p('block',coal,sign*.08,.011,-.067-i*.029,.009,.038,.013);
    }
    p('round',dark,0,.219,0,.113,.022,.055);
    p('round',coal,0,-.006,-.319,.11,.117,.19);
    p('round',steel,0,.001,-.39,.123,.128,.051);
    p('round',dark,0,-.05,-.178,.195,.11,.154);
    for(let i=0;i<4;i++)p('round','#4a493b',-.093,.004,-.147-i*.025,.046,.068,.021,.06,.1,-.26);
    p('round',web,-.149,-.136,-.115,.132,.133,.197,.36,-.78,-.28);
    p('round','#4d5744',-.221,-.216,-.010,.155,.17,.28,.54,-.72,-.4);
    p('round',dark,.023,-.097,.125,.146,.168,.165,-.4,.05,-.1);
  });
  root.add(device);
  return root;
}
export function flagPost(){
  const root=group();
  root.add(assembly(p=>{
    p('shield',dark,0,.074,0,.62,.152,.62);
    p('disk',steel,0,1,0,.05,1.93,.05);
    p('disk',nickel,0,1.97,0,.062,.04,.062);
  }));
  const flag=new T.Mesh(new T.PlaneGeometry(.93,.49,10,3),new T.MeshLambertMaterial({side:T.DoubleSide}));
  flag.position.set(.47,1.644,0);flag.castShadow=true;
  flag.name='banner';root.add(flag);
  return root;
}
