// Independent reference obtained by rotating the original Blender exports
// into view space and measuring their precise bounds with Three.js.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {readFile} from 'node:fs/promises';
import {createGame,WIDTH,HEIGHT} from '../src/rules.js';

const loader=new GLTFLoader();
const models=new Map();
for(const u of createGame().units){
  if(models.has(u.type))continue;
  const file=await readFile(new URL('../public/models/'+u.type+'.glb',import.meta.url));
  const {scene,animations}=await loader.parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
  models.set(u.type,{scene,clip:animations[0]});
}

export function instance(u){
  const {scene,clip}=models.get(u.type);
  const body=scene.clone(true),root=new T.Group();
  root.add(body);root.scale.setScalar(1.065);
  root.rotation.y=u.team==='blue' ? .57 : -1.06;
  root.position.set((u.x-(WIDTH-1)/2)*2.6,.064,(u.z-(HEIGHT-1)/2)*2.6);
  const mixer=new T.AnimationMixer(body);
  const anim=mixer.clipAction(clip);
  anim.setLoop(T.LoopOnce,1);anim.clampWhenFinished=true;anim.play();
  return {root,body,pose(t){mixer.setTime(t*clip.duration);root.updateMatrixWorld(true)}};
}

export function measure(root,yaw,tilt){
  const frame=new T.Group();
  frame.rotation.set(tilt,-yaw,0,'XYZ');
  frame.position.y=-.94*Math.cos(tilt);
  frame.add(root);
  frame.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(frame,true);
  frame.remove(root);root.updateMatrixWorld(true);
  return {x:(box.min.x+box.max.x)/2,y:-box.max.y};
}

export function deployment(yaw,tilt){
  return Object.fromEntries(createGame().units.map(u=>{
    const model=instance(u);
    model.pose(0);
    return [u.id,measure(model.root,yaw,tilt)];
  }));
}
