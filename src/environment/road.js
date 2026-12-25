/* road: the route (a closed loop built from map points), the heightfield terrain that follows it, and the painted strip (ribbon) helper that other files use to lay surfaces along the route. Moved out of core.js: needs V, C, clamp, lerp, sst, fb from core.js, THREE and (lazily, at build time) M.ground. */
/* ---- the route: a closed loop laid out like the real map, compressed ---- */
const RP=[[-60,-96,0],[0,-101,0],[65,-89,0],[108,-46,0],[118,10,0],[100,62,0],[50,96,0],[-15,106,0],[-75,108,0],[-118,130,0],[-130,175,0],[-140,224,0],[-178,250,0],[-238,248,0],[-310,240,0],[-365,242,3],[-405,264,12],[-434,296,21],[-460,312,25.5],
 [-477,338,24],[-492,374,16],[-535,398,7],[-590,392,3],[-634,385,3],[-690,380,3],[-728,350,1],[-738,300,1],[-728,245,1],[-742,190,1],[-735,135,2],[-760,94,6],[-800,78,12],[-838,96,18],[-870,88,24],[-893,50,30],[-903,10,34],[-900,-40,36.5],[-902,-85,38],
 [-918,-125,38],[-906,-170,36.5],[-868,-205,31],[-815,-222,23],[-760,-215,13],[-705,-195,3.1],[-659,-182,3],[-605,-172,3],[-540,-165,1.5],[-460,-158,1],[-385,-150,.5],[-320,-146,.5],[-255,-143,.5],[-195,-130,0],[-130,-108,0]];
const PS=[];let PL=0;
{const c=new THREE.CatmullRomCurve3(RP.map(p=>V(p[0],p[2],p[1])),true,'centripetal');c.arcLengthDivisions=5000;PL=c.getLength();const n=Math.round(PL/1.5);for(const p of c.getSpacedPoints(n))PS.push(p);PS.pop();PS.forEach((p,i)=>{const a=PS[(i+PS.length-1)%PS.length],b=PS[(i+1)%PS.length],l=Math.hypot(b.x-a.x,b.z-a.z);p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;p.g=(b.y-a.y)/l})}
const DS=PL/PS.length;
/* position on route: s metres, o metres to the right of centre */
function at(s,o=0){s=((s%PL)+PL)%PL;const f=s/DS,i=Math.floor(f)%PS.length,k=f-Math.floor(f),a=PS[i],b=PS[(i+1)%PS.length],tx=lerp(a.tx,b.tx,k),tz=lerp(a.tz,b.tz,k);return{x:lerp(a.x,b.x,k)-tz*o,y:lerp(a.y,b.y,k),z:lerp(a.z,b.z,k)+tx*o,tx,tz,ry:Math.atan2(tx,tz),g:lerp(a.g,b.g,k)}}
function sNear(x,z){let b=1e9,j=0;PS.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<b){b=d;j=i}});return j*DS}
const SA=sNear(-460,312),SB=sNear(-902,-85),TR0=sNear(-728,350),TR1=sNear(-738,128);
const narrow=s=>sst(TR0-14,TR0+6,s)*(1-sst(TR1-6,TR1+14,s)),hw=s=>lerp(5,3.3,narrow(((s%PL)+PL)%PL));
/* ---- terrain ---- */
const rx=z=>-640+20*Math.sin(z/130),rd=(x,z)=>Math.abs(x-rx(z));
const GA={x:-486,z:292,ux:-.943,uz:-.332},gp=(a,b)=>({x:GA.x+GA.ux*a-GA.uz*b,z:GA.z+GA.uz*a+GA.ux*b});/* b>0 is to the right when facing the balcony */
const gau=(x,z,cx,cz,r0,r1)=>1-sst(r0,r1,Math.hypot(x-cx,z-cz));
function base(x,z){let h=0;h=Math.max(h,20*gau(x,z,-235,95,35,95)+0);h=Math.max(h,24*gau(x,z,-500,290,70,150));const dz=Math.max(0,Math.max(-190-z,z-60)),dx=Math.abs(x+905);h=Math.max(h,36*(1-sst(35,150,Math.hypot(dx,dz*1.1))));h=Math.max(h,9*gau(x,z,-325,-45,20,60));h+=(fb(x/600+9,z/600+9,8,3)-.5)*1.2;return h}
const flats=[[0,0,100,0],[-540,290,60,25.5],[-878,-120,44,38],[-930,12,24,34],[-320,-92,46,.5],[-795,205,20,1],[-405,203,38,3]/* Piazza Bocca della Verità */];
const TX0=-1260,TZ0=-780,TC=6,TW=252,TH=212;let HF;
const parkK=(x,z)=>clamp(Math.max(gau(x,z,-205,-82,40,72),gau(x,z,-530,376,20,60)*.9,gau(x,z,-235,100,85,115),gau(x,z,-255,190,60,140)*(z>165&&z<232?1:0)+0,Math.abs(x+255)<125&&z>150&&z<236?1:0,gau(x,z,-505,290,95,135),1-sst(110,150,Math.hypot(Math.abs(x+905),Math.max(0,Math.max(-190-z,z-60))))));
function makeTerrain(par){
 const n=(TW+1)*(TH+1);HF=new Float32Array(n);const D=new Float32Array(n).fill(99),Y=new Float32Array(n);
 for(const p of PS){const i0=Math.floor((p.x-TX0)/TC),j0=Math.floor((p.z-TZ0)/TC);for(let j=j0-6;j<=j0+7;j++)for(let i=i0-6;i<=i0+7;i++){if(i<0||j<0||i>TW||j>TH)continue;const d=Math.hypot(TX0+i*TC-p.x,TZ0+j*TC-p.z),k=j*(TW+1)+i;if(d<D[k]){D[k]=d;Y[k]=p.y}}}
 const g=new THREE.PlaneGeometry(TW*TC,TH*TC,TW,TH).rotateX(-Math.PI/2),P=g.attributes.position,uv=g.attributes.uv,aP=new Float32Array(n),col=new Float32Array(n*3),cu=C('#9a9288'),cg=C('#d6dcb4'),cd=C('#d9cba6'),cp=C('#8f8a82'),q=new THREE.Color();
 for(let j=0,k=0;j<=TH;j++)for(let i=0;i<=TW;i++,k++){const x=TX0+i*TC,z=TZ0+j*TC;let h=base(x,z);
  if(Math.abs(x+255)<140&&z>140&&z<245)h=lerp(h,-2.2,(1-sst(92,125,Math.abs(x+255)))*(1-sst(18,32,Math.abs(z-190))));
  for(const[a,b,r,y]of flats)h=lerp(h,y-.05,1-sst(r,r+22,Math.hypot(x-a,z-b)));
  {const dx=x-GA.x,dz=z-GA.z,a=dx*GA.ux+dz*GA.uz,b=-dx*GA.uz+dz*GA.ux;if(Math.abs(b)<95&&a>86)h=lerp(h,Math.min(h,2.5),sst(90,98,a)*(1-sst(60,95,Math.abs(b))))}
  if(z>-215&&z<-35)h=Math.min(h,lerp(h,38-sst(-846,-792,x)*33,sst(-215,-180,z)*(1-sst(-70,-35,z))*sst(-850,-842,x)));
  const r=rd(x,z);if(r>33)h=lerp(Y[k]-.22,h,sst(8.5,26,D[k]));h=lerp(-10,h,sst(28,34,r));
  HF[k]=h;P.setXYZ(k,x,h,z);uv.setXY(k,x,z);const pk=parkK(x,z),f=fb(x/300+5,z/300+5,16,4);q.copy(cu).lerp(cp,gau(x,z,0,0,95,130)).lerp(q.clone().copy(cg).lerp(cd,sst(.45,.75,f)),pk);aP[k]=pk;const s=.82+.36*f;col[k*3]=q.r*s;col[k*3+1]=q.g*s;col[k*3+2]=q.b*s}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aP',new THREE.BufferAttribute(aP,1));g.computeVertexNormals();
 /* split into tiles for culling */
 const idx=g.index.array,T=42;for(let b=0;b<TH;b+=T)for(let a=0;a<TW;a+=T){const L=[];for(let j=b;j<Math.min(TH,b+T);j++)for(let i=a;i<Math.min(TW,a+T);i++){const o=(j*TW+i)*6;for(let e=0;e<6;e++)L.push(idx[o+e])}const s=new THREE.BufferGeometry();s.attributes=g.attributes;s.setIndex(L);const cx=TX0+(a+T/2)*TC,cz=TZ0+(b+T/2)*TC;s.boundingSphere=new THREE.Sphere(V(cx,10,cz),T*TC*.75);const m=new THREE.Mesh(s,M.ground);m.receiveShadow=true;par.add(m)}
 const fm=new THREE.MeshStandardMaterial({color:C('#8d8270'),roughness:1}),x1=TX0+TW*TC,z1=TZ0+TH*TC,cx=(TX0+x1)/2,cz=(TZ0+z1)/2;for(const[a,b,w,d]of[[TX0-1500,cz,3000,6000],[x1+1500,cz,3000,6000],[cx,TZ0-1500,x1-TX0,3000],[cx,z1+1500,x1-TX0,3000]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),fm);m.position.set(a,-.3,b);par.add(m)}
}
function gy(x,z){const u=(x-TX0)/TC,v=(z-TZ0)/TC,i=clamp(Math.floor(u),0,TW-1),j=clamp(Math.floor(v),0,TH-1),f=u-i,g=v-j,w=TW+1,a=HF[j*w+i],b=HF[j*w+i+1],c=HF[(j+1)*w+i],d=HF[(j+1)*w+i+1];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
/* strip along the route between two lateral offsets */
function ribbon(B,mat,s0,s1,o1,o2,dy,col='#ffffff',dy2=dy){const a=B.m[B.r+'|'+mat]||(B.m[B.r+'|'+mat]={mat,r:B.r,p:[],n:[],u:[],c:[],i:[]}),c=C(col),n=Math.max(1,Math.round((s1-s0)/1.5)),vert=o1===o2||(typeof o1=='function'&&dy!=dy2);
 for(let i=0;i<=n;i++){const s=lerp(s0,s1,i/n),f=o=>typeof o=='function'?o(s):o,b=a.p.length/3;for(const[o,y]of[[f(o1),dy],[f(o2),dy2]]){const p=at(s,o);a.p.push(p.x,p.y+y,p.z);if(vert)a.n.push(p.tz*(f(o1)>0?1:-1),.2,-p.tx*(f(o1)>0?1:-1));else a.n.push(0,1,0);a.u.push(o+(vert?y:0),s);a.c.push(c.r,c.g,c.b)}if(i<n){if(vert&&f(o1)<0)a.i.push(b,b+2,b+1,b+1,b+2,b+3);else a.i.push(b,b+1,b+2,b+1,b+3,b+2)}}}
/* how sharply the route bends at s: positive turns right */
const kapAt=s=>{const a=at(s-3),b=at(s+3);return Math.atan2(a.tx*b.tz-a.tz*b.tx,a.tx*b.tx+a.tz*b.tz)/6};
