from pathlib import Path
import json,struct,numpy as np,sys
from scipy.spatial.transform import Rotation as R
def glb(f):
 b=f.read_bytes();end=20+struct.unpack('<I',b[12:16])[0];d=json.loads(b[20:end])
 def arr(i):
  a=d['accessors'][i];v=d['bufferViews'][a['bufferView']]
  return np.frombuffer(b,'<f',count=v['byteLength']//4,offset=end+8+v['byteOffset']).reshape(a['count'],-1)
 an=d['animations'][0];poses=[arr(an['samplers'][c['sampler']]['output']) for c in an['channels']]
 p=[];r=[];parents={}
 for i,n in enumerate(d['nodes']):
  q=R.from_quat(poses[i]).as_matrix()
  for k in n.get('children',[]):parents[k]=i
  if i:
   par=parents[i];p.append(p[par]+r[par]@n['translation']);r.append(r[par]@q)
  else:p.append(poses[-1]);r.append(q)
 return np.stack(p,1),np.stack(r,1)
from retarget import bvh,unit
folder=Path(__file__).resolve().parent
# clip, source, first/last frame, heading override (CMU), Chinese label
clips=[
 ('Idle','back-flip-146',12,134,None,'站立'),
 ('Walk','07_01',25,157,None,'行走'),
 ('Run','127_08',50,126,None,'奔跑'),
 ('Balance','balance-beam-150',206,263,None,'窄梁平衡'),
 ('Jump','127_25',48,158,None,'助跑跳'),
 ('Hop','01_01',183,309,(0,1),'原地跳'),
 ('Duck','127_29',37,148,None,'俯身穿越'),
 ('StepOver','box-vault-mid-017',294,370,None,'跨步越台'),
 ('Safety','box-vault-high-025',395,497,None,'安全翻越'),
 ('Kong','box-vault-high-036',204,282,None,'双手撑越'),
 ('Speed','box-vault-high-028',290,339,None,'单手速越'),
 ('Diving','trapezoid-vault-high-061',406,474,None,'飞撑翻越'),
 ('Wide','box-vault-high-wide-115',313,406,None,'宽台支撑翻越'),
 ('RunningWide','box-vault-high-wide-119',316,372,None,'宽台飞越'),
 ('Climb','trapezoid-slope-073',329,426,None,'撑手登台'),
 ('DiveRoll','box-vault-high-041',348,450,None,'越台接滚翻'),
 ('Roll','box-vault-high-041',384,455,None,'前滚翻'),
 ('Hang','01_06',971,1155,(0,-1),'悬挂摆腿'),
 ('BackFlip','back-flip-146',213,322,None,'后空翻'),
 ('FrontFlip','front-flip-148',230,334,None,'前空翻'),
 ('SideFlip','side-flip-144',264,356,None,'侧空翻'),
 ('RoundOff','round-off-back-flip-149',246,389,None,'踺子接后空翻')]
def basis(x,y):
 y=unit(y);z=unit(np.cross(x,y));return np.stack([np.cross(y,z),y,z],axis=-1)
def down(v):
 v=unit(v);axis=np.column_stack((-v[:,2],v[:,0]*0,v[:,0]))
 return R.from_rotvec(unit(axis)*np.arccos(np.clip(-v[:,1:2],-1,1))).as_matrix()
def extract(name,source,start,end,facing,label):
 optical='-' in source; idx=slice(start,end+1,1 if optical else 2)
 if optical:
  pts,rot=glb(folder/'Optical'/(source+'.glb'));sign=np.sign(rot[5,0,0,2])
  align=R.from_euler('y',sign*np.pi/2).as_matrix()
  p=pts[idx]@align.T
  q=align@rot[idx]@np.diag([-1,1,-1])
  pelvis,torso,head=q[:,0],q[:,1],q[:,2]
  pos=p[:,0].copy()
  if name=='Balance':pos[:,1]-=.508
  arms=[down(p[:,i+1]-p[:,i]) for i in (6,7,3,4)]
  legs=[down(p[:,i+1]-p[:,i]) for i in (12,13,9,10)]
  feet=[q[:,14],q[:,11]]
 else:
  data=bvh(folder/'Source'/(source+'.bvh'))[0]
  z=unit(-(data['Hips'][end]-data['Hips'][start])*[1,0,1]) if facing is None else np.array([-facing[0],0.,-facing[1]])
  y=np.array([0.,1.,0.]);mat=np.stack([np.cross(y,z),y,z],axis=1)
  p={k:v[idx]@mat*.05645 for k,v in data.items()}
  pos=(p['LeftUpLeg']+p['RightUpLeg'])*.5
  x=p['RightUpLeg']-p['LeftUpLeg'];r=p['RightArm']-p['LeftArm']
  spine=(p['LeftArm']+p['RightArm'])*.5-pos
  pelvis=basis(x,np.cross(np.cross(x,spine),x));torso=basis(r,spine)
  head=basis(r,p['Head']-p['Neck'])
  arms=[];legs=[];feet=[]
  for s in ('Left','Right'):
   def vec(a,b):return p[s+b]-p[s+a]
   arms.extend([down(vec('Arm','ForeArm')),down(vec('ForeArm','Hand'))])
   legs.extend([down(vec('UpLeg','Leg')),down(vec('Leg','Foot'))])
   v=unit(vec('Foot','ToeBase'))
   feet.append(R.from_euler('x',(np.arcsin(v[:,1])+.42)[:,None]).as_matrix())
 # Retarget leg length. Store measured lateral sway and longitudinal root travel separately.
 pos[:,1]*=1.10 if optical else 1.07
 pos[:,0]-=np.linspace(pos[0,0],pos[-1,0],len(pos))
 pos[:,2]=pos[0,2]-pos[:,2]
 qs=[pelvis,torso,head,*arms,*legs,*feet]
 # Ground calibration from ankle and toe sample heights on the target rig.
 feetY=[]
 for i,s in enumerate([-1,1]):
  ankle=pelvis@[s*.115,0,0]+legs[2*i]@[0,-.47,0]+legs[2*i+1]@[0,-.455,0]
  soles=[ankle+feet[i]@[0,-.119,z] for z in (-.235,.08)]
  feetY.append(np.minimum(*[f[:,1] for f in soles]))
 low=np.minimum(*feetY)
 if name in ['Idle','Run','Walk','Balance','Duck','Hang']:
  if name!='Hang':
   pos[:,1]-=np.percentile(pos[:,1]+low,24)
   pos[:,1]=np.maximum(pos[:,1],-low+.004)
 elif name!='Climb':pos[:,1]=np.maximum(pos[:,1],-low+.003)
 quat=[R.from_matrix(q).as_quat() for q in qs]
 if name in ('Idle','Run','Walk','Balance','Hang'):
  n=5
  for v in [pos,*quat]:
   for j in range(n):
    s=-1 if v.shape[1]==4 and v[j]@v[-1-j]<0 else 1
    delta=(v[-1-j]*s-v[j])*(1-j/n)*.5
    if v.shape[1]==3:delta[2]=0
    v[j]+=delta;v[-1-j]-=delta*s
 for q in quat:q[:]=unit(q)
 print(name,len(pos),np.round(pos[:,1:].min(0),2),np.round(pos[:,1:].max(0),2))
 return np.rint(np.hstack([pos*4096,np.hstack(quat)*16384])).astype(int)
def main():
 out=folder.parent/'Source'/'WindSprint'/'Captures.h'
 with open(out,'w') as f:
  f.write('#pragma once\n// Generated by Motion/capture.py. See Motion/SOURCES.md.\nnamespace Sprint { namespace Cap {\n')
  f.write('enum Take { '+','.join(x[0] for x in clips)+', Count };\nstruct Frame { short data[55]; };\nstruct Track {const Frame* frames; int n;};\n')
  counts=[]
  for c in clips:
   frames=extract(*c);counts.append(len(frames));assert abs(frames).max()<32767
   f.write('inline constexpr Frame k'+c[0]+'[]={\n')
   for row in frames:f.write('{{'+','.join(map(str,row))+'}},\n')
   f.write('};\n')
  f.write('inline constexpr Track tracks[]={'+','.join('{k'+c[0]+','+str(n)+'}' for c,n in zip(clips,counts))+'};\n}}\n')
 (folder/'clips.json').write_text(json.dumps([dict(name=c[0],source=c[1],start=c[2],end=c[3],label=c[5]) for c in clips],ensure_ascii=False,indent=1))
if __name__=='__main__':main()
