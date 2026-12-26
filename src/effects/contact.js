/* CONTACT: the dark patch under everything that stands on the road. The sun's shadow alone leaves cars floating, above all in the shade, where there is none.
   Two instanced meshes, two draws in all: what stands still (add(), before build()) and what moves (tick(), every frame). */
const CONTACT=(()=>{const N=64,L=[],M=new THREE.Matrix4(),A=new THREE.Matrix4(),O=new THREE.Matrix4().makeScale(0,0,0);let mt,geo,mv,n=0,was=0;
 const make=(k)=>{if(!mt){const s=64,d=new Uint8Array(s*s*4);for(let i=0;i<s*s;i++){/* a soft box: dark in the middle, gone at the rim */const x=Math.abs((i%s+.5)/s*2-1),y=Math.abs(((i/s|0)+.5)/s*2-1),q=v=>{const t=Math.min(1,Math.max(0,(1-v)/.52));return t*t*(3-2*t)};d[i*4+3]=255*q(x)*q(y)}
   const t=new THREE.DataTexture(d,s,s);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
   mt=new THREE.MeshBasicMaterial({map:t,color:0x07060a,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,fog:false});geo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)}
  const o=new THREE.InstancedMesh(geo,mt,k);o.frustumCulled=false;o.renderOrder=1;o.name='contact';return o};
 const put=(m,w,l)=>A.makeScale(w*1.36,1,l*1.2).setPosition(0,.035,0).premultiply(m);
 return{
  /* a thing w wide and l long that never moves */
  add(m,w,l){L.push(put(m,w,l).clone())},
  build(sc){if(!L.length)return;const o=make(L.length);L.forEach((m,i)=>o.setMatrixAt(i,m));L.length=0;sc.add(o);return o},
  init(sc){mv=make(N);for(let i=0;i<N;i++)mv.setMatrixAt(i,O);sc.add(mv)},
  begin(){n=0},
  /* o: an object standing on its own origin; up: how high it is off the road */
  put(o,w,l,up=0){if(n>=N||up>1.4)return;const k=1-up/1.4;mv.setMatrixAt(n++,put(o.matrixWorld,w*k,l*k))},
  end(){for(let i=n;i<was;i++)mv.setMatrixAt(i,O);if(n||was){mv.instanceMatrix.needsUpdate=true}was=n;mv.visible=n>0}}})();
