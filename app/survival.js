// survival: timer, musuh menguat, bahaya, boss kapal induk, lalu space market mendekat
(()=>{
// peluncur missile di badan boss (x samping, z ke arah hidung). GANTI dengan koordinat dari model asli
const PORTS=[[-5,6],[-5,0],[-5,-6],[5,6],[5,0],[5,-6]],V=(x,y,z)=>new T.Vector3(x,y,z),CYCLE=300;
let lastBag,boss,mis=[],walls,grb,mkt,dive,belts,cd;
const glow=(geo,c,op=1)=>new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:op<1,opacity:op,side:T.DoubleSide}));
function drop(o){if(o)S.remove(o)}
function reset(){drop(boss?.m);if(boss)E=E.filter(e=>e!==boss);boss=null;mis.forEach(x=>drop(x.m));mis=[];walls?.m.forEach(drop);walls=null;drop(grb?.m);grb=null;drop(mkt);mkt=null;dive=0;belts=0;
  netron.forEach(drop);netron=[];belt=null;rocks.forEach(r=>r.visible=false);hole.visible=star.visible=false;if(P)P.scale.setScalar(1)}
function makeBoss(mult){const m=new T.Group();box(m,10,3,26,0x555b6e,0,0,0);box(m,26,1,9,0x3d4254,0,0,-4);box(m,5,3,7,0x6b7186,0,2.5,-7);box(m,3,2,8,0x8a3030,0,0,15);
  for(const [x,z] of PORTS)box(m,1.6,1.4,2.4,0xff8833,x,1,z);
  const heart=glow(new T.TorusGeometry(2.4,.5,8,24),0x662233);heart.rotation.x=Math.PI/2;heart.position.set(0,2.2,2);m.add(heart);
  m.position.set(0,4,185);m.rotation.y=Math.PI;S.add(m);const hp=600*mult;
  boss={m,n:'boss',buff:1,rad:9,hp,max:hp,hit:0,t:0,cool:0,heart};E.push(boss);cd={gun:2,pick:3,mis:0,cage:10,grb:0};snd(80,1.2,'sawtooth',.2)}
function missiles(){for(const [x,z] of PORTS){const m=glow(new T.ConeGeometry(.6,2.2,8),0xff5522);m.position.copy(boss.m.localToWorld(V(x,0,z)));S.add(m);mis.push({m,sp:8,t:0,v:V(Math.sign(x),0,0)})}snd(300,.5,'sawtooth',.12)}
function cage(){walls={t:0,m:[-1,1].map(()=>{const w=glow(new T.BoxGeometry(1,.6,1),0x8a2be2,.7);S.add(w);return w}),in:Math.abs(P.position.x-boss.m.position.x)<22}}
function fight(dt){const q=boss.m.position,p=P.position;boss.t+=dt;
  q.z=Math.max(belt&&belt.hp>0?belt.z+28:70,q.z-25*dt);q.x=Math.sin(boss.t*.35)*35;boss.m.updateMatrixWorld();
  if(q.z>140)return;
  for(const k in cd)cd[k]-=dt;
  if(cd.gun<=0){cd.gun=1.2;for(const a of [-.18,0,.18]){bullet(q,p.clone().sub(q).setY(0).setLength(34).applyAxisAngle(V(0,1,0),a),true,8);B[B.length-1].life=7}}
  // skill acak di antara yang sudah tidak cooldown
  if(cd.pick<=0){const ok=[cd.mis<=0&&'mis',cd.cage<=0&&!walls&&'cage'].filter(Boolean),k=ok[Math.floor(Math.random()*ok.length)];
    if(k==='mis'){missiles();cd.mis=10}else if(k==='cage'){cage();cd.cage=30}cd.pick=2.5}
  const near=flat(p,q)<34;
  if(near&&cd.grb<=0&&!grb){grb={t:0,m:glow(new T.RingGeometry(.93,1,64),0xffffcc,.9),r:0};grb.m.rotation.x=-Math.PI/2;S.add(grb.m);cd.grb=12}
  boss.heart.material.color.set(grb&&grb.t<1.5?(Math.floor(grb.t*10)%2?0xffffff:0xff2255):0x662233)}
function skills(dt){const p=P.position;
  for(const x of [...mis]){x.t+=dt;x.sp+=26*dt;const to=p.clone().sub(x.m.position).setY(0),d=to.length();x.v.lerp(to.normalize(),Math.min(1,3*dt)).normalize();x.m.position.addScaledVector(x.v,x.sp*dt);x.m.quaternion.setFromUnitVectors(V(0,1,0),x.v);
    if(d<1.8||x.t>3){if(d<4)hurt(15);boom(x.m.position,8);drop(x.m);mis.splice(mis.indexOf(x),1)}}
  if(walls&&boss){walls.t+=dt;const on=walls.t>1,bx=boss.m.position.x,len=boss.m.position.z+60;
    walls.m.forEach((w,i)=>{w.position.set(bx+(i?22:-22),4,boss.m.position.z-len/2);w.scale.set(on?2.5:.3,1,len)});
    if(on){if(walls.in&&Math.abs(p.x-bx)>20){p.x=bx+Math.sign(p.x-bx)*20;hurt(10)}else if(!walls.in&&Math.abs(p.x-bx)<24){p.x=bx+Math.sign(p.x-bx)*24;hurt(10)}}
    if(walls.t>6){walls.m.forEach(drop);walls=null}}
  if(grb){grb.t+=dt;if(boss&&grb.t<1.5)grb.m.position.copy(boss.m.position);grb.r=Math.max(0,grb.t-1.5)*140;grb.m.scale.setScalar(Math.max(.01,grb.r));
    if(!grb.done&&grb.r>flat(p,grb.m.position)){grb.done=true;hurt(35)}if(grb.r>260){drop(grb.m);grb=null}}}
function market(){const src=custom.abandoned_space_market;mkt=src?src.clone():new T.Group();if(!src)box(mkt,4,6,4,0x8899aa,0,0,0);mkt.scale.setScalar(12);mkt.position.set(Math.random()<.5?-70:70,-25,230);S.add(mkt)}
function hazards(dt,c){const want=Math.min(5,1+Math.floor(c/600)),speed=.35*(1+.3*Math.floor(c/CYCLE));
  while(netron.length<want){const s=star.clone();s.visible=true;s.scale.setScalar(CFG.star);s.userData={x:Math.random()*6,z:15+netron.length*18};S.add(s);netron.push(s)}
  for(const s of netron){s.userData.x+=dt*speed;s.position.set(Math.sin(s.userData.x)*70,4,s.userData.z);const p=P.position,d=flat(p,s.position),min=CFG.star+1;
    if(d<min){hurt(15);p.x=s.position.x+(p.x-s.position.x)*min/(d||1);p.z=s.position.z+(p.z-s.position.z)*min/(d||1)}
    for(const b of [...B])if(!b.foe&&flat(b.m.position,s.position)<CFG.star){drop(b.m);B.splice(B.indexOf(b),1)}}
  if(!hole.visible&&Math.random()<dt/40){hole.visible=true;hole.position.set((Math.random()-.5)*140,3,110)}}
const inner=update,pain=hurt;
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
    if((!belt||belt.hp<=0)&&(mauBoss&&!cd?.pre||belts<2&&left>60&&Math.random()<dt/90)){if(mauBoss)(cd||={}).pre=1;belts++;belt={z:175,hp:300*1.1**Math.floor(bag.clock/60),max:300*1.1**Math.floor(bag.clock/60)};rocks.forEach(r=>{r.visible=true;r.count=r.instanceMatrix.count})}
    if(left<=0)makeBoss(1.1**Math.floor(bag.clock/60))}
  const mult=1.1**Math.floor(bag.clock/60),g=Math.min(2.5,1+bag.clock/600),base=[CFG.hole,CFG.pull];
  CFG.hole*=g;CFG.pull*=g;inner(dt);[CFG.hole,CFG.pull]=base;
  if(st!=='play')return;
  for(const e of E)if(!e.buff&&e!==boss){e.buff=1;e.hp*=mult;e.max*=mult}
  hazards(dt,bag.clock);skills(dt);
  if(boss){if(E.includes(boss))fight(dt);else{score+=3000;boom(boss.m.position,60);drop(boss.m);boss=null;walls?.m.forEach(drop);walls=null;market()}}
  if(mkt&&!dive){mkt.position.z-=28*dt;if(mkt.position.z<=60){mkt.position.z=60;dive=.001;bag.nextBoss=bag.clock+CYCLE;snd(500,1,'sine',.1)}}};
})();
