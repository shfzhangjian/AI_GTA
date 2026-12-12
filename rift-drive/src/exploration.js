import * as T from 'three';
import {vec} from './world.js';

// The three recovery contracts share a world, but ask for different ways of moving.
const layout=[
  [[0,2,-420],[420,2,0],[-420,2,420]],
  [[280,10,-280],[-420,10,-140],[140,10,420]],
  [[-280,180,-420],[350,149,280],[-420,224,350]]
];
const colors=[0xffc93a,0x53eaff,0xff80f5];
const verbs=['驾驶超跑收集金色核心','机甲靠近蓝色核心后按 E','驾驶战机掠过紫色核心'];
const labels=['极速','重装','天穹'];

export function createExploration(scene,fx,audio,say){
  const root=new T.Group();scene.add(root);root.visible=false;
  const gem=new T.OctahedronGeometry(1),cage=new T.EdgesGeometry(gem);
  const ring=new T.TorusGeometry(1.65,.045,6,36);
  const core=new T.MeshBasicMaterial({color:new T.Color(1.86,2.36,2.5)});
  const nodes=layout.flatMap((row,mode)=>{
    const color=new T.Color(colors[mode]).multiplyScalar(2.3);
    const shell=new T.MeshBasicMaterial({color});
    const lines=new T.LineBasicMaterial({color});
    return row.map(([x,y,z])=>{
      const marker=new T.Group();
      marker.position.set(x,y,z);marker.scale.setScalar([1.42,4.2,10.6][mode]);
      const crystal=new T.Mesh(gem,core),wire=new T.LineSegments(cage,lines),orbit=new T.Mesh(ring,shell);
      crystal.scale.set(.55,1.09,.55);wire.scale.set(1.17,1.62,1.17);
      marker.add(crystal,wire,orbit);
      root.add(marker);
      return {mode,pos:marker.position,marker,orbit,wire,done:false};
    });
  });
  function reset(g){
    for(const n of nodes){n.done=false;n.marker.visible=true}
    g.nodes=nodes;g.cores=0;g.contract='';g.closest=null;g.nextMode=null;root.visible=false;
  }
  function update(g,activate=false){
    if(g.progress!==3||g.end)return;
    root.visible=true;
    let best=Infinity,nearest=null;
    const {form,p,time}=g;
    for(const n of nodes){
      if(n.done)continue;
      n.marker.rotation.y=time*.84;
      n.orbit.rotation.x=.96+Math.sin(time*1.4)*.42;
      n.wire.rotation.y=-time*1.8;
      const d=n.pos.distanceTo(p),match=form===n.mode;
      if(match&&g.t===1&&d<([13,55,38][form])&&(form!==1||activate)){
        n.done=true;n.marker.visible=false;g.cores++;
        fx.burst(n.pos,3.5,true,false);fx.wave(n.pos,32,colors[form]);
        audio.event(g.cores===9?'win':'gate');g.energy=100;
        say(g.cores===9?'全核心共鸣  ·  无限推进已解锁':labels[form]+'核心回收   '+g.cores+' / 9',2.1);
        continue;
      }
      const score=d+(match?0:5000);
      if(score<best){best=score;nearest=n}
    }
    g.closest=nearest;
    g.waypoint=nearest?.pos||null;
    g.nextMode=nearest?.mode;
    g.contract=!nearest?'九核集齐  ·  无限推进':form===nearest.mode?verbs[form]:
      '按 '+(nearest.mode+1)+' 切换形态，继续回收';
  }
  return {reset,update};
}
