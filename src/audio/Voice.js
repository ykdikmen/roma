/* What the riders shout, recorded by real people (no made voices: the owner does not want them): a/vox.mp3 holds all words one after the other, a/vox.json says where ({word:{speaker:[[start,length],...takes]}}, m_... or f_...), both from tools/sound/voices.py.
   A word without a recording stays a silent bubble. One word per mouth, two in the air at most: more is a babble.
   load(ac) once, last of all sounds; say(ac,outs,word,{who,f,vol,at}): who = any object (keeps its own pitch), f = a woman (only women's recordings speak for her), any = nobody sees who it is, me = the player, m_owner first; everybody keeps one speaker, at = panner or null. */
const VOX=(()=>{let M=null,B=null,ld=0,on=0;const T=new WeakMap(),W=new WeakMap(),Q=new WeakMap();let qn=0;
 async function load(ac){if(ld)return;ld=1;try{const[j,a]=await Promise.all([fetch('a/vox.json?u=5').then(r=>r.ok?r.json():null),fetch('a/vox.mp3?u=5').then(r=>r.ok?r.arrayBuffer():null)]);if(!j||!a)return;B=await new Promise((r,k)=>ac.decodeAudioData(a,r,k));M=j}catch(e){}}
 function say(ac,outs,w,o){const m=M&&M[w];if(!m)return false;if(!Q.has(o.who))Q.set(o.who,qn++);const k=Object.keys(m).filter(a=>o.any||a[0]==(o.f?'f':'m')),l=o.me&&m.m_owner||m[k[Q.get(o.who)%k.length]],c=l&&l[Math.random()*l.length|0];if(!c||on>1||(T.get(o.who)||0)>ac.currentTime)return false;
  if(!W.has(o.who))W.set(o.who,o.me?1:.95+Math.random()*.11);const r=W.get(o.who),s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;s.buffer=B;s.playbackRate.value=r;g.gain.value=o.vol;s.connect(g);let e=g;if(o.at)g.connect(e=o.at);outs.forEach(x=>e.connect(x));
  on++;T.set(o.who,t+c[1]/r+.25);s.onended=()=>{on--;s.disconnect();g.disconnect();e.disconnect()};s.start(t,c[0],c[1]);return true}
 /* can this mouth say it aloud */const has=(w,f)=>!!(M&&M[w]&&Object.keys(M[w]).some(a=>a[0]==(f?'f':'m')));
 return{load,say,has,get ok(){return!!M}}})();
