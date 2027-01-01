/* sky: hour-of-day sky dome shader, the HOUR keyframe table hour() in game.js blends between, and the distance-fog shader-chunk patch every film() material picks up. Moved out of actors.js: needs V, C from core.js, FU from film.js, AS from assets.js, THREE. */
/* ---------- sky, light, colour of the hour ---------- */
const AZ=V(-.83,0,-.56).normalize();
const HOUR=[{e:26,z:'#3c7fce',m:'#9cc6e6',h:'#eef0ea',s:'#fff1d8',i:2.75,f:'#d3dde6',a:.66,al:'#a9c0ea',g:'#b8a184',cl:'#ffffff',cs:'#c3cedd',l:.1},/* the golden hour of Rome: from the Aventine to the Gianicolo everything the sun touches turns to gold */{e:13,z:'#4688c8',m:'#bcd0da',h:'#ffdda2',s:'#ffcf88',i:3,f:'#e2dccb',a:.86,al:'#b4c4e0',g:'#c09c74',cl:'#fff6e2',cs:'#bfc3cb',l:.4},{e:5,z:'#4c7ab4',m:'#dcc3a4',h:'#ffbc58',s:'#ffb257',i:3.3,f:'#e2c39c',a:.8,al:'#b0b9cc',g:'#c4905f',cl:'#ffdca6',cs:'#a89a96',l:1.2},/* and it does go down: the disc touches the hills at about 2.7, the last 300 m before the finish lie in the afterglow, under the lamps */{e:-2.2,z:'#2a4687',m:'#d08e88',h:'#ff8f4a',s:'#ff8244',i:.75,f:'#8f7c88',a:.62,al:'#8f9ccf',g:'#9a6a62',cl:'#ffa47c',cs:'#62607c',l:2.8}].map(o=>{const q={...o};for(const k of['z','m','h','s','f','al','g','cl','cs'])q[k]=C(o[k]);return q});
const cu=()=>({value:C('#000')}),skyU={zen:cu(),mid:cu(),hor:cu(),sun:cu(),cl:cu(),cs:cu(),fg:cu(),sd:FU.sd,uT:FU.uT,tx:{value:null},lo:{value:0},ngt:FU.night};
function makeSky(){{AS.left++;const d=()=>{AS.left--},t=new THREE.TextureLoader().load('a/clouds.webp?u=2',d,undefined,d);t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.premultiplyAlpha=false;skyU.tx.value=t}
 const m=new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;gl_Position.z*=.999999;}',fragmentShader:`varying vec3 d;uniform vec3 zen,mid,hor,sun,cl,cs,fg,sd;uniform float uT,lo,ngt;uniform sampler2D tx;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 v=normalize(d);float el=asin(clamp(v.y,-1.,1.))/1.5708,az=atan(v.z,v.x);float a=max(dot(normalize(v.xz+1e-5),normalize(sd.xz)),0.),c=max(dot(v,sd),0.);float y=max(el,0.);
  vec3 hz=mix(mix(mid,zen,.26+.34*lo),hor,pow(a*.5+.5*smoothstep(-.3,1.,dot(normalize(v.xz+1e-5),normalize(sd.xz))),1.6));vec3 k=mix(hz,mid,smoothstep(0.,.20,y));k=mix(k,zen,smoothstep(.10,.62,y));k+=hor*(pow(c,6.)*.22+pow(c,40.)*.35);
  /* photographed clouds (tools/tex/sky.py): red how bright, green how thick; day in the upper half, evening in the lower, one melts into the other */vec2 q=vec2(az/6.28318+.5+uT*.00018,clamp(y/.45,.006,.994)*.5);vec2 t=mix(textureLod(tx,q+vec2(0.,.5),0.).rg,textureLod(tx,q,0.).rg*vec2(1.,.72),smoothstep(.1,1.,lo));float al=t.y*.94*smoothstep(.0,.05,y)*(1.-smoothstep(.31,.435,y));
  vec3 cc=mix(cs*.84,cl*1.12,smoothstep(.1,.95,t.x));cc=mix(cc,hz,.45*(1.-smoothstep(.02,.22,y)));cc+=sun*pow(c,18.)*.45*(1.-al*.6)+hor*pow(c,5.)*.14;k=mix(k,cc,al);
  float ds=smoothstep(.99955,.99975,dot(v,sd));k=mix(k,sun*1.9+.5,ds*(1.-al*.85));
  vec2 sp=vec2(az*60.,el*110.);float st=step(.992,h(floor(sp)))*smoothstep(.30,.0,length(fract(sp)-.5));k+=st*ngt*smoothstep(.25,.7,y)*(1.-al)*.9;
  float m=.008+.026*n(vec2(az*4.,1.))+.010*n(vec2(az*13.,4.)),m2=.004+.016*n(vec2(az*7.,9.));vec3 hc=mix(fg*vec3(.76,.81,.92),hz,.35);if(el<m)k=mix(hc,k,smoothstep(m-.0015,m,el));if(el<m2)k=mix(hc*.86,k,smoothstep(m2-.0015,m2,el));
  gl_FragColor=vec4(max(k,0.),1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb+=(h(gl_FragCoord.xy*.37)-.5)*.012;}`});m.toneMapped=true;
 const s=new THREE.Mesh(new THREE.SphereGeometry(100,48,32),m);s.frustumCulled=false;s.renderOrder=10;/* last of the solid things: only the free sky gets painted */return s}
/* air: distance goes soft and hazy, golden towards the sun */
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFW;\n#endif';THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec3 vFW;uniform float fogDensity;\n#endif';
THREE.ShaderChunk.fog_fragment='';
THREE.ShaderChunk.tonemapping_fragment=`#ifdef USE_FOG
{float fz=length(vFW),ff=1.-exp(-fogDensity*fogDensity*fz*fz);ff=max(ff,.24*(1.-exp(-max(fz-20.,0.)*.0016)));float fa=max(dot(normalize(vFW),vec3(${AZ.x.toFixed(4)},.03,${AZ.z.toFixed(4)})),0.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(vec3(.90,.94,1.04),vec3(1.4,1.14,.82),pow(fa,3.)),min(ff,.93));}
#endif
`+THREE.ShaderChunk.tonemapping_fragment;
