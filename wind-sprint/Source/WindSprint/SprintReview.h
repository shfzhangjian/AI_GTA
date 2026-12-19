#pragma once
#include "SprintActors.h"
namespace Sprint {
inline float reviewDuration(int m){return duration(m);}
inline void reviewPose(int m,float u,Rig::Skeleton& sk,Batch& b){
 sk=Rig::build(Rig::sample(m,u));
 b.n=0;gear(b,sk,0,u*duration(m));
}
}
