/* Your own Vespa: two real scooter recordings (a/s_idle.mp3 ticking over, a/s_drive.mp3 pulling) blended by revs, plus soft wind and tyres.
   A Vespa has an automatic belt drive, no gears: the revs rise and fall smoothly and stay in a narrow, low band. Keep it quiet and dark - it is on all the time.
   An earlier version made of oscillators was loud and buzzy and the owner disliked it; don't go back to that.
   init(ac,mst) once from wake(); tick() every frame from amb(). The other riders' engines are in engines() in game.js. */
const ENGINE=(()=>{let N=null,r=0;
 function init(ac,mst){if(N)return N;const G=(v=0)=>{const g=ac.createGain();g.gain.value=v;return g},F=(t,f,q,d)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;if(q)b.Q.value=q;if(d)b.gain.value=d;return b},
  g=G(),lp=F('lowpass',1500,.4),i=G(),b=G();g.connect(mst);
  /* the recording rings around 900 Hz, which is most of what a phone speaker plays: take that down and lift the body just above what it cannot play */
  const ring=F('peaking',930,.7,-9),body=F('peaking',320,.7,8);i.connect(ring);b.connect(ring);ring.connect(body).connect(lp).connect(g);
  /* the thump itself is at 40-70 Hz, below any phone speaker: bend that part a little so its overtones (120-400 Hz) carry the beat */
  const lo=F('lowpass',150,.5),dr=G(7),sh=ac.createWaveShaper(),hp=F('highpass',110,.5),top=F('lowpass',700,.5),th=G(.26),c=new Float32Array(257);for(let k=0;k<257;k++){const x=k/128-1;c[k]=Math.tanh(x*2.2+.35)-Math.tanh(.35)}sh.curve=c;i.connect(lo);b.connect(lo);lo.connect(dr).connect(sh).connect(hp).connect(top).connect(th).connect(g);
  const n=ac.sampleRate*2|0,nb=ac.createBuffer(1,n,ac.sampleRate),d=nb.getChannelData(0);let y=0;for(let k=0;k<n;k++){y+=(Math.random()*2-1-y)*.35;d[k]=y}
  const noise=(f,q)=>{const s=ac.createBufferSource(),w=F('bandpass',f,q),a=G();s.buffer=nb;s.loop=true;s.connect(w).connect(a).connect(g);s.start();return[a,w]};
  const[wG,wF]=noise(500,.5),[sG]=noise(1300,1.2);return N={g,lp,i,b,wG,wF,sG}}
 const loop=(ac,buf,len,to)=>{const s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=.12;s.loopEnd=.12+len;s.connect(to);s.start(0,.12);return s};
 /* p: glide (game.js), on, vol, d seconds, gas 0/1, vel, turbo 0..1, skid 0..1, buf [idle, drive] with their loop lengths len */
 function tick(ac,mst,p){const n=init(ac,mst),t=ac.currentTime,set=(a,v,k)=>p.glide(a,v,t,k);
  if(!n.si&&p.buf[0])n.si=loop(ac,p.buf[0],p.len[0],n.i);if(!n.sd&&p.buf[1])n.sd=loop(ac,p.buf[1],p.len[1],n.b);
  const v=clamp(p.vel/27),to=p.on?p.gas?.30+.48*v+p.turbo*.22:.40*v:0;r+=(to-r)*Math.min(1,p.d*(to>r?1.9:1.3));
  const m=sst(.05,.26,r),wob=1+Math.sin(t*1.7)*.006+Math.sin(t*4.3)*.004;
  set(n.g.gain,p.vol,.08);set(n.i.gain,p.on?(1-m)*.24:0,.12);set(n.b.gain,p.on?m*lerp(.46,.62,r)*(p.gas?1:.72):0,.12);
  if(n.si)set(n.si.playbackRate,lerp(.96,1.55,m)*wob,.08);if(n.sd)set(n.sd.playbackRate,lerp(.66,1.04,r)*wob,.08);
  set(n.lp.frequency,lerp(800,1500,r),.1);
  set(n.wG.gain,p.on?v*v*.022:0,.2);set(n.wF.frequency,lerp(350,800,v),.2);set(n.sG.gain,p.on?p.skid*.07:0,.05)}
 return{init,tick,get revs(){return r}}})();
