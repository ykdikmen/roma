/* Kerem: body n0. USK.ker(outfit) -> shape and picture. Outfits: 0 burgundy jacket, 1 black leather jacket, 2 white T-shirt, 3 apron of the kitchen */
USK.ker=(fit=0)=>{const{Kit,rnd,seed,hx,css,mx,mix,clamp,ss,noi}=USK;seed(11);PE.g.n0.cell=[0,0];const k=new Kit('n0'),X=k.x,id=k.id;
const reg=i=>{if(k.R[i]!='b')return k.R[i];const a=(k.u[i*2]-1024)/2,b=k.u[i*2+1]/2,I=k.isl[i];if(a>150&&a<360&&b>358&&I.lo[1]>1.2)return'c';if(b>434&&(a<113||a>398)&&I.lo[1]>.8)return'n';if(I.hi[1]<.2)return'f';if(I.hi[1]<1.1)return'l';return a>150&&a<360?'t':'s'};
const RG=[];for(let i=0;i<k.N0;i++)RG.push(reg(i));
const all=L=>{const a=k.d.ix[L].array;return Array.from(a).slice(0,k.d.ix[L].count)},T=all(0),of=(s,L=T)=>{const r=[];for(let i=0;i<L.length;i+=3)if(s.includes(RG[L[i]]))r.push(L[i],L[i+1],L[i+2]);return r};
const every=s=>[0,1,2].flatMap(l=>of(s,all(l)));
const lum=c=>(c[0]+c[1]+c[2])/3;
/* ---------- the head */
const HC=k.chart(of('h'),0),hd=T.filter(()=>1),EY=1.684,MY=1.613;
/* face: longer below the eyes, narrower jaw, a strong straight nose, the corners of the mouth a little up; the beard stands off the skin */
const BRD=k.mask(x=>{/* cheek line, moustache, chin, down the throat */x.beginPath();x.moveTo(302,300);x.bezierCurveTo(312,360,330,392,372,410);x.bezierCurveTo(410,420,440,398,470,382);x.lineTo(500,372);x.lineTo(512,376);x.lineTo(524,372);x.lineTo(554,382);x.bezierCurveTo(584,398,614,420,652,410);x.bezierCurveTo(694,392,712,360,722,300);x.lineTo(752,316);x.bezierCurveTo(748,400,742,452,700,500);x.bezierCurveTo(640,548,560,556,512,556);x.bezierCurveTo(464,556,384,548,324,500);x.bezierCurveTo(282,452,276,400,272,316);x.closePath();x.fill();x.filter='none';x.globalCompositeOperation='destination-out';x.filter='blur(4px)';x.beginPath();x.ellipse(512,414,50,12.5,0,0,7);x.fill();/* bare spots beside the lower lip */for(const s of[-1,1]){x.globalAlpha=.55;x.beginPath();x.ellipse(512+s*44,446,16,8,s*-.4,0,7);x.fill()}},7);
k.push(every('h'),(p,n,c)=>{let[x,y,z]=p;const f=ss(.02,.09,z),lo=ss(EY-.01,1.57,y);/* eyes and mouth inside stay with the skin round them */
 x*=1-.045*lo;y=EY+(y-EY)*(y<EY?1+.05*ss(0,.12,EY-y):1);const ns=Math.exp(-((x/.013)**2))*ss(1.615,1.645,p[1])*(1-ss(1.68,1.705,p[1]))*ss(.10,.125,z);z+=ns*.004;const br=Math.exp(-((x/.012)**2))*Math.exp(-(((p[1]-1.672)/.014)**2))*f;z+=br*.003;
 for(const s of[-1,1]){const m=Math.exp(-(((x-s*.024)/.010)**2)-(((p[1]-MY)/.011)**2))*f;y+=m*.0022;x+=s*m*.0014}
 {/* the hair modelled on the head becomes thinner: hats sit lower, and his own hair is built on top */const q=.085*ss(1.735,1.772,p[1])+.05*ss(1.64,1.70,p[1])*ss(.02,-.05,p[2])*(1-ss(1.735,1.772,p[1]));x*=1-q;y=1.705+(y-1.705)*(1-q*1.1);z=.012+(z-.012)*(1-q)}const b=BRD(c[0]*2,c[1]*2)*(z>.0?1:.6),t=c[1]>232?1:.55;return[x+n[0]*b*.0055*t,y+n[1]*b*.0055*t-b*t*.002,z+n[2]*b*.0055*t]});
/* skin a touch warmer and lighter; hair from black to dark brown */
k.paint(HC,0,(x,y,z,c,a,b)=>{const l=(c[0]+c[1]+c[2])/3,sk=ss(1.12,1.5,c[0]/(c[2]+2))*ss(60,110,l);if(b>300&&a<190)return null;const m=mx(c,[c[0]*1.05+5,c[1]*1.02+4,c[2]*1.0+3],sk);return mx([l*1.25+16,l*1.0+9,l*.82+6],m,Math.max(sk,ss(1.62,1.60,y)))});
/* beard: a soft shade first, then every hair */
{const a=X.getImageData(0,0,1024,1024);for(let y=280;y<580;y++)for(let x=240;x<790;x++){const m=BRD(x,y);if(m<.02)continue;const i=(y*1024+x)*4,g=.86*m*(.9+.1*noi(x*.2,y*.12));for(let c=0;c<3;c++)a.data[i+c]=mix(a.data[i+c],[36,25,19][c],g)}X.putImageData(a,0,0);
 const dir=(x,y)=>{const s=x<512?-1:1,d=Math.abs(x-512);if(y<404&&d<66)return Math.PI/2-s*(.35+d*.011);return Math.PI/2-s*clamp((d-60)*.0016,0,.35)*(y<470?1:-1)};
 k.hairs(BRD,15000,dir,[[20,13,9],[78,55,40]],[7,17],[.7,1.5],.75,[250,285,780,575]);k.hairs((x,y)=>{const m=BRD(x,y);return m>.03&&m<.6?.45:0},5200,dir,[[34,22,15],[70,46,32]],[5,11],[.6,1.1],.6,[250,285,780,575])}
/* eyebrows: full, straight */
{const M=k.mask(x=>{for(const s of[-1,1]){x.beginPath();x.moveTo(512+s*26,258);x.bezierCurveTo(512+s*50,244,512+s*84,238,512+s*118,258);x.bezierCurveTo(512+s*88,250,512+s*56,258,512+s*28,270);x.closePath();x.fill()}},2);k.hairs(M,5200,(x,y)=>x<512?Math.PI+.35-(512-x)*.004:-.35+(x-512)*.004,[[22,14,9],[62,40,27]],[8,15],[.8,1.5],.8,[380,225,645,285])}
/* lips */
{const M=k.mask(x=>{x.beginPath();x.moveTo(458,411);x.quadraticCurveTo(486,398,503,400);x.quadraticCurveTo(512,404,521,400);x.quadraticCurveTo(538,398,566,411);x.quadraticCurveTo(512,440,458,411);x.closePath();x.fill()},2.5),I=X.getImageData(440,385,144,60);for(let y=0;y<60;y++)for(let x=0;x<144;x++){const m=M(440+x,385+y)*.8,i=(y*144+x)*4,l=lum([I.data[i],I.data[i+1],I.data[i+2]])/128,cr=1-.55*Math.exp(-(((385+y-411-Math.abs(x-72)*.02)/2.2)**2));[158,88,78].forEach((c,j)=>I.data[i+j]=mix(I.data[i+j],c*mix(1,l,.6)*cr,m))}X.putImageData(I,440,385)}
/* green-brown eyes; a dark line where the lashes are */
const iris=(c1,c2)=>{const g=X.createRadialGradient(270,955,4,270,955,19);g.addColorStop(0,c2);g.addColorStop(.55,c1);g.addColorStop(.9,c1);g.addColorStop(1,'rgba(20,16,12,.9)');X.fillStyle=g;X.beginPath();X.arc(270,955,18.5,0,7);X.fill();X.fillStyle='#070605';X.beginPath();X.arc(270,955,7.4,0,7);X.fill();X.fillStyle='rgba(255,255,255,.95)';X.beginPath();X.arc(276,948,3.2,0,7);X.fill()};iris("#66633f","#7a5c32");
/* ---------- hair: tile and the swept-back top */
k.strands([40,28,20],[122,86,60],.995);
const Q=k.tris(of('h')),C0=[0,1.705,.012],hw=k.bones({Head:1}),scalp=(u,v)=>{/* u across -1..1, v from the forehead to the neck */const A=mix(.62,3.25,v),sx=u*mix(.86,.98,Math.sin(v*3.14)),d=[sx,Math.sin(A)*Math.sqrt(1-sx*sx*.72),Math.cos(A)*Math.sqrt(1-sx*sx*.72)],l=Math.hypot(...d),e=d.map(q=>q/l),r=k.cast(Q,C0,e);return{e,r,p:e.map((q,i)=>C0[i]+q*r)}};
const lift=(u,v)=>{const s=1-Math.abs(u)**2.2;return .002+(.014*ss(0,.13,v)*(1-ss(.18,.66,v)*.62)*(1-ss(.72,1,v)))*(.16+.84*s)*(1+.25*noi(u*5+3,v*3))+.006*ss(0,.1,v)*(1-ss(.85,1,v))};
const lock=(u,v,h)=>{const q=scalp(clamp(u,-1,1),clamp(v)),z=h;return[q.p[0]+q.e[0]*z,q.p[1]+q.e[1]*z,q.p[2]+q.e[2]*z-.010*ss(0,.12,v)*(1-v)]};
k.grid('top',22,18,(u,v)=>{const U=u*2-1,V=v*v*.35+v*.65,r=.004*(noi(U*16,V*2.2)-.5)*ss(0,.2,V);return{p:lock(U,V,lift(U,V)+r),t:[4+u*248,1024+20+v*420],b:hw}},{lod:[[1,1],[2,2],[4,4]],flip:1});
for(let i=0;i<120;i++){const u0=rnd(-1,1),v0=rnd(0,.55)**1.3,ln=rnd(.28,.5),w=rnd(.012,.024),q=i%4,h0=rnd(.0015,.006),dr=rnd(-.10,.10),tip=rnd(-.002,.003);k.grid('top',2,8,(a,v)=>{const V=v0+v*ln,U=u0*(1-.12*v)+dr*v+(a-.5)*w/.09,m=1-Math.abs(a-.5)*2;return{p:lock(U,V,lift(clamp(U,-1,1),clamp(V))+h0+m*.002+tip*v*v),t:[260+q*64+a*56,1024+4+v*500],b:hw}},{two:1,lod:[[1,1],i%2?0:[2,4],0]})}
const HM={Q:k.tris(of("h")),C:[0,1.705,.012],e:[.0325,EY],w:.077};
/* ---------- the body */
const BC=k.chart(of('tsclfn'),1024),cloth=every('t'),arms=every('s'),col=every('c'),legs=every('l');

const weave=(x,y,f=1)=>1+f*(.045*((x+y)&1?1:-1)*.6+.05*(noi(x*.9,y*.9)-.5)+.09*(noi(x*.05,y*.05)-.5));
const seam=(d,w)=>Math.max(0,1-Math.abs(d)/w);
/* trousers: wide legs, brown shoes */
const trou=(c,wide=.022,shoe=[74,42,26])=>{k.push(legs,(p,n)=>{const w=ss(.98,.70,p[1])*wide+ss(.45,.10,p[1])*wide*.55;const dn=ss(.25,.06,p[1])*.018;return[p[0]+n[0]*w,p[1]-dn,p[2]+n[2]*w*.95]});
 k.paint(BC,1024,(x,y,z,o,a,b)=>{if(b<226&&(a<150||a>360)){const l=lum(o),f=clamp(.72+l/70,.6,1.45),s=Math.sign(x)||1,cx=mix(.095,.115,ss(.9,.1,y)),out=Math.abs(Math.abs(x)-.185)<.002?1:0;let g=weave(a*2,b*2,.7)*f;/* pressed crease, side seam, pocket */g*=1+.10*seam(Math.abs(x)-cx,.004)*(z>0?1:.6);if(y>.84&&y<.985&&z>-.03)g*=1-.35*seam((Math.abs(x)-.105)-(.985-y)*.42,.0022);if(y>1.0)g*=.86;return c.map(q=>q*g)}
  if(b>373&&((a>107&&a<200)||(a>312&&a<404))){const l=lum(o),t=clamp(.55+l/45,.5,1.7);return y<.016?[30,20,14]:[...shoe.map(q=>q*t*weave(a,b,.5)),222]}})};
if(fit==0||fit==1){const L=fit==1,base=L?[44,40,38]:[104,46,50];
 trou(L?[70,78,92]:[34,31,30],L?.012:.026,L?[40,26,18]:[78,45,28]);
 /* jacket: the shirt pushed out, full above a band at the hip */
 const low=y=>y<1.22?1.22-(1.22-y)*1.30:y;
 const puff=y=>.017+(L?.004:.017)*Math.exp(-(((y-1.09)/.09)**2))-(L?0:.004)*ss(1.03,1.0,y);
 k.push(cloth.concat(arms),(p,n,c,i)=>{if(RG[i]=="s"&&Math.abs(p[0])>.21){const a=Math.abs(p[0]),cu=ss(.53,.60,a),w=(L?.010:.017)*(1-cu*.75)+.004*(noi(a*40,p[1]*18,p[2]*18)-.5)*(1-cu);return[p[0]+n[0]*w+Math.sign(p[0])*cu*.012,p[1]+n[1]*w-cu*.012,p[2]+n[2]*w+cu*.004]}const y=p[1],w=puff(y)*(1-ss(1.47,1.54,y)*.7)+.003*(noi(p[0]*22,y*16,p[2]*22)-.5)*(L?.6:1.4);return[p[0]+n[0]*w,low(y)+n[1]*w*.6,p[2]+n[2]*w]});
 k.paint(BC,1024,(x,y,z,o,a,b)=>{const T_=a>150&&a<360&&b<362,S_=(a<150||a>360)&&b>226&&b<436;if(!T_&&!S_)return;const l=clamp(lum(o)/232,.3,1.06);let g=(l**(L?2.4:2.0))*(L?1:weave(a*2,b*2)),sh=0;const X_=Math.abs(x);
  if(T_){const f=z>0;/* placket, yoke, pockets, band */if(f){g*=1-.6*seam(X_-.021,.0022)-.25*seam(X_-.017,.0016);g*=1-.6*seam(y-1.40+X_*.06,.0016)*(X_>.022?1:0);const px=(X_-.105)*.94+(y-1.13)*.34,py=(y-1.13)*.94-(X_-.105)*.34;if(Math.abs(px)<.013&&Math.abs(py)<.066)g*=(Math.abs(px)>.011||Math.abs(py)>.063)?.42:.84}else g*=1-.6*seam(y-1.40,.0024);
   g*=1-.6*seam(y-1.055,.0024);if(y<1.055)g*=.92+.10*Math.sin((Math.atan2(x,z)*.17)*2200)*(L?0:1);g*=1-.45*seam(X_-.165,.003)*(y>1.05?1:0)}
  else{const q=X_;g*=1-.42*seam(q-.555,.002);if(q>.555)g*=.94}
  if(L){/* leather: worn light on the folds */const h=noi(a*.16,b*.10)*.6+noi(a*.5,b*.4)*.4,k_=ss(.62,.9,h)*26+ss(.95,1.03,l)*10;return[...base.map(q=>q*g+k_*g),186]}return base.map((q,i)=>q*g*(1+.06*(noi(a*.4,b*.4)-.5)))});
 /* collar of the jacket, and the one of the shirt inside it */
 const cN=k.weld(col),inC=L?[236,234,228]:[122,118,72];const c0=new Map();for(const i of new Set(col))c0.set(i,k.at(i));
 const swC=k.sw(0,inC),tile=(i,fn)=>{const I=X.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++)I.data.set([...fn(x,y),255],(y*128+x)*4);X.putImageData(I,1536+(i%4)*128,1024+128+(i>>2)*128);return(u,v)=>[1536+(i%4)*128+4+clamp(u)*120,1152+(i>>2)*128+4+clamp(v)*120]};
 /* olive shirt with a fine pale pattern */const pat=tile(0,(x,y)=>{const g=noi(x*.22,y*.22)+.5*noi(x*.5+9,y*.5),q=Math.sin(x*.42+Math.sin(y*.18)*2)*Math.sin(y*.36+Math.sin(x*.15)*2);return L?[238,236,230].map(v=>v*(.94+.06*noi(x*.6,y*.6))):mx([98,96,60],[206,196,150],ss(.25,.6,q*.7+g*.3)).map(v=>v*(.9+.1*noi(x*.8,y*.8)))}),jac=tile(1,(x,y)=>L?[44,40,38].map(v=>v+10*ss(.6,.9,noi(x*.1,y*.1))):base.map(v=>v*weave(x,y)*.98));
 const dup=(name,mapP,uv,lod=[0,1,1])=>{const M=new Map();lod.forEach((L_,l)=>{const t=of('c',all(L_));for(const i of t)if(!M.has(i)){const p=c0.get(i),n=cN[i];M.set(i,k.vert(mapP(p,n),n,uv(p),[0,1,2,3].map(q=>[k.j[i*4+q],k.w[i*4+q]]).filter(q=>q[1]>0)))}k.g(name)[l].push(...t.map(i=>M.get(i)))});return[...M.values()]};
 const cu=p=>[(Math.atan2(p[0],p[2]+.01)/6.283+.5),clamp((p[1]-1.44)/.15)];
 if(!L)dup('c',(p,n)=>[p[0]*.98,p[1]+.004,p[2]*.98-.002],p=>pat(...cu(p)));
 dup('c',(p,n)=>{const o=.010+.010*ss(1.56,1.47,p[1]);return[p[0]*1.05+n[0]*o,p[1]-.010-(L?0:.004),(p[2]+.005)*1.06-.005+n[2]*o]},p=>jac(...cu(p)));
 /* what looks out below and at the neck */
 const CQ=k.tris(of('t').concat(of('l')));const ringR=(a,y)=>Math.max(.10,k.cast(CQ,[0,y,0],[Math.sin(a),0,Math.cos(a)]));
 const hem=L?[238,236,231]:[226,214,184],hm=tile(2,(x,y)=>hem.map(v=>v*(.93+.05*noi(x*.3,y*.05)+.04*noi(x*.9,y*.9))*(y>112&&y<118?.86:1)));
 const bot=low(.995);k.grid('c',36,3,(u,v,i,j)=>{const a=u*6.28318,wv=.006*Math.sin(a*3+1)+.004*Math.sin(a*7),y=mix(bot+.03,bot-.045+wv,v),r=ringR(a,Math.min(y,.99))+(v>.2?.013+.008*v:-.002);const p=[Math.sin(a)*r,y,Math.cos(a)*r*1];return{p,t:hm(u*4%1,v),b:k.bones({Pelvis:.75,Spine:.25})}},{ring:1,two:0,flip:0,lod:[[1,1],[3,1],0]});
 /* front edge that stands proud: a flap with buttons, or a steel zip */
 const TQ=k.tris(of('t')),fz=(x,y)=>{const r=k.cast(TQ,[x,y,0],[0,0,1]);return r},ok=i=>RG[i]=='t';const y1=1.452,y0=bot+.004,flap=tile(3,(x,y)=>{const e=(x<6||x>121)?.55:(x>10&&x<14||x>113&&x<117)?.8:1;return(L?[34,32,33]:base).map(v=>v*e*(L?1:weave(x,y)))});
 k.grid('c',4,20,(u,v)=>{const x=(u-.5)*.040,y=mix(y1,y0,v);return{p:[x,y,Math.max(fz(x,y),fz(0,y)-.004)+.0035-Math.abs(u-.5)**2*.010],t:flap(u,v*3%1),b:k.near([x,low(y)==y?y:1.22-(1.22-y)/1.30,.12],ok)}},{flip:0,lod:[[1,1],[2,4],0]});
 const st=k.sw(1,L?'#b9b6ae':'#3a1016',L?.6:.8);if(L){k.rod('c',[...Array(9)].map((_,i)=>{const y=mix(y1,y0,i/8);return[0,y,fz(0,y)+.006]}),.0028,st,p=>k.near([p[0],p[1],.12],ok),{m:16,n:5})}else for(let i=0;i<6;i++){const y=mix(y1-.02,y0+.02,i/5),m=new THREE.Matrix4().makeRotationX(0);k.ball('c',[0,y,fz(0,y)+.0055],[.0068,.0068,.0028],st,k.near([0,y<1.22?1.22-(1.22-y)/1.30:y,.12],ok),{U:10,V:4,lod:[[1,1],0,0]})}
}
const tr=(tone,fade)=>k.paint(BC,1024,(x,y,z,o,a,b)=>{if(b<226&&(a<150||a>360)){const w=ss(.5,.9,noi(a*.05,b*.03)),t=fade*Math.exp(-(((Math.abs(x)-.10)/.05)**2))*(z>0?1:.5)*(ss(.95,.8,y)*.6+Math.exp(-(((y-.5)/.10)**2))*.4);return[o[0]+t*60+w*4,o[1]+t*62+w*4,o[2]+t*60+w*4]}});
if(fit>1){const Ch=fit==3,skin=[203,146,116],bone=['L UpperArm','L Forearm','L Hand'].map(n=>k.d.b[id[n]]),shirt=Ch?[58,56,58]:[240,238,232];trou(Ch?[38,38,42]:[70,79,95],.012,Ch?[34,30,30]:[214,210,200]);if(!Ch)tr(0,.8);
 const ax=p=>{const s=Math.sign(p[0]),q=[Math.abs(p[0]),p[1],p[2]];let B=1e9,r;for(const i of[0,1]){const a=bone[i],b=bone[i+1],d=b.map((v,j)=>v-a[j]),t=clamp(q.reduce((m,v,j)=>m+(v-a[j])*d[j],0)/d.reduce((m,v)=>m+v*v,0),i?0:-.5,1.1),c=a.map((v,j)=>v+d[j]*t),e=Math.hypot(...c.map((v,j)=>q[j]-v));if(e<B){B=e;r=[[c[0]*s,c[1],c[2]],i+t]}}return r};
 const T0=cloth.concat(arms),keep=new Map([...new Set(arms)].map(i=>[i,k.at(i)])),HEM=.352;
 k.push(T0,(p,n,c,i)=>{const X_=Math.abs(p[0]);if(RG[i]=='s'&&X_>.20){const[c_,t]=ax(p);if(Ch){const m=.96-.10*ss(1.5,1.95,t);return p.map((v,j)=>c_[j]+(v-c_[j])*m)}const m=mix(1,mix(.80,.70,ss(.9,1.9,t)),ss(.20,.27,X_));return p.map((v,j)=>c_[j]+(v-c_[j])*m*(j==1?1.02:1))}
  const y=p[1],d=ss(1.20,1.0,y),w=.004+.010*d+.004*(noi(p[0]*18,y*13,p[2]*18)-.5);const d_=Math.hypot(p[0],p[2]+.012);return[p[0]+n[0]*w,y<1.2?1.2-(1.2-y)*1.34:Math.min(y,1.497-.11*Math.max(0,d_-.06)-.010*ss(.15,.12,d_)+1*ss(.125,.17,d_)),p[2]+n[2]*w]});
 k.paint(BC,1024,(x,y,z,o,a,b)=>{const T_=a>150&&a<360&&b<362,S_=(a<150||a>360)&&b>226&&b<436;if(!T_&&!S_)return;const X_=Math.abs(x);let l=clamp(lum(o)/232,.3,1.05);if(T_&&z>0)l=mix(.92,l,ss(.02,.085,X_+Math.max(0,.10-Math.abs(y-1.45))*-.6));
  if(S_&&!Ch&&X_>.26){/* a bare arm */const q=.97+.06*noi(a*.25,b*.25)+.03*(noi(a*1.3,b*1.3)-.5),r=ss(.42,.55,X_)*.03;return[skin[0]*q,skin[1]*(q-r),skin[2]*(q-r*1.3)]}
  let g=l**(Ch?1.6:1.05);if(T_){g*=1-.22*seam(y-1.012,.0016);if(Ch&&z>0)g*=1-.4*seam(X_-.012,.0014)}else if(Ch)g*=1-.35*seam(X_-.545,.002);if(Ch)g*=.95+.10*Math.sin((x+y)*0+a*5.5)*.6;return shirt.map(v=>v*g*weave(a*2,b*2,Ch?.8:.25))});
 {/* the button strip of the old shirt is smoothed away */const V=[...new Set(cloth)].filter(i=>k.p[i*3+2]>0&&Math.abs(k.p[i*3])<.12),z=V.map(i=>{const[x,y]=k.at(i);let s=0,w=0;for(const j of V){const d=Math.hypot(k.p[j*3]-x,(k.p[j*3+1]-y)*.8);if(d<.05){const q=1-d/.05;s+=k.p[j*3+2]*q;w+=q}}return s/w});V.forEach((i,n)=>k.p[i*3+2]=mix(k.p[i*3+2],z[n]+.003,ss(.12,.08,Math.abs(k.p[i*3]))));k.shade(cloth.concat(arms))}
 /* the plain front: a new cloth with soft folds from the arms and above the hip, the same left and right */
 const jsy=p=>[516+Math.abs(Math.atan2(p[0],p[2]+.01))/3.1416*504,1028+clamp((1.56-p[1])/.68)*504];{const I=X.createImageData(512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){const a=x/512,h=1.56-y/512*.68,arm=ss(1.18,1.34,h)*Math.exp(-(((a-.42)/.22)**2)),hip=ss(1.16,1.0,h),w=noi(x*.02+3,y*.02),f=.93+.05*noi(x*.018,y*.014)-.10*arm*ss(.45,.75,noi((a-.42)*9+(h-1.4)*26,h*5+w))-.13*hip*ss(.5,.85,noi(a*7+w*2,(h+a*.12)*42))+.05*hip*ss(.6,.9,noi(a*7+4,(h+a*.12)*42+.8)),g=f*(1-.3*seam(h-.915,.003))*(1+(Ch?.10*Math.sin(x*1.2):.02*Math.sin((x+y)*1.5))+.04*(noi(x*.8,y*.8)-.5));shirt.forEach((v,j)=>I.data[(y*512+x)*4+j]=v*g);I.data[(y*512+x)*4+3]=255}X.putImageData(I,512,1024);for(const i of new Set(cloth))[k.u[i*2],k.u[i*2+1]]=jsy(k.at(i))}
 /* sleeves of the T-shirt: the old sleeve, short and loose */
 const W_=k.weld(cloth.concat(arms),k.o);
 if(!Ch){const M=new Map(),jr=USK.wear(k,HM).tile(0,(x,y)=>{const f=.90+.10*noi(x*.07,y*.05)+.05*(noi(x*.8,y*.8)-.5);return[240,238,232].map(v=>v*f*(x>112&&x<116?.84:1))}),uvS=i=>jr((Math.abs(k.o[i*3])-.16)/(HEM-.16),(k.o[i*3+2]+.1)/.2);[0,0,1].forEach((L_,l)=>{const t=of('s',all(L_));for(let i=0;i<t.length;i+=3){const v=t.slice(i,i+3);if(v.every(q=>Math.abs(k.o[q*3])>HEM+.03))continue;for(const q of v)if(!M.has(q)){let p=[k.o[q*3],k.o[q*3+1],k.o[q*3+2]];const s=Math.sign(p[0]),[c_]=ax(p),e=ss(.20,.34,Math.abs(p[0]));/* beyond the hem: back onto it */const ov=Math.max(0,Math.abs(p[0])-HEM);if(ov){p[0]-=s*ov;p[1]+=ov*.96}const n=W_[q]||[0,1,0];const f=.0045+.009*e;M.set(q,k.vert([p[0]+n[0]*f,p[1]+n[1]*f-.006*e,p[2]+n[2]*f],n,uvS(q),[0,1,2,3].map(r=>[k.j[q*4+r],k.w[q*4+r]]).filter(r=>r[1]>0)))}k.g('c')[l].push(...v.map(q=>M.get(q)))}})
 }
 /* neckline */
 const NQ=k.tris(of('h')),TQ=k.tris(of('t')),nk=(a,o,y)=>{const r=clamp(k.cast(NQ,[0,y,-.012],[Math.sin(a),0,Math.cos(a)]),.045,.085)+o;return[Math.sin(a)*r,y,-.012+Math.cos(a)*r]},ny=a=>1.520-.027*Math.cos(a),yk=k.wr||(k.wr=USK.wear(k,HM)),YV=5;const rib=k.sw(3,Ch?[236,234,228]:[232,230,224]);{k.grid('c',36,6,(u,v)=>{const a=u*6.28318,p=nk(a,.005+v*(.075+.012*Math.cos(a)),ny(a)),h=1.8-k.cast(TQ,[p[0],1.8,p[2]],[0,-1,0],true),ok=h<1.75,e=ny(a)-.002;p[1]=mix(e,ok?h+.011:e-.05*v,ss(.05,.7,v));if(v>.9)p[1]-=.013;return{p,t:jsy(p),b:k.near(p,i=>'th'.includes(RG[i]))}},{ring:1,flip:0,lod:[[1,1],[2,2],[4,4]]})}k.rod('c',[...Array(18)].map((_,i)=>{const a=i/18*6.2832,y=ny(a);return nk(a,.006,y)}),v=>.0052,rib,p=>k.near(p),{closed:1,m:36,n:6,lod:[[1,1],[2,3],0]});
 if(Ch){/* the apron: dark denim, bib and skirt in one, a pocket, straps */
  const D=[82,84,92],T_=yk.tile(4,(x,y)=>D.map(v=>v*(1+.16*(((x+y)%4)<1?1:-.3)+.10*(noi(x*.7,y*.7)-.5))*((x<3||x>124)?.72:(x==6||x==121)?1.35:1))),AQ=k.tris(of('t').concat(of('l'),of('s').filter((v,i,A)=>1))),TL=k.tris(of('t').concat(of('l'))),hw_=y=>y>1.08?mix(.155,.115,ss(1.12,1.36,y)):mix(.155,.215,ss(1.08,.95,y));
  k.grid('c',14,30,(u,v)=>{const y=mix(1.36,.50,v),w=hw_(y),q=(u-.5)*2,a=q*(y>1.08?1:1.1),x=q*w;let r;if(Math.abs(q*w)<.10||y>1.1){r=k.cast(TL,[x*.96,y,0],[0,0,1])}let p;const A=q*mix(1.0,1.35,ss(1.1,.95,y)),r2=clamp(Math.max(...[-.05,0,.05].map(o=>k.cast(TL,[0,Math.max(y+o,.62),0],[Math.sin(A),0,Math.cos(A)]))),.13,.21)+.014+.012*ss(.9,.5,y);p=[Math.sin(A)*r2,y,Math.cos(A)*r2];if(y<.8){const f=ss(.8,.6,y);p[2]=mix(p[2],.155-.10*q*q,f)}return{p,t:T_(u,v*2%1),b:y>1.02?k.near(p,i=>RG[i]=='t'):(()=>{const h=ss(1.0,.86,y),sL=ss(-.09,.09,p[0]);return k.bones({Pelvis:1-h,'L Thigh':h*sL,'R Thigh':h*(1-sL)})})()}},{two:1,flip:0,lod:[[1,1],[2,3],[7,6]]});
  const st=k.sw(4,[62,64,72]);for(const s of[-1,1]){k.rod('c',[[s*.10,1.352],[s*.095,1.42],[s*.075,1.475],[s*.055,1.50]].map(([x,y],i)=>{const r=k.cast(TL,[x,y,0],[0,0,1]);return[x,y,(r<0?.05:r)+.006]}).concat([[s*.062,1.515,-.02],[s*.03,1.505,-.085],[0,1.50,-.092]]),.006,st,p=>k.near(p,i=>'th'.includes(RG[i])),{m:18,n:5,lod:[[1,1],[3,5],0]})}
  k.grid('c',28,1,(u,v)=>{const a=mix(1.0,5.28,u),y=1.075-v*.022,r=clamp(k.cast(TL,[0,y,0],[Math.sin(a),0,Math.cos(a)]),.1,.2)+.007;return{p:[Math.sin(a)*r,y,Math.cos(a)*r],t:st,b:k.bones({Spine:1})}},{flip:0,lod:[[1,1],[2,1],0]})}
}
/* hats and glasses */
k.shade(every('h').filter(()=>0));
const w=k.wr||USK.wear(k,HM);w.cap('h1',5,'#c9b48f');w.beanie('h2',7,'#7a2530');w.coppola('h3',8,['#6b6356','#4c463d']);
/* rectangular, a little wider above */
const shp=a=>{const c=Math.cos(a),s=Math.sin(a),n=v=>Math.sign(v)*Math.abs(v)**.55;return[n(c)*.0275*(1+.05*s),n(s)*.0175-.001]};
w.glasses('g1',shp,'#17130f','#15110e',{r:.0024,dy:-.002});
{const FQ=k.tris(of('t'));const zc=k.cast(FQ,[.0,1.40,0],[0,0,1])+(fit<2?.012:.008),M=new THREE.Matrix4().makeTranslation(.004,1.375,zc+.006).multiply(new THREE.Matrix4().makeRotationX(-.14)).multiply(new THREE.Matrix4().makeRotationZ(1.42)).multiply(new THREE.Matrix4().makeTranslation(0,-EY,-.118)),v=new THREE.Vector3();w.glasses('g2',shp,'#17130f','#15110e',{r:.0024,dy:-.002,b:k.bones({Spine2:1}),mv:p=>{/* folded: the arms lie behind the glass */const z=p[2]<.095?.108+(.095-p[2])*.06:p[2],x=p[2]<.095?p[0]*(1-(.095-p[2])*7):p[0];v.set(x,p[1],z).applyMatrix4(M);return v.toArray()}})}
/* everything of the body that is seen */
k.toes();k.body((a,b,c)=>{const r=RG[a];return r=="x"||r=="c"?0:"c"});
return k};
