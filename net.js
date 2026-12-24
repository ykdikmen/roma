/* playing together outside Claude: everyone who opens the same link shares their state through free public MQTT relays. Same calls as the room used inside Claude. */
const HUBS=window.__hubs||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const webRoomName=()=>{const m=/^#([a-z0-9]{3,12})$/.exec(location.hash);return m?m[1]:'roma'};
window.webRoom=async()=>{
 if(!window.mqtt)return null;
 const me=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>(b%36).toString(36)).join(''),base='hellovesparoma/v1/'+webRoomName()+'/',P={},H=[],T0=Date.now();let mine={},last='',at_=0,seq=0,q=0;
 const mine_=()=>({peer:me,sameTab:true,isMe:true,kind:'viewer',guest:false,by:null,presence:mine}),snap=()=>[mine_(),...Object.values(P)].sort((a,b)=>a.peer<b.peer?-1:1);
 const fire=()=>{if(q)return;q=1;setTimeout(()=>{q=0;const s=snap();H.forEach(h=>h({peers:s,joined:[],left:[],updated:[]}))},0)};
 const C=HUBS.map(u=>{const c=mqtt.connect(u,{clientId:'hvr_'+me+Math.random().toString(36).slice(2,6),clean:true,keepalive:25,reconnectPeriod:4000,connectTimeout:8000,will:{topic:base+me,payload:'x',qos:0,retain:false}});c.on('connect',()=>{c.subscribe(base+'+',{qos:0});last=''});c.on('error',()=>{});c.on('message',(t,b)=>{const id=t.slice(base.length);if(id==me||!/^[a-z0-9]{8}$/.test(id)||b.length>3000)return;if(String(b)=='x'){if(P[id]&&!C.some(k=>k!=c&&k.connected)||P[id]&&Date.now()-P[id].seen>1500){delete P[id];fire()}return}let d;try{d=JSON.parse(String(b))}catch(e){return}if(!d||typeof d!='object'||!d.s||typeof d.s!='object')return;const n=+d.n||0,o=P[id];if(o&&n<=o.n&&o.n-n<500)return;if(!o&&Object.keys(P).length>40)return;P[id]={peer:id,sameTab:false,isMe:false,kind:'viewer',guest:true,by:null,presence:d.s,n,seen:Date.now()};fire();if(!o)last=''});return c});
 /* only what changed, at most eight times a second; a sign of life every two seconds */
 setInterval(()=>{const now=Date.now(),s=JSON.stringify(mine);if(mine.k&&(s!=last||now-at_>2000)){last=s;at_=now;const m='{"n":'+(++seq)+',"s":'+s+'}';C.forEach(c=>c.connected&&c.publish(base+me,m,{qos:0}))}let g=0;for(const k in P)if(now-P[k].seen>7000){delete P[k];g=1}if(g)fire()},125);
 addEventListener('pagehide',()=>C.forEach(c=>c.connected&&c.publish(base+me,'x',{qos:0})));
 return{web:1,connected:()=>C.some(c=>c.connected),presence:async p=>{for(const k in p)p[k]===null?delete mine[k]:mine[k]=p[k]},onPeers:h=>{H.push(h);fire();return()=>{}}}};
addEventListener('hashchange',()=>location.reload());
