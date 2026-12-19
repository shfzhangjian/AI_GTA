#include "../Source/WindSprint/SprintReview.h"
using namespace Sprint;
static Race game{};
static Rig::Skin body;
static Rig::Skeleton poses[3];
static int attachments[3500];
static Piece fixedParts[35000],liveParts[3500];
static Batch fixedBatch{fixedParts,35000},liveBatch{liveParts,3500};
static float status[48];
extern "C" {
void* memset(void* dst,int val,unsigned size){
    auto* out=static_cast<unsigned char*>(dst);while(size--)*out++=(unsigned char)val;return dst;
}
void* memcpy(void* dst,const void* src,unsigned size){
    auto* out=static_cast<unsigned char*>(dst);auto* in=static_cast<const unsigned char*>(src);
    while(size--)*out++=*in++;return dst;
}
Piece* scenery(){fixedBatch.n=0;buildWorld(game,fixedBatch);return fixedParts;}
int sizeOfScene(){return fixedBatch.n;}
Rig::Skeleton* skeletons(){return poses;}
const int* parents(){return Rig::Parent;}
int bones(){return Rig::BoneCount;}
Rig::Vertex* skin(int i){body.build(i);return body.vertex;}
unsigned* faces(){return body.index;}
int vertexCount(){return body.size;}
int indexCount(){return body.count;}
Rig::Skeleton* restPose(){return &body.bind;}
Piece* actors(){return liveParts;}
void control(float side,float forward,float run,float grip,float low,float turn,float tilt){
    game.control(side,forward,run,grip,low,turn,tilt);
}
int act(int a){game.input(Action(a));return int(game.phase);}
int* sockets(){return attachments;}
int restGear(){liveBatch.n=0;gear(liveBatch,Rig::rest(),0,0,attachments);return liveBatch.n;}
float duration(int clip){return Sprint::duration(clip);}
int review(int clip,float t){
    poses[1].visible=poses[2].visible=0;
    reviewPose(clip,t,poses[0],liveBatch);
    return liveBatch.n;
}
const Block* layout(){return city;}
int count(){return blocks;}
static_assert(sizeof(Block)==7*sizeof(float));
float* frame(float delta,float aspect){
    game.tick(delta);buildFrame(game,liveBatch,poses);
    Camera cam=view(game,aspect);
    status[0]=float(liveBatch.n);
    status[1]=cam.eye.x;status[2]=cam.eye.y;status[3]=cam.eye.z;
    status[4]=cam.target.x;status[5]=cam.target.y;status[6]=cam.target.z;
    status[7]=cam.fov;status[8]=cam.roll;status[9]=float(game.phase);
    status[10]=game.x;status[11]=game.d;status[12]=game.y;status[13]=game.yaw;
    status[14]=game.heading;status[15]=game.motion;status[16]=game.u;
    status[17]=game.speed;status[18]=game.grounded;status[19]=float(game.events);
    status[20]=game.chain;status[21]=game.completed;status[22]=game.best;
    auto a=game.probe();status[23]=game.choice(a);status[24]=a.distance;
    status[25]=game.standing;status[26]=game.anim;status[27]=game.x;
    status[28]=game.y;status[29]=-game.d;status[30]=game.stride;
    status[31]=game.under()||game.low;status[32]=game.moveBlend;
    status[33]=game.standing>=0&&city[game.standing].kind==Beam;
    status[40]=game.camY;game.events=0;
    return status;
}
}
