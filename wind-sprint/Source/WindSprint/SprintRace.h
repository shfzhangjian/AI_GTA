#pragma once
#ifdef __wasm__
extern "C" float sinf(float);
extern "C" float cosf(float);
extern "C" float atan2f(float,float);
extern "C" float sqrtf(float);
#else
#include <cmath>
#endif

#include "Captures.h"
namespace Sprint {
constexpr float Pi=3.14159265f, Step=1.f/120.f;
inline float minf(float a,float b){return a<b?a:b;}
inline float maxf(float a,float b){return a>b?a:b;}
inline float clamp(float a,float b=0,float c=1){return minf(c,maxf(a,b));}
inline float absf(float a){return a<0?-a:a;}
inline float mix(float a,float b,float f){return a+(b-a)*f;}
inline float smooth(float t){t=clamp(t);return t*t*(3-2*t);}
// Distances in metres. Columns are shared by collision, traversal queries and geometry.
enum Surface {Deck,Wall,Beam,Arch,Bar,Post};
struct Block { float x,d,w,l,top; Surface kind=Wall; float low=-12; };
constexpr Block city[]={
 {0,0,26,24,0,Deck},{0,0,68,68,-2.6f,Deck},
 {0,5,4,.62f,.89f},{-6,1,.64f,4,.89f},{6,0,1.25f,5,1.04f},
 {6,7,6,4,.95f,Deck},{7,8,3,.72f,1.85f},{-7,7,5,4,.48f,Deck},
 {-8,7,1.1f,3,1.50f},{0,-6,4,1.27f,1.03f},{4,-6,1.7f,2,.52f},
 {-6,-6,4,.52f,2.62f,Arch,1.53f},{-8,-6,.23f,.52f,2.62f,Post},{-4,-6,.23f,.52f,2.62f,Post},
 {9,-6,4,.14f,2.39f,Bar,2.25f},{7,-6,.16f,.32f,2.39f,Post},{11,-6,.16f,.32f,2.39f,Post},
 {0,22,24,16,.12f,Deck},{0,13,.64f,2.15f,.06f,Beam},
 {-6,17,4,.53f,2.72f,Arch,1.65f},{-8,17,.24f,.53f,2.72f,Post},{-4,17,.24f,.53f,2.72f,Post},
 {1,20,5,1.2f,1.15f},{-5,26,7,5,1.07f,Deck},{4,26,8,5,1.06f,Deck},
 {7,18,4,.14f,2.51f,Bar,2.37f},{5,18,.16f,.32f,2.51f,Post},{9,18,.16f,.32f,2.51f,Post},
 {-22,0,14,28,.15f,Deck},{-14,-2,2.18f,.58f,.08f,Beam},
 {-21,3,1.25f,6,1.18f},{-20,-6,7,.66f,1.04f},{-24,10,7,6,1.09f,Deck},
 {22,1,14,28,-.29f,Deck},{14,5,2.18f,.56f,-.06f,Beam},
 {20,5,4,5,.67f,Deck},{25,1,.65f,8,.61f},{19,-6,4,.78f,.57f},
 {0,-22,25,16,-.18f,Deck},{-7,-13,.6f,2.2f,-.08f,Beam},
 {-5,-22,.65f,8,.70f},{5,-23,5,.61f,.72f},{0,-17,3,3,.32f,Deck},
 {-22,23,13,13,-.25f,Deck},{22,23,13,13,.08f,Deck},{22,-22,13,13,-.50f,Deck},{-22,-22,13,13,-.50f,Deck},
 {-20,21,4,1.25f,.78f},{21,24,5,.65f,.96f},{23,-22,1.25f,6,.53f},{-23,-21,4,.64f,.39f},
 // Steps out of the lower courtyard, reachable from either side.
 {0,32.6f,6,2,-1.72f,Deck},{0,31,5,1.6f,-.82f,Deck},
 {0,-32.6f,6,2,-1.72f,Deck},{0,-31,5,1.6f,-.82f,Deck},
 {-32,0,2,5,-1.72f,Deck},{-30,0,2,5,-.82f,Deck},
 {32,0,2,5,-1.72f,Deck},{30,0,2,5,-.82f,Deck},
 {-1,9.12f,3,.49f,.56f},{-2, -18,4,.61f,.41f},{-25,4,.61f,4,.67f}
};
constexpr int blocks=sizeof(city)/sizeof(Block);
inline bool inside(const Block& b,float x,float d,float margin=0){
 return absf(x-b.x)<=b.w*.5f+margin&&absf(d-b.d)<=b.l*.5f+margin;
}
inline int support(float x,float d,float y,float margin=.045f){
 int result=-1;
 for(int j=0;j<blocks;j++){
  auto& b=city[j];
  if(b.top<=y+.001f&&inside(b,x,d,margin)&&(result<0||b.top>city[result].top))result=j;
 }
 return result;
}
inline float floorAt(float x,float d,float y){
 int k=support(x,d,y);return k<0?-20:city[k].top;
}
inline float duration(int m){return (Cap::tracks[m].n-1)/60.f;}
inline float rootValue(int m,float u,int k){
 auto& c=Cap::tracks[m];float t=clamp(u)*(c.n-1);int i=int(t);if(i>=c.n-1)i--;
 return mix(c.frames[i].data[k],c.frames[i+1].data[k],t-i)/4096;
}
inline float wrap(float a){while(a>Pi)a-=2*Pi;while(a<-Pi)a+=2*Pi;return a;}
inline float fract(float a){return a-int(a);}
enum Action {Start,Pause,Home,Restart,Leap,Traverse,Low,Trick};
enum Phase {Menu,Ready,Racing,Paused};
struct Probe {int id=-1; float distance=100,width=0,depth=0,rise=0,nx=0,nd=0;};
struct Race {
 Phase phase=Menu;
 float x=0,d=0,y=0,vx=0,vd=0,vy=0,heading=0,yaw=0,pitch=.28f;
 float axis=0,forward=0,run=0,grip=0,low=0,speed=0,stride=0,moveBlend=0;
 float anim=0,remainder=0,camY=0,coyote=.11f,buffer=0,airTime=0,fallFrom=0,land=0;
 bool grounded=true,releasedBar=false;
 int motion=-1,target=-1,queued=-1,events=0,completed=0,chain=0,best=0,standing=0;
 float u=0,speedScale=1,ox=0,od=0,oy=0,tx=0,td=0,ty=0,flow=0,actionYaw=0;
 void reset(Phase next){*this=Race{};phase=next;}
 void input(Action a){
  if(a==Home){reset(Menu);return;}
  if(a==Restart){reset(Racing);return;}
  if(a==Start||a==Pause){
   phase=(phase==Racing&&a==Pause)?Paused:Racing;axis=forward=grip=run=low=buffer=0;queued=-1;return;
  }
  if(phase==Racing){queued=a;buffer=.24f;}
 }
 void control(float side,float up,float sprint,float hold,float duck,float turn,float tilt){
  if(phase!=Racing)return;
  float mag=maxf(1,sqrtf(side*side+up*up));
  if(!hold)releasedBar=false;
  axis=side/mag;forward=up/mag;run=sprint;grip=hold;low=duck;
  yaw=wrap(yaw+clamp(turn,-3.14f,3.14f));pitch=clamp(pitch+tilt,-.05f,1.02f);
 }
 bool moving() const {return absf(axis)+absf(forward)>.05f;}
 float direction() const {return moving()?wrap(yaw+atan2f(axis,forward)):heading;}
 Probe probe() const {
  Probe hit;float angle=direction(),ax=sinf(angle),ad=cosf(angle);
  for(int k=0;k<blocks;k++){
   const auto& b=city[k];float rise=b.top-y;
   if(rise<.18f||b.low>y+2.7f||b.kind==Post)continue;
   for(int side=0;side<2;side++){
    float n=side?ax:ad;if(absf(n)<.694f)continue;
    float depth=side?b.w:b.l,width=side?b.l:b.w;
    float offset=side?b.x-x:b.d-d;
    float dist=offset*(n>0?1:-1)-depth*.5f;
    float lateral=(side?d-b.d:x-b.x)+(side?ad:ax)*maxf(0,dist)/absf(n);
    if(dist<-.14f||dist>2.44f||absf(lateral)>width*.5f-.23f||dist>=hit.distance)continue;
    hit={k,dist,width,depth,rise,side?(ax>0?1.f:-1.f):0.f,side?0.f:(ad>0?1.f:-1.f)};
   }
  }
  return hit;
 }
 int choice(Probe a,bool style=false) const {
  using namespace Cap;
  if(a.id<0)return -1;
  auto& b=city[a.id];
  if(b.kind==Bar)return releasedBar?-1:Hang;
  if(b.kind==Arch)return Duck;
  if(a.rise>1.18f)return -1;
  if(a.depth>1.55f)return Climb;
  if(a.rise<.71f)return StepOver;
  if(style&&a.depth<.96f)return DiveRoll;
  if(a.depth>.95f)return speed>4?RunningWide:Wide;
  if(speed>4.6f)return Speed;
  if(speed>2.45f)return Diving;
  return speed>1?Kong:Safety;
 }
 bool clearAt(float px,float pd,float py,int ignored=-1,float tall=2.07f) const {
  if(absf(px)>33.62f||absf(pd)>33.62f)return false;
  for(int j=0;j<blocks;j++){
   auto& b=city[j];
   if(j!=ignored&&b.top>py+.145f&&b.low<py+tall&&inside(b,px,pd,.265f))return false;
  }
  return true;
 }
 bool under() const {
  for(auto& b:city)if(b.kind==Arch&&inside(b,x,d,.29f)&&b.low>y)return true;
  return false;
 }
 void begin(int m,float ex,float ed,float ey,int id,float angle,float scale){
  motion=m;target=id;u=0;ox=x;od=d;oy=y;tx=ex;td=ed;ty=ey;
  actionYaw=angle;speedScale=scale;queued=-1;buffer=0;events|=1;
  vy=0;grounded=false;land=0;
 }
 bool traverse(Probe a,int m){
  using namespace Cap;
  if(m<0||a.distance>clamp(.89f+speed*.19f,.9f,1.96f))return false;
  auto& b=city[a.id];
  if(m==Hang&&a.distance>1.03f)return false;
  if(m==StepOver&&a.distance>1.08f)return false;
  float reach=a.distance+(m==Climb?.87f:m==Hang?-.46f:a.depth+(m==DiveRoll?2.31f:m==Duck?1.35f:m==Speed||m==RunningWide?1.26f:m==Diving?1.36f:m==Kong?1.10f:.8f));
  float across=a.nx!=0?cosf(direction()):sinf(direction());
  float lateral=across*maxf(0,a.distance)/maxf(.69f,sqrtf(maxf(0,1-across*across)));
  float ex=x+reach*a.nx+(a.nd!=0?lateral:0),ed=d+reach*a.nd+(a.nx!=0?lateral:0),ey=m==Climb?b.top:y;
  if(m!=Hang){
   ey=floorAt(ex,ed,ey+.15f);
   if(absf(ey-y)>1.21f||!clearAt(ex,ed,ey))return false;
  }
  for(int i=1;i<12;i++)if(!clearAt(x+(ex-x)*i/12,d+(ed-d)*i/12,maxf(y,ey),a.id))return false;
  begin(m,ex,ed,ey,a.id,atan2f(a.nx,a.nd),m==Hang?1:clamp(.98f+speed*.071f,.96f,1.38f));
  return true;
 }
 bool flourish(int m,float distance){
  float a=direction(),ex=x+sinf(a)*distance,ed=d+cosf(a)*distance;
  for(int i=1;i<=14;i++){
   float px=mix(x,ex,i/14.f),pd=mix(d,ed,i/14.f);
   if(!clearAt(px,pd,y)||absf(floorAt(px,pd,y+.1f)-y)>.2f)return false;
  }
  begin(m,ex,ed,y,-1,a,1.22f);return true;
 }
 void complete(){
  motion=target=-1;grounded=true;y=ty;land=0;standing=support(x,d,y+.12f);u=0;events|=2;
  ++completed;++chain;if(chain>best)best=chain;flow=2.1f;
  speed=moving()?minf(speed,run>0?5.8f:run<0?1.54f:3.3f):0;
  vx=sinf(heading)*speed;vd=cosf(heading)*speed;
 }
 void play(){
  using namespace Cap;
  int m=motion;
  float prev=u;u=clamp(u+Step*speedScale/duration(m));
  heading=wrap(heading+wrap(actionYaw-heading)*.24f);
  if(m==Hang){
   float t=smooth(u/.17f);x=mix(ox,tx,t);d=mix(od,td,t);
   if((!grip&&u>.165f)||queued==Leap){
    releasedBar=true;motion=target=-1;vy=queued==Leap?2.7f:0;grounded=false;coyote=0;y+=.46f;fallFrom=y;vx=vd=0;
    queued=-1;buffer=0;events|=2;completed++;flow=2;
   }else if(u>=1)u=.24f;
   return;
  }
  float end=rootValue(m,1,2);
  float t=end>.1f?clamp(rootValue(m,u,2)/end):smooth(u);
  if(m==BackFlip)t=smooth(u);
  float nx=mix(ox,tx,t),nd=mix(od,td,t);
  if(target>=0&&m!=Duck){
   // Align the captured approach to the face of the actual collider.
   float ax=sinf(actionYaw),ad=cosf(actionYaw);
   auto& b=city[target];
   float depth=absf(ax)>.5f?b.w:b.l;
   float dist=(b.x-ox)*ax+(b.d-od)*ad-depth*.5f;
   float approach=m==Safety?.82f:m==Kong?.92f:m==Speed?1.91f:m==Diving?1.34f:
      m==Wide?1.12f:m==RunningWide?1.37f:m==Climb?1.18f:m==StepOver?.48f:1.12f;
   float offset=clamp(dist-approach,-.55f,.63f)*smooth(u/.229f)*(1-t);
   nx+=ax*offset;nd+=ad*offset;
  }
  stride+=sqrtf((nx-x)*(nx-x)+(nd-d)*(nd-d))/3.02f;
  x=nx;d=nd;
  if(prev<.46f&&u>=.46f)events|=4;
  if(u>=1){x=tx;d=td;complete();}
 }
 void step(){
  using namespace Cap;
  anim+=Step;buffer=maxf(0,buffer-Step);if(buffer<=0)queued=-1;
  flow=maxf(0,flow-Step);if(flow==0)chain=0;
  land=maxf(0,land-Step);
  if(motion>=0){play();return;}
  float dir=direction(),mag=sqrtf(axis*axis+forward*forward);
  float maxSpeed=run>0?6.15f:run<0?1.54f:3.38f;
  if(standing>=0&&city[standing].kind==Beam)maxSpeed=1.88f;
  if(under()||low)maxSpeed=minf(2.4f,maxSpeed);
  float gain=grounded?(moving()?.16f:.29f):.036f;
  if(grounded||moving()){
   vx=mix(vx,sinf(dir)*maxSpeed*mag,gain);vd=mix(vd,cosf(dir)*maxSpeed*mag,gain);
  }
  if(!moving()&&grounded&&absf(vx)+absf(vd)<.04f)vx=vd=0;
  speed=sqrtf(vx*vx+vd*vd);
  if(moving())heading=wrap(heading+wrap(dir-heading)*(grounded?.168f:.068f));
  if(grounded)coyote=.105f;else coyote=maxf(0,coyote-Step);
  Probe hit=probe();
  if(!grounded&&grip&&!releasedBar&&hit.id>=0&&city[hit.id].kind==Bar&&hit.distance<.84f){
   float saved=y;y=city[hit.id].top-2.39f;
   if(traverse(hit,Hang))return;
   y=saved;
  }
  if(grounded&&queued!=Leap&&(queued==Trick||queued==Traverse||(grip&&moving())||(queued==Low&&hit.id>=0&&city[hit.id].kind==Arch))){
   int pick=choice(hit,queued==Trick);
   if(traverse(hit,pick))return;
  }
  if(grounded&&queued==Trick){
   int m=!moving()?BackFlip:absf(axis)>.6f?SideFlip:run>0?RoundOff:FrontFlip;
   if(flourish(m,m==BackFlip?-.4f:m==SideFlip?2.25f:m==RoundOff?4.6f:2.96f))return;
  }
  if(grounded&&queued==Low&&!under()&&moving()&&flourish(Roll,2.2f))return;
  if(queued==Leap&&coyote>0&&!under()){
   vy=6.06f;grounded=false;fallFrom=y;airTime=0;coyote=0;queued=-1;events|=1;
  }
  float px=x,pd=d,tall=under()||low?1.38f:2.08f;
  if(clearAt(x+vx*Step,d,y,-1,tall))x+=vx*Step;
  if(clearAt(x,d+vd*Step,y,-1,tall))d+=vd*Step;
  float travel=sqrtf((x-px)*(x-px)+(d-pd)*(d-pd));
  float actual=travel/Step;
  moveBlend=mix(moveBlend,clamp(actual/1.48f),.16f);
  stride+=travel/mix(1.49f,3.08f,smooth((actual-1.6f)/1.61f));
  float py=y;vy-=18.6f*Step;
  if(vy>0){
   for(auto& b:city)if((b.kind==Bar||b.kind==Arch)&&inside(b,x,d,.2f)&&y<b.low&&y+1.96f+vy*Step>b.low)vy=0;
  }
  y+=vy*Step;
  standing=support(x,d,py+.15f,.225f);
  float ground=standing<0?-20:city[standing].top;
  if(y<=ground&&vy<=0){
   if(!grounded){
    events|=2;land=.158f;
    if(airTime>.16f){++completed;++chain;flow=2.12f;if(chain>best)best=chain;}
   }
   bool roll=!grounded&&(low||queued==Low||((fallFrom-ground)>1.55f&&run>0&&moving()));
   grounded=true;y=ground;vy=airTime=0;fallFrom=y;
   if(roll&&flourish(Roll,2.03f))return;
  }else{
   if(grounded){fallFrom=py;airTime=0;}
   grounded=false;airTime+=Step;
  }
 }
 void tick(float dt){
  if(phase==Paused)return;
  if(phase==Menu){anim+=dt;return;}
  remainder+=clamp(dt,0,.12f);
  while(remainder>=Step){
   step();remainder-=Step;
   float h=y;
   if(motion==Cap::Climb)h=mix(oy,ty,smooth((u-.11f)/.68f));
   camY=mix(camY,h,.079f);
  }
 }
};
}
