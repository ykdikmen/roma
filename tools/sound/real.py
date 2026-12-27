"""Cuts the real recordings of the game: python3 tools/sound/real.py <folder with the recordings> [names]
The recordings come from Freesound (CC0 or CC BY only, see LICENSES.txt), each file named by its Freesound number;
taken from the dataset benjamin-paine/freesound-laion-640k on Hugging Face, whose parquet files can be read row by row.
Each new sound keeps the loudness of the one it replaces (LV, dB of its loudest 60 ms or, for loops, of the whole), so the mix stays.
Writes a/s_*.mp3. Needs numpy and ffmpeg. After a change bump ?u= in snds() (game.js); loops also need their length in LOOPS."""
import numpy as np,subprocess,sys,os
SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../a/');RAW=sys.argv[1]
def rd(i,a,d,f='anull',ch=1):
    b=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(d),'-i',os.path.join(RAW,str(i)),'-af',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,'<f4').reshape(-1,ch).astype(float)
def wr(n,x,br):
    d=(np.clip(x,-.98,.98)*32767).astype('<i2').tobytes();subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','-','-b:a',br,OUT+n+'.mp3'],input=d,check=True);print(n,round(len(x)/SR,2),'s',os.path.getsize(OUT+n+'.mp3')>>10,'KB')
db=lambda v:20*np.log10(v+1e-9)
def loop(n,i,a,L,lv,f='highpass=f=120',ch=2,x_=1.5,br='72k',calm=0):
    """L seconds that run into themselves; .12 s of lead in, as LOOPS expects. calm: pull the loudest moments down (a horn that comes back every 20 s is noticed)"""
    y=rd(i,a,L+x_,f,ch);m=int(L*SR);k=int(x_*SR);r=np.linspace(0,np.pi/2,k)[:,None];o=y[:m].copy();o[:k]=y[:k]*np.sin(r)+y[m:m+k]*np.cos(r)
    if calm:
        w=int(.12*SR);e=np.sqrt(np.convolve((o**2).mean(1),np.ones(w)/w,'same'));t=np.median(e)*10**(calm/20);o*=np.minimum(1,t/np.maximum(e,1e-9))[:,None]**.75
    o*=10**((lv-db(np.sqrt((o**2).mean())))/20);o=np.tanh(o*1.2)/1.2;p=int(.12*SR);wr(n,np.concatenate([o[-p:],o,o[:int(.3*SR)]]),br)
def shot(n,i,a,L,lv,f='highpass=f=60',fade=.12,br='80k',ch=1,pre=.004):
    y=rd(i,max(0,a-.05),L+.1,f,ch);h=np.abs(y).max(1);s=max(0,int(np.argmax(h>h.max()*.12))-int(pre*SR));y=y[s:s+int(L*SR)];q=int(pre*SR);y[:q]*=np.linspace(0,1,q)[:,None];k=int(fade*SR);y[-k:]*=(np.linspace(1,0,k)**1.5)[:,None]
    w=int(.06*SR);p=np.sqrt(np.convolve((y**2).mean(1),np.ones(w)/w,'same').max());wr(n,np.tanh(y/p*10**(lv/20))*.98,br)
J=dict(
 # places
 s_piaz=lambda:loop('s_piaz',57066,86,24,-23.5,calm=7),            # the square in front of the Pantheon, Rome
 s_vat=lambda:loop('s_vat',28430,44,20,-23.5,calm=7),              # outside St Peter's
 s_foun=lambda:loop('s_foun',237137,72,12,-20,'highpass=f=150',calm=5),# Piazza di Spagna, the Barcaccia
 s_city=lambda:loop('s_city',457063,37,18,-22.5,'highpass=f=90,lowpass=f=7000',calm=6),# Via Flaminia, Rome
 s_swif=lambda:loop('s_swif',512467,.2,12,-27,'highpass=f=1500',x_=1.4,br='64k'),    # swifts over the roofs
 s_bell=lambda:shot('s_bell',369678,14,22,-13.7,'highpass=f=90',5,'72k',2,.4),
 # your Vespa
 s_idle=lambda:loop('s_idle',237144,17.5,8,-20,'highpass=f=45',1,.4,'80k'),
 s_drive=lambda:loop('s_drive',448130,12.4,3.4,-20.8,'highpass=f=45',1,.5,'80k'),
 # knocks
 s_bump=lambda:shot('s_bump',395040,1.23,.75,-8.7),
 s_bump2=lambda:shot('s_bump2',550295,4.83,.6,-8.7),
 s_bump3=lambda:shot('s_bump3',550295,62.36,.6,-8.7),
 s_fall=lambda:shot('s_fall',395040,1.23,4.0,-8.7,fade=.8),
 s_kick=lambda:shot('s_kick',201503,13.74,.55,-8.9),
 s_kick2=lambda:shot('s_kick2',201503,11.19,.5,-8.9),
 s_skid=lambda:shot('s_skid',481676,9.55,1.5,-13.5,'highpass=f=250',.35,pre=.03),
 s_wood=lambda:shot('s_wood',400645,71.89,.8,-8.7),
 s_rub=lambda:shot('s_rub',166118,2.45,.6,-14,'highpass=f=120',.2),
 s_st0=lambda:shot('s_st0',129779,41.34,.24,-18,br='64k',fade=.08),
 s_st1=lambda:shot('s_st1',129779,55.39,.24,-18,br='64k',fade=.08),
 s_st2=lambda:shot('s_st2',129779,24.73,.24,-18,br='64k',fade=.08),
 s_st3=lambda:shot('s_st3',129779,18.41,.24,-18,br='64k',fade=.08))
if __name__=='__main__':
    for n in(sys.argv[2:]or J):J[n]()
