/* the look: soft wrapped light, coloured shadows, painted bounce, analytic reflections. Everything draws straight to the screen, so it stays sharp on small laptops. */
const FU={sd:{value:new THREE.Vector3(0,1,0)},sc:{value:new THREE.Color(1,1,1)},zc:{value:new THREE.Color(.3,.5,.9)},hc:{value:new THREE.Color(1,.8,.6)},gc:{value:new THREE.Color(.5,.4,.3)},rc:{value:new THREE.Color(1,.8,.6)},uT:{value:0},ex:{value:1},night:{value:0}};
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;
 float m=max(c.r,max(c.g,c.b))+1e-4,k=m*(1.+m*.055)/(1.+m*.62),q=smoothstep(.55,2.6,m);vec3 a=c/m;a=mix(a,vec3(1.),q*.20);a*=k;a=pow(a,vec3(1.06));float l=dot(a,vec3(.3,.59,.11));a=mix(vec3(l),a,1.04);a+=vec3(.012,.007,.022)*(1.-smoothstep(0.,.3,l));return clamp(a,0.,1.);}`);
/* ramped diffuse */
THREE.ShaderChunk.lights_lambert_pars_fragment=THREE.ShaderChunk.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );','float dw=dot(geometry.normal,directLight.direction);float dotNL=clamp((dw+WRAP)/(1.+WRAP),0.,1.);dotNL=mix(dotNL,smoothstep(.02,.62,dotNL),.5);');
const FP=`uniform vec3 fSd,fSc,fZc,fHc,fGc,fRc;uniform float fNight;varying vec3 vWp;
vec3 envA(vec3 r,float s){float y=r.y;float a=max(dot(normalize(r.xz+1e-4),normalize(fSd.xz)),0.);vec3 h=fHc*mix(.75,1.55,a*a);vec3 k=mix(h,fZc*1.15,smoothstep(0.,.55,y));k+=vec3(1.)*fHc*.55*smoothstep(.28,.34,y)*(1.-smoothstep(.44,.5,y))*smoothstep(-.2,.6,sin(r.x*3.1+r.z*2.3));vec3 g=fGc*mix(.55,.22,smoothstep(0.,-.5,y));k=mix(g,k,smoothstep(-.02-s,.03+s,y));return k+fSc*(pow(max(dot(r,fSd),0.),mix(900.,60.,s*4.))*5.+pow(max(dot(r,fSd),0.),24.)*.35);}
`;
function film(o={},f={}){const m=new THREE.MeshLambertMaterial({vertexColors:true,...o});m.defines={WRAP:(f.wrap??.22).toFixed(2)};
 if(f.leaf)m.defines.LEAF='';if(f.rim)m.defines.RIM=f.rim.toFixed(2);if(f.gloss)m.defines.GLOSS=f.gloss.toFixed(2);if(f.chrome)m.defines.CHROME='';if(f.sss)m.defines.SSS='';if(f.wind)m.defines.WIND=f.wind.toFixed(3);if(f.water)m.defines.WATER='';if(f.puff)m.defines.PUFF='';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{fSd:FU.sd,fSc:FU.sc,fZc:FU.zc,fHc:FU.hc,fGc:FU.gc,fRc:FU.rc,fNight:FU.night,uT:FU.uT});f.uni&&Object.assign(s.uniforms,f.uni);
  s.vertexShader='uniform float uT;varying vec3 vWp;\n'+(f.vp||'')+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef WIND
#ifdef USE_INSTANCING
float wp=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;
#else
float wp=0.;
#endif
transformed.x+=sin(uT*1.5+wp+position.y*.9)*WIND*max(position.y,.2);transformed.z+=cos(uT*1.9+wp+position.x*1.3)*WIND*.8*max(position.y,.2);
#endif
${f.vb||''}`).replace('#include <project_vertex>',`#include <project_vertex>
{vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vWp=(modelMatrix*wq).xyz;}`);
  s.fragmentShader=FP+(f.fp||'')+'\nuniform float uT;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',f.leaf?THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'):'#include <normal_fragment_begin>').replace('#include <color_fragment>','#include <color_fragment>\n'+(f.fc||'')).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{vec3 wn=inverseTransformDirection(normal,viewMatrix),wv=inverseTransformDirection(normalize(vViewPosition),viewMatrix);float nv=clamp(dot(wn,wv),0.,1.);float nl=dot(wn,fSd);
 /* horizon glow on walls that face the sun, bounce from below */
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*(fHc*.16*clamp(nl*.5+.5,0.,1.)+fGc*.20*clamp(.45-wn.y*.55,0.,1.));
#ifdef LEAF
 float bk=pow(clamp(dot(-wv,fSd),0.,1.),3.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.1,1.0,.35)*fSc*(.05+.34*bk);
#endif
#ifdef SSS
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.42,.30)*fSc*.10*smoothstep(-.5,.25,nl)*(1.-smoothstep(.1,.6,nl));
#endif
#ifdef RIM
 float rm=pow(1.-nv,3.2);reflectedLight.indirectDiffuse+=(diffuseColor.rgb*.75+.12)*fRc*rm*RIM*(.35+.65*clamp(wn.y+.35,0.,1.))*(.4+.6*smoothstep(-.8,.4,nl));
#endif
#ifdef CHROME
 vec3 rr_=reflect(-wv,wn);reflectedLight.directDiffuse*=.12;reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*.15+diffuseColor.rgb*envA(rr_,.02)*(.8+.4*pow(1.-nv,4.));
#endif
#ifdef GLOSS
 {vec3 r_=reflect(-wv,wn);float fr=.06+.70*pow(1.-nv,4.2);reflectedLight.indirectDiffuse+=envA(r_,.04)*fr*GLOSS;}
#endif
}`).replace('#include <output_fragment>',(f.fo||'')+'\n#include <output_fragment>')};
 m.customProgramCacheKey=()=>JSON.stringify([m.defines,f.vp,f.vb,f.fp,f.fc,f.fo]);return m}
/* packed coloured models */
const BK={};const b64=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u.buffer};
async function bload(n){if(BK[n])return BK[n];const d=(await(await fetch('a/'+n+'.b.json')).json())[0];d.g=d.p.map(q=>{const V=q.V,P=new Uint16Array(b64(q.p)),N=new Int8Array(b64(q.m)),C_=new Uint8Array(b64(q.c)),p=new Float32Array(V*3),nn=new Int8Array(V*4),c=new Float32Array(V*3);for(let i=0;i<V;i++)for(let j=0;j<3;j++){p[i*3+j]=P[i*3+j]/65535*q.ex[j]+q.lo[j];nn[i*4+j]=N[i*3+j];const k=C_[i*3+j]/255;c[i*3+j]=k*k}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));g.setAttribute('color',new THREE.BufferAttribute(c,3));if(q.u)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b64(q.u)),2));if(q.si){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(b64(q.si)),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(b64(q.sw)),4,true))}
 const ib=b64(q.i);g.setIndex(new THREE.BufferAttribute(q.z==2?new Uint16Array(ib):new Uint32Array(ib),1));g.computeBoundingSphere();return{n:q.n,g}});d.p=null;return BK[n]=d}

/* join coloured parts that can share one material */
function joinG(L){const N=L.reduce((a,g)=>a+g.attributes.position.count,0),K=L.reduce((a,g)=>a+g.index.count,0),p=new Float32Array(N*3),n=new Float32Array(N*3),c=new Float32Array(N*3),ix=new Uint32Array(K);let o=0,k=0;for(const g of L){const P=g.attributes.position,A=g.attributes.normal,C_=g.attributes.color;for(let i=0;i<P.count;i++){const q=(o+i)*3;p[q]=P.getX(i);p[q+1]=P.getY(i);p[q+2]=P.getZ(i);n[q]=A.getX(i);n[q+1]=A.getY(i);n[q+2]=A.getZ(i);c[q]=C_.getX(i);c[q+1]=C_.getY(i);c[q+2]=C_.getZ(i)}const I_=g.index;for(let i=0;i<I_.count;i++)ix[k++]=I_.getX(i)+o;o+=P.count}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(ix,1));return g}
function joinB(n,re,as){const d=BK[n],A=d.g.filter(q=>re.test(q.n)),B=d.g.filter(q=>!re.test(q.n));if(A.length>1)d.g=[...B,{n:as,g:joinG(A.map(q=>q.g))}]}
