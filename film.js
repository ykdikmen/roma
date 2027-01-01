/* the look: soft wrapped light, coloured shadows, painted bounce, analytic reflections. Everything draws straight to the screen, so it stays sharp on small laptops. */
const FU={eL:{value:new THREE.Vector2(.9,.35)},sd:{value:new THREE.Vector3(0,1,0)},sc:{value:new THREE.Color(1,1,1)},zc:{value:new THREE.Color(.3,.5,.9)},hc:{value:new THREE.Color(1,.8,.6)},gc:{value:new THREE.Color(.5,.4,.3)},rc:{value:new THREE.Color(1,.8,.6)},uT:{value:0},/* shadow picture of what moves, and the way there from the one of the standing city */mvT:{value:null},mvM:{value:new THREE.Matrix4().multiplyScalar(0)},ex:{value:1},night:{value:0},/* the light worked out beforehand (src/render/light.js): two pictures; camera x z, 1/size; on, -, lamps, sky; side of the sun, sunlit walls, lamps, how much a wide sky is held back */lgA:{value:null},lgB:{value:null},lgR:{value:new THREE.Vector4(0,0,1,0)},lgK:{value:new THREE.Vector4(0,0,0,2)},lgM:{value:new THREE.Vector4(.3,1.3,1,1.34)}};
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;
 float m=max(c.r,max(c.g,c.b))+1e-4,k=m*(1.+m*.055)/(1.+m*.62),q=smoothstep(.55,2.6,m);vec3 a=c/m;a=mix(a,vec3(1.),q*.20);a*=k;a=pow(a,vec3(1.06));float l=dot(a,vec3(.3,.59,.11));a=mix(vec3(l),a,1.04);a+=vec3(.012,.007,.022)*(1.-smoothstep(0.,.3,l));return clamp(a,0.,1.);}`);
/* the grade, after ACES and before the screen: deeper shade, clearer light, cool in the dark and warm in the bright. A few sums per dot, no extra picture */
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace(/(vec3 ACESFilmicToneMapping[\s\S]*?)return saturate\( color \);/,`$1vec3 g=sqrt(saturate(color));g=mix(g,g*g*(3.-2.*g),.38);float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,.95);/* leaves as they are, not as they are painted */float gr=max(0.,g.g-max(g.r,g.b));g+=vec3(.10,-.30,.06)*gr;g+=mix(vec3(-.012,.0,.016),vec3(.014,.004,-.014),smoothstep(.12,.75,l));g=saturate(g);return g*g;`);
/* soft shadow edge from nine texel reads instead of sixteen: the same look, almost half the reading */
{const c=THREE.ShaderChunk.shadowmap_pars_fragment,a=c.indexOf('vec2 texelSize',c.indexOf('defined( SHADOWMAP_TYPE_PCF_SOFT )')),b=c.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');THREE.ShaderChunk.shadowmap_pars_fragment=c.slice(0,a)+`vec2 st_=shadowCoord.xy*shadowMapSize;vec2 f=fract(st_);ivec2 b_=ivec2(floor(st_));float z_=shadowCoord.z;
#define SHT(X,Y) step(z_,unpackRGBAToDepth(texelFetch(shadowMap,b_+ivec2(X,Y),0)))
/* towards the edge of the picture of shadows they fade, instead of ending in a line that runs ahead of you */vec2 e_=abs(shadowCoord.xy-.5);
#ifdef LEAF
/* among leaves nobody sees a soft edge: one reading instead of nine */shadow=SHT(0,0);
#else
shadow=((SHT(-1,-1)*(1.-f.x)+SHT(0,-1)+SHT(1,-1)*f.x)*(1.-f.y)+(SHT(-1,0)*(1.-f.x)+SHT(0,0)+SHT(1,0)*f.x)+(SHT(-1,1)*(1.-f.x)+SHT(0,1)+SHT(1,1)*f.x)*f.y)*.25;
#endif
shadow=mix(shadow,1.,smoothstep(.36,.495,max(e_.x,e_.y)));
`+c.slice(b).replace(/#endif\s*$/,`#if NUM_DIR_LIGHT_SHADOWS > 0
uniform sampler2D mvT;uniform highp mat4 mvM;
float mvSh(vec4 c){
#ifdef LEAF
return 1.;
#endif
if(mvM[3][3]==0.)return 1.;vec3 p=(mvM*vec4(c.xyz/c.w,1.)).xyz;if(p.x<.004||p.x>.996||p.y<.004||p.y>.996||p.z>1.)return 1.;float z=p.z-.0005;vec2 s=p.xy*vec2(textureSize(mvT,0))-.5,f=fract(s);ivec2 b=ivec2(floor(s));
#define MVT(X,Y) step(z,unpackRGBAToDepth(texelFetch(mvT,b+ivec2(X,Y),0)))
return mix(mix(MVT(0,0),MVT(1,0),f.x),mix(MVT(0,1),MVT(1,1),f.x),f.y);}
#endif
#endif`);
/* a surface turned away from the sun gets nothing from it anyway: there the shadow is not even looked up (the same picture, much less reading) */THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace('all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ]','directLight.visible && receiveShadow && dot( geometry.normal, directLight.direction ) > - uM.x ? mvSh( vDirectionalShadowCoord[ i ] ) * getShadow( directionalShadowMap[ i ]')}
/* ramped diffuse */
THREE.ShaderChunk.lights_lambert_pars_fragment=THREE.ShaderChunk.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );','float dw=dot(geometry.normal,directLight.direction);float dotNL=clamp((dw+uM.x)/(1.+uM.x),0.,1.);dotNL=mix(dotNL,smoothstep(.02,.62,dotNL),.5);');
const FP=`uniform mediump sampler3D lgA;uniform highp sampler2D lgB;uniform vec4 lgR,lgK,lgM;uniform vec4 uM,uN;uniform vec3 fSd,fSc,fZc,fHc,fGc,fRc;uniform float fNight;varying vec3 vWp;
vec3 envA(vec3 r,float s){float y=r.y;float a=max(dot(normalize(r.xz+1e-4),normalize(fSd.xz)),0.);vec3 h=fHc*mix(.75,1.55,a*a);vec3 k=mix(h,fZc*1.15,smoothstep(0.,.55,y));k+=vec3(1.)*fHc*.55*smoothstep(.28,.34,y)*(1.-smoothstep(.44,.5,y))*smoothstep(-.2,.6,sin(r.x*3.1+r.z*2.3));vec3 g=fGc*mix(.55,.22,smoothstep(0.,-.5,y));k=mix(g,k,smoothstep(-.02-s,.03+s,y));return k+fSc*(pow(max(dot(r,fSd),0.),mix(900.,60.,s*4.))*5.+pow(max(dot(r,fSd),0.),24.)*.35);}
`;
/* repeated things dissolve from their full shape into the light one (and at the end into nothing) dot by dot instead of jumping: SPAN writes the two distances into cells of the matrix that are always 0, iMx() takes them out again */
for(const k of['project_vertex','worldpos_vertex'])THREE.ShaderChunk[k]=THREE.ShaderChunk[k].replace('= instanceMatrix *','= iMx() *');THREE.ShaderChunk.common+=`
#ifdef USE_INSTANCING
mat4 iMx(){mat4 m=instanceMatrix;m[0][3]=0.;m[1][3]=0.;return m;}
#endif
`;
/* How strong an effect is goes to the shader as a number (uM: wrap, rim, gloss, wind; f.n -> uN for the material's own snippets), never as text: every text is a drawing program of its own, and an iPhone keeps only 64 to 96 of them ready (see "Few programs" in CLAUDE.md). For the same reason plain things (PL) all carry rim and gloss, switched by the number */
function film(o={},f={}){const m=new THREE.MeshLambertMaterial({vertexColors:true,...o}),PL=!(f.ub||f.wh||f.chrome||f.leaf||f.sss||f.fc||f.fo||f.vb||f.fp||o.alphaTest>0||f.fade),uM={value:new THREE.Vector4(f.wrap??.22,f.rim||0,f.gloss||0,f.wind||0)},uN={value:new THREE.Vector4(...(f.n||[]))};m.defines={};if(f.uni)m.uni=f.uni;/* solid things do not dissolve on phones: a shader that may throw dots away keeps their chips from skipping what lies behind */if(o.alphaTest>0||f.fade&&!PHONE)m.defines.FADE='';
 if(f.leaf)m.defines.LEAF='';if(f.rim||PL)m.defines.RIM='';if(f.gloss||PL)m.defines.GLOSS='';if(f.chrome)m.defines.CHROME='';if(f.sss)m.defines.SSS='';if(f.wind)m.defines.WIND='';if(f.water)m.defines.WATER='';if(f.puff)m.defines.PUFF='';if(f.ub)m.defines.UBER='';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{eL:FU.eL,fSd:FU.sd,fSc:FU.sc,fZc:FU.zc,fHc:FU.hc,fGc:FU.gc,fRc:FU.rc,fNight:FU.night,uT:FU.uT,mvT:FU.mvT,mvM:FU.mvM,uM,uN,lgA:FU.lgA,lgB:FU.lgB,lgR:FU.lgR,lgK:FU.lgK,lgM:FU.lgM});f.uni&&Object.assign(s.uniforms,f.uni);
  s.vertexShader='uniform float uT;uniform vec4 uM;varying vec3 vWp;\n#ifdef FADE\nvarying vec2 vFd;\n#endif\n'+(f.wh?'attribute vec2 wh;uniform float wD;\n':'')+(f.ub?'attribute vec4 ms;varying vec4 vMs;uniform vec3 tC;uniform vec4 sTc;\n':'')+(f.vp||'')+'\n'+(f.wh?s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
mat2 wr=mat2(1.);if(wh.x>0.){float a=wD/wh.x,c=cos(a),n=sin(a);wr=mat2(c,n,-n,c);objectNormal.yz=wr*objectNormal.yz;}`):s.vertexShader).replace('#include <begin_vertex>',`#include <begin_vertex>
${f.wh?'if(wh.x>0.){transformed.yz=wh+wr*(transformed.yz-wh);}':''}
#ifdef WIND
#ifdef USE_INSTANCING
float wp=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;
#else
float wp=0.;
#endif
transformed.x+=sin(uT*1.5+wp+position.y*.9)*uM.w*max(position.y,.2);transformed.z+=cos(uT*1.9+wp+position.x*1.3)*uM.w*.8*max(position.y,.2);
#endif
${f.ub?`vMs=ms;
#ifdef USE_INSTANCING_COLOR
if(floor(ms.w*255.+.5)!=1.)vColor.xyz=color.xyz;
#else
if(floor(ms.w*255.+.5)==1.)vColor.xyz*=tC;
#endif
if(sTc.w>0.&&floor(ms.z*255.+.5)==64.)vColor.xyz=sTc.xyz*clamp(color.r*5.3,.4,1.5);
`:''}${f.vb||''}`).replace('#include <project_vertex>',`#include <project_vertex>
{vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=iMx()*wq;
#endif
#ifdef FADE
vFd=vec2(1.,0.);
#ifdef USE_INSTANCING
{float a=instanceMatrix[0][3],b=instanceMatrix[1][3],d=distance((-viewMatrix[3].xyz*mat3(viewMatrix)).xz,instanceMatrix[3].xz);/* cameraPosition is not filled in for this kind of material */if(a>0.)vFd.x=clamp((d/a-.9)*10.,0.,1.);if(b>0.)vFd.y=clamp((d/b-.9)*10.,0.,1.);}
#endif
#endif
vWp=(modelMatrix*wq).xyz;}`);
  s.fragmentShader=FP+(f.ub?'varying vec4 vMs;uniform vec2 eL;\n':'')+(f.fp||'')+'\nuniform float uT;\n#ifdef FADE\nvarying vec2 vFd;\n#endif\n'+s.fragmentShader.replace('#include <map_fragment>',`#ifdef FADE
if(vFd.x<1.||vFd.y>0.){float n=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));if(n>=vFd.x||n<vFd.y)discard;}
#endif
#include <map_fragment>`).replace('#include <normal_fragment_begin>',f.leaf?THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'):'#include <normal_fragment_begin>').replace('#include <color_fragment>','#include <color_fragment>\n'+(f.fc||'')).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{vec3 wn=inverseTransformDirection(normal,viewMatrix),wv=inverseTransformDirection(normalize(vViewPosition),viewMatrix);float nv=clamp(dot(wn,wv),0.,1.);float nl=dot(wn,fSd);
 /* light of the place: the open sky seen from here in the direction of this surface (warmer towards the sun), tinted by the walls where it is narrow, then what sunlit walls send back, then lamps and shop windows. Far off or unknown: open sky */
 vec4 lA=vec4(.7071,.5,.75,.5),lB=vec4(0.,.06,.6,0.);{vec3 lp=vWp+wn*.9;vec2 lc=abs(lp.xz-lgR.xy);float lk=clamp((125.-max(lc.x,lc.y))*.03,0.,1.)*lgK.x;if(lk>0.){vec2 lu=lp.xz*lgR.z;vec4 b=texture(lgB,lu);float lh=max(lp.y-b.x,0.);b.w*=clamp(1.3-lh*.1,.1,1.);lA=mix(lA,texture(lgA,vec3(lu,min(lh*1.2222/(lh+4.),1.)*.83333+.083333)),lk);lB=mix(lB,b,lk);}}
#if NUM_HEMI_LIGHTS > 0
 {vec3 lq=lA.yzw-.5,wt=vec3(1.+.36*lB.z,1.,1.-.26*lB.z);float l0=lA.x*lA.x,le=max(l0+2.*dot(lq,wn),.02);reflectedLight.indirectDiffuse=diffuseColor.rgb*(mix(hemisphereLights[0].skyColor,fHc,clamp(dot(lq,fSd)*lgM.x*5.,0.,lgM.x))*mix(wt,vec3(1.),min(l0*2.,1.))*(le*(lgK.w-lgM.w*l0*2.))+fSc*wt*(lB.y*lgM.y*(.7-.42*wn.y))+vec3(1.2,.72,.3)*(lB.w*lgK.z*lgM.z));}
#endif
#ifdef LEAF
 float bk=pow(clamp(dot(-wv,fSd),0.,1.),3.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.1,1.0,.35)*fSc*(.05+.34*bk);
#endif
#ifdef SSS
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.42,.30)*fSc*.10*smoothstep(-.5,.25,nl)*(1.-smoothstep(.1,.6,nl));
#endif
#ifdef RIM
 if(uM.y>0.){float rm=pow(1.-nv,3.2);reflectedLight.indirectDiffuse+=(diffuseColor.rgb*.75+.12)*fRc*rm*uM.y*(.35+.65*clamp(wn.y+.35,0.,1.))*(.4+.6*smoothstep(-.8,.4,nl));}
#endif
#ifdef CHROME
 vec3 rr_=reflect(-wv,wn);reflectedLight.directDiffuse*=.12;reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*.15+diffuseColor.rgb*envA(rr_,.02)*(.8+.4*pow(1.-nv,4.));
#endif
#ifdef UBER
 {float mg=vMs.x*2.55,mw=floor(vMs.w*255.+.5);vec3 r_=reflect(-wv,wn);
 if(vMs.z>.5)reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.42,.30)*fSc*.10*smoothstep(-.5,.25,nl)*(1.-smoothstep(.1,.6,nl));
 if(vMs.y>.5){reflectedLight.directDiffuse*=.12;reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*.15+diffuseColor.rgb*envA(r_,.02)*(.8+.4*pow(1.-nv,4.));}
 else if(mg>.01)reflectedLight.indirectDiffuse+=envA(r_,.04)*mix(vec3(1.),diffuseColor.rgb*1.7,.6)*(.10+.78*pow(1.-nv,3.6))*mg;
 if(mw>1.5)totalEmissiveRadiance+=mw<2.5?vec3(1.,.791,.434)*eL.x:vec3(1.,.021,.007)*eL.y;}
#endif
#ifdef GLOSS
 if(uM.z>0.){vec3 r_=reflect(-wv,wn);float fr=.06+.70*pow(1.-nv,4.2);reflectedLight.indirectDiffuse+=envA(r_,.04)*fr*uM.z;}
#endif
}`).replace('#include <output_fragment>',(f.fo||'')+'\n#include <output_fragment>')};
 m.customProgramCacheKey=()=>JSON.stringify([f.ub,f.wh,m.defines,f.vp,f.vb,f.fp,f.fc,f.fo]);return m}
/* packed coloured models */
const BK={};const b64=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u.buffer};
async function bload(n){if(BK[n])return BK[n];const d=(await(await fetch('a/'+n+'.b.json?u='+(n=='helm'?5:4))).json())[0];
 /* U: one mesh with material marks per vertex; three levels of detail share the same vertices */
 const N=d.V,P=new Uint16Array(b64(d.P)),A=new Int8Array(b64(d.M)),K=new Uint8Array(b64(d.C)),p=new Float32Array(N*3),nn=new Int8Array(N*4),c=new Uint16Array(N*4);for(let i=0;i<N;i++){for(let j=0;j<3;j++){p[i*3+j]=P[i*3+j]/65535*d.ex[j]+d.lo[j];nn[i*4+j]=A[i*3+j];const k=K[i*3+j]/255;c[i*4+j]=k*k*65535}c[i*4+3]=65535}
 const at={position:new THREE.BufferAttribute(p,3),normal:new THREE.BufferAttribute(nn,4,true),color:new THREE.BufferAttribute(c,4,true),ms:new THREE.BufferAttribute(new Uint8Array(b64(d.S)),4,true)};if(d.rl){/* wheels: height and place of the axle each point turns around */const w=new Uint8Array(b64(d.rl)),h=new Float32Array(N*2);for(let i=0;i<N;i++)if(w[i])h.set(d.wc[w[i]-1].slice(0,2),i*2);at.wh=new THREE.BufferAttribute(h,2)}if(d.u)at.uv=new THREE.BufferAttribute(new Uint16Array(b64(d.u)),2,true);if(d.T)at.uv=new THREE.BufferAttribute(new Float32Array(b64(d.T)),2);if(d.I){at.skinIndex=new THREE.BufferAttribute(new Uint8Array(b64(d.I)),4);at.skinWeight=new THREE.BufferAttribute(new Uint8Array(b64(d.W)),4,true)}
 d.at=at;/* the saddle is the only brown, unpainted part of the Vespa: marked (ms.z 64), so that sTc can give it another leather */if(n=='vb'){const S=at.ms.array;for(let i=0;i<N;i++){const r=K[i*3],g=K[i*3+1],b=K[i*3+2];if(!S[i*4+3]&&!S[i*4+1]&&r>=30&&r>g*1.3&&g>b*1.1)S[i*4+2]=64}}d.ix=d.L.map(l=>{const ib=b64(l.i),x=new THREE.BufferAttribute(d.z==2?new Uint16Array(ib):new Uint32Array(ib),1);x.a=l.a;return x});const g=new THREE.BufferGeometry();g.attributes=at;g.computeBoundingSphere();d.sp=g.boundingSphere;if(d.rl)d.car=1;delete d.rl;for(const k of 'PMCSTIWLu')delete d[k];return BK[n]=d}
/* wheels of a shape that is one piece: the round parts that stand on the ground, and everything inside them. Turned in the shader (film's wh) by the metres ridden (wD), so a car stays one draw */
function rolls(at,ix,ax){if(at.wh)return at.wh;const P=at.position,N=P.count,par=new Int32Array(N).map((_,i)=>i),f=x=>{while(par[x]!=x)x=par[x]=par[par[x]];return x},M=new Map();/* ax: a shape grown together with its wheels names them (axle height, place along, radius, from, to across); then only patches that lie wholly inside turn */if(!ax)for(let i=0;i<N;i++){const k=Math.round(P.getX(i)*1500)+','+Math.round(P.getY(i)*1500)+','+Math.round(P.getZ(i)*1500),q=M.get(k);q==null?M.set(k,i):par[f(i)]=f(q)}
 for(const x of ix)for(let i=0;i<x.count;i+=3){const a=f(x.getX(i));par[f(x.getX(i+1))]=a;par[f(x.getX(i+2))]=f(a)}
 const C=new Map();for(let i=0;i<N;i++){const r=f(i),c=C.get(r)||C.set(r,{l:[9,9,9],h:[-9,-9,-9],p:[]}).get(r),v=[P.getX(i),P.getY(i),P.getZ(i)];for(let j=0;j<3;j++){c.l[j]=Math.min(c.l[j],v[j]);c.h[j]=Math.max(c.h[j],v[j])}c.p.push(i)}
 const T=(ax||[]).slice(),h=new Float32Array(N*2);if(!ax)for(const c of C.values()){const y=c.h[1]-c.l[1],z=c.h[2]-c.l[2];if(y>.28&&y<1.1&&Math.abs(y-z)<y*.1&&c.l[1]<.07&&c.h[0]-c.l[0]<.45)T.push([(c.h[1]+c.l[1])/2,(c.h[2]+c.l[2])/2,y/2,c.l[0]-.06,c.h[0]+.06])}
 for(const c of C.values())for(const t of T)if(c.l[0]>t[3]&&c.h[0]<t[4]&&c.p.every(i=>Math.hypot(P.getY(i)-t[0],P.getZ(i)-t[1])<t[2]*1.015)){for(const i of c.p){h[i*2]=t[0];h[i*2+1]=t[1]}break}
 at.wh=new THREE.BufferAttribute(h,2);at.wh.n=T.length;return at.wh}
/* three geometries per model: near, far, shadow. The last part of each (stand, hair under a helmet) can be left out */
function lods(d,at=d.at,sp=d.sp){return d.ix.map(x=>{const g=new THREE.BufferGeometry();g.attributes=at;g.index=x;g.boundingSphere=sp;return g})}
const lodP=(G,on)=>G.forEach(g=>g.setDrawRange(0,on?Infinity:g.index.a));
/* the marks need one shader only, so a whole Vespa, car or person is a single draw */
const NOSEAT={value:new THREE.Vector4()},uber=(tint,f={},o={})=>film(o,{rim:.35,wrap:.26,ub:1,...f,uni:{tC:{value:new THREE.Color(1,1,1).copy(tint||WHITE_)},sTc:NOSEAT,...f.uni}}),WHITE_=new THREE.Color(1,1,1);

/* join coloured parts that can share one material */
function joinG(L){const N=L.reduce((a,g)=>a+g.attributes.position.count,0),K=L.reduce((a,g)=>a+g.index.count,0),p=new Float32Array(N*3),n=new Float32Array(N*3),c=new Float32Array(N*3),ix=new Uint32Array(K);let o=0,k=0;for(const g of L){const P=g.attributes.position,A=g.attributes.normal,C_=g.attributes.color;for(let i=0;i<P.count;i++){const q=(o+i)*3;p[q]=P.getX(i);p[q+1]=P.getY(i);p[q+2]=P.getZ(i);n[q]=A.getX(i);n[q+1]=A.getY(i);n[q+2]=A.getZ(i);c[q]=C_.getX(i);c[q+1]=C_.getY(i);c[q+2]=C_.getZ(i)}const I_=g.index;for(let i=0;i<I_.count;i++)ix[k++]=I_.getX(i)+o;o+=P.count}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(ix,1));return g}
