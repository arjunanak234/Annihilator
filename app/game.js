const T=THREE, R=new T.WebGLRenderer({antialias:true}), S=new T.Scene(), C=new T.PerspectiveCamera(50,1,1,1000);
document.body.append(R.domElement); R.shadowMap.enabled=true;
S.background=new T.Color(0x05030f);
C.position.set(0,138,-115); C.lookAt(0,0,8);
S.add(new T.HemisphereLight(0xffffff,0x445533,.8));
const sun=new T.DirectionalLight(0xffffff,.8); sun.position.set(20,40,-10); sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-180,right:180,top:220,bottom:-110}); sun.shadow.mapSize.set(2048,2048); S.add(sun);
const resize=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}; addEventListener('resize',resize); resize();
const mat=c=>new T.MeshLambertMaterial({color:c});
function box(p,w,h,d,c,x=0,y=0,z=0){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m}
function heli(c){const g=new T.Group();box(g,1.4,1,2.6,c);box(g,1,.7,.8,0x223344,0,.1,1.5);box(g,.35,.35,2.4,c,0,.1,-2.3);box(g,3,.15,.7,c,0,-.1,0);
  const r=new T.Group();r.name='rotor_main';box(r,5.5,.06,.25,0x222222);box(r,.25,.06,5.5,0x222222);r.position.y=.75;g.add(r);return g}
function fighter(){const g=new T.Group();box(g,.8,.5,2.4,0xaa3344);box(g,3.4,.15,.8,0x66222e,0,0,-.5);return g}
function ship(){const g=new T.Group();box(g,1,.6,3,0xc8ced8);box(g,4,.15,1.1,0x3f6fb0,0,0,-.7);box(g,.6,.3,.9,0x66ddff,0,.45,.5);return g}
// station sementara: geladak berlubang 9 x 6 m, lantai hangar, dua pintu geser
function station(c){const g=new T.Group();
  for(const [w,d,x,z] of [[5.5,18,7.25,0],[5.5,18,-7.25,0],[9,6,0,6],[9,6,0,-6]])box(g,w,3,d,c,x,-1.5,z);
  box(g,9,.3,6,0x1b1f2a,0,-3.2,0);box(g,.3,.05,4,0xffcc33,0,-3,0);
  for(const [n,s] of [['doorL',1],['doorR',-1]]){const m=box(g,4.5,.2,6,0x8b93a3,2.25*s,-.2,0);m.name=n;box(m,.25,.05,6,0xffaa22,-2.1*s,.12,0)}
  return g}
const rock=()=>new T.Mesh(new T.IcosahedronGeometry(1,0),mat(0x7a6a5c));
const debris=()=>{const g=new T.Group();box(g,1.6,.3,.8,0x777f8c);box(g,.3,1,.3,0x555555,.5,0,.3);return g};
const make={player:ship,fighter,debris,station_start:()=>station(0x6b5a55),station_end:()=>station(0x3d4450)}, custom={};
let rocks=[],arc={p:1.6,s:1};
const curve=x=>arc.s*14*Math.pow(Math.min(1,Math.abs(x)/135),arc.p);
function makeBelt(){rocks.forEach(r=>S.remove(r));rocks=[];
  let v=[];if(custom.asteroid){custom.asteroid.updateMatrixWorld(true);custom.asteroid.traverse(o=>o.isMesh&&v.push([o.geometry.clone().applyQuaternion(o.quaternion),o.material]))}
  if(!v.length)v=[0x7a6a5c,0x5e534c,0x8d7b68].map(c=>[new T.IcosahedronGeometry(1,0),mat(c)]);
  arc={p:1.5+Math.random()*.3,s:Math.random()<.5?-1:1};const left=-114-Math.random()*40,right=114+Math.random()*40;
  const o=new T.Object3D(),n=Math.ceil(1500/v.length);
  for(const [geo,m] of v){const im=new T.InstancedMesh(geo,m,n);im.frustumCulled=false;
    for(let i=0;i<n;i++){const x=left+Math.random()*(right-left);o.position.set(x,2+Math.random()*4,curve(x)+(Math.random()-.5)*(4+Math.random()*4));o.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);o.scale.setScalar(.5+Math.random()*1.1);o.updateMatrix();im.setMatrixAt(i,o.matrix)}
    im.visible=false;S.add(im);rocks.push(im)}}
for(const n of [...Object.keys(make),'asteroid','abandoned_space_market','weaponry/missile1','weaponry/missile2','misc/hp_drop','misc/power_drop','misc/missile1_drop','misc/nanomachine_armor','enemy/fighter1','enemy/fighter2']){const b=window.readModel&&readModel(n);if(b)new T.GLTFLoader().parse(b,'',g=>{custom[n]=g.scene;g.scene.animations=g.animations;
  // model kecil (missile, item drop) diterangkan supaya kelihatan di latar gelap
  if(n.startsWith('weaponry')||n.startsWith('misc')&&!n.endsWith('armor'))g.scene.traverse(o=>{const m=o.material;if(!o.isMesh||!m.isMeshStandardMaterial)return;m.metalness=Math.min(m.metalness,.2);
    if(n.startsWith('misc')&&!m.map){const h={h:0,s:0,l:0};m.color.getHSL(h);if(h.s>.1)m.color.setHSL(h.h,1,.45)}m.emissive.copy(m.color).multiplyScalar(n.startsWith('misc')?1.2:.35);m.emissiveMap=m.map});if(n.startsWith('abandoned')||n.startsWith('station'))g.scene.traverse(o=>{const m=o.material;if(o.isMesh&&m.isMeshStandardMaterial){m.metalness=Math.min(m.metalness,.2);if(!m.userData.boost&&m.emissive.getHex())return; // emission dari Blender dipertahankan
  m.userData.boost=1;m.emissive.copy(m.color).multiplyScalar(.3).addScalar(.07);m.emissiveMap=m.map}});g.scene.traverse(o=>{if(o.isMesh&&o.material.metalness===1&&!o.material.envMap){o.material.metalness=0;if(!o.material.name&&!o.material.map)o.material.color.set(0xc8ced8)}});const pad=g.scene.getObjectByName('dock_platform');if(pad?.material?.map){const t=pad.material.map,c=document.createElement('canvas'),k=c.getContext('2d');c.width=t.image.width;c.height=t.image.height;k.fillStyle='#8a909c';k.fillRect(0,0,c.width,c.height);k.drawImage(t.image,0,0);t.image=c;t.needsUpdate=true} // bagian transparan gambar platform jangan jadi hitam
  if(n==='player'&&P){S.remove(P);P=build('player');S.add(P)}},e=>console.error('Model '+n+' gagal dimuat: '+e.message))}
// musuh ada di models/enemy/. Selama fighter2.glb belum ada: fighter1 diwarnai jingga dan sedikit lebih besar
function build(n){if(n==='fighter'&&custom['enemy/fighter1'])return custom['enemy/fighter1'].clone();
  if(n==='fighter2'){if(custom['enemy/fighter2'])return custom['enemy/fighter2'].clone();const o=build('fighter'),g=new T.Group();
    o.traverse(c=>{if(c.isMesh){c.material=c.material.clone();c.material.color.lerp(new T.Color(0xff8800),.7)}});o.scale.multiplyScalar(1.3);g.add(o);return g}
  return custom[n]?custom[n].clone():make[n]()}

// latar luar angkasa
function stars(n,size){const g=new T.BufferGeometry(),a=[];for(let i=0;i<n;i++)a.push((Math.random()-.5)*720,-8-Math.random()*20,Math.random()*600-200);g.setAttribute('position',new T.Float32BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({color:0xffffff,size,sizeAttenuation:false}));S.add(p);return p}
const layers=[[stars(900,1),1.5],[stars(250,2.5),4]];
function glow(color,size,x,z){const c=document.createElement('canvas');c.width=c.height=128;const k=c.getContext('2d'),r=k.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,color);r.addColorStop(1,'transparent');k.fillStyle=r;k.fillRect(0,0,128,128);
  const m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthWrite:false,blending:T.AdditiveBlending}));m.scale.set(size*3,size*3,1);m.position.set(x*3,-30,z*3);S.add(m)}
glow('#5522aa',90,30,60);glow('#0a5577',70,-35,20);glow('#aa3366',40,-10,90);
const planet=new T.Mesh(new T.SphereGeometry(16,32,24),mat(0x8a4b32));planet.position.set(24,-26,5);S.add(planet);
// rintangan: black hole & neutron star (bisa disetel dalam game)
const CFG={pull:28,hole:2.5,star:2.5,...JSON.parse(localStorage.cfg2||'null')||{...JSON.parse(localStorage.cfg||'{}'),pull:28}};
const hole=new T.Group();hole.add(new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:0})));
[[1.5,0xffaa44],[2,0xcc5522],[2.5,0x662266]].forEach(([r,c])=>{const m=new T.Mesh(new T.RingGeometry(r-.3,r,48,1,0,5),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;hole.add(m)});
const star=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:0xbfe8ff}));
star.add(new T.Mesh(new T.SphereGeometry(1.35,24,16),new T.MeshBasicMaterial({color:0x4499ff,transparent:true,opacity:.3,depthWrite:false})));
const HDPS=60;let had={c:0,n:0,left:0,dur:0,m:null},note=null;
hole.visible=star.visible=false;hadronStop();S.add(hole,star);
let muncul=(o,x,y,z)=>{o.position.set(x,y,z);o.visible=true}; // survival.js menambah peringatan sebelum muncul
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), aim=new T.Vector3(0,0,1);

// senjata: damage, tembakan/detik, detik sampai overheat
const W=[{n:'Machine Gun',d:1,r:12,o:12},{n:'Plasma',d:3,r:5,o:6},{n:'Laser',d:20,r:1,o:10},{n:'Gamma Wave',d:2,r:3,o:15},{n:'Hadron Canon',d:1,r:1,o:0},{n:'Arc Tempest',d:1,r:10,o:0},{n:'Absolute Zero',d:0,r:1,o:0}];
let gun=0,waves=[],beams=[];const COST=200;
const dmgOf=w=>w.d*(1+.05*w.ud), rateOf=w=>w.r*(1+.05*w.ur)*(w.hot?.5:1);
let netron=[];const MAXI=[5,5,3,3,2,5,3]; // instances maksimal per senjata
function resetGuns(){hadronStop();note=null;[...waves,...beams].forEach(o=>S.remove(o.m));waves=[];beams=[];gun=0;W.forEach(w=>Object.assign(w,{heat:0,lock:0,hot:false,cool:0,ud:0,ur:0,p:1,base:1,own:w===W[0]}))}
function upgrade(k){if(mode==='survival')return;const w=W[gun];const price=COST*(w[k]+1);if(st!=='play'||score<price||(k==='ur'&&gun===0))return;score-=price;w[k]++;snd(900,.25,'sine',.08)}
function hitBelt(d){belt.hp-=d;belt.hit=time;if(belt.hp<=0){score+=1000;rocks.forEach(r=>r.visible=false);for(let x=-108;x<=108;x+=12)boom(new T.Vector3(x,4,belt.z+curve(x)),8)}
  else rocks.forEach(r=>r.count=Math.ceil(r.instanceMatrix.count*(.35+.65*belt.hp/belt.max)))}
function hitFoe(e,d){e.hp-=d;e.hit=time;if(e.hp<=0&&E.includes(e))kill(e)}
function laser(from){const q=from.clone(),v=aim.clone(),pts=[q.clone()],kena=new Set();
  const at=(x,y)=>{ray.setFromCamera(new T.Vector2(x,y),C);return ray.ray.intersectPlane(plane,new T.Vector3())};
  const a=at(-1,-1),z=at(1,1),len=a&&z?Math.ceil(a.distanceTo(z)*2):500;
  for(let i=0;i<len;i++){if(hole.visible){const d=flat(q,hole.position),range=CFG.hole*6;if(d<CFG.hole)break;if(d<range)v.add(hole.position.clone().sub(q).setY(0).setLength(CFG.pull*(1-d/range)*.01)).normalize()}
    if(lens)pull(q,v,lens.m.position,.25,1),v.normalize();
    q.add(v);pts.push(q.clone());
    if(netron.some(s=>flat(q,s.position)<CFG.star))break;
    if(star.visible&&flat(q,star.position)<CFG.star){star.userData.hit=time;break}
    if(belt&&belt.hp>0&&q.z>belt.z+curve(q.x)-3&&Math.abs(q.x)<150){hitBelt(dmgOf(W[2]));break}
    for(const e of [...E])if(!kena.has(e)&&flat(q,e.m.position)<e.rad){kena.add(e);hitFoe(e,dmgOf(W[2]))}}
  const m=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xff44ff}));S.add(m);beams.push({m,life:.15})}
// titik laras [x samping, z depan] dalam meter, sesuai model player.glb
const M1=[[0,2.09]],M2=[[-1.43,.78],[1.43,.78]],M4=[[-2.5,.17],[2.5,.17]];
const MUZZLE=[M1,M2,[...M1,...M2],[...M2,...M4],[...M1,...M2,...M4]];
// Arc Tempest: petir otomatis di kipas depan. Tiap target dapat damage setara Gamma Wave (instances sama, maks 3)
// ditambah bonus 24/detik yang dibagi rata, jadi makin sedikit target makin sakit. Jangkauan +20% per instances
var kilat=null;const JANGKAU=51,KIPAS=.6,BONUS_ARC=24;
function petir(a,z,titik,tebal){let p=a;const n=7;for(let i=1;i<=n;i++){const q=a.clone().lerp(z,i/n);if(i<n){q.x+=(Math.random()-.5)*3;q.z+=(Math.random()-.5)*3}
    const d=q.clone().sub(p),s=new T.Vector3(d.z,0,-d.x).setLength(tebal);titik.push(p.clone().add(s),p.clone().sub(s),q.clone().add(s),p.clone().sub(s),q.clone().sub(s),q.clone().add(s));p=q}}
function zap(){const w=W[5],lv=Math.min(MAXI[5],w.p),dari=P.position.clone().addScaledVector(aim,2.2),titik=[];
  const jauh=JANGKAU*(1+.2*lv),jarak=e=>Math.max(0,flat(P.position,e.m.position)-e.rad);
  const kena=E.filter(e=>{const d=e.m.position.clone().sub(P.position).setY(0);return jarak(e)<jauh&&!terhalang(P.position,e.m.position)&&d.angleTo(aim)<KIPAS+Math.atan2(e.rad,d.length())}).sort((a,b)=>jarak(a)-jarak(b)).slice(0,2+2*lv);
  const dmg=(6*Math.min(3,lv)+BONUS_ARC/Math.max(1,kena.length))/rateOf({...w,ur:0,hot:false})*dmgOf(w);
  for(const e of kena){petir(dari,e.m.position.clone(),titik,.22);petir(dari,e.m.position.clone(),titik,.07);hitFoe(e,dmg*Math.max(.1,1-jarak(e)/jauh))}
  if(!kena.length&&belt&&belt.hp>0){const d=belt.z+curve(P.position.x)-P.position.z;const titikSabuk=P.position.clone().setZ(P.position.z+d);if(d>0&&d<jauh&&aim.z>.8&&!terhalang(P.position,titikSabuk,false)){petir(dari,titikSabuk,titik,.22);hitBelt(dmg*Math.max(.1,1-d/jauh))}}
  // cabang acak: hiasan saja, tidak memberi damage
  for(let i=0;i<5;i++){const a=(Math.random()-.5)*2*KIPAS,r=8+Math.random()*30;const ujung=dari.clone().addScaledVector(aim.clone().applyAxisAngle(new T.Vector3(0,1,0),a),r);if(!terhalang(dari,ujung))petir(dari,ujung,titik,.06)}
  if(!kilat){kilat=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0x88ddff,side:T.DoubleSide,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));kilat.frustumCulled=false;S.add(kilat)}
  kilat.geometry.dispose();kilat.geometry=new T.BufferGeometry().setFromPoints(titik);kilat.visible=true;clearTimeout(kilat.padam);kilat.padam=setTimeout(()=>kilat.visible=false,130);if(Math.random()<.4)snd(900+Math.random()*900,.05,'sawtooth',.03)}
// Absolute Zero: menyerap panas musuh. Cincin merah mengecil ke pesawat, musuh yang dilewati melambat 5 detik
var serap=null;
const embun=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},
  vertexShader:'varying vec3 v;void main(){vec4 w=modelMatrix*vec4(position*1.08,1.);v=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float t;varying vec3 v;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float c=n(v*1.3+t*.6)*.65+n(v*3.1-t)*.35;gl_FragColor=vec4(mix(vec3(.05,.2,.7),vec3(.65,.95,1.),smoothstep(.3,.75,c)),.75);}'});
function serapPanas(){const w=W[6],lv=Math.min(MAXI[6],w.p),total=2+1.25*(lv-1),dasar=.5+.125*(lv-1);
  const n=Math.max(1,E.filter(e=>flat(P.position,e.m.position)<170).length),m=new T.Mesh(new T.RingGeometry(.93,1,128),new T.MeshBasicMaterial({color:0xff2222,side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false}));
  m.rotation.x=-Math.PI/2;S.add(m);if(serap)S.remove(serap.m);serap={m,t:0,lambat:Math.min(1,Math.max(dasar,total/n)),kena:new Set()};w.heat=100;snd(1400,.9,'sine',.12)}
function beku(dt){embun.uniforms.t.value+=dt;if(!serap)return;serap.t+=dt;const r=400*Math.max(0,1-serap.t/.9);serap.m.position.copy(P.position);serap.m.scale.setScalar(Math.max(.01,r));
  for(const e of E)if(!serap.kena.has(e)&&flat(P.position,e.m.position)>=r&&flat(P.position,e.m.position)<170){serap.kena.add(e);e.slow=e.n==='boss'?Math.min(.5,serap.lambat):serap.lambat;e.slowT=5;
    if(!e.frost){const a=[];e.m.traverse(o=>{if(o.isMesh&&!o.userData.len&&o.material.opacity===1)a.push(o)});e.frost=a.map(o=>{const c=new T.Mesh(o.geometry,embun);o.add(c);return c})}}
  if(serap.t>=.9){S.remove(serap.m);serap=null}}
function fire(){const w=W[gun],lines=Math.min(MAXI[gun],w.p);w.cool=1/rateOf(w);if(gun===6)return serapPanas();if(gun===5)return zap();
  if(gun===3){for(let i=0;i<Math.min(3,w.p);i++){const m=new T.Mesh(new T.RingGeometry(.955,1,96),new T.MeshBasicMaterial({color:0x66ff99,side:T.DoubleSide,transparent:true}));m.rotation.x=-Math.PI/2;m.position.copy(P.position);S.add(m);m.visible=!i;waves.push({m,r:1-i*4.5,dmg:dmgOf(w)*2,max:51,speed:45,seen:new Set()})}snd(250,.2,'sine',.05);return}
  const side=new T.Vector3(aim.z,0,-aim.x);
  for(const [x,z] of gun===2?[M1,M4,[...M1,...M4]][lines-1]:MUZZLE[lines-1]){const from=P.position.clone().addScaledVector(aim,z).addScaledVector(side,x);
    if(gun===2){laser(from);continue}
    bullet(from,aim.clone().multiplyScalar(gun?36:50),false,dmgOf(w));
    if(gun===1){const b=B[B.length-1].m;b.material.color.set(0x44ddff);b.scale.setScalar(1.8)}}
  snd(gun===2?1500:gun?450:700,gun===2?.2:.06,'square',.015)}
// panas: tiap tembakan menambah, turun konstan; 100 = terkunci 2 detik, lalu tembak 50% sampai turun ke 80
const COOLING=8,HEAT=[10/12,3,14,4,0,1.4,0];
// hadron: tahan untuk charge 1-10, lepas untuk menembak; damage per detik kuadratik, 100% di 10
// bola energi di depan moncong: 4 tahap saat charge, mengecil saat menembak (selalu lebih besar dari lebar laser penuh 3.6)
var orbGeo=new T.SphereGeometry(.5,16,10),orbs=[0,1].map(()=>{const m=new T.Mesh(orbGeo,new T.MeshBasicMaterial({color:0x8a2be2,transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false}));m.visible=false;S.add(m);return m});
const moncong=lv=>(lv===2?M2:M1).map(([x,z])=>[P.position.clone().addScaledVector(new T.Vector3(aim.z,0,-aim.x),x).addScaledVector(aim,z),x]);
const ukuran=c=>c>=10?7:c>=6?5.8:c>=3?5:4.2;
function hadronOrbs(){const aktif=had.left>0,on=aktif||gun===4&&had.c>0,lv=aktif?had.lv:Math.min(2,W[4].p),pos=on?moncong(lv):[];
  const d=aktif?4.2+(ukuran(had.n)-4.2)*had.left/had.dur:ukuran(had.c);
  orbs.forEach((m,i)=>{m.visible=!!pos[i];if(pos[i]){m.position.copy(pos[i][0]).addScaledVector(aim,d*.35);m.scale.setScalar(d*(1+.04*Math.sin(time*20)))}})}
function hadronStop(){if(had.m)S.remove(had.m);if(typeof orbs!=='undefined')orbs.forEach(m=>m.visible=false);had={c:0,n:0,left:0,dur:0,m:null}}
function hadron(dt,trig){const w=W[4];
  if(had.left<=0){if(gun!==4){had.c=0;return}if(trig){had.c=Math.min(10,had.c+dt*rateOf(w));return}
    const n=Math.floor(had.c);had.c=0;if(n<1)return;had.n=n;had.lv=Math.min(2,w.p);had.left=had.dur=n>=6?3:1;
    had.m=new T.Group();for(let b=0;b<had.lv;b++)for(const [c,op] of [[0x8a2be2,.75],[0xeeccff,.8]])had.m.add(new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false})));
    had.m.children.forEach(m=>m.frustumCulled=false);S.add(had.m);snd(70,had.dur,'sawtooth',.1)}
  had.left-=dt;if(had.left<=0)return hadronStop();
  const width=.6+had.n*.3,dmg=HDPS*(had.n/10)**2*dmgOf(w)*dt;
  moncong(had.lv).forEach(([asal],b)=>{const v=aim.clone().setY(0).normalize(),q=asal.clone(),pts=[q.clone()],kena=new Set();
  // dibelokkan black hole, berhenti di intinya atau di neutron star (sama seperti laser)
  for(let i=0;i<300;i++){if(hole.visible){const d=flat(q,hole.position),range=CFG.hole*6;if(d<CFG.hole)break;if(d<range)v.add(hole.position.clone().sub(q).setY(0).setLength(CFG.pull*(1-d/range)*.01)).normalize()}
    if(lens){pull(q,v,lens.m.position,.25,1);v.normalize()}
    q.add(v);pts.push(q.clone());
    if(netron.some(s=>flat(q,s.position)<CFG.star))break;
    if(star.visible&&flat(q,star.position)<CFG.star){star.userData.hit=time;break}
    if(belt&&belt.hp>0&&q.z>belt.z+curve(q.x)-3&&Math.abs(q.x)<150){hitBelt(dmg);break}
    for(const e of E)if(flat(q,e.m.position)<width/2+1.2)kena.add(e)}
  had.m.children.slice(b*2,b*2+2).forEach((m,k)=>{const half=width*(k?.18:.5),a=[];
    const sisi=(n,s)=>{const d=pts[Math.min(n+1,pts.length-1)].clone().sub(pts[Math.max(n-1,0)]).setY(0).normalize();return pts[n].clone().add(new T.Vector3(d.z*s,k*.1,-d.x*s))};
    for(let n=0;n<pts.length-1;n++){const l=sisi(n,half),r=sisi(n,-half),l2=sisi(n+1,half),r2=sisi(n+1,-half);a.push(l,r,l2,r,r2,l2)}
    m.geometry.dispose();m.geometry=new T.BufferGeometry().setFromPoints(a)});
  for(const e of kena)hitFoe(e,dmg)})}
function guns(dt){const trig=mouse.down||keys.KeyJ;
  W.forEach(w=>{w.cool-=dt;if(w.lock>0){w.lock-=dt;return}w.heat=Math.max(0,w.heat-COOLING*dt);if(w.hot&&w.heat<=80)w.hot=false});
  hadron(dt,trig);hadronOrbs();const w=W[gun];
  beku(dt);
  if(gun!==4&&trig&&w.cool<=0&&!(w.lock>0)&&(gun!==6||w.heat<=0)){fire();if(!w.hot){w.heat+=HEAT[gun];if(w.heat>=100){w.heat=100;w.hot=true;w.lock=2;snd(120,.5,'sawtooth',.1)}}}
  for(const v of [...waves]){v.r+=v.speed*dt;v.m.visible=v.r>0;v.m.scale.setScalar(Math.max(.01,v.r));v.m.material.opacity=1-v.r/(v.max+1);potong(v);
    const at=d=>v.dmg*Math.max(.1,1-d/v.max);
    for(const e of [...E]){const d=flat(v.m.position,e.m.position);if(!v.seen.has(e)&&d<v.r&&!terhalang(v.m.position,e.m.position,true,v.burst)){v.seen.add(e);hitFoe(e,at(d))}}
    if(star.visible&&flat(v.m.position,star.position)<v.r&&!terhalang(v.m.position,star.position,true,v.burst))star.userData.hit=v.seen.has(star)?star.userData.hit:(v.seen.add(star),time);
    if(belt&&belt.hp>0&&!v.seen.has(belt)&&v.m.position.z+v.r>belt.z+curve(v.m.position.x)-3&&!terhalang(v.m.position,new T.Vector3(v.m.position.x,4,belt.z+curve(v.m.position.x)),false,v.burst)){v.seen.add(belt);hitBelt(at(Math.max(0,belt.z-v.m.position.z)))}
    if(v.r>v.max){S.remove(v.m);waves.splice(waves.indexOf(v),1)}}
  for(const b of [...beams]){b.life-=dt;if(b.life<0){S.remove(b.m);beams.splice(beams.indexOf(b),1)}}}

// kurva spawn: intensitas tiap 10 detik (0-90). Jumlah tetap, waktunya acak mengikuti kurva
const WAVE={debris:{n:110,c:[8,10,9,7,5,3,2,2,1,1]},fighter:{n:80,c:[0,0,0,2,4,7,4,8,5,9]}};
let queue=[],lens=null;const ITEM={lens:500,grb:800};
// level 2: fighter1 di awal, fighter2 diperkenalkan di tengah, gabungan di akhir; debris sedikit sepanjang level
function jadwal2(){const isi=(k,n,a,b)=>{for(let i=0;i<n;i++)queue.push({k,t:a+(i+Math.random()*.6)*(b-a)/n})};
  isi('debris',30,0,105);isi('fighter',20,3,40);queue.push({k:'fighter2',t:45});isi('fighter2',5,54,70);isi('fighter',18,75,105);isi('fighter2',8,78,105)}
function schedule(){queue=[];if(mode==='campaign'&&level===2){jadwal2();queue.sort((a,b)=>a.t-b.t);return}for(const k in WAVE){const {n,c}=WAVE[k],area=c.slice(1).map((v,i)=>(v+c[i])/2),sum=area.reduce((a,b)=>a+b,0);
  for(let j=0;j<n;j++){let u=(j+Math.random())/n*sum,i=0;while(i<area.length-1&&u>area[i])u-=area[i++];
    const a=c[i],b=c[i+1],f=area[i]?u/area[i]:0,x=a===b?f:(Math.sqrt(a*a+(b*b-a*a)*f)-a)/(b-a);queue.push({k,t:(i+x)*10})}}
  queue.sort((a,b)=>a.t-b.t)}
function ring(p,c){const m=new T.Mesh(new T.RingGeometry(.92,1,48),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true}));m.rotation.x=-Math.PI/2;m.position.copy(p);S.add(m);return m}
// survival memakai stok dari market; campaign level 1 masih beli langsung
function item(k){const stock=mode==='survival';if(st!=='play')return;if(stock?!bag[k]:score<ITEM[k]){note={t:stock?'Stok habis, beli di market':`POINT kurang (butuh ${ITEM[k]})`,until:time+2};return}const pay=()=>stock?bag[k]--:score-=ITEM[k];
  if(k==='grb'){pay();waves.push({m:ring(P.position,0xffffff),burst:true,r:1,dmg:60,max:45,speed:40,seen:new Set()});snd(80,1,'sawtooth',.15);return}
  ray.setFromCamera(mouse.v,C);const h=ray.ray.intersectPlane(plane,new T.Vector3());if(!h||lens)return;pay();
  const m=new T.Mesh(new T.SphereGeometry(1.2,20,12),new T.MeshBasicMaterial({color:0}));m.add(ring(new T.Vector3(),0xaa66ff));m.children[0].scale.setScalar(1.8);S.add(m);m.position.copy(h);lens={m,life:6};snd(60,.8,'sine',.15)}
function pull(q,v,c,k,dt){const d=flat(q,c);if(d<12&&d>.01){v.x+=(c.x-q.x)*k*(1-d/12)*dt/d;v.z+=(c.z-q.z)*k*(1-d/12)*dt/d}}
const ov=document.createElement('canvas');ov.style.cssText='position:fixed;inset:0;pointer-events:none';document.body.append(ov);
function bar(pos,f,w){const v=pos.clone().project(C),x=(v.x+1)/2*ov.width,y=(1-v.y)/2*ov.height-34,k=ov.getContext('2d');
  k.fillStyle='#000a';k.fillRect(x-w/2,y,w,7);k.fillStyle=f>.5?'#3d6':f>.25?'#fc3':'#f43';k.fillRect(x-w/2+1,y+1,(w-2)*Math.max(0,f),5)}
function bars(){if(ov.width!==innerWidth||ov.height!==innerHeight){ov.width=innerWidth;ov.height=innerHeight}ov.getContext('2d').clearRect(0,0,ov.width,ov.height);
  const seen=t=>t!==undefined&&time-t<3;
  if(P&&P.visible!==undefined&&(st==='play'||st==='pause')){const v=P.position.clone().project(C),x=(v.x+1)/2*ov.width-18,y=(1-v.y)/2*ov.height-30,k=ov.getContext('2d'),h=W[gun].heat;
    [[hp/100,hp>50?'#3d6':hp>25?'#fc3':'#f43'],gun===4?[(had.left>0?had.n*had.left/had.dur:had.c)/10,'#8a2be2']:[h/100,h<50?'#3d6':h<=80?'#f90':'#f33']].forEach(([f,c],i)=>{k.fillStyle='#000a';k.fillRect(x,y+i*6,36,5);k.fillStyle=c;k.fillRect(x+1,y+i*6+1,34*Math.max(0,f),3)})}
  for(const e of E)if(seen(e.hit))bar(e.m.position,e.hp/e.max,46);
  if(star.visible&&seen(star.userData.hit))bar(star.position,1,90);
  if(belt&&belt.hp>0&&seen(belt.hit))bar(new T.Vector3(0,6,belt.z),belt.hp/belt.max,320)}

// api: 6 nozzle selalu menyala, 2 booster saat Shift (posisi dari player.glb)
const exhaust=new T.Group();S.add(exhaust);
function flame(x,z,r,len,color,booster){const g=new T.ConeGeometry(r,1,10,1,true);g.translate(0,.5,0);g.rotateX(-Math.PI/2);
  const add=(c,k,o)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(x,-.1,z);m.userData={len:len*k,booster};m.scale.set(k,k,len*k);exhaust.add(m)};
  add(color,1,.8);add(0xffffff,.5,.9)}
for(const x of [.2,.59,.98])for(const s of [-1,1])flame(x*s,-2.11,.17,1.3,0x33aaff);
for(const s of [-1,1])flame(1.6*s,-1.16,.3,3.2,0xff7722,true);
// Nano Machine Armor aktif: cahaya tipis mengikuti kontur pesawat (salinan bentuk pesawat, sedikit lebih besar, hanya sisi belakang)
let nano=null;
const nanoMat=[[1.09,.75],[1.2,.3]].map(([k,op])=>[k,new T.MeshBasicMaterial({color:0x44ccff,transparent:true,opacity:op,side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false})]);
function baju(){const on=!!bag.nma&&!!P&&P.visible&&(st==='play'||st==='pause'||st==='cine');
  if(on&&nano?.userData.asal!==P){if(nano)S.remove(nano);nano=new T.Group();nano.userData.asal=P;
    for(const [k,m] of nanoMat){const o=P.clone();o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.multiplyScalar(k);o.traverse(c=>{if(c.isMesh){c.material=m;c.castShadow=false}});nano.add(o)}S.add(nano)}
  if(!nano)return;nano.visible=on;if(!on)return;
  nano.position.copy(P.position);nano.quaternion.copy(P.quaternion);nano.scale.copy(P.scale);nanoMat.forEach(([,m],i)=>m.opacity=(i?.3:.75)*(.85+.15*Math.sin(time*6)))}
// gambar item untuk toko, difoto sekali dari .glb
const FOTO={nma:'misc/nanomachine_armor'},foto={};
function gambarItem(k){const src=custom[FOTO[k]];if(!src)return null;if(foto[k])return foto[k];
  const r=new T.WebGLRenderer({antialias:true,alpha:true}),s=new T.Scene(),o=src.clone(),b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),d=b.getSize(new T.Vector3()).length();
  r.setSize(160,160);s.add(new T.HemisphereLight(0xffffff,0x8899cc,1.5),o);const cam=new T.PerspectiveCamera(30,1,d*.1,d*10);cam.position.set(c.x,c.y+d*1.1,c.z+d*.66);cam.lookAt(c);
  r.render(s,cam);foto[k]=r.domElement.toDataURL();r.dispose();r.forceContextLoss();return foto[k]}
function flames(){exhaust.visible=!!P&&P.visible&&st!=='menu';if(!exhaust.visible)return;exhaust.position.copy(P.position);exhaust.quaternion.copy(P.quaternion);
  const boost=keys.ShiftLeft||keys.ShiftRight,move=keys.KeyW||keys.ArrowUp?1.4:keys.KeyS||keys.ArrowDown?.6:1;
  for(const m of exhaust.children){m.visible=!m.userData.booster||!!boost;m.scale.z=m.userData.len*move*thrust*(.85+Math.random()*.3)}}

const vel=new T.Vector3();let yaw=0,roll=0;

// landasan: pintu memakai animasi 'door_open' dan titik 'dock' dari .glb bila ada
let cine=null,thrust=1,level=1,mode='campaign',nextShop=0,bag={lens:0,grb:0,nma:0,armor:0};
const ease=(t,a,b)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)};
// api jet di bawah station: di Empty 'jet...' bila ada, kalau tidak di empat sudut
function jets(o){o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),at=[];
  o.traverse(c=>{if(c.name.startsWith('jet'))at.push(c.getWorldPosition(new T.Vector3()))});
  if(!at.length)for(const x of [b.min.x,b.max.x])for(const z of [b.min.z,b.max.z])at.push(new T.Vector3(x*.95,b.min.y,z*.85));
  const g=new T.ConeGeometry(1,1,16,1,true);g.rotateX(Math.PI);g.translate(0,-.5,0);
  o.userData.jets=[];
  for(const p of at)for(const [c,r,len,op] of [[0x33aaff,1.6,10,.75],[0xffffff,.8,6,.9]]){const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false}));
    m.position.copy(p);m.scale.set(r,len,r);m.userData.len=len;m.rotation.z=Math.sign(p.x)*.45;o.add(m);o.userData.jets.push(m)}}
function makeStation(n){const o=build(n),all=custom[n]&&custom[n].animations||[],named=T.AnimationClip.findByName(all,'door_open'),clips=named?[named]:all;
  if(clips.length){const m=new T.AnimationMixer(o);clips.forEach(c=>m.clipAction(c).play());const len=Math.max(...clips.map(c=>c.duration));o.userData.door=k=>m.setTime(k*len*.999)}
  else{const l=o.getObjectByName('doorL'),r=o.getObjectByName('doorR');o.userData.door=k=>{if(l&&r){l.position.x=2.25+4.5*k;r.position.x=-l.position.x}}}
  jets(o);return o}
function dockPos(o){o.updateMatrixWorld(true);const d=o.getObjectByName('dock');return d?d.getWorldPosition(new T.Vector3()):o.position.clone().setY(-2.2)}
function startCine(out,station){cine={out,station,t:0,dock:dockPos(station),from:P.position.clone(),yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),roll};st='cine';mouse.down=false;vel.set(0,0,0)}
// berangkat: buka, naik, tutup. Masuk: buka sambil mendekat, turun, tutup.
function playCine(dt){const c=cine,t=c.t+=dt,d=c.dock,above=d.clone().setY(4);let end_;
  if(c.out){c.station.userData.door(ease(t,0,1.5)-ease(t,3.8,5));P.position.lerpVectors(d,above,ease(t,1.5,3.5));thrust=.2+.8*ease(t,2,4);end_=5}
  else{c.station.userData.door(ease(t,0,1.5)-ease(t,4.8,6.2));const a=ease(t,0,2.5),down=ease(t,2.7,4.6);
    P.position.lerpVectors(c.from,above,a);if(down>0)P.position.lerpVectors(above,d,down);yaw=c.yaw*(1-a);roll=c.roll*(1-a);thrust=1-.85*ease(t,1,4);end_=6.5}
  P.rotation.order='YXZ';P.rotation.set(0,yaw,roll);P.visible=true;
  if(t>=end_){cine=null;thrust=1;if(c.out){P.position.copy(above);st='play'}else end(`LEVEL ${level} SELESAI!`)}}

let audio;function snd(f,d,type='square',v=.04){audio=audio||new AudioContext();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(30,t+d);g.gain.setValueAtTime(v*data.vol+1e-4,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(audio.destination);o.start();o.stop(t+d)}

let P,E=[],B=[],FX=[],U=[],st='menu',score,lives,hp,power,rockets,time,cool,spawnT,inv,belt,goal,home,best=+localStorage.best||0;
const keys={},mouse={down:false,v:new T.Vector2()},ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-4);
onkeydown=e=>{keys[e.code]=true;
  const t={F1:['pull',-2],F2:['pull',2],F3:['hole',-.5],F4:['hole',.5],F5:['star',-.5],F6:['star',.5]}[e.code];
  if(t){CFG[t[0]]=Math.max(t[0]==='pull'?0:1,CFG[t[0]]+t[1]);localStorage.cfg2=JSON.stringify(CFG)}
  if(st==='cine'){if(e.code==='Enter')cine.t=99}else if(e.code==='Enter'&&st!=='play')start();
  else if(e.code==='KeyP'&&(st==='play'||st==='pause')){st=st==='play'?'pause':'play';show(st==='pause'?'JEDA\nTekan P':'')}
  if(e.code==='Space')missile();
  if(/^Digit[1-7]$/.test(e.code)&&(mode!=='survival'||W[+e.code[5]-1].own))gun=+e.code[5]-1;
  if(e.code==='KeyE')item('lens');if(e.code==='KeyQ')item('grb');
  if(e.code==='KeyZ')upgrade('ud');if(e.code==='KeyX')upgrade('ur')};
onkeyup=e=>keys[e.code]=false;
onmousemove=e=>{mouse.v.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)};
onmousedown=e=>{if(st==='cine'){cine.t=99;return}if(st!=='play'){if(st!=='pause')start();return}if(e.button===2)missile();else mouse.down=true};
onmouseup=()=>mouse.down=false;oncontextmenu=e=>e.preventDefault();
const show=t=>{msg.textContent=t;msg.style.display=t?'grid':'none'};
show('ANNIHILATOR\nKlik atau Enter untuk mulai\nGerak: WASD / panah · Booster: Shift · Bidik: mouse\nTembak: klik kiri / J · Rudal: klik kanan / Spasi\n1-4: ganti senjata · Z: upgrade damage · X: upgrade kecepatan\nE: pocket black hole (500) · Q: gamma ray burst (800)\nF1-F6: setel black hole & neutron star\nP: jeda · F11: layar penuh');
function start(){[...E,...B,...FX,...U,...EM].forEach(o=>S.remove(o.m));EM=[];if(goal)S.remove(goal);if(home)S.remove(home);goal=null;makeBelt();belt=null;home=makeStation('station_start');home.position.set(0,0,-4);home.rotation.y=Math.PI;S.add(home);planet.position.z=5;hole.visible=star.visible=false;aim.set(0,0,1);vel.set(0,0,0);yaw=roll=0;E=[];B=[];FX=[];U=[];if(P)S.remove(P);P=build('player');P.position.set(0,4,-4);S.add(P);
  resetGuns();schedule();if(lens)S.remove(lens.m);lens=null;star.userData={};thrust=1;score=0;lives=3;hp=100;power=1;rockets=10;time=0;cool=0;spawnT=1;inv=2;startCine(true,home);P.position.copy(cine.dock);show('')}
function end(t){st='over';if(score>best)localStorage.best=best=score;show(`${t}\nSkor ${score} · Terbaik ${best}\nKlik atau Enter untuk ulang`)}

function bullet(pos,vel,foe,dmg=1,home=false){const m=new T.Mesh(new T.SphereGeometry(home?.4:.22,6,4),new T.MeshBasicMaterial({color:foe?0xff5533:home?0xffffff:0xffee55}));m.position.copy(pos);const rk=home&&!foe&&custom['weaponry/missile1'];const o=rk?berapi(rk):m;if(rk){o.scale.setScalar(2.5);o.position.copy(pos);hadap(o,vel)}S.add(o);B.push({m:o,vel,foe,dmg,home,life:foe?60:3,rk})}
// api di ekor missile (hidung model ke +Y)
const apiGeo=new T.ConeGeometry(1,1,10,1,true);apiGeo.rotateX(Math.PI);apiGeo.translate(0,-.5,0);
const apiMat=[0xff6a00,0xffee99].map(c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));
function berapi(src){const bawah=new T.Box3().setFromObject(src).min.y,o=new T.Group();o.add(src.clone());
  [[.34,1.8],[.18,1.1]].map(([r,len],i)=>{const m=new T.Mesh(apiGeo,apiMat[i]);m.position.y=bawah+.05;m.scale.set(r,len,r);m.userData.len=len;o.add(m)});return o}
const kobar=o=>o.children.filter(m=>m.userData.len).forEach(m=>m.scale.y=m.userData.len*(.75+Math.random()*.5));
const ATAS=new T.Vector3(0,1,0),hadap=(o,v)=>o.quaternion.setFromUnitVectors(ATAS,v.clone().normalize());
// item drop: ikon menghadap kamera, animasi dari .glb diputar terus
const MIRING=35*Math.PI/180;
function ikon(k){const src=custom['misc/'+{hp:'hp_drop',power:'power_drop',rocket:'missile1_drop'}[k]]||(k==='rocket'&&custom['weaponry/missile1']);if(!src)return null;
  const o=src.clone(),m=new T.Group(),clips=src.animations||[];m.add(o);o.scale.multiplyScalar(k==='rocket'&&!custom['misc/missile1_drop']?3.5:4.8);
  // muka ikon (+X) ke kamera, atas ikon (+Y) ke atas layar, lalu dimiringkan acak maksimal 35 derajat: tidak pernah terbalik
  if(!(k==='rocket'&&!custom['misc/missile1_drop'])){const muka=new T.Vector3(0,.77,-.64),atas=new T.Vector3(0,.64,.77).applyAxisAngle(muka,(Math.random()-.5)*2*MIRING);
    m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(muka,atas,muka.clone().cross(atas)))}
  let mix=null;if(clips.length){mix=new T.AnimationMixer(o);clips.forEach(c=>mix.clipAction(c).play())}S.add(m);return{m,mix}}
// missile1 (fighter2): mengejar, lebih lambat dari missile boss, meledak sendiri setelah 5 detik atau saat kena
let EM=[];
function missileMusuh(pos,arah){const src=custom['weaponry/missile1'],m=src?berapi(src):new T.Mesh(new T.ConeGeometry(.5,2,8),new T.MeshBasicMaterial({color:0xff5522}));if(src)m.scale.setScalar(2);
  m.position.copy(pos);const h=Math.atan2(arah.x,arah.z);hadap(m,arah);S.add(m);EM.push({m,h,t:0});snd(300,.4,'sawtooth',.08)}
function missileMusuhGerak(dt){for(const x of [...EM]){x.t+=dt;const q=x.m.position,ke=P.position.clone().sub(q),beda=Math.atan2(ke.x,ke.z)-x.h;
    x.h+=Math.max(-1.6*dt,Math.min(1.6*dt,Math.atan2(Math.sin(beda),Math.cos(beda))));const v=new T.Vector3(Math.sin(x.h),0,Math.cos(x.h));q.addScaledVector(v,44*dt);hadap(x.m,v);kobar(x.m);
    const kena=flat(q,P.position)<2,sapu=waves.some(w=>w.r>flat(w.m.position,q)&&!terhalang(w.m.position,q,true,w.burst));
    if(kena||sapu||x.t>5||hole.visible&&flat(q,hole.position)<CFG.hole){if(kena)hurt(15);boom(q,8);S.remove(x.m);EM.splice(EM.indexOf(x),1)}}}
// Gamma Wave & Arc Tempest tidak menembus black hole asli, neutron star, dan sabuk asteroid. GRB hanya tertahan black hole.
// (pocket black hole tidak menghalangi)
function terhalang(a,b,pakaiSabuk=true,grb=false){const dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz;
  for(const [o,k] of grb?[[hole,2.5]]:[[hole,2.5],[star,2],...netron.map(s=>[s,2])]){if(!o.visible||o.position===b||!L)continue;
    const t=((o.position.x-a.x)*dx+(o.position.z-a.z)*dz)/L;
    if(t>0&&t<1&&Math.hypot(a.x+dx*t-o.position.x,a.z+dz*t-o.position.z)<o.scale.x*k)return true}
  if(pakaiSabuk&&!grb&&belt&&belt.hp>0&&Math.abs(b.x)<150){const sisi=q=>q.z>belt.z+curve(q.x);return sisi(a)!==sisi(b)}
  return false}
// bagian cincin yang terhalang tidak digambar
function potong(v){const geo=v.m.geometry,asli=geo.userData.asli||(geo.userData.asli=Array.from(geo.index.array)),n=geo.parameters.thetaSegments,o=v.m.position,idx=geo.index.array;let isi=0;
  for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2,q=new T.Vector3(o.x+Math.cos(a)*v.r,o.y,o.z-Math.sin(a)*v.r);if(!terhalang(o,q,true,v.burst))for(let k=0;k<6;k++)idx[isi++]=asli[i*6+k]}
  geo.index.needsUpdate=true;geo.setDrawRange(0,isi)}
function missile(){if(st!=='play'||rockets<1)return;rockets--;bullet(P.position,aim.clone().multiplyScalar(30),false,8,true);snd(300,.4,'sawtooth')}
function boom(p,n=14){for(let i=0;i<n;i++){const m=box(S,.4,.4,.4,i%2?0xff8822:0xffdd44);m.position.copy(p);FX.push({m,life:.6,vel:new T.Vector3().randomDirection().multiplyScalar(12)})}snd(160,.35,'sawtooth',.08)}
// api musuh: satu di belakang-tengah, geometri & material dipakai bersama supaya ringan
const jetGeo=new T.ConeGeometry(1,1,8,1,true);jetGeo.translate(0,.5,0);jetGeo.rotateX(-Math.PI/2);
const jetMat=new T.MeshBasicMaterial({color:0xff5522,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false});
function addJet(m){const b=new T.Box3().setFromObject(m),j=new T.Mesh(jetGeo,jetMat);j.position.set(0,(b.min.y+b.max.y)/2,b.min.z);
  const r=(b.max.x-b.min.x)*.065;j.userData.len=(b.max.z-b.min.z)*.38;j.scale.set(r,r,j.userData.len);m.add(j);return j}
function spawn(n){const m=build(n),fly=n!=='debris',jet=fly?addJet(m):null,d=!fly,r=Math.random(),pirate=!d&&r<.6,side=Math.random()<.5?-1:1;
  if(d)m.position.set((Math.random()-.5)*220,4,170);else if(!pirate)m.position.set((Math.random()-.5)*200,4,170);
  else if(r<.3)m.position.set((Math.random()-.5)*200,4,-80);else m.position.set(150*side,4,Math.random()*120-30);
  if(d){m.rotation.set(Math.random(),Math.random()*6,Math.random());m.scale.multiplyScalar(2)}S.add(m);
  if(n==='fighter2'&&!E.some(e=>e.n===n)&&mode==='campaign'&&time<50)note={t:'MUSUH BARU: Fighter 2, menembakkan missile pengejar',until:time+5};
  const hp=d?2:n==='fighter2'?8:3;E.push({jet,m,n,rad:d?3.6:n==='fighter2'?3.4:2.8,pirate,side,hp,max:hp,cool:1+Math.random(),t:0,tembak:0})}
function hurt(d,fatal){if(inv>0)return;if(bag.nma&&!fatal){bag.nma=0;inv=3;snd(600,.5,'sine',.1);return}hp-=d*(1-.1*bag.armor);snd(90,.2,'square',.1);if(hp<=0){boom(P.position,30);lives--;hp=100;W.forEach(w=>w.p=Math.max(w.base,w.p-1));inv=2.5;if(!lives)end('GAME OVER')}}
function kill(e){boom(e.m.position,e.n==='boss'?80:14);S.remove(e.m);E.splice(E.indexOf(e),1);score+=e.n==='debris'?20:e.n==='fighter2'?200:100;
  if(Math.random()<.2){const k=['hp','power','rocket'][Math.random()*3|0],d=ikon(k),m=d?d.m:box(S,1,1,1,{hp:0x33dd55,power:0xffcc00,rocket:0x33aaff}[k]);m.position.set(e.m.position.x,4,e.m.position.z);U.push({m,k,mix:d&&d.mix})}}

function update(dt){time+=dt;inv-=dt;cool-=dt;spawnT-=dt;
  const p=P.position;
  // gerak halus: kecepatan mengejar target
  const want=new T.Vector3((keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0),0,(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)).multiplyScalar(36);
  vel.lerp(want,1-Math.exp(-7*dt));p.addScaledVector(vel,dt);
  p.x=T.MathUtils.clamp(p.x,-105,105);p.z=T.MathUtils.clamp(p.z,-45,110);
  ray.setFromCamera(mouse.v,C);const h=ray.ray.intersectPlane(plane,new T.Vector3());
  let turn=0;if(h&&flat(h,p)>.5){const d=Math.atan2(h.x-p.x,h.z-p.z)-yaw;turn=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-(had.left>0?8.4:14)*dt));if(had.left>0)turn=Math.max(-3*dt,Math.min(3*dt,turn));yaw+=turn}
  aim.set(Math.sin(yaw),0,Math.cos(yaw));
  // miring mengikuti gerak menyamping dan belokan
  const lat=vel.x*aim.z-vel.z*aim.x;roll+=(T.MathUtils.clamp(-lat*.025-turn/Math.max(dt,.001)*.07,-.65,.65)-roll)*(1-Math.exp(-8*dt));
  P.rotation.order='YXZ';P.rotation.set(0,yaw,roll);P.visible=inv<0||Math.floor(inv*12)%2===0;
  // booster: dorong ke arah moncong, berhenti di dekat kursor
  if(h&&(keys.ShiftLeft||keys.ShiftRight)){p.addScaledVector(aim,Math.min(30*dt,Math.max(0,flat(h,p)-2)));p.x=T.MathUtils.clamp(p.x,-105,105);p.z=T.MathUtils.clamp(p.z,-45,110);if(belt&&belt.hp>0)p.z=Math.min(p.z,belt.z+curve(p.x)-4)}P.visible=inv<0||Math.floor(inv*12)%2===0;
  guns(dt);
  // 0-30 dt: debris, 30+: musuh, 70: sabuk asteroid
  if(mode==='campaign'&&level===1&&!belt&&time>70){belt={z:175,hp:300,max:300};rocks.forEach(r=>{r.visible=true;r.count=r.instanceMatrix.count})}
  while(queue.length&&queue[0].t<=time)spawn(queue.shift().k);
  let speed=8;
  if(belt&&belt.hp>0){speed=1.5;belt.z-=(mode==='survival'?4:belt.z>90?30:.8)*dt;const front=belt.z+curve(p.x)-4;p.z=Math.min(p.z,front);
    if(front<-40){hurt(100);inv=Math.max(inv,2.5);belt.z=90}}
  if(belt&&belt.hp<=0&&!goal){belt.done=(belt.done||0)+dt;if(belt.done>12&&!queue.length&&time>92){goal=makeStation('station_end');goal.position.set(0,0,170);goal.rotation.y=Math.PI;S.add(goal)}}
  if(mode==='campaign'&&level===2&&!goal&&time>105&&!queue.length&&!E.length){goal=makeStation('station_end');goal.position.set(0,0,170);goal.rotation.y=Math.PI;S.add(goal)}
  rocks.forEach(r=>{if(belt)r.position.z=belt.z});
  const fight=belt&&belt.hp>0;
  // neutron star: lewat di 35 dt, lalu berpatroli saat sabuk
  if(fight){if(!star.visible){if(!star.userData.dead)muncul(star,Math.sin(time*.6)*11,4,7)}else{star.position.x=Math.sin(time*.6)*11;star.position.z=7}}
  else if(time>35&&time<40&&!star.visible)muncul(star,-6,4,45)
  else if(star.visible){star.position.z-=speed*dt;if(star.position.z<-22)star.visible=false}
  if(fight&&!hole.visible)muncul(hole,p.x>0?-10:10,3,42)
  if(hole.visible){hole.rotation.y+=2*dt;hole.position.z=fight?Math.max(12,hole.position.z-8*dt):hole.position.z-speed*dt;if(hole.position.z<-24)hole.visible=false}
  if(fight&&!belt.newStar){belt.newStar=true;star.userData={}}
  if(star.userData.dead)star.visible=false;
  if(lens){const q=lens.m.position;lens.life-=dt;lens.m.rotation.y+=4*dt;
    for(const e of E.filter(e=>e.n!=='boss')){const m=e.m.position,d=flat(q,m);if(d<3.5){kill(e);continue}
      if(d<45){const f=(14+50*(1-d/45)**2)*dt/d,x=q.x-m.x,z=q.z-m.z;m.x+=(x-z*.7)*f;m.z+=(z+x*.7)*f;e.m.rotation.z+=8*dt*(1-d/45)}}
    lens.m.children[0].scale.setScalar(1.8+(time*2%1)*-.6+2.5*(1-time*1.3%1));
    if(star.visible&&flat(q,star.position)<CFG.star+1.2){star.userData.dead=true;star.visible=false;score+=2000;boom(star.position,60)}
    if(lens.life<0){S.remove(lens.m);lens=null}}
  hole.scale.setScalar(CFG.hole);star.scale.setScalar(CFG.star);
  const range=CFG.hole*6;
  if(hole.visible){const d=flat(p,hole.position);if(d<range&&d>.01){const f=CFG.pull*(1-d/range)*dt/d;p.x+=(hole.position.x-p.x)*f;p.z+=(hole.position.z-p.z)*f}
    if(d<CFG.hole){inv=0;hp=0;hurt(0,true);p.set(0,4,-8)}}
  if(star.visible){const d=flat(p,star.position),min=CFG.star+1;if(d<min){hurt(15);p.x=star.position.x+(p.x-star.position.x)*min/(d||1);p.z=star.position.z+(p.z-star.position.z)*min/(d||1)}}
  if(goal){goal.position.z=Math.max(8,goal.position.z-8*dt);if(goal.position.z<=8&&flat(p,dockPos(goal))<9){[...E,...B,...U,...EM].forEach(o=>S.remove(o.m));E=[];B=[];U=[];EM=[];hole.visible=star.visible=false;if(lens){S.remove(lens.m);lens=null}startCine(false,goal)}}
  home.position.z-=speed*dt;planet.position.z-=speed*.08*dt;hole.position.z-=speed*.12*dt;hole.rotation.y+=dt;
  for(const [l,v] of layers){l.position.z-=v*speed/8*dt;if(l.position.z<-200)l.position.z=0}
  for(const e of [...E]){if(e.jet)e.jet.scale.z=e.jet.userData.len*(.85+Math.random()*.3);const q=e.m.position,fly=e.n.startsWith('fighter');e.slowT-=dt;const k=e.slowT>0?1-e.slow:1;if(e.frost&&!(e.slowT>0)){e.frost.forEach(c=>c.parent&&c.parent.remove(c));e.frost=null}
    if(e.n==='boss')continue;e.t+=dt*k;e.cool-=dt*k;
    if(fly){const to=p.clone().sub(q).setY(0),far=to.length();to.normalize();const keep=e.pirate?12:18,go=far>keep?(e.pirate?34:24):far<keep-5?-16:0;
      q.addScaledVector(to,go*dt*k);q.x+=to.z*e.side*12*dt*k;q.z-=to.x*e.side*12*dt*k;e.m.rotation.y=Math.atan2(to.x,to.z)}else{q.z-=speed*.7*dt*k;e.m.rotation.x+=dt*.5*k;e.m.rotation.y+=dt*.3*k}
    const d=p.clone().sub(q);
    if(fly&&e.cool<=0&&d.length()<e.rad*40){e.cool=1;if(e.n==='fighter2'&&e.tembak++%3===0)missileMusuh(q,d);else bullet(q,d.clone().setLength(32),true,10)}
    if(d.length()<e.rad+.4){hurt(fly?30:12);kill(e);continue}
    if(!fly&&q.z<-90){S.remove(e.m);E.splice(E.indexOf(e),1)}}
  missileMusuhGerak(dt);
  for(const b of [...B]){b.life-=dt;const q=b.m.position;
    if(b.home&&E.length&&!(belt&&belt.hp>0)){const t=E.reduce((a,c)=>q.distanceTo(c.m.position)<q.distanceTo(a.m.position)?c:a);b.vel.lerp(t.m.position.clone().sub(q).setLength(35),dt*5)}
    if(hole.visible){const d=flat(q,hole.position);if(d<range&&d>.01){const f=CFG.pull*8*(1-d/range)*dt/d;b.vel.x+=(hole.position.x-q.x)*f;b.vel.z+=(hole.position.z-q.z)*f}}
    if(lens&&!b.foe)pull(q,b.vel,lens.m.position,220,dt);
    q.addScaledVector(b.vel,dt);if(star.visible&&!b.foe&&flat(q,star.position)<CFG.star)star.userData.hit=time;let hit=(star.visible&&flat(q,star.position)<CFG.star)||(hole.visible&&flat(q,hole.position)<CFG.hole);
    if(hit){}
    else if(b.foe){if(q.distanceTo(P.position)<1.4){hurt(b.dmg);hit=true}}
    else if(belt&&belt.hp>0&&Math.abs(q.x)<150&&q.z>belt.z+curve(q.x)-3){hit=true;hitBelt(b.dmg)}
    else{const e=E.find(e=>Math.hypot(q.x-e.m.position.x,q.z-e.m.position.z)<e.rad);if(e){hit=true;hitFoe(e,b.dmg)}}
    if(hit||b.life<0||b.foe&&(Math.abs(q.x)>200||q.z<-90||q.z>230)){S.remove(b.m);B.splice(B.indexOf(b),1)}}
  for(const b of B)if(b.rk){hadap(b.m,b.vel);kobar(b.m)}
  for(const u of [...U]){if(u.mix)u.mix.update(dt);else u.m.rotation.y+=3*dt;u.m.position.z-=7*dt;const got=u.m.position.distanceTo(P.position)<3.5;
    if(got){if(u.k==='hp')hp=Math.min(100,hp+40);else if(u.k==='power')W[gun].p=Math.min(MAXI[gun],W[gun].p+1);else rockets+=5;snd(1200,.2,'sine',.08)}
    if(got||u.m.position.z<-90){S.remove(u.m);U.splice(U.indexOf(u),1)}}
  for(const f of [...FX]){f.life-=dt;f.m.position.addScaledVector(f.vel,dt);if(f.life<0){S.remove(f.m);FX.splice(FX.indexOf(f),1)}}
}
let last=0;R.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;
  for(const o of [P,...E.map(e=>e.m)]){const r=o&&o.getObjectByName('rotor_main');if(r)r.rotation.y+=25*dt;const t=o&&o.getObjectByName('rotor_tail');if(t)t.rotation.x+=30*dt}
  if(st==='play')update(dt);else if(st==='cine')playCine(dt);bars();flames();baju();for(const o of [home,goal])for(const m of o?.userData.jets||[])m.scale.y=m.userData.len*(.85+Math.random()*.3);R.render(S,C);window.beat&&beat()});
