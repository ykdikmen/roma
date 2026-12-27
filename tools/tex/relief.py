#!/usr/bin/env python3
"""Relief for the street and wall pictures: a/n_<name>.webp (which way each dot of the surface looks) made from a/p_<name>.webp,
where joints, cracks and holes are darker than the stone around them, or from a scanned relief picture.
  python3 tools/tex/relief.py                 all of KINDS
  python3 tools/tex/relief.py asf scan.png    one of them, from a scan (CC0: Poly Haven asphalt_04 for asf, yellow_plaster for pla/plb)
Bump the ?u= in ptx() (core.js) afterwards."""
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','a')
# name: size, strength, the finest and the widest detail that counts as depth (in dots of the finished picture), how much a joint may weigh against grain
KINDS=dict(sam=(768,3.2,.8,11),pav=(512,2.2,.7,5),sto=(512,2.4,.7,5),blk=(512,2.6,.7,8),brk=(512,2.6,.7,6),roof=(512,2.4,.8,10),rub=(512,3,.8,10))
def save(n,name):
    n/=np.linalg.norm(n,axis=2,keepdims=True);Image.fromarray(((n*.5+.5)*255+.5).astype('uint8')).save(f'{A}/n_{name}.webp',quality=80,method=6)
def drawn(name,z,k,a,b):
    h=np.asarray(Image.open(f'{A}/p_{name}.webp').convert('L').resize((z,z),Image.LANCZOS),float)/255
    w=dict(mode='wrap');h=G(h,a,**w)-G(h,b,**w);s=h.std();h=np.tanh(h/s/1.6)*1.6
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))/2;dy=(np.roll(h,-1,0)-np.roll(h,1,0))/2
    save(np.dstack([-dx*k,dy*k,np.ones_like(h)]),name)
def scan(name,f,z=512,k=1.):
    """plb also has holes down to the brick: their edges come from its own picture"""
    n=np.asarray(Image.open(f).convert('RGB').resize((z,z),Image.LANCZOS),float)/127.5-1;n[...,:2]-=n[...,:2].mean((0,1));n[...,:2]*=k;
    if name=='plb':
        h=G(np.asarray(Image.open(f'{A}/p_plb.webp').convert('RGB').resize((z,z),Image.LANCZOS),float)[...,2]/255,1.2,mode='wrap');h=np.minimum(h,.62)*7;n[...,0]-=(np.roll(h,-1,1)-np.roll(h,1,1))/2;n[...,1]+=(np.roll(h,-1,0)-np.roll(h,1,0))/2;n[...,:2]/=np.maximum(1,np.linalg.norm(n[...,:2],axis=2,keepdims=True)*1.1)
    n[...,2]=np.sqrt(np.clip(1-(n[...,:2]**2).sum(2),.05,1));save(n,name)
if __name__=='__main__':
    if len(sys.argv)>2:scan(sys.argv[1],sys.argv[2],int((sys.argv+[0]*9)[3] or 512),float((sys.argv+[0]*9)[4] or 1))
    else:
        for n,v in KINDS.items():
            if len(sys.argv)<2 or sys.argv[1]==n:drawn(n,*v)
