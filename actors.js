/* ---------- cars ---------- */
const CARC=['#a9d4c4','#e8604a','#f6efe0','#f2c24e','#7fb0d0','#c8d8b0','#f0a07a','#9ab8c8'],CAR=['c500','c500','chatch','chatch','c500','cvan'];
const CM={};function uMat(c){return CM[c||'']||(CM[c||'']=uber(c?C(c):null))}
/* everything that moves: near and far shapes, and an even lighter one that only the shadow pass sees */
const DYN=new Set();function lodMesh(G,m,far=16,K=THREE.Mesh){const o=new K(G[0],m);o.G=G;o.far=far;o.castShadow=o.receiveShadow=true;DYN.add(o);return o}
function bmesh(n,c,far){const G=lods(BK[n]),o=lodMesh(G,uMat(c),far);o.name=n;return o}
function carInto(B){const t=pick(CAR);PC.push([B.T.clone(),t,pick(CARC)])}
function makeCar(i){const t=['chatch','ctaxi','c500','cvan','c500','chatch'][i%6],g=bmesh(t,t=='ctaxi'?'#fbf6ea':t=='cvan'?'#8fc0dc':CARC[(i*3+1)%CARC.length]);g.L=BK[t].ex[2]/2;return g}
/* many copies of a packed model, tinted per copy */
function binst(n,L,par,cast=true){const by={};L.forEach(q=>{const e=q[0].elements;(by[Math.floor(e[12]/90)+','+Math.floor(e[14]/90)]||=[]).push(q)});for(const k in by){const Q=by[k],b=new THREE.Box3(),v=V(0,0,0);Q.forEach(([x])=>b.expandByPoint(v.setFromMatrixPosition(x)));const sp=new THREE.Sphere(b.getCenter(V(0,0,0)),b.getSize(v).length()/2+3),G=lods(BK[n],BK[n].at,sp);instM(G,uMat(''),Q.map(q=>q[0]),Q.map(q=>C(q[2])),n,190,par,cast)}}
/* instanced copies with the same three levels, chosen by distance to the whole cluster */
const NEAR=[],NK=new Map(),NM=new THREE.Matrix4(),N0=new THREE.Matrix4().makeScale(0,0,0);
function instM(G,mt,L,cols,name,far,par,cast=true){const m=new THREE.InstancedMesh(G[1],mt,L.length);L.forEach((x,i)=>{m.setMatrixAt(i,x);m.setColorAt(i,cols?cols[i]:WHITE)});m.G=G;m.castShadow=cast;m.receiveShadow=true;m.name=name;cullAdd(m,far,0,1);par.add(m);
 /* the few copies right next to the camera are drawn in full by a small shared mesh */
 let k=NK.get(G[0].attributes);if(!k){const n=new THREE.InstancedMesh(G[0],mt,6);n.setColorAt(0,WHITE);n.G=G;n.count=0;n.castShadow=n.receiveShadow=true;n.frustumCulled=false;n.name=name+'*';n.free=1;DYN.add(n);n.lv=-1;NK.set(G[0].attributes,k={n,on:[]});par.add(n)}
 NEAR.push({m,L,cols,k});return m}
function nearTick(p,z){for(const[,k]of NK)k.w=[];for(const c of NEAR){const s=c.m.geometry.boundingSphere,o=c.k;if(Math.hypot(s.center.x-p.x,s.center.z-p.z)-s.radius>16*z)continue;c.L.forEach((x,i)=>{const e=x.elements,d=(e[12]-p.x)**2+(e[14]-p.z)**2;if(d<((DET<.7?8:12)*z)**2)o.w.push([d,c,i])})}
 for(const[,k]of NK){k.w.sort((a,b)=>a[0]-b[0]);k.w.length=Math.min(6,k.w.length);const id=k.w.map(q=>q[1].m.id+'.'+q[2]).sort().join();if(id==k.id)continue;k.id=id;for(const[,c,i]of k.on){c.m.setMatrixAt(i,c.L[i]);c.m.instanceMatrix.needsUpdate=true}k.on=k.w;k.n.count=k.w.length;k.n.visible=k.w.length>0;k.w.forEach(([,c,i],j)=>{c.m.setMatrixAt(i,N0);c.m.instanceMatrix.needsUpdate=true;k.n.setMatrixAt(j,c.L[i]);k.n.setColorAt(j,c.cols?c.cols[i]:WHITE)});k.n.instanceMatrix.needsUpdate=k.n.instanceColor.needsUpdate=true}}

