/* hats and glasses for the hidden riders. m: {Q: triangles of the head, C: centre of the skull, e: [x,y] of an eye, w: half width at the temples, hair(a,e): how thick the hair stands there} */
USK.wear=(k,m)=>{const{mix,clamp,ss,noi,hx}=USK,X=k.x,hw=k.bones({Head:1}),PI=Math.PI;
/* tiles of 128 in the lower right corner of the picture, below the plain colours */
const tile=(i,fn)=>{const x0=1536+(i%4)*128,y0=1152+(i>>2)*128,I=X.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const c=fn(x,y);I.data.set([c[0],c[1],c[2],c[3]??255],(y*128+x)*4)}X.putImageData(I,x0,y0);return(u,v)=>[x0+4+clamp(u)*120,y0+4+clamp(v)*120]};
const memo=new Map(),skull=(a,e)=>{const q=a.toFixed(3)+','+e.toFixed(3);let r=memo.get(q);if(r==null){r=k.castf(m.Q,m.C,[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)])+(m.l||0);memo.set(q,r)}return r},dir=(a,e,r,c=m.C)=>[c[0]+Math.sin(a)*Math.cos(e)*r,c[1]+Math.sin(e)*r,c[2]+Math.cos(a)*Math.cos(e)*r];
/* a crown: rim at elevation rim(a), h(a,v): how far off the skull; v 0 rim .. 1 top */
const crown=(g,rim,h,t,o={})=>k.grid(g,32,o.V||12,(u,v)=>{const a=u*2*PI,e=mix(rim(a),PI/2-.001,v);let p=dir(a,e,skull(a,e)+h(a,v));if(o.f)p=o.f(p,a,v);return{p,t:t(u,v),b:hw}},{ring:1,flip:1,lod:[[1,1],[2,2],[4,4]]});
const API={tile,skull,dir,
 /* a peaked cap */
 cap(g,i,col){const c=hx(col),T=tile(i,(x,y)=>{const s=x%64;let q=.95+.05*((x+y)%4<2?1:-1)*.5+.05*(noi(x*.7,y*.7)-.5);if(s<2||s>62)q*=.78;else if(s==4||s==59)q*=y%6<3?1.06:.96;if(y<7)q*=.9;return c.map(v=>v*q)});
  const rim=a=>mix(-.12,.24,(Math.cos(a)+1)/2);crown(g,rim,(a,v)=>.001+.006*ss(0,.25,v)+.005*Math.sin(v*2.8)+.004*Math.max(0,Math.cos(a))*Math.sin(v*3.1),(u,v)=>T((u*3)%1,v));k.ball(g,dir(0,PI/2,skull(0,PI/2-.001)+.010),[.007,.004,.007],k.sw(8,col),hw,{U:8,V:4,lod:[[1,1],0,0]});
  const B=tile(i+1,(x,y)=>{const q=(y%14<1?.84:1)*(.96+.05*(noi(x*.8,y*.8)-.5));return c.map(v=>v*q)});for(const s of[0,1])k.grid(g,16,5,(u,v)=>{const a=(u-.5)*2.3,e=rim(a)+.05,r=skull(a,e)+.006,p=dir(a,e,r),f=Math.cos(a*1.32),q=v*.075*Math.max(.02,f)**.55;return{p:[p[0]*(1+v*.10),p[1]-.004-q*.30-(p[0]*p[0])*2.2*v-s*.0035,p[2]+q],t:B(u,v),b:hw}},{flip:!s,lod:[[1,1],[2,5],[4,5]]})},
 /* a knitted beanie with a turned-up edge */
 beanie(g,i,col){const c=hx(col),T=tile(i,(x,y)=>{const r=Math.abs(Math.sin(x*.393)),q=(.58+.46*r)*(.93+.10*Math.sin(y*.9+(x%8<4?0:1.6)));return c.map(v=>v*q)}),rim=a=>mix(-.24,.20,(Math.cos(a)+1)/2);
  crown(g,a=>rim(a)+.12,(a,v)=>.009+.008*ss(0,.3,v)+.004*Math.sin(v*3.1)*(1-Math.cos(a))+.0014*Math.sin(a*32),(u,v)=>T((u*4)%1,v));k.grid(g,32,4,(u,v)=>{const a=u*2*PI,e=rim(a)+v*.27,b=Math.sin(v*PI);return{p:dir(a,e,skull(a,e)+.001+.011*b**.5+.0014*Math.sin(a*32)),t:T((u*4)%1,.2+v*.5),b:hw}},{ring:1,flip:1,lod:[[1,1],[2,2],[4,4]]})},
 /* the flat cap of the grandfathers, in tweed */
 coppola(g,i,cols){const[a_,b_]=cols.map(hx),T=tile(i,(x,y)=>{const h=((x+(y%16<8?y%16:16-y%16))%8)<4,q=.9+.2*noi(x*.9,y*.9),l=(x%43<1||y%43<1)?.72:1;return(h?a_:b_).map(v=>v*q*l)}),rim=a=>mix(-.12,.26,(Math.cos(a)+1)/2),tp=m.C[1]+skull(0,PI/2-.001)+.008;
  crown(g,rim,(a,v)=>.002+.018*Math.sin(Math.min(1,v*1.35)*PI*.62)*(1+.15*Math.cos(a)),(u,v)=>T(.5+Math.sin(u*2*PI)*.45*(1-v),.5+Math.cos(u*2*PI)*.45*(1-v)),{f:(p,a,v)=>{const top=tp-.012*ss(.02,.12,p[2])-.010*ss(-.02,-.12,p[2]);return[p[0],p[1]>top?top+(p[1]-top)*.12:p[1],p[2]+.012*Math.sin(v*PI)*Math.max(0,Math.cos(a))]}});
  for(const s of[0,1])k.grid(g,14,4,(u,v)=>{const a=(u-.5)*1.9,e=rim(a)+.04,p=dir(a,e,skull(a,e)+.006),q=v*.048*Math.max(.02,Math.cos(a*1.5))**.6;return{p:[p[0],p[1]+.002-q*.35-p[0]*p[0]*1.6*v-s*.004,p[2]+q],t:T(u,v*.4),b:hw}},{flip:!s,lod:[[1,1],[2,4],[2,4]]})},
 /* a beret, pulled to one side */
 beret(g,i,col){const c=hx(col),T=tile(i,(x,y)=>c.map(v=>v*(.86+.28*noi(x*.8,y*.8)))),rim=a=>mix(.10,.52,(Math.cos(a)+1)/2);crown(g,rim,(a,v)=>.008+.046*Math.sin(Math.min(1,v*1.7)*PI*.5)*(1-ss(.6,1,v)*.55)*(1+.35*Math.sin(a)),(u,v)=>T(.5+Math.sin(u*2*PI)*.48*(1-v),.5+Math.cos(u*2*PI)*.48*(1-v)),{f:(p,a,v)=>[p[0]+.016*ss(0,.5,v),p[1]-.016*ss(.1,.6,v)*ss(-.02,.14,p[0]),p[2]-.012*ss(0,.6,v)]});
  const q=dir(0,PI/2,skull(0,PI/2-.001)+.028);k.rod(g,[[q[0]+.016,q[1]-.004,q[2]-.012],[q[0]+.018,q[1]+.014,q[2]-.014]],.003,k.sw(9,col),hw,{n:5,m:2,lod:[[1,1],0,0]})},
 /* a wide straw hat with a ribbon */
 straw(g,i,ribbon){const T=tile(i,(x,y)=>{const h=((x>>2)+(y>>2))%2,q=.86+.12*h+.10*(noi(x*.5,y*.5)-.5);return[222*q,190*q,132*q]}),rb=k.sw(10,ribbon),tp=m.C[1]+skull(0,PI/2-.001)+.030,rim=a=>mix(.10,.36,(Math.cos(a)+1)/2),y0=a=>dir(a,rim(a),skull(a,rim(a))+.015);
  crown(g,rim,(a,v)=>.014+.030*Math.sin(Math.min(1,v*1.5)*PI/2)*(1-ss(.7,1,v)*.5),(u,v)=>T((u*4)%1,v),{f:p=>[p[0],p[1]>tp-.012?tp-.012+(p[1]-tp+.012)*.35:p[1],p[2]]});
  k.grid(g,32,1,(u,v)=>{const a=u*2*PI,e=rim(a)+.02+v*.20,p=dir(a,e,skull(a,e)+.021+.012*v);return{p,t:rb,b:hw}},{ring:1,flip:1,lod:[[1,1],[2,1],[4,1]]});
  for(const s of[0,1])k.grid(g,40,6,(u,v)=>{const a=u*2*PI,p=y0(a),w=v*.125,wv=.010*Math.sin(a*2+1)+.006*Math.sin(a*3);return{p:[p[0]+Math.sin(a)*w,p[1]+.004-v*v*.020*(1+.4*Math.cos(a*2))+wv*v-s*.003,p[2]+Math.cos(a)*w],t:T((u*8)%1,v),b:hw}},{ring:1,flip:!s,lod:[[1,1],[2,3],[4,6]]})},
 /* dark glasses; shape(t 0..2pi) -> [x,y] of the rim round the middle of an eye, for the right-hand eye; mv: moves the finished pair elsewhere; b: its bones there */
 glasses(g,shape,col,lens,o={}){const F=k.sw(o.s||12,col,.8),Ln=k.sw((o.s||12)+1,lens,.62),b=o.b||hw,mv=o.mv||(p=>p),[ex,ey]=m.e,zf=k.cast(m.Q,[.006,ey+.004,0],[0,0,1])+.0045,z=x=>zf-.0035-x*x*2.6,B=()=>b;
  const pt=(s,a,q=1)=>{const[x,y]=shape(a);const X_=ex+x*q;return mv([s*X_,ey+(o.dy||0)+y*q,z(X_)])};
  for(const s of[1,-1]){const R=[];for(let i=0;i<20;i++)R.push(pt(s,i/20*2*PI));k.rod(g,R,o.r||.0021,F,b,{closed:1,m:40,n:6,lod:[[1,1],[2,4],0]});for(const f of[0,1])k.grid(g,16,2,(u,v)=>({p:pt(s,u*2*PI,v),t:Ln,b}),{flip:(s>0)==!f,lod:[[1,1],[2,2],[4,2]]});
   const h=pt(1,o.hinge??.25),W=m.w,ez=m.C[2]-.004,P=[[s*(ex+shape(o.hinge??.25)[0]),ey+(o.dy||0)+shape(o.hinge??.25)[1],z(ex+shape(o.hinge??.25)[0])],[s*W,ey+.004,ez+.055],[s*(W+.003),ey+.003,ez+.012],[s*(W+.001),ey-.016,ez-.016]].map(mv);k.rod(g,P,o.r||.0021,F,b,{m:10,n:5,lod:[[1,1],[5,5],0]})}
  const n=shape(PI);k.rod(g,[[ex+n[0],ey+(o.dy||0)+n[1]+.003,z(ex+n[0])],[0,ey+(o.dy||0)+n[1]+.0065,zf+.001],[-ex-n[0],ey+(o.dy||0)+n[1]+.003,z(ex+n[0])]].map(mv),o.r||.0021,F,b,{m:6,n:6,lod:[[1,1],[3,3],0]})}};
return API};
