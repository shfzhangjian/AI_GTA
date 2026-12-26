import * as T from 'three';
import {clamp,TAU,randomSource,layer} from './soil.js';

const colors=[0xd9933b,0xfcd373,0xc47127,0xa4521d,0x492a19,0x824529,0xef8632,0x685033,0x603420,0xddd2aa,0xeee5d6,0xa19382,0x514840,0x38251d,0xcb4520,0x462f19];
const EPS=.001;
function chunks(seed,detail=1){
  const geo=new T.IcosahedronGeometry(1,detail),pos=geo.attributes.position,rng=randomSource(seed);
  const cache=new Map(),colors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),key=[x,y,z].join(".");
    if(!cache.has(key))cache.set(key,.64+rng()*.49+.09*Math.sin(x*6+y*3+z));
    const r=cache.get(key),tone=.57+.57*rng();
    pos.setXYZ(i,x*r,y*r,z*r);colors.push(tone,tone,tone);
  }
  geo.computeVertexNormals();
  const normals=geo.attributes.normal;
  for(let i=0;i<pos.count;i++){
    const n=new T.Vector3().fromBufferAttribute(normals,i);
    n.lerp(new T.Vector3().fromBufferAttribute(pos,i).normalize(),.42).normalize();
    normals.setXYZ(i,n.x,n.y,n.z);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));return geo;
}
function crumbMaterial(){
  // Small irregular pores perturb both albedo and normals, visible in macro view.
  const ctx=layer(128,128),rng=randomSource(590),image=ctx.createImageData(128,128);
  for(let k=0;k<image.data.length;k+=4){
    const n=156+99*rng();
    image.data[k]=image.data[k+1]=image.data[k+2]=n;image.data[k+3]=255;
  }
  ctx.putImageData(image,0,0);
  for(let i=0;i<420;i++){
    const x=rng()*128,y=rng()*128,r=.55+rng()**3*3.1;
    const gradient=ctx.createRadialGradient(x,y,.05,x,y,r);
    gradient.addColorStop(0,'rgba(15,8,2,.82)');gradient.addColorStop(1,'rgba(55,40,25,0)');
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  const tex=new T.CanvasTexture(ctx.canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;
  return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.09,vertexColors:true,roughness:.9});
}
const tmp=new T.Object3D(),color=new T.Color(),point=new T.Vector3();
function instance(g,mat,n,root){
  const m=new T.InstancedMesh(g,mat,n);m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);return m;
}
function finish(m){
  m.visible=m.count>0;
  if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
}

export class Grains{
  constructor(scene,audio){
    this.root=new T.Group();scene.add(this.root);this.audio=audio;
    const mat=crumbMaterial();
    this.batch=[instance(chunks(93,0),mat,2000,this.root),instance(chunks(342,1),mat,2000,this.root),
      instance(chunks(192,3),mat,2000,this.root),instance(chunks(255,3),mat,2000,this.root)];
    const ctx=layer(64,64),fade=ctx.createRadialGradient(32,32,2,32,32,32);
    fade.addColorStop(0,'#231104e8');fade.addColorStop(.4,'#241107af');fade.addColorStop(1,'#2e130000');
    ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
    const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(ctx.canvas),transparent:true,opacity:.83,depthWrite:false});
    this.shadow=instance(new T.CircleGeometry(1,9),shade,2000,this.root);
    this.wind=instance(new T.CylinderGeometry(.045,.15,1,4),new T.MeshBasicMaterial({color:0xfffced,transparent:true,opacity:.47,depthWrite:false}),300,this.root);
    this.fx=[];
  }
  scatter(s){
    const rng=randomSource(s.seed+97),count=[1320,1160,1020,1010,990,930,1080,416,1030,1130,653,706,492,503][s.kind];
    s.parts=[];s.mass=0;
    const centers=Array.from({length:21},()=>[(rng()-.5)*s.width*.93,(rng()-.5)*s.depth*.88]);
    for(let i=0;i<count;i++){
      let x,z,floor;
      const seam=!s.kind&&i<count*.46;
      for(let j=0;j<45;j++){
        if(seam){
          const [kx,kz,w,d]=KEYBOARD.keys[Math.floor(rng()*67)];
          if(rng()<.6){x=kx+(rng()-.5)*w;z=kz+d*.5+rng()*2.64}
          else{x=kx+w*.5+rng()*2.63;z=kz+(rng()-.5)*d}
        }else if(rng()<.48){
          const [a,b]=centers[i%centers.length];x=a+(rng()+rng()-1)*28;z=b+(rng()+rng()-1)*20;
        }else{x=(rng()-.5)*s.width;z=(rng()-.5)*s.depth}
        x=clamp(x,-s.width/2+4,s.width/2-4);z=clamp(z,-s.depth/2+4,s.depth/2-4);
        floor=s.floorAt(x,z);
        if(!seam||floor<16.3)break;
      }
      const gap=s.kind===0&&floor<16.4;
      const fluff=(s.kind===1||s.kind===2)&&rng()<.13;
      const r=(gap?.22+rng()*.45:fluff?1.15+rng()*2.2:.31+rng()**2.5*(rng()<.19?3.13:1.65))*(s.window||s.wall?.52:1);
      const col=fluff?10+(rng()*3|0):s.window||s.wall?9+(rng()*5|0):rng()*colors.length|0;
      const scaleY=r*(.46+rng()*.49),scaleX=r*(.72+rng()*.61),scaleZ=r*(.57+rng()*.44);
      const weight=Math.sqrt(r)*(.84+rng()*.35);
      const a={x,y:floor+scaleY*.8,z,ox:x,oy:floor+scaleY*.8,oz:z,vx:0,vy:0,vz:0,spin:0,
        angle:rng()*TAU,roll:0,r,scaleY,scaleX,scaleZ,weight,body:fluff?.52:.72+.36*r,fluff,
        color:colors[col],mesh:r<.43?0:r<1.15?1:2+i%2,mode:0,active:false,t:0,heat:0,gap};
      a.initialAngle=a.angle;
      s.mass+=weight;s.parts.push(a);
    }
    s.left=s.mass;s.awake=false;
  }
  sound(s,type,a,p,power){
    if(!this.audio.ctx)return;
    point.set(a.x,a.y,a.z).project(p.camera);
    this.audio.particle({surface:s.id,type,pan:clamp(point.x,-1,1),size:clamp(a.r*.4),zoom:p.zoom,power:clamp(power)});
  }
  capture(s,a,p,mode,hand){
    a.mode=mode;a.t=0;a.active=true;s.left-=a.weight;
    if(mode===1){
      a.anchor=hand.tip.clone();a.path=hand.axis.clone();a.saved=p.range;
      this.sound(s,'suck',a,p,.34+a.r*.21);
    }
  }
  step(s,p,hand,dt){
    const {tool,range}=p,air=tool==='air',vac=tool==='vacuum',brush=tool==='brush';
    const wipe=tool==='cloth',blade=tool==='squeegee',jet=tool==='jet',foam=tool==='foam';
    const rad=range*(air?38:vac?32:brush?22:28);
    const cloth=s.kind===1||s.kind===2;
    const mx=s.width*.5-1,mz=s.depth*.5-1;
    let moving=false;
    for(const a of s.parts){
      if(a.mode===3)continue;
      if(a.mode===1){
        a.t+=dt*4.75;
        if(a.t>=1){a.mode=3;continue}
        const follow=vac&&hand.group.visible;
        if(follow){a.anchor.copy(hand.tip);a.path.copy(hand.axis)}
        const tip=follow?hand.tip:a.anchor,axis=follow?hand.axis:a.path;
        const travel=a.t*(29+11*a.t)*a.saved;
        a.x=tip.x+axis.x*travel;a.y=tip.y+axis.y*travel;a.z=tip.z+axis.z*travel;
        a.roll+=dt*25;moving=true;continue;
      }
      const dx=a.x-(brush?p.brushX??p.x:wipe?p.clothX:p.x),dz=a.z-(brush?p.brushZ??p.z:wipe?p.clothZ:p.z);
      // A loose grain may be pushed only by an intersecting strand. Test
      // the corresponding interval of the swept path at this physics step.
      const grid=hand.brush.contacts;
      const brushed=brush&&p.active&&!a.mode&&grid.hit(a,p.t0,p.t1);
      const dist2=dx*dx+dz*dz;
      const hit=brush?brushed:blade?Math.abs(dx*p.bladeXX+dz*p.bladeXZ)<p.bladeHalf&&Math.abs(dz*p.bladeXX-dx*p.bladeXZ)<2.8*range:
        wipe?Math.abs(dx*p.clothXX+dz*p.clothXZ)<p.clothHalf&&Math.abs(dz*p.clothXX-dx*p.clothXZ)<p.clothDepth:
        dist2<rad*rad;
      // A water tool has no contact patch. Only an actual impact can wake debris.
      const near=!a.mode&&p.active&&!foam&&!jet&&tool!=='spray'&&hit;
      if(!near&&!a.active)continue;
      const surface=a.mode?0:s.floorAt(a.x,a.z);
      const ground=surface+a.scaleY*.8;
      const inSlot=(!s.kind&&surface<17)||(s.id==='wood'&&surface<12)||(s.id==='stove'&&surface<17);
      const wet=s.soil.water[s.cell(a.x,a.z)];
      const mass=a.body*(1+wet*.43);
      if(near){
        const d=Math.sqrt(dist2)||.001,u=dx/d,v=dz/d,force=clamp((1-d/rad)*1.94);
        if(!a.active&&force>.3){p.hits++;a.active=true}
        a.active=true;
        if(vac){
          // Lift out of a well before accelerating sideways into the transparent throat.
          const free=(!s.kind&&a.y<21.8)? .18 : 1;
          const suction=(145+295*force)/Math.sqrt(mass);
          const rate=1-Math.exp(-dt*32*force);
          const twist=.25*clamp(d/9);
          a.vx+=((-u-v*twist)*suction*free-a.vx)*rate;
          a.vz+=((-v+u*twist)*suction*free-a.vz)*rate;
          const targetY=hand.tip.y+(.35-Math.min(1,d/rad))*2.8;
          const rise=clamp((targetY-a.y)*26,-215,185);
          a.vy+=(rise-a.vy)*clamp(rate*1.6);
          a.vy+=dt*2600*clamp(force*2);
          if(d<Math.max(3.85*range,Math.hypot(a.vx,a.vz)*dt)&&a.y>=hand.tip.y-3.5*range){
            this.capture(s,a,p,1,hand);p.hits++;moving=true;continue;
          }
        }else if(air){
          const turbulence=Math.sin(p.time*21+a.angle*3)*.25;
          const thrust=dt*force*1280/mass;
          a.vx+=(.75*u-v*turbulence+.63*p.pushX+.18*p.dirX)*thrust;
          a.vz+=(.75*v+u*turbulence+.63*p.pushZ+.18*p.dirZ)*thrust;
          a.heat+=dt*force;
          if(a.y<ground+.5&&force>.055&&a.heat>.017*mass){
            a.vy=((inSlot?238:68)+(inSlot?94:118)*force)/Math.sqrt(mass);
            a.heat=0;
          }
        }else if(brush){
          const t=p.tips[grid.hair];
          const relative=Math.hypot(grid.vx-a.vx,grid.vz-a.vz);
          const load=clamp(.23+.57*grid.force+.27*t.pressure);
          const speed=clamp(relative/145);
          const transfer=clamp((.33+.67*load)*(.42+dt*58)/mass);
          const vx=clamp(grid.vx,-284,284),vz=clamp(grid.vz,-284,284);
          a.vx+=(vx-a.vx)*transfer;a.vz+=(vz-a.vz)*transfer;
          a.filamentHits=(a.filamentHits||0)+1;
          // Compression stores energy in a strand trapped beside a crumb.
          // It can roll out on the return stroke or spring free on peeling.
          const caught=inSlot&&s.collision&&a.y<ground+1.3;
          if(caught&&p.speed>.03){
            a.hook=grid.hair;a.gripped=.083;a.hookStroke=p.stroke;
            a.tension=clamp((a.tension||0)+load*dt*(10+27*speed));
          }
          if(a.y<=ground+.35&&p.speed>.02){
            const flick=clamp(grid.vy,0,244)*load*.78+speed*(28+38*t.flex)*load;
            a.vy=Math.max(a.vy,flick/Math.sqrt(mass));
          }
        }else if(wipe){
          if(a.r<1.23&&p.speed>.08&&a.y-ground<1.6){
            this.capture(s,a,p,3,hand);p.hits++;a.active=false;continue;
          }
          a.vx+=dt*p.dirX*963*p.speed;a.vz+=dt*p.dirZ*963*p.speed;
        }else if(blade){
          a.vx+=(p.dirX*p.speed*258-a.vx)*clamp(dt*124);
          a.vz+=((p.dirZ*p.speed*258+(s.window||s.wall?42:0))-a.vz)*clamp(dt*124);
        }
        a.spin+=(a.vx*v-a.vz*u)*dt*.58;
      }
      if(a.gripped>0){
        const tip=p.tips?.[a.hook];
        if(brush&&p.active&&tip&&p.stroke===a.hookStroke&&!a.mode){
          a.gripped-=dt;
          const rise=Math.min(1,Math.max(0,tip.y-a.y)*.55);
          const tension=a.tension;
          if(tip.release>.25||rise>.25||tension>.68){
            const impulse=(tension*.8+.32*rise+.48*tip.release)*p.speed**.38;
            const spring=Math.sqrt(4940*Math.max(0,s.height-a.y+2));
            a.vy=Math.max(a.vy,Math.min(370,clamp(impulse*1.78)*spring/Math.sqrt(mass)));
            a.vx+=p.dirX*impulse*92;a.vz+=p.dirZ*impulse*92;
            a.gripped=a.tension=0;
          }
        }else a.gripped=0;
        if(a.gripped<=0)a.tension=0;
      }
      const friction=(a.y>ground+.3?1.15:(cloth?10:5.2))*(1+.69*wet);
      const decay=Math.exp(-friction*dt);
      if((s.window||s.wall)&&!vac&&(a.y>ground+.8||wet>.37))a.vz+=dt*(wet>.37?550:410);
      a.vx=clamp(a.vx*decay,-450,450);a.vz=clamp(a.vz*decay,-450,450);
      a.vy-=dt*2470;a.y+=a.vy*dt;
      a.angle+=a.spin*dt;a.spin=clamp(a.spin*decay,-18,18);
      a.roll+=dt*(a.vx+a.vz)*.055;
      let tx=a.x+a.vx*dt,tz=a.z+a.vz*dt;
      if(a.mode===0&&Math.abs(tx)<mx&&Math.abs(tz)<mz){
        const step=s.kind===0?.39:1.25,clearance=Math.max(ground,a.y)+step;
        // Resolve x and z separately so a side impact can slide along a key wall.
        if(s.floorAt(tx,a.z)+a.scaleY*.8>clearance){
          a.vx*=-.31;tx=a.x;
        }
        if(s.floorAt(tx,tz)+a.scaleY*.8>clearance){
          a.vz*=-.31;tz=a.z;
        }
      }
      a.x=tx;a.z=tz;
      if(!a.mode&&(Math.abs(tx)>=mx||Math.abs(tz)>=mz)){this.capture(s,a,p,2,hand)}
      const floor=(a.mode?0:s.floorAt(tx,tz))+a.scaleY*.8;
      if(a.y<=floor){
        if(a.vy<-82&&a.r>.47){
          this.sound(s,'bounce',a,p,-a.vy/260);
          p.hits++;
        }
        a.vy=a.vy<-62?-a.vy*(cloth?.13:.38):0;
        a.y=floor;
        if(!near&&Math.abs(a.vx)+Math.abs(a.vz)<2&&!a.vy&&!a.mode){
          a.active=false;a.vx=a.vz=a.spin=a.roll=0;
        }
      }
      if(a.mode===2){a.t+=dt*2.65;if(a.t>1)a.mode=3}
      if(a.active)moving=true;
    }
    s.awake=moving;
  }
  display(s,fade){
    const before=s.comparing;
    for(const m of [...this.batch,this.shadow])m.count=0;
    if(fade>0)for(const a of s.parts){
      if(!before&&a.mode===3)continue;
      const m=this.batch[a.mesh],f=before?1:fade*(1-clamp(a.t-.3)/.7);
      if(f<=EPS)continue;
      const x=before?a.ox:a.x,z=before?a.oz:a.z,y=before?a.oy:a.y;
      tmp.position.set(x,y,z);tmp.rotation.set(before?0:a.roll,before?a.initialAngle:a.angle,0);
      tmp.scale.set(a.scaleX*f,a.scaleY*f,a.scaleZ*f);tmp.updateMatrix();
      m.setMatrixAt(m.count,tmp.matrix);m.setColorAt(m.count++,color.setHex(a.color));
      if(a.mode&&!before)continue;
      const sy=s.floorAt(x,z);
      if(y-sy>8)continue;
      tmp.position.set(x+.22*a.r,sy+.09,z+.24*a.r);tmp.rotation.set(-Math.PI/2,0,a.angle);
      tmp.scale.set(a.scaleX*1.72*f,a.scaleZ*1.72*f,1);tmp.updateMatrix();
      this.shadow.setMatrixAt(this.shadow.count++,tmp.matrix);
    }
    for(const m of [...this.batch,this.shadow])finish(m);
  }
  fog(s,p,hand,dt){
    const rand=Math.random,fx=this.fx,vac=p.tool==='vacuum';
    if(p.active&&(vac||p.tool==='air')){
      const rate=69;
      for(let i=0;i<Math.floor(rate*dt+rand())&&fx.length<600;i++){
        const a=rand()*TAU,r=Math.sqrt(rand())*34*p.range;
        const x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;
        if(Math.abs(x)>s.width/2-1||Math.abs(z)>s.depth/2-1)continue;
        const b=new T.Vector3(x,s.floorAt(x,z)+.15,z);
        const tip=hand.tip.clone();
        if(!vac)tip.lerp(b,.46);
        fx.push({start:vac?b:tip,end:vac?tip:b,t:0,life:.1+rand()*.104});
      }
    }
    const {wind}=this;
    wind.count=0;
    const axis=new T.Vector3(),up=new T.Vector3(0,1,0);
    for(let i=fx.length-1;i>=0;i--){
      const a=fx[i];a.t+=dt/a.life;
      if(a.t>=1){fx[i]=fx.at(-1);fx.pop();continue}
      if(wind.count<300){
        tmp.position.lerpVectors(a.start,a.end,a.t);axis.subVectors(a.end,a.start).normalize();
        tmp.quaternion.setFromUnitVectors(up,axis);tmp.scale.set(1,4.8,1);tmp.updateMatrix();
        wind.setMatrixAt(wind.count++,tmp.matrix);
      }
    }
    finish(wind);
  }
}
