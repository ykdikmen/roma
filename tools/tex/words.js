// Draws the signs of the streets and the banner over the finish: node tools/tex/words.js <folder with cinzel-700.woff2, barlow-600.woff2, barlow-700.woff2>
// -> a/words.webp (2 columns, 16 rows, same order as WORDS in detail.js) and a/banner.webp. Both fonts: SIL Open Font License (npm @fontsource/cinzel, @fontsource/barlow-condensed)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),D=process.argv[2],R=path.join(__dirname,'../..');
const b64=f=>fs.readFileSync(f).toString('base64'),src=fs.readFileSync(R+'/detail.js','utf8'),WORDS=eval(/const WORDS=(\[\[.*?\]\]);/.exec(src)[1]);
(async()=>{const b=await chromium.launch(),p=await b.newPage();const r=await p.evaluate(async({F,logo,WORDS})=>{for(const[n,w,d]of F){const f=new FontFace(n,`url(data:font/woff2;base64,${d})`,{weight:w});await f.load();document.fonts.add(f)}
 let q=7;const rr=(a=1,b)=>{q=q*16807%2147483647;const v=q/2147483647;return b==null?v*a:a+v*(b-a)};const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
 const fit=(x,s,f,z,m,ls=0)=>{do{x.font=f(z);x.letterSpacing=ls*z+'px'}while(x.measureText(s).width>m&&(z-=1)>10);return z};
 const speck=(x,X,Y,w,h,n,c,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${c},${rr(a)})`;x.fillRect(X+rr(w),Y+rr(h),rr(1,3),rr(1,3))}};
 const[c,x]=mk(1024,2048);x.fillStyle='#bbb';x.fillRect(0,0,1024,2048);x.textAlign='center';x.textBaseline='alphabetic';
 WORDS.forEach(([s,k],i)=>{const X=i%2*512,Y=Math.floor(i/2)*128,B=(f)=>z=>f.replace('Z',z);x.save();x.beginPath();x.rect(X,Y,512,128);x.clip();const put=(z,dx=0,dy=0)=>x.fillText(s,X+256+dx+(parseFloat(x.letterSpacing)||0)/2,Y+64+z*.355+dy);
  if(k=='road'||k=='tour'||k=='grn'||k=='red'){const bg={road:['#0b57a4','#084a8e'],tour:['#77421f','#673718'],grn:['#1f5a41','#184a35'],red:['#8f1b22','#7d151c']}[k],g=x.createLinearGradient(0,Y,0,Y+128);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);x.fillStyle=g;x.fillRect(X,Y,512,128);
   if(k!='grn'){x.strokeStyle='#f2f3f1';x.lineWidth=5;x.beginPath();x.roundRect(X+9,Y+11,494,106,15);x.stroke()}x.fillStyle='#f4f5f3';put(fit(x,s,B("600 Zpx Bar"),k=='grn'?84:82,440,.02));speck(x,X,Y,512,128,120,'20,16,12',.16);
   const d=x.createLinearGradient(0,Y+92,0,Y+128);d.addColorStop(0,'rgba(40,28,18,0)');d.addColorStop(1,'rgba(40,28,18,.2)');x.fillStyle=d;x.fillRect(X,Y,512,128)}
  else{/* marble: veins, a cut frame, letters cut into the stone */const via=k=='via';x.fillStyle=via?'#e6e3dc':'#e3d6bc';x.fillRect(X,Y,512,128);for(let j=0;j<(via?16:8);j++){x.strokeStyle=`rgba(${via?'120,122,128':'150,122,86'},${rr(.05,.2)})`;x.lineWidth=rr(.6,3);x.beginPath();let a=X+rr(-60,512),e=Y+rr(128);x.moveTo(a,e);for(let n=0;n<7;n++)x.lineTo(a+=rr(18,70),e+=rr(-20,22));x.stroke()}speck(x,X,Y,512,128,500,via?'90,88,84':'110,84,54',.16);
   if(via){x.strokeStyle='#57534d';x.lineWidth=2.5;x.strokeRect(X+13,Y+13,486,102);x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1.5;x.strokeRect(X+15,Y+15,486,102)}
   const z=fit(x,s,B('700 Zpx Cin'),via?56:62,via?440:480,.03);x.fillStyle='rgba(255,255,255,.75)';put(z,1.6,2);x.fillStyle=via?'#26231f':'#4d3a26';put(z)}
  x.restore()});
 /* the banner: the tour's own colours and round sign, cloth with a woven grain and seams */
 const W=2048,H=320,[c2,y]=mk(W,H),im=new Image;im.src='data:image/webp;base64,'+logo;await im.decode();y.fillStyle='#f3e8cb';y.fillRect(0,0,W,H);
 y.fillStyle='#3a271c';y.fillRect(0,0,W,20);y.fillRect(0,H-20,W,20);y.fillStyle='#b3222a';y.fillRect(0,28,W,7);y.fillRect(0,H-35,W,7);
 const S=304;for(const X of[34,W-34-S*1.1])y.drawImage(im,X,(H-S)/2,S*1.1,S);
 y.textAlign='center';y.fillStyle='#3a271c';y.font='700 160px Bar';y.letterSpacing='9px';y.fillText('HELLO VESPA ROMA',W/2+4,200);
 y.font='600 46px Bar';y.letterSpacing='15px';y.fillStyle='#b3222a';const t='VESPA TOURS  ·  ROMA',w=y.measureText(t).width;y.fillText(t,W/2+7,264);for(const e of[-1,1])y.fillRect(W/2+e*(w/2+110)-80,246,160,5);
 for(let i=0;i<W;i+=3){y.fillStyle=`rgba(60,40,20,${rr(.035)})`;y.fillRect(i,0,1,H)}for(let i=0;i<H;i+=3){y.fillStyle=`rgba(60,40,20,${rr(.04)})`;y.fillRect(0,i,W,1)}
 for(let i=1;i<9;i++){const X=i*W/9+rr(-60,60),g=y.createLinearGradient(X-46,0,X+46,0);g.addColorStop(0,'rgba(60,40,20,0)');g.addColorStop(.45,`rgba(60,40,20,${rr(.05,.13)})`);g.addColorStop(.6,`rgba(255,255,255,${rr(.05,.16)})`);g.addColorStop(1,'rgba(255,255,255,0)');y.fillStyle=g;y.fillRect(X-46,0,92,H)}
 return[c.toDataURL('image/webp',.86),c2.toDataURL('image/webp',.9)]},{F:[['Cin','700',b64(D+'/cinzel-700.woff2')],['Bar','600',b64(D+'/barlow-600.woff2')],['Bar','700',b64(D+'/barlow-700.woff2')]],logo:b64(R+'/a/logo.webp'),WORDS});
 ['words','banner'].forEach((n,i)=>fs.writeFileSync(`${R}/a/${n}.webp`,Buffer.from(r[i].split(',')[1],'base64')));await b.close()})().catch(e=>{console.log(e);process.exit(1)});
