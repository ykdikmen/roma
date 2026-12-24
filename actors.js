/* ---------- cars ---------- */
const CARC=['#a9d4c4','#e8604a','#f6efe0','#f2c24e','#7fb0d0','#c8d8b0','#f0a07a','#9ab8c8'],CAR=['c500','c500','chatch','chatch','c500','cvan'];
const CM={};function uMat(c){return CM[c||'']||(CM[c||'']=uber(c?C(c):null))}
/* everything that moves: near and far shapes, and an even lighter one that only the shadow pass sees */
const DYN=new Set();function lodMesh(G,m,far=16,K=THREE.Mesh){const o=new K(G[0],m);o.G=G;o.far=far;o.castShadow=o.receiveShadow=true;DYN.add(o);return o}
function bmesh(n,c,far){const G=lods(BK[n]),o=lodMesh(G,uMat(c),far);o.name=n;return o}
function carInto(B){const t=pick(CAR);PC.push([B.T.clone(),t,pick(CARC)])}
function makeCar(i){const t=['chatch','ctaxi','c500','cvan','c500','chatch'][i%6],g=bmesh(t,t=='ctaxi'?'#fbf6ea':t=='cvan'?'#8fc0dc':CARC[(i*3+1)%CARC.length]);g.L=BK[t].L;return g}
/* many copies of a packed model, tinted per copy */
function binst(n,L,par,cast=true){const by={};L.forEach(q=>{const e=q[0].elements;(by[Math.floor(e[12]/90)+','+Math.floor(e[14]/90)]||=[]).push(q)});for(const k in by){const Q=by[k],b=new THREE.Box3(),v=V(0,0,0);Q.forEach(([x])=>b.expandByPoint(v.setFromMatrixPosition(x)));const sp=new THREE.Sphere(b.getCenter(V(0,0,0)),b.getSize(v).length()/2+3),G=lods(BK[n],BK[n].at,sp);instM(G,uMat(''),Q.map(q=>q[0]),Q.map(q=>C(q[2])),n,190,par,cast)}}
/* instanced copies with the same three levels, chosen by distance to the whole cluster */
const NEAR=[],NK=new Map(),NM=new THREE.Matrix4(),N0=new THREE.Matrix4().makeScale(0,0,0);
function instM(G,mt,L,cols,name,far,par,cast=true){const m=new THREE.InstancedMesh(G[1],mt,L.length);L.forEach((x,i)=>{m.setMatrixAt(i,x);m.setColorAt(i,cols?cols[i]:WHITE)});m.G=G;m.castShadow=cast;m.receiveShadow=true;m.name=name;cullAdd(m,far);par.add(m);
 /* the few copies right next to the camera are drawn in full by a small shared mesh */
 let k=NK.get(G[0].attributes);if(!k){const n=new THREE.InstancedMesh(G[0],mt,6);n.setColorAt(0,WHITE);n.G=G;n.count=0;n.castShadow=n.receiveShadow=true;n.frustumCulled=false;n.name=name+'*';n.free=1;DYN.add(n);n.lv=-1;NK.set(G[0].attributes,k={n,on:[]});par.add(n)}
 NEAR.push({m,L,cols,k});return m}
function nearTick(p,z){for(const[,k]of NK)k.w=[];for(const c of NEAR){const s=c.m.geometry.boundingSphere,o=c.k;if(Math.hypot(s.center.x-p.x,s.center.z-p.z)-s.radius>16*z)continue;c.L.forEach((x,i)=>{const e=x.elements,d=(e[12]-p.x)**2+(e[14]-p.z)**2;if(d<(12*z)**2)o.w.push([d,c,i])})}
 for(const[,k]of NK){k.w.sort((a,b)=>a[0]-b[0]);k.w.length=Math.min(6,k.w.length);const id=k.w.map(q=>q[1].m.id+'.'+q[2]).sort().join();if(id==k.id)continue;k.id=id;for(const[,c,i]of k.on){c.m.setMatrixAt(i,c.L[i]);c.m.instanceMatrix.needsUpdate=true}k.on=k.w;k.n.count=k.w.length;k.n.visible=k.w.length>0;k.w.forEach(([,c,i],j)=>{c.m.setMatrixAt(i,N0);c.m.instanceMatrix.needsUpdate=true;k.n.setMatrixAt(j,c.L[i]);k.n.setColorAt(j,c.cols?c.cols[i]:WHITE)});k.n.instanceMatrix.needsUpdate=k.n.instanceColor.needsUpdate=true}}

/* ---------- sky, light, colour of the hour ---------- */
const AZ=V(-.83,0,-.56).normalize();
const HOUR=[{e:24,z:'#3d86dc',m:'#8fcaf4',h:'#fff0d2',s:'#ffe9c4',i:2.65,f:'#dfe6f0',a:1.02,al:'#9db8f0',g:'#d8a888',cl:'#fffdf6',cs:'#dde5f7',l:.1},{e:11,z:'#4d8fd4',m:'#f2cfae',h:'#ffd28c',s:'#ffd298',i:2.8,f:'#f6d6b4',a:1.26,al:'#c0c0de',g:'#e6a878',cl:'#fff0cc',cs:'#e2b6b4',l:.5},{e:4.4,z:'#4f6cc6',m:'#f0a4a6',h:'#ffb04a',s:'#ffb870',i:2.75,f:'#efb8a0',a:1.24,al:'#c0acd0',g:'#ec9468',cl:'#ffcf96',cs:'#bd84b0',l:1.3},{e:1.6,z:'#3a4ca4',m:'#e07e98',h:'#ff9450',s:'#ff9c6a',i:1.9,f:'#b8809a',a:1.04,al:'#9488dc',g:'#c47a78',cl:'#ffa880',cs:'#94609a',l:2.6}].map(o=>{const q={...o};for(const k of['z','m','h','s','f','al','g','cl','cs'])q[k]=C(o[k]);return q});
const cu=()=>({value:C('#000')}),skyU={zen:cu(),mid:cu(),hor:cu(),sun:cu(),cl:cu(),cs:cu(),fg:cu(),sd:FU.sd,uT:FU.uT,tx:{value:null},lo:{value:0},ngt:FU.night};
function makeSky(){{AS.left++;const d=()=>{AS.left--},t=new THREE.TextureLoader().load('a/clouds.webp',d,undefined,d);t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.premultiplyAlpha=false;skyU.tx.value=t}
 const m=new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;gl_Position.z*=.999999;}',fragmentShader:`varying vec3 d;uniform vec3 zen,mid,hor,sun,cl,cs,fg,sd;uniform float uT,lo,ngt;uniform sampler2D tx;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 v=normalize(d);float el=asin(clamp(v.y,-1.,1.))/1.5708,az=atan(v.z,v.x);float a=max(dot(normalize(v.xz+1e-5),normalize(sd.xz)),0.),c=max(dot(v,sd),0.);float y=max(el,0.);
  vec3 hz=mix(mix(mid,zen,.12+.22*lo),hor,pow(a*.5+.5*smoothstep(-.3,1.,dot(normalize(v.xz+1e-5),normalize(sd.xz))),1.6));vec3 k=mix(hz,mid,smoothstep(0.,.20,y));k=mix(k,zen,smoothstep(.10,.62,y));k+=hor*(pow(c,6.)*.22+pow(c,40.)*.35);
  vec4 t=textureLod(tx,vec2(az/6.28318+.5+uT*.00018,clamp(y,.004,.996)),0.);float lit=mix(t.r,t.g,lo);float al=t.a*smoothstep(.0,.05,y)*(1.-.92*mix(smoothstep(.12,.32,y),smoothstep(.20,.42,y),lo));
  vec3 cc=mix(cs*(.62+.5*t.b),cl*1.12,lit);cc=mix(cc,hz,.45*(1.-smoothstep(.02,.22,y)));cc+=sun*pow(c,18.)*.55*(1.-al*.6)+hor*pow(c,5.)*.14;k=mix(k,cc,al);
  float ds=smoothstep(.99955,.99975,dot(v,sd));k=mix(k,sun*1.9+.5,ds*(1.-al*.85));
  vec2 sp=vec2(az*60.,el*110.);float st=step(.992,h(floor(sp)))*smoothstep(.30,.0,length(fract(sp)-.5));k+=st*ngt*smoothstep(.25,.7,y)*(1.-al)*.9;
  float m=.008+.026*n(vec2(az*4.,1.))+.010*n(vec2(az*13.,4.)),m2=.004+.016*n(vec2(az*7.,9.));vec3 hc=mix(fg*vec3(.74,.78,.98),hz,.35);if(el<m)k=mix(hc,k,smoothstep(m-.0015,m,el));if(el<m2)k=mix(hc*.86,k,smoothstep(m2-.0015,m2,el));
  gl_FragColor=vec4(max(k,0.),1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb+=(h(gl_FragCoord.xy*.37)-.5)*.012;}`});m.toneMapped=true;
 const s=new THREE.Mesh(new THREE.SphereGeometry(100,48,32),m);s.frustumCulled=false;s.renderOrder=10;/* last of the solid things: only the free sky gets painted */return s}
/* air: distance goes soft and lavender, golden towards the sun */
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFW;\n#endif';THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec3 vFW;uniform float fogDensity;\n#endif';
THREE.ShaderChunk.fog_fragment='';
THREE.ShaderChunk.tonemapping_fragment=`#ifdef USE_FOG
{float fz=length(vFW),ff=1.-exp(-fogDensity*fogDensity*fz*fz);ff=max(ff,.32*(1.-exp(-max(fz-20.,0.)*.0016)));float fa=max(dot(normalize(vFW),vec3(${AZ.x.toFixed(4)},.03,${AZ.z.toFixed(4)})),0.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(vec3(.80,.86,1.12),vec3(1.5,1.12,.78),pow(fa,3.)),min(ff,.93));}
#endif
`+THREE.ShaderChunk.tonemapping_fragment;
