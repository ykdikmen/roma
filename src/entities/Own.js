/* what only the two hidden riders have (names in Us.js): a black Vespa with yellow and red from front to back and one in pink, the helmets that belong to them, number plates, a scarf and a crest of their own.
   Stripes and hearts are worked out in the shader from the place on the body, one text for all four, so they cost one drawing program; the lettering is one small picture, made when first worn.
   No club badge, no brand: everything here is drawn for them. */
const OWN=(()=>{const PC={roma:'#131316',rosa:'#df2486'},RED='#8e1220',YEL='#e39a1c',WH='#fbf4f4',M_={},NM={roma:['Roma','Roma'],rosa:['Pink','Pembe']};
/* sW: what is painted (0 stripes of a helmet, 1 black Vespa, 2 pink Vespa, 3 pink helmet), half width */
const FX={rim:.4,vp:'varying vec3 vOp;',vb:'vOp=position;',fp:`varying vec3 vOp;uniform vec3 sA,sB;uniform vec2 sW;
/* how far from the edge of a heart (Inigo Quilez, MIT): an even edge at any size */float hrt(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.35355;vec2 a=p-vec2(0.,1.),b=p-.5*max(p.x+p.y,0.);return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y);}
float inH(vec2 p){p=p*.5+vec2(0.,.52);float w=clamp((fwidth(p.x)+fwidth(p.y))*.6,.004,.2);return 1.-smoothstep(-w,w,hrt(p));}
float bnd(float x,float a,float b){float e=max(fwidth(x),.0006);return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}`,
 fc:`if(floor(vMs.w*255.+.5)==1.){vec3 q=diffuseColor.rgb;float x=vOp.x,w=sW.y;
if(sW.x<1.5){q=mix(q,sA,bnd(x,-w,0.));q=mix(q,sB,bnd(x,0.,w));
 if(sW.x>.5){float d=vOp.z+.50+(vOp.y-.58)*.62,s=step(.10,abs(x))*step(vOp.z,-.16)*step(.34,vOp.y);q=mix(q,sA,s*bnd(d,-.062,0.));q=mix(q,sB,s*bnd(d,0.,.062));}}
else{q=mix(q,sA,max(bnd(abs(x),w*.42,w),0.));
 if(sW.x<2.5){float s=step(.10,abs(x))*step(vOp.z,-.16);vec2 p=vec2(vOp.z+.53,vOp.y-.575);q=mix(q,sA,s*inH(p/.088));q=mix(q,sB,s*inH(p/.066));q=mix(q,sA,s*max(inH((p-vec2(.165,.045))/.026),inH((p+vec2(.165,.02))/.022)));}
 else{vec2 p=vec2(vOp.z+.02,vOp.y-.055);float s=step(.06,abs(x));q=mix(q,sA,s*inH(p/.034));}}
diffuseColor.rgb=q;}`};
const paint=(k,mode,w,more={})=>uber(C(PC[k]),{...FX,uni:{sA:{value:C(k=='roma'?RED:WH)},sB:{value:C(k=='roma'?YEL:PC.rosa)},sW:{value:new THREE.Vector2(mode,w)},...more}});
/* the Vespa's paint, with the seat of the garage (ST) */
const body=(k,seat)=>M_[k+(seat||'')]||(M_[k+(seat||'')]=(()=>{const c=seat&&C(seat);return paint(k,k=='roma'?1:2,k=='roma'?.031:.034,c?{sTc:{value:new THREE.Vector4(c.r,c.g,c.b,1)}}:{})})());
const helm=k=>M_['h'+k]||(M_['h'+k]=paint(k,k=='roma'?0:3,k=='roma'?.027:.024));
/* ---- lettering: one picture 1024x512 */
let pic=null;const heart=(x,X,Y,s)=>{x.beginPath();x.moveTo(X,Y+s*.9);x.bezierCurveTo(X-s*1.5,Y-s*.1,X-s*.8,Y-s*1.1,X,Y-s*.35);x.bezierCurveTo(X+s*.8,Y-s*1.1,X+s*1.5,Y-s*.1,X,Y+s*.9);x.fill()};
const draw=x=>{x.clearRect(0,0,1024,512);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
 /* two number plates: each rides with the name of the other */[['İPEK',PC.rosa],['KEREM',RED]].forEach(([n,c],i)=>{const X=i*256;x.fillStyle='#f3f3ee';x.fillRect(X,0,256,184);x.fillStyle='#1c3f94';x.fillRect(X,0,22,184);x.fillRect(X+234,0,22,184);x.fillStyle='#17171a';x.font='700 '+(n.length>4?56:76)+'px Arial,sans-serif';x.fillText(n,X+128,52);x.font='700 60px Arial,sans-serif';x.fillText('RO',X+76,132);x.fillText('MA',X+184,132);x.fillStyle=c;heart(x,X+130,130,17)});
 /* the crest: a shield, their letters, a scooter */const sh=s=>{x.beginPath();x.moveTo(-92*s,-112*s);x.quadraticCurveTo(0,-140*s,92*s,-112*s);x.lineTo(92*s,12*s);x.quadraticCurveTo(84*s,96*s,0,140*s);x.quadraticCurveTo(-84*s,96*s,-92*s,12*s);x.closePath()};x.save();x.translate(640,150);x.fillStyle=YEL;sh(1.03);x.fill();sh(.95);x.clip();x.fillStyle='#7e1220';x.fillRect(-100,-140,200,290);x.fillStyle=YEL;x.fillRect(-100,-140,200,128);x.fillStyle='#7e1220';x.font='900 66px Georgia,serif';x.fillText('K',-48,-66);x.fillText('İ',50,-66);heart(x,4,-66,19);x.strokeStyle=x.fillStyle=YEL;x.lineWidth=9;for(const q of[-1,1]){x.beginPath();x.arc(q*38,62,16,0,7);x.stroke()}x.beginPath();x.moveTo(-34,44);x.quadraticCurveTo(-20,14,10,34);x.lineTo(26,34);x.lineTo(36,-2);x.lineTo(24,-6);x.stroke();x.fillRect(-42,10,38,12);x.restore();
 /* names in script, white on the paint */const hd='Lobster,cursive';x.font='150px '+hd;x.fillStyle='#fff6fa';x.fillText('İpek',190,400);x.fillStyle=YEL;x.fillText('Roma',520,400);
 /* down the middle of the helmet */x.save();x.translate(800,256);x.rotate(-Math.PI/2);x.font='900 84px Arial,sans-serif';x.letterSpacing='14px';x.fillStyle='#f6f1e6';x.fillText('ROMA',0,0);x.restore();x.save();x.translate(930,256);x.rotate(-Math.PI/2);x.font='104px '+hd;x.fillStyle='#fff6fa';x.fillText('İpek',-30,0);heart(x,120,4,22);x.restore()};
const letters=()=>pic||(pic=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');draw(x);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;document.fonts?.load('80px Lobster','İpekRoma').then(()=>{draw(x);t.needsUpdate=true}).catch(()=>{});return film({map:t,vertexColors:false,alphaTest:.5},{wrap:.4,gloss:.5})})());
/* a piece of the picture laid on a shape: at(u,v) -> where a look at it begins and its direction; what it meets carries the letters */
const RC=new THREE.Raycaster(),A3=new THREE.Vector3(),B3=new THREE.Vector3(),lay=(bk,U,V,r,at)=>{const m=lay.m||(lay.m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({side:2})));m.geometry=new THREE.BufferGeometry();m.geometry.attributes=bk.at;m.geometry.index=bk.ix[0];m.geometry.boundingSphere=bk.sp;const p=[],uv=[],ix=[],ok=[];for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const[o,d]=at(i/U,j/V);RC.set(A3.set(...o),B3.set(...d).normalize());const h=RC.intersectObject(m)[0];ok.push(!!h);if(h)p.push(h.point.x-B3.x*.0022,h.point.y-B3.y*.0022,h.point.z-B3.z*.0022);else p.push(0,0,0);uv.push((r[0]+r[2]*i/U)/1024,1-(r[1]+r[3]*j/V)/512);if(i<U&&j<V){const a=j*(U+1)+i;ix.push([a,a+U+1,a+1],[a+1,a+U+1,a+U+2])}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix.filter(t=>t.every(i=>ok[i])).flat());g.computeVertexNormals();g.setIndex(g.index);return g};
const GG={},geo=(k,f)=>GG[k]||(GG[k]=f()),mesh=g=>{const o=new THREE.Mesh(g,letters());o.receiveShadow=true;return o};
const front=(r,x0,y0,w,h)=>lay(BK.vb,8,8,r,(u,v)=>[[x0+(u-.5)*w,y0+(.5-v)*h,2],[0,0,-1]]);
return{PC,NM,HC:[[PC.roma,'roma'],[PC.rosa,'rosa']],SC:[[RED,YEL]],is:c=>PC.hasOwnProperty(c),body,
 /* lettering and plate of a Vespa */
 dress(G,k){const L=k=='roma'?[mesh(geo('v0',()=>front([540,2,200,296],.098,.745,.072,.107)))]:[mesh(geo('v1',()=>front([60,300,260,200],.094,.752,.082,.063)))];
  const g=geo('p'+k,()=>{const g=new THREE.PlaneGeometry(.162,.116).rotateY(Math.PI).rotateX(.42),u=g.attributes.uv,i=k=='roma'?0:1;for(let j=0;j<4;j++)u.setXY(j,(i*256+u.getX(j)*256)/1024,1-(1-u.getY(j))*184/512);return g}),p=mesh(g);p.position.set(0,.374,-.957);L.push(p);G.add(...L);return L},
 helmet(o,k){const m=mesh(geo('h'+k,()=>lay(BK.helm,3,14,k=='roma'?[756,60,88,392]:[866,40,128,432],(u,v)=>{const a=lerp(1.28,.42,v),x=(u-.5)*(k=='roma'?.034:.045);return[[x,.02+Math.sin(a)*.5,-.03+Math.cos(a)*.5],[0,-Math.sin(a),-Math.cos(a)]]})));m.castShadow=false;o.add(m);return o},hm:helm}})();
