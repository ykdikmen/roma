/* look at a figure while it is being made: USV.show(kit, z, helmet) puts it on the road near the Vittoriano, USV.ride() on a Vespa, USV.shot(name, turn, height, distance, fov) writes a picture (test server) */
const USV=(()=>{let P=null,B=null,v=null,sit=0;const BK_={};
const g=()=>__g;
return{get P(){return P},get B(){return B||(B=at(60,0))},
 show(k,z=[0,0,0,0],helm=0){const w=k.d.sx=='m'?'ker':'ipo',n=w+'9';B=at(60,0);for(const o of g().scn.children.filter(o=>o.usv)){g().scn.remove(o);o.traverse(m=>DYN.delete(m))}
  if(BK_.k!=k){BK_.k=k;const d=k.done(),T=(c,e)=>{/* as large as in the game */const q=document.createElement('canvas');q.width=c.width*.75;q.height=c.height*.75;const x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,q.width,q.height);const t=new THREE.CanvasTexture(q);t.flipY=false;if(e)t.encoding=e;t.anisotropy=8;return t};US.add(n,d,US.mat(T(d.cv,PE.pic.encoding),T(d.nv)),w)}z=[9,...z.slice(1)];P=new US.Rider(w,z);P.o.usv=1;P.helm(helm);if(helm){const h=helmet('#17171a','#e8641e');h.position.copy(P.head);h.scale.setScalar(P.S);P.B[5].add(h)}P.clip(PE.g[n].sx+'_idle',.3).apply(1);P.o.position.copy(B);g().scn.add(P.o);sit=0;return P.G.map(a=>a.index.count/3)},
 ride(sp=0){for(let i=0;i<60;i++)P.blow(.05,sp);P.ride(0,0,.1).apply(1);if(!v){v=makeV('white',0,[0,192,0,0]);v.usv=1}g().scn.add(v);v.visible=true;v.position.copy(B);sit=1},
 async shot(name,a=0,h=1,d=5,f=26,w=700){if(v)v.visible=!!sit;await look(name,[B.x+Math.sin(a)*-d,B.y+h+(sit?.25:0),B.z+Math.cos(a)*d],[B.x,B.y+h,B.z],f,w)}}})();
