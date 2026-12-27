#!/usr/bin/env python3
"""a/oak.webp and a/ash.webp: cards full of leaves for the round trees and the climbing plants, laid together from two photographed twigs
(leaf pictures of @dgreenheck/ez-tree on npm, MIT). python3 -I leaves.py oak.png ash.png"""
import sys,os,math,random,numpy as np
from PIL import Image,ImageFilter
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','a');Z=1024
def card(f,out,rings,mean,sat,seed):
    random.seed(seed);t=Image.open(f).convert('RGBA');t=t.crop(t.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox());a=np.asarray(t,float);al=a[...,3]>90
    m=a[...,:3][al].mean(0);g=a[...,:3].mean(2,keepdims=True);c=g+(a[...,:3]-g)*sat;c*=np.array(mean)/c[al].mean(0);a[...,:3]=np.clip(c,0,255);t=Image.fromarray(a.astype('uint8'))
    W=Image.new('RGBA',(Z,Z),(0,0,0,0))
    for r,n,s,d in rings:# from the rim inwards: distance from the middle, how many, size, darkness
        o=random.random()*6.28
        for i in range(n):
            q=o+i*2*math.pi/n+random.uniform(-.25,.25);h=int(Z*s*random.uniform(.9,1.1));k=t.resize((max(1,t.width*h//t.height),h),Image.LANCZOS)
            if random.random()<.5:k=k.transpose(Image.FLIP_LEFT_RIGHT)
            v=np.asarray(k,float).copy();v[...,:3]*=d*random.uniform(.86,1.12);k=Image.fromarray(np.clip(v,0,255).astype('uint8'))
            k=k.rotate(-math.degrees(q)-90+random.uniform(-22,22),expand=True,resample=Image.BICUBIC);x=Z/2+math.cos(q)*r*Z-k.width/2;y=Z/2+math.sin(q)*r*Z-k.height/2
            # a little shade under every twig, so that they lie on top of each other
            sh=Image.new('RGBA',k.size,(8,14,4,0));sh.putalpha(k.getchannel('A').filter(ImageFilter.GaussianBlur(9)).point(lambda v:int(v*.55)));b=np.asarray(W,float).copy()
            L=Image.new('RGBA',(Z,Z),(0,0,0,0));L.paste(sh,(int(x+4),int(y+9)));s_=np.asarray(L,float);b[...,:3]*=1-(s_[...,3:]/255);W=Image.fromarray(b.astype('uint8'));W.alpha_composite(k.crop((max(0,-int(x)),max(0,-int(y)),k.width,k.height)),(max(0,int(x)),max(0,int(y))))
    W=W.resize((512,512),Image.LANCZOS);v=np.asarray(W).copy()# colour runs on under the clear parts, or the small copies get a dark rim
    f=Image.fromarray(v[...,:3]);w=v[...,3:]/255.;bl=lambda s:(np.dstack([np.asarray(Image.fromarray((v[...,i]*w[...,0]).astype('uint8')).filter(ImageFilter.GaussianBlur(s)),float) for i in range(3)]),np.asarray(Image.fromarray((w[...,0]*255).astype('uint8')).filter(ImageFilter.GaussianBlur(s)),float)[...,None]/255)
    n,d=bl(14);fill=np.where(d>.01,n/np.maximum(d,.01),np.array(mean)*.8);v[...,:3]=np.clip(v[...,:3]*w+fill*(1-w),0,255);Image.fromarray(v).save(f'{A}/{out}.webp',quality=84,method=6,exact=True);print(out,(v[...,3]>115).mean().round(2))
card(sys.argv[1],'oak',[(.27,11,.44,.66),(.2,9,.46,.86),(.08,6,.42,1.06)],(104,122,62),.72,3)
card(sys.argv[2],'ash',[(.27,14,.42,.6),(.2,12,.44,.82),(.09,8,.42,1.05)],(84,108,56),.7,5)
