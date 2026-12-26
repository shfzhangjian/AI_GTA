// Run from the project after installation, then open the output with build.py in Blender.
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../..');
const modules=process.env.SWEEP_MODULES||path.join(root,'node_modules');
const bundle=require(path.join(modules,'esbuild')).buildSync({
  bundle:true,write:false,platform:'node',nodePaths:[modules],format:'cjs',
  stdin:{resolveDir:root,contents:`
    import * as T from 'three';
    import {Hand} from './tools.js';
    const scene=new T.Scene(),hand=new Hand(scene);
    const surface={id:'glass',kind:7,window:true,width:320,depth:190,cell:()=>0,floorAt:()=>0.1,
      soil:{water:[0],foam:[0],oil:[0]},uni:{swTool:{value:new T.Vector4()}}};
    const p={tool:'brush',active:true,range:1,x:-61,z:0,speed:.7,dirX:1,dirZ:0,stroke:1,u:.5,time:0};
    let right=0;
    for(let i=0;i<48;i++){
      p.time+=1/60;p.x+=i<34?2.7:-1.7;p.dirX=i<34?1:-1;
      hand.update(surface,p,null,.15,true);hand.finish(surface,p,1/60,true);
      if(i===32)right=p.brushX-p.x;
    }
    const handle=hand.parts[2];hand.group.updateMatrixWorld(true);
    const coord=(x,y,z)=>[x-p.x,-z,y],vec=new T.Vector3(),parts=[];
    for(const m of handle.children){
      const a=m.geometry.attributes.position;
      const verts=Array.from({length:a.count},(_,i)=>{
        vec.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);
        return coord(vec.x,vec.y,vec.z);
      });
      parts.push({verts,faces:Array.from(m.geometry.index?.array||verts.keys()),rgb:m.material.color.toArray(),
        rough:m.material.roughness,metal:m.material.metalness});
    }
    const brush=hand.brush,col=brush.mesh.geometry.attributes.color;
    const curves=brush.hairs.map((h,i)=>({
      rgb:[col.getX(i),col.getY(i),col.getZ(i)],
      points:brush.nodes.map((a,j)=>[...coord(a.getX(i),a.getY(i),a.getZ(i)),brush.nodes[0].getW(i)*(1-.59*(j/(brush.nodes.length-1))**1.7)]),
      pressure:p.tips[i].pressure,flex:h.flex
    }));
    module.exports={curves,parts,right,left:p.brushX-p.x};
  `}
}).outputFiles[0].text;
const m={};new Function('module','require',bundle)(m,require);
const {curves,parts,right,left}=m.exports;
console.log({filaments:curves.length,contact:curves.filter(a=>a.pressure>0).length,parts:parts.length,right,left});
if(curves.length!==1050||curves.some(c=>c.points.length!==11||c.points.flat().some(x=>!Number.isFinite(x)))) throw Error('Invalid hair data');
fs.writeFileSync(path.join(__dirname,'pose.json'),JSON.stringify({curves,parts},(_,v)=>typeof v==='number'?Number(v.toFixed(6)):v));
