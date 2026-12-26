import * as T from 'three';
import {clamp} from './soil.js';
const tmp=new T.Vector3(),caster=new T.Raycaster();

export class View{
  constructor(){
    this.camera=new T.PerspectiveCamera(31,1,1.6,3100);
    this.target=new T.Vector3();this.zoom=1;
  }
  home(s){
    this.s=s;this.zoom=1;this.reveal=null;
    this.side=false;this.sideBlend=0;this.transition=null;this.saved=null;
    this.pitch=innerWidth<innerHeight?1.31:([1.166,.908,.878,.824,.746,.798,1.422,1.43,.902,.915][s.kind]||1.385);
    this.yaw=innerWidth<innerHeight?Math.PI/2+.02:s.wall||s.window?0:.047;
    if(s.tyre){this.pitch=1.28;this.yaw=innerWidth<innerHeight?1.57:.05}
    this.target.set(0,s.tyre?s.floorAt(0,0)-3:s.kind?s.height*.79:19,0);
    this.fit();this.pose();
    this.full={yaw:this.yaw,pitch:this.pitch,target:this.target.clone()};
  }
  sideView(now,on){
    if(on===this.side||!this.s.tyre)return;
    const frame={yaw:this.yaw,pitch:this.pitch,zoom:this.zoom,target:this.target.clone()};
    if(on)this.saved=frame;
    const r=this.s.radius;
    const distance=r*Math.max(6.05,4.64*innerHeight/innerWidth);
    this.sideScale=this.base/distance;
    const dest=on?{yaw:-.47,pitch:.17,zoom:this.base/distance,target:new T.Vector3(0,r,0)}:this.saved;
    this.side=on;this.reveal=null;
    this.transition={now,frame,dest,blend:this.sideBlend};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)this.glide(now+2);
  }
  finish(now){
    this.side=false;this.transition=null;this.sideBlend=0;
    if(!this.full||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const angle=this.yaw-this.full.yaw;
    this.reveal={time:now,from:this.target.clone(),zoom:this.zoom,pitch:this.pitch,
      angle:Math.atan2(Math.sin(angle),Math.cos(angle))};
  }
  glide(now){
    if(this.transition){
      const {now:start,frame:a,dest:b,blend}=this.transition;
      const t=clamp((now-start)/.82),u=t*t*t*(10+t*(-15+6*t));
      this.zoom=a.zoom*Math.pow(b.zoom/a.zoom,u);
      this.pitch=a.pitch+(b.pitch-a.pitch)*u;
      this.yaw=a.yaw+Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw))*u;
      this.sideBlend=blend+((this.side?1:0)-blend)*u;
      this.target.lerpVectors(a.target,b.target,u);
      if(t>=1)this.transition=null;
      this.pose();return true;
    }
    const a=this.reveal;if(!a)return false;
    const t=clamp((now-a.time-.18)/1.85);
    const blend=t*t*t*(10+t*(-15+6*t));
    this.zoom=Math.pow(a.zoom,1-blend);
    this.target.lerpVectors(a.from,this.full.target,blend);
    this.yaw=this.full.yaw+(1-blend)*a.angle+.094*Math.sin(Math.PI*blend);
    this.pitch=a.pitch+(this.full.pitch-a.pitch)*blend;
    if(t===1)this.reveal=null;
    this.pose();return true;
  }
  fit(){
    const {s,camera:c}=this,w=innerWidth,h=innerHeight;
    c.clearViewOffset();c.aspect=w/h;c.updateProjectionMatrix();
    let top=document.querySelector('#status').getBoundingClientRect().bottom+8;
    const bottom=h-Math.min(h*.205,document.querySelector(s.tyre?'#repair':'#dock').offsetHeight+(h<540?12:44));
    const cy=(top+bottom)*.5;
    const k=Math.tan(T.MathUtils.degToRad(c.fov*.5));
    const cw=w*.485,ch=(bottom-top)*(this.s.kind===0?.49:.536);
    let fit=0;
    const sn=Math.sin(this.yaw),cs=Math.cos(this.yaw),a=Math.sin(this.pitch),b=Math.cos(this.pitch);
    for(let x of [-s.width/2,s.width/2])for(let z of [-s.depth/2,s.depth/2])for(let y of [-this.target.y,s.height-this.target.y]){
      const dx=x*cs-z*sn,depth=x*sn+z*cs;
      const dy=y*b-depth*a,dz=depth*b+y*a;
      fit=Math.max(fit,dz+h*.5/k*Math.max(Math.abs(dx)/cw,Math.abs(dy)/ch));
    }
    if(s.tyre){
      // The tyre is round. Fitting its bounding box includes two empty
      // corners above the shoulders and makes the tread needlessly small.
      fit=0;
      for(let i=0;i<=96;i++)for(const z of [-s.depth*.5,s.depth*.5]){
        const x=(i/96-.5)*s.width,y=s.floorAt(x,0)-this.target.y;
        const dx=x*cs-z*sn,depth=x*sn+z*cs;
        const dy=y*b-depth*a,dz=depth*b+y*a;
        fit=Math.max(fit,dz+h*.5/k*Math.max(Math.abs(dx)/cw,Math.abs(dy)/ch));
      }
    }
    this.base=fit;
    c.setViewOffset(w,h,0,h*.5-cy+h*(s.kind===0?.01:s.wall||s.window?.006:.043),w,h);
  }
  pose(){
    const {camera:c,pitch,yaw,zoom,base,target}=this;
    if(this.s.tyre){
      // Follow the smooth casing, not every groove under the focal point.
      const R=this.s.radius,r=R-this.s.loss;
      const top=this.s.axle+Math.sqrt(Math.max(0,r*r-target.x*target.x))-3;
      // Keep the ground line fixed while the axle lowers in profile.
      const magnification=(this.sideScale||zoom)/zoom;
      const lower=this.side&&!this.transition?Math.min(1,magnification**1.54):1;
      this.target.y=top+(R*.99*lower-top)*this.sideBlend+(this.s.focusLift||0)*clamp((zoom-1.4)/1.7)*(1-this.sideBlend);
    }
    const r=Math.max(39,base/zoom),v=Math.cos(pitch)*r;
    c.position.set(target.x+v*Math.sin(yaw),target.y+Math.sin(pitch)*r,target.z+v*Math.cos(yaw));
    c.lookAt(target);c.updateMatrixWorld();
    document.querySelector('#ratio').textContent=zoom.toFixed(1)+'×';
  }
  ray(x,y){
    caster.setFromCamera({x:x/innerWidth*2-1,y:1-2*y/innerHeight},this.camera);
    return caster.ray;
  }
  at(x,y,level=this.target.y){
    const ray=this.ray(x,y),t=(level-ray.origin.y)/Math.min(-.02,ray.direction.y);
    return ray.at(t,new T.Vector3());
  }
  hit(x,y){
    const {s}=this;
    const ray=this.ray(x,y);
    if(ray.direction.y>=-.005)return null;
    const step=this.s.tyre?clamp(-ray.direction.y*.8,.12,.8):clamp(-ray.direction.y*.46,.055,.46);
    for(let top=s.height+1;top>=0;top-=step){
      const t=(top-ray.origin.y)/ray.direction.y;
      if(t<0)continue;
      ray.at(t,tmp);
      if(Math.abs(tmp.x)>s.width*.5||Math.abs(tmp.z)>s.depth*.5)continue;
      const level=s.floorAt(tmp.x,tmp.z);
      if(top<=level+.03)return tmp.clone();
    }
    return null;
  }
  clamp(){
    const {target,s}=this;
    target.x=clamp(target.x,-s.width*.5,s.width*.5);target.z=clamp(target.z,-s.depth*.5,s.depth*.5);
  }
  magnify(f,x=innerWidth*.5,y=innerHeight*.5){
    const start=this.at(x,y);
    this.zoom=clamp(this.zoom*f,this.side?.36:.65,Math.min(this.base/41,10));
    this.pose();
    const end=this.at(x,y);
    this.target.add(start.sub(end));
    if(this.zoom<=1.03&&f<1){this.target.x=0;this.target.z=0}
    this.clamp();this.pose();
  }
  pan(ax,ay,bx,by){
    const d=this.at(ax,ay).sub(this.at(bx,by));
    this.target.add(d);this.clamp();this.pose();
  }
  turn(dx,dy){
    this.yaw-=dx*.007;this.pitch=clamp(this.pitch+dy*.006,.152,1.569);
    this.pose();
  }
  screen(x,y,z){
    tmp.set(x,y,z).project(this.camera);
    return [(tmp.x*.5+.5)*innerWidth,(.5-tmp.y*.5)*innerHeight];
  }
}
