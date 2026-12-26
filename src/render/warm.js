/* Everything is drawn once before the ride, one triangle of each thing in a corner of the screen that the next picture covers. That is when a phone builds its shaders and copies pictures and shapes to the graphics chip; done on the way instead, every new street froze the game for a moment.
   Things that arrive later go through add() and are taken a few at a time by tick(), just before a normal picture is drawn. */
const WARM=(()=>{let R,scene,cam;const Q=[],K=new Set();/* a Metal phone builds every shader once more for each kind of picture it draws into: one thing of each kind also goes into the mirrors' picture */
 const fresh=l=>{const N=[];for(const q of l)q.traverse(o=>{if(!o.material||!o.geometry||o.material==MIR.mt)return;const k=[].concat(o.material).map(m=>[...(R.properties.get(m).programs||new Map()).values()].map(p=>p.id)+'/'+m.blending+m.transparent).join()+!!o.isInstancedMesh+!!o.instanceColor+!!o.isSkinnedMesh+o.type+Object.keys(o.geometry.attributes);if(!K.has(k)&&K.add(k))N.push(o)});return N};
 function draw(list,sh){const ch=scene.children,sm=R.shadowMap.autoUpdate,vp=R.getViewport(new THREE.Vector4()),O=[],D=new Map();
  for(const q of list)q.traverse(o=>{O.push([o,o.visible,o.frustumCulled,o.geometry]);o.visible=true;o.frustumCulled=false;for(const g of o.G||[o.geometry])if(g&&!D.has(g)){D.set(g,[g.drawRange.start,g.drawRange.count]);g.setDrawRange(0,3)}});
  try{R.shadowMap.autoUpdate=false;R.setViewport(0,0,2,2);scene.children=ch.filter(o=>o.isLight).concat(list);
   for(let k=0,n=sh==1?0:sh?1:O.some(q=>q[0].G)?3:1;k<n;k++){for(const[o]of O)if(o.G)o.geometry=o.G[k]||o.G[0];R.setRenderTarget(sh==2?MIR.T:null);R.render(scene,cam)}
   /* and once into the shadow picture, which has shaders of its own */if(sh==1){SHADE.redo();R.shadowMap.autoUpdate=true;R.render(scene,cam)}}
  finally{R.setRenderTarget(null);scene.children=ch;sh==1&&SHADE.redo();R.setViewport(vp);R.shadowMap.autoUpdate=sm;for(const[g,r]of D)g.setDrawRange(...r);for(const[o,v,f,g]of O){o.visible=v;o.frustumCulled=f;o.geometry=g}}}
 return{init(r,s,c){R=r;scene=s;cam=c},add(L){for(const o of L)if(!o.isLight)Q.push(o)},get left(){return Q.length},tick(n=2){if(!Q.length)return;const l=Q.splice(0,n);draw(l);const N=MIR.T?fresh(l):[];if(N.length)draw(N,2)},
  /* the whole scene, behind the loading screen */
  async all(up){this.add(scene.children);const A=Q.slice();const n=Q.length;while(Q.length){draw(Q.splice(0,30));up(1-Q.length/n);await new Promise(r=>setTimeout(r,0))}if(MIR.T)draw(this.k=fresh(A),2);draw(A,1)}}})();
