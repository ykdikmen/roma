/* what the garage offers besides paint and rider: seat, extras on the Vespa, helmet and scarf colours; kept as z=[seat, extras (bits), helmet, scarf].
   Extras are our own shapes on M.paint and M.solid, the seat is a number in the Vespa's shader: nothing here needs a drawing program of its own.
   LOOKS.dress(vespa body, its main mesh, paint, z) after the Vespa is made; LOOKS.kit(z) -> [helmet colours, scarf colour] for mk(). */
const LOOKS=(()=>{const
 ST=['#8a5030','#1c1a19','#e4d4b0','#6b1a1e'],/* the first seat and helmet and scarf are the ones of always */
 HC=[['#fbf6ea','#d8342c'],['#fbf6ea','#2a8f96'],['#23406e','#f4f1e8'],['#c4161c','#fbf6ea'],['#26262c','#e8a520'],['#9fd6b8','#fbf6ea'],['#17171a','#e8641e']],
 SC=['#d8342c','#2f9a58','#2a6fb0','#f4b62e','#f2efe6','#5b3a7a'],/* beyond these: Own.js, for the two hidden riders */HN=HC.length,SN=SC.length,
 EX=[[1,'Fly screen','Rüzgar siperi'],[2,'Front rack','Ön bagaj'],[4,'Leather case','Deri çanta'],[8,'Flower basket','Çiçek sepeti'],[16,'Crash bars','Koruma demiri'],[32,'Tricolore','İtalyan flaması'],[64,'Top case','Arka çanta'],[128,'Windshield','Uzun ön cam']],
 /* two that want the same place */VS={1:128,128:1,4:64,64:4},
 MAX=[3,255,8,6],P={},G={},
 clean=a=>MAX.map((m,i)=>{const v=Array.isArray(a)?a[i]:0;return Number.isInteger(v)&&v>=0&&v<=m?v:0});
 let saved={};try{saved=JSON.parse(localStorage.getItem('rv_look'))||{}}catch(e){}let z=clean(saved.z),tab=0;

 const CR='#7f868e';
 const make={
  /* the two that the Vespas of the real tours wear: a case in the colour of the body, and a tall clear screen one looks through */
  64(B,q){B.tube('paint',[[-.11,.845,-.70],[-.11,.845,-.96],[.11,.845,-.96],[.11,.845,-.70]],.009,CR,24,5);for(const s of[-1,1])B.tube('paint',[[s*.10,.845,-.84],[s*.09,.70,-.78]],.008,CR,2,5);
   const g=new THREE.SphereGeometry(1,20,12),P=g.attributes.position,r=v=>Math.sign(v)*Math.abs(v)**.5;for(let i=0;i<P.count;i++)P.setXYZ(i,r(P.getX(i))*.168,r(P.getY(i))*.135,r(P.getZ(i))*.165);g.computeVertexNormals();B.add('paint',g,new THREE.Matrix4().makeTranslation(0,.99,-.87),OWN.PC[q]||q,[1,1]);
   if(OWN.is(q))for(const[a,b,c]of q=='roma'?[[-.031,0,'#8e1220'],[0,.031,'#e39a1c']]:[[-.034,-.015,'#fbf4f4'],[.015,.034,'#fbf4f4']]){/* the stripes go on over the case */const s=new THREE.PlaneGeometry(1,1,1,24),Q=s.attributes.position;for(let i=0;i<Q.count;i++){const f=(Q.getY(i)+.5)*3.0+.07;Q.setXYZ(i,Q.getX(i)<0?a:b,r(Math.sin(f))*.1362,r(Math.cos(f))*.1664)}s.computeVertexNormals();B.add('paint',s,new THREE.Matrix4().makeTranslation(0,.99,-.87),c,[1,1])}B.bx('solid',0,.972,-.87,.336,.012,.33,'#1b1c1f');B.bx('solid',0,.972,-1.034,.07,.045,.012,'#1b1c1f');for(const s of[-1,1])B.bx('solid',s*.105,.935,-1.026,.07,.03,.016,'#a3141a')},
  128(B){const p=[],n=[],ix=[],U=12,W=9,w=v=>.235*Math.sqrt(1-Math.max(0,(v-.55)/.45)**2*.72),at=(u,v)=>[u*w(v),1.10+.50*v-.02*u*u*v,.425-.17*v-.075*u*u],E=[];for(let j=0;j<=W;j++)for(let i=0;i<=U;i++){const u=i/U*2-1;p.push(...at(u,j/W));const l=Math.hypot(u*.55,.32,1);n.push(u*.55/l,.32/l,1/l);if(j<W&&i<U){const a=j*(U+1)+i;ix.push(a,a+1,a+U+2,a,a+U+2,a+U+1)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);B.add('shield',g,null,'#dbe8ee',[1,1]);
   for(let j=0;j<=8;j++)E.push(at(-1,j/8));for(let i=1;i<8;i++)E.push(at(i/4-1,1));for(let j=8;j>=0;j--)E.push(at(1,j/8));B.tube('paint',E,.0045,CR,40,4);for(const s of[-1,1])B.tube('paint',[[s*.15,1.20,.365],[s*.10,1.09,.33]],.006,CR,2,5)},
  /* a little screen over the headlamp, low: the road is seen over it */
  1(B){B.tube('paint',[[-.105,1.135,.40],[-.10,1.205,.385],[-.06,1.25,.368],[0,1.262,.362],[.06,1.25,.368],[.10,1.205,.385],[.105,1.135,.40]],.008,CR,20,6);B.bx('solid',0,1.172,.402,.18,.05,.006,'#26323c',0,-.22)},
  2(B){B.tube('paint',[[-.12,.815,.57],[-.14,.815,.73],[-.10,.815,.775],[.10,.815,.775],[.14,.815,.73],[.12,.815,.57],[-.12,.815,.57]],.009,CR,36,5);for(const x of[-.06,0,.06])B.tube('paint',[[x,.815,.572],[x,.815,.773]],.006,CR,2,5);
   for(const s of[-1,1]){B.tube('paint',[[s*.10,.815,.75],[s*.05,.70,.63]],.008,CR,2,5);B.tube('paint',[[s*.10,.815,.58],[s*.07,.77,.52]],.008,CR,2,5)}},
  /* leather case on a small carrier behind the seat */
  4(B){B.tube('paint',[[-.12,.845,-.70],[-.12,.845,-.93],[.12,.845,-.93],[.12,.845,-.70]],.009,CR,24,5);for(const s of[-1,1])B.tube('paint',[[s*.11,.845,-.84],[s*.09,.70,-.78]],.008,CR,2,5);
   B.bx('leather',0,.935,-.835,.30,.16,.21,'#8a5530');B.bx('leather',0,1.035,-.835,.315,.045,.225,'#77461f');for(const x of[-.085,.085]){B.bx('solid',x,.958,-.835,.03,.205,.232,'#4a2a16');B.bx('paint',x,.99,-.953,.042,.034,.008,CR)}
   B.tube('leather',[[-.05,1.057,-.835],[-.035,1.085,-.835],[.035,1.085,-.835],[.05,1.057,-.835]],.009,'#4a2a16',8,5)},
  8(B){for(const s of[-1,1])B.tube('paint',[[s*.05,.83,.66],[s*.035,.72,.61]],.007,CR,2,5);B.cy('solid',0,.82,.675,.10,.075,.12,12,'#b98a4e');for(const[y,r]of[[.855,.087],[.94,.102]]){const L=[];for(let i=0;i<=12;i++){const a=i/12*6.2832;L.push([Math.cos(a)*r,y,.675+Math.sin(a)*r])}B.tube('solid',L,.008,'#8d6234',24,4)}
   for(let i=0;i<12;i++){const a=i*2.4,r=.024*Math.sqrt(i),x=Math.cos(a)*r,q=.675+Math.sin(a)*r;B.sp('solid',x*1.15,.944,.675+(q-.675)*1.15,.026,.014,.026,'#4f8c3a',6);B.sp('solid',x,.965+(i%3)*.012,q,.023,.020,.023,['#e2455c','#f28aa0','#fbf6ea','#f4b62e'][i%4],7);if(i%4!=3)B.sp('solid',x,.985+(i%3)*.012,q,.007,.006,.007,'#f7d24a',6)}},
  16(B){for(const s of[-1,1]){B.tube('paint',[[s*.18,.66,-.29],[s*.262,.60,-.36],[s*.278,.52,-.50],[s*.272,.52,-.67],[s*.245,.62,-.79],[s*.14,.70,-.83]],.013,CR,24,6);B.tube('paint',[[s*.275,.52,-.56],[s*.18,.50,-.56]],.009,CR,2,5)}},
  /* a pennant in green, white and red, seen from both sides */
  32(B,q){B.tube('paint',[[-.12,.66,-.85],[-.17,.74,-.89],[-.185,.90,-.90],[-.185,1.37,-.90]],.007,CR,16,5);B.sp('paint',-.185,1.378,-.90,.014,.014,.014,CR,8);
   (q=='roma'?['#8e1220','#e39a1c','#8e1220']:q=='rosa'?['#df2486','#fbf4f4','#df2486']:['#1f9a4c','#f4f1e8','#d2262e']).forEach((c,i)=>{for(const s of[1,-1]){const g=new THREE.BufferGeometry(),at=k=>[-.185+s*.001,-.90-k*.085],h=k=>.07*(1-k*.27),[x,a]=at(i),[,b]=at(i+1),p=[x,1.29+h(i),a,x,1.29-h(i),a,x,1.29-h(i+1),b,x,1.29+h(i+1),b];
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute([s,0,0,s,0,0,s,0,0,s,0,0],3));g.setIndex(s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);B.add('solid',g,null,c,[1,1])}})}};

 /* one shape per material for each combination that is worn, built once */
 const extras=(bits,q)=>{if(bits&128&&!M.shield)M.shield=film({transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false},{gloss:1.6});const id=bits+(bits&64||OWN.is(q)?q:'');if(!G[id]){const B=new Bld();for(const[k]of EX)if(bits&k)make[k](B,q);G[id]=Object.values(B.m).map(a=>[B.geo('|'+a.mat),a.mat])}
  const L=G[id].map(([g,m])=>{const o=new THREE.Mesh(g,M[m]);o.castShadow=o.receiveShadow=m!='shield';return o});LEAN.go(L);return L};
 const seat=(q,i)=>{const k=q+i;if(!P[k]){const c=C(ST[i]);P[k]=uber(C(q),{uni:{sTc:{value:new THREE.Vector4(c.r,c.g,c.b,1)}}})}return P[k]};

 /* the card in the garage; own: whose extras these are (player 1 only) */
 const ui=(w,own,VCOL,RID,L)=>{const us=w.us,b=(k,v,on,cls,txt,more='')=>`<button class="${cls}" data-k="${k}" data-v="${v}" aria-pressed="${on}" ${more}>${txt}</button>`,
  paint=()=>'<div class="cg">'+Object.keys(VCOL).map((x,i)=>`<button class="sw" data-c="${x}" aria-pressed="${x==w.col}" aria-label="${L('Colour','Renk')} ${i+1}" style="background:${VCOL[x]}"></button>`).join('')+'</div>'+(us?'<div class="ex">'+Object.keys(OWN.PC).map(x=>`<button class="sw ow ${x}" data-c="${x}" aria-pressed="${x==w.col}">${L(...OWN.NM[x])}</button>`).join('')+'</div>':''),
  riders=()=>`<div class="ln"><span>${L('Rider','Sürücü')}</span>`+RID.map((n,i)=>`<button class="rd ${n==w.who?'':'b2'}" data-r="${n}" aria-label="${L('Rider','Sürücü')} ${i+1}">${i+1}</button>`).join('')+'</div>',
  row=(name,k,i,list,bg)=>`<div class="ln${us&&list.length>7?" wr":""}"><span>${name}</span>`+list.slice(0,us?99:k=='h'?HN:k=='f'?SN:99).map((c,j)=>b(k,j,j==z[i],'sw','',`aria-label="${name} ${j+1}" style="background:${bg(c)}"`)).join('')+'</div>';
  if(!own)return'<div class="lk">'+paint()+(w.us?US.ui(w.us,L):riders())+'</div>';if(!w.us&&tab>2)tab=2;const sc_=()=>row(L('Scarf','Atkı'),'f',3,SC,c=>Array.isArray(c)?`repeating-linear-gradient(0deg,${c[0]} 0 25%,${c[1]} 25% 50%)`:c),hr=()=>row(L('Helmet','Kask'),'h',2,HC,([c,s])=>s=='roma'?`linear-gradient(90deg,${c} 28%,#8e1220 28% 50%,#e39a1c 50% 72%,${c} 72%)`:s=='rosa'?`linear-gradient(90deg,${c} 34%,#fff 34% 42%,${c} 42% 58%,#fff 58% 66%,${c} 66%)`:`linear-gradient(90deg,${c} 40%,${s} 40% 60%,${c} 60%)`);
  return'<div class="lk t'+tab+'"><div class="tb">'+['Vespa',L('Extras','Aksesuar'),...w.us?[US.NA[w.us],L('Helmet','Kask')]:[L('Rider','Sürücü')]].map((n,i)=>b('tab',i,i==tab,i==tab?'':'b2',n)).join('')+b('x',0,false,'x',L('Surprise me','Şaşırt beni'))+'</div>'+
   (tab==0?paint()+row(L('Seat','Sele'),'s',0,ST,c=>c):tab==1?'<div class="ex">'+EX.map(([k,e,t])=>b('a',k,!!(z[1]&k),'b2',L(e,t))).join('')+'</div>':w.us?tab==2?US.ui(w.us,L):hr()+(w.us=='ker'&&US.z('ker')[3]?sc_():''):riders()+hr()+sc_())+'</div>'};

 /* a press on one of the buttons above (its data-k, data-v): what has to be made anew: v the Vespa, r the rider, c a new paint */
 const tap=({k,v},col,cols)=>{v=+v;if(k=='tab'){tab=v;return{}}if(k=='s'){z[0]=v;return{v:1}}if(k=='a'){z[1]^=v;if(z[1]&v)z[1]&=~VS[v];return{v:1}}if(k=='h'){z[2]=v;return{r:1}}if(k=='f'){z[3]=v;return{r:1}}
  const n=m=>Math.floor(Math.random()*m),o=cols.filter(c=>c!=col);let a=0;for(let i=1+n(3);i>0;i--){const v=1<<n(8);a=a&~VS[v]|v}{const us=cols.some(OWN.is);z=[n(4),a,n(us?HC.length:HN),n(us?SC.length:SN)]};return{v:1,r:1,c:o[n(o.length)]}};

 HC.push(...OWN.HC);SC.push(...OWN.SC);return{saved,ui,tap,clean,plain(){if(z[2]>=HN)z[2]=0;if(z[3]>=SN)z[3]=0},get z(){return z},set z(a){z=clean(a)},get tab(){return tab},kit:(a=z)=>[HC[a[2]],SC[a[3]]],
  ST,dress(body,main,q,a,c){if(a[0])main.material=OWN.is(c)?OWN.body(c,ST[a[0]]):seat(q,a[0]);if(a[1])body.add(...extras(a[1],OWN.is(c)?c:q))},
  save(c,w){try{localStorage.setItem('rv_look',JSON.stringify({c,w,z}))}catch(e){}}}})();
