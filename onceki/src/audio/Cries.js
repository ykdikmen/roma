/* What the street calls after you: waiters, sellers, tourists. CRY.add(s,o,words,f) puts a mouth at the road (f: a woman); src/environment/Roma.js does it together with the figures.
   tick(d,t,S,say) from ride(): one voice at a time, everybody once in a while; say(mouth,word) is shout() in game.js, which draws the bubble and plays the recording. */
const CRY=(()=>{const L=[];let g=3;
 const add=(s,o,w,f=0)=>{const p=at(s,o),q={position:V(p.x,p.y+.1,p.z),visible:true};L.push({S:s,O:o,w,f,t:0,n:Math.floor(rr(9)),v:q,g:q})};
 function tick(d,t,S,say){if((g-=d)>0)return;for(const m of L){const a=m.S-S;if(a<4||a>17||m.t>t)continue;m.t=t+45;g=2.6+Math.random()*2.5;say(m,m.w[m.n++%m.w.length]);return}}
 return{L,add,tick}})();
