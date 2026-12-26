import {Matrix4} from 'three';

// Rigid glTF parts share vertex buffers between the two teams. Cache only
// distinct points, not their projected positions; every joint can move.
const vertices=new WeakMap();
function pointsFor(mesh){
  const attr=mesh.geometry.getAttribute('position');
  let points=vertices.get(attr);
  if(points)return points;
  const seen=new Set(),values=[];
  for(let i=0;i<attr.count;i++){
    const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i);
    const key=x+','+y+','+z;
    if(!seen.has(key)){seen.add(key);values.push(x,y,z)}
  }
  points=new Float32Array(values);
  vertices.set(attr,points);
  return points;
}

export function collectParts(body){
  const parts=[];
  body.traverse(mesh=>{if(mesh.isMesh)parts.push({mesh,points:pointsFor(mesh)})});
  return parts;
}

const projected=new Matrix4();
// Board camera is orthographic, so clip W is always 1. Scan the actual
// vertices after rendering. An elevated wing, a turning barrel or the
// intermediate pose of a transformation can all define the top edge.
export function projectBody(parts,viewProjection,w,h,groundClip=false){
  let left=Infinity,right=-Infinity,top=-Infinity;
  for(const {mesh,points} of parts){
    if(!mesh.visible)continue;
    const m=projected.multiplyMatrices(viewProjection,mesh.matrixWorld).elements;
    const world=mesh.matrixWorld.elements;
    for(let i=0;i<points.length;i+=3){
      const x=points[i],y=points[i+1],z=points[i+2];
      if(groundClip&&world[1]*x+world[5]*y+world[9]*z+world[13]<0)continue;
      const u=m[0]*x+m[4]*y+m[8]*z+m[12];
      const v=m[1]*x+m[5]*y+m[9]*z+m[13];
      if(u<left)left=u;
      if(u>right)right=u;
      if(v>top)top=v;
    }
  }
  if(top===-Infinity)return null;
  return {x:(1+(left+right)*.5)*w*.5, y:(1-top)*h*.5};
}

// Never push a bar to a different row. Only its width and the optional
// role icon change when nearby units compete for horizontal space.
export function placeBars(items,nodes,w,h,frustum){
  const scale=Math.max(.52,Math.min(1,w/1020,h/860,h*2.6/(frustum*72)));
  for(const p of items){
    const node=nodes[p.id];
    if(!p.visible){
      node.style.visibility='hidden';continue;
    }
    node.style.visibility='';
    let nearest=Infinity;
    for(const other of items){
      if(other===p||!other.visible||Math.abs(other.y-p.y)>25*scale)continue;
      nearest=Math.min(nearest,Math.abs(other.x-p.x)/scale);
    }
    const compact=nearest<86;
    const width=compact?Math.max(22,Math.min(56,nearest-6)):60;
    node.classList.toggle('compact',compact);
    node.style.width=width+'px';
    const gap=4*scale;
    // The track itself spans the container. The badge is outside the
    // flex flow and never moves its center, even on narrow displays.
    node.style.transform='translate3d(calc('+p.x+'px - 50%),calc('+(p.y-gap)+'px - 100%),0) scale('+scale+')';
  }
}
