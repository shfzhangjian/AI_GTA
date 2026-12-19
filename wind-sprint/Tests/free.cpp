#include "../Source/WindSprint/SprintReview.h"
#include <cstdio>
#include <cassert>
#include <initializer_list>
#include <cmath>
using namespace Sprint;
using namespace Sprint::Rig;

static Piece parts[35000];
static Batch batch{parts,35000};
static void joints(const Skeleton& s){
 assert(s.visible);
 for(int j=0;j<BoneCount;j++){
  auto p=s.joint[j];auto q=p.q;
  assert(std::isfinite(p.p.len()));
  assert(absf(q.x*q.x+q.y*q.y+q.z*q.z+q.w*q.w-1)<.0004f);
  if(j>Hips)assert(absf((p.p-s.joint[Parent[j]].p).len()-Bind[j].len())<.0004f);
 }
}
static Race at(float x=0,float d=0,float yaw=0){
 Race r;r.input(Start);r.x=x;r.d=d;r.heading=r.yaw=yaw;return r;
}
static void route(int hz,float x,float d,float a,float pace,int expected,float floor=0){
 Race r=at(x,d,a);r.y=floor;
 r.control(0,1,pace,1,0,0,0);
 bool found=false;
 int touching=0;
 for(int i=0;i<hz*6;i++){
  r.tick(1.f/hz);Skeleton s=pose(r,0);joints(s);
  if(r.motion>=0){
   if(!found)printf("start %.2f %.2f, yaw %.2f, pace %.0f -> clip %d (expected %d)\n",x,d,a,pace,r.motion,expected);
   assert(r.motion==expected);
   found=true;
   const auto b=city[r.target];
   for(int k:{int(HandL),int(HandR)}){
    auto p=s.joint[k].p;
    if(inside(b,p.x,-p.z,.13f)&&absf(p.y-b.top-.08f)<.125f)touching++;
   }
   if(r.motion==Cap::Hang&&i>hz*2){r.control(0,0,0,0,0,0,0);}
  }
  if(found&&r.motion<0&&r.grounded)break;
 }
 assert(found&&r.motion<0&&r.completed>0);
 if(expected==Cap::Climb||expected==Cap::Kong||expected==Cap::Speed||expected==Cap::Diving||expected==Cap::Wide||expected==Cap::RunningWide)assert(touching>0);
 if(expected==Cap::Climb)assert(r.y>floor+.36f);
}
static void simulate(int hz){
 auto r=at();float dt=1.f/hz;
 for(int j=0;j<hz*5;j++)r.tick(dt);
 assert(!r.x&&!r.d&&!r.y&&r.motion==-1);
 r.control(0,1,0,0,0,0,0);
 for(int j=0;j<3*hz;j++)r.tick(dt);
 assert(r.d>4.3f&&r.d<4.54f&&r.completed==0);
 r.control(0,0,0,0,0,0,0);for(int i=0;i<hz;i++)r.tick(dt);
 r.input(Traverse);r.tick(dt);assert(r.motion==Cap::Safety);
 r.input(Pause);float prev=r.u;
 for(int i=0;i<hz;i++)r.tick(dt);assert(r.u==prev);r.input(Pause);
 for(int i=0;i<hz*2;i++)r.tick(dt);
 assert(r.completed==1&&r.d>5.8f);
 route(hz,0,0,0,-1,Cap::Kong);
 route(hz,0,0,0,0,Cap::Diving);
 route(hz,0,0,0,1,Cap::Speed);
 route(hz,0,7.83f,Pi,0,Cap::Diving);
 route(hz,0,6.12f,0,0,Cap::StepOver);
 route(hz,0,0,Pi*.5f,0,Cap::Wide);
 route(hz,0,0,Pi*.5f,1,Cap::RunningWide);
 route(hz,0,0,Pi*.25f,0,Cap::Climb);
 route(hz,-6,-2,Pi,0,Cap::Duck);
 route(hz,9,-1,Pi,0,Cap::Hang);
 route(hz,5,32.5f,-Pi*.5f,0,Cap::Climb,-2.6f);
 r=at();r.control(0,1,0,0,0,0,0);while(r.d<3.17f)r.tick(dt);
 r.input(Leap);bool top=false;
 for(int i=0;i<hz;i++){r.tick(dt);if(r.y>.86f&&r.grounded)top=true;}
 assert(top);
 r=at();r.control(1,0,0,0,0,0,0);for(int i=0;i<hz/2;i++)r.tick(dt);
 r.control(0,0,0,0,0,0,0);for(int i=0;i<hz;i++)r.tick(dt);
 float stop=r.x;for(int i=0;i<hz;i++)r.tick(dt);assert(r.x==stop&&stop>1&&absf(r.d)<.001f);
 for(int m:{int(Cap::BackFlip),int(Cap::FrontFlip),int(Cap::SideFlip),int(Cap::RoundOff),int(Cap::Roll)}){
  r=at();r.control(m==Cap::SideFlip?1:0,m==Cap::BackFlip||m==Cap::SideFlip?0:1,m==Cap::RoundOff?1:0,0,0,0,0);
  if(m==Cap::RoundOff)r.d=-1;
  r.input(m==Cap::Roll?Low:Trick);r.tick(dt);assert(r.motion==m);
 }
 r=at(0,11.7f);r.control(0,1,0,0,0,0,0);for(int j=0;j<hz/2;j++)r.tick(dt);
 assert(r.standing>=0&&city[r.standing].kind==Beam);
 r=at(2,11.7f);r.control(0,1,0,0,0,0,0);for(int j=0;j<hz;j++)r.tick(dt);
 assert(r.y< -2.5f);
}
int main(){
 setbuf(stdout,nullptr);
 Race r=at();buildWorld(r,batch);assert(batch.n>100&&batch.n<35000);
 for(int m=0;m<Cap::Count;m++)for(int i=0;i<=120;i++){
  Skeleton s;reviewPose(m,i/120.f,s,batch);joints(s);
 }
 for(int hz:{30,60,120})simulate(hz);
 Random rng{449};
 for(int i=0;i<36000;i++){
  if(i%70==0)r.control(rng.get()*2-1,rng.get()*2-1,rng.get()>.55f,rng.get()>.54f,0,rng.get()-.5f,0);
  if(i%87==0)r.input(Action(int(Leap)+int(4*rng.get())));
  r.tick(1/60.f);joints(pose(r,0));
  assert(absf(r.x)<34&&absf(r.d)<34&&r.y>-3);
 }
 puts("PASS idle, movement, stopping, collision, 22 captures, bidirectional traversal, jumping, climb, hang, release, balance, descent, camera-relative controls, resume, 36000 varied frames");
}
