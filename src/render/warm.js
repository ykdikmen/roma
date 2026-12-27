/* Everything is drawn once before the ride, one triangle of each thing in a corner of the screen that the next picture covers. That is when a phone builds its shaders and copies pictures and shapes to the graphics chip; done on the way instead, every new street froze the game for a moment.
   Things that arrive later go through add() and are taken a few at a time by tick(), just before a normal picture is drawn. */
const WARM=(()=>{let R,scene,cam;const lv=o=>o.E?[...o.G,o.E]:o.G||o.F||[o.geometry],Q=[];
 function draw(list,sh){const ch=scene.children,sm=R.shadowMap.autoUpdate,vp=R.getViewport(new THREE.Vector4()),O=[],D=new Map();
  for(const q of list)q.traverse(o=>{O.push([o,o.visible,o.frustumCulled,o.geometry,o.count]);if(o.isInstancedMesh)o.count=1;o.visible=true;o.frustumCulled=false;for(const g of lv(o))if(g&&!g.index&&!D.has(g)){/* with an index the whole of it: the browser reads through all of it the first time that very stretch is drawn */D.set(g,[g.drawRange.start,g.drawRange.count]);g.setDrawRange(0,3)}});
  try{R.shadowMap.autoUpdate=false;R.setViewport(0,0,2,2);scene.children=ch.filter(o=>o.isLight).concat(list);
   for(let k=0,n=sh?0:Math.max(1,...O.map(q=>lv(q[0]).length));k<n;k++){for(const[o]of O)if(o.G||o.F){const l=lv(o);o.geometry=l[k]||l[0]}R.render(scene,cam)}
   /* and once into the shadow picture, which has shaders of its own */if(sh){SHADE.redo();R.shadowMap.autoUpdate=true;R.render(scene,cam)}}
  finally{scene.children=ch;sh&&SHADE.redo();R.setViewport(vp);R.shadowMap.autoUpdate=sm;for(const[g,r]of D)g.setDrawRange(...r);for(const[o,v,f,g,c]of O){o.visible=v;o.frustumCulled=f;o.geometry=g;if(o.isInstancedMesh)o.count=c}}}
 return{init(r,s,c){R=r;scene=s;cam=c},add(L){for(const o of L)if(!o.isLight)Q.push(o)},get left(){return Q.length},tick(n=2){if(!Q.length)return;draw(Q.splice(0,n))},
  /* the whole scene, behind the loading screen */
  async all(up){this.add(scene.children);const A=Q.slice();const n=Q.length;while(Q.length){draw(Q.splice(0,30));up(1-Q.length/n);await new Promise(r=>setTimeout(r,0))}draw(A,1);this.done=1}}})();
