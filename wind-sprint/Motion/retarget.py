"""Convert CMU Graphics Lab motion captures to WindSprint's right-handed Y-up, -Z forward rig."""
from pathlib import Path
import numpy as np
import sys, math, argparse
from io import StringIO

def unit(a): return a/np.maximum(1e-8,np.linalg.norm(a,axis=-1,keepdims=True))
def axisrot(axis,r):
    r=np.radians(r)
    v=np.zeros((r.size,3,3))
    i,j,k=axis,(axis+1)%3,(axis+2)%3
    v[:,i,i]=1;v[:,j,j]=v[:,k,k]=np.cos(r);v[:,k,j]=np.sin(r);v[:,j,k]=-np.sin(r)
    return v
def bvh(path):
    hier, motion=path.read_text().split('MOTION')
    rows=motion.strip().splitlines()
    data=np.loadtxt(StringIO('\n'.join(rows[2:])))
    assert abs(float(rows[1].split()[-1])-1/120)<1e-6
    pos={};mat={};parents=[];offsets={};offset=0
    for line in hier.splitlines():
        name,*args=line.strip().split() or ['']
        if name in ('ROOT','JOINT'):joint=args[0]
        if name=='End':joint=parents[-1]+'End'
        if name=='{': parents.append(joint)
        if name=='}': parents.pop()
        if name=='OFFSET':
            delta=np.array(list(map(float,args)))
            if len(parents)>1:
                parent=parents[-2];pos[joint]=pos[parent]+mat[parent]@delta
                mat[joint]=mat[parent]
            else: pos[joint]=data[:,:3];mat[joint]=np.eye(3)
        if name=='CHANNELS':
            for channel in args[1:]:
                if 'rotation' in channel:mat[joint]=mat[joint]@axisrot('XYZ'.index(channel[0]),data[:,offset])
                offset+=1
    assert offset==data.shape[1]
    return pos,mat
