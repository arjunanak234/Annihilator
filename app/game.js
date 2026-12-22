const T=THREE, R=new T.WebGLRenderer({antialias:true}), S=new T.Scene(), C=new T.PerspectiveCamera(50,1,1,300);
document.body.append(R.domElement); R.shadowMap.enabled=true;
S.background=new T.Color(0x8ab6d6); S.fog=new T.Fog(0x8ab6d6,70,140);
C.position.set(0,34,-24); C.lookAt(0,0,6);
S.add(new T.HemisphereLight(0xffffff,0x445533,.8));
const sun=new T.DirectionalLight(0xffffff,.8); sun.position.set(20,40,-10); sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-40,right:40,top:50,bottom:-30}); sun.shadow.mapSize.set(2048,2048); S.add(sun);
const resize=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}; addEventListener('resize',resize); resize();
const mat=c=>new T.MeshLambertMaterial({color:c});
function box(p,w,h,d,c,x=0,y=0,z=0){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m}
function heli(c){const g=new T.Group();box(g,1.4,1,2.6,c);box(g,1,.7,.8,0x223344,0,.1,1.5);box(g,.35,.35,2.4,c,0,.1,-2.3);box(g,3,.15,.7,c,0,-.1,0);
  const r=new T.Group();r.name='rotor_main';box(r,5.5,.06,.25,0x222222);box(r,.25,.06,5.5,0x222222);r.position.y=.75;g.add(r);return g}
function tank(){const g=new T.Group();box(g,2.2,.8,2.8,0x5d6b3a);const t=new T.Group();t.name='turret';box(t,1.2,.6,1.2,0x46512b);box(t,.25,.25,1.8,0x222222,0,0,1.3);t.position.y=.7;g.add(t);return g}
function turret(){const g=new T.Group();box(g,2,1,2,0x777777);const t=tank().getObjectByName('turret');t.position.y=1;g.add(t);return g}
function boss(){const g=heli(0x8a2f2f);g.scale.setScalar(2.6);return g}
const make={player:()=>heli(0x3f7f4a),tank,turret,enemy_heli:()=>heli(0x99682f),boss}, custom={};
for(const n in make){const b=window.readModel&&readModel(n);if(b)new T.GLTFLoader().parse(b,'',g=>{custom[n]=g.scene;g.scene.traverse(o=>o.castShadow=true);if(n==='player'&&P){S.remove(P);P=build('player');S.add(P)}})}
const build=n=>custom[n]?custom[n].clone():make[n]();

// medan bergulir
const ground=[];
for(let i=0;i<8;i++){const g=new T.Group();const f=new T.Mesh(new T.PlaneGeometry(120,25),mat(i%4<3?0x5f8f4e:0x2f6f9f));f.rotation.x=-Math.PI/2;f.receiveShadow=true;g.add(f);
  if(i%4<3)for(let k=0;k<14;k++){const x=(Math.random()-.5)*70,z=(Math.random()-.5)*22;box(g,.4,1,.4,0x6b4a2b,x,.5,z);box(g,1.6,1.8,1.6,0x2f6b35,x,1.8,z)}
  g.position.z=i*25-40;S.add(g);ground.push(g)}

let audio;function snd(f,d,type='square',v=.04){audio=audio||new AudioContext();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(30,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(audio.destination);o.start();o.stop(t+d)}

let P,E=[],B=[],FX=[],U=[],st='menu',score,lives,hp,power,rockets,time,cool,spawnT,inv,bossOn,best=+localStorage.best||0;
const keys={},mouse={down:false,use:false,v:new T.Vector2()},ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-4);
onkeydown=e=>{keys[e.code]=true;mouse.use=false;
  if(e.code==='Enter'&&st!=='play')start();
  else if(e.code==='KeyP'&&(st==='play'||st==='pause')){st=st==='play'?'pause':'play';show(st==='pause'?'JEDA\nTekan P':'')}
  if(e.code==='Space')missile()};
onkeyup=e=>keys[e.code]=false;
onmousemove=e=>{mouse.use=true;mouse.v.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)};
onmousedown=e=>{if(st!=='play'){if(st!=='pause')start();return}if(e.button===2)missile();else mouse.down=true};
onmouseup=()=>mouse.down=false;oncontextmenu=e=>e.preventDefault();
const show=t=>{msg.textContent=t;msg.style.display=t?'grid':'none'};
show('ANNIHILATOR\nKlik atau Enter untuk mulai\nGerak: mouse / WASD / panah\nTembak: klik kiri / J · Rudal: klik kanan / Spasi\nP: jeda · F11: layar penuh');
function start(){[...E,...B,...FX,...U].forEach(o=>S.remove(o.m));E=[];B=[];FX=[];U=[];if(P)S.remove(P);P=build('player');P.position.set(0,4,-4);S.add(P);
  score=0;lives=3;hp=100;power=1;rockets=10;time=0;cool=0;spawnT=1;inv=2;bossOn=false;st='play';show('')}
function end(t){st='over';if(score>best)localStorage.best=best=score;show(`${t}\nSkor ${score} · Terbaik ${best}\nKlik atau Enter untuk ulang`)}

function bullet(pos,vel,foe,dmg=1,home=false){const m=new T.Mesh(new T.SphereGeometry(home?.4:.22,6,4),new T.MeshBasicMaterial({color:foe?0xff5533:home?0xffffff:0xffee55}));m.position.copy(pos);S.add(m);B.push({m,vel,foe,dmg,home,life:3})}
function missile(){if(st!=='play'||rockets<1)return;rockets--;bullet(P.position,new T.Vector3(0,0,30),false,8,true);snd(300,.4,'sawtooth')}
function boom(p,n=14){for(let i=0;i<n;i++){const m=box(S,.4,.4,.4,i%2?0xff8822:0xffdd44);m.position.copy(p);FX.push({m,life:.6,vel:new T.Vector3().randomDirection().multiplyScalar(12)})}snd(160,.35,'sawtooth',.08)}
function spawn(n){const m=build(n),ground=n==='tank'||n==='turret';m.position.set((Math.random()-.5)*30,ground?.5:4,45);if(n!=='boss'&&!ground)m.rotation.y=Math.PI;S.add(m);
  E.push({m,n,ground,hp:{tank:4,turret:6,enemy_heli:3,boss:150}[n],cool:1+Math.random(),t:0})}
function hurt(d){if(inv>0)return;hp-=d;snd(90,.2,'square',.1);if(hp<=0){boom(P.position,30);lives--;hp=100;power=1;inv=2.5;if(!lives)end('GAME OVER')}}
function kill(e){boom(e.m.position,e.n==='boss'?80:14);S.remove(e.m);E.splice(E.indexOf(e),1);score+=e.n==='boss'?5000:100;
  if(e.n==='boss')return end('MISI SELESAI!');
  if(Math.random()<.25){const k=['hp','power','rocket'][Math.random()*3|0],m=box(S,1,1,1,{hp:0x33dd55,power:0xffcc00,rocket:0x33aaff}[k]);m.position.set(e.m.position.x,4,e.m.position.z);U.push({m,k})}}

function update(dt){time+=dt;inv-=dt;cool-=dt;spawnT-=dt;
  const p=P.position,old=p.x;
  if(mouse.use){ray.setFromCamera(mouse.v,C);const h=ray.ray.intersectPlane(plane,new T.Vector3());if(h)p.lerp(h,Math.min(1,dt*8))}
  else{p.x+=((keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0))*22*dt;p.z+=((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0))*22*dt}
  p.x=T.MathUtils.clamp(p.x,-18,18);p.z=T.MathUtils.clamp(p.z,-10,22);P.rotation.z=(old-p.x)*.6;P.visible=inv<0||Math.floor(inv*12)%2===0;
  if((mouse.down||keys.KeyJ)&&cool<=0){cool=.13;for(let i=0;i<power;i++){const o=i-(power-1)/2;bullet(p.clone().add(new T.Vector3(o*.9,0,1.5)),new T.Vector3(o*3,0,50),false)}snd(700,.06,'square',.015)}
  for(const g of ground){g.position.z-=8*dt;if(g.position.z<-55)g.position.z+=200}
  if(!bossOn&&time>90){bossOn=true;spawn('boss')}
  if(spawnT<=0&&!bossOn){spawnT=Math.max(.6,2-time/60);spawn(['tank','turret','enemy_heli'][Math.random()*3|0])}
  for(const e of [...E]){const q=e.m.position;e.t+=dt;e.cool-=dt;
    if(e.n==='boss'){q.z+=(16-q.z)*dt*.6;q.x=Math.sin(e.t*.7)*13;e.m.rotation.y=Math.PI}
    else{q.z-=(e.ground?8:12)*dt;if(e.n==='tank')q.x+=Math.sin(e.t)*2*dt}
    const d=p.clone().sub(q),tu=e.m.getObjectByName('turret');if(tu)tu.rotation.y=Math.atan2(d.x,d.z);
    if(e.cool<=0&&q.z>p.z){e.cool=e.n==='boss'?.7:2;for(const a of e.n==='boss'?[-.3,0,.3]:[0])bullet(q,d.clone().normalize().applyAxisAngle(new T.Vector3(0,1,0),a).multiplyScalar(16),true,10)}
    if(!e.ground&&d.length()<2.5){hurt(30);if(e.n!=='boss')kill(e)}
    if(q.z<-20){S.remove(e.m);E.splice(E.indexOf(e),1)}}
  for(const b of [...B]){b.life-=dt;const q=b.m.position;
    if(b.home&&E.length){const t=E.reduce((a,c)=>q.distanceTo(c.m.position)<q.distanceTo(a.m.position)?c:a);b.vel.lerp(t.m.position.clone().sub(q).setLength(35),dt*5)}
    q.addScaledVector(b.vel,dt);let hit=false;
    if(b.foe){if(q.distanceTo(P.position)<1.4){hurt(b.dmg);hit=true}}
    else{const e=E.find(e=>Math.hypot(q.x-e.m.position.x,q.z-e.m.position.z)<(e.n==='boss'?5:1.8));if(e){hit=true;e.hp-=b.dmg;if(e.hp<=0)kill(e)}}
    if(hit||b.life<0){S.remove(b.m);B.splice(B.indexOf(b),1)}}
  for(const u of [...U]){u.m.rotation.y+=3*dt;u.m.position.z-=7*dt;const got=u.m.position.distanceTo(P.position)<2.5;
    if(got){if(u.k==='hp')hp=Math.min(100,hp+40);else if(u.k==='power')power=Math.min(5,power+1);else rockets+=5;snd(1200,.2,'sine',.08)}
    if(got||u.m.position.z<-20){S.remove(u.m);U.splice(U.indexOf(u),1)}}
  for(const f of [...FX]){f.life-=dt;f.m.position.addScaledVector(f.vel,dt);if(f.life<0){S.remove(f.m);FX.splice(FX.indexOf(f),1)}}
  const bs=E.find(e=>e.n==='boss');
  hud.textContent=`Skor ${score}  ·  Nyawa ${lives}  ·  HP ${hp}  ·  Senjata ${power}  ·  Rudal ${rockets}${bs?`  ·  BOSS ${Math.max(0,bs.hp)}`:''}`}
let last=0;R.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;
  for(const o of [P,...E.map(e=>e.m)]){const r=o&&o.getObjectByName('rotor_main');if(r)r.rotation.y+=25*dt;const t=o&&o.getObjectByName('rotor_tail');if(t)t.rotation.x+=30*dt}
  if(st==='play')update(dt);R.render(S,C)});
