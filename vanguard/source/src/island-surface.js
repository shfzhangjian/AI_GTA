import * as T from 'three'
import {earthGrid} from './islands.js'
import {HALF_W,HALF_H} from './maps.js'

// Half-float filtering is core in WebGL 2. Keep the sign and the fractional
// part in the same channel so the contour stays smooth at first-person scale.
export function coastlineTexture({cols,rows,field}){
  const values=new Uint16Array(field.length)
  for(let i=0;i<field.length;i++)values[i]=T.DataUtils.toHalfFloat(field[i])
  const texture=new T.DataTexture(values,cols,rows,T.RedFormat,T.HalfFloatType)
  texture.magFilter=texture.minFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}

// The survey includes both endpoints. Sample between pixel centres to match
// CPU movement and placement. Beyond the playable area, fade to ocean.
export const islandShore=/* glsl */`
  uniform highp sampler2D coastProfile;
  float shoreAt(vec2 p){
    vec2 span=vec2(${HALF_W}.0,${HALF_H}.0);
    vec2 size=vec2(textureSize(coastProfile,0));
    vec2 uv=.5+.5*p/span*(1.-1./size);
    float metres=texture2D(coastProfile,uv).r;
    float outside=length(max(abs(p)-span,vec2(0.)));
    return metres+max(0.,outside-180.)*5.;
  }
`

// Render only tiles with land. Grid cells that twist get interior samples of
// the same bilinear surface used by the simulation, to keep feet on slopes.
// Shared edge normals are calculated with a one-cell overlap.
export function addRelief(root,{cols,rows,field,relief,banks},material){
  const dx=2*HALF_W/(cols-1),dz=2*HALF_H/(rows-1)
  const edgeX=Math.ceil(640/dx),edgeZ=Math.ceil(640/dz)
  const tile=48,tolerance=.095
  function index(i,j){
    return Math.max(0,Math.min(cols-1,i))+Math.max(0,Math.min(rows-1,j))*cols
  }
  function height(i,j){
    const outside=Math.hypot(Math.max(-i,i-cols+1,0)*dx,Math.max(-j,j-rows+1,0)*dz)
    return relief[index(i,j)]*Math.max(0,1-outside/138)
  }
  for(let y=-edgeZ;y<rows-1+edgeZ;y+=tile)for(let x=-edgeX;x<cols-1+edgeX;x+=tile){
    const nx=Math.min(cols-1+edgeX-x,tile),ny=Math.min(rows-1+edgeZ-y,tile)
    let dry=false
    for(let j=y;j<=y+ny&&!dry;j++)for(let i=x;i<=x+nx;i++){
      if(field[index(i,j)]<=1){dry=true;break}
    }
    if(!dry)continue
    const stride=nx+1,points=[],normals=[],triangles=[],earth=[]
    function vertex(i,j,h,u,v,disturbed=0){
      earth.push(disturbed)
      points.push(i*dx-HALF_W,h,j*dz-HALF_H)
      const n=1/Math.sqrt(1+u*u+v*v)
      normals.push(-u*n,n,-v*n)
    }
    for(let j=y;j<=y+ny;j++)for(let i=x;i<=x+nx;i++){
      vertex(i,j,height(i,j),(height(i+1,j)-height(i-1,j))/(2*dx),(height(i,j+1)-height(i,j-1))/(2*dz))
    }
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const a=i+j*stride,b=a+1,c=a+stride,d=c+1
      const left=x+i,top=y+j
      if(field[index(left,top)]>1&&field[index(left+1,top)]>1&&
         field[index(left,top+1)]>1&&field[index(left+1,top+1)]>1)continue
      const h=points[3*a+1],hx=points[3*b+1]-h,hz=points[3*c+1]-h
      const twist=points[3*d+1]-h-hx-hz
      const bank=banks?.get(left+top*cols)
      if(bank){
        const n=earthGrid,stride=n+1,start=points.length/3
        for(let v=0;v<=n;v++)for(let u=0;u<=n;u++){
          const k=u+stride*v,h=bank.height
          const west=u?1:0,east=u<n?1:0,north=v?1:0,south=v<n?1:0
          vertex(left+u/n,top+v/n,h[k],
            (h[k+east]-h[k-west])*n/(dx*(east+west)),
            (h[k+south*stride]-h[k-north*stride])*n/(dz*(north+south)),bank.earth[k])
          if(u&&v){
            const r=start+k
            triangles.push(r-stride-1,r-1,r-stride, r-1,r,r-stride)
          }
        }
      }else if(Math.abs(twist)<4*tolerance){
        triangles.push(a,c,b,c,d,b)
      }else if(Math.abs(twist)<=16*tolerance){
        const mid=points.length/3
        vertex(left+.5,top+.5,h+(hx+hz)*.5+twist*.25,(hx+twist*.5)/dx,(hz+twist*.5)/dz)
        triangles.push(a,c,mid, c,d,mid, d,b,mid, b,a,mid)
      }else{
        // A fan's maximum vertical error on a bilinear patch is |twist|/16.
        // Subdivide only the steepest cells to keep that below ten centimetres.
        const n=Math.ceil(Math.sqrt(Math.abs(twist)/(16*tolerance)))
        const first=points.length/3
        const sample=(u,v)=>vertex(left+u,top+v,h+u*hx+v*hz+u*v*twist,
          (hx+v*twist)/dx,(hz+u*twist)/dz)
        for(let v=0;v<=n;v++)for(let u=0;u<=n;u++)sample(u/n,v/n)
        for(let v=0;v<n;v++)for(let u=0;u<n;u++){
          const l=first+u+v*(n+1),r=l+n+1,m=points.length/3
          sample((u+.5)/n,(v+.5)/n)
          triangles.push(l,r,m, r,r+1,m, r+1,l+1,m, l+1,l,m)
        }
      }
    }
    if(!triangles.length)continue
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    g.setAttribute('earth',new T.Uint8BufferAttribute(earth,1,true))
    g.setIndex(triangles)
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,material)
    mesh.name='Island relief'
    mesh.receiveShadow=true
    root.add(mesh)
  }
}
