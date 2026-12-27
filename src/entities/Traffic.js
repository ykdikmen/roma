/* Traffic: the Roman part of the cars - Carabinieri patrols that take up the chase, a city bus and the Ape three-wheeler.
   The patrol is the game's own hatchback with its livery painted in the shader by object-space position (sharp at any distance, every detail level shares it).
   Bus and Ape are baked from the uploaded .glb files (one mesh, one small texture each, metres, wheels on the ground, nose to +z) and drawn with film() like
   everything else. Needs bmesh/lodMesh/BK (actors.js, film.js), ASSET, Bld/cnv/C/clamp (core.js), at/hw/narrow (road.js), SHADE at runtime. */
const TRAF=(()=>{let mat,bar,glowT,sir=null;const PAT=[],lerpV=(a,b,k)=>a+(b-a)*Math.min(1,k);
 const livery=()=>{if(mat)return mat;const tex=cnv(512,64,x=>{x.fillStyle='#000';x.fillRect(0,0,512,64);x.fillStyle='#fff';x.font='bold 54px Arial,Helvetica,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('CARABINIERI',256,35,500)});
  return mat=w=>carM('#ffffff',w,{uni:{lt:{value:tex}},vp:'varying vec3 vOp;',vb:'vOp=position;',fp:'varying vec3 vOp;uniform sampler2D lt;',
   fc:`if(abs(vMs.w*255.-1.)<.08){float bl=smoothstep(.02,.55,dot(diffuseColor.rgb,vec3(.34)));vec3 lv=vec3(.006,.014,.062);if(vOp.y>1.30)lv=vec3(.80);float sd=step(.55,abs(vOp.x));
    lv=mix(lv,vec3(.62,.012,.018),sd*step(.565,vOp.y)*step(vOp.y,.635));
    vec2 q=vec2(-sign(vOp.x)*(vOp.z+.05)/1.7+.5,(vOp.y-.665)/.20);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)lv=mix(lv,vec3(.85),sd*texture2D(lt,q).r);diffuseColor.rgb=lv*bl;}`})};
 function patrol(){const g=roll(lodMesh(lods(BK.chatch),uMat('')),livery());g.name='patrol';g.L=BK.chatch.ex[2]/2;g.cc=1;
  if(!bar){const b=new Bld();b.bx('solid',0,0,0,1.02,.03,.24,'#20242c');b.bx('solid',0,.03,0,.26,.09,.2,'#c8ccd2');bar=b.geo('|solid');const c=new Bld();c.bx('solid',0,0,0,.36,.11,.22,'#2a6cff');bar.lamp=c.geo('|solid')}
  const top=new THREE.Mesh(bar,M.solid);top.position.set(0,BK.chatch.ex[1]-.015,-.12);g.add(top);
  g.lamps=[-1,1].map(q=>{const m=new THREE.Mesh(bar.lamp,film({emissive:C('#1a5cff'),emissiveIntensity:.2},{gloss:.8}));m.position.set(q*.33,.025,0);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:C('#2f6dff'),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));s.scale.setScalar(1.9);s.position.y=.08;s.visible=false;m.add(s);m.glow=s;top.add(m);return m});
  PAT.push(g);return g}
 const flash=(g,on,t)=>g.lamps.forEach((m,i)=>{const k=on&&Math.sin(t*19)>0&&(Math.sin(t*7.5)>0)==!!i;m.material.emissiveIntensity=k?3:.2;m.glow.visible=k});
 /* one shared shape and texture per model, any number of vehicles */
 const model=async(url,L,W,ax)=>{const s=await ASSET.glb(url);let q=null,fa=null;s&&s.traverse(o=>{if(o.isMesh)o.name=='far'?fa=o:q=o});if(!q)return null;for(const e of[q,fa])e&&rolls(e.geometry.attributes,[e.geometry.index],ax);const m=w=>film({map:q.material.map,vertexColors:false},{gloss:.18,rim:.2,wh:1,uni:{wD:w}}),f_=(fa||q).geometry,G=[q.geometry,f_,f_];return()=>{const g=roll(lodMesh(G,m({value:0})),m);g.L=L;g.W=W;return g}};
 /* the open red Fiat 500 of the real tour: the game's own 500 with everything above the belt line and the door openings cut away, then windscreen, seats, rope and picnic basket put in */
 let jo;function jolly(){if(!jo){const d=BK.c500,P=d.at.position,cut=(i,j,k)=>{const y=(P.getY(i)+P.getY(j)+P.getY(k))/3,z=(P.getZ(i)+P.getZ(j)+P.getZ(k))/3,x=Math.abs(P.getX(i)+P.getX(j)+P.getX(k))/3;return y>.86&&z<.62||x>.5&&y>.5&&z>-.62&&z<.40};
   jo=lods({ix:d.ix.map(X=>{const q=[];for(let i=0;i<X.count;i+=3){const a=X.getX(i),b=X.getX(i+1),c=X.getX(i+2);if(!cut(a,b,c))q.push(a,b,c)}return new THREE.BufferAttribute(new Uint16Array(q),1)}),at:d.at,sp:d.sp});
   const b=new Bld(),R_='#a80f16',W='#f2ead8',S='solid',ro='#c9ab78',ck='#a87440';
   b.bx(S,0,.26,-.12,1.18,.05,1.35,'#3a2a26');for(const s of[-1,1]){b.bx(S,s*.60,.26,-.11,.10,.26,1.05,R_);b.bx(S,s*.60,.52,-.11,.12,.025,1.05,'#c8161e');
    b.tube(S,[[s*.58,.80,.62],[s*.53,1.10,.40],[s*.50,1.24,.31]],.026,R_,8,6);
    /* front seats */b.bx(S,s*.29,.36,.02,.46,.17,.46,R_);b.bx(S,s*.29,.5,-.24,.46,.44,.11,R_,0,-.2);b.bx(S,s*.29,.86,-.30,.44,.07,.12,W,0,-.2);for(let i=0;i<5;i++)b.bx(S,s*.29-.17+i*.085,.54,-.175,.012,.34,.02,'#7c0a10',0,-.2);
    b.tube(S,[[s*.645,.72,.38],[s*.66,.585,.14],[s*.66,.55,-.08],[s*.66,.60,-.34],[s*.645,.74,-.58]],.021,ro,14,6);b.sp(S,s*.665,.55,-.08,.05,.045,.055,ro,8);}
   b.tube(S,[[-.50,1.24,.31],[0,1.26,.33],[.50,1.24,.31]],.026,R_,8,6);b.tube(S,[[-.57,.82,.62],[0,.84,.70],[.57,.82,.62]],.022,'#3a3a3c',8,5);
   b.bx(S,0,.40,-.60,1.08,.16,.36,R_);b.bx(S,0,.52,-.80,1.08,.40,.10,R_,0,-.16);b.bx(S,0,.88,-.85,1.08,.06,.12,W,0,-.16);b.bx(S,0,.70,.52,1.12,.16,.12,W);
   b.add(S,new THREE.TorusGeometry(.17,.013,6,20),new THREE.Matrix4().makeRotationX(-.45).setPosition(.29,.80,.34),W);b.tube(S,[[.29,.80,.34],[.29,.70,.50]],.016,W,3,5);
   /* wicker basket on the tail */b.bx(S,0,.83,-1.10,.56,.20,.32,ck);for(let i=0;i<4;i++)b.bx(S,0,.85+i*.048,-1.10,.575,.012,.335,i%2?'#c2905a':'#8a5a2e');b.bx(S,0,1.03,-1.10,.60,.03,.36,'#b9854c');b.bx(S,.16,.99,-.93,.16,.12,.02,'#ffffff');
   jo.in=b.geo('|solid');const g=new Bld();g.add(S,new THREE.PlaneGeometry(1.02,.50),new THREE.Matrix4().makeRotationX(-.58).setPosition(0,1.02,.47),'#a9c4cf');jo.gl=g.geo('|solid')}
  const g=lodMesh(jo,uMat('#c4121a'));g.name='jolly';g.L=1.6;const m=new THREE.Mesh(jo.in,M.solid),w=new THREE.Mesh(jo.gl,jo.gm||(jo.gm=film({transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false},{gloss:1.6})));m.castShadow=m.receiveShadow=true;g.add(m,w);return g}
 return{init(glow){glowT=glow},patrol,jolly,
  /* the downloaded ones join the pool when they arrive: the game never waits for them */
  async load(scene,pool){/* old Fiat 500s instead of the drawn cars; the taxis and patrols stay */const fi=await ASSET.glb('public/models/fiat.glb'),F=[];fi&&fi.traverse(o=>{if(o.isMesh)F.push(o)});if(F.length){const m=w=>film({map:F[0].material.map,vertexColors:false},{gloss:.3,rim:.12,wh:1,uni:{wD:w}});let k=0;F.forEach(o=>{rolls(o.geometry.attributes,[o.geometry.index])});F.forEach(o=>o.L3=[o.geometry,thin(o.geometry,.05),thin(o.geometry,.1)]);pool.forEach((c,i)=>{if(c.name!='c500')return;const o=F[k++%F.length],g=roll(lodMesh(o.L3,m({value:0}),24),m);g.L=1.49;g.W=.7;g.name='fiat';g.visible=false;scene.remove(c);DYN.delete(c);scene.add(g);pool[i]=g})}
   const[ape,bus,lady]=await Promise.all([model('public/models/ape.glb',1.38,.72),model('public/models/bus.glb',5.2,1.32),model('public/models/lady.glb',.9,.42,[[.224,.684,.205,-.18,-.03],[.224,-.52,.155,-.2,0]])]);const add=g=>{g.visible=false;scene.add(g);pool.splice(Math.floor(Math.random()*(pool.length+1)),0,g)};
   if(ape)for(let i=0;i<3;i++)add(ape());if(bus)add(bus());if(lady)add(lady());
   const still=[],put=(g,s,o,r)=>{const p=at(s,o);g.position.set(p.x,p.y+.17,p.z);g.rotation.y=p.ry+r;scene.add(g);still.push(g)};
   put(patrol(),PL-44,7.1,.12);/* at the stops of the real tour: by the Fontanone, under Garibaldi, by the Colosseum */put(jolly(),sNear(-903,10)+5,-7.0,.5);put(jolly(),E_(30,-100),7.0,2.7);{const g=jolly();g.position.set(-866,38.02,-108);g.rotation.y=.9;scene.add(g);still.push(g)}put(patrol(),62,-7.1,2.95);if(ape){put(ape(),E_(-15,109),7.2,.1);put(ape(),SB+110,-7.2,3.05)}SHADE.fix(still)},
  /* lamps and siren; the chase itself: other cars pull over, the patrol sits on your tail until you shake it off, reach the narrow lanes or get stopped */
  chase(o){if(!o.m.cc||o.dir<0||o.run!=null||narrow(o.s)>.2)return 0;o.run=13;o.slow=0;return 1},
  tick(d,t,cars,S,O,vel,ev){for(const g of PAT)if(g.visible)flash(g,0,t);let near=null;
   for(const o of cars){if(!o.m.cc)continue;if(!(o.run>0)){flash(o.m,o.dir<0,t);continue}
    /* someone was reported (o.tg): the patrol is after that rider, and staying close for 4.5 s is enough to stop them */const T=o.tg||{S,O,vel};if(!o.tg||!T.ai||!near)near=o;flash(o.m,1,t);o.run-=d;const gap=T.S-o.s;let v=clamp(T.vel+(gap-9)*1.1,gap<4?0:5,o.tg?31:29);if(gap<7)v=Math.min(v,T.vel*.9);if(o.tg&&gap<14&&gap>-5)o.ct+=d;o.v=lerpV(o.v,v,d*2.2);o.v0=o.v;
    let side=T.O;for(const q of cars)if(q!=o){const g=q.s-o.s;if(q.dir>0&&g>-4&&g<34){q.lt=hw(q.s)-(q.m.W||.84)-.15;side=.2}else if(q.dir<0&&g>0&&g<40)side=Math.max(side,.7)}
    o.lt=clamp(side,-1,hw(o.s)-1);o.slow=T.vel<6&&gap<16&&gap>0?o.slow+d:0;
    const end=o.slow>1.4||o.ct>4.5?'stop':narrow(T.S)>.4||gap>62||o.run<=0?'lost':'';if(end){o.run=0;o.v0=10;ev(end,o)}}
   sir=near;return near},
  /* two-tone siren, synthesised like the engine; w is how loud (0 stops it) */
  siren:(()=>{let n;return(ac,out,w)=>{if(!n){if(!w)return;const a=ac.createOscillator(),b=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),f=ac.createBiquadFilter(),g=ac.createGain();a.type='square';b.type='sawtooth';l.type='square';a.frequency.value=552;b.frequency.value=554;l.frequency.value=.9;lg.gain.value=92;l.connect(lg);lg.connect(a.frequency);lg.connect(b.frequency);f.type='bandpass';f.frequency.value=1150;f.Q.value=.8;g.gain.value=0;a.connect(f);b.connect(f);f.connect(g).connect(out);a.start();b.start();l.start();n=g}/* not every picture: Safari keeps each order for good */if(Math.abs(w-(n.w||0))>.003||!w&&n.w){n.w=w;n.gain.setTargetAtTime(w,ac.currentTime,.12)}}})(),
  get on(){return sir}}})();
