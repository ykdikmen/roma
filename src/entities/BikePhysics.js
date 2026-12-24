/* BikePhysics: the suspension-pitch "weight transfer" feel — the Vespa's nose dips under hard braking and lifts a touch under hard acceleration, eased so it never snaps.
   The real arcade physics (speed, grip, drift, falls, ramps) is drive() in game.js and stays there: it's tightly woven into scoring, sound and multiplayer sync, so splitting it out is its own careful pass (see CLAUDE.md's roadmap). This file holds only the new, self-contained visual add-on, keyed per rider's Vespa model so every rider (you, your friends, the rivals) gets their own feel without touching drive()'s state. */
const BIKE=(()=>{const ST=new WeakMap();
 return{
  /* v: the rider's Vespa Group (used as the identity key), vel: current speed, d: frame delta. Returns a small radian pitch to add to setV()'s rotateX. */
  pitch(v,vel,d){let s=ST.get(v);if(!s)ST.set(v,s={pv:vel,p:0});const a=(vel-s.pv)/Math.max(d,1/60);s.pv=vel;const tgt=clamp(-a*.022,-.085,.05);s.p+=(tgt-s.p)*Math.min(1,d*6);return s.p}
 }
})();
