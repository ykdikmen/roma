/* ---------- cars ---------- */
const CARC=['#a9d4c4','#e8604a','#f6efe0','#f2c24e','#7fb0d0','#c8d8b0','#f0a07a','#9ab8c8'],CAR=['c500','csmart','chatch','c500','cpunto','csuv'],CARP=['#cbcccd','#9da2a8','#24272c','#74161c','#c4c6c8','#1d3050','#7d848b','#b3b7bb','#33443a'];/* what Romans drive: white, silver, black, a few colours */
/* one picture for all cars (lamps, wheels, grilles); a mover gets its own material, because its wheels turn by its own metres (roll) */
let CPIC;function carPic(){if(!CPIC){AS.left++;const d=()=>{AS.left--};CPIC=new THREE.TextureLoader().load('a/cars.webp?u=1',d,undefined,d);CPIC.flipY=false;CPIC.encoding=THREE.sRGBEncoding;CPIC.anisotropy=4}return CPIC}
const CMC={},carM=(c,wD,f={})=>uber(c?C(c):null,{wh:1,...f,uni:{wD:wD||{value:0},...f.uni}},{map:carPic()});
function roll(o,m){o.wD={value:0};o.material=m(o.wD);return o}
const CM={};function uMat(c){return CM[c||'']||(CM[c||'']=uber(c?C(c):null))}
/* everything that moves: near and far shapes, and an even lighter one that only the shadow pass sees */
const DYN=new Set();function lodMesh(G,m,far=16,K=THREE.Mesh){const o=new K(G[0],m);o.G=G;o.far=far;o.castShadow=o.receiveShadow=true;DYN.add(o);return o}
function bmesh(n,c,far){const G=lods(BK[n]),o=lodMesh(G,uMat(c),far);o.name=n;return o}
function carInto(B){const t=pick(CAR);PC.push([B.T.clone(),t,pick(t=='c500'?CARC:CARP)])}
function makeCar(i){const t=['ctaxi','c500','chatch','csmart','cvan','c500','csuv','cpunto'][i%8],c=t=='ctaxi'||t=='cvan'?'#cfd0cc':t=='c500'?CARC[(i*3+1)%CARC.length]:CARP[(i*5+2)%CARP.length],g=lodMesh(lods(BK[t]),uMat(''));g.name=t;if(BK[t].car)roll(g,w=>carM(c,w));else g.material=uMat(c);g.L=BK[t].ex[2]/2;if(t=='cvan')g.W=1;if(t=='ctaxi')taxiSign(g);return g}
let TXS;function taxiSign(g){if(!TXS){const b=new Bld();b.bx('solid',0,0,0,.30,.15,.13,'#f6f2df');TXS=[b.geo('|solid'),film({map:cnv(128,64,x=>{x.fillStyle='#fbf7e6';x.fillRect(0,0,128,64);x.fillStyle='#111';x.font='bold 44px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('TAXI',64,34,112)}),emissive:C('#fff2c0'),emissiveIntensity:.12},{gloss:.4})]}const m=new THREE.Mesh(TXS[0],TXS[1]);m.position.set(0,BK.ctaxi.ex[1]-.02,.05);g.add(m)}
/* many copies of a packed model, tinted per copy */
function binst(n,L,par,cast=true){const by={};L.forEach(q=>{const e=q[0].elements;(by[Math.floor(e[12]/90)+','+Math.floor(e[14]/90)]||=[]).push(q)});for(const k in by){const Q=by[k],b=new THREE.Box3(),v=V(0,0,0);Q.forEach(([x])=>b.expandByPoint(v.setFromMatrixPosition(x)));const sp=new THREE.Sphere(b.getCenter(V(0,0,0)),b.getSize(v).length()/2+3),G=lods(BK[n],BK[n].at,sp);instM(G,BK[n].car?CMC.p||(CMC.p=carM()):uMat(''),Q.map(q=>q[0]),Q.map(q=>C(q[2])),n,190,par,cast)}}
/* instanced copies with the same three levels, chosen by distance to the whole cluster */
const NEAR=[],NK=new Map(),NM=new THREE.Matrix4(),N0=new THREE.Matrix4().makeScale(0,0,0);
function instM(G,mt,L,cols,name,far,par,cast=true,live){const m=new THREE.InstancedMesh(G[1],mt,L.length);L.forEach((x,i)=>{m.setMatrixAt(i,x);m.setColorAt(i,cols?cols[i]:WHITE)});m.G=G;m.castShadow=cast;m.receiveShadow=true;m.name=name;cullAdd(m,far,0,1);par.add(m);if(live)return m;
 /* the few copies right next to the camera are drawn in full by a small shared mesh */
 let k=NK.get(G[0].attributes);if(!k){const n=new THREE.InstancedMesh(G[0],mt,6);n.setColorAt(0,WHITE);n.G=G;n.count=0;n.castShadow=n.receiveShadow=true;n.frustumCulled=false;n.name=name+'*';n.free=1;DYN.add(n);n.lv=-1;NK.set(G[0].attributes,k={n,on:[]});par.add(n)}
 NEAR.push({m,L,cols,k});return m}
function nearTick(p,z){for(const[,k]of NK)k.w=[];for(const c of NEAR){const s=c.m.geometry.boundingSphere,o=c.k;if(Math.hypot(s.center.x-p.x,s.center.z-p.z)-s.radius>16*z)continue;c.L.forEach((x,i)=>{const e=x.elements,d=(e[12]-p.x)**2+(e[14]-p.z)**2;if(d<((DET<.7?8:12)*z)**2)o.w.push([d,c,i])})}
 for(const[,k]of NK){k.w.sort((a,b)=>a[0]-b[0]);k.w.length=Math.min(6,k.w.length);const id=k.w.map(q=>q[1].m.id+'.'+q[2]).sort().join();if(id==k.id)continue;k.id=id;for(const[,c,i]of k.on){c.m.setMatrixAt(i,c.L[i]);c.m.instanceMatrix.needsUpdate=true}k.on=k.w;k.n.count=k.w.length;k.n.visible=k.w.length>0;k.w.forEach(([,c,i],j)=>{c.m.setMatrixAt(i,N0);c.m.instanceMatrix.needsUpdate=true;k.n.setMatrixAt(j,c.L[i]);k.n.setColorAt(j,c.cols?c.cols[i]:WHITE)});k.n.instanceMatrix.needsUpdate=k.n.instanceColor.needsUpdate=true}}

