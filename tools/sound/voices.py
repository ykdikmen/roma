"""Speaks every shout of the game and packs them into a/vox.mp3 + a/vox.json: python3 tools/sound/voices.py <kokoro.onnx> <voices.bin>
Voices: Kokoro-82M (Apache 2.0), if_sara and im_nicola. Needs kokoro-onnx, numpy, ffmpeg. The keys must be the very words of WORDS_, RUDE and GRU in game.js.
After a change bump ?u= in src/audio/Voice.js."""
import sys,os,json,subprocess
import numpy as np
from kokoro_onnx import Kokoro
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../a/')
# word: how to write it so that it is spoken like a Roman (None: as it stands), speed
W={'Mamma mia!':(None,1.05),'Ahia!':('Ahìa!',1.),'Che botta!':(None,1.1),'Aiuto!':(None,1.05),'La mia schiena!':(None,1.1),'Ahó!':('Aòh!',1.),'Piano!':(None,1.05),'Ma che fai?!':(None,1.15),'Oh, guarda!':(None,1.1),'Attento!':(None,1.1),
'Permesso!':(None,1.1),'Piano, piano!':(None,1.15),'Daje!':('Dàie!',1.),'Andiamo!':(None,1.05),'Spostati!':('Spòstati!',1.1),'Volare!':(None,.95),'Mangia questo!':(None,1.15),'Ciao ciao!':(None,1.1),'Il mio tavolo!':(None,1.1),'Che freddo!':(None,1.1),'Fermo!':(None,1.05),
'Ciao!':(None,1.),'Bravo!':(None,1.),'Aspettami!':('Aspèttami!',1.1),'Ti prendo!':(None,1.1),'Scusa!':(None,1.05),'Mamma mia, il vigile!':('Mamma mia, il vìgile!',1.15),
'Mortacci tua!':(None,1.05),'Figlio di puttana!':(None,1.12),'Coglione!':(None,1.05),'Hai rotto il cazzo!':(None,1.15),'Vaffanculo!':(None,1.05),'Vattene!':('Vàttene!',1.08),'Ma sti cazzi!':(None,1.1),
"Ahó, ma 'ndo vai?!":('Aòh, ma ndò vai?!',1.15),'E daje, è verde!':('E dàie, è verde!',1.15),'Mamma mia, che traffico!':(None,1.15),"Ma chi t'ha dato la patente?":(None,1.2),'Sbrigate, su!':('Sbrìgate, su!',1.15),'Bella la Vespa!':(None,1.1)}
GRU=[k for k in W if k in("Ahó, ma 'ndo vai?!",'E daje, è verde!','Mamma mia, che traffico!',"Ma chi t'ha dato la patente?",'Sbrigate, su!','Bella la Vespa!')]
if __name__=='__main__':
    K=Kokoro(sys.argv[1],sys.argv[2]);SR=24000;out=[np.zeros(int(.1*SR),'f4')];at=.1;M={}
    for w,(say,sp)in W.items():
        for s,v in(('m','im_nicola'),('f','if_sara')):
            if s=='f' and w in GRU:continue# the drivers are men
            x,sr=K.create(say or w,voice=v,speed=sp,lang='it');assert sr==SR
            on=np.where(np.abs(x)>.012)[0];x=x[max(0,on[0]-240):on[-1]+1200]
            n=int(.05*SR);p=np.sqrt(np.convolve(x*x,np.ones(n)/n,'same').max());x=np.tanh(x/p*.42)# a shout: dense, all equally loud
            x[-600:]*=np.linspace(1,0,600);M.setdefault(w,{})[s]=[round(at-.02,3),round(len(x)/SR+.05,3)];x=np.concatenate([x,np.zeros(int(.12*SR))]);out.append(x);at+=len(x)/SR
    d=(np.clip(np.concatenate(out),-1,1)*32767).astype('<i2').tobytes()
    # more chest and bite, as from an open helmet
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-af','highpass=f=130,equalizer=f=2600:t=q:w=1:g=4','-b:a','48k',OUT+'vox.mp3'],input=d,check=True)
    json.dump(M,open(OUT+'vox.json','w'),ensure_ascii=False,separators=(',',':'));print(len(M),'words',round(at,1),'s')
