/* Shadows in two layers. Buildings and trees do not move, so their shadow picture is drawn once, in slices over a few frames, and reused until the ride has moved on.
   Every frame only copies that picture and adds what moves, using the lightest shapes. Same shadows, a tenth of the work. */
const SHADE=(()=>{let R,sun,scene,orig,A,B,D,cur=null,job=null,sig='',still=[],mov=[],n0=-1,off=0,cs=0;/* on phones the picture of the standing city is made in many small bites: four big ones were felt as a jolt every ten metres */const SL=matchMedia('(pointer:coarse)').matches?12:4,fake=()=>({visible:true,layers:new THREE.Layers(),children:[],isMesh:false}),sR=fake(),dR=fake(),want={p:new THREE.Vector3(),d:new THREE.Vector3(),s:62};
 const pose=o=>{sun.target.position.copy(o.p);sun.position.copy(o.p).addScaledVector(o.d,260);sun.updateMatrixWorld();sun.target.updateMatrixWorld();const c=sun.shadow.camera;if(cs!=o.s){cs=o.s;c.left=c.bottom=-o.s;c.right=c.top=o.s;c.updateProjectionMatrix()}};
 const fb=t=>R.properties.get(t).__webglFramebuffer;
 const copy=()=>{const gl=R.getContext(),n=D.width;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(A));gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb(D));gl.blitFramebuffer(0,0,n,n,0,0,n,n,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,fb(D))};
 const lists=()=>{if(scene.children.length==n0&&off++%40)return;n0=scene.children.length;still=[];mov=[];for(const o of scene.children)if(o.st)for(const c of o.isMesh?[o]:o.children)still.push(c);else;for(const o of scene.children)if(!o.st&&!o.isLight&&!o.isSprite)mov.push(o);const w=o=>{const g=(o.G||[0,0,o.geometry])[2];return g?(g.index?g.index.count:g.attributes.position.count)*(o.count||1):0};still=still.filter(o=>o.castShadow||!o.isMesh).sort((a,b)=>w(b)-w(a))};
 const part=(L,l,cm,i)=>{const c0=R.clear;sR.children=still.filter((_,k)=>k%SL==i);if(i)R.clear=()=>{};const g=[],h=sR.children.filter(o=>o.pvh);for(const o of h)o.visible=true;for(const o of sR.children)if(o.G){g.push(o.geometry);o.geometry=o.G[2]}sun.shadow.map=B;pose(job);orig(L,sR,cm);let k=0;for(const o of sR.children)if(o.G)o.geometry=g[k++];for(const o of h)o.visible=false;R.clear=c0;B=sun.shadow.map};
 function render(L,sc,cm){if(!R.shadowMap.autoUpdate||!L.length||sc!=scene||L[0]!=sun)return orig(L,sc,cm);
  const n=sun.shadow.mapSize.x;if(!A||A.width!=n){[A,B,D].forEach(t=>t&&t.dispose());const mk=()=>new THREE.WebGLRenderTarget(n,n,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});A=mk();B=mk();D=mk();cur=job=null}
  lists();const far=cur?Math.hypot(cur.p.x-want.p.x,cur.p.y-want.p.y,cur.p.z-want.p.z)/want.s:9,must=!cur||cur.s!=want.s||/* a phone rather shows the old shadows a moment longer than stop for new ones */far>(SL>4?1.3:.5)||cur.d.dot(want.d)<(SL>4?.99:.9994);
  if(must)job=null;if(!job&&(must||far>.16||cur.d.dot(want.d)<.99998))job={p:want.p.clone(),d:want.d.clone(),s:want.s,i:0};
  if(job)do{part(L,sc,cm,job.i++);if(job.i==SL){const t=A;A=B;B=t;cur=job;job=null;break}}while(must);
  pose(cur);sun.shadow.map=D;const c0=R.clear,g=[];R.clear=copy;const D_=[...DYN];for(const o of D_){g.push(o.geometry);o.geometry=o.G[2]}dR.children=mov;try{orig(L,dR,cm)}finally{R.clear=c0;D_.forEach((o,i)=>o.geometry=g[i])}}
 return{init(r,s,sc){R=r;sun=s;scene=sc;if(!R.capabilities.isWebGL2)return;orig=R.shadowMap.render.bind(R.shadowMap);R.shadowMap.render=render;sun.shadow.autoUpdate=true},
  aim(p,d,s){want.p.copy(p);want.d.copy(d);want.s=s;if(!orig)pose(want)},
  /* scenery: never moves again, so its matrices are settled once */
  fix(L){for(const o of L)if(!o.P&&!o.body&&!o.isLight&&!o.isSprite&&!o.isPoints&&!o.free&&!o.st){o.st=1;o.updateMatrixWorld(true);o.traverse(q=>q.matrixAutoUpdate=false);o.matrixWorldAutoUpdate=false}n0=-1},
  redo(){cur=job=null;n0=-1},get busy(){return job?1:0},info:()=>[still.length,mov.length,DYN.size]}})();
/* level of detail: how close something has to be for its full shape */
let lodT=0;const LV=new THREE.Vector3();function lodTick(cam,q,scene){const z=clamp(55/cam.fov,1,3.5)*[1.5,1.2,1,.8,.6,.6][q],p=cam.position;if(++lodT%240==0)for(const o of DYN){let r=o;while(r.parent)r=r.parent;if(r!=scene)DYN.delete(o)}
 if(lodT%8==1)nearTick(p,z);
 for(const o of DYN){if(o.lv==-1)continue;const d=LV.setFromMatrixPosition(o.matrixWorld).distanceTo(p);const k=d<o.far*z*(o.lv?.95:1.05)?0:1;o.lv=k;o.geometry=o.G[k]}
 for(const c of CULL)if(c.o.G&&c.o.visible){const d=Math.max(0,Math.hypot(c.x-p.x,c.z-p.z)-c.r*.75);c.o.geometry=c.o.G[d<45*z*DET?1:2]}}
