"""Packs the recorded shouts of tools/sound/own/ into a/vox.mp3 + a/vox.json: python3 tools/sound/voices.py
Only real people, never a made voice: the owner heard at once that it was a robot. A word nobody has recorded stays a silent bubble.
Files: own/<speaker>/<name>.ogg, more takes as <name>_2.ogg ...; a speaker's folder starts with m_ or f_ (who may use the voice). own/m_owner is the player's. New name -> add its line to W; the word must be the very one in WORDS_, RUDE or GRU in game.js.
Silence at both ends is cut here. Needs numpy, ffmpeg. After a change bump ?u= in src/audio/Voice.js."""
import os,re,glob,json,subprocess
import numpy as np
D=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(D,'../../a/');SR=24000
W={'coglione':'Coglione!','hai_rotto_il_cazzo':'Hai rotto il cazzo!','mortacci_tua':'Mortacci tua!','vaffanculo':'Vaffanculo!','porca_miseria':'Porca miseria!','porca_puttana':'Porca puttana!','porca_vacca':'Porca vacca!','vattene':'Vattene!','figlio_di_puttana':'Figlio di puttana!','ma_sti_cazzi':'Ma sti cazzi!',
'aho':'Ahó!','daje':'Daje!','andiamo':'Andiamo!','attento':'Attento!','mamma_mia':'Mamma mia!','ma_che_fai':'Ma che fai?!','spostati':'Spostati!','permesso':'Permesso!','ahia':'Ahia!','ciao_ciao':'Ciao ciao!','piano':'Piano!','aiuto':'Aiuto!','che_botta':'Che botta!','ndo_vai':"Ahó, ma 'ndo vai?!"}
def read(f):
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ar',str(SR),'-ac','1','-'],capture_output=True,check=True).stdout,'<f4').copy()
    h=int(.05*SR);e=np.array([np.sqrt((x[i:i+h]**2).mean())for i in range(0,len(x)-h,h)]);e=20*np.log10(e/e.max()+1e-6)
    a=next(i for i in range(len(e)-2)if(e[i:i+3]>-26).all());b=max(i for i in range(len(e))if e[i]>-28)
    x=x[max(0,a*h-int(.04*SR)):(b+1)*h+int(.07*SR)];n=h;p=np.sqrt(np.convolve(x*x,np.ones(n)/n,'same').max());x=np.tanh(x/p*.42)
    x[:120]*=np.linspace(0,1,120);x[-1200:]*=np.linspace(1,0,1200);return x
out=[np.zeros(int(.1*SR))];at=.1;M={}
for q in sorted(glob.glob(os.path.join(D,'own/*/'))):
    s=os.path.basename(q[:-1])
    for f in sorted(glob.glob(q+'*.*')):
        w=W[re.sub(r'_\d+$','',os.path.splitext(os.path.basename(f))[0])];x=read(f)
        M.setdefault(w,{}).setdefault(s,[]).append([round(at-.02,3),round(len(x)/SR+.05,3)]);x=np.concatenate([x,np.zeros(int(.12*SR))]);out.append(x);at+=len(x)/SR
d=(np.clip(np.concatenate(out),-1,1)*32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-af','highpass=f=110,equalizer=f=2600:t=q:w=1:g=3','-b:a','64k',OUT+'vox.mp3'],input=d,check=True)
json.dump(M,open(OUT+'vox.json','w'),ensure_ascii=False,separators=(',',':'));print(M,round(at,1),'s')
