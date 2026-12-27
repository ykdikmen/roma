/* BikePhysics: how weight feels. Every Vespa is a body on springs: it takes a moment to fall into a bend and comes up again a touch too far,
   the nose dives under the brake and lifts under the gas, both wheels roll over the same uneven road one after the other. Cars rock on theirs.
   Only what you see: speed, grip, drift and falls are drive() in game.js. The state hangs on the model itself (WeakMap), so rivals and online friends have it too. */
const BIKE=(()=>{const ST=new WeakMap(),WB=1.3,
 /* the road's unevenness in metres at a place on the way: long waves on asphalt, stones on top in the lanes */
 bump=(s,o,c)=>(Math.sin(s*1.9+o*2.1)*.0035+Math.sin(s*.83+o)*.005+Math.sin(s*3.7-o*1.3)*.0022*c)*(.35+.65*c),
 spring=(q,k,to,w,z,d)=>{q[k+1]+=((to-q[k])*w*w-2*z*w*q[k+1])*d;q[k]+=q[k+1]*d};
 return{
  /* v: the Vespa, p: {s,o,sp speed,ln lean from steering,c how much cobble,air,on: false for a calm screen,x/y extra roll and pitch: knocks, jumps}. Returns [roll, pitch, height, how hard it brakes] */
  tick(v,p,d){let q=ST.get(v);if(!q||Math.abs(q.s-p.s)>12)ST.set(v,q={s:p.s,v:p.sp,a:0,x:0,y:0,r:[0,0],p:[0,0],h:[0,0],o:[0,0,0,0]});q.s=p.s;d=Math.min(d,.05);if(d<=0)return q.o;
   q.a+=(clamp((p.sp-q.v)/Math.max(d,1/90),-26,14)-q.a)*Math.min(1,d*12);q.v=p.sp;
   /* a rider leans until weight and centrifugal force are in balance; a scooter's soft tyres and an arcade bend want a little less */
   const g=clamp(Math.atan(p.sp*p.sp*(kapAt(p.s+p.sp*.12)*.6+kapAt(p.s+p.sp*.35)*.4)*.55/9.8),-.46,.46),to=clamp(p.ln*1.1+g,-.62,.62)*(p.air?.6:1);
   const k=Math.min(1,p.sp/7)*(p.on?1:0),f=p.air?0:bump(p.s+WB/2,p.o,p.c)*k,b=p.air?0:bump(p.s-WB/2,p.o,p.c)*k,n=d>.02?3:d>.011?2:1,h=d/n;
   for(let i=0;i<n;i++){spring(q.r,0,to,10.5,.72,h);spring(q.p,0,clamp(q.a*-.0052,-.055,.105)-(f-b)/WB,17,.42,h);spring(q.h,0,(f+b)/2-Math.max(0,-q.a)*.0007,24,.38,h)}
   const o=q.o,e=Math.min(1,d*16);q.x+=((p.x||0)-q.x)*Math.min(1,d*24);q.y+=((p.y||0)-q.y)*e;o[0]=q.r[0]+q.x;o[1]=clamp(q.p[0],-.12,.15)+q.y;o[2]=clamp(q.h[0],-.06,.05);o[3]=clamp(-q.a/18,-.5,1);return o},
  /* a car: dips when it brakes, leans out of the bend, is knocked sideways by a hit (k) */
  car(m,s,v,dir,k,d){let q=ST.get(m);if(!q||Math.abs(q.s-s)>9)ST.set(m,q={s,v,a:0,r:[0,0],p:[0,0]});q.s=s;d=Math.min(d,.05);if(d<=0)return q;q.a+=(clamp((v-q.v)/Math.max(d,1/90),-14,8)-q.a)*Math.min(1,d*9);q.v=v;
   const to=clamp(-v*v*kapAt(s)*dir*.0042,-.045,.045)+k*.03,n=d>.02?2:1;for(let i=0;i<n;i++){spring(q.r,0,to,10,.28,d/n);spring(q.p,0,clamp(q.a*-.0032,-.022,.04),10,.3,d/n)}return q}
 }
})();
