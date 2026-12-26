/* PostProcessing: colour grading and the screen vignette. Bloom already existed (GLOW: screen-space bright-pass + blur + screen blend) and so did anti-aliasing (the renderer's own antialias:true) — this file is the two pieces that didn't exist yet: ACES Filmic tone mapping, set once by game.js's initR(), and a vignette that frames the golden-hour light and tightens a little at speed/turbo, echoing the #spl speed-lines overlay the game already drives from hud(). It's a DOM overlay (#vig in index.html), the same trick #fla/#fade/#spl already use, not a WebGL render pass — a real EffectComposer's passes are ES modules, and this project deliberately has no bundler (see CLAUDE.md) to resolve their bare "three" imports. */
const POST=(()=>{let el=null;
 return{
  /* called once per frame from hud(); vel/turbo drive how tight the vignette pulls in, on: whether we're actually riding (it relaxes to its resting look everywhere else) */
  tick(vel,turbo,on){el??=document.getElementById('vig');set(el.style,'opacity',(on?.26+clamp(vel/26)*.14+turbo*.14:.4).toFixed(2))}
 }
})();
