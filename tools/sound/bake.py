"""Makes the short sounds of the game from scratch (our own work, nothing recorded): python3 tools/sound/bake.py
Knocks are a dull body, a few ringing modes of sheet metal and a burst of grit; rewards are a plucked mandolin (Karplus-Strong, double strings);
the rush of air is noise pushed through a moving filter. Writes a/s_*.mp3. Needs numpy and ffmpeg. After a change bump ?u= in wake() (game.js).
The knocks (bump, bump2, bump3), kicks and the city (hum) were replaced by real recordings (real.py): don't run those over them."""
import numpy as np,subprocess,os,sys
SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../a/');R=np.random.default_rng(7)
T=lambda s:np.arange(int(s*SR))/SR
def bq(x,kind,f,q=.707):
    """filter whose frequency may be an array"""
    f=np.broadcast_to(np.asarray(f,float),x.shape);y=np.zeros_like(x);a=b=0.
    g=np.tan(np.pi*np.minimum(f,SR*.45)/SR);k=1/q
    for i in range(len(x)):# state variable filter: stays calm while it moves
        G=g[i];a1=1/(1+G*(G+k));v3=x[i]-b;v1=a1*a+G*a1*v3;v2=b+G*v1;a=2*v1-a;b=2*v2-b
        y[i]=v2 if kind=='lp' else v1*k if kind=='bp' else x[i]-k*v1-v2
    return y
noise=lambda n:R.uniform(-1,1,n)
def env(t,a,d):return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d)
def thump(t,f0,f1,d,k=.035):return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t/k))/SR)*env(t,.0015,d)
def ring(t,F,d):return sum(np.sin(2*np.pi*f*t+R.uniform(0,6))*np.exp(-t/(d*(F[0]/f)**.6))*g for f,g in zip(F,[1,.7,.55,.4,.3,.22,.16]))
def pluck(f,s,br=.5,det=1.0025):
    """a pair of strings, as on a mandolin, struck near the bridge"""
    o=np.zeros(int(s*SR))
    for F in(f,f*det):
        n=int(SR/F-.5);fr=SR/F-.5-n;b=noise(n);b=b-np.roll(b,max(1,int(n*.13)));y=np.zeros(len(o)+1);l=0.;y[:n]=b
        dec=.5**(1/(F*.42))
        for i in range(n,len(o)):
            v=y[i-n]*(1-fr)+y[i-n-1]*fr if i>n else y[0];l=v*(1-br*.5)+l*br*.5;y[i]+=l*dec
        o+=y[:len(o)]
    t=T(s);body=bq(o,'bp',520,1.1)*.5+bq(o,'bp',1150,1.2)*.35;return (o*.5+body)*np.minimum(1,(s-t)/.06)
def save(n,x,lvl,br='80k'):
    x=x-np.mean(x);k=max(1,int(.004*SR));x[-k:]*=np.linspace(1,0,k)
    # loudness of the loudest 60 ms, then a soft ceiling
    w=int(.06*SR);p=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same').max());x=np.tanh(x/p*10**(lvl/20)*1.)*.98
    d=np.clip(x*32767,-32767,32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a',br,OUT+n+'.mp3'],input=d,check=True);print(n,round(len(x)/SR,2))
def mix(s,*L):
    o=np.zeros(int(s*SR))
    for at,x in L:i=int(at*SR);m=min(len(x),len(o)-i);o[i:i+m]+=x[:m]
    return o
def bump(n='s_bump',k=1.,rat=((.07,.5),(.115,.36),(.18,.25),(.26,.14))):# steel body against steel body: body, panel, plastic rattle
    t=T(.55);g=bq(noise(len(t)),'bp',1700,.6)*env(t,.001,.035)
    r=sum(mix(.55,(a,bq(noise(int(.03*SR)),'bp',R.uniform(1800,3800),2.5)*np.exp(-T(.03)/.006)*v))for a,v in rat)
    save(n,thump(t,150*k,58*k,.10)*1.3+ring(t,[f*k for f in[212,347,523,790,1240,1830,2690]],.085)*.34+g*1.1+r,-7)
def bump2():bump('s_bump2',1.17,((.05,.55),(.09,.3),(.21,.2)))
def bump3():bump('s_bump3',.86,((.09,.4),(.16,.34),(.2,.2),(.31,.1)))
def kick(n='s_kick',k=1.):# a shoe against a side panel
    t=T(.42);save(n,thump(t,210*k,82*k,.07,.02)*1.2+ring(t,[f*k for f in[286,431,702,1130,1710]],.06)*.30+bq(noise(len(t)),'lp',2600*np.exp(-t/.05)+300)*env(t,.001,.03)*2.2,-7)
def kick2():kick('s_kick2',.84)
def land():# springs and tyres take the weight
    t=T(.5);sq=np.sin(2*np.pi*np.cumsum(620+240*np.sin(t*21))/SR)*env(np.maximum(0,t-.09),.02,.05)*(t>.09)*.05
    save('s_boing',thump(t,118,46,.13)*1.4+bq(noise(len(t)),'lp',900)*env(t,.002,.05)*1.3+ring(t,[168,259,402,655],.07)*.16+sq,-8)
def whoo():# air pushed aside by something quick
    t=T(.62);c=np.exp(-((t-.24)/.115)**2);n=noise(len(t));save('s_whoo',bq(n,'bp',260+1250*np.exp(-((t-.21)/.12)**2),.75)*c*1.3+bq(n,'lp',240)*c*1.1,-13)
def get():save('s_get',mix(.5,(0,pluck(659.26,.5,.42))),-12)
def ok():save('s_ok',mix(.9,(0,pluck(523.25,.8)),(.075,pluck(659.26,.8)),(.15,pluck(783.99,.75))),-12)
def win():# the end of a stornello: up the chord, then a tremolo
    N=[(0,392),(.10,523.25),(.20,659.26),(.30,783.99)]+[(.40+i*.068,1046.5 if i%2 else 1046.5)for i in range(8)]
    save('s_win',mix(1.75,*[(a,pluck(f,.75 if a<.9 else .8,.45)*(1 if a<.4 else .62+.05*(a-.4)))for a,f in N],(.40,pluck(659.26,1.2)*.6)),-12)
def hum():# the city further away, a loop: many engines and tyres that no longer have a direction
    s=9.;f=1.;n=int((s+f)*SR);x=noise(n);w=np.arange(n)/SR;b=bq(x,'lp',210)*3.2*(1+.35*np.sin(w*2*np.pi/3.1)+.2*np.sin(w*2*np.pi/1.9+1))+bq(noise(n),'bp',520,.6)*.42*(1+.5*np.sin(w*2*np.pi/4.7+2))
    k=int(f*SR);m=int(s*SR);r=np.linspace(0,1,k);y=b[:m].copy();y[:k]=b[:k]*np.sqrt(r)+b[m:m+k]*np.sqrt(1-r)
    pad=int(.3*SR);save('s_city',np.concatenate([y,y[:pad]]),-17,'64k')
if __name__=='__main__':
    for n in(sys.argv[1:]or['land','whoo','get','ok','win']):globals()[n]()
