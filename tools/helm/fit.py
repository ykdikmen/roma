"""Fits the helmet to the head: python3 tools/helm/fit.py old.b.json a/helm.b.json
The scanned shape is a size too large and carries loose straps and specks where badges were. This narrows it
towards the jaw, sets it back so that the face looks out, pulls the lining to the cheeks, paints the specks like
the shell and puts one strap under the chin."""
import sys,json,base64,numpy as np
d=json.load(open(sys.argv[1]));o=d[0];B=lambda s,t:np.frombuffer(base64.b64decode(s),t).copy();E=lambda a:base64.b64encode(a.tobytes()).decode()
n=o['V'];P=B(o['P'],'<u2').reshape(n,3)/65535*np.array(o['ex'])+np.array(o['lo']);N=B(o['M'],'i1').reshape(n,3)/127.;C=B(o['C'],'u1').reshape(n,3);S=B(o['S'],'u1').reshape(n,4);L=[B(l['i'],'<u2').reshape(-1,3).astype(int) for l in o['L']]
dark=(S[:,0]<60)&(S[:,1]==0);shell=S[:,3]==1
def parts(T,ok=None):
    k={};w=np.array([k.setdefault(tuple(np.round(p*3000).astype(int)),i) for i,p in enumerate(P)]);par=list(range(n))
    def f(x):
        while par[x]!=x:par[x]=par[par[x]];x=par[x]
        return x
    for t in T:
        if ok is None or ok[t].all():
            a=f(w[t[0]]);par[f(w[t[1]])]=a;par[f(w[t[2]])]=f(a)
    return np.array([f(x) for x in w])
out=[];paint=set()
for T in L:
    r=parts(T);low={}
    for i in np.unique(T):low[r[i]]=min(low.get(r[i],9),P[i,1])
    T=np.array([t for t in T if low[r[t[0]]]>-.158]);q=parts(T,dark);g={}
    for t in T:
        if dark[t].all():g.setdefault(q[t[0]],[]).append(t)
    for v in g.values():
        i=np.unique(v);e=np.ptp(P[i],0).max();c=P[i].mean(0);u=N[i].mean(0)@(c-np.array([0,.02,-.01]))
        if e<.045 and u>0:paint|=set(i)
    out.append(T)
sh=np.where(shell)[0][0]
for i in paint:C[i]=C[sh];S[i]=S[sh]
print('specks',len(paint),'triangles',[len(l) for l in L],'->',[len(t) for t in out])
# shape: egg instead of ball
lin=dark&(np.einsum('ij,ij->i',N,P-np.array([0,.02,-.01]))<0)
t=np.clip((.05-P[:,1])/.19,0,1);t=t*t*(3-2*t)
P[:,0]*=(.855-.105*t);P[lin,0]*=.91;P[:,1]=P[:,1]*.915+.022;P[:,2]=P[:,2]*.905-.016
# strap under the chin
m=16;A=[];AN=[];I=[]
for i in range(m+1):
    a=(i/m*2-1)*1.5;x=.092*np.sin(a);y=-.075-.050*np.cos(a)**.8;z=.012+.040*np.cos(a)
    for e in(-.009,.009):A.append([x,y,z+e]);AN.append([np.sin(a)*.8,-np.cos(a),0])
for i in range(m):
    q=n+i*2;I+=[[q,q+2,q+1],[q+1,q+2,q+3],[q,q+1,q+2],[q+1,q+3,q+2]]
di=np.where(dark)[0][0];P=np.vstack([P,A]);N=np.vstack([N,AN]);C=np.vstack([C,np.repeat(C[di:di+1],len(A),0)]);S=np.vstack([S,np.repeat(S[di:di+1],len(A),0)]);out[0]=np.vstack([out[0],I])
used=np.unique(np.concatenate([t.ravel() for t in out]));re=np.full(len(P),-1);re[used]=np.arange(len(used));P,N,C,S=P[used],N[used],C[used],S[used]
N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6);lo=P.min(0);ex=np.ptp(P,0)
o.update(V=len(P),lo=lo.tolist(),ex=ex.tolist(),P=E(np.round((P-lo)/ex*65535).astype('<u2')),M=E(np.round(N*127).astype('i1')),C=E(C),S=E(S),L=[{'a':t.size,'i':E(re[t].astype('<u2').ravel())} for t in out])
json.dump(d,open(sys.argv[2],'w'),separators=(',',':'));print('lo',lo.round(3),'size',ex.round(3))
