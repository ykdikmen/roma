/* Powers: how the things you pick up on the road look - the coin on the road, the slots on the screen. One set of icons for both.
   Only draws; what a power does and who holds what lives in game.js. */
const POW=(()=>{const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 /* kind: slot colour and flat shapes on a 48 x 48 sheet. o oil, g gelato, e espresso, c Carabinieri, k the kick everybody always has */
 const K={
  o:['#3f7f4a',[['#e8b23a','M24 5c7 10 12.500 16.500 12.500 24.500a12.500 12.500 0 0 1-25 0C11.500 21.500 17 15 24 5z'],['#fff2b8','M16.500 27.500c0-3.500 1.800-6.500 4-9.500 1 3-1 6-1 10 0 3 1 5 2.500 7-3.500-.8-5.500-4-5.500-7.500z']]],
  g:['#d9547e',[['#e6a860','M14 24h20L24 45z'],['#ff9fbb','M8.500 19.500a7.500 7.500 0 1 0 15 0 7.500 7.500 0 1 0-15 0z'],['#9fd8a6','M24.500 19.500a7.500 7.500 0 1 0 15 0 7.500 7.500 0 1 0-15 0z'],['#fff0cc','M16 11a8 8 0 1 0 16 0 8 8 0 1 0-16 0z']]],
  e:['#7a4322',[['#fff6e2','M8 19h25v9a11 11 0 0 1-11 11h-3A11 11 0 0 1 8 28z'],['#fff6e2','M32 21h4a6 6 0 0 1 0 12h-5v-3.500h4.500a2.500 2.500 0 0 0 0-5H32z'],['#ffb52e','M22 4l-8 11h5l-2 9 9-12h-5l3-8z'],['#fff6e2','M5 41h31v3H5z']]],
  c:['#16327c',[['#5fa8ff','M12 26a12 12 0 0 1 24 0v8H12z'],['#dcebff','M17 26a7 7 0 0 1 5-6.700V34h-5z'],['#d8342c','M8 34h32v7H8z'],['#ffffff','M22.500 4h3v6h-3zM7 10.500l2.200-2 4 4.400-2.200 2zM41 10.500l-2.200-2-4 4.400 2.200 2z']]],
  k:['#c0202a',[['#fff6e2','M15 5h13v18.500l10 5c3 1.500 4.500 4 4.500 7.500H15z'],['#2a1a1c','M14 36h29v6H27l-2.500-2.500V42H14z'],['#e8b23a','M15 10h13v3.500H15z']]]};
 const svg=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${K[k][1].map(p=>`<path fill="${p[0]}" d="${p[1]}"/>`).join('')}</svg>`;
 let key='';const M={};let geo=null;
 return{K,svg,
  /* the coin on the road: same colour and picture as the slot it goes into */
  mat(k){return M[k]||=film({map:cnv(256,256,c=>{c.fillStyle='#fffaf0';c.fillRect(0,0,256,256);c.fillStyle=K[k][0];c.beginPath();c.arc(128,128,106,0,7);c.fill();c.setTransform(3.300,0,0,3.300,49,47);for(const p of K[k][1]){c.fillStyle=p[0];c.fill(new Path2D(p[1]))}}),emissive:new THREE.Color('#ffffff'),emissiveIntensity:.05},{rim:.6,wrap:.6})},
  geo(){if(geo)return geo;const a=new THREE.CylinderGeometry(.52,.52,.10,28).toNonIndexed(),u=a.attributes.uv,n=a.attributes.normal,p=a.attributes.position;for(let i=0;i<p.count;i++){const y=n.getY(i);if(Math.abs(y)<.5)u.setXY(i,.03,.03);else u.setXY(i,.5+(y>0?1:-1)*p.getX(i)/1.04,.5-p.getZ(i)/1.04)}a.setAttribute('color',new THREE.BufferAttribute(new Float32Array(p.count*3).fill(1),3));a.rotateX(Math.PI/2);return geo=a},
  /* L: one group per player on this screen {i, n name, c colour, b big slot, s what it does when pressed (-2 kick, else the slot), r the others, f turbo 0..1, w waiting, k [use, switch] key names, t words under it} */
  draw(L){const e=document.getElementById('pw'),x=JSON.stringify(L.map(g=>[g.i,g.n,g.c,g.b,g.s,g.r,g.k,g.t]));
   if(x!=key){key=x;e.innerHTML='';for(const g of L){const d=mk('div','pg'),s=(k,c,i)=>{const b=mk('button',c);b.innerHTML=svg(k);b.style.setProperty('--k',K[k][0]);b.dataset.p=g.i;b.dataset.s=i;b.tabIndex=-1;return b};
     const row=mk('div','pr'),big=s(g.b,'pb',g.s);big.ariaLabel=g.t;if(g.k)big.append(mk('kbd','',g.k[0]));row.append(big);const o=mk('div','po');g.r.forEach(([k,i])=>o.append(s(k,i<0?'ps bt':'ps',i)));if(g.k&&g.r.length&&g.k[1])o.append(mk('kbd','',g.k[1]));row.append(o);d.append(row);if(g.n){const n=mk('div','pn',g.n);n.style.setProperty('--c',g.c);n.append(mk('i'));d.append(n)}e.append(d)}}
   L.forEach((g,j)=>{const d=e.children[j];if(!d)return;d.classList.toggle('wt',!!g.w);const b=d.querySelector('.pn i');if(b)b.style.width=Math.round(g.f*100)+'%'})}}})();
