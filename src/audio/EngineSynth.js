/* EngineSynth: the player's own motor, skid/brake and wind sound, built entirely from
   Web Audio oscillators and in-memory noise buffers - no mp3, unlike every other sound
   in the game (SBF/LP in game.js, loaded from a/*.mp3). Mirrors the gear/rate/mix math
   amb() already used to pitch the old sample-based s_idle/s_drive loops (game.js) - same
   inputs, just driving oscillator frequency and filter cutoff instead of playbackRate.
   Other riders' engines (engines() in game.js, heard 3D-panned as they pass) are
   untouched: this only replaces the always-centered sound of your own Vespa.
   init(ac,mst) builds the node graph once, after the AudioContext exists (call it from
   wake(), like every other audio piece); tick(...) is called every frame from amb(). */
const ENGINE=(()=>{
 let N=null;
 const noiseBuf=(ac,secs=2)=>{const n=(ac.sampleRate*secs)|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b};
 function init(ac,mst){if(N)return N;
  const g=ac.createGain();g.gain.value=0;g.connect(mst);
  /* engine: two slightly-detuned saws plus a sub-octave triangle for body, through a
     lowpass that brightens with revs, amplitude-wobbled by a slow LFO for a "putter" */
  const o1=ac.createOscillator(),o2=ac.createOscillator(),sub=ac.createOscillator();
  o1.type=o2.type='sawtooth';sub.type='triangle';o1.frequency.value=60;o2.frequency.value=60.7;sub.frequency.value=30;
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=350;lp.Q.value=.8;
  const eg=ac.createGain();eg.gain.value=0;
  o1.connect(lp);o2.connect(lp);sub.connect(lp);lp.connect(eg).connect(g);
  const lfo=ac.createOscillator();lfo.type='sine';lfo.frequency.value=13;const lfoG=ac.createGain();lfoG.gain.value=0;
  lfo.connect(lfoG).connect(eg.gain);
  o1.start();o2.start();sub.start();lfo.start();
  /* wind: a generated noise loop (no file - just random samples) through a bandpass that
     opens and climbs with speed */
  const nb=noiseBuf(ac);
  const wSrc=ac.createBufferSource();wSrc.buffer=nb;wSrc.loop=true;
  const wbp=ac.createBiquadFilter();wbp.type='bandpass';wbp.frequency.value=900;wbp.Q.value=.6;
  const wG=ac.createGain();wG.gain.value=0;
  wSrc.connect(wbp).connect(wG).connect(g);wSrc.start();
  /* skid/brake: the same kind of noise, through a tighter, higher bandpass - silent until
     a hard brake or a drift asks for it */
  const sSrc=ac.createBufferSource();sSrc.buffer=nb;sSrc.loop=true;
  const sbp=ac.createBiquadFilter();sbp.type='bandpass';sbp.frequency.value=2600;sbp.Q.value=3.2;
  const sG=ac.createGain();sG.gain.value=0;
  sSrc.connect(sbp).connect(sG).connect(g);sSrc.start();
  return N={g,o1,o2,sub,lp,eg,lfo,lfoG,wG,wbp,sG}}
 /* p: {on, vol, rate (same 0.7-1.6 "gear" rate amb() already computes), mix (0-1 idle->pulling
    blend), turbo (0-1), vel, skid (0-1 brake/drift intensity)} */
 function tick(ac,mst,p){const n=init(ac,mst),t=ac.currentTime,rpm=p.on?clamp((p.rate-.7)/.9,0,1):0,
   f0=lerp(46,170,rpm)*(1+p.mix*.18);
  n.g.gain.setTargetAtTime(p.vol,t,.08);
  n.o1.frequency.setTargetAtTime(f0,t,.05);n.o2.frequency.setTargetAtTime(f0*1.012+rpm*2.2,t,.05);n.sub.frequency.setTargetAtTime(f0*.5,t,.05);
  n.lp.frequency.setTargetAtTime(lerp(280,3400,rpm)+p.turbo*900,t,.07);
  n.eg.gain.setTargetAtTime(p.on?lerp(.16,.46,rpm)+p.turbo*.16:0,t,.1);
  n.lfoG.gain.setTargetAtTime(p.on?lerp(.11,.015,rpm):0,t,.12);
  n.wG.gain.setTargetAtTime((p.on?clamp(p.vel/46,0,1):0)*.20,t,.15);n.wbp.frequency.setTargetAtTime(lerp(700,2400,clamp(p.vel/40,0,1)),t,.2);
  n.sG.gain.setTargetAtTime((p.on?p.skid:0)*.46,t,.04)}
 return{init,tick}
})();
