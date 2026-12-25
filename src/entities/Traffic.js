/* Traffic: the Roman part of the cars - Carabinieri patrols that take up the chase, a city bus and the Ape three-wheeler.
   The patrol is the game's own hatchback with its livery painted in the shader by object-space position (sharp at any distance, every detail level shares it).
   Bus and Ape are baked from the uploaded .glb files (one mesh, one small texture each, metres, wheels on the ground, nose to +z) and drawn with film() like
   everything else. Needs bmesh/lodMesh/BK (actors.js, film.js), ASSET, Bld/cnv/C/clamp (core.js), at/hw/narrow (road.js), SHADE at runtime. */
const TRAF=(()=>{let mat,bar,glowT,sir=null;const PAT=[],lerpV=(a,b,k)=>a+(b-a)*Math.min(1,k);
 const livery=()=>{if(mat)return mat;const tex=cnv(512,64,x=>{x.fillStyle='#000';x.fillRect(0,0,512,64);x.fillStyle='#fff';x.font='bold 54px Arial,Helvetica,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('CARABINIERI',256,35,500)});
  return mat=uber(C('#ffffff'),{gloss:0,uni:{lt:{value:tex}},vp:'varying vec3 vOp;',vb:'vOp=position;',fp:'varying vec3 vOp;uniform sampler2D lt;',
   fc:`if(abs(vMs.w*255.-1.)<.08){vec3 lv=vec3(.006,.014,.062);if(vOp.y>1.30)lv=vec3(.80);float sd=step(.55,abs(vOp.x));
    lv=mix(lv,vec3(.62,.012,.018),sd*step(.565,vOp.y)*step(vOp.y,.635));
    vec2 q=vec2(-sign(vOp.x)*(vOp.z+.05)/1.7+.5,(vOp.y-.665)/.20);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)lv=mix(lv,vec3(.85),sd*texture2D(lt,q).r);diffuseColor.rgb=lv;}`})};
 function patrol(){const g=lodMesh(lods(BK.chatch),livery());g.name='patrol';g.L=BK.chatch.ex[2]/2;g.cc=1;
  if(!bar){const b=new Bld();b.bx('solid',0,0,0,1.02,.03,.24,'#20242c');b.bx('solid',0,.03,0,.26,.09,.2,'#c8ccd2');bar=b.geo('|solid');const c=new Bld();c.bx('solid',0,0,0,.36,.11,.22,'#2a6cff');bar.lamp=c.geo('|solid')}
  const top=new THREE.Mesh(bar,M.solid);top.position.set(0,BK.chatch.ex[1]-.015,-.12);g.add(top);
  g.lamps=[-1,1].map(q=>{const m=new THREE.Mesh(bar.lamp,film({emissive:C('#1a5cff'),emissiveIntensity:.2},{gloss:.8}));m.position.set(q*.33,.025,0);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:C('#2f6dff'),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));s.scale.setScalar(1.9);s.position.y=.08;s.visible=false;m.add(s);m.glow=s;top.add(m);return m});
  PAT.push(g);return g}
 const flash=(g,on,t)=>g.lamps.forEach((m,i)=>{const k=on&&Math.sin(t*19)>0&&(Math.sin(t*7.5)>0)==!!i;m.material.emissiveIntensity=k?3:.2;m.glow.visible=k});
 /* one shared shape and texture per model, any number of vehicles */
 const model=async(url,L,W)=>{const s=await ASSET.glb(url);let q=null;s&&s.traverse(o=>{if(o.isMesh)q=o});if(!q)return null;const m=film({map:q.material.map,vertexColors:false},{gloss:.18,rim:.2});return()=>{const g=lodMesh([q.geometry,q.geometry,q.geometry],m);g.L=L;g.W=W;return g}};
 return{init(glow){glowT=glow},patrol,
  /* the downloaded ones join the pool when they arrive: the game never waits for them */
  async load(scene,pool){const[ape,bus]=await Promise.all([model('public/models/ape.glb',1.38,.72),model('public/models/bus.glb',5.2,1.32)]);const add=g=>{g.visible=false;scene.add(g);pool.splice(Math.floor(Math.random()*(pool.length+1)),0,g)};
   if(ape)for(let i=0;i<3;i++)add(ape());if(bus)add(bus());
   const still=[],put=(g,s,o,r)=>{const p=at(s,o);g.position.set(p.x,p.y+.17,p.z);g.rotation.y=p.ry+r;scene.add(g);still.push(g)};
   put(patrol(),PL-44,7.1,.12);put(patrol(),62,-7.1,2.95);if(ape){put(ape(),sNear(-15,106),7.2,.1);put(ape(),SB+110,-7.2,3.05)}SHADE.fix(still)},
  /* lamps and siren; the chase itself: other cars pull over, the patrol sits on your tail until you shake it off, reach the narrow lanes or get stopped */
  chase(o){if(!o.m.cc||o.dir<0||o.run!=null||narrow(o.s)>.2)return 0;o.run=13;o.slow=0;return 1},
  tick(d,t,cars,S,O,vel,ev){for(const g of PAT)if(g.visible)flash(g,0,t);let near=null;
   for(const o of cars){if(!o.m.cc)continue;if(!(o.run>0)){flash(o.m,o.dir<0,t);continue}
    /* someone was reported (o.tg): the patrol is after that rider, and staying close for 4.5 s is enough to stop them */const T=o.tg||{S,O,vel};if(!o.tg||!T.ai||!near)near=o;flash(o.m,1,t);o.run-=d;const gap=T.S-o.s;let v=clamp(T.vel+(gap-9)*1.1,gap<4?0:6,o.tg?50:47);if(gap<7)v=Math.min(v,T.vel*.9);if(o.tg&&gap<14&&gap>-5)o.ct+=d;o.v=lerpV(o.v,v,d*2.2);o.v0=o.v;
    let side=T.O;for(const q of cars)if(q!=o){const g=q.s-o.s;if(q.dir>0&&g>-4&&g<34){q.lt=hw(q.s)-(q.m.W||.84)-.15;side=.2}else if(q.dir<0&&g>0&&g<40)side=Math.max(side,.7)}
    o.lt=clamp(side,-1,hw(o.s)-1);o.slow=T.vel<8&&gap<16&&gap>0?o.slow+d:0;
    const end=o.slow>1.4||o.ct>4.5?'stop':narrow(T.S)>.4||gap>62||o.run<=0?'lost':'';if(end){o.run=0;o.v0=10;ev(end,o)}}
   sir=near;return near},
  /* two-tone siren, synthesised like the engine; w is how loud (0 stops it) */
  siren:(()=>{let n;return(ac,out,w)=>{if(!n){if(!w)return;const a=ac.createOscillator(),b=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),f=ac.createBiquadFilter(),g=ac.createGain();a.type='square';b.type='sawtooth';l.type='square';a.frequency.value=552;b.frequency.value=554;l.frequency.value=.9;lg.gain.value=92;l.connect(lg);lg.connect(a.frequency);lg.connect(b.frequency);f.type='bandpass';f.frequency.value=1150;f.Q.value=.8;g.gain.value=0;a.connect(f);b.connect(f);f.connect(g).connect(out);a.start();b.start();l.start();n=g}n.gain.setTargetAtTime(w,ac.currentTime,.12)}})(),
  get on(){return sir}}})();
