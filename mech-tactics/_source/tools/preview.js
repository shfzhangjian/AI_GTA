// Reuse the actual in-game model poses and hangar lights. Render at a fixed time step.
import * as T from 'three';
import {Field} from '../src/field.js';
import {createGame,TYPES} from '../src/rules.js';
const width=1600,height=900;
const output=document.createElement('canvas');
output.width=width;output.height=height;
const ctx=output.getContext('2d');
const scene=new Field(document.createElement('canvas'));
scene.frame=()=>{};
async function init(){
  await scene.load(createGame().units);
  const camera=new T.OrthographicCamera(-6.4,6.4,3.6,-3.6,.1,45);
  scene.renderer.setPixelRatio(1);scene.renderer.setSize(width,height,false);
  const key=scene.stage.children.find(m=>m.isDirectionalLight&&m.castShadow);
  Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9});
  const models=Object.entries(scene.displays);
  for(const [i,[type,model]] of models.entries()){
    model.root.visible=true;
    model.root.position.x=(i%3-1)*4.06;
    if(i>=3)continue;
    const deck=scene.stageGroup.clone();
    deck.position.x=model.root.position.x;deck.scale.setScalar(.845);scene.stage.add(deck);
  }
  scene.stageGroup.visible=false;
  const background=ctx.createRadialGradient(800,420,20,800,400,900);
  background.addColorStop(0,'#23495f');background.addColorStop(.65,'#122a3f');background.addColorStop(1,'#091625');
  function text(str,x,y,size,color='#f1fcff',weight=800,align='center'){
    ctx.textAlign=align;ctx.fillStyle=color;ctx.font=weight+' '+size+'px "DIN Alternate","PingFang SC", sans-serif';ctx.fillText(str,x,y);
  }
  const clamp=x=>Math.min(1,Math.max(0,x));
  window.renderFrame=frame=>{
    const i=frame%180,group=frame<180?1:0;
    for(const [j,[,m]] of models.entries())m.root.visible=Math.floor(j/3)===group;
    const f=i/180,t=Math.PI*2*f,tilt=.305+.097*(1-Math.cos(t));
    const targetY=1.16+.157*Math.cos(t);
    camera.position.set(0,17*Math.sin(tilt)+targetY,17*Math.cos(tilt));camera.lookAt(0,targetY,0);
    ctx.fillStyle=background;ctx.fillRect(0,0,width,height);
    ctx.fillStyle='#55deff09';
    for(let j=0;j<width;j+=50)ctx.fillRect(j,0,1,height);
    for(let j=0;j<height;j+=50)ctx.fillRect(0,j,width,1);
    for(const [j,[type,model]] of models.slice(group*3,group*3+3).entries()){
      const k=clamp((i-15-6*j)/48)-clamp((i-105-6*j)/48);
      model.pose(k);
      model.root.rotation.y=.48+.68*Math.sin(t)+.05*(1-j);
      const x=800+model.root.position.x*125;
      const spec=TYPES[type];
      text('MX   /   0'+(group*3+j+1),x,728,18,'#5ee8fa');
      text(spec.name,x,781,39);
      text(spec.forms[0].mode,x-29,830,22,k<.5?'#ffcd54':'#9ac0d2',700,'right');
      text('⇄',x,830,28,'#d6edf7');
      text(spec.forms[1].mode,x+29,830,22,k>.5?'#ffcd54':'#9ac0d2',700,'left');
      ctx.fillStyle='#092438';ctx.fillRect(x-117,849,234,4);ctx.fillStyle='#49def4';ctx.fillRect(x-117,849,234*k,4);
    }
    scene.renderer.render(scene.stage,camera);ctx.drawImage(scene.el,0,0);
    text('机 变 前 线',800,83,45,'#f1fbff',950);
    text('S H I F T    F R O N T',800,115,18,'#4ee5fc');
    ctx.fillStyle='#73eaff57';ctx.fillRect(66,67,558,2);ctx.fillRect(976,67,558,2);
    return output.toDataURL('image/png').split(',')[1];
  }
}
init().catch(err=>console.error(err));
