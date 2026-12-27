// survival: timer, musuh menguat, bahaya, boss kapal induk, lalu space market mendekat
(()=>{
// peluncur missile di badan boss (x samping, z ke arah hidung). GANTI dengan koordinat dari model asli
const PORTS=[[-5,6],[-5,0],[-5,-6],[5,6],[5,0],[5,-6]],V=(x,y,z)=>new T.Vector3(x,y,z),CYCLE=300;
let lastBag,boss,mis=[],walls,grb,mkt,dive,belts,cd;
const BOSS_HP=1800,CAP=.025,BANK=.06,OVER=.2,TAHAP=[.65,.3],WARN=2.5,warn=new Map();
const glow=(geo,c,op=1)=>new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:op<1,opacity:op,side:T.DoubleSide}));
function drop(o){if(o)S.remove(o)}
function reset(){boss?.orb?.forEach(drop);drop(boss?.m);if(boss)E=E.filter(e=>e!==boss);boss=null;mis.forEach(x=>drop(x.m));mis=[];walls?.m.forEach(drop);walls=null;drop(grb?.m);grb=null;drop(mkt);mkt=null;dive=0;belts=0;
  netron.forEach(drop);netron=[];warn.forEach(w=>w.r.forEach(drop));warn.clear();R.domElement.style.transform='';belt=null;rocks.forEach(r=>r.visible=false);hole.visible=star.visible=false;if(P)P.scale.setScalar(1)}
function makeBoss(mult){const m=new T.Group();box(m,10,3,26,0x555b6e,0,0,0);box(m,26,1,9,0x3d4254,0,0,-4);box(m,5,3,7,0x6b7186,0,2.5,-7);box(m,3,2,8,0x8a3030,0,0,15);
  for(const [x,z] of PORTS)box(m,1.6,1.4,2.4,0xff8833,x,1,z);
  const heart=glow(new T.TorusGeometry(2.4,.5,8,24),0x662233);heart.rotation.x=Math.PI/2;heart.position.set(0,2.2,2);m.add(heart);
  m.position.set(0,4,185);m.rotation.y=Math.PI;S.add(m);const hp=BOSS_HP*mult;
  const shield=glow(new T.SphereGeometry(15,20,12),0x3399ff,.25);shield.visible=false;m.add(shield);
  boss={m,n:'boss',buff:1,rad:9,hp,max:hp,hit:0,t:0,cool:0,heart,shield,fase:1,bank:hp*BANK,kebal:0,flash:0,wave:0,fx:0};E.push(boss);cd={gun:2,pick:3,mis:0,cage:0,grb:0,wave:0};snd(80,1.2,'sawtooth',.2)}
function missiles(ports=PORTS){for(const [x,z] of ports){const src=custom['weaponry/missile2'],m=src?berapi(src):glow(new T.ConeGeometry(.6,2.2,8),0xff5522);if(src)m.scale.setScalar(2);m.position.copy(boss.m.localToWorld(V(x,0,z)));S.add(m);mis.push({m,sp:8,t:0,v:V(Math.sign(x),0,0)})}snd(300,.5,'sawtooth',.12)}
const sumbu=()=>{const a=boss.m.rotation.y;return[V(Math.sin(a),0,Math.cos(a)),V(Math.cos(a),0,-Math.sin(a))]};
function cage(){const [,sisi]=sumbu();walls={t:0,m:[-1,1].map(()=>{const w=glow(new T.BoxGeometry(1,.6,1),0x8a2be2,.7);S.add(w);return w}),in:Math.abs(P.position.clone().sub(boss.m.position).dot(sisi))<22}}
// bola charge di kedua sisi boss: tahap 7, 14, 21, 30 detik; mengecil selama menembak (tetap > lebar dinding 2.5)
function bolaBoss(){if(!boss.orb)boss.orb=[0,1].map(()=>{const o=glow(new T.SphereGeometry(.5,16,10),0x8a2be2,.7);S.add(o);return o});
  const [,sisi]=sumbu(),isi=30-Math.max(0,cd.cage),penuh=isi>=29.9?8:isi>=21?6.5:isi>=14?5:3.5,d=walls?8-4.5*Math.min(1,walls.t/6):penuh;
  boss.orb.forEach((o,i)=>{o.visible=boss.fase>1;o.position.copy(boss.m.position).addScaledVector(sisi,i?22:-22);o.scale.setScalar(d)})}
function damageBoss(d){if(boss.kebal>0)return;
  const full=Math.min(d,boss.bank);boss.bank-=full;if(d>full)boss.flash=.15;boss.hp-=full+(d-full)*OVER;boss.hit=time;
  const batas=TAHAP[boss.fase-1];
  if(batas&&boss.hp<=boss.max*batas){boss.hp=boss.max*batas;boss.fase++;boss.kebal=3;boss.wave=0;snd(220,1.5,'sawtooth',.2);
    cd.mis=cd.cage=0;cd.pick=3.5;
    if(boss.fase===3)boss.m.traverse(o=>{if(o.isMesh&&o!==boss.shield){o.material=o.material.clone();o.material.color.lerp(new T.Color(0xff1111),.55)}})}
  else if(boss.hp<=0&&E.includes(boss))kill(boss)}
function ring(o,c){const r=new T.Mesh(new T.RingGeometry(.85,1,48),new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.copy(o);S.add(r);return r}
function warnings(dt){for(const [o,w] of warn){w.t+=dt;
  if(w.t>=WARN){w.r.forEach(drop);warn.delete(o);show(o,w.x,w.y,w.z);continue}
  w.r.forEach((r,i)=>{const k=(w.t*.9+i/3)%1;r.scale.setScalar(1+k*9);r.material.opacity=.55*(1-k)})}}
const show=muncul;
muncul=(o,x,y,z)=>{if(mode!=='survival')return show(o,x,y,z);if(warn.has(o))return;
  const c=o===hole?0x2a45b0:0x77ccff;warn.set(o,{t:0,x,y,z,r:[0,1,2].map(()=>ring(V(x,y,z),c))})};
const hit=hitFoe;hitFoe=(e,d)=>boss&&e===boss?damageBoss(d):hit(e,d);
function fight(dt){const q=boss.m.position,p=P.position,f=boss.fase;boss.t+=dt*(f===3?1.6:1);
  boss.bank=Math.min(boss.max*BANK,boss.bank+boss.max*CAP*dt);boss.kebal-=dt;boss.flash-=dt;
  boss.shield.visible=boss.kebal>0||boss.flash>0;
  R.domElement.style.transform=boss.kebal>2?`translate(${(Math.random()-.5)*14}px,${(Math.random()-.5)*14}px)`:'';
  q.z=Math.max(belt&&belt.hp>0?belt.z+28:70,q.z-25*dt);q.x=Math.sin(boss.t*.35)*35;
  const sasar=Math.atan2(p.x-q.x,p.z-q.z)-boss.m.rotation.y,putar=(walls?.45:1.6)*dt;boss.m.rotation.y+=Math.max(-putar,Math.min(putar,Math.atan2(Math.sin(sasar),Math.cos(sasar))));boss.m.updateMatrixWorld();bolaBoss();
  if(q.z>140||boss.kebal>0)return;
  for(const k in cd)cd[k]-=dt;
  if(cd.gun<=0){cd.gun=1.2;for(const a of [-.18,0,.18]){bullet(q,p.clone().sub(q).setY(0).setLength(34).applyAxisAngle(V(0,1,0),a),true,8);B[B.length-1].life=7}}
  // fase 1: missile; fase 2: + kurungan, missile bergelombang; fase 3: dua skill sekaligus, interval missile -20%
  if(cd.pick<=0){const ok=[cd.mis<=0&&'mis',f>1&&cd.cage<=0&&!walls&&'cage'].filter(Boolean).sort(()=>Math.random()-.5).slice(0,f===3?2:1);
    for(const k of ok)if(k==='mis'){if(f===1)missiles();else{boss.wave=3;cd.wave=0}cd.mis=f===3?8:10}else{cage();cd.cage=30}
    cd.pick=2.5}
  if(boss.wave>0&&cd.wave<=0){const n=--boss.wave;missiles([PORTS[n],PORTS[n+3]]);cd.wave=.45}
  const near=flat(p,q)<34;
  if(near&&cd.grb<=0&&!grb){grb={t:0,m:glow(new T.RingGeometry(.93,1,64),0xffffcc,.9),r:0};grb.m.rotation.x=-Math.PI/2;S.add(grb.m);cd.grb=12}
  boss.heart.material.color.set(grb&&grb.t<1.5?(Math.floor(grb.t*10)%2?0xffffff:0xff2255):0x662233)}
function skills(dt){const p=P.position;
  for(const x of [...mis]){x.t+=dt;x.sp=Math.min(60,x.sp+9*dt);const to=p.clone().sub(x.m.position).setY(0),d=to.length();x.v.lerp(to.normalize(),Math.min(1,2.2*dt)).normalize();x.m.position.addScaledVector(x.v,x.sp*dt);x.m.quaternion.setFromUnitVectors(V(0,1,0),x.v);kobar(x.m);
    if(waves.some(v=>v.r>flat(v.m.position,x.m.position)&&!terhalang(v.m.position,x.m.position,!v.burst))){boom(x.m.position,8);drop(x.m);mis.splice(mis.indexOf(x),1);continue} // gamma wave & GRB menghancurkan missile
    x.dekat=Math.min(x.dekat??1e9,d);const kena=d<2,lolos=x.dekat<9&&d>x.dekat+4; // meledak hanya saat kena atau berhasil dihindari
    if(kena||lolos||x.t>20){if(kena)hurt(15);boom(x.m.position,8);drop(x.m);mis.splice(mis.indexOf(x),1)}}
  if(walls&&boss){
    walls.t+=dt;const on=walls.t>1,[maju,sisi]=sumbu(),len=220;
    walls.m.forEach((w,i)=>{w.position.copy(boss.m.position).addScaledVector(sisi,i?22:-22).addScaledVector(maju,len/2);w.rotation.y=boss.m.rotation.y;w.scale.set(on?2.5:.3,1,len)});
    if(on){const rel=p.clone().sub(boss.m.position),x=rel.dot(sisi),depan=rel.dot(maju)>0,arah=Math.sign(x)||1;
      const geser=walls.in?(Math.abs(x)>20?arah*20-x:0):(depan&&Math.abs(x)<24&&Math.abs(x)>18?arah*24-x:0);
      if(geser){p.addScaledVector(sisi,geser);hurt(10)}}
    if(walls.t>6){walls.m.forEach(drop);walls=null}}
  if(grb){grb.t+=dt;if(boss&&grb.t<1.5)grb.m.position.copy(boss.m.position);grb.r=Math.max(0,grb.t-1.5)*140;grb.m.scale.setScalar(Math.max(.01,grb.r));
    if(!grb.done&&!(boss?.fase===3)&&grb.r>flat(p,grb.m.position)){grb.done=true;hurt(35)}if(grb.r>260){drop(grb.m);grb=null}}}
function market(){const src=custom.abandoned_space_market;mkt=src?src.clone():new T.Group();if(!src)box(mkt,4,6,4,0x8899aa,0,0,0);mkt.scale.setScalar(12);mkt.position.set(Math.random()<.5?-70:70,-25,230);S.add(mkt)}
function hazards(dt,c){const want=Math.min(5,1+Math.floor(c/600)),speed=.35*(1+.3*Math.floor(c/CYCLE));
  while(netron.length<want){const s=star.clone();s.scale.setScalar(CFG.star);s.userData={x:Math.random()*6,z:15+netron.length*18};s.visible=false;S.add(s);netron.push(s);muncul(s,Math.sin(s.userData.x)*70,4,s.userData.z)}
  for(const s of netron){if(!s.visible)continue;s.userData.x+=dt*speed;s.position.set(Math.sin(s.userData.x)*70,4,s.userData.z);const p=P.position,d=flat(p,s.position),min=CFG.star+1;
    if(d<min){hurt(15);p.x=s.position.x+(p.x-s.position.x)*min/(d||1);p.z=s.position.z+(p.z-s.position.z)*min/(d||1)}
    for(const b of [...B])if(!b.foe&&flat(b.m.position,s.position)<CFG.star){drop(b.m);B.splice(B.indexOf(b),1)}}
  if(!hole.visible&&!warn.has(hole)&&Math.random()<dt/40)muncul(hole,(Math.random()-.5)*140,3,110)}
const inner=update,pain=hurt,barLama=bars;
bars=()=>{barLama();if(!boss||mode!=='survival'||st!=='play')return;
  const k=ov.getContext('2d'),w=Math.min(600,ov.width*.6),x=(ov.width-w)/2,y=100;
  k.fillStyle='#000a';k.fillRect(x-3,y-3,w+6,20);k.fillStyle=['#ffb020','#ff6a20','#ff2040'][boss.fase-1];k.fillRect(x,y,w*Math.max(0,boss.hp/boss.max),14);
  k.fillStyle='#fff';for(const t of TAHAP)k.fillRect(x+w*t-1,y-3,2,20);
  k.font='bold 18px sans-serif';k.textAlign='center';k.fillText(boss.kebal>0?`FASE ${boss.fase}`:'KAPAL INDUK',ov.width/2,y-9)};
hurt=(d,f)=>pain(mode==='survival'?d*1.1**Math.floor((bag.clock||0)/60):d,f);
update=dt=>{if(mode!=='survival')return inner(dt);
  if(bag!==lastBag){lastBag=bag;reset()}
  if(!bag.seen){bag.seen=1;bag.clock=0;bag.nextBoss=CYCLE;reset();return shop.enter()}
  if(dive){dive+=dt;inv=9;const k=Math.min(1,dive/3);P.position.lerp(mkt.position.clone().setY(4),dt*1.2);P.lookAt(mkt.position.x,4,mkt.position.z);P.scale.setScalar(1-.85*k);
    if(k>=1){reset();inv=3;P.position.set(0,4,-4);return shop.enter()}return}
  const busy=boss||mkt;
  if(!busy){bag.clock+=dt;
    // sabuk: maksimal 3 per siklus, yang terakhir selalu menjelang boss
    const left=bag.nextBoss-bag.clock,mauBoss=left<35&&belts<3;
    if((!belt||belt.hp<=0)&&(mauBoss&&!cd?.pre||belts<2&&left>60&&Math.random()<dt/90)){if(mauBoss)(cd||={}).pre=1;belts++;belt={z:175,hp:900*1.1**Math.floor(bag.clock/60),max:900*1.1**Math.floor(bag.clock/60)};rocks.forEach(r=>{r.visible=true;r.count=r.instanceMatrix.count})}
    if(left<=0)makeBoss(1.1**Math.floor(bag.clock/60))}
  const mult=1.1**Math.floor(bag.clock/60),g=Math.min(2.5,1+bag.clock/600),base=[CFG.hole,CFG.pull];
  CFG.hole*=g;CFG.pull*=g;inner(dt);[CFG.hole,CFG.pull]=base;
  if(st!=='play')return;
  for(const e of E)if(!e.buff&&e!==boss){e.buff=1;e.hp*=mult;e.max*=mult}
  hazards(dt,bag.clock);warnings(dt);skills(dt);
  if(boss){if(E.includes(boss))fight(dt*(boss.slowT>0?1-boss.slow:1));else{R.domElement.style.transform='';score+=3000;boss.orb?.forEach(drop);boom(boss.m.position,60);drop(boss.m);boss=null;walls?.m.forEach(drop);walls=null;market()}}
  if(mkt&&!dive){mkt.position.z-=28*dt;if(mkt.position.z<=60){mkt.position.z=60;dive=.001;bag.nextBoss=bag.clock+CYCLE;snd(500,1,'sine',.1)}}};
})();
